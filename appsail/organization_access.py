"""Customer ownership and seat enforcement, independent of reporting hierarchy."""
from datetime import datetime
from fastapi import HTTPException
import models

def enabled_org_ids(db,user_id):
    return [row.organization_id for row in db.query(models.OrganizationMembership).join(models.Organization,models.Organization.id==models.OrganizationMembership.organization_id).filter(models.OrganizationMembership.user_id==user_id,models.OrganizationMembership.enabled==True,models.Organization.access=='enabled')]

def user_org(db,user):
    if getattr(user,'active_org_id',None): return user.active_org_id
    ids=request_org_ids(db,user)
    if len(ids)>1: raise HTTPException(409,'Select an organization using X-Organization-ID.')
    return ids[0] if ids else None

def assert_org(db,org_id):
    org=db.get(models.Organization,org_id)
    if not org or org.access!='enabled': raise HTTPException(403,'Organization access is not enabled.')
    return org

def claim_seat(db,org_id,role):
    org=assert_org(db,org_id)
    # Obtain the row write lock before counting; serializes seat admission on SQLite too.
    db.query(models.Organization).filter_by(id=org_id).update({'revision':models.Organization.revision+1},synchronize_session=False)
    sub=db.get(models.OrganizationSubscription,org_id)
    plan=db.get(models.PlanVersion,sub.plan_id) if sub else None
    if not plan: raise HTTPException(409,'Organization has no configured plan.')
    count=db.query(models.OrganizationMembership).filter_by(organization_id=org_id,role=role,enabled=True).count()
    if count>=getattr(plan,role+'_limit'): raise HTTPException(409,f'The {role} seat allowance has been reached.')

def attach_member(db,org_id,user,primary=False):
    claim_seat(db,org_id,user.role)
    db.add(models.OrganizationMembership(id=__import__('uuid').uuid4().hex,organization_id=org_id,user_id=user.id,role=user.role,enabled=True,is_primary=primary));db.flush()

def admin_membership_role(db,user_id,org_id):
    row=db.query(models.OrganizationMembership).filter_by(organization_id=org_id,user_id=user_id,role='admin',enabled=True).first()
    return 'owner' if row and row.is_primary else 'learning_admin' if row else None


def request_org_ids(db,user):
    ids=getattr(user,'authorized_org_ids',enabled_org_ids(db,user.id))
    selected=getattr(user,'active_org_id',None)
    return [selected] if selected and selected in ids else ids

def invitation_issuer_valid(db,invite,org_id):
    issuer=db.get(models.User,invite.issuer_id)
    if not issuer or not issuer.is_active:return False
    management=db.get(models.ManagementMember,issuer.id)
    if invite.target_role=='admin' and management and management.enabled:
        from management_portal import PERMISSIONS
        return 'admins.write' in PERMISSIONS.get(management.role,set())
    membership=db.query(models.OrganizationMembership).filter_by(user_id=issuer.id,organization_id=org_id,enabled=True).first()
    expected=('trainer','admin') if invite.target_role=='student' else ('admin',)
    if not membership or membership.role not in expected:return False
    return invite.target_role!='admin' or membership.is_primary

def invitation_account_allowed(db,user,target_role):
    """An email invitation can approve an unattached trainer applicant, not convert a learner."""
    if db.get(models.ManagementMember,user.id):return False
    onboarding=db.get(models.BatchOnboarding,user.id)
    if user.role==target_role:
        return not (target_role=='student' and onboarding and onboarding.requested_role=='trainer')
    return bool(target_role=='trainer' and user.role=='student' and onboarding and onboarding.requested_role=='trainer'
        and not db.query(models.OrganizationMembership).filter_by(user_id=user.id).first()
        and not db.query(models.OrganizationBatchEnrollment).filter_by(student_id=user.id).first())

def invitation_batch_ids(db,invite):
    legacy=db.get(models.InvitationBatch,invite.id)
    return sorted({r.batch_id for r in db.query(models.InvitationEnrollmentTarget).filter_by(invitation_id=invite.id)}|({legacy.batch_id} if legacy else set()))

def invitation_result(db,invite,user,org_id):
    from batch_onboarding import profile
    ids=invitation_batch_ids(db,invite)
    active=[row.batch_id for row in db.query(models.OrganizationBatchEnrollment).filter(models.OrganizationBatchEnrollment.batch_id.in_(ids),models.OrganizationBatchEnrollment.student_id==user.id,models.OrganizationBatchEnrollment.status=='enrolled')]
    return {'status':'accepted','organizationId':org_id,'role':user.role,'batchIds':ids,'activeBatchIds':active,**profile(db,user)}

def accept_organization_invitation(db,invite,user):
    """One atomic claim path for existing accounts and invited registration."""
    link=db.get(models.InvitationOrganization,invite.id) if invite else None
    if not invite or not link or invite.email.strip().lower()!=user.email.strip().lower():raise HTTPException(400,'Use an invitation issued to your signed-in email.')
    if db.get(models.ManagementMember,user.id):raise HTTPException(403,'Management identities cannot join customer organizations. Use a separate organization account.')
    db.query(models.Organization).filter_by(id=link.organization_id).update({'revision':models.Organization.revision},synchronize_session=False)
    db.refresh(invite);db.refresh(user);assert_org(db,link.organization_id)
    member=db.query(models.OrganizationMembership).filter_by(organization_id=link.organization_id,user_id=user.id).first()
    if member and not member.enabled:raise HTTPException(403,'Ask your admin to restore your membership.')
    if member and member.role!=user.role:raise HTTPException(409,'Your organization membership role needs admin review.')
    if invite.redeemed_by==user.id and member and member.role==invite.target_role:
        result=invitation_result(db,invite,user,link.organization_id)
        if user.role=='student' and result['activeBatchIds']:
            __import__('batch_onboarding').complete(db,user,result['activeBatchIds'][0]);db.flush();result=invitation_result(db,invite,user,link.organization_id)
        return {**result,'alreadyAccepted':True}
    if invite.revoked_at or invite.expires_at<=datetime.utcnow():raise HTTPException(400,'This invitation expired or was revoked. Ask the sender for a new invitation.')
    if invite.redeemed_by:raise HTTPException(409,'Invitation already claimed.')
    if not invitation_issuer_valid(db,invite,link.organization_id):raise HTTPException(400,'The sender is no longer authorized to issue this invitation.')
    if not invitation_account_allowed(db,user,invite.target_role):raise HTTPException(409,'This invitation is for a different account role. Use the matching account or ask the sender to review your invitation.')
    if link.is_primary:
        primary=db.query(models.OrganizationMembership).filter_by(organization_id=link.organization_id,role='admin',is_primary=True,enabled=True).first()
        if primary and primary.user_id!=user.id:raise HTTPException(409,'A primary admin is already assigned. Ask Management to review this invitation.')
    promoted=user.role!=invite.target_role
    if promoted:user.role=invite.target_role
    if not member:attach_member(db,link.organization_id,user,primary=link.is_primary)
    changed=db.query(models.ReferralInvite).filter_by(id=invite.id,redeemed_by=None,revoked_at=None).filter(models.ReferralInvite.expires_at>datetime.utcnow()).update({'redeemed_by':user.id,'redeemed_at':datetime.utcnow()},synchronize_session=False)
    if changed!=1:raise HTTPException(409,'Invitation changed or was already claimed. Refresh its status.')
    if not db.get(models.AccountMembership,user.id):db.add(models.AccountMembership(user_id=user.id,parent_id=invite.issuer_id if user.role=='trainer' else None))
    enroll_invited_student(db,invite,user)
    from management_portal import audit
    from organization_portal import event
    if promoted:event(db,link.organization_id,db.get(models.User,invite.issuer_id),'account.trainer_approved_by_invitation',user.id,'Authorized trainer invitation accepted',{'invitationId':invite.id,'beforeRole':'student','afterRole':'trainer'})
    audit(db,user,'invitation.accepted',invite.id,link.organization_id,changes={'userId':user.id,'role':user.role})
    event(db,link.organization_id,user,'invitation.accepted',invite.id,changes={'role':user.role})
    db.flush()
    return invitation_result(db,invite,user,link.organization_id)

def enroll_invited_student(db,invite,user):
    organization=db.get(models.InvitationOrganization,invite.id)
    links=db.query(models.InvitationEnrollmentTarget).filter_by(invitation_id=invite.id).all()
    legacy=db.get(models.InvitationBatch,invite.id)
    ids=sorted({r.batch_id for r in links}|({legacy.batch_id} if legacy else set()))
    from batch_authority import enroll,allowed
    for bid in ids:
        batch=db.get(models.OrganizationBatch,bid)
        if not batch or not organization or batch.organization_id!=organization.organization_id or user.role!='student':raise HTTPException(400,'Invitation batch is unavailable.')
        issuer=db.get(models.User,invite.issuer_id)
        if issuer.role=='trainer' and not allowed(db,batch,issuer.id,'invites.write'):raise HTTPException(409,'The invitation issuer no longer manages enrollment for this batch.')
        enroll(db,batch,user,user,'Accepted batch invitation')
    if ids:__import__('batch_onboarding').complete(db,user,ids[0])
    if organization:
        profile=db.query(models.OrganizationStudentProfile).filter_by(organization_id=organization.organization_id,email=user.email).first()
        if profile:profile.user_id=user.id


def eligible_for_session(db,enrollment,session):
    periods=db.query(models.BatchEnrollmentPeriod).filter_by(enrollment_id=enrollment.id).all()
    if periods:return any(p.starts_at<session.ends_at and (p.ends_at is None or p.ends_at>session.starts_at) for p in periods)
    return enrollment.created_at<session.ends_at and (enrollment.withdrawn_at is None or enrollment.withdrawn_at>session.starts_at)

def record_enrollment_transition(db,enrollment,next_status):
    if enrollment.status==next_status:return
    periods=db.query(models.BatchEnrollmentPeriod).filter_by(enrollment_id=enrollment.id).all();now=datetime.utcnow()
    if not periods:
        original=models.BatchEnrollmentPeriod(id=__import__('uuid').uuid4().hex,enrollment_id=enrollment.id,starts_at=enrollment.created_at,ends_at=enrollment.withdrawn_at)
        db.add(original);periods=[original]
    if enrollment.status=='enrolled':
        for period in periods:
            if period.ends_at is None:period.ends_at=now
    if next_status=='enrolled':db.add(models.BatchEnrollmentPeriod(id=__import__('uuid').uuid4().hex,enrollment_id=enrollment.id,starts_at=now))

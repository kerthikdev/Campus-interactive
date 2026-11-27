"""Referral registration, owner-scoped teams and persistent progress for V3."""
import hashlib
import json
import secrets
import uuid
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from database import get_db
from auth import get_current_user, get_password_hash, create_access_token
import models
import schemas
from organization_access import enabled_org_ids, user_org, assert_org, attach_member, admin_membership_role, invitation_issuer_valid, enroll_invited_student, request_org_ids, accept_organization_invitation, invitation_account_allowed, invitation_batch_ids

router = APIRouter()

def ensure_roles(db):
    for role in ('admin', 'trainer', 'student'):
        if not db.get(models.Role, role):
            db.add(models.Role(id=role, name=role.title()))
    db.commit()

def active_lineage(db, user):
    """Only campus-provisioned admins and their active descendants can issue codes."""
    if db.get(models.ManagementMember,user.id): return False
    org_members=db.query(models.OrganizationMembership).filter_by(user_id=user.id).all()
    if org_members:return bool(user.is_active and enabled_org_ids(db,user.id) and user.role in ('admin','trainer'))
    member = db.get(models.AccountMembership, user.id)
    if not user.is_active or not member:
        return False
    if user.role == 'admin':
        return member.parent_id is None
    parent = db.get(models.User, member.parent_id) if member.parent_id else None
    return bool(user.role == 'trainer' and parent and parent.role == 'admin' and active_lineage(db, parent))

def visible_ids(db, user):
    if user.role not in ('admin', 'trainer') or not active_lineage(db, user):
        return []
    org_ids=request_org_ids(db,user)
    if org_ids:
        if getattr(user,'active_org_id',None):org_ids=[user.active_org_id]
        members=[row.user_id for row in db.query(models.OrganizationMembership).filter(models.OrganizationMembership.organization_id.in_(org_ids),models.OrganizationMembership.enabled==True)]
        if user.role=='admin':return [uid for uid in members if uid!=user.id]
        direct=[row.user_id for row in db.query(models.AccountMembership).filter_by(parent_id=user.id)]
        assigned=[row.id for row in __import__('batch_authority').batches(db,org_ids,user.id,'students.read')]
        batch_students=[row.student_id for row in db.query(models.OrganizationBatchEnrollment).filter(models.OrganizationBatchEnrollment.batch_id.in_(assigned),models.OrganizationBatchEnrollment.status!='withdrawn')] if assigned else []
        return list(set(members).intersection(batch_students))
    direct = [row.user_id for row in db.query(models.AccountMembership).filter_by(parent_id=user.id)]
    if user.role == 'admin' and direct:
        direct += [row.user_id for row in db.query(models.AccountMembership).filter(models.AccountMembership.parent_id.in_(direct))]
    return direct

def authorize_read(db, actor, target_id):
    if actor.id != target_id and target_id not in visible_ids(db, actor):
        raise HTTPException(403, 'This account is outside your assigned team.')
    target = db.get(models.User, target_id)
    if not target:
        raise HTTPException(404, 'Account not found.')
    return target

def progress_for(db, user_id):
    row = db.get(models.LearningProgress, user_id)
    data = json.loads(row.data) if row else {}
    return {'initialized':bool(row), 'userId': user_id, 'completedLessons': [], 'completedTasks': [], 'submittedAssignments': [], 'submittedProjects': {}, 'customNotes': {}, 'studyMinutes': 0, 'studyHistory': {}, 'streak': 0, 'longestStreak': 0, 'isEnrolled': False, **data}

def staff_progress(db,actor,target_id):
    data=progress_for(db,target_id)
    ids=request_org_ids(db,actor)
    if not ids:return data
    batches=db.query(models.OrganizationBatch).join(models.OrganizationBatchEnrollment,models.OrganizationBatchEnrollment.batch_id==models.OrganizationBatch.id).filter(models.OrganizationBatch.organization_id.in_(ids),models.OrganizationBatchEnrollment.student_id==target_id,models.OrganizationBatchEnrollment.status!='withdrawn')
    if actor.role=='trainer':batches=batches.filter(models.OrganizationBatch.id.in_([b.id for b in __import__('batch_authority').batches(db,ids,actor.id,'students.read')]))
    required={lesson['id'] for batch in batches for module in json.loads(batch.curriculum_snapshot)['modules'] for lesson in module['lessons']}
    return {'userId':target_id,'initialized':data['initialized'],'completedLessons':[lesson for lesson in data['completedLessons'] if lesson in required],'studyMinutes':None,'streak':None,'updatedAt':None}

def summary(db, user,actor=None):
    progress = staff_progress(db,actor,user.id) if actor and actor.id!=user.id else progress_for(db, user.id)
    children = db.query(models.AccountMembership).filter_by(parent_id=user.id).count()
    member = db.get(models.AccountMembership, user.id)
    return {'id': user.id, 'name': user.name, 'email': user.email, 'role': user.role, 'isActive': user.is_active,
            'joinedAt': user.created_at.isoformat() if user.created_at else None,
            'parentId': member.parent_id if member else None, 'studentCount': children if user.role == 'trainer' else 0,
            'completedLessons': progress['completedLessons'], 'studyMinutes': progress['studyMinutes'],
            'streak': progress['streak'], 'lastActivity': progress.get('updatedAt')}

class InviteCreate(BaseModel):
    email: str = Field(min_length=3, max_length=255)

def invite_view(invite):
    now = datetime.utcnow()
    state = 'used' if invite.redeemed_by else 'revoked' if invite.revoked_at else 'expired' if invite.expires_at <= now else 'pending'
    return {'id': invite.id, 'email': invite.email, 'role': invite.target_role, 'status': state,
            'createdAt': invite.created_at.isoformat()+'Z', 'expiresAt': invite.expires_at.isoformat()+'Z'}

@router.post('/api/v3/invitations')
def create_invite(req: InviteCreate, user=Depends(get_current_user), db: Session=Depends(get_db)):
    if not active_lineage(db, user):
        raise HTTPException(403, 'Only a campus-provisioned admin or their trainer can issue referrals.')
    org_id=user_org(db,user)
    if org_id:
        from organization_portal import issue,InvitationInput
        result=issue(db,{'org_id':org_id,'user':user,'role':admin_membership_role(db,user.id,org_id) if user.role=='admin' else 'trainer'},InvitationInput(email=req.email,role='trainer' if user.role=='admin' else 'student',trainer_id=user.id if user.role=='trainer' else None))
        db.commit();return result
    email = req.email.strip().lower()
    if '@' not in email or email.endswith('@') or any(c.isspace() for c in email):
        raise HTTPException(400, 'Enter a valid recipient email.')
    if db.query(models.User).filter_by(email=email).first():
        raise HTTPException(409, 'This account already exists. Referral codes are for new accounts.')
    target = 'trainer' if user.role == 'admin' else 'student'
    code = 'OC3-'+secrets.token_urlsafe(24)
    invite = models.ReferralInvite(id=str(uuid.uuid4()), code_hash=hashlib.sha256(code.encode()).hexdigest(),
        issuer_id=user.id, target_role=target, email=email, expires_at=datetime.utcnow()+timedelta(days=7))
    db.add(invite);db.flush()
    org_id=user_org(db,user)
    if org_id:db.add(models.InvitationOrganization(invite_id=invite.id,organization_id=org_id))
    db.commit()
    return {**invite_view(invite), 'code': code}

@router.get('/api/v3/invitations')
def list_invites(user=Depends(get_current_user), db: Session=Depends(get_db)):
    if not active_lineage(db,user):
        raise HTTPException(403, 'Referral management is limited to approved admins and trainers.')
    return [invite_view(row) for row in db.query(models.ReferralInvite).filter_by(issuer_id=user.id).order_by(models.ReferralInvite.created_at.desc())]

@router.post('/api/v3/invitations/{invite_id}/revoke')
def revoke_invite(invite_id: str, user=Depends(get_current_user), db: Session=Depends(get_db)):
    if not active_lineage(db,user): raise HTTPException(403, 'Access denied.')
    count = db.query(models.ReferralInvite).filter_by(id=invite_id, issuer_id=user.id, redeemed_by=None, revoked_at=None).update({'revoked_at': datetime.utcnow()}, synchronize_session=False)
    if not count: raise HTTPException(404, 'Unused invitation not found.')
    db.commit()
    return {'status': 'revoked'}

@router.post('/api/auth/register', response_model=schemas.Token)
@router.post('/api/auth/signup', response_model=schemas.Token)
def register(req: schemas.RegisterRequest, db: Session=Depends(get_db)):
    email, name = req.email.strip().lower(), req.name.strip()
    if not name or not email or '@' not in email: raise HTTPException(400, 'Enter your name and a valid email.')
    if not req.password or len(req.password)<8: raise HTTPException(400, 'Use a password with at least 8 characters.')
    if db.query(models.User).filter_by(email=email).first(): raise HTTPException(409, 'Account already exists. Sign in instead.')
    code = req.referral_code.strip()
    invite = db.query(models.ReferralInvite).filter_by(code_hash=hashlib.sha256(code.encode()).hexdigest()).first() if code else None
    now = datetime.utcnow()
    email_matches = bool(invite and (invite.email == email or invite.email == '*'))
    if not invite or not email_matches or invite.revoked_at or (invite.redeemed_by and invite.email != '*') or invite.expires_at<=now:
        raise HTTPException(400, 'Invalid, expired or used referral code. Use the email your invitation was issued to.')
    issuer = db.get(models.User, invite.issuer_id)
    link=db.get(models.InvitationOrganization,invite.id)
    if link:
        assert_org(db,link.organization_id)
        if not invitation_issuer_valid(db,invite,link.organization_id):raise HTTPException(400,'The sender is no longer authorized in this organization.')
    else:
        expected='trainer' if issuer and issuer.role=='admin' else 'student' if issuer and issuer.role=='trainer' else None
        if not issuer or not active_lineage(db,issuer) or invite.target_role!=expected:raise HTTPException(400,'This referral is no longer available. Contact the sender.')
    user_id = str(uuid.uuid4())
    password_hash = get_password_hash(req.password)
    # User, lineage and the conditional single-use claim are one transaction.
    try:
        user = models.User(id=user_id,name=name,email=email,role=invite.target_role,hashed_password=password_hash,is_active=True)
        db.add(user); db.flush()
        if user.role in ('student','trainer'):__import__('batch_onboarding').ensure(db,user)
        if link:
            accept_organization_invitation(db,invite,user)
        else:
            if invite.email != '*':
                count=db.query(models.ReferralInvite).filter_by(id=invite.id,redeemed_by=None,revoked_at=None).filter(models.ReferralInvite.expires_at>datetime.utcnow()).update({'redeemed_by':user_id,'redeemed_at':datetime.utcnow()},synchronize_session=False)
                if count!=1:raise HTTPException(409,'Referral already used or revoked.')
            db.add(models.AccountMembership(user_id=user.id,parent_id=issuer.id))
        db.commit()
    except IntegrityError:
        db.rollback(); raise HTTPException(409, 'Account already exists or referral was claimed. Sign in or request a new code.')
    return {'access_token':create_access_token({'sub':user.id,'role':user.role}), 'token_type':'bearer', 'user_id':user.id,'role':user.role,'name':user.name}

@router.get('/api/v3/team')
def team(user=Depends(get_current_user),db:Session=Depends(get_db)):
    if user.role not in ('admin','trainer'): raise HTTPException(403,'Team access requires a trainer or admin account.')
    ids=visible_ids(db,user)
    people=db.query(models.User).filter(models.User.id.in_(ids)).order_by(models.User.created_at.desc()).all() if ids else []
    return {'version':'3.0.0','role':user.role,'canInvite':active_lineage(db,user),'members':[summary(db,row,user) for row in people]}

@router.get('/api/students')
def students(user=Depends(get_current_user),db:Session=Depends(get_db)):
    if user.role not in ('admin','trainer'): raise HTTPException(403,'Access denied.')
    return [summary(db,row,user) for row in db.query(models.User).filter(models.User.id.in_(visible_ids(db,user)),models.User.role=='student')]

@router.get('/api/students/{student_id}')
def student(student_id:str,user=Depends(get_current_user),db:Session=Depends(get_db)):
    target=authorize_read(db,user,student_id)
    return summary(db,target,user)

@router.get('/api/students/{student_id}/progress')
def get_progress(student_id:str,user=Depends(get_current_user),db:Session=Depends(get_db)):
    authorize_read(db,user,student_id)
    data=progress_for(db,student_id)
    selected=set(data.get('enrolledCourseIds',[]))
    for enrollment in db.query(models.OrganizationBatchEnrollment).filter_by(student_id=student_id,status='enrolled'):
        if enrollment.organization_id not in request_org_ids(db,user):continue
        b=db.get(models.OrganizationBatch,enrollment.batch_id)
        if b:
            content=json.loads(b.curriculum_snapshot);selected.update(c['id'] for c in content.get('courses',[content]))
    data['enrolledCourseIds']=sorted(selected)
    if user.id!=student_id:
        data=staff_progress(db,user,student_id);data.pop('customNotes',None)
    return data

@router.post('/api/students/{student_id}/progress')
def update_progress(student_id:str,payload:dict,user=Depends(get_current_user),db:Session=Depends(get_db)):
    if user.id!=student_id: raise HTTPException(403,'You can update only your own progress.')
    # Keep all progress in the same database as ownership; managers never depend on browser caches.
    values={}
    for key in ('completedLessons','completedTasks','submittedAssignments'):
        if key in payload:
            value=payload[key]
            if not isinstance(value,list) or len(value)>10000 or any(not isinstance(item,str) or len(item)>200 for item in value): raise HTTPException(400,'Invalid progress items.')
            values[key]=list(dict.fromkeys(value))
    for key in ('studyMinutes','streak','longestStreak'):
        if key in payload:
            value=payload[key]
            if type(value) is not int or value<0 or value>10000000: raise HTTPException(400,'Invalid study activity.')
            values[key]=value
    if 'guideCheckpoints' in payload:
        checkpoints=payload['guideCheckpoints']
        if not isinstance(checkpoints,dict) or len(checkpoints)>100 or any(not isinstance(key,str) or len(key)>100 or not isinstance(ids,list) or len(ids)>200 or any(not isinstance(item,str) or len(item)>100 for item in ids) for key,ids in checkpoints.items()):raise HTTPException(400,'Invalid guide checkpoints.')
        values['guideCheckpoints']={key:list(dict.fromkeys(ids)) for key,ids in checkpoints.items()}
    for key in ('submittedProjects','customNotes','studyHistory'):
        if key in payload:
            value=payload[key]
            if not isinstance(value,dict) or len(json.dumps(value))>500000: raise HTTPException(400,'Invalid progress data.')
            if key=='studyHistory' and any(type(v) is not int or v<0 or v>1440 for v in value.values()): raise HTTPException(400,'Invalid daily study time.')
            values[key]=value
    if 'enrolledCourseIds' in payload:
        from organization_portal import CATALOG
        ids=payload['enrolledCourseIds']
        if not isinstance(ids,list) or len(ids)>100 or any(not isinstance(cid,str) or cid not in {c['id'] for c in CATALOG} for cid in ids):raise HTTPException(400,'Choose valid learning tracks.')
        values['enrolledCourseIds']=list(dict.fromkeys(ids))
    if 'isEnrolled' in payload and type(payload['isEnrolled']) is bool: values['isEnrolled']=payload['isEnrolled']
    if 'quizAttempt' in payload and len(json.dumps(payload['quizAttempt']))<100000: values['quizAttempt']=payload['quizAttempt']
    lesson_changes=payload.get('lessonCompletion',{})
    guide_changes=payload.get('guideCheckpointChanges',{})
    if not isinstance(lesson_changes,dict) or len(lesson_changes)>10000 or any(not isinstance(k,str) or len(k)>200 or type(v)is not bool for k,v in lesson_changes.items()):raise HTTPException(400,'Invalid lesson completion changes.')
    if not isinstance(guide_changes,dict) or len(guide_changes)>100 or any(not isinstance(g,str) or len(g)>100 or not isinstance(changes,dict) or len(changes)>200 or any(not isinstance(k,str) or len(k)>100 or type(v)is not bool for k,v in changes.items()) for g,changes in guide_changes.items()):raise HTTPException(400,'Invalid subpart completion changes.')
    # Compare-and-swap merges concurrent timer/lesson patches without losing fields.
    for attempt in range(5):
        row=db.get(models.LearningProgress,user.id)
        previous=row.data if row else None
        data=json.loads(previous) if previous else {}
        patch=dict(values)
        if 'guideCheckpoints' in patch:patch['guideCheckpoints']={**data.get('guideCheckpoints',{}),**patch['guideCheckpoints']}
        data.update(patch)
        if lesson_changes:
            completed=set(data.get('completedLessons',[]))
            for lesson,done in lesson_changes.items():
                if done:completed.add(lesson)
                else:completed.discard(lesson)
            data['completedLessons']=sorted(completed)
        if guide_changes:
            checkpoints=dict(data.get('guideCheckpoints',{}))
            for guide,changes in guide_changes.items():
                completed=set(checkpoints.get(guide,[]))
                for part,done in changes.items():
                    if done:completed.add(part)
                    else:completed.discard(part)
                checkpoints[guide]=sorted(completed)
            data['guideCheckpoints']=checkpoints
        data['updatedAt']=datetime.utcnow().isoformat()+'Z'
        try:
            if previous is None:
                db.add(models.LearningProgress(user_id=user.id,data=json.dumps(data),updated_at=datetime.utcnow()))
            else:
                changed=db.query(models.LearningProgress).filter_by(user_id=user.id,data=previous).update({'data':json.dumps(data),'updated_at':datetime.utcnow()},synchronize_session=False)
                if changed!=1: db.rollback(); db.expire_all(); continue
            db.commit()
            return {'status':'success','userId':user.id,'updated':values}
        except IntegrityError:
            db.rollback(); db.expire_all()
    raise HTTPException(409,'Progress changed in another session. Please try again.')

class InvitationPreview(BaseModel):
    code:str=Field(min_length=10,max_length=100)
    email:str=Field(max_length=255)

@router.post('/api/auth/invitations/preview')
def preview_invitation(req:InvitationPreview,request:Request,db:Session=Depends(get_db)):
    from login_security import budget,failed
    limit=budget(db,'invitation-preview:'+(request.client.host if request.client else 'unknown'))
    invite=db.query(models.ReferralInvite).filter_by(code_hash=hashlib.sha256(req.code.strip().encode()).hexdigest()).first()
    recipient=req.email.strip().lower()
    if not invite or invite.email!=recipient:
        failed(db,limit,20);raise HTTPException(400,'Check the invitation code and the email it was issued to.')
    link=db.get(models.InvitationOrganization,invite.id);org=db.get(models.Organization,link.organization_id) if link else None
    existing=db.query(models.User).filter_by(email=recipient).first()
    member=db.query(models.OrganizationMembership).filter_by(organization_id=link.organization_id,user_id=existing.id,enabled=True,role=invite.target_role).first() if link and existing else None
    state='accepted' if invite.redeemed_by else 'revoked' if invite.revoked_at else 'expired' if invite.expires_at<=datetime.utcnow() else 'pending'
    reason=''
    if state in ('revoked','expired'):reason='This invitation '+state+'. Ask the sender for a new invitation.'
    elif org and org.access!='enabled':reason='Organization access is not enabled. Contact the sender.'
    elif state=='accepted' and not (existing and invite.redeemed_by==existing.id and member):reason='This invitation has already been claimed.'
    elif state=='pending' and link and not invitation_issuer_valid(db,invite,link.organization_id):reason='The sender is no longer authorized. Ask for a new invitation.'
    elif state=='pending' and not link and not (db.get(models.User,invite.issuer_id) and active_lineage(db,db.get(models.User,invite.issuer_id))):reason='This referral is no longer available.'
    elif existing and not existing.is_active:reason='This account is disabled. Contact your administrator.'
    elif existing and (not link or not invitation_account_allowed(db,existing,invite.target_role)):reason='This email belongs to a different account role. Ask the sender to review the invitation.'
    membership=db.query(models.OrganizationMembership).filter_by(organization_id=link.organization_id,user_id=existing.id).first() if link and existing else None
    if not reason and membership and not membership.enabled:reason='Ask your admin to restore your organization membership.'
    batches=[db.get(models.OrganizationBatch,bid) for bid in invitation_batch_ids(db,invite)]
    if not reason and state=='pending' and invite.target_role=='student':
        from batch_authority import enrollment_window,allowed
        for b in batches:
            enrolled=db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=b.id,student_id=existing.id,status='enrolled').first() if b and existing else None
            issuer=db.get(models.User,invite.issuer_id)
            if b and issuer and issuer.role=='trainer' and not allowed(db,b,issuer.id,'invites.write'):reason='The trainer no longer has invitation permission for this batch. Ask your admin for a new invitation.';break
            if enrolled:continue
            if not b:reason='The invited batch is unavailable.';break
            try:enrollment_window(db,b)
            except HTTPException as error:reason=str(error.detail);break
            if db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=b.id,status='enrolled').count()>=b.capacity:reason='This batch is full. Ask the sender for an available batch.';break

    return {'email':recipient,'role':invite.target_role,'organizationName':org.name if org else 'OrivianCampus','organizationId':org.id if org else None,'status':state,'expiresAt':invite.expires_at.isoformat()+'Z','existingAccount':bool(existing),'canContinue':not bool(reason),'reason':reason,'batches':[{'id':b.id,'name':b.name,'status':b.status} for b in batches if b]}

class AcceptOrganizationInvite(BaseModel):code:str=Field(min_length=10,max_length=100)

@router.post('/api/organization/invitations/accept')
def accept_organization_invite(req:AcceptOrganizationInvite,user=Depends(get_current_user),db:Session=Depends(get_db)):
    invite=db.query(models.ReferralInvite).filter_by(code_hash=hashlib.sha256(req.code.strip().encode()).hexdigest()).first()
    before=user.role
    result=accept_organization_invitation(db,invite,user)
    if before!=user.role:result['access_token']=create_access_token({'sub':user.id,'role':user.role})
    db.commit();return result

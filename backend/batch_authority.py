"""Batch assignment authority. Identity/referral ancestry never grants learning access."""
import json,uuid
from datetime import datetime
from fastapi import HTTPException
import models as M

LEAD={'batch.read','students.read','lesson.prepare','session.schedule','session.deliver','attendance.write','work.create','work.review','posts.write','leaves.review','invites.write','followups.write'}
DEFAULTS={'lead':LEAD,'support':LEAD-{'invites.write'},'reviewer':{'work.review'}}

def active(row,at=None):
    at=at or datetime.utcnow()
    return row.revoked_at is None and row.starts_at<=at and (row.ends_at is None or at<row.ends_at)

def membership(db,org,uid):
    if not uid:return False
    user=db.get(M.User,uid)
    return bool(user and user.is_active and db.query(M.OrganizationMembership).filter_by(organization_id=org,user_id=uid,role='trainer',enabled=True).first())

def entries(db,b):return db.query(M.BatchTrainerAssignment).filter_by(batch_id=b.id,organization_id=b.organization_id).all()

def allowed(db,b,uid,permission='batch.read',at=None):
    if not membership(db,b.organization_id,uid):return False
    rows=entries(db,b)
    # Compatibility only for pre-migration rows and callers creating legacy fixtures.
    if not rows:return b.lead_trainer_id==uid
    return any(r.trainer_id==uid and active(r,at) and permission in json.loads(r.permissions) for r in rows)

def require(db,b,uid,permission='batch.read'):
    if not allowed(db,b,uid,permission):raise HTTPException(404,'This batch responsibility is not assigned to you.')
    return b

def batches(db,orgs,uid,permission='batch.read'):
    return [b for b in db.query(M.OrganizationBatch).filter(M.OrganizationBatch.organization_id.in_(orgs)) if allowed(db,b,uid,permission)]

def seed(db,b):
    db.query(M.OrganizationBatch).filter_by(id=b.id).update({'revision':M.OrganizationBatch.revision},synchronize_session=False)
    if b.lead_trainer_id and not entries(db,b):
        db.add(M.BatchTrainerAssignment(id=uuid.uuid4().hex,organization_id=b.organization_id,batch_id=b.id,trainer_id=b.lead_trainer_id,responsibility='lead',permissions=json.dumps(sorted(LEAD)),starts_at=min(b.created_at or datetime.utcnow(),b.starts_at),reason='Preserved existing lead assignment'))
        db.flush()

def sync_lead(db,b,new_id,actor=None,reason='Batch lead changed'):
    seed(db,b)
    if lead_id(db,b)==new_id:
        b.lead_trainer_id=new_id
        return
    now=datetime.utcnow()
    for row in entries(db,b):
        if row.responsibility=='lead' and row.revoked_at is None:
            row.ends_at=min(row.ends_at,now) if row.ends_at else now;row.revoked_at=now;row.revision+=1
    if new_id:db.add(M.BatchTrainerAssignment(id=uuid.uuid4().hex,organization_id=b.organization_id,batch_id=b.id,trainer_id=new_id,responsibility='lead',permissions=json.dumps(sorted(LEAD)),starts_at=now,created_by=actor.id if actor else None,reason=reason))
    db.flush()

def migrate(db):
    for b in db.query(M.OrganizationBatch):seed(db,b)
    # Keep ancestry as historical metadata; it does not control enrollment or reads.
    db.commit()

def view(db,row):
    user=db.get(M.User,row.trainer_id)
    now=datetime.utcnow()
    state='ended' if row.revoked_at or row.ends_at and row.ends_at<=now else 'unavailable' if not membership(db,row.organization_id,row.trainer_id) else 'scheduled' if row.starts_at>now else 'active'
    return {'state':state,'endedAt':row.revoked_at.isoformat()+'Z' if row.revoked_at else None,'id':row.id,'trainerId':row.trainer_id,'name':user.name if user else 'Unavailable trainer','responsibility':row.responsibility,'permissions':json.loads(row.permissions),'startsAt':row.starts_at.isoformat()+'Z','endsAt':row.ends_at.isoformat()+'Z' if row.ends_at else None,'active':active(row) and membership(db,row.organization_id,row.trainer_id),'revoked':row.revoked_at is not None,'revision':row.revision}

def teacher_views(db,b):return [view(db,r) for r in entries(db,b)]

def enrollment_window(db,b):
    now=datetime.utcnow();p=db.get(M.BatchAdmissionPolicy,b.id)
    if b.status not in ('enrollment_open','in_progress'):raise HTTPException(409,'This batch is not accepting enrollment.')
    if p and ((p.opens_at and now<p.opens_at) or (p.closes_at and now>=p.closes_at)):raise HTTPException(409,'This batch enrollment window is closed.')

def confirm_student_connection(db,b,user,actor,reason):
    # Enrollment is authoritative, regardless of the admin's entry point.
    request=db.query(M.BatchEnrollmentRequest).filter_by(batch_id=b.id,student_id=user.id).first()
    if not request or request.status not in ('pending','approved'):return
    if request.status=='pending':
        request.status='approved';request.decision_note=reason;request.decided_by=actor.id;request.revision+=1
    onboarding=__import__('batch_onboarding')
    if onboarding.role_for(db,user)=='student':onboarding.complete(db,user,b.id)

def enroll(db,b,user,actor,reason):
    from organization_access import assert_org,attach_member,record_enrollment_transition
    from organization_portal import event
    assert_org(db,b.organization_id)
    if user.role!='student' or not user.is_active:raise HTTPException(400,'An enabled student identity is required.')
    db.query(M.Organization).filter_by(id=b.organization_id).update({'revision':M.Organization.revision+1},synchronize_session=False)
    # Lock the batch before reading capacity. The caller commits all memberships/enrollments together.
    db.query(M.OrganizationBatch).filter_by(id=b.id).update({'revision':M.OrganizationBatch.revision+1},synchronize_session=False)
    row=db.query(M.OrganizationBatchEnrollment).filter_by(batch_id=b.id,student_id=user.id).first()
    if row and row.status=='enrolled':
        confirm_student_connection(db,b,user,actor,reason);return row
    enrollment_window(db,b)
    if db.query(M.OrganizationBatchEnrollment).filter_by(batch_id=b.id,status='enrolled').count()>=b.capacity:raise HTTPException(409,'Batch capacity has been reached.')
    member=db.query(M.OrganizationMembership).filter_by(organization_id=b.organization_id,user_id=user.id).first()
    if member and (not member.enabled or member.role!='student'):raise HTTPException(403,'Ask the organization admin to restore your membership.')
    if not member:attach_member(db,b.organization_id,user)
    if not row:
        row=M.OrganizationBatchEnrollment(id=uuid.uuid4().hex,organization_id=b.organization_id,batch_id=b.id,student_id=user.id,status='enrolled');db.add(row)
    else:record_enrollment_transition(db,row,'enrolled');row.status='enrolled';row.withdrawn_at=None
    event(db,b.organization_id,actor,'batch.enrollment_changed',row.id,reason,{'batchId':b.id,'studentId':user.id,'status':'enrolled','progressPreserved':True})
    db.flush();confirm_student_connection(db,b,user,actor,reason);return row

def lead_id(db,b,at=None):
    rows=entries(db,b)
    leads=[r for r in rows if r.responsibility=='lead' and active(r,at) and membership(db,b.organization_id,r.trainer_id)]
    return max(leads,key=lambda r:r.starts_at).trainer_id if leads else b.lead_trainer_id if not rows and membership(db,b.organization_id,b.lead_trainer_id) else None

def public_teachers(db,b):
    return [{k:v[k] for k in ('trainerId','name','responsibility')} for v in teacher_views(db,b) if v['active']]

def permissions_for(db,b,uid):
    rows=entries(db,b)
    if not rows:return sorted(LEAD) if allowed(db,b,uid) else []
    return sorted({p for row in rows if row.trainer_id==uid and active(row) and membership(db,b.organization_id,uid) for p in json.loads(row.permissions)})

def validate_instructor(db,b,uid,start,end):
    duration=(end-start).total_seconds()/60
    if duration<5 or duration>720:raise HTTPException(400,'Class duration must be between 5 minutes and 12 hours.')
    if not membership(db,b.organization_id,uid):raise HTTPException(400,'The instructor needs an enabled organization membership.')
    rows=entries(db,b)
    if not rows and b.lead_trainer_id==uid:return
    intervals=sorted([(r.starts_at,r.ends_at or datetime.max) for r in rows if r.trainer_id==uid and not r.revoked_at and 'session.deliver' in json.loads(r.permissions)],key=lambda value:value[0])
    covered=start
    for left,right in intervals:
        if right<=covered:continue
        if left>covered:break
        covered=max(covered,right)
        if covered>=end:return
    raise HTTPException(400,'The instructor needs a batch teaching assignment covering the complete class without a gap.')

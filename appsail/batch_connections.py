"""Batch membership, scoped teaching assignments and enrollment admission workflows."""
import hashlib,json,secrets,uuid
from datetime import datetime,timedelta
from typing import Optional
from fastapi import APIRouter,Depends,HTTPException,Request
from pydantic import BaseModel,Field
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from cryptography.fernet import InvalidToken
from database import get_db
from auth import get_current_user,get_password_hash,create_access_token
import models as M
import batch_authority as B
import organization_portal as A
import trainer_portal as T
from organization_access import assert_org,attach_member
router=APIRouter()
uid=lambda:uuid.uuid4().hex

def stamp(value):return A.iso(value)
def instant(value):
    if not value:return None
    return T.parse(value)
def lock(db,org):db.query(M.Organization).filter_by(id=org).update({'revision':M.Organization.revision+1},synchronize_session=False)

class AssignmentInput(BaseModel):
    trainer_id:str
    responsibility:str=Field(pattern='^(lead|support|reviewer)$')
    starts_at:Optional[str]=None
    ends_at:Optional[str]=None
    permissions:Optional[list[str]]=None
    reason:str=Field(min_length=5,max_length=1000)

@router.get('/api/admin/batches/{bid}/trainers')
def trainers(bid:str,s=Depends(A.require('batches.read')),db:Session=Depends(get_db)):
    b=A.batch(db,s['org_id'],bid)
    return {'assignments':B.teacher_views(db,b),'defaults':{k:sorted(v) for k,v in B.DEFAULTS.items()},'directoryGrants':[r.trainer_id for r in db.query(M.TrainerDirectoryPermission).filter_by(organization_id=b.organization_id,enabled=True)]}

@router.post('/api/admin/batches/{bid}/trainers')
def assign(bid:str,req:AssignmentInput,s=Depends(A.require('batches.write')),db:Session=Depends(get_db)):
    return assign_internal(bid,req,s,db)

def assign_internal(bid,req,s,db,commit=True):
    b=A.batch(db,s['org_id'],bid);A.member(db,s['org_id'],req.trainer_id,'trainer');lock(db,s['org_id']);B.seed(db,b)
    if b.status in ('completed','canceled'):raise HTTPException(409,'Historical batches cannot receive new teaching assignments.')
    start=instant(req.starts_at) or datetime.utcnow();end=instant(req.ends_at)
    if end and end<=start:raise HTTPException(400,'Assignment end must follow its start.')
    if end and end<=datetime.utcnow():raise HTTPException(400,'A new assignment cannot already have ended.')
    permissions=set(req.permissions if req.permissions is not None else B.DEFAULTS[req.responsibility])
    if not permissions or not permissions.issubset(B.DEFAULTS[req.responsibility]):raise HTTPException(400,'Choose permissions allowed by this batch responsibility.')
    if req.responsibility!='reviewer':permissions.add('batch.read')
    for row in B.entries(db,b):
        overlap=row.starts_at<(end or datetime.max) and (row.ends_at is None or row.ends_at>start)
        if not row.revoked_at and overlap and row.trainer_id==req.trainer_id and row.responsibility==req.responsibility:raise HTTPException(409,'An overlapping assignment already exists. End it before replacing it.')
    if req.responsibility=='lead':
        permissions=B.LEAD
        for row in B.entries(db,b):
            if row.responsibility=='lead' and not row.revoked_at and (row.ends_at is None or row.ends_at>start):
                if row.starts_at>=start:raise HTTPException(409,'A future lead assignment already exists. Revoke it before replacing it.')
                row.ends_at=start;row.revision+=1
    row=M.BatchTrainerAssignment(id=uid(),organization_id=b.organization_id,batch_id=b.id,trainer_id=req.trainer_id,responsibility=req.responsibility,permissions=json.dumps(sorted(permissions)),starts_at=start,ends_at=end,created_by=s['user'].id,reason=req.reason)
    db.add(row);db.flush()
    if req.responsibility=='lead':
        previous=b.lead_trainer_id;b.lead_trainer_id=B.lead_id(db,b)
        for session in db.query(M.OrganizationSession).filter_by(batch_id=b.id,status='scheduled',trainer_id=previous).filter(M.OrganizationSession.starts_at>=start,M.OrganizationSession.starts_at>datetime.utcnow()):
            if end and session.ends_at>end:raise HTTPException(409,'The replacement assignment must cover the future classes or they must be rescheduled first.')
            from batch_scheduling import validate_slot
            validate_slot(db,b,req.trainer_id,session.starts_at,session.ends_at,{session.id})
            session.trainer_id=req.trainer_id;session.revision+=1
    b.revision+=1;A.event(db,b.organization_id,s['user'],'batch.trainer_assigned',row.id,req.reason,{'batchId':b.id,'trainerId':req.trainer_id,'responsibility':req.responsibility,'startsAt':stamp(start),'endsAt':stamp(end)})
    if commit:db.commit()
    else:db.flush()
    return B.view(db,row)

class EndAssignment(BaseModel):revision:int;reason:str=Field(min_length=5,max_length=1000)
@router.post('/api/admin/batches/{bid}/trainers/{aid}/end')
def end_assignment(bid:str,aid:str,req:EndAssignment,s=Depends(A.require('batches.write')),db:Session=Depends(get_db)):
    b=A.batch(db,s['org_id'],bid);row=db.get(M.BatchTrainerAssignment,aid)
    if not row or row.batch_id!=bid:raise HTTPException(404,'Assignment not found.')
    lock(db,s['org_id'])
    if row.revoked_at:return B.view(db,row)
    A.revise(db,row,req.revision);row.revoked_at=datetime.utcnow()
    row.ends_at=min(row.ends_at,row.revoked_at) if row.ends_at else row.revoked_at
    for session in db.query(M.OrganizationSession).filter_by(batch_id=b.id,trainer_id=row.trainer_id,status='scheduled').filter(M.OrganizationSession.ends_at>datetime.utcnow()):
        if not B.allowed(db,b,row.trainer_id,'session.deliver',session.starts_at):raise HTTPException(409,'Reschedule this trainer’s future classes before ending the assignment.')
    b.lead_trainer_id=B.lead_id(db,b);b.revision+=1;A.event(db,b.organization_id,s['user'],'batch.trainer_assignment_ended',row.id,req.reason,{'batchId':b.id});db.commit();return B.view(db,row)

class DirectoryGrant(BaseModel):enabled:bool;reason:str=Field(min_length=5,max_length=1000)
@router.post('/api/admin/trainers/{tid}/directory-access')
def directory_grant(tid:str,req:DirectoryGrant,s=Depends(A.require('people.write')),db:Session=Depends(get_db)):
    A.member(db,s['org_id'],tid,'trainer');row=db.query(M.TrainerDirectoryPermission).filter_by(organization_id=s['org_id'],trainer_id=tid).first()
    if not row:row=M.TrainerDirectoryPermission(id=uid(),organization_id=s['org_id'],trainer_id=tid);db.add(row)
    row.enabled=req.enabled;A.event(db,s['org_id'],s['user'],'trainer.directory_permission_changed',tid,req.reason,{'enabled':req.enabled,'permission':'students.directory.read'});db.commit();return {'enabled':row.enabled}

@router.get('/api/trainer/organization-students')
def organization_students(q:str='',s=Depends(T.scope),db:Session=Depends(get_db)):
    grant=db.query(M.TrainerDirectoryPermission).filter_by(organization_id=s['org_id'],trainer_id=s['user'].id,enabled=True).first()
    if not grant:raise HTTPException(403,'students.directory.read permission is required. It does not grant access to learning records.')
    result=[]
    for member in db.query(M.OrganizationMembership).filter_by(organization_id=s['org_id'],role='student'):
        user=db.get(M.User,member.user_id)
        profile=db.query(M.OrganizationStudentProfile).filter_by(organization_id=s['org_id'],user_id=user.id).first()
        reference=profile.reference if profile else ''
        if q.strip().lower() not in (user.name+' '+(reference or '')).lower():continue
        names=[b.name for b in db.query(M.OrganizationBatch).join(M.OrganizationBatchEnrollment,M.OrganizationBatchEnrollment.batch_id==M.OrganizationBatch.id).filter(M.OrganizationBatch.organization_id==s['org_id'],M.OrganizationBatchEnrollment.student_id==user.id,M.OrganizationBatchEnrollment.status=='enrolled')]
        result.append({'name':user.name,'reference':reference,'batches':names,'membershipStatus':'enabled' if member.enabled and user.is_active else 'disabled'})
    return {'permission':'students.directory.read','students':result}

class AdmissionPolicy(BaseModel):revision:int=0;opens_at:Optional[str]=None;closes_at:Optional[str]=None;reason:str=Field(min_length=5,max_length=1000)
@router.put('/api/admin/batches/{bid}/enrollment-policy')
def admission_policy(bid:str,req:AdmissionPolicy,s=Depends(A.require('batches.write')),db:Session=Depends(get_db)):
    b=A.batch(db,s['org_id'],bid);lock(db,s['org_id']);row=db.get(M.BatchAdmissionPolicy,bid)
    if row:A.revise(db,row,req.revision)
    elif req.revision:raise HTTPException(409,'Reload the enrollment policy.')
    else:row=M.BatchAdmissionPolicy(batch_id=bid,revision=1);db.add(row)
    start,end=instant(req.opens_at),instant(req.closes_at)
    if start and end and start>=end:raise HTTPException(400,'Enrollment close must follow its opening.')
    row.opens_at=start;row.closes_at=end;A.event(db,b.organization_id,s['user'],'batch.enrollment_policy_changed',bid,req.reason,{'opensAt':stamp(start),'closesAt':stamp(end)});db.commit();return {'revision':row.revision}

def save_code_secret(db,row,code):
    # Preserve existing hash-based joining; only authorized batch settings decrypt it.
    db.flush()
    db.add(M.BatchJoinCodeSecret(code_id=row.id,encrypted_code=A.cipher().encrypt(code.encode()).decode()))

def saved_code(db,row):
    stored=db.get(M.BatchJoinCodeSecret,row.id)
    if not stored:return None
    try:
        value=A.cipher().decrypt(stored.encrypted_code.encode()).decode()
        return value if secrets.compare_digest(hashlib.sha256(value.encode()).hexdigest(),row.code_hash) else None
    except (InvalidToken,ValueError,OSError):return None

@router.get('/api/admin/batches/{bid}/settings')
def batch_settings(bid:str,s=Depends(A.require('batches.write')),db:Session=Depends(get_db)):
    b=A.batch(db,s['org_id'],bid)
    rows=db.query(M.BatchJoinCode).filter_by(batch_id=bid).order_by(M.BatchJoinCode.created_at.desc()).all()
    return {'batchId':bid,'reference':b.code,'canCreate':b.status not in ('completed','canceled'),'codes':[{'id':c.id,'hasSavedCode':bool(db.get(M.BatchJoinCodeSecret,c.id)),'code':saved_code(db,c) if not c.revoked_at else None,'expiresAt':stamp(c.expires_at),'requiresApproval':c.requires_approval,'maxUses':c.max_uses,'uses':c.uses,'revoked':bool(c.revoked_at)} for c in rows]}

class JoinCodeInput(BaseModel):expires_at:str;max_uses:int=Field(ge=1,le=100000);requires_approval:bool=False;reason:str=Field(min_length=5,max_length=1000)
@router.post('/api/admin/batches/{bid}/join-codes')
def create_code(bid:str,req:JoinCodeInput,s=Depends(A.require('batches.write')),db:Session=Depends(get_db)):
    b=A.batch(db,s['org_id'],bid);lock(db,b.organization_id);db.refresh(b)
    if b.status in ('completed','canceled'):raise HTTPException(409,'This batch is closed to new connections.')
    end=instant(req.expires_at)
    if not end or end<=datetime.utcnow():raise HTTPException(400,'Choose a future expiry.')
    code='BATCH-'+secrets.token_urlsafe(24);row=M.BatchJoinCode(id=uid(),organization_id=b.organization_id,batch_id=b.id,code_hash=hashlib.sha256(code.encode()).hexdigest(),expires_at=end,max_uses=req.max_uses,requires_approval=req.requires_approval,created_by=s['user'].id)
    db.add(row);save_code_secret(db,row,code);A.event(db,b.organization_id,s['user'],'batch.join_code_created',row.id,req.reason,{'batchId':bid,'requiresApproval':req.requires_approval,'maxUses':req.max_uses});db.commit();return {'id':row.id,'code':code,'expiresAt':stamp(end),'requiresApproval':row.requires_approval}

@router.post('/api/admin/batches/{bid}/join-codes/{cid}/revoke')
def revoke_code(bid:str,cid:str,req:EndAssignment,s=Depends(A.require('batches.write')),db:Session=Depends(get_db)):
    b=A.batch(db,s['org_id'],bid);row=db.get(M.BatchJoinCode,cid)
    if not row or row.batch_id!=bid:raise HTTPException(404,'Join code not found.')
    row.revoked_at=datetime.utcnow();A.event(db,b.organization_id,s['user'],'batch.join_code_revoked',cid,req.reason);db.commit();return {'status':'revoked'}

@router.post('/api/admin/batches/{bid}/join-codes/{cid}/regenerate')
def regenerate_code(bid:str,cid:str,req:JoinCodeInput,s=Depends(A.require('batches.write')),db:Session=Depends(get_db)):
    b=A.batch(db,s['org_id'],bid);old=db.get(M.BatchJoinCode,cid)
    if not old or old.batch_id!=bid:raise HTTPException(404,'Join code not found.')
    lock(db,b.organization_id);old.revoked_at=datetime.utcnow()
    A.event(db,b.organization_id,s['user'],'batch.join_code_regenerated',cid,req.reason,{'batchId':bid})
    return create_code(bid,req,s,db)

class CodeInput(BaseModel):code:str=Field(min_length=10,max_length=100)
def code_for(db,user,code):
    from login_security import budget,failed
    limit=budget(db,'batch-join:'+user.id)
    row=db.query(M.BatchJoinCode).filter_by(code_hash=hashlib.sha256(code.strip().encode()).hexdigest()).first()
    if not row or row.revoked_at or row.expires_at<=datetime.utcnow() or row.uses>=row.max_uses:
        failed(db,limit);raise HTTPException(400,'This batch code is unavailable. Ask the organization for a current code.')
    b=db.get(M.OrganizationBatch,row.batch_id);assert_org(db,b.organization_id);B.enrollment_window(db,b)
    return row,b

def student(user=Depends(get_current_user),db:Session=Depends(get_db)):
    if user.role!='student' or not user.is_active:raise HTTPException(403,'Student sign-in is required.')
    onboarding=db.get(M.BatchOnboarding,user.id)
    if onboarding and onboarding.requested_role=='trainer':raise HTTPException(403,'Use the trainer batch-connection screen for this account.')
    return user

@router.post('/api/learning-work/join/preview')
def preview_join(req:CodeInput,user=Depends(student),db:Session=Depends(get_db)):
    code,b=code_for(db,user,req.code);org=db.get(M.Organization,b.organization_id)
    return {'batch':{'id':b.id,'name':b.name,'organizationName':org.name,'timezone':b.timezone,'startsAt':stamp(b.starts_at),'endsAt':stamp(b.ends_at)},'requiresApproval':code.requires_approval}

def request_view(db,row):
    b=db.get(M.OrganizationBatch,row.batch_id);u=db.get(M.User,row.student_id)
    enrollment=db.query(M.OrganizationBatchEnrollment).filter_by(batch_id=b.id,student_id=row.student_id).first()
    return {'requiresApproval':db.get(M.BatchJoinCode,row.code_id).requires_approval,'enrollmentStatus':enrollment.status if enrollment else None,'enrollmentActive':bool(enrollment and enrollment.status=='enrolled'),'id':row.id,'batchId':b.id,'batchName':b.name,'organizationName':db.get(M.Organization,b.organization_id).name,'studentName':u.name,'studentEmail':u.email,'studentId':u.id,'status':row.status,'decisionNote':row.decision_note,'revision':row.revision,'createdAt':stamp(row.created_at)}

def confirm_pending_code(db,user,code,request):
    b=db.get(M.OrganizationBatch,request.batch_id);lock(db,b.organization_id)
    db.refresh(code);db.refresh(request);db.refresh(b)
    if request.status!='pending' or code.requires_approval:return request_view(db,request)
    if code.revoked_at or code.expires_at<=datetime.utcnow():raise HTTPException(400,'This batch code is unavailable. Ask for the current code.')
    assert_org(db,b.organization_id);B.enrollment_window(db,b)
    # This identity already consumed one use when its request was accepted.
    B.enroll(db,b,user,user,'Confirmed enrollment with a valid batch code')
    A.event(db,b.organization_id,user,'batch.enrollment_connected',request.id,changes={'batchId':b.id,'source':'batch_code'})
    db.commit();return request_view(db,request)

@router.post('/api/learning-work/join/requests/{rid}/confirm')
def confirm_request(rid:str,user=Depends(student),db:Session=Depends(get_db)):
    row=db.get(M.BatchEnrollmentRequest,rid)
    if not row or row.student_id!=user.id:raise HTTPException(404,'Enrollment request not found.')
    if row.status!='pending':return request_view(db,row)
    code=db.get(M.BatchJoinCode,row.code_id)
    if code.requires_approval:raise HTTPException(409,'This code requires an admin decision.')
    return confirm_pending_code(db,user,code,row)

@router.post('/api/learning-work/join/requests')
def request_join(req:CodeInput,user=Depends(student),db:Session=Depends(get_db)):
    # Safe retry by the same identity/code remains valid after the last allowed use.
    known=db.query(M.BatchJoinCode).filter_by(code_hash=hashlib.sha256(req.code.strip().encode()).hexdigest()).first()
    previous=db.query(M.BatchEnrollmentRequest).filter_by(code_id=known.id,student_id=user.id).first() if known else None
    if previous:
        if previous.status=='pending' and not known.requires_approval:return confirm_pending_code(db,user,known,previous)
        return request_view(db,previous)
    code,b=code_for(db,user,req.code);lock(db,b.organization_id)
    db.query(M.BatchJoinCode).filter_by(id=code.id).update({'uses':M.BatchJoinCode.uses},synchronize_session=False);db.refresh(code)
    if code.revoked_at or code.expires_at<=datetime.utcnow() or code.uses>=code.max_uses:raise HTTPException(409,'This code is no longer available.')
    row=db.query(M.BatchEnrollmentRequest).filter_by(batch_id=b.id,student_id=user.id).first()
    enrollment=db.query(M.OrganizationBatchEnrollment).filter_by(batch_id=b.id,student_id=user.id,status='enrolled').first()
    if row and (row.status=='pending' and code.requires_approval or row.status=='approved' and enrollment):return request_view(db,row)
    if db.query(M.OrganizationBatchEnrollment).filter_by(batch_id=b.id,student_id=user.id,status='enrolled').first():return {'status':'approved','batchId':b.id,'batchName':b.name}
    if row:
        A.event(db,b.organization_id,user,'batch.enrollment_request_reopened',row.id,changes={'previousStatus':row.status,'previousCodeId':row.code_id,'newCodeId':code.id})
        row.code_id=code.id;row.status='pending';row.decision_note='';row.revision+=1
    else:row=M.BatchEnrollmentRequest(id=uid(),organization_id=b.organization_id,batch_id=b.id,student_id=user.id,code_id=code.id,status='pending');db.add(row)
    code.uses+=1
    if not code.requires_approval:
        B.enroll(db,b,user,user,'Accepted batch join code');row.status='approved';__import__('batch_onboarding').complete(db,user,b.id)
    A.event(db,b.organization_id,user,'batch.enrollment_requested',row.id,changes={'batchId':b.id,'status':row.status});db.commit();return request_view(db,row)

@router.get('/api/learning-work/join/requests')
def my_requests(user=Depends(student),db:Session=Depends(get_db)):
    return [request_view(db,r) for r in db.query(M.BatchEnrollmentRequest).filter_by(student_id=user.id).order_by(M.BatchEnrollmentRequest.created_at.desc())]

class Decision(BaseModel):revision:int;status:str=Field(pattern='^(approved|rejected)$');reason:str=Field(min_length=5,max_length=1000)
@router.post('/api/admin/batches/{bid}/enrollment-requests/{rid}')
def decide_request(bid:str,rid:str,req:Decision,s=Depends(A.require('batches.write')),db:Session=Depends(get_db)):
    b=A.batch(db,s['org_id'],bid);row=db.get(M.BatchEnrollmentRequest,rid)
    if not row or row.batch_id!=bid:raise HTTPException(404,'Enrollment request not found.')
    lock(db,s['org_id'])
    if row.status==req.status:return request_view(db,row)
    A.revise(db,row,req.revision)
    if row.status!='pending':raise HTTPException(409,'This enrollment request has already been decided.')
    if req.status=='approved':
        learner=db.get(M.User,row.student_id);B.enroll(db,b,learner,s['user'],req.reason);__import__('batch_onboarding').complete(db,learner,b.id)
    row.status=req.status;row.decision_note=req.reason;row.decided_by=s['user'].id;A.event(db,b.organization_id,s['user'],'batch.enrollment_request_decided',rid,req.reason,{'status':row.status,'batchId':bid});db.commit();return request_view(db,row)

@router.get('/api/admin/batches/{bid}/admission')
def admission(bid:str,s=Depends(A.require('batches.read')),db:Session=Depends(get_db)):
    b=A.batch(db,s['org_id'],bid);p=db.get(M.BatchAdmissionPolicy,bid)
    return {'trainerRequests':[__import__('batch_onboarding').trainer_view(db,r) for r in db.query(M.TrainerBatchJoinRequest).filter_by(batch_id=bid)],'policy':{'revision':p.revision if p else 0,'opensAt':stamp(p.opens_at) if p else None,'closesAt':stamp(p.closes_at) if p else None},'codes':[{'id':c.id,'expiresAt':stamp(c.expires_at),'requiresApproval':c.requires_approval,'maxUses':c.max_uses,'uses':c.uses,'revoked':bool(c.revoked_at)} for c in db.query(M.BatchJoinCode).filter_by(batch_id=bid)],'requests':[request_view(db,r) for r in db.query(M.BatchEnrollmentRequest).filter_by(batch_id=bid)]}

class StudentIntake(BaseModel):
    name:str=Field(min_length=1,max_length=200)
    email:str=Field(max_length=255)
    phone:str=Field(default='',max_length=80)
    reference:Optional[str]=Field(default=None,max_length=100)
    batch_ids:list[str]=Field(default_factory=list,max_length=100)
    reason:str=Field(min_length=5,max_length=1000)

@router.post('/api/admin/students/intake')
def intake(req:StudentIntake,s=Depends(A.require('people.write')),db:Session=Depends(get_db)):
    from management_portal import email
    recipient=email(req.email);ids=sorted(set(req.batch_ids));batches=[A.batch(db,s['org_id'],bid) for bid in ids]
    lock(db,s['org_id'])
    for b in batches:B.enrollment_window(db,b)
    user=db.query(M.User).filter_by(email=recipient).first();member=db.query(M.OrganizationMembership).filter_by(organization_id=s['org_id'],user_id=user.id).first() if user else None
    onboarding=db.get(M.BatchOnboarding,user.id) if user else None
    if onboarding and onboarding.requested_role=='trainer':raise HTTPException(409,'This identity is applying as a trainer. Review its trainer join request instead of creating a student enrollment.')
    if user and (user.role!='student' or db.get(M.ManagementMember,user.id)):raise HTTPException(409,'This email belongs to another account role.')
    if user and not user.is_active:raise HTTPException(409,'This identity is disabled.')
    profile=db.query(M.OrganizationStudentProfile).filter_by(organization_id=s['org_id'],email=recipient).first()
    if not profile:profile=M.OrganizationStudentProfile(id=uid(),organization_id=s['org_id'],email=recipient,name=req.name.strip());db.add(profile)
    profile.name=req.name.strip();profile.phone=req.phone.strip();profile.reference=(req.reference or '').strip() or None
    if user and member:
        if not member.enabled:raise HTTPException(409,'Restore membership before enrolling this student.')
        for b in batches:B.enroll(db,b,user,s['user'],req.reason)
        profile.user_id=user.id;result={'status':'enrolled' if batches else 'awaiting_enrollment','studentId':user.id,'batchIds':ids}
    else:
        invitation=A.issue(db,s,A.InvitationInput(email=recipient,role='student'))
        for bid in ids:db.add(M.InvitationEnrollmentTarget(id=uid(),invitation_id=invitation['id'],batch_id=bid))
        profile.invitation_id=invitation['id'];result={'status':'invited','invitation':invitation,'batchIds':ids}
    A.event(db,s['org_id'],s['user'],'student.intake_saved',profile.id,req.reason,{'batchIds':ids})
    try:db.commit()
    except IntegrityError:db.rollback();raise HTTPException(409,'Student reference or enrollment already exists. Reload the student list.')
    return result

class StudentRegistration(BaseModel):name:str=Field(min_length=1,max_length=200);email:str=Field(max_length=255);password:str=Field(min_length=8,max_length=128)
@router.post('/api/auth/register-student')
def register_student(req:StudentRegistration,request:Request,db:Session=Depends(get_db)):
    return register_identity(req,request,db)

def register_identity(req,request,db,commit=True):
    from management_portal import email
    from login_security import budget,failed
    if not req.name.strip():raise HTTPException(400,'Enter your full name.')
    recipient=email(req.email);limit=budget(db,'student-registration:'+(request.client.host if request.client else 'unknown'))
    if db.query(M.User).filter_by(email=recipient).first():raise HTTPException(409,'An account exists for this email. Sign in instead.')
    failed(db,limit,100)
    row=M.User(id=uid(),name=req.name.strip(),email=recipient,role='student',is_active=True,hashed_password=get_password_hash(req.password));db.add(row);db.flush();db.add(M.AccountMembership(user_id=row.id,parent_id=None));__import__('batch_onboarding').ensure(db,row)
    if commit:db.commit()
    else:db.flush()
    return {'access_token':create_access_token({'sub':row.id,'role':'student'}),'token_type':'bearer','user_id':row.id,'role':'student','name':row.name}

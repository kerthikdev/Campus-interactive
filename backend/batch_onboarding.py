"""One shared batch code, with server-approved trainer authority and role-aware onboarding."""
import hashlib,json,secrets,uuid
from datetime import datetime,timedelta
from typing import Literal,Optional
from fastapi import APIRouter,Depends,HTTPException,Request
from pydantic import Field
from sqlalchemy.orm import Session
from database import get_db
from auth import get_current_user
import models as M
import batch_authority as B
import batch_connections as C
import organization_portal as A
router=APIRouter()

def role_for(db,user):
    onboarding=db.get(M.BatchOnboarding,user.id)
    return 'trainer' if user.role=='trainer' or onboarding and onboarding.requested_role=='trainer' else 'student'

def ensure(db,user):
    row=db.get(M.BatchOnboarding,user.id)
    if not row and user.role in ('student','trainer'):
        row=M.BatchOnboarding(user_id=user.id,requested_role=user.role);db.add(row);db.flush()
    return row

def complete(db,user,bid):
    row=ensure(db,user)
    if row:row.completed_at=datetime.utcnow();row.confirmed_batch_id=bid

def profile(db,user):
    row=db.get(M.BatchOnboarding,user.id)
    return {'onboardingRequired':bool(row and not row.completed_at),'onboardingRole':row.requested_role if row else user.role,'onboardingBatchId':row.confirmed_batch_id if row else None}

class Registration(C.StudentRegistration):requested_role:Literal['student','trainer']='student'
@router.post('/api/auth/register-account')
def register_account(req:Registration,request:Request,db:Session=Depends(get_db)):
    # A trainer application starts with no trainer role, organization or teaching access.
    # Authority is issued only by the batch admin's approval transaction.
    if not req.name.strip():raise HTTPException(400,'Enter your full name.')
    result=C.register_identity(req,request,db,commit=False)
    user=db.get(M.User,result['user_id']);row=ensure(db,user);row.requested_role=req.requested_role;db.commit()
    return {**result,**profile(db,user)}

def connected(db,user,b):
    membership=db.query(M.OrganizationMembership).filter_by(organization_id=b.organization_id,user_id=user.id,role=user.role,enabled=True).first()
    if not membership:return False
    if user.role=='trainer':return bool(B.permissions_for(db,b,user.id))
    if role_for(db,user)!='student':return False
    return bool(db.query(M.OrganizationBatchEnrollment).filter_by(batch_id=b.id,student_id=user.id,status='enrolled').first())

def code_for(db,user,secret):
    from login_security import budget,failed
    limit=budget(db,'batch-onboarding:'+user.id)
    row=db.query(M.BatchJoinCode).filter_by(code_hash=hashlib.sha256(secret.strip().encode()).hexdigest()).first()
    if not row or row.revoked_at or row.expires_at<=datetime.utcnow():
        failed(db,limit);raise HTTPException(400,'This batch code is invalid, expired or revoked. Ask your admin for the current code.')
    b=db.get(M.OrganizationBatch,row.batch_id);C.assert_org(db,b.organization_id)
    if b.status in ('completed','canceled'):raise HTTPException(409,'This batch is closed to new connections.')
    existing=db.query(M.BatchEnrollmentRequest).filter_by(code_id=row.id,student_id=user.id).first() or db.query(M.TrainerBatchJoinRequest).filter_by(code_id=row.id,user_id=user.id).first()
    if row.uses>=row.max_uses and not connected(db,user,b) and not existing:raise HTTPException(409,'This batch code has reached its usage limit.')
    return row,b

def identity(user=Depends(get_current_user)):
    if user.role not in ('student','trainer') or not user.is_active:raise HTTPException(403,'Sign in as a student or trainer to enter a batch code.')
    return user

@router.post('/api/batch-onboarding/preview')
def preview(req:C.CodeInput,user=Depends(identity),db:Session=Depends(get_db)):
    code,b=code_for(db,user,req.code);org=db.get(M.Organization,b.organization_id);role=role_for(db,user)
    is_connected=connected(db,user,b)
    student_open=True
    if role=='student' and not is_connected:
        try:B.enrollment_window(db,b)
        except HTTPException:student_open=False
    return {'batch':{'id':b.id,'name':b.name,'organizationName':org.name,'timezone':b.timezone,'courseTitle':A.batch_view(db,b)['courseTitle']},'role':role,'connected':is_connected,'canRequest':role=='trainer' or student_open,'requiresApproval':False if is_connected else role=='trainer' or code.requires_approval}

def trainer_view(db,row):
    b=db.get(M.OrganizationBatch,row.batch_id);user=db.get(M.User,row.user_id)
    assignment=db.get(M.BatchTrainerAssignment,row.assignment_id) if row.assignment_id else None
    return {'id':row.id,'kind':'trainer','batchId':b.id,'batchName':b.name,'name':user.name,'email':user.email,'status':row.status,'decisionNote':row.decision_note,'revision':row.revision,'assignmentActive':bool(assignment and B.active(assignment) and B.membership(db,b.organization_id,user.id)),'responsibility':assignment.responsibility if assignment else None}

@router.post('/api/batch-onboarding/connect')
def connect(req:C.CodeInput,user=Depends(identity),db:Session=Depends(get_db)):
    code,b=code_for(db,user,req.code);C.lock(db,b.organization_id);db.refresh(code);db.refresh(b)
    org=db.get(M.Organization,b.organization_id);db.refresh(org);C.assert_org(db,b.organization_id)
    if b.status in ('completed','canceled'):raise HTTPException(409,'This batch is closed to new connections.')
    if code.revoked_at or code.expires_at<=datetime.utcnow():raise HTTPException(409,'The code changed while you were joining. Ask for the current code.')
    role=role_for(db,user)
    if connected(db,user,b):
        complete(db,user,b.id);db.commit();return {'status':'connected','role':user.role,'batchId':b.id}
    if role=='student':
        result=C.request_join(req,user,db)
        if result['status']=='approved' and result.get('enrollmentActive',True):complete(db,user,b.id);db.commit()
        return {**result,'role':'student'}
    prior=db.query(M.TrainerBatchJoinRequest).filter_by(batch_id=b.id,user_id=user.id).first()
    if prior and prior.code_id==code.id:
        if prior.status=='approved':raise HTTPException(409,'A previous trainer assignment has ended. Ask the admin to review access; a join-code retry cannot restore it.')
        return {**trainer_view(db,prior),'role':'trainer'}
    if prior and prior.status=='pending':return {**trainer_view(db,prior),'role':'trainer'}
    if code.uses>=code.max_uses:raise HTTPException(409,'This batch code has reached its usage limit.')
    if user.role=='student' and db.query(M.OrganizationMembership).filter_by(user_id=user.id).first():raise HTTPException(409,'This identity already has student memberships. Use a separate trainer account.')
    if prior:
        A.event(db,b.organization_id,user,'batch.trainer_request_reopened',prior.id,changes={'previousStatus':prior.status,'previousAssignmentId':prior.assignment_id,'newCodeId':code.id})
        row=prior;row.status='pending';row.code_id=code.id;row.decision_note='';row.assignment_id=None;row.revision+=1
    else:
        row=M.TrainerBatchJoinRequest(id=uuid.uuid4().hex,organization_id=b.organization_id,batch_id=b.id,user_id=user.id,code_id=code.id,status='pending');db.add(row)
    code.uses+=1
    A.event(db,b.organization_id,user,'batch.trainer_join_requested',row.id,changes={'batchId':b.id,'requestedRole':'trainer'});db.commit();return {**trainer_view(db,row),'role':'trainer'}

@router.get('/api/batch-onboarding/status')
def status(user=Depends(identity),db:Session=Depends(get_db)):
    trainer=[trainer_view(db,r) for r in db.query(M.TrainerBatchJoinRequest).filter_by(user_id=user.id)]
    student=[{**C.request_view(db,r),'kind':'student'} for r in db.query(M.BatchEnrollmentRequest).filter_by(student_id=user.id)]
    return {**profile(db,user),'role':role_for(db,user),'requests':trainer if role_for(db,user)=='trainer' else student}

class TrainerDecision(C.Decision):
    responsibility:Literal['lead','support','reviewer']='support'
    starts_at:Optional[str]=None
    ends_at:Optional[str]=None
    permissions:Optional[list[str]]=None

@router.post('/api/admin/batches/{bid}/trainer-requests/{rid}')
def decide_trainer(bid:str,rid:str,req:TrainerDecision,s=Depends(A.require('batches.write')),db:Session=Depends(get_db)):
    b=A.batch(db,s['org_id'],bid);C.lock(db,b.organization_id);row=db.get(M.TrainerBatchJoinRequest,rid)
    if not row or row.batch_id!=b.id or row.organization_id!=b.organization_id:raise HTTPException(404,'Trainer join request not found.')
    if row.status==req.status:return trainer_view(db,row)
    if row.status!='pending':raise HTTPException(409,'This request has already been decided.')
    A.revise(db,row,req.revision);user=db.get(M.User,row.user_id)
    if not user or not user.is_active:raise HTTPException(409,'The applicant account is unavailable.')
    row.status=req.status;row.decision_note=req.reason
    A.event(db,b.organization_id,s['user'],'batch.trainer_join_decided',rid,req.reason,{'batchId':bid,'status':row.status})
    if req.status=='rejected':db.commit();return trainer_view(db,row)
    if user.role=='student':
        if role_for(db,user)!='trainer' or db.query(M.OrganizationMembership).filter_by(user_id=user.id).first() or db.get(M.ManagementMember,user.id):raise HTTPException(409,'This account cannot be promoted through a trainer batch request.')
        user.role='trainer';db.flush()
        A.event(db,b.organization_id,s['user'],'account.trainer_approved',user.id,req.reason,{'beforeRole':'student','afterRole':'trainer','batchId':bid})
    membership=db.query(M.OrganizationMembership).filter_by(organization_id=b.organization_id,user_id=user.id).first()
    if membership and (membership.role!='trainer' or not membership.enabled):raise HTTPException(409,'Review this account’s organization membership before approval.')
    if not membership:C.attach_member(db,b.organization_id,user)
    existing=[entry for entry in B.entries(db,b) if entry.trainer_id==user.id and B.active(entry)]
    if existing:
        row.assignment_id=existing[0].id;complete(db,user,bid);db.commit();return trainer_view(db,row)
    # Approval, role/membership creation, assignment and onboarding completion share one commit.
    complete(db,user,bid)
    assignment=C.assign_internal(bid,C.AssignmentInput(trainer_id=user.id,responsibility=req.responsibility,starts_at=req.starts_at,ends_at=req.ends_at,permissions=req.permissions,reason=req.reason),s,db,commit=False)
    row.assignment_id=assignment['id'];db.commit();return trainer_view(db,row)

def issue_initial_code(db,b,user):
    secret='BATCH-'+secrets.token_urlsafe(24)
    row=M.BatchJoinCode(id=uuid.uuid4().hex,organization_id=b.organization_id,batch_id=b.id,code_hash=hashlib.sha256(secret.encode()).hexdigest(),expires_at=datetime.utcnow()+timedelta(days=7),max_uses=b.capacity+10,requires_approval=False,created_by=user.id)
    db.add(row);C.save_code_secret(db,row,secret);A.event(db,b.organization_id,user,'batch.shared_code_created',row.id,changes={'batchId':b.id,'roles':['student','trainer']})
    return {'code':secret,'expiresAt':A.iso(row.expires_at),'maxUses':row.max_uses,'roles':['student','trainer']}

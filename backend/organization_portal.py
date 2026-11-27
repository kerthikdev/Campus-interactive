"""Organization admin core: scoped people, cohorts, sessions and attendance."""
import base64
import csv
import hashlib
import io
import json
import secrets
import time
import uuid
from typing import Optional
from datetime import datetime,timedelta,timezone
from pathlib import Path
from zoneinfo import ZoneInfo,ZoneInfoNotFoundError
from fastapi import APIRouter,Depends,HTTPException,Request,Response
from pydantic import BaseModel,Field
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from database import get_db
from auth import get_current_user,oauth2_scheme,create_access_token,SECRET_KEY,ALGORITHM
from jose import jwt
from organization_access import enabled_org_ids,claim_seat,admin_membership_role,request_org_ids,eligible_for_session,record_enrollment_transition
from management_portal import cipher,totp,iso,usage,subscription_view,invoice_view,date_value
from access_v3 import progress_for,staff_progress
import models
from runtime_config import local_mfa_skipped

router=APIRouter(prefix='/api/admin')
COMMON={'people.read','people.write','batches.read','batches.write','attendance.write','courses.read','reports.read','activity.read','usage.read'}
PERMISSIONS={'owner':COMMON|{'profile.write','billing.read','admins.write','export'},'learning_admin':COMMON}
CATALOG=json.loads((Path(__file__).parent/'admin_catalog.json').read_text())
PLATFORM_COURSES=json.loads((Path(__file__).parent/'platform_courses.json').read_text())

def event(db,org_id,user,action,target,reason='Operation completed',changes=None):
    db.add(models.OrganizationActivity(id=str(uuid.uuid4()),organization_id=org_id,actor_id=user.id,action=action,target_id=target,reason=reason,changes=json.dumps(changes or {})))

def identity(user=Depends(get_current_user),db:Session=Depends(get_db)):
    if user.role!='admin' or db.get(models.ManagementMember,user.id):raise HTTPException(403,'Use an authorized organization-admin identity, not a management account.')
    if not enabled_org_ids(db,user.id):raise HTTPException(403,'No enabled organization admin membership is assigned.')
    return user

def require(permission):
    def check(request:Request,user=Depends(identity),db:Session=Depends(get_db),token=Depends(oauth2_scheme)):
        ids=request_org_ids(db,user);selected=request.headers.get('X-Organization-ID')
        if not selected:
            if len(ids)!=1:raise HTTPException(409,'Select the organization you want to operate.')
            selected=ids[0]
        if selected not in ids:raise HTTPException(403,'This organization is outside your memberships.')
        role=admin_membership_role(db,user.id,selected)
        if permission not in PERMISSIONS.get(role,set()):raise HTTPException(403,'Your organization role does not permit this action.')
        security=db.get(models.OrganizationAdminSecurity,user.id)
        claims=jwt.decode(token,SECRET_KEY,algorithms=[ALGORITHM])
        if not local_mfa_skipped(request) and (not security or not security.mfa_enabled or claims.get('admin_mfa')!=security.session_epoch):raise HTTPException(403,'Organization admin MFA verification is required.')
        return {'user':user,'org_id':selected,'role':role}
    return check

@router.get('/context')
def context(request:Request,user=Depends(identity),db:Session=Depends(get_db),token=Depends(oauth2_scheme)):
    security=db.get(models.OrganizationAdminSecurity,user.id);claims=jwt.decode(token,SECRET_KEY,algorithms=[ALGORITHM])
    skipped=local_mfa_skipped(request)
    return {'organizations':[{'id':org_id,'name':db.get(models.Organization,org_id).name,'timezone':db.get(models.Organization,org_id).timezone,'role':admin_membership_role(db,user.id,org_id),'permissions':sorted(PERMISSIONS[admin_membership_role(db,user.id,org_id)])} for org_id in request_org_ids(db,user)],'mfa':{'enrolled':bool(security and security.mfa_enabled),'verified':skipped or bool(security and security.mfa_enabled and claims.get('admin_mfa')==security.session_epoch),'skipped':skipped}}

@router.post('/mfa/setup')
def mfa_setup(user=Depends(identity),db:Session=Depends(get_db)):
    row=db.get(models.OrganizationAdminSecurity,user.id)
    if row and row.mfa_enabled:raise HTTPException(409,'Authenticator is already enrolled.')
    if not row:row=models.OrganizationAdminSecurity(user_id=user.id);db.add(row)
    if not row.mfa_secret:row.mfa_secret=cipher().encrypt(base64.b32encode(secrets.token_bytes(20)).decode().rstrip('=').encode()).decode()
    db.commit();secret=cipher().decrypt(row.mfa_secret.encode()).decode()
    from urllib.parse import quote
    return {'secret':secret,'uri':f'otpauth://totp/{quote("OrivianCampus Admin:"+user.email)}?secret={secret}&issuer=OrivianCampus%20Admin&digits=6&period=30'}

class CodeInput(BaseModel):code:str=Field(pattern=r'^\d{6}$')
@router.post('/mfa/verify')
def mfa_verify(req:CodeInput,user=Depends(identity),db:Session=Depends(get_db)):
    row=db.get(models.OrganizationAdminSecurity,user.id);now=datetime.utcnow()
    if not row or not row.mfa_secret:raise HTTPException(400,'Set up an authenticator first.')
    if row.locked_until and row.locked_until>now:raise HTTPException(429,'Too many attempts. Try again in five minutes.')
    secret=cipher().decrypt(row.mfa_secret.encode()).decode();step=int(time.time()//30)
    match=next((value for value in (step-1,step,step+1) if value>row.last_totp_step and secrets.compare_digest(totp(secret,value),req.code)),None)
    if match is None:
        row.failed_mfa+=1
        if row.failed_mfa>=5:row.locked_until=now+timedelta(minutes=5);row.failed_mfa=0
        db.commit();raise HTTPException(400,'Invalid or already-used authenticator code.')
    count=db.query(models.OrganizationAdminSecurity).filter_by(user_id=user.id,last_totp_step=row.last_totp_step).update({'mfa_enabled':True,'last_totp_step':match,'failed_mfa':0,'locked_until':None},synchronize_session=False)
    if count!=1:db.rollback();raise HTTPException(409,'Code already used. Wait for the next code.')
    db.commit();return {'access_token':create_access_token({'sub':user.id,'role':user.role,'admin_mfa':row.session_epoch},expires_delta=timedelta(hours=8))}

def member(db,org_id,user_id,role=None,enabled=True):
    row=db.query(models.OrganizationMembership).filter_by(organization_id=org_id,user_id=user_id).first()
    if not row or (role and row.role!=role) or (enabled and not row.enabled):raise HTTPException(400,'Select an enabled member of the same organization.')
    user=db.get(models.User,user_id)
    if enabled and not user.is_active:raise HTTPException(400,'This user identity is inactive.')
    return row

def batch(db,org_id,batch_id):
    row=db.get(models.OrganizationBatch,batch_id)
    if not row or row.organization_id!=org_id:raise HTTPException(404,'Batch not found in this organization.')
    return row

def revise(db,row,revision):
    count=db.query(type(row)).filter_by(id=row.id,revision=revision).update({'revision':type(row).revision+1},synchronize_session=False)
    if count!=1:db.rollback();raise HTTPException(409,'Record changed. Refresh before saving.')

def teacher_name(db,uid):return db.get(models.User,uid).name if uid and db.get(models.User,uid) else None

def enrollment_view(db,row):
    user=db.get(models.User,row.student_id);progress=progress_for(db,user.id);cohort=db.get(models.OrganizationBatch,row.batch_id)
    required={lesson['id'] for module in json.loads(cohort.curriculum_snapshot)['modules'] for lesson in module['lessons']}
    return {'id':row.id,'studentId':user.id,'name':user.name,'email':user.email,'status':row.status,'enrollmentState':row.status,'joinedAt':iso(row.created_at),'completedLessons':[lesson for lesson in progress['completedLessons'] if lesson in required],'studyMinutes':None,'lastActivity':None}


def batch_view(db,row,detail=False):
    snapshot=json.loads(row.curriculum_snapshot);enrollments=db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=row.id,organization_id=row.organization_id).all()
    pending=db.query(models.BatchEnrollmentRequest).filter_by(batch_id=row.id,status='pending').count()
    value={'id':row.id,'name':row.name,'code':row.code,'courseId':row.course_id,'courseIds':[c['id'] for c in snapshot.get('courses',[snapshot])],'courses':[{'id':c['id'],'title':c['title'],'version':c['version']} for c in snapshot.get('courses',[snapshot])],'courseTitle':snapshot['title'],'courseVersion':snapshot['version'],'leadTrainerId':__import__('batch_authority').lead_id(db,row),'trainers':__import__('batch_authority').public_teachers(db,row),'leadTrainerName':teacher_name(db,__import__('batch_authority').lead_id(db,row)),'startsAt':iso(row.starts_at),'endsAt':iso(row.ends_at),'timezone':row.timezone,'capacity':row.capacity,'mode':row.mode,'status':row.status,'revision':row.revision,'students':sum(item.status=='enrolled' for item in enrollments),'pendingStudents':pending}
    if detail:value.update({'curriculum':snapshot,'enrollments':[enrollment_view(db,item) for item in enrollments],'sessions':[session_view(db,item) for item in db.query(models.OrganizationSession).filter_by(batch_id=row.id).order_by(models.OrganizationSession.starts_at)]})
    return value

def session_view(db,row):
    value={'id':row.id,'batchId':row.batch_id,'topic':row.topic,'trainerId':row.trainer_id,'trainerName':teacher_name(db,row.trainer_id),'startsAt':iso(row.starts_at),'endsAt':iso(row.ends_at),'meetingDetails':row.meeting_details,'status':row.status,'revision':row.revision}
    meta=db.get(models.BatchSessionDetails,row.id);locked=db.get(models.AttendanceSubmission,row.id);b=db.get(models.OrganizationBatch,row.batch_id)
    value.update({'timezone':b.timezone,'seriesId':meta.series_id if meta else None,'lessonId':meta.lesson_id if meta else None,'resources':json.loads(meta.resources) if meta else [],'attendanceLocked':bool(locked and locked.locked)})
    plan=db.get(models.BatchClassPlan,row.id)
    value.update({'agenda':plan.agenda if plan else '', 'objectives':plan.objectives if plan else ''})
    return value


@router.get('/people')
def people(role:str='student',q:str='',page:int=1,page_size:int=20,scope=Depends(require('people.read')),db:Session=Depends(get_db)):
    if role not in ('trainer','student','admin') or page<1 or not 1<=page_size<=100:raise HTTPException(400,'Invalid directory filter.')
    rows=db.query(models.OrganizationMembership).filter_by(organization_id=scope['org_id'],role=role).join(models.User,models.User.id==models.OrganizationMembership.user_id)
    if q:rows=rows.filter((models.User.name.ilike('%'+q+'%'))|(models.User.email.ilike('%'+q+'%'))|(models.User.id.ilike('%'+q+'%')))
    total=rows.count();result=[]
    for row in rows.order_by(models.OrganizationMembership.created_at.desc()).offset((page-1)*page_size).limit(page_size):
        user=db.get(models.User,row.user_id);progress=staff_progress(db,scope['user'],user.id)
        enrolled=db.query(models.OrganizationBatchEnrollment).filter_by(organization_id=scope['org_id'],student_id=user.id).all() if role=='student' else []
        assigned=list({b.id:b for b in __import__('batch_authority').batches(db,[scope['org_id']],user.id)+__import__('batch_authority').batches(db,[scope['org_id']],user.id,'work.review')}.values()) if role=='trainer' else []
        result.append({'membershipId':row.id,'id':user.id,'name':user.name,'email':user.email,'enabled':row.enabled,'role':row.role,'adminRole':admin_membership_role(db,user.id,scope['org_id']) if role=='admin' else None,'enrollmentState':('enrolled' if any(e.status=='enrolled' for e in enrolled) else 'awaiting_enrollment') if role=='student' else None,'joinedAt':iso(row.created_at),'completedLessons':progress['completedLessons'],'studyMinutes':progress['studyMinutes'],'lastActivity':progress.get('updatedAt'),'skills':user.skills.split(',') if user.skills else [],'batches':[{'id':item.batch_id,'name':db.get(models.OrganizationBatch,item.batch_id).name,'status':item.status} for item in enrolled] if role=='student' else [{'id':item.id,'name':item.name,'status':item.status} for item in assigned]})
    return {'items':result,'total':total,'page':page}

class InvitationInput(BaseModel):
    email:str=Field(max_length=255)
    role:str=Field(pattern='^(trainer|student|admin)$')
    trainer_id:Optional[str]=None
    batch_id:Optional[str]=None

def issue(db,scope,req):
    from management_portal import email
    recipient=email(req.email)
    # Serialize invitation creation so concurrent imports cannot issue duplicates.
    db.query(models.Organization).filter_by(id=scope['org_id']).update({'revision':models.Organization.revision+1},synchronize_session=False)
    if req.role=='admin' and scope['role']!='owner':raise HTTPException(403,'Only the organization owner can invite additional learning admins.')
    existing=db.query(models.User).filter_by(email=recipient).first()
    onboarding=db.get(models.BatchOnboarding,existing.id) if existing else None
    if req.role=='student' and onboarding and onboarding.requested_role=='trainer':raise HTTPException(409,'This account is applying as a trainer. Share the batch code and review its trainer request instead.')
    applicant=bool(existing and req.role=='trainer' and __import__('organization_access').invitation_account_allowed(db,existing,'trainer'))
    if existing and (existing.role!=req.role and not applicant or db.get(models.ManagementMember,existing.id) or (db.query(models.OrganizationMembership).filter_by(user_id=existing.id,organization_id=scope['org_id']).first() and not (req.role=='student' and req.batch_id))):raise HTTPException(409,'This identity already has a different role or organization membership. Review its existing access.')
    if db.query(models.ReferralInvite).join(models.InvitationOrganization,models.InvitationOrganization.invite_id==models.ReferralInvite.id).filter(models.InvitationOrganization.organization_id==scope['org_id'],models.ReferralInvite.email==recipient,models.ReferralInvite.revoked_at==None,models.ReferralInvite.redeemed_by==None,models.ReferralInvite.expires_at>datetime.utcnow()).first():raise HTTPException(409,'A valid invitation already exists for this email. Revoke it before issuing another.')
    issuer=scope['user'].id
    if req.role=='student' and req.trainer_id:member(db,scope['org_id'],req.trainer_id,'trainer');issuer=req.trainer_id
    target_batch=None
    if req.batch_id:
        target_batch=batch(db,scope['org_id'],req.batch_id)
        if req.role!='student':raise HTTPException(400,'Only student invitations can enroll a batch.')
        if db.get(models.User,issuer).role=='trainer':__import__('batch_authority').require(db,target_batch,issuer,'invites.write')
        __import__('batch_authority').enrollment_window(db,target_batch)
        if db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=target_batch.id,status='enrolled').count()>=target_batch.capacity:raise HTTPException(409,'This batch is full.')
    code='OC4-'+secrets.token_urlsafe(24)
    row=models.ReferralInvite(id=str(uuid.uuid4()),issuer_id=issuer,code_hash=hashlib.sha256(code.encode()).hexdigest(),target_role=req.role,email=recipient,expires_at=datetime.utcnow()+timedelta(days=7))
    db.add(row);db.flush();db.add(models.InvitationOrganization(invite_id=row.id,organization_id=scope['org_id']))
    if target_batch:db.add(models.InvitationBatch(invite_id=row.id,batch_id=target_batch.id))
    if req.role=='admin':db.add(models.OrganizationInvitePolicy(invite_id=row.id,admin_role='learning_admin'))
    event(db,scope['org_id'],scope['user'],'invitation.issued',row.id,changes={'email':recipient,'role':req.role,'trainerId':req.trainer_id})
    return {'id':row.id,'email':recipient,'role':req.role,'code':code,'expiresAt':iso(row.expires_at),'batchId':req.batch_id,'existingAccount':bool(existing)}

@router.post('/invitations')
def invite(req:InvitationInput,scope=Depends(require('people.write')),db:Session=Depends(get_db)):
    result=issue(db,scope,req);db.commit();return result

@router.get('/invitations')
def invitations(scope=Depends(require('people.read')),db:Session=Depends(get_db)):
    rows=db.query(models.ReferralInvite).join(models.InvitationOrganization,models.InvitationOrganization.invite_id==models.ReferralInvite.id).filter(models.InvitationOrganization.organization_id==scope['org_id']).order_by(models.ReferralInvite.created_at.desc())
    return [{'id':row.id,'email':row.email,'role':row.target_role,'status':'accepted' if row.redeemed_by else 'revoked' if row.revoked_at else 'expired' if row.expires_at<=datetime.utcnow() else 'pending','expiresAt':iso(row.expires_at)} for row in rows]

@router.post('/invitations/{invite_id}/revoke')
def revoke(invite_id:str,scope=Depends(require('people.write')),db:Session=Depends(get_db)):
    link=db.get(models.InvitationOrganization,invite_id);row=db.get(models.ReferralInvite,invite_id)
    if not link or link.organization_id!=scope['org_id'] or not row:raise HTTPException(404,'Invitation not found.')
    if row.target_role=='admin' and scope['role']!='owner':raise HTTPException(403,'Owner permission is required.')
    changed=db.query(models.ReferralInvite).filter_by(id=invite_id,redeemed_by=None,revoked_at=None).update({'revoked_at':datetime.utcnow()},synchronize_session=False)
    if not changed:raise HTTPException(409,'Only unused invitations can be revoked.')
    event(db,scope['org_id'],scope['user'],'invitation.revoked',invite_id);db.commit();return {'status':'revoked'}

class MembershipInput(BaseModel):enabled:bool;reason:str=Field(min_length=5,max_length=1000)
@router.post('/people/{user_id}/membership')
def membership(user_id:str,req:MembershipInput,scope=Depends(require('people.write')),db:Session=Depends(get_db)):
    row=member(db,scope['org_id'],user_id,enabled=False)
    if row.role=='admin':
        if scope['role']!='owner':raise HTTPException(403,'Only an owner can change admin memberships.')
        if row.is_primary:raise HTTPException(409,'Transfer the organization owner through Management before disabling this membership.')
    if row.role=='trainer' and not req.enabled:
        affected=db.query(models.OrganizationBatch).filter_by(organization_id=scope['org_id'],lead_trainer_id=user_id).filter(models.OrganizationBatch.status.in_(['draft','enrollment_open','in_progress'])).count()
        future=db.query(models.OrganizationSession).filter_by(organization_id=scope['org_id'],trainer_id=user_id,status='scheduled').filter(models.OrganizationSession.ends_at>datetime.utcnow()).count()
        if future:raise HTTPException(409,'Reassign this trainer’s scheduled classes before disabling membership.')
        if affected:raise HTTPException(409,f'Reassign the {affected} active/draft batches before disabling this trainer.')
    if req.enabled and not row.enabled:claim_seat(db,scope['org_id'],row.role)
    row.enabled=req.enabled
    if not req.enabled:
        revoked=db.get(models.OrganizationMembershipRevocation,row.id)
        if not revoked:revoked=models.OrganizationMembershipRevocation(membership_id=row.id);db.add(revoked)
        revoked.revoked_at=time.time()
    event(db,scope['org_id'],scope['user'],'membership.changed',row.id,req.reason,{'enabled':req.enabled,'userId':user_id});db.commit();return {'status':'updated'}

@router.get('/courses')
def courses(scope=Depends(require('courses.read'))):return CATALOG

@router.get('/course-catalog')
def main_course_catalog(scope=Depends(require('courses.read'))):
    return {'mainCourses':PLATFORM_COURSES,'tracks':CATALOG}

class BatchInput(BaseModel):
    initial_status:str=Field(default='draft',pattern='^(draft|enrollment_open)$')
    issue_join_code:bool=False
    name:str=Field(min_length=2,max_length=200)
    code:str=Field(min_length=2,max_length=40,pattern=r'^[A-Za-z0-9_-]+$')
    course_id:Optional[str]=None
    course_ids:Optional[list[str]]=Field(default=None,min_length=1,max_length=20)
    lead_trainer_id:Optional[str]=None
    starts_at:str
    ends_at:str
    timezone:str
    capacity:int=Field(ge=1,le=100000,strict=True)
    mode:str=Field(pattern='^(live_online|classroom|self_paced|blended)$')

def batch_dates(start,end,zone):
    try:ZoneInfo(zone)
    except (ZoneInfoNotFoundError,ValueError):raise HTTPException(400,'Use a valid IANA timezone.')
    def local(value):
        try:parsed=datetime.fromisoformat(value.replace('Z','+00:00'))
        except ValueError:raise HTTPException(400,'Invalid delivery date.')
        if parsed.tzinfo is None:return __import__('batch_scheduling').wall_time(parsed,zone)
        zoned=parsed
        if parsed.tzinfo is None and zoned.astimezone(timezone.utc).astimezone(ZoneInfo(zone)).replace(tzinfo=None)!=parsed:raise HTTPException(400,'This local time does not exist due to a timezone transition. Choose another time.')
        return zoned.astimezone(timezone.utc).replace(tzinfo=None)
    start,end=local(start),local(end)
    if end<=start:raise HTTPException(400,'Batch end must be later than its start.')
    return start,end

@router.post('/batches')
def create_batch(req:BatchInput,scope=Depends(require('batches.write')),db:Session=Depends(get_db)):
    ids=req.course_ids if req.course_ids is not None else ([req.course_id] if req.course_id else [])
    if not ids or len(set(ids))!=len(ids) or any(cid not in {c['id'] for c in CATALOG} for cid in ids):raise HTTPException(400,'Select one or more valid, distinct platform courses.')
    if req.course_ids is not None and req.course_id and req.course_id not in ids:raise HTTPException(400,'The primary course must be included in the selected courses.')
    selected=[next(c for c in CATALOG if c['id']==cid) for cid in ids]
    if len(req.name.strip())<2:raise HTTPException(400,'Enter a batch name.')
    course=selected[0] if len(selected)==1 else {'id':selected[0]['id'],'title':' + '.join(c['title'] for c in selected),'version':hashlib.sha256(json.dumps(selected,sort_keys=True).encode()).hexdigest()[:16],'courses':selected,'modules':[{**m,'courseId':c['id'],'courseTitle':c['title']} for c in selected for m in c['modules']]}
    if req.lead_trainer_id:member(db,scope['org_id'],req.lead_trainer_id,'trainer')
    start,end=batch_dates(req.starts_at,req.ends_at,req.timezone)
    row=models.OrganizationBatch(id=str(uuid.uuid4()),organization_id=scope['org_id'],name=req.name.strip(),code=req.code.upper(),course_id=course['id'],curriculum_snapshot=json.dumps(course),lead_trainer_id=req.lead_trainer_id,starts_at=start,ends_at=end,timezone=req.timezone,capacity=req.capacity,mode=req.mode,status=req.initial_status,revision=1)
    try:
        db.add(row);db.flush();__import__('batch_authority').seed(db,row)
        shared_code=__import__('batch_onboarding').issue_initial_code(db,row,scope['user']) if req.issue_join_code else None
        event(db,scope['org_id'],scope['user'],'batch.created',row.id,changes={'name':row.name,'courseId':course['id'],'courseIds':ids,'version':course['version']})
        db.commit()
    except IntegrityError:db.rollback();raise HTTPException(409,'This batch reference already exists in your organization.')
    result=batch_view(db,row)
    if shared_code:result['joinCode']=shared_code
    return result

@router.get('/batches')
def batches(scope=Depends(require('batches.read')),db:Session=Depends(get_db)):
    return [batch_view(db,row) for row in db.query(models.OrganizationBatch).filter_by(organization_id=scope['org_id']).order_by(models.OrganizationBatch.created_at.desc())]

@router.get('/batches/{batch_id}')
def batch_detail(batch_id:str,scope=Depends(require('batches.read')),db:Session=Depends(get_db)):return batch_view(db,batch(db,scope['org_id'],batch_id),True)

class BatchChange(BaseModel):revision:int;status:str=Field(pattern='^(draft|enrollment_open|in_progress|completed|canceled)$');lead_trainer_id:Optional[str]=None;reason:str=Field(min_length=5,max_length=1000)
@router.post('/batches/{batch_id}/delivery')
def change_batch(batch_id:str,req:BatchChange,scope=Depends(require('batches.write')),db:Session=Depends(get_db)):
    return change_batch_delivery(batch_id,req,scope,db)

def change_batch_delivery(batch_id,req,scope,db,commit=True):
    row=batch(db,scope['org_id'],batch_id);revise(db,row,req.revision)
    if row.status in ('completed','canceled') and req.status!=row.status:raise HTTPException(409,'Historical batches cannot be reopened in this release. Create a new batch.')
    if req.status=='in_progress' and not req.lead_trainer_id:raise HTTPException(400,'Assign a trainer before starting delivery.')
    if req.lead_trainer_id:member(db,scope['org_id'],req.lead_trainer_id,'trainer')
    db.query(models.Organization).filter_by(id=scope['org_id']).update({'revision':models.Organization.revision+1},synchronize_session=False)
    before={'trainerId':__import__('batch_authority').lead_id(db,row),'status':row.status}
    future=db.query(models.OrganizationSession).filter_by(organization_id=scope['org_id'],batch_id=row.id,status='scheduled').filter(models.OrganizationSession.starts_at>datetime.utcnow()).all()
    if before['trainerId']!=req.lead_trainer_id:
        if future and not req.lead_trainer_id:raise HTTPException(409,'A replacement is required for future sessions.')
        for session in future:
            if session.trainer_id!=before['trainerId']:continue
            conflict=db.query(models.OrganizationSession).filter(models.OrganizationSession.organization_id==scope['org_id'],models.OrganizationSession.trainer_id==req.lead_trainer_id,models.OrganizationSession.batch_id!=row.id,models.OrganizationSession.status=='scheduled',models.OrganizationSession.starts_at<session.ends_at,models.OrganizationSession.ends_at>session.starts_at).first()
            if conflict:raise HTTPException(409,'The replacement trainer has a conflicting session.')
            session.trainer_id=req.lead_trainer_id;session.revision+=1
    reporting_transfers=0
    __import__('batch_authority').sync_lead(db,row,req.lead_trainer_id,scope['user'],req.reason)
    row.lead_trainer_id=req.lead_trainer_id;row.status=req.status
    if req.status=='canceled':
        for session in future:session.status='canceled';session.revision+=1
    event(db,scope['org_id'],scope['user'],'batch.delivery_changed',row.id,req.reason,{'before':before,'after':{'trainerId':row.lead_trainer_id,'status':row.status},'futureSessionsTransferred':len(future),'reportingTransfers':reporting_transfers,'gradingTransfer':'Not implemented; no grading records are rewritten'})
    if commit:db.commit()
    else:db.flush()
    return batch_view(db,row,True)

class EnrollmentInput(BaseModel):student_id:str;status:str=Field(default='enrolled',pattern='^(enrolled|completed|withdrawn)$');reason:str=Field(min_length=5,max_length=1000)
@router.post('/batches/{batch_id}/enrollments')
def enroll(batch_id:str,req:EnrollmentInput,scope=Depends(require('batches.write')),db:Session=Depends(get_db)):
    row=batch(db,scope['org_id'],batch_id);member(db,scope['org_id'],req.student_id,'student',enabled=req.status=='enrolled')
    db.query(models.Organization).filter_by(id=scope['org_id']).update({'revision':models.Organization.revision+1},synchronize_session=False)
    db.refresh(row)
    if row.status in ('completed','canceled'):raise HTTPException(409,'This historical batch is closed to enrollment changes.')
    db.query(models.OrganizationBatch).filter_by(id=row.id).update({'revision':models.OrganizationBatch.revision+1},synchronize_session=False)
    enrollment=db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=row.id,student_id=req.student_id).first()
    if req.status=='enrolled' and (not enrollment or enrollment.status!='enrolled'):
        __import__('batch_authority').enrollment_window(db,row)
        used=db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=row.id,status='enrolled').count()
        if used>=row.capacity:raise HTTPException(409,'Batch capacity has been reached.')
    if not enrollment:
        if req.status!='enrolled':raise HTTPException(400,'Student is not enrolled in this batch.')
        enrollment=models.OrganizationBatchEnrollment(id=str(uuid.uuid4()),organization_id=scope['org_id'],batch_id=row.id,student_id=req.student_id,status=req.status);db.add(enrollment)
    else:
        record_enrollment_transition(db,enrollment,req.status)
        enrollment.status=req.status
    enrollment.withdrawn_at=datetime.utcnow() if req.status=='withdrawn' else None
    event(db,scope['org_id'],scope['user'],'batch.enrollment_changed',enrollment.id,req.reason,{'batchId':row.id,'studentId':req.student_id,'status':req.status,'progressPreserved':True})
    if req.status=='enrolled':
        db.flush();__import__('batch_authority').confirm_student_connection(db,row,db.get(models.User,req.student_id),scope['user'],req.reason)
    try:db.commit()
    except IntegrityError:db.rollback();raise HTTPException(409,'Enrollment already exists. Refresh the batch.')
    return batch_view(db,row,True)

class SessionInput(BaseModel):
    topic:str=Field(min_length=2,max_length=250)
    trainer_id:str
    starts_at:str
    ends_at:str
    meeting_details:str=Field(min_length=3,max_length=1000)

@router.post('/batches/{batch_id}/sessions')
def schedule(batch_id:str,req:SessionInput,scope=Depends(require('batches.write')),db:Session=Depends(get_db)):
    row=batch(db,scope['org_id'],batch_id)
    if row.status in ('completed','canceled'):raise HTTPException(409,'Historical batches cannot receive new sessions.')
    member(db,scope['org_id'],req.trainer_id,'trainer')
    __import__('batch_authority').validate_instructor(db,row,req.trainer_id,*batch_dates(req.starts_at,req.ends_at,row.timezone))
    if len(req.topic.strip())<2 or len(req.meeting_details.strip())<3:raise HTTPException(400,'Topic and meeting details must not be blank.')
    start,end=batch_dates(req.starts_at,req.ends_at,row.timezone)
    if start<row.starts_at or end>row.ends_at:raise HTTPException(400,'Session must fall within the batch delivery dates.')
    # Serialize scheduling in the organization before checking trainer and batch overlaps.
    db.query(models.Organization).filter_by(id=scope['org_id']).update({'revision':models.Organization.revision+1},synchronize_session=False)
    conflict=db.query(models.OrganizationSession).filter(models.OrganizationSession.organization_id==scope['org_id'],models.OrganizationSession.status=='scheduled',models.OrganizationSession.starts_at<end,models.OrganizationSession.ends_at>start,((models.OrganizationSession.trainer_id==req.trainer_id)|(models.OrganizationSession.batch_id==batch_id))).first()
    if conflict:raise HTTPException(409,'Trainer or batch already has a session in this time window.')
    session=models.OrganizationSession(id=str(uuid.uuid4()),organization_id=scope['org_id'],batch_id=batch_id,trainer_id=req.trainer_id,topic=req.topic.strip(),starts_at=start,ends_at=end,meeting_details=req.meeting_details.strip(),status='scheduled',revision=1)
    db.add(session);event(db,scope['org_id'],scope['user'],'session.scheduled',session.id,changes={'batchId':batch_id,'trainerId':req.trainer_id,'startsAt':iso(start)})
    db.commit();return session_view(db,session)

class SessionChange(BaseModel):revision:int;status:str=Field(pattern='^(completed|canceled)$');reason:str=Field(min_length=5,max_length=1000)
@router.post('/sessions/{session_id}/status')
def session_status(session_id:str,req:SessionChange,scope=Depends(require('batches.write')),db:Session=Depends(get_db)):
    row=db.get(models.OrganizationSession,session_id)
    if not row or row.organization_id!=scope['org_id']:raise HTTPException(404,'Session not found.')
    if row.status=='canceled' and req.status=='completed':raise HTTPException(409,'Canceled sessions cannot be marked delivered.')
    if row.status=='completed' and req.status!='completed':raise HTTPException(409,'Completed teaching history cannot be canceled.')
    if req.status=='completed' and row.ends_at>datetime.utcnow():raise HTTPException(400,'A session cannot be completed before its scheduled end.')
    revise(db,row,req.revision);before=row.status;row.status=req.status
    if req.status=='completed':
        from batch_control import apply_approved_leaves
        apply_approved_leaves(db,row,scope['user'])
    event(db,scope['org_id'],scope['user'],'session.status_changed',row.id,req.reason,{'before':before,'after':req.status});db.commit();return session_view(db,row)

@router.get('/sessions/{session_id}/attendance')
def attendance(session_id:str,scope=Depends(require('batches.read')),db:Session=Depends(get_db)):
    session=db.get(models.OrganizationSession,session_id)
    if not session or session.organization_id!=scope['org_id']:raise HTTPException(404,'Session not found.')
    enrollment=[e for e in db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=session.batch_id,organization_id=scope['org_id']) if eligible_for_session(db,e,session)]
    records={row.student_id:row for row in db.query(models.OrganizationAttendance).filter_by(session_id=session.id,organization_id=scope['org_id'])}
    return {'session':{**session_view(db,session),'attendanceLocked':bool(db.get(models.AttendanceSubmission,session.id) and db.get(models.AttendanceSubmission,session.id).locked)},'policy':'Present and late receive full attendance credit. Absent is recorded non-attendance. Excused, canceled and not-recorded entries are excluded from the percentage; missing records remain visible. Admin corrections require a reason and are audited.','rows':[{'studentId':row.student_id,'name':db.get(models.User,row.student_id).name,'approvedLeave':bool(__import__('batch_control').covers_leave(db,session,row.student_id)),'status':records[row.student_id].status if row.student_id in records else 'not_recorded'} for row in enrollment]}

class AttendanceItem(BaseModel):student_id:str;status:str=Field(pattern='^(present|absent|late|excused|not_recorded)$')
class AttendanceInput(BaseModel):revision:int;reason:str=Field(min_length=5,max_length=1000);rows:list[AttendanceItem]=Field(max_length=500);finalize:bool=False
@router.post('/sessions/{session_id}/attendance')
def save_attendance(session_id:str,req:AttendanceInput,scope=Depends(require('attendance.write')),db:Session=Depends(get_db)):
    session=db.get(models.OrganizationSession,session_id)
    if not session or session.organization_id!=scope['org_id']:raise HTTPException(404,'Session not found.')
    if session.status!='completed':raise HTTPException(409,'Record attendance only for a completed session.')
    lock=db.get(models.AttendanceSubmission,session_id)
    if lock and lock.locked:raise HTTPException(409,'Attendance is finalized. Ask an admin to unlock corrections with an audit reason.')
    revise(db,session,req.revision)
    if len({item.student_id for item in req.rows})!=len(req.rows):raise HTTPException(400,'A student may appear only once.')
    before=[]
    for item in req.rows:
        enrollment=db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=session.batch_id,student_id=item.student_id,organization_id=scope['org_id']).first()
        if not enrollment or not eligible_for_session(db,enrollment,session):raise HTTPException(400,'Attendance student was not enrolled at the time of this session.')
        record=db.query(models.OrganizationAttendance).filter_by(session_id=session.id,student_id=item.student_id).first()
        from batch_control import covers_leave
        if item.status in ('absent','not_recorded') and covers_leave(db,session,item.student_id):raise HTTPException(400,'An approved full-session leave must remain excused, present or late; it cannot become absent.')
        before.append({'studentId':item.student_id,'before':record.status if record else 'not_recorded','after':item.status})
        if not record:record=models.OrganizationAttendance(id=str(uuid.uuid4()),organization_id=scope['org_id'],session_id=session.id,student_id=item.student_id);db.add(record)
        record.status=item.status;record.recorded_by=scope['user'].id;record.updated_at=datetime.utcnow()
    if req.finalize:
        db.flush()
        state=attendance(session_id,scope=scope,db=db)
        if any(row['status']=='not_recorded' for row in state['rows']):raise HTTPException(409,'Record every eligible enrollment before finalizing attendance.')
        if not lock:lock=models.AttendanceSubmission(session_id=session_id,submitted_by=scope['user'].id);db.add(lock)
        lock.locked=True;lock.submitted_by=scope['user'].id;lock.submitted_at=datetime.utcnow()
        event(db,scope['org_id'],scope['user'],'attendance.finalized',session_id,req.reason)
    event(db,scope['org_id'],scope['user'],'attendance.corrected',session.id,req.reason,{'records':before});db.commit();return {'status':'saved'}

def attendance_summary(db,org_id,student_id):
    records=db.query(models.OrganizationAttendance).join(models.OrganizationSession,models.OrganizationSession.id==models.OrganizationAttendance.session_id).filter(models.OrganizationAttendance.organization_id==org_id,models.OrganizationAttendance.student_id==student_id,models.OrganizationSession.status=='completed').all()
    counted=[row for row in records if row.status in ('present','late','absent')]
    return {'percentage':round(sum(row.status in ('present','late') for row in counted)/len(counted)*100) if counted else None,'recorded':len(counted),'excused':sum(row.status=='excused' for row in records)}

@router.get('/reports')
def reports(scope=Depends(require('reports.read')),db:Session=Depends(get_db)):
    org_id=scope['org_id'];settings=db.get(models.OrganizationLearningSettings,org_id);threshold=settings.attendance_threshold if settings else 75
    rows=[];now=datetime.utcnow()
    for membership in db.query(models.OrganizationMembership).filter_by(organization_id=org_id,role='student'):
        user=db.get(models.User,membership.user_id);progress=staff_progress(db,scope['user'],user.id);last=date_value(progress['updatedAt']) if progress.get('updatedAt') else None
        reasons=[]
        if membership.enabled and last and last<now-timedelta(days=7):reasons.append('No recorded learning activity for at least 7 days')
        attendance=attendance_summary(db,org_id,user.id)
        if membership.enabled and attendance['percentage'] is not None and attendance['percentage']<threshold:reasons.append(f'Attendance below {threshold}% across {attendance["recorded"]} recorded held sessions')
        rows.append({'studentId':user.id,'name':user.name,'email':user.email,'enabled':membership.enabled,'studyMinutes':progress['studyMinutes'],'completedLessons':progress['completedLessons'],'lastActivity':iso(last),'attendance':attendance,'attentionReasons':reasons})
    return {'asOf':iso(now),'scope':'Current organization memberships; activity window: last 7 days. Attendance: all recorded held sessions.','attendanceThreshold':threshold,'students':rows,'certificates':{'status':'not_implemented','reason':'Completion eligibility and certificate issuance are not part of this core release.'}}

@router.get('/dashboard')
def dashboard(scope=Depends(require('people.read')),db:Session=Depends(get_db)):
    org_id=scope['org_id'];now=datetime.utcnow();batch_rows=db.query(models.OrganizationBatch).filter_by(organization_id=org_id).all()
    report=reports(scope,db);invite_rows=invitations(scope,db);seats=usage(db,org_id);actions=[]
    for row in batch_rows:
        if row.status in ('enrollment_open','in_progress') and not __import__('batch_authority').lead_id(db,row):actions.append({'id':'trainer-'+row.id,'title':'Batch has no lead trainer','detail':row.name,'link':'/admin/batches/'+row.id,'severity':'high'})
    for student in report['students']:
        if student['attentionReasons']:actions.append({'id':student['studentId'],'title':'Student follow-up needed','detail':student['name']+' · '+'; '.join(student['attentionReasons']),'link':'/admin/reports','severity':'medium'})
    for role,value in seats.items():
        if value['limit'] and value['used']/value['limit']>=.9:actions.append({'id':role,'title':role.title()+' seat allowance nearly full','detail':f'{value["used"]} / {value["limit"]} enabled memberships','link':'/admin/usage','severity':'medium'})
    for row in invite_rows:
        if row['status']=='pending' and date_value(row['expiresAt'])<now+timedelta(days=2):actions.append({'id':row['id'],'title':'Invitation expires soon','detail':row['email'],'link':'/admin/people/'+('trainers' if row['role']=='trainer' else 'students' if row['role']=='student' else 'admins'),'severity':'medium'})
    sub=db.get(models.OrganizationSubscription,org_id)
    if sub and now<sub.period_end<now+timedelta(days=5) and scope['role']=='owner':actions.append({'id':'renewal','title':'Subscription period ends soon','detail':iso(sub.period_end),'link':'/admin/billing','severity':'medium'})
    return {'asOf':iso(now),'metrics':{'students':seats['student']['used'],'trainers':seats['trainer']['used'],'runningBatches':sum(row.status=='in_progress' for row in batch_rows),'platformCourses':len(PLATFORM_COURSES),'platformTracks':len(CATALOG),'pendingInvitations':sum(row['status']=='pending' for row in invite_rows),'studentsNeedingAttention':sum(bool(row['attentionReasons']) for row in report['students'])},'actions':actions,'batches':[batch_view(db,row) for row in batch_rows[:5]],'onboarding':[{'title':'Organization profile and timezone configured','done':True,'link':'/admin/settings'},{'title':'Invite trainers','done':seats['trainer']['used']>0 or any(row['role']=='trainer' for row in invite_rows),'link':'/admin/people/trainers'},{'title':'Create a batch and assign learning','done':len(batch_rows)>0,'link':'/admin/batches'},{'title':'Add or invite students','done':seats['student']['used']>0 or any(row['role']=='student' for row in invite_rows),'link':'/admin/people/students'},{'title':'Schedule the first session','done':db.query(models.OrganizationSession).filter_by(organization_id=org_id).count()>0,'link':'/admin/batches'}]}

@router.get('/profile')
def profile(scope=Depends(require('people.read')),db:Session=Depends(get_db)):
    org=db.get(models.Organization,scope['org_id']);settings=db.get(models.OrganizationLearningSettings,org.id)
    return {'id':org.id,'name':org.name,'contactName':org.contact_name,'contactEmail':org.contact_email,'timezone':org.timezone,'country':org.country,'revision':org.revision,'attendanceThreshold':settings.attendance_threshold if settings else 75}

class ProfileInput(BaseModel):revision:int;contact_name:str=Field(min_length=1,max_length=200);contact_email:str;timezone:str;attendance_threshold:int=Field(ge=0,le=100,strict=True);reason:str=Field(min_length=5,max_length=1000)
@router.patch('/profile')
def update_profile(req:ProfileInput,scope=Depends(require('profile.write')),db:Session=Depends(get_db)):
    from management_portal import email,check_revision
    org=db.get(models.Organization,scope['org_id'])
    try:ZoneInfo(req.timezone)
    except (ZoneInfoNotFoundError,ValueError):raise HTTPException(400,'Invalid organization timezone.')
    if not req.contact_name.strip():raise HTTPException(400,'Contact name must not be blank.')
    check_revision(db,org,req.revision);org.contact_name=req.contact_name.strip();org.contact_email=email(req.contact_email);org.timezone=req.timezone
    row=db.get(models.OrganizationLearningSettings,org.id)
    if not row:row=models.OrganizationLearningSettings(organization_id=org.id);db.add(row)
    row.attendance_threshold=req.attendance_threshold;row.updated_at=datetime.utcnow()
    event(db,org.id,scope['user'],'organization.learning_settings_changed',org.id,req.reason,{'timezone':org.timezone,'attendanceThreshold':req.attendance_threshold});db.commit();return profile(scope,db)

@router.get('/usage')
def organization_usage(scope=Depends(require('usage.read')),db:Session=Depends(get_db)):
    return {'seats':usage(db,scope['org_id']),'labs':{'status':'not_connected','reason':'BYO SSH servers; no platform-managed cloud lab runtime, credits or estimated costs.'},'storage':{'status':'not_metered'}}

@router.get('/billing')
def billing(scope=Depends(require('billing.read')),db:Session=Depends(get_db)):
    org=db.get(models.Organization,scope['org_id']);sub=db.get(models.OrganizationSubscription,org.id)
    return {'billingEmail':org.billing_email,'subscription':subscription_view(db,sub) if sub else None,'invoices':[invoice_view(row) for row in db.query(models.ManagementInvoice).filter_by(organization_id=org.id).order_by(models.ManagementInvoice.issued_at.desc())],'usage':usage(db,org.id),'policy':'Read-only. Request plan or billing changes from Management. Admins cannot mark invoices paid or alter entitlements.'}

def redact_private(value):
    if isinstance(value,dict):return {k:redact_private(v) for k,v in value.items() if k not in ('privateNotes','private_notes')}
    if isinstance(value,list):return [redact_private(v) for v in value]
    return value

@router.get('/activity')
def activity(page:int=1,scope=Depends(require('activity.read')),db:Session=Depends(get_db)):
    if page<1:raise HTTPException(400,'Invalid page.')
    query=db.query(models.OrganizationActivity).filter_by(organization_id=scope['org_id'])
    return {'total':query.count(),'page':page,'items':[{'id':row.id,'actorName':teacher_name(db,row.actor_id),'action':row.action,'targetId':row.target_id,'reason':row.reason,'result':row.result,'changes':redact_private(json.loads(row.changes)),'at':iso(row.created_at)} for row in query.order_by(models.OrganizationActivity.created_at.desc()).offset((page-1)*30).limit(30)]}

class ImportPreview(BaseModel):content:str=Field(max_length=100000);role:str=Field(pattern='^(trainer|student)$');trainer_id:Optional[str]=None;batch_id:Optional[str]=None
@router.post('/imports/preview')
def preview_import(req:ImportPreview,scope=Depends(require('people.write')),db:Session=Depends(get_db)):
    from management_portal import email
    if req.role=='student' and req.trainer_id:member(db,scope['org_id'],req.trainer_id,'trainer')
    if req.batch_id:
        target=batch(db,scope['org_id'],req.batch_id)
        if req.role!='student':raise HTTPException(400,'Only student invitations can enroll batches.')
        if target.status not in ('enrollment_open','in_progress'):raise HTTPException(400,'Choose a batch that is accepting enrollment.')
        __import__('batch_authority').enrollment_window(db,target)
        if req.trainer_id and not __import__('batch_authority').allowed(db,target,req.trainer_id,'invites.write'):raise HTTPException(400,'This trainer is not assigned enrollment responsibility for the selected batch.')
    reader=csv.DictReader(io.StringIO(req.content.lstrip('\ufeff')))
    if not reader.fieldnames or 'email' not in reader.fieldnames:raise HTTPException(400,'CSV must have an email column. Optional name is informational only.')
    rows=[];seen=set();valid=[]
    for index,row in enumerate(reader,start=2):
        if index>101:raise HTTPException(400,'Import supports up to 100 rows at a time.')
        value=(row.get('email') or '').strip().lower();error=None
        try:email(value)
        except HTTPException:error='Invalid email'
        if value in seen:error='Duplicate in upload'
        seen.add(value)
        if db.query(models.User).filter_by(email=value).first():error='Existing identity: use the current membership, or contact Management'
        if db.query(models.ReferralInvite).join(models.InvitationOrganization,models.InvitationOrganization.invite_id==models.ReferralInvite.id).filter(models.InvitationOrganization.organization_id==scope['org_id'],models.ReferralInvite.email==value,models.ReferralInvite.redeemed_by==None,models.ReferralInvite.revoked_at==None,models.ReferralInvite.expires_at>datetime.utcnow()).first():error='Active invitation already exists'
        rows.append({'row':index,'email':value,'error':error})
        if not error:valid.append(value)
    token=create_access_token({'sub':scope['user'].id,'import_org':scope['org_id'],'import_rows':valid,'import_role':req.role,'trainer_id':req.trainer_id,'batch_id':req.batch_id},expires_delta=timedelta(minutes=10))
    seats=usage(db,scope['org_id'])[req.role]
    if req.batch_id and len(valid)>target.capacity-db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=target.id,status='enrolled').count():raise HTTPException(409,'The import exceeds the batch available seats.')
    return {'batchId':req.batch_id,'rows':rows,'validCount':len(valid),'availableSeats':max(0,seats['limit']-seats['used']),'previewToken':token}

class ImportConfirm(BaseModel):preview_token:str=Field(max_length=40000)
@router.post('/imports/confirm')
def confirm_import(req:ImportConfirm,scope=Depends(require('people.write')),db:Session=Depends(get_db)):
    try:claims=jwt.decode(req.preview_token,SECRET_KEY,algorithms=[ALGORITHM])
    except Exception:raise HTTPException(400,'Import preview expired. Preview the CSV again.')
    if claims.get('sub')!=scope['user'].id or claims.get('import_org')!=scope['org_id'] or claims.get('import_role') not in ('trainer','student'):raise HTTPException(403,'This import belongs to another organization or operator.')
    seats=usage(db,scope['org_id'])[claims['import_role']]
    if len(claims['import_rows'])>seats['limit']-seats['used']:raise HTTPException(409,'Available enabled-member seats are below the import size. Adjust the import or request more allowance.')
    result=[]
    for email in claims['import_rows']:
        try:
            with db.begin_nested():value=issue(db,scope,InvitationInput(email=email,role=claims['import_role'],trainer_id=claims.get('trainer_id'),batch_id=claims.get('batch_id')))
            result.append({'email':email,'status':'created','invitation':value})
        except HTTPException as error:result.append({'email':email,'status':'skipped','reason':str(error.detail)})
    db.commit();return {'rows':result,'delivery':'Codes returned once for manual sharing. No automatic email has been sent.'}

@router.get('/person/{user_id}')
def person_detail(user_id:str,scope=Depends(require('people.read')),db:Session=Depends(get_db)):
    membership=member(db,scope['org_id'],user_id,enabled=False);user=db.get(models.User,user_id);progress=progress_for(db,user.id)
    enrollments=db.query(models.OrganizationBatchEnrollment).filter_by(organization_id=scope['org_id'],student_id=user.id).all()
    course_progress=[]
    for enrollment in enrollments:
        cohort=db.get(models.OrganizationBatch,enrollment.batch_id);snapshot=json.loads(cohort.curriculum_snapshot)
        ids=[lesson['id'] for module in snapshot['modules'] for lesson in module['lessons']];done=sum(value in set(progress['completedLessons']) for value in ids)
        course_progress.append({'batchId':cohort.id,'batchName':cohort.name,'courseTitle':snapshot['title'],'version':snapshot['version'],'status':enrollment.status,'done':done,'total':len(ids),'percentage':round(done/len(ids)*100) if ids else 0})
    return {'id':user.id,'name':user.name,'email':user.email,'role':membership.role,'enabled':membership.enabled,'joinedAt':iso(membership.created_at),'studyMinutes':progress['studyMinutes'],'lastActivity':progress.get('updatedAt'),'courses':course_progress,'attendance':attendance_summary(db,scope['org_id'],user.id),'assignedBatches':[batch_view(db,row) for row in db.query(models.OrganizationBatch).filter_by(organization_id=scope['org_id'],lead_trainer_id=user.id)] if user.role=='trainer' else [],'privacy':'Personal lesson notes and platform-management internal notes are not returned.'}

@router.get('/people-export')
def export_people(role:str='student',q:str='',scope=Depends(require('export')),db:Session=Depends(get_db)):
    if role not in ('trainer','student','admin'):raise HTTPException(400,'Invalid people role.')
    rows=[];page=1
    while True:
        result=people(role=role,q=q,page=page,page_size=100,scope=scope,db=db);rows.extend(result['items'])
        if len(rows)>=result['total']:break
        page+=1
        if page>100:raise HTTPException(400,'Export is too large. Narrow your search.')
    stream=io.StringIO();writer=csv.writer(stream);writer.writerow(['ID','Name','Email','Membership','Study minutes','Last activity UTC'])
    def safe(value):return "'"+str(value) if str(value).lstrip().startswith(('=','+','-','@')) else value
    for row in rows:writer.writerow([row['id'],safe(row['name']),safe(row['email']),'active' if row['enabled'] else 'disabled',row['studyMinutes'],row['lastActivity'] or ''])
    event(db,scope['org_id'],scope['user'],'people.exported',role,changes={'rows':len(rows),'query':q});db.commit()
    return Response(stream.getvalue(),media_type='text/csv',headers={'Content-Disposition':f'attachment; filename="{role}s.csv"'})


class BatchAssignmentItem(BaseModel):id:str;revision:int
class BatchAssignments(BaseModel):
    batches:list[BatchAssignmentItem]=Field(min_length=1,max_length=500)
    trainer_id:str
    reason:str=Field(min_length=5,max_length=1000)
@router.post('/batch-assignments')
def assign_batches(req:BatchAssignments,scope=Depends(require('batches.write')),db:Session=Depends(get_db)):
    member(db,scope['org_id'],req.trainer_id,'trainer')
    if len({r.id for r in req.batches})!=len(req.batches):raise HTTPException(400,'Select each batch once.')
    if len(req.reason.strip())<5:raise HTTPException(400,'Enter an assignment reason.')
    rows=[batch(db,scope['org_id'],r.id) for r in req.batches]
    if any(r.status in ('completed','canceled') for r in rows):raise HTTPException(409,'Historical batches cannot be reassigned.')
    for r,item in zip(rows,req.batches):
        change_batch_delivery(r.id,BatchChange(revision=item.revision,status=r.status,lead_trainer_id=req.trainer_id,reason=req.reason),scope,db,commit=False)
    db.commit();return {'assigned':len(rows),'trainerId':req.trainer_id}

class BatchCoursesEdit(BaseModel):
    revision:int
    course_ids:list[str]=Field(min_length=1,max_length=20)
    reason:str=Field(min_length=5,max_length=1000)
@router.put('/batches/{bid}/courses')
def edit_batch_courses(bid:str,req:BatchCoursesEdit,scope=Depends(require('batches.write')),db:Session=Depends(get_db)):
    row=batch(db,scope['org_id'],bid)
    if row.status in ('completed','canceled'):raise HTTPException(409,'Historical batch requirements cannot be changed.')
    if len(req.reason.strip())<5:raise HTTPException(400,'Enter a curriculum change reason.')
    catalog={c['id']:c for c in CATALOG}
    if len(set(req.course_ids))!=len(req.course_ids) or any(cid not in catalog for cid in req.course_ids):raise HTTPException(400,'Choose distinct platform courses.')
    previous=json.loads(row.curriculum_snapshot);old={c['id']:c for c in previous.get('courses',[previous])}
    selected=[old.get(cid,catalog[cid]) for cid in req.course_ids]
    kept={l['id'] for c in selected for m in c['modules'] for l in m['lessons']}
    for record in db.query(models.TrainerWorkspaceRecord).filter_by(batch_id=bid):
        lesson=json.loads(record.payload).get('lesson_id')
        if lesson and lesson not in kept:raise HTTPException(409,'A removed course has lesson plans or teaching records. Keep it to preserve teaching history.')
    kept_modules={m['id'] for c in selected for m in c['modules']}
    for work in db.query(models.WorkItem).filter_by(organization_id=scope['org_id']):
        versions=[json.loads(work.draft)]+[json.loads(v.spec) for v in db.query(models.WorkVersion).filter_by(work_id=work.id)]
        for spec in versions:
            if bid in spec.get('batchIds',[]) and ((spec.get('courseId') and spec['courseId'] not in req.course_ids) or (spec.get('moduleId') and spec['moduleId'] not in kept_modules) or (spec.get('lessonId') and spec['lessonId'] not in kept) or not set(spec.get('prerequisiteLessons',[])).issubset(kept)):raise HTTPException(409,'Shared work links to a removed course, module, lesson or prerequisite. Keep it to preserve activity requirements and published versions.')
    if any(board.lesson_id and board.lesson_id not in kept for board in db.query(models.ClassroomBoard).filter_by(batch_id=bid)):raise HTTPException(409,'A classroom board links to a removed lesson. Keep that track to preserve class notes.')
    linked=db.query(models.BatchSessionDetails).join(models.OrganizationSession,models.OrganizationSession.id==models.BatchSessionDetails.session_id).filter(models.OrganizationSession.batch_id==bid).all()
    if any(row.lesson_id and row.lesson_id not in kept for row in linked):raise HTTPException(409,'A class links to a removed course lesson. Keep that course to preserve class history.')
    revised=selected[0] if len(selected)==1 else {'id':selected[0]['id'],'title':' + '.join(c['title'] for c in selected),'version':hashlib.sha256(json.dumps(selected,sort_keys=True).encode()).hexdigest()[:16],'courses':selected,'modules':[{**m,'courseId':c['id'],'courseTitle':c['title']} for c in selected for m in c['modules']]}
    revise(db,row,req.revision);row.course_id=revised['id'];row.curriculum_snapshot=json.dumps(revised)
    event(db,scope['org_id'],scope['user'],'batch.courses_changed',bid,req.reason,{'before':list(old),'after':req.course_ids,'previousSnapshot':previous})
    db.commit();return batch_view(db,row,True)

def batch_deletion_check(db,row):
    """Explain every protected reference before offering permanent deletion."""
    bid=row.id
    references=[(models.ClassroomBoard,'classroom_boards','Saved classroom boards'),(models.OrganizationBatchEnrollment,'enrollments','Student enrollment records'),(models.OrganizationSession,'sessions','Class sessions'),(models.TrainerWorkspaceRecord,'teaching_records','Teaching records'),(models.TrainerAssessment,'assessments','Assessments'),(models.InvitationBatch,'invitations','Batch invitations'),(models.BatchTeachingTask,'tasks','Teaching tasks'),(models.BatchLeaveRequest,'leave','Leave requests'),(models.WorkDistribution,'distributions','Published work distributions'),(models.WorkAssignment,'work_assignments','Student work assignments'),(models.WorkTeam,'teams','Project teams'),(models.BatchEnrollmentRequest,'student_requests','Student admission requests'),(models.InvitationEnrollmentTarget,'invitation_targets','Invitation enrollment targets'),(models.TrainerBatchJoinRequest,'trainer_requests','Trainer admission requests')]
    blockers=[]
    for model,key,label in references:
        count=db.query(model).filter_by(batch_id=bid).count()
        if count:blockers.append({'key':key,'label':label,'count':count})
    linked=sum(bid in json.loads(w.draft).get('batchIds',[]) for w in db.query(models.WorkItem).filter_by(organization_id=row.organization_id))
    if linked:blockers.append({'key':'shared_work','label':'Linked assignments, tasks or projects','count':linked})
    used=db.query(models.BatchJoinCode).filter_by(batch_id=bid).filter(models.BatchJoinCode.uses>0).count()
    if used:blockers.append({'key':'used_codes','label':'Used admission codes','count':used})
    confirmed=db.query(models.BatchOnboarding).filter_by(confirmed_batch_id=bid).count()
    if confirmed:blockers.append({'key':'connections','label':'Confirmed account connections','count':confirmed})
    assignments=db.query(models.BatchTrainerAssignment).filter_by(batch_id=bid).all()
    explicit=sum(r.reason!='Preserved existing lead assignment' for r in assignments)
    if explicit:blockers.append({'key':'trainer_assignments','label':'Trainer assignment history','count':explicit})
    return {'canDelete':not blockers,'blockers':blockers,'status':row.status,'revision':row.revision,'reference':row.code}

@router.get('/batches/{bid}/deletion-check')
def deletion_check(bid:str,scope=Depends(require('batches.write')),db:Session=Depends(get_db)):
    return batch_deletion_check(db,batch(db,scope['org_id'],bid))

class BatchDelete(BaseModel):revision:int;confirm_code:str;reason:str=Field(min_length=5,max_length=1000)
@router.delete('/batches/{bid}')
def delete_batch(bid:str,req:BatchDelete,scope=Depends(require('batches.write')),db:Session=Depends(get_db)):
    row=batch(db,scope['org_id'],bid)
    if req.confirm_code!=row.code or len(req.reason.strip())<5:raise HTTPException(400,'Type the exact batch reference and a deletion reason.')
    db.query(models.Organization).filter_by(id=scope['org_id']).update({'revision':models.Organization.revision+1},synchronize_session=False)
    revise(db,row,req.revision)
    check=batch_deletion_check(db,row)
    if not check['canDelete']:
        details=', '.join(str(r['count'])+' '+r['label'].lower() for r in check['blockers'])
        raise HTTPException(409,'This batch has protected history: '+details+'. Cancel delivery to retain these records. Ending a trainer assignment does not erase its history.')
    code_ids=[code.id for code in db.query(models.BatchJoinCode).filter_by(batch_id=bid)]
    db.query(models.BatchJoinCodeSecret).filter(models.BatchJoinCodeSecret.code_id.in_(code_ids)).delete(synchronize_session=False)
    for code in db.query(models.BatchJoinCode).filter_by(batch_id=bid):db.delete(code)
    for assignment in db.query(models.BatchTrainerAssignment).filter_by(batch_id=bid):db.delete(assignment)
    policy=db.get(models.BatchAdmissionPolicy,bid)
    if policy:db.delete(policy)
    db.flush()
    event(db,scope['org_id'],scope['user'],'batch.deleted',bid,req.reason,{'name':row.name,'code':row.code,'courseIds':batch_view(db,row)['courseIds']})
    db.delete(row);db.commit();return {'deleted':bid}

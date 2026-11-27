"""Trainer delivery workflow; authority follows current batch assignment, not URL IDs."""
import json
import re
import uuid
from urllib.parse import urlparse
from datetime import datetime,timezone
from zoneinfo import ZoneInfo
from typing import Optional
from fastapi import APIRouter,Depends,HTTPException,Request
from pydantic import BaseModel,Field,StrictInt
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from database import get_db
from auth import get_current_user,oauth2_scheme,SECRET_KEY,ALGORITHM
from jose import jwt
from organization_access import enabled_org_ids,eligible_for_session
from organization_portal import event,revise,session_view,AttendanceInput,save_attendance,SessionChange,session_status,attendance,iso,CATALOG,PLATFORM_COURSES
from access_v3 import progress_for
import models
import batch_authority as authority
router=APIRouter(prefix='/api/trainer')

def permitted_organizations(db,user,token):
    issued=jwt.decode(token,SECRET_KEY,algorithms=[ALGORITHM]).get('issued_at',0)
    enabled=set(enabled_org_ids(db,user.id));result=[]
    for membership in db.query(models.OrganizationMembership).filter_by(user_id=user.id,role=user.role,enabled=True):
        revoked=db.get(models.OrganizationMembershipRevocation,membership.id)
        if membership.organization_id in enabled and (not revoked or issued>revoked.revoked_at):result.append(membership.organization_id)
    return result

def student_identity(user=Depends(get_current_user),db:Session=Depends(get_db),token=Depends(oauth2_scheme)):
    if user.role!='student':raise HTTPException(403,'Student access is required.')
    user.learning_organization_ids=permitted_organizations(db,user,token)
    return user

def scope(request:Request,user=Depends(get_current_user),db:Session=Depends(get_db),token=Depends(oauth2_scheme)):
    if user.role!='trainer' or db.get(models.ManagementMember,user.id):raise HTTPException(403,'Trainer membership is required.')
    ids=permitted_organizations(db,user,token)
    selected=request.headers.get('X-Organization-ID') or (ids[0] if len(ids)==1 else None)
    if not selected or selected not in ids:raise HTTPException(403,'Select an enabled trainer organization.')
    return {'user':user,'org_id':selected}

@router.get('/context')
def context(user=Depends(get_current_user),db:Session=Depends(get_db),token=Depends(oauth2_scheme)):
    if user.role!='trainer':raise HTTPException(403,'Trainer access is required.')
    ids=permitted_organizations(db,user,token)
    return {'organizations':[{'id':org.id,'name':org.name,'timezone':org.timezone,'directoryEnabled':bool(db.query(models.TrainerDirectoryPermission).filter_by(organization_id=org.id,trainer_id=user.id,enabled=True).first())} for org in db.query(models.Organization).filter(models.Organization.id.in_(ids)) if db.query(models.OrganizationMembership).filter_by(user_id=user.id,organization_id=org.id,role='trainer',enabled=True).first()]}

def assigned(db,s,bid,permission='batch.read'):
    row=db.get(models.OrganizationBatch,bid)
    if not row or row.organization_id!=s['org_id']:raise HTTPException(404,'Assigned batch not found.')
    return authority.require(db,row,s['user'].id,permission)

def roster(db,b):
    return db.query(models.OrganizationBatchEnrollment).filter_by(organization_id=b.organization_id,batch_id=b.id).all()

def snapshot(b):return json.loads(b.curriculum_snapshot)
def batch_courses(b):
    content=snapshot(b)
    return content.get('courses',[content])
def requirements(b):return [l['id'] for m in snapshot(b)['modules'] for l in m['lessons']]
def completion(b,uid,db):
    ids=requirements(b);done=set(progress_for(db,uid).get('completedLessons',[]))
    return {'done':len(done.intersection(ids)),'total':len(ids)}
def students(db,b):
    result=[]
    for e in roster(db,b):
        u=db.get(models.User,e.student_id);membership=db.query(models.OrganizationMembership).filter_by(user_id=u.id,organization_id=b.organization_id,enabled=True,role='student').first()
        if not membership or not u.is_active:continue
        p=progress_for(db,u.id)
        sessions=db.query(models.OrganizationSession).filter_by(batch_id=b.id,status='completed').filter(models.OrganizationSession.ends_at>=e.created_at)
        if e.withdrawn_at:sessions=sessions.filter(models.OrganizationSession.starts_at<=e.withdrawn_at)
        sessions=db.query(models.OrganizationSession).filter_by(batch_id=b.id,status='completed')
        sid=[r.id for r in sessions if eligible_for_session(db,e,r)];records=db.query(models.OrganizationAttendance).filter(models.OrganizationAttendance.session_id.in_(sid),models.OrganizationAttendance.student_id==u.id).all()
        counts={v:sum(r.status==v for r in records) for v in ['present','late','absent','excused']};counted=counts['present']+counts['late']+counts['absent']
        result.append({'id':u.id,'name':u.name,'email':u.email,'enrollmentStatus':e.status,'joinedAt':iso(e.created_at),'progress':completion(b,u.id,db),'lastActivity':None,'attendance':{'percentage':round((counts['present']+counts['late'])/counted*100) if counted else None,'recorded':counted,'missing':len(sid)-sum(counts.values()),**counts}})
    return result

def batch_view(db,b):
    return {'id':b.id,'name':b.name,'code':b.code,'status':b.status,'timezone':b.timezone,'leadTrainerId':authority.lead_id(db,b),'trainers':authority.public_teachers(db,b),'courseId':b.course_id,'courseIds':[c['id'] for c in batch_courses(b)],'courses':[{'id':c['id'],'title':c['title'],'version':c['version']} for c in batch_courses(b)],'courseTitle':snapshot(b)['title'],'courseVersion':snapshot(b)['version'],'startsAt':iso(b.starts_at),'endsAt':iso(b.ends_at),'students':sum(e.status=='enrolled' for e in roster(db,b))}
def assessment_view(a):return {'id':a.id,'batchId':a.batch_id,'title':a.title,'status':a.status,'revision':a.revision,**json.loads(a.spec)}
def record_view(r):return {'id':r.id,'batchId':r.batch_id,'kind':r.kind,'revision':r.revision,'updatedAt':iso(r.updated_at),**json.loads(r.payload)}
def submission_view(db,r,trainer=False,viewer_id=None):
    a=db.get(models.TrainerAssessment,r.assessment_id);ev=json.loads(r.evaluation)
    if trainer and ev.get('reviewerId')!=viewer_id:ev.pop('privateNotes',None)
    if not trainer:ev={k:v for k,v in ev.items() if k!='privateNotes'} if r.status=='published' else {}
    return {'id':r.id,'assessmentId':r.assessment_id,'assessmentTitle':a.title,'studentId':r.student_id,'studentName':db.get(models.User,r.student_id).name,'batchId':a.batch_id,'attempt':r.attempt,'submittedAt':iso(r.submitted_at),'late':r.submitted_at>parse(json.loads(a.spec)['dueAt']),'evidence':json.loads(r.evidence),'evaluation':ev,'status':r.status,'revision':r.revision}
def parse(value):
    try:
        d=datetime.fromisoformat(value.replace('Z','+00:00'))
        if not d.tzinfo:raise ValueError()
        return d.astimezone(timezone.utc).replace(tzinfo=None)
    except (ValueError,TypeError,AttributeError):raise HTTPException(400,'Use a date and time with timezone.')

def all_batches(db,s):return authority.batches(db,[s['org_id']],s['user'].id)
@router.get('/batches')
def batches(s=Depends(scope),db:Session=Depends(get_db)):
    assigned={b.id:b for b in all_batches(db,s)+authority.batches(db,[s['org_id']],s['user'].id,'work.review')}
    return [{**batch_view(db,b),'permissions':authority.permissions_for(db,b,s['user'].id)} for b in assigned.values()]
@router.get('/batches/{bid}')
def detail(bid:str,s=Depends(scope),db:Session=Depends(get_db)):
    b=assigned(db,s,bid);sessions=db.query(models.OrganizationSession).filter_by(batch_id=b.id).order_by(models.OrganizationSession.starts_at).all()
    records=db.query(models.TrainerWorkspaceRecord).filter_by(batch_id=b.id,organization_id=s['org_id']).order_by(models.TrainerWorkspaceRecord.updated_at.desc()).all()
    current_records=[];delivered=set()
    for record in records:
        if record.kind=='delivery':
            lesson=json.loads(record.payload).get('lesson_id')
            if lesson in delivered:continue
            delivered.add(lesson)
        current_records.append(record)
    records=current_records
    assessments=db.query(models.TrainerAssessment).filter_by(batch_id=b.id).all()
    submissions=db.query(models.TrainerSubmission).filter(models.TrainerSubmission.assessment_id.in_([a.id for a in assessments])).all()
    return {**batch_view(db,b),'permissions':authority.permissions_for(db,b,s['user'].id),'curriculum':snapshot(b),'students':students(db,b) if authority.allowed(db,b,s['user'].id,'students.read') else [],'sessions':[{**session_view(db,r),'canDeliver':r.trainer_id==s['user'].id} for r in sessions],'records':[{**record_view(r),'canEdit':r.owner_id==s['user'].id or r.kind=='delivery'} for r in records if r.owner_id==s['user'].id or r.kind=='delivery' or (r.kind=='announcement' and json.loads(r.payload).get('status')=='published')],'assessments':[assessment_view(a) for a in assessments],'submissions':[submission_view(db,r,True,s['user'].id) for r in submissions] if authority.allowed(db,b,s['user'].id,'work.review') else []}

@router.get('/dashboard')
def dashboard(s=Depends(scope),db:Session=Depends(get_db)):
    batches=all_batches(db,s);ids=[b.id for b in batches];org=db.get(models.Organization,s['org_id']);now=datetime.utcnow();today=now.replace(tzinfo=timezone.utc).astimezone(ZoneInfo(org.timezone)).date()
    sessions=db.query(models.OrganizationSession).filter(models.OrganizationSession.batch_id.in_(ids)).all()
    held=[r for r in sessions if r.status=='completed'];missing=[]
    for r in held:
        rows=attendance(r.id,scope=s,db=db)['rows']
        if any(item['status']=='not_recorded' for item in rows):missing.append(session_view(db,r))
    assessments=db.query(models.TrainerAssessment).filter(models.TrainerAssessment.batch_id.in_(ids)).all();aids=[a.id for a in assessments if authority.allowed(db,db.get(models.OrganizationBatch,a.batch_id),s['user'].id,'work.review')]
    queue=db.query(models.TrainerSubmission).filter(models.TrainerSubmission.assessment_id.in_(aids),models.TrainerSubmission.status!='published').order_by(models.TrainerSubmission.submitted_at).all()
    followups=db.query(models.TrainerWorkspaceRecord).filter(models.TrainerWorkspaceRecord.batch_id.in_(ids),models.TrainerWorkspaceRecord.owner_id==s['user'].id,models.TrainerWorkspaceRecord.kind=='followup').all()
    return {'timezone':org.timezone,'asOf':iso(now),'batches':[batch_view(db,b) for b in batches],'students':len({student['id'] for b in batches for student in students(db,b) if authority.allowed(db,b,s['user'].id,'students.read') and student['enrollmentStatus']=='enrolled'}),'todaySessions':[session_view(db,r) for r in sessions if r.status!='canceled' and r.starts_at.replace(tzinfo=timezone.utc).astimezone(ZoneInfo(org.timezone)).date()==today],'missingAttendance':missing,'gradingQueue':[submission_view(db,r,True,s['user'].id) for r in queue],'followups':[record_view(r) for r in followups if json.loads(r.payload).get('status')!='resolved']}

class RecordInput(BaseModel):
    kind:str=Field(pattern='^(plan|delivery|followup|announcement|resource|blog)$')
    revision:Optional[int]=None
    record_id:Optional[str]=None
    lesson_id:Optional[str]=None
    student_id:Optional[str]=None
    title:str=Field(default='',max_length=200)
    body:str=Field(default='',max_length=20000)
    fields:dict[str,str]=Field(default_factory=dict,max_length=12)
    due_at:Optional[str]=None
    status:str=Field(default='draft',pattern='^(draft|published|open|resolved|taught)$')
    reason:str=Field(min_length=5,max_length=1000)
@router.post('/batches/{bid}/records')
def save_record(bid:str,req:RecordInput,s=Depends(scope),db:Session=Depends(get_db)):
    b=assigned(db,s,bid,{'plan':'lesson.prepare','delivery':'lesson.prepare','followup':'followups.write','announcement':'posts.write','resource':'lesson.prepare','blog':'posts.write'}[req.kind])
    allowed={'plan':{'draft'},'delivery':{'draft','taught'},'followup':{'open','resolved'},'announcement':{'draft','published'},'resource':{'draft'},'blog':{'draft','published','archived'}}
    if req.status not in allowed[req.kind]:raise HTTPException(400,'Invalid state for this record type.')
    if b.status=='canceled' and req.kind in ('delivery','announcement','blog'):raise HTTPException(409,'Canceled batches cannot deliver material or publish announcements.')
    if req.kind=='followup' and (not req.fields.get('plannedAction','').strip() or (req.status=='resolved' and not req.fields.get('outcome','').strip())):raise HTTPException(400,'Add a planned action and an outcome before resolving a follow-up.')
    if req.lesson_id and req.lesson_id not in requirements(b):raise HTTPException(400,'Lesson is not in this batch curriculum.')
    if req.kind in ('plan','delivery') and not req.lesson_id:raise HTTPException(400,'Select a lesson.')
    if req.kind=='delivery' and req.status not in ('draft','taught'):raise HTTPException(400,'Invalid teaching state.')
    if req.kind=='followup' and (not req.student_id or req.student_id not in [r.student_id for r in roster(db,b)]):raise HTTPException(400,'Choose a student from this batch.')
    if req.kind in ('announcement','followup','resource','blog') and len(req.title.strip())<2:raise HTTPException(400,'Enter a meaningful title.')
    if req.kind=='resource' and not req.body.strip():raise HTTPException(400,'Add the resource notes.')
    if req.kind in ('announcement','blog') and (not req.title.strip() or not req.body.strip()):raise HTTPException(400,'Enter a title and message.')
    if any(len(k)>100 or len(v)>5000 for k,v in req.fields.items()):raise HTTPException(400,'Preparation fields are too long.')
    if req.due_at:parse(req.due_at)
    row=db.get(models.TrainerWorkspaceRecord,req.record_id) if req.record_id else None
    if req.record_id and (not row or row.batch_id!=b.id or (row.owner_id!=s['user'].id and req.kind!='delivery') or row.kind!=req.kind):raise HTTPException(404,'Workspace record not found.')
    if row:
        original=json.loads(row.payload)
        if req.lesson_id!=original.get('lesson_id') or req.student_id!=original.get('student_id'):raise HTTPException(400,'A saved record cannot be moved to another lesson or student.')
        if req.revision is None:raise HTTPException(400,'Current revision is required.')
        revise(db,row,req.revision)
    else:
        subject=req.lesson_id if req.kind in ('plan','delivery') else str(uuid.uuid4())
        if db.query(models.TrainerWorkspaceRecord).filter_by(batch_id=b.id,owner_id=s['user'].id,kind=req.kind,subject_key=subject).first():raise HTTPException(409,'This lesson record already exists. Refresh before saving.')
        row=models.TrainerWorkspaceRecord(subject_key=subject,id=str(uuid.uuid4()),organization_id=b.organization_id,batch_id=b.id,owner_id=s['user'].id,kind=req.kind,revision=1);db.add(row)
    row.payload=json.dumps(req.model_dump(exclude={'record_id','revision','kind','reason'}));row.updated_at=datetime.utcnow()
    event(db,b.organization_id,s['user'],'trainer.'+req.kind+'.saved',row.id,req.reason,{'batchId':b.id,'status':req.status})
    try:db.commit()
    except IntegrityError:db.rollback();raise HTTPException(409,'A record was created concurrently. Refresh before saving.')
    return record_view(row)

@router.get('/sessions/{sid}/attendance')
def get_attendance(sid:str,s=Depends(scope),db:Session=Depends(get_db)):
    r=db.get(models.OrganizationSession,sid)
    if not r:raise HTTPException(404,'Session not found.')
    assigned(db,s,r.batch_id,'students.read' if r.trainer_id!=s['user'].id else 'attendance.write')
    return attendance(sid,scope=s,db=db)
@router.post('/sessions/{sid}/attendance')
def write_attendance(sid:str,req:AttendanceInput,s=Depends(scope),db:Session=Depends(get_db)):
    r=db.get(models.OrganizationSession,sid)
    if not r:raise HTTPException(404,'Session not found.')
    assigned(db,s,r.batch_id,'attendance.write')
    if r.ends_at>datetime.utcnow():raise HTTPException(409,'Attendance is available only after the session ends.')
    if r.trainer_id!=s['user'].id:raise HTTPException(403,'Only this session’s assigned trainer may record attendance.')
    return save_attendance(sid,req,scope=s,db=db)
@router.post('/sessions/{sid}/status')
def complete_session(sid:str,req:SessionChange,s=Depends(scope),db:Session=Depends(get_db)):
    r=db.get(models.OrganizationSession,sid)
    if not r:raise HTTPException(404,'Session not found.')
    assigned(db,s,r.batch_id,'session.deliver')
    if r.status=='canceled' or assigned(db,s,r.batch_id,'session.deliver').status=='canceled':raise HTTPException(409,'Canceled sessions cannot be marked delivered.')
    if r.trainer_id!=s['user'].id or req.status!='completed':raise HTTPException(403,'Trainers may complete their own sessions. Ask an admin to cancel or reschedule.')
    return session_status(sid,req,scope=s,db=db)

class Criterion(BaseModel):name:str=Field(min_length=1,max_length=120);max_score:int=Field(ge=1,le=100)
class AssessmentInput(BaseModel):
    request_key:Optional[str]=Field(default=None,min_length=8,max_length=100)
    title:str=Field(min_length=2,max_length=200)
    kind:str=Field(pattern='^(written|repository|lab|project|quiz)$')
    objective:str=Field(min_length=5,max_length=2000)
    instructions:str=Field(min_length=10,max_length=20000)
    opens_at:str
    due_at:str
    attempt_limit:int=Field(ge=1,le=10,default=1)
    late_policy:str=Field(pattern='^(reject|accept)$',default='reject')
    passing_score:int=Field(ge=0,le=100,default=70)
    rubric:list[Criterion]=Field(min_length=1,max_length=12)
    status:str=Field(pattern='^(draft|published|closed|archived)$',default='draft')
    revision:Optional[int]=None
    reason:str=Field(min_length=5,max_length=1000)
@router.post('/batches/{bid}/assessments')
def create_assessment(bid:str,req:AssessmentInput,s=Depends(scope),db:Session=Depends(get_db)):
    b=assigned(db,s,bid,'work.create')
    if b.status in ('completed','canceled'):raise HTTPException(409,'This batch is no longer accepting new assessments.')
    return write_assessment(db,s,b,req)

def assessment_spec(req):
    start,end=parse(req.opens_at),parse(req.due_at)
    if end<=start:raise HTTPException(400,'Deadline must follow opening time.')
    if len(req.title.strip())<2 or len(req.objective.strip())<5 or len(req.instructions.strip())<10:raise HTTPException(400,'Complete the title, objective and instructions.')
    if len({c.name.strip().casefold() for c in req.rubric})!=len(req.rubric) or any(not c.name.strip() for c in req.rubric) or sum(c.max_score for c in req.rubric)!=100:raise HTTPException(400,'Use distinct rubric criteria totaling 100 points.')
    return {'kind':req.kind,'objective':req.objective.strip(),'instructions':req.instructions.strip(),'opensAt':iso(start),'dueAt':iso(end),'attemptLimit':req.attempt_limit,'latePolicy':req.late_policy,'passingScore':req.passing_score,'rubric':[{'name':c.name.strip(),'max_score':c.max_score} for c in req.rubric]}

def write_assessment(db,s,b,req,row=None):
    spec=assessment_spec(req)
    if req.status not in ('draft','published') or (row and req.status!='draft'):raise HTTPException(400,'Edit drafts first; release published work separately.')
    # A retry with the same key returns the original assessment, never a duplicate release.
    db.query(models.OrganizationBatch).filter_by(id=b.id).update({'revision':models.OrganizationBatch.revision},synchronize_session=False)
    if not row and req.request_key:
        previous=next((a for a in db.query(models.TrainerAssessment).filter_by(batch_id=b.id,created_by=s['user'].id) if json.loads(a.spec).get('requestKey')==req.request_key),None)
        if previous:
            original={k:v for k,v in json.loads(previous.spec).items() if k not in ('requestKey','publishedAt')}
            if original!=spec or previous.title!=req.title.strip():raise HTTPException(409,'This save key already created different work. Refresh to review the saved assessment.')
            return assessment_view(previous)
    if row:
        if row.status!='draft':raise HTTPException(409,'Published assessment requirements are immutable. Create a new assessment for changed requirements.')
        if req.revision is None:raise HTTPException(400,'Current revision is required.')
        revise(db,row,req.revision)
        spec['requestKey']=json.loads(row.spec).get('requestKey')
    else:
        row=models.TrainerAssessment(id=str(uuid.uuid4()),organization_id=b.organization_id,batch_id=b.id,created_by=s['user'].id,revision=1);db.add(row);spec['requestKey']=req.request_key
    if req.status=='published':spec['publishedAt']=iso(datetime.utcnow())
    row.title=req.title.strip();row.spec=json.dumps(spec);row.status=req.status
    event(db,b.organization_id,s['user'],'assessment.updated' if req.revision is not None else 'assessment.created',row.id,req.reason,{'batchId':b.id,'status':row.status});db.commit();return assessment_view(row)

@router.put('/assessments/{aid}')
def edit_assessment(aid:str,req:AssessmentInput,s=Depends(scope),db:Session=Depends(get_db)):
    a=db.get(models.TrainerAssessment,aid)
    if not a:raise HTTPException(404,'Assessment not found.')
    b=assigned(db,s,a.batch_id,'work.create')
    if b.status in ('completed','canceled'):raise HTTPException(409,'This batch is closed for new or edited assessments.')
    return write_assessment(db,s,b,req,a)

class AssessmentState(BaseModel):revision:int;status:str=Field(pattern='^(published|closed|archived)$');reason:str=Field(min_length=5,max_length=1000)
@router.post('/assessments/{aid}/status')
def assessment_status(aid:str,req:AssessmentState,s=Depends(scope),db:Session=Depends(get_db)):
    a=db.get(models.TrainerAssessment,aid)
    if not a:raise HTTPException(404,'Assessment not found.')
    b=assigned(db,s,a.batch_id,'work.create')
    if req.status=='published' and b.status in ('completed','canceled'):raise HTTPException(409,'Cannot release work in a closed batch.')
    if req.status=='published' and parse(json.loads(a.spec)['dueAt'])<=datetime.utcnow():raise HTTPException(409,'Update the draft deadline before publishing expired work.')
    allowed={'draft':{'published','archived'},'published':{'closed','archived'},'closed':{'archived'},'archived':set()}
    if req.status not in allowed[a.status]:raise HTTPException(409,'Invalid assessment lifecycle transition.')
    revise(db,a,req.revision)
    spec=json.loads(a.spec)
    if req.status=='published' or a.status in ('published','closed'):spec.setdefault('publishedAt',iso(datetime.utcnow()))
    a.spec=json.dumps(spec);a.status=req.status;event(db,b.organization_id,s['user'],'assessment.state_changed',a.id,req.reason,{'status':req.status});db.commit();return assessment_view(a)
class Evaluation(BaseModel):
    revision:int
    scores:list[StrictInt]=Field(min_length=1,max_length=12)
    feedback:str=Field(min_length=5,max_length=10000)
    private_notes:str=Field(default='',max_length=10000)
    publish:bool=False
    reason:str=Field(min_length=5,max_length=1000)
@router.post('/submissions/{sid}/evaluation')
def evaluate(sid:str,req:Evaluation,s=Depends(scope),db:Session=Depends(get_db)):
    row=db.get(models.TrainerSubmission,sid)
    if not row:raise HTTPException(404,'Submission not found.')
    a=db.get(models.TrainerAssessment,row.assessment_id);b=assigned(db,s,a.batch_id,'work.review');spec=json.loads(a.spec)
    if len(req.scores)!=len(spec['rubric']) or any(type(v)is not int or v<0 or v>c['max_score'] for v,c in zip(req.scores,spec['rubric'])):raise HTTPException(400,'Scores must match the rubric and its limits.')
    if row.status=='published' and not req.publish:raise HTTPException(409,'Published feedback cannot be withdrawn into a draft. Publish a reasoned grade revision instead.')
    revise(db,row,req.revision);before=json.loads(row.evaluation);row.evaluation=json.dumps({'scores':req.scores,'total':sum(req.scores),'feedback':req.feedback,'privateNotes':req.private_notes,'reviewerId':s['user'].id,'reviewedAt':iso(datetime.utcnow()),'passed':sum(req.scores)>=spec['passingScore']});row.status='published' if req.publish else 'review_draft'
    event(db,b.organization_id,s['user'],'grade.published' if req.publish else 'grade.drafted',row.id,req.reason,{'before':before,'after':json.loads(row.evaluation)});db.commit();return submission_view(db,row,True,s['user'].id)

# Student-side handoff uses the same enrollment and publication checks.
student_router=APIRouter(prefix='/api/learning-work')
def student_batch(db,user,bid,write=False):
    b=db.get(models.OrganizationBatch,bid)
    if user.role!='student' or not b or b.organization_id not in getattr(user,'learning_organization_ids',[]):raise HTTPException(404,'Enrolled batch not found.')
    e=db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=bid,student_id=user.id).first()
    membership=db.query(models.OrganizationMembership).filter_by(user_id=user.id,organization_id=b.organization_id,enabled=True,role='student').first()
    if not e or not membership or (write and e.status!='enrolled'):raise HTTPException(404,'Enrolled batch not found.')
    return b
@student_router.get('')
def learning_work(user=Depends(student_identity),db:Session=Depends(get_db),token=Depends(oauth2_scheme)):
    if user.role!='student':raise HTTPException(403,'Student access is required.')
    valid=user.learning_organization_ids
    result=[]
    for e in db.query(models.OrganizationBatchEnrollment).filter_by(student_id=user.id):
        if e.organization_id not in enabled_org_ids(db,user.id) or e.organization_id not in valid:continue
        b=student_batch(db,user,e.batch_id)
        assessments=db.query(models.TrainerAssessment).filter_by(batch_id=b.id).filter(models.TrainerAssessment.status.in_(['published','closed','archived'])).all()
        assessments=[a for a in assessments if ((e.status=='enrolled' and (a.status!='archived' or json.loads(a.spec).get('publishedAt'))) or db.query(models.TrainerSubmission).filter_by(assessment_id=a.id,student_id=user.id).first())]
        result.append({'batch':{**batch_view(db,b),'enrollmentStatus':e.status},'assessments':[{**assessment_view(a),**assessment_availability(db,a,user,b,e.status)} for a in assessments],'submissions':[submission_view(db,r) for r in db.query(models.TrainerSubmission).filter(models.TrainerSubmission.assessment_id.in_([a.id for a in assessments]),models.TrainerSubmission.student_id==user.id)],'announcements':[record_view(r) for r in db.query(models.TrainerWorkspaceRecord).filter_by(batch_id=b.id,kind='announcement') if e.status=='enrolled' and json.loads(r.payload).get('status')=='published']})
    return result
def assessment_availability(db,a,user,b,enrollment_status='enrolled'):
    spec=json.loads(a.spec);now=datetime.utcnow();count=db.query(models.TrainerSubmission).filter_by(assessment_id=a.id,student_id=user.id).count()
    reason=''
    if enrollment_status!='enrolled':reason='Read-only history — enrollment '+enrollment_status
    elif b.status in ('completed','canceled'):reason='Batch '+b.status+' — submissions closed'
    elif a.status!='published':reason='Assessment '+a.status+' — review your history below'
    elif now<parse(spec['opensAt']):reason='Not open yet'
    elif now>parse(spec['dueAt']) and spec['latePolicy']=='reject':reason='Deadline passed'
    elif count>=spec['attemptLimit']:reason='Attempt limit reached'
    return {'canSubmit':not reason,'submissionReason':reason,'attemptsUsed':count}

class Evidence(BaseModel):text:str=Field(min_length=10,max_length=30000);repository_url:Optional[str]=Field(default=None,max_length=2000);commit:Optional[str]=None
@student_router.post('/assessments/{aid}/submit')
def submit(aid:str,req:Evidence,user=Depends(student_identity),db:Session=Depends(get_db)):
    a=db.get(models.TrainerAssessment,aid)
    if not a:raise HTTPException(404,'Assessment not found.')
    b=student_batch(db,user,a.batch_id,write=True);spec=json.loads(a.spec);now=datetime.utcnow()
    if b.status in ('completed','canceled') or a.status!='published' or now<parse(spec['opensAt']) or (now>parse(spec['dueAt']) and spec['latePolicy']=='reject'):raise HTTPException(409,'This assessment is not accepting submissions.')
    if req.repository_url:
        parsed=urlparse(req.repository_url)
        if parsed.scheme!='https' or not parsed.netloc or parsed.username or parsed.password:raise HTTPException(400,'Use an HTTPS repository URL without embedded credentials.')
    if spec['kind'] in ('repository','project') and (not req.repository_url or not req.repository_url.startswith('https://') or not re.fullmatch(r'[0-9a-fA-F]{40,64}',req.commit or '')):raise HTTPException(400,'Supply an HTTPS repository and immutable commit identifier.')
    # Serialize attempts for this assessment before counting; duplicates cannot exceed limits.
    db.query(models.TrainerAssessment).filter_by(id=a.id).update({'revision':models.TrainerAssessment.revision+1},synchronize_session=False)
    db.refresh(a);db.refresh(b);now=datetime.utcnow()
    if b.status in ('completed','canceled') or a.status!='published' or now<parse(spec['opensAt']) or (now>parse(spec['dueAt']) and spec['latePolicy']=='reject'):raise HTTPException(409,'This assessment is not accepting submissions.')
    count=db.query(models.TrainerSubmission).filter_by(assessment_id=a.id,student_id=user.id).count()
    if count>=spec['attemptLimit']:raise HTTPException(409,'Attempt limit reached.')
    row=models.TrainerSubmission(id=str(uuid.uuid4()),assessment_id=a.id,student_id=user.id,attempt=count+1,evidence=json.dumps(req.model_dump()),revision=1);db.add(row)
    event(db,b.organization_id,user,'submission.created',row.id,changes={'assessmentId':a.id,'attempt':row.attempt})
    try:db.commit()
    except IntegrityError:db.rollback();raise HTTPException(409,'Submission already recorded; refresh your work.')
    return submission_view(db,row)

@router.get('/workspace')
def workspace(s=Depends(scope),db:Session=Depends(get_db)):
    batches=all_batches(db,s);directory=[];sessions=[];courses=[];reviews=[]
    settings=db.get(models.OrganizationLearningSettings,s['org_id']);threshold=settings.attendance_threshold if settings else 75
    for b in batches:
        directory.extend([{**row,'batchId':b.id,'batchName':b.name,'timezone':b.timezone,'courseTitle':snapshot(b)['title'],'needsFollowup':row['attendance']['percentage'] is not None and row['attendance']['percentage']<threshold} for row in students(db,b)] if authority.allowed(db,b,s['user'].id,'students.read') else [])
        for row in db.query(models.OrganizationSession).filter_by(batch_id=b.id).order_by(models.OrganizationSession.starts_at):
            missing=sum(r['status']=='not_recorded' for r in attendance(row.id,scope=s,db=db)['rows']) if row.status=='completed' else 0
            sessions.append({**session_view(db,row),'batchName':b.name,'timezone':b.timezone,'canDeliver':row.trainer_id==s['user'].id,'missingAttendance':missing})
        courses.extend([{**c,'batchId':b.id,'batchName':b.name,'batchStatus':b.status} for c in batch_courses(b)])
        aids=[a.id for a in db.query(models.TrainerAssessment).filter_by(batch_id=b.id)]
        reviews.extend([{**submission_view(db,row,True,s['user'].id),'batchName':b.name,'timezone':b.timezone} for row in db.query(models.TrainerSubmission).filter(models.TrainerSubmission.assessment_id.in_(aids)).order_by(models.TrainerSubmission.submitted_at)] if authority.allowed(db,b,s['user'].id,'work.review') else [])
    followups=[]
    for b in batches:
        followups.extend([{**record_view(r),'batchName':b.name} for r in db.query(models.TrainerWorkspaceRecord).filter_by(batch_id=b.id,kind='followup',owner_id=s['user'].id) if json.loads(r.payload).get('status')=='open'])
    return {'students':directory,'sessions':sessions,'courses':courses,'reviews':reviews,'followups':followups,'attendanceThreshold':threshold,'asOf':iso(datetime.utcnow())}


@router.get('/curriculum')
def trainer_curriculum(s=Depends(scope),db:Session=Depends(get_db)):
    assigned_batches=all_batches(db,s)
    courses=[{**course,'moduleCount':len(course['modules']),'lessonCount':sum(len(module['lessons']) for module in course['modules']),'assignedBatches':[{'id':batch.id,'name':batch.name,'status':batch.status,'version':next(c['version'] for c in batch_courses(batch) if c['id']==course['id'])} for batch in assigned_batches if any(c['id']==course['id'] for c in batch_courses(batch))]} for course in CATALOG]
    return {'mainCourses':PLATFORM_COURSES,'courses':courses,'totals':{'mainCourses':len(PLATFORM_COURSES),'tracks':len(courses),'courses':len(courses),'modules':sum(c['moduleCount'] for c in courses),'lessons':sum(c['lessonCount'] for c in courses)},'access':'all_platform_curriculum','asOf':iso(datetime.utcnow())}

"""Shared, versioned work, recipient and review workflows for V6."""
import csv,hashlib,io,json,os,re,secrets,uuid
from datetime import datetime,timedelta,timezone
from pathlib import Path
from typing import Optional,Literal
from urllib.parse import urlsplit
from fastapi import APIRouter,Depends,HTTPException,Request,UploadFile,File,Form
from fastapi.responses import FileResponse,Response
from pydantic import BaseModel,Field,ConfigDict,ValidationError,StrictInt
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from database import get_db,SessionLocal
from auth import get_current_user,oauth2_scheme
import batch_authority as B
import models as M
import trainer_portal as T
import organization_portal as O
from organization_access import enabled_org_ids
from access_v3 import progress_for

router=APIRouter(prefix='/api/work-v6',tags=['V6 shared work'])
uid=lambda:str(uuid.uuid4())
now=lambda:datetime.utcnow()
jdump=lambda v:json.dumps(v,ensure_ascii=False)
def load(value,default=None):
    try:return json.loads(value)
    except (TypeError,ValueError):return {} if default is None else default

def date(value):
    if not value:return None
    return T.parse(value)
def iso(value):return O.iso(value) if value else None
def fail(status,message):raise HTTPException(status,message)
def scope(request:Request,user=Depends(get_current_user),db:Session=Depends(get_db),token=Depends(oauth2_scheme)):
    if user.role=='trainer':
        s=T.scope(request,user,db,token);return {**s,'role':'trainer','org_ids':[s['org_id']]}
    if user.role=='student':
        user.learning_organization_ids=T.permitted_organizations(db,user,token)
        return {'user':user,'role':'student','org_ids':user.learning_organization_ids}
    fail(403,'This shared workspace is for trainers and students.')
def teacher(s):
    if s['role']!='trainer':fail(403,'Trainer access is required.')
def batches_for(db,s):
    return list({b.id:b for b in B.batches(db,s['org_ids'],s['user'].id,'work.review')+B.batches(db,s['org_ids'],s['user'].id,'work.create')}.values()) if s['role']=='trainer' else []
def batch_scope(db,s,bid,write=False):
    teacher(s);b=T.assigned(db,s,bid,'work.create' if write else 'work.review')
    if write and b.status in ('completed','canceled'):fail(409,'This batch is closed for new work.')
    return b

def audit(db,w,s,action,reason='',details=None):
    db.add(M.WorkAudit(id=uid(),organization_id=w.organization_id,work_id=w.id,actor_id=s['user'].id,action=action,reason=reason or action,details=jdump(details or {})))
def notify(db,users,key,payload):
    for user in set(users):
        if not db.query(M.WorkNotification).filter_by(user_id=user,event_key=key).first():db.add(M.WorkNotification(id=uid(),user_id=user,event_key=key,payload=jdump(payload)));db.flush()
def org_lock(db,org):db.query(M.Organization).filter_by(id=org).update({'revision':M.Organization.revision},synchronize_session=False)
def members(db,team):return [m.user_id for m in db.query(M.WorkTeamMembership).filter_by(team_id=team,left_at=None)]
def reviewer_id(db,a):return a.reviewer_id if a.reviewer_delegated else B.lead_id(db,db.get(M.OrganizationBatch,a.batch_id))
def assignment_members(db,a):return members(db,a.team_id) if a.team_id else [a.student_id]
def version(db,w,number=None):
    v=db.query(M.WorkVersion).filter_by(work_id=w.id,number=number or w.current_version).first()
    return load(v.spec) if v else load(w.draft)
def public_spec(spec):return {k:v for k,v in spec.items() if k not in ('batchIds','studentIds','teamIds','audienceMode','lateJoinerPolicy','lateJoinerDays')}
def item(db,s,wid,write=False):
    if write:teacher(s)
    w=db.get(M.WorkItem,wid)
    if not w or w.organization_id not in s['org_ids']:fail(404,'Work item not found.')
    allowed={b.id for b in (B.batches(db,s['org_ids'],s['user'].id,'work.create') if write else batches_for(db,s))}
    if s['role']=='trainer':
        assigned={r.batch_id for r in db.query(M.WorkDistribution).filter_by(work_id=wid)} or set(load(w.draft).get('batchIds',[]))
        grant=db.query(M.WorkAssignment).filter_by(work_id=wid,reviewer_id=s['user'].id,reviewer_delegated=True).first()
        if not ((w.owner_id==s['user'].id and (not assigned or assigned&allowed)) or assigned&allowed or grant):fail(404,'Work is outside your teaching scope.')
        if write and (w.owner_id!=s['user'].id or not assigned.issubset(allowed)):fail(403,'Only the owner with access to every selected batch may change these requirements.')
    elif not visible_assignments(db,s,wid):fail(404,'Assigned work not found.')
    return w

def visible_assignments(db,s,wid=None):
    query=db.query(M.WorkAssignment)
    if wid:query=query.filter_by(work_id=wid)
    output=[];allowed={b.id for b in batches_for(db,s)}
    for a in query:
        w=db.get(M.WorkItem,a.work_id)
        if not w or w.organization_id not in s['org_ids']:continue
        if s['role']=='trainer':
            if a.batch_id in allowed or (a.reviewer_delegated and a.reviewer_id==s['user'].id):output.append(a)
        else:
            identities=set(load(a.participants,[]))|set(assignment_members(db,a))
            enrollment=db.query(M.OrganizationBatchEnrollment).filter_by(batch_id=a.batch_id,student_id=s['user'].id).first()
            if s['user'].id in identities and enrollment:output.append(a)
    return output

def recipient(db,s,aid,write=False):
    a=db.get(M.WorkAssignment,aid)
    if not a or not any(r.id==aid for r in visible_assignments(db,s,a.work_id if a else None)):fail(404,'Work assignment not found.')
    w=db.get(M.WorkItem,a.work_id);b=db.get(M.OrganizationBatch,a.batch_id)
    if s['role']=='trainer' and not B.allowed(db,b,s['user'].id,'work.review') and not (a.reviewer_delegated and a.reviewer_id==s['user'].id):fail(404,'Review evidence is outside your assigned responsibility.')
    if write:
        db.query(M.OrganizationBatch).filter_by(id=b.id).update({'revision':M.OrganizationBatch.revision},synchronize_session=False);db.refresh(b)
        if s['role']!='student':fail(403,'Student access is required to submit.')
        e=db.query(M.OrganizationBatchEnrollment).filter_by(batch_id=b.id,student_id=s['user'].id,status='enrolled').first()
        if not e or s['user'].id not in assignment_members(db,a) or b.status in ('completed','canceled'):fail(409,'This assignment is read-only for your enrollment.')
    return a,w,b

def enabled_students(db,b):
    return [e.student_id for e in db.query(M.OrganizationBatchEnrollment).filter_by(batch_id=b.id,status='enrolled') if db.query(M.OrganizationMembership).filter_by(organization_id=b.organization_id,user_id=e.student_id,role='student',enabled=True).first() and db.get(M.User,e.student_id).is_active]

def require_url(value):
    parsed=urlsplit(value)
    if parsed.scheme!='https' or not parsed.netloc or parsed.username or parsed.password:fail(400,'Use an HTTPS URL without embedded credentials.')
    return value
class Resource(BaseModel):
    name:str=Field(default='',max_length=200)
    url:str=Field(max_length=2000)
    alternative:str=Field(default='',max_length=1000)
class Criterion(BaseModel):
    name:str=Field(default='',max_length=200)
    description:str=Field(default='',max_length=2000)
    maxPoints:int=Field(default=25,ge=1,le=1000)
    mandatory:bool=False
    levels:str=Field(default='',max_length=3000)
class Milestone(BaseModel):
    id:str=Field(min_length=1,max_length=80,pattern=r'^[A-Za-z0-9_-]+$')
    title:str=Field(default='',max_length=200)
    instructions:str=Field(default='',max_length=5000)
    dueAt:str=''
    dependsOn:list[str]=Field(default_factory=list,max_length=20)
    required:bool=True
class WorkSpec(BaseModel):
    model_config=ConfigDict(extra='forbid')
    type:Literal['task','assignment','project']='assignment'
    title:str=Field(default='',max_length=200)
    topic:str=Field(default='',max_length=200)
    description:str=Field(default='',max_length=4000)
    objectives:str=Field(default='',max_length=4000)
    instructions:str=Field(default='',max_length=40000)
    deliverables:list[str]=Field(default_factory=list,max_length=50)
    acceptance:list[str]=Field(default_factory=list,max_length=50)
    improvements:str=Field(default='',max_length=4000)
    difficulty:Literal['beginner','intermediate','advanced']='beginner'
    effortMinutes:int=Field(default=30,ge=1,le=100000)
    prerequisiteNotes:str=Field(default='',max_length=4000)
    prerequisiteLessons:list[str]=Field(default_factory=list,max_length=100)
    courseId:str=''
    moduleId:str=''
    lessonId:str=''
    sessionId:str=''
    resources:list[Resource]=Field(default_factory=list,max_length=30)
    starterArtifactIds:list[str]=Field(default_factory=list,max_length=20)
    assistancePolicy:str=Field(default='Explain your own work and disclose any AI or other assistance. Never submit credentials.',max_length=4000)
    collaborationPolicy:str=Field(default='Individual work unless this is explicitly assigned to a team.',max_length=4000)
    mandatory:bool=False
    batchIds:list[str]=Field(default_factory=list,max_length=100)
    audienceMode:Literal['batch','students','teams']='batch'
    studentIds:list[str]=Field(default_factory=list,max_length=1000)
    teamIds:list[str]=Field(default_factory=list,max_length=100)
    lateJoinerPolicy:Literal['include','exclude']='exclude'
    lateJoinerDays:int=Field(default=7,ge=1,le=365)
    acceptedEvidence:list[str]=Field(default_factory=lambda:['text','file','repository','deployment','video','checklist'],max_length=10)
    requiredEvidence:list[str]=Field(default_factory=lambda:['text'],max_length=10)
    requireCommit:bool=True
    fileExtensions:list[str]=Field(default_factory=lambda:['txt','md','pdf','py','sh','yaml','yml','json','zip','png','jpg','jpeg'],max_length=20)
    maxFileMB:int=Field(default=5,ge=1,le=10)
    declaration:str=Field(default='This is our own work, assistance is disclosed, and no credentials or private keys are included.',max_length=2000)
    graded:bool=True
    rubric:list[Criterion]=Field(default_factory=list,max_length=20)
    passingPercent:int=Field(default=70,ge=0,le=100)
    completionPolicy:Literal['trainer','self','automatic']='trainer'
    finalPolicy:Literal['latest','highest','selected']='latest'
    attemptLimit:int=Field(default=2,ge=1,le=20)
    revisionPolicy:Literal['within_limit','requested_only','none']='within_limit'
    opensAt:str=''
    dueAt:str=''
    cutoffAt:str=''
    graceMinutes:int=Field(default=0,ge=0,le=10080)
    reviewTargetAt:str=''
    reviewDays:int=Field(default=2,ge=1,le=90)
    timezone:str='UTC'
    milestones:list[Milestone]=Field(default_factory=list,max_length=20)
    milestoneGates:bool=True
    demonstrationAt:str=''
    contributionRequired:bool=True
    individualWeight:int=Field(default=0,ge=0,le=100)
    questionsEnabled:bool=True

def validate_spec(db,s,spec,publish=False):
    teacher(s);secret_check(jdump(spec))
    if len(set(spec['batchIds']))!=len(spec['batchIds']):fail(400,'Choose distinct batches.')
    for bid in spec['batchIds']:batch_scope(db,s,bid,write=True)
    from syllabus_delivery import validate_links
    validate_links(db,s,spec)
    if not publish:return spec
    if len(spec['title'].strip())<2 or len(spec['instructions'].strip())<10 or len(spec['objectives'].strip())<5:fail(400,'Add a title, clear instructions and learning objectives.')
    if not spec['batchIds'] or not spec['deliverables'] or not spec['acceptance']:fail(400,'Select batches and state the required deliverables and acceptance criteria.')
    if any(not v.strip() or len(v)>2000 for v in spec['deliverables']+spec['acceptance']):fail(400,'Use nonempty deliverables and acceptance criteria of up to 2,000 characters.')
    start,end=date(spec['opensAt']),date(spec['dueAt']);cutoff=date(spec['cutoffAt']) or end
    if not start or not end or end<=start or cutoff<end+timedelta(minutes=spec['graceMinutes']):fail(400,'Choose valid release, due, grace and final cutoff times.')
    from zoneinfo import ZoneInfo
    try:ZoneInfo(spec['timezone'])
    except Exception:fail(400,'Choose a valid IANA timezone.')
    spec['cutoffAt']=iso(cutoff)
    for key in ('reviewTargetAt','demonstrationAt'):
        if spec[key] and date(spec[key])<start:fail(400,'Review/demonstration time must follow release.')
    if spec['completionPolicy']!='trainer' and (spec['type']!='task' or spec['graded']):fail(400,'Self/automatic completion is available only for ungraded tasks.')
    if spec['graded'] and (not spec['rubric'] or any(not c['name'].strip() for c in spec['rubric']) or len({c['name'].strip().casefold() for c in spec['rubric']})!=len(spec['rubric'])):fail(400,'Add a rubric with distinct criterion names.')
    accepted={'text','file','repository','deployment','video','checklist'}
    if not spec['requiredEvidence'] or not set(spec['acceptedEvidence']).issubset(accepted) or not set(spec['requiredEvidence']).issubset(set(spec['acceptedEvidence'])):fail(400,'Choose supported evidence requirements; executable grading is not configured.')
    if 'checklist' in spec['requiredEvidence'] and not spec['deliverables']:fail(400,'Define the checklist deliverables first.')
    if spec['type']!='project' and spec['milestones']:fail(400,'Milestones belong to projects.')
    ids={m['id'] for m in spec['milestones']}
    if len(ids)!=len(spec['milestones']):fail(400,'Milestone IDs must be unique.')
    seen=set()
    for m in spec['milestones']:
        if not m['title'].strip():fail(400,'Name each milestone.')
        if not set(m['dependsOn']).issubset(seen):fail(400,'Milestone dependencies must refer to earlier stages.')
        if m['dueAt'] and not start<date(m['dueAt'])<=end:fail(400,'Milestone deadlines must fall within the work period.')
        seen.add(m['id'])
    for resource in spec['resources']:
        if not resource['name'].strip():fail(400,'Name each resource.')
        require_url(resource['url'])
    batches=[batch_scope(db,s,bid,True) for bid in spec['batchIds']]
    for b in batches:
        if end>b.ends_at or end<b.starts_at:fail(400,'The work deadline must fall within each selected batch.')
        courses=T.batch_courses(b);lesson_ids={l['id'] for c in courses for m in c['modules'] for l in m['lessons']}
        if spec['courseId'] and spec['courseId'] not in {c['id'] for c in courses}:fail(400,'A selected batch does not include the linked course.')
        modules=[m for c in courses for m in c['modules']]
        if spec['moduleId'] and spec['moduleId'] not in {m['id'] for m in modules}:fail(400,'The linked module is unavailable in a selected batch.')
        if spec['lessonId'] and spec['lessonId'] not in lesson_ids:fail(400,'The linked lesson is unavailable in a selected batch.')
        if not set(spec['prerequisiteLessons']).issubset(lesson_ids):fail(400,'Prerequisite lessons must be available in every selected batch.')
    valid={u for b in batches for u in enabled_students(db,b)}
    if spec['audienceMode']=='students' and (not spec['studentIds'] or not set(spec['studentIds']).issubset(valid)):fail(400,'Select enabled, enrolled students within these batches.')
    if spec['audienceMode']=='teams':
        if not spec['teamIds'] or spec['type']=='task':fail(400,'Select teams for an assignment or project.')
        for tid in spec['teamIds']:
            team=db.get(M.WorkTeam,tid)
            if not team or team.organization_id!=s['org_id'] or team.batch_id not in spec['batchIds'] or not members(db,tid):fail(400,'Select a nonempty team in these batches.')
    if spec['audienceMode']=='teams':
        seen_members=set()
        for tid in spec['teamIds']:
            team=db.get(M.WorkTeam,tid)
            for user in members(db,tid):
                key=(team.batch_id,user)
                if key in seen_members:fail(400,'A student may belong to only one selected team per activity and enrollment.')
                seen_members.add(key)
    return spec

class DraftInput(BaseModel):spec:WorkSpec;revision:Optional[int]=None
def create_draft(db,s,spec):
    teacher(s);spec=validate_spec(db,s,spec);w=M.WorkItem(id=uid(),organization_id=s['org_id'],owner_id=s['user'].id,work_type=spec['type'],title=spec['title'],draft=jdump(spec),state='draft',revision=1,current_version=0);db.add(w);db.flush();audit(db,w,s,'draft.created');return w
@router.post('/items')
def create_item(req:DraftInput,s=Depends(scope),db:Session=Depends(get_db)):
    w=create_draft(db,s,req.spec.model_dump());db.commit();return item_view(db,s,w,detail=True)
@router.put('/items/{wid}/draft')
def save_item(wid:str,req:DraftInput,s=Depends(scope),db:Session=Depends(get_db)):
    w=item(db,s,wid,True)
    if w.state in ('closed','archived'):fail(409,'Closed/archived work cannot be edited.')
    if req.revision is None:fail(400,'The current draft revision is required.')
    spec=validate_spec(db,s,req.spec.model_dump());O.revise(db,w,req.revision)
    w.draft=jdump(spec);w.updated_at=now()
    if not w.current_version:w.title=spec['title'];w.work_type=spec['type']
    audit(db,w,s,'draft.saved');db.commit();return item_view(db,s,w,True)

def distribute(db,w,spec,late=False):
    for bid in spec['batchIds']:
        b=db.get(M.OrganizationBatch,bid)
        if not b or b.status in ('completed','canceled'):continue
        d=db.query(M.WorkDistribution).filter_by(work_id=w.id,batch_id=bid).first()
        if not d:
            d=M.WorkDistribution(id=uid(),work_id=w.id,batch_id=bid,policy=jdump({'mode':spec['audienceMode'],'lateJoinerPolicy':spec['lateJoinerPolicy'],'days':spec['lateJoinerDays']}));db.add(d);db.flush()
        if late and (spec['audienceMode']!='batch' or spec['lateJoinerPolicy']!='include'):continue
        targets=[('student:'+u,u,None,[u]) for u in enabled_students(db,b) if spec['audienceMode']=='batch' or (spec['audienceMode']=='students' and u in spec['studentIds'])]
        if spec['audienceMode']=='teams':targets=[('team:'+tid,None,tid,members(db,tid)) for tid in spec['teamIds'] if db.get(M.WorkTeam,tid).batch_id==bid]
        for key,student,tid,participants in targets:
            a=db.query(M.WorkAssignment).filter_by(work_id=w.id,batch_id=bid,target_key=key).first()
            if a:
                if not late:
                    previous=version(db,w,a.version);a.version=w.current_version
                    extension=db.query(M.WorkExtension).filter_by(assignment_id=a.id).order_by(M.WorkExtension.created_at.desc()).first()
                    a.due_at=max(date(spec['dueAt']),extension.due_at) if extension else date(spec['dueAt']);a.cutoff_at=max(date(spec['cutoffAt']),extension.cutoff_at) if extension else date(spec['cutoffAt']);a.revision+=1
                continue
            deadline=date(spec['dueAt']);cutoff=date(spec['cutoffAt'])
            if late:deadline=min(max(deadline,now()+timedelta(days=spec['lateJoinerDays'])),b.ends_at);cutoff=min(max(cutoff,deadline),b.ends_at)
            a=M.WorkAssignment(id=uid(),work_id=w.id,batch_id=bid,target_key=key,student_id=student,team_id=tid,participants=jdump(participants),version=w.current_version,due_at=deadline,cutoff_at=cutoff,reviewer_id=b.lead_trainer_id,revision=1);db.add(a);db.flush()
            notify(db,participants,'assigned:'+a.id,{'kind':'work_published','title':w.title,'assignmentId':a.id,'workId':w.id,'message':'New '+w.work_type+' in '+b.name})

def release(db,w,actor,reason):
    spec=validate_spec(db,actor,load(w.draft),True)
    if w.current_version:
        original=version(db,w)
        if not set(original['batchIds']).issubset(spec['batchIds']):fail(400,'Published batch recipients cannot be silently removed; close the work or preserve its deliveries.')
        if original['type']!=spec['type']:fail(400,'Published work keeps its activity type. Create a new activity instead.')
    for aid in spec['starterArtifactIds']:
        art=db.get(M.WorkArtifact,aid)
        if not art or art.work_id!=w.id or art.assignment_id:fail(400,'Starter files must belong to this activity draft.')
    org_lock(db,w.organization_id)
    # The CAS on item state/version serializes concurrent release workers.
    previous=w.current_version;O.revise(db,w,w.revision);w.current_version+=1;w.state='published';w.title=spec['title'];w.work_type=spec['type'];w.updated_at=now();w.draft=jdump(spec)
    db.add(M.WorkVersion(id=uid(),work_id=w.id,number=w.current_version,spec=jdump(spec),reason=reason));db.flush()
    distribute(db,w,spec)
    if previous:
        for a in db.query(M.WorkAssignment).filter_by(work_id=w.id):notify(db,assignment_members(db,a),'requirements:'+w.id+':'+str(w.current_version)+':'+a.id,{'kind':'requirements_changed','title':w.title,'assignmentId':a.id,'workId':w.id,'message':'Requirements/deadline revised to version '+str(w.current_version)+': '+reason})
    audit(db,w,actor,'work.revised' if previous else 'work.published',reason,{'version':w.current_version})
class PublishInput(BaseModel):revision:int;reason:str=Field(min_length=5,max_length=1000)
def publish_draft(db,s,w,revision,reason):
    if w.state in ('closed','archived'):fail(409,'This work is closed or archived.')
    if w.revision!=revision:fail(409,'Draft changed. Reload before publishing.')
    spec=validate_spec(db,s,load(w.draft),True)
    if date(spec['opensAt'])>now() and not w.current_version:
        O.revise(db,w,revision);w.state='scheduled';w.draft=jdump(spec);audit(db,w,s,'work.scheduled',reason)
    else:release(db,w,s,reason)
@router.post('/items/{wid}/publish')
def publish(wid:str,req:PublishInput,s=Depends(scope),db:Session=Depends(get_db)):
    w=item(db,s,wid,True);publish_draft(db,s,w,req.revision,req.reason)
    db.commit();return item_view(db,s,w,True)
class StateInput(BaseModel):revision:int;state:Literal['closed','archived'];reason:str=Field(min_length=5,max_length=1000)
@router.post('/items/{wid}/state')
def change_state(wid:str,req:StateInput,s=Depends(scope),db:Session=Depends(get_db)):
    w=item(db,s,wid,True)
    if w.state=='archived':fail(409,'Archived history is immutable.')
    if w.state not in ('published','closed','draft','scheduled'):fail(409,'Invalid publication transition.')
    O.revise(db,w,req.revision);w.state=req.state;audit(db,w,s,'work.'+req.state,req.reason);db.commit();return item_view(db,s,w,True)

def attempts(db,a,target=None):
    query=db.query(M.WorkAttempt).filter_by(assignment_id=a.id)
    if target:query=query.filter_by(target=target)
    return query.order_by(M.WorkAttempt.received_at,M.WorkAttempt.number).all()
def review_for(db,attempt):return db.query(M.WorkReview).filter_by(attempt_id=attempt.id).first()
def final_review(db,a,spec,target='final'):
    eligible=[(r,review_for(db,r)) for r in attempts(db,a,target)];eligible=[pair for pair in eligible if pair[1] and pair[1].publication=='published']
    if not eligible:return None
    if spec['finalPolicy']=='highest':return max(eligible,key=lambda p:load(p[1].evaluation).get('percentage') if load(p[1].evaluation).get('percentage') is not None else (100 if p[1].outcome=='passed' else 0))[1]
    if spec['finalPolicy']=='selected':return next((r for _,r in reversed(eligible) if r.selected_final),None)
    return eligible[-1][1]
def target_spec(spec,target):
    if target=='final':return None
    if not target.startswith('milestone:'):fail(400,'Choose a final submission or a valid milestone.')
    m=next((m for m in spec['milestones'] if 'milestone:'+m['id']==target),None)
    if not m:fail(400,'Milestone not found in this activity revision.')
    return m

def eligibility(db,s,a,w,spec,target='final'):
    b=db.get(M.OrganizationBatch,a.batch_id);reason='';milestone=target_spec(spec,target)
    e=db.query(M.OrganizationBatchEnrollment).filter_by(batch_id=b.id,student_id=s['user'].id,status='enrolled').first() if s['role']=='student' else True
    if not e or (s['role']=='student' and s['user'].id not in assignment_members(db,a)):reason='Read-only enrollment/team history'
    elif b.status in ('completed','canceled'):reason='Batch is '+b.status
    elif w.state!='published':reason='Work is '+w.state
    elif now()<date(spec['opensAt']):reason='This work is not open yet'
    elif s['role']=='student' and not set(spec['prerequisiteLessons']).issubset(set(progress_for(db,s['user'].id)['completedLessons'])):reason='Complete the prerequisite lessons first'
    previous=attempts(db,a,target);last=review_for(db,previous[-1]) if previous else None
    due=a.due_at;cutoff=a.cutoff_at
    if milestone and milestone['dueAt']:
        original=date(spec['dueAt']);shift=a.due_at-original
        due=date(milestone['dueAt'])+max(shift,timedelta());cutoff=min(a.cutoff_at,max(due,a.cutoff_at))
    revision_open=bool(last and last.publication=='published' and last.allow_revision and last.revision_due_at and last.revision_due_at>=now())
    if revision_open:due=max(due,last.revision_due_at);cutoff=max(cutoff,last.revision_due_at)
    if not reason and now()>cutoff:reason='The final submission cutoff has passed'
    if not reason and previous:
        if spec['revisionPolicy']=='none':reason='Resubmissions are disabled'
        elif not revision_open and spec['revisionPolicy']=='requested_only':reason='A trainer must request another attempt'
        elif len(previous)>=spec['attemptLimit'] and not revision_open:reason='Attempt limit reached'
        elif previous[-1].status in ('received','under_review') and not (last and last.publication=='published'):reason='Your latest attempt is awaiting review'
        elif last and last.publication=='published' and load(last.evaluation).get('individualOutcomes',{}).get(s['user'].id,last.outcome)=='passed' and not revision_open:reason='This work is completed'
    if not reason and spec['type']=='project':
        requirements=milestone['dependsOn'] if milestone else ([m['id'] for m in spec['milestones'] if m['required']] if spec['milestoneGates'] else [])
        for mid in requirements:
            result=final_review(db,a,spec,'milestone:'+mid)
            if not result or result.outcome!='passed':reason='An earlier required milestone needs approval';break
    return {'canSubmit':not reason,'submissionReason':reason,'effectiveDueAt':iso(due),'effectiveCutoffAt':iso(cutoff),'attemptsUsed':len(previous),'attemptsRemaining':max(0,spec['attemptLimit']-len(previous))+(1 if revision_open and len(previous)>=spec['attemptLimit'] else 0),'revisionAllowed':revision_open}

def review_view(r,staff=False,viewer_id=None):
    if not r:return None
    if not staff and r.publication!='published':return None
    result={'id':r.id,'reviewerId':r.reviewer_id,'outcome':r.outcome,'publication':r.publication,'evaluation':load(r.evaluation),'revisionDueAt':iso(r.revision_due_at),'allowRevision':r.allow_revision,'selectedFinal':r.selected_final,'publishedAt':iso(r.published_at),'updatedAt':iso(r.updated_at),'revision':r.revision}
    if not staff and viewer_id:
        evaluation=result['evaluation']
        if viewer_id in evaluation.get('individualOutcomes',{}):result['teamOutcome']=r.outcome;result['outcome']=evaluation['individualOutcomes'][viewer_id]
        for key in ('individualScores','individualFeedback','individualPercentages','individualOutcomes'):
            if key in evaluation:evaluation[key]={viewer_id:evaluation[key][viewer_id]} if viewer_id in evaluation[key] else {}
    if staff:result.update(privateNotes=r.private_notes,moderation=r.moderation,moderationState=r.moderation_state)
    return result

def attempt_view(db,s,r):
    a=db.get(M.WorkAssignment,r.assignment_id);w=db.get(M.WorkItem,a.work_id);spec=version(db,w,r.version)
    evidence=load(r.evidence)
    review=review_view(review_for(db,r),s['role']=='trainer',s['user'].id)
    if review and s['role']=='trainer' and review['reviewerId']!=s['user'].id:review.pop('privateNotes',None)
    return {'id':r.id,'assignmentId':a.id,'target':r.target,'number':r.number,'version':r.version,'evidence':evidence,'participants':load(r.participants,[]),'participantDetails':[{'id':u,'name':db.get(M.User,u).name} for u in load(r.participants,[])],'effectiveDueAt':iso(r.effective_due_at),'late':r.late,'receivedAt':iso(r.received_at),'status':r.status,'checks':load(r.checks),'review':review,'revision':r.revision,'requirements':public_spec(spec)}
def student_attempts(db,s,a):return [r for r in attempts(db,a) if s['role']=='trainer' or s['user'].id in load(r.participants,[])]
def assignment_state(db,a,w,spec,viewer_id=None):
    final=final_review(db,a,spec);history=attempts(db,a,'final')
    final_outcome=load(final.evaluation).get('individualOutcomes',{}).get(viewer_id,final.outcome) if final else None
    if final and final_outcome=='passed':return 'completed'
    if history:
        latest=review_for(db,history[-1])
        if latest and latest.publication=='published' and latest.outcome=='changes_requested':return 'changes_requested'
        if latest and latest.publication=='published' and latest.outcome=='not_yet_passed':return 'not_yet_passed'
        return 'under_review' if history[-1].status=='under_review' else 'submitted'
    if db.query(M.WorkDraft).filter_by(assignment_id=a.id).first():return 'in_progress'
    return 'not_started'

def assignment_view(db,s,a,detail=False):
    w=db.get(M.WorkItem,a.work_id);spec=version(db,w,a.version);b=db.get(M.OrganizationBatch,a.batch_id)
    active_members=assignment_members(db,a);team=db.get(M.WorkTeam,a.team_id) if a.team_id else None
    state=assignment_state(db,a,w,spec,s['user'].id if s['role']=='student' else None);elig=eligibility(db,s,a,w,spec)
    final=final_review(db,a,spec)
    final_visible=review_view(final,s['role']=='trainer',s['user'].id)
    if final_visible and s['role']=='trainer' and final_visible['reviewerId']!=s['user'].id:final_visible.pop('privateNotes',None)
    result={'id':a.id,'workId':w.id,'batchId':a.batch_id,'batchName':b.name,'type':spec['type'],'title':spec['title'],'topic':spec['topic'],'publication':w.state,'state':state,'studentId':a.student_id,'studentName':db.get(M.User,a.student_id).name if a.student_id else team.name if team else 'Team','teamId':a.team_id,'participants':[{'id':u,'name':db.get(M.User,u).name} for u in active_members],'reviewerId':reviewer_id(db,a),'courseTitle':next((c['title'] for c in T.batch_courses(b) if c['id']==spec['courseId']),'Batch curriculum'),'trainerName':db.get(M.User,B.lead_id(db,b)).name if B.lead_id(db,b) else 'Trainer pending','demonstrationAt':spec['demonstrationAt'],'dueAt':iso(a.due_at),'cutoffAt':iso(a.cutoff_at),'timezone':spec['timezone'],'version':a.version,'revision':a.revision,'mandatory':spec['mandatory'],'effortMinutes':spec['effortMinutes'],'graded':spec['graded'],'finalReview':final_visible,'overdue':state not in ('completed','submitted','under_review') and now()>a.due_at,'dueSoon':state not in ('completed','submitted','under_review') and now()<=a.due_at<=now()+timedelta(days=2),**elig}
    from syllabus_delivery import link_view
    result.update(link_view(db,b,spec,s['user'].id if s['role']=='student' else None))
    if detail:
        result.update(spec=public_spec(spec),attempts=[attempt_view(db,s,r) for r in student_attempts(db,s,a)],drafts=[{'target':d.target,'evidence':load(d.evidence),'revision':d.revision,'savedAt':iso(d.updated_at)} for d in db.query(M.WorkDraft).filter_by(assignment_id=a.id) if s['role']=='trainer' or s['user'].id in active_members],extensions=[{'dueAt':iso(e.due_at),'cutoffAt':iso(e.cutoff_at),'reason':e.reason,'createdAt':iso(e.created_at)} for e in db.query(M.WorkExtension).filter_by(assignment_id=a.id)],milestones=[])
        for m in spec['milestones']:
            state_row=db.query(M.WorkMilestoneState).filter_by(assignment_id=a.id,milestone_id=m['id']).first();review=final_review(db,a,spec,'milestone:'+m['id'])
            status='approved' if review and review.outcome=='passed' else 'changes_requested' if review and review.outcome=='changes_requested' else 'submitted' if attempts(db,a,'milestone:'+m['id']) else state_row.state if state_row else 'not_started'
            result['milestones'].append({**m,'state':status,'blocker':state_row.blocker if state_row else '','revision':state_row.revision if state_row else None,**eligibility(db,s,a,w,spec,'milestone:'+m['id'])})
    return result

def item_view(db,s,w,detail=False):
    visible=visible_assignments(db,s,w.id);spec=version(db,w);state_rows=[assignment_view(db,s,a) for a in visible]
    result={'id':w.id,'type':w.work_type,'title':w.title or 'Untitled draft','state':w.state,'version':w.current_version,'revision':w.revision,'updatedAt':iso(w.updated_at),'dueAt':spec.get('dueAt'),'ownerId':w.owner_id,'canEdit':w.owner_id==s['user'].id and set(load(w.draft).get('batchIds',[])).issubset({b.id for b in B.batches(db,s['org_ids'],s['user'].id,'work.create')}),'recipientCount':len(visible),'submitted':sum(r['state'] in ('submitted','under_review','changes_requested','completed') for r in state_rows),'completed':sum(r['state']=='completed' for r in state_rows),'missing':sum(r['state'] in ('not_started','in_progress') for r in state_rows)}
    result['canManage']=result['canEdit']
    result['canEdit']=result['canManage'] and w.state not in ('closed','archived')
    result['batchIds']=list({r.batch_id for r in db.query(M.WorkDistribution).filter_by(work_id=w.id)} or set(load(w.draft).get('batchIds',[])))
    result['canTakeOver']=s['role']=='trainer' and w.owner_id!=s['user'].id and bool(result['batchIds']) and all(B.lead_id(db,db.get(M.OrganizationBatch,bid))==s['user'].id for bid in result['batchIds'])
    if detail:
        from syllabus_delivery import link_view
        linked_batch=next((db.get(M.OrganizationBatch,bid) for bid in spec.get('batchIds',[]) if db.get(M.OrganizationBatch,bid)),None)
        if linked_batch:result.update(link_view(db,linked_batch,spec))
        result.update(spec=public_spec(spec),assignments=state_rows,versions=[{'number':v.number,'reason':v.reason,'createdAt':iso(v.created_at)} for v in db.query(M.WorkVersion).filter_by(work_id=w.id).order_by(M.WorkVersion.number)],audit=[{'action':e.action,'reason':e.reason,'at':iso(e.created_at)} for e in db.query(M.WorkAudit).filter_by(work_id=w.id).order_by(M.WorkAudit.created_at.desc()).limit(100)])
        if s['role']!='trainer':result['audit']=[]
        if result['canEdit']:result['draft']=load(w.draft)
    return result

# Credential-like material is rejected, never executed or sent to an external scanner.
SECRET=re.compile(r'-----BEGIN (?:RSA |OPENSSH |EC |DSA )?PRIVATE KEY-----|AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{30,}',re.I)
def secret_check(text):
    if SECRET.search(text):fail(400,'Credential-like material was detected. Remove private keys/tokens before saving or submitting.')
class Evidence(BaseModel):
    model_config=ConfigDict(extra='forbid')
    text:str=Field(default='',max_length=30000)
    repositoryUrl:str=Field(default='',max_length=2000)
    commit:str=Field(default='',max_length=64)
    deploymentUrl:str=Field(default='',max_length=2000)
    videoUrl:str=Field(default='',max_length=2000)
    artifactIds:list[str]=Field(default_factory=list,max_length=20)
    checklist:list[str]=Field(default_factory=list,max_length=50)
    contributions:dict[str,str]=Field(default_factory=dict)
    reflection:str=Field(default='',max_length=5000)
    reflections:dict[str,str]=Field(default_factory=dict)
    declared:bool=False

def validate_evidence(db,s,a,w,spec,data,submitted=False):
    secret_check(jdump(data))
    for key in ('repositoryUrl','deploymentUrl','videoUrl'):
        if submitted and data[key]:require_url(data[key])
    if submitted and data['repositoryUrl'] and spec['requireCommit'] and not re.fullmatch(r'[a-fA-F0-9]{40,64}',data['commit']):fail(400,'Provide the full immutable repository commit identifier.')
    for aid in data['artifactIds']:
        art=db.get(M.WorkArtifact,aid)
        if not art or art.assignment_id!=a.id or art.uploaded_by not in assignment_members(db,a):fail(400,'An attachment does not belong to this assignment/team.')
        if submitted:
            path=artifact_root()/art.storage_name
            if not path.is_file() or hashlib.sha256(path.read_bytes()).hexdigest()!=art.sha256:fail(503,'Attachment storage could not be verified. No attempt was accepted; retry after storage recovery.')
    if not submitted:return
    if not data['declared']:fail(400,'Confirm the configured submission declaration.')
    mapping={'text':len(data['text'].strip())>=10,'repository':bool(data['repositoryUrl']),'deployment':bool(data['deploymentUrl']),'video':bool(data['videoUrl']),'file':bool(data['artifactIds']),'checklist':set(spec['deliverables']).issubset(set(data['checklist']))}
    for key in spec['requiredEvidence']:
        if not mapping.get(key):fail(400,'Required evidence is missing: '+key)
    for key,present in mapping.items():
        if key not in spec['acceptedEvidence'] and present:fail(400,'This evidence method is not accepted: '+key)
    if a.team_id and spec['contributionRequired']:
        if set(data['contributions'])!=set(assignment_members(db,a)) or any(len(text.strip())<5 for text in data['contributions'].values()):fail(400,'Include a contribution statement for every current team member.')
        if set(data['reflections'])!=set(assignment_members(db,a)) or any(len(value.strip())<10 or len(value)>5000 for value in data['reflections'].values()):fail(400,'Include an individual reflection of 10–5,000 characters for every current team member.')
class SaveEvidence(BaseModel):evidence:Evidence;revision:Optional[int]=None;target:str='final'
@router.put('/assignments/{aid}/draft')
def save_evidence(aid:str,req:SaveEvidence,s=Depends(scope),db:Session=Depends(get_db)):
    a,w,b=recipient(db,s,aid,True);spec=version(db,w,a.version);target_spec(spec,req.target)
    if w.state!='published':fail(409,'This work no longer accepts drafts.')
    data=req.evidence.model_dump();validate_evidence(db,s,a,w,spec,data)
    # Serialize first-save races and shared team edits.
    db.query(M.WorkAssignment).filter_by(id=aid).update({'revision':M.WorkAssignment.revision},synchronize_session=False)
    row=db.query(M.WorkDraft).filter_by(assignment_id=aid,target=req.target).first()
    if row:
        if req.revision is None:fail(409,'Load the current shared draft before overwriting it.')
        O.revise(db,row,req.revision)
    else:
        if req.revision is not None:fail(409,'Draft changed. Reload the latest version.')
        row=M.WorkDraft(id=uid(),assignment_id=aid,target=req.target,updated_by=s['user'].id,revision=1);db.add(row)
    row.evidence=jdump(data);row.updated_at=now();row.updated_by=s['user'].id;db.commit();return {'revision':row.revision,'savedAt':iso(row.updated_at),'evidence':data,'target':row.target}
class SubmitInput(BaseModel):evidence:Evidence;requestKey:str=Field(min_length=8,max_length=120);target:str='final';version:int
@router.post('/assignments/{aid}/submit')
def submit_attempt(aid:str,req:SubmitInput,s=Depends(scope),db:Session=Depends(get_db)):
    a,w,b=recipient(db,s,aid,True);data=req.evidence.model_dump()
    db.query(M.WorkItem).filter_by(id=w.id).update({'revision':M.WorkItem.revision},synchronize_session=False);db.refresh(w)
    if a.team_id:db.query(M.WorkTeam).filter_by(id=a.team_id).update({'revision':M.WorkTeam.revision},synchronize_session=False)
    db.query(M.WorkAssignment).filter_by(id=aid).update({'revision':M.WorkAssignment.revision+1},synchronize_session=False);db.refresh(a)
    previous=db.query(M.WorkAttempt).filter_by(assignment_id=aid,request_key=req.requestKey).first()
    if previous:
        if previous.target!=req.target or load(previous.evidence)!=data:fail(409,'This receipt key already belongs to different submitted evidence.')
        return attempt_view(db,s,previous)
    if req.version!=a.version:fail(409,'Activity requirements changed. Review the current version before submitting.')
    spec=version(db,w,a.version);elig=eligibility(db,s,a,w,spec,req.target)
    if not elig['canSubmit']:fail(409,elig['submissionReason'])
    validate_evidence(db,s,a,w,spec,data,True)
    number=len(attempts(db,a,req.target))+1
    r=M.WorkAttempt(id=uid(),assignment_id=aid,target=req.target,number=number,request_key=req.requestKey,version=a.version,evidence=jdump(data),participants=jdump(assignment_members(db,a)),effective_due_at=date(elig['effectiveDueAt']),late=now()>date(elig['effectiveDueAt'])+timedelta(minutes=spec['graceMinutes']),status='received',revision=1,checks=jdump({'structure':'passed','credentialScreen':'passed','codeExecution':'not_run','malwareScanning':'not_configured'}));db.add(r);db.flush()
    draft=db.query(M.WorkDraft).filter_by(assignment_id=aid,target=req.target).first()
    if draft:db.delete(draft)
    # A requested extra attempt is consumed by this immutable receipt.
    prior=attempts(db,a,req.target)
    for old in prior:
        review=review_for(db,old)
        if review and review.allow_revision:review.allow_revision=False;review.revision+=1
    audit(db,w,s,'submission.received',details={'assignmentId':aid,'attemptId':r.id,'number':number,'version':a.version,'effectiveDueAt':elig['effectiveDueAt']})
    notify(db,assignment_members(db,a),'receipt:'+r.id,{'kind':'submission_received','title':w.title,'assignmentId':aid,'workId':w.id,'message':'Attempt '+str(number)+' received. Receipt '+r.id})
    if reviewer_id(db,a):notify(db,[reviewer_id(db,a)],'review:'+r.id,{'kind':'resubmission_received' if number>1 else 'submission_received','title':w.title,'assignmentId':aid,'workId':w.id,'message':'Evidence is ready for review.'})
    if spec['type']=='task' and not spec['graded'] and spec['completionPolicy'] in ('self','automatic'):
        mode=spec['completionPolicy'];r.status='reviewed';db.add(M.WorkReview(id=uid(),attempt_id=r.id,reviewer_id=s['user'].id,outcome='passed',publication='published',evaluation=jdump({'scores':[],'percentage':None,'feedback':'Self-completion declaration accepted.' if mode=='self' else 'Configured evidence structure validated automatically. This does not verify execution or academic correctness.','criterionFeedback':[],'conditions':[]}),published_at=now(),revision=1))
    db.commit();return attempt_view(db,s,r)

class ReviewInput(BaseModel):
    revision:Optional[int]=None
    outcome:Literal['passed','not_yet_passed','changes_requested']='not_yet_passed'
    publication:Literal['draft','published']='draft'
    scores:list[StrictInt]=Field(default_factory=list,max_length=20)
    criterionFeedback:list[str]=Field(default_factory=list,max_length=20)
    conditions:list[bool]=Field(default_factory=list,max_length=20)
    feedback:str=Field(min_length=5,max_length=10000)
    individualScores:dict[str,StrictInt]=Field(default_factory=dict)
    individualFeedback:dict[str,str]=Field(default_factory=dict)
    privateNotes:str=Field(default='',max_length=10000)
    moderation:str=Field(default='',max_length=10000)
    revisionDueAt:str=''
    allowRevision:bool=False
    selectedFinal:bool=False
    reason:str=Field(min_length=5,max_length=2000)

def review_scope(db,s,rid):
    teacher(s);r=db.get(M.WorkAttempt,rid)
    if not r:fail(404,'Submission not found.')
    a,w,b=recipient(db,s,r.assignment_id)
    if not B.allowed(db,b,s['user'].id,'work.review') and not (a.reviewer_delegated and a.reviewer_id==s['user'].id):fail(403,'Review access is not assigned.')
    if a.reviewer_delegated and reviewer_id(db,a)!=s['user'].id and B.lead_id(db,b)!=s['user'].id:fail(403,'This review belongs to another reviewer.')
    return r,a,w,b
class ClaimInput(BaseModel):revision:Optional[int]=None;reason:str=Field(default='Claim evidence for review',min_length=5,max_length=2000)
@router.post('/attempts/{rid}/claim')
def claim_review(rid:str,req:ClaimInput,s=Depends(scope),db:Session=Depends(get_db)):
    r,a,w,b=review_scope(db,s,rid)
    db.query(M.WorkAttempt).filter_by(id=rid).update({'revision':M.WorkAttempt.revision},synchronize_session=False);db.refresh(r)
    row=review_for(db,r)
    if row and row.reviewer_id!=s['user'].id:
        if req.revision is None or (reviewer_id(db,a)!=s['user'].id and B.lead_id(db,b)!=s['user'].id):fail(409,'An authorized reviewer must explicitly claim the current revision.')
        before=review_view(row,True);O.revise(db,row,req.revision);row.reviewer_id=s['user'].id;row.private_notes='';audit(db,w,s,'review.transferred',req.reason,{'before':before,'reviewerId':s['user'].id})
    if not row:row=M.WorkReview(id=uid(),attempt_id=r.id,reviewer_id=s['user'].id,revision=1);db.add(row)
    if row.publication!='published':r.status='under_review'
    r.revision+=1;a.reviewer_id=s['user'].id;a.revision+=1;audit(db,w,s,'review.claimed',details={'attemptId':rid});db.commit();return review_view(row,True)
@router.post('/attempts/{rid}/review')
def save_review(rid:str,req:ReviewInput,s=Depends(scope),db:Session=Depends(get_db)):
    r,a,w,b=review_scope(db,s,rid);spec=version(db,w,r.version)
    db.query(M.WorkAttempt).filter_by(id=rid).update({'revision':M.WorkAttempt.revision+1},synchronize_session=False)
    row=review_for(db,r)
    if row:
        if row.reviewer_id!=s['user'].id:fail(409,'This evidence is claimed by another reviewer.')
        if req.revision is None:fail(409,'Load the current evaluation before saving.')
        if row.publication=='published' and req.publication!='published':fail(409,'Published feedback cannot be hidden by saving a draft.')
        before=review_view(row,True);O.revise(db,row,req.revision)
    else:
        if req.revision is not None:fail(409,'Review changed. Reload the submission.')
        before=None;row=M.WorkReview(id=uid(),attempt_id=r.id,reviewer_id=s['user'].id,revision=1);db.add(row)
    secret_check(req.feedback+' '+req.privateNotes+' '+req.moderation)
    if row.moderation_state=='requested' and req.publication=='published':fail(409,'Resolve the staff moderation request before publishing this evaluation.')
    scores=req.scores
    if spec['graded']:
        if len(scores)!=len(spec['rubric']) or any(isinstance(v,bool) or v<0 or v>c['maxPoints'] for v,c in zip(scores,spec['rubric'])):fail(400,'Score every rubric criterion within its point range.')
        percentage=round(sum(scores)/sum(c['maxPoints'] for c in spec['rubric'])*100,2)
    else:
        if scores:fail(400,'This activity is ungraded; use completion outcomes.')
        percentage=None
    individual={};individual_outcomes={}
    mandatory_met=all(not c['mandatory'] or (len(req.conditions)>index and req.conditions[index]) for index,c in enumerate(spec['rubric']))
    if a.team_id and spec['graded'] and spec['individualWeight']:
        participants=set(load(r.participants,[]))
        if set(req.individualScores)!=participants or any(v<0 or v>100 for v in req.individualScores.values()):fail(400,'Score the individual component (0–100) for every participant frozen in this attempt.')
        individual={u:round(percentage*(100-spec['individualWeight'])/100+req.individualScores[u]*spec['individualWeight']/100,2) for u in participants}
        individual_outcomes={u:'changes_requested' if req.outcome=='changes_requested' else 'passed' if mandatory_met and value>=spec['passingPercent'] else 'not_yet_passed' for u,value in individual.items()}
        if any(u not in participants or len(text)>5000 for u,text in req.individualFeedback.items()):fail(400,'Individual feedback must match this attempt’s participants and stay under 5,000 characters.')
        secret_check(jdump(req.individualFeedback))
    if req.outcome=='passed':
        if spec['graded'] and (any(value<spec['passingPercent'] for value in individual.values()) if individual else percentage<spec['passingPercent']):fail(400,'This score is below the published passing requirement.')
        for index,c in enumerate(spec['rubric']):
            if c['mandatory'] and (len(req.conditions)<=index or not req.conditions[index]):fail(400,'Every mandatory pass condition must be explicitly met.')
    if req.allowRevision:
        if req.outcome!='changes_requested' or spec['revisionPolicy']=='none' or not req.revisionDueAt or date(req.revisionDueAt)<=now() or date(req.revisionDueAt)>b.ends_at:fail(400,'Request changes with a future revision deadline under an enabled revision policy.')
    if req.selectedFinal:
        for old in attempts(db,a,r.target):
            previous=review_for(db,old)
            if previous and previous.id!=row.id:previous.selected_final=False
    row.outcome=req.outcome;row.publication=req.publication;row.evaluation=jdump({'scores':scores,'total':sum(scores) if spec['graded'] else None,'percentage':percentage,'criterionFeedback':req.criterionFeedback,'conditions':req.conditions,'feedback':req.feedback,'individualScores':req.individualScores,'individualFeedback':req.individualFeedback,'individualPercentages':individual,'individualOutcomes':individual_outcomes,'individualWeight':spec['individualWeight']});row.private_notes=req.privateNotes;row.moderation=req.moderation;row.allow_revision=req.allowRevision;row.revision_due_at=date(req.revisionDueAt) if req.allowRevision else None;row.selected_final=req.selectedFinal;row.updated_at=now()
    r.status='reviewed' if req.publication=='published' else 'under_review'
    if req.publication=='published':
        row.published_at=now();notify(db,load(r.participants,[]),'feedback:'+r.id+':'+str(row.revision),{'kind':'changes_requested' if req.outcome=='changes_requested' else 'feedback_published','title':w.title,'assignmentId':a.id,'workId':w.id,'message':req.feedback[:300]})
    audit(db,w,s,'review.published' if req.publication=='published' else 'review.draft_saved',req.reason,{'attemptId':r.id,'before':before,'after':review_view(row,True)})
    db.commit();return attempt_view(db,s,r)

class ExtensionInput(BaseModel):revision:int;dueAt:str;cutoffAt:str;reason:str=Field(min_length=5,max_length=2000)
@router.post('/assignments/{aid}/extension')
def extend(aid:str,req:ExtensionInput,s=Depends(scope),db:Session=Depends(get_db)):
    teacher(s);a,w,b=recipient(db,s,aid);batch_scope(db,s,b.id,True)
    due,cutoff=date(req.dueAt),date(req.cutoffAt)
    if not due or not cutoff or due<=a.due_at or cutoff<due or due>b.ends_at:fail(400,'Choose a later deadline within the batch and a cutoff after it.')
    O.revise(db,a,req.revision);a.due_at=due;a.cutoff_at=cutoff
    db.add(M.WorkExtension(id=uid(),assignment_id=a.id,due_at=due,cutoff_at=cutoff,reason=req.reason,actor_id=s['user'].id));audit(db,w,s,'deadline.extended',req.reason,{'assignmentId':aid,'dueAt':req.dueAt,'cutoffAt':req.cutoffAt});notify(db,assignment_members(db,a),'extension:'+aid+':'+str(a.revision),{'kind':'deadline_changed','title':w.title,'assignmentId':aid,'workId':w.id,'message':'Deadline extended: '+req.reason});db.commit();return assignment_view(db,s,a,True)
class ReviewerInput(BaseModel):revision:int;reviewerId:str;reason:str=Field(min_length=5,max_length=2000)
@router.post('/assignments/{aid}/reviewer')
def assign_reviewer(aid:str,req:ReviewerInput,s=Depends(scope),db:Session=Depends(get_db)):
    teacher(s);a,w,b=recipient(db,s,aid);batch_scope(db,s,b.id,True);O.member(db,w.organization_id,req.reviewerId,'trainer');O.revise(db,a,req.revision)
    if any(review_for(db,r) and review_for(db,r).publication=='draft' for r in attempts(db,a)):fail(409,'Finish or publish the claimed draft review before reassigning.')
    a.reviewer_id=req.reviewerId;a.reviewer_delegated=True;audit(db,w,s,'reviewer.assigned',req.reason,{'assignmentId':aid,'reviewerId':req.reviewerId});db.commit();return assignment_view(db,s,a)

class TeamMember(BaseModel):userId:str;responsibility:str=Field(default='',max_length=2000)
class TeamInput(BaseModel):batchId:str;name:str=Field(min_length=2,max_length=200);members:list[TeamMember]=Field(min_length=1,max_length=50);revision:Optional[int]=None;reason:str=Field(min_length=5,max_length=2000)
@router.post('/teams')
def create_team(req:TeamInput,s=Depends(scope),db:Session=Depends(get_db)):
    b=batch_scope(db,s,req.batchId,True);org_lock(db,b.organization_id);valid=enabled_students(db,b)
    if len({m.userId for m in req.members})!=len(req.members) or any(m.userId not in valid for m in req.members):fail(400,'Select distinct enabled students enrolled in this batch.')
    row=M.WorkTeam(id=uid(),organization_id=b.organization_id,batch_id=b.id,name=req.name.strip(),revision=1);db.add(row);db.flush()
    for m in req.members:db.add(M.WorkTeamMembership(id=uid(),team_id=row.id,user_id=m.userId,responsibility=m.responsibility))
    db.commit();return team_view(db,row)
@router.put('/teams/{tid}')
def edit_team(tid:str,req:TeamInput,s=Depends(scope),db:Session=Depends(get_db)):
    row=db.get(M.WorkTeam,tid)
    if not row:fail(404,'Team not found.')
    b=batch_scope(db,s,row.batch_id,True);org_lock(db,b.organization_id)
    if req.batchId!=b.id or req.revision is None:fail(400,'A team cannot move batches; supply its revision.')
    valid=enabled_students(db,b)
    if len({m.userId for m in req.members})!=len(req.members) or any(m.userId not in valid for m in req.members):fail(400,'Choose distinct active batch students.')
    O.revise(db,row,req.revision);before=team_view(db,row);row.name=req.name.strip()
    for m in db.query(M.WorkTeamMembership).filter_by(team_id=tid,left_at=None):m.left_at=now()
    for m in req.members:db.add(M.WorkTeamMembership(id=uid(),team_id=tid,user_id=m.userId,responsibility=m.responsibility))
    db.flush()
    for a in db.query(M.WorkAssignment).filter_by(team_id=tid):
        w=db.get(M.WorkItem,a.work_id);audit(db,w,s,'team.membership_changed',req.reason,{'teamId':tid,'before':before,'after':team_view(db,row)});notify(db,assignment_members(db,a),'team:'+tid+':'+str(row.revision)+':'+a.id,{'kind':'team_changed','title':w.title,'assignmentId':a.id,'workId':w.id,'message':'Team responsibilities updated. Previous submission membership is preserved.'})
    db.commit();return team_view(db,row)
def team_view(db,row):return {'id':row.id,'name':row.name,'batchId':row.batch_id,'revision':row.revision,'members':[{'userId':m.user_id,'name':db.get(M.User,m.user_id).name,'responsibility':m.responsibility} for m in db.query(M.WorkTeamMembership).filter_by(team_id=row.id,left_at=None)],'history':[{'userId':m.user_id,'responsibility':m.responsibility,'joinedAt':iso(m.joined_at),'leftAt':iso(m.left_at)} for m in db.query(M.WorkTeamMembership).filter_by(team_id=row.id)]}
class MilestoneInput(BaseModel):state:Literal['not_started','in_progress'];blocker:str=Field(default='',max_length=3000);revision:Optional[int]=None
@router.put('/assignments/{aid}/milestones/{mid}')
def milestone_state(aid:str,mid:str,req:MilestoneInput,s=Depends(scope),db:Session=Depends(get_db)):
    a,w,b=recipient(db,s,aid,True);spec=version(db,w,a.version);target_spec(spec,'milestone:'+mid)
    if w.state!='published':fail(409,'This work is no longer active.')
    db.query(M.WorkAssignment).filter_by(id=aid).update({'revision':M.WorkAssignment.revision},synchronize_session=False)
    row=db.query(M.WorkMilestoneState).filter_by(assignment_id=aid,milestone_id=mid).first()
    if row:
        if req.revision is None:fail(409,'Reload the current project state.')
        O.revise(db,row,req.revision)
    else:row=M.WorkMilestoneState(id=uid(),assignment_id=aid,milestone_id=mid,revision=1);db.add(row)
    row.state=req.state;row.blocker=req.blocker;audit(db,w,s,'milestone.progress_saved',details={'assignmentId':aid,'milestoneId':mid,'blocked':bool(req.blocker)})
    db.commit();return {'state':row.state,'blocker':row.blocker,'revision':row.revision}

class CommentInput(BaseModel):assignmentId:Optional[str]=None;attemptId:Optional[str]=None;visibility:Literal['activity','private','submission','staff']='activity';body:str=Field(min_length=2,max_length=10000)
@router.post('/items/{wid}/comments')
def post_comment(wid:str,req:CommentInput,s=Depends(scope),db:Session=Depends(get_db)):
    w=item(db,s,wid);spec=version(db,w);secret_check(req.body)
    if not spec.get('questionsEnabled',True) and s['role']=='student':fail(409,'Activity discussion is disabled.')
    if w.state in ('draft','scheduled') and s['role']=='student':fail(404,'Published work not found.')
    if req.visibility=='staff':teacher(s)
    if req.visibility in ('private','submission') and not req.assignmentId:fail(400,'Choose the relevant assignment.')
    if req.assignmentId:
        a,aw,b=recipient(db,s,req.assignmentId)
        if aw.id!=wid:fail(400,'This discussion belongs to different work.')
    if req.attemptId:
        r=db.get(M.WorkAttempt,req.attemptId)
        if not r or r.assignment_id!=req.assignmentId or (s['role']=='student' and s['user'].id not in load(r.participants,[])):fail(404,'Submission discussion not found.')
    row=M.WorkComment(id=uid(),work_id=wid,assignment_id=req.assignmentId,attempt_id=req.attemptId,actor_id=s['user'].id,visibility=req.visibility,body=req.body.strip(),revision=1);db.add(row)
    if req.assignmentId:
        a=db.get(M.WorkAssignment,req.assignmentId);targets=assignment_members(db,a) if s['role']=='trainer' and req.visibility!='staff' else [reviewer_id(db,a)] if reviewer_id(db,a) else []
        notify(db,targets,'comment:'+row.id,{'kind':'discussion','title':w.title,'assignmentId':a.id,'workId':w.id,'message':'A new permitted discussion message is available.'})
    db.commit();return comment_view(db,row)
def comment_view(db,r):return {'id':r.id,'assignmentId':r.assignment_id,'attemptId':r.attempt_id,'actorId':r.actor_id,'actorName':db.get(M.User,r.actor_id).name,'visibility':r.visibility,'body':r.body,'resolved':r.resolved,'createdAt':iso(r.created_at),'revision':r.revision}
@router.get('/items/{wid}/comments')
def comments(wid:str,s=Depends(scope),db:Session=Depends(get_db)):
    w=item(db,s,wid);allowed={a.id for a in visible_assignments(db,s,wid)};result=[]
    for row in db.query(M.WorkComment).filter_by(work_id=wid).order_by(M.WorkComment.created_at):
        if row.visibility=='staff' and s['role']!='trainer':continue
        if row.assignment_id and row.assignment_id not in allowed:continue
        if row.attempt_id and s['role']=='student':
            r=db.get(M.WorkAttempt,row.attempt_id)
            if s['user'].id not in load(r.participants,[]):continue
        result.append(comment_view(db,row))
    return result
class ResolveInput(BaseModel):revision:int;resolved:bool
@router.post('/comments/{cid}/resolve')
def resolve_comment(cid:str,req:ResolveInput,s=Depends(scope),db:Session=Depends(get_db)):
    r=db.get(M.WorkComment,cid)
    if not r:fail(404,'Discussion not found.')
    w=item(db,s,r.work_id)
    if not any(c['id']==cid for c in comments(r.work_id,s,db)):fail(404,'Discussion not found.')
    if s['role']!='trainer' and r.actor_id!=s['user'].id:fail(403,'Only the author or trainer may resolve this thread.')
    O.revise(db,r,req.revision);r.resolved=req.resolved;db.commit();return comment_view(db,r)

SAFE_EXTENSIONS={'txt','md','pdf','py','sh','yaml','yml','json','zip','png','jpg','jpeg'}
def artifact_root():
    root=Path(os.getenv('WORK_ARTIFACT_DIR',str(Path(__file__).parent/'work_artifacts')));root.mkdir(mode=0o700,parents=True,exist_ok=True);return root
@router.post('/artifacts')
async def upload(workId:str=Form(...),assignmentId:Optional[str]=Form(None),file:UploadFile=File(...),s=Depends(scope),db:Session=Depends(get_db)):
    w=item(db,s,workId,write=not assignmentId);spec=version(db,w) if w.current_version else load(w.draft)
    if assignmentId:
        a,aw,b=recipient(db,s,assignmentId,True)
        if aw.id!=workId:fail(400,'This attachment belongs to another work item.')
        spec=version(db,w,a.version)
        if w.state!='published':fail(409,'Uploads are closed for this activity.')
    elif s['role']!='trainer':fail(403,'Only trainers may upload starter files.')
    filename=Path((file.filename or 'attachment').replace('\\','/')).name
    extension=filename.rsplit('.',1)[-1].lower() if '.' in filename else ''
    if extension not in SAFE_EXTENSIONS or extension not in spec['fileExtensions'] or len(filename)>240:fail(400,'This file type is not allowed by the activity.')
    data=bytearray();limit=min(10,spec['maxFileMB'])*1024*1024
    while True:
        chunk=await file.read(65536)
        if not chunk:break
        data.extend(chunk)
        if len(data)>limit:fail(413,'The file exceeds the configured size limit.')
    if not data:fail(400,'The uploaded file is empty.')
    secret_check(data.decode('utf-8',errors='ignore'))
    if b'EICAR-STANDARD-ANTIVIRUS-TEST-FILE' in data:fail(400,'Known unsafe test signature detected. Upload rejected.')
    aid=uid();storage=aid+'.blob';path=artifact_root()/storage
    try:
        with path.open('xb') as stream:os.chmod(path,0o600);stream.write(data)
        row=M.WorkArtifact(id=aid,work_id=w.id,assignment_id=assignmentId,uploaded_by=s['user'].id,filename=filename,storage_name=storage,size=len(data),sha256=hashlib.sha256(data).hexdigest());db.add(row);db.commit()
    except Exception:
        if path.exists():path.unlink()
        raise
    return artifact_view(row)
def artifact_view(r):return {'id':r.id,'filename':r.filename,'size':r.size,'sha256':r.sha256,'createdAt':iso(r.created_at),'malwareScan':'Not configured; download-only, never executed'}
@router.get('/artifacts/{aid}/download')
def download_artifact(aid:str,s=Depends(scope),db:Session=Depends(get_db)):
    r=db.get(M.WorkArtifact,aid)
    if not r:fail(404,'Attachment not found.')
    if r.assignment_id:
        a,w,b=recipient(db,s,r.assignment_id)
        if s['role']=='student' and r.uploaded_by!=s['user'].id:
            in_draft=s['user'].id in assignment_members(db,a) and any(aid in load(d.evidence).get('artifactIds',[]) for d in db.query(M.WorkDraft).filter_by(assignment_id=a.id))
            in_receipt=any(s['user'].id in load(at.participants,[]) and aid in load(at.evidence).get('artifactIds',[]) for at in attempts(db,a))
            if not in_draft and not in_receipt:fail(404,'Attachment is outside your participation history.')
    else:
        w=item(db,s,r.work_id)
        if s['role']=='student':
            released=set(version(db,w).get('starterArtifactIds',[]))
            for a in visible_assignments(db,s,w.id):
                released.update(version(db,w,a.version).get('starterArtifactIds',[]))
                for r in student_attempts(db,s,a):released.update(version(db,w,r.version).get('starterArtifactIds',[]))
            if aid not in released:fail(404,'Released attachment not found.')
    path=artifact_root()/r.storage_name
    if not path.is_file():fail(404,'Attachment bytes are unavailable. Contact your trainer; the submission was not deleted.')
    return FileResponse(path,media_type='application/octet-stream',filename=r.filename,headers={'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'})

class TemplateInput(BaseModel):name:str=Field(min_length=2,max_length=200);kind:Literal['activity','rubric']='activity';spec:dict;shared:bool=False
@router.post('/templates')
def create_template(req:TemplateInput,s=Depends(scope),db:Session=Depends(get_db)):
    teacher(s)
    secret_check(jdump(req.spec))
    try:
        if req.kind=='activity':spec=WorkSpec.model_validate(req.spec).model_dump();spec.update(batchIds=[],studentIds=[],teamIds=[],starterArtifactIds=[],sessionId='')
        else:spec={'rubric':[Criterion.model_validate(c).model_dump() for c in req.spec.get('rubric',[])]}
    except ValidationError as error:fail(400,'Template configuration is invalid: '+'; '.join('.'.join(map(str,e['loc']))+': '+e['msg'] for e in error.errors()))
    row=M.WorkTemplate(id=uid(),organization_id=s['org_id'],owner_id=s['user'].id,name=req.name,kind=req.kind,spec=jdump(spec),shared=req.shared,revision=1);db.add(row);db.commit();return {'id':row.id,'name':row.name,'kind':row.kind,'spec':spec,'shared':row.shared}
@router.get('/templates')
def templates(s=Depends(scope),db:Session=Depends(get_db)):
    teacher(s);return [{'id':r.id,'name':r.name,'kind':r.kind,'spec':load(r.spec),'shared':r.shared} for r in db.query(M.WorkTemplate).filter_by(organization_id=s['org_id']) if r.shared or r.owner_id==s['user'].id]

@router.get('/meta')
def meta(s=Depends(scope),db:Session=Depends(get_db)):
    teacher(s);batches=batches_for(db,s)
    return {'organizationId':s['org_id'],'canCreate':bool(B.batches(db,s['org_ids'],s['user'].id,'work.create')),'batches':[{**T.batch_view(db,b),'canCreate':B.allowed(db,b,s['user'].id,'work.create'),'students':[{'id':u,'name':db.get(M.User,u).name} for u in enabled_students(db,b)] if B.allowed(db,b,s['user'].id,'work.create') else [],'curriculum':T.snapshot(b),'sessions':[O.session_view(db,r) for r in db.query(M.OrganizationSession).filter_by(batch_id=b.id).order_by(M.OrganizationSession.starts_at)]} for b in batches],'teams':[team_view(db,r) for r in db.query(M.WorkTeam).filter(M.WorkTeam.batch_id.in_([b.id for b in batches if B.allowed(db,b,s['user'].id,'work.create')]))],'reviewers':[{'id':r.user_id,'name':db.get(M.User,r.user_id).name} for r in db.query(M.OrganizationMembership).filter_by(organization_id=s['org_id'],role='trainer',enabled=True)],'capabilities':{'uploads':True,'maxFileMB':10,'codeExecution':False,'externalMalwareScanner':False,'externalEmail':False,'reminders':'Deduplicated in-app notifications','automaticTaskVerification':'Evidence structure only; no code/lab execution'}}

@router.get('/assignments/{aid}')
def assignment_detail(aid:str,s=Depends(scope),db:Session=Depends(get_db)):
    initialize(db,s);a,w,b=recipient(db,s,aid);result=assignment_view(db,s,a,True)
    allowed_ids=set(result['spec'].get('starterArtifactIds',[]))|{art for attempt in result['attempts'] for art in attempt['evidence'].get('artifactIds',[])}|{art for draft in result['drafts'] for art in draft['evidence'].get('artifactIds',[])}
    result['artifacts']=[artifact_view(r) for r in db.query(M.WorkArtifact).filter(M.WorkArtifact.id.in_(allowed_ids))];return result
@router.get('/items/{wid}')
def item_detail(wid:str,s=Depends(scope),db:Session=Depends(get_db)):
    initialize(db,s);return item_view(db,s,item(db,s,wid),True)

class BoardPositionInput(BaseModel):
    status:Literal['backlog','todo','in_progress','blocked']
    note:str=Field(default='',max_length=2000)
    revision:Optional[int]=None

@router.put('/assignments/{aid}/board-position')
def save_board_position(aid:str,req:BoardPositionInput,s=Depends(scope),db:Session=Depends(get_db)):
    a,w,b=recipient(db,s,aid,True)
    status=assignment_state(db,a,w,version(db,w,a.version),s['user'].id)
    if status in ('submitted','under_review','completed'):fail(409,'Submitted and completed work follows the review workflow. Open the activity for its current status.')
    note=req.note.strip();secret_check(note)
    if req.status=='blocked' and len(note)<5:fail(400,'Describe your doubt or blocker in at least five characters.')
    row=db.get(M.StudentWorkBoardPosition,(s['user'].id,aid))
    if row:
        changed=db.query(M.StudentWorkBoardPosition).filter_by(user_id=s['user'].id,assignment_id=aid,revision=req.revision).update({'status':req.status,'note':note,'revision':M.StudentWorkBoardPosition.revision+1,'updated_at':now()},synchronize_session=False)
        if changed!=1:fail(409,'Your board changed in another tab. Refresh before moving this card.')
    else:
        if req.revision is not None:fail(409,'Refresh the board before moving this card.')
        row=M.StudentWorkBoardPosition(user_id=s['user'].id,assignment_id=aid,status=req.status,note=note,revision=1);db.add(row)
    db.commit();db.expire_all();row=db.get(M.StudentWorkBoardPosition,(s['user'].id,aid))
    return {'status':row.status,'note':row.note,'revision':row.revision,'updatedAt':iso(row.updated_at)}

@router.get('/workspace')
def workspace(s=Depends(scope),db:Session=Depends(get_db)):
    initialize(db,s);assignments=visible_assignments(db,s);rows=[assignment_view(db,s,a) for a in assignments]
    if s['role']=='student':
        positions={p.assignment_id:p for p in db.query(M.StudentWorkBoardPosition).filter_by(user_id=s['user'].id)}
        for row in rows:
            position=positions.get(row['id'])
            row['boardPosition']={'status':position.status,'note':position.note,'revision':position.revision} if position else None
    work_ids={a.work_id for a in assignments};items=[]
    if s['role']=='trainer':
        for w in db.query(M.WorkItem).filter_by(organization_id=s['org_id']).order_by(M.WorkItem.updated_at.desc()):
            try:item(db,s,w.id)
            except HTTPException:continue
            items.append(item_view(db,s,w))
    history=[]
    for a in assignments:
        w=db.get(M.WorkItem,a.work_id)
        if s['role']=='trainer' and not B.allowed(db,db.get(M.OrganizationBatch,a.batch_id),s['user'].id,'work.review') and not (a.reviewer_delegated and a.reviewer_id==s['user'].id):continue
        for r in student_attempts(db,s,a):
            rv=review_for(db,r);spec=version(db,w,r.version);target=date(spec['reviewTargetAt']) if spec['reviewTargetAt'] else r.received_at+timedelta(days=spec['reviewDays'])
            history.append({**attempt_view(db,s,r),'workId':w.id,'workTitle':w.title,'type':w.work_type,'batchId':a.batch_id,'batchName':db.get(M.OrganizationBatch,a.batch_id).name,'studentName':db.get(M.User,a.student_id).name if a.student_id else db.get(M.WorkTeam,a.team_id).name,'reviewerId':reviewer_id(db,a),'reviewTargetAt':iso(target),'reviewOverdue':target<now() and not (rv and rv.publication=='published')})
    blocked=[]
    for state in db.query(M.WorkMilestoneState).filter(M.WorkMilestoneState.assignment_id.in_([a.id for a in assignments])):
        if state.blocker:blocked.append({'assignmentId':state.assignment_id,'milestoneId':state.milestone_id,'blocker':state.blocker})
    metrics={'published':sum(w['state']=='published' for w in items) if s['role']=='trainer' else len(rows),'dueSoon':sum(r['dueSoon'] for r in rows),'missing':sum(r['state'] in ('not_started','in_progress') for r in rows),'pendingReviews':sum(r['status'] in ('received','under_review') for r in history),'overdueReviews':sum(r['reviewOverdue'] for r in history),'revisions':sum(r['state']=='changes_requested' for r in rows),'blockedMilestones':len(blocked),'completed':sum(r['state']=='completed' for r in rows),'overdue':sum(r['overdue'] for r in rows),'publishedResults':sum(r['review'] is not None and r['review']['publication']=='published' for r in history),'requiredRemaining':sum(r['mandatory'] and r['state']!='completed' for r in rows)}
    announcements=[]
    for bid in {a.batch_id for a in assignments}:
        for row in db.query(M.TrainerWorkspaceRecord).filter_by(batch_id=bid,kind='announcement'):
            value=T.record_view(row)
            if value.get('status')=='published':announcements.append({**value,'batchName':db.get(M.OrganizationBatch,bid).name})
    notifications=[{'id':n.id,**load(n.payload),'isRead':n.is_read,'createdAt':iso(n.created_at)} for n in db.query(M.WorkNotification).filter_by(user_id=s['user'].id).order_by(M.WorkNotification.created_at.desc()).limit(100) if notification_visible(db,s,n)]
    return {'role':s['role'],'asOf':iso(now()),'metrics':metrics,'items':items,'assignments':rows,'attempts':history,'blockers':blocked,'notifications':notifications,'announcements':announcements,'capabilities':{'codeExecution':False,'externalEmail':False,'malwareScanner':False}}
def class_notification_visible(db,s,payload):
    if s['role']!='student' or payload.get('kind')!='classes_scheduled':return False
    from organization_access import eligible_for_session
    try:
        b=T.student_batch(db,s['user'],payload.get('batchId'))
        enrollment=db.query(M.OrganizationBatchEnrollment).filter_by(batch_id=b.id,student_id=s['user'].id).first()
        return any(session and session.batch_id==b.id and session.status!='canceled' and eligible_for_session(db,enrollment,session) and (enrollment.status=='enrolled' or session.status=='completed') for session in (db.get(M.OrganizationSession,sid) for sid in payload.get('sessionIds',[])[:12]))
    except HTTPException:return False

def notification_visible(db,s,n):
    p=load(n.payload)
    if p.get('kind')=='classes_scheduled':return class_notification_visible(db,s,p)
    try:
        if p.get('assignmentId'):recipient(db,s,p['assignmentId'])
        elif p.get('workId'):item(db,s,p['workId'])
        return True
    except HTTPException:return False
@router.post('/notifications/{nid}/read')
def read_notification(nid:str,s=Depends(scope),db:Session=Depends(get_db)):
    n=db.get(M.WorkNotification,nid)
    if not n or n.user_id!=s['user'].id or not notification_visible(db,s,n):fail(404,'Notification not found.')
    n.is_read=True;db.commit();return {'read':True}
@router.get('/reports/export')
def export(s=Depends(scope),db:Session=Depends(get_db)):
    data=workspace(s,db);stream=io.StringIO();writer=csv.writer(stream);writer.writerow(['Work','Type','Batch','Recipient','State','Due UTC','Completed'])
    def safe(v):
        value=str(v);return "'"+value if value.lstrip().startswith(('=','+','-','@')) else value
    for a in data['assignments']:writer.writerow([safe(a['title']),a['type'],safe(a['batchName']),safe(a['studentName']),a['state'],a['dueAt'],a['state']=='completed'])
    return Response(stream.getvalue(),media_type='text/csv',headers={'Content-Disposition':'attachment; filename="work-report.csv"'})

def run_automation(db,org_ids=None):
    affected=0
    locks=sorted({w.organization_id for w in db.query(M.WorkItem).filter(M.WorkItem.state.in_(['scheduled','published'])) if org_ids is None or w.organization_id in org_ids})
    for org in locks:org_lock(db,org)
    for w in db.query(M.WorkItem).filter(M.WorkItem.state.in_(['scheduled','published'])):
        if org_ids is not None and w.organization_id not in org_ids:continue
        org=db.get(M.Organization,w.organization_id)
        if not org or org.access!='enabled':continue
        teacher_user=db.get(M.User,w.owner_id);membership=db.query(M.OrganizationMembership).filter_by(organization_id=w.organization_id,user_id=w.owner_id,role='trainer',enabled=True).first()
        if w.state=='scheduled' and (not teacher_user or not teacher_user.is_active or not membership):continue
        s={'user':teacher_user,'role':'trainer','org_id':w.organization_id,'org_ids':[w.organization_id]}
        spec=load(w.draft) if w.state=='scheduled' else version(db,w)
        if w.state=='scheduled':
            if date(spec['opensAt']) and date(spec['opensAt'])<=now():
                try:validate_spec(db,s,spec,True)
                except HTTPException:continue
                release(db,w,s,'Scheduled release reached');affected+=1
        if w.state!='published':continue
        distribute(db,w,version(db,w),late=True)
        for a in db.query(M.WorkAssignment).filter_by(work_id=w.id):
            status=assignment_state(db,a,w,spec);keyday=now().strftime('%Y-%m-%d')
            if db.get(M.OrganizationBatch,a.batch_id).status not in ('completed','canceled') and status in ('not_started','in_progress') and now()<=a.due_at<=now()+timedelta(days=2):notify(db,[u for u in assignment_members(db,a) if db.query(M.OrganizationBatchEnrollment).filter_by(batch_id=a.batch_id,student_id=u,status='enrolled').first() and db.query(M.OrganizationMembership).filter_by(organization_id=w.organization_id,user_id=u,enabled=True).first()],'due:'+a.id+':'+keyday,{'kind':'due_soon','title':w.title,'assignmentId':a.id,'workId':w.id,'message':'Work is due soon. Review the effective deadline in your workspace.'})
            for r in attempts(db,a):
                rv=review_for(db,r)
                target=date(spec['reviewTargetAt']) if spec['reviewTargetAt'] else r.received_at+timedelta(days=spec['reviewDays'])
                if target<now() and not (rv and rv.publication=='published') and reviewer_id(db,a):notify(db,[reviewer_id(db,a)],'review-overdue:'+r.id+':'+keyday,{'kind':'review_overdue','title':w.title,'assignmentId':a.id,'workId':w.id,'message':'A submission is past its review target.'})
    db.commit();return affected
@router.post('/automation/run')
def automation(s=Depends(scope),db:Session=Depends(get_db)):
    teacher(s);org_lock(db,s['org_id']);run_automation(db,s['org_ids']);return {'status':'checked','delivery':'In-app only; external providers are not configured.'}


def migrate_legacy(db,org_ids=None):
    """Copy old records once; originals remain unchanged and are linked for traceability."""
    for org in sorted(org_ids if org_ids is not None else [r.id for r in db.query(M.Organization)]):org_lock(db,org)
    legacy=[('assessment',row) for row in db.query(M.TrainerAssessment)]+[('task',row) for row in db.query(M.BatchTeachingTask)]
    for kind,old in legacy:
        if org_ids is not None and old.organization_id not in org_ids:continue
        source=kind+':'+old.id
        if db.get(M.WorkMigration,source):continue
        b=db.get(M.OrganizationBatch,old.batch_id)
        if not b:continue
        previous=load(old.spec) if kind=='assessment' else {};work_type=('project' if previous.get('kind')=='project' else 'assignment') if kind=='assessment' else 'task'
        start=previous.get('opensAt') or iso(old.created_at);due=previous.get('dueAt') or iso(old.due_at or b.ends_at)
        spec=WorkSpec(type=work_type,title=old.title,objectives=previous.get('objective') or 'Complete the published practical activity.',instructions=previous.get('instructions') or getattr(old,'instructions',''),deliverables=['Evidence requested in the original instructions'],acceptance=['Meet the original published requirements'],batchIds=[b.id],audienceMode='students' if kind=='task' and load(old.assignees,[]) else 'batch',studentIds=load(old.assignees,[]) if kind=='task' else [],lateJoinerPolicy='include',opensAt=start,dueAt=due,cutoffAt=iso(max(date(due),b.ends_at)) if kind=='task' or previous.get('latePolicy')=='accept' else due,timezone=b.timezone,attemptLimit=previous.get('attemptLimit',2),graded=kind=='assessment',rubric=[Criterion(name=c['name'],maxPoints=c['max_score']) for c in previous.get('rubric',[])],passingPercent=previous.get('passingScore',70),requiredEvidence=['text','repository'] if previous.get('kind') in ('project','repository') else ['text']).model_dump()
        published=old.status in ('published','closed') or (kind=='assessment' and bool(previous.get('publishedAt')))
        if kind=='task' and not published and old.status=='archived':
            published=bool(db.query(M.BatchTaskEvidence).filter_by(task_id=old.id).first()) or any(load(e.changes).get('status')=='published' for e in db.query(M.OrganizationActivity).filter_by(target_id=old.id))
        w=M.WorkItem(id='legacy-'+kind+'-'+old.id,organization_id=old.organization_id,owner_id=old.created_by,work_type=work_type,title=old.title,state=old.status if old.status in ('draft','published','closed','archived') else 'draft',draft=jdump(spec),current_version=1 if published else 0,revision=1,created_at=old.created_at,updated_at=old.created_at);db.add(w);db.flush();db.add(M.WorkMigration(source=source,work_id=w.id))
        s={'user':db.get(M.User,old.created_by),'role':'trainer','org_id':w.organization_id,'org_ids':[w.organization_id]}
        if w.current_version:
            db.add(M.WorkVersion(id=uid(),work_id=w.id,number=1,spec=jdump(spec),reason='Imported original published requirements; V5 source '+source,created_at=old.created_at));db.flush()
            # Historical/closed batches retain their recipient records too.
            d=M.WorkDistribution(id=uid(),work_id=w.id,batch_id=b.id,policy=jdump({'mode':spec['audienceMode'],'lateJoinerPolicy':'include','days':7}),published_at=old.created_at);db.add(d)
            ids=[e.student_id for e in db.query(M.OrganizationBatchEnrollment).filter_by(batch_id=b.id)]
            source_rows=db.query(M.TrainerSubmission).filter_by(assessment_id=old.id).all() if kind=='assessment' else db.query(M.BatchTaskEvidence).filter_by(task_id=old.id).all()
            ids=list(set(ids)|{r.student_id for r in source_rows})
            for student in ids:
                if spec['audienceMode']=='students' and student not in spec['studentIds']:continue
                a=M.WorkAssignment(id=uid(),work_id=w.id,batch_id=b.id,target_key='student:'+student,student_id=student,participants=jdump([student]),version=1,due_at=date(due),cutoff_at=date(spec['cutoffAt']),reviewer_id=b.lead_trainer_id,revision=1,created_at=old.created_at);db.add(a);db.flush()
                for source_row in [r for r in source_rows if r.student_id==student]:
                    if kind=='task' and source_row.status=='in_progress':db.add(M.WorkDraft(id=uid(),assignment_id=a.id,target='final',evidence=jdump(Evidence(text=source_row.evidence).model_dump()),updated_by=student,updated_at=source_row.updated_at,revision=1));continue
                    ev=load(source_row.evidence) if kind=='assessment' else {'text':source_row.evidence};data=Evidence(text=ev.get('text',''),repositoryUrl=ev.get('repository_url','') or '',commit=ev.get('commit','') or '',declared=True).model_dump()
                    r=M.WorkAttempt(id='legacy-'+kind+'-attempt-'+source_row.id,assignment_id=a.id,target='final',number=source_row.attempt if kind=='assessment' else 1,request_key='import-'+source_row.id,version=1,evidence=jdump(data),participants=jdump([student]),effective_due_at=date(due),late=(source_row.submitted_at if kind=='assessment' else source_row.updated_at)>date(due),received_at=source_row.submitted_at if kind=='assessment' else source_row.updated_at,status='received',checks=jdump({'imported':True,'codeExecution':'not_run'}),revision=1);db.add(r);db.flush()
                    evaluation=load(source_row.evaluation) if kind=='assessment' else {}
                    if evaluation or (kind=='task' and source_row.status in ('verified','revision_requested')):
                        passed=evaluation.get('total',0)>=spec['passingPercent'] if kind=='assessment' else source_row.status=='verified';pub=source_row.status=='published' if kind=='assessment' else True
                        rv=M.WorkReview(id=uid(),attempt_id=r.id,reviewer_id=evaluation.get('reviewerId') or getattr(source_row,'reviewed_by',None) or old.created_by,outcome='passed' if passed else 'not_yet_passed' if kind=='assessment' else 'changes_requested',publication='published' if pub else 'draft',evaluation=jdump({'scores':evaluation.get('scores',[]),'total':evaluation.get('total'),'percentage':evaluation.get('total'),'feedback':evaluation.get('feedback','') if kind=='assessment' else source_row.feedback,'criterionFeedback':[],'conditions':[]}),private_notes=evaluation.get('privateNotes',''),revision=1,allow_revision=False,published_at=now() if pub else None);db.add(rv);r.status='reviewed' if pub else 'under_review'
        audit(db,w,s,'legacy.imported','Existing records preserved; current evidence migrated once',{'source':source});db.flush()
    db.commit()
def initialize(db,s):
    for org in s['org_ids']:org_lock(db,org)
    migrate_legacy(db,s['org_ids']);run_automation(db,s['org_ids'])

@router.post('/audience-preview')
def preview_audience(req:DraftInput,s=Depends(scope),db:Session=Depends(get_db)):
    spec=validate_spec(db,s,req.spec.model_dump());rows=[]
    for bid in spec['batchIds']:
        b=batch_scope(db,s,bid);students=enabled_students(db,b)
        if spec['audienceMode']=='students':students=[u for u in students if u in spec['studentIds']]
        if spec['audienceMode']=='teams':students=list({u for tid in spec['teamIds'] if db.get(M.WorkTeam,tid) and db.get(M.WorkTeam,tid).batch_id==bid for u in members(db,tid)})
        for u in students:
            missing=set(spec['prerequisiteLessons'])-set(progress_for(db,u)['completedLessons'])
            rows.append({'batchId':bid,'batchName':b.name,'studentId':u,'name':db.get(M.User,u).name,'missingPrerequisites':sorted(missing)})
    return {'recipients':rows,'count':len(rows),'lateJoinerPolicy':spec['lateJoinerPolicy'],'lateJoinerDays':spec['lateJoinerDays']}

@router.post('/items/{wid}/takeover')
def take_over(wid:str,req:PublishInput,s=Depends(scope),db:Session=Depends(get_db)):
    teacher(s);w=item(db,s,wid)
    ids={r.batch_id for r in db.query(M.WorkDistribution).filter_by(work_id=wid)} or set(load(w.draft).get('batchIds',[]))
    if not ids or not ids.issubset({b.id for b in batches_for(db,s)}):fail(403,'You must lead every linked batch to take ownership of shared requirements.')
    before=w.owner_id;O.revise(db,w,req.revision);w.owner_id=s['user'].id;audit(db,w,s,'work.owner_transferred',req.reason,{'before':before,'after':w.owner_id});db.commit();return item_view(db,s,w,True)

class ModerationInput(BaseModel):revision:Optional[int]=None;state:Literal['requested','resolved'];note:str=Field(min_length=5,max_length=5000);reason:str=Field(min_length=5,max_length=2000)
@router.post('/attempts/{rid}/moderation')
def moderate(rid:str,req:ModerationInput,s=Depends(scope),db:Session=Depends(get_db)):
    r,a,w,b=review_scope(db,s,rid)
    if req.state=='resolved' and B.lead_id(db,b)!=s['user'].id:fail(403,'The current batch lead must resolve staff moderation.')
    db.query(M.WorkAttempt).filter_by(id=rid).update({'revision':M.WorkAttempt.revision},synchronize_session=False)
    row=review_for(db,r)
    if row:
        if req.revision is None:fail(409,'Load the current review revision.')
        O.revise(db,row,req.revision)
    else:row=M.WorkReview(id=uid(),attempt_id=rid,reviewer_id=s['user'].id,revision=1);db.add(row)
    secret_check(req.note);row.moderation_state=req.state;row.moderation=req.note;row.updated_at=now()
    if row.publication!='published':r.status='under_review'
    audit(db,w,s,'review.moderation_'+req.state,req.reason,{'attemptId':rid,'note':req.note})
    if b.lead_trainer_id:notify(db,[b.lead_trainer_id],'moderation:'+rid+':'+str(row.revision),{'kind':'staff_moderation','workId':w.id,'assignmentId':a.id,'title':w.title,'message':'Staff moderation '+req.state+'. Private details are restricted to the review workspace.'})
    db.commit();return review_view(row,True)

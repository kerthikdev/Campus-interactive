"""Batch-first teaching controls. No trainer authority extends outside a current assignment."""
import json
import uuid
from datetime import datetime
from typing import Optional
from fastapi import Depends,HTTPException
from pydantic import BaseModel,Field
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from database import get_db
from organization_access import eligible_for_session
import models
import trainer_portal as trainer
import organization_portal as admin

router=trainer.router
student_router=trainer.student_router

def open_batch(b):
    if b.status in ('completed','canceled'):raise HTTPException(409,'This batch is closed for new teaching activity.')
def current_student(db,b,uid):
    e=db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=b.id,student_id=uid,status='enrolled').first()
    m=db.query(models.OrganizationMembership).filter_by(organization_id=b.organization_id,user_id=uid,role='student',enabled=True).first()
    user=db.get(models.User,uid)
    if not e or not m or not user or not user.is_active:raise HTTPException(400,'Choose a currently enrolled, enabled student from this batch.')
    return e

def evidence_view(db,r):return {'id':r.id,'studentId':r.student_id,'studentName':db.get(models.User,r.student_id).name,'status':r.status,'evidence':r.evidence,'feedback':r.feedback,'reviewedBy':r.reviewed_by,'updatedAt':admin.iso(r.updated_at),'revision':r.revision}
def task_view(db,t,uid=None):
    records=db.query(models.BatchTaskEvidence).filter_by(task_id=t.id)
    if uid:records=records.filter_by(student_id=uid)
    return {'id':t.id,'batchId':t.batch_id,'title':t.title,'instructions':t.instructions,'assignees':json.loads(t.assignees),'dueAt':admin.iso(t.due_at),'status':t.status,'revision':t.revision,'evidence':[evidence_view(db,r) for r in records]}
def leave_view(db,r):return {'id':r.id,'studentId':r.student_id,'studentName':db.get(models.User,r.student_id).name,'batchId':r.batch_id,'startsAt':admin.iso(r.starts_at),'endsAt':admin.iso(r.ends_at),'reason':r.reason,'status':r.status,'decisionNote':r.decision_note,'reviewedBy':r.reviewed_by,'revision':r.revision}
def covers_leave(db,session,uid):return db.query(models.BatchLeaveRequest).filter_by(batch_id=session.batch_id,student_id=uid,status='approved').filter(models.BatchLeaveRequest.starts_at<=session.starts_at,models.BatchLeaveRequest.ends_at>=session.ends_at).first()
def apply_approved_leaves(db,session,actor):
    if session.status!='completed':return
    changed=False
    for e in db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=session.batch_id):
        leave=covers_leave(db,session,e.student_id)
        if not leave or not eligible_for_session(db,e,session):continue
        attendance=db.query(models.OrganizationAttendance).filter_by(session_id=session.id,student_id=e.student_id).first()
        if attendance and attendance.status in ('present','late','excused'):continue
        previous=attendance.status if attendance else 'not_recorded'
        if not attendance:attendance=models.OrganizationAttendance(id=str(uuid.uuid4()),organization_id=session.organization_id,session_id=session.id,student_id=e.student_id);db.add(attendance)
        changed=True;attendance.status='excused';attendance.recorded_by=actor.id;attendance.updated_at=datetime.utcnow()
        admin.event(db,session.organization_id,actor,'leave.attendance_excused',session.id,'Approved leave covers this held session',{'studentId':e.student_id,'leaveId':leave.id,'before':previous,'after':'excused'})

    if changed:session.revision+=1

@router.get('/batches/{bid}/control')
def control(bid:str,s=Depends(trainer.scope),db:Session=Depends(get_db)):
    b=trainer.assigned(db,s,bid)
    return {'tasks':[task_view(db,t) for t in db.query(models.BatchTeachingTask).filter_by(batch_id=b.id).order_by(models.BatchTeachingTask.created_at.desc())] if __import__('batch_authority').allowed(db,b,s['user'].id,'work.review') else [],'leaves':[leave_view(db,r) for r in db.query(models.BatchLeaveRequest).filter_by(batch_id=b.id).order_by(models.BatchLeaveRequest.created_at.desc())] if __import__('batch_authority').allowed(db,b,s['user'].id,'leaves.review') else [],'blogs':[{**trainer.record_view(r),'canEdit':r.owner_id==s['user'].id} for r in db.query(models.TrainerWorkspaceRecord).filter_by(batch_id=b.id,kind='blog') if r.owner_id==s['user'].id or json.loads(r.payload).get('status')=='published']}

class TaskInput(BaseModel):
    title:str=Field(min_length=2,max_length=200)
    instructions:str=Field(min_length=10,max_length=20000)
    assignees:list[str]=Field(default_factory=list,max_length=500)
    due_at:Optional[str]=None
    status:str=Field(default='draft',pattern='^(draft|published)$')
    revision:Optional[int]=None
    reason:str=Field(min_length=5,max_length=1000)
@router.post('/batches/{bid}/tasks')
def create_task(bid:str,req:TaskInput,s=Depends(trainer.scope),db:Session=Depends(get_db)):
    b=trainer.assigned(db,s,bid,'work.create');open_batch(b)
    if len(req.title.strip())<2 or len(req.instructions.strip())<10:raise HTTPException(400,'Enter a title and clear task instructions.')
    if len(req.assignees)!=len(set(req.assignees)):raise HTTPException(400,'A learner may be selected only once.')
    for uid in req.assignees:current_student(db,b,uid)
    due=trainer.parse(req.due_at) if req.due_at else None
    if due and not b.starts_at<=due<=b.ends_at:raise HTTPException(400,'Task deadline must fall within the batch dates.')
    t=models.BatchTeachingTask(id=str(uuid.uuid4()),organization_id=b.organization_id,batch_id=b.id,created_by=s['user'].id,title=req.title.strip(),instructions=req.instructions.strip(),assignees=json.dumps(req.assignees),due_at=due,status=req.status,revision=1);db.add(t)
    admin.event(db,b.organization_id,s['user'],'task.created',t.id,req.reason,{'batchId':b.id,'status':t.status,'audience':'batch' if not req.assignees else req.assignees});db.commit();return task_view(db,t)
@router.put('/tasks/{tid}')
def edit_task(tid:str,req:TaskInput,s=Depends(trainer.scope),db:Session=Depends(get_db)):
    t=db.get(models.BatchTeachingTask,tid)
    if not t:raise HTTPException(404,'Task not found.')
    b=trainer.assigned(db,s,t.batch_id,'work.create');open_batch(b)
    if t.status!='draft' or req.status!='draft':raise HTTPException(409,'Only drafts may be edited. Publish separately after reviewing the audience.')
    if req.revision is None:raise HTTPException(400,'Current task revision is required.')
    if len(req.title.strip())<2 or len(req.instructions.strip())<10:raise HTTPException(400,'Enter a title and clear task instructions.')
    if len(req.assignees)!=len(set(req.assignees)):raise HTTPException(400,'Select each student once.')
    for uid in req.assignees:current_student(db,b,uid)
    due=trainer.parse(req.due_at) if req.due_at else None
    if due and not b.starts_at<=due<=b.ends_at:raise HTTPException(400,'Task deadline must fall within the batch dates.')
    admin.revise(db,t,req.revision);t.title=req.title.strip();t.instructions=req.instructions.strip();t.assignees=json.dumps(req.assignees);t.due_at=due
    admin.event(db,b.organization_id,s['user'],'task.draft_updated',t.id,req.reason,{'batchId':b.id});db.commit();return task_view(db,t)
class TaskState(BaseModel):revision:int;status:str=Field(pattern='^(published|archived)$');reason:str=Field(min_length=5,max_length=1000)
@router.post('/tasks/{tid}/status')
def task_state(tid:str,req:TaskState,s=Depends(trainer.scope),db:Session=Depends(get_db)):
    t=db.get(models.BatchTeachingTask,tid)
    if not t:raise HTTPException(404,'Task not found.')
    b=trainer.assigned(db,s,t.batch_id,'work.create')
    if req.status=='published':open_batch(b)
    if req.status not in {'draft':{'published','archived'},'published':{'archived'},'archived':set()}[t.status]:raise HTTPException(409,'Invalid task lifecycle transition.')
    admin.revise(db,t,req.revision);t.status=req.status;admin.event(db,b.organization_id,s['user'],'task.state_changed',t.id,req.reason,{'status':t.status});db.commit();return task_view(db,t)
class TaskEvidence(BaseModel):revision:Optional[int]=None;status:str=Field(pattern='^(in_progress|submitted)$');evidence:str=Field(default='',max_length=20000)
@student_router.post('/tasks/{tid}/evidence')
def task_evidence(tid:str,req:TaskEvidence,user=Depends(trainer.student_identity),db:Session=Depends(get_db)):
    t=db.get(models.BatchTeachingTask,tid)
    if not t:raise HTTPException(404,'Task not found.')
    b=trainer.student_batch(db,user,t.batch_id,write=True);open_batch(b)
    db.query(models.BatchTeachingTask).filter_by(id=t.id).update({'revision':models.BatchTeachingTask.revision},synchronize_session=False);db.refresh(t)
    if t.status!='published' or (json.loads(t.assignees) and user.id not in json.loads(t.assignees)):raise HTTPException(404,'Assigned task not found.')
    if req.status=='submitted' and len(req.evidence.strip())<10:raise HTTPException(400,'Add evidence explaining the work completed.')
    r=db.query(models.BatchTaskEvidence).filter_by(task_id=t.id,student_id=user.id).first()
    if r:
        if r.status=='verified':raise HTTPException(409,'Verified task evidence is locked. Ask your trainer for a revision request.')
        if req.revision is None:raise HTTPException(400,'Current evidence revision is required.')
        admin.revise(db,r,req.revision)
    else:r=models.BatchTaskEvidence(id=str(uuid.uuid4()),task_id=t.id,student_id=user.id,revision=1);db.add(r)
    r.status=req.status;r.evidence=req.evidence.strip();r.updated_at=datetime.utcnow()
    admin.event(db,b.organization_id,user,'task.evidence_saved',t.id,changes={'status':r.status})
    try:db.commit()
    except IntegrityError:db.rollback();raise HTTPException(409,'Evidence changed. Reload the current task.')
    return evidence_view(db,r)
class TaskReview(BaseModel):revision:int;status:str=Field(pattern='^(verified|revision_requested)$');feedback:str=Field(min_length=5,max_length=10000);reason:str=Field(min_length=5,max_length=1000)
@router.post('/task-evidence/{eid}/review')
def task_review(eid:str,req:TaskReview,s=Depends(trainer.scope),db:Session=Depends(get_db)):
    r=db.get(models.BatchTaskEvidence,eid)
    if not r:raise HTTPException(404,'Task evidence not found.')
    t=db.get(models.BatchTeachingTask,r.task_id);b=trainer.assigned(db,s,t.batch_id,'work.review')
    if len(req.feedback.strip())<5:raise HTTPException(400,'Provide useful review feedback.')
    if r.status=='in_progress':raise HTTPException(409,'Wait for the learner to submit evidence.')
    admin.revise(db,r,req.revision);r.status=req.status;r.feedback=req.feedback.strip();r.reviewed_by=s['user'].id;r.updated_at=datetime.utcnow()
    admin.event(db,b.organization_id,s['user'],'task.reviewed',r.id,req.reason,{'status':r.status,'feedback':r.feedback});db.commit();return evidence_view(db,r)

class LeaveInput(BaseModel):starts_at:str;ends_at:str;reason:str=Field(min_length=10,max_length=3000)
@student_router.post('/batches/{bid}/leaves')
def request_leave(bid:str,req:LeaveInput,user=Depends(trainer.student_identity),db:Session=Depends(get_db)):
    b=trainer.student_batch(db,user,bid,write=True);open_batch(b)
    if len(req.reason.strip())<10:raise HTTPException(400,'Explain the reason for leave.')
    start,end=admin.batch_dates(req.starts_at,req.ends_at,b.timezone)
    if start<b.starts_at or end>b.ends_at:raise HTTPException(400,'Leave must fall within the batch delivery dates.')
    db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=b.id,student_id=user.id).update({'created_at':models.OrganizationBatchEnrollment.created_at},synchronize_session=False)
    current_student(db,b,user.id)
    if db.query(models.BatchLeaveRequest).filter_by(batch_id=b.id,student_id=user.id).filter(models.BatchLeaveRequest.status.in_(['pending','approved']),models.BatchLeaveRequest.starts_at<end,models.BatchLeaveRequest.ends_at>start).first():raise HTTPException(409,'A pending or approved leave already covers this period.')
    row=models.BatchLeaveRequest(id=str(uuid.uuid4()),organization_id=b.organization_id,batch_id=b.id,student_id=user.id,starts_at=start,ends_at=end,reason=req.reason.strip(),status='pending',revision=1);db.add(row)
    admin.event(db,b.organization_id,user,'leave.requested',row.id,changes={'startsAt':admin.iso(start),'endsAt':admin.iso(end)});db.commit();return leave_view(db,row)
class LeaveCancel(BaseModel):revision:int
@student_router.post('/leaves/{lid}/cancel')
def cancel_leave(lid:str,req:LeaveCancel,user=Depends(trainer.student_identity),db:Session=Depends(get_db)):
    row=db.get(models.BatchLeaveRequest,lid)
    if not row or row.student_id!=user.id:raise HTTPException(404,'Leave request not found.')
    b=trainer.student_batch(db,user,row.batch_id,write=True);open_batch(b)
    if row.status!='pending':raise HTTPException(409,'Only a pending request may be withdrawn.')
    admin.revise(db,row,req.revision);row.status='withdrawn'
    admin.event(db,b.organization_id,user,'leave.withdrawn',row.id);db.commit();return leave_view(db,row)
class LeaveDecision(BaseModel):revision:int;status:str=Field(pattern='^(approved|rejected)$');note:str=Field(min_length=5,max_length=3000)
@router.post('/leaves/{lid}/decision')
def leave_decision(lid:str,req:LeaveDecision,s=Depends(trainer.scope),db:Session=Depends(get_db)):
    row=db.get(models.BatchLeaveRequest,lid)
    if not row:raise HTTPException(404,'Leave request not found.')
    b=trainer.assigned(db,s,row.batch_id,'leaves.review');open_batch(b)
    if len(req.note.strip())<5:raise HTTPException(400,'Provide a decision note.')
    if row.status!='pending':raise HTTPException(409,'This request already has a decision.')
    admin.revise(db,row,req.revision);row.status=req.status;row.decision_note=req.note.strip();row.reviewed_by=s['user'].id
    db.flush()
    if row.status=='approved':
        for session in db.query(models.OrganizationSession).filter_by(batch_id=b.id,status='completed'):apply_approved_leaves(db,session,s['user'])
    admin.event(db,b.organization_id,s['user'],'leave.decided',row.id,req.note,{'studentId':row.student_id,'status':row.status});db.commit();return leave_view(db,row)

@router.post('/batches/{bid}/sessions')
def create_class(bid:str,req:admin.SessionInput,s=Depends(trainer.scope),db:Session=Depends(get_db)):
    b=trainer.assigned(db,s,bid,'session.schedule');open_batch(b)
    if req.trainer_id!=s['user'].id:raise HTTPException(403,'Schedule classes under your own trainer identity.')
    start,_=admin.batch_dates(req.starts_at,req.ends_at,b.timezone)
    if start<datetime.utcnow():raise HTTPException(400,'Schedule new classes in the future.')
    return admin.schedule(bid,req,scope=s,db=db)
class ClassEdit(BaseModel):revision:int;topic:str=Field(min_length=2,max_length=250);starts_at:str;ends_at:str;meeting_details:str=Field(min_length=3,max_length=1000);reason:str=Field(min_length=5,max_length=1000)
@router.put('/sessions/{sid}/schedule')
def edit_class(sid:str,req:ClassEdit,s=Depends(trainer.scope),db:Session=Depends(get_db)):
    session=db.get(models.OrganizationSession,sid)
    if not session:raise HTTPException(404,'Session not found.')
    b=trainer.assigned(db,s,session.batch_id,'session.schedule');open_batch(b)
    if session.trainer_id!=s['user'].id or session.status!='scheduled':raise HTTPException(409,'Only your own scheduled classes can be rescheduled.')
    start,end=admin.batch_dates(req.starts_at,req.ends_at,b.timezone)
    __import__('batch_scheduling').validate_slot(db,b,session.trainer_id,start,end,{session.id})
    if len(req.topic.strip())<2 or len(req.meeting_details.strip())<3:raise HTTPException(400,'Enter a topic and meeting details.')
    if start<datetime.utcnow() or start<b.starts_at or end>b.ends_at:raise HTTPException(400,'Choose future times within the batch dates.')
    db.query(models.Organization).filter_by(id=b.organization_id).update({'revision':models.Organization.revision+1},synchronize_session=False)
    conflict=db.query(models.OrganizationSession).filter(models.OrganizationSession.id!=session.id,models.OrganizationSession.organization_id==b.organization_id,models.OrganizationSession.status=='scheduled',models.OrganizationSession.starts_at<end,models.OrganizationSession.ends_at>start,((models.OrganizationSession.batch_id==b.id)|(models.OrganizationSession.trainer_id==s['user'].id))).first()
    if conflict:raise HTTPException(409,'The trainer or batch already has a class in that time window.')
    before=admin.session_view(db,session);admin.revise(db,session,req.revision);session.starts_at=start;session.ends_at=end;session.topic=req.topic.strip();session.meeting_details=req.meeting_details.strip()
    admin.event(db,b.organization_id,s['user'],'class.rescheduled',session.id,req.reason,{'before':before,'after':admin.session_view(db,session)});db.commit();return admin.session_view(db,session)
class CancelClass(BaseModel):revision:int;reason:str=Field(min_length=5,max_length=1000)
@router.post('/sessions/{sid}/cancel')
def cancel_class(sid:str,req:CancelClass,s=Depends(trainer.scope),db:Session=Depends(get_db)):
    session=db.get(models.OrganizationSession,sid)
    if not session:raise HTTPException(404,'Class not found.')
    b=trainer.assigned(db,s,session.batch_id,'session.schedule');open_batch(b)
    if session.trainer_id!=s['user'].id or session.status!='scheduled':raise HTTPException(409,'Only your own scheduled classes may be canceled.')
    return admin.session_status(sid,admin.SessionChange(revision=req.revision,status='canceled',reason=req.reason),scope=s,db=db)

@router.get('/batches/{bid}/students/{uid}')
def learner_profile(bid:str,uid:str,s=Depends(trainer.scope),db:Session=Depends(get_db)):
    b=trainer.assigned(db,s,bid,'students.read');student=next((row for row in trainer.students(db,b) if row['id']==uid),None)
    if not student:raise HTTPException(404,'Student is not visible in this batch.')
    user=db.get(models.User,uid);assessments=db.query(models.TrainerAssessment).filter_by(batch_id=b.id).all();aids=[a.id for a in assessments]
    import work_v6 as work
    ws={**s,'role':'trainer','org_ids':[s['org_id']]}
    work.initialize(db,ws)
    activities=[]
    for assignment in work.visible_assignments(db,ws):
        if assignment.batch_id!=b.id:continue
        history=work.attempts(db,assignment)
        participants=set(work.load(assignment.participants,[]))|set(work.assignment_members(db,assignment))
        participants.update(uid for attempt in history for uid in work.load(attempt.participants,[]))
        if assignment.student_id!=uid and uid not in participants:continue
        row=work.assignment_view(db,ws,assignment)
        activities.append({key:row[key] for key in ('id','title','type','state','version','teamId','studentName','effectiveDueAt','attemptsUsed','overdue')})
    return {**student,'work':activities,'batchId':b.id,'bio':user.bio or '','skills':user.skills.split(',') if user.skills else [],'submissions':[trainer.submission_view(db,r,True,s['user'].id) for r in db.query(models.TrainerSubmission).filter(models.TrainerSubmission.assessment_id.in_(aids),models.TrainerSubmission.student_id==uid)],'leaves':[leave_view(db,r) for r in db.query(models.BatchLeaveRequest).filter_by(batch_id=b.id,student_id=uid)],'taskEvidence':[evidence_view(db,r) for r in db.query(models.BatchTaskEvidence).join(models.BatchTeachingTask,models.BatchTeachingTask.id==models.BatchTaskEvidence.task_id).filter(models.BatchTeachingTask.batch_id==b.id,models.BatchTaskEvidence.student_id==uid)]}

@student_router.get('/batches/{bid}/control')
def learner_control(bid:str,user=Depends(trainer.student_identity),db:Session=Depends(get_db)):
    b=trainer.student_batch(db,user,bid);enrollment=db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=b.id,student_id=user.id).first()
    tasks=[]
    for t in db.query(models.BatchTeachingTask).filter_by(batch_id=b.id):
        evidence=db.query(models.BatchTaskEvidence).filter_by(task_id=t.id,student_id=user.id).first()
        if t.status=='draft' or (json.loads(t.assignees) and user.id not in json.loads(t.assignees)):continue
        if (t.status=='archived' or enrollment.status!='enrolled') and not evidence:continue
        tasks.append({**task_view(db,t,user.id),'canSubmit':enrollment.status=='enrolled' and b.status not in ('completed','canceled') and t.status=='published' and (not evidence or evidence.status!='verified')})
    return {'batch':{**trainer.batch_view(db,b),'enrollmentStatus':enrollment.status},'tasks':tasks,'blogs':[trainer.record_view(r) for r in db.query(models.TrainerWorkspaceRecord).filter_by(batch_id=b.id,kind='blog') if enrollment.status=='enrolled' and json.loads(r.payload).get('status')=='published'],'leaves':[leave_view(db,r) for r in db.query(models.BatchLeaveRequest).filter_by(batch_id=b.id,student_id=user.id)]}

"""Explicit recurring occurrences, per-class instructors and audited attendance locking."""
import json,uuid,re
from pathlib import Path
from datetime import datetime,timedelta,timezone
from zoneinfo import ZoneInfo
from typing import Optional
from fastapi import APIRouter,Depends,HTTPException
from pydantic import BaseModel,Field
from sqlalchemy.orm import Session
from database import get_db
import models as M
import batch_authority as B
import organization_portal as A
import trainer_portal as T
router=APIRouter()

def wall_time(value,zone):
    tz=ZoneInfo(zone)
    if value.tzinfo is not None:return value.astimezone(timezone.utc).replace(tzinfo=None)
    choices=[]
    for fold in (0,1):
        aware=value.replace(tzinfo=tz,fold=fold);utc=aware.astimezone(timezone.utc)
        if utc.astimezone(tz).replace(tzinfo=None)==value and utc.replace(tzinfo=None) not in choices:choices.append(utc.replace(tzinfo=None))
    if len(choices)!=1:raise HTTPException(400,'This local class time is ambiguous or nonexistent because of daylight saving. Choose another time or supply an explicit UTC offset.')
    return choices[0]

def validate_slot(db,b,trainer,start,end,exclude=None):
    if b.status in ('completed','canceled'):raise HTTPException(409,'This batch is closed to scheduling.')
    if start<b.starts_at or end>b.ends_at:raise HTTPException(400,'Classes must fall within the batch delivery dates.')
    B.validate_instructor(db,b,trainer,start,end)
    db.query(M.User).filter_by(id=trainer).update({'is_active':M.User.is_active},synchronize_session=False)
    conflict=db.query(M.OrganizationSession).filter(M.OrganizationSession.id.notin_(exclude or set()),M.OrganizationSession.status=='scheduled',M.OrganizationSession.starts_at<end,M.OrganizationSession.ends_at>start,((M.OrganizationSession.trainer_id==trainer)|(M.OrganizationSession.batch_id==b.id))).first()
    if conflict:raise HTTPException(409,'The instructor or batch has a conflicting class.')

def details(db,r):
    d=db.get(M.BatchSessionDetails,r.id);b=db.get(M.OrganizationBatch,r.batch_id);lock=db.get(M.AttendanceSubmission,r.id)
    selection=db.get(M.ClassContentSelection,r.id);coverage=json.loads(selection.selection) if selection else {}
    return {**A.session_view(db,r),'lessonIds':coverage.get('lessonIds',([d.lesson_id] if d and d.lesson_id else [])),'selectedParts':coverage.get('selectedParts',{}),'timezone':b.timezone,'seriesId':d.series_id if d else None,'lessonId':d.lesson_id if d else None,'resources':json.loads(d.resources) if d else [],'attendanceLocked':bool(lock and lock.locked)}

class SeriesInput(BaseModel):
    topic:str=Field(min_length=2,max_length=250)
    trainer_id:Optional[str]=None
    starts_at:str
    ends_at:str
    meeting_details:str=Field(min_length=3,max_length=1000)
    frequency:str=Field(default='once',pattern='^(once|daily|weekly)$')
    count:int=Field(default=1,ge=1,le=52)
    interval:int=Field(default=1,ge=1,le=12)
    lesson_id:Optional[str]=None
    lesson_ids:list[str]=Field(default_factory=list,max_length=100)
    selected_parts:dict[str,list[int]]=Field(default_factory=dict)
    resources:list[dict[str,str]]=Field(default_factory=list,max_length=30)
    reason:str=Field(min_length=5,max_length=1000)
    agenda:str=Field(default='',max_length=12000)
    objectives:str=Field(default='',max_length=4000)

def create_series(db,b,req,s,trainer_only=False,commit=True):
    from urllib.parse import urlparse
    if req.agenda or req.objectives:
        from work_v6 import secret_check
        secret_check(req.agenda+' '+req.objectives)
    if len(req.topic.strip())<2 or len(req.meeting_details.strip())<3:raise HTTPException(400,'Enter a topic and meeting details.')
    lesson_ids=list(dict.fromkeys(([req.lesson_id] if req.lesson_id else [])+req.lesson_ids))
    if any(identity not in T.requirements(b) for identity in lesson_ids):raise HTTPException(400,'Choose lessons from this batch’s curriculum.')
    if len(req.selected_parts)>100 or any(identity not in lesson_ids for identity in req.selected_parts):raise HTTPException(400,'Chapter selections must belong to selected lessons.')
    selected_parts={}
    if req.selected_parts:
        from trainer_planning import grounded_lesson
        for identity,parts in req.selected_parts.items():
            if not parts:continue
            _,source,_=grounded_lesson(b,identity)
            # Use full packaged text, not the AI excerpt, and ignore headings inside code fences.
            content=json.loads(Path(__file__).with_name('teaching_content.json').read_text())[identity]['content']
            headings=[];fenced=False
            for line in content.splitlines():
                if line.strip().startswith('```'):fenced=not fenced
                if not fenced and re.match(r'^##\s+(?:\*\*)?\d+\.',line):headings.append(line)
            if len(parts)>100 or any(type(index)!=int or index<1 or index>len(headings) for index in parts):raise HTTPException(400,'Choose valid chapters from the selected guide.')
            selected_parts[identity]=list(dict.fromkeys(parts))

    for resource in req.resources:
        if not resource.get('name') or urlparse(resource.get('url','')).scheme!='https':raise HTTPException(400,'Resources need a name and an HTTPS URL.')
    try:
        first=datetime.fromisoformat(req.starts_at.replace('Z','+00:00'));last=datetime.fromisoformat(req.ends_at.replace('Z','+00:00'))
    except ValueError:raise HTTPException(400,'Use valid class timestamps.')
    local_start=first.astimezone(ZoneInfo(b.timezone)).replace(tzinfo=None) if first.tzinfo else first
    local_end=last.astimezone(ZoneInfo(b.timezone)).replace(tzinfo=None) if last.tzinfo else last
    count=1 if req.frequency=='once' else req.count;delta=timedelta(days=req.interval*(7 if req.frequency=='weekly' else 1))
    series_id=uuid.uuid4().hex if count>1 else None;created=[]
    db.query(M.Organization).filter_by(id=b.organization_id).update({'revision':M.Organization.revision+1},synchronize_session=False)
    for index in range(count):
        start=wall_time(first,b.timezone) if index==0 else wall_time(local_start+index*delta,b.timezone)
        end=wall_time(last,b.timezone) if index==0 else wall_time(local_end+index*delta,b.timezone)
        trainer=req.trainer_id or B.lead_id(db,b,start)
        if not trainer:raise HTTPException(400,'Assign an instructor covering this class.')
        if trainer_only and (trainer!=s['user'].id or not B.allowed(db,b,trainer,'session.schedule')):raise HTTPException(403,'Schedule your own assigned classes only.')
        if trainer_only and start<datetime.utcnow():raise HTTPException(400,'Schedule new classes in the future.')
        validate_slot(db,b,trainer,start,end)
        row=M.OrganizationSession(id=uuid.uuid4().hex,organization_id=b.organization_id,batch_id=b.id,trainer_id=trainer,topic=req.topic.strip(),starts_at=start,ends_at=end,meeting_details=req.meeting_details.strip(),status='scheduled',revision=1)
        db.add(row);db.flush();db.add(M.BatchSessionDetails(session_id=row.id,series_id=series_id,lesson_id=lesson_ids[0] if lesson_ids else None,resources=json.dumps(req.resources)));db.flush();
        db.add(M.ClassContentSelection(session_id=row.id,selection=json.dumps({'lessonIds':lesson_ids,'selectedParts':selected_parts})));db.flush()
        if req.agenda or req.objectives:db.add(M.BatchClassPlan(session_id=row.id,agenda=req.agenda.strip(),objectives=req.objectives.strip()));db.flush()
        created.append(details(db,row))
    A.event(db,b.organization_id,s['user'],'class.series_scheduled',series_id or created[0]['id'],req.reason,{'batchId':b.id,'occurrences':len(created),'frequency':req.frequency,'timezone':b.timezone})
    if commit:db.commit()
    return {'seriesId':series_id,'sessions':created}

@router.post('/api/admin/batches/{bid}/class-series')
def admin_series(bid:str,req:SeriesInput,s=Depends(A.require('batches.write')),db:Session=Depends(get_db)):return create_series(db,A.batch(db,s['org_id'],bid),req,s)
@router.post('/api/trainer/batches/{bid}/class-series')
def trainer_series(bid:str,req:SeriesInput,s=Depends(T.scope),db:Session=Depends(get_db)):return create_series(db,T.assigned(db,s,bid,'session.schedule'),req,s,True)

class ScheduleEdit(BaseModel):
    revision:int
    scope:str=Field(default='occurrence',pattern='^(occurrence|future)$')
    starts_at:str
    ends_at:str
    trainer_id:Optional[str]=None
    topic:str=Field(min_length=2,max_length=250)
    meeting_details:str=Field(min_length=3,max_length=1000)
    reason:str=Field(min_length=5,max_length=1000)

def edit_schedule(sid,req,s,db,trainer_only=False):
    selected=db.get(M.OrganizationSession,sid)
    if not selected or selected.organization_id!=s['org_id']:raise HTTPException(404,'Session not found.')
    b=A.batch(db,s['org_id'],selected.batch_id)
    db.query(M.Organization).filter_by(id=b.organization_id).update({'revision':M.Organization.revision+1},synchronize_session=False);db.refresh(selected)
    if trainer_only:B.require(db,b,s['user'].id,'session.schedule')
    if selected.status!='scheduled' or selected.starts_at<datetime.utcnow():raise HTTPException(409,'Only future scheduled classes can be rescheduled. Completed history is preserved.')
    A.revise(db,selected,req.revision);meta=db.get(M.BatchSessionDetails,sid)
    rows=[selected]
    if req.scope=='future':
        if not meta or not meta.series_id:raise HTTPException(400,'This class is not part of a recurring series.')
        rows=db.query(M.OrganizationSession).join(M.BatchSessionDetails,M.BatchSessionDetails.session_id==M.OrganizationSession.id).filter(M.BatchSessionDetails.series_id==meta.series_id,M.OrganizationSession.starts_at>=selected.starts_at,M.OrganizationSession.starts_at>datetime.utcnow(),M.OrganizationSession.status=='scheduled').order_by(M.OrganizationSession.starts_at).all()
    if trainer_only and any(r.trainer_id!=s['user'].id for r in rows):raise HTTPException(403,'Only your assigned occurrences can be rescheduled.')
    start,end=A.batch_dates(req.starts_at,req.ends_at,b.timezone);zone=ZoneInfo(b.timezone)
    old_local=selected.starts_at.replace(tzinfo=timezone.utc).astimezone(zone).replace(tzinfo=None)
    target_local=start.replace(tzinfo=timezone.utc).astimezone(zone).replace(tzinfo=None);shift=target_local-old_local
    duration=end.replace(tzinfo=timezone.utc).astimezone(zone).replace(tzinfo=None)-target_local
    excluded={r.id for r in rows};proposals=[]
    for r in rows:
        original=r.starts_at.replace(tzinfo=timezone.utc).astimezone(zone).replace(tzinfo=None)
        local=datetime.combine(original.date()+(target_local.date()-old_local.date()),target_local.time())
        rs,re=(start,end) if r.id==sid else (wall_time(local,b.timezone),wall_time(local+duration,b.timezone))
        instructor=req.trainer_id or r.trainer_id
        if trainer_only and instructor!=s['user'].id:raise HTTPException(403,'Ask an admin to assign a substitute instructor.')
        if rs<datetime.utcnow():raise HTTPException(400,'Choose future class times.')
        validate_slot(db,b,instructor,rs,re,excluded)
        if any(ps<re and pe>rs for _,ps,pe,_ in proposals):raise HTTPException(409,'The proposed occurrences overlap.')
        proposals.append((r,rs,re,instructor))
    for row,rs,re,instructor in proposals:
        before=A.session_view(db,row);row.starts_at=rs;row.ends_at=re;row.trainer_id=instructor;row.topic=req.topic.strip();row.meeting_details=req.meeting_details.strip()
        if row.id!=sid:row.revision+=1
        A.event(db,b.organization_id,s['user'],'class.rescheduled',row.id,req.reason,{'before':before,'after':A.session_view(db,row),'scope':req.scope})
    db.commit();return {'sessions':[details(db,r) for r,_,_,_ in proposals]}

@router.put('/api/admin/sessions/{sid}/schedule')
def admin_edit(sid:str,req:ScheduleEdit,s=Depends(A.require('batches.write')),db:Session=Depends(get_db)):return edit_schedule(sid,req,s,db)
@router.put('/api/trainer/sessions/{sid}/occurrences')
def trainer_edit(sid:str,req:ScheduleEdit,s=Depends(T.scope),db:Session=Depends(get_db)):return edit_schedule(sid,req,s,db,True)

class AttendanceLock(BaseModel):revision:int;reason:str=Field(min_length=5,max_length=1000)
def finalize(sid,req,s,db,trainer_only=False):
    r=db.get(M.OrganizationSession,sid)
    if not r or r.organization_id!=s['org_id']:raise HTTPException(404,'Class not found.')
    b=db.get(M.OrganizationBatch,r.batch_id)
    if trainer_only:
        B.require(db,b,s['user'].id,'attendance.write')
        if r.trainer_id!=s['user'].id:raise HTTPException(403,'Finalize attendance for your own class only.')
    if r.status!='completed':raise HTTPException(409,'Complete the held class first.')
    locked=db.get(M.AttendanceSubmission,sid)
    if locked and locked.locked:return {'locked':True}
    A.revise(db,r,req.revision)
    state=A.attendance(sid,scope=s,db=db)
    if any(row['status']=='not_recorded' for row in state['rows']):raise HTTPException(409,'Record attendance for every eligible enrollment before finalizing.')
    if not locked:locked=M.AttendanceSubmission(session_id=sid,submitted_by=s['user'].id);db.add(locked)
    locked.locked=True;locked.submitted_at=datetime.utcnow();locked.submitted_by=s['user'].id;A.event(db,b.organization_id,s['user'],'attendance.finalized',sid,req.reason);db.commit();return {'locked':True}
@router.post('/api/admin/sessions/{sid}/attendance/finalize')
def admin_finalize(sid:str,req:AttendanceLock,s=Depends(A.require('attendance.write')),db:Session=Depends(get_db)):return finalize(sid,req,s,db)
@router.post('/api/trainer/sessions/{sid}/attendance/finalize')
def trainer_finalize(sid:str,req:AttendanceLock,s=Depends(T.scope),db:Session=Depends(get_db)):return finalize(sid,req,s,db,True)
@router.post('/api/admin/sessions/{sid}/attendance/unlock')
def unlock(sid:str,req:AttendanceLock,s=Depends(A.require('attendance.write')),db:Session=Depends(get_db)):
    r=db.get(M.OrganizationSession,sid)
    if not r or r.organization_id!=s['org_id']:raise HTTPException(404,'Class not found.')
    A.revise(db,r,req.revision);lock=db.get(M.AttendanceSubmission,sid)
    if not lock:raise HTTPException(409,'Attendance has not been finalized.')
    lock.locked=False;A.event(db,r.organization_id,s['user'],'attendance.unlocked',sid,req.reason);db.commit();return {'locked':False}

@router.get('/api/learning-work/batches/{bid}/hub')
def student_hub(bid:str,user=Depends(T.student_identity),db:Session=Depends(get_db)):
    from organization_access import eligible_for_session
    import batch_control
    b=T.student_batch(db,user,bid);e=db.query(M.OrganizationBatchEnrollment).filter_by(batch_id=bid,student_id=user.id).first();control=batch_control.learner_control(bid,user,db)
    sessions=[]
    for session in db.query(M.OrganizationSession).filter_by(batch_id=bid).order_by(M.OrganizationSession.starts_at):
        if not eligible_for_session(db,e,session):continue
        if e.status!='enrolled' and session.status!='completed':continue
        record=db.query(M.OrganizationAttendance).filter_by(session_id=session.id,student_id=user.id).first()
        sessions.append({**details(db,session),'attendance':record.status if record else 'not_recorded'})
    return {**control,'courses':[{'id':c['id'],'title':c['title']} for c in T.batch_courses(b)],'sessions':sessions,'announcements':[T.record_view(r) for r in db.query(M.TrainerWorkspaceRecord).filter_by(batch_id=bid,kind='announcement') if e.status=='enrolled' and json.loads(r.payload).get('status')=='published']}

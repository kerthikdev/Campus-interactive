"""Scoped class/deadline calendar and private, account-owned study blocks."""
import uuid
from typing import Optional
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from database import get_db
from auth import get_current_user, oauth2_scheme
from organization_access import eligible_for_session
import models as M
import organization_portal as A
import trainer_portal as T
import batch_authority as B
import batch_scheduling as S
import work_v6 as W
router=APIRouter(prefix='/api/calendar',tags=['Campus calendar'])

def scope(request:Request,user=Depends(get_current_user),db:Session=Depends(get_db),token=Depends(oauth2_scheme)):
    if db.get(M.ManagementMember,user.id):raise HTTPException(403,'Open the organization workspace to manage teaching schedules.')
    if user.role=='admin':return {**A.require('batches.read')(request,user,db,token),'role':'admin'}
    return W.scope(request,user,db,token)

def instant(value):
    try:
        result=datetime.fromisoformat(value.replace('Z','+00:00'))
        if not result.tzinfo:raise ValueError()
        return result.astimezone(timezone.utc).replace(tzinfo=None)
    except (ValueError,TypeError):raise HTTPException(400,'Use an ISO date and time with a UTC offset.')

def batches(db,s):
    if s['role']=='admin':return list(db.query(M.OrganizationBatch).filter_by(organization_id=s['org_id'])),{}
    if s['role']=='trainer':return B.batches(db,[s['org_id']],s['user'].id,'batch.read'),{}
    enrollments={e.batch_id:e for e in db.query(M.OrganizationBatchEnrollment).filter(M.OrganizationBatchEnrollment.student_id==s['user'].id,M.OrganizationBatchEnrollment.organization_id.in_(s['org_ids']))}
    return [b for bid in enrollments if (b:=db.get(M.OrganizationBatch,bid))],enrollments

def study_view(row):
    return {'id':'study:'+row.id,'recordId':row.id,'kind':'study','title':row.title,'notes':row.notes,'startsAt':A.iso(row.starts_at),'endsAt':A.iso(row.ends_at),'timezone':row.timezone,'status':'planned','batchId':None,'batchName':'Personal study','revision':row.revision,'href':None}

def read_scope(request:Request,user=Depends(get_current_user),db:Session=Depends(get_db),token=Depends(oauth2_scheme)):
    # Older clients use the same URL without a date range for their own events.
    if 'start' not in request.query_params and 'end' not in request.query_params:
        return {'legacy':True,'user':user}
    return scope(request,user,db,token)

@router.get('')
def calendar(start:Optional[str]=Query(default=None,max_length=50),end:Optional[str]=Query(default=None,max_length=50),batch_id:str=Query(default='',max_length=80),s=Depends(read_scope),db:Session=Depends(get_db)):
    if s.get('legacy'):
        rows=db.query(M.CalendarEvent).filter_by(user_id=s['user'].id).all()
        return [{'id':e.id,'title':e.title,'description':e.description,'type':e.event_type,'color':e.color,'startDate':e.start_date.isoformat(),'endDate':e.end_date.isoformat() if e.end_date else None,'userId':e.user_id} for e in rows]
    if start is None or end is None:raise HTTPException(400,'Choose both a calendar start and end.')
    first,last=instant(start),instant(end)
    if not first<last or last-first>timedelta(days=63):raise HTTPException(400,'Choose a calendar range of at most 63 days.')
    available,enrollments=batches(db,s);all_batches={b.id:b for b in available}
    if batch_id and batch_id not in all_batches:raise HTTPException(404,'Batch calendar is not available.')
    selected={bid:b for bid,b in all_batches.items() if not batch_id or bid==batch_id};events=[]
    sessions=list(db.query(M.OrganizationSession).filter(M.OrganizationSession.batch_id.in_(selected),M.OrganizationSession.starts_at<last,M.OrganizationSession.ends_at>first).order_by(M.OrganizationSession.starts_at).limit(1001))
    trainer_names={}
    class_plans={p.session_id:p for p in db.query(M.BatchClassPlan).filter(M.BatchClassPlan.session_id.in_([r.id for r in sessions]))}
    attendance={r.session_id:r.status for r in db.query(M.OrganizationAttendance).filter(M.OrganizationAttendance.student_id==s['user'].id,M.OrganizationAttendance.session_id.in_([r.id for r in sessions]))} if s['role']=='student' else {}
    for row in sessions:
        b=selected[row.batch_id]
        if s['role']=='student':
            e=enrollments[b.id]
            if not eligible_for_session(db,e,row) or e.status!='enrolled' and row.status!='completed':continue
        if row.trainer_id not in trainer_names:
            teacher=db.get(M.User,row.trainer_id);trainer_names[row.trainer_id]=teacher.name if teacher else 'Trainer unavailable'
        prefix='/my-batches/' if s['role']=='student' else '/'+s['role']+'/batches/'
        events.append({'id':'class:'+row.id,'kind':'class','title':row.topic,'startsAt':A.iso(row.starts_at),'endsAt':A.iso(row.ends_at),'timezone':b.timezone,'status':row.status,'batchId':b.id,'batchName':b.name,'trainerName':trainer_names[row.trainer_id],'meetingDetails':row.meeting_details,'agenda':class_plans[row.id].agenda if row.id in class_plans else '', 'objectives':class_plans[row.id].objectives if row.id in class_plans else '', 'attendance':attendance.get(row.id),'href':prefix+b.id+'?tab='+('classes' if s['role']=='student' else 'sessions')+'&session='+row.id})
    if s['role'] in ('student','trainer'):
        seen=set()
        for a in W.visible_assignments(db,s):
            if a.batch_id not in selected:continue
            w=db.get(M.WorkItem,a.work_id);spec=W.version(db,w,a.version);b=selected[a.batch_id]
            if w.state not in ('published','closed','archived') or W.date(spec.get('opensAt')) and W.date(spec['opensAt'])>datetime.utcnow():continue
            if s['role']=='student' and enrollments[b.id].status!='enrolled' and (not enrollments[b.id].withdrawn_at or a.due_at>enrollments[b.id].withdrawn_at):continue
            # Student extension/revision deadlines use the submission engine's effective dates.
            due=W.date(W.eligibility(db,s,a,w,spec)['effectiveDueAt']) if s['role']=='student' else a.due_at
            if not first<=due<last:continue
            key=(a.batch_id,a.work_id,a.version,due)
            if s['role']=='trainer' and key in seen:continue
            seen.add(key)
            href=('/trainer/work?item='+w.id+'&batch='+b.id) if s['role']=='trainer' else '/work?assignment='+a.id
            events.append({'id':'work:'+a.id,'kind':spec['type'],'title':spec['title'],'startsAt':A.iso(due),'endsAt':A.iso(due),'timezone':b.timezone,'status':W.assignment_state(db,a,w,spec,s['user'].id) if s['role']=='student' else 'due','batchId':b.id,'batchName':b.name,'href':href})
    study_rows=list(db.query(M.CalendarStudyBlock).filter(M.CalendarStudyBlock.user_id==s['user'].id,M.CalendarStudyBlock.starts_at<last,M.CalendarStudyBlock.ends_at>first).order_by(M.CalendarStudyBlock.starts_at).limit(1001))
    events.extend(study_view(row) for row in study_rows)
    events.sort(key=lambda r:(r['startsAt'],r['id']))
    return {'events':events[:1000],'truncated':len(events)>1000 or len(sessions)>1000 or len(study_rows)>1000,'asOf':A.iso(datetime.utcnow()),'batches':[{'id':b.id,'name':b.name,'timezone':b.timezone,'status':b.status,'canSchedule':b.status not in ('completed','canceled') and (s['role']=='admin' or s['role']=='trainer' and B.allowed(db,b,s['user'].id,'session.schedule'))} for b in available]}

class StudyInput(BaseModel):
    title:str=Field(min_length=2,max_length=160)
    notes:str=Field(default='',max_length=2000)
    starts_at:str=Field(max_length=50)
    ends_at:str=Field(max_length=50)
    timezone:str=Field(max_length=80)
    revision:Optional[int]=Field(default=None,ge=1)

def validate(req):
    if len(req.title.strip())<2:raise HTTPException(400,'Enter a study block title.')
    try:
        ZoneInfo(req.timezone)
        start=S.wall_time(datetime.fromisoformat(req.starts_at.replace('Z','+00:00')),req.timezone)
        end=S.wall_time(datetime.fromisoformat(req.ends_at.replace('Z','+00:00')),req.timezone)
    except (ValueError,ZoneInfoNotFoundError):raise HTTPException(400,'Choose valid dates and a supported timezone.')
    if not start<end or end-start>timedelta(days=2):raise HTTPException(400,'Study blocks must end after they start and last at most 48 hours.')
    return start,end

@router.post('/study-blocks')
def create(req:StudyInput,s=Depends(scope),db:Session=Depends(get_db)):
    first,last=validate(req)
    row=M.CalendarStudyBlock(id=uuid.uuid4().hex,user_id=s['user'].id,title=req.title.strip(),notes=req.notes.strip(),starts_at=first,ends_at=last,timezone=req.timezone,revision=1)
    db.add(row);db.commit();return study_view(row)

@router.put('/study-blocks/{bid}')
def update(bid:str,req:StudyInput,s=Depends(scope),db:Session=Depends(get_db)):
    row=db.query(M.CalendarStudyBlock).filter_by(id=bid,user_id=s['user'].id).first()
    if not row:raise HTTPException(404,'Study block not found.')
    first,last=validate(req)
    changed=db.query(M.CalendarStudyBlock).filter_by(id=bid,user_id=s['user'].id,revision=req.revision).update({'title':req.title.strip(),'notes':req.notes.strip(),'starts_at':first,'ends_at':last,'timezone':req.timezone,'revision':M.CalendarStudyBlock.revision+1},synchronize_session=False)
    if changed!=1:raise HTTPException(409,'This study block changed. Refresh before saving.')
    db.commit();db.refresh(row);return study_view(row)

@router.delete('/study-blocks/{bid}')
def delete(bid:str,revision:int=Query(ge=1),s=Depends(scope),db:Session=Depends(get_db)):
    row=db.query(M.CalendarStudyBlock).filter_by(id=bid,user_id=s['user'].id).first()
    if not row:raise HTTPException(404,'Study block not found.')
    changed=db.query(M.CalendarStudyBlock).filter_by(id=bid,user_id=s['user'].id,revision=revision).delete(synchronize_session=False)
    if changed!=1:raise HTTPException(409,'This study block changed. Refresh before deleting.')
    db.commit();return {'deleted':True}

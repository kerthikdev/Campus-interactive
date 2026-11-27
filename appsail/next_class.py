"""Trainer-owned teaching coverage and conflict-checked next class at 18:00–19:00."""
import json,re
from datetime import datetime,timedelta,time,timezone
from zoneinfo import ZoneInfo
from fastapi import APIRouter,Depends,HTTPException
from pydantic import BaseModel,Field,ConfigDict,StrictInt
from sqlalchemy.orm import Session
from database import get_db
import models as M
import trainer_portal as T
import batch_authority as B
import batch_scheduling as S
import syllabus_delivery as D
from trainer_planning import CONTENT_PATH,grounded_lesson
router=APIRouter(prefix='/api/trainer/batches',tags=['Next class planner'])

class PlanInput(BaseModel):
    model_config=ConfigDict(extra='forbid')
    revision:int=Field(ge=0)
    # [] means the whole lesson; numbered chapters mean partial completion.
    completed:dict[str,list[StrictInt]]=Field(default_factory=dict)
    weekdays:list[StrictInt]=Field(min_length=1,max_length=7)
    meetingDetails:str=Field(default='',max_length=1000)
class ScheduleInput(BaseModel):
    model_config=ConfigDict(extra='forbid',str_strip_whitespace=True)
    revision:int=Field(ge=1)
    title:str=Field(default='',max_length=250)
    agenda:str=Field(default='',max_length=12000)
    objectives:str=Field(default='',max_length=4000)

def scope(db,s,bid,write=False):
    b=T.assigned(db,s,bid,'session.schedule')
    if write and b.status in ('completed','canceled'):raise HTTPException(409,'This batch is closed to scheduling.')
    return b

def content_rows(b):
    catalog=json.loads(CONTENT_PATH.read_text());rows=[]
    for row in D.curriculum_rows(b):
        text=catalog.get(row['lessonId'],{}).get('content','');chapters=[];fenced=False
        for line in text.splitlines():
            if line.strip().startswith('```'):fenced=not fenced
            match=re.match(r'^##\s+(?:\*\*)?\d+\.\s*(.*)',line) if not fenced else None
            if match:chapters.append({'number':len(chapters)+1,'title':match.group(1).replace('**','').strip()})
        rows.append({**row,'chapters':chapters})
    return rows

def validate_completed(b,rows,completed):
    index={r['lessonId']:r for r in rows}
    if len(completed)>len(rows):raise HTTPException(400,'Choose completed content from this batch.')
    for identity,parts in completed.items():
        if identity not in index:raise HTTPException(400,'Choose completed content from this batch.')
        if parts:
            grounded_lesson(b,identity)
            if len(parts)>100 or len(set(parts))!=len(parts) or any(n<1 or n>len(index[identity]['chapters']) for n in parts):raise HTTPException(400,'Choose valid completed guide chapters.')

def proposal(db,b,s,rows,completed,weekdays):
    selected=None;part=None
    for row in rows:
        identity=row['lessonId']
        if identity in completed and not completed[identity]:continue
        remaining=[c for c in row['chapters'] if c['number'] not in completed.get(identity,[])]
        if row['chapters'] and not remaining:continue
        selected=row;part=remaining[0] if remaining else None;break
    if not selected:return None
    identity=selected['lessonId'];parts={identity:[part['number']]} if part else {}
    title=(selected['moduleTitle']+' · '+(part['title'] if part else selected['lessonTitle']))[:250]
    # Reusing an already scheduled matching class makes repeated scheduling harmless.
    for session in db.query(M.OrganizationSession).filter_by(batch_id=b.id,status='scheduled').filter(M.OrganizationSession.starts_at>datetime.utcnow()).order_by(M.OrganizationSession.starts_at):
        details=S.details(db,session)
        if identity in details['lessonIds'] and (identity not in details['selectedParts'] or not part or part['number'] in details['selectedParts'][identity]):
            return {**selected,'title':session.topic,'selectedParts':parts,'startsAt':session.starts_at.isoformat()+'Z','endsAt':session.ends_at.isoformat()+'Z','existingSessionId':session.id}
    now=datetime.utcnow();zone=ZoneInfo(b.timezone);local=max(now,b.starts_at).replace(tzinfo=timezone.utc).astimezone(zone)
    days=min(730,(b.ends_at-now).days+2)
    for offset in range(max(0,days)):
        day=local.date()+timedelta(days=offset)
        if day.weekday() not in weekdays:continue
        start=S.wall_time(datetime.combine(day,time(18)),b.timezone);end=S.wall_time(datetime.combine(day,time(19)),b.timezone)
        if start<=now or start<b.starts_at or end>b.ends_at:continue
        try:S.validate_slot(db,b,s['user'].id,start,end)
        except HTTPException as error:
            if error.status_code in (400,409):continue
            raise
        return {**selected,'title':title,'selectedParts':parts,'startsAt':start.isoformat()+'Z','endsAt':end.isoformat()+'Z','existingSessionId':None}
    raise HTTPException(409,'No available 6–7 PM slot within the next two years of this batch. Check teaching days, instructor assignment and calendar conflicts.')

def view(db,b,s):
    record=db.get(M.BatchTeachingPlan,b.id);rows=content_rows(b)
    completed=json.loads(record.completed) if record else {};days=json.loads(record.weekdays) if record else list(range(7))
    try:next=proposal(db,b,s,rows,completed,days) if b.status not in ('completed','canceled') else None;error=''
    except HTTPException as exc:
        if exc.status_code!=409:raise
        next=None;error=exc.detail
    return {'scheduleError':error,'revision':record.revision if record else 0,'completed':completed,'weekdays':days,'meetingDetails':record.meeting_details if record else '', 'timezone':b.timezone,'rows':rows,'proposal':next}

@router.get('/{bid}/teaching-plan')
def get_plan(bid:str,s=Depends(T.scope),db:Session=Depends(get_db)):
    return view(db,scope(db,s,bid),s)

@router.put('/{bid}/teaching-plan')
def save_plan(bid:str,req:PlanInput,s=Depends(T.scope),db:Session=Depends(get_db)):
    b=scope(db,s,bid,True);rows=content_rows(b);validate_completed(b,rows,req.completed)
    if len(set(req.weekdays))!=len(req.weekdays) or any(n<0 or n>6 for n in req.weekdays):raise HTTPException(400,'Choose valid teaching days.')
    # Serialize planning and scheduling within the same organization.
    db.query(M.Organization).filter_by(id=b.organization_id).update({'revision':M.Organization.revision+1},synchronize_session=False)
    record=db.get(M.BatchTeachingPlan,bid)
    if (record.revision if record else 0)!=req.revision:raise HTTPException(409,'The teaching plan changed. Reload it before saving.')
    if not record:record=M.BatchTeachingPlan(batch_id=bid,updated_by=s['user'].id);db.add(record)
    record.completed=json.dumps(req.completed);record.weekdays=json.dumps(req.weekdays);record.meeting_details=req.meetingDetails.strip();record.revision=req.revision+1;record.updated_by=s['user'].id
    S.A.event(db,b.organization_id,s['user'],'teaching.coverage_saved',bid,'Trainer reviewed completed teaching content',{'lessons':len(req.completed),'weekdays':req.weekdays})
    # Coverage must remain saveable even when the calendar has no remaining slot.
    db.commit();return view(db,b,s)

@router.post('/{bid}/teaching-plan/next-class')
def schedule_next(bid:str,req:ScheduleInput,s=Depends(T.scope),db:Session=Depends(get_db)):
    b=scope(db,s,bid,True)
    db.query(M.Organization).filter_by(id=b.organization_id).update({'revision':M.Organization.revision+1},synchronize_session=False)
    record=db.get(M.BatchTeachingPlan,bid)
    if not record or record.revision!=req.revision:raise HTTPException(409,'The teaching plan changed. Reload before scheduling.')
    state=view(db,b,s);next=state['proposal']
    if not next:raise HTTPException(409,state['scheduleError'] or 'All syllabus content is marked completed.')
    if next['existingSessionId']:
        session=db.get(M.OrganizationSession,next['existingSessionId']);result=S.details(db,session)
    else:
        if len(record.meeting_details)<3:raise HTTPException(400,'Save a meeting link or classroom first.')
        record.revision+=1
        request=S.SeriesInput(topic=req.title or next['title'],starts_at=next['startsAt'],ends_at=next['endsAt'],meeting_details=record.meeting_details,trainer_id=s['user'].id,lesson_ids=[next['lessonId']],selected_parts=next['selectedParts'],reason='Schedule next unfinished syllabus content from trainer teaching plan',agenda=req.agenda,objectives=req.objectives)
        result=S.create_series(db,b,request,s,True)['sessions'][0]
    return {'session':result,'localStart':result['startsAt'] and datetime.fromisoformat(result['startsAt'].replace('Z','+00:00')).astimezone(ZoneInfo(b.timezone)).isoformat(),'localEnd':datetime.fromisoformat(result['endsAt'].replace('Z','+00:00')).astimezone(ZoneInfo(b.timezone)).isoformat()}

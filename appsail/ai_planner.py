"""V9: private teaching drafts and transactional, retry-safe publication."""
import json,hashlib
from datetime import datetime,timedelta,time,timezone
from zoneinfo import ZoneInfo
from fastapi import APIRouter,Depends,HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models as M
import trainer_portal as T
import batch_authority as B
import batch_scheduling as S
import organization_portal as O
import syllabus_delivery as D
import trainer_planning as P
import work_v6 as W
from ai_plan_schema import PlanInput,Revision,Sources
router=APIRouter(prefix='/api/trainer/ai-planner',tags=['V9 AI Planner'])

def batch(db,s,bid):
 W.teacher(s);b=T.assigned(db,s,bid,'batch.read')
 # Closed batches remain readable; mutations are rejected by check_input.
 return b

def context(db,b,s):
 rows=D.curriculum_rows(b);prefs=db.get(M.BatchTeachingPlan,b.id)
 sessions=[{'title':r.topic,'startsAt':O.iso(r.starts_at),'endsAt':O.iso(r.ends_at),'status':r.status} for r in db.query(M.OrganizationSession).filter_by(batch_id=b.id).order_by(M.OrganizationSession.starts_at).limit(200)]
 works=[]
 for item in db.query(M.WorkItem).filter_by(organization_id=b.organization_id).filter(M.WorkItem.draft.contains(b.id)).limit(200):
  spec=W.version(db,item)
  if b.id in spec.get('batchIds',[]) and (item.state!='draft' or item.owner_id==s['user'].id):works.append({'title':item.title,'type':item.work_type,'state':item.state})
 return {'defaults':{'weekdays':json.loads(prefs.weekdays) if prefs else list(range(7)),'meetingDetails':prefs.meeting_details if prefs else ''},'batchId':b.id,'batchName':b.name,'batchStatus':b.status,'timezone':b.timezone,'startsAt':O.iso(b.starts_at),'endsAt':O.iso(b.ends_at),'lessons':rows,'studentCount':len(W.enabled_students(db,b)), 'permissions':B.permissions_for(db,b,s['user'].id),'sessions':sessions,'activities':works[:100], 'capabilities':{'labsConfigured':False,'holidayCalendarConfigured':False,'externalNotifications':False},'availability':'Only assigned teaching periods are valid. Slots are checked against trainer and batch sessions. Add known blocked dates in preferences.'}

@router.get('/context/{bid}')
def get_context(bid:str,s=Depends(W.scope),db:Session=Depends(get_db)):
 return context(db,batch(db,s,bid),s)
@router.post('/context/{bid}/sources')
def sources(bid:str,req:Sources,s=Depends(W.scope),db:Session=Depends(get_db)):
 b=batch(db,s,bid);result=[]
 for identity in dict.fromkeys(req.lessonIds):
  row,source,_=P.grounded_lesson(b,identity);result.append({**row,'content':source['content'][:800],'outline':source['outline'][:500]})
 return {'sources':result}

def check_input(db,b,s,req):
 if b.status in ('completed','canceled'):raise HTTPException(409,'This batch is read-only.')
 if not req.draft.classes and not req.draft.activities:raise HTTPException(400,'Add a class or learning activity.')
 if req.draft.classes:B.require(db,b,s['user'].id,'session.schedule')
 if req.draft.activities:B.require(db,b,s['user'].id,'work.create')
 if len(set(req.settings.weekdays))!=len(req.settings.weekdays) or any(day<0 or day>6 for day in req.settings.weekdays):raise HTTPException(400,'Choose valid teaching days.')
 ids=list(dict.fromkeys([r.lessonId for r in req.draft.classes]+[r.lessonId for r in req.draft.activities]))
 if len(ids)>8:raise HTTPException(400,'Use up to eight lessons in one teaching plan.')
 selected=[]
 for identity in ids:
  row,source,_=P.grounded_lesson(b,identity);selected.append({**row,'hash':hashlib.sha256(source['content'].encode()).hexdigest()})
 for work in req.draft.activities:
  if work.dueHours*60<work.effortMinutes:raise HTTPException(400,'Leave at least the estimated effort between release and deadline.')
  if work.afterClass is not None and (work.afterClass>=len(req.draft.classes) or req.draft.classes[work.afterClass].lessonId!=work.lessonId):raise HTTPException(400,'Each activity must link to a planned class using the same lesson.')
 W.secret_check(req.model_dump_json());return {'lessons':selected,'timezone':b.timezone,'students':len(W.enabled_students(db,b))}

def snapshot(db,row,s):
 db.flush();db.add(M.AITeachingPlanRevision(id=W.uid(),plan_id=row.id,revision=row.revision,payload=row.payload,context=row.context,actor_id=s['user'].id))

def plan_view(row):
 return {'id':row.id,**json.loads(row.payload),'revision':row.revision,'state':row.state,'updatedAt':O.iso(row.updated_at),'records':json.loads(row.published_records)}
def owner_plan(db,s,pid):
 W.teacher(s);row=db.query(M.AITeachingPlan).filter_by(id=pid,organization_id=s['org_id'],owner_id=s['user'].id).first()
 if not row:raise HTTPException(404,'Teaching plan not found.')
 b=batch(db,s,row.batch_id);return row,b

@router.post('/draft-check')
def check_draft(req:PlanInput,s=Depends(W.scope),db:Session=Depends(get_db)):
 b=batch(db,s,req.batchId);check_input(db,b,s,req);return req.model_dump(mode='json',exclude={'revision'})

@router.get('/plans')
def list_plans(batchId:str,s=Depends(W.scope),db:Session=Depends(get_db)):
 b=batch(db,s,batchId)
 return [{'id':r.id,'title':json.loads(r.payload)['draft']['title'],'state':r.state,'revision':r.revision,'updatedAt':O.iso(r.updated_at)} for r in db.query(M.AITeachingPlan).filter_by(batch_id=b.id,owner_id=s['user'].id).order_by(M.AITeachingPlan.updated_at.desc()).limit(100)]
@router.post('/plans')
def create_plan(req:PlanInput,s=Depends(W.scope),db:Session=Depends(get_db)):
 b=batch(db,s,req.batchId);ctx=check_input(db,b,s,req)
 row=M.AITeachingPlan(id=W.uid(),organization_id=b.organization_id,batch_id=b.id,owner_id=s['user'].id,payload=req.model_dump_json(exclude={'revision'}),context=W.jdump(ctx));db.add(row)
 snapshot(db,row,s);O.event(db,b.organization_id,s['user'],'teaching_plan.created',row.id,'Saved reviewed teaching draft');db.commit();return plan_view(row)
@router.get('/plans/{pid}')
def get_plan(pid:str,s=Depends(W.scope),db:Session=Depends(get_db)):
 row,b=owner_plan(db,s,pid);return plan_view(row)
@router.get('/plans/{pid}/revisions')
def revisions(pid:str,s=Depends(W.scope),db:Session=Depends(get_db)):
 row,b=owner_plan(db,s,pid);return [{'revision':r.revision,'payload':json.loads(r.payload),'createdAt':O.iso(r.created_at)} for r in db.query(M.AITeachingPlanRevision).filter_by(plan_id=row.id).order_by(M.AITeachingPlanRevision.revision.desc()).limit(100)]

@router.put('/plans/{pid}')
def update_plan(pid:str,req:PlanInput,s=Depends(W.scope),db:Session=Depends(get_db)):
 row,b=owner_plan(db,s,pid);W.org_lock(db,b.organization_id);db.refresh(row)
 if req.batchId!=b.id or row.state!='draft' or req.revision!=row.revision:raise HTTPException(409,'This plan changed or is already published. Reload before editing.')
 ctx=check_input(db,b,s,req);row.payload=req.model_dump_json(exclude={'revision'});row.context=W.jdump(ctx);row.validated_preview='{}';row.revision+=1;row.updated_at=W.now();snapshot(db,row,s);O.event(db,b.organization_id,s['user'],'teaching_plan.edited',row.id,'Trainer edited teaching draft');db.commit();return plan_view(row)

def slots(db,b,s,req):
 settings=req.settings;zone=ZoneInfo(b.timezone);clock=W.now();earliest=datetime.combine(settings.firstDate,time.fromisoformat(settings.startTime));result=[]
 if settings.firstDate<clock.replace(tzinfo=timezone.utc).astimezone(zone).date():raise HTTPException(400,'Choose a current or future first date.')
 for offset in range(366):
  local=earliest+timedelta(days=offset)
  if local.weekday() not in settings.weekdays or local.date() in settings.blockedDates:continue
  start=S.wall_time(local,b.timezone);end=start+timedelta(minutes=settings.durationMinutes)
  if start<=clock or start<b.starts_at or end>b.ends_at:continue
  try:S.validate_slot(db,b,s['user'].id,start,end)
  except HTTPException as exc:
   if exc.status_code in (400,409):continue
   raise
  result.append({'startsAt':O.iso(start),'endsAt':O.iso(end),'timezone':b.timezone})
  if len(result)==len(req.draft.classes):return result
 raise HTTPException(409,'Not enough valid class slots within the batch and the next 366 dates. Check teaching days, blocked dates, assignment coverage or existing classes.')

def release_time(activity,classes):
 return W.date(classes[activity.afterClass]['endsAt']) if activity.afterClass is not None else W.now()

def work_spec(b,activity,classes,session_ids=None,difficulty='beginner'):
 row=next(r for r in D.curriculum_rows(b) if r['lessonId']==activity.lessonId);opens=release_time(activity,classes);due=opens+timedelta(hours=activity.dueHours)
 if due>b.ends_at:raise HTTPException(400,'The deadline for '+activity.title+' falls after the batch ends. Reduce its working time or choose earlier classes.')
 rubric=[c.model_dump() for c in activity.rubric] or [{'name':'Correctness','maxPoints':40},{'name':'Reproducibility','maxPoints':30},{'name':'Explanation','maxPoints':30}]
 raw={'difficulty':difficulty,'type':activity.kind,'title':activity.title,'topic':row['lessonTitle'],'objectives':activity.objectives,'instructions':activity.instructions,'deliverables':activity.deliverables,'acceptance':activity.acceptance,'effortMinutes':activity.effortMinutes,'batchIds':[b.id],**{k:row[k] for k in ('courseId','moduleId','lessonId')},'sessionId':session_ids[activity.afterClass] if session_ids and activity.afterClass is not None else '', 'opensAt':O.iso(opens),'dueAt':O.iso(due),'cutoffAt':O.iso(due),'reviewTargetAt':O.iso(due+timedelta(days=2)),'timezone':b.timezone,'graded':activity.kind!='task','rubric':rubric if activity.kind!='task' else [],'completionPolicy':'trainer','milestones':[m.model_dump() for m in activity.milestones]}
 return W.WorkSpec.model_validate(raw).model_dump()

def preview(db,b,s,row):
 req=PlanInput.model_validate(json.loads(row.payload));ctx=check_input(db,b,s,req)
 if ctx['lessons']!=json.loads(row.context)['lessons']:raise HTTPException(409,'Curriculum changed. Review and save a new draft before publication.')
 times=slots(db,b,s,req) if req.draft.classes else []
 classes=[{**item.model_dump(),**slot,'meetingDetails':req.settings.meetingDetails} for item,slot in zip(req.draft.classes,times)]
 specs=[W.validate_spec(db,s,work_spec(b,item,classes,difficulty=req.settings.difficulty),True) for item in req.draft.activities]
 # Private guides are intentionally absent from the preview and work specs.
 return {'classes':classes,'activities':specs,'studentCount':len(W.enabled_students(db,b)), 'warnings':['External email and managed lab templates are not configured. Use your own approved practice environment.']+(['No currently enrolled learners. Work uses the current batch audience; late joining is excluded by default.'] if not W.enabled_students(db,b) else []),'revision':row.revision}

@router.post('/plans/{pid}/validate')
def validate_plan(pid:str,req:Revision,s=Depends(W.scope),db:Session=Depends(get_db)):
 row,b=owner_plan(db,s,pid);W.org_lock(db,b.organization_id);db.refresh(row)
 if row.state!='draft' or row.revision!=req.revision:raise HTTPException(409,'Reload the current draft before validating.')
 result=preview(db,b,s,row);row.validated_preview=W.jdump(result);db.commit();return result
@router.post('/plans/{pid}/publish')
def publish_plan(pid:str,req:Revision,s=Depends(W.scope),db:Session=Depends(get_db)):
 row,b=owner_plan(db,s,pid);W.org_lock(db,b.organization_id);db.refresh(row)
 # A committed plan is the idempotency key. Authorization still runs on replay.
 if row.state=='published':
  if req.revision!=row.revision-1:raise HTTPException(409,'This publication revision does not match.')
  return json.loads(row.published_records)
 if row.revision!=req.revision:raise HTTPException(409,'The draft changed. Validate it again before publication.')
 expected=json.loads(row.validated_preview)
 if not expected:raise HTTPException(409,'Validate and review this plan before publishing.')
 review=preview(db,b,s,row)
 if review['classes']!=expected['classes']:raise HTTPException(409,'Calendar availability changed. Validate and review the new slots before publishing.')
 payload=PlanInput.model_validate(json.loads(row.payload));ids=[];work_ids=[]
 if payload.draft.classes and len(payload.settings.meetingDetails)<3:raise HTTPException(400,'Enter a meeting link or classroom before publishing.')
 for item in review['classes']:
  result=S.create_series(db,b,S.SeriesInput(topic=item['title'],starts_at=item['startsAt'],ends_at=item['endsAt'],meeting_details=payload.settings.meetingDetails,trainer_id=s['user'].id,lesson_ids=[item['lessonId']],objectives=item['objectives'],agenda=item['agenda'],reason='Trainer published a reviewed V9 teaching plan'),s,True,commit=False)
  ids.append(result['sessions'][0]['id'])
 for index,activity in enumerate(payload.draft.activities):
  spec={**expected['activities'][index],'sessionId':ids[activity.afterClass] if activity.afterClass is not None else ''}
  if W.date(spec['dueAt'])<=W.now():raise HTTPException(409,'A reviewed deadline has passed. Validate a fresh schedule before publishing.')
  W.validate_spec(db,s,spec,True);w=W.create_draft(db,s,spec);W.publish_draft(db,s,w,w.revision,'Trainer published a reviewed V9 teaching plan');work_ids.append(w.id)
 result={'planId':row.id,'sessions':ids,'workIds':work_ids};row.state='published';row.revision+=1;row.published_records=W.jdump(result);row.updated_at=W.now()
 if ids:W.notify(db,W.enabled_students(db,b),'teaching-plan:'+row.id,{'kind':'classes_scheduled','title':payload.draft.title,'batchId':b.id,'sessionIds':ids,'message':'New classes in '+b.name})
 O.event(db,b.organization_id,s['user'],'teaching_plan.published',row.id,'Published reviewed linked classes and activities',result);db.commit();return result

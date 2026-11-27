"""Batch-pinned syllabus links for classes and versioned practical work."""
import json
from fastapi import APIRouter,Depends,HTTPException
from sqlalchemy.orm import Session
from database import get_db
from access_v3 import progress_for
import models as M
import trainer_portal as T
import organization_portal as A
import batch_authority as B
import batch_scheduling as S
import work_v6 as W
router=APIRouter()

def curriculum_rows(b):
    return [{'courseId':c['id'],'courseTitle':c['title'],'moduleId':m['id'],'moduleTitle':m['title'],'lessonId':l['id'],'lessonTitle':l['title']} for c in T.batch_courses(b) for m in c['modules'] for l in m['lessons']]

def validate_links(db,s,spec):
    """Validate real parent relationships and never allow cross-batch class links."""
    if not any(spec.get(k) for k in ('courseId','moduleId','lessonId','sessionId')):return
    if not spec['batchIds']:raise HTTPException(400,'Choose a batch before linking curriculum or a class.')
    for bid in spec['batchIds']:
        b=W.batch_scope(db,s,bid,True);rows=curriculum_rows(b)
        for key in ('courseId','moduleId','lessonId'):
            if spec.get(key):rows=[r for r in rows if r[key]==spec[key]]
        if not rows:raise HTTPException(400,'Choose a track, module and lesson from the same curriculum branch in every selected batch.')
    if spec.get('sessionId'):
        if len(spec['batchIds'])!=1:raise HTTPException(400,'A linked class belongs to exactly one batch.')
        session=db.get(M.OrganizationSession,spec['sessionId'])
        if not session or session.organization_id!=s['org_id'] or session.batch_id!=spec['batchIds'][0]:raise HTTPException(400,'Choose a class from the selected batch.')
        if session.status=='canceled':raise HTTPException(400,'Choose a class that has not been canceled.')
        detail=db.get(M.BatchSessionDetails,session.id)
        if detail and detail.lesson_id:
            ids=S.details(db,session).get('lessonIds',[detail.lesson_id])
            matching=[r for r in curriculum_rows(db.get(M.OrganizationBatch,session.batch_id)) if r['lessonId'] in ids]
            if not any(all(not spec.get(k) or spec[k]==row[k] for k in ('courseId','moduleId','lessonId')) for row in matching):raise HTTPException(400,'The work curriculum must match the linked class lesson.')

def link_view(db,b,spec,student_id=None):
    row=next((r for r in curriculum_rows(b) if all(not spec.get(k) or spec[k]==r[k] for k in ('courseId','moduleId','lessonId'))),None) if spec.get('lessonId') else None
    session=db.get(M.OrganizationSession,spec.get('sessionId')) if spec.get('sessionId') else None
    if session and student_id:
        from organization_access import eligible_for_session
        enrollment=db.query(M.OrganizationBatchEnrollment).filter_by(batch_id=b.id,student_id=student_id).first()
        if not enrollment or not eligible_for_session(db,enrollment,session) or enrollment.status!='enrolled' and session.status!='completed':session=None
    return {'curriculumLink':row,'linkedClass':A.session_view(db,session) if session and session.batch_id==b.id else None}

def planner(db,b,s,student=False):
    from organization_access import eligible_for_session
    W.initialize(db,s)
    sessions=db.query(M.OrganizationSession).filter_by(batch_id=b.id).order_by(M.OrganizationSession.starts_at).all()
    if student:
        enrollment=db.query(M.OrganizationBatchEnrollment).filter_by(batch_id=b.id,student_id=s['user'].id).first()
        sessions=[r for r in sessions if eligible_for_session(db,enrollment,r) and (enrollment.status=='enrolled' or r.status=='completed')]
        works=[]
        for a in W.visible_assignments(db,s):
            if a.batch_id!=b.id:continue
            w=db.get(M.WorkItem,a.work_id);spec=W.version(db,w,a.version)
            # Future releases and private drafts must not become syllabus spoilers.
            if w.state not in ('published','closed','archived') or W.date(spec.get('opensAt')) and W.date(spec['opensAt'])>W.now():continue
            view=W.assignment_view(db,s,a)
            works.append({'id':a.id,'workId':w.id,'title':spec['title'],'type':spec['type'],'state':view['state'],'dueAt':view['effectiveDueAt'],'lessonId':spec.get('lessonId',''),'moduleId':spec.get('moduleId',''),'courseId':spec.get('courseId',''),'sessionId':spec.get('sessionId','')})
    else:
        works=[]
        for w in db.query(M.WorkItem).filter_by(organization_id=b.organization_id):
            spec=W.version(db,w)
            if b.id not in spec.get('batchIds',[]):continue
            if not (B.allowed(db,b,s['user'].id,'work.create') or B.allowed(db,b,s['user'].id,'work.review')):continue
            if w.state=='draft' and w.owner_id!=s['user'].id:continue
            works.append({'id':w.id,'title':spec['title'],'type':spec['type'],'state':w.state,'dueAt':spec.get('dueAt'),'lessonId':spec.get('lessonId',''),'moduleId':spec.get('moduleId',''),'courseId':spec.get('courseId',''),'sessionId':spec.get('sessionId','')})
    classes=[S.details(db,r) for r in sessions]
    completed=set(progress_for(db,s['user'].id)['completedLessons']) if student else set()
    rows=[{**row,'completed':row['lessonId'] in completed,'classes':[r for r in classes if row['lessonId'] in r.get('lessonIds',[r['lessonId']])],'work':[w for w in works if w['lessonId']==row['lessonId'] or not w['lessonId'] and w['moduleId']==row['moduleId']]} for row in curriculum_rows(b)]
    return {'batchId':b.id,'timezone':b.timezone,'rows':rows,'classes':classes,'work':works,'permissions':[] if student else B.permissions_for(db,b,s['user'].id)}

@router.get('/api/trainer/batches/{bid}/syllabus')
def trainer_syllabus(bid:str,s=Depends(W.scope),db:Session=Depends(get_db)):
    W.teacher(s);return planner(db,T.assigned(db,s,bid,'batch.read'),s)

@router.get('/api/learning-work/batches/{bid}/syllabus')
def student_syllabus(bid:str,s=Depends(W.scope),db:Session=Depends(get_db)):
    if s['role']!='student':raise HTTPException(403,'Student access is required.')
    return planner(db,T.student_batch(db,s['user'],bid),s,True)

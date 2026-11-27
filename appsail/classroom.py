"""Excalidraw teaching boards: private preparation, batch presentation and saved notes."""
import json,uuid
from datetime import datetime,timedelta
from typing import Optional,Literal
from fastapi import APIRouter,Depends,HTTPException
from pydantic import BaseModel,Field
from sqlalchemy.orm import Session
from database import get_db
import models as M
import batch_authority as B
import trainer_portal as T
import organization_portal as A
import work_v6 as W
from organization_access import eligible_for_session
router=APIRouter()
EMPTY={'elements':[],'appState':{},'files':{}}

def teacher(s):W.teacher(s)
def validate_metadata(db,s,bid,lesson,sid):
    if not bid:
        if lesson or sid:raise HTTPException(400,'Choose a batch before linking a lesson or class.')
        return
    b=T.assigned(db,s,bid,'lesson.prepare')
    if b.status in ('completed','canceled'):raise HTTPException(409,'Choose an active batch for a teaching board.')
    if lesson and lesson not in T.requirements(b):raise HTTPException(400,'Choose a lesson from this batch syllabus.')
    if sid:
        session=db.get(M.OrganizationSession,sid)
        if not session or session.batch_id!=bid or session.organization_id!=s['org_id'] or session.status=='canceled':raise HTTPException(400,'Choose an available class in this batch.')
        meta=db.get(M.BatchSessionDetails,sid)
        if meta and meta.lesson_id and lesson!=meta.lesson_id:raise HTTPException(400,'The board lesson must match its class.')

def student_can_read(db,s,row):
    if row.state not in ('live','ended') or not row.batch_id:return False
    try:b=T.student_batch(db,s['user'],row.batch_id)
    except HTTPException:return False
    enrollment=db.query(M.OrganizationBatchEnrollment).filter_by(batch_id=b.id,student_id=s['user'].id).first()
    if enrollment.status!='enrolled':
        from types import SimpleNamespace
        point=SimpleNamespace(starts_at=row.updated_at,ends_at=row.updated_at+timedelta(microseconds=1))
        if row.state=='live' or not eligible_for_session(db,enrollment,point):return False
    if row.session_id:
        session=db.get(M.OrganizationSession,row.session_id);e=db.query(M.OrganizationBatchEnrollment).filter_by(batch_id=b.id,student_id=s['user'].id).first()
        if not session or not eligible_for_session(db,e,session) or e.status!='enrolled' and session.status!='completed':return False
    return True

def access(db,s,board_id,write=False):
    row=db.get(M.ClassroomBoard,board_id)
    if not row or row.organization_id not in s['org_ids']:raise HTTPException(404,'Classroom board not found.')
    if row.state=='personal':
        if row.owner_id!=s['user'].id:raise HTTPException(404,'Personal drawing not found.')
        return row
    if s['role']=='student':
        if write or not student_can_read(db,s,row):raise HTTPException(404,'Classroom board not found.')
        return row
    if s['role']=='admin':
        if write or not row.batch_id or row.state=='draft':raise HTTPException(404,'Classroom board not found.')
        return row
    teacher(s)
    allowed=not row.batch_id and row.owner_id==s['user'].id or row.batch_id and B.allowed(db,db.get(M.OrganizationBatch,row.batch_id),s['user'].id,'batch.read') and (row.owner_id==s['user'].id or row.state!='draft')
    if not allowed:raise HTTPException(404,'Classroom board not found.')
    if write:
        if row.owner_id!=s['user'].id:raise HTTPException(403,'Only the board owner can edit it. Duplicate the board to prepare your own copy.')
        if row.batch_id:
            b=T.assigned(db,s,row.batch_id,'lesson.prepare')
            if b.status in ('completed','canceled'):raise HTTPException(409,'This batch is closed. Its boards are retained as notes.')
        if row.session_id and db.get(M.OrganizationSession,row.session_id).status=='canceled':raise HTTPException(409,'This class is canceled. Its saved board remains available as notes.')
        if row.state=='ended':raise HTTPException(409,'These class notes are finalized. Duplicate the board to continue teaching.')
    return row

def view(db,row,s,detail=False):
    batch=db.get(M.OrganizationBatch,row.batch_id) if row.batch_id else None
    session=db.get(M.OrganizationSession,row.session_id) if row.session_id else None
    available=not batch or batch.status not in ('completed','canceled') and (not session or session.status!='canceled')
    can_edit=s['role']=='trainer' and row.owner_id==s['user'].id and row.state!='ended' and available and (not batch or batch.status not in ('completed','canceled') and B.allowed(db,batch,s['user'].id,'lesson.prepare'))
    is_personal=row.state=='personal'
    if is_personal:can_edit=row.owner_id==s['user'].id
    result={'id':row.id,'title':row.title,'batchId':row.batch_id,'batchName':batch.name if batch else 'Personal drawing studio' if is_personal else 'Private teaching desk','sessionId':row.session_id,'classTopic':session.topic if session else None,'lessonId':row.lesson_id,'ownerName':db.get(M.User,row.owner_id).name,'state':row.state,'isLive':row.state=='live' and available,'revision':row.revision,'updatedAt':A.iso(row.updated_at),'canEdit':bool(can_edit),'timezone':batch.timezone if batch else 'Asia/Kolkata'}
    from syllabus_delivery import curriculum_rows
    topic=next((r for r in curriculum_rows(batch) if r['lessonId']==row.lesson_id),None) if batch and row.lesson_id else None
    result.update(curriculumLink=topic,meetingDetails=session.meeting_details if session else None,canDuplicate=s['role']=='trainer',canManage=s['role']=='trainer' and row.owner_id==s['user'].id)
    result.update(organizationId=row.organization_id,isOwner=row.owner_id==s['user'].id,ownerCanEdit=bool(can_edit and row.owner_id==s['user'].id))
    result['personal']=is_personal
    if is_personal:result.update(canManage=True,canDuplicate=True)
    if not is_personal and row.state=='live':
        from classroom_plus import room_permission
        room=db.get(M.ClassroomRoom,row.id);result['collaborationEnabled']=bool(room and room.enabled and available)
        if room_permission(db,s,row):result['canEdit']=True
    if detail:result['scene']=json.loads(row.scene)
    return result

class BoardInput(BaseModel):
    title:str=Field(min_length=2,max_length=200)
    batchId:Optional[str]=None
    lessonId:Optional[str]=None
    sessionId:Optional[str]=None
    revision:Optional[int]=None
class SceneInput(BaseModel):
    revision:int
    scene:dict
class StateInput(BaseModel):revision:int;state:Literal['live','ended'];reason:str=Field(min_length=5,max_length=1000)

def clean_scene(scene):
    if set(scene)-{'elements','appState','files'}:raise HTTPException(400,'Use an Excalidraw scene with elements, appState and files.')
    elements=scene.get('elements',[]);files=scene.get('files',{});state=scene.get('appState',{})
    if not isinstance(elements,list) or len(elements)>4000 or any(not isinstance(e,dict) or not isinstance(e.get('id'),str) or e.get('type') not in ('rectangle','diamond','ellipse','line','arrow','freedraw','text','image','frame','magicframe','selection') for e in elements):raise HTTPException(400,'Use supported drawing elements; a board supports up to 4,000 elements.')
    ids=[e['id'] for e in elements]
    if len(set(ids))!=len(ids):raise HTTPException(400,'Drawing element IDs must be unique.')
    if not isinstance(files,dict) or len(files)>60 or not isinstance(state,dict):raise HTTPException(400,'Invalid drawing files or settings.')
    for element in elements:
        link=element.get('link')
        if link and (not isinstance(link,str) or not link.startswith(('https://','http://'))):raise HTTPException(400,'Drawing links must use HTTP or HTTPS.')
    for key,file in files.items():
        if not isinstance(file,dict) or file.get('id')!=key or file.get('mimeType') not in ('image/png','image/jpeg','image/webp','image/gif') or not isinstance(file.get('dataURL'),str) or not file['dataURL'].startswith('data:'+file['mimeType']+';base64,'):raise HTTPException(400,'Use embedded PNG, JPEG, WebP or GIF images in teaching boards.')
    cleaned={'elements':elements,'appState':{k:v for k,v in state.items() if k in ('viewBackgroundColor','gridSize','gridStep','gridModeEnabled')},'files':files}
    try:serialized=json.dumps(cleaned,allow_nan=False)
    except (ValueError,TypeError):raise HTTPException(400,'Drawing coordinates and settings must contain valid JSON numbers.')
    if len(serialized.encode())>8*1024*1024:raise HTTPException(413,'The drawing is above the 8 MB board limit. Export a copy and reduce the image size.')
    W.secret_check(serialized)
    return serialized

@router.get('/api/trainer/classroom')
def trainer_boards(s=Depends(W.scope),db:Session=Depends(get_db)):
    teacher(s);batches=B.batches(db,s['org_ids'],s['user'].id)
    rows=[]
    for r in db.query(M.ClassroomBoard).filter_by(organization_id=s['org_id']).filter(M.ClassroomBoard.state!='personal').order_by(M.ClassroomBoard.updated_at.desc()):
        try:access(db,s,r.id)
        except HTTPException:continue
        rows.append(view(db,r,s))
    return {'boards':rows,'batches':[{**T.batch_view(db,b),'curriculum':T.snapshot(b),'canPrepare':B.allowed(db,b,s['user'].id,'lesson.prepare'),'sessions':[A.session_view(db,c) for c in db.query(M.OrganizationSession).filter_by(batch_id=b.id).order_by(M.OrganizationSession.starts_at)]} for b in batches]}

@router.post('/api/trainer/classroom')
def create_board(req:BoardInput,s=Depends(W.scope),db:Session=Depends(get_db)):
    teacher(s)
    if len(req.title.strip())<2:raise HTTPException(400,'Enter a board title.')
    W.org_lock(db,s['org_id']);validate_metadata(db,s,req.batchId,req.lessonId,req.sessionId)
    row=M.ClassroomBoard(id=str(uuid.uuid4()),organization_id=s['org_id'],owner_id=s['user'].id,title=req.title.strip(),batch_id=req.batchId or None,lesson_id=req.lessonId or None,session_id=req.sessionId or None,scene=json.dumps(EMPTY));db.add(row)
    A.event(db,row.organization_id,s['user'],'classroom.board_created',row.id,changes={'batchId':row.batch_id,'lessonId':row.lesson_id,'sessionId':row.session_id});db.commit();return view(db,row,s,True)

@router.get('/api/trainer/classroom/{board_id}')
def trainer_board(board_id:str,s=Depends(W.scope),db:Session=Depends(get_db)):
    teacher(s);return view(db,access(db,s,board_id),s,True)

@router.put('/api/trainer/classroom/{board_id}/settings')
def settings(board_id:str,req:BoardInput,s=Depends(W.scope),db:Session=Depends(get_db)):
    teacher(s);row=access(db,s,board_id,True)
    if row.state!='draft':raise HTTPException(409,'Batch, topic and class links are fixed once a board is shared. Create another board to change its audience.')
    if len(req.title.strip())<2:raise HTTPException(400,'Enter a board title.')
    validate_metadata(db,s,req.batchId,req.lessonId,req.sessionId)
    A.revise(db,row,req.revision);row.title=req.title.strip();row.batch_id=req.batchId or None;row.lesson_id=req.lessonId or None;row.session_id=req.sessionId or None;row.updated_at=datetime.utcnow();db.commit();return view(db,row,s,True)

@router.put('/api/trainer/classroom/{board_id}/scene')
def save_scene(board_id:str,req:SceneInput,s=Depends(W.scope),db:Session=Depends(get_db)):
    teacher(s);row=access(db,s,board_id,True);serialized=clean_scene(req.scene)
    # Compare-and-swap protects two tabs editing the same board.
    count=db.query(M.ClassroomBoard).filter_by(id=row.id,revision=req.revision).update({'scene':serialized,'revision':M.ClassroomBoard.revision+1,'updated_at':datetime.utcnow()},synchronize_session=False)
    if count!=1:raise HTTPException(409,'This board changed in another tab. Export your drawing before reloading the latest version.')
    db.commit();db.refresh(row);return {'revision':row.revision,'updatedAt':A.iso(row.updated_at)}

@router.post('/api/trainer/classroom/{board_id}/state')
def board_state(board_id:str,req:StateInput,s=Depends(W.scope),db:Session=Depends(get_db)):
    teacher(s);row=access(db,s,board_id,True)
    if row.state==req.state:return view(db,row,s,True)
    if req.state=='live':
        if row.state!='draft' or not row.batch_id:raise HTTPException(400,'Link a draft board to a batch before presenting to students.')
        validate_metadata(db,s,row.batch_id,row.lesson_id,row.session_id)
    elif row.state!='live':raise HTTPException(400,'Start presenting before finalizing class notes.')
    A.revise(db,row,req.revision);row.state=req.state;row.updated_at=datetime.utcnow();A.event(db,row.organization_id,s['user'],'classroom.'+req.state,row.id,req.reason,{'batchId':row.batch_id});db.commit();return view(db,row,s,True)

@router.post('/api/trainer/classroom/{board_id}/duplicate')
def duplicate_board(board_id:str,s=Depends(W.scope),db:Session=Depends(get_db)):
    teacher(s);source=access(db,s,board_id)
    batch=db.get(M.OrganizationBatch,source.batch_id) if source.batch_id else None
    keep=bool(batch and batch.status not in ('completed','canceled') and B.allowed(db,batch,s['user'].id,'lesson.prepare'))
    session=db.get(M.OrganizationSession,source.session_id) if source.session_id else None
    row=M.ClassroomBoard(id=str(uuid.uuid4()),organization_id=s['org_id'],owner_id=s['user'].id,title=('Copy · '+source.title)[:200],batch_id=source.batch_id if keep else None,lesson_id=source.lesson_id if keep else None,session_id=source.session_id if keep and session and session.status!='canceled' else None,scene=source.scene)
    db.add(row);A.event(db,s['org_id'],s['user'],'classroom.board_duplicated',row.id,changes={'sourceBoardId':source.id});db.commit();return view(db,row,s,True)

@router.get('/api/learning-work/classroom')
def student_boards(s=Depends(W.scope),db:Session=Depends(get_db)):
    if s['role']!='student':raise HTTPException(403,'Student access is required.')
    rows=[view(db,r,s) for r in db.query(M.ClassroomBoard).filter(M.ClassroomBoard.organization_id.in_(s['org_ids'])).order_by(M.ClassroomBoard.updated_at.desc()) if student_can_read(db,s,r)]
    return {'boards':rows,'batches':[]}
@router.get('/api/learning-work/classroom/{board_id}')
def student_board(board_id:str,s=Depends(W.scope),db:Session=Depends(get_db)):
    if s['role']!='student':raise HTTPException(403,'Student access is required.')
    return view(db,access(db,s,board_id),s,True)

@router.get('/api/admin/classroom')
def admin_boards(s=Depends(A.require('batches.read')),db:Session=Depends(get_db)):
    scope={**s,'role':'admin','org_ids':[s['org_id']]}
    return {'boards':[view(db,r,scope) for r in db.query(M.ClassroomBoard).filter_by(organization_id=s['org_id']).filter(M.ClassroomBoard.batch_id.isnot(None),M.ClassroomBoard.state.in_(['live','ended'])).order_by(M.ClassroomBoard.updated_at.desc())],'batches':[]}
@router.get('/api/admin/classroom/{board_id}')
def admin_board(board_id:str,s=Depends(A.require('batches.read')),db:Session=Depends(get_db)):
    scope={**s,'role':'admin','org_ids':[s['org_id']]};return view(db,access(db,scope,board_id),scope,True)

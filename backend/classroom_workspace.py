"""Campus-native classroom organization, checkpoints, shape libraries and discussions."""
import json,uuid
from datetime import datetime
from typing import Optional
from fastapi import APIRouter,Depends,HTTPException
from pydantic import BaseModel,Field
from sqlalchemy.orm import Session
from database import get_db
import models as M
import classroom as C
import work_v6 as W
import organization_portal as A
import batch_authority as B
router=APIRouter()

def space(db,s):
    W.teacher(s)
    row=db.get(M.ClassroomPersonalSpace,(s['user'].id,s['org_id']))
    return row

def owner(db,s,bid,write=False):
    W.teacher(s);board=C.access(db,s,bid,write)
    if board.owner_id!=s['user'].id:raise HTTPException(403,'Only the board owner can access private checkpoints.')
    return board

def personal_view(row):
    return {'revision':row.revision if row else 0,'preferences':json.loads(row.preferences) if row else {'folders':[],'boards':{}},'library':json.loads(row.library) if row else []}

@router.get('/api/trainer/classroom-space')
def get_space(s=Depends(W.scope),db:Session=Depends(get_db)):return personal_view(space(db,s))
class SpaceInput(BaseModel):revision:int;preferences:Optional[dict]=None;library:Optional[list]=None
@router.put('/api/trainer/classroom-space')
def save_space(req:SpaceInput,s=Depends(W.scope),db:Session=Depends(get_db)):
    W.teacher(s);W.org_lock(db,s['org_id']);row=space(db,s)
    if req.preferences is None and req.library is None:raise HTTPException(400,'Choose a personal workspace change.')
    if row and row.revision!=req.revision or not row and req.revision:raise HTTPException(409,'Your workspace changed in another tab. Reload its folders and library first.')
    if not row:row=M.ClassroomPersonalSpace(user_id=s['user'].id,organization_id=s['org_id']);db.add(row)
    else:row.revision+=1
    if req.preferences is not None:
        value=req.preferences;folders=value.get('folders',[]);boards=value.get('boards',{})
        if set(value)-{'folders','boards'} or not isinstance(folders,list) or len(folders)>100 or any(not isinstance(f,str) or not f.strip() or len(f)>80 for f in folders) or len(set(folders))!=len(folders) or not isinstance(boards,dict) or len(boards)>10000:raise HTTPException(400,'Use distinct folder names of up to 80 characters.')
        previous=json.loads(row.preferences) if row.preferences else {'boards':{}}
        for bid,prefs in boards.items():
            if previous.get('boards',{}).get(bid)!=prefs:C.access(db,s,bid)
            if not isinstance(prefs,dict) or set(prefs)-{'folder','favorite','template'} or prefs.get('folder','') not in ['',*folders] or any(k in prefs and not isinstance(prefs[k],bool) for k in ('favorite','template')):raise HTTPException(400,'Choose an existing folder and valid board preferences.')
        row.preferences=json.dumps(value)
    if req.library is not None:
        if len(req.library)>150:raise HTTPException(400,'Your shape library supports up to 150 items.')
        ids=[]
        for item in req.library:
            if not isinstance(item,dict) or not isinstance(item.get('id'),str) or not isinstance(item.get('elements'),list) or any(e.get('type')=='image' for e in item['elements'] if isinstance(e,dict)):raise HTTPException(400,'Library items need an ID and shapes; keep image assets on boards.')
            C.clean_scene({'elements':item['elements'],'files':{},'appState':{}});ids.append(item['id'])
        if len(set(ids))!=len(ids):raise HTTPException(400,'Shape library IDs must be unique.')
        data=json.dumps(req.library)
        if len(data.encode())>2*1024*1024:raise HTTPException(413,'The shape library is above its 2 MB limit.')
        W.secret_check(data);row.library=data
    db.commit();return personal_view(row)

@router.get('/api/trainer/classroom/{bid}/checkpoints')
def checkpoints(bid:str,s=Depends(W.scope),db:Session=Depends(get_db)):
    owner(db,s,bid)
    return [{'id':r.id,'label':r.label,'createdAt':A.iso(r.created_at)} for r in db.query(M.ClassroomCheckpoint).filter_by(board_id=bid).order_by(M.ClassroomCheckpoint.created_at.desc())]
class CheckpointInput(BaseModel):revision:int;label:str=Field(min_length=2,max_length=120)
@router.post('/api/trainer/classroom/{bid}/checkpoints')
def create_checkpoint(bid:str,req:CheckpointInput,s=Depends(W.scope),db:Session=Depends(get_db)):
    W.org_lock(db,s['org_id']);b=owner(db,s,bid,True)
    if b.revision!=req.revision:raise HTTPException(409,'Save or reload the latest board before creating a checkpoint.')
    if len(req.label.strip())<2:raise HTTPException(400,'Give this checkpoint a name.')
    if db.query(M.ClassroomCheckpoint).filter_by(board_id=bid).count()>=100:raise HTTPException(409,'This board has 100 saved checkpoints. Duplicate it to begin another teaching series.')
    row=M.ClassroomCheckpoint(id=str(uuid.uuid4()),board_id=bid,actor_id=s['user'].id,label=req.label.strip(),scene=b.scene);db.add(row);A.event(db,b.organization_id,s['user'],'classroom.checkpoint_saved',row.id,changes={'boardId':bid});db.commit();return {'id':row.id,'label':row.label,'createdAt':A.iso(row.created_at)}
class RestoreInput(BaseModel):revision:int;reason:str=Field(min_length=5,max_length=1000)
@router.post('/api/trainer/classroom/{bid}/checkpoints/{cid}/restore')
def restore(bid:str,cid:str,req:RestoreInput,s=Depends(W.scope),db:Session=Depends(get_db)):
    W.org_lock(db,s['org_id']);b=owner(db,s,bid,True)
    if b.state!='draft':raise HTTPException(409,'Checkpoint restore is available only in private drafts. Duplicate shared notes first.')
    row=db.get(M.ClassroomCheckpoint,cid)
    if not row or row.board_id!=bid:raise HTTPException(404,'Checkpoint not found.')
    if db.query(M.ClassroomCheckpoint).filter_by(board_id=bid).count()>=100:raise HTTPException(409,'This board has 100 saved checkpoints. Duplicate it to continue safely.')
    A.revise(db,b,req.revision)
    db.add(M.ClassroomCheckpoint(id=str(uuid.uuid4()),board_id=bid,actor_id=s['user'].id,label='Before restore · '+row.label[:95],scene=b.scene))
    b.scene=row.scene;b.updated_at=datetime.utcnow();A.event(db,b.organization_id,s['user'],'classroom.checkpoint_restored',cid,req.reason,{'boardId':bid});db.commit();return C.view(db,b,s,True)

class CommentInput(BaseModel):body:str=Field(min_length=2,max_length=4000);parentId:Optional[str]=None
class ResolveInput(BaseModel):revision:int;resolved:bool

def can_comment(db,s,b):
    if s['role']=='admin':return False
    if not b.batch_id:return s['role']=='trainer' and b.owner_id==s['user'].id
    batch=db.get(M.OrganizationBatch,b.batch_id)
    if batch.status in ('completed','canceled'):return False
    if s['role']=='student':return bool(db.query(M.OrganizationBatchEnrollment).filter_by(batch_id=batch.id,student_id=s['user'].id,status='enrolled').first())
    return B.allowed(db,batch,s['user'].id,'batch.read')

def discussion(db,s,bid):
    b=C.access(db,s,bid);rows=db.query(M.ClassroomComment).filter_by(board_id=bid).order_by(M.ClassroomComment.created_at).all()
    return {'canComment':can_comment(db,s,b),'canResolve':s['role']=='trainer' and b.owner_id==s['user'].id and can_comment(db,s,b),'comments':[{'id':r.id,'body':r.body,'parentId':r.parent_id,'authorName':db.get(M.User,r.author_id).name,'mine':r.author_id==s['user'].id,'resolved':r.resolved,'revision':r.revision,'createdAt':A.iso(r.created_at)} for r in rows]}

def register_discussion(prefix,dependency):
    def get(bid:str,s=Depends(dependency),db:Session=Depends(get_db)):
        if prefix=='admin':s={**s,'role':'admin','org_ids':[s['org_id']]}
        return discussion(db,s,bid)
    def post(bid:str,req:CommentInput,s=Depends(dependency),db:Session=Depends(get_db)):
        b=C.access(db,s,bid)
        if not can_comment(db,s,b):raise HTTPException(403,'This discussion is read-only for your current batch access.')
        body=req.body.strip()
        if len(body)<2:raise HTTPException(400,'Write a question or comment.')
        W.secret_check(body)
        if req.parentId:
            parent=db.get(M.ClassroomComment,req.parentId)
            if not parent or parent.board_id!=bid or parent.parent_id:raise HTTPException(400,'Reply to a top-level question in this board.')
        if db.query(M.ClassroomComment).filter_by(board_id=bid).count()>=2000:raise HTTPException(409,'This discussion is full. Continue on another board.')
        row=M.ClassroomComment(id=str(uuid.uuid4()),board_id=bid,author_id=s['user'].id,body=body,parent_id=req.parentId);db.add(row);db.commit();return discussion(db,s,bid)
    router.add_api_route('/api/'+prefix+'/classroom/{bid}/comments',get,methods=['GET'],name=prefix+'_classroom_comments')
    if prefix!='admin':router.add_api_route('/api/'+prefix+'/classroom/{bid}/comments',post,methods=['POST'],name=prefix+'_classroom_comment_add')
register_discussion('trainer',W.scope)
register_discussion('learning-work',W.scope)
register_discussion('admin',A.require('batches.read'))

@router.post('/api/trainer/classroom/{bid}/comments/{cid}/resolve')
def resolve(bid:str,cid:str,req:ResolveInput,s=Depends(W.scope),db:Session=Depends(get_db)):
    b=owner(db,s,bid)
    if not can_comment(db,s,b):raise HTTPException(403,'This discussion is read-only.')
    row=db.get(M.ClassroomComment,cid)
    if not row or row.board_id!=bid or row.parent_id:raise HTTPException(404,'Question not found.')
    A.revise(db,row,req.revision);row.resolved=req.resolved;db.commit();return discussion(db,s,bid)

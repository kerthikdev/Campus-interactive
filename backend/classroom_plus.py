"""Native personal canvases and opt-in, batch-authorized collaborative drawing."""
import json,uuid,math
from datetime import datetime,timedelta
from typing import Optional
from fastapi import APIRouter,Depends,HTTPException,Request,Query
from pydantic import BaseModel,Field
from sqlalchemy.orm import Session
from database import get_db
from auth import get_current_user,oauth2_scheme
import models as M
import classroom as C
import classroom_workspace as CW
import work_v6 as W
import trainer_portal as T
import organization_portal as A
import batch_authority as B
router=APIRouter(prefix='/api/classroom-plus',tags=['Classroom studio'])

def scope(request:Request,user=Depends(get_current_user),db:Session=Depends(get_db),token=Depends(oauth2_scheme)):
    if user.role=='admin':
        s=A.require('batches.read')(request,user,db,token);return {**s,'role':'admin','org_ids':[s['org_id']]}
    return W.scope(request,user,db,token)

def personal(db,s,bid):
    row=C.access(db,s,bid)
    if row.state!='personal' or row.owner_id!=s['user'].id:raise HTTPException(404,'Personal drawing not found.')
    return row

class PersonalInput(BaseModel):
    title:str=Field(min_length=2,max_length=200)
    organizationId:Optional[str]=None
    revision:Optional[int]=None

@router.get('/personal-boards')
def personal_list(s=Depends(scope),db:Session=Depends(get_db)):
    rows=db.query(M.ClassroomBoard).filter(M.ClassroomBoard.owner_id==s['user'].id,M.ClassroomBoard.organization_id.in_(s['org_ids']),M.ClassroomBoard.state=='personal').order_by(M.ClassroomBoard.updated_at.desc()).all()
    return {'boards':[C.view(db,r,s) for r in rows],'organizations':[{'id':oid,'name':db.get(M.Organization,oid).name} for oid in s['org_ids']]}

@router.post('/personal-boards')
def create_personal(req:PersonalInput,s=Depends(scope),db:Session=Depends(get_db)):
    org=req.organizationId or (s['org_ids'][0] if len(s['org_ids'])==1 else None)
    if org not in s['org_ids']:raise HTTPException(400,'Choose one of your enabled organizations.')
    if len(req.title.strip())<2:raise HTTPException(400,'Enter a drawing title.')
    row=M.ClassroomBoard(id=uuid.uuid4().hex,organization_id=org,owner_id=s['user'].id,state='personal',title=req.title.strip(),scene=json.dumps(C.EMPTY));db.add(row);db.commit();return C.view(db,row,s,True)

@router.get('/personal-boards/{bid}')
def personal_detail(bid:str,s=Depends(scope),db:Session=Depends(get_db)):return C.view(db,personal(db,s,bid),s,True)

@router.put('/personal-boards/{bid}/settings')
def personal_settings(bid:str,req:PersonalInput,s=Depends(scope),db:Session=Depends(get_db)):
    row=personal(db,s,bid)
    if len(req.title.strip())<2:raise HTTPException(400,'Enter a drawing title.')
    A.revise(db,row,req.revision);row.title=req.title.strip();row.updated_at=datetime.utcnow();db.commit();return C.view(db,row,s,True)

@router.put('/personal-boards/{bid}/scene')
def personal_scene(bid:str,req:C.SceneInput,s=Depends(scope),db:Session=Depends(get_db)):
    row=personal(db,s,bid);data=C.clean_scene(req.scene)
    changed=db.query(M.ClassroomBoard).filter_by(id=bid,owner_id=s['user'].id,revision=req.revision).update({'scene':data,'revision':M.ClassroomBoard.revision+1,'updated_at':datetime.utcnow()},synchronize_session=False)
    if changed!=1:raise HTTPException(409,'Your drawing changed in another tab. Export it before reloading.')
    db.commit();db.refresh(row);return {'revision':row.revision,'updatedAt':A.iso(row.updated_at)}

@router.post('/boards/{bid}/private-copy')
def private_copy(bid:str,s=Depends(scope),db:Session=Depends(get_db)):
    original=C.access(db,s,bid)
    row=M.ClassroomBoard(id=uuid.uuid4().hex,organization_id=original.organization_id,owner_id=s['user'].id,state='personal',title=('My copy · '+original.title)[:200],scene=original.scene)
    db.add(row);db.commit();return C.view(db,row,s,True)

@router.post('/personal-boards/{bid}/duplicate')
def duplicate_personal(bid:str,s=Depends(scope),db:Session=Depends(get_db)):
    personal(db,s,bid);return private_copy(bid,s,db)

@router.get('/personal-boards/{bid}/checkpoints')
def personal_history(bid:str,s=Depends(scope),db:Session=Depends(get_db)):
    personal(db,s,bid)
    return [{'id':r.id,'label':r.label,'createdAt':A.iso(r.created_at)} for r in db.query(M.ClassroomCheckpoint).filter_by(board_id=bid).order_by(M.ClassroomCheckpoint.created_at.desc())]

@router.post('/personal-boards/{bid}/checkpoints')
def personal_checkpoint(bid:str,req:CW.CheckpointInput,s=Depends(scope),db:Session=Depends(get_db)):
    row=personal(db,s,bid)
    if row.revision!=req.revision:raise HTTPException(409,'Save your current drawing before creating a checkpoint.')
    if db.query(M.ClassroomCheckpoint).filter_by(board_id=bid).count()>=100:raise HTTPException(409,'This drawing already has 100 checkpoints. Duplicate it to continue.')
    snapshot=M.ClassroomCheckpoint(id=uuid.uuid4().hex,board_id=bid,actor_id=s['user'].id,label=req.label,scene=row.scene);db.add(snapshot);db.commit();return {'id':snapshot.id}

@router.post('/personal-boards/{bid}/checkpoints/{cid}/restore')
def personal_restore(bid:str,cid:str,req:CW.RestoreInput,s=Depends(scope),db:Session=Depends(get_db)):
    row=personal(db,s,bid);snapshot=db.get(M.ClassroomCheckpoint,cid)
    if not snapshot or snapshot.board_id!=bid:raise HTTPException(404,'Checkpoint not found.')
    if db.query(M.ClassroomCheckpoint).filter_by(board_id=bid).count()>=100:raise HTTPException(409,'Duplicate this drawing before adding more checkpoints.')
    A.revise(db,row,req.revision);db.add(M.ClassroomCheckpoint(id=uuid.uuid4().hex,board_id=bid,actor_id=s['user'].id,label='Before restore · '+snapshot.label[:95],scene=row.scene));row.scene=snapshot.scene;row.updated_at=datetime.utcnow();db.commit();return C.view(db,row,s,True)

def room_permission(db,s,board):
    room=db.get(M.ClassroomRoom,board.id)
    if not room or not room.enabled or board.state!='live' or not board.batch_id or s['role']=='admin':return False
    batch=db.get(M.OrganizationBatch,board.batch_id)
    if batch.status in ('completed','canceled') or board.session_id and db.get(M.OrganizationSession,board.session_id).status=='canceled':return False
    if board.owner_id==s['user'].id:return B.allowed(db,batch,s['user'].id,'lesson.prepare')
    if s['user'].id not in W.load(room.editor_ids,[]):return False
    if s['role']=='trainer':return B.allowed(db,batch,s['user'].id,'lesson.prepare')
    return bool(db.query(M.OrganizationBatchEnrollment).filter_by(batch_id=batch.id,student_id=s['user'].id,status='enrolled').first() and C.student_can_read(db,s,board))

def candidates(db,s,board):
    if not board.batch_id:return []
    result=[]
    for member in db.query(M.OrganizationMembership).filter_by(organization_id=board.organization_id,enabled=True):
        user=db.get(M.User,member.user_id)
        if not user or not user.is_active or user.id==board.owner_id or user.role not in ('trainer','student') or member.role!=user.role:continue
        other={'user':user,'role':user.role,'org_ids':[board.organization_id]}
        if user.role=='student':
            user.learning_organization_ids=[board.organization_id]
            if not db.query(M.OrganizationBatchEnrollment).filter_by(batch_id=board.batch_id,student_id=user.id,status='enrolled').first() or not C.student_can_read(db,other,board):continue
        elif not B.allowed(db,db.get(M.OrganizationBatch,board.batch_id),user.id,'lesson.prepare'):continue
        result.append({'id':user.id,'name':user.name,'role':user.role})
    return result

@router.get('/boards/{bid}/room')
def room_state(bid:str,since:int=Query(default=-1,ge=-1),include_members:bool=False,s=Depends(scope),db:Session=Depends(get_db)):
    board=C.access(db,s,bid);room=db.get(M.ClassroomRoom,bid);owner=board.owner_id==s['user'].id
    batch=db.get(M.OrganizationBatch,board.batch_id) if board.batch_id else None
    session=db.get(M.OrganizationSession,board.session_id) if board.session_id else None
    available=bool(batch and batch.status not in ('completed','canceled') and (not session or session.status!='canceled'))
    enabled=bool(room and room.enabled and board.state=='live' and available)
    live=[]
    if enabled:
        for p in db.query(M.ClassroomPresence).filter_by(board_id=bid).filter(M.ClassroomPresence.seen_at>datetime.utcnow()-timedelta(seconds=15)):
            user=db.get(M.User,p.user_id)
            # Recheck each peer's current access before disclosing presence.
            try:
                peer={'user':user,'role':user.role,'org_ids':[board.organization_id]}
                if user.role=='student':user.learning_organization_ids=[board.organization_id]
                member=db.query(M.OrganizationMembership).filter_by(organization_id=board.organization_id,user_id=user.id,role=user.role,enabled=True).first()
                if not user.is_active or not member:continue
                C.access(db,peer,bid)
            except (HTTPException,AttributeError):continue
            live.append({'id':p.client_id,'userId':p.user_id,'name':user.name,'pointer':W.load(p.pointer),'viewport':W.load(p.viewport),'isOwner':user.id==board.owner_id})
    return {'enabled':enabled,'available':available,'boardState':board.state,'revision':room.revision if room else 0,'boardRevision':board.revision,'scene':W.load(board.scene) if since!=board.revision else None,'canManage':owner and s['role']=='trainer' and board.state=='live' and available,'canEdit':room_permission(db,s,board),'editorIds':W.load(room.editor_ids,[]) if owner and room else [],'candidates':candidates(db,s,board) if include_members and owner and s['role']=='trainer' and board.state=='live' else [],'participants':live}

class RoomInput(BaseModel):
    revision:int
    enabled:bool
    editorIds:list[str]=Field(default_factory=list,max_length=100)

@router.put('/boards/{bid}/room')
def configure_room(bid:str,req:RoomInput,s=Depends(scope),db:Session=Depends(get_db)):
    W.teacher(s);board=C.access(db,s,bid,True)
    if board.owner_id!=s['user'].id or board.state!='live':raise HTTPException(403,'Only the owner of a live batch board can manage collaboration.')
    W.org_lock(db,board.organization_id);db.refresh(board);row=db.get(M.ClassroomRoom,bid)
    if row and row.revision!=req.revision or not row and req.revision:raise HTTPException(409,'Collaboration settings changed. Reload before saving.')
    allowed={p['id'] for p in candidates(db,s,board)}
    if not set(req.editorIds).issubset(allowed):raise HTTPException(400,'Choose current eligible members of this board’s batch.')
    if not row:row=M.ClassroomRoom(board_id=bid,enabled=req.enabled,editor_ids='[]',revision=1);db.add(row)
    else:row.revision+=1
    row.enabled=req.enabled;row.editor_ids=json.dumps(sorted(set(req.editorIds)));A.event(db,board.organization_id,s['user'],'classroom.collaboration_changed',bid,changes={'enabled':req.enabled,'editorIds':sorted(set(req.editorIds))});db.commit();return room_state(bid,since=-1,include_members=True,s=s,db=db)

class PresenceInput(BaseModel):
    clientId:str=Field(pattern=r'^[a-zA-Z0-9_-]{8,80}$')
    pointer:dict=Field(default_factory=dict)
    viewport:dict=Field(default_factory=dict)

@router.post('/boards/{bid}/presence')
def presence(bid:str,req:PresenceInput,s=Depends(scope),db:Session=Depends(get_db)):
    board=C.access(db,s,bid);room=db.get(M.ClassroomRoom,bid)
    if not room or not room.enabled or board.state!='live':return {'active':False}
    for value in [req.pointer,req.viewport]:
        if len(json.dumps(value))>600:raise HTTPException(400,'Presence payload is too large.')
        for key,num in value.items():
            if key=='tool':
                if num not in ('pointer','laser'):raise HTTPException(400,'Invalid pointer tool.')
            elif key not in ('x','y','scrollX','scrollY','zoom') or not isinstance(num,(int,float)) or not math.isfinite(num) or abs(num)>1e8:raise HTTPException(400,'Invalid presence coordinates.')
    key=(bid,s['user'].id,req.clientId);row=db.get(M.ClassroomPresence,key)
    if not row:row=M.ClassroomPresence(board_id=bid,user_id=s['user'].id,client_id=req.clientId);db.add(row)
    row.pointer=json.dumps(req.pointer);row.viewport=json.dumps(req.viewport);row.seen_at=datetime.utcnow()
    db.query(M.ClassroomPresence).filter(M.ClassroomPresence.board_id==bid,M.ClassroomPresence.seen_at<datetime.utcnow()-timedelta(minutes=2)).delete(synchronize_session=False)
    db.commit();return {'active':True}

def merge_scene(previous,incoming,owner=False,update_settings=False):
    # Element version + nonce follows Excalidraw's deterministic conflict rule.
    elements={e['id']:e for e in previous['elements']}
    for e in incoming['elements']:
        for key in ('version','versionNonce'):
            if key in e and (type(e[key]) is not int or not 0<=e[key]<=2**53):raise HTTPException(400,'Invalid drawing element version.')
        old=elements.get(e['id'])
        if old is None or e.get('version',1)>old.get('version',1) or e.get('version',1)==old.get('version',1) and e.get('versionNonce',0)<old.get('versionNonce',0):elements[e['id']]=e
    ordered=list(elements.values())
    if all(isinstance(e.get('index'),str) for e in ordered):ordered.sort(key=lambda e:(e['index'],e['id']))
    return {'elements':ordered,'files':{**previous['files'],**incoming['files']},'appState':incoming['appState'] if owner and update_settings else previous['appState']}

@router.put('/boards/{bid}/scene')
def collaborate(bid:str,req:C.SceneInput,s=Depends(scope),db:Session=Depends(get_db)):
    incoming=W.load(C.clean_scene(req.scene))
    for _ in range(4):
        board=C.access(db,s,bid)
        if not room_permission(db,s,board):raise HTTPException(403,'Editing access has ended or was not granted for this board.')
        merged=merge_scene(W.load(board.scene),incoming,board.owner_id==s['user'].id,req.revision==board.revision);data=C.clean_scene(merged)
        if data==board.scene:return {'revision':board.revision,'updatedAt':A.iso(board.updated_at),'scene':merged}
        changed=db.query(M.ClassroomBoard).filter_by(id=bid,revision=board.revision,state='live').update({'scene':data,'revision':M.ClassroomBoard.revision+1,'updated_at':datetime.utcnow()},synchronize_session=False)
        if changed:
            db.commit();db.refresh(board);return {'revision':board.revision,'updatedAt':A.iso(board.updated_at),'scene':merged}
        db.rollback()
    raise HTTPException(409,'The board is busy. Your changes remain in this tab; retry saving.')

@router.get('/space')
def own_space(organization_id:Optional[str]=None,s=Depends(scope),db:Session=Depends(get_db)):
    org=organization_id or (s['org_ids'][0] if len(s['org_ids'])==1 else None)
    if org not in s['org_ids']:raise HTTPException(400,'Choose an enabled organization for your drawing library.')
    return CW.personal_view(db.get(M.ClassroomPersonalSpace,(s['user'].id,org)))

@router.put('/space')
def save_own_space(req:CW.SpaceInput,organization_id:Optional[str]=None,s=Depends(scope),db:Session=Depends(get_db)):
    org=organization_id or (s['org_ids'][0] if len(s['org_ids'])==1 else None)
    if org not in s['org_ids']:raise HTTPException(400,'Choose an enabled organization for your drawing library.')
    W.org_lock(db,org);row=db.get(M.ClassroomPersonalSpace,(s['user'].id,org))
    if row and row.revision!=req.revision or not row and req.revision:raise HTTPException(409,'Your folders or library changed. Reload before saving.')
    if req.preferences is None and req.library is None:raise HTTPException(400,'Choose folders or a shape library to save.')
    if not row:row=M.ClassroomPersonalSpace(user_id=s['user'].id,organization_id=org);db.add(row)
    else:row.revision+=1
    if req.preferences is not None:
        value=req.preferences;folders=value.get('folders',[]);boards=value.get('boards',{})
        if set(value)-{'folders','boards'} or not isinstance(folders,list) or len(folders)>100 or any(not isinstance(f,str) or not f.strip() or len(f)>80 for f in folders) or len(set(folders))!=len(folders) or not isinstance(boards,dict) or len(boards)>10000:raise HTTPException(400,'Use distinct folder names of up to 80 characters.')
        previous=W.load(row.preferences or '{}')
        for bid,prefs in boards.items():
            if previous.get('boards',{}).get(bid)!=prefs:C.access(db,s,bid)
            if not isinstance(prefs,dict) or set(prefs)-{'folder','favorite','template'} or prefs.get('folder','') not in ['']+folders or any(type(prefs[k]) is not bool for k in ('favorite','template') if k in prefs):raise HTTPException(400,'Use valid board folders, favorites and templates.')
        row.preferences=json.dumps(value)
    if req.library is not None:
        if len(req.library)>150:raise HTTPException(400,'Save at most 150 reusable shape collections.')
        ids=[]
        for item in req.library:
            if not isinstance(item,dict) or not isinstance(item.get('id'),str) or not isinstance(item.get('elements'),list):raise HTTPException(400,'Import a valid Excalidraw shape library.')
            C.clean_scene({'elements':item['elements'],'appState':{},'files':{}});ids.append(item['id'])
        if len(set(ids))!=len(ids):raise HTTPException(400,'Shape collection IDs must be unique.')
        data=json.dumps(req.library)
        if len(data.encode())>2*1024*1024:raise HTTPException(413,'The shape library is above 2 MB.')
        W.secret_check(data);row.library=data
    db.commit();return CW.personal_view(row)

class SnapshotInput(BaseModel):
    revision:int
    expiresHours:int=Field(default=168,ge=1,le=168)

@router.get('/boards/{bid}/public-snapshots')
def public_snapshots(bid:str,s=Depends(scope),db:Session=Depends(get_db)):
    board=C.access(db,s,bid)
    if board.owner_id!=s['user'].id:raise HTTPException(403,'Only the owner can manage public snapshots.')
    return [{'id':r.id,'createdAt':A.iso(r.created_at),'expiresAt':A.iso(r.expires_at),'revoked':r.revoked} for r in db.query(M.ClassroomPublicSnapshot).filter_by(board_id=bid,owner_id=s['user'].id).order_by(M.ClassroomPublicSnapshot.created_at.desc())]

@router.post('/boards/{bid}/public-snapshots')
def create_snapshot(bid:str,req:SnapshotInput,s=Depends(scope),db:Session=Depends(get_db)):
    import secrets,hashlib
    board=C.access(db,s,bid)
    if board.owner_id!=s['user'].id:raise HTTPException(403,'Only the owner can publish a snapshot.')
    if board.revision!=req.revision:raise HTTPException(409,'Save and reload the drawing before publishing a snapshot.')
    if db.query(M.ClassroomPublicSnapshot).filter_by(board_id=bid,revoked=False).filter(M.ClassroomPublicSnapshot.expires_at>datetime.utcnow()).count()>=5:raise HTTPException(409,'Revoke an existing link before publishing more snapshots.')
    token=secrets.token_urlsafe(32);scene=C.clean_scene(W.load(board.scene))
    row=M.ClassroomPublicSnapshot(id=uuid.uuid4().hex,token_hash=hashlib.sha256(token.encode()).hexdigest(),board_id=bid,owner_id=s['user'].id,title=board.title,scene=scene,expires_at=datetime.utcnow()+timedelta(hours=req.expiresHours));db.add(row)
    A.event(db,board.organization_id,s['user'],'classroom.snapshot_published',row.id,changes={'boardId':bid,'expiresAt':A.iso(row.expires_at)});db.commit();return {'id':row.id,'token':token,'expiresAt':A.iso(row.expires_at)}

@router.delete('/boards/{bid}/public-snapshots/{sid}')
def revoke_snapshot(bid:str,sid:str,s=Depends(scope),db:Session=Depends(get_db)):
    board=C.access(db,s,bid);row=db.get(M.ClassroomPublicSnapshot,sid)
    if board.owner_id!=s['user'].id or not row or row.board_id!=bid or row.owner_id!=s['user'].id:raise HTTPException(404,'Snapshot not found.')
    row.revoked=True;db.commit();return {'revoked':True}

class PublicView(BaseModel):token:str=Field(min_length=30,max_length=100,pattern=r'^[a-zA-Z0-9_-]+$')
@router.post('/public-view')
def public_view(req:PublicView,db:Session=Depends(get_db)):
    import hashlib
    row=db.query(M.ClassroomPublicSnapshot).filter_by(token_hash=hashlib.sha256(req.token.encode()).hexdigest(),revoked=False).filter(M.ClassroomPublicSnapshot.expires_at>datetime.utcnow()).first()
    if not row:raise HTTPException(404,'This shared drawing is unavailable or has expired.')
    board=db.get(M.ClassroomBoard,row.board_id);owner=db.get(M.User,row.owner_id);org=db.get(M.Organization,board.organization_id) if board else None
    if not board or not owner or not owner.is_active or not org or org.access!='enabled' or not db.query(M.OrganizationMembership).filter_by(user_id=owner.id,organization_id=org.id,role=owner.role,enabled=True).first():raise HTTPException(404,'This shared drawing is unavailable.')
    return {'title':row.title,'scene':W.load(row.scene),'expiresAt':A.iso(row.expires_at),'readOnly':True}

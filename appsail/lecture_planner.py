"""Batch lecture history and upcoming plans; independent of attendance."""
import uuid
from datetime import date,datetime
from zoneinfo import ZoneInfo
from typing import Optional,Literal
from fastapi import APIRouter,Depends,HTTPException
from pydantic import BaseModel,Field,ConfigDict
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from database import get_db
import models as M
import trainer_portal as T
router=APIRouter(prefix='/api/trainer/batches',tags=['Lecture planner'])
class LectureInput(BaseModel):
    model_config=ConfigDict(extra='forbid',str_strip_whitespace=True)
    number:int=Field(ge=1,le=1000)
    title:str=Field(min_length=2,max_length=250)
    status:Literal['upcoming','completed']='upcoming'
    taughtOn:Optional[date]=None
    notes:str=Field(default='',max_length=4000)
    revision:Optional[int]=Field(default=None,ge=1)
class LectureBatch(BaseModel):
    lectures:list[LectureInput]=Field(min_length=1,max_length=50)
def view(row):return {'id':row.id,'number':row.number,'title':row.title,'status':row.status,'taughtOn':row.taught_on,'notes':row.notes,'revision':row.revision}
def writable(db,s,bid):
    b=T.assigned(db,s,bid,'lesson.prepare')
    if b.status in ('completed','canceled'):raise HTTPException(409,'This batch is closed. Its lecture history is read-only.')
    return b
def values(req,batch):
    if req.status=='completed' and req.taughtOn and req.taughtOn>datetime.now(ZoneInfo(batch.timezone)).date():raise HTTPException(400,'A completed lecture cannot have a future date.')
    return dict(number=req.number,title=req.title,status=req.status,taught_on=req.taughtOn.isoformat() if req.taughtOn else None,notes=req.notes)
def commit(db):
    try:db.commit()
    except IntegrityError:db.rollback();raise HTTPException(409,'That lecture number already exists. Refresh the planner.')
@router.get('/{bid}/lectures')
def lectures(bid:str,s=Depends(T.scope),db:Session=Depends(get_db)):
    T.assigned(db,s,bid)
    return {'lectures':[view(row) for row in db.query(M.BatchLecturePlan).filter_by(batch_id=bid).order_by(M.BatchLecturePlan.number).limit(1000)]}
@router.post('/{bid}/lectures')
def create(bid:str,req:LectureInput,s=Depends(T.scope),db:Session=Depends(get_db)):
    b=writable(db,s,bid);row=M.BatchLecturePlan(id=str(uuid.uuid4()),batch_id=bid,updated_by=s['user'].id,**values(req,b));db.add(row);commit(db);return view(row)
@router.post('/{bid}/lectures/bulk')
def create_many(bid:str,req:LectureBatch,s=Depends(T.scope),db:Session=Depends(get_db)):
    b=writable(db,s,bid);rows=[M.BatchLecturePlan(id=str(uuid.uuid4()),batch_id=bid,updated_by=s['user'].id,**values(item,b)) for item in req.lectures]
    db.add_all(rows);commit(db);return {'lectures':[view(row) for row in rows]}
@router.put('/{bid}/lectures/{lid}')
def update(bid:str,lid:str,req:LectureInput,s=Depends(T.scope),db:Session=Depends(get_db)):
    b=writable(db,s,bid)
    row=db.query(M.BatchLecturePlan).filter_by(id=lid,batch_id=bid).first()
    if not row:raise HTTPException(404,'Lecture not found.')
    changed=db.query(M.BatchLecturePlan).filter_by(id=lid,batch_id=bid,revision=req.revision).update({**values(req,b),'revision':M.BatchLecturePlan.revision+1,'updated_by':s['user'].id,'updated_at':datetime.utcnow()},synchronize_session=False)
    if changed!=1:db.rollback();raise HTTPException(409,'This lecture changed. Refresh before saving.')
    commit(db);db.refresh(row);return view(row)

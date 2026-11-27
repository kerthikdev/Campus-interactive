"""Shared database-backed failure budget; no passwords or raw emails stored here."""
import hashlib
from datetime import datetime,timedelta
from fastapi import HTTPException
from sqlalchemy.exc import IntegrityError
import models

def budget(db,email):
    key=hashlib.sha256(email.encode()).hexdigest();now=datetime.utcnow()
    row=db.get(models.LoginAttempt,key)
    if not row:
        row=models.LoginAttempt(identity_hash=key,failures=0,window_started=now);db.add(row)
        try:db.commit()
        except IntegrityError:db.rollback();row=db.get(models.LoginAttempt,key)
    if row.locked_until and row.locked_until>now:raise HTTPException(429,'Too many sign-in attempts. Try again in five minutes.',headers={'Retry-After':str(max(1,int((row.locked_until-now).total_seconds())))})
    if (now-row.window_started).total_seconds()>=900 or row.locked_until:
        row.failures=0;row.locked_until=None;row.window_started=now;db.commit()
    return row

def failed(db,row,limit=8):
    db.query(models.LoginAttempt).filter_by(identity_hash=row.identity_hash).update({'failures':models.LoginAttempt.failures+1},synchronize_session=False);db.refresh(row)
    if row.failures>=limit:row.locked_until=datetime.utcnow()+timedelta(minutes=5)
    db.commit()

def successful(db,row):
    row.failures=0;row.locked_until=None;row.window_started=datetime.utcnow();db.commit()

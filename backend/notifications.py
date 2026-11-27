"""Account inbox over existing authorized records; audit history is never modified."""
import base64
import json
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from pydantic import BaseModel
from sqlalchemy import and_, or_
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from auth import get_current_user, oauth2_scheme
from database import get_db
import models as M
import work_v6 as W
import organization_portal as A
import management_portal as G

router = APIRouter(prefix='/api/notifications', tags=['Account notifications'])
ADMIN_EVENTS = {
    'invitation.accepted': 'Organization invitation accepted',
    'batch.trainer_join_requested': 'Trainer batch request needs review',
    'batch.trainer_request_reopened': 'Trainer batch request reopened',
    'batch.enrollment_requested': 'Student enrollment needs review',
    'batch.enrollment_request_reopened': 'Student enrollment request reopened',
    'batch.enrollment_connected': 'Student joined a batch',
    'batch.trainer_assigned': 'Batch teaching team updated',
    'batch.trainer_assignment_ended': 'Trainer assignment ended',
    'attendance.finalized': 'Class attendance finalized',
}
MANAGEMENT_EVENTS = {
    'organization.created': 'Organization created',
    'organization.access_changed': 'Organization access changed',
    'admin.membership_changed': 'Organization admin access changed',
    'admin.primary_transferred': 'Primary organization admin changed',
    'subscription.lifecycle_updated': 'Subscription lifecycle updated',
    'management.access_changed': 'Management access changed',
}

def scope(request: Request, user=Depends(get_current_user), db: Session=Depends(get_db), token=Depends(oauth2_scheme)):
    if db.get(M.ManagementMember, user.id):
        G.require('customers.read')(request, user, token, db)
        return {'user': user, 'role': 'management', 'audit': 'audit.read' in G.PERMISSIONS.get(db.get(M.ManagementMember, user.id).role, set())}
    if user.role == 'admin':
        return {**A.require('people.read')(request, user, db, token), 'role': 'admin'}
    return W.scope(request, user, db, token)

def source(db, s):
    if s['role'] == 'management':
        q = db.query(M.ManagementAudit).filter(M.ManagementAudit.action.in_(MANAGEMENT_EVENTS), M.ManagementAudit.result == 'success')
        if not s['audit']: q = q.filter(False)
        return M.ManagementAudit, q, 'management'
    if s['role'] == 'admin':
        return M.OrganizationActivity, db.query(M.OrganizationActivity).filter(M.OrganizationActivity.organization_id == s['org_id'], M.OrganizationActivity.action.in_(ADMIN_EVENTS), M.OrganizationActivity.result == 'success'), 'organization'
    return M.WorkNotification, db.query(M.WorkNotification).filter_by(user_id=s['user'].id), 'work'

def visible(db, s, row, prefix):
    if prefix != 'work': return True
    payload = W.load(row.payload)
    if payload.get('kind')=='classes_scheduled': return W.class_notification_visible(db,s,payload)
    # Cache authorization once per request, rather than scanning all assignments
    # again for every badge/inbox record. Match recipient() review permissions.
    if '_notification_assignments' not in s:
        allowed = set()
        for a in W.visible_assignments(db, s):
            if s['role'] == 'trainer' and not W.B.allowed(db, db.get(M.OrganizationBatch, a.batch_id), s['user'].id, 'work.review') and not (a.reviewer_delegated and a.reviewer_id == s['user'].id): continue
            allowed.add(a.id)
        s['_notification_assignments'] = allowed
        s['_notification_work'] = {}
    aid, wid = payload.get('assignmentId'), payload.get('workId')
    if isinstance(aid, str) and aid: return aid in s['_notification_assignments']
    if not isinstance(wid, str) or not wid: return False
    if wid not in s['_notification_work']:
        try:
            W.item(db, s, wid)
            s['_notification_work'][wid] = True
        except HTTPException: s['_notification_work'][wid] = False
    return s['_notification_work'][wid]

def encode(row):
    return base64.urlsafe_b64encode(json.dumps([row.created_at.isoformat(), row.id]).encode()).decode()

def decode(cursor):
    try:
        at, uid = json.loads(base64.b64decode(cursor, altchars=b'-_', validate=True))
        at = datetime.fromisoformat(at)
        if at.tzinfo or not isinstance(uid, str) or not 1 <= len(uid) <= 100: raise ValueError()
        return at, uid
    except (ValueError, TypeError, KeyError):
        raise HTTPException(400, 'Invalid notification page. Refresh the inbox.')

def rows(db, s, before=None, through=None, unread_only=False):
    model, query, prefix = source(db, s)
    if unread_only:
        if prefix == 'work': query = query.filter(M.WorkNotification.is_read == False)
        else:
            query = query.outerjoin(M.NotificationReceipt, and_(M.NotificationReceipt.user_id == s['user'].id, M.NotificationReceipt.source_id == prefix + ':' + model.id)).filter(M.NotificationReceipt.user_id.is_(None))
    if through: query = query.filter(model.created_at <= through)
    if before:
        at, uid = decode(before)
        query = query.filter(or_(model.created_at < at, and_(model.created_at == at, model.id < uid)))
    # Fetch in bounded chunks, including when some records are no longer visible.
    while True:
        chunk = query.order_by(model.created_at.desc(), model.id.desc()).limit(100).all()
        for row in chunk:
            if visible(db, s, row, prefix): yield row, prefix
        if len(chunk) < 100: return
        last = chunk[-1]
        query = query.filter(or_(model.created_at < last.created_at, and_(model.created_at == last.created_at, model.id < last.id)))

def is_read(db, s, row, prefix):
    if prefix == 'work': return row.is_read
    return db.get(M.NotificationReceipt, (s['user'].id, prefix + ':' + row.id)) is not None

def view(db, s, row, prefix):
    if prefix == 'work':
        p = W.load(row.payload)
        from urllib.parse import urlencode
        params = {'batch':p['batchId']} if p.get('kind')=='classes_scheduled' else {'assignment': p['assignmentId']} if p.get('assignmentId') else {'item': p['workId']}
        if s['role'] == 'trainer': params['organization'] = s['org_id']
        href = ('/calendar' if p.get('kind')=='classes_scheduled' else '/trainer/work' if s['role'] == 'trainer' else '/work') + '?' + urlencode(params)
        title, message, kind = p.get('title', 'Work update'), p.get('message', ''), p.get('kind', 'work')
    else:
        title = (ADMIN_EVENTS if prefix == 'organization' else MANAGEMENT_EVENTS)[row.action]
        org = db.get(M.Organization, row.organization_id) if row.organization_id else None
        message = org.name if org else 'Platform management'
        kind = row.action
        href = '/admin/activity?organization=' + s['org_id'] if prefix == 'organization' else '/management/audit'
    return {'id': prefix + ':' + row.id, 'title': title, 'message': message, 'kind': kind, 'href': href, 'isRead': is_read(db, s, row, prefix), 'createdAt': W.iso(row.created_at)}

@router.get('/summary')
def summary(s=Depends(scope), db: Session=Depends(get_db)):
    return {'unread': sum(not is_read(db, s, row, prefix) for row, prefix in rows(db, s, unread_only=True))}

@router.get('')
def inbox(cursor: str=Query(default=None, max_length=400), limit: int=Query(default=20, ge=1, le=50), unread_only: bool=False, s=Depends(scope), db: Session=Depends(get_db)):
    output = []
    for row, prefix in rows(db, s, cursor, unread_only=unread_only):
        if unread_only and is_read(db, s, row, prefix): continue
        output.append((row, prefix))
        if len(output) > limit: break
    page = output[:limit]
    return {'items': [view(db, s, row, prefix) for row, prefix in page], 'nextCursor': encode(page[-1][0]) if len(output) > limit else None, 'asOf': W.iso(datetime.utcnow())}

def mark(db, s, row, prefix):
    if prefix == 'work':
        row.is_read = True
    elif not is_read(db, s, row, prefix):
        try:
            with db.begin_nested():
                db.add(M.NotificationReceipt(user_id=s['user'].id, source_id=prefix + ':' + row.id))
                db.flush()
        except IntegrityError: pass  # Another device marked the same event read.

class ReadAll(BaseModel):
    through: datetime

@router.post('/read-all')
def read_all(req: ReadAll, s=Depends(scope), db: Session=Depends(get_db)):
    from datetime import timezone
    through = req.through.astimezone(timezone.utc).replace(tzinfo=None) if req.through.tzinfo else req.through
    if through > datetime.utcnow(): raise HTTPException(400, 'Refresh the inbox before marking updates read.')
    for row, prefix in rows(db, s, through=through, unread_only=True): mark(db, s, row, prefix)
    db.commit()
    return {'read': True}

@router.post('/{nid}/read')
def read(nid: str, s=Depends(scope), db: Session=Depends(get_db)):
    model, query, prefix = source(db, s)
    row = query.filter(model.id == nid.removeprefix(prefix + ':')).first() if nid.startswith(prefix + ':') else None
    if not row or not visible(db, s, row, prefix): raise HTTPException(404, 'Notification not found.')
    mark(db, s, row, prefix)
    db.commit()
    return {'read': True}

"""Platform control center. Organization-owned records, explicit RBAC and MFA."""
import base64
import calendar
import hashlib
import hmac
import json
import os
import secrets
import struct
import time
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError
from urllib.parse import quote
from cryptography.fernet import Fernet
from fastapi import APIRouter, Depends, HTTPException, Response, Request
from pydantic import BaseModel, Field
from sqlalchemy.exc import IntegrityError
from sqlalchemy import or_
from sqlalchemy.orm import Session
from auth import get_current_user, oauth2_scheme, create_access_token, SECRET_KEY, ALGORITHM
from database import get_db
from jose import jwt, JWTError
from organization_access import claim_seat
import models
from runtime_config import local_mfa_skipped

router=APIRouter(prefix='/api/management')
PERMISSIONS={
 'owner':{'customers.read','customers.write','admins.write','access.write','billing.read','billing.write','usage.read','audit.read','team.write','settings.read','export'},
 'operations':{'customers.read','customers.write','admins.write','access.write','usage.read','audit.read','settings.read','export'},
 'billing':{'customers.read','billing.read','billing.write','usage.read','audit.read','settings.read'},
 'support':{'customers.read','usage.read','settings.read'},
 'analyst':{'customers.read','usage.read','settings.read'},
}

def iso(value): return value.isoformat()+'Z' if value else None

def audit(db,actor,action,target,org_id=None,reason='Operation completed',changes=None,result='success'):
    db.add(models.ManagementAudit(id=str(uuid.uuid4()),actor_id=actor.id if actor else None,organization_id=org_id,action=action,result=result,target_id=target,reason=reason,changes=json.dumps(changes or {})))

def management_identity(user=Depends(get_current_user),db:Session=Depends(get_db)):
    member=db.get(models.ManagementMember,user.id)
    if not member or not member.enabled: raise HTTPException(403,'Platform management access is required.')
    return user

def require(permission):
    def check(request:Request,user=Depends(management_identity),token=Depends(oauth2_scheme),db:Session=Depends(get_db)):
        member=db.get(models.ManagementMember,user.id)
        try: claims=jwt.decode(token,SECRET_KEY,algorithms=[ALGORITHM])
        except JWTError: raise HTTPException(401,'Sign in again.')
        if not local_mfa_skipped(request) and (not member.mfa_enabled or claims.get('management_mfa')!=member.session_epoch):
            raise HTTPException(403,'Management MFA verification is required.')
        if permission not in PERMISSIONS.get(member.role,set()): raise HTTPException(403,'Your management role does not permit this operation.')
        refresh_subscription_lifecycle(db)
        return user
    return check

def refresh_subscription_lifecycle(db):
    now=datetime.utcnow();changed=False
    for sub in db.query(models.OrganizationSubscription).filter(models.OrganizationSubscription.period_end<=now):
        status='canceled' if sub.scheduled_cancel else 'expired' if sub.status=='trialing' else None
        if status and sub.status!=status:
            before=sub.status;sub.status=status;sub.scheduled_cancel=False
            db.query(models.Organization).filter_by(id=sub.organization_id).update({'revision':models.Organization.revision+1},synchronize_session=False)
            audit(db,None,'subscription.lifecycle_updated',sub.organization_id,sub.organization_id,'System: evaluated a due trial/cancellation',{'before':before,'after':status})
            changed=True
    if changed:db.commit()

def cipher():
    configured=os.getenv('MANAGEMENT_ENCRYPTION_KEY')
    if configured: return Fernet(configured.encode())
    folder=Path(os.getenv('MANAGEMENT_PRIVATE_DIR',str(Path(__file__).resolve().parent/'management_private')))
    folder.mkdir(parents=True,exist_ok=True,mode=0o700);folder.chmod(0o700)
    path=folder/'mfa.key'
    try:
        fd=os.open(str(path),os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600)
        with os.fdopen(fd,'wb') as stream: stream.write(Fernet.generate_key())
    except FileExistsError: pass
    return Fernet(path.read_bytes())

def totp(secret,step):
    key=base64.b32decode(secret+'='*((8-len(secret)%8)%8))
    digest=hmac.new(key,struct.pack('>Q',step),hashlib.sha1).digest();offset=digest[-1]&15
    return str((struct.unpack('>I',digest[offset:offset+4])[0]&0x7fffffff)%1000000).zfill(6)

class MfaCode(BaseModel): code:str=Field(pattern=r'^\d{6}$')

@router.get('/mfa/status')
def mfa_status(request:Request,user=Depends(management_identity),db:Session=Depends(get_db),token=Depends(oauth2_scheme)):
    member=db.get(models.ManagementMember,user.id)
    claims=jwt.decode(token,SECRET_KEY,algorithms=[ALGORITHM])
    skipped=local_mfa_skipped(request)
    return {'enrolled':member.mfa_enabled,'verified':skipped or member.mfa_enabled and claims.get('management_mfa')==member.session_epoch,'skipped':skipped,'role':member.role,'permissions':sorted(PERMISSIONS[member.role])}

@router.post('/mfa/setup')
def mfa_setup(user=Depends(management_identity),db:Session=Depends(get_db)):
    member=db.get(models.ManagementMember,user.id)
    if member.mfa_enabled: raise HTTPException(409,'MFA is already enrolled. Verify your current authenticator code.')
    if not member.mfa_secret:
        secret=base64.b32encode(secrets.token_bytes(20)).decode().rstrip('=')
        member.mfa_secret=cipher().encrypt(secret.encode()).decode();db.commit()
    secret=cipher().decrypt(member.mfa_secret.encode()).decode()
    return {'secret':secret,'uri':f'otpauth://totp/{quote("OrivianCampus Management:"+user.email)}?secret={secret}&issuer=OrivianCampus%20Management&digits=6&period=30'}

@router.post('/mfa/verify')
def mfa_verify(req:MfaCode,user=Depends(management_identity),db:Session=Depends(get_db)):
    member=db.get(models.ManagementMember,user.id);now=datetime.utcnow()
    if member.locked_until and member.locked_until>now: raise HTTPException(429,'Too many attempts. Try again in five minutes.')
    if not member.mfa_secret: raise HTTPException(400,'Set up an authenticator first.')
    secret=cipher().decrypt(member.mfa_secret.encode()).decode()
    step=int(time.time()//30)
    match=next((candidate for candidate in (step-1,step,step+1) if candidate>member.last_totp_step and hmac.compare_digest(totp(secret,candidate),req.code)),None)
    if match is None:
        member.failed_mfa+=1
        if member.failed_mfa>=5: member.locked_until=now+timedelta(minutes=5);member.failed_mfa=0
        db.commit();raise HTTPException(400,'Invalid or already-used authenticator code.')
    updated=db.query(models.ManagementMember).filter_by(user_id=user.id,last_totp_step=member.last_totp_step).update({'last_totp_step':match,'mfa_enabled':True,'failed_mfa':0,'locked_until':None},synchronize_session=False)
    if not updated:db.rollback();raise HTTPException(409,'Code already used. Wait for the next authenticator code.')
    audit(db,user,'management.mfa_verified',user.id);db.commit()
    return {'access_token':create_access_token({'sub':user.id,'role':user.role,'management_mfa':member.session_epoch},expires_delta=timedelta(hours=8))}

def plan_view(plan):
    return {'id':plan.id,'name':plan.name,'version':plan.version,'interval':plan.interval,'currency':plan.currency,'priceMinor':plan.price_minor,'adminLimit':plan.admin_limit,'trainerLimit':plan.trainer_limit,'studentLimit':plan.student_limit,'trialDays':plan.trial_days}

def invoice_view(row):
    balance=row.total_minor-row.paid_minor
    return {'id':row.id,'number':row.number,'organizationId':row.organization_id,'currency':row.currency,'lines':json.loads(row.lines),'totalMinor':row.total_minor,'paidMinor':row.paid_minor,'balanceMinor':balance,'status':'paid' if balance==0 else 'overdue' if row.due_at<datetime.utcnow() else 'open','issuedAt':iso(row.issued_at),'dueAt':iso(row.due_at),'planSnapshot':json.loads(row.plan_snapshot)}

def subscription_view(db,sub):
    return {'organizationId':sub.organization_id,'plan':plan_view(db.get(models.PlanVersion,sub.plan_id)),'status':sub.status,'startsAt':iso(sub.starts_at),'periodEnd':iso(sub.period_end),'trialEnd':iso(sub.trial_end),'scheduledCancel':sub.scheduled_cancel}

def usage(db,org_id):
    counts={role:db.query(models.OrganizationMembership).filter_by(organization_id=org_id,role=role,enabled=True).count() for role in ('admin','trainer','student')}
    sub=db.get(models.OrganizationSubscription,org_id);plan=db.get(models.PlanVersion,sub.plan_id) if sub else None
    return {role:{'used':counts[role],'limit':getattr(plan,role+'_limit') if plan else 0} for role in counts}

def organization_view(db,org,billing=False):
    sub=db.get(models.OrganizationSubscription,org.id)
    primary=db.query(models.OrganizationMembership).filter_by(organization_id=org.id,role='admin',is_primary=True).first()
    person=db.get(models.User,primary.user_id) if primary else None
    result={'id':org.id,'name':org.name,'contactName':org.contact_name,'contactEmail':org.contact_email,'country':org.country,'timezone':org.timezone,'access':org.access,'accessReason':org.access_reason,'revision':org.revision,'createdAt':iso(org.created_at),'primaryAdmin':{'name':person.name,'email':person.email} if person else None,'subscription':subscription_view(db,sub) if sub else None,'usage':usage(db,org.id)}
    if billing:
        outstanding={}
        for invoice in db.query(models.ManagementInvoice).filter_by(organization_id=org.id):outstanding[invoice.currency]=outstanding.get(invoice.currency,0)+invoice.total_minor-invoice.paid_minor
        result.update({'balances':outstanding,'billingEmail':org.billing_email})
    return result

def get_org(db,org_id):
    org=db.get(models.Organization,org_id)
    if not org:raise HTTPException(404,'Organization not found.')
    return org

def email(value):
    value=value.strip().lower()
    if len(value)>255 or '@' not in value or value.endswith('@') or any(char.isspace() for char in value):raise HTTPException(400,'Enter a valid email address.')
    return value

def date_value(value):
    try:
        parsed=datetime.fromisoformat(value.replace('Z','+00:00'))
        return parsed.astimezone(timezone.utc).replace(tzinfo=None) if parsed.tzinfo else parsed
    except (ValueError,AttributeError):raise HTTPException(400,'Use a valid ISO date.')

def period_end(start,interval):
    year=start.year+(1 if interval=='yearly' else (start.month==12));month=start.month if interval=='yearly' else start.month%12+1
    return start.replace(year=year,month=month,day=min(start.day,calendar.monthrange(year,month)[1]))

class PlanInput(BaseModel):
    name:str=Field(min_length=2,max_length=120)
    interval:str=Field(pattern='^(monthly|yearly)$')
    currency:str=Field(pattern='^(INR|USD|EUR|GBP)$')
    price_minor:int=Field(ge=0,le=1000000000,strict=True)
    admin_limit:int=Field(ge=1,le=10000,strict=True)
    trainer_limit:int=Field(ge=1,le=100000,strict=True)
    student_limit:int=Field(ge=1,le=10000000,strict=True)
    trial_days:int=Field(ge=1,le=90,default=14,strict=True)

@router.get('/plans')
def plans(user=Depends(require('customers.read')),db:Session=Depends(get_db)):
    return [plan_view(row) for row in db.query(models.PlanVersion).order_by(models.PlanVersion.created_at.desc())]

@router.post('/plans')
def create_plan(req:PlanInput,user=Depends(require('billing.write')),db:Session=Depends(get_db)):
    name=req.name.strip()
    if len(name)<2:raise HTTPException(400,'Enter a plan name with at least two visible characters.')
    version=db.query(models.PlanVersion).filter_by(name=name).count()+1
    row=models.PlanVersion(id=str(uuid.uuid4()),name=name,version=version,interval=req.interval,currency=req.currency,price_minor=req.price_minor,admin_limit=req.admin_limit,trainer_limit=req.trainer_limit,student_limit=req.student_limit,trial_days=req.trial_days)
    db.add(row);audit(db,user,'plan.created',row.id,changes=plan_view(row))
    try:db.commit()
    except IntegrityError:db.rollback();raise HTTPException(409,'Another operator created this plan version. Refresh and try again.')
    return plan_view(row)

class OrganizationInput(BaseModel):
    name:str=Field(min_length=2,max_length=200)
    contact_name:str=Field(min_length=1,max_length=200)
    contact_email:str=Field(max_length=255)
    admin_email:str=Field(max_length=255)
    billing_email:str=Field(max_length=255)
    country:str=Field(min_length=2,max_length=80)
    timezone:str=Field(max_length=80)
    plan_id:str
    subscription_status:str=Field(pattern='^(trialing|active)$')
    internal_notes:str=Field(max_length=4000,default='')

def issue_admin(db,actor,org_id,recipient,primary=False):
    existing=db.query(models.User).filter_by(email=recipient).first()
    if existing and db.get(models.ManagementMember,existing.id):raise HTTPException(409,'Use a dedicated organization admin identity. Platform management accounts are separate.')
    if existing and existing.role!='admin':raise HTTPException(409,'This email belongs to a trainer/student identity. Use an organization admin email.')
    if existing and db.query(models.OrganizationMembership).filter_by(organization_id=org_id,user_id=existing.id).first():raise HTTPException(409,'This admin already belongs to the organization.')
    db.query(models.Organization).filter_by(id=org_id).update({'revision':models.Organization.revision+1},synchronize_session=False)
    pending=db.query(models.ReferralInvite).join(models.InvitationOrganization,models.InvitationOrganization.invite_id==models.ReferralInvite.id).filter(models.InvitationOrganization.organization_id==org_id,models.ReferralInvite.email==recipient,models.ReferralInvite.redeemed_by==None,models.ReferralInvite.revoked_at==None,models.ReferralInvite.expires_at>datetime.utcnow()).first()
    if pending:raise HTTPException(409,'An active invitation already exists for this email. Revoke it before issuing a replacement.')
    code='OC4-'+secrets.token_urlsafe(24)
    invite=models.ReferralInvite(id=str(uuid.uuid4()),code_hash=hashlib.sha256(code.encode()).hexdigest(),issuer_id=actor.id,target_role='admin',email=recipient,expires_at=datetime.utcnow()+timedelta(days=7))
    db.add(invite);db.flush()
    db.add(models.InvitationOrganization(invite_id=invite.id,organization_id=org_id,is_primary=primary))
    audit(db,actor,'admin.invited',invite.id,org_id,changes={'email':recipient,'primary':primary})
    return {'id':invite.id,'email':recipient,'role':'admin','existingAccount':bool(existing),'code':code,'expiresAt':iso(invite.expires_at)}

@router.post('/organizations')
def create_organization(req:OrganizationInput,user=Depends(require('customers.write')),db:Session=Depends(get_db)):
    plan=db.get(models.PlanVersion,req.plan_id)
    if not plan:raise HTTPException(400,'Select an existing plan version.')
    try:ZoneInfo(req.timezone)
    except (ZoneInfoNotFoundError,ValueError):raise HTTPException(400,'Select a valid IANA timezone.')
    recipient=email(req.admin_email)
    if len(req.name.strip())<2 or not req.contact_name.strip() or len(req.country.strip())<2:raise HTTPException(400,'Organization name, contact name and country must not be blank.')
    org=models.Organization(id=str(uuid.uuid4()),name=req.name.strip(),contact_name=req.contact_name.strip(),contact_email=email(req.contact_email),billing_email=email(req.billing_email),country=req.country.strip(),timezone=req.timezone,internal_notes=req.internal_notes,owner_id=user.id,revision=1,access='enabled')
    now=datetime.utcnow();db.add(org);db.flush()
    sub=models.OrganizationSubscription(organization_id=org.id,plan_id=plan.id,status=req.subscription_status,starts_at=now,period_end=now+timedelta(days=plan.trial_days) if req.subscription_status=='trialing' else period_end(now,plan.interval),trial_end=now+timedelta(days=plan.trial_days) if req.subscription_status=='trialing' else None)
    db.add(sub)
    invite=issue_admin(db,user,org.id,recipient,primary=True)
    audit(db,user,'organization.created',org.id,org.id,changes={'name':org.name,'planId':plan.id,'status':sub.status});db.commit()
    return {'organization':organization_view(db,org,True),'invitation':invite}

@router.get('/organizations')
def organizations(q:str='',access:str='',plan_id:str='',subscription_status:str='',sort:str='created_desc',page:int=1,page_size:int=20,user=Depends(require('customers.read')),db:Session=Depends(get_db)):
    if page<1 or not 1<=page_size<=100:raise HTTPException(400,'Invalid page size.')
    query=db.query(models.Organization)
    if q:
        matching_admins=db.query(models.OrganizationMembership.organization_id).join(models.User,models.User.id==models.OrganizationMembership.user_id).filter(models.OrganizationMembership.role=='admin',models.OrganizationMembership.is_primary==True,models.User.email.ilike('%'+q+'%'))
        query=query.filter(or_(models.Organization.name.ilike('%'+q+'%'),models.Organization.id.ilike('%'+q+'%'),models.Organization.contact_email.ilike('%'+q+'%'),models.Organization.id.in_(matching_admins)))
    if access:query=query.filter(models.Organization.access==access)
    if plan_id or subscription_status:
        query=query.join(models.OrganizationSubscription,models.OrganizationSubscription.organization_id==models.Organization.id)
        if plan_id:query=query.filter(models.OrganizationSubscription.plan_id==plan_id)
        if subscription_status:query=query.filter(models.OrganizationSubscription.status==subscription_status)
    orders={'created_desc':models.Organization.created_at.desc(),'created_asc':models.Organization.created_at.asc(),'name_asc':models.Organization.name.asc(),'name_desc':models.Organization.name.desc()}
    if sort not in orders:raise HTTPException(400,'Invalid sort order.')
    total=query.count();rows=query.order_by(orders[sort],models.Organization.id).offset((page-1)*page_size).limit(page_size).all()
    billing='billing.read' in PERMISSIONS[db.get(models.ManagementMember,user.id).role]
    return {'items':[organization_view(db,row,billing) for row in rows],'total':total,'page':page,'pageSize':page_size}

@router.get('/organizations/{org_id}')
def organization_detail(org_id:str,user=Depends(require('customers.read')),db:Session=Depends(get_db)):
    org=get_org(db,org_id);member=db.get(models.ManagementMember,user.id)
    data=organization_view(db,org,'billing.read' in PERMISSIONS[member.role]);data['internalNotes']=org.internal_notes;data['ownerId']=org.owner_id
    return data

class ReasonRevision(BaseModel):
    revision:int=Field(ge=1)
    reason:str=Field(min_length=5,max_length=1000)
class AccessInput(ReasonRevision):access:str=Field(pattern='^(enabled|suspended|archived)$')

def check_revision(db,org,revision):
    changed=db.query(models.Organization).filter_by(id=org.id,revision=revision).update({'revision':models.Organization.revision+1},synchronize_session=False)
    if changed!=1:db.rollback();raise HTTPException(409,'This organization changed. Refresh before saving.')

@router.post('/organizations/{org_id}/access')
def change_access(org_id:str,req:AccessInput,user=Depends(require('access.write')),db:Session=Depends(get_db)):
    org=get_org(db,org_id);before=org.access;check_revision(db,org,req.revision)
    org.access=req.access;org.access_reason=req.reason
    audit(db,user,'organization.access_changed',org_id,org_id,req.reason,{'before':before,'after':req.access});db.commit()
    return organization_view(db,org,'billing.read' in PERMISSIONS[db.get(models.ManagementMember,user.id).role])

class EditOrganization(ReasonRevision):
    name:str=Field(min_length=2,max_length=200)
    contact_name:str=Field(min_length=1,max_length=200)
    contact_email:str
    billing_email:str
    internal_notes:str=Field(max_length=4000,default='')

@router.patch('/organizations/{org_id}')
def edit_organization(org_id:str,req:EditOrganization,user=Depends(require('customers.write')),db:Session=Depends(get_db)):
    org=get_org(db,org_id)
    if len(req.name.strip())<2 or not req.contact_name.strip():raise HTTPException(400,'Organization and contact names must not be blank.')
    check_revision(db,org,req.revision)
    before={key:getattr(org,key) for key in ('name','contact_name','contact_email','billing_email','internal_notes')}
    for key in before:setattr(org,key,getattr(req,key).strip())
    org.contact_email=email(req.contact_email);org.billing_email=email(req.billing_email)
    audit(db,user,'organization.updated',org_id,org_id,req.reason,{'before':before,'after':{key:getattr(org,key) for key in before}});db.commit()
    return organization_view(db,org,'billing.read' in PERMISSIONS[db.get(models.ManagementMember,user.id).role])

class AdminInviteInput(BaseModel):email:str

@router.post('/organizations/{org_id}/admin-invitations')
def invite_admin(org_id:str,req:AdminInviteInput,user=Depends(require('admins.write')),db:Session=Depends(get_db)):
    org=get_org(db,org_id)
    if org.access=='archived':raise HTTPException(409,'Restore an archived organization before inviting admins.')
    invite=issue_admin(db,user,org_id,email(req.email));db.commit();return invite

def admin_records(db,org_id=None):
    query=db.query(models.OrganizationMembership).filter_by(role='admin')
    if org_id:query=query.filter_by(organization_id=org_id)
    members=[]
    for member in query:
        user=db.get(models.User,member.user_id);org=db.get(models.Organization,member.organization_id)
        members.append({'id':member.id,'organizationId':org.id,'organizationName':org.name,'userId':user.id,'name':user.name,'email':user.email,'enabled':member.enabled,'primary':member.is_primary,'createdAt':iso(member.created_at),'mfaStatus':'Enrolled' if db.get(models.OrganizationAdminSecurity,user.id) and db.get(models.OrganizationAdminSecurity,user.id).mfa_enabled else 'Enrollment required'})
    invitations=[]
    query=db.query(models.InvitationOrganization)
    if org_id:query=query.filter_by(organization_id=org_id)
    for link in query:
        invite=db.get(models.ReferralInvite,link.invite_id)
        if not invite or invite.target_role!='admin':continue
        state='accepted' if invite.redeemed_by else 'revoked' if invite.revoked_at else 'expired' if invite.expires_at<=datetime.utcnow() else 'invited'
        invitations.append({'id':invite.id,'organizationId':link.organization_id,'organizationName':db.get(models.Organization,link.organization_id).name,'email':invite.email,'status':state,'expiresAt':iso(invite.expires_at)})
    return {'members':members,'invitations':invitations}

@router.get('/admins')
def admins(organization_id:str='',user=Depends(require('customers.read')),db:Session=Depends(get_db)):
    return admin_records(db,organization_id or None)

class MembershipInput(ReasonRevision):enabled:bool

@router.post('/organizations/{org_id}/admins/{membership_id}')
def change_admin(org_id:str,membership_id:str,req:MembershipInput,user=Depends(require('admins.write')),db:Session=Depends(get_db)):
    org=get_org(db,org_id);check_revision(db,org,req.revision)
    member=db.get(models.OrganizationMembership,membership_id)
    if not member or member.organization_id!=org_id or member.role!='admin':raise HTTPException(404,'Organization admin membership not found.')
    if not req.enabled and member.is_primary:raise HTTPException(409,'Transfer primary organization ownership before disabling this admin.')
    if not req.enabled and member.enabled and db.query(models.OrganizationMembership).filter_by(organization_id=org_id,role='admin',enabled=True).count()<=1:raise HTTPException(409,'The last enabled admin cannot be disabled.')
    if req.enabled and not member.enabled:claim_seat(db,org_id,'admin')
    before=member.enabled;member.enabled=req.enabled
    if not req.enabled:
        revoked=db.get(models.OrganizationMembershipRevocation,member.id)
        if not revoked:revoked=models.OrganizationMembershipRevocation(membership_id=member.id);db.add(revoked)
        revoked.revoked_at=time.time()
    audit(db,user,'admin.membership_changed',membership_id,org_id,req.reason,{'before':before,'after':member.enabled});db.commit()
    return {'status':'updated'}

class PrimaryInput(ReasonRevision):membership_id:str
@router.post('/organizations/{org_id}/primary-admin')
def change_primary(org_id:str,req:PrimaryInput,user=Depends(require('admins.write')),db:Session=Depends(get_db)):
    org=get_org(db,org_id);check_revision(db,org,req.revision)
    target=db.get(models.OrganizationMembership,req.membership_id)
    if not target or target.organization_id!=org_id or target.role!='admin' or not target.enabled:raise HTTPException(400,'Select an enabled admin in this organization.')
    db.query(models.OrganizationMembership).filter_by(organization_id=org_id,role='admin').update({'is_primary':False},synchronize_session=False)
    target.is_primary=True;audit(db,user,'admin.primary_transferred',target.id,org_id,req.reason);db.commit();return {'status':'updated'}

@router.post('/invitations/{invite_id}/revoke')
def revoke_admin_invite(invite_id:str,user=Depends(require('admins.write')),db:Session=Depends(get_db)):
    link=db.get(models.InvitationOrganization,invite_id)
    invite=db.get(models.ReferralInvite,invite_id)
    if not link or not invite or invite.target_role!='admin':raise HTTPException(404,'Admin invitation not found.')
    changed=db.query(models.ReferralInvite).filter_by(id=invite_id,redeemed_by=None,revoked_at=None).update({'revoked_at':datetime.utcnow()},synchronize_session=False)
    if not changed:raise HTTPException(409,'Only unused invitations can be revoked.')
    audit(db,user,'admin.invitation_revoked',invite_id,link.organization_id);db.commit();return {'status':'revoked'}

class SubscriptionInput(ReasonRevision):
    plan_id:str
    status:str=Field(pattern='^(trialing|active|past_due|canceled|expired)$')
    scheduled_cancel:bool=False

@router.get('/subscriptions')
def subscriptions(user=Depends(require('customers.read')),db:Session=Depends(get_db)):
    return [subscription_view(db,row) for row in db.query(models.OrganizationSubscription)]

@router.post('/organizations/{org_id}/subscription')
def change_subscription(org_id:str,req:SubscriptionInput,user=Depends(require('billing.write')),db:Session=Depends(get_db)):
    org=get_org(db,org_id);check_revision(db,org,req.revision)
    plan=db.get(models.PlanVersion,req.plan_id)
    if not plan:raise HTTPException(400,'Plan version not found.')
    counts=usage(db,org_id)
    if any(counts[role]['used']>getattr(plan,role+'_limit') for role in counts):raise HTTPException(409,'The selected plan is below current seat usage. Reduce enabled seats before changing plans.')
    sub=db.get(models.OrganizationSubscription,org_id);before=subscription_view(db,sub)
    sub.plan_id=plan.id;sub.status=req.status;sub.scheduled_cancel=req.scheduled_cancel
    # Explicit changes start a new period; historical invoice snapshots stay immutable.
    if before['plan']['id']!=plan.id or before['status']!=req.status:
        sub.starts_at=datetime.utcnow();sub.period_end=sub.starts_at+timedelta(days=plan.trial_days) if req.status=='trialing' else period_end(sub.starts_at,plan.interval)
        sub.trial_end=sub.period_end if req.status=='trialing' else None
    audit(db,user,'subscription.changed',org_id,org_id,req.reason,{'before':before,'after':subscription_view(db,sub)});db.commit()
    return subscription_view(db,sub)

class InvoiceLine(BaseModel):
    description:str=Field(min_length=1,max_length=250)
    quantity:int=Field(ge=1,le=100000,strict=True)
    unit_minor:int=Field(ge=0,le=1000000000,strict=True)
class InvoiceInput(BaseModel):
    organization_id:str
    due_at:str
    lines:list[InvoiceLine]=Field(min_length=1,max_length=50)

@router.post('/invoices')
def create_invoice(req:InvoiceInput,user=Depends(require('billing.write')),db:Session=Depends(get_db)):
    org=get_org(db,req.organization_id)
    if not org.billing_email:raise HTTPException(400,'Configure a billing email first.')
    sub=db.get(models.OrganizationSubscription,org.id);plan=db.get(models.PlanVersion,sub.plan_id) if sub else None
    if not plan:raise HTTPException(400,'Select a subscription before invoicing.')
    if any(not line.description.strip() for line in req.lines):raise HTTPException(400,'Every invoice line needs a description.')
    total=sum(line.quantity*line.unit_minor for line in req.lines)
    if total<=0 or total>100000000000:raise HTTPException(400,'Invoice total must be positive and within the supported amount.')
    row=models.ManagementInvoice(id=str(uuid.uuid4()),number='INV-'+datetime.utcnow().strftime('%Y%m%d')+'-'+secrets.token_hex(4).upper(),organization_id=org.id,currency=plan.currency,lines=json.dumps([line.model_dump() for line in req.lines]),total_minor=total,paid_minor=0,due_at=date_value(req.due_at),plan_snapshot=json.dumps(plan_view(plan)))
    db.add(row);audit(db,user,'invoice.created',row.id,org.id,changes={'number':row.number,'totalMinor':total,'currency':row.currency});db.commit();return invoice_view(row)

@router.get('/invoices')
def invoices(organization_id:str='',user=Depends(require('billing.read')),db:Session=Depends(get_db)):
    query=db.query(models.ManagementInvoice)
    if organization_id:query=query.filter_by(organization_id=organization_id)
    return [invoice_view(row) for row in query.order_by(models.ManagementInvoice.issued_at.desc())]

@router.get('/invoices/{invoice_id}/document')
def invoice_document(invoice_id:str,user=Depends(require('billing.read')),db:Session=Depends(get_db)):
    row=db.get(models.ManagementInvoice,invoice_id)
    if not row:raise HTTPException(404,'Invoice not found.')
    org=get_org(db,row.organization_id)
    text=f'OrivianCampus invoice {row.number}\nOrganization: {org.name}\nBilling email: {org.billing_email}\nCurrency: {row.currency}\nIssued: {iso(row.issued_at)}\nDue: {iso(row.due_at)}\n\n'
    for line in json.loads(row.lines):text+=f'{line["description"]} | {line["quantity"]} x {line["unit_minor"]/100:.2f}\n'
    text+=f'\nTotal: {row.total_minor/100:.2f}\nPaid: {row.paid_minor/100:.2f}\nBalance: {(row.total_minor-row.paid_minor)/100:.2f}\n\nRecorded invoice. Tax treatment must be verified by the billing operator.'
    audit(db,user,'invoice.document_exported',row.id,row.organization_id);db.commit()
    return Response(text,media_type='text/plain',headers={'Content-Disposition':f'attachment; filename="{row.number}.txt"'})

class PaymentInput(BaseModel):
    invoice_id:str
    amount_minor:int=Field(gt=0,le=100000000000,strict=True)
    currency:str=Field(pattern='^(INR|USD|EUR|GBP)$')
    reference:str=Field(min_length=4,max_length=160)
    received_at:str
    evidence:str=Field(min_length=10,max_length=2000)

def payment_view(row):return {'id':row.id,'organizationId':row.organization_id,'invoiceId':row.invoice_id,'amountMinor':row.amount_minor,'currency':row.currency,'reference':row.reference,'receivedAt':iso(row.received_at),'recordedAt':iso(row.recorded_at),'evidence':row.evidence,'operatorId':row.operator_id,'status':'succeeded','method':'verified_offline'}

@router.post('/payments')
def record_payment(req:PaymentInput,user=Depends(require('billing.write')),db:Session=Depends(get_db)):
    row=db.get(models.ManagementInvoice,req.invoice_id)
    if not row:raise HTTPException(404,'Invoice not found.')
    if req.currency!=row.currency:raise HTTPException(400,'Payment currency must match the invoice.')
    reference=req.reference.strip().upper()
    if len(reference)<4 or len(req.evidence.strip())<10:raise HTTPException(400,'Provide a valid transfer reference and verification evidence.')
    if db.query(models.ManagementPayment).filter_by(reference=reference).first():raise HTTPException(409,'This transfer reference was already recorded.')
    received=date_value(req.received_at)
    if received>datetime.utcnow()+timedelta(minutes=5):raise HTTPException(400,'Received date cannot be in the future.')
    changed=db.query(models.ManagementInvoice).filter_by(id=row.id).filter(models.ManagementInvoice.paid_minor+req.amount_minor<=models.ManagementInvoice.total_minor).update({'paid_minor':models.ManagementInvoice.paid_minor+req.amount_minor},synchronize_session=False)
    if not changed:raise HTTPException(409,'Payment exceeds the outstanding invoice balance. Refresh the invoice.')
    payment=models.ManagementPayment(id=str(uuid.uuid4()),organization_id=row.organization_id,invoice_id=row.id,amount_minor=req.amount_minor,currency=req.currency,reference=reference,received_at=received,evidence=req.evidence,operator_id=user.id)
    db.add(payment);audit(db,user,'payment.recorded',payment.id,row.organization_id,req.evidence,{'amountMinor':req.amount_minor,'currency':req.currency,'reference':reference})
    try:db.commit()
    except IntegrityError:db.rollback();raise HTTPException(409,'This transfer reference was already recorded.')
    return payment_view(payment)

@router.get('/payments')
def payments(organization_id:str='',user=Depends(require('billing.read')),db:Session=Depends(get_db)):
    query=db.query(models.ManagementPayment)
    if organization_id:query=query.filter_by(organization_id=organization_id)
    return [payment_view(row) for row in query.order_by(models.ManagementPayment.recorded_at.desc())]

@router.get('/usage')
def organization_usage(user=Depends(require('usage.read')),db:Session=Depends(get_db)):
    return [{'organizationId':org.id,'name':org.name,'access':org.access,'seats':usage(db,org.id),'labs':{'status':'not_connected','reason':'BYO SSH servers are not metered cloud labs.'},'storage':{'status':'not_metered'}} for org in db.query(models.Organization)]

@router.get('/audit')
def audit_log(organization_id:str='',page:int=1,user=Depends(require('audit.read')),db:Session=Depends(get_db)):
    if page<1:raise HTTPException(400,'Invalid page.')
    query=db.query(models.ManagementAudit)
    if organization_id:query=query.filter_by(organization_id=organization_id)
    if 'billing.read' not in PERMISSIONS[db.get(models.ManagementMember,user.id).role]:query=query.filter(~models.ManagementAudit.action.in_(['payment.recorded','invoice.created','invoice.document_exported','subscription.changed','plan.created']))
    return {'total':query.count(),'page':page,'items':[{'id':row.id,'actorId':row.actor_id,'organizationId':row.organization_id,'action':row.action,'targetId':row.target_id,'reason':row.reason,'changes':json.loads(row.changes),'at':iso(row.created_at),'result':row.result} for row in query.order_by(models.ManagementAudit.created_at.desc()).offset((page-1)*50).limit(50)]}

@router.get('/overview')
def overview(user=Depends(require('customers.read')),db:Session=Depends(get_db)):
    now=datetime.utcnow();month=now.replace(day=1,hour=0,minute=0,second=0,microsecond=0)
    billing='billing.read' in PERMISSIONS[db.get(models.ManagementMember,user.id).role]
    organizations=list(db.query(models.Organization));subs=list(db.query(models.OrganizationSubscription));actions=[]
    for org in organizations:
        if org.access=='archived':continue
        seats=usage(db,org.id)
        if seats['admin']['used']==0:actions.append({'id':'admin-'+org.id,'organizationId':org.id,'title':'No enabled admin','organization':org.name,'severity':'high','action':'Invite an admin','link':f'/management/organizations/{org.id}?tab=admins','ownerId':org.owner_id,'status':'open','since':iso(org.created_at)})
        for role in ('student','trainer'):
            if seats[role]['limit'] and seats[role]['used']/seats[role]['limit']>=.9:actions.append({'id':role+'-'+org.id,'organizationId':org.id,'title':f'Near {role} seat limit','organization':org.name,'severity':'medium','action':'Review usage','link':f'/management/organizations/{org.id}?tab=usage','ownerId':org.owner_id,'status':'open','since':iso(now)})
    for sub in subs:
        if sub.status=='expired':
            org=db.get(models.Organization,sub.organization_id)
            if org.access!='archived':actions.append({'id':'expired-'+org.id,'organizationId':org.id,'title':'Subscription expired','organization':org.name,'severity':'high','action':'Review subscription','link':f'/management/organizations/{org.id}?tab=subscription','ownerId':org.owner_id,'status':'open','since':iso(sub.period_end)})
        if sub.status=='trialing' and sub.trial_end and sub.trial_end<now+timedelta(days=3):
            org=db.get(models.Organization,sub.organization_id)
            actions.append({'id':'trial-'+org.id,'organizationId':org.id,'title':'Trial ended' if sub.trial_end<=now else 'Trial ending soon','organization':org.name,'severity':'high' if sub.trial_end<=now else 'medium','action':'Review subscription','link':f'/management/organizations/{org.id}?tab=subscription','ownerId':org.owner_id,'status':'open','since':iso(sub.trial_end)})
    collected={};overdue={}
    if billing:
        for payment in db.query(models.ManagementPayment).filter(models.ManagementPayment.received_at>=month,models.ManagementPayment.received_at<=now):collected[payment.currency]=collected.get(payment.currency,0)+payment.amount_minor
        for invoice in db.query(models.ManagementInvoice).filter(models.ManagementInvoice.due_at<now,models.ManagementInvoice.paid_minor<models.ManagementInvoice.total_minor):
            overdue[invoice.currency]=overdue.get(invoice.currency,0)+invoice.total_minor-invoice.paid_minor
            org=db.get(models.Organization,invoice.organization_id)
            actions.append({'id':invoice.id,'organizationId':org.id,'title':'Overdue invoice '+invoice.number,'organization':org.name,'severity':'high','action':'Open invoice','link':'/management/invoices?invoice='+invoice.id,'ownerId':org.owner_id,'status':'open','since':iso(invoice.due_at)})
    growth=[]
    for offset in range(5,-1,-1):
        month_index=now.year*12+now.month-1-offset;year=month_index//12;m=month_index%12+1
        growth.append({'month':f'{year}-{m:02d}','organizations':sum(org.created_at.year==year and org.created_at.month==m for org in organizations)})
    return {'asOf':iso(now),'timezone':'UTC','periodStart':iso(month),'organizations':len(organizations),'archived':sum(org.access=='archived' for org in organizations),'enabled':sum(org.access=='enabled' for org in organizations),'activeSubscriptions':sum(sub.status=='active' for sub in subs),'trials':sum(sub.status=='trialing' and sub.trial_end and sub.trial_end>now for sub in subs),'enabledAdmins':db.query(models.OrganizationMembership).filter_by(role='admin',enabled=True).count(),'collections':collected if billing else None,'overdue':overdue if billing else None,'actions':sorted(actions,key=lambda action:action['severity']!='high'),'growth':growth,'support':{'status':'not_connected'},'labs':{'status':'not_connected'}}

@router.get('/team')
def management_team(user=Depends(require('team.write')),db:Session=Depends(get_db)):
    return [{'userId':row.user_id,'name':db.get(models.User,row.user_id).name,'email':db.get(models.User,row.user_id).email,'role':row.role,'enabled':row.enabled,'mfaEnrolled':row.mfa_enabled,'epoch':row.session_epoch} for row in db.query(models.ManagementMember)]

class ManagementTeamInput(BaseModel):
    email:str
    role:str=Field(pattern='^(owner|operations|billing|support|analyst)$')
    enabled:bool=True
    reason:str=Field(min_length=5,max_length=1000)

@router.post('/team')
def update_management_team(req:ManagementTeamInput,user=Depends(require('team.write')),db:Session=Depends(get_db)):
    target=db.query(models.User).filter_by(email=email(req.email)).first()
    if not target:raise HTTPException(404,'Provision the staff identity locally before assigning management access.')
    if db.query(models.OrganizationMembership).filter_by(user_id=target.id).first():raise HTTPException(409,'Use a dedicated staff identity instead of an organization member account.')
    member=db.get(models.ManagementMember,target.id)
    # Serialize changes to owners, protecting the last enabled owner under concurrency.
    db.query(models.ManagementMember).filter_by(user_id=user.id).update({'session_epoch':models.ManagementMember.session_epoch},synchronize_session=False)
    if member and member.role=='owner' and member.enabled and (req.role!='owner' or not req.enabled) and db.query(models.ManagementMember).filter_by(role='owner',enabled=True).count()<=1:raise HTTPException(409,'The last enabled owner cannot be removed.')
    if not member:member=models.ManagementMember(user_id=target.id,session_epoch=0);db.add(member)
    else:member.session_epoch+=1
    member.role=req.role;member.enabled=req.enabled
    audit(db,user,'management.access_changed',target.id,reason=req.reason,changes={'role':req.role,'enabled':req.enabled});db.commit();return {'status':'updated'}

@router.get('/permissions')
def permissions(user=Depends(require('settings.read'))):return {role:sorted(values) for role,values in PERMISSIONS.items()}

@router.get('/settings')
def settings(user=Depends(require('settings.read'))):
    return {'product':'OrivianCampus','version':__import__('runtime_config').VERSION,'supportEmail':'oriviancampus@gmail.com','reportingTimezone':'UTC','invitationDays':7,'supportedCurrencies':['INR','USD','EUR','GBP'],'moneyRepresentation':'Integer minor units (2 decimals)','managementMfa':'Required','organizationAccess':'Explicitly enabled / suspended / archived; billing never deletes data','billingMode':'Verified offline payment recording','paymentGateway':'Not connected','emailDelivery':'Manual invitation sharing; no automated email provider','labProvider':'BYO SSH; no managed cloud lab metering','planChanges':'Immediate, reason required; historical invoices retain plan snapshots','taxes':'No automatic tax engine; billing operator supplies accurate invoice lines','supportTickets':'Operations release; not connected','announcements':'Operations release; not connected'}

@router.get('/organizations-export')
def export_organizations(q:str='',access:str='',plan_id:str='',subscription_status:str='',user=Depends(require('export')),db:Session=Depends(get_db)):
    import csv,io
    rows=[];page=1
    while True:
        batch=organizations(q=q,access=access,plan_id=plan_id,subscription_status=subscription_status,sort='name_asc',page=page,page_size=100,user=user,db=db)
        rows.extend(db.get(models.Organization,row['id']) for row in batch['items'])
        if len(rows)>=batch['total']:break
        page+=1
        if page>100:raise HTTPException(400,'Export exceeds 10,000 records. Narrow the filters.')
    stream=io.StringIO();writer=csv.writer(stream);writer.writerow(['Organization','ID','Contact email','Access','Created UTC'])
    def safe(value):return "'"+value if str(value).lstrip().startswith(('=','+','-','@')) else value
    for row in rows:writer.writerow([safe(row.name),row.id,safe(row.contact_email),row.access,iso(row.created_at)])
    audit(db,user,'organizations.exported','directory',changes={'count':len(rows),'query':q,'access':access});db.commit()
    return Response(stream.getvalue(),media_type='text/csv',headers={'Content-Disposition':'attachment; filename="organizations.csv"'})

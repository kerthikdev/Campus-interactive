"""Management foundation integration tests; no real users, email or payment provider."""
import os
import sys
import tempfile
import unittest
import uuid
from pathlib import Path
from datetime import datetime, timedelta
from concurrent.futures import ThreadPoolExecutor

_temp=tempfile.TemporaryDirectory()
os.environ['DATABASE_URL']='sqlite:///'+str(Path(_temp.name)/'management.db')
os.environ['SECRET_KEY']='management-integration-tests-only'
os.environ['MANAGEMENT_PRIVATE_DIR']=str(Path(_temp.name)/'mfa')
sys.path.append(os.environ.get('SSH_TEST_BACKEND',str(Path(__file__).resolve().parents[1])))
import main,models,auth
import management_portal as portal
from database import SessionLocal
from access_v3 import ensure_roles
from fastapi.testclient import TestClient

class ManagementPortalTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client=TestClient(main.app)
        with SessionLocal() as db:ensure_roles(db)
    def setUp(self):
        self.owner=self.identity('owner')
        self.headers=self.header(self.owner,True)
        response=self.client.post('/api/management/plans',headers=self.headers,json={'name':'Plan '+uuid.uuid4().hex,'interval':'monthly','currency':'INR','price_minor':125050,'admin_limit':2,'trainer_limit':2,'student_limit':1,'trial_days':14})
        self.assertEqual(response.status_code,200,response.text);self.plan=response.json()
    def identity(self,role=None,enrolled=True):
        uid=str(uuid.uuid4())
        with SessionLocal() as db:
            db.add(models.User(id=uid,email=uid+'@test.dev',name='Test operator',role='admin',hashed_password=auth.get_password_hash('test-account-passphrase'),is_active=True));db.flush()
            if role:db.add(models.ManagementMember(user_id=uid,role=role,enabled=True,mfa_enabled=enrolled,session_epoch=0))
            db.commit()
        return uid
    def header(self,uid,mfa=False):
        claims={'sub':uid,**({'management_mfa':0} if mfa else {})}
        with SessionLocal() as db:
            if db.query(models.OrganizationMembership).filter_by(user_id=uid,role='admin').first():
                security=db.get(models.OrganizationAdminSecurity,uid)
                if not security:db.add(models.OrganizationAdminSecurity(user_id=uid,mfa_enabled=True,session_epoch=0));db.commit()
                claims['admin_mfa']=0
        return {'Authorization':'Bearer '+auth.create_access_token(claims)}
    def org(self):
        payload={'name':'Test academy '+uuid.uuid4().hex[:6],'contact_name':'Contact','contact_email':'contact@test.dev','admin_email':uuid.uuid4().hex+'@test.dev','billing_email':'billing@test.dev','country':'India','timezone':'Asia/Kolkata','plan_id':self.plan['id'],'subscription_status':'trialing','internal_notes':'Management-only note'}
        response=self.client.post('/api/management/organizations',headers=self.headers,json=payload)
        self.assertEqual(response.status_code,200,response.text)
        return response.json()
    def redeem(self,invite):
        response=self.client.post('/api/auth/register',json={'name':'Invited admin','email':invite['email'],'password':'test-invited-passphrase','referral_code':invite['code']})
        self.assertEqual(response.status_code,200,response.text)
        result=response.json()
        if result['role']=='admin':result['access_token']=self.header(result['user_id'])['Authorization'].removeprefix('Bearer ')
        return result
    def invoice(self,org):
        response=self.client.post('/api/management/invoices',headers=self.headers,json={'organization_id':org['id'],'due_at':'2020-01-01T00:00:00Z','lines':[{'description':'Subscription service','quantity':2,'unit_minor':10025}]})
        self.assertEqual(response.status_code,200,response.text);return response.json()

    def test_management_requires_distinct_membership_mfa_and_permissions(self):
        self.assertEqual(self.client.get('/api/management/organizations').status_code,401)
        ordinary=self.identity()
        self.assertEqual(self.client.get('/api/management/organizations',headers=self.header(ordinary)).status_code,403)
        self.assertEqual(self.client.get('/api/management/organizations',headers=self.header(self.owner)).status_code,403)
        support=self.identity('support')
        self.assertEqual(self.client.get('/api/management/organizations',headers=self.header(support,True)).status_code,200)
        self.assertEqual(self.client.get('/api/management/payments',headers=self.header(support,True)).status_code,403)
        self.assertEqual(self.client.get('/api/management/team',headers=self.header(support,True)).status_code,403)

    def test_mfa_enrollment_encryption_replay_and_throttling(self):
        uid=self.identity('owner',enrolled=False);headers=self.header(uid)
        setup=self.client.post('/api/management/mfa/setup',headers=headers).json()
        self.assertIn('otpauth://',setup['uri'])
        with SessionLocal() as db:self.assertNotIn(setup['secret'],db.get(models.ManagementMember,uid).mfa_secret)
        code=portal.totp(setup['secret'],int(__import__('time').time()//30))
        response=self.client.post('/api/management/mfa/verify',headers=headers,json={'code':code})
        self.assertEqual(response.status_code,200,response.text)
        verified={'Authorization':'Bearer '+response.json()['access_token']}
        self.assertEqual(self.client.get('/api/management/organizations',headers=verified).status_code,200)
        self.assertEqual(self.client.post('/api/management/mfa/verify',headers=headers,json={'code':code}).status_code,400)
        self.assertEqual(self.client.post('/api/management/mfa/setup',headers=headers).status_code,409)
        with SessionLocal() as db:
            member=db.get(models.ManagementMember,uid);member.failed_mfa=4;db.commit()
        bad=next(value for value in ['000000','111111','222222'] if value!=code)
        self.client.post('/api/management/mfa/verify',headers=headers,json={'code':bad})
        self.assertEqual(self.client.post('/api/management/mfa/verify',headers=headers,json={'code':code}).status_code,429)

    def test_organization_creation_issues_admin_invite_without_reusable_password(self):
        data=self.org();admin=self.redeem(data['invitation'])
        self.assertEqual(admin['role'],'admin')
        with SessionLocal() as db:
            link=db.query(models.OrganizationMembership).filter_by(user_id=admin['user_id']).one()
            self.assertEqual(link.organization_id,data['organization']['id']);self.assertTrue(link.is_primary)
            self.assertIsNone(db.get(models.ManagementMember,admin['user_id']))
        headers={'Authorization':'Bearer '+admin['access_token']}
        self.assertEqual(self.client.get('/api/management/organizations',headers=headers).status_code,403)
        records=self.client.get('/api/management/admins',headers=self.headers).json()
        self.assertNotIn(data['invitation']['code'],str(records));self.assertNotIn('password',str(records).lower())

    def test_tenant_isolation_and_admin_disable_do_not_remove_organization_data(self):
        one=self.org();two=self.org();admin1=self.redeem(one['invitation']);admin2=self.redeem(two['invitation'])
        one_headers={'Authorization':'Bearer '+admin1['access_token']};two_headers={'Authorization':'Bearer '+admin2['access_token']}
        invite=self.client.post('/api/v3/invitations',headers=one_headers,json={'email':uuid.uuid4().hex+'@test.dev'}).json()
        trainer=self.redeem(invite)
        self.assertEqual(self.client.get('/api/students/'+trainer['user_id']+'/progress',headers=two_headers).status_code,403)
        members=self.client.get('/api/v3/team',headers=two_headers).json()['members']
        self.assertNotIn(trainer['user_id'],str(members))
        orgid=one['organization']['id'];org=self.client.get('/api/management/organizations/'+orgid,headers=self.headers).json()
        response=self.client.post('/api/management/organizations/'+orgid+'/access',headers=self.headers,json={'access':'suspended','revision':org['revision'],'reason':'Security review'})
        self.assertEqual(response.status_code,200,response.text)
        self.assertTrue(self.client.get('/api/auth/me',headers=one_headers).json()['organizationAccessBlocked'])
        self.assertEqual(self.client.get('/api/students/'+admin1['user_id']+'/progress',headers=one_headers).status_code,403)
        self.assertEqual(self.client.get('/api/auth/me',headers=two_headers).status_code,200)
        with SessionLocal() as db:self.assertIsNotNone(db.get(models.User,trainer['user_id']));self.assertIsNotNone(db.get(models.Organization,orgid))

    def test_last_admin_and_stale_customer_edits_are_protected(self):
        data=self.org();admin=self.redeem(data['invitation']);orgid=data['organization']['id']
        org=self.client.get('/api/management/organizations/'+orgid,headers=self.headers).json()
        membership=next(row for row in self.client.get('/api/management/admins?organization_id='+orgid,headers=self.headers).json()['members'] if row['userId']==admin['user_id'])
        response=self.client.post('/api/management/organizations/'+orgid+'/admins/'+membership['id'],headers=self.headers,json={'enabled':False,'revision':org['revision'],'reason':'Try last admin removal'})
        self.assertEqual(response.status_code,409)
        response=self.client.post('/api/management/organizations/'+orgid+'/access',headers=self.headers,json={'access':'suspended','revision':org['revision'],'reason':'Access check'})
        self.assertEqual(response.status_code,200)
        stale=self.client.post('/api/management/organizations/'+orgid+'/access',headers=self.headers,json={'access':'enabled','revision':org['revision'],'reason':'Stale restoration'})
        self.assertEqual(stale.status_code,409)

    def test_invoice_arithmetic_payment_idempotency_and_overpayment(self):
        org=self.org()['organization'];invoice=self.invoice(org)
        self.assertEqual(invoice['totalMinor'],20050)
        payload={'invoice_id':invoice['id'],'amount_minor':10025,'currency':'INR','reference':'BANK-'+uuid.uuid4().hex,'received_at':'2026-01-01T00:00:00Z','evidence':'Verified bank transfer receipt in bank statement'}
        response=self.client.post('/api/management/payments',headers=self.headers,json=payload);self.assertEqual(response.status_code,200,response.text)
        duplicate=self.client.post('/api/management/payments',headers=self.headers,json=payload);self.assertEqual(duplicate.status_code,409)
        mismatch=self.client.post('/api/management/payments',headers=self.headers,json={**payload,'currency':'USD','reference':uuid.uuid4().hex});self.assertEqual(mismatch.status_code,400)
        over=self.client.post('/api/management/payments',headers=self.headers,json={**payload,'amount_minor':20000,'reference':uuid.uuid4().hex});self.assertEqual(over.status_code,409)
        row=next(row for row in self.client.get('/api/management/invoices',headers=self.headers).json() if row['id']==invoice['id'])
        self.assertEqual(row['paidMinor'],10025);self.assertEqual(row['balanceMinor'],10025)

    def test_concurrent_payment_reference_is_credited_once(self):
        invoice=self.invoice(self.org()['organization'])
        payload={'invoice_id':invoice['id'],'amount_minor':1000,'currency':'INR','reference':uuid.uuid4().hex,'received_at':'2026-01-01T00:00:00Z','evidence':'Verified offline reference against bank statement'}
        with ThreadPoolExecutor(max_workers=2) as pool:statuses=list(pool.map(lambda _:self.client.post('/api/management/payments',headers=self.headers,json=payload).status_code,range(2)))
        self.assertEqual(sorted(statuses),[200,409])
        with SessionLocal() as db:self.assertEqual(db.get(models.ManagementInvoice,invoice['id']).paid_minor,1000)

    def test_enabled_membership_seat_admission_is_atomic(self):
        data=self.org();admin=self.redeem(data['invitation']);ah={'Authorization':'Bearer '+admin['access_token']}
        trainers=[]
        for _ in range(2):
            invitation=self.client.post('/api/v3/invitations',headers=ah,json={'email':uuid.uuid4().hex+'@test.dev'}).json();trainers.append(self.redeem(invitation))
        referrals=[]
        for trainer in trainers:
            referrals.append(self.client.post('/api/v3/invitations',headers={'Authorization':'Bearer '+trainer['access_token']},json={'email':uuid.uuid4().hex+'@test.dev'}).json())
        def accept(invite):return self.client.post('/api/auth/register',json={'name':'Student','email':invite['email'],'password':'valid-test-passphrase','referral_code':invite['code']}).status_code
        with ThreadPoolExecutor(max_workers=2) as pool:statuses=list(pool.map(accept,referrals))
        self.assertEqual(sorted(statuses),[200,409])
        with SessionLocal() as db:self.assertEqual(db.query(models.OrganizationMembership).filter_by(organization_id=data['organization']['id'],role='student',enabled=True).count(),1)

    def test_management_role_changes_revoke_sessions_and_protect_last_owner(self):
        support=self.identity('support')
        response=self.client.post('/api/management/team',headers=self.headers,json={'email':support+'@test.dev','role':'analyst','enabled':True,'reason':'Staff role changed'})
        self.assertEqual(response.status_code,200)
        self.assertEqual(self.client.get('/api/management/organizations',headers=self.header(support,True)).status_code,403)
        with SessionLocal() as db:
            # Isolate this owner's last-owner rule from other independent test owners.
            others=db.query(models.ManagementMember).filter(models.ManagementMember.user_id!=self.owner,models.ManagementMember.role=='owner').all()
            previous=[(row.user_id,row.enabled) for row in others]
            for row in others:row.enabled=False
            db.commit()
        try:
            response=self.client.post('/api/management/team',headers=self.headers,json={'email':self.owner+'@test.dev','role':'analyst','enabled':True,'reason':'Attempt owner removal'})
            self.assertEqual(response.status_code,409,response.text)
        finally:
            with SessionLocal() as db:
                for uid,enabled in previous:db.get(models.ManagementMember,uid).enabled=enabled
                db.commit()

    def test_actions_are_real_and_financial_reads_do_not_leak_to_operations(self):
        data=self.org();self.invoice(data['organization'])
        overview=self.client.get('/api/management/overview',headers=self.headers).json()
        self.assertTrue(any(row['title']=='No enabled admin' for row in overview['actions']))
        self.assertTrue(any(row['title'].startswith('Overdue invoice') for row in overview['actions']))
        ops=self.identity('operations');headers=self.header(ops,True)
        detail=self.client.get('/api/management/organizations/'+data['organization']['id'],headers=headers).json()
        self.assertNotIn('balances',detail)
        self.assertIsNone(self.client.get('/api/management/overview',headers=headers).json()['collections'])
        self.assertEqual(self.client.get('/api/management/payments',headers=headers).status_code,403)
        records=self.client.get('/api/management/audit',headers=headers).json()['items']
        self.assertFalse(any(row['action']=='invoice.created' for row in records))
        with SessionLocal() as db:self.assertGreater(db.query(models.ManagementAudit).filter_by(result='failure').count(),0)

    def test_additional_admin_keeps_cohort_access_after_original_admin_is_disabled(self):
        data=self.org();first=self.redeem(data['invitation']);orgid=data['organization']['id']
        first_headers={'Authorization':'Bearer '+first['access_token']}
        invitation=self.client.post('/api/v3/invitations',headers=first_headers,json={'email':uuid.uuid4().hex+'@test.dev'}).json()
        trainer=self.redeem(invitation)
        second_id=self.identity()
        invitation=self.client.post('/api/management/organizations/'+orgid+'/admin-invitations',headers=self.headers,json={'email':second_id+'@test.dev'}).json()
        second_headers=self.header(second_id)
        accepted=self.client.post('/api/organization/invitations/accept',headers=second_headers,json={'code':invitation['code']})
        self.assertEqual(accepted.status_code,200,accepted.text)
        second_headers=self.header(second_id)
        org=self.client.get('/api/management/organizations/'+orgid,headers=self.headers).json()
        member=next(row for row in self.client.get('/api/management/admins?organization_id='+orgid,headers=self.headers).json()['members'] if row['userId']==first['user_id'])
        second_member=next(row for row in self.client.get('/api/management/admins?organization_id='+orgid,headers=self.headers).json()['members'] if row['userId']==second_id)
        transferred=self.client.post('/api/management/organizations/'+orgid+'/primary-admin',headers=self.headers,json={'revision':org['revision'],'membership_id':second_member['id'],'reason':'Transfer organization ownership'})
        self.assertEqual(transferred.status_code,200,transferred.text)
        org=self.client.get('/api/management/organizations/'+orgid,headers=self.headers).json()
        disabled=self.client.post('/api/management/organizations/'+orgid+'/admins/'+member['id'],headers=self.headers,json={'enabled':False,'revision':org['revision'],'reason':'Original admin left organization'})
        self.assertEqual(disabled.status_code,200,disabled.text)
        self.assertIn(trainer['user_id'],str(self.client.get('/api/v3/team',headers=second_headers).json()['members']))
        trainer_invite=self.client.post('/api/v3/invitations',headers={'Authorization':'Bearer '+trainer['access_token']},json={'email':uuid.uuid4().hex+'@test.dev'})
        self.assertEqual(trainer_invite.status_code,200,trainer_invite.text)

    def test_due_cancellation_and_trial_lifecycle_are_applied_and_audited(self):
        data=self.org();orgid=data['organization']['id']
        with SessionLocal() as db:
            sub=db.get(models.OrganizationSubscription,orgid);sub.period_end=datetime.utcnow()-timedelta(days=1);sub.trial_end=sub.period_end;db.commit()
        self.client.get('/api/management/overview',headers=self.headers)
        with SessionLocal() as db:
            sub=db.get(models.OrganizationSubscription,orgid);self.assertEqual(sub.status,'expired')
            self.assertEqual(db.get(models.Organization,orgid).access,'enabled')
            sub.status='active';sub.scheduled_cancel=True;db.commit()
        self.client.get('/api/management/overview',headers=self.headers)
        with SessionLocal() as db:
            self.assertEqual(db.get(models.OrganizationSubscription,orgid).status,'canceled')
            self.assertGreater(db.query(models.ManagementAudit).filter_by(action='subscription.lifecycle_updated',organization_id=orgid).count(),0)

    def test_plan_history_and_invoice_snapshot_are_immutable(self):
        org=self.org()['organization'];invoice=self.invoice(org)
        new=self.client.post('/api/management/plans',headers=self.headers,json={'name':self.plan['name'],'interval':'monthly','currency':'USD','price_minor':999,'admin_limit':3,'trainer_limit':3,'student_limit':10,'trial_days':10}).json()
        self.assertEqual(new['version'],2)
        response=self.client.post('/api/management/organizations/'+org['id']+'/subscription',headers=self.headers,json={'revision':org['revision'],'reason':'Authorized plan upgrade','plan_id':new['id'],'status':'active','scheduled_cancel':False})
        self.assertEqual(response.status_code,200,response.text)
        original=next(row for row in self.client.get('/api/management/invoices',headers=self.headers).json() if row['id']==invoice['id'])
        self.assertEqual(original['currency'],'INR');self.assertEqual(original['planSnapshot']['id'],self.plan['id'])

if __name__=='__main__':unittest.main()

"""V3 invitation and hierarchy integration tests. Uses an isolated SQLite database."""
import os
import sys
import tempfile
import unittest
import uuid
from pathlib import Path
from datetime import datetime, timedelta
from concurrent.futures import ThreadPoolExecutor

_temp = tempfile.TemporaryDirectory()
os.environ['DATABASE_URL']='sqlite:///'+str(Path(_temp.name)/'v3.db')
os.environ['SECRET_KEY']='isolated-v3-tests-key'
sys.path.append(os.environ.get('SSH_TEST_BACKEND',str(Path(__file__).resolve().parents[1])))
import main
import models
import auth
from access_v3 import ensure_roles
from database import SessionLocal
from fastapi.testclient import TestClient

class V3AccessTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client=TestClient(main.app)
        with SessionLocal() as db: ensure_roles(db)

    def setUp(self):
        self.prefix=uuid.uuid4().hex[:10]
        self.admin=self.user('admin',root=True)
        self.other=self.user('admin',root=True)
        self.trainer,self.trainer_token=self.redeem(self.invite(self.admin,'trainer'), 'trainer')
        self.student,self.student_token=self.redeem(self.invite(self.trainer,'student'), 'student')

    def user(self,role,root=False):
        uid=str(uuid.uuid4())
        with SessionLocal() as db:
            db.add(models.User(id=uid,name=role,email=uid+'@test.dev',role=role,hashed_password='not-a-valid-password-hash',is_active=True));db.flush()
            if root: db.add(models.AccountMembership(user_id=uid,parent_id=None))
            db.commit()
        return uid
    def headers(self,uid): return {'Authorization':'Bearer '+auth.create_access_token({'sub':uid})}
    def invite(self,issuer,label):
        email=f'{label}-{uuid.uuid4().hex}@test.dev'
        response=self.client.post('/api/v3/invitations',headers=self.headers(issuer),json={'email':email})
        self.assertEqual(response.status_code,200,response.text)
        return response.json()
    def redeem(self,invite,label,extra=None):
        payload={'email':invite['email'],'name':label,'password':'test-passphrase-123','referral_code':invite['code'],**(extra or {})}
        response=self.client.post('/api/auth/register',json=payload)
        self.assertEqual(response.status_code,200,response.text)
        data=response.json();return data['user_id'],data['access_token']

    def test_signup_requires_a_referral_and_never_accepts_an_admin_role(self):
        payload={'email':uuid.uuid4().hex+'@test.dev','name':'guest','password':'password-long','role':'admin'}
        self.assertEqual(self.client.post('/api/auth/signup',json=payload).status_code,422)
        payload['referral_code']='invented'
        self.assertEqual(self.client.post('/api/auth/register',json=payload).status_code,400)
        invite=self.invite(self.admin,'trainer')
        uid,_=self.redeem(invite,'trainer',{'role':'admin','parent_id':self.other})
        with SessionLocal() as db:
            self.assertEqual(db.get(models.User,uid).role,'trainer')
            self.assertEqual(db.get(models.AccountMembership,uid).parent_id,self.admin)

    def test_student_cannot_issue_codes_and_unapproved_legacy_admin_cannot_invite(self):
        for uid in [self.student,self.user('admin')]:
            res=self.client.post('/api/v3/invitations',headers=self.headers(uid),json={'email':'new@test.dev'})
            self.assertEqual(res.status_code,403)
        self.assertEqual(self.client.get('/api/v3/team',headers=self.headers(self.student)).status_code,403)

    def test_code_is_email_bound_single_use_and_not_exposed_in_history(self):
        invite=self.invite(self.trainer,'student')
        payload={'name':'New','email':'wrong@test.dev','password':'test-password','referral_code':invite['code']}
        self.assertEqual(self.client.post('/api/auth/register',json=payload).status_code,400)
        self.redeem(invite,'correct')
        payload['email']=invite['email']
        self.assertEqual(self.client.post('/api/auth/register',json=payload).status_code,409)
        history=self.client.get('/api/v3/invitations',headers=self.headers(self.trainer)).json()
        self.assertNotIn(invite['code'],str(history));self.assertNotIn('code_hash',str(history))
        self.assertEqual(next(row for row in history if row['id']==invite['id'])['status'],'used')

    def test_revoked_expired_and_inactive_issuer_codes_fail(self):
        for state in ['revoked','expired','inactive']:
            invite=self.invite(self.trainer,'student')
            if state=='revoked':
                self.assertEqual(self.client.post('/api/v3/invitations/'+invite['id']+'/revoke',headers=self.headers(self.trainer)).status_code,200)
            else:
                with SessionLocal() as db:
                    if state=='expired': db.get(models.ReferralInvite,invite['id']).expires_at=datetime.utcnow()-timedelta(seconds=1)
                    else: db.get(models.User,self.trainer).is_active=False
                    db.commit()
            response=self.client.post('/api/auth/register',json={'email':invite['email'],'name':'new','password':'valid-password','referral_code':invite['code']})
            self.assertEqual(response.status_code,400,response.text)

    def test_invitations_are_owned_and_cannot_be_revoked_by_other_admin(self):
        invite=self.invite(self.admin,'trainer')
        self.assertEqual(self.client.post('/api/v3/invitations/'+invite['id']+'/revoke',headers=self.headers(self.other)).status_code,404)
        self.assertNotIn(invite['id'],str(self.client.get('/api/v3/invitations',headers=self.headers(self.other)).json()))

    def test_progress_persists_and_is_visible_only_to_owners_and_supervisors(self):
        payload={'completedLessons':['l_1_guide'],'studyMinutes':25,'studyHistory':{'2026-11-14':25},'customNotes':{'lesson':'private notes'},'streak':1}
        res=self.client.post(f'/api/students/{self.student}/progress',headers=self.headers(self.student),json=payload)
        self.assertEqual(res.status_code,200,res.text)
        for owner in [self.student,self.trainer,self.admin]:
            result=self.client.get(f'/api/students/{self.student}/progress',headers=self.headers(owner))
            self.assertEqual(result.status_code,200,result.text)
            self.assertEqual(result.json()['studyMinutes'],25)
            if owner!=self.student:self.assertNotIn('customNotes',result.json())
        for path in [f'/api/students/{self.student}',f'/api/students/{self.student}/progress']:
            self.assertEqual(self.client.get(path,headers=self.headers(self.other)).status_code,403)
            self.assertEqual(self.client.get(path).status_code,401)
        for actor in [self.trainer,self.admin,self.other]:
            self.assertEqual(self.client.post(f'/api/students/{self.student}/progress',headers=self.headers(actor),json={'studyMinutes':999}).status_code,403)
        for owner,expected in [(self.admin,{self.trainer,self.student}),(self.trainer,{self.student}),(self.other,set())]:
            rows=self.client.get('/api/v3/team',headers=self.headers(owner)).json()['members']
            self.assertEqual({row['id'] for row in rows},expected)

    def test_progress_rejects_negative_time_and_cross_student_access(self):
        sibling,_=self.redeem(self.invite(self.trainer,'sibling'),'sibling')
        self.assertEqual(self.client.get(f'/api/students/{sibling}/progress',headers=self.headers(self.student)).status_code,403)
        self.assertEqual(self.client.post(f'/api/students/{self.student}/progress',headers=self.headers(self.student),json={'studyMinutes':-1}).status_code,400)
        self.assertEqual(self.client.post(f'/api/students/{self.student}/progress',headers=self.headers(self.student),json={'completedLessons':[7]}).status_code,400)

    def test_provisioning_and_legacy_linking_require_explicit_local_operator_actions(self):
        import provision_admin
        import assign_legacy_account
        from unittest.mock import patch
        email=uuid.uuid4().hex+'@test.dev'
        with patch('sys.argv',['provision_admin.py','--email',email]), patch('getpass.getpass',side_effect=['local-test-password-123','local-test-password-123']):
            provision_admin.main()
        with SessionLocal() as db:
            root=db.query(models.User).filter_by(email=email).one()
            self.assertEqual(root.role,'admin')
            self.assertIsNone(db.get(models.AccountMembership,root.id).parent_id)
            legacy_id=self.user('trainer')
        with SessionLocal() as db: legacy_email=db.get(models.User,legacy_id).email
        with patch('sys.argv',['assign_legacy_account.py','--parent-email',email,'--member-email',legacy_email]):
            assign_legacy_account.main()
        with SessionLocal() as db: self.assertEqual(db.get(models.AccountMembership,legacy_id).parent_id,root.id)

    def test_concurrent_progress_patches_preserve_distinct_fields(self):
        with ThreadPoolExecutor(max_workers=2) as pool:
            payloads=[{'studyMinutes':12},{'completedLessons':['l_1_guide']}]
            statuses=list(pool.map(lambda patch:self.client.post(f'/api/students/{self.student}/progress',headers=self.headers(self.student),json=patch).status_code,payloads))
        self.assertEqual(statuses,[200,200])
        result=self.client.get(f'/api/students/{self.student}/progress',headers=self.headers(self.student)).json()
        self.assertEqual(result['studyMinutes'],12)
        self.assertEqual(result['completedLessons'],['l_1_guide'])

    def test_guide_checkpoints_are_private_to_account_writes_and_do_not_complete_lessons(self):
        path=f'/api/students/{self.student}/progress'
        response=self.client.post(path,headers=self.headers(self.student),json={'guideCheckpoints':{'l_1_guide':['m1-part-1','m1-part-1','m1-part-2']}})
        self.assertEqual(response.status_code,200,response.text)
        saved=self.client.get(path,headers=self.headers(self.student)).json()
        self.assertEqual(saved['guideCheckpoints'],{'l_1_guide':['m1-part-1','m1-part-2']})
        self.assertEqual(saved['completedLessons'],[])
        self.assertEqual(self.client.post(path,headers=self.headers(self.other),json={'guideCheckpoints':{}}).status_code,403)
        self.assertEqual(self.client.post(path,headers=self.headers(self.student),json={'guideCheckpoints':{'l_1_guide':[4]}}).status_code,400)

    def test_concurrent_redemption_yields_only_one_account(self):
        invite=self.invite(self.trainer,'concurrent')
        payload={'email':invite['email'],'name':'race','password':'valid-test-password','referral_code':invite['code']}
        with ThreadPoolExecutor(max_workers=2) as pool:
            statuses=list(pool.map(lambda _:self.client.post('/api/auth/register',json=payload).status_code,range(2)))
        self.assertEqual(statuses.count(200),1,statuses)
        self.assertTrue(all(code in [200,400,409] for code in statuses),statuses)
        with SessionLocal() as db: self.assertEqual(db.query(models.User).filter_by(email=invite['email']).count(),1)

if __name__=='__main__':unittest.main()

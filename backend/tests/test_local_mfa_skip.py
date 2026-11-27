"""Temporary local verification bypass preserves password and role boundaries."""
import os,unittest
from unittest.mock import patch
from fastapi.testclient import TestClient
import test_organization_portal as O
from test_management_portal import SessionLocal,models,auth,main


class LocalMfaSkipTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):O.OrganizationAdminTests.setUpClass()
    def setUp(self):
        self.f=O.OrganizationAdminTests();self.f.setUp()
        self.local=TestClient(main.app,client=('127.0.0.1',50000))
        self.remote=TestClient(main.app,client=('203.0.113.5',50000))
        self.management={'Authorization':'Bearer '+auth.create_access_token({'sub':self.f.fixture.owner})}
        self.admin={'Authorization':'Bearer '+auth.create_access_token({'sub':self.f.owner['user_id']}),'X-Organization-ID':self.f.org['id']}
    def test_loopback_proxy_does_not_grant_remote_clients_the_local_mfa_skip(self):
        with patch.dict(os.environ,{'LOCAL_SKIP_MFA':'1'}):
            for forwarded in ('203.0.113.5','127.0.0.1, 203.0.113.5','not-an-address'):
                headers={**self.admin,'X-Forwarded-For':forwarded}
                response=self.local.get('/api/admin/dashboard',headers=headers)
                self.assertEqual(response.status_code,403,response.text)
            local=self.local.get('/api/admin/dashboard',headers={**self.admin,'X-Forwarded-For':'127.0.0.1'})
            self.assertEqual(local.status_code,200,local.text)

    def test_local_management_skip_accepts_existing_password_session_without_enrolling_mfa(self):
        with SessionLocal() as db:
            member=db.get(models.ManagementMember,self.f.fixture.owner);member.mfa_enabled=False;db.commit()
            before=(member.mfa_enabled,member.mfa_secret,member.session_epoch,member.last_totp_step)
        with patch.dict(os.environ,{'LOCAL_SKIP_MFA':'1'}):
            status=self.local.get('/api/management/mfa/status',headers=self.management)
            self.assertEqual(status.status_code,200,status.text);self.assertTrue(status.json()['verified']);self.assertTrue(status.json()['skipped']);self.assertFalse(status.json()['enrolled'])
            response=self.local.get('/api/management/organizations',headers=self.management);self.assertEqual(response.status_code,200,response.text)
        with SessionLocal() as db:
            member=db.get(models.ManagementMember,self.f.fixture.owner)
            self.assertEqual(before,(member.mfa_enabled,member.mfa_secret,member.session_epoch,member.last_totp_step))
    def test_local_admin_skip_covers_both_auth_guards_and_context_without_enrolling(self):
        with SessionLocal() as db:
            security=db.get(models.OrganizationAdminSecurity,self.f.owner['user_id']);security.mfa_enabled=False;db.commit()
        with patch.dict(os.environ,{'LOCAL_SKIP_MFA':'1'}):
            context=self.local.get('/api/admin/context',headers=self.admin)
            self.assertEqual(context.status_code,200,context.text);self.assertTrue(context.json()['mfa']['skipped']);self.assertTrue(context.json()['mfa']['verified']);self.assertFalse(context.json()['mfa']['enrolled'])
            response=self.local.get('/api/admin/dashboard',headers=self.admin);self.assertEqual(response.status_code,200,response.text)
        with SessionLocal() as db:self.assertFalse(db.get(models.OrganizationAdminSecurity,self.f.owner['user_id']).mfa_enabled)
    def test_flag_off_immediately_requires_mfa_for_the_same_sessions(self):
        with patch.dict(os.environ,{'LOCAL_SKIP_MFA':'1'}):
            self.assertEqual(self.local.get('/api/admin/dashboard',headers=self.admin).status_code,200)
        with patch.dict(os.environ,{'LOCAL_SKIP_MFA':'0'}):
            for path,headers in [('/api/admin/dashboard',self.admin),('/api/management/organizations',self.management)]:
                self.assertEqual(self.local.get(path,headers=headers).status_code,403)
            status=self.local.get('/api/management/mfa/status',headers=self.management).json();self.assertFalse(status['verified']);self.assertFalse(status['skipped'])
    def test_remote_clients_cannot_skip_even_with_a_spoofed_forwarded_header(self):
        with patch.dict(os.environ,{'LOCAL_SKIP_MFA':'1'}):
            for path,headers in [('/api/admin/dashboard',self.admin),('/api/management/organizations',self.management)]:
                response=self.remote.get(path,headers={**headers,'X-Forwarded-For':'127.0.0.1'});self.assertEqual(response.status_code,403,response.text)
            self.assertFalse(self.remote.get('/api/management/mfa/status',headers=self.management).json()['skipped'])
    def test_production_cannot_skip_even_on_loopback(self):
        with patch.dict(os.environ,{'LOCAL_SKIP_MFA':'1'}),patch('runtime_config.PRODUCTION',True):
            for path,headers in [('/api/admin/dashboard',self.admin),('/api/management/organizations',self.management)]:
                response=self.local.get(path,headers=headers);self.assertEqual(response.status_code,403,response.text)
    def test_skip_still_requires_signed_in_enabled_members_and_correct_roles(self):
        with patch.dict(os.environ,{'LOCAL_SKIP_MFA':'1'}):
            self.assertEqual(self.local.get('/api/management/organizations').status_code,401)
            self.assertEqual(self.local.get('/api/admin/dashboard').status_code,401)
            self.assertEqual(self.local.get('/api/management/organizations',headers=self.admin).status_code,403)
            self.assertEqual(self.local.get('/api/admin/dashboard',headers=self.management).status_code,403)
            with SessionLocal() as db:db.get(models.ManagementMember,self.f.fixture.owner).enabled=False;db.commit()
            self.assertEqual(self.local.get('/api/management/organizations',headers=self.management).status_code,403)
    def test_password_login_does_not_falsely_issue_verified_mfa_claims(self):
        with SessionLocal() as db:
            admin=db.get(models.User,self.f.owner['user_id']);email=admin.email
            security=db.get(models.OrganizationAdminSecurity,admin.id);security.mfa_enabled=False;db.commit()
        with patch.dict(os.environ,{'LOCAL_SKIP_MFA':'1'}):
            response=self.local.post('/api/auth/login',json={'email':email,'password':'test-invited-passphrase'})
            self.assertEqual(response.status_code,200,response.text)
            claims=auth.jwt.decode(response.json()['access_token'],auth.SECRET_KEY,algorithms=[auth.ALGORITHM])
            self.assertNotIn('admin_mfa',claims);self.assertNotIn('management_mfa',claims)
            denied=self.local.post('/api/auth/login',json={'email':email,'password':'incorrect password'});self.assertEqual(denied.status_code,401)
        with SessionLocal() as db:self.assertFalse(db.get(models.OrganizationAdminSecurity,self.f.owner['user_id']).mfa_enabled)


if __name__=='__main__':unittest.main()

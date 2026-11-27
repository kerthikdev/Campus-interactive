"""Existing-account sign-in never resets passwords or uses a shared fallback."""
import hashlib
import unittest
import uuid
import test_management_portal as base
from test_management_portal import models, SessionLocal, auth

class ExistingLoginTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls): base.ManagementPortalTests.setUpClass();cls.client=base.ManagementPortalTests.client
    def account(self,email=None,stored=None,name='Existing student'):
        uid=str(uuid.uuid4());email=email or uid+'@example.test';password='Existing-account-test-passphrase'
        with SessionLocal() as db:
            db.add(models.User(id=uid,email=email,name=name,role='student',is_active=True,hashed_password=stored or auth.get_password_hash(password)));db.commit()
        return uid,email,password
    def login(self,email,password):return self.client.post('/api/auth/login',json={'email':email,'password':password})
    def test_existing_email_is_case_insensitive_and_does_not_require_a_new_code(self):
        email='Legacy-'+uuid.uuid4().hex+'@Example.Test';uid,email,password=self.account(email=email)
        response=self.login('  '+email.lower()+'  ',password);self.assertEqual(response.status_code,200,response.text)
        profile=self.client.get('/api/auth/me',headers={'Authorization':'Bearer '+response.json()['access_token']})
        self.assertEqual(profile.status_code,200);self.assertEqual(profile.json()['id'],uid);self.assertFalse(profile.json()['onboardingRequired'])
    def test_wrong_and_common_passwords_do_not_authenticate_or_modify_existing_hash(self):
        uid,email,password=self.account()
        with SessionLocal() as db:before=db.get(models.User,uid).hashed_password
        for wrong in ('wrong-password','password','student','LeoStudent@2026'):
            response=self.login(email,wrong);self.assertEqual(response.status_code,401,response.text);self.assertNotIn('access_token',response.json())
        with SessionLocal() as db:self.assertEqual(db.get(models.User,uid).hashed_password,before)
        self.assertEqual(self.login(email,password).status_code,200)
    def test_legacy_password_migrates_only_after_a_valid_password(self):
        password='Existing-account-test-passphrase';stored=hashlib.sha256(('learnhub_salt_'+password).encode()).hexdigest();uid,email,_=self.account(stored=stored)
        self.assertEqual(self.login(email,'wrong-password').status_code,401)
        with SessionLocal() as db:self.assertEqual(db.get(models.User,uid).hashed_password,stored)
        self.assertEqual(self.login(email,password).status_code,200)
        with SessionLocal() as db:self.assertTrue(db.get(models.User,uid).hashed_password.startswith('pbkdf2_sha256$'))
    def test_missing_accounts_and_ambiguous_email_records_fail_without_creating_an_identity(self):
        email=uuid.uuid4().hex+'@example.test'
        self.assertEqual(self.login(email,'not-a-password').status_code,401)
        with SessionLocal() as db:self.assertIsNone(db.query(models.User).filter_by(email=email).first())
        _,_,password=self.account(email=email);self.account(email=email.upper())
        self.assertEqual(self.login(email,password).status_code,401)

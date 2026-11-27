"""Recoverable admin-only join codes keep the existing admission contract."""
import unittest,uuid
from unittest.mock import patch
from cryptography.fernet import Fernet
import test_batch_connections as B
from test_management_portal import SessionLocal,models


class SavedBatchCodeTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):B.BatchConnectionTests.setUpClass()
    def setUp(self):
        self.f=B.BatchConnectionTests();self.f.setUp()
    def settings(self,batch=None):return self.f.admin('/batches/'+(batch or self.f.batch)['id']+'/settings')
    def test_saved_code_returns_after_a_new_request_without_exposing_ciphertext(self):
        code=self.f.code();first=self.settings();second=self.settings()
        self.assertEqual(first['reference'],self.f.batch['code']);self.assertTrue(first['canCreate'])
        self.assertEqual(first['codes'][0]['code'],code['code']);self.assertEqual(second['codes'][0]['code'],code['code'])
        with SessionLocal() as db:
            secret=db.get(models.BatchJoinCodeSecret,code['id']);self.assertNotIn(code['code'],secret.encrypted_code)
            self.assertNotEqual(db.get(models.BatchJoinCode,code['id']).code_hash,code['code'])
        self.assertNotIn('encrypted_code',str(first));self.assertNotIn(code['code'],str(self.f.admin('/batches/'+self.f.batch['id'])))
        self.assertNotIn(code['code'],str(self.f.admin('/batches/'+self.f.batch['id']+'/admission')))
    def test_initial_batch_creation_also_saves_the_shared_code(self):
        response=self.f.admin('/batches',{'name':'Saved initial code','code':'SAVED-'+uuid.uuid4().hex[:8],'course_id':'c1','issue_join_code':True,'starts_at':'2026-01-01','ends_at':'2030-01-01','timezone':'Asia/Kolkata','capacity':10,'mode':'live_online'})
        secret=response['joinCode']['code'];settings=self.settings(response)
        self.assertEqual(settings['codes'][0]['code'],secret)
    def test_legacy_hashes_are_not_replaced_or_reissued_by_reading_settings(self):
        code=self.f.code()
        with SessionLocal() as db:db.delete(db.get(models.BatchJoinCodeSecret,code['id']));db.commit()
        settings=self.settings();self.assertEqual(len(settings['codes']),1);self.assertIsNone(settings['codes'][0]['code'])
        preview=self.f.call('/api/batch-onboarding/preview',{'code':code['code']});self.assertEqual(preview['batch']['id'],self.f.batch['id'])
        with SessionLocal() as db:self.assertIsNone(db.get(models.BatchJoinCode,code['id']).revoked_at)
    def test_only_the_operating_organization_admin_can_retrieve_codes(self):
        code=self.f.code();path='/api/admin/batches/'+self.f.batch['id']+'/settings'
        for headers in [self.f.sh,self.f.th,self.f.f.fixture.headers]:
            response=self.f.client.get(path,headers=headers);self.assertEqual(response.status_code,403,response.text);self.assertNotIn(code['code'],response.text)
        other=self.f.f.__class__();other.setUp()
        response=self.f.client.get(path,headers=other.headers);self.assertEqual(response.status_code,404,response.text)
    def test_regeneration_saves_replacement_and_hides_the_revoked_secret(self):
        code=self.f.code();replacement=self.f.admin('/batches/'+self.f.batch['id']+'/join-codes/'+code['id']+'/regenerate',{'expires_at':'2030-01-01T00:00:00Z','max_uses':5,'requires_approval':True,'reason':'Replace the batch onboarding code'})
        rows={row['id']:row for row in self.settings()['codes']}
        self.assertIsNone(rows[code['id']]['code']);self.assertTrue(rows[code['id']]['revoked']);self.assertEqual(rows[replacement['id']]['code'],replacement['code'])
        self.f.call('/api/batch-onboarding/preview',{'code':code['code']},expected=400)
    def test_unavailable_encryption_key_does_not_break_settings_or_rotate_codes(self):
        code=self.f.code()
        with patch('batch_connections.A.cipher',return_value=Fernet(Fernet.generate_key())):
            value=self.settings();self.assertIsNone(value['codes'][0]['code'])
        self.assertEqual(self.settings()['codes'][0]['code'],code['code'])
    def test_deleting_an_unused_batch_cleans_up_its_encrypted_codes(self):
        batch=self.f.f.cohort();code=self.f.code(batch=batch)
        self.f.admin('/batches/'+batch['id'],{'revision':batch['revision'],'confirm_code':batch['code'],'reason':'Remove an unused setup batch'},method='DELETE')
        with SessionLocal() as db:
            self.assertIsNone(db.get(models.BatchJoinCodeSecret,code['id']));self.assertIsNone(db.get(models.BatchJoinCode,code['id']))


if __name__=='__main__':unittest.main()

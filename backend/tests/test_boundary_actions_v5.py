import uuid
import unittest
import test_organization_portal as base
from test_management_portal import models,SessionLocal

class V5BoundaryActionsTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):base.OrganizationAdminTests.setUpClass()
    def setUp(self):self.f=base.OrganizationAdminTests();self.f.setUp();self.client=self.f.client
    def test_personal_calendar_is_private_and_validates_dates(self):
        first=self.f.fixture.identity();second=self.f.fixture.identity();a=self.f.fixture.header(first);b=self.f.fixture.header(second)
        saved=self.client.post('/api/calendar',headers=a,json={'title':'PRIVATE-QA-CALENDAR','startDate':'2026-12-01T10:00:00Z','endDate':'2026-12-01T11:00:00Z'});self.assertEqual(saved.status_code,200,saved.text)
        own=self.client.get('/api/calendar',headers=a);self.assertEqual(own.status_code,200);self.assertIn('PRIVATE-QA-CALENDAR',own.text)
        other=self.client.get('/api/calendar',headers=b);self.assertEqual(other.status_code,200);self.assertNotIn('PRIVATE-QA-CALENDAR',other.text)
        self.assertEqual(self.client.post('/api/calendar',headers=a,json={'title':'Invalid date','startDate':'nonsense'}).status_code,422)
        self.assertEqual(self.client.post('/api/calendar',headers=a,json={'title':'Bad order','startDate':'2026-12-02','endDate':'2026-12-01'}).status_code,400)
    def test_invitation_revocation_buttons_block_redemption(self):
        teacher=self.f.invite_join('trainer');th={'Authorization':'Bearer '+teacher['access_token'],'X-Organization-ID':self.f.org['id']}
        admin_invite=self.f.api('/invitations','POST',{'role':'trainer','email':uuid.uuid4().hex+'@example.test'}).json()
        self.assertEqual(self.f.api('/invitations/'+admin_invite['id']+'/revoke','POST',{}).status_code,200)
        invite=self.client.post('/api/trainer/invitations',headers=th,json={'role':'student','email':uuid.uuid4().hex+'@example.test'}).json()
        self.assertEqual(self.client.post('/api/trainer/invitations/'+invite['id']+'/revoke',headers=th,json={}).status_code,200)
        for value in [admin_invite,invite]:
            response=self.client.post('/api/auth/register',json={'name':'Revoked invite QA','email':value['email'],'password':'QA-registration-only','referral_code':value['code']});self.assertEqual(response.status_code,400,response.text)
        created=self.f.fixture.org();invitation=created['invitation'];response=self.client.post('/api/management/invitations/'+invitation['id']+'/revoke',headers=self.f.fixture.headers);self.assertEqual(response.status_code,200,response.text)
    def test_management_edit_export_and_invoice_document_buttons(self):
        owner=self.f.fixture.headers;oid=self.f.org['id']
        revision=self.client.get('/api/management/organizations/'+oid,headers=owner).json()['revision']
        result=self.client.patch('/api/management/organizations/'+oid,headers=owner,json={'revision':revision,'name':'V5 renamed academy','contact_name':'QA Contact','contact_email':'qa@example.test','billing_email':'billing@example.test','internal_notes':'Private operational note','reason':'Correct QA organization details'});self.assertEqual(result.status_code,200,result.text)
        export=self.client.get('/api/management/organizations-export',headers=owner);self.assertEqual(export.status_code,200,export.text);self.assertIn('V5 renamed academy',export.text);self.assertNotIn('Private operational note',export.text)
        invoice=self.f.fixture.invoice(self.f.org);document=self.client.get('/api/management/invoices/'+invoice['id']+'/document',headers=owner);self.assertEqual(document.status_code,200);self.assertIn(invoice['number'],document.text);self.assertIn('attachment;',document.headers['Content-Disposition'])
        self.assertEqual(self.client.get('/api/management/mfa/status',headers=owner).status_code,200)
        teacher=self.f.invite_join('trainer');th={'Authorization':'Bearer '+teacher['access_token'],'X-Organization-ID':oid}
        self.assertEqual(self.client.get('/api/management/organizations-export',headers=th).status_code,403)
    def test_csv_batch_binding_rejects_another_trainer_or_closed_batch(self):
        teacher=self.f.invite_join('trainer');other=self.f.invite_join('trainer');batch=self.f.cohort(teacher['user_id'])
        payload={'content':'email\n'+uuid.uuid4().hex+'@example.test','role':'student','trainer_id':other['user_id'],'batch_id':batch['id']}
        self.assertEqual(self.f.api('/imports/preview','POST',payload).status_code,400)
        changed=self.f.api('/batches/'+batch['id']+'/delivery','POST',{'revision':batch['revision'],'status':'canceled','lead_trainer_id':teacher['user_id'],'reason':'Close isolated QA batch'});self.assertEqual(changed.status_code,200)
        self.assertEqual(self.f.api('/imports/preview','POST',{**payload,'trainer_id':teacher['user_id']}).status_code,400)

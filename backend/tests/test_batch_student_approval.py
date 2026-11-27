"""Students, pending requests and onboarding must describe the same enrollment."""
import unittest
import test_shared_batch_onboarding as S
from test_management_portal import SessionLocal,models


class BatchStudentApprovalTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):S.SharedBatchCodeTests.setUpClass()
    def setUp(self):
        self.s=S.SharedBatchCodeTests();self.s.setUp();self.f=self.s.f;self.client=self.s.client;self.batch=self.s.batch
    def detail(self):
        response=self.f.api('/batches/'+self.batch['id']);self.assertEqual(response.status_code,200,response.text);return response.json()
    def approve(self,request,expected=200):
        response=self.f.api('/batches/'+self.batch['id']+'/enrollment-requests/'+request['id'],'POST',{'revision':request['revision'],'status':'approved','reason':'Approve the student for this batch'})
        self.assertEqual(response.status_code,expected,response.text);return response.json()
    def assert_connected(self,headers):
        profile=self.s.call('/api/auth/me',headers);self.assertFalse(profile['onboardingRequired'])
        requests=self.s.call('/api/learning-work/join/requests',headers)
        self.assertEqual(requests[0]['status'],'approved');self.assertTrue(requests[0]['enrollmentActive'])
        detail=self.detail();self.assertEqual(detail['pendingStudents'],0);self.assertEqual(detail['students'],1)
    def test_pending_student_is_visible_to_admin_and_approval_connects_the_workspace(self):
        account,headers=self.s.account();request=self.s.join(headers)
        before=self.detail();self.assertEqual(before['students'],0);self.assertEqual(before['pendingStudents'],1)
        admission=self.f.api('/batches/'+self.batch['id']+'/admission').json()
        self.assertEqual(admission['requests'][0]['studentId'],account['user_id']);self.assertIn('@',admission['requests'][0]['studentEmail'])
        self.s.call('/api/learning-work/batches/'+self.batch['id']+'/hub',headers,expected=404)
        self.approve(request);self.assert_connected(headers)
        hub=self.s.call('/api/learning-work/batches/'+self.batch['id']+'/hub',headers);self.assertEqual(hub['batch']['id'],self.batch['id'])
    def test_direct_admin_enrollment_resolves_the_existing_request_and_onboarding(self):
        account=self.f.invite_join('student');headers={'Authorization':'Bearer '+account['access_token']}
        self.s.join(headers)
        response=self.f.api('/batches/'+self.batch['id']+'/enrollments','POST',{'student_id':account['user_id'],'status':'enrolled','reason':'Enroll the known student directly'})
        self.assertEqual(response.status_code,200,response.text);self.assert_connected(headers)
    def test_admin_intake_resolves_a_pending_request_for_an_existing_member(self):
        account=self.f.invite_join('student');headers={'Authorization':'Bearer '+account['access_token']}
        self.s.join(headers)
        with SessionLocal() as db:email=db.get(models.User,account['user_id']).email
        response=self.f.api('/students/intake','POST',{'name':'Known student','email':email,'batch_ids':[self.batch['id']],'reason':'Confirm the existing student and batch'})
        self.assertEqual(response.status_code,200,response.text);self.assert_connected(headers)
    def test_full_batch_keeps_the_unapproved_request_and_onboarding_unchanged(self):
        with SessionLocal() as db:db.get(models.OrganizationBatch,self.batch['id']).capacity=1;db.commit()
        _,first=self.s.account();self.approve(self.s.join(first))
        account,second=self.s.account();request=self.s.join(second)
        self.approve(request,expected=409)
        detail=self.detail();self.assertEqual(detail['students'],1);self.assertEqual(detail['pendingStudents'],1)
        self.assertTrue(self.s.call('/api/auth/me',second)['onboardingRequired'])
        with SessionLocal() as db:
            row=db.get(models.BatchEnrollmentRequest,request['id']);self.assertEqual(row.status,'pending');self.assertEqual(row.revision,request['revision'])
            self.assertIsNone(db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=self.batch['id'],student_id=account['user_id']).first())
    def test_trainer_requests_do_not_count_as_student_requests(self):
        _,headers=self.s.account('trainer');self.s.join(headers)
        detail=self.detail();self.assertEqual(detail['students'],0);self.assertEqual(detail['pendingStudents'],0)


if __name__=='__main__':unittest.main()

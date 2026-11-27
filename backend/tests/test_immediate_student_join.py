"""Valid shared codes enroll students directly; trainer authority stays approved."""
import unittest,uuid
from datetime import datetime,timedelta
import test_shared_batch_onboarding as S
from test_management_portal import SessionLocal,models


class ImmediateStudentJoinTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):S.SharedBatchCodeTests.setUpClass()
    def setUp(self):
        self.s=S.SharedBatchCodeTests();self.s.setUp();self.f=self.s.f;self.batch=self.s.batch
    def new_code(self):
        response=self.f.api('/batches/'+self.batch['id']+'/join-codes','POST',{'expires_at':'2035-01-01T00:00:00Z','max_uses':10,'reason':'Share an immediate student enrollment code'})
        self.assertEqual(response.status_code,200,response.text);return response.json()
    def test_new_batch_and_additional_codes_enroll_students_immediately_by_default(self):
        response=self.f.api('/batches','POST',{'name':'Immediate student batch','code':uuid.uuid4().hex[:10],'course_ids':['c1'],'starts_at':'2020-01-01','ends_at':'2035-01-01','timezone':'Asia/Kolkata','capacity':5,'mode':'live_online','initial_status':'enrollment_open','issue_join_code':True})
        self.assertEqual(response.status_code,200,response.text);batch=response.json()
        account,headers=self.s.account()
        preview=self.s.call('/api/batch-onboarding/preview',headers,{'code':batch['joinCode']['code']});self.assertFalse(preview['requiresApproval'])
        result=self.s.join(headers,batch['joinCode']['code']);self.assertEqual(result['status'],'approved');self.assertTrue(result['enrollmentActive']);self.assertFalse(result['requiresApproval'])
        self.assertFalse(self.s.call('/api/auth/me',headers)['onboardingRequired'])
        code=self.new_code();self.assertFalse(code['requiresApproval'])
        _,second=self.s.account();self.assertEqual(self.s.join(second,code['code'])['status'],'approved')
    def test_pending_retry_after_policy_change_does_not_consume_another_use(self):
        account,headers=self.s.account();request=self.s.join(headers)
        with SessionLocal() as db:
            code=db.query(models.BatchJoinCode).filter_by(batch_id=self.batch['id']).one();code.requires_approval=False;code.max_uses=code.uses;db.commit()
        joined=self.s.join(headers);self.assertEqual(joined['id'],request['id']);self.assertEqual(joined['status'],'approved')
        retry=self.s.call('/api/learning-work/join/requests',headers,{'code':self.s.code});self.assertEqual(retry['id'],request['id'])
        with SessionLocal() as db:
            self.assertEqual(db.query(models.BatchJoinCode).filter_by(batch_id=self.batch['id']).one().uses,1)
            self.assertEqual(db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=self.batch['id'],student_id=account['user_id']).count(),1)
    def test_new_immediate_code_connects_an_existing_waiting_request(self):
        account,headers=self.s.account();request=self.s.join(headers);code=self.new_code()
        joined=self.s.join(headers,code['code']);self.assertEqual(joined['id'],request['id']);self.assertEqual(joined['status'],'approved')
        with SessionLocal() as db:
            self.assertEqual(db.query(models.BatchEnrollmentRequest).filter_by(batch_id=self.batch['id'],student_id=account['user_id']).count(),1)
            self.assertEqual(db.get(models.BatchJoinCode,code['id']).uses,1)
    def test_confirmation_checks_the_identity_policy_and_code_expiry(self):
        _,headers=self.s.account();request=self.s.join(headers);path='/api/learning-work/join/requests/'+request['id']+'/confirm'
        _,other=self.s.account();self.s.call(path,other,{},expected=404)
        self.s.call(path,headers,{},expected=409)
        with SessionLocal() as db:
            code=db.query(models.BatchJoinCode).filter_by(batch_id=self.batch['id']).one();code.requires_approval=False;code.expires_at=datetime.utcnow()-timedelta(seconds=1);db.commit()
        self.s.call(path,headers,{},expected=400)
        with SessionLocal() as db:self.assertEqual(db.get(models.BatchEnrollmentRequest,request['id']).status,'pending')
    def test_capacity_stays_enforced_and_retry_succeeds_when_a_seat_is_available(self):
        member=self.f.invite_join('student')
        with SessionLocal() as db:db.get(models.OrganizationBatch,self.batch['id']).capacity=1;db.commit()
        response=self.f.api('/batches/'+self.batch['id']+'/enrollments','POST',{'student_id':member['user_id'],'status':'enrolled','reason':'Use the single available batch seat'});self.assertEqual(response.status_code,200,response.text)
        _,headers=self.s.account();request=self.s.join(headers);path='/api/learning-work/join/requests/'+request['id']+'/confirm'
        with SessionLocal() as db:db.query(models.BatchJoinCode).filter_by(batch_id=self.batch['id']).one().requires_approval=False;db.commit()
        self.s.call(path,headers,{},expected=409)
        response=self.f.api('/batches/'+self.batch['id']+'/enrollments','POST',{'student_id':member['user_id'],'status':'withdrawn','reason':'Release this batch seat for another student'});self.assertEqual(response.status_code,200,response.text)
        result=self.s.call(path,headers,{});self.assertEqual(result['status'],'approved');self.assertTrue(result['enrollmentActive'])
    def test_an_immediate_student_code_still_requires_trainer_approval(self):
        code=self.new_code();account,headers=self.s.account('trainer')
        result=self.s.join(headers,code['code']);self.assertEqual(result['status'],'pending')
        with SessionLocal() as db:
            self.assertEqual(db.get(models.User,account['user_id']).role,'student')
            self.assertIsNone(db.query(models.OrganizationMembership).filter_by(user_id=account['user_id']).first())


if __name__=='__main__':unittest.main()

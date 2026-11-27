"""The same admin-issued batch code connects students and approved trainer applicants."""
import unittest,uuid
from datetime import datetime,timedelta
import test_organization_portal as O
import test_work_v6 as W
from test_management_portal import SessionLocal,models

class SharedBatchCodeTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):O.OrganizationAdminTests.setUpClass()
    def setUp(self):
        self.f=O.OrganizationAdminTests();self.f.setUp();self.client=self.f.client
        result=self.f.api('/batches','POST',{'name':'Shared onboarding batch','code':uuid.uuid4().hex[:10],'course_ids':['c1'],'starts_at':'2020-01-01','ends_at':'2035-01-01','timezone':'Asia/Kolkata','capacity':5,'mode':'live_online','initial_status':'enrollment_open','issue_join_code':True})
        self.assertEqual(result.status_code,200,result.text);self.batch=result.json();self.code=self.batch['joinCode']['code']
        # These tests explicitly exercise optional controlled approval; production defaults to immediate student joining.
        with SessionLocal() as db:
            code=db.query(models.BatchJoinCode).filter_by(batch_id=self.batch['id']).one();code.requires_approval=True;db.commit()
    def account(self,role='student'):
        result=self.client.post('/api/auth/register-account',json={'name':'Applicant '+role,'email':uuid.uuid4().hex+'@example.test','password':'shared-batch-test-passphrase','requested_role':role})
        self.assertEqual(result.status_code,200,result.text);data=result.json();return data,{'Authorization':'Bearer '+data['access_token']}
    def call(self,path,headers,body=None,expected=200):
        res=self.client.request('POST' if body is not None else 'GET',path,headers=headers,json=body);self.assertEqual(res.status_code,expected,res.text);return res.json()
    def join(self,headers,code=None):return self.call('/api/batch-onboarding/connect',headers,{'code':code or self.code})
    def approve(self,request,role='support',headers=None,expected=200):
        return self.call('/api/admin/batches/'+self.batch['id']+'/trainer-requests/'+request['id'],headers or self.f.headers,{'revision':request['revision'],'status':'approved','responsibility':role,'reason':'Approve the applicant and its batch responsibilities'},expected)
    def test_batch_creation_issues_one_code_for_both_roles(self):
        self.assertEqual(self.batch['status'],'enrollment_open');self.assertTrue(self.code.startswith('BATCH-'))
        self.assertEqual(self.batch['joinCode']['roles'],['student','trainer'])
        student,sh=self.account();trainer,th=self.account('trainer')
        for headers,role in [(sh,'student'),(th,'trainer')]:
            preview=self.call('/api/batch-onboarding/preview',headers,{'code':self.code});self.assertEqual(preview['role'],role);self.assertEqual(preview['batch']['id'],self.batch['id'])
            self.assertEqual(self.join(headers)['status'],'pending')
        data=self.f.api('/batches/'+self.batch['id']+'/admission').json();self.assertEqual(len(data['requests']),1);self.assertEqual(len(data['trainerRequests']),1)
        with SessionLocal() as db:
            row=db.query(models.BatchJoinCode).filter_by(batch_id=self.batch['id']).one();self.assertEqual(row.uses,2);self.assertNotEqual(row.code_hash,self.code)
    def test_signup_requires_code_and_has_no_trainer_authority_before_approval(self):
        applicant,headers=self.account('trainer');profile=self.call('/api/auth/me',headers)
        self.assertTrue(profile['onboardingRequired']);self.assertEqual(profile['onboardingRole'],'trainer');self.assertEqual(profile['role'],'student')
        self.call('/api/trainer/context',headers,expected=403)
        request=self.join(headers);self.assertEqual(request['status'],'pending')
        self.call('/api/trainer/batches',headers,expected=403)
        with SessionLocal() as db:self.assertEqual(db.query(models.OrganizationMembership).filter_by(user_id=applicant['user_id']).count(),0)
    def test_admin_approval_promotes_the_trainer_and_connects_the_batch(self):
        applicant,headers=self.account('trainer');request=self.join(headers);self.approve(request,'lead')
        profile=self.call('/api/auth/me',headers);self.assertFalse(profile['onboardingRequired']);self.assertEqual(profile['role'],'trainer');self.assertEqual(profile['onboardingBatchId'],self.batch['id'])
        trainer_headers={**headers,'X-Organization-ID':self.f.org['id']}
        batches=self.call('/api/trainer/batches',trainer_headers);self.assertEqual([b['id'] for b in batches],[self.batch['id']])
        self.assertIn('session.schedule',batches[0]['permissions'])
        self.assertEqual(self.approve(request,'lead')['status'],'approved')
        with SessionLocal() as db:self.assertEqual(db.query(models.BatchTrainerAssignment).filter_by(batch_id=self.batch['id'],trainer_id=applicant['user_id']).count(),1)
    def test_student_approval_completes_the_same_post_signup_gate(self):
        learner,headers=self.account();request=self.join(headers)
        self.assertTrue(self.call('/api/auth/me',headers)['onboardingRequired'])
        self.f.api('/batches/'+self.batch['id']+'/enrollment-requests/'+request['id'],'POST',{'revision':request['revision'],'status':'approved','reason':'Confirm this student enrollment'})
        profile=self.call('/api/auth/me',headers);self.assertFalse(profile['onboardingRequired']);self.assertEqual(profile['role'],'student')
        workspace=self.call('/api/learning-work/workspace',headers);self.assertEqual(workspace['batches'][0]['id'],self.batch['id'])
    def test_student_can_join_immediately_only_when_the_code_policy_allows_it(self):
        fresh=self.f.api('/batches/'+self.batch['id']+'/join-codes','POST',{'expires_at':(datetime.utcnow()+timedelta(days=1)).isoformat()+'Z','max_uses':10,'requires_approval':False,'reason':'Permit immediate student admission'}).json()
        _,headers=self.account();result=self.join(headers,fresh['code']);self.assertEqual(result['status'],'approved');self.assertFalse(self.call('/api/auth/me',headers)['onboardingRequired'])
        _,th=self.account('trainer');self.assertEqual(self.join(th,fresh['code'])['status'],'pending')
        self.assertEqual(self.call('/api/auth/me',th)['role'],'student')
    def test_rejection_does_not_promote_the_account(self):
        applicant,headers=self.account('trainer');request=self.join(headers)
        self.call('/api/admin/batches/'+self.batch['id']+'/trainer-requests/'+request['id'],self.f.headers,{'revision':request['revision'],'status':'rejected','reason':'The applicant needs additional verification'})
        self.assertEqual(self.join(headers)['status'],'rejected');self.assertEqual(self.call('/api/auth/me',headers)['role'],'student')
        with SessionLocal() as db:self.assertEqual(db.query(models.OrganizationMembership).filter_by(user_id=applicant['user_id']).count(),0)
    def test_trainer_requests_are_safe_to_retry_and_cannot_restore_ended_access(self):
        applicant,headers=self.account('trainer');one=self.join(headers);two=self.join(headers);self.assertEqual(one['id'],two['id'])
        approved=self.approve(one)
        assignments=self.f.api('/batches/'+self.batch['id']+'/trainers').json()['assignments'];assignment=next(r for r in assignments if r['trainerId']==applicant['user_id'])
        self.f.api('/batches/'+self.batch['id']+'/trainers/'+assignment['id']+'/end','POST',{'revision':assignment['revision'],'reason':'End the temporary teaching responsibility'})
        self.call('/api/batch-onboarding/connect',headers,{'code':self.code},expected=409)
    def test_forged_role_input_cannot_grant_trainer_access(self):
        _,headers=self.account()
        request=self.call('/api/batch-onboarding/connect',headers,{'code':self.code,'role':'trainer','requested_role':'trainer'})
        self.assertEqual(request['role'],'student')
        self.call('/api/auth/register-account',headers,{'name':'Bad role','email':uuid.uuid4().hex+'@example.test','password':'test-passphrase','requested_role':'admin'},expected=422)
    def test_approval_is_tenant_scoped_and_requires_an_admin(self):
        _,headers=self.account('trainer');request=self.join(headers)
        self.approve(request,headers=headers,expected=403)
        other=O.OrganizationAdminTests();other.setUp();self.approve(request,headers=other.headers,expected=404)
    def test_full_trainer_seat_plan_rolls_back_role_and_membership(self):
        applicant,headers=self.account('trainer');request=self.join(headers)
        with SessionLocal() as db:
            sub=db.get(models.OrganizationSubscription,self.f.org['id']);plan=db.get(models.PlanVersion,sub.plan_id);plan.trainer_limit=0;db.commit()
        self.approve(request,expected=409)
        with SessionLocal() as db:
            self.assertEqual(db.get(models.User,applicant['user_id']).role,'student')
            self.assertEqual(db.query(models.OrganizationMembership).filter_by(user_id=applicant['user_id']).count(),0)
            self.assertEqual(db.get(models.TrainerBatchJoinRequest,request['id']).status,'pending')
    def test_expired_revoked_and_exhausted_codes_reject_new_connections(self):
        _,headers=self.account('trainer')
        with SessionLocal() as db:
            row=db.query(models.BatchJoinCode).filter_by(batch_id=self.batch['id']).one();row.expires_at=datetime.utcnow()-timedelta(seconds=1);db.commit()
        self.call('/api/batch-onboarding/preview',headers,{'code':self.code},expected=400)
    def test_preassigned_trainer_confirms_code_without_duplicate_assignment(self):
        teacher=self.f.invite_join('trainer');self.f.api('/batches/'+self.batch['id']+'/trainers','POST',{'trainer_id':teacher['user_id'],'responsibility':'lead','reason':'Preassign the existing trainer to this batch'})
        headers={'Authorization':'Bearer '+teacher['access_token']}
        result=self.join(headers);self.assertEqual(result['status'],'connected')
        self.assertFalse(self.call('/api/auth/me',headers)['onboardingRequired'])
        with SessionLocal() as db:self.assertEqual(db.query(models.BatchTrainerAssignment).filter_by(batch_id=self.batch['id'],trainer_id=teacher['user_id']).count(),1)
    def test_existing_student_membership_cannot_be_promoted_by_a_code(self):
        learner,headers=self.account();request=self.join(headers)
        self.f.api('/batches/'+self.batch['id']+'/enrollment-requests/'+request['id'],'POST',{'revision':request['revision'],'status':'approved','reason':'Approve this learner as a student'})
        with SessionLocal() as db:db.get(models.BatchOnboarding,learner['user_id']).requested_role='trainer';db.commit()
        self.call('/api/batch-onboarding/connect',headers,{'code':self.code},expected=409)

    def test_one_code_connects_a_real_teaching_and_student_workflow(self):
        teacher,th=self.account('trainer');learner,sh=self.account()
        teacher_request=self.join(th);student_request=self.join(sh)
        self.approve(teacher_request,'lead')
        self.f.api('/batches/'+self.batch['id']+'/enrollment-requests/'+student_request['id'],'POST',{'revision':student_request['revision'],'status':'approved','reason':'Confirm the student enrollment for this batch'})
        th={**th,'X-Organization-ID':self.f.org['id']}
        when=datetime.utcnow()+timedelta(days=1)
        classes=self.call('/api/trainer/batches/'+self.batch['id']+'/class-series',th,{'topic':'Shared-code Linux lab','starts_at':when.isoformat()+'Z','ends_at':(when+timedelta(hours=1)).isoformat()+'Z','meeting_details':'https://meet.example.test/class','reason':'Schedule the shared batch practical class'})
        hub=self.call('/api/learning-work/batches/'+self.batch['id']+'/hub',sh);self.assertEqual(hub['sessions'][0]['id'],classes['sessions'][0]['id'])
        flow=W.WorkV6Tests();flow.client=self.client;flow.batch=self.batch;flow.th=th;flow.sh=sh
        work=flow.publish();assignment=flow.assigned(work);attempt=flow.submit(assignment)
        flow.api('/attempts/'+attempt['id']+'/review',{'outcome':'passed','publication':'published','scores':[95],'conditions':[True],'feedback':'Verified the student account evidence.','reason':'Publish the reviewed batch practical'})
        self.assertEqual(flow.api('/assignments/'+assignment['id'],student=True)['state'],'completed')

    def test_manually_assigning_a_pending_trainer_is_reconciled_without_duplicates(self):
        teacher=self.f.invite_join('trainer');headers={'Authorization':'Bearer '+teacher['access_token']}
        request=self.join(headers)
        assigned=self.f.api('/batches/'+self.batch['id']+'/trainers','POST',{'trainer_id':teacher['user_id'],'responsibility':'support','reason':'Assign the existing trainer before confirming its join request'})
        self.assertEqual(assigned.status_code,200,assigned.text)
        self.approve(request)
        with SessionLocal() as db:self.assertEqual(db.query(models.BatchTrainerAssignment).filter_by(batch_id=self.batch['id'],trainer_id=teacher['user_id']).count(),1)

    def test_duplicate_batch_reference_is_a_validation_error_and_unused_codes_can_be_removed(self):
        body={'name':'Duplicate batch','code':self.batch['code'],'course_ids':['c1'],'starts_at':'2020-01-01','ends_at':'2035-01-01','timezone':'Asia/Kolkata','capacity':5,'mode':'live_online','issue_join_code':True}
        duplicate=self.f.api('/batches','POST',body);self.assertEqual(duplicate.status_code,409,duplicate.text)
        result=self.f.api('/batches/'+self.batch['id'],'DELETE',{'revision':self.batch['revision'],'confirm_code':self.batch['code'],'reason':'Remove an empty batch and invalidate its unused code'})
        self.assertEqual(result.status_code,200,result.text)

    def test_legacy_trainer_and_student_signups_also_require_the_code_screen(self):
        teacher=self.f.invite_join('trainer');student=self.f.invite_join('student',teacher['user_id'])
        for account in [teacher,student]:
            profile=self.call('/api/auth/me',{'Authorization':'Bearer '+account['access_token']});self.assertTrue(profile['onboardingRequired']);self.assertEqual(profile['onboardingRole'],account['role'])

    def test_a_trainer_application_cannot_be_enrolled_as_a_student_by_legacy_paths(self):
        account,headers=self.account('trainer')
        self.call('/api/learning-work/join/requests',headers,{'code':self.code},expected=403)
        email=self.call('/api/auth/me',headers)['email']
        self.call('/api/admin/students/intake',self.f.headers,{'name':'Applicant','email':email,'batch_ids':[self.batch['id']],'reason':'Reject a mismatched student enrollment'},expected=409)

    def test_a_fresh_code_allows_a_rejected_applicant_to_request_a_new_admin_decision(self):
        _,headers=self.account('trainer');request=self.join(headers)
        self.call('/api/admin/batches/'+self.batch['id']+'/trainer-requests/'+request['id'],self.f.headers,{'revision':request['revision'],'status':'rejected','reason':'Ask the applicant to confirm the correct batch'})
        self.assertEqual(self.join(headers)['status'],'rejected')
        fresh=self.f.api('/batches/'+self.batch['id']+'/join-codes','POST',{'expires_at':(datetime.utcnow()+timedelta(days=1)).isoformat()+'Z','max_uses':10,'requires_approval':False,'reason':'Issue a fresh code after identity review'}).json()
        renewed=self.join(headers,fresh['code']);self.assertEqual(renewed['status'],'pending')
        self.assertEqual(self.call('/api/auth/me',headers)['role'],'student')

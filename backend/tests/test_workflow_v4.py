"""V4 integration: Management → Admin → Trainer → Student → reporting.
All organizations, identities, evidence and payments are isolated test records.
"""
import json
import uuid
import unittest
from datetime import datetime,timedelta
import test_organization_portal as organization_tests
from test_management_portal import models,SessionLocal,auth

class V4WorkflowTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):organization_tests.OrganizationAdminTests.setUpClass()
    def setUp(self):
        self.f=organization_tests.OrganizationAdminTests();self.f.setUp();self.client=self.f.client
    def trainer(self):
        account=self.f.invite_join('trainer')
        return account,{'Authorization':'Bearer '+account['access_token'],'X-Organization-ID':self.f.org['id']}
    def batch(self,trainer,capacity=10):return self.f.cohort(trainer['user_id'],capacity=capacity,status='in_progress')
    def invite(self,headers,batch=None):
        result=self.client.post('/api/trainer/invitations',headers=headers,json={'email':uuid.uuid4().hex+'@test.dev','role':'student','batch_id':batch['id'] if batch else None})
        self.assertEqual(result.status_code,200,result.text);return result.json()
    def test_complete_four_role_learning_and_reporting_handoff(self):
        trainer,headers=self.trainer()
        created=self.f.api('/batches','POST',{'name':'Connected DevOps','code':uuid.uuid4().hex[:12],'course_ids':['c1','c2'],'lead_trainer_id':trainer['user_id'],'starts_at':'2020-01-01','ends_at':'2030-01-01','timezone':'Asia/Kolkata','capacity':10,'mode':'live_online'})
        self.assertEqual(created.status_code,200,created.text);batch=created.json()
        started=self.f.api('/batches/'+batch['id']+'/delivery','POST',{'revision':batch['revision'],'status':'in_progress','lead_trainer_id':trainer['user_id'],'reason':'Begin connected learning delivery'});self.assertEqual(started.status_code,200)
        invitation=self.invite(headers,batch);student=self.f.fixture.redeem(invitation);student_headers={'Authorization':'Bearer '+student['access_token']}
        workspace=self.client.get('/api/learning-work/workspace',headers=student_headers);self.assertEqual(workspace.status_code,200,workspace.text);workspace=workspace.json()
        self.assertEqual({c['id'] for c in workspace['courses']},{'c1','c2'});self.assertEqual(workspace['batches'][0]['trainerId'],trainer['user_id'])
        prepared=self.client.post('/api/trainer/batches/'+batch['id']+'/records',headers=headers,json={'kind':'plan','lesson_id':'c2_m1_l1','title':'Network model','fields':{'Session objective':'Trace a request through the network stack'},'reason':'Prepare guided network exercise'})
        self.assertEqual(prepared.status_code,200,prepared.text)
        taught=self.client.post('/api/trainer/batches/'+batch['id']+'/records',headers=headers,json={'kind':'delivery','lesson_id':'c2_m1_l1','status':'taught','title':'Network model','reason':'Guided lesson delivered'})
        self.assertEqual(taught.status_code,200)
        self.assertEqual(self.client.get('/api/learning-work/workspace',headers=student_headers).json()['batches'][0]['progress']['done'],0)
        saved=self.client.post('/api/students/'+student['user_id']+'/progress',headers=student_headers,json={'lessonCompletion':{'l_1_guide':True,'c2_m1_l1':True}});self.assertEqual(saved.status_code,200,saved.text)
        teacher=self.client.get('/api/trainer/batches/'+batch['id'],headers=headers).json();self.assertEqual(teacher['students'][0]['progress']['done'],2)
        admin=self.f.api('/person/'+student['user_id']).json();self.assertEqual(admin['courses'][0]['done'],2)
        start=datetime.utcnow()-timedelta(hours=2)
        with SessionLocal() as db:db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=batch['id']).update({'created_at':start-timedelta(days=1)});db.commit()
        session=self.f.session(batch,trainer,start,start+timedelta(hours=1))
        completed=self.client.post('/api/trainer/sessions/'+session['id']+'/status',headers=headers,json={'revision':session['revision'],'status':'completed','reason':'Held the scheduled session'});self.assertEqual(completed.status_code,200,completed.text)
        attended=self.client.post('/api/trainer/sessions/'+session['id']+'/attendance',headers=headers,json={'revision':completed.json()['revision'],'reason':'Verified learner attendance','rows':[{'student_id':student['user_id'],'status':'present'}]});self.assertEqual(attended.status_code,200,attended.text)
        now=datetime.utcnow()
        assessment=self.client.post('/api/trainer/batches/'+batch['id']+'/assessments',headers=headers,json={'title':'Network diagnosis','kind':'written','objective':'Explain an observed network failure','instructions':'Provide the command output and reasoning behind the diagnosis.','opens_at':(now-timedelta(days=1)).isoformat()+'Z','due_at':(now+timedelta(days=1)).isoformat()+'Z','rubric':[{'name':'Diagnosis','max_score':100}],'status':'published','reason':'Release practical assessment'})
        self.assertEqual(assessment.status_code,200,assessment.text)
        submitted=self.client.post('/api/learning-work/assessments/'+assessment.json()['id']+'/submit',headers=student_headers,json={'text':'Verified the route and used a direct address test to isolate a DNS resolution failure.'});self.assertEqual(submitted.status_code,200,submitted.text)
        graded=self.client.post('/api/trainer/submissions/'+submitted.json()['id']+'/evaluation',headers=headers,json={'revision':submitted.json()['revision'],'scores':[95],'feedback':'Clear diagnosis with reproducible evidence.','private_notes':'Private reviewer mentoring detail','publish':True,'reason':'Publish verified rubric evaluation'});self.assertEqual(graded.status_code,200,graded.text)
        learner=self.client.get('/api/learning-work/workspace',headers=student_headers).json();self.assertEqual(learner['assessments'][0]['attempts'][0]['evaluation']['total'],95);self.assertEqual(learner['sessions'][0]['attendance'],'present')
        self.assertNotIn('Private reviewer mentoring detail',json.dumps(learner))
        operations=self.f.api('/workflow').json();self.assertEqual(operations['metrics']['resultsPublished'],1);self.assertEqual(operations['metrics']['studentsWithoutBatch'],0)
        management=self.client.get('/api/management/organizations/'+self.f.org['id']+'/workflow',headers=self.f.fixture.headers).json();self.assertEqual(management['metrics']['resultsPublished'],1)
        self.assertNotIn('Clear diagnosis',json.dumps(management));self.assertNotIn('Private reviewer',json.dumps(self.f.api('/activity').json()))
    def test_batch_invitation_capacity_failure_rolls_back_identity_and_code_claim(self):
        trainer,headers=self.trainer();batch=self.batch(trainer,capacity=1);first=self.invite(headers,batch);second=self.invite(headers,batch)
        self.f.fixture.redeem(first)
        failed=self.client.post('/api/auth/register',json={'name':'Waitlisted learner','email':second['email'],'password':'new-account-passphrase','referral_code':second['code']})
        self.assertEqual(failed.status_code,409,failed.text)
        with SessionLocal() as db:
            self.assertIsNone(db.query(models.User).filter_by(email=second['email']).first());self.assertIsNone(db.get(models.ReferralInvite,second['id']).redeemed_by)
            self.assertEqual(db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=batch['id']).count(),1)
    def test_existing_identity_can_join_another_organization_without_new_credentials(self):
        trainer,headers=self.trainer();second=self.f.fixture.org();admin=self.f.fixture.redeem(second['invitation'])
        other_headers={**self.f.fixture.header(admin['user_id']),'X-Organization-ID':second['organization']['id']}
        with SessionLocal() as db:email=db.get(models.User,trainer['user_id']).email;original_password=db.get(models.User,trainer['user_id']).hashed_password
        invitation=self.client.post('/api/admin/invitations',headers=other_headers,json={'email':email,'role':'trainer'})
        self.assertEqual(invitation.status_code,200,invitation.text);self.assertTrue(invitation.json()['existingAccount'])
        accepted=self.client.post('/api/organization/invitations/accept',headers={'Authorization':'Bearer '+trainer['access_token']},json={'code':invitation.json()['code']});self.assertEqual(accepted.status_code,200,accepted.text)
        with SessionLocal() as db:self.assertEqual(db.get(models.User,trainer['user_id']).hashed_password,original_password)
        context=self.client.get('/api/trainer/context',headers={'Authorization':'Bearer '+trainer['access_token']}).json();self.assertEqual(len(context['organizations']),2)
    def test_invitation_issuer_must_remain_enabled_in_the_invited_organization(self):
        trainer,headers=self.trainer();invitation=self.invite(headers);second=self.f.fixture.org()['organization']
        with SessionLocal() as db:db.add(models.OrganizationMembership(id=str(uuid.uuid4()),organization_id=second['id'],user_id=trainer['user_id'],role='trainer',enabled=True,is_primary=False));db.commit()
        disabled=self.f.api('/people/'+trainer['user_id']+'/membership','POST',{'enabled':False,'reason':'Remove this organization membership'});self.assertEqual(disabled.status_code,200)
        result=self.client.post('/api/auth/register',json={'email':invitation['email'],'name':'New learner','password':'new-account-passphrase','referral_code':invitation['code']});self.assertEqual(result.status_code,400,result.text)
    def test_organization_can_be_restored_before_its_first_admin_accepts(self):
        created=self.f.fixture.org();org=created['organization'];path='/api/management/organizations/'+org['id']+'/access'
        suspended=self.client.post(path,headers=self.f.fixture.headers,json={'revision':org['revision'],'access':'suspended','reason':'Pause onboarding temporarily'});self.assertEqual(suspended.status_code,200,suspended.text)
        restored=self.client.post(path,headers=self.f.fixture.headers,json={'revision':suspended.json()['revision'],'access':'enabled','reason':'Resume primary admin onboarding'});self.assertEqual(restored.status_code,200,restored.text)
        accepted=self.f.fixture.redeem(created['invitation']);self.assertEqual(accepted['role'],'admin')
    def test_reenrollment_does_not_make_sessions_during_withdrawal_eligible(self):
        from organization_access import record_enrollment_transition,eligible_for_session
        trainer,headers=self.trainer();student=self.f.invite_join('student',trainer['user_id']);batch=self.batch(trainer);self.f.enroll(batch,student)
        now=datetime.utcnow()
        with SessionLocal() as db:
            e=db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=batch['id']).first();e.created_at=now-timedelta(days=10)
            record_enrollment_transition(db,e,'withdrawn');e.status='withdrawn';e.withdrawn_at=now-timedelta(days=5);db.flush()
            periods=db.query(models.BatchEnrollmentPeriod).filter_by(enrollment_id=e.id).all();periods[0].ends_at=e.withdrawn_at
            record_enrollment_transition(db,e,'enrolled');e.status='enrolled';e.withdrawn_at=None;db.flush()
            gap=models.OrganizationSession(starts_at=now-timedelta(days=3),ends_at=now-timedelta(days=3,hours=-1))
            old=models.OrganizationSession(starts_at=now-timedelta(days=8),ends_at=now-timedelta(days=8,hours=-1))
            self.assertFalse(eligible_for_session(db,e,gap));self.assertTrue(eligible_for_session(db,e,old))
    def test_progress_deltas_merge_concurrent_lessons_and_keep_undo(self):
        trainer,headers=self.trainer();student=self.f.invite_join('student',trainer['user_id']);token={'Authorization':'Bearer '+student['access_token']};path='/api/students/'+student['user_id']+'/progress'
        for patch in [{'lessonCompletion':{'l_1_guide':True}},{'lessonCompletion':{'l_2_guide':True}},{'lessonCompletion':{'l_1_guide':False}}]:self.assertEqual(self.client.post(path,headers=token,json=patch).status_code,200)
        self.assertEqual(self.client.get(path,headers=token).json()['completedLessons'],['l_2_guide'])
        for patch in [{'guideCheckpointChanges':{'l_1_guide':{'m1-part-1-subpart-1':True}}},{'guideCheckpointChanges':{'l_1_guide':{'m1-part-1-subpart-2':True}}},{'guideCheckpointChanges':{'l_1_guide':{'m1-part-1-subpart-1':False}}}]:self.assertEqual(self.client.post(path,headers=token,json=patch).status_code,200)
        self.assertEqual(self.client.get(path,headers=token).json()['guideCheckpoints']['l_1_guide'],['m1-part-1-subpart-2'])
    def test_role_boundaries_and_persistent_profile_are_server_enforced(self):
        trainer,headers=self.trainer();student=self.f.invite_join('student',trainer['user_id']);student_headers={'Authorization':'Bearer '+student['access_token']}
        self.assertEqual(self.client.get('/api/admin/workflow',headers=student_headers).status_code,403)
        self.assertEqual(self.client.get('/api/management/organizations/'+self.f.org['id']+'/workflow',headers=headers).status_code,403)
        self.assertEqual(self.client.patch('/api/auth/profile',headers=student_headers,json={'name':'New name','role':'admin'}).status_code,422)
        saved=self.client.patch('/api/auth/profile',headers=student_headers,json={'name':'Updated learner','bio':'Learning operations','skills':['Linux','Networking']});self.assertEqual(saved.status_code,200,saved.text)
        profile=self.client.get('/api/auth/me',headers=student_headers).json();self.assertEqual(profile['name'],'Updated learner');self.assertEqual(profile['role'],'student')

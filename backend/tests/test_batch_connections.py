"""Batch-first acceptance tests; all users, organizations and class schedules are disposable."""
import json,uuid,unittest
from datetime import datetime,timedelta
from concurrent.futures import ThreadPoolExecutor
import test_organization_portal as O
import test_work_v6 as W
from test_management_portal import SessionLocal,models

class BatchConnectionTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):O.OrganizationAdminTests.setUpClass()
    def setUp(self):
        self.flow=W.WorkV6Tests();self.flow.setUp();self.f=self.flow.f;self.client=self.f.client;self.batch=self.flow.batch;self.trainer=self.flow.trainer;self.student=self.flow.student;self.th=self.flow.th;self.sh=self.flow.sh
    def admin(self,path,body=None,method=None,expected=200):
        r=self.client.request(method or ('POST' if body is not None else 'GET'),'/api/admin'+path,headers=self.f.headers,json=body);self.assertEqual(r.status_code,expected,r.text);return r.json()
    def call(self,path,body=None,headers=None,method=None,expected=200):
        r=self.client.request(method or ('POST' if body is not None else 'GET'),path,headers=headers or self.sh,json=body);self.assertEqual(r.status_code,expected,r.text);return r.json()
    def public_student(self):
        return self.call('/api/auth/register-student',{'name':'Independent student','email':uuid.uuid4().hex+'@example.test','password':'isolated-student-passphrase'})
    def code(self,batch=None,**extra):
        return self.admin('/batches/'+(batch or self.batch)['id']+'/join-codes',{'expires_at':(datetime.utcnow()+timedelta(days=2)).isoformat()+'Z','max_uses':10,'requires_approval':True,'reason':'Open controlled batch admission',**extra})
    def assign(self,user,**extra):
        return self.admin('/batches/'+self.batch['id']+'/trainers',{'trainer_id':user['user_id'],'responsibility':'support','starts_at':(datetime.utcnow()-timedelta(days=7)).isoformat()+'Z','reason':'Assign scoped teaching responsibilities',**extra})
    def test_admin_intake_uses_batch_enrollments_and_no_student_trainer_parent(self):
        second=self.f.cohort(self.trainer['user_id'],status='enrollment_open')
        created=self.admin('/students/intake',{'name':'New learner','email':uuid.uuid4().hex+'@example.test','reference':'LOCAL-'+uuid.uuid4().hex[:6],'phone':'5550101','batch_ids':[self.batch['id'],second['id']],'reason':'Admit this student into two batches'})
        learner=self.f.fixture.redeem(created['invitation']);headers={'Authorization':'Bearer '+learner['access_token']}
        workspace=self.call('/api/learning-work/workspace',headers=headers)
        self.assertEqual({b['id'] for b in workspace['batches']},{self.batch['id'],second['id']})
        with SessionLocal() as db:self.assertIsNone(db.get(models.AccountMembership,learner['user_id']).parent_id)
        waiting=self.admin('/students/intake',{'name':'Awaiting enrollment','email':uuid.uuid4().hex+'@example.test','reason':'Create organization membership for later enrollment'})
        learner=self.f.fixture.redeem(waiting['invitation'])
        self.assertEqual(self.call('/api/learning-work/workspace',headers={'Authorization':'Bearer '+learner['access_token']})['batches'],[])
    def test_existing_student_accepts_another_batch_invite_idempotently(self):
        second=self.f.cohort(self.trainer['user_id'],status='in_progress')
        invitation=self.admin('/invitations',{'email':self.call('/api/auth/me')['email'],'role':'student','batch_id':second['id']})
        for _ in range(2):self.call('/api/organization/invitations/accept',{'code':invitation['code']})
        data=self.call('/api/learning-work/workspace');self.assertEqual(len(data['batches']),2)
    def test_join_request_requires_approval_without_granting_batch_content(self):
        learner=self.public_student();headers={'Authorization':'Bearer '+learner['access_token']};code=self.code()
        preview=self.call('/api/learning-work/join/preview',{'code':code['code']},headers);self.assertTrue(preview['requiresApproval'])
        request=self.call('/api/learning-work/join/requests',{'code':code['code']},headers);self.assertEqual(request['status'],'pending')
        self.assertEqual(self.call('/api/learning-work/workspace',headers=headers)['batches'],[])
        self.call('/api/learning-work/batches/'+self.batch['id']+'/hub',headers=headers,expected=404)
        decision={'revision':request['revision'],'status':'approved','reason':'Confirm the approved enrollment request'}
        for _ in range(2):self.admin('/batches/'+self.batch['id']+'/enrollment-requests/'+request['id'],decision)
        self.assertEqual(len(self.call('/api/learning-work/workspace',headers=headers)['batches']),1)
        retry=self.call('/api/learning-work/join/requests',{'code':code['code']},headers);self.assertEqual(retry['id'],request['id'])
    def test_join_expiry_revocation_usage_limit_and_capacity(self):
        code=self.code(requires_approval=False,max_uses=1)
        learner=self.public_student();headers={'Authorization':'Bearer '+learner['access_token']}
        joined=self.call('/api/learning-work/join/requests',{'code':code['code']},headers);self.assertEqual(joined['status'],'approved')
        self.assertEqual(self.call('/api/learning-work/join/requests',{'code':code['code']},headers)['id'],joined['id'])
        self.call('/api/learning-work/join/preview',{'code':code['code']},expected=400)
        other=self.code();self.admin('/batches/'+self.batch['id']+'/join-codes/'+other['id']+'/revoke',{'revision':0,'reason':'Replace the public admission code'})
        self.call('/api/learning-work/join/preview',{'code':other['code']},expected=400)
        expired=self.code()
        with SessionLocal() as db:db.get(models.BatchJoinCode,expired['id']).expires_at=datetime.utcnow()-timedelta(seconds=1);db.commit()
        self.call('/api/learning-work/join/preview',{'code':expired['code']},expected=400)
    def test_concurrent_admission_cannot_overfill_a_batch(self):
        batch=self.f.cohort(self.trainer['user_id'],capacity=1,status='in_progress');code=self.code(batch,requires_approval=False)
        students=[self.public_student(),self.public_student()]
        def attempt(user):return self.client.post('/api/learning-work/join/requests',headers={'Authorization':'Bearer '+user['access_token']},json={'code':code['code']})
        with ThreadPoolExecutor(max_workers=2) as pool:results=list(pool.map(attempt,students))
        self.assertEqual(sorted(r.status_code for r in results),[200,409],[r.text for r in results])
        with SessionLocal() as db:
            self.assertEqual(db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=batch['id'],status='enrolled').count(),1)
            self.assertEqual(db.get(models.BatchJoinCode,code['id']).uses,1)
    def test_multiple_trainers_and_directory_permission_are_separate(self):
        support=self.f.invite_join('trainer');headers={'Authorization':'Bearer '+support['access_token'],'X-Organization-ID':self.f.org['id']};assignment=self.assign(support)
        batches=self.call('/api/trainer/batches',headers=headers);self.assertIn(self.batch['id'],[b['id'] for b in batches])
        self.assertEqual(len(self.call('/api/trainer/workspace',headers=headers)['students']),1)
        outsider=self.f.invite_join('student',self.trainer['user_id'])
        self.call('/api/trainer/organization-students',headers=headers,expected=403)
        self.admin('/trainers/'+support['user_id']+'/directory-access',{'enabled':True,'reason':'Allow minimal organization student directory'})
        directory=self.call('/api/trainer/organization-students',headers=headers)
        self.assertEqual(set(directory['students'][0]),{'name','reference','batches','membershipStatus'})
        self.call('/api/students/'+outsider['user_id']+'/progress',headers=headers,expected=403)
        self.admin('/batches/'+self.batch['id']+'/trainers/'+assignment['id']+'/end',{'revision':assignment['revision'],'reason':'End this temporary supporting assignment'})
        self.call('/api/trainer/batches/'+self.batch['id'],headers=headers,expected=404)
        self.assertEqual(len(self.call('/api/trainer/organization-students',headers=headers)['students']),2)
    def test_reviewer_is_scoped_and_cannot_create_work_or_read_roster(self):
        reviewer=self.f.invite_join('trainer');headers={'Authorization':'Bearer '+reviewer['access_token'],'X-Organization-ID':self.f.org['id']};assignment=self.assign(reviewer,responsibility='reviewer')
        work=self.flow.publish();a=self.flow.assigned(work);attempt=self.flow.submit(a)
        self.call('/api/trainer/batches/'+self.batch['id'],headers=headers,expected=404)
        queue=self.call('/api/work-v6/workspace',headers=headers);self.assertIn(attempt['id'],[r['id'] for r in queue['attempts']])
        self.call('/api/work-v6/items',{'spec':self.flow.spec()},headers,expected=404)
        self.call('/api/work-v6/attempts/'+attempt['id']+'/review',{'outcome':'passed','publication':'published','scores':[95],'conditions':[True],'feedback':'Verified the submitted account evidence.','reason':'Publish an authorized batch review'},headers)
        self.admin('/batches/'+self.batch['id']+'/trainers/'+assignment['id']+'/end',{'revision':assignment['revision'],'reason':'End the scoped reviewer responsibility'})
        self.call('/api/work-v6/assignments/'+a['id'],headers=headers,expected=404)
        self.assertEqual(self.flow.api('/assignments/'+a['id'],student=True)['state'],'completed')
    def test_recurring_occurrences_handle_dst_and_reschedule_independently(self):
        batch=self.admin('/batches',{'name':'DST delivery','code':uuid.uuid4().hex[:10],'course_ids':['c1'],'lead_trainer_id':self.trainer['user_id'],'starts_at':'2020-01-01','ends_at':'2030-01-01','timezone':'America/New_York','capacity':10,'mode':'live_online'})
        series=self.admin('/batches/'+batch['id']+'/class-series',{'topic':'Weekly practice','trainer_id':self.trainer['user_id'],'starts_at':'2027-03-07T09:00','ends_at':'2027-03-07T10:00','frequency':'weekly','count':3,'meeting_details':'Training room','reason':'Schedule weekly batch classes'})
        rows=series['sessions'];self.assertIn('14:00:00',rows[0]['startsAt']);self.assertIn('13:00:00',rows[1]['startsAt'])
        original=rows[0]['startsAt'];selected=rows[1]
        self.admin('/sessions/'+selected['id']+'/schedule',{'revision':selected['revision'],'scope':'occurrence','starts_at':'2027-03-14T11:00:00-04:00','ends_at':'2027-03-14T12:00:00-04:00','topic':'Moved practice','meeting_details':'Training room','reason':'Reschedule only the selected occurrence'},method='PUT')
        result=self.admin('/batches/'+batch['id']);self.assertEqual(next(r['startsAt'] for r in result['sessions'] if r['id']==rows[0]['id']),original)
        self.assertEqual(next(r['startsAt'] for r in result['sessions'] if r['id']==rows[2]['id']),rows[2]['startsAt'])
        self.admin('/batches/'+batch['id']+'/class-series',{'topic':'Invalid clock time','starts_at':'2027-03-14T02:30','ends_at':'2027-03-14T03:30','meeting_details':'Training room','reason':'Reject a nonexistent daylight saving time'},expected=400)
    def test_finalized_attendance_requires_an_audited_admin_unlock(self):
        start=datetime.utcnow()-timedelta(hours=2)
        with SessionLocal() as db:db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=self.batch['id']).update({'created_at':start-timedelta(days=1)});db.commit()
        session=self.f.session(self.batch,self.trainer,start,start+timedelta(hours=1));sid=session['id']
        held=self.call('/api/trainer/sessions/'+sid+'/status',{'revision':session['revision'],'status':'completed','reason':'Confirm the held batch class'},self.th)
        self.call('/api/trainer/sessions/'+sid+'/attendance',{'revision':held['revision'],'reason':'Record verified session attendance','rows':[{'student_id':self.student['user_id'],'status':'present'}]},self.th)
        state=self.call('/api/trainer/sessions/'+sid+'/attendance',headers=self.th)
        self.call('/api/trainer/sessions/'+sid+'/attendance/finalize',{'revision':state['session']['revision'],'reason':'Finalize verified class attendance'},self.th)
        state=self.admin('/sessions/'+sid+'/attendance');self.assertTrue(state['session']['attendanceLocked'])
        self.call('/api/trainer/sessions/'+sid+'/attendance',{'revision':state['session']['revision'],'reason':'Attempt a locked attendance change','rows':[]},self.th,expected=409)
        self.admin('/sessions/'+sid+'/attendance/unlock',{'revision':state['session']['revision'],'reason':'Approve a documented correction request'})
        state=self.admin('/sessions/'+sid+'/attendance');self.assertFalse(state['session']['attendanceLocked'])

    def test_permission_to_prepare_work_does_not_grant_submission_evidence(self):
        creator=self.f.invite_join('trainer');headers={'Authorization':'Bearer '+creator['access_token'],'X-Organization-ID':self.f.org['id']}
        self.assign(creator,permissions=['batch.read','work.create'])
        created=self.flow.api('/items',{'spec':self.flow.spec(title='Prepared by supporting trainer')},headers=headers)
        self.flow.api('/items/'+created['id']+'/publish',{'revision':created['revision'],'reason':'Release the prepared practical activity'},headers=headers)
        assignment=self.flow.assigned(created);self.flow.submit(assignment)
        workspace=self.call('/api/work-v6/workspace',headers=headers)
        self.assertTrue(any(w['id']==created['id'] for w in workspace['items']))
        self.assertEqual(workspace['attempts'],[])
        self.call('/api/work-v6/assignments/'+assignment['id'],headers=headers,expected=404)
        self.assertEqual(self.call('/api/work-v6/meta',headers=headers)['canCreate'],True)

    def test_instructor_assignment_must_cover_the_whole_class_without_a_gap(self):
        support=self.f.invite_join('trainer');now=datetime.utcnow()
        self.assign(support,starts_at=(now-timedelta(days=1)).isoformat()+'Z',ends_at=(now+timedelta(hours=1)).isoformat()+'Z')
        self.assign(support,starts_at=(now+timedelta(hours=2)).isoformat()+'Z',ends_at=(now+timedelta(hours=5)).isoformat()+'Z')
        self.admin('/batches/'+self.batch['id']+'/class-series',{'topic':'Reject an assignment gap','trainer_id':support['user_id'],'starts_at':(now+timedelta(minutes=45)).isoformat()+'Z','ends_at':(now+timedelta(hours=2,minutes=15)).isoformat()+'Z','meeting_details':'Training room','reason':'Validate complete instructor assignment coverage'},expected=400)

    def test_batch_directory_and_join_codes_never_cross_the_organization_boundary(self):
        other=O.OrganizationAdminTests();other.setUp()
        self.client.get('/api/admin/batches/'+self.batch['id']+'/admission',headers=other.headers)
        result=self.client.get('/api/admin/batches/'+self.batch['id']+'/admission',headers=other.headers);self.assertEqual(result.status_code,404)
        denied=self.client.post('/api/admin/batches/'+self.batch['id']+'/trainers',headers=other.headers,json={'trainer_id':self.trainer['user_id'],'responsibility':'reviewer','reason':'Reject a cross organization assignment'})
        self.assertEqual(denied.status_code,404)

    def test_assignment_end_dates_and_reassignment_preserve_student_records(self):
        replacement=self.f.invite_join('trainer');work=self.flow.publish();assignment=self.flow.assigned(work);attempt=self.flow.submit(assignment)
        current=self.admin('/batches/'+self.batch['id'])
        self.admin('/batches/'+self.batch['id']+'/delivery',{'revision':current['revision'],'lead_trainer_id':replacement['user_id'],'status':'in_progress','reason':'Replace the batch lead without changing enrollments'})
        self.call('/api/trainer/batches/'+self.batch['id'],headers=self.th,expected=404)
        headers={'Authorization':'Bearer '+replacement['access_token'],'X-Organization-ID':self.f.org['id']}
        details=self.call('/api/work-v6/assignments/'+assignment['id'],headers=headers);self.assertEqual(details['attempts'][0]['id'],attempt['id'])
        with SessionLocal() as db:
            enrollment=db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=self.batch['id'],student_id=self.student['user_id']).first();self.assertEqual(enrollment.status,'enrolled')
            self.assertIsNone(db.get(models.AccountMembership,self.student['user_id']).parent_id)
            history=db.query(models.BatchTrainerAssignment).filter_by(batch_id=self.batch['id']).all();self.assertEqual(len(history),2);self.assertTrue(any(r.revoked_at for r in history))

    def test_batch_reports_do_not_expose_unrelated_learning_or_personal_study_time(self):
        self.call('/api/students/'+self.student['user_id']+'/progress',{'completedLessons':['l_1_guide','c2_m1_l1'],'studyMinutes':25,'streak':4})
        view=self.admin('/batches/'+self.batch['id'])['enrollments'][0]
        self.assertEqual(view['completedLessons'],['l_1_guide']);self.assertIsNone(view['studyMinutes'])
        progress=self.call('/api/students/'+self.student['user_id']+'/progress',headers=self.th)
        self.assertNotIn('c2_m1_l1',progress['completedLessons']);self.assertIsNone(progress['studyMinutes']);self.assertIsNone(progress['streak'])

    def test_regenerating_code_revokes_the_old_secret_atomically(self):
        code=self.code()
        replacement=self.admin('/batches/'+self.batch['id']+'/join-codes/'+code['id']+'/regenerate',{'expires_at':(datetime.utcnow()+timedelta(days=3)).isoformat()+'Z','max_uses':5,'requires_approval':True,'reason':'Replace the old batch admission secret'})
        self.call('/api/learning-work/join/preview',{'code':code['code']},expected=400)
        self.call('/api/learning-work/join/preview',{'code':replacement['code']})
        with SessionLocal() as db:
            self.assertIsNotNone(db.get(models.BatchJoinCode,code['id']).revoked_at)
            self.assertNotEqual(db.get(models.BatchJoinCode,replacement['id']).code_hash,replacement['code'])

    def test_future_rescheduling_leaves_held_history_unchanged(self):
        series=self.admin('/batches/'+self.batch['id']+'/class-series',{'topic':'Repeatable batch class','starts_at':'2028-04-03T09:00:00+05:30','ends_at':'2028-04-03T10:00:00+05:30','frequency':'weekly','count':3,'meeting_details':'Training classroom','reason':'Schedule independent weekly occurrences'})
        first,second,third=series['sessions']
        with SessionLocal() as db:
            row=db.get(models.OrganizationSession,first['id']);row.status='completed';db.commit()
        changed=self.admin('/sessions/'+second['id']+'/schedule',{'revision':second['revision'],'scope':'future','starts_at':'2028-04-10T11:00:00+05:30','ends_at':'2028-04-10T12:00:00+05:30','topic':'Updated weekly class','meeting_details':'Training classroom','reason':'Move this and future scheduled occurrences'},method='PUT')
        self.assertEqual(len(changed['sessions']),2)
        with SessionLocal() as db:
            row=db.get(models.OrganizationSession,first['id']);self.assertEqual(row.status,'completed');self.assertEqual(row.starts_at.isoformat()+'Z',first['startsAt'])
            row=db.get(models.OrganizationSession,third['id']);self.assertEqual(row.starts_at.hour,5);self.assertEqual(row.starts_at.minute,30)

    def test_retrying_an_old_join_receipt_never_restores_a_withdrawn_enrollment(self):
        learner=self.public_student();headers={'Authorization':'Bearer '+learner['access_token']};code=self.code(requires_approval=False)
        original=self.call('/api/learning-work/join/requests',{'code':code['code']},headers)
        self.admin('/batches/'+self.batch['id']+'/enrollments',{'student_id':learner['user_id'],'status':'withdrawn','reason':'Withdraw this enrollment while retaining its history'})
        retry=self.call('/api/learning-work/join/requests',{'code':code['code']},headers)
        self.assertEqual(retry['id'],original['id']);self.assertFalse(retry['enrollmentActive']);self.assertEqual(retry['enrollmentStatus'],'withdrawn')
        self.assertEqual(self.call('/api/learning-work/workspace',headers=headers)['batches'],[])
        fresh=self.code(requires_approval=False)
        joined=self.call('/api/learning-work/join/requests',{'code':fresh['code']},headers);self.assertTrue(joined['enrollmentActive'])
        with SessionLocal() as db:
            enrollment=db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=self.batch['id'],student_id=learner['user_id']).first()
            self.assertEqual(db.query(models.BatchEnrollmentPeriod).filter_by(enrollment_id=enrollment.id).count(),2)

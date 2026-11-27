"""Organization admin core: isolated tenant, cohort and delivery integration tests."""
import uuid
import time
from datetime import datetime,timedelta
from concurrent.futures import ThreadPoolExecutor
import unittest
import test_management_portal as base
from test_management_portal import SessionLocal,models,auth

class OrganizationAdminTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):base.ManagementPortalTests.setUpClass()
    def setUp(self):
        self.fixture=base.ManagementPortalTests();self.fixture.setUp();self.client=self.fixture.client
        plan=self.client.post('/api/management/plans',headers=self.fixture.headers,json={'name':'Teaching '+uuid.uuid4().hex,'interval':'monthly','currency':'INR','price_minor':10000,'admin_limit':3,'trainer_limit':5,'student_limit':10,'trial_days':14})
        self.fixture.plan=plan.json();created=self.fixture.org();self.org=created['organization'];self.owner=self.fixture.redeem(created['invitation']);self.headers={**self.fixture.header(self.owner['user_id']),'X-Organization-ID':self.org['id']}
    def api(self,path,method='GET',body=None,headers=None):return self.client.request(method,'/api/admin'+path,headers=headers or self.headers,json=body)
    def invite_join(self,role,trainer=None):
        response=self.api('/invitations','POST',{'role':role,'email':uuid.uuid4().hex+'@test.dev','trainer_id':trainer})
        self.assertEqual(response.status_code,200,response.text)
        person=self.fixture.redeem(response.json());return person
    def cohort(self,trainer=None,capacity=5,status='enrollment_open'):
        response=self.api('/batches','POST',{'name':'Weekend DevOps','code':uuid.uuid4().hex[:10],'course_id':'c1','lead_trainer_id':trainer,'starts_at':'2020-01-01T00:00:00Z','ends_at':'2030-01-01T00:00:00Z','timezone':'Asia/Kolkata','capacity':capacity,'mode':'live_online'})
        self.assertEqual(response.status_code,200,response.text);batch=response.json()
        response=self.api('/batches/'+batch['id']+'/delivery','POST',{'revision':batch['revision'],'status':status,'lead_trainer_id':trainer,'reason':'Open cohort enrollment'})
        self.assertEqual(response.status_code,200,response.text);return response.json()
    def enroll(self,cohort,student):
        response=self.api('/batches/'+cohort['id']+'/enrollments','POST',{'student_id':student['user_id'],'status':'enrolled','reason':'Join the delivery cohort'})
        self.assertEqual(response.status_code,200,response.text);return response.json()
    def session(self,cohort,trainer,start=None,end=None):
        start=start or datetime.utcnow()+timedelta(days=1);end=end or start+timedelta(hours=1)
        response=self.api('/batches/'+cohort['id']+'/sessions','POST',{'trainer_id':trainer['user_id'],'topic':'Linux permissions','starts_at':start.isoformat()+'Z','ends_at':end.isoformat()+'Z','meeting_details':'https://meet.example.test/cohort'})
        self.assertEqual(response.status_code,200,response.text);return response.json()

    def test_admin_access_requires_organization_membership_and_mfa(self):
        self.assertEqual(self.api('/dashboard',headers=self.fixture.headers).status_code,403)
        raw={'Authorization':'Bearer '+auth.create_access_token({'sub':self.owner['user_id']})}
        self.assertEqual(self.api('/dashboard',headers=raw).status_code,403)
        self.assertEqual(self.api('/context',headers=raw).status_code,200)
        self.assertEqual(self.api('/dashboard',headers={**self.headers,'X-Organization-ID':uuid.uuid4().hex}).status_code,403)
        trainer=self.invite_join('trainer')
        self.assertEqual(self.api('/dashboard',headers={'Authorization':'Bearer '+trainer['access_token']}).status_code,403)

    def test_learning_admin_cannot_invite_admins_or_read_billing(self):
        admin=self.invite_join('admin');headers={**self.fixture.header(admin['user_id']),'X-Organization-ID':self.org['id']}
        self.assertEqual(self.api('/dashboard',headers=headers).status_code,200)
        self.assertEqual(self.api('/billing',headers=headers).status_code,403)
        self.assertEqual(self.api('/invitations','POST',{'email':uuid.uuid4().hex+'@test.dev','role':'admin'},headers=headers).status_code,403)
        self.assertEqual(self.api('/profile','PATCH',{'revision':1,'contact_name':'changed','contact_email':'a@test.dev','timezone':'UTC','attendance_threshold':1,'reason':'Attempt owner operation'},headers=headers).status_code,403)
        self.assertEqual(self.client.get('/api/management/organizations',headers=headers).status_code,403)

    def test_invitation_duplicates_and_cross_organization_links_are_rejected(self):
        payload={'role':'trainer','email':uuid.uuid4().hex+'@test.dev'}
        self.assertEqual(self.api('/invitations','POST',payload).status_code,200)
        self.assertEqual(self.api('/invitations','POST',payload).status_code,409)
        foreign=self.fixture.identity()
        response=self.api('/batches','POST',{'name':'Foreign trainer','code':'bad-'+uuid.uuid4().hex[:6],'course_id':'c1','lead_trainer_id':foreign,'starts_at':'2026-01-01','ends_at':'2027-01-01','timezone':'UTC','capacity':2,'mode':'classroom'})
        self.assertEqual(response.status_code,400)
        self.assertEqual(self.api('/person/'+foreign).status_code,400)

    def test_batch_capacity_race_and_duplicate_enrollment_preserve_progress(self):
        trainer=self.invite_join('trainer');students=[self.invite_join('student',trainer['user_id']) for _ in range(2)];cohort=self.cohort(trainer['user_id'],capacity=1)
        def join(student):return self.api('/batches/'+cohort['id']+'/enrollments','POST',{'student_id':student['user_id'],'status':'enrolled','reason':'Concurrent seat request'}).status_code
        with ThreadPoolExecutor(max_workers=2) as pool:statuses=list(pool.map(join,students))
        self.assertEqual(sorted(statuses),[200,409])
        batch=self.api('/batches/'+cohort['id']).json();student_id=batch['enrollments'][0]['studentId']
        self.assertEqual(join({'user_id':student_id}),200)
        with SessionLocal() as db:self.assertEqual(db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=cohort['id']).count(),1)
        headers={'Authorization':'Bearer '+auth.create_access_token({'sub':student_id})}
        self.assertEqual(self.client.post('/api/students/'+student_id+'/progress',headers=headers,json={'completedLessons':['l_1_guide']}).status_code,200)
        self.assertEqual(self.api('/batches/'+cohort['id']+'/enrollments','POST',{'student_id':student_id,'status':'withdrawn','reason':'Transfer without losing progress'}).status_code,200)
        new=self.cohort(trainer['user_id']);self.enroll(new,{'user_id':student_id})
        progress=self.client.get('/api/students/'+student_id+'/progress',headers=headers).json()
        self.assertEqual(progress['completedLessons'],['l_1_guide'])
        with SessionLocal() as db:self.assertIsNotNone(db.get(models.OrganizationMembership,db.query(models.OrganizationMembership).filter_by(user_id=student_id).first().id))

    def test_trainer_reassignment_transfers_future_work_and_keeps_history(self):
        first=self.invite_join('trainer');replacement=self.invite_join('trainer');student=self.invite_join('student',first['user_id']);cohort=self.cohort(first['user_id']);self.enroll(cohort,student)
        future=self.session(cohort,first)
        past_start=datetime.utcnow()-timedelta(days=2);past=self.session(cohort,first,past_start,past_start+timedelta(hours=1))
        completed=self.api('/sessions/'+past['id']+'/status','POST',{'revision':past['revision'],'status':'completed','reason':'Session was delivered'})
        self.assertEqual(completed.status_code,200)
        blocked=self.api('/people/'+first['user_id']+'/membership','POST',{'enabled':False,'reason':'Trainer leaving institute'})
        self.assertEqual(blocked.status_code,409)
        latest=self.api('/batches/'+cohort['id']).json()
        changed=self.api('/batches/'+cohort['id']+'/delivery','POST',{'revision':latest['revision'],'status':'in_progress','lead_trainer_id':replacement['user_id'],'reason':'Replacement trainer assigned'})
        self.assertEqual(changed.status_code,200,changed.text)
        records={row['id']:row for row in changed.json()['sessions']}
        with SessionLocal() as db:self.assertIsNone(db.get(models.AccountMembership,student['user_id']).parent_id)
        self.assertEqual(records[future['id']]['trainerId'],replacement['user_id']);self.assertEqual(records[past['id']]['trainerId'],first['user_id'])
        self.assertEqual(self.api('/people/'+first['user_id']+'/membership','POST',{'enabled':False,'reason':'Trainer responsibilities transferred'}).status_code,200)
        team=self.client.get('/api/v3/team',headers={'Authorization':'Bearer '+replacement['access_token']}).json()['members']
        self.assertIn(student['user_id'],str(team))

    def test_session_overlap_timezone_and_batch_scope_validation(self):
        trainer=self.invite_join('trainer');cohort=self.cohort(trainer['user_id']);start=datetime.utcnow()+timedelta(days=2);self.session(cohort,trainer,start,start+timedelta(hours=1))
        conflict=self.api('/batches/'+cohort['id']+'/sessions','POST',{'trainer_id':trainer['user_id'],'topic':'Overlap','starts_at':start.isoformat()+'Z','ends_at':(start+timedelta(minutes=30)).isoformat()+'Z','meeting_details':'Room 1'})
        self.assertEqual(conflict.status_code,409)
        outsider=self.fixture.org();outside_admin=self.fixture.redeem(outsider['invitation']);outside_headers={**self.fixture.header(outside_admin['user_id']),'X-Organization-ID':outsider['organization']['id']}
        self.assertEqual(self.api('/batches/'+cohort['id'],headers=outside_headers).status_code,404)
        from organization_portal import batch_dates
        local,_=batch_dates('2026-12-01T10:00:00','2026-12-01T11:00:00','Asia/Kolkata')
        self.assertEqual(local.hour,4);self.assertEqual(local.minute,30)

    def test_attendance_unknown_is_not_absent_and_corrections_are_audited(self):
        trainer=self.invite_join('trainer');student=self.invite_join('student',trainer['user_id']);cohort=self.cohort(trainer['user_id']);self.enroll(cohort,student)
        start=datetime.utcnow()-timedelta(days=1)
        with SessionLocal() as db:db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=cohort['id']).first().created_at=start-timedelta(days=1);db.commit()
        session=self.session(cohort,trainer,start,start+timedelta(hours=1))
        current=self.api('/sessions/'+session['id']+'/status','POST',{'revision':session['revision'],'status':'completed','reason':'Held teaching session'}).json()
        self.assertEqual(self.api('/sessions/'+session['id']+'/attendance').json()['rows'][0]['status'],'not_recorded')
        report=self.api('/reports').json();self.assertIsNone(next(row for row in report['students'] if row['studentId']==student['user_id'])['attendance']['percentage'])
        saved=self.api('/sessions/'+session['id']+'/attendance','POST',{'revision':current['revision'],'reason':'Initial attendance confirmed','rows':[{'student_id':student['user_id'],'status':'absent'}]})
        self.assertEqual(saved.status_code,200,saved.text)
        report=self.api('/reports').json();row=next(row for row in report['students'] if row['studentId']==student['user_id']);self.assertEqual(row['attendance']['percentage'],0);self.assertTrue(row['attentionReasons'])
        revision=self.api('/sessions/'+session['id']+'/attendance').json()['session']['revision']
        self.assertEqual(self.api('/sessions/'+session['id']+'/attendance','POST',{'revision':revision,'reason':'Corrected after trainer confirmation','rows':[{'student_id':student['user_id'],'status':'late'}]}).status_code,200)
        report=self.api('/reports').json();self.assertEqual(next(row for row in report['students'] if row['studentId']==student['user_id'])['attendance']['percentage'],100)
        with SessionLocal() as db:self.assertEqual(db.query(models.OrganizationActivity).filter_by(organization_id=self.org['id'],action='attendance.corrected').count(),2)

    def test_import_preview_retry_and_scope_are_safe(self):
        address=uuid.uuid4().hex+'@test.dev'
        preview=self.api('/imports/preview','POST',{'role':'trainer','content':f'email,name\n{address},One\n{address},Duplicate\nnot-email,Bad'}).json()
        self.assertEqual(preview['validCount'],1);self.assertTrue(preview['rows'][1]['error']);self.assertTrue(preview['rows'][2]['error'])
        result=self.api('/imports/confirm','POST',{'preview_token':preview['previewToken']})
        self.assertEqual(result.status_code,200,result.text);self.assertEqual(result.json()['rows'][0]['status'],'created')
        retry=self.api('/imports/confirm','POST',{'preview_token':preview['previewToken']})
        self.assertEqual(retry.status_code,200,retry.text);self.assertEqual(retry.json()['rows'][0]['status'],'skipped')
        with SessionLocal() as db:self.assertEqual(db.query(models.ReferralInvite).filter_by(email=address).count(),1)
        outside=self.fixture.org();other=self.fixture.redeem(outside['invitation']);otherheaders={**self.fixture.header(other['user_id']),'X-Organization-ID':outside['organization']['id']}
        self.assertEqual(self.api('/imports/confirm','POST',{'preview_token':preview['previewToken']},headers=otherheaders).status_code,403)

    def test_disabled_membership_restoration_does_not_reactivate_old_token(self):
        trainer=self.invite_join('trainer');headers={'Authorization':'Bearer '+trainer['access_token']}
        self.assertEqual(self.api('/people/'+trainer['user_id']+'/membership','POST',{'enabled':False,'reason':'Suspend organization membership'}).status_code,200)
        self.assertEqual(self.api('/people/'+trainer['user_id']+'/membership','POST',{'enabled':True,'reason':'Restore organization membership'}).status_code,200)
        self.assertTrue(self.client.get('/api/auth/me',headers=headers).json()['organizationAccessBlocked'])
        newheaders={'Authorization':'Bearer '+auth.create_access_token({'sub':trainer['user_id']})}
        self.assertFalse(self.client.get('/api/auth/me',headers=newheaders).json()['organizationAccessBlocked'])

    def test_admin_authenticator_enrollment_has_a_distinct_verified_session(self):
        created=self.fixture.org();invite=created['invitation']
        raw=self.client.post('/api/auth/register',json={'name':'New organization owner','email':invite['email'],'password':'valid-new-owner-password','referral_code':invite['code']}).json()
        headers={'Authorization':'Bearer '+raw['access_token'],'X-Organization-ID':created['organization']['id']}
        self.assertEqual(self.api('/dashboard',headers=headers).status_code,403)
        setup=self.api('/mfa/setup','POST',{},headers=headers).json()
        from organization_portal import totp
        code=totp(setup['secret'],int(time.time()//30))
        result=self.api('/mfa/verify','POST',{'code':code},headers=headers)
        self.assertEqual(result.status_code,200,result.text)
        verified={**headers,'Authorization':'Bearer '+result.json()['access_token']}
        self.assertEqual(self.api('/dashboard',headers=verified).status_code,200)
        self.assertEqual(self.api('/mfa/verify','POST',{'code':code},headers=headers).status_code,400)
        self.assertEqual(self.client.get('/api/management/organizations',headers=verified).status_code,403)

    def test_people_export_is_owner_scoped_and_excludes_other_organizations(self):
        trainer=self.invite_join('trainer')
        response=self.api('/people-export?role=trainer')
        self.assertEqual(response.status_code,200,response.text)
        self.assertIn(trainer['user_id'],response.text)
        self.assertNotIn('referral_code',response.text)
        admin=self.invite_join('admin');headers={**self.fixture.header(admin['user_id']),'X-Organization-ID':self.org['id']}
        self.assertEqual(self.api('/people-export?role=trainer',headers=headers).status_code,403)
        with SessionLocal() as db:self.assertEqual(db.query(models.OrganizationActivity).filter_by(organization_id=self.org['id'],action='people.exported').count(),1)

    def test_owner_protection_and_billing_are_read_only(self):
        response=self.api('/people/'+self.owner['user_id']+'/membership','POST',{'enabled':False,'reason':'Attempt owner removal'})
        self.assertEqual(response.status_code,409)
        self.assertEqual(self.api('/billing').status_code,200)
        self.assertIn('Read-only',self.api('/billing').json()['policy'])
        self.assertIn(self.api('/payments','POST',{'amount_minor':100}).status_code,[404,405])
        activities=self.api('/activity').json()['items'];self.assertNotIn('internalNotes',str(activities))

    def test_batches_accept_multiple_or_all_courses_with_complete_pinned_requirements(self):
        from organization_portal import CATALOG
        payload={'name':'Complete DevOps batch','code':uuid.uuid4().hex[:12],'course_ids':[c['id'] for c in CATALOG],'starts_at':'2026-01-01','ends_at':'2027-01-01','timezone':'UTC','capacity':20,'mode':'live_online'}
        created=self.api('/batches','POST',payload);self.assertEqual(created.status_code,200,created.text)
        row=created.json();self.assertEqual(len(row['courseIds']),20)
        detail=self.api('/batches/'+row['id']).json();snapshot=detail['curriculum']
        self.assertEqual(len(snapshot['courses']),20)
        self.assertEqual(len(snapshot['modules']),sum(len(c['modules']) for c in CATALOG))
        self.assertEqual(sum(len(m['lessons']) for m in snapshot['modules']),sum(len(m['lessons']) for c in CATALOG for m in c['modules']))
        self.assertTrue(all(m['courseId'] in row['courseIds'] for m in snapshot['modules']))
        for ids in [[],['c1','c1'],['c1','unknown']]:
            rejected=self.api('/batches','POST',{**payload,'code':uuid.uuid4().hex[:12],'course_ids':ids})
            self.assertIn(rejected.status_code,[400,422],rejected.text)

if __name__=='__main__':unittest.main()

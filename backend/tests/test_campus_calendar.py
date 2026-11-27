"""Calendar reads share batch authority; personal blocks never become shared work."""
import unittest,uuid
from datetime import datetime,timedelta
import test_work_v6 as work
from test_management_portal import SessionLocal,models,auth

class CampusCalendarTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):work.WorkV6Tests.setUpClass()
    @classmethod
    def tearDownClass(cls):work.WorkV6Tests.tearDownClass()
    def setUp(self):self.w=work.WorkV6Tests();self.w.setUp();self.client=self.w.client
    def calendar(self,headers=None,batch=None,days=31):
        now=datetime.utcnow()
        return self.client.get('/api/calendar',headers=headers or self.w.sh,params={'start':(now-timedelta(days=7)).isoformat()+'Z','end':(now+timedelta(days=days)).isoformat()+'Z',**({'batch_id':batch} if batch else {})})
    def test_real_classes_and_recipient_deadlines_are_connected_and_teacher_deadlines_are_deduplicated(self):
        w=self.w;peer=w.f.invite_join('student',w.trainer['user_id']);w.f.enroll(w.batch,peer)
        session=w.f.session(w.batch,w.trainer);item=w.publish();a=w.assigned(item)
        response=self.calendar();self.assertEqual(response.status_code,200,response.text);events=response.json()['events']
        self.assertIn('class:'+session['id'],[e['id'] for e in events]);self.assertIn('work:'+a['id'],[e['id'] for e in events])
        self.assertNotIn('studentName',str(events));self.assertTrue(all(not b['canSchedule'] for b in response.json()['batches']))
        teacher=self.calendar(w.th).json();self.assertEqual(len([e for e in teacher['events'] if e['kind']=='assignment']),1);self.assertTrue(teacher['batches'][0]['canSchedule'])
        admin=self.calendar(w.f.headers);self.assertEqual(admin.status_code,200,admin.text);self.assertTrue(any(e['id']=='class:'+session['id'] for e in admin.json()['events']))
        self.assertFalse(any(e['kind']=='assignment' for e in admin.json()['events']))
    def test_private_study_blocks_persist_with_owner_checks_and_revision_conflicts(self):
        w=self.w;start=datetime.utcnow()+timedelta(days=1)
        spec={'title':'Practise permissions','notes':'Private learning goal','starts_at':start.isoformat()+'Z','ends_at':(start+timedelta(hours=1)).isoformat()+'Z','timezone':'Asia/Kolkata'}
        r=self.client.post('/api/calendar/study-blocks',headers=w.sh,json=spec);self.assertEqual(r.status_code,200,r.text);created=r.json();path='/api/calendar/study-blocks/'+created['recordId']
        self.assertIn(created['id'],[e['id'] for e in self.calendar().json()['events']]);self.assertNotIn('Private learning goal',self.calendar(w.th).text)
        self.assertEqual(self.client.put(path,headers=w.th,json={**spec,'revision':1}).status_code,404)
        self.assertEqual(self.client.delete(path+'?revision=1',headers=w.f.headers).status_code,404)
        updated=self.client.put(path,headers=w.sh,json={**spec,'title':'Practise ownership','revision':1});self.assertEqual(updated.status_code,200,updated.text);self.assertEqual(updated.json()['revision'],2)
        self.assertEqual(self.client.put(path,headers=w.sh,json={**spec,'revision':1}).status_code,409)
        self.assertEqual(self.client.delete(path+'?revision=1',headers=w.sh).status_code,409)
        self.assertEqual(self.client.delete(path+'?revision=2',headers=w.sh).status_code,200)
        self.assertNotIn(created['id'],[e['id'] for e in self.calendar().json()['events']])
    def test_mfa_membership_and_cross_batch_boundaries_are_enforced(self):
        w=self.w;w.f.session(w.batch,w.trainer);w.publish()
        outsider=w.f.invite_join('trainer');h={'Authorization':'Bearer '+outsider['access_token'],'X-Organization-ID':w.f.org['id']}
        self.assertEqual(self.calendar(h).json()['events'],[]);self.assertEqual(self.calendar(h,w.batch['id']).status_code,404)
        self.assertEqual(self.calendar(w.sh,str(uuid.uuid4())).status_code,404)
        self.assertEqual(self.calendar(w.f.fixture.headers).status_code,403)
        self.assertEqual(self.calendar({'Authorization':'Bearer '+auth.create_access_token({'sub':w.f.owner['user_id']})}).status_code,403)
        with SessionLocal() as db:db.query(models.OrganizationMembership).filter_by(user_id=w.student['user_id']).update({'enabled':False});db.commit()
        r=self.calendar();self.assertEqual(r.status_code,403,r.text)
    def test_effective_deadlines_follow_extensions_and_unreleased_work_is_hidden(self):
        w=self.w;item=w.publish();a=w.assigned(item);due=datetime.utcnow()+timedelta(days=20)
        w.api('/assignments/'+a['id']+'/extension',{'revision':a['revision'],'dueAt':due.isoformat()+'Z','cutoffAt':(due+timedelta(days=2)).isoformat()+'Z','reason':'Approve an updated learner deadline'})
        self.assertNotIn('work:'+a['id'],[e['id'] for e in self.calendar(days=10).json()['events']])
        row=next(e for e in self.calendar().json()['events'] if e['id']=='work:'+a['id']);self.assertEqual(row['startsAt'],due.isoformat()+'Z')
        hidden=w.publish(title='Future private release',opensAt=(datetime.utcnow()+timedelta(days=3)).isoformat()+'Z')
        self.assertNotIn('Future private release',self.calendar().text)
    def test_withdrawal_keeps_eligible_held_history_and_hides_future_classes(self):
        w=self.w;now=datetime.utcnow()
        with SessionLocal() as db:
            e=db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=w.batch['id'],student_id=w.student['user_id']).one();e.created_at=now-timedelta(days=2)
            for period in db.query(models.BatchEnrollmentPeriod).filter_by(enrollment_id=e.id):period.starts_at=e.created_at
            db.commit()
        held=w.f.session(w.batch,w.trainer,now-timedelta(days=1),now-timedelta(days=1)+timedelta(hours=1))
        w.f.api('/sessions/'+held['id']+'/status','POST',{'revision':held['revision'],'status':'completed','reason':'Class held with enrolled students'})
        future=w.f.session(w.batch,w.trainer)
        w.f.api('/batches/'+w.batch['id']+'/enrollments','POST',{'student_id':w.student['user_id'],'status':'withdrawn','reason':'Student transferred to another learning batch'})
        values=self.calendar().json()['events'];self.assertIn('class:'+held['id'],[e['id'] for e in values]);self.assertNotIn('class:'+future['id'],[e['id'] for e in values])
    def test_ranges_timezones_and_dst_are_validated(self):
        w=self.w
        for first,last in [('2026-11-01','2026-12-01'),('2026-11-01T00:00Z','2027-03-01T00:00Z'),('2026-12-01T00:00Z','2026-11-01T00:00Z')]:
            self.assertEqual(self.client.get('/api/calendar',headers=w.sh,params={'start':first,'end':last}).status_code,400)
        spec={'title':'DST gap','timezone':'America/New_York','starts_at':'2027-03-14T02:15','ends_at':'2027-03-14T03:15'}
        self.assertEqual(self.client.post('/api/calendar/study-blocks',headers=w.sh,json=spec).status_code,400)
        spec.update(timezone='Asia/Kolkata',starts_at='2026-11-17T18:00',ends_at='2026-11-17T19:00')
        row=self.client.post('/api/calendar/study-blocks',headers=w.sh,json=spec);self.assertEqual(row.status_code,200,row.text);self.assertEqual(row.json()['startsAt'],'2026-11-17T12:30:00Z')

"""Completion-driven scheduling uses the batch syllabus and fixed local hours."""
import unittest
from datetime import datetime,timedelta
import test_work_v6 as W
from test_management_portal import SessionLocal,models

class NextClassTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):W.WorkV6Tests.setUpClass()
    @classmethod
    def tearDownClass(cls):W.WorkV6Tests.tearDownClass()
    def setUp(self):
        self.f=W.WorkV6Tests();self.f.setUp();self.client=self.f.client
        self.path='/api/trainer/batches/'+self.f.batch['id']+'/teaching-plan'
    def get(self):
        r=self.client.get(self.path,headers=self.f.th);self.assertEqual(r.status_code,200,r.text);return r.json()
    def save(self,data,**extra):
        body={k:data[k] for k in ('revision','completed','weekdays','meetingDetails')};body.update(extra)
        return self.client.put(self.path,headers=self.f.th,json=body)
    def test_completion_and_schedule_persist_without_student_progress(self):
        data=self.get();first=data['rows'][0];self.assertGreater(len(first['chapters']),2)
        r=self.save(data,completed={first['lessonId']:[1,2]},meetingDetails='Training classroom');self.assertEqual(r.status_code,200,r.text);saved=r.json()
        self.assertEqual(saved['proposal']['selectedParts'],{first['lessonId']:[3]})
        r=self.client.post(self.path+'/next-class',headers=self.f.th,json={'revision':saved['revision'],'title':'Reviewed logging class','objectives':'Inspect evidence in system logs','agenda':'10 min recap, 20 min demonstration, 20 min practice, 10 min review'});self.assertEqual(r.status_code,200,r.text)
        session=r.json()['session'];self.assertEqual(session['topic'],'Reviewed logging class');self.assertIn('20 min practice',session['agenda']);self.assertIn('T18:00',r.json()['localStart']);self.assertIn('T19:00',r.json()['localEnd']);self.assertEqual(session['selectedParts'],{first['lessonId']:[3]})
        again=self.get();self.assertEqual(again['completed'],{first['lessonId']:[1,2]});self.assertEqual(again['proposal']['existingSessionId'],session['id'])
        r=self.client.post(self.path+'/next-class',headers=self.f.th,json={'revision':again['revision']});self.assertEqual(r.status_code,200,r.text);self.assertEqual(r.json()['session']['id'],session['id'])
        self.assertEqual(self.client.post(self.path+'/next-class',headers=self.f.th,json={'revision':saved['revision']}).status_code,409)
    def test_foreign_invalid_chapters_permissions_and_stale_updates(self):
        data=self.get();self.assertEqual(self.save(data,completed={'outside':[]}).status_code,400)
        self.assertEqual(self.save(data,completed={data['rows'][0]['lessonId']:[999]}).status_code,400)
        self.assertEqual(self.save(data,weekdays=[]).status_code,422)
        self.assertEqual(self.client.get(self.path,headers=self.f.sh).status_code,403)
        self.assertEqual(self.save(data,meetingDetails='A classroom').status_code,200)
        self.assertEqual(self.save(data).status_code,409)
    def test_conflicts_skip_date_and_all_completed_has_no_proposal(self):
        data=self.get();r=self.save(data,meetingDetails='Training classroom');self.assertEqual(r.status_code,200,r.text);data=r.json();slot=data['proposal']
        start=slot['startsAt'];end=slot['endsAt']
        r=self.client.post('/api/trainer/batches/'+self.f.batch['id']+'/class-series',headers=self.f.th,json={'topic':'Other class','starts_at':start,'ends_at':end,'meeting_details':'Training classroom','reason':'Reserve the first proposed class time'})
        self.assertEqual(r.status_code,200,r.text);self.assertNotEqual(self.get()['proposal']['startsAt'],start)
        latest=self.get();r=self.save(latest,completed={row['lessonId']:[] for row in latest['rows']});self.assertEqual(r.status_code,200,r.text);self.assertIsNone(r.json()['proposal'])

    def test_teaching_days_and_no_slot_error_preserve_completion(self):
        from zoneinfo import ZoneInfo
        data=self.get();r=self.save(data,weekdays=[0],meetingDetails='Training room');self.assertEqual(r.status_code,200,r.text)
        proposal=r.json()['proposal'];self.assertEqual(datetime.fromisoformat(proposal['startsAt'].replace('Z','+00:00')).astimezone(ZoneInfo(r.json()['timezone'])).weekday(),0)
        with SessionLocal() as db:
            batch=db.get(models.OrganizationBatch,self.f.batch['id']);batch.ends_at=datetime.utcnow()-timedelta(days=1);db.commit()
        data=self.get();self.assertIsNone(data['proposal']);self.assertTrue(data['scheduleError'])
        r=self.save(data,completed={data['rows'][0]['lessonId']:[]});self.assertEqual(r.status_code,200,r.text);self.assertTrue(r.json()['completed'])
        other=self.f.f.invite_join('trainer');headers={'Authorization':'Bearer '+other['access_token'],'X-Organization-ID':self.f.f.org['id']}
        self.assertEqual(self.client.get(self.path,headers=headers).status_code,404)

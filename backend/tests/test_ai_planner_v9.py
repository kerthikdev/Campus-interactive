import unittest
from datetime import datetime,timedelta
import test_work_v6 as W
from test_management_portal import SessionLocal,models

class AIPlannerTests(unittest.TestCase):
 @classmethod
 def setUpClass(cls):W.WorkV6Tests.setUpClass()
 @classmethod
 def tearDownClass(cls):W.WorkV6Tests.tearDownClass()
 def setUp(self):
  self.f=W.WorkV6Tests();self.f.setUp();self.client=self.f.client;self.base='/api/trainer/ai-planner'
  r=self.client.get(self.base+'/context/'+self.f.batch['id'],headers=self.f.th);self.assertEqual(r.status_code,200,r.text);self.ctx=r.json();self.lesson=self.ctx['lessons'][0]['lessonId']
 def draft(self):
  lesson=self.lesson
  work=lambda kind,link:{'kind':kind,'lessonId':lesson,'title':'Inspect Linux accounts '+kind,'objectives':'Demonstrate correct user and group evidence','instructions':'Inspect identities with id and getent in an isolated lab and explain the results.','deliverables':['Command output and explanation'],'acceptance':['Correct identity evidence'],'afterClass':link,'dueHours':48,'rubric':[{'name':'Correctness','maxPoints':100}], 'privateGuide':'PRIVATE TRAINER GUIDE'}
  return {'title':'Linux identity teaching plan','classes':[{'lessonId':lesson,'title':'Linux users workshop','objectives':'Explain identities and groups','agenda':'Recap, demonstration, practice and review'},{'lessonId':lesson,'title':'Linux groups workshop','objectives':'Explain supplementary groups','agenda':'Demonstration, practical lab and review'}],'activities':[work('task',0),work('task',1),work('assignment',1)]}
 def save(self,draft=None):
  body={'batchId':self.f.batch['id'],'request':'Two classes, two tasks and one assignment','settings':{'firstDate':(datetime.utcnow()+timedelta(days=2)).date().isoformat(),'weekdays':[0,1,2,3,4,5,6],'startTime':'18:00','durationMinutes':60,'meetingDetails':'Training room'},'draft':draft or self.draft()}
  r=self.client.post(self.base+'/plans',headers=self.f.th,json=body);self.assertEqual(r.status_code,200,r.text);return r.json()
 def test_combined_publication_retries_and_student_privacy(self):
  saved=self.save();preview=self.client.post(self.base+'/plans/'+saved['id']+'/validate',headers=self.f.th,json={'revision':saved['revision']});self.assertEqual(preview.status_code,200,preview.text);self.assertEqual(len(preview.json()['classes']),2)
  def publish():return self.client.post(self.base+'/plans/'+saved['id']+'/publish',headers=self.f.th,json={'revision':saved['revision']})
  r=publish();self.assertEqual(r.status_code,200,r.text);result=r.json();self.assertEqual(len(result['sessions']),2);self.assertEqual(len(result['workIds']),3);self.assertEqual(publish().json(),result)
  from unittest.mock import patch
  import work_v6
  with SessionLocal() as db:
   clock=max(db.get(models.OrganizationSession,sid).ends_at for sid in result['sessions'])+timedelta(minutes=1)
   with patch.object(work_v6,'now',return_value=clock):work_v6.run_automation(db,[self.f.f.org['id']])
  workspace=self.f.api('/workspace',student=True);self.assertNotIn('PRIVATE TRAINER GUIDE',str(workspace))
  with SessionLocal() as db:
   self.assertEqual(db.query(models.WorkAssignment).filter(models.WorkAssignment.work_id.in_(result['workIds'])).count(),3)
   sessions=[db.get(models.OrganizationSession,sid) for sid in result['sessions']]
   for wid in result['workIds']:
    spec=db.get(models.WorkItem,wid);self.assertIn(spec.state,('scheduled','published'))
    self.assertNotIn('privateGuide',spec.draft)
  with patch.object(work_v6,'now',return_value=clock):
   assignment=next(a for a in self.f.api('/workspace',student=True)['assignments'] if a['type']=='assignment')
   attempt=self.f.submit(assignment)
   self.f.api('/attempts/'+attempt['id']+'/review',{'outcome':'passed','publication':'published','scores':[95],'conditions':[True],'feedback':'Verified reproducible account evidence.','reason':'Publish trainer-reviewed evidence'})
   final=self.f.api('/assignments/'+assignment['id'],student=True);self.assertEqual(final['state'],'completed');self.assertNotIn('PRIVATE TRAINER GUIDE',str(final))
  notifications=self.client.get('/api/notifications',headers=self.f.sh);self.assertEqual(notifications.status_code,200,notifications.text);self.assertIn('classes_scheduled',notifications.text);self.assertNotIn('PRIVATE TRAINER GUIDE',notifications.text)
  self.assertEqual(self.client.get(self.base+'/plans/'+saved['id'],headers=self.f.sh).status_code,403)
 def test_invalid_content_owner_isolation_and_stale_edits(self):
  saved=self.save();other=self.f.f.invite_join('trainer');headers={'Authorization':'Bearer '+other['access_token'],'X-Organization-ID':self.f.f.org['id']}
  self.assertEqual(self.client.get(self.base+'/plans/'+saved['id'],headers=headers).status_code,404)
  body={k:saved[k] for k in ('batchId','request','settings','draft','revision')};r=self.client.put(self.base+'/plans/'+saved['id'],headers=self.f.th,json=body);self.assertEqual(r.status_code,200,r.text)
  self.assertEqual(self.client.put(self.base+'/plans/'+saved['id'],headers=self.f.th,json=body).status_code,409)
  body['draft']['activities'][0]['lessonId']='invented';body['revision']=r.json()['revision'];self.assertEqual(self.client.put(self.base+'/plans/'+saved['id'],headers=self.f.th,json=body).status_code,400)
 def test_failure_rolls_back_classes_work_and_delivery(self):
  from unittest.mock import patch
  draft=self.draft();draft['activities'][0]['afterClass']=None
  saved=self.save(draft);r=self.client.post(self.base+'/plans/'+saved['id']+'/validate',headers=self.f.th,json={'revision':saved['revision']});self.assertEqual(r.status_code,200,r.text)
  with SessionLocal() as db:before=(db.query(models.OrganizationSession).count(),db.query(models.WorkItem).count(),db.query(models.WorkAssignment).count())
  import ai_planner
  original=ai_planner.W.release
  def fail_after_delivery(*args):original(*args);raise RuntimeError('Injected failure after delivery')
  with patch.object(ai_planner.W,'release',side_effect=fail_after_delivery):
   with self.assertRaises(RuntimeError):self.client.post(self.base+'/plans/'+saved['id']+'/publish',headers=self.f.th,json={'revision':saved['revision']})
  with SessionLocal() as db:self.assertEqual(before,(db.query(models.OrganizationSession).count(),db.query(models.WorkItem).count(),db.query(models.WorkAssignment).count()))

 def test_changed_calendar_stops_publication_and_invalid_deadlines_stay_drafts(self):
  saved=self.save();path=self.base+'/plans/'+saved['id']
  self.assertEqual(self.client.post(path+'/publish',headers=self.f.th,json={'revision':1}).status_code,409)
  r=self.client.post(path+'/validate',headers=self.f.th,json={'revision':1});self.assertEqual(r.status_code,200,r.text);slot=r.json()['classes'][0]
  r=self.client.post('/api/trainer/batches/'+self.f.batch['id']+'/class-series',headers=self.f.th,json={'topic':'Conflicting existing class','starts_at':slot['startsAt'],'ends_at':slot['endsAt'],'meeting_details':'Existing classroom','reason':'Reserve the reviewed slot'});self.assertEqual(r.status_code,200,r.text)
  r=self.client.post(path+'/publish',headers=self.f.th,json={'revision':1});self.assertEqual(r.status_code,409,r.text)
  r=self.client.get(path,headers=self.f.th);self.assertEqual(r.json()['state'],'draft')
  body={k:saved[k] for k in ('batchId','request','settings','draft','revision')};body['settings']['weekdays']=[];self.assertEqual(self.client.put(path,headers=self.f.th,json=body).status_code,422)
  # AI cannot inject student IDs or authoritative dates into a structured activity.
  body['settings']['weekdays']=[0];body['draft']['activities'][0]['studentIds']=['invented'];self.assertEqual(self.client.put(path,headers=self.f.th,json=body).status_code,422)

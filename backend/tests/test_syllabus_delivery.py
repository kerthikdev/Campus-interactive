"""Syllabus → class → assignment/task/project → learner evidence, with batch isolation."""
import unittest,json
from datetime import datetime,timedelta
import test_work_v6 as W
from test_management_portal import SessionLocal,models

class SyllabusDeliveryTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):W.WorkV6Tests.setUpClass()
    @classmethod
    def tearDownClass(cls):W.WorkV6Tests.tearDownClass()
    def setUp(self):
        self.f=W.WorkV6Tests();self.f.setUp();self.batch=self.f.batch;self.client=self.f.client
        self.path='/api/trainer/batches/'+self.batch['id']+'/syllabus'
        response=self.client.get(self.path,headers=self.f.th);self.assertEqual(response.status_code,200,response.text);self.row=response.json()['rows'][0]
    def student_plan(self):
        response=self.client.get('/api/learning-work/batches/'+self.batch['id']+'/syllabus',headers=self.f.sh);self.assertEqual(response.status_code,200,response.text);return response.json()
    def schedule(self,batch=None,lesson=None):
        self.class_index=getattr(self,'class_index',0)+1
        start=datetime.utcnow()+timedelta(days=1+self.class_index)
        response=self.client.post('/api/trainer/batches/'+(batch or self.batch)['id']+'/class-series',headers=self.f.th,json={'topic':'Syllabus account practice','starts_at':start.isoformat()+'Z','ends_at':(start+timedelta(hours=1)).isoformat()+'Z','meeting_details':'Training room','lesson_id':lesson or self.row['lessonId'],'reason':'Teach the selected syllabus topic'})
        self.assertEqual(response.status_code,200,response.text);return response.json()['sessions'][0]
    def links(self,session=None):return {k:self.row[k] for k in ('courseId','moduleId','lessonId')}|({'sessionId':session['id']} if session else {})
    def test_class_and_all_three_work_types_appear_under_the_same_syllabus_topic(self):
        session=self.schedule();works=[self.f.publish(type=kind,**self.links(session)) for kind in ('assignment','task','project')]
        plan=self.student_plan();row=next(r for r in plan['rows'] if r['lessonId']==self.row['lessonId'])
        self.assertEqual([r['id'] for r in row['classes']],[session['id']]);self.assertEqual({r['type'] for r in row['work']},{'assignment','task','project'})
        for work in works:
            a=self.f.assigned(work);detail=self.f.api('/assignments/'+a['id'],student=True)
            self.assertEqual(detail['curriculumLink']['lessonId'],self.row['lessonId']);self.assertEqual(detail['linkedClass']['id'],session['id'])
        self.assertFalse(row['completed'])
    def test_private_scheduled_and_other_student_work_do_not_leak(self):
        self.f.api('/items',{'spec':self.f.spec(title='PRIVATE-DRAFT',**self.links())})
        self.f.publish(title='FUTURE-RELEASE',opensAt=(datetime.utcnow()+timedelta(days=3)).isoformat()+'Z',**self.links())
        other=self.f.f.invite_join('student',self.f.trainer['user_id']);self.f.f.enroll(self.batch,other)
        self.f.publish(title='OTHER-STUDENT',audienceMode='students',studentIds=[other['user_id']],**self.links())
        data=json.dumps(self.student_plan());self.assertNotIn('PRIVATE-DRAFT',data);self.assertNotIn('FUTURE-RELEASE',data);self.assertNotIn('OTHER-STUDENT',data)
    def test_wrong_curriculum_branch_and_cross_batch_class_are_rejected(self):
        plan=self.client.get(self.path,headers=self.f.th).json();different=next(r for r in plan['rows'] if r['moduleId']!=self.row['moduleId'])
        self.f.api('/items',{'spec':self.f.spec(**{**self.links(),'lessonId':different['lessonId']})},expected=400)
        other=self.f.f.cohort(self.f.trainer['user_id'],status='in_progress');session=self.schedule(other)
        self.f.api('/items',{'spec':self.f.spec(**self.links(session))},expected=400)
        own=self.schedule();self.f.api('/items',{'spec':self.f.spec(**{**self.links(own),'moduleId':different['moduleId'],'lessonId':different['lessonId']})},expected=400)
    def test_syllabus_requires_current_batch_access(self):
        other=self.f.f.invite_join('trainer');headers={'Authorization':'Bearer '+other['access_token'],'X-Organization-ID':self.f.f.org['id']}
        self.assertEqual(self.client.get(self.path,headers=headers).status_code,404)
        student=self.f.f.invite_join('student',self.f.trainer['user_id'])
        self.assertEqual(self.client.get('/api/learning-work/batches/'+self.batch['id']+'/syllabus',headers={'Authorization':'Bearer '+student['access_token']}).status_code,404)
    def test_work_completion_updates_topic_work_without_completing_the_lesson(self):
        session=self.schedule();work=self.f.publish(**self.links(session));a=self.f.assigned(work);attempt=self.f.submit(a)
        self.f.api('/attempts/'+attempt['id']+'/review',{'outcome':'passed','publication':'published','scores':[95],'conditions':[True],'feedback':'Verified syllabus evidence.','reason':'Approve reproducible practical evidence'})
        row=next(r for r in self.student_plan()['rows'] if r['lessonId']==self.row['lessonId'])
        self.assertEqual(row['work'][0]['state'],'completed');self.assertFalse(row['completed']);self.assertEqual(row['classes'][0]['status'],'scheduled')
    def test_class_cancellation_preserves_link_and_deadline_but_blocks_new_linking(self):
        session=self.schedule();work=self.f.publish(**self.links(session));a=self.f.assigned(work);before=self.f.api('/assignments/'+a['id'],student=True)
        result=self.client.post('/api/trainer/sessions/'+session['id']+'/cancel',headers=self.f.th,json={'revision':session['revision'],'reason':'Cancel only this syllabus class'})
        self.assertEqual(result.status_code,200,result.text)
        after=self.f.api('/assignments/'+a['id'],student=True);self.assertEqual(after['dueAt'],before['dueAt']);self.assertEqual(after['linkedClass']['status'],'canceled')
        self.f.api('/items',{'spec':self.f.spec(**self.links(session))},expected=400)
    def test_old_class_details_stay_outside_a_new_students_enrollment_period(self):
        session=self.schedule();work=self.f.publish(**self.links(session));a=self.f.assigned(work)
        with SessionLocal() as db:
            row=db.get(models.OrganizationSession,session['id']);row.starts_at=datetime.utcnow()-timedelta(days=2);row.ends_at=row.starts_at+timedelta(hours=1);db.commit()
        detail=self.f.api('/assignments/'+a['id'],student=True);self.assertIsNone(detail['linkedClass'])
        self.assertEqual(self.student_plan()['classes'],[])


    def test_class_saves_multiple_lessons_and_rejects_foreign_content(self):
        rows=self.client.get(self.path,headers=self.f.th).json()['rows'];ids=[r['lessonId'] for r in rows[:2]]
        start=datetime.utcnow()+timedelta(days=8)
        body={'topic':'Combined syllabus workshop','starts_at':start.isoformat()+'Z','ends_at':(start+timedelta(hours=1)).isoformat()+'Z','meeting_details':'Training room','lesson_ids':ids,'reason':'Teach multiple selected syllabus topics'}
        r=self.client.post('/api/trainer/batches/'+self.batch['id']+'/class-series',headers=self.f.th,json=body);self.assertEqual(r.status_code,200,r.text)
        session=r.json()['sessions'][0];self.assertEqual(session['lessonIds'],ids)
        plan=self.student_plan();self.assertTrue(all(any(c['id']==session['id'] for c in row['classes']) for row in plan['rows'] if row['lessonId'] in ids))
        body['lesson_ids']=['outside-batch'];self.assertEqual(self.client.post('/api/trainer/batches/'+self.batch['id']+'/class-series',headers=self.f.th,json=body).status_code,400)

    def test_selected_guide_chapters_persist_and_out_of_range_is_rejected(self):
        start=datetime.utcnow()+timedelta(days=10)
        identity=self.row['lessonId']
        body={'topic':'Selected guide chapters','starts_at':start.isoformat()+'Z','ends_at':(start+timedelta(hours=1)).isoformat()+'Z','meeting_details':'Training room','lesson_ids':[identity],'selected_parts':{identity:[1,2]},'reason':'Teach two selected chapters'}
        response=self.client.post('/api/trainer/batches/'+self.batch['id']+'/class-series',headers=self.f.th,json=body);self.assertEqual(response.status_code,200,response.text)
        self.assertEqual(response.json()['sessions'][0]['selectedParts'],{identity:[1,2]})
        body['selected_parts']={identity:[999]}
        response=self.client.post('/api/trainer/batches/'+self.batch['id']+'/class-series',headers=self.f.th,json=body);self.assertEqual(response.status_code,400,response.text)

if __name__=='__main__':unittest.main()

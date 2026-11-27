"""Syllabus-grounded AI drafts never bypass batch, calendar or publishing authority."""
import json,unittest
from datetime import datetime,timedelta
from unittest.mock import patch,AsyncMock
import test_work_v6 as work
from test_management_portal import SessionLocal,models

class TrainerPlanningTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):work.WorkV6Tests.setUpClass()
    @classmethod
    def tearDownClass(cls):work.WorkV6Tests.tearDownClass()
    def setUp(self):
        self.w=work.WorkV6Tests();self.w.setUp();self.client=self.w.client
        r=self.client.get('/api/trainer/batches/'+self.w.batch['id']+'/syllabus',headers=self.w.th)
        self.assertEqual(r.status_code,200,r.text);self.row=r.json()['rows'][0]
        r=self.client.put('/api/trainer/planning-ai/settings',headers=self.w.th,json={'apiKey':'sk-test-teaching-fixture-not-real','model':'fixture-model'})
        self.assertEqual(r.status_code,200,r.text)
    def output(self,kind='assignment'):
        if kind=='class':return {'title':'Onboard a developer safely','objectives':'Create and verify a disposable Linux identity.','agenda':[{'title':'Demonstration','minutes':20,'instructions':'Demonstrate useradd and explain UID evidence in a disposable lab.'},{'title':'Practice and check','minutes':40,'instructions':'Create a lab account, verify it with id, and explain safe cleanup.'}]}
        return {'title':'Verify Linux identity access','description':'Onboard a lab developer with least-privilege access.','objectives':'Provision a disposable user and explain primary versus supplementary groups.','instructions':'Use a disposable lab. Create a test account, inspect id and getent evidence, demonstrate a denied permission, and clean up only the lab account. Explain the expected and observed results.','deliverables':['Commands and observed results','Explanation of the access boundary'],'acceptance':['Reproducible evidence verifies the requested user and group'],'effortMinutes':45,'milestones':[{'title':'Plan the access model','instructions':'Describe the lab identity and validation plan.'},{'title':'Build and verify','instructions':'Implement the plan in a disposable lab and record evidence.'}] if kind=='project' else []}
    def body(self,kind='assignment',**extra):return {'batchId':self.w.batch['id'],'lessonId':self.row['lessonId'],'kind':kind,**extra}
    def generate(self,kind='assignment',expected=200,**extra):
        with patch('trainer_planning.AI.request_structured',new=AsyncMock(return_value=self.output(kind))) as provider:
            r=self.client.post('/api/trainer/planning-ai/draft',headers=self.w.th,json=self.body(kind,**extra))
        self.assertEqual(r.status_code,expected,r.text);return r,provider
    def test_all_four_kinds_are_grounded_and_do_not_create_or_publish(self):
        with SessionLocal() as db:before=(db.query(models.OrganizationSession).count(),db.query(models.WorkItem).count())
        for kind in ('class','assignment','task','project'):
            response,provider=self.generate(kind);value=response.json()
            self.assertFalse(value['saved']);self.assertEqual(value['source']['lessonId'],self.row['lessonId']);self.assertEqual(value['batchId'],self.w.batch['id'])
            context=json.loads(provider.call_args.args[3]);self.assertEqual(context['source']['track'],self.row['courseTitle']);self.assertIn('user',context['source']['content'].lower());self.assertNotIn(self.w.student['user_id'],json.dumps(context));self.assertNotIn('batchId',context)
            self.assertEqual(len(value['draft'].get('milestones',[])),2 if kind=='project' else 0)
        with SessionLocal() as db:self.assertEqual((db.query(models.OrganizationSession).count(),db.query(models.WorkItem).count()),before)
    def test_students_admins_and_unassigned_trainers_cannot_generate_or_change_settings(self):
        other=self.w.f.invite_join('trainer');other_headers={'Authorization':'Bearer '+other['access_token'],'X-Organization-ID':self.w.f.org['id']}
        with patch('trainer_planning.AI.request_structured',new=AsyncMock()) as provider:
            for headers in [self.w.sh,self.w.f.headers]:
                self.assertEqual(self.client.post('/api/trainer/planning-ai/draft',headers=headers,json=self.body()).status_code,403)
                for method in ('get','delete'):
                    self.assertEqual(getattr(self.client,method)('/api/trainer/planning-ai/settings',headers=headers).status_code,403)
            self.assertEqual(self.client.post('/api/trainer/planning-ai/draft',headers=other_headers,json=self.body()).status_code,404)
            self.assertFalse(provider.called)
    def test_unassigned_lesson_and_changed_content_are_rejected_before_provider(self):
        with patch('trainer_planning.AI.request_structured',new=AsyncMock()) as provider:
            r=self.client.post('/api/trainer/planning-ai/draft',headers=self.w.th,json=self.body(lessonId='unassigned-lesson'));self.assertEqual(r.status_code,400)
            with SessionLocal() as db:
                b=db.get(models.OrganizationBatch,self.w.batch['id']);content=json.loads(b.curriculum_snapshot)
                for course in content.get('courses',[content]):
                    for module in course['modules']:
                        for lesson in module['lessons']:
                            if lesson['id']==self.row['lessonId']:lesson['contentHash']='stale-content'
                b.curriculum_snapshot=json.dumps(content);db.commit()
            r=self.client.post('/api/trainer/planning-ai/draft',headers=self.w.th,json=self.body());self.assertEqual(r.status_code,409,r.text);self.assertFalse(provider.called)
    def test_calendar_slot_avoids_trainer_and_batch_conflicts_and_save_rechecks(self):
        first=datetime.utcnow()+timedelta(days=3)
        session=self.w.f.session(self.w.batch,self.w.trainer,first,first+timedelta(hours=1))
        result,_=self.generate('class',preferredStart=first.isoformat()+'Z');value=result.json();slot=value['slot']
        self.assertTrue(slot['changedFromPreferred']);self.assertGreaterEqual(datetime.fromisoformat(slot['startsAt'].replace('Z','')),first+timedelta(hours=1))
        start=datetime.fromisoformat(slot['startsAt'].replace('Z',''));end=datetime.fromisoformat(slot['endsAt'].replace('Z',''))
        self.w.f.session(self.w.batch,self.w.trainer,start,end)
        r=self.client.post('/api/trainer/batches/'+self.w.batch['id']+'/class-series',headers=self.w.th,json={'topic':value['draft']['title'],'starts_at':slot['startsAt'],'ends_at':slot['endsAt'],'lesson_id':self.row['lessonId'],'meeting_details':'Lab classroom','reason':'Review and save generated teaching plan'})
        self.assertEqual(r.status_code,409,r.text)
    def test_reviewed_class_agenda_persists_in_student_and_trainer_calendar(self):
        response,_=self.generate('class');value=response.json();slot=value['slot'];agenda='Demonstration, guided practice and validation.'
        r=self.client.post('/api/trainer/batches/'+self.w.batch['id']+'/class-series',headers=self.w.th,json={'topic':value['draft']['title'],'starts_at':slot['startsAt'],'ends_at':slot['endsAt'],'lesson_id':self.row['lessonId'],'meeting_details':'Lab classroom','reason':'Reviewed syllabus-grounded lesson plan','agenda':agenda,'objectives':value['draft']['objectives']});self.assertEqual(r.status_code,200,r.text);session=r.json()['sessions'][0]
        self.assertEqual(session['agenda'],agenda)
        start=(datetime.utcnow()-timedelta(days=1)).isoformat()+'Z';end=(datetime.utcnow()+timedelta(days=30)).isoformat()+'Z'
        for headers in [self.w.sh,self.w.th]:
            cal=self.client.get('/api/calendar',headers=headers,params={'start':start,'end':end});self.assertEqual(cal.status_code,200,cal.text)
            event=next(e for e in cal.json()['events'] if e['id']=='class:'+session['id']);self.assertEqual(event['agenda'],agenda)
        batch=self.client.get('/api/trainer/batches/'+self.w.batch['id'],headers=self.w.th).json();self.assertEqual(next(s for s in batch['sessions'] if s['id']==session['id'])['objectives'],value['draft']['objectives'])
    def test_ai_work_requires_explicit_publication_then_reaches_only_enrolled_students(self):
        for kind in ('assignment','task','project'):
            response,_=self.generate(kind);draft=response.json()['draft'];spec=self.w.spec(type=kind,**{k:self.row[k] for k in ('courseId','moduleId','lessonId')},**{k:v for k,v in draft.items() if k!='milestones'})
            if kind=='project':spec['milestones']=[{'id':'stage'+str(i),'title':m['title'],'instructions':m['instructions']} for i,m in enumerate(draft['milestones'])]
            before={a['id'] for a in self.w.api('/workspace',student=True)['assignments']};created=self.w.api('/items',{'spec':spec});self.assertEqual({a['id'] for a in self.w.api('/workspace',student=True)['assignments']},before)
            published=self.w.api('/items/'+created['id']+'/publish',{'revision':created['revision'],'reason':'Trainer reviewed the generated practical work'})
            assignment=self.w.api('/assignments/'+self.w.assigned(published)['id'],student=True);self.assertEqual(assignment['spec']['lessonId'],self.row['lessonId']);self.assertEqual(assignment['spec']['type'],kind)
    def test_bad_provider_output_missing_key_and_closed_batch_do_not_create_records(self):
        for kind,out in [('class',{**self.output('class'),'agenda':self.output('class')['agenda'][:1]}),('task',{**self.output(),'batchIds':['injected']}),('project',self.output())]:
            with patch('trainer_planning.AI.request_structured',new=AsyncMock(return_value=out)):
                r=self.client.post('/api/trainer/planning-ai/draft',headers=self.w.th,json=self.body(kind));self.assertEqual(r.status_code,502,r.text)
        self.client.delete('/api/trainer/planning-ai/settings',headers=self.w.th)
        response,provider=self.generate(expected=409);self.assertFalse(provider.called)
        with SessionLocal() as db:db.get(models.OrganizationBatch,self.w.batch['id']).status='completed';db.commit()
        response,provider=self.generate(expected=409);self.assertFalse(provider.called)
    def test_generation_rechecks_membership_after_provider(self):
        async def revoke(*args):
            with SessionLocal() as db:db.query(models.OrganizationMembership).filter_by(user_id=self.w.trainer['user_id'],organization_id=self.w.f.org['id']).update({'enabled':False});db.commit()
            return self.output()
        with patch('trainer_planning.AI.request_structured',new=revoke):
            r=self.client.post('/api/trainer/planning-ai/draft',headers=self.w.th,json=self.body());self.assertEqual(r.status_code,404,r.text)
    def test_classroom_and_teaching_drafts_share_one_provider_budget(self):
        diagram={'title':'Lab','nodes':[{'id':'a','label':'Lab'}],'edges':[]}
        with patch('classroom_ai.request_generation',new=AsyncMock(return_value=diagram)):
            for _ in range(4):
                r=self.client.post('/api/classroom-plus/ai/generate',headers=self.w.th,json={'mode':'diagram','prompt':'Draw a lab'});self.assertEqual(r.status_code,200,r.text)
        self.generate()
        _,provider=self.generate(expected=429);self.assertFalse(provider.called)
    def test_sixth_request_is_limited_and_key_is_not_returned(self):
        for _ in range(5):self.generate()
        _,provider=self.generate(expected=429);self.assertFalse(provider.called)
        r=self.client.get('/api/trainer/planning-ai/settings',headers=self.w.th);self.assertNotIn('sk-test',r.text)
        with SessionLocal() as db:self.assertNotIn('sk-test',db.get(models.ClassroomAISetting,self.w.trainer['user_id']).encrypted_key)

if __name__=='__main__':unittest.main()

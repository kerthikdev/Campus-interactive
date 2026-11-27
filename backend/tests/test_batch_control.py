"""Batch teaching controls use real HTTP authorization and isolated synthetic records."""
import unittest
from datetime import datetime,timedelta
import test_organization_portal as base
from test_management_portal import SessionLocal,models

class BatchControlTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):base.OrganizationAdminTests.setUpClass()
    def setUp(self):
        self.f=base.OrganizationAdminTests();self.f.setUp();self.client=self.f.client
        self.teacher=self.f.invite_join('trainer');self.student=self.f.invite_join('student',self.teacher['user_id'])
        self.b=self.f.cohort(self.teacher['user_id'],status='in_progress');self.f.enroll(self.b,self.student)
        self.th={'Authorization':'Bearer '+self.teacher['access_token'],'X-Organization-ID':self.f.org['id']};self.sh={'Authorization':'Bearer '+self.student['access_token']}
    def t(self,path,body=None,method=None):return self.client.request(method or ('POST' if body is not None else 'GET'),'/api/trainer'+path,headers=self.th,json=body)
    def s(self,path,body=None):return self.client.request('POST' if body is not None else 'GET','/api/learning-work'+path,headers=self.sh,json=body)
    def task(self,status='published',**extra):
        r=self.t('/batches/'+self.b['id']+'/tasks',{'title':'Verify access','instructions':'Show the effective permissions and explain the access decision.','status':status,'reason':'Prepare practical work',**extra});self.assertEqual(r.status_code,200,r.text);return r.json()
    def test_task_evidence_review_revision_and_draft_edit(self):
        task=self.task('draft');path='/tasks/'+task['id']
        self.assertEqual(self.s('/batches/'+self.b['id']+'/control').json()['tasks'],[])
        edited=self.t(path,{'title':'Verify group access','instructions':'Show the effective permissions and explain the access decision.','status':'draft','reason':'Improve learner instructions','revision':task['revision']},'PUT');self.assertEqual(edited.status_code,200,edited.text)
        published=self.t(path+'/status',{'revision':edited.json()['revision'],'status':'published','reason':'Release learner task'});self.assertEqual(published.status_code,200,published.text)
        self.assertEqual(self.t(path+'/status',{'revision':1,'status':'archived','reason':'Stale task revision'}).status_code,409)
        submitted=self.s(path+'/evidence',{'status':'submitted','evidence':'Used id and stat to verify the correct group and directory access.'});self.assertEqual(submitted.status_code,200,submitted.text);e=submitted.json()
        review=self.t('/task-evidence/'+e['id']+'/review',{'revision':e['revision'],'status':'verified','feedback':'Verified clear practical evidence.','reason':'Reviewed the command output'});self.assertEqual(review.status_code,200,review.text)
        self.assertFalse(self.s('/batches/'+self.b['id']+'/control').json()['tasks'][0]['canSubmit'])
        self.assertEqual(self.s(path+'/evidence',{'revision':review.json()['revision'],'status':'submitted','evidence':'Attempt changing already verified task work.'}).status_code,409)
        stale=self.t('/task-evidence/'+e['id']+'/review',{'revision':e['revision'],'status':'revision_requested','feedback':'Please clarify the evidence.','reason':'Stale reviewer update'});self.assertEqual(stale.status_code,409)
    def test_scope_and_selected_audience(self):
        other=self.f.invite_join('student',self.teacher['user_id']);self.f.enroll(self.b,other)
        t=self.task(assignees=[other['user_id']]);self.assertEqual(self.s('/batches/'+self.b['id']+'/control').json()['tasks'],[])
        self.assertEqual(self.s('/tasks/'+t['id']+'/evidence',{'status':'submitted','evidence':'This task is not assigned to this identity.'}).status_code,404)
        another=self.f.invite_join('trainer');otherbatch=self.f.cohort(another['user_id'])
        self.assertEqual(self.t('/batches/'+otherbatch['id']+'/control').status_code,404)
        self.assertEqual(self.s('/batches/'+otherbatch['id']+'/control').status_code,404)
        denied=self.t('/batches/'+self.b['id']+'/students/'+another['user_id']);self.assertEqual(denied.status_code,404)
        profile=self.t('/batches/'+self.b['id']+'/students/'+self.student['user_id']);self.assertEqual(profile.status_code,200,profile.text);self.assertNotIn('hashed_password',profile.text);self.assertNotIn('ssh',profile.text)
    def test_published_blog_reaches_only_batch_students(self):
        payload={'kind':'blog','title':'Understand access','body':'An explanation with a practical permission example.','status':'draft','reason':'Prepare batch article'}
        draft=self.t('/batches/'+self.b['id']+'/records',payload);self.assertEqual(draft.status_code,200,draft.text)
        self.assertEqual(self.s('/batches/'+self.b['id']+'/control').json()['blogs'],[])
        public=self.t('/batches/'+self.b['id']+'/records',{**payload,'record_id':draft.json()['id'],'revision':draft.json()['revision'],'status':'published'});self.assertEqual(public.status_code,200,public.text)
        self.assertEqual(self.s('/batches/'+self.b['id']+'/control').json()['blogs'][0]['title'],'Understand access')
    def test_student_can_withdraw_only_own_pending_leave(self):
        start=datetime.utcnow()+timedelta(days=2)
        response=self.s('/batches/'+self.b['id']+'/leaves',{'starts_at':start.isoformat()+'Z','ends_at':(start+timedelta(hours=1)).isoformat()+'Z','reason':'Family appointment during the class period.'});self.assertEqual(response.status_code,200,response.text)
        row=response.json();withdrawn=self.s('/leaves/'+row['id']+'/cancel',{'revision':row['revision']});self.assertEqual(withdrawn.status_code,200,withdrawn.text);self.assertEqual(withdrawn.json()['status'],'withdrawn')
        decision=self.t('/leaves/'+row['id']+'/decision',{'revision':withdrawn.json()['revision'],'status':'approved','note':'Cannot approve withdrawn request.'});self.assertEqual(decision.status_code,409)
        self.assertEqual(self.s('/leaves/'+row['id']+'/cancel',{'revision':withdrawn.json()['revision']}).status_code,409)
    def test_class_create_conflicts_reschedule_cancel(self):
        start=datetime.utcnow()+timedelta(days=1)
        body={'trainer_id':self.teacher['user_id'],'topic':'Group lab','starts_at':start.isoformat()+'Z','ends_at':(start+timedelta(hours=1)).isoformat()+'Z','meeting_details':'https://meet.example.test/lab','reason':'Plan live teaching'}
        created=self.t('/batches/'+self.b['id']+'/sessions',body);self.assertEqual(created.status_code,200,created.text);session=created.json()
        self.assertEqual(self.t('/batches/'+self.b['id']+'/sessions',body).status_code,409)
        moved=self.t('/sessions/'+session['id']+'/schedule',{**body,'revision':session['revision'],'starts_at':(start+timedelta(hours=2)).isoformat()+'Z','ends_at':(start+timedelta(hours=3)).isoformat()+'Z'},'PUT');self.assertEqual(moved.status_code,200,moved.text)
        canceled=self.t('/sessions/'+session['id']+'/cancel',{'revision':moved.json()['revision'],'reason':'Learners requested another day'});self.assertEqual(canceled.status_code,200,canceled.text)
        delivered=self.t('/sessions/'+session['id']+'/status',{'revision':canceled.json()['revision'],'status':'completed','reason':'Cannot deliver canceled class'});self.assertEqual(delivered.status_code,409)
    def test_approved_leave_excuses_held_class_and_prevents_absence(self):
        start=datetime.utcnow()-timedelta(hours=2);end=start+timedelta(hours=1)
        with SessionLocal() as db:db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=self.b['id']).update({'created_at':start-timedelta(days=1)});db.commit()
        session=self.f.session(self.b,self.teacher,start,end)
        request={'starts_at':start.isoformat()+'Z','ends_at':end.isoformat()+'Z','reason':'Medical appointment during the scheduled class.'}
        leave=self.s('/batches/'+self.b['id']+'/leaves',request);self.assertEqual(leave.status_code,200,leave.text)
        self.assertEqual(self.s('/batches/'+self.b['id']+'/leaves',request).status_code,409)
        approval=self.t('/leaves/'+leave.json()['id']+'/decision',{'revision':1,'status':'approved','note':'Approved the medical absence.'});self.assertEqual(approval.status_code,200,approval.text)
        completed=self.t('/sessions/'+session['id']+'/status',{'revision':session['revision'],'status':'completed','reason':'Held the practical class'});self.assertEqual(completed.status_code,200,completed.text)
        attendance=self.t('/sessions/'+session['id']+'/attendance').json();self.assertEqual(attendance['rows'][0]['status'],'excused');self.assertTrue(attendance['rows'][0]['approvedLeave'])
        absent=self.t('/sessions/'+session['id']+'/attendance',{'revision':completed.json()['revision'],'reason':'Incorrect absence correction','rows':[{'student_id':self.student['user_id'],'status':'absent'}]});self.assertEqual(absent.status_code,400,absent.text)
        twice=self.t('/leaves/'+leave.json()['id']+'/decision',{'revision':2,'status':'rejected','note':'Cannot silently change approved leave.'});self.assertEqual(twice.status_code,409)

if __name__=='__main__':unittest.main()

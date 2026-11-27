"""Admin batch assignment, curriculum editing and guarded deletion integration."""
import unittest
from datetime import datetime,timedelta
import test_organization_portal as base
from test_management_portal import SessionLocal,models

class AdminBatchManagementTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):base.OrganizationAdminTests.setUpClass()
    def setUp(self):self.f=base.OrganizationAdminTests();self.f.setUp()
    def test_select_multiple_batches_assigns_trainer_and_transfers_sessions(self):
        old=self.f.invite_join('trainer');target=self.f.invite_join('trainer');a=self.f.cohort(old['user_id']);b=self.f.cohort()
        session=self.f.session(a,old)
        result=self.f.api('/batch-assignments','POST',{'trainer_id':target['user_id'],'reason':'Assign selected teaching batches','batches':[{'id':a['id'],'revision':a['revision']},{'id':b['id'],'revision':b['revision']}]})
        self.assertEqual(result.status_code,200,result.text);self.assertEqual(result.json()['assigned'],2)
        for batch in (a,b):self.assertEqual(self.f.api('/batches/'+batch['id']).json()['leadTrainerId'],target['user_id'])
        self.assertEqual(self.f.api('/batches/'+a['id']).json()['sessions'][0]['trainerId'],target['user_id'])
    def test_bulk_conflict_rolls_back_all_assignments(self):
        first=self.f.invite_join('trainer');second=self.f.invite_join('trainer');target=self.f.invite_join('trainer');a=self.f.cohort(first['user_id']);b=self.f.cohort(second['user_id']);start=datetime.utcnow()+timedelta(days=3)
        self.f.session(a,first,start,start+timedelta(hours=1));self.f.session(b,second,start,start+timedelta(hours=1))
        failed=self.f.api('/batch-assignments','POST',{'trainer_id':target['user_id'],'reason':'Detect conflicting selected batches','batches':[{'id':a['id'],'revision':a['revision']},{'id':b['id'],'revision':b['revision']}]});self.assertEqual(failed.status_code,409,failed.text)
        for batch,trainer in ((a,first),(b,second)):
            record=self.f.api('/batches/'+batch['id']).json();self.assertEqual(record['leadTrainerId'],trainer['user_id']);self.assertEqual(record['revision'],batch['revision']);self.assertEqual(record['sessions'][0]['trainerId'],trainer['user_id'])
    def test_courses_edit_existing_enrolled_batch_preserves_progress(self):
        teacher=self.f.invite_join('trainer');student=self.f.invite_join('student',teacher['user_id']);b=self.f.cohort(teacher['user_id']);self.f.enroll(b,student);b=self.f.api('/batches/'+b['id']).json()
        sh={'Authorization':'Bearer '+student['access_token']}
        progress=self.f.client.post('/api/students/'+student['user_id']+'/progress',headers=sh,json={'lessonCompletion':{'l_1_guide':True}});self.assertEqual(progress.status_code,200,progress.text)
        with SessionLocal() as db:before=db.get(models.User,student['user_id']).hashed_password
        change=self.f.api('/batches/'+b['id']+'/courses','PUT',{'revision':b['revision'],'course_ids':['c1','c2'],'reason':'Include networking course requirements'});self.assertEqual(change.status_code,200,change.text);record=change.json();self.assertEqual(record['courseIds'],['c1','c2']);self.assertEqual(len(record['enrollments']),1)
        stale=self.f.api('/batches/'+b['id']+'/courses','PUT',{'revision':b['revision'],'course_ids':['c2'],'reason':'Reject stale curriculum update'});self.assertEqual(stale.status_code,409)
        removed=self.f.api('/batches/'+b['id']+'/courses','PUT',{'revision':record['revision'],'course_ids':['c2'],'reason':'Remove unstarted Linux course'});self.assertEqual(removed.status_code,200,removed.text);self.assertEqual(removed.json()['courseIds'],['c2'])
        progress=self.f.client.get('/api/students/'+student['user_id']+'/progress',headers=sh);self.assertEqual(progress.status_code,200,progress.text);self.assertIn('l_1_guide',progress.json()['completedLessons'])
        workspace=self.f.client.get('/api/learning-work/workspace',headers=sh).json();self.assertEqual([c['id'] for c in workspace['courses']],['c2'])
        with SessionLocal() as db:self.assertEqual(db.get(models.User,student['user_id']).hashed_password,before)
    def test_course_removal_does_not_orphan_lesson_plans(self):
        teacher=self.f.invite_join('trainer');b=self.f.cohort(teacher['user_id'])
        headers={'Authorization':'Bearer '+teacher['access_token'],'X-Organization-ID':self.f.org['id']}
        saved=self.f.client.post('/api/trainer/batches/'+b['id']+'/records',headers=headers,json={'kind':'plan','lesson_id':'l_1_guide','title':'User management preparation','reason':'Prepare guided learning'});self.assertEqual(saved.status_code,200,saved.text)
        failed=self.f.api('/batches/'+b['id']+'/courses','PUT',{'revision':b['revision'],'course_ids':['c2'],'reason':'Cannot remove planned curriculum'});self.assertEqual(failed.status_code,409,failed.text)
    def test_delete_empty_batch_but_preserve_enrollment_history(self):
        b=self.f.cohort();path='/batches/'+b['id']
        denied=self.f.api(path,'DELETE',{'revision':b['revision'],'confirm_code':'wrong','reason':'Delete incorrectly entered batch'});self.assertEqual(denied.status_code,400)
        deleted=self.f.api(path,'DELETE',{'revision':b['revision'],'confirm_code':b['code'],'reason':'Remove unused duplicate batch'});self.assertEqual(deleted.status_code,200,deleted.text);self.assertEqual(self.f.api(path).status_code,404)
        teacher=self.f.invite_join('trainer');student=self.f.invite_join('student',teacher['user_id']);used=self.f.cohort(teacher['user_id']);self.f.enroll(used,student)
        blocked=self.f.api('/batches/'+used['id'],'DELETE',{'revision':used['revision'],'confirm_code':used['code'],'reason':'Must retain enrolled student history'});self.assertEqual(blocked.status_code,409,blocked.text)
    def test_cross_organization_batches_cannot_be_assigned_or_edited(self):
        other=base.OrganizationAdminTests();other.setUp();foreign=other.cohort();teacher=self.f.invite_join('trainer')
        response=self.f.api('/batch-assignments','POST',{'trainer_id':teacher['user_id'],'reason':'Reject unrelated organization batch','batches':[{'id':foreign['id'],'revision':foreign['revision']}]});self.assertEqual(response.status_code,404)
        response=self.f.api('/batches/'+foreign['id']+'/courses','PUT',{'revision':foreign['revision'],'course_ids':['c2'],'reason':'Reject unrelated curriculum change'});self.assertEqual(response.status_code,404)

    def test_deletion_check_explains_history_before_delete_and_scopes_organization(self):
        teacher=self.f.invite_join('trainer');student=self.f.invite_join('student',teacher['user_id']);b=self.f.cohort(teacher['user_id']);self.f.enroll(b,student)
        path='/batches/'+b['id'];check=self.f.api(path+'/deletion-check')
        self.assertEqual(check.status_code,200,check.text);self.assertFalse(check.json()['canDelete'])
        blockers={r['key']:r['count'] for r in check.json()['blockers']};self.assertEqual(blockers['enrollments'],1)
        other=base.OrganizationAdminTests();other.setUp()
        self.assertEqual(other.api(path+'/deletion-check').status_code,404)
        current=self.f.api(path).json()
        blocked=self.f.api(path,'DELETE',{'revision':current['revision'],'confirm_code':b['code'],'reason':'Check protected student history'})
        self.assertEqual(blocked.status_code,409);self.assertIn('student enrollment records',blocked.json()['detail'])
        unused=self.f.cohort();check=self.f.api('/batches/'+unused['id']+'/deletion-check').json();self.assertTrue(check['canDelete']);self.assertEqual(check['blockers'],[])

    def test_removed_assignment_is_history_and_retry_does_not_change_its_end(self):
        teacher=self.f.invite_join('trainer');b=self.f.cohort();path='/batches/'+b['id']
        assignment=self.f.api(path+'/trainers','POST',{'trainer_id':teacher['user_id'],'responsibility':'support','reason':'Assign a temporary batch teacher'}).json()
        request={'revision':assignment['revision'],'reason':'Remove the temporary teacher assignment'}
        ended=self.f.api(path+'/trainers/'+assignment['id']+'/end','POST',request)
        self.assertEqual(ended.status_code,200,ended.text);self.assertEqual(ended.json()['state'],'ended');self.assertIsNotNone(ended.json()['endsAt']);self.assertFalse(ended.json()['active'])
        retry=self.f.api(path+'/trainers/'+assignment['id']+'/end','POST',request)
        self.assertEqual(retry.status_code,200,retry.text);self.assertEqual(retry.json()['endsAt'],ended.json()['endsAt']);self.assertEqual(retry.json()['revision'],ended.json()['revision'])
        headers={'Authorization':'Bearer '+teacher['access_token'],'X-Organization-ID':self.f.org['id']}
        self.assertEqual(self.f.client.get('/api/trainer/batches/'+b['id'],headers=headers).status_code,404)
        check=self.f.api(path+'/deletion-check').json();self.assertFalse(check['canDelete']);self.assertIn('trainer_assignments',[r['key'] for r in check['blockers']])
        team=self.f.api(path+'/trainers').json();self.assertEqual(team['directoryGrants'],[])

if __name__=='__main__':unittest.main()

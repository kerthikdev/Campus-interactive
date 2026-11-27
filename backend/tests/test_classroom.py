"""Batch-scoped Excalidraw teaching boards and student presentation access."""
import json,unittest
from datetime import datetime,timedelta
from concurrent.futures import ThreadPoolExecutor
import test_work_v6 as W
from test_management_portal import SessionLocal,models
class ClassroomTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):W.WorkV6Tests.setUpClass()
    @classmethod
    def tearDownClass(cls):W.WorkV6Tests.tearDownClass()
    def setUp(self):
        self.f=W.WorkV6Tests();self.f.setUp();self.client=self.f.client;self.batch=self.f.batch
    def call(self,path='',body=None,method=None,student=False,headers=None,expected=200):
        base='/api/learning-work/classroom' if student else '/api/trainer/classroom'
        r=self.client.request(method or ('POST' if body is not None else 'GET'),base+path,headers=headers or (self.f.sh if student else self.f.th),json=body)
        self.assertEqual(r.status_code,expected,r.text);return r.json()
    def create(self,**extra):return self.call(body={'title':'Linux account teaching board','batchId':self.batch['id'],'lessonId':'l_1_guide',**extra})
    def scene(self):return {'elements':[{'id':'diagram','type':'rectangle','x':10,'y':10,'width':200,'height':100}],'appState':{'viewBackgroundColor':'#fff','collaborators':{'private':'discarded'}},'files':{}}
    def publish(self,board):return self.call('/'+board['id']+'/state',{'revision':board['revision'],'state':'live','reason':'Present this syllabus board to the batch'})
    def test_private_board_is_not_shared_until_presenting(self):
        board=self.create();self.assertTrue(board['canEdit']);self.assertFalse(board['isLive']);self.assertEqual(self.call(student=True)['boards'],[])
        self.call('/'+board['id'],student=True,expected=404)
        saved=self.call('/'+board['id']+'/scene',{'revision':board['revision'],'scene':self.scene()},'PUT');board['revision']=saved['revision'];published=self.publish(board)
        student=self.call('/'+board['id'],student=True);self.assertFalse(student['canEdit']);self.assertTrue(student['isLive']);self.assertEqual(student['scene']['elements'][0]['id'],'diagram');self.assertNotIn('collaborators',student['scene']['appState'])
        self.assertEqual(len(self.call(student=True)['boards']),1)
    def test_personal_preparation_requires_a_batch_before_presenting(self):
        board=self.create(batchId=None,lessonId=None);self.assertIsNone(board['batchId'])
        self.call('/'+board['id']+'/state',{'revision':board['revision'],'state':'live','reason':'Cannot present an unassigned private board'},expected=400)
        linked=self.call('/'+board['id']+'/settings',{'title':board['title'],'batchId':self.batch['id'],'lessonId':'l_1_guide','revision':board['revision']},'PUT')
        self.publish(linked);self.assertEqual(len(self.call(student=True)['boards']),1)
    def test_scene_compare_and_swap_preserves_newer_drawing(self):
        board=self.create();body={'revision':board['revision'],'scene':self.scene()};saved=self.call('/'+board['id']+'/scene',body,'PUT')
        body['scene']['elements'][0]['width']=999;self.call('/'+board['id']+'/scene',body,'PUT',expected=409)
        current=self.call('/'+board['id']);self.assertEqual(current['revision'],saved['revision']);self.assertEqual(current['scene']['elements'][0]['width'],200)
    def test_two_tabs_cannot_overwrite_each_other(self):
        board=self.create()
        def save(index):return self.client.put('/api/trainer/classroom/'+board['id']+'/scene',headers=self.f.th,json={'revision':board['revision'],'scene':self.scene()})
        with ThreadPoolExecutor(max_workers=2) as pool:results=list(pool.map(save,[1,2]))
        self.assertEqual(sorted(r.status_code for r in results),[200,409])
    def test_student_and_unrelated_teacher_cannot_edit_or_read_private_board(self):
        board=self.create();other=self.f.f.invite_join('trainer');headers={'Authorization':'Bearer '+other['access_token'],'X-Organization-ID':self.f.f.org['id']}
        self.call('/'+board['id'],headers=headers,expected=404)
        self.call('/'+board['id']+'/scene',{'revision':1,'scene':self.scene()},'PUT',headers=self.f.sh,expected=403)
        self.assertEqual(self.client.get('/api/admin/classroom',headers=self.f.sh).status_code,403)
    def test_final_notes_are_readonly_and_remain_available_to_enrolled_students(self):
        board=self.publish(self.create());final=self.call('/'+board['id']+'/state',{'revision':board['revision'],'state':'ended','reason':'Finalize the diagrams after teaching'})
        self.assertFalse(final['canEdit']);self.assertFalse(final['isLive'])
        self.call('/'+board['id']+'/scene',{'revision':final['revision'],'scene':self.scene()},'PUT',expected=409)
        self.assertEqual(self.call('/'+board['id'],student=True)['state'],'ended')
    def test_batch_and_class_curriculum_links_are_enforced(self):
        self.create_bad_link()
        self.call(body={'title':'Wrong syllabus lesson','batchId':self.batch['id'],'lessonId':'foreign-lesson'},expected=400)
    def create_bad_link(self):
        other=self.f.f.cohort(self.f.trainer['user_id'],status='in_progress');session=self.f.f.session(other,self.f.trainer)
        self.call(body={'title':'Wrong class board','batchId':self.batch['id'],'sessionId':session['id'],'lessonId':'l_1_guide'},expected=400)
    def test_presented_board_audience_cannot_be_changed_silently(self):
        board=self.publish(self.create());self.call('/'+board['id']+'/settings',{'title':'Move published audience','revision':board['revision'],'batchId':None},'PUT',expected=409)
    def test_admin_can_view_shared_notes_but_not_private_preparation(self):
        board=self.create();path='/api/admin/classroom'
        self.assertEqual(self.client.get(path,headers=self.f.f.headers).json()['boards'],[])
        self.publish(board);r=self.client.get(path+'/'+board['id'],headers=self.f.f.headers);self.assertEqual(r.status_code,200,r.text);self.assertFalse(r.json()['canEdit'])
    def test_closed_batch_retains_notes_and_blocks_new_writes(self):
        board=self.publish(self.create())
        with SessionLocal() as db:db.get(models.OrganizationBatch,self.batch['id']).status='canceled';db.commit()
        notes=self.call('/'+board['id'],student=True);self.assertFalse(notes['isLive'])
        self.call('/'+board['id']+'/scene',{'revision':board['revision'],'scene':self.scene()},'PUT',expected=409)
    def test_embedded_pages_remote_images_and_secret_material_are_rejected(self):
        board=self.create()
        for scene in [{'elements':[{'id':'web','type':'embeddable'}]}, {'elements':[],'files':{'x':{'id':'x','mimeType':'image/png','dataURL':'https://untrusted.test/image.png'}}}, {'elements':[{'id':'text','type':'text','text':'-----BEGIN PRIVATE KEY-----'}]}]:
            self.call('/'+board['id']+'/scene',{'revision':board['revision'],'scene':scene},'PUT',expected=400)
    def test_class_boards_follow_student_enrollment_periods(self):
        session=self.f.f.session(self.batch,self.f.trainer,datetime.utcnow()-timedelta(days=3),datetime.utcnow()-timedelta(days=3)+timedelta(hours=1))
        board=self.publish(self.create(sessionId=session['id']));self.call('/'+board['id'],student=True,expected=404)
    def test_saved_boards_explain_why_a_batch_cannot_be_deleted(self):
        board=self.create();r=self.client.get('/api/admin/batches/'+self.batch['id']+'/deletion-check',headers=self.f.f.headers)
        self.assertEqual(r.status_code,200,r.text);self.assertIn('classroom_boards',[x['key'] for x in r.json()['blockers']])
    def test_duplicating_final_notes_creates_an_independent_private_draft(self):
        board=self.create();saved=self.call('/'+board['id']+'/scene',{'revision':board['revision'],'scene':self.scene()},'PUT');board['revision']=saved['revision'];board=self.publish(board)
        final=self.call('/'+board['id']+'/state',{'revision':board['revision'],'state':'ended','reason':'Finalize this teaching session'})
        copy=self.call('/'+board['id']+'/duplicate',{})
        self.assertNotEqual(copy['id'],board['id']);self.assertEqual(copy['state'],'draft');self.assertTrue(copy['canEdit']);self.assertEqual(copy['scene']['elements'][0]['width'],200)
        self.call('/'+copy['id'],student=True,expected=404)
        self.assertEqual(self.call('/'+board['id'],student=True)['state'],'ended')

    def test_withdrawn_student_cannot_follow_live_board_updates(self):
        board=self.publish(self.create())
        r=self.f.f.api('/batches/'+self.batch['id']+'/enrollments','POST',{'student_id':self.f.student['user_id'],'status':'withdrawn','reason':'End this student enrollment period'})
        self.assertEqual(r.status_code,200,r.text);self.call('/'+board['id'],student=True,expected=404)
    def test_notes_finalized_after_withdrawal_are_not_new_access(self):
        board=self.publish(self.create())
        r=self.f.f.api('/batches/'+self.batch['id']+'/enrollments','POST',{'student_id':self.f.student['user_id'],'status':'withdrawn','reason':'End this student enrollment period'})
        self.assertEqual(r.status_code,200,r.text)
        self.call('/'+board['id']+'/state',{'revision':board['revision'],'state':'ended','reason':'Finalize later notes for remaining students'})
        self.call('/'+board['id'],student=True,expected=404)

if __name__=='__main__':unittest.main()

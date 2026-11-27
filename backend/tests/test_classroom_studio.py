"""Native studio privacy, co-edit reconciliation, public snapshots and stubbed BYOK AI."""
import json,unittest,uuid
from datetime import datetime,timedelta
from unittest.mock import AsyncMock,patch
import test_classroom as C
from test_management_portal import SessionLocal,models

class ClassroomStudioTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):C.ClassroomTests.setUpClass()
    @classmethod
    def tearDownClass(cls):C.ClassroomTests.tearDownClass()
    def setUp(self):self.c=C.ClassroomTests();self.c.setUp();self.w=self.c.f;self.client=self.c.client
    def api(self,path,body=None,headers=None,method=None,status=200):
        r=self.client.request(method or ('POST' if body is not None else 'GET'),'/api/classroom-plus'+path,headers=headers or self.w.sh,json=body);self.assertEqual(r.status_code,status,r.text);return r.json()
    def personal(self,**extra):return self.api('/personal-boards',{'title':'Personal Linux practice',**extra})
    def scene(self,id='shape',version=1,deleted=False):return {'elements':[{'id':id,'type':'rectangle','x':20,'y':20,'width':200,'height':100,'version':version,'versionNonce':1,'isDeleted':deleted}],'files':{},'appState':{}}
    def room(self):
        board=self.c.publish(self.c.create());return board,self.api('/boards/'+board['id']+'/room',{'revision':0,'enabled':True,'editorIds':[self.w.student['user_id']]},headers=self.w.th,method='PUT')
    def test_personal_studio_is_editable_private_and_revision_safe(self):
        p=self.personal();self.assertTrue(p['personal']);self.assertTrue(p['canEdit']);self.assertTrue(p['canManage']);self.assertEqual(p['state'],'personal')
        self.api('/personal-boards/'+p['id'],headers=self.w.th,status=404)
        saved=self.api('/personal-boards/'+p['id']+'/scene',{'revision':1,'scene':self.scene()},method='PUT');self.assertEqual(saved['revision'],2)
        self.api('/personal-boards/'+p['id']+'/scene',{'revision':1,'scene':self.scene()},method='PUT',status=409)
        self.assertEqual(self.c.call(student=True)['boards'],[])
        self.assertNotIn(p['id'],str(self.c.call()['boards']))
        teacher_private=self.api('/personal-boards',{'title':'Teacher personal practice'},headers=self.w.th)
        self.assertNotIn(teacher_private['id'],str(self.c.call()['boards']))
        key=self.api('/personal-boards/'+p['id']+'/checkpoints',{'revision':2,'label':'First practice'})
        self.api('/personal-boards/'+p['id']+'/scene',{'revision':2,'scene':self.scene('second')},method='PUT')
        restored=self.api('/personal-boards/'+p['id']+'/checkpoints/'+key['id']+'/restore',{'revision':3,'reason':'Restore the first private exercise'})
        self.assertEqual(restored['scene']['elements'][0]['id'],'shape')
    def test_student_can_copy_shared_notes_without_changing_teacher_original(self):
        draft=self.c.create();self.api('/boards/'+draft['id']+'/private-copy',{},status=404)
        board=self.c.publish(draft);copy=self.api('/boards/'+board['id']+'/private-copy',{})
        self.api('/personal-boards/'+copy['id']+'/scene',{'revision':copy['revision'],'scene':self.scene('private')},method='PUT')
        self.assertEqual(self.c.call('/'+board['id'],student=True)['scene']['elements'],[])
        self.assertFalse(self.c.call('/'+board['id'],student=True)['canEdit'])
    def test_simultaneous_editors_preserve_independent_shapes_and_deletion_tombstones(self):
        b,room=self.room();path='/boards/'+b['id']+'/scene';base=b['revision']
        self.assertTrue(self.c.call('/'+b['id'],student=True)['canEdit'])
        first=self.api(path,{'revision':base,'scene':self.scene('student-shape')},method='PUT')
        second=self.api(path,{'revision':base,'scene':self.scene('teacher-shape')},headers=self.w.th,method='PUT')
        self.assertEqual({e['id'] for e in second['scene']['elements']},{'student-shape','teacher-shape'})
        deleted=self.api(path,{'revision':first['revision'],'scene':self.scene('student-shape',2,True)},method='PUT')
        stale=self.api(path,{'revision':base,'scene':self.scene('student-shape')},headers=self.w.th,method='PUT')
        self.assertTrue(next(e for e in stale['scene']['elements'] if e['id']=='student-shape')['isDeleted'])
        self.assertEqual(len(stale['scene']['elements']),2)
        self.assertIsNone(self.api('/boards/'+b['id']+'/room?since='+str(stale['revision']))['scene'])
    def test_revoking_editor_or_enrollment_immediately_blocks_further_writes(self):
        b,r=self.room();path='/boards/'+b['id']
        self.api(path+'/room',{'revision':r['revision'],'enabled':True,'editorIds':[]},headers=self.w.th,method='PUT')
        self.api(path+'/scene',{'revision':b['revision'],'scene':self.scene()},method='PUT',status=403)
        self.assertFalse(self.c.call('/'+b['id'],student=True)['canEdit'])
        r=self.api(path+'/room',headers=self.w.th);self.api(path+'/room',{'revision':r['revision'],'enabled':True,'editorIds':[self.w.student['user_id']]},headers=self.w.th,method='PUT')
        self.w.f.api('/batches/'+self.w.batch['id']+'/enrollments','POST',{'student_id':self.w.student['user_id'],'status':'withdrawn','reason':'Withdraw student from active batch access'})
        self.api(path+'/scene',{'revision':b['revision'],'scene':self.scene()},method='PUT',status=404)
    def test_only_owner_can_grant_current_batch_members_and_presence_is_scoped(self):
        b,r=self.room();outsider=self.w.f.invite_join('student',self.w.trainer['user_id']);path='/boards/'+b['id']
        self.api(path+'/room',{'revision':r['revision'],'enabled':True,'editorIds':[outsider['user_id']]},headers=self.w.th,method='PUT',status=400)
        self.api(path+'/room',{'revision':r['revision'],'enabled':False,'editorIds':[]},method='PUT',status=403)
        self.api(path+'/presence',{'clientId':'student-client-1','pointer':{'x':20,'y':40,'tool':'laser'},'viewport':{'scrollX':0,'scrollY':0,'zoom':1}})
        peers=self.api(path+'/room',headers=self.w.th)['participants'];self.assertEqual(peers[0]['userId'],self.w.student['user_id'])
        self.api(path+'/presence',{'clientId':'student-client-1','pointer':{'invalid':'bad'}},status=400)
        outsider_headers={'Authorization':'Bearer '+outsider['access_token']}
        self.api(path+'/room',headers=outsider_headers,status=404)
    def test_personal_libraries_and_folders_work_for_students_without_cross_account_access(self):
        p=self.personal();path='/space?organization_id='+self.w.f.org['id']
        value=self.api(path);self.assertEqual(value['revision'],0)
        prefs={'folders':['Practice'],'boards':{p['id']:{'folder':'Practice','favorite':True}}}
        saved=self.api(path,{'revision':0,'preferences':prefs},method='PUT');self.assertEqual(saved['preferences'],prefs)
        self.api(path,{'revision':0,'preferences':prefs},method='PUT',status=409)
        self.assertEqual(self.api(path,headers=self.w.th)['preferences']['boards'],{})
        self.api(path,{'revision':0,'preferences':prefs},headers=self.w.th,method='PUT',status=404)
    def test_public_snapshot_is_opt_in_fixed_expiring_and_revocable(self):
        p=self.personal();saved=self.api('/personal-boards/'+p['id']+'/scene',{'revision':1,'scene':self.scene()},method='PUT')
        self.api('/boards/'+p['id']+'/public-snapshots',{'revision':1},status=409)
        snapshot=self.api('/boards/'+p['id']+'/public-snapshots',{'revision':saved['revision'],'expiresHours':1})
        token=snapshot['token']
        with SessionLocal() as db:self.assertNotIn(token,db.get(models.ClassroomPublicSnapshot,snapshot['id']).token_hash)
        def view(token):return self.client.post('/api/classroom-plus/public-view',json={'token':token})
        response=view(token);self.assertEqual(response.status_code,200,response.text);self.assertNotIn('ownerName',response.json());self.assertTrue(response.json()['readOnly'])
        self.api('/personal-boards/'+p['id']+'/scene',{'revision':saved['revision'],'scene':self.scene('new-shape')},method='PUT')
        self.assertEqual(view(token).json()['scene']['elements'][0]['id'],'shape')
        self.api('/boards/'+p['id']+'/public-snapshots/'+snapshot['id'],method='DELETE');self.assertEqual(view(token).status_code,404)
        self.assertEqual(view('unknown-token-that-is-long-enough-12345').status_code,404)
    def test_ai_provider_key_is_encrypted_and_generation_is_explicit_and_user_scoped(self):
        self.api('/ai/generate',{'mode':'diagram','prompt':'Draw a deployment pipeline'},status=409)
        key='unit-only-provider-key-not-a-real-secret';value=self.api('/ai/settings',{'apiKey':key,'model':'test-model'},method='PUT');self.assertTrue(value['configured']);self.assertNotIn(key,str(value))
        with SessionLocal() as db:self.assertNotEqual(db.get(models.ClassroomAISetting,self.w.student['user_id']).encrypted_key,key)
        self.assertFalse(self.api('/ai/settings',headers=self.w.th)['configured'])
        output={'title':'CI flow','nodes':[{'id':'build','label':'Build artifact'}],'edges':[]}
        with patch('classroom_ai.request_generation',new=AsyncMock(return_value=output)) as provider:
            result=self.api('/ai/generate',{'mode':'diagram','prompt':'Draw a deployment pipeline'});self.assertEqual(result['result'],output);provider.assert_awaited_once()
        with patch('classroom_ai.request_generation',new=AsyncMock(return_value={'title':'bad','nodes':[{'id':'duplicate','label':'X'},{'id':'duplicate','label':'Y'}],'edges':[]})):
            self.api('/ai/generate',{'mode':'diagram','prompt':'Draw a deployment pipeline'},status=502)
        self.api('/ai/settings',method='DELETE');self.assertFalse(self.api('/ai/settings')['configured'])

    def test_concurrent_room_saves_and_finalization_preserve_both_drawings(self):
        from concurrent.futures import ThreadPoolExecutor
        b,_=self.room();path='/api/classroom-plus/boards/'+b['id']+'/scene'
        def send(pair):
            name,headers=pair
            return self.client.put(path,headers=headers,json={'revision':b['revision'],'scene':self.scene(name)})
        with ThreadPoolExecutor(max_workers=2) as pool:responses=list(pool.map(send,[('student',self.w.sh),('trainer',self.w.th)]))
        for r in responses:self.assertEqual(r.status_code,200,r.text)
        current=self.c.call('/'+b['id']);self.assertEqual({e['id'] for e in current['scene']['elements']},{'student','trainer'})
        ended=self.c.call('/'+b['id']+'/state',{'revision':current['revision'],'state':'ended','reason':'Finalize the collaborative teaching notes'})
        self.api('/boards/'+b['id']+'/scene',{'revision':ended['revision'],'scene':self.scene('forbidden')},method='PUT',status=403)

    def test_expired_snapshot_and_disabled_owner_are_not_public(self):
        p=self.personal();share=self.api('/boards/'+p['id']+'/public-snapshots',{'revision':p['revision']})
        with SessionLocal() as db:db.get(models.ClassroomPublicSnapshot,share['id']).expires_at=datetime.utcnow()-timedelta(seconds=1);db.commit()
        self.assertEqual(self.client.post('/api/classroom-plus/public-view',json={'token':share['token']}).status_code,404)
        share=self.api('/boards/'+p['id']+'/public-snapshots',{'revision':p['revision']})
        with SessionLocal() as db:db.get(models.User,self.w.student['user_id']).is_active=False;db.commit()
        self.assertEqual(self.client.post('/api/classroom-plus/public-view',json={'token':share['token']}).status_code,404)

    def test_ai_generates_code_only_on_request_and_enforces_a_request_budget(self):
        self.api('/ai/settings',{'apiKey':'test-only-key-for-budget','model':'test-model'},method='PUT')
        output={'title':'Account dashboard','html':'<!doctype html><h1>My dashboard</h1>'}
        with patch('classroom_ai.request_generation',new=AsyncMock(return_value=output)) as provider:
            for _ in range(5):
                result=self.api('/ai/generate',{'mode':'wireframe','prompt':'Create a simple student dashboard'});self.assertEqual(result['result'],output)
            self.api('/ai/generate',{'mode':'wireframe','prompt':'Create a simple student dashboard'},status=429)
            self.assertEqual(provider.await_count,5)

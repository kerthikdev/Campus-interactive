"""Isolated native Classroom tools: organization, checkpoints and discussions."""
import unittest
import test_classroom as C
from test_management_portal import SessionLocal,models


class ClassroomWorkspaceTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):C.ClassroomTests.setUpClass()
    @classmethod
    def tearDownClass(cls):C.ClassroomTests.tearDownClass()
    def setUp(self):
        self.c=C.ClassroomTests();self.c.setUp();self.f=self.c.f;self.client=self.c.client
    def space(self,body=None,headers=None,expected=200):
        r=self.client.request('PUT' if body is not None else 'GET','/api/trainer/classroom-space',headers=headers or self.f.th,json=body)
        self.assertEqual(r.status_code,expected,r.text);return r.json()
    def checkpoint(self,b,label='Before the practical lab'):
        return self.c.call('/'+b['id']+'/checkpoints',{'revision':b['revision'],'label':label})
    def comment(self,b,body='Why use supplementary groups?',**options):
        return self.c.call('/'+b['id']+'/comments',{'body':body,**options.pop('extra',{})},**options)
    def test_personal_folders_favorites_templates_are_private_and_revision_protected(self):
        b=self.c.create();prefs={'folders':['Linux labs'],'boards':{b['id']:{'folder':'Linux labs','favorite':True,'template':True}}}
        self.assertEqual(self.space()['revision'],0)
        saved=self.space({'revision':0,'preferences':prefs});self.assertEqual(saved['preferences'],prefs)
        self.space({'revision':0,'preferences':{'folders':[],'boards':{}}},expected=409)
        self.assertEqual(self.space()['preferences'],prefs)
        other=self.f.f.invite_join('trainer');headers={'Authorization':'Bearer '+other['access_token'],'X-Organization-ID':self.f.f.org['id']}
        self.assertEqual(self.space(headers=headers)['preferences']['boards'],{})
        self.space({'revision':0,'preferences':prefs},headers=headers,expected=404)
        self.space(headers=self.f.sh,expected=403)
    def test_workspace_rejects_invalid_folders_foreign_boards_and_missing_changes(self):
        for prefs in [{'folders':['same','same'],'boards':{}},{'folders':[],'boards':{'missing':{}}},{'folders':[],'boards':{},'external':'invalid'}]:
            self.space({'revision':0,'preferences':prefs},expected=404 if 'missing' in prefs.get('boards',{}) else 400)
        self.space({'revision':0},expected=400)
        b=self.c.create();self.space({'revision':0,'preferences':{'folders':[],'boards':{b['id']:{'favorite':'yes'}}}},expected=400)
    def test_shape_library_persists_independently_and_rejects_invalid_items(self):
        item={'id':'shape-set','status':'unpublished','elements':self.c.scene()['elements'],'created':1}
        first=self.space({'revision':0,'library':[item]});self.assertEqual(first['library'],[item])
        second=self.space({'revision':first['revision'],'preferences':{'folders':['Lab'],'boards':{}}})
        self.assertEqual(second['library'],[item])
        for library in [[item,item],[{'id':'image','elements':[{'id':'i','type':'image'}]}],[{'id':'web','elements':[{'id':'e','type':'embeddable'}]}],[{'id':'secret','elements':[{'id':'s','type':'text','text':'-----BEGIN PRIVATE KEY-----'}]}]]:
            self.space({'revision':second['revision'],'library':library},expected=400)
        self.assertEqual(self.space()['library'],[item])
    def test_private_checkpoints_restore_a_draft_and_preserve_the_replaced_scene(self):
        b=self.c.create();checkpoint=self.checkpoint(b)
        saved=self.c.call('/'+b['id']+'/scene',{'revision':b['revision'],'scene':self.c.scene()},'PUT')
        path='/'+b['id']+'/checkpoints/'+checkpoint['id']+'/restore'
        self.c.call(path,{'revision':b['revision'],'reason':'Use the prior teaching checkpoint'},expected=409)
        restored=self.c.call(path,{'revision':saved['revision'],'reason':'Use the prior teaching checkpoint'})
        self.assertEqual(restored['scene']['elements'],[])
        checkpoints=self.c.call('/'+b['id']+'/checkpoints');self.assertEqual(len(checkpoints),2)
        backup=next(row for row in checkpoints if row['id']!=checkpoint['id'])
        self.assertTrue(backup['label'].startswith('Before restore'))
        again=self.c.call('/'+b['id']+'/checkpoints/'+backup['id']+'/restore',{'revision':restored['revision'],'reason':'Recover the replaced teaching draft'})
        self.assertEqual(again['scene']['elements'][0]['width'],200)
        self.c.call('/'+b['id']+'/checkpoints',headers=self.f.sh,expected=403)
    def test_published_notes_and_foreign_checkpoints_cannot_be_restored(self):
        b=self.c.create();cp=self.checkpoint(b);other=self.c.create()
        self.c.call('/'+other['id']+'/checkpoints/'+cp['id']+'/restore',{'revision':other['revision'],'reason':'Reject another board checkpoint'},expected=404)
        live=self.c.publish(b)
        self.c.call('/'+b['id']+'/checkpoints/'+cp['id']+'/restore',{'revision':live['revision'],'reason':'Cannot rewrite shared class notes'},expected=409)
        self.c.call('/'+b['id']+'/state',{'revision':live['revision'],'state':'ended','reason':'Keep finalized notes for learners'})
        self.assertEqual(len(self.c.call('/'+b['id']+'/checkpoints')),1)
    def test_discussion_uses_the_same_batch_audience_and_owner_moderation(self):
        b=self.c.create();self.c.call('/'+b['id']+'/comments',student=True,expected=404)
        b=self.c.publish(b);posted=self.comment(b,student=True);question=posted['comments'][0]
        self.assertTrue(posted['canComment']);self.assertFalse(posted['canResolve'])
        replied=self.comment(b,'Membership is visible with the id command.',extra={'parentId':question['id']})
        self.assertEqual(len(replied['comments']),2)
        self.assertEqual(replied['comments'][1]['parentId'],question['id'])
        path='/'+b['id']+'/comments/'+question['id']+'/resolve'
        resolved=self.c.call(path,{'revision':question['revision'],'resolved':True})
        self.assertTrue(resolved['comments'][0]['resolved'])
        self.c.call(path,{'revision':question['revision'],'resolved':False},expected=409)
        self.c.call(path,{'revision':2,'resolved':False},headers=self.f.sh,expected=403)
        admin=self.client.get('/api/admin/classroom/'+b['id']+'/comments',headers=self.f.f.headers)
        self.assertEqual(admin.status_code,200,admin.text);self.assertFalse(admin.json()['canComment'])
    def test_discussion_rejects_foreign_replies_secrets_and_revoked_students(self):
        a=self.c.publish(self.c.create());b=self.c.publish(self.c.create())
        question=self.comment(a)['comments'][0]
        self.comment(b,extra={'parentId':question['id']},expected=400)
        self.comment(a,'-----BEGIN OPENSSH PRIVATE KEY-----',student=True,expected=400)
        r=self.f.f.api('/batches/'+a['batchId']+'/enrollments','POST',{'student_id':self.f.student['user_id'],'status':'withdrawn','reason':'End this student enrollment period'})
        self.assertEqual(r.status_code,200,r.text)
        self.c.call('/'+a['id']+'/comments',student=True,expected=404)
        self.comment(a,student=True,expected=404)
    def test_closed_batch_discussion_stays_readable_without_new_writes(self):
        b=self.c.publish(self.c.create());self.comment(b,student=True)
        with SessionLocal() as db:db.get(models.OrganizationBatch,b['batchId']).status='completed';db.commit()
        result=self.c.call('/'+b['id']+'/comments',student=True)
        self.assertFalse(result['canComment']);self.assertEqual(len(result['comments']),1)
        self.comment(b,student=True,expected=403);self.comment(b,expected=403)


if __name__=='__main__':unittest.main()

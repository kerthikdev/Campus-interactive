"""Personal planning never changes submission or review outcomes."""
import unittest
import test_work_v6 as work
from test_management_portal import SessionLocal,models

class StudentWorkBoardTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):work.WorkV6Tests.setUpClass()
    @classmethod
    def tearDownClass(cls):work.WorkV6Tests.tearDownClass()
    def setUp(self):
        self.w=work.WorkV6Tests();self.w.setUp();self.client=self.w.client
        item=self.w.api('/items',{'spec':self.w.spec()})
        published=self.w.api('/items/'+item['id']+'/publish',{'revision':item['revision'],'reason':'Publish board test activity'})
        self.assignment=self.w.assigned(published)
    def move(self,status='in_progress',revision=None,note=''):
        return self.client.put('/api/work-v6/assignments/'+self.assignment['id']+'/board-position',headers=self.w.sh,json={'status':status,'revision':revision,'note':note})
    def test_positions_persist_and_stale_revisions_fail_without_completing_work(self):
        r=self.move();self.assertEqual(r.status_code,200,r.text);self.assertEqual(r.json()['revision'],1)
        r=self.move('blocked',1,'I need help interpreting the command output.');self.assertEqual(r.status_code,200,r.text)
        self.assertEqual(self.move('todo',1).status_code,409)
        rows=self.client.get('/api/work-v6/workspace',headers=self.w.sh).json()['assignments'];row=next(r for r in rows if r['id']==self.assignment['id'])
        self.assertEqual(row['boardPosition']['status'],'blocked');self.assertEqual(row['state'],'not_started')
        self.assertEqual(self.move('completed',2).status_code,422)
    def test_blocker_validation_and_ownership(self):
        self.assertEqual(self.move('blocked',note='').status_code,400)
        r=self.client.put('/api/work-v6/assignments/'+self.assignment['id']+'/board-position',headers=self.w.th,json={'status':'todo'})
        self.assertEqual(r.status_code,403,r.text)
        self.assertEqual(self.client.put('/api/work-v6/assignments/unknown/board-position',headers=self.w.sh,json={'status':'todo'}).status_code,404)
        self.assertEqual(self.client.put('/api/work-v6/assignments/'+self.assignment['id']+'/board-position',json={'status':'todo'}).status_code,401)
        with SessionLocal() as db:self.assertIsNone(db.get(models.StudentWorkBoardPosition,(self.w.student['user_id'],self.assignment['id'])))
    def test_submitted_work_cannot_be_dragged_back_or_marked_complete(self):
        self.w.submit(self.assignment)
        self.assertEqual(self.move('todo').status_code,409)
        row=self.client.get('/api/work-v6/assignments/'+self.assignment['id'],headers=self.w.sh).json()
        self.assertEqual(row['state'],'submitted')

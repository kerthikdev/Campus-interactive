import unittest
import test_work_v6 as work

class LecturePlannerTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):work.WorkV6Tests.setUpClass()
    @classmethod
    def tearDownClass(cls):work.WorkV6Tests.tearDownClass()
    def setUp(self):self.w=work.WorkV6Tests();self.w.setUp();self.client=self.w.client;self.path='/api/trainer/batches/'+self.w.batch['id']+'/lectures'
    def test_completed_and_upcoming_persist_with_revision_conflicts(self):
        body={'number':1,'title':'Introduction to DevOps','status':'completed','taughtOn':None,'notes':''}
        response=self.client.post(self.path,headers=self.w.th,json=body);self.assertEqual(response.status_code,200,response.text);row=response.json()
        self.assertEqual(self.client.get(self.path,headers=self.w.th).json()['lectures'][0]['title'],body['title'])
        response=self.client.put(self.path+'/'+row['id'],headers=self.w.th,json={**body,'status':'upcoming','revision':1});self.assertEqual(response.status_code,200,response.text)
        self.assertEqual(self.client.put(self.path+'/'+row['id'],headers=self.w.th,json={**body,'revision':1}).status_code,409)
        self.assertEqual(self.client.post(self.path,headers=self.w.th,json=body).status_code,409)
    def test_students_and_other_batches_cannot_change_the_plan(self):
        body={'number':1,'title':'Introduction to Linux','status':'completed'}
        self.assertEqual(self.client.post(self.path,headers=self.w.sh,json=body).status_code,403)
        self.assertEqual(self.client.post('/api/trainer/batches/missing/lectures',headers=self.w.th,json=body).status_code,404)
        self.assertEqual(self.client.post(self.path,headers=self.w.th,json={**body,'taughtOn':'not-a-date'}).status_code,422)

    def test_bulk_import_is_atomic_and_does_not_create_attendance_or_sessions(self):
        from test_management_portal import SessionLocal,models
        with SessionLocal() as db:before=(db.query(models.OrganizationSession).count(),db.query(models.OrganizationAttendance).count())
        body={'lectures':[{'number':1,'title':'Introduction to DevOps','status':'completed'},{'number':2,'title':'Introduction to Linux','status':'completed'}]}
        result=self.client.post(self.path+'/bulk',headers=self.w.th,json=body);self.assertEqual(result.status_code,200,result.text)
        with SessionLocal() as db:self.assertEqual(before,(db.query(models.OrganizationSession).count(),db.query(models.OrganizationAttendance).count()))
        result=self.client.post(self.path+'/bulk',headers=self.w.th,json={'lectures':[{'number':3,'title':'New lecture'},{'number':1,'title':'Duplicate'}]});self.assertEqual(result.status_code,409,result.text)
        self.assertEqual(len(self.client.get(self.path,headers=self.w.th).json()['lectures']),2)

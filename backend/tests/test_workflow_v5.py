"""Fresh credentials, actual login + MFA, and connected V5 operating workflow.
Only the initial platform-owner bootstrap uses the DB; every handoff uses HTTP.
"""
import json
import time
import uuid
import unittest
from datetime import datetime,timedelta
import test_management_portal as base
from test_management_portal import models,SessionLocal,auth,portal

class V5FullWorkflowTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):base.ManagementPortalTests.setUpClass()
    def setUp(self):self.client=base.ManagementPortalTests.client;self.suffix=uuid.uuid4().hex;self.password='V5-isolated-test-passphrase';self.visited=[]
    def request(self,path,headers=None,body=None,method=None):
        result=self.client.request(method or ('POST' if body is not None else 'GET'),path,headers=headers or {},json=body)
        self.assertEqual(result.status_code,200,path+': '+result.text);self.visited.append(path);return result.json()
    def login(self,email):return {'Authorization':'Bearer '+self.request('/api/auth/login',body={'email':email,'password':self.password})['access_token']}
    def register(self,invitation):
        self.request('/api/auth/register',body={'email':invitation['email'],'password':self.password,'name':'V5 '+invitation.get('role','admin'),'referral_code':invitation['code']})
        return self.login(invitation['email'])
    def mfa(self,kind,headers):
        setup=self.request('/api/'+kind+'/mfa/setup',headers,{})
        result=self.request('/api/'+kind+'/mfa/verify',headers,{'code':portal.totp(setup['secret'],int(time.time()//30))})
        return {'Authorization':'Bearer '+result['access_token']}
    def test_full_fresh_account_workflow_and_every_operational_section(self):
        owner_email='owner-'+self.suffix+'@example.test';uid=str(uuid.uuid4())
        with SessionLocal() as db:
            db.add(models.User(id=uid,email=owner_email,name='V5 QA Owner',role='admin',hashed_password=auth.get_password_hash(self.password),is_active=True));db.flush();db.add(models.ManagementMember(user_id=uid,role='owner',enabled=True,mfa_enabled=False,session_epoch=0));db.commit()
        owner=self.login(owner_email)
        self.assertEqual(self.client.get('/api/management/organizations',headers=owner).status_code,403)
        owner=self.mfa('management',owner)
        plan=self.request('/api/management/plans',owner,{'name':'V5 QA '+self.suffix,'interval':'monthly','currency':'INR','price_minor':10000,'admin_limit':3,'trainer_limit':3,'student_limit':10,'trial_days':14})
        created=self.request('/api/management/organizations',owner,{'name':'V5 QA Academy','contact_name':'QA Operator','contact_email':'qa@example.test','admin_email':'admin-'+self.suffix+'@example.test','billing_email':'billing@example.test','country':'India','timezone':'Asia/Kolkata','plan_id':plan['id'],'subscription_status':'trialing'})
        org=created['organization'];raw_admin=self.register(created['invitation'])
        self.assertEqual(self.client.get('/api/admin/dashboard',headers=raw_admin).status_code,403)
        admin={**self.mfa('admin',raw_admin),'X-Organization-ID':org['id']}
        invite=self.request('/api/admin/invitations',admin,{'role':'trainer','email':'trainer-'+self.suffix+'@example.test'})
        trainer={**self.register(invite),'X-Organization-ID':org['id']};trainer_id=self.request('/api/auth/me',trainer)['id']
        batch=self.request('/api/admin/batches',admin,{'name':'V5 QA DevOps','code':'QA_'+self.suffix[:12],'course_ids':['c1','c2'],'starts_at':'2020-01-01','ends_at':'2035-01-01','timezone':'Asia/Kolkata','capacity':10,'mode':'live_online'})
        self.request('/api/admin/batch-assignments',admin,{'trainer_id':trainer_id,'batches':[{'id':batch['id'],'revision':batch['revision']}],'reason':'Assign complete QA teaching scope'})
        batch=self.request('/api/admin/batches/'+batch['id'],admin)
        batch=self.request('/api/admin/batches/'+batch['id']+'/delivery',admin,{'revision':batch['revision'],'lead_trainer_id':trainer_id,'status':'in_progress','reason':'Start integrated teaching workflow'})
        bid=batch['id'];bp='/api/trainer/batches/'+bid
        emails=['student-'+self.suffix+'@example.test','peer-'+self.suffix+'@example.test']
        preview=self.request('/api/admin/imports/preview',admin,{'content':'email,name\n'+ '\n'.join(e+',QA student' for e in emails),'role':'student','trainer_id':trainer_id,'batch_id':bid})
        imported=self.request('/api/admin/imports/confirm',admin,{'preview_token':preview['previewToken']})
        self.assertEqual([r['status'] for r in imported['rows']],['created','created'])
        student=self.register(imported['rows'][0]['invitation']);peer=self.register(imported['rows'][1]['invitation'])
        sid=self.request('/api/auth/me',student)['id']
        workspace=self.request('/api/learning-work/workspace',student);self.assertEqual(workspace['batches'][0]['id'],bid);self.assertEqual(len(workspace['courses']),2)
        # Every platform course is exposed from one canonical catalog.
        catalog=self.request('/api/trainer/curriculum',trainer);self.assertEqual(catalog['totals']['courses'],20)
        for kind,payload in [('plan',{'lesson_id':'l_1_guide','title':'Practical users lesson','body':'Prepare the UID demonstration.'}),('delivery',{'lesson_id':'l_1_guide','status':'taught','title':'Users lesson delivered'}),('announcement',{'title':'Lab reminder','body':'Bring your own isolated Linux lab.','status':'published'}),('blog',{'title':'Permissions explained','body':'A practical user and group access example.','status':'published'}),('resource',{'title':'Trainer checklist','body':'Private preparation material.'}),('followup',{'title':'Follow-up for QA student','student_id':sid,'body':'Check the practical evidence.','fields':{'plannedAction':'Review next lab'},'status':'open'})]:
            self.request(bp+'/records',trainer,{'kind':kind,'reason':'Validate complete teaching workflow',**payload})
        self.request('/api/students/'+sid+'/progress',student,{'lessonCompletion':{'l_1_guide':True}})
        task=self.request(bp+'/tasks',trainer,{'title':'Inspect users','instructions':'Use id and getent and explain the observed group membership.','status':'published','reason':'Release practical QA task'})
        evidence=self.request('/api/learning-work/tasks/'+task['id']+'/evidence',student,{'status':'submitted','evidence':'Ran id and getent and verified primary and supplementary group IDs.'})
        self.assertNotIn('Ran id',json.dumps(self.request('/api/learning-work/batches/'+bid+'/control',peer)))
        self.request('/api/trainer/task-evidence/'+evidence['id']+'/review',trainer,{'revision':evidence['revision'],'status':'verified','feedback':'Verified the command evidence.','reason':'Finish practical task review'})
        now=datetime.utcnow();future=now+timedelta(days=1)
        session=self.request(bp+'/sessions',trainer,{'trainer_id':trainer_id,'topic':'Users practical class','starts_at':future.isoformat()+'Z','ends_at':(future+timedelta(hours=1)).isoformat()+'Z','meeting_details':'https://meet.example.test/v5'})
        moved=self.request('/api/trainer/sessions/'+session['id']+'/schedule',trainer,{'revision':session['revision'],'topic':'Rescheduled users class','starts_at':(future+timedelta(hours=2)).isoformat()+'Z','ends_at':(future+timedelta(hours=3)).isoformat()+'Z','meeting_details':'Room QA','reason':'Test schedule correction'},method='PUT')
        leave=self.request('/api/learning-work/batches/'+bid+'/leaves',student,{'starts_at':moved['startsAt'],'ends_at':moved['endsAt'],'reason':'QA leave during the rescheduled class period.'})
        self.request('/api/trainer/leaves/'+leave['id']+'/decision',trainer,{'revision':leave['revision'],'status':'approved','note':'Approved QA absence for testing.'})
        self.request('/api/trainer/sessions/'+session['id']+'/cancel',trainer,{'revision':moved['revision'],'reason':'Cancel isolated QA teaching occurrence'})
        assessment=self.request(bp+'/assessments',trainer,{'title':'User management evidence','kind':'written','objective':'Explain Linux user identity','instructions':'Submit verified commands and an explanation of the observed UID.','opens_at':(now-timedelta(hours=1)).isoformat()+'Z','due_at':(now+timedelta(days=2)).isoformat()+'Z','rubric':[{'name':'Evidence','max_score':100}],'status':'published','reason':'Release final integrated assessment'})
        submission=self.request('/api/learning-work/assessments/'+assessment['id']+'/submit',student,{'text':'Verified UID and group memberships with id and getent in an isolated Linux lab.'})
        self.request('/api/trainer/submissions/'+submission['id']+'/evaluation',trainer,{'revision':submission['revision'],'scores':[95],'feedback':'Good reproducible identity evidence.','private_notes':'PRIVATE-QA-NOTES','publish':True,'reason':'Publish integrated learner feedback'})
        result=self.request('/api/learning-work/workspace',student);self.assertEqual(result['assessments'][0]['attempts'][0]['evaluation']['total'],95);self.assertNotIn('PRIVATE-QA-NOTES',json.dumps(result));self.assertEqual([p['title'] for p in result['posts']],['Permissions explained'])
        self.assertEqual(self.request('/api/admin/workflow',admin)['metrics']['resultsPublished'],1)
        self.assertEqual(self.request('/api/management/organizations/'+org['id']+'/workflow',owner)['metrics']['resultsPublished'],1)
        # Read every operating section backing the four role menus.
        paths={
          'management':['/overview','/organizations','/admins','/plans','/subscriptions','/invoices','/payments','/usage','/team','/permissions','/audit','/settings','/organizations/'+org['id']],
          'admin':['/dashboard','/people?role=trainer','/people?role=student','/people?role=admin','/invitations','/batches','/courses','/reports','/usage','/billing','/profile','/activity','/person/'+sid,'/workflow'],
          'trainer':['/context','/dashboard','/batches','/curriculum','/invitations','/batches/'+bid,'/batches/'+bid+'/control','/batches/'+bid+'/students/'+sid]}
        for role,headers in [('management',owner),('admin',admin),('trainer',trainer)]:
            for path in paths[role]:
                with self.subTest(section=role+path):self.request('/api/'+role+path,headers)
        for path in ['/api/learning-work','/api/learning-work/workspace','/api/learning-work/batches/'+bid+'/control','/api/students/'+sid+'/progress']:
            self.request(path,student)
        self.assertEqual(self.client.get('/api/admin/dashboard',headers=student).status_code,403)
        self.assertEqual(self.client.get('/api/management/organizations',headers=trainer).status_code,403)

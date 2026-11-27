"""Isolated regression coverage for inbox boundaries, receipts and learning metrics."""
import json
import uuid
import unittest
from datetime import datetime, timedelta
import test_work_v6 as work
from test_management_portal import SessionLocal, models

class Phase1Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls): work.WorkV6Tests.setUpClass()
    @classmethod
    def tearDownClass(cls): work.WorkV6Tests.tearDownClass()
    def setUp(self):
        self.w = work.WorkV6Tests(); self.w.setUp()
        self.client = self.w.client
    def inbox(self, headers=None, query=''):
        return self.client.get('/api/notifications'+query, headers=headers or self.w.sh)
    def mark(self, nid, headers=None):
        return self.client.post('/api/notifications/'+nid+'/read', headers=headers or self.w.sh, json={})

    def test_work_inbox_owner_scope_pagination_read_state_and_bulk_cutoff(self):
        w=self.w; item=w.publish(); assignment=w.assigned(item)
        with SessionLocal() as db:
            stamp=datetime.utcnow()-timedelta(minutes=1)
            for i in range(123):
                db.add(models.WorkNotification(id=str(uuid.uuid4()),user_id=w.student['user_id'],event_key='phase1-'+str(i),payload=json.dumps({'assignmentId':assignment['id'],'title':'Real update '+str(i),'message':'Verified work event'}),created_at=stamp))
            db.commit()
        page=self.inbox(query='?limit=5').json(); ids=[]
        while True:
            self.assertLessEqual(len(page['items']),5)
            ids.extend(n['id'] for n in page['items'])
            if not page['nextCursor']:break
            page=self.inbox(query='?limit=5&cursor='+page['nextCursor']).json()
        self.assertEqual(len(ids),124);self.assertEqual(len(set(ids)),124)
        nid=ids[0];self.assertEqual(self.mark(nid).status_code,200)
        self.assertEqual(self.mark(nid).status_code,200)
        unread=self.inbox(query='?unread_only=true&limit=50').json()
        self.assertEqual(len(unread['items']),50)
        self.assertEqual(self.mark(nid,w.th).status_code,404)
        outsider=w.f.invite_join('trainer')
        outsider_headers={'Authorization':'Bearer '+outsider['access_token'],'X-Organization-ID':w.f.org['id']}
        hidden_id=str(uuid.uuid4())
        with SessionLocal() as db:
            db.add(models.WorkNotification(id=hidden_id,user_id=outsider['user_id'],event_key='inaccessible-batch',payload=json.dumps({'assignmentId':assignment['id'],'title':'Must remain hidden'})))
            db.commit()
        self.assertEqual(self.inbox(outsider_headers).json()['items'],[])
        self.assertEqual(self.mark('work:'+hidden_id,outsider_headers).status_code,404)
        other=w.f.invite_join('student',w.trainer['user_id'])
        self.assertEqual(self.mark(nid,{'Authorization':'Bearer '+other['access_token']}).status_code,404)
        self.assertEqual(self.inbox(query='?cursor=broken').status_code,400)
        self.assertEqual(self.inbox(query='?limit=100').status_code,422)
        with SessionLocal() as db:
            fresh=models.WorkNotification(id=str(uuid.uuid4()),user_id=w.student['user_id'],event_key='after-inbox-'+uuid.uuid4().hex,payload=json.dumps({'assignmentId':assignment['id'],'title':'Arrived after snapshot'}))
            db.add(fresh);db.commit();fresh_id=fresh.id
        response=self.client.post('/api/notifications/read-all',headers=w.sh,json={'through':unread['asOf']})
        self.assertEqual(response.status_code,200,response.text)
        remaining=self.inbox(query='?unread_only=true').json()['items']
        self.assertEqual([n['id'] for n in remaining],['work:'+fresh_id])
        self.assertEqual(self.client.get('/api/notifications/summary',headers=w.sh).json()['unread'],1)
        w.api('/notifications/'+fresh_id+'/read',{},student=True)
        self.assertEqual(self.client.get('/api/notifications/summary',headers=w.sh).json()['unread'],0)
        self.assertEqual(self.inbox().status_code,200)
        self.assertEqual(self.client.get('/api/notifications').status_code,401)
        self.assertEqual(self.client.post('/api/notifications/read-all',headers=w.sh,json={'through':(datetime.utcnow()+timedelta(days=1)).isoformat()+'Z'}).status_code,400)

    def test_revoked_organization_and_inaccessible_batch_hide_work_events(self):
        w=self.w;item=w.publish();a=w.assigned(item)
        self.assertTrue(self.inbox().json()['items'])
        with SessionLocal() as db:
            db.query(models.OrganizationMembership).filter_by(user_id=w.student['user_id'],organization_id=w.f.org['id']).update({'enabled':False});db.commit()
        response=self.inbox()
        self.assertIn(response.status_code,(200,403))
        if response.status_code==200:self.assertEqual(response.json()['items'],[])
        self.assertEqual(self.inbox(w.th).json()['items'],[])

    def test_admin_management_mfa_tenant_boundaries_and_independent_receipts(self):
        w=self.w; org=w.f.org['id']
        ids={}
        with SessionLocal() as db:
            for organization in [org,w.f.fixture.org()['organization']['id']]:
                uid=str(uuid.uuid4());ids[organization]=uid
                db.add(models.OrganizationActivity(id=uid,organization_id=organization,actor_id=w.trainer['user_id'],action='batch.trainer_join_requested',target_id=w.batch['id'],reason='Private reason must not be copied',changes='{"secret":"not inbox content"}'))
            mid=str(uuid.uuid4())
            db.add(models.ManagementAudit(id=mid,organization_id=org,actor_id=None,action='subscription.lifecycle_updated',target_id=org,reason='Private management detail'))
            db.commit()
        result=self.inbox(w.f.headers);self.assertEqual(result.status_code,200,result.text)
        values=result.json()['items'];self.assertIn('organization:'+ids[org],[r['id'] for r in values]);self.assertNotIn(ids[next(k for k in ids if k!=org)],json.dumps(values));self.assertNotIn('Private reason',json.dumps(values));self.assertNotIn('secret',json.dumps(values))
        nid='organization:'+ids[org]
        self.assertEqual(self.mark(nid,w.f.headers).status_code,200)
        self.assertTrue(next(r for r in self.inbox(w.f.headers).json()['items'] if r['id']==nid)['isRead'])
        self.assertNotIn(nid,[r['id'] for r in self.inbox(w.f.headers,'?unread_only=true').json()['items']])
        snapshot=self.inbox(w.f.headers).json()['asOf']
        self.assertEqual(self.client.post('/api/notifications/read-all',headers=w.f.headers,json={'through':snapshot}).status_code,200)
        self.assertEqual(self.client.get('/api/notifications/summary',headers=w.f.headers).json()['unread'],0)
        peer=w.f.invite_join('admin');peer_headers={**w.f.fixture.header(peer['user_id']),'X-Organization-ID':org}
        self.assertFalse(next(r for r in self.inbox(peer_headers).json()['items'] if r['id']==nid)['isRead'])
        bad={**w.f.headers,'X-Organization-ID':str(uuid.uuid4())};self.assertEqual(self.inbox(bad).status_code,403)
        from auth import create_access_token
        self.assertEqual(self.inbox({'Authorization':'Bearer '+create_access_token({'sub':w.f.owner['user_id']})}).status_code,403)
        management=w.f.fixture.headers
        self.assertIn('management:'+mid,[r['id'] for r in self.inbox(management).json()['items']])
        self.assertEqual(self.mark('management:'+mid,management).status_code,200)
        self.assertTrue(next(r for r in self.inbox(management).json()['items'] if r['id']=='management:'+mid)['isRead'])
        self.assertEqual(self.mark(nid,management).status_code,404)
        self.assertEqual(self.mark('management:'+mid,w.f.headers).status_code,404)
        support=w.f.fixture.identity('support')
        self.assertEqual(self.inbox(w.f.fixture.header(support,True)).json()['items'],[])
        self.assertEqual(self.inbox(w.f.fixture.header(w.f.fixture.owner)).status_code,403)

    def test_current_result_metrics_match_shared_workspace_and_exclude_drafts(self):
        w=self.w;item=w.publish();a=w.assigned(item);attempt=w.submit(a)
        def metrics():
            r=self.client.get('/api/learning-work/workspace',headers=w.sh);self.assertEqual(r.status_code,200,r.text)
            d=r.json();self.assertEqual(d['learningMetrics']['publishedResults'],d['workV6']['metrics']['publishedResults']);return d['learningMetrics']
        self.assertEqual(metrics()['publishedResults'],0)
        review={'outcome':'passed','publication':'draft','scores':[90],'conditions':[True],'feedback':'Evidence checked','privateNotes':'Staff only','reason':'Verified practical evidence'}
        saved=w.api('/attempts/'+attempt['id']+'/review',review)
        self.assertEqual(metrics()['publishedResults'],0)
        w.api('/attempts/'+attempt['id']+'/review',{**review,'publication':'published','revision':saved['review']['revision']})
        self.assertEqual(metrics()['publishedResults'],1)
        self.assertEqual(metrics()['legacyPublishedResults'],0)

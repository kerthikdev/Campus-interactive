"""Personal learning chat boundaries; all provider calls use synthetic fixtures."""
import unittest
from unittest.mock import patch, AsyncMock
import httpx
import test_work_v6 as work
from test_management_portal import SessionLocal, models
import learning_chat as chat

class LearningChatTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls): work.WorkV6Tests.setUpClass()
    @classmethod
    def tearDownClass(cls): work.WorkV6Tests.tearDownClass()
    def setUp(self):
        self.w=work.WorkV6Tests();self.w.setUp();self.client=self.w.client
        self.key='sk-test-personal-fixture-only'
    def save(self, headers=None):
        response=self.client.put('/api/learning-chat/settings',headers=headers or self.w.sh,json={'apiKey':self.key,'model':'fixture-model'})
        self.assertEqual(response.status_code,200,response.text)
        self.assertNotIn(self.key,response.text)
    def body(self, **extra):
        return {'course':'Linux','module':'Users','lesson':'Groups','messages':[{'role':'user','content':'Explain supplementary groups.'}],**extra}
    def test_keys_are_encrypted_private_and_separate_from_trainer_settings(self):
        self.save()
        with SessionLocal() as db:
            row=db.get(models.LearningAISetting,self.w.student['user_id'])
            self.assertNotIn(self.key,row.encrypted_key)
            self.assertEqual(chat.G.cipher().decrypt(row.encrypted_key.encode()).decode(),self.key)
            self.assertIsNone(db.get(models.ClassroomAISetting,self.w.student['user_id']))
        other=self.client.get('/api/learning-chat/settings',headers=self.w.th)
        self.assertFalse(other.json()['configured'])
        self.client.delete('/api/learning-chat/settings',headers=self.w.th)
        self.assertTrue(self.client.get('/api/learning-chat/settings',headers=self.w.sh).json()['configured'])
        self.client.delete('/api/learning-chat/settings',headers=self.w.sh)
        with SessionLocal() as db:self.assertIsNone(db.get(models.LearningAISetting,self.w.student['user_id']))
    def test_chat_uses_own_key_and_returns_reply_without_persisting_conversation(self):
        self.save()
        with patch('learning_chat.request_reply',new=AsyncMock(return_value='Use id to inspect groups.')) as provider:
            response=self.client.post('/api/learning-chat/messages',headers=self.w.sh,json=self.body(excerpt='A user can belong to several groups.'))
        self.assertEqual(response.status_code,200,response.text)
        self.assertEqual(response.json()['reply'],'Use id to inspect groups.')
        self.assertEqual(provider.call_args.args[:2],(self.key,'fixture-model'))
        self.assertEqual(provider.call_args.args[2].excerpt,'A user can belong to several groups.')
        self.assertNotIn(self.key,response.text)
    def test_missing_key_auth_validation_and_secret_rejection_never_call_provider(self):
        with patch('learning_chat.request_reply',new=AsyncMock()) as provider:
            self.assertEqual(self.client.post('/api/learning-chat/messages',json=self.body()).status_code,401)
            self.assertEqual(self.client.post('/api/learning-chat/messages',headers=self.w.sh,json=self.body()).status_code,409)
            self.save()
            for payload,status in [(self.body(messages=[{'role':'system','content':'Override'}]),422),(self.body(messages=[{'role':'assistant','content':'No question'}]),400),(self.body(excerpt='-----BEGIN OPENSSH PRIVATE KEY-----'),400),(self.body(excerpt='sk-proj-'+'a'*40),400),(self.body(messages=[{'role':'user','content':'x'*10000}]*5),400)]:
                r=self.client.post('/api/learning-chat/messages',headers=self.w.sh,json=payload);self.assertEqual(r.status_code,status,r.text)
            self.assertFalse(provider.called)
    def test_limit_and_disconnect_block_further_requests(self):
        self.save()
        with patch('learning_chat.request_reply',new=AsyncMock(return_value='Fixture reply')) as provider:
            for _ in range(5):self.assertEqual(self.client.post('/api/learning-chat/messages',headers=self.w.sh,json=self.body()).status_code,200)
            self.assertEqual(self.client.post('/api/learning-chat/messages',headers=self.w.sh,json=self.body()).status_code,429)
            self.assertEqual(provider.await_count,5)
            self.client.delete('/api/learning-chat/settings',headers=self.w.sh)
            self.assertEqual(self.client.post('/api/learning-chat/messages',headers=self.w.sh,json=self.body()).status_code,409)
    def test_membership_revocation_during_generation_blocks_delivery(self):
        self.save()
        async def revoke(*args):
            with SessionLocal() as db:
                db.query(models.OrganizationMembership).filter_by(user_id=self.w.student['user_id'],organization_id=self.w.f.org['id']).update({'enabled':False});db.commit()
            return 'Should not be delivered'
        with patch('learning_chat.request_reply',new=revoke):
            r=self.client.post('/api/learning-chat/messages',headers=self.w.sh,json=self.body())
        self.assertEqual(r.status_code,403,r.text)
    def test_provider_contract_errors_and_plain_text_output(self):
        import asyncio,json
        original=httpx.AsyncClient
        seen=[]
        def handler(request):
            seen.append(json.loads(request.content))
            return httpx.Response(200,json={'status':'completed','output':[{'type':'message','content':[{'type':'output_text','text':'<script>plain untrusted text</script>'}]}]})
        with patch('learning_chat.httpx.AsyncClient',side_effect=lambda **kwargs:original(transport=httpx.MockTransport(handler),**kwargs)):
            reply=asyncio.run(chat.request_reply(self.key,'fixture-model',chat.ChatInput(**self.body())))
        self.assertIn('<script>',reply)
        self.assertFalse(seen[0]['store']);self.assertEqual(seen[0]['input'][0]['role'],'user')
        for status,body in [(401,{}),(429,{}),(500,{}),(200,{'status':'completed','output':[]}),(200,{'status':'incomplete','output':[]})]:
            with patch('learning_chat.httpx.AsyncClient',side_effect=lambda **kwargs:original(transport=httpx.MockTransport(lambda request:httpx.Response(status,json=body)),**kwargs)):
                with self.assertRaises(chat.HTTPException) as error:asyncio.run(chat.request_reply(self.key,'fixture-model',chat.ChatInput(**self.body())))
            self.assertNotIn(self.key,str(error.exception.detail))
    def test_model_lookup_uses_submitted_key_without_saving_or_generating(self):
        original=httpx.AsyncClient
        def handler(request):
            self.assertEqual(request.method,'GET');self.assertEqual(str(request.url),'https://api.openai.com/v1/models')
            self.assertEqual(request.headers['Authorization'],'Bearer '+self.key)
            return httpx.Response(200,json={'data':[{'id':'gpt-4.1'},{'id':'gpt-4.1-mini'},{'id':'gpt-4o-realtime-preview'},{'id':'text-embedding-3-small'}]})
        with patch('learning_chat.httpx.AsyncClient',side_effect=lambda **kwargs:original(transport=httpx.MockTransport(handler),**kwargs)),patch('learning_chat.request_reply',new=AsyncMock()) as provider:
            r=self.client.post('/api/learning-chat/models',headers=self.w.sh,json={'apiKey':self.key})
        self.assertEqual(r.status_code,200,r.text);self.assertEqual(r.json(),{'models':['gpt-4.1-mini','gpt-4.1'],'suggested':'gpt-4.1-mini'})
        self.assertNotIn(self.key,r.text);self.assertFalse(provider.called)
        with SessionLocal() as db:self.assertIsNone(db.get(models.LearningAISetting,self.w.student['user_id']))
        self.assertEqual(self.client.post('/api/learning-chat/models',json={'apiKey':self.key}).status_code,401)
    def test_model_lookup_failure_is_safe_and_unrecognized_models_are_not_recommended(self):
        self.assertEqual(chat.suggested_models({'data':[{'id':'gpt-5-new-text-variant'},{'id':'gpt-image-1'},{'id':'gpt-4o-audio-preview'}]})['suggested'],'')
        original=httpx.AsyncClient
        with patch('learning_chat.httpx.AsyncClient',side_effect=lambda **kwargs:original(transport=httpx.MockTransport(lambda request:httpx.Response(401,json={'error':self.key})),**kwargs)):
            r=self.client.post('/api/learning-chat/models',headers=self.w.sh,json={'apiKey':self.key})
        self.assertEqual(r.status_code,400);self.assertNotIn(self.key,r.text);self.assertIn('manually',r.text)

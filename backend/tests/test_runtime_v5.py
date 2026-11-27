import os
import sys
import tempfile
import subprocess
import unittest
from pathlib import Path
from datetime import datetime,timedelta
import test_management_portal as base
from test_management_portal import models,SessionLocal,main

class RuntimeV5Tests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):base.ManagementPortalTests.setUpClass()
    def test_local_signing_identity_survives_independent_processes(self):
        root=Path(os.environ.get('SSH_TEST_BACKEND',str(Path(__file__).resolve().parents[1])))
        with tempfile.TemporaryDirectory() as folder:
            env={**os.environ,'APP_ENV':'development','SERVER_PRIVATE_DIR':folder};env.pop('SECRET_KEY',None)
            command=[sys.executable,'-c','from runtime_config import signing_key; print(signing_key())']
            first=subprocess.check_output(command,cwd=root,env=env);second=subprocess.check_output(command,cwd=root,env=env)
            self.assertEqual(first,second);self.assertGreater(len(first),32);self.assertEqual(Path(folder,'session.key').stat().st_mode&0o777,0o600)
    def test_production_refuses_missing_secret_and_wildcard_origins(self):
        root=Path(os.environ.get('SSH_TEST_BACKEND',str(Path(__file__).resolve().parents[1])))
        env={**os.environ,'APP_ENV':'production'};env.pop('SECRET_KEY',None)
        result=subprocess.run([sys.executable,'-c','from runtime_config import signing_key; signing_key()'],env=env,cwd=root,capture_output=True);self.assertNotEqual(result.returncode,0)
        env['CORS_ORIGINS']='https://*';result=subprocess.run([sys.executable,'-c','from runtime_config import allowed_origins; allowed_origins()'],env=env,cwd=root,capture_output=True);self.assertNotEqual(result.returncode,0)
    def test_cross_origin_policy_and_private_response_headers(self):
        client=base.ManagementPortalTests.client
        allowed=client.options('/api/health',headers={'Origin':'http://127.0.0.1:5173','Access-Control-Request-Method':'GET'});self.assertEqual(allowed.headers.get('access-control-allow-origin'),'http://127.0.0.1:5173')
        denied=client.options('/api/health',headers={'Origin':'https://untrusted.example.test','Access-Control-Request-Method':'GET'});self.assertIsNone(denied.headers.get('access-control-allow-origin'))
        response=client.get('/api/ready');self.assertEqual(response.status_code,200);self.assertEqual(response.headers['cache-control'],'no-store');self.assertEqual(response.headers['x-content-type-options'],'nosniff');self.assertEqual(len(response.headers['x-request-id']),32)
    def test_login_failure_budget_is_persistent_and_recovers_after_timeout(self):
        client=base.ManagementPortalTests.client;email='missing-'+__import__('uuid').uuid4().hex+'@example.test'
        for _ in range(8):self.assertEqual(client.post('/api/auth/login',json={'email':email,'password':'wrong'}).status_code,401)
        locked=client.post('/api/auth/login',json={'email':email,'password':'wrong'});self.assertEqual(locked.status_code,429);self.assertIn('Retry-After',locked.headers)
        with SessionLocal() as db:
            row=db.get(models.LoginAttempt,__import__('hashlib').sha256(email.encode()).hexdigest());row.locked_until=datetime.utcnow()-timedelta(seconds=1);db.commit()
        self.assertEqual(client.post('/api/auth/login',json={'email':email,'password':'wrong'}).status_code,401)

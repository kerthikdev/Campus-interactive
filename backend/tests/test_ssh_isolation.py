"""Isolated SSH ownership tests: no network/SSH connections or real user data."""
import os
from pathlib import Path
import sys
import tempfile
import unittest
from types import SimpleNamespace
from unittest.mock import patch

_temp = tempfile.TemporaryDirectory()
os.environ['DATABASE_URL'] = 'sqlite:///' + str(Path(_temp.name) / 'test.db')
os.environ['SSH_CREDENTIALS_DIR'] = str(Path(_temp.name) / 'credentials')
os.environ['SECRET_KEY'] = 'isolated-tests-signing-key-not-used-in-production'
# Append so bundled AppSail native dependencies do not shadow the local test venv.
sys.path.append(os.environ.get('SSH_TEST_BACKEND', str(Path(__file__).resolve().parents[1])))
import main
import models
import auth
import ssh_credentials
from database import SessionLocal
from fastapi.testclient import TestClient
from starlette.websockets import WebSocketDisconnect
from cryptography.hazmat.primitives.asymmetric import ed25519
from cryptography.hazmat.primitives import serialization

def private_key():
    return ed25519.Ed25519PrivateKey.generate().private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.OpenSSH, serialization.NoEncryption()).decode()

class SSHIsolationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(main.app)
        with SessionLocal() as db:
            for name in ['alice', 'bob']:
                db.add(models.User(id=name, email=name+'@test.dev', name=name, role='student', hashed_password=auth.get_password_hash(name+'-password'), is_active=True))
            db.commit()
        cls.keys = {'alice':private_key(), 'bob':private_key()}
        cls.hosts = {'alice':'192.0.2.10', 'bob':'198.51.100.20'}

    def setUp(self):
        for user in ['alice','bob']:
            main.delete_ssh_config(user)
            response = self.client.post('/api/sandbox/ssh/config',headers=self.headers(user),json={'host':self.hosts[user], 'private_key':self.keys[user]})
            self.assertEqual(response.status_code,200,response.text)
        main._HTTP_SSH_SESSIONS.clear()

    def headers(self, user):
        return {'Authorization':'Bearer '+auth.create_access_token({'sub':user})}

    def test_exec_never_reports_simulated_success_without_a_remote_host(self):
        main.delete_ssh_config('alice')
        for command in ('chmod 750 /var/projects/finances','systemctl status nginx','journalctl -u nginx','nice -n 10 sleep 500 &'):
            response=self.client.post('/api/sandbox/exec',headers=self.headers('alice'),json={'command':command})
            self.assertEqual(response.status_code,200,response.text)
            self.assertNotEqual(response.json()['exit_code'],0,command)
            self.assertEqual(response.json()['engine'],'remote_ubuntu_ssh')
            self.assertIn('No remote host',response.json()['stderr'])

    def test_each_student_has_a_different_host_and_private_key_file(self):
        paths=[]
        for user in ['alice','bob']:
            response=self.client.get('/api/sandbox/ssh/config',headers=self.headers(user))
            self.assertEqual(response.json()['host'],self.hosts[user])
            self.assertTrue(response.json()['has_saved_credentials'])
            self.assertNotIn('key_path',response.json());self.assertNotIn('private_key',response.json())
            config=main.load_ssh_config(user); key=Path(config['key_path']);paths.append(key)
            self.assertEqual(key.read_text(),self.keys[user])
            self.assertEqual(key.stat().st_mode & 0o777,0o600)
            self.assertEqual(key.parent.stat().st_mode & 0o777,0o700)
        self.assertNotEqual(*paths)

    def test_shared_legacy_configuration_is_not_used(self):
        with patch.object(ssh_credentials, 'credential_paths', wraps=ssh_credentials.credential_paths) as paths:
            main.delete_ssh_config('alice')
            res=self.client.get('/api/sandbox/ssh/config',headers=self.headers('alice')).json()
            self.assertEqual(res['host'],'');self.assertFalse(res['has_key'])
            self.assertTrue(all(call.args[0]=='alice' for call in paths.call_args_list))
        self.assertEqual(main.load_ssh_config('bob')['host'],self.hosts['bob'])

    def test_delete_affects_only_own_credentials_and_sessions(self):
        closed=[]
        for user in ['alice','bob']:
            main._HTTP_SSH_SESSIONS[user]={'owner_id':user, 'close':lambda name=user:closed.append(name)}
        self.assertEqual(self.client.delete('/api/sandbox/ssh/config',headers=self.headers('alice')).status_code,200)
        self.assertEqual(closed,['alice']);self.assertIn('bob',main._HTTP_SSH_SESSIONS)
        self.assertTrue(Path(main.load_ssh_config('bob')['key_path']).exists())
        self.assertFalse(Path(main.load_ssh_config('alice')['key_path']).exists())

    def test_student_cannot_poll_write_resize_or_close_another_session(self):
        calls=[]
        main._HTTP_SSH_SESSIONS['bob-session']={'owner_id':'bob','close':lambda:calls.append('closed')}
        requests=[('GET','/poll',None),('POST','/input',{'data':'secret command','cols':80,'rows':24}),('POST','/close',None),('DELETE','',None)]
        for method,suffix,body in requests:
            res=self.client.request(method,'/api/sandbox/ssh/session/bob-session'+suffix,headers=self.headers('alice'),json=body)
            self.assertEqual(res.status_code,404,res.text)
        self.assertEqual(calls,[]);self.assertIn('bob-session',main._HTTP_SSH_SESSIONS)
        self.assertEqual(self.client.delete('/api/sandbox/ssh/session/bob-session',headers=self.headers('bob')).status_code,200)
        self.assertEqual(calls,['closed'])

    def test_all_http_sandbox_endpoints_require_authentication(self):
        requests=[('GET','/ssh/config',None),('POST','/ssh/config',{}),('DELETE','/ssh/config',None),('POST','/ssh/test',{}),('POST','/ssh/session',{}),('GET','/ssh/session/id/poll',None),('POST','/ssh/session/id/input',{'data':'x'}),('POST','/ssh/session/id/close',None),('DELETE','/ssh/session/id',None),('POST','/exec',{'command':'id'}),('POST','/complete',{'command':'ls'}),('GET','/status',None)]
        for method,path,body in requests:
            res=self.client.request(method,'/api/sandbox'+path,json=body)
            self.assertEqual(res.status_code,401,(path,res.text))

    def test_supplied_key_paths_and_other_account_ids_are_rejected(self):
        for payload in [{'key_path':'/tmp/another-user.pem'},{'user_id':'bob'},{'host':'-oProxyCommand=bad'},{'user':'ubuntu;bad'},{'port':70000},{'private_key':'not a key'}]:
            response=self.client.post('/api/sandbox/ssh/config',headers=self.headers('alice'),json=payload)
            self.assertIn(response.status_code,[400,422],response.text)
        self.assertEqual(main.load_ssh_config('bob')['host'],self.hosts['bob'])

    def test_connection_test_uses_only_the_calling_students_key(self):
        with patch.object(main.shutil,'which',return_value='/usr/bin/ssh'), patch.object(main.subprocess,'run',return_value=SimpleNamespace(returncode=0,stdout='Linux training',stderr='')) as run:
            for user in ['alice','bob']:
                response=self.client.post('/api/sandbox/ssh/test',headers=self.headers(user),json={})
                self.assertEqual(response.status_code,200,response.text);self.assertTrue(response.json()['connected'])
                command=run.call_args.args[0]
                self.assertIn(main.load_ssh_config(user)['key_path'],command)
                self.assertIn('ubuntu@'+self.hosts[user],command)
                self.assertIn('IdentityAgent=none',command);self.assertIn('ControlPath=none',command)

    def test_reconnect_preserves_own_username_and_port(self):
        self.client.post('/api/sandbox/ssh/config',headers=self.headers('alice'),json={'user':'ec2-user','port':2222})
        with patch.object(main.shutil,'which',return_value='/usr/bin/ssh'), patch.object(main.subprocess,'run',return_value=SimpleNamespace(returncode=0,stdout='Linux training',stderr='')) as run:
            response=self.client.post('/api/sandbox/ssh/test',headers=self.headers('alice'),json={})
            self.assertTrue(response.json()['connected'])
            command=run.call_args.args[0]
            self.assertIn('2222',command);self.assertIn('ec2-user@'+self.hosts['alice'],command)
        self.assertEqual(main.load_ssh_config('bob')['port'],22)

    def test_exec_never_runs_local_shell_when_no_personal_key_exists(self):
        main.delete_ssh_config('alice')
        with patch.object(main.subprocess,'run') as run:
            self.client.post('/api/sandbox/exec',headers=self.headers('alice'),json={'command':'echo test'})
            run.assert_not_called()

    def test_websocket_rejects_invalid_identity_and_loads_the_authenticated_owner(self):
        for message in [{'type':'auth','token':'forged'},{'type':'input','data':'id'},{'type':'auth','token':10}]:
            with self.client.websocket_connect('/api/sandbox/ssh/ws') as ws:
                ws.send_json(message)
                with self.assertRaises(WebSocketDisconnect) as closed:ws.receive_text()
                self.assertEqual(closed.exception.code,1008)
        main.delete_ssh_config('alice')
        with patch.object(main,'load_ssh_config',wraps=main.load_ssh_config) as load:
            with self.client.websocket_connect('/api/sandbox/ssh/ws') as ws:
                ws.send_json({'type':'auth','token':self.headers('alice')['Authorization'].split()[1]})
                self.assertEqual(ws.receive_json()['type'],'error')
            load.assert_called_once_with('alice')

    def test_login_verifies_password_and_register_cannot_impersonate_existing_user(self):
        for password in ['', 'wrong', 'bob-password']:
            response=self.client.post('/api/auth/login',json={'email':'alice@test.dev','password':password})
            self.assertEqual(response.status_code,401)
        self.assertEqual(self.client.post('/api/auth/login',json={'email':'alice@test.dev','password':'alice-password'}).status_code,200)
        with patch.object(main,'get_mongo_db',return_value=None):
            response=self.client.post('/api/auth/register',json={'name':'intruder','email':'bob@test.dev','password':'different-password'})
            self.assertIn(response.status_code,[400,409,422]);self.assertNotIn('access_token',response.json())

if __name__=='__main__':unittest.main()

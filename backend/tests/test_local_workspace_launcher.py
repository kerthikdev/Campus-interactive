"""Local restarts must never silently create or select a different campus database."""
import importlib.util
import json
from pathlib import Path
import sqlite3
import tempfile
import unittest

spec=importlib.util.spec_from_file_location('local_api_launcher',Path(__file__).resolve().parents[2]/'scripts/run-local-api.py')
launcher=importlib.util.module_from_spec(spec);spec.loader.exec_module(launcher)

class LocalWorkspaceLauncherTests(unittest.TestCase):
    def test_explicit_profile_wins_over_stale_database_environment(self):
        with tempfile.TemporaryDirectory() as folder:
            root=Path(folder).resolve();private=root/'backend/runtime_private';private.mkdir(parents=True)
            db=private/'recovered.sqlite3'
            with sqlite3.connect(db) as c:c.execute('create table users (id text)')
            (private/'local-server.json').write_text(json.dumps({'database':'backend/runtime_private/recovered.sqlite3','skip_local_mfa':True}))
            env,selected=launcher.launch_environment(root,{'DATABASE_URL':'sqlite:///wrong.db'})
            self.assertEqual(selected,db);self.assertEqual(env['DATABASE_URL'],'sqlite:///'+str(db));self.assertEqual(env['LOCAL_SKIP_MFA'],'1')
            self.assertEqual(env['MANAGEMENT_PRIVATE_DIR'],str(root/'backend/management_private'))
    def test_missing_profile_or_database_fails_without_creating_replacements(self):
        with tempfile.TemporaryDirectory() as folder:
            root=Path(folder).resolve();private=root/'backend/runtime_private';private.mkdir(parents=True)
            with self.assertRaisesRegex(ValueError,'not configured'):launcher.launch_environment(root,{})
            (private/'local-server.json').write_text(json.dumps({'database':'backend/runtime_private/missing.sqlite3'}))
            with self.assertRaisesRegex(ValueError,'empty replacement'):launcher.launch_environment(root,{})
            self.assertFalse((private/'missing.sqlite3').exists())
    def test_production_refuses_the_local_preview_configuration(self):
        with self.assertRaisesRegex(ValueError,'production deployment'):launcher.launch_environment(Path('/unused'),{'APP_ENV':'production'})

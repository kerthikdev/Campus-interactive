"""Start the approved local workspace without falling back to another database."""
import argparse
import json
import os
import sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def launch_environment(root=ROOT, inherited=None):
    env = dict(os.environ if inherited is None else inherited)
    if env.get('APP_ENV', 'development').lower() == 'production':
        raise ValueError('Use the production deployment configuration, not the local workspace launcher.')
    profile = root / 'backend/runtime_private/local-server.json'
    if not profile.is_file():
        raise ValueError('Local workspace is not configured. No database was created.')
    settings = json.loads(profile.read_text())
    value = settings.get('database')
    if not isinstance(value, str) or not value:
        raise ValueError('The configured local database path is missing.')
    database = (root / value).resolve()
    if not database.is_relative_to(root.resolve()) or not database.is_file():
        raise ValueError('The configured workspace database is missing. Refusing to create an empty replacement.')
    if type(settings.get('skip_local_mfa', False)) is not bool:
        raise ValueError('The local authenticator setting must be a boolean.')
    with sqlite3.connect(database.as_uri() + '?mode=ro', uri=True) as db:
        if db.execute('PRAGMA quick_check').fetchone()[0] != 'ok':
            raise ValueError('The configured local database failed its integrity check.')
        if not db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='users'").fetchone():
            raise ValueError('The configured database does not contain a campus workspace.')
    env.update(DATABASE_URL='sqlite:///' + str(database), APP_ENV='development',
               LOCAL_SKIP_MFA='1' if settings.get('skip_local_mfa', False) else '0')
    # Keep this installation's private signing/encryption keys and storage.
    for key, folder in [('SERVER_PRIVATE_DIR', 'runtime_private'), ('MANAGEMENT_PRIVATE_DIR', 'management_private'),
                        ('SSH_CREDENTIALS_DIR', 'ssh_credentials'), ('WORK_ARTIFACT_DIR', 'work_artifacts')]:
        env[key] = str(root / 'backend' / folder)
    return env, database

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Validate the saved workspace without starting the API.')
    args = parser.parse_args()
    try: env, database = launch_environment()
    except (ValueError, OSError, sqlite3.Error) as error: raise SystemExit(str(error))
    python = ROOT / 'backend/venv/bin/python'
    if not python.is_file(): raise SystemExit('Install the backend virtual environment before starting the local API.')
    print('Configured local workspace verified: ' + database.name, flush=True)
    if args.check: return
    os.chdir(ROOT / 'backend')
    os.execve(str(python), [str(python), '-m', 'uvicorn', 'main:app', '--host', '127.0.0.1', '--port', '8000'], env)

if __name__ == '__main__': main()

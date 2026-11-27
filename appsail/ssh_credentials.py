"""Account-scoped SSH credentials; legacy shared files/records are never read."""
import hashlib
import json
import os
import tempfile
from pathlib import Path


def credential_paths(user_id: str):
    if not user_id:
        raise ValueError('Authenticated account required')
    root = Path(os.environ.get('SSH_CREDENTIALS_DIR', str(Path(__file__).parent / 'ssh_credentials')))
    root.mkdir(mode=0o700, parents=True, exist_ok=True)
    os.chmod(root, 0o700)
    account = root / hashlib.sha256(user_id.encode()).hexdigest()
    account.mkdir(mode=0o700, exist_ok=True)
    os.chmod(account, 0o700)
    return account / 'config.json', account / 'identity.pem'


def atomic_private_write(path: Path, value: str):
    fd, temp_name = tempfile.mkstemp(prefix='.credential-', dir=str(path.parent))
    try:
        with os.fdopen(fd, 'w') as stream:
            stream.write(value)
        os.chmod(temp_name, 0o600)
        os.replace(temp_name, path)
    finally:
        if os.path.exists(temp_name):
            os.unlink(temp_name)


def load_ssh_config(user_id: str) -> dict:
    config_path, key_path = credential_paths(user_id)
    config = {'host': '', 'user': 'ubuntu', 'port': 22, 'enabled': True,
              'description': 'Your personal SSH server', 'key_path': str(key_path)}
    if config_path.exists():
        saved = json.loads(config_path.read_text())
        for field in ('host', 'user', 'port', 'description'):
            if field in saved:
                config[field] = saved[field]
    # Key paths always come from the authenticated account, never stored/user input.
    return config


def save_ssh_config(user_id: str, config: dict):
    config_path, _ = credential_paths(user_id)
    atomic_private_write(config_path, json.dumps({key: config[key] for key in ('host', 'user', 'port', 'description') if key in config}))


def save_ssh_key(user_id: str, key: str):
    _, key_path = credential_paths(user_id)
    atomic_private_write(key_path, key)


def delete_ssh_config(user_id: str):
    for path in credential_paths(user_id):
        if path.exists():
            path.unlink()

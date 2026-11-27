"""Explicit production configuration and restart-safe local signing identity."""
import os
import ipaddress
import secrets
import tempfile
from pathlib import Path
from urllib.parse import urlsplit

PRODUCTION=os.getenv('APP_ENV','development').lower()=='production'
VERSION='6.0.0'

def local_mfa_skipped(request):
    """Explicit temporary local preview switch; never accepts a remote client."""
    if PRODUCTION or os.getenv('LOCAL_SKIP_MFA','').strip()!='1' or not request or not request.client:
        return False
    try:
        address=ipaddress.ip_address(request.client.host)
        if not (address.is_loopback or bool(getattr(address,'ipv4_mapped',None) and address.ipv4_mapped.is_loopback)):
            return False
        # A loopback reverse proxy must not make a remote browser local.
        forwarded=request.headers.get('x-forwarded-for','')
        if forwarded:
            for value in forwarded.split(','):
                client=ipaddress.ip_address(value.strip())
                if not (client.is_loopback or bool(getattr(client,'ipv4_mapped',None) and client.ipv4_mapped.is_loopback)):
                    return False
        return True
    except ValueError:
        return False

def signing_key():
    configured=os.getenv('SECRET_KEY','')
    if configured:
        if PRODUCTION and len(configured)<32:raise RuntimeError('Production SECRET_KEY must contain at least 32 characters.')
        return configured
    if PRODUCTION:raise RuntimeError('Set a persistent SECRET_KEY before starting production.')
    folder=Path(os.getenv('SERVER_PRIVATE_DIR',str(Path(__file__).parent/'runtime_private')))
    folder.mkdir(parents=True,exist_ok=True,mode=0o700)
    target=folder/'session.key'
    if not target.exists():
        fd,temp=tempfile.mkstemp(dir=folder)
        try:
            with os.fdopen(fd,'w') as stream:stream.write(secrets.token_urlsafe(48))
            try:os.link(temp,target)
            except FileExistsError:pass
        finally:os.unlink(temp)
    value=target.read_text().strip()
    if len(value)<32:raise RuntimeError('The local session key is invalid. Restore its private backup.')
    return value

def allowed_origins():
    raw=os.getenv('CORS_ORIGINS','')
    if PRODUCTION and not raw:raise RuntimeError('Set explicit CORS_ORIGINS before starting production.')
    values=[v.strip() for v in raw.split(',') if v.strip()] if raw else ['http://localhost:5173','http://127.0.0.1:5173','http://localhost:3000','http://127.0.0.1:3000','http://localhost:8000','http://127.0.0.1:8000']
    for value in values:
        parsed=urlsplit(value)
        if parsed.scheme not in ('http','https') or not parsed.netloc or parsed.path or parsed.query or parsed.fragment or parsed.username or '*' in value:raise RuntimeError('CORS_ORIGINS must contain exact origins without paths or wildcards.')
        if PRODUCTION and parsed.scheme!='https':raise RuntimeError('Production browser origins must use HTTPS.')
    return values

def validate_production():
    if PRODUCTION:
        if not os.getenv('DATABASE_URL'):raise RuntimeError('Set the production DATABASE_URL explicitly.')
        from cryptography.fernet import Fernet
        value=os.getenv('MANAGEMENT_ENCRYPTION_KEY')
        if not value:raise RuntimeError('Set a persistent MANAGEMENT_ENCRYPTION_KEY before starting production.')
        Fernet(value.encode())

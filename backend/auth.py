import os
import hashlib
import hmac
import secrets
import time
from datetime import datetime, timedelta
from typing import Optional, List
from fastapi import Depends, HTTPException, status, Request
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from sqlalchemy.orm import Session
from database import get_db
import models

from runtime_config import signing_key,local_mfa_skipped
SECRET_KEY = signing_key()
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7 days


oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login", auto_error=False)

def get_password_hash(password: str) -> str:
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 600000).hex()
    return f"pbkdf2_sha256$600000${salt}${digest}"

def verify_user_password(user: models.User, plain_password: str) -> bool:
    stored = user.hashed_password
    if not plain_password or not stored:
        return False
    if stored.startswith("pbkdf2_sha256$"):
        try:
            _, iterations, salt, expected = stored.split("$")
            actual = hashlib.pbkdf2_hmac("sha256", plain_password.encode(), salt.encode(), int(iterations)).hex()
            return hmac.compare_digest(actual, expected)
        except (ValueError, TypeError):
            return False
    return hmac.compare_digest(hashlib.sha256(("learnhub_salt_" + plain_password).encode()).hexdigest(), stored)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    to_encode["issued_at"] = time.time()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def get_current_user(request: Request = None, token: Optional[str] = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> models.User:
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
            headers={"WWW-Authenticate": "Bearer"},
        )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token subject")
    except JWTError:
        raise HTTPException(status_code=401, detail="Could not validate credentials")

    user = db.query(models.User).filter(models.User.id == user_id).first()
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user account")
    management=db.get(models.ManagementMember,user.id)
    memberships=db.query(models.OrganizationMembership).filter_by(user_id=user.id).all()
    if memberships and not (management and management.enabled):
        enabled=[row for row in memberships if row.enabled and row.role==user.role and db.get(models.Organization,row.organization_id).access=='enabled']
        enabled=[row for row in enabled if not db.get(models.OrganizationMembershipRevocation,row.id) or payload.get('issued_at',0)>db.get(models.OrganizationMembershipRevocation,row.id).revoked_at]
        user.authorized_org_ids=[row.organization_id for row in enabled]
        selected=request.headers.get('X-Organization-ID') if request else None
        if selected: enabled=[row for row in enabled if row.organization_id==selected]
        if not enabled:
            if request and (request.url.path in ('/api/auth/me','/api/organization/invitations/accept') or request.url.path.startswith('/api/batch-onboarding/')):user.organization_access_blocked=True
            else:raise HTTPException(403,'Your organization or membership is not enabled. Contact your administrator.')
        user.active_org_id=selected or (enabled[0].organization_id if len(enabled)==1 else None)
        exempt=request and request.url.path in ('/api/auth/me','/api/admin/context','/api/admin/mfa/setup','/api/admin/mfa/verify','/api/organization/invitations/accept')
        if user.role=='admin' and enabled and not exempt and not local_mfa_skipped(request):
            security=db.get(models.OrganizationAdminSecurity,user.id)
            if not security or not security.mfa_enabled or payload.get('admin_mfa')!=security.session_epoch:
                raise HTTPException(403,'Organization admin MFA verification is required.')
    return user

def require_roles(allowed_roles: List[str]):
    def role_checker(current_user: models.User = Depends(get_current_user)):
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access forbidden. Requires one of roles: {', '.join(allowed_roles)}"
            )
        return current_user
    return role_checker

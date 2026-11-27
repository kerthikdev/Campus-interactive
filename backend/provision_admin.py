"""Campus-only local provisioning. No public admin signup or default password."""
import argparse
import getpass
import uuid
from database import Base, engine, SessionLocal
import models
from auth import get_password_hash
from access_v3 import ensure_roles

def main():
    parser=argparse.ArgumentParser(description='OrivianCampus V3: provision an admin locally')
    parser.add_argument('--email',required=True)
    parser.add_argument('--name',default='Campus Administrator')
    parser.add_argument('--approve-existing',action='store_true',help='Approve an existing admin without changing its password')
    args=parser.parse_args()
    email=args.email.strip().lower()
    if '@' not in email or email.endswith('@'): parser.error('Use an email address, not a password.')
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        ensure_roles(db)
        user=db.query(models.User).filter_by(email=email).first()
        if user:
            if not args.approve_existing or user.role!='admin': parser.error('Account exists. Only an existing admin can be explicitly approved.')
        else:
            password=getpass.getpass('New admin password (at least 12 characters): ')
            if len(password)<12 or password!=getpass.getpass('Confirm password: '): parser.error('Passwords must match and contain at least 12 characters.')
            user=models.User(id=str(uuid.uuid4()),email=email,name=args.name.strip(),role='admin',hashed_password=get_password_hash(password),is_active=True)
            db.add(user); db.flush()
        if not db.get(models.AccountMembership,user.id): db.add(models.AccountMembership(user_id=user.id,parent_id=None))
        db.commit()
        print('Campus admin provisioned. Sign in using the email and password you set.')

if __name__=='__main__': main()

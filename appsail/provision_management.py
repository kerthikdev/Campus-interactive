"""Local campus-operator bootstrap; management privileges are never public signup."""
import argparse
from database import Base, engine, SessionLocal
import models
from management_portal import audit

def main():
    parser=argparse.ArgumentParser(description='Provision an existing campus identity as a platform owner')
    parser.add_argument('--email',required=True)
    args=parser.parse_args();Base.metadata.create_all(engine)
    with SessionLocal() as db:
        user=db.query(models.User).filter_by(email=args.email.strip().lower(),is_active=True).first()
        if not user:parser.error('Provision the named campus identity before granting management access.')
        if db.get(models.ManagementMember,user.id):print('Management identity already provisioned.');return
        db.add(models.ManagementMember(user_id=user.id,role='owner',enabled=True,session_epoch=0))
        audit(db,user,'management.owner_provisioned',user.id,reason='Explicit local campus operator provisioning')
        db.commit();print('Platform owner provisioned. Authenticator enrollment is required at /management.')
if __name__=='__main__':main()

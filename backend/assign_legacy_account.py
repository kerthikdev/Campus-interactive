"""Explicit campus migration of an existing, unassigned trainer or student."""
import argparse
from database import Base, engine, SessionLocal
import models
from access_v3 import active_lineage

def main():
    parser=argparse.ArgumentParser(description='V3: link an existing account without changing its password or learning data')
    parser.add_argument('--parent-email',required=True)
    parser.add_argument('--member-email',required=True)
    args=parser.parse_args()
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        parent=db.query(models.User).filter_by(email=args.parent_email.strip().lower()).first()
        child=db.query(models.User).filter_by(email=args.member_email.strip().lower()).first()
        if not parent or not child or not active_lineage(db,parent): parser.error('Parent must be an approved admin or trainer, and both accounts must exist.')
        expected='trainer' if parent.role=='admin' else 'student'
        if child.role!=expected: parser.error('Admins own trainers; trainers own students. Roles cannot be changed here.')
        if db.get(models.AccountMembership,child.id): parser.error('Account is already linked. This tool does not transfer ownership.')
        db.add(models.AccountMembership(user_id=child.id,parent_id=parent.id));db.commit()
        print('Existing account linked. Password and learning data were preserved.')

if __name__=='__main__':main()

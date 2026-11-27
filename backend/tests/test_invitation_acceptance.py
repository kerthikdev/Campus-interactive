"""Invitation acceptance across Management, admin, trainer and student identities."""
import unittest,uuid
from datetime import datetime,timedelta
from concurrent.futures import ThreadPoolExecutor
import test_organization_portal as O
from test_management_portal import SessionLocal,models


class InvitationAcceptanceTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):O.OrganizationAdminTests.setUpClass()
    def setUp(self):
        self.f=O.OrganizationAdminTests();self.f.setUp();self.client=self.f.client
    def issue(self,role='student',email=None,batch=None):
        response=self.f.api('/invitations','POST',{'role':role,'email':email or uuid.uuid4().hex+'@test.dev','batch_id':batch['id'] if batch else None})
        self.assertEqual(response.status_code,200,response.text);return response.json()
    def public(self,role='student',email=None):
        response=self.client.post('/api/auth/register-account',json={'requested_role':role,'email':email or uuid.uuid4().hex+'@test.dev','name':'Invited applicant','password':'invitation-flow-test-passphrase'})
        self.assertEqual(response.status_code,200,response.text);return response.json()
    def preview(self,invite,email=None):
        response=self.client.post('/api/auth/invitations/preview',json={'code':invite['code'],'email':email or invite['email']})
        self.assertEqual(response.status_code,200,response.text);return response.json()
    def accept(self,invite,account,expected=200):
        response=self.client.post('/api/organization/invitations/accept',headers={'Authorization':'Bearer '+account['access_token']},json={'code':invite['code']})
        self.assertEqual(response.status_code,expected,response.text);return response.json()
    def profile(self,account):
        response=self.client.get('/api/auth/me',headers={'Authorization':'Bearer '+account['access_token']});self.assertEqual(response.status_code,200,response.text);return response.json()
    def email(self,account):
        with SessionLocal() as db:return db.get(models.User,account['user_id']).email
    def test_management_invitation_registers_a_new_primary_admin(self):
        created=self.f.fixture.org();invite=created['invitation'];preview=self.preview(invite)
        self.assertEqual(preview['role'],'admin');self.assertTrue(preview['canContinue']);self.assertFalse(preview['existingAccount'])
        account=self.f.fixture.redeem(invite);self.assertEqual(account['role'],'admin')
        with SessionLocal() as db:self.assertTrue(db.query(models.OrganizationMembership).filter_by(organization_id=created['organization']['id'],user_id=account['user_id']).one().is_primary)
    def test_existing_admin_accepts_another_organization_without_new_credentials(self):
        other=self.f.fixture.org()['organization'];email=self.email(self.f.owner)
        response=self.client.post('/api/management/organizations/'+other['id']+'/admin-invitations',headers=self.f.fixture.headers,json={'email':email});self.assertEqual(response.status_code,200,response.text)
        invite=response.json();self.assertTrue(invite['existingAccount']);self.assertTrue(self.preview(invite)['canContinue'])
        with SessionLocal() as db:password=db.get(models.User,self.f.owner['user_id']).hashed_password
        accepted=self.accept(invite,self.f.owner);self.assertEqual(accepted['role'],'admin');self.assertEqual(accepted['organizationId'],other['id'])
        with SessionLocal() as db:self.assertEqual(db.get(models.User,self.f.owner['user_id']).hashed_password,password)
    def test_admin_trainer_invitation_does_not_grant_unassigned_batch_access(self):
        invite=self.issue('trainer');self.assertEqual(self.preview(invite)['role'],'trainer');account=self.f.fixture.redeem(invite)
        self.assertEqual(self.profile(account)['role'],'trainer')
        response=self.client.get('/api/trainer/batches',headers={'Authorization':'Bearer '+account['access_token'],'X-Organization-ID':self.f.org['id']});self.assertEqual(response.status_code,200,response.text);self.assertEqual(response.json(),[])
    def test_signed_in_trainer_applicant_can_accept_an_admin_approved_trainer_invitation(self):
        account=self.public('trainer');invite=self.issue('trainer',self.email(account));self.assertTrue(self.preview(invite)['canContinue'])
        accepted=self.accept(invite,account);self.assertEqual(accepted['role'],'trainer');self.assertIn('access_token',accepted)
        with SessionLocal() as db:
            self.assertEqual(db.get(models.User,account['user_id']).role,'trainer')
            self.assertEqual(db.query(models.BatchTrainerAssignment).filter_by(trainer_id=account['user_id']).count(),0)
    def test_an_enrolled_student_cannot_be_converted_to_a_trainer(self):
        account=self.f.invite_join('student')
        response=self.f.api('/invitations','POST',{'role':'trainer','email':self.email(account)});self.assertEqual(response.status_code,409,response.text)
        with SessionLocal() as db:self.assertEqual(db.get(models.User,account['user_id']).role,'student')
    def test_new_student_batch_invitation_completes_onboarding(self):
        batch=self.f.cohort();invite=self.issue(batch=batch);preview=self.preview(invite);self.assertEqual(preview['batches'][0]['id'],batch['id'])
        account=self.f.fixture.redeem(invite);profile=self.profile(account)
        self.assertFalse(profile['onboardingRequired']);self.assertEqual(profile['onboardingBatchId'],batch['id'])
    def test_existing_student_acceptance_enrolls_and_completes_onboarding(self):
        account=self.public();batch=self.f.cohort();invite=self.issue(email=self.email(account),batch=batch)
        self.assertTrue(self.preview(invite)['existingAccount']);accepted=self.accept(invite,account)
        self.assertEqual(accepted['activeBatchIds'],[batch['id']]);self.assertFalse(self.profile(account)['onboardingRequired'])
        self.accept(invite,account)
        with SessionLocal() as db:self.assertEqual(db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=batch['id'],student_id=account['user_id']).count(),1)
    def test_existing_member_can_accept_a_second_batch_invitation(self):
        account=self.f.invite_join('student');batch=self.f.cohort();invite=self.issue(email=self.email(account),batch=batch)
        self.accept(invite,account)
        with SessionLocal() as db:self.assertEqual(db.query(models.OrganizationMembership).filter_by(organization_id=self.f.org['id'],user_id=account['user_id']).count(),1)
    def test_wrong_email_and_changed_role_cannot_claim_an_invitation(self):
        invite=self.issue('trainer');other=self.public();self.accept(invite,other,expected=400)
        matching=self.public('student',invite['email']);self.assertFalse(self.preview(invite)['canContinue']);self.accept(invite,matching,expected=409)
        with SessionLocal() as db:self.assertIsNone(db.get(models.ReferralInvite,invite['id']).redeemed_by)
    def test_expired_and_revoked_invitation_previews_are_actionable_and_cannot_be_claimed(self):
        for state in ['expired','revoked']:
            account=self.public();invite=self.issue(email=self.email(account))
            with SessionLocal() as db:
                row=db.get(models.ReferralInvite,invite['id'])
                if state=='expired':row.expires_at=datetime.utcnow()-timedelta(seconds=1)
                else:row.revoked_at=datetime.utcnow()
                db.commit()
            preview=self.preview(invite);self.assertEqual(preview['status'],state);self.assertFalse(preview['canContinue']);self.accept(invite,account,expected=400)
    def test_membership_and_code_claim_roll_back_when_a_target_batch_fills(self):
        batch=self.f.cohort(capacity=1);account=self.public();invite=self.issue(email=self.email(account),batch=batch)
        other=self.f.invite_join('student');self.f.enroll(batch,other)
        self.assertFalse(self.preview(invite)['canContinue']);self.accept(invite,account,expected=409)
        with SessionLocal() as db:
            self.assertIsNone(db.get(models.ReferralInvite,invite['id']).redeemed_by)
            self.assertIsNone(db.query(models.OrganizationMembership).filter_by(user_id=account['user_id']).first())
    def test_trainer_promotion_rolls_back_if_the_trainer_allowance_is_full(self):
        self.f.invite_join('trainer');account=self.public('trainer');invite=self.issue('trainer',self.email(account))
        with SessionLocal() as db:
            sub=db.get(models.OrganizationSubscription,self.f.org['id']);db.get(models.PlanVersion,sub.plan_id).trainer_limit=1;db.commit()
        self.accept(invite,account,expected=409)
        with SessionLocal() as db:self.assertEqual(db.get(models.User,account['user_id']).role,'student');self.assertIsNone(db.get(models.ReferralInvite,invite['id']).redeemed_by)
    def test_repeated_acceptance_does_not_restore_withdrawn_batch_access(self):
        account=self.public();batch=self.f.cohort();invite=self.issue(email=self.email(account),batch=batch);self.accept(invite,account)
        response=self.f.api('/batches/'+batch['id']+'/enrollments','POST',{'student_id':account['user_id'],'status':'withdrawn','reason':'End the student enrollment period'});self.assertEqual(response.status_code,200,response.text)
        accepted=self.accept(invite,account);self.assertEqual(accepted['activeBatchIds'],[])
        with SessionLocal() as db:self.assertEqual(db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=batch['id'],student_id=account['user_id']).one().status,'withdrawn')
    def test_concurrent_existing_account_acceptance_is_idempotent(self):
        account=self.public();batch=self.f.cohort();invite=self.issue(email=self.email(account),batch=batch)
        def claim(_):return self.client.post('/api/organization/invitations/accept',headers={'Authorization':'Bearer '+account['access_token']},json={'code':invite['code']})
        with ThreadPoolExecutor(max_workers=2) as pool:results=list(pool.map(claim,range(2)))
        self.assertEqual([row.status_code for row in results],[200,200],[row.text for row in results])
        with SessionLocal() as db:self.assertEqual(db.query(models.OrganizationBatchEnrollment).filter_by(batch_id=batch['id'],student_id=account['user_id']).count(),1)
    def test_trainer_invitation_stops_working_when_its_batch_permission_ends(self):
        teacher=self.f.invite_join('trainer');batch=self.f.cohort(teacher['user_id']);account=self.public()
        response=self.client.post('/api/trainer/invitations',headers={'Authorization':'Bearer '+teacher['access_token'],'X-Organization-ID':self.f.org['id']},json={'role':'student','email':self.email(account),'batch_id':batch['id']});self.assertEqual(response.status_code,200,response.text);invite=response.json()
        with SessionLocal() as db:
            import json
            assignment=db.query(models.BatchTrainerAssignment).filter_by(batch_id=batch['id'],trainer_id=teacher['user_id']).one();assignment.permissions=json.dumps(['batch.read','students.read']);db.commit()
        self.assertFalse(self.preview(invite)['canContinue']);self.accept(invite,account,expected=409)
        with SessionLocal() as db:self.assertIsNone(db.get(models.ReferralInvite,invite['id']).redeemed_by)
    def test_multi_batch_acceptance_is_atomic_when_one_target_fills(self):
        account=self.public();first=self.f.cohort(capacity=1);second=self.f.cohort(capacity=1)
        response=self.f.api('/students/intake','POST',{'name':'Multiple batch learner','email':self.email(account),'batch_ids':[first['id'],second['id']],'reason':'Invite this student to both learning groups'});self.assertEqual(response.status_code,200,response.text);invite=response.json()['invitation']
        other=self.f.invite_join('student');self.f.enroll(second,other)
        self.accept(invite,account,expected=409)
        with SessionLocal() as db:
            self.assertEqual(db.query(models.OrganizationBatchEnrollment).filter_by(student_id=account['user_id']).count(),0);self.assertIsNone(db.get(models.ReferralInvite,invite['id']).redeemed_by)
    def test_retry_repairs_an_old_onboarding_gate_only_for_active_invited_enrollment(self):
        account=self.public();batch=self.f.cohort();invite=self.issue(email=self.email(account),batch=batch);self.accept(invite,account)
        with SessionLocal() as db:
            onboarding=db.get(models.BatchOnboarding,account['user_id']);onboarding.completed_at=None;onboarding.confirmed_batch_id=None;db.commit()
        self.assertTrue(self.profile(account)['onboardingRequired']);result=self.accept(invite,account);self.assertTrue(result['alreadyAccepted']);self.assertFalse(self.profile(account)['onboardingRequired'])
    def test_suspended_organization_cannot_claim_a_valid_invitation(self):
        account=self.public();invite=self.issue(email=self.email(account))
        with SessionLocal() as db:db.get(models.Organization,self.f.org['id']).access='suspended';db.commit()
        self.assertFalse(self.preview(invite)['canContinue']);self.accept(invite,account,expected=403)
        with SessionLocal() as db:self.assertIsNone(db.get(models.ReferralInvite,invite['id']).redeemed_by)


if __name__=='__main__':unittest.main()

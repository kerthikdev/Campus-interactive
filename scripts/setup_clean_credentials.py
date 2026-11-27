"""Script to wipe old MongoDB collections and setup clean credentials across SQLite and MongoDB Atlas."""
import os
import sys
import json
import uuid
import hashlib
from datetime import datetime, timedelta
from pymongo import MongoClient

# Add backend directory to sys.path
backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'backend'))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

import models
from database import engine, Base, SessionLocal
from auth import get_password_hash
from access_v3 import ensure_roles

MONGO_URI = "mongodb+srv://admin:admin@mongo.s2gflbj.mongodb.net/orivianlabs?retryWrites=true&w=majority&appName=mongo"
DB_NAME = "orivianlabs"

def clean_and_setup():
    print("=== Step 1: Connecting to MongoDB Atlas & Removing existing data ===")
    mclient = MongoClient(MONGO_URI, serverSelectionTimeoutMS=8000)
    mdb = mclient[DB_NAME]
    
    target_collections = ['ssh_credentials', 'enrollments', 'certificates', 'users', 'internships']
    for coll in target_collections:
        deleted = mdb[coll].delete_many({})
        print(f"MongoDB: Cleared collection '{coll}', deleted {deleted.deleted_count} documents.")

    print("\n=== Step 2: Setting up SQLite Database (learnhub.db) ===")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    ensure_roles(db)

    # Clean existing relational data safely
    for table in [
        models.WorkAudit, models.WorkComment, models.WorkReview, models.WorkAttempt,
        models.WorkDraft, models.WorkAssignment, models.WorkDistribution, models.WorkVersion, models.WorkItem,
        models.TrainerSubmission, models.TrainerAssessment, models.BatchTaskEvidence, models.BatchTeachingTask,
        models.OrganizationAttendance, models.OrganizationSession, models.OrganizationBatchEnrollment,
        models.OrganizationBatch, models.OrganizationAdminSecurity, models.OrganizationMembership,
        models.OrganizationActivity, models.OrganizationSubscription, models.PlanVersion,
        models.ManagementInvoice, models.ManagementPayment, models.ManagementAudit,
        models.Organization, models.ManagementMember, models.AccountMembership,
        models.CourseEnrollment, models.Submission, models.Grade, models.Feedback, models.Task,
        models.Notification, models.CalendarEvent, models.User
    ]:
        try:
            db.query(table).delete()
        except Exception:
            pass
    db.commit()
    print("SQLite: Cleared existing tables.")

    # Passwords
    mgmt_pwd = get_password_hash("OrivianCampus@2026")
    admin_pwd = get_password_hash("AajeraAdmin@2026")
    trainer_pwd = get_password_hash("KerthikTrainer@2026")
    student_pwd = get_password_hash("LeoStudent@2026")

    # 1. Management
    u_mgmt = models.User(
        id="usr_mgmt_oriviancampus",
        email="oriviancampus@orivian.com",
        name="oriviancampus",
        role="admin",
        hashed_password=mgmt_pwd,
        is_active=True,
        avatar="https://api.dicebear.com/7.x/avataaars/svg?seed=oriviancampus",
        bio="Platform Owner & Management Lead for OrivianCampus",
        skills="Platform Management, Cloud Governance, Enterprise SaaS"
    )
    db.add(u_mgmt)
    db.flush()

    m_member = models.ManagementMember(
        user_id=u_mgmt.id,
        role="owner",
        enabled=True,
        mfa_enabled=True,
        session_epoch=0
    )
    db.add(m_member)

    # Plan
    plan = models.PlanVersion(
        id="plan_enterprise_devops",
        name="Enterprise DevOps Plan",
        version=1,
        interval="monthly",
        currency="INR",
        price_minor=499900,
        admin_limit=10,
        trainer_limit=25,
        student_limit=500,
        trial_days=30
    )
    db.add(plan)
    db.flush()

    # 2. Organization Admin
    u_admin = models.User(
        id="usr_admin_aajera",
        email="aajera@orivian.com",
        name="aajera",
        role="admin",
        hashed_password=admin_pwd,
        is_active=True,
        avatar="https://api.dicebear.com/7.x/avataaars/svg?seed=aajera",
        bio="DevOps Academy Administrator",
        skills="Operations, Batch Scheduling, Academic Management"
    )
    db.add(u_admin)
    db.flush()

    # Create Organization (access MUST be 'enabled')
    org = models.Organization(
        id="org_orivian_devops",
        name="Orivian DevOps Academy",
        contact_name="aajera",
        contact_email="aajera@orivian.com",
        billing_email="billing@orivian.com",
        country="India",
        timezone="Asia/Kolkata",
        access="enabled",
        owner_id=u_mgmt.id,
        revision=1
    )
    db.add(org)
    db.flush()

    # Subscription
    now = datetime.utcnow()
    sub = models.OrganizationSubscription(
        organization_id=org.id,
        plan_id=plan.id,
        status="active",
        starts_at=now,
        period_end=now + timedelta(days=365),
        trial_end=None,
        scheduled_cancel=False
    )
    db.add(sub)

    # Admin membership and MFA security
    admin_mem = models.OrganizationMembership(
        id="mem_admin_aajera",
        organization_id=org.id,
        user_id=u_admin.id,
        role="admin",
        enabled=True,
        is_primary=True
    )
    db.add(admin_mem)

    admin_sec = models.OrganizationAdminSecurity(
        user_id=u_admin.id,
        mfa_enabled=True,
        session_epoch=0
    )
    db.add(admin_sec)

    # 3. Trainer
    u_trainer = models.User(
        id="usr_trainer_kerthik",
        email="kerthik@orivian.com",
        name="kerthik",
        role="trainer",
        hashed_password=trainer_pwd,
        is_active=True,
        avatar="https://api.dicebear.com/7.x/avataaars/svg?seed=kerthik",
        bio="Principal DevOps & Cloud Infrastructure Trainer",
        skills="AWS, Kubernetes, Terraform, Docker, Linux, CI/CD"
    )
    db.add(u_trainer)
    db.flush()

    trainer_mem = models.OrganizationMembership(
        id="mem_trainer_kerthik",
        organization_id=org.id,
        user_id=u_trainer.id,
        role="trainer",
        enabled=True
    )
    db.add(trainer_mem)

    # 4. Student
    u_student = models.User(
        id="usr_student_leo",
        email="leo@orivian.com",
        name="leo",
        role="student",
        hashed_password=student_pwd,
        is_active=True,
        avatar="https://api.dicebear.com/7.x/avataaars/svg?seed=leo",
        bio="DevOps & Cloud Engineering Fellow",
        skills="Linux, Git, Docker, Bash"
    )
    db.add(u_student)
    db.flush()

    student_mem = models.OrganizationMembership(
        id="mem_student_leo",
        organization_id=org.id,
        user_id=u_student.id,
        role="student",
        enabled=True
    )
    db.add(student_mem)

    # Legacy hierarchy links
    db.add(models.AccountMembership(user_id=u_trainer.id, parent_id=u_admin.id))
    db.add(models.AccountMembership(user_id=u_student.id, parent_id=u_trainer.id))

    # Courses: update or create DevOps courses and assign trainer Kerthik
    c1 = db.get(models.Course, "c1")
    if not c1:
        c1 = models.Course(
            id="c1",
            title="AWS & DevOps Masterclass",
            description="Complete hands-on DevOps journey: Linux systems, cloud infrastructure, containerization & CI/CD.",
            duration="48 hours",
            category="DevOps",
            level="intermediate",
            is_published=True
        )
        db.add(c1)
    c1.instructor_id = u_trainer.id
    c1.title = "AWS & DevOps Masterclass"
    c1.category = "DevOps"

    c2 = db.get(models.Course, "c2")
    if not c2:
        c2 = models.Course(
            id="c2",
            title="Networking for DevOps Engineers",
            description="Production networking fundamentals, TCP/IP, DNS, load balancing, and Linux network troubleshooting.",
            duration="30 hours",
            category="DevOps",
            level="intermediate",
            is_published=True
        )
        db.add(c2)
    c2.instructor_id = u_trainer.id
    c2.title = "Networking for DevOps Engineers"
    c2.category = "DevOps"

    # Enroll student Leo into courses c1 and c2
    for c in [c1, c2]:
        enr = models.CourseEnrollment(
            id=f"enr_{u_student.id}_{c.id}",
            user_id=u_student.id,
            course_id=c.id,
            completion_percentage=0.0,
            enrolled_at=now,
            last_accessed_at=now
        )
        db.add(enr)

    # Create Batch assigned to Kerthik (Lead Trainer) and Leo (Enrolled Student)
    snapshot = json.dumps({
        "id": "c1",
        "title": "AWS & DevOps Masterclass",
        "version": 1,
        "courses": [
            {"id": "c1", "title": "AWS & DevOps Masterclass", "version": 1},
            {"id": "c2", "title": "Networking for DevOps Engineers", "version": 1}
        ],
        "modules": [
            {
                "id": "m1",
                "title": "Module 1: Complete Linux System Administration & Management",
                "lessons": [
                    {"id": "c1_m1_l1", "title": "Linux Architecture & Filesystem Hierarchy"}
                ]
            }
        ]
    })
    batch = models.OrganizationBatch(
        id="batch_devops_fellowship_2026",
        organization_id=org.id,
        code="DEVOPS-2026",
        name="DevOps Engineering Fellowship 2026",
        course_id="c1",
        curriculum_snapshot=snapshot,
        lead_trainer_id=u_trainer.id,
        starts_at=now,
        ends_at=now + timedelta(days=120),
        timezone="Asia/Kolkata",
        capacity=50,
        mode="online",
        status="in_progress",
        revision=1
    )
    db.add(batch)
    db.flush()

    batch_enr = models.OrganizationBatchEnrollment(
        id=f"benr_{batch.id}_{u_student.id}",
        organization_id=org.id,
        batch_id=batch.id,
        student_id=u_student.id,
        status="enrolled",
        created_at=now
    )
    db.add(batch_enr)

    # 5. Pre-seed referral invites for testing student creation & new registrations
    inv_codes = [
        {"code": "OC3-STUDENT-2026", "email": "*", "label": "Universal Batch Student Invite"},
        {"code": "OC3-DEV-STUDENT-2026", "email": "student@orivian.com", "label": "DevOps Student Invite"},
        {"code": "OC3-TEST-STUDENT", "email": "teststudent@orivian.com", "label": "Test Student Invite"},
        {"code": "OC3-LEO-STUDENT", "email": "leo@orivian.com", "label": "Leo Student Invite"}
    ]
    for inv in inv_codes:
        inv_id = str(uuid.uuid4())
        ref_inv = models.ReferralInvite(
            id=inv_id,
            code_hash=hashlib.sha256(inv["code"].encode()).hexdigest(),
            issuer_id=u_trainer.id,
            target_role="student",
            email=inv["email"],
            expires_at=now + timedelta(days=365)
        )
        db.add(ref_inv)
        db.flush()
        db.add(models.InvitationOrganization(
            invite_id=inv_id,
            organization_id=org.id,
            is_primary=True
        ))
        db.add(models.InvitationBatch(
            invite_id=inv_id,
            batch_id=batch.id
        ))

    db.commit()
    print("SQLite: Successfully created management, admin, trainer, student, organization, subscription, courses, batch & referral invites.")

    print("\n=== Step 3: Syncing to MongoDB Atlas ===")
    now_iso = datetime.utcnow().isoformat() + "Z"

    # Insert 4 users into MongoDB users collection
    mongo_users = [
        {
            "id": u_mgmt.id,
            "fullName": u_mgmt.name,
            "name": u_mgmt.name,
            "email": u_mgmt.email,
            "role": "admin",
            "managementRole": "owner",
            "college": "Orivian Global HQ",
            "phone": "+91 9000000001",
            "createdAt": now_iso,
            "updatedAt": now_iso
        },
        {
            "id": u_admin.id,
            "fullName": u_admin.name,
            "name": u_admin.name,
            "email": u_admin.email,
            "role": "admin",
            "organizationId": org.id,
            "college": "Orivian DevOps Academy",
            "phone": "+91 9000000002",
            "createdAt": now_iso,
            "updatedAt": now_iso
        },
        {
            "id": u_trainer.id,
            "fullName": u_trainer.name,
            "name": u_trainer.name,
            "email": u_trainer.email,
            "role": "trainer",
            "organizationId": org.id,
            "college": "Orivian DevOps Academy",
            "phone": "+91 9000000003",
            "createdAt": now_iso,
            "updatedAt": now_iso
        },
        {
            "id": u_student.id,
            "fullName": u_student.name,
            "name": u_student.name,
            "email": u_student.email,
            "role": "student",
            "organizationId": org.id,
            "college": "Orivian DevOps Academy",
            "phone": "+91 9000000004",
            "createdAt": now_iso,
            "updatedAt": now_iso
        }
    ]
    mdb.users.insert_many(mongo_users)
    print(f"MongoDB: Inserted {len(mongo_users)} users.")

    # Insert enrollments for Leo into MongoDB enrollments
    mongo_enrollments = [
        {
            "userId": u_student.id,
            "userEmail": u_student.email,
            "userName": u_student.name,
            "trainerId": u_trainer.id,
            "trainerName": u_trainer.name,
            "courseSlug": "devops-cloud-engineering",
            "courseTitle": "AWS & DevOps Masterclass",
            "batchId": batch.id,
            "batchName": batch.name,
            "status": "active",
            "enrolledAt": now_iso,
            "updatedAt": now_iso
        },
        {
            "userId": u_student.id,
            "userEmail": u_student.email,
            "userName": u_student.name,
            "trainerId": u_trainer.id,
            "trainerName": u_trainer.name,
            "courseSlug": "networking-devops",
            "courseTitle": "Networking for DevOps Engineers",
            "batchId": batch.id,
            "batchName": batch.name,
            "status": "active",
            "enrolledAt": now_iso,
            "updatedAt": now_iso
        }
    ]
    mdb.enrollments.insert_many(mongo_enrollments)
    print(f"MongoDB: Inserted {len(mongo_enrollments)} enrollments.")

    print("\n=== All credentials and data initialized successfully! ===")

if __name__ == '__main__':
    clean_and_setup()

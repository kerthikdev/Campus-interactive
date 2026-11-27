import datetime
from sqlalchemy import (
    Column, Integer, String, Text, Boolean, ForeignKey,
    DateTime, Float, Table, Index
)
from sqlalchemy.orm import relationship
from database import Base

# Association table for course tags or many-to-many if needed
course_tags = Table(
    'course_tags',
    Base.metadata,
    Column('course_id', String(36), ForeignKey('courses.id', ondelete='CASCADE')),
    Column('tag', String(50))
)

class Role(Base):
    __tablename__ = "roles"
    id = Column(String(50), primary_key=True)  # 'admin', 'trainer', 'student'
    name = Column(String(50), nullable=False)
    description = Column(String(255))

class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    name = Column(String(255), nullable=False)
    role = Column(String(50), ForeignKey("roles.id"), default="student", nullable=False)
    avatar = Column(String(512), nullable=True)
    bio = Column(Text, nullable=True)
    skills = Column(Text, nullable=True)  # comma-separated or json string
    xp = Column(Integer, default=0)
    streak = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    # Relationships
    enrollments = relationship("CourseEnrollment", back_populates="user", cascade="all, delete-orphan")
    submissions = relationship("Submission", back_populates="student", cascade="all, delete-orphan")
    tasks = relationship("Task", back_populates="user", cascade="all, delete-orphan", foreign_keys="Task.user_id")
    blogs = relationship("Blog", back_populates="author", cascade="all, delete-orphan")
    projects = relationship("Project", back_populates="student", foreign_keys="Project.student_id")
    notifications = relationship("Notification", back_populates="user", cascade="all, delete-orphan")
    calendar_events = relationship("CalendarEvent", back_populates="user", cascade="all, delete-orphan")
    activities = relationship("UserActivity", back_populates="user", cascade="all, delete-orphan")

class Course(Base):
    __tablename__ = "courses"

    id = Column(String(36), primary_key=True)
    title = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=False)
    instructor_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    duration = Column(String(50), default="40 hours")
    thumbnail = Column(String(512), nullable=True)
    category = Column(String(100), index=True, default="DevOps")
    level = Column(String(50), default="beginner")
    is_published = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    # Relationships
    instructor = relationship("User", foreign_keys=[instructor_id])
    modules = relationship("Module", back_populates="course", cascade="all, delete-orphan", order_by="Module.order")
    enrollments = relationship("CourseEnrollment", back_populates="course", cascade="all, delete-orphan")
    assignments = relationship("Assignment", back_populates="course", cascade="all, delete-orphan")

class CourseEnrollment(Base):
    __tablename__ = "course_enrollments"

    id = Column(String(36), primary_key=True)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    course_id = Column(String(36), ForeignKey("courses.id", ondelete="CASCADE"), nullable=False, index=True)
    completion_percentage = Column(Float, default=0.0)
    enrolled_at = Column(DateTime, default=datetime.datetime.utcnow)
    last_accessed_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="enrollments")
    course = relationship("Course", back_populates="enrollments")

class Module(Base):
    __tablename__ = "modules"

    id = Column(String(36), primary_key=True)
    course_id = Column(String(36), ForeignKey("courses.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    order = Column(Integer, default=1)

    course = relationship("Course", back_populates="modules")
    lessons = relationship("Lesson", back_populates="module", cascade="all, delete-orphan", order_by="Lesson.order")

class Lesson(Base):
    __tablename__ = "lessons"

    id = Column(String(36), primary_key=True)
    module_id = Column(String(36), ForeignKey("modules.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    type = Column(String(50), default="video")  # video, pdf, exercise, quiz
    duration = Column(String(50), nullable=True)
    resource_url = Column(String(512), nullable=True)
    order = Column(Integer, default=1)
    is_completed = Column(Boolean, default=False)

    module = relationship("Module", back_populates="lessons")

class Assignment(Base):
    __tablename__ = "assignments"

    id = Column(String(36), primary_key=True)
    title = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=False)
    instructions = Column(Text, nullable=True)
    course_id = Column(String(36), ForeignKey("courses.id", ondelete="CASCADE"), nullable=False)
    trainer_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    batch_id = Column(String(100), nullable=True)
    start_date = Column(DateTime, default=datetime.datetime.utcnow)
    deadline = Column(DateTime, nullable=False, index=True)
    max_marks = Column(Integer, default=100)
    difficulty = Column(String(50), default="medium")  # easy, medium, hard
    status = Column(String(50), default="published")  # draft, published, completed, archived
    evaluation_criteria = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    course = relationship("Course", back_populates="assignments")
    trainer = relationship("User", foreign_keys=[trainer_id])
    attachments = relationship("AssignmentAttachment", back_populates="assignment", cascade="all, delete-orphan")
    submissions = relationship("Submission", back_populates="assignment", cascade="all, delete-orphan")

class AssignmentAttachment(Base):
    __tablename__ = "assignment_attachments"

    id = Column(String(36), primary_key=True)
    assignment_id = Column(String(36), ForeignKey("assignments.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(255), nullable=False)
    file_type = Column(String(50), default="pdf")
    url = Column(String(512), nullable=False)
    file_size = Column(String(50), nullable=True)
    uploaded_at = Column(DateTime, default=datetime.datetime.utcnow)

    assignment = relationship("Assignment", back_populates="attachments")

class Submission(Base):
    __tablename__ = "submissions"

    id = Column(String(36), primary_key=True)
    assignment_id = Column(String(36), ForeignKey("assignments.id", ondelete="CASCADE"), nullable=False, index=True)
    student_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    github_url = Column(String(512), nullable=True)
    file_urls = Column(Text, nullable=True)
    comments = Column(Text, nullable=True)
    submitted_at = Column(DateTime, default=datetime.datetime.utcnow)
    status = Column(String(50), default="submitted")  # submitted, under_review, graded, resubmit

    assignment = relationship("Assignment", back_populates="submissions")
    student = relationship("User", back_populates="submissions")
    grade = relationship("Grade", uselist=False, back_populates="submission", cascade="all, delete-orphan")
    feedbacks = relationship("Feedback", back_populates="submission", cascade="all, delete-orphan")

class Grade(Base):
    __tablename__ = "grades"

    id = Column(String(36), primary_key=True)
    submission_id = Column(String(36), ForeignKey("submissions.id", ondelete="CASCADE"), unique=True, nullable=False)
    graded_by = Column(String(36), ForeignKey("users.id"), nullable=False)
    marks = Column(Float, nullable=False)
    max_marks = Column(Float, default=100.0)
    graded_at = Column(DateTime, default=datetime.datetime.utcnow)

    submission = relationship("Submission", back_populates="grade")

class Feedback(Base):
    __tablename__ = "feedback"

    id = Column(String(36), primary_key=True)
    submission_id = Column(String(36), ForeignKey("submissions.id", ondelete="CASCADE"), nullable=False)
    trainer_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    comments = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    submission = relationship("Submission", back_populates="feedbacks")

class Task(Base):
    __tablename__ = "tasks"

    id = Column(String(36), primary_key=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    assigned_by = Column(String(36), ForeignKey("users.id"), nullable=True)
    status = Column(String(50), default="todo")  # todo, in_progress, review, completed
    priority = Column(String(50), default="medium")  # low, medium, high, urgent
    due_date = Column(DateTime, nullable=True)
    completion_percentage = Column(Float, default=0.0)
    is_recurring = Column(Boolean, default=False)
    recurring_pattern = Column(String(100), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="tasks", foreign_keys=[user_id])
    subtasks = relationship("Subtask", back_populates="task", cascade="all, delete-orphan")

class Subtask(Base):
    __tablename__ = "subtasks"

    id = Column(String(36), primary_key=True)
    task_id = Column(String(36), ForeignKey("tasks.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(255), nullable=False)
    is_completed = Column(Boolean, default=False)

    task = relationship("Task", back_populates="subtasks")

class BlogCategory(Base):
    __tablename__ = "blog_categories"

    id = Column(String(50), primary_key=True)
    name = Column(String(100), nullable=False, unique=True)
    description = Column(String(255), nullable=True)

class Blog(Base):
    __tablename__ = "blogs"

    id = Column(String(36), primary_key=True)
    title = Column(String(255), nullable=False, index=True)
    excerpt = Column(Text, nullable=False)
    content = Column(Text, nullable=False)
    author_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    category = Column(String(50), ForeignKey("blog_categories.id"), default="DevOps", index=True)
    cover_image = Column(String(512), nullable=True)
    reading_time = Column(Integer, default=5)
    is_published = Column(Boolean, default=True)
    is_featured = Column(Boolean, default=False)
    likes_count = Column(Integer, default=0)
    views_count = Column(Integer, default=0)
    published_at = Column(DateTime, default=datetime.datetime.utcnow)

    author = relationship("User", back_populates="blogs")
    comments = relationship("BlogComment", back_populates="blog", cascade="all, delete-orphan")
    bookmarks = relationship("BlogBookmark", back_populates="blog", cascade="all, delete-orphan")

class BlogBookmark(Base):
    __tablename__ = "blog_bookmarks"

    id = Column(String(36), primary_key=True)
    blog_id = Column(String(36), ForeignKey("blogs.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    blog = relationship("Blog", back_populates="bookmarks")

class BlogComment(Base):
    __tablename__ = "blog_comments"

    id = Column(String(36), primary_key=True)
    blog_id = Column(String(36), ForeignKey("blogs.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    blog = relationship("Blog", back_populates="comments")
    user = relationship("User")

class Project(Base):
    __tablename__ = "projects"

    id = Column(String(36), primary_key=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    student_id = Column(String(36), ForeignKey("users.id"), nullable=False, index=True)
    trainer_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    status = Column(String(50), default="planning")  # not_started, planning, development, testing, completed
    github_url = Column(String(512), nullable=True)
    tech_stack = Column(Text, nullable=True)  # comma-separated
    completion_percentage = Column(Float, default=0.0)
    start_date = Column(DateTime, default=datetime.datetime.utcnow)
    end_date = Column(DateTime, nullable=True)
    feedback = Column(Text, nullable=True)

    student = relationship("User", foreign_keys=[student_id], back_populates="projects")
    trainer = relationship("User", foreign_keys=[trainer_id])
    milestones = relationship("ProjectMilestone", back_populates="project", cascade="all, delete-orphan")

class ProjectMilestone(Base):
    __tablename__ = "project_milestones"

    id = Column(String(36), primary_key=True)
    project_id = Column(String(36), ForeignKey("projects.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    due_date = Column(DateTime, nullable=False)
    is_completed = Column(Boolean, default=False)

    project = relationship("Project", back_populates="milestones")

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(String(36), primary_key=True)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(50), default="assignment")  # assignment, course, blog, announcement, grade, reminder
    is_read = Column(Boolean, default=False)
    link = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="notifications")

class CalendarEvent(Base):
    __tablename__ = "calendar_events"

    id = Column(String(36), primary_key=True)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    event_type = Column(String(50), default="assignment")
    color = Column(String(50), default="#6366f1")
    start_date = Column(DateTime, nullable=False)
    end_date = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="calendar_events")

class Achievement(Base):
    __tablename__ = "achievements"

    id = Column(String(50), primary_key=True)
    title = Column(String(100), nullable=False)
    description = Column(String(255), nullable=False)
    icon = Column(String(50), default="🏆")
    xp_reward = Column(Integer, default=100)

class UserActivity(Base):
    __tablename__ = "user_activity"

    id = Column(String(36), primary_key=True)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    action = Column(String(100), nullable=False)  # completed_lesson, submitted_assignment, read_blog
    details = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="activities")

# Version 3 adds hierarchy without modifying or deleting existing user rows.
class AccountMembership(Base):
    __tablename__ = 'v3_account_memberships'
    user_id = Column(String(36), ForeignKey('users.id'), primary_key=True)
    parent_id = Column(String(36), ForeignKey('users.id'), nullable=True, index=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)

class ReferralInvite(Base):
    __tablename__ = 'v3_referral_invites'
    id = Column(String(36), primary_key=True)
    code_hash = Column(String(64), unique=True, nullable=False, index=True)
    issuer_id = Column(String(36), ForeignKey('users.id'), nullable=False, index=True)
    target_role = Column(String(20), nullable=False)
    email = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    expires_at = Column(DateTime, nullable=False)
    revoked_at = Column(DateTime, nullable=True)
    redeemed_by = Column(String(36), ForeignKey('users.id'), nullable=True)
    redeemed_at = Column(DateTime, nullable=True)

class LearningProgress(Base):
    __tablename__ = 'v3_learning_progress'
    user_id = Column(String(36), ForeignKey('users.id'), primary_key=True)
    data = Column(Text, default='{}', nullable=False)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)

# Platform-management identities are separate from customer organization roles.
class ManagementMember(Base):
    __tablename__ = 'management_members'
    user_id = Column(String(36), ForeignKey('users.id'), primary_key=True)
    role = Column(String(30), nullable=False, default='owner')
    enabled = Column(Boolean, nullable=False, default=True)
    session_epoch = Column(Integer, nullable=False, default=0)
    mfa_secret = Column(Text, nullable=True)  # Fernet-encrypted; never returned after enrollment.
    mfa_enabled = Column(Boolean, nullable=False, default=False)
    last_totp_step = Column(Integer, nullable=False, default=-1)
    failed_mfa = Column(Integer, nullable=False, default=0)
    locked_until = Column(DateTime, nullable=True)

class Organization(Base):
    __tablename__ = 'organizations'
    id = Column(String(36), primary_key=True)
    name = Column(String(200), nullable=False, index=True)
    contact_name = Column(String(200), nullable=False)
    contact_email = Column(String(255), nullable=False)
    billing_email = Column(String(255), nullable=True)
    country = Column(String(80), nullable=False)
    timezone = Column(String(80), nullable=False)
    access = Column(String(20), nullable=False, default='enabled')
    access_reason = Column(Text, nullable=True)
    internal_notes = Column(Text, nullable=True)
    owner_id = Column(String(36), ForeignKey('users.id'), nullable=False)
    revision = Column(Integer, nullable=False, default=1)
    created_at = Column(DateTime, nullable=False, default=datetime.datetime.utcnow)

class OrganizationMembership(Base):
    __tablename__ = 'organization_memberships'
    id = Column(String(36), primary_key=True)
    organization_id = Column(String(36), ForeignKey('organizations.id'), nullable=False, index=True)
    user_id = Column(String(36), ForeignKey('users.id'), nullable=False, index=True)
    role = Column(String(20), nullable=False)
    enabled = Column(Boolean, nullable=False, default=True)
    is_primary = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime, nullable=False, default=datetime.datetime.utcnow)
    __table_args__ = (Index('uq_org_member','organization_id','user_id',unique=True),)

class InvitationOrganization(Base):
    __tablename__ = 'invitation_organizations'
    invite_id = Column(String(36), ForeignKey('v3_referral_invites.id'), primary_key=True)
    organization_id = Column(String(36), ForeignKey('organizations.id'), nullable=False, index=True)
    is_primary = Column(Boolean, nullable=False, default=False)

class PlanVersion(Base):
    __tablename__ = 'plan_versions'
    __table_args__ = (Index('uq_plan_name_version','name','version',unique=True),)
    id = Column(String(36), primary_key=True)
    name = Column(String(120), nullable=False)
    version = Column(Integer, nullable=False, default=1)
    interval = Column(String(20), nullable=False)
    currency = Column(String(3), nullable=False)
    price_minor = Column(Integer, nullable=False)
    admin_limit = Column(Integer, nullable=False)
    trainer_limit = Column(Integer, nullable=False)
    student_limit = Column(Integer, nullable=False)
    trial_days = Column(Integer, nullable=False, default=14)
    created_at = Column(DateTime, nullable=False, default=datetime.datetime.utcnow)

class OrganizationSubscription(Base):
    __tablename__ = 'organization_subscriptions'
    organization_id = Column(String(36), ForeignKey('organizations.id'), primary_key=True)
    plan_id = Column(String(36), ForeignKey('plan_versions.id'), nullable=False)
    status = Column(String(20), nullable=False)
    starts_at = Column(DateTime, nullable=False)
    period_end = Column(DateTime, nullable=False)
    trial_end = Column(DateTime, nullable=True)
    scheduled_cancel = Column(Boolean, nullable=False, default=False)

class ManagementInvoice(Base):
    __tablename__ = 'management_invoices'
    id = Column(String(36), primary_key=True)
    number = Column(String(80), unique=True, nullable=False)
    organization_id = Column(String(36), ForeignKey('organizations.id'), nullable=False, index=True)
    currency = Column(String(3), nullable=False)
    lines = Column(Text, nullable=False)
    total_minor = Column(Integer, nullable=False)
    paid_minor = Column(Integer, nullable=False, default=0)
    issued_at = Column(DateTime, nullable=False, default=datetime.datetime.utcnow)
    due_at = Column(DateTime, nullable=False)
    plan_snapshot = Column(Text, nullable=False)

class ManagementPayment(Base):
    __tablename__ = 'management_payments'
    id = Column(String(36), primary_key=True)
    organization_id = Column(String(36), ForeignKey('organizations.id'), nullable=False, index=True)
    invoice_id = Column(String(36), ForeignKey('management_invoices.id'), nullable=False)
    amount_minor = Column(Integer, nullable=False)
    currency = Column(String(3), nullable=False)
    reference = Column(String(160), unique=True, nullable=False)
    received_at = Column(DateTime, nullable=False)
    recorded_at = Column(DateTime, nullable=False, default=datetime.datetime.utcnow)
    evidence = Column(Text, nullable=False)
    operator_id = Column(String(36), ForeignKey('users.id'), nullable=False)

class ManagementAudit(Base):
    __tablename__ = 'management_audit_events'
    id = Column(String(36), primary_key=True)
    actor_id = Column(String(36), ForeignKey('users.id'), nullable=True)
    organization_id = Column(String(36), ForeignKey('organizations.id'), nullable=True, index=True)
    action = Column(String(100), nullable=False)
    result = Column(String(20), nullable=False, default='success')
    target_id = Column(String(100), nullable=False)
    reason = Column(Text, nullable=False)
    changes = Column(Text, nullable=False, default='{}')
    created_at = Column(DateTime, nullable=False, default=datetime.datetime.utcnow)

# Organization-admin operating records. No changes to existing learning identities.
class OrganizationAdminSecurity(Base):
    __tablename__ = 'organization_admin_security'
    user_id = Column(String(36), ForeignKey('users.id'), primary_key=True)
    mfa_secret = Column(Text, nullable=True)
    mfa_enabled = Column(Boolean, default=False, nullable=False)
    session_epoch = Column(Integer, default=0, nullable=False)
    last_totp_step = Column(Integer, default=-1, nullable=False)
    failed_mfa = Column(Integer, default=0, nullable=False)
    locked_until = Column(DateTime, nullable=True)

class OrganizationInvitePolicy(Base):
    __tablename__ = 'organization_invite_policies'
    invite_id = Column(String(36), ForeignKey('v3_referral_invites.id'), primary_key=True)
    admin_role = Column(String(30), default='learning_admin', nullable=False)

class OrganizationBatch(Base):
    __tablename__ = 'organization_batches'
    id = Column(String(36), primary_key=True)
    organization_id = Column(String(36), ForeignKey('organizations.id'), index=True, nullable=False)
    code = Column(String(40), nullable=False)
    name = Column(String(200), nullable=False)
    course_id = Column(String(80), nullable=False)
    curriculum_snapshot = Column(Text, nullable=False)
    lead_trainer_id = Column(String(36), ForeignKey('users.id'), nullable=True)
    starts_at = Column(DateTime, nullable=False)
    ends_at = Column(DateTime, nullable=False)
    timezone = Column(String(80), nullable=False)
    capacity = Column(Integer, nullable=False)
    mode = Column(String(30), nullable=False)
    status = Column(String(30), default='draft', nullable=False)
    revision = Column(Integer, default=1, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    __table_args__ = (Index('uq_org_batch_code','organization_id','code',unique=True),)

class OrganizationBatchEnrollment(Base):
    __tablename__ = 'organization_batch_enrollments'
    id = Column(String(36), primary_key=True)
    organization_id = Column(String(36), ForeignKey('organizations.id'), index=True, nullable=False)
    batch_id = Column(String(36), ForeignKey('organization_batches.id'), nullable=False, index=True)
    student_id = Column(String(36), ForeignKey('users.id'), nullable=False, index=True)
    status = Column(String(20), default='enrolled', nullable=False)
    withdrawn_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    __table_args__ = (Index('uq_batch_student','batch_id','student_id',unique=True),)

class OrganizationSession(Base):
    __tablename__ = 'organization_sessions'
    id = Column(String(36), primary_key=True)
    organization_id = Column(String(36), ForeignKey('organizations.id'), index=True, nullable=False)
    batch_id = Column(String(36), ForeignKey('organization_batches.id'), index=True, nullable=False)
    trainer_id = Column(String(36), ForeignKey('users.id'), nullable=False)
    topic = Column(String(250), nullable=False)
    starts_at = Column(DateTime, nullable=False)
    ends_at = Column(DateTime, nullable=False)
    meeting_details = Column(Text, nullable=False)
    status = Column(String(20), default='scheduled', nullable=False)
    revision = Column(Integer, default=1, nullable=False)

class OrganizationAttendance(Base):
    __tablename__ = 'organization_attendance'
    id = Column(String(36), primary_key=True)
    organization_id = Column(String(36), ForeignKey('organizations.id'), index=True, nullable=False)
    session_id = Column(String(36), ForeignKey('organization_sessions.id'), index=True, nullable=False)
    student_id = Column(String(36), ForeignKey('users.id'), nullable=False)
    status = Column(String(20), nullable=False)
    recorded_by = Column(String(36), ForeignKey('users.id'), nullable=False)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    __table_args__ = (Index('uq_session_student','session_id','student_id',unique=True),)

class OrganizationActivity(Base):
    __tablename__ = 'organization_activity'
    id = Column(String(36), primary_key=True)
    organization_id = Column(String(36), ForeignKey('organizations.id'), index=True, nullable=False)
    actor_id = Column(String(36), ForeignKey('users.id'), nullable=False)
    action = Column(String(100), nullable=False)
    result = Column(String(20), nullable=False, default='success')
    target_id = Column(String(100), nullable=False)
    reason = Column(Text, nullable=False)
    changes = Column(Text, default='{}', nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)

class OrganizationLearningSettings(Base):
    __tablename__ = 'organization_learning_settings'
    organization_id = Column(String(36), ForeignKey('organizations.id'), primary_key=True)
    attendance_threshold = Column(Integer, default=75, nullable=False)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)

class OrganizationMembershipRevocation(Base):
    __tablename__ = 'organization_membership_revocations'
    membership_id = Column(String(36), ForeignKey('organization_memberships.id'), primary_key=True)
    revoked_at = Column(Float, nullable=False)

# Trainer delivery records are scoped to an organization and batch.
class TrainerWorkspaceRecord(Base):
    __tablename__ = 'trainer_workspace_records'
    id = Column(String(36), primary_key=True)
    organization_id = Column(String(36), ForeignKey('organizations.id'), nullable=False, index=True)
    batch_id = Column(String(36), ForeignKey('organization_batches.id'), nullable=False, index=True)
    owner_id = Column(String(36), ForeignKey('users.id'), nullable=False)
    kind = Column(String(30), nullable=False)
    subject_key = Column(String(100), nullable=False)
    payload = Column(Text, nullable=False)
    revision = Column(Integer, default=1, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    __table_args__ = (Index('uq_trainer_workspace_subject','batch_id','owner_id','kind','subject_key',unique=True),)

class TrainerAssessment(Base):
    __tablename__ = 'trainer_assessments'
    id = Column(String(36), primary_key=True)
    organization_id = Column(String(36), ForeignKey('organizations.id'), nullable=False, index=True)
    batch_id = Column(String(36), ForeignKey('organization_batches.id'), nullable=False, index=True)
    created_by = Column(String(36), ForeignKey('users.id'), nullable=False)
    title = Column(String(200), nullable=False)
    spec = Column(Text, nullable=False)
    status = Column(String(20), default='draft', nullable=False)
    revision = Column(Integer, default=1, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)

class TrainerSubmission(Base):
    __tablename__ = 'trainer_submissions'
    id = Column(String(36), primary_key=True)
    assessment_id = Column(String(36), ForeignKey('trainer_assessments.id'), nullable=False, index=True)
    student_id = Column(String(36), ForeignKey('users.id'), nullable=False, index=True)
    attempt = Column(Integer, nullable=False)
    evidence = Column(Text, nullable=False)
    evaluation = Column(Text, nullable=False, default='{}')
    status = Column(String(20), nullable=False, default='submitted')
    submitted_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    revision = Column(Integer, default=1, nullable=False)
    __table_args__ = (Index('uq_trainer_submission_attempt','assessment_id','student_id','attempt',unique=True),)

# Optional invitation-to-batch handoff; redemption and enrollment share one transaction.
class InvitationBatch(Base):
    __tablename__ = 'v4_invitation_batches'
    invite_id = Column(String(36), ForeignKey('v3_referral_invites.id'), primary_key=True)
    batch_id = Column(String(36), ForeignKey('organization_batches.id'), nullable=False)

class BatchEnrollmentPeriod(Base):
    __tablename__ = 'v4_batch_enrollment_periods'
    id = Column(String(36), primary_key=True)
    enrollment_id = Column(String(36), ForeignKey('organization_batch_enrollments.id'), nullable=False, index=True)
    starts_at = Column(DateTime, nullable=False)
    ends_at = Column(DateTime, nullable=True)

class BatchTeachingTask(Base):
    __tablename__ = 'v4_batch_teaching_tasks'
    id = Column(String(36), primary_key=True)
    organization_id = Column(String(36), ForeignKey('organizations.id'), nullable=False, index=True)
    batch_id = Column(String(36), ForeignKey('organization_batches.id'), nullable=False, index=True)
    created_by = Column(String(36), ForeignKey('users.id'), nullable=False)
    title = Column(String(200), nullable=False)
    instructions = Column(Text, nullable=False)
    assignees = Column(Text, nullable=False, default='[]')
    due_at = Column(DateTime, nullable=True)
    status = Column(String(20), nullable=False, default='draft')
    revision = Column(Integer, nullable=False, default=1)
    created_at = Column(DateTime, nullable=False, default=datetime.datetime.utcnow)

class BatchTaskEvidence(Base):
    __tablename__ = 'v4_batch_task_evidence'
    id = Column(String(36), primary_key=True)
    task_id = Column(String(36), ForeignKey('v4_batch_teaching_tasks.id'), nullable=False, index=True)
    student_id = Column(String(36), ForeignKey('users.id'), nullable=False, index=True)
    status = Column(String(30), nullable=False, default='in_progress')
    evidence = Column(Text, nullable=False, default='')
    feedback = Column(Text, nullable=False, default='')
    reviewed_by = Column(String(36), ForeignKey('users.id'), nullable=True)
    updated_at = Column(DateTime, nullable=False, default=datetime.datetime.utcnow)
    revision = Column(Integer, nullable=False, default=1)
    __table_args__ = (Index('uq_batch_task_evidence','task_id','student_id',unique=True),)

class BatchLeaveRequest(Base):
    __tablename__ = 'v4_batch_leave_requests'
    id = Column(String(36), primary_key=True)
    organization_id = Column(String(36), ForeignKey('organizations.id'), nullable=False, index=True)
    batch_id = Column(String(36), ForeignKey('organization_batches.id'), nullable=False, index=True)
    student_id = Column(String(36), ForeignKey('users.id'), nullable=False, index=True)
    starts_at = Column(DateTime, nullable=False)
    ends_at = Column(DateTime, nullable=False)
    reason = Column(Text, nullable=False)
    status = Column(String(20), nullable=False, default='pending')
    decision_note = Column(Text, nullable=False, default='')
    reviewed_by = Column(String(36), ForeignKey('users.id'), nullable=True)
    revision = Column(Integer, nullable=False, default=1)
    created_at = Column(DateTime, nullable=False, default=datetime.datetime.utcnow)

class LoginAttempt(Base):
    __tablename__ = 'v5_login_attempts'
    identity_hash = Column(String(64), primary_key=True)
    failures = Column(Integer, default=0, nullable=False)
    window_started = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    locked_until = Column(DateTime, nullable=True)

# V6 shared work system. Existing V3–V5 records remain intact for history.
class WorkItem(Base):
    __tablename__='v6_work_items'
    id=Column(String(80),primary_key=True)
    organization_id=Column(String(36),ForeignKey('organizations.id'),nullable=False,index=True)
    owner_id=Column(String(36),ForeignKey('users.id'),nullable=False)
    work_type=Column(String(20),nullable=False)
    title=Column(String(200),nullable=False)
    state=Column(String(20),default='draft',nullable=False)
    draft=Column(Text,default='{}',nullable=False)
    current_version=Column(Integer,default=0,nullable=False)
    revision=Column(Integer,default=1,nullable=False)
    created_at=Column(DateTime,default=datetime.datetime.utcnow,nullable=False)
    updated_at=Column(DateTime,default=datetime.datetime.utcnow,nullable=False)
class WorkVersion(Base):
    __tablename__='v6_work_item_versions'
    id=Column(String(80),primary_key=True)
    work_id=Column(String(80),ForeignKey('v6_work_items.id'),nullable=False,index=True)
    number=Column(Integer,nullable=False)
    spec=Column(Text,nullable=False)
    reason=Column(Text,nullable=False)
    created_at=Column(DateTime,default=datetime.datetime.utcnow,nullable=False)
    __table_args__=(Index('uq_v6_version','work_id','number',unique=True),)
class WorkDistribution(Base):
    __tablename__='v6_work_distributions'
    id=Column(String(80),primary_key=True)
    work_id=Column(String(80),ForeignKey('v6_work_items.id'),nullable=False,index=True)
    batch_id=Column(String(36),ForeignKey('organization_batches.id'),nullable=False,index=True)
    policy=Column(Text,default='{}',nullable=False)
    published_at=Column(DateTime,default=datetime.datetime.utcnow,nullable=False)
    __table_args__=(Index('uq_v6_distribution','work_id','batch_id',unique=True),)
class WorkAssignment(Base):
    __tablename__='v6_work_assignments'
    id=Column(String(80),primary_key=True)
    work_id=Column(String(80),ForeignKey('v6_work_items.id'),nullable=False,index=True)
    batch_id=Column(String(36),ForeignKey('organization_batches.id'),nullable=False,index=True)
    target_key=Column(String(100),nullable=False)
    student_id=Column(String(36),ForeignKey('users.id'),nullable=True,index=True)
    team_id=Column(String(80),nullable=True,index=True)
    participants=Column(Text,default='[]',nullable=False)
    version=Column(Integer,nullable=False)
    due_at=Column(DateTime,nullable=False)
    cutoff_at=Column(DateTime,nullable=False)
    reviewer_id=Column(String(36),ForeignKey('users.id'),nullable=True)
    reviewer_delegated=Column(Boolean,default=False,nullable=False)
    created_at=Column(DateTime,default=datetime.datetime.utcnow,nullable=False)
    revision=Column(Integer,default=1,nullable=False)
    __table_args__=(Index('uq_v6_recipient','work_id','batch_id','target_key',unique=True),)
class WorkDraft(Base):
    __tablename__='v6_submission_drafts'
    id=Column(String(80),primary_key=True)
    assignment_id=Column(String(80),ForeignKey('v6_work_assignments.id'),nullable=False,index=True)
    target=Column(String(100),default='final',nullable=False)
    evidence=Column(Text,default='{}',nullable=False)
    updated_by=Column(String(36),ForeignKey('users.id'),nullable=False)
    updated_at=Column(DateTime,default=datetime.datetime.utcnow,nullable=False)
    revision=Column(Integer,default=1,nullable=False)
    __table_args__=(Index('uq_v6_draft','assignment_id','target',unique=True),)
class WorkAttempt(Base):
    __tablename__='v6_submission_attempts'
    id=Column(String(80),primary_key=True)
    assignment_id=Column(String(80),ForeignKey('v6_work_assignments.id'),nullable=False,index=True)
    target=Column(String(100),default='final',nullable=False)
    number=Column(Integer,nullable=False)
    request_key=Column(String(120),nullable=False)
    version=Column(Integer,nullable=False)
    evidence=Column(Text,nullable=False)
    participants=Column(Text,nullable=False)
    effective_due_at=Column(DateTime,nullable=False)
    late=Column(Boolean,default=False,nullable=False)
    received_at=Column(DateTime,default=datetime.datetime.utcnow,nullable=False)
    status=Column(String(30),default='received',nullable=False)
    checks=Column(Text,default='{}',nullable=False)
    revision=Column(Integer,default=1,nullable=False)
    __table_args__=(Index('uq_v6_attempt_number','assignment_id','target','number',unique=True),Index('uq_v6_receipt','assignment_id','request_key',unique=True))
class WorkReview(Base):
    __tablename__='v6_reviews'
    id=Column(String(80),primary_key=True)
    attempt_id=Column(String(80),ForeignKey('v6_submission_attempts.id'),nullable=False,unique=True)
    reviewer_id=Column(String(36),ForeignKey('users.id'),nullable=False)
    outcome=Column(String(30),default='not_yet_passed',nullable=False)
    publication=Column(String(20),default='draft',nullable=False)
    evaluation=Column(Text,default='{}',nullable=False)
    private_notes=Column(Text,default='',nullable=False)
    moderation=Column(Text,default='',nullable=False)
    moderation_state=Column(String(20),default='none',nullable=False)
    revision_due_at=Column(DateTime,nullable=True)
    allow_revision=Column(Boolean,default=False,nullable=False)
    selected_final=Column(Boolean,default=False,nullable=False)
    updated_at=Column(DateTime,default=datetime.datetime.utcnow,nullable=False)
    published_at=Column(DateTime,nullable=True)
    revision=Column(Integer,default=1,nullable=False)
class WorkExtension(Base):
    __tablename__='v6_extensions'
    id=Column(String(80),primary_key=True)
    assignment_id=Column(String(80),ForeignKey('v6_work_assignments.id'),nullable=False,index=True)
    due_at=Column(DateTime,nullable=False)
    cutoff_at=Column(DateTime,nullable=False)
    reason=Column(Text,nullable=False)
    actor_id=Column(String(36),ForeignKey('users.id'),nullable=False)
    created_at=Column(DateTime,default=datetime.datetime.utcnow,nullable=False)
class WorkMilestoneState(Base):
    __tablename__='v6_milestone_states'
    id=Column(String(80),primary_key=True)
    assignment_id=Column(String(80),ForeignKey('v6_work_assignments.id'),nullable=False,index=True)
    milestone_id=Column(String(80),nullable=False)
    state=Column(String(30),default='not_started',nullable=False)
    blocker=Column(Text,default='',nullable=False)
    revision=Column(Integer,default=1,nullable=False)
    __table_args__=(Index('uq_v6_milestone_state','assignment_id','milestone_id',unique=True),)
class WorkTeam(Base):
    __tablename__='v6_teams'
    id=Column(String(80),primary_key=True)
    organization_id=Column(String(36),ForeignKey('organizations.id'),nullable=False,index=True)
    batch_id=Column(String(36),ForeignKey('organization_batches.id'),nullable=False,index=True)
    name=Column(String(200),nullable=False)
    revision=Column(Integer,default=1,nullable=False)
class WorkTeamMembership(Base):
    __tablename__='v6_team_memberships'
    id=Column(String(80),primary_key=True)
    team_id=Column(String(80),ForeignKey('v6_teams.id'),nullable=False,index=True)
    user_id=Column(String(36),ForeignKey('users.id'),nullable=False,index=True)
    responsibility=Column(Text,default='',nullable=False)
    joined_at=Column(DateTime,default=datetime.datetime.utcnow,nullable=False)
    left_at=Column(DateTime,nullable=True)
class WorkComment(Base):
    __tablename__='v6_work_comments'
    id=Column(String(80),primary_key=True)
    work_id=Column(String(80),ForeignKey('v6_work_items.id'),nullable=False,index=True)
    assignment_id=Column(String(80),ForeignKey('v6_work_assignments.id'),nullable=True)
    attempt_id=Column(String(80),ForeignKey('v6_submission_attempts.id'),nullable=True)
    actor_id=Column(String(36),ForeignKey('users.id'),nullable=False)
    visibility=Column(String(20),nullable=False)
    body=Column(Text,nullable=False)
    resolved=Column(Boolean,default=False,nullable=False)
    created_at=Column(DateTime,default=datetime.datetime.utcnow,nullable=False)
    revision=Column(Integer,default=1,nullable=False)
class WorkNotification(Base):
    __tablename__='v6_work_notifications'
    id=Column(String(80),primary_key=True)
    user_id=Column(String(36),ForeignKey('users.id'),nullable=False,index=True)
    event_key=Column(String(200),nullable=False)
    payload=Column(Text,nullable=False)
    is_read=Column(Boolean,default=False,nullable=False)
    created_at=Column(DateTime,default=datetime.datetime.utcnow,nullable=False)
    __table_args__=(Index('uq_v6_notification','user_id','event_key',unique=True),)
class WorkArtifact(Base):
    __tablename__='v6_submission_artifacts'
    id=Column(String(80),primary_key=True)
    work_id=Column(String(80),ForeignKey('v6_work_items.id'),nullable=False,index=True)
    assignment_id=Column(String(80),ForeignKey('v6_work_assignments.id'),nullable=True)
    uploaded_by=Column(String(36),ForeignKey('users.id'),nullable=False)
    filename=Column(String(255),nullable=False)
    storage_name=Column(String(120),nullable=False)
    size=Column(Integer,nullable=False)
    sha256=Column(String(64),nullable=False)
    created_at=Column(DateTime,default=datetime.datetime.utcnow,nullable=False)
class WorkTemplate(Base):
    __tablename__='v6_work_templates'
    id=Column(String(80),primary_key=True)
    organization_id=Column(String(36),ForeignKey('organizations.id'),nullable=False,index=True)
    owner_id=Column(String(36),ForeignKey('users.id'),nullable=False)
    name=Column(String(200),nullable=False)
    kind=Column(String(20),default='activity',nullable=False)
    spec=Column(Text,nullable=False)
    shared=Column(Boolean,default=False,nullable=False)
    revision=Column(Integer,default=1,nullable=False)
class WorkAudit(Base):
    __tablename__='v6_work_audit'
    id=Column(String(80),primary_key=True)
    organization_id=Column(String(36),ForeignKey('organizations.id'),nullable=False,index=True)
    work_id=Column(String(80),ForeignKey('v6_work_items.id'),nullable=False,index=True)
    actor_id=Column(String(36),ForeignKey('users.id'),nullable=False)
    action=Column(String(80),nullable=False)
    reason=Column(Text,nullable=False)
    details=Column(Text,default='{}',nullable=False)
    created_at=Column(DateTime,default=datetime.datetime.utcnow,nullable=False)
class WorkMigration(Base):
    __tablename__='v6_work_migrations'
    source=Column(String(120),primary_key=True)
    work_id=Column(String(80),ForeignKey('v6_work_items.id'),nullable=False)

# Batch-centred relationships are additive; legacy identities and evidence remain intact.
class BatchTrainerAssignment(Base):
    __tablename__ = 'batch_trainer_assignments'
    id=Column(String(36),primary_key=True)
    organization_id=Column(String(36),ForeignKey('organizations.id'),nullable=False,index=True)
    batch_id=Column(String(36),ForeignKey('organization_batches.id'),nullable=False,index=True)
    trainer_id=Column(String(36),ForeignKey('users.id'),nullable=False,index=True)
    responsibility=Column(String(20),nullable=False)
    permissions=Column(Text,nullable=False,default='[]')
    starts_at=Column(DateTime,nullable=False)
    ends_at=Column(DateTime,nullable=True)
    revoked_at=Column(DateTime,nullable=True)
    created_by=Column(String(36),ForeignKey('users.id'),nullable=True)
    reason=Column(Text,nullable=False)
    revision=Column(Integer,nullable=False,default=1)

class BatchAdmissionPolicy(Base):
    __tablename__ = 'batch_admission_policies'
    batch_id=Column(String(36),ForeignKey('organization_batches.id'),primary_key=True)
    opens_at=Column(DateTime,nullable=True)
    closes_at=Column(DateTime,nullable=True)
    revision=Column(Integer,nullable=False,default=1)

class BatchJoinCode(Base):
    __tablename__ = 'batch_join_codes'
    id=Column(String(36),primary_key=True)
    organization_id=Column(String(36),ForeignKey('organizations.id'),nullable=False,index=True)
    batch_id=Column(String(36),ForeignKey('organization_batches.id'),nullable=False,index=True)
    code_hash=Column(String(64),nullable=False,unique=True)
    expires_at=Column(DateTime,nullable=False)
    max_uses=Column(Integer,nullable=False)
    uses=Column(Integer,nullable=False,default=0)
    requires_approval=Column(Boolean,nullable=False,default=False)
    revoked_at=Column(DateTime,nullable=True)
    created_by=Column(String(36),ForeignKey('users.id'),nullable=False)
    created_at=Column(DateTime,nullable=False,default=datetime.datetime.utcnow)

class BatchEnrollmentRequest(Base):
    __tablename__ = 'batch_enrollment_requests'
    id=Column(String(36),primary_key=True)
    organization_id=Column(String(36),ForeignKey('organizations.id'),nullable=False,index=True)
    batch_id=Column(String(36),ForeignKey('organization_batches.id'),nullable=False,index=True)
    student_id=Column(String(36),ForeignKey('users.id'),nullable=False)
    code_id=Column(String(36),ForeignKey('batch_join_codes.id'),nullable=False)
    status=Column(String(20),nullable=False,default='pending')
    decision_note=Column(Text,nullable=False,default='')
    decided_by=Column(String(36),ForeignKey('users.id'),nullable=True)
    created_at=Column(DateTime,nullable=False,default=datetime.datetime.utcnow)
    revision=Column(Integer,nullable=False,default=1)
    __table_args__=(Index('uq_batch_student_request','batch_id','student_id',unique=True),)

class OrganizationStudentProfile(Base):
    __tablename__ = 'organization_student_profiles'
    id=Column(String(36),primary_key=True)
    organization_id=Column(String(36),ForeignKey('organizations.id'),nullable=False,index=True)
    user_id=Column(String(36),ForeignKey('users.id'),nullable=True,index=True)
    email=Column(String(255),nullable=False)
    name=Column(String(200),nullable=False)
    phone=Column(String(80),nullable=False,default='')
    reference=Column(String(100),nullable=True)
    invitation_id=Column(String(36),ForeignKey('v3_referral_invites.id'),nullable=True)
    __table_args__=(Index('uq_org_student_email','organization_id','email',unique=True),Index('uq_org_student_reference','organization_id','reference',unique=True),)

class InvitationEnrollmentTarget(Base):
    __tablename__ = 'invitation_enrollment_targets'
    id=Column(String(36),primary_key=True)
    invitation_id=Column(String(36),ForeignKey('v3_referral_invites.id'),nullable=False,index=True)
    batch_id=Column(String(36),ForeignKey('organization_batches.id'),nullable=False)
    __table_args__=(Index('uq_invitation_batch_target','invitation_id','batch_id',unique=True),)

class TrainerDirectoryPermission(Base):
    __tablename__ = 'trainer_directory_permissions'
    id=Column(String(36),primary_key=True)
    organization_id=Column(String(36),ForeignKey('organizations.id'),nullable=False)
    trainer_id=Column(String(36),ForeignKey('users.id'),nullable=False)
    enabled=Column(Boolean,nullable=False,default=False)
    __table_args__=(Index('uq_trainer_org_directory','organization_id','trainer_id',unique=True),)

class BatchSessionDetails(Base):
    __tablename__ = 'batch_session_details'
    session_id=Column(String(36),ForeignKey('organization_sessions.id'),primary_key=True)
    series_id=Column(String(36),nullable=True,index=True)
    lesson_id=Column(String(160),nullable=True)
    resources=Column(Text,nullable=False,default='[]')

class AttendanceSubmission(Base):
    __tablename__ = 'attendance_submissions'
    session_id=Column(String(36),ForeignKey('organization_sessions.id'),primary_key=True)
    submitted_by=Column(String(36),ForeignKey('users.id'),nullable=False)
    submitted_at=Column(DateTime,nullable=False,default=datetime.datetime.utcnow)
    locked=Column(Boolean,nullable=False,default=True)

class BatchOnboarding(Base):
    __tablename__='batch_onboarding'
    user_id=Column(String(36),ForeignKey('users.id'),primary_key=True)
    requested_role=Column(String(20),nullable=False,default='student')
    completed_at=Column(DateTime,nullable=True)
    confirmed_batch_id=Column(String(36),ForeignKey('organization_batches.id'),nullable=True)

class TrainerBatchJoinRequest(Base):
    __tablename__='trainer_batch_join_requests'
    id=Column(String(36),primary_key=True)
    organization_id=Column(String(36),ForeignKey('organizations.id'),nullable=False,index=True)
    batch_id=Column(String(36),ForeignKey('organization_batches.id'),nullable=False,index=True)
    user_id=Column(String(36),ForeignKey('users.id'),nullable=False)
    code_id=Column(String(36),ForeignKey('batch_join_codes.id'),nullable=False)
    status=Column(String(20),nullable=False,default='pending')
    decision_note=Column(Text,nullable=False,default='')
    assignment_id=Column(String(36),ForeignKey('batch_trainer_assignments.id'),nullable=True)
    created_at=Column(DateTime,nullable=False,default=datetime.datetime.utcnow)
    revision=Column(Integer,nullable=False,default=1)
    __table_args__=(Index('uq_trainer_batch_join_request','batch_id','user_id',unique=True),)

class ClassroomBoard(Base):
    __tablename__='classroom_boards'
    id=Column(String(36),primary_key=True)
    organization_id=Column(String(36),ForeignKey('organizations.id'),nullable=False,index=True)
    owner_id=Column(String(36),ForeignKey('users.id'),nullable=False,index=True)
    batch_id=Column(String(36),ForeignKey('organization_batches.id'),nullable=True,index=True)
    session_id=Column(String(36),ForeignKey('organization_sessions.id'),nullable=True)
    lesson_id=Column(String(160),nullable=True)
    title=Column(String(200),nullable=False)
    state=Column(String(20),nullable=False,default='draft')
    scene=Column(Text,nullable=False,default='{"elements":[],"appState":{},"files":{}}')
    revision=Column(Integer,nullable=False,default=1)
    created_at=Column(DateTime,nullable=False,default=datetime.datetime.utcnow)
    updated_at=Column(DateTime,nullable=False,default=datetime.datetime.utcnow)

class ClassroomCheckpoint(Base):
    __tablename__='classroom_checkpoints'
    id=Column(String(36),primary_key=True)
    board_id=Column(String(36),ForeignKey('classroom_boards.id'),nullable=False,index=True)
    actor_id=Column(String(36),ForeignKey('users.id'),nullable=False)
    label=Column(String(120),nullable=False)
    scene=Column(Text,nullable=False)
    created_at=Column(DateTime,nullable=False,default=datetime.datetime.utcnow)

class ClassroomComment(Base):
    __tablename__='classroom_comments'
    id=Column(String(36),primary_key=True)
    board_id=Column(String(36),ForeignKey('classroom_boards.id'),nullable=False,index=True)
    author_id=Column(String(36),ForeignKey('users.id'),nullable=False)
    body=Column(Text,nullable=False)
    parent_id=Column(String(36),ForeignKey('classroom_comments.id'),nullable=True)
    resolved=Column(Boolean,nullable=False,default=False)
    revision=Column(Integer,nullable=False,default=1)
    created_at=Column(DateTime,nullable=False,default=datetime.datetime.utcnow)

class ClassroomPersonalSpace(Base):
    __tablename__='classroom_personal_spaces'
    user_id=Column(String(36),ForeignKey('users.id'),primary_key=True)
    organization_id=Column(String(36),ForeignKey('organizations.id'),primary_key=True)
    preferences=Column(Text,nullable=False,default='{"folders":[],"boards":{}}')
    library=Column(Text,nullable=False,default='[]')
    revision=Column(Integer,nullable=False,default=1)

class BatchJoinCodeSecret(Base):
    __tablename__='batch_join_code_secrets'
    code_id=Column(String(36),ForeignKey('batch_join_codes.id',ondelete='CASCADE'),primary_key=True)
    encrypted_code=Column(Text,nullable=False)


class NotificationReceipt(Base):
    __tablename__ = 'account_notification_receipts'
    user_id = Column(String(36), ForeignKey('users.id'), primary_key=True)
    source_id = Column(String(120), primary_key=True)
    read_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)


class CalendarStudyBlock(Base):
    __tablename__ = 'calendar_study_blocks'
    id = Column(String(36), primary_key=True)
    user_id = Column(String(36), ForeignKey('users.id'), nullable=False, index=True)
    title = Column(String(160), nullable=False)
    notes = Column(Text, default='', nullable=False)
    starts_at = Column(DateTime, nullable=False)
    ends_at = Column(DateTime, nullable=False)
    timezone = Column(String(80), nullable=False)
    revision = Column(Integer, default=1, nullable=False)
    __table_args__ = (Index('ix_calendar_owner_start', 'user_id', 'starts_at'),)


class ClassroomRoom(Base):
    __tablename__='classroom_collaboration_rooms'
    board_id=Column(String(36),ForeignKey('classroom_boards.id'),primary_key=True)
    enabled=Column(Boolean,default=False,nullable=False)
    editor_ids=Column(Text,default='[]',nullable=False)
    revision=Column(Integer,default=1,nullable=False)

class ClassroomPresence(Base):
    __tablename__='classroom_presence'
    board_id=Column(String(36),ForeignKey('classroom_boards.id'),primary_key=True)
    user_id=Column(String(36),ForeignKey('users.id'),primary_key=True)
    client_id=Column(String(80),primary_key=True)
    pointer=Column(Text,default='{}',nullable=False)
    viewport=Column(Text,default='{}',nullable=False)
    seen_at=Column(DateTime,default=datetime.datetime.utcnow,nullable=False,index=True)

class ClassroomAISetting(Base):
    __tablename__='classroom_ai_settings'
    user_id=Column(String(36),ForeignKey('users.id'),primary_key=True)
    encrypted_key=Column(Text,nullable=False)
    model=Column(String(100),nullable=False)
    window_started=Column(DateTime,default=datetime.datetime.utcnow,nullable=False)
    requests=Column(Integer,default=0,nullable=False)


class ClassroomPublicSnapshot(Base):
    __tablename__='classroom_public_snapshots'
    id=Column(String(36),primary_key=True)
    token_hash=Column(String(64),nullable=False,unique=True,index=True)
    board_id=Column(String(36),ForeignKey('classroom_boards.id'),nullable=False,index=True)
    owner_id=Column(String(36),ForeignKey('users.id'),nullable=False)
    title=Column(String(200),nullable=False)
    scene=Column(Text,nullable=False)
    created_at=Column(DateTime,default=datetime.datetime.utcnow,nullable=False)
    expires_at=Column(DateTime,nullable=False)
    revoked=Column(Boolean,default=False,nullable=False)


class BatchClassPlan(Base):
    __tablename__='batch_class_plans'
    session_id=Column(String(36),ForeignKey('organization_sessions.id'),primary_key=True)
    agenda=Column(Text,nullable=False,default='')
    objectives=Column(Text,nullable=False,default='')


class LearningAISetting(Base):
    __tablename__='learning_ai_settings'
    user_id=Column(String(36),ForeignKey('users.id'),primary_key=True)
    encrypted_key=Column(Text,nullable=False)
    model=Column(String(100),nullable=False)
    window_started=Column(DateTime,default=datetime.datetime.utcnow,nullable=False)
    requests=Column(Integer,default=0,nullable=False)

class StudentWorkBoardPosition(Base):
    __tablename__='student_work_board_positions'
    user_id=Column(String(36),ForeignKey('users.id'),primary_key=True)
    assignment_id=Column(String(36),ForeignKey('v6_work_assignments.id'),primary_key=True)
    status=Column(String(24),nullable=False,default='todo')
    note=Column(Text,nullable=False,default='')
    revision=Column(Integer,nullable=False,default=1)
    updated_at=Column(DateTime,default=datetime.datetime.utcnow,nullable=False)

class BatchLecturePlan(Base):
    __tablename__='batch_lecture_plans'
    id=Column(String(36),primary_key=True)
    batch_id=Column(String(36),ForeignKey('organization_batches.id'),nullable=False,index=True)
    number=Column(Integer,nullable=False)
    title=Column(String(250),nullable=False)
    status=Column(String(20),nullable=False,default='upcoming')
    taught_on=Column(String(10),nullable=True)
    notes=Column(Text,nullable=False,default='')
    revision=Column(Integer,nullable=False,default=1)
    updated_at=Column(DateTime,default=datetime.datetime.utcnow,nullable=False)
    updated_by=Column(String(36),ForeignKey('users.id'),nullable=False)
    __table_args__=(Index('uq_batch_lecture_number','batch_id','number',unique=True),)

class ClassContentSelection(Base):
    __tablename__='class_content_selections'
    session_id=Column(String(36),ForeignKey('organization_sessions.id'),primary_key=True)
    selection=Column(Text,nullable=False,default='{}')

class BatchTeachingPlan(Base):
    __tablename__='batch_teaching_plans'
    batch_id=Column(String(36),ForeignKey('organization_batches.id'),primary_key=True)
    completed=Column(Text,nullable=False,default='{}')
    weekdays=Column(Text,nullable=False,default='[0,1,2,3,4,5,6]')
    meeting_details=Column(String(1000),nullable=False,default='')
    revision=Column(Integer,nullable=False,default=1)
    updated_by=Column(String(36),ForeignKey('users.id'),nullable=False)

class AITeachingPlan(Base):
    __tablename__='ai_teaching_plans'
    id=Column(String(36),primary_key=True)
    organization_id=Column(String(36),ForeignKey('organizations.id'),nullable=False,index=True)
    batch_id=Column(String(36),ForeignKey('organization_batches.id'),nullable=False,index=True)
    owner_id=Column(String(36),ForeignKey('users.id'),nullable=False,index=True)
    payload=Column(Text,nullable=False)
    context=Column(Text,nullable=False)
    revision=Column(Integer,nullable=False,default=1)
    state=Column(String(20),nullable=False,default='draft')
    validated_preview=Column(Text,nullable=False,default='{}')
    published_records=Column(Text,nullable=False,default='{}')
    created_at=Column(DateTime,default=datetime.datetime.utcnow,nullable=False)
    updated_at=Column(DateTime,default=datetime.datetime.utcnow,nullable=False)

class AITeachingPlanRevision(Base):
    __tablename__='ai_teaching_plan_revisions'
    id=Column(String(36),primary_key=True)
    plan_id=Column(String(36),ForeignKey('ai_teaching_plans.id'),nullable=False,index=True)
    revision=Column(Integer,nullable=False)
    payload=Column(Text,nullable=False)
    context=Column(Text,nullable=False)
    actor_id=Column(String(36),ForeignKey('users.id'),nullable=False)
    created_at=Column(DateTime,default=datetime.datetime.utcnow,nullable=False)
    __table_args__=(Index('uq_ai_teaching_plan_revision','plan_id','revision',unique=True),)

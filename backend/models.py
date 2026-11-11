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

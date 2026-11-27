from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel,Field

class Token(BaseModel):
    access_token: str
    token_type: str
    user_id: str
    role: str
    name: str

class LoginRequest(BaseModel):
    email: str = Field(max_length=254)
    password: str = Field(max_length=1024)

class RegisterRequest(BaseModel):
    referral_code: str
    name: str
    email: str
    password: Optional[str] = ""
    phone: Optional[str] = None
    department: Optional[str] = None
    college: Optional[str] = None

class StudentProgressUpdate(BaseModel):
    study_minutes: Optional[int] = None
    completed_task_id: Optional[str] = None
    completed_lesson_id: Optional[str] = None
    xp_add: Optional[int] = None

class UserBase(BaseModel):
    email: str
    name: str
    role: str = "student"
    avatar: Optional[str] = None
    bio: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: str
    xp: int
    streak: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

# Courses
class LessonCreate(BaseModel):
    title: str
    type: str = "video"
    duration: Optional[str] = None
    resource_url: Optional[str] = None
    order: int = 1

class ModuleCreate(BaseModel):
    title: str
    order: int = 1
    lessons: List[LessonCreate] = []

class CourseCreate(BaseModel):
    title: str
    description: str
    category: str = "DevOps"
    level: str = "beginner"
    duration: str = "40 hours"

# Assignments
class AssignmentCreate(BaseModel):
    title: str
    description: str
    instructions: Optional[str] = None
    course_id: str
    deadline: datetime
    max_marks: int = 100
    difficulty: str = "medium"
    evaluation_criteria: Optional[str] = None

class SubmissionCreate(BaseModel):
    assignment_id: str
    github_url: Optional[str] = None
    comments: Optional[str] = None

class GradeSubmission(BaseModel):
    marks: float
    feedback: Optional[str] = None

# Tasks
class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = None
    priority: str = "medium"
    due_date: Optional[datetime] = None
    status: str = "todo"

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    completion_percentage: Optional[float] = None

# Blog
class BlogCreate(BaseModel):
    title: str
    excerpt: str
    content: str
    category: str
    tags: List[str] = []

class BlogCommentCreate(BaseModel):
    content: str

# Projects
class ProjectCreate(BaseModel):
    title: str
    description: str
    github_url: Optional[str] = None
    tech_stack: Optional[str] = None
    student_id: Optional[str] = None

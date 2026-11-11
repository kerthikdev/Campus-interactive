# LearnHub – All-in-One Learning & Productivity Platform

**LearnHub** is a modern, production-grade SaaS web application unifying Learning Management (LMS), assignment submission & grading, individual & team Kanban task management, technical knowledge hub with code highlighting, practical project tracking, centralized scheduling, performance analytics, and gamification streaks.

---

## 🌟 Key Features

### 1. Role-Based Dashboards & Access
- **Student Dashboard:** Enrolled courses, pending assignments, upcoming deadlines, weekly study hours chart, learning streaks, and XP points.
- **Trainer Dashboard:** Student cohort tracking, assignment submission rates, average marks, review queue, and batch progress.
- **Admin Dashboard:** Total user directory, trainer/student metrics, platform engagement analytics, and user status management (activate/suspend).
- **Instant Role Switcher:** Switch between Student, Trainer, and Admin roles directly from the user menu in the top bar.

### 2. Assignment Management System
- Complete lifecycle: `Draft` ➔ `Published` ➔ `In Progress` ➔ `Submitted` ➔ `Under Review` ➔ `Completed` / `Overdue`.
- GitHub repository link submission, markdown notes, and file attachments.
- Trainer grading modal with numeric score input and qualitative feedback.

### 3. Task Management & Kanban Board
- Interactive drag-and-drop / status toggling across **To Do**, **In Progress**, **Review**, and **Completed**.
- Priority management: **Low**, **Medium**, **High**, and **Urgent**.
- Checklists, subtasks, due dates, and completion percentage calculation.
- Dual view toggle: Kanban board and List view.

### 4. Technical Blog & Knowledge Hub
- Articles across 12 DevOps/Cloud categories: Docker, Kubernetes, AWS, Linux, Terraform, CI/CD, Python, etc.
- Syntax-highlighted code blocks with a one-click **Copy Code** button.
- Likes, reading time indicators, bookmarking, and interactive discussion comments.

### 5. Course & Curriculum Management
- Multi-module course breakdown with lessons categorized by **Video**, **PDF**, **Exercise**, and **Quiz**.
- Real-time progress tracking with circular completion rings and lesson checkboxes.
- Free enrollment workflows and lesson access control.

### 6. Practical Project Tracking
- Real-world milestone breakdown with GitHub repository integration.
- Progress bars and trainer review notes.

### 7. Centralized Calendar & Scheduling
- Color-coded event categories (Assignments, Courses, Milestones, Announcements).
- Monthly view with interactive date cell selection and upcoming deadline side panel.

### 8. Analytics & Gamification
- Interactive charts powered by **Recharts**: Area charts, Bar charts, Donut charts.
- Study hours tracking, skill proficiency progress, XP points, and milestone badges.

---

## 🏗️ Technical Architecture

### Frontend
- **Framework:** React 18 with TypeScript
- **Styling:** Tailwind CSS with custom Indigo theme
- **Icons:** Lucide React
- **Charts:** Recharts
- **Router:** React Router v6
- **Build Tool:** Vite 6

### Backend
- **Framework:** Python FastAPI
- **Database:** SQLAlchemy ORM with PostgreSQL & SQLite compatibility
- **Authentication:** JWT tokens with SHA-256 / bcrypt password security
- **Data Validation:** Pydantic v2 schemas
- **Database Migrations:** Full SQL migration script with 23 relational tables

---

## 🚀 Getting Started

### 1. Frontend Setup

```bash
cd learnhub

# Install dependencies (already installed)
npm install

# Start Vite development server
npm run dev
```

Visit **http://localhost:5173** to view the application.

#### Demo Credentials
- **Student:** `sarah@learnhub.dev` (Password: `password`)
- **Trainer:** `mark@learnhub.dev` (Password: `password`)
- **Admin:** `admin@learnhub.dev` (Password: `password`)
*(Or click any of the "Quick Demo Login" buttons on the login screen)*

---

### 2. Backend Setup (FastAPI & Database)

```bash
cd learnhub/backend

# Activate the virtual environment
source venv/bin/activate

# Seed demo data (already seeded to learnhub.db)
python seed.py

# Launch FastAPI server with Uvicorn
uvicorn main:app --reload --port 8000
```

The interactive Swagger API documentation will be accessible at:
**http://localhost:8000/docs**

---

## 🗄️ Relational Database Schema

The database consists of **23 relational tables** with foreign keys, timestamps, indexes, and cascades:
1. `roles` (admin, trainer, student)
2. `users`
3. `courses`
4. `course_enrollments`
5. `modules`
6. `lessons`
7. `assignments`
8. `assignment_attachments`
9. `submissions`
10. `grades`
11. `feedback`
12. `tasks`
13. `subtasks`
14. `blogs`
15. `blog_categories`
16. `blog_bookmarks`
17. `blog_comments`
18. `projects`
19. `project_milestones`
20. `notifications`
21. `calendar_events`
22. `achievements`
23. `user_activity`

The production PostgreSQL migration script is available in:
[`backend/migrations.sql`](file:///Users/kerthik/Downloads/Playground/learnhub/backend/migrations.sql)


# oriviancampus

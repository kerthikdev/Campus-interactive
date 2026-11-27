Batch-first workflow: see [BATCH_WORKFLOWS.md](BATCH_WORKFLOWS.md) for current student admission, teaching assignments, class scheduling and attendance rules.

Current local release: **V6**. See [the shared work workspace, validation and release boundaries](VERSION6.md). Run `npm run test:v6` for the repeatable build, UI, catalog and two-backend verification report.


The learning library now has **five main courses**: DevOps, Cloud, System Design, SRE and AI. The existing 20 tracks belong to DevOps. [Course hierarchy and preservation details](COURSE_STRUCTURE.md). The [DevOps certification guide](CERTIFICATION_GUIDE.md) adds official exam options and syllabus links for all 20 tracks.

# LearnHub – All-in-One Learning & Productivity Platform

**LearnHub** is a modern, production-grade SaaS web application unifying Learning Management (LMS), assignment submission & grading, individual & team Kanban task management, technical knowledge hub with code highlighting, practical project tracking, centralized scheduling, performance analytics, and gamification streaks.

---

## 🌟 Key Features

### 1. Role-Based Dashboards & Access
- **Student Dashboard:** Enrolled courses, pending assignments, upcoming deadlines, weekly study hours chart, learning streaks, and XP points.
- **Trainer Dashboard:** Student cohort tracking, assignment submission rates, average marks, review queue, and batch progress.
- **Admin Dashboard:** Total user directory, trainer/student metrics, platform engagement analytics, and user status management (activate/suspend).
- **Scoped V3 access:** Admins supervise their trainers and cohorts; trainers supervise only their assigned students.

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

#### Version 3 access

Admin accounts are provisioned by OrivianCampus. Admins issue trainer/expert referral codes; trainers issue student referral codes. Public signup requires a single-use code issued for the same email. There are no public admin registrations or role-switch shortcuts.

See [Version 3 setup](VERSION3.md) for first-admin provisioning, referrals, legacy account linking and validation.

---

### 2. Backend Setup (FastAPI & Database)

For the configured existing/recovered local workspace, start from the project root with `python3 scripts/run-local-api.py`. It reads the private workspace profile and refuses to create an empty replacement if the selected database is missing. Use this command for local restarts; a bare Uvicorn launch below uses `backend/learnhub.db` unless `DATABASE_URL` is explicitly set.

```bash
cd learnhub/backend

# Activate the virtual environment
source venv/bin/activate

# Provision a campus admin first; see VERSION3.md.
# Startup creates roles and additive V3 tables without seeding demo accounts.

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

## Personal student SSH connections

Each signed-in account enters its own host (or `username@host`) and uploads/pastes its own unencrypted PEM/OpenSSH private key in the terminal connection form. The key is never returned by the API or stored in browser localStorage. Configuration and key files are stored in separate account directories with permissions 0700/0600. The old shared `ssh_config.json`, `remote_ubuntu.pem` and MongoDB `default` credential record are not used or assigned to any student.

Students must sign in with their stored password; browser-only demo sessions no longer authenticate SSH requests. Existing password hashes are verified and upgraded at successful login. New accounts need a password of at least eight characters. Set a unique random `SECRET_KEY` in the backend environment for persistent sessions across restarts/workers. Without it each process uses a random key.

For hosted deployments, set `SSH_CREDENTIALS_DIR` to a private persistent volume used by the backend. Every HTTP and WebSocket SSH operation authenticates the student; terminal IDs cannot be polled, written or closed by another account. SSH agent identities and shared connection multiplexing are disabled. Forgetting credentials removes only that account's files and HTTP terminal sessions.

Isolation tests use temporary credentials, SQLite and mocked SSH connections, with no real server access:
```sh
PYTHONPYCACHEPREFIX=/tmp/learnhub-python-cache backend/venv/bin/python -m unittest discover -s backend/tests
SSH_TEST_BACKEND="$PWD/appsail" PYTHONPYCACHEPREFIX=/tmp/learnhub-python-cache backend/venv/bin/python -m unittest discover -s backend/tests
```

## Platform Management Portal

The V3 owner control center is separate from organization administration. Start at `/management/login`; first enrollment requires an authenticator app. See [Management Portal foundation](MANAGEMENT_PORTAL.md) for customer onboarding, commercial records, permissions, security setup and the boundaries of this release.

## Organization Admin Portal

Organization administrators now use `/admin/dashboard`, separate from platform Management and the trainer/student learning workspace. See [Admin Portal core release](ADMIN_PORTAL.md) for organization onboarding, people, batches, sessions, attendance, permissions and release boundaries.


### Learning workspace and personal API chat

Open a track lesson and choose **Three panels** for equal-width Content, Terminal and Learning chat columns on desktop (1,100 px and wider). Smaller screens use tabs without unmounting the lesson or terminal. Read-only and Content + terminal modes remain available.

In the chat panel, open **Chat settings**, enter your personal OpenAI API key, then choose **Find my models** to load available text-model candidates and a suggested model. You can also enter a model ID manually. The lookup sends the key only to the Campus backend and OpenAI’s fixed Models API; it does not save credentials or generate a response. Listing access does not establish API credits or Responses API compatibility. Choose the model and save. Type a message and choose **Send message** to receive the answer inside the panel. ChatGPT Plus and API billing are separate. Each student uses their own key; it is encrypted with the installation's existing management encryption key in the additive `learning_ai_settings` table. These settings are separate from trainer classroom/planning credentials. The key is never returned by the API. Disconnect deletes the saved key.

Only the conversation, lesson titles and an optional selected/pasted excerpt are submitted to OpenAI when Send is pressed. Terminal output is never collected. Conversations remain in component memory and clear when leaving the lesson; the API requests `store: false`. Messages render as text, so provider output cannot execute HTML or terminal commands. Requests are limited to five per minute per account, 20 input messages and a bounded payload/response. Production must use HTTPS and retain the installation encryption key with database backups.

The [website Sign in with ChatGPT guide](https://developers.openai.com/siwc/website) covers identity scopes and requires a registered client. Identity sign-in alone does not grant model inference access or access to existing ChatGPT conversations. Personal-plan access for hosted Campus still requires the applicable approved integration; it is not enabled by this API implementation. No Codex OAuth credentials are reused.

Validation: UI and production build checks plus isolated personal-chat tests against both backend copies. Provider responses are mocked; live paid inference requires the student's valid API key, model access and API credits. Restart the API to register routes and create the additive settings table; back up the configured database first.

### Codex like an IDE, inside the third panel

The third panel now defaults to a local Codex client, with personal ChatGPT sign-in, streamed responses, codebase context, model selection, Stop and approval prompts. Each student runs `npm run codex:companion` on their own computer, pairs the panel, then authorizes their account. Read-only is the default; workspace edits are opt-in. See [Codex companion setup](CODEX_COMPANION.md) for installation, another-project configuration, private credential storage and hosted-browser limitations. The assistant panel offers Codex only; use Log out in its header to sign out of Codex.


### Start the complete local app

Run `npm run dev` from the project root. The local launcher validates the saved workspace profile without creating a replacement database, reuses an already healthy Campus API or starts the configured API on port 8000, waits for readiness, and starts Vite on port 5173. If it owns the API process, it restarts unexpected API exits up to three times. Keep this terminal running; Ctrl+C stops the processes it started. An already running API is left running. `npm run dev:frontend` and `npm run dev:api` remain available for deliberate separate-process debugging.

If the login page reports service unavailable, check `/api/health` through port 5173 as well as directly through port 8000. A healthy API with a failing frontend proxy requires restarting Vite. Proxy connection failures now return a JSON 503 with local startup guidance. Custom `VITE_API_PROXY_TARGET` values must identify a healthy Campus API; the launcher refuses to silently substitute a different destination. Production startup is separate.

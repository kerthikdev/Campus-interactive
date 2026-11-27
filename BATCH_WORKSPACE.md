# Trainer batch workspace

The trainer opens **My batches → an assigned batch**. Its name, reference, delivery status and timezone stay visible; navigation, practical-work details and student profiles retain the selected batch. Existing records are reused, with no replacement batches or sample users added to the live database.

## Sections

- **Overview:** next/running class, enrolled learners, delivered classes, pinned lessons marked taught, pending submissions, leave requests, attendance gaps, unconfirmed past classes and private mentoring follow-ups. Counts use actual batch records. Work-request failures/loading are distinct from zero records. The teaching checklist does not complete student lessons.
- **Teaching:** searchable classes with Upcoming/running, Awaiting confirmation, Held, Canceled and full-history filters; agenda/calendar views; syllabus plans and private preparation resources. Agenda pages contain at most 20 occurrences. Class deep links select the relevant history page.
- **Students:** searchable current enrollments, enrollment history and missing-attendance views, 20 students per page, profile and authorized follow-up actions. Student work/review links open that same batch's review section.
- **Work:** separate assignments, tasks, projects and submission reviews. Each activity section fixes its type, limits the available tools and starts new activities with the selected batch as their audience. Project milestones/teams and templates remain available. Template choices respect activity type. Old work links are checked against both batch and activity type before detail/editor content is rendered.
- **Updates:** private announcement drafts, published batch announcements and learning posts. Search and publication filters distinguish drafts from shared messages. The audience is stated next to each announcement.
- **Support:** pending/all/approved/rejected leave requests and private student mentoring plans. Leave decisions require an explicit choice and a student-visible reason. A saved follow-up cannot be moved to another student through its edit form.
- **Reports:** current work outcomes alongside authorized roster learning/attendance evidence. Missing attendance is never converted into an absence. Work completion and lesson completion remain separate.

Curriculum/class creation links open the appropriate activity section inside the batch, with the selected topic/class and starter draft intact. New task/project/assignment drafts have separate local storage keys per account, organization and batch; matching older drafts can still be recovered. Existing work-item storage keys are retained. Private draft saves do not publish activity to students.

Trainers see only controls matching their responsibilities. Closed batches do not offer new class/work creation. Reviewer-only users do not receive deadline-extension/reviewer-assignment controls requiring work creation authority. Backend permission checks remain authoritative. Editing private teaching notes does not change student progress.

## Validation

Production build, 132 UI checks and 6 course-catalog checks passed. Added checks cover batch navigation/context resets, pinned teaching counts, pending requests, current/historical class filters, draft-type isolation, work-detail scope, embedded activity headings and roster pagination.

A disposable API/database and browser fixture verified the new overview, classes, syllabus-to-task starter, separate assignment/task/project lists, scoped task editor, student profile-to-review navigation, private follow-up labels, announcement audience labels and explicit leave-decision choice. A signed-in test student received exactly three published recipient activities (assignment, task, project); private teaching notes were excluded. No test accounts, publications, enrollments or teaching assignments were added to the live campus database. The browser window became unavailable before the final audience-step check, which is not recorded as a completed browser check.

After the user confirmed the name, trainer and delivery dates, a new live batch **DevOps – November 2026** (`DEVOPS-NOV26`) was created under LiveWire for **17 November 2026–31 January 2027**, Asia/Kolkata. Kerthik is its lead trainer. It pins all 20 DevOps tracks (92 modules, 270 lessons), uses live-online delivery and a configurable capacity of 30, and opens student enrollment with a saved join code. Existing trainer assignments and student enrollments were preserved. Class occurrences were not invented; trainers can schedule them from the batch. A private SQLite backup was made before creation.

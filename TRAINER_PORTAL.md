Latest batch workflow: [Trainer batch workspace](BATCH_WORKSPACE.md).

# Trainer workspace usability update

The trainer workspace keeps organization, role and selected batch visible. Daily navigation separates teaching work from preparation resources. Batch pages have in-content Overview, Students, Classes, Lesson plans, Work and Reviews controls, with permission-filtered additional tools. Current and past batches are searchable separately. Class links select the actual occurrence. Switching or clearing a batch removes previous item, learner, class and board identifiers.

The teaching overview prioritizes upcoming/running classes, pending V6 reviews and attendance follow-ups. Creation links respect batch permissions and closed delivery states. Primary actions use the same subdued blue in light and dark themes. The floating practice terminal appears in curriculum preparation and library reading, leaving daily teaching controls unobstructed. The dedicated practice page remains available.

Trainer API resources share one in-memory cache per account and organization. Identical requests are deduplicated; navigation reuses results for up to 30 seconds. Same-resource refresh retains content, while scope changes and failed access hide old records. Active resources refresh on focus and every minute while visible. Batch edits invalidate batch/workspace summaries, including in-flight responses. Work lists refresh every 30 seconds while visible and outside editors; templates load when needed. Learner/session directories render 25 records per page.

Assignments open the work list first. Publication filters include drafts, scheduled, published, closed and archived activities. Review filters match review actions; recipient progress filters apply to their own records. Loading, filtered-empty and failed states remain distinct. Open editors retain their state during ordinary refresh.

Validation: production build, 126 UI checks and 6 catalog checks passed. The unchanged invitation/backend workflow release passed 233 integration checks against each Python source tree. Live trainer context, batches and workspace reads returned 200; all 87 persisted tables matched the pre-invitation backup. Browser checks used disposable test accounts and verified trainer sign-in, batch tools, batch switching, light/dark themes and the compact navigation layout. The browser window became unavailable during the last work-list capture; final work-list changes are covered by build/UI checks rather than a claimed final visual pass. No test identities were added to the live database.

Earlier release notes follow.

---

Current batch-first model: [BATCH_WORKFLOWS.md](BATCH_WORKFLOWS.md). Trainer entry is `/trainer/batches`; dated notes below describe earlier workflow iterations.

# Trainer workspace correction · 16 November 2026

The current trainer entry is `/trainer/dashboard`. The trainer keeps one role and one workspace throughout teaching preparation, batch delivery, reviews, terminal practice and account settings. Earlier release notes below describe previous implementations and boundaries; current shared work is documented in VERSION6.md.

- The overview uses actual assigned batches, unique enabled enrolled students, classes in the organization timezone and current V6 submission attempts. Failed/loading requests are distinct from zero records.
- Students and sessions open their actual scoped directories. Reviews open the V6 review queue. Reports separate current work outcomes from pinned learning and recorded attendance. Batch reports and student profiles link to the same current work records.
- Generic learning bookmarks redirect into `/trainer/library`. Library, roadmap, certification, support, account and practice links stay within the trainer shell. There is no student/trainer role switch.
- The course reader has an explicit **Teaching preview**: full curriculum and named subparts, independent preview position, no learner checkpoints, lesson completion, personal lesson rewriting or student exam actions. Trainer activity does not contribute to student study time. Student reading controls are preserved.
- Preparation previews show current platform content. Batch plans and required-learning reports retain pinned curriculum requirements; the distinction is stated beside the reader.
- The header shows the selected teaching batch. Navigation carries that context; switching batches removes previous assignment, student, session and builder IDs. Organization selection persists per account and is validated against the server. The batch chooser can resume the last still-authorized batch.
- Invitations begin from an assigned open batch. The trainer invitation form requires a batch, checks eligibility again on acceptance and guards duplicate submits. No email is automatically sent.
- Student-profile work summaries are restricted to the current organization, assigned batch and relevant learner/team. They contain status and review links, excluding evidence and private reviewer notes. Backend permission checks remain authoritative.

Validation: production build; 89 UI checks; 6 course-catalog checks; backend integration checks against both local and hosted source trees, including publication → student submission → review → student-profile status, private-note exclusion and unauthorized-role/batch denial. Test accounts and records use disposable databases. Native browser verification was interrupted by concurrent browser activity and a screen-capture error; it was not counted as a passed visual check.

---

> Current connected workflow: see [VERSION4.md](VERSION4.md). Earlier release notes below are retained for history.

# V3 Trainer Portal — teaching workflow release

Entry: `/trainer/dashboard`. Trainer sign-in continues through `/login` with the trainer / expert account issued by the organization. `/dashboard` redirects trainers into their teaching workspace; students and organization admins do not gain trainer permissions. No demo accounts or common credentials are created.

## Daily workflow

1. An organization admin creates a batch, assigns its lead trainer, enrolls students and schedules sessions.
2. The trainer opens **My batches → Batch details**, the central teaching workspace.
3. **Curriculum** shows the batch’s pinned requirements/version. Each lesson opens the current platform reader and a private preparation plan: objective, prerequisites, explanation, demonstration, guided and independent practice, troubleshooting, expected evidence and wrap-up questions.
4. **Delivery status** records taught material independently of student completion. Student progress is never written by a trainer action.
5. **Sessions** show timezone, location/HTTPS meeting link and current delivery status. Trainers complete their own held sessions after the scheduled end. Scheduling, cancellation, enrollment and reassignment stay with the admin.
6. **Attendance** records eligible students after a completed session. Every save uses the session revision and a reason. Present/late count as attended; excused and unknown are excluded. Enrollment and withdrawal dates constrain eligibility. Historical sessions assigned to a different trainer are read-only.
7. **Assessments** supports manually evaluated written/quiz evidence, immutable repository submissions, BYO lab evidence and project submissions. Trainers set objectives, instructions, timezone-aware dates, attempts, late policy, passing points and a rubric totaling 100. A preview precedes creation; published work appears only to currently enrolled students. Draft → published → closed → archived transitions are explicit.
8. **Submissions & grading** shows attempts, submission time, late state and original evidence/commit. Rubric scores, feedback and private reviewer notes can be saved as a private draft or published. Published feedback excludes private notes in student APIs. Every revision retains its before/after audit and reason; stale saves receive conflicts.
9. **Follow-ups** records private evidence, planned action, due date and outcome. **Announcements** are draft or published to the assigned batch; no external email is sent. **Resources** stores private teaching notes (file upload is not connected).
10. **Reports / Students** shows required-item completion and held-session attendance, rather than inventing a performance score.

Students use **My batch work** (`/learning-work`) for published announcements, instructions, their own attempts and published feedback. A successful submission consumes one attempt. The backend enforces publication, opening/deadline, enrollment and attempt limits. Repository/project evidence requires an HTTPS URL and immutable commit; no repository code or student evidence executes on the server.

## Scope and preservation

- Every trainer request validates an enabled identity, role, organization membership and current lead-trainer batch assignment.
- No batch creation, student enrollment, trainer replacement, organization billing, financial data or account-secret access is exposed through this API.
- Reassignment removes the former trainer’s batch API access immediately. Teaching, attendance, assessment and submission records stay with the batch. Replacement trainers can grade existing batch submissions; former trainers’ private plans/follow-ups/resources are not returned to them.
- Preparation notes are private to their author. Shared delivery/announcement history remains readable in its assigned batch. Private author records may be edited by their author while they remain assigned; shared delivery status can be maintained by the current lead trainer.
- New preparation/delivery records are unique per author, batch and lesson. Record updates and evaluations require revisions. Submission attempts are serialized per assessment and constrained by a unique index.
- The backend catalog pins requirement metadata and fingerprints; current platform content is still served by the learning reader. This release does not claim archived course-body delivery or curriculum authoring.
- Trainer records live in new database tables. Existing identity, organization, course, personal progress, referral, assessment and project tables are retained. Hosted AppSail sources mirror local backend changes.

## Implemented release boundary

This is the first teaching workflow release from the supplied specification. Navigation exposes working batch, curriculum, session, attendance, evidence submission, rubric grading, private follow-up, announcement, private resource and report workflows.

Deferred: automatic quiz marking/proctoring, per-learner deadline extensions, file upload/scanning and resource publication, threaded discussions/attachments/moderation, external notifications or scheduled announcements, private student messaging, multi-trainer/reviewer delegation, attendance drafts/locking/correction requests and bulk preview, recurring schedules, project milestone histories/team contributions, versioned course authoring, tracked support tickets, advanced analytics/exports, trainer MFA enrollment and active-session management. Support opens an email draft and personal settings reuse the existing profile.

Managed cloud lab provisioning/reset/runtime/credit metering is not implemented. Practical/project assessments use the learner’s separately configured environment and submitted evidence. The interface labels this limitation; no simulated usage or fabricated lab outcomes appear.

## Validation

Use the existing frontend build/UI/catalog checks and `python -m unittest discover -s backend/tests` under the backend virtualenv. Integration tests use temporary SQLite databases and synthetic identities only. `SSH_TEST_BACKEND="$PWD/appsail"` runs the same tests against the hosted source copy.

## Trainer workflow correction release

The trainer review introduced these enforced rules:

- Students retain their own submitted work and published feedback as read-only history after enrollment completion/withdrawal or assessment archival. They do not receive new work or announcements through an ended enrollment.
- Published grades cannot be silently withdrawn into drafts. Corrections remain published and require an audit reason. Private reviewer notes are returned only to their reviewer.
- Draft assessments can be edited with revision checks; published requirements remain immutable. A stable request key prevents duplicate assessment releases after a retried save. Invalid dates, duplicate rubric criteria and invalid totals are rejected before preview and on the server.
- Canceled sessions cannot be marked delivered. Closed batches reject new assessments, releases and submissions. Submission availability is calculated by the server and displayed with a reason.
- Lesson/student bindings on saved records cannot change. A current lead trainer can maintain shared delivery status after reassignment, while prior authors’ draft announcements and private preparation/support records remain private. Only the latest delivery state is counted per lesson.
- Follow-up resolution requires a planned action and outcome. Membership revocation is checked independently for each organization, including restored memberships under an older token.
- Students, sessions, courses, review queues and reports now show their actual scoped records. Search/filter empty states and links to the selected learner/session/review context are explicit. Dashboard recommendations follow real pending work.

No destructive data migration is required; these changes use the existing trainer tables. Earlier release-boundary text about removing archived work or withholding all history after withdrawal is superseded by the read-only history rules above.

## Complete learning-library access

All enabled trainer memberships now receive the full 20-track platform curriculum at `/trainer/courses`, including every existing module and lesson. This access does not depend on having a batch assignment. The catalog comes from the same generated source as the learning library; course and lesson links open that existing content rather than a copied curriculum. Course cards show only the trainer’s own associated teaching batches. Batch requirements, lesson preparation, delivery status, student progress and grading retain their existing batch-specific authorization and pinned version.


## Batch-first teaching controls (current)

The trainer landing page now asks for an assigned batch first. The batch menu contains student profiles and invitations, pinned curriculum and lesson plans, classes and attendance, assignments/projects, grading, practical tasks and verification, blogs, leave decisions, mentoring follow-ups, announcements, resources and reports. Switching batches retains the selected section. All teaching mutations require a current enabled organization membership and current batch assignment.

Trainers can schedule, reschedule and cancel their own scheduled classes with overlap and batch-date checks. This supersedes the earlier admin-only scheduling limitation; organization admins still assign and transfer trainers. Canceled classes cannot become delivered history.

Practical tasks have private editable drafts, audience selection, publication and archival. Students save progress or submit evidence; trainers verify work or request revisions with feedback. Verified evidence is locked until a trainer requests a revision. These records do not silently complete curriculum lessons or replace graded assignments.

Students open a batch workspace from their dashboard to read published posts, submit task evidence and request leave. Pending leave may be withdrawn by its author. The current trainer approves or rejects pending requests. Approved leave excuses fully covered completed sessions, including sessions completed later, while preserving present/late records. Leave cannot be overwritten as absent or not recorded. Partial overlaps require an attendance decision rather than automatic excusal.

Student profiles expose learning progress, participation, assessments, task evidence and leave history only within the selected batch. Passwords, private keys, unrelated enrollments and other reviewers’ private notes are excluded. Historical records remain intact. No outbound email or messaging is sent automatically.

Validation: `backend/tests/test_batch_control.py` exercises task publication/editing, evidence verification, optimistic concurrency, selected audiences, batch authorization, scoped profiles, blog visibility, class conflicts/rescheduling/cancellation and leave-to-attendance handoff. Both backend deployment copies contain the same routes and additive tables.

## Trainer AI drafting

The [trainer syllabus assistant](TRAINER_AI_PLANNING.md) connects the batch curriculum to editable class agendas and assignment/task/project drafts. Choose a track, module and lesson before the title. Generation is trainer-only; real scheduling and publication still require explicit review and saving through the existing workflows.

## Lecture planner

Open My batches → a batch → Classes & attendance. The lecture planner records numbered lecture titles as Upcoming or Completed, with optional dates and notes. An editable starter plan covers Introduction to DevOps, Introduction to Linux, filesystem/commands, users/groups, permissions/ownership, and processes/services. Review and explicitly save the first six as completed; the application does not guess dates or save suggestions automatically. Add lecture 7 onward as Upcoming and mark them complete after delivery.

Planner records are shared within the authorized batch teaching team. Reading requires current batch access; changes require lesson preparation permission and an open batch. Duplicate lecture numbers and stale revisions produce conflicts. Bulk starter creation is atomic. Completed lecture dates cannot be in the future in the batch timezone. These records do not create calendar occurrences or change student attendance, marks, submissions or syllabus completion. Use the schedule board beneath the planner for timed classes and attendance.

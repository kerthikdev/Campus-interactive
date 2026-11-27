# OrivianCampus V6 — shared assignments, tasks and projects

V6 connects trainer delivery and student evidence through one batch-scoped workspace at `/trainer/work` and `/work`. Existing curriculum, accounts, referrals, batches and V5 work remain intact. No real credentials are reset. Local activation adds V6 tables and imports existing batch assessments/tasks once, retaining their source records.

## Daily workflow

Trainers choose authorized batches, create a task, assignment or project, and use seven short builder steps: basics, instructions, audience, submission, evaluation, schedule and preview. Draft changes save to the server with revision checks; local recovery is separate from publication. Objectives, deliverables, acceptance criteria and optional improvements have distinct places. Templates can reuse a complete activity or its rubric.

Whole batches, explicitly selected students or project teams can receive work. Late-join delivery is an explicit policy. Scheduled publication, due time, grace period, cutoff, extensions, reviewer allocation, review targets and prerequisites are checked on the server. Published edits produce numbered requirements with a reason; submitted attempts keep their original instructions and rubric. Published recipients cannot silently disappear through a later edit.

Students can save an unsubmitted evidence draft, add the configured text, files, repository/commit, deployment/video links and deliverable checklist, preview it, then receive a unique immutable attempt receipt. Retrying an uncertain submission with the same request key returns the original receipt. Submission, review, requested changes and completion are separate states. A requested revision has explicit permission and a deadline; later attempts preserve all earlier evidence.

The trainer queue opens the submitted attempt history directly. Reviewing claims an attempt, checks the frozen rubric, separates draft evaluation from published feedback, records unmet conditions, and permits revision when appropriate. Required pass conditions remain required even with a high score. Latest, highest and explicitly selected final-result policies are supported. Published review edits require a reason and retain an audit trail. Private reviewer notes, staff moderation and other team members’ individual feedback are excluded from student responses. A pending staff moderation request blocks publication until resolved by the batch lead.

Projects support teams, membership history, responsibilities and frozen participant snapshots, milestone dependencies and gates, blockers, demonstrations, per-member contributions/reflections, and an optional weighted individual score. Questions can be activity-wide, private, submission-specific or staff-only. Batch reports and CSV exports distinguish completion, lateness and review turnaround, and keep criterion results attached to their own activity/version.

## Automation and permissions

An application lifecycle worker checks releases and deduplicated in-app reminders every 30 seconds. A standalone `backend/work_automation.py` command can run a one-off sweep or a worker. Reads and writes enforce current organization/batch membership, enrollment and reviewer access. Batch transfers do not leave the former lead with unrestricted review access. Concurrent edits return a conflict instead of silently overwriting newer work. A new batch lead can explicitly take over retained work with an audited reason.

Artifacts are stored privately with controlled downloads, size/extension limits and SHA-256 evidence checks. Missing or changed stored evidence prevents final submission. Student code is never executed by the portal. Automatic ungraded-task completion checks the configured evidence structure only; it does not certify command correctness or a live lab.

Legacy V5 imports preserve assessments, current task evidence and available attempts/evaluations. Unpublished archived drafts remain private. Missing historical versions of formerly mutable task evidence are not invented. The V6 interface is the shared workflow; older API routes remain for compatibility and are not a bidirectional synchronization service for external legacy writers.

## Verification

`npm run test:v6` builds the frontend, runs UI checks and catalog checks, and executes the complete backend workflow/permission suite against both `backend` and `appsail`. Sanitized route coverage and logs are written to `tmp/v6-validation/`; they contain method/path/status, not credentials or request bodies.

The current suite contains 118 backend tests per deployment copy, 78 UI checks and 4 catalog checks. V6 tests cover publication/drafts, recipients and late joining, team snapshots, prerequisite/milestone gates, immutable retries, extensions/revisions, grades and final-result policy, weighted individual outcomes, authorization/private-note isolation, transfer ownership, moderation, malformed templates, archived legacy privacy and storage-failure rejection. Existing management → admin → trainer → student workflows remain in the regression suite. Sanitized API coverage exercised 151 of 172 HTTP methods, with successful responses on 139; rejected requests and unexercised legacy methods remain visible in the report.

Browser acceptance uses a separate temporary database on ports 5175/8002. It exercises the builder, multiline draft saves, publication, student delivery, preview/receipt, requested changes, a second immutable attempt and a published 91% pass visible to the student. Both attempts and their original feedback remain visible, and review navigation survives refresh. No test users were created in the main local database. Automated and browser checks are complementary; neither claims exhaustive coverage of every browser, button or deployment condition.

## Release boundaries

This is a local application release. External email, malware scanning, repository-provider verification and sandboxed code/lab grading providers are not configured. In-app updates work; no external delivery or code evaluation is simulated. Reminder preferences and storage-wide quotas/retention cleanup remain follow-up work. The frontend still reports a large initial bundle.

Production launch needs the chosen HTTPS host/reverse proxy, persistent secrets and artifact storage, a production database migration/backup/restore plan, provider configuration, monitoring, load testing at the intended scale and broader device/accessibility checks. The V5 deployment boundaries, including browser token storage, still apply. See `VERSION5.md` for the earlier reliability work.

## Current local run

The local API runs on `127.0.0.1:8000` and Vite on `127.0.0.1:5173`. The existing LiveWire data resides in `appsail/learnhub.db`; the API uses the backend virtual environment and source with that explicit database path. A private SQLite backup was taken before activation. The two assessments and one task remain in their original tables and have exactly three V6 migration markers. There are no enrolled students in the current batch yet, so zero current V6 recipient assignments is expected; imported published work has an explicit late-join policy for future accepted enrollments.

To restart this same local API from the repository root, use:

```sh
DATABASE_URL="sqlite:///$PWD/appsail/learnhub.db" backend/venv/bin/uvicorn main:app --app-dir backend --host 127.0.0.1 --port 8000
```

Start the frontend in another terminal with `npm run dev -- --host 127.0.0.1 --port 5173`. Do not use the bundled AppSail vendor dependency directories as a local Python environment; the backend virtual environment supplies native dependencies.

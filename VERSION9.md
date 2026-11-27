# V9 — One trainer teaching workspace

Status: **Approved by the user on 21 Nov 2026.** The first build target is implemented and verified locally. Extended by the attached AI Teaching Assistant requirements; see tasks/plan.md and tasks/todo.md. This is not a production deployment.

## Objective and scope

Make scheduling a class and preparing an assignment, task or project understandable without learning the platform's internal structure. This is one trainer workflow redesign with four creation variants. Reuse the existing scheduling and versioned-work services, permissions, classroom, student delivery and local Codex companion.

Success means a trainer can enter their batch, choose Create, see one concise form, and understand what will happen before saving. Existing students, sessions, teaching completion, lecture history, work versions, submissions and conversations remain intact.

## What makes the current flow difficult

- Classes & attendance currently stacks NextClassPlanner, LecturePlanner and BatchScheduleBoard. Each presents a different planning model and separate actions.
- The class form asks for curriculum, agenda, resources, recurrence and audit information together. Defaults and calendar planning are split between screens.
- WorkBuilder requires seven navigation steps. The curriculum and batch choices sit in the assistant area while Audience also asks for recipients. Essential information is scattered.
- The work chat can suggest prose but does not apply a complete activity draft. Class planning has a separate structured-response convention.
- Multiple AI launchers compete for attention. Operational explanations dominate otherwise simple forms.

## Design contract

Use the existing Campus navigation, typography, colors, buttons and dialogs. Keep the batch name and timezone visible. Use one page heading and one prominent creation action. Prefer a compact list/calendar over stacked planner cards. Do not add another dashboard layer or a second version of the same records.

Desktop creation layout: form in the main area, one optional AI assistant in a 340–400 px right column. The page uses the remaining viewport height; long forms and the conversation scroll independently. At tablet/mobile widths, AI opens in a labeled drawer with an obvious return to the form. No horizontal page overflow at 320 px. Preserve unsaved form text when opening or closing AI.

### Workspace sketch

```text
Campus navigation │ DevOps-102                 Asia/Kolkata    [ + Create ▾ ]
                  │ Classes   Activities   Reviews
                  │
                  │ Next class
                  │ Log Management · next unfinished chapter
                  │ Fri, 20 Nov · 6–7 PM                  [Plan next class]
                  │
                  │ [Upcoming / History]  [List / Calendar]  [Search]
                  │ Existing classes or activities, with clear status/actions
```

Dates in this sketch are illustrative. The actual view uses the batch calendar and current time.

Create menu: Class, Assignment, Task, Project. Opening it from a batch carries that batch forward; opening from the global teaching area first asks for the batch. Existing direct links still open the matching records/forms.

### Creation sketch

```text
← Teaching workspace     New assignment       Draft status       [Save draft]
DevOps-102 · Linux → Log Management                 [Change content]
───────────────────────────────────────┬───────────────────────────────
Title                                  │ Trainer AI       [Collapse]
Instructions                           │ Existing Codex account/model
What learners submit                   │ [Draft] [Improve] [Review]
Due date             Effort            │ Conversation
Audience: whole batch [Change]         │ Draft preview → Apply
                                       │
▸ Advanced settings                    │
                                       │
[Review & publish]                      │
───────────────────────────────────────┴───────────────────────────────
```

## Class creation

1. The default entry is Plan next class: show the next unfinished syllabus chapter/lesson, the next eligible date and the inherited 6–7 PM time in the batch timezone. A trainer can change content or date directly in this form.
2. Show content, title, date/time and meeting location together. Prefill location from saved batch planning preferences; if missing, show the field and explain that it is required. Never invent a meeting URL.
3. One expandable section holds objectives, agenda and resources. Another holds Repeat and instructor overrides where authorized. Recurrence is off by default.
4. Primary action: Schedule class. Before it, show a compact sentence with topic, date, time, timezone and batch. The server rechecks permissions, curriculum and instructor/batch conflicts. If the slot is taken, preserve the form and offer another eligible slot; do not silently move a trainer-chosen date.
5. Completion checkboxes live in a separate Update taught content drawer, reached from Next class. Whole lessons and guide chapters remain selectable. Saving completion updates the preview; it does not also publish or create a class. This removes the combined Save progress & schedule button and makes the consequence of each action explicit.
6. Teaching-day and 6–7 PM preferences live under Batch schedule settings, outside the daily class form. All currently saved values are retained. Existing future classes are shown as already scheduled rather than duplicated or moved.
7. Past lecture notes remain available under History → Lecture notes. They are not an additional planner above the calendar. Held-class confirmation and attendance remain distinct actions on actual class records.

## Assignments, tasks and projects

Replace the seven-step wizard for new creation with one form. Show title, instructions, required deliverables, due date and effort. The batch audience is inherited and displayed in plain language. Curriculum is one shared selection at the top, not repeated in the assistant.

- Assignment: practical instructions, evidence requirements and a concise evaluation summary. Rubric editing is expandable.
- Task: short instructions and a checklist; retain the configured completion policy and display who confirms completion. Points-based grading is optional.
- Project: instructions, deliverables and a visible editable milestone list. Team selection appears when the trainer chooses team work.

Audience changes, release time, evidence methods, grading, resubmission rules, late policy, prerequisites and attachments remain available in labeled expandable sections. Only relevant settings appear for each type. Do not change existing published requirements simply because settings are hidden.

Save draft never releases work. Review & publish opens an inline review showing recipients, release/due dates in the chosen timezone, evidence, grading/completion rules and project milestones. The final button is Publish now or Schedule release according to the actual release date. Existing versioning, frozen attempts and recipient preview remain authoritative.

Draft status must distinguish locally retained edits, server-saved drafts, save failures and conflicts. If incomplete input cannot yet be saved by the existing server contract, retain it locally and state that clearly. Never claim a server save succeeded when it did not. Navigating away must not silently discard edits.

## AI throughout the form

Use one assistant with the existing local companion, model selection, history and account logout. Do not add API key inputs or new provider configuration.

The form carries the chosen batch, activity type and selected content into suggestions only when the trainer sends a request. Offer Draft this class/activity, Improve selected field, Make practical and Review requirements. Do not transmit unrelated student data or other fields implicitly.

AI replies are proposals. Provide an Apply draft preview with the target fields listed. Validate the response shape, field lengths and selection identity before applying it. Allow applying individual fields. Keep manual edits recoverable when replacing text. Applying a proposal does not schedule, save, publish, edit files or run terminal commands. A disconnected account shows a compact Connect AI action; manual creation remains available.

## Navigation and compatibility

Keep the batch context when moving between Classes, Activities and Reviews. Activities provides Assignment/Task/Project filters and preserves existing item, review and student board state definitions. Do not map a class's Held status to student completion or treat submission as a passing result.

Existing route/query links from curriculum, classroom, work detail and notifications remain valid. They may open the simplified editor, preserving their original batch, content, class and item IDs. Existing advanced drafts must reopen with all their saved settings, including values outside the simplified defaults.

## Acceptance criteria

- A trainer sees one class planning surface; lecture notes and teaching coverage no longer stack above the schedule.
- New class creation has a visible content/title/date/location summary and one unambiguous Schedule class action.
- The batch's 6–7 PM window and saved teaching days are inherited without being re-entered for every class.
- New work uses one form without seven mandatory steps or duplicate batch/curriculum selection.
- Each work type exposes its relevant essentials; advanced values survive save/reopen and editing published work.
- AI can populate reviewed class/activity fields using the existing account connection. It cannot publish or override the selected batch.
- Draft recovery, permission denial, stale revisions, calendar conflicts, empty curriculum and disconnected AI all have usable states without losing edits.
- Keyboard navigation, labeled controls, visible focus, drawer focus return and 320/768/1024/1440 px layouts are verified where browser tooling permits.
- Existing scheduling, assignment versioning, recipients, submissions, attendance and conversation data are preserved.

## Repository boundaries and validation

Frontend owners: `src/pages/trainer/`, `src/components/workflow/`, `src/pages/work/`; focused pure logic under `src/lib/`. Existing contracts: `backend/next_class.py`, `backend/batch_scheduling.py`, `backend/work_v6.py`, with hosted mirrors under `appsail/` if changed. Prefer reusing contracts; no database replacement, new authentication flow, dependency installation or deployment is needed for this redesign.

Keep components focused and use existing Button/FormField/Dialog conventions. Example: `<Button onClick={reviewDraft}>Review & publish</Button>`; scheduling and publishing remain separate server operations.

Validation commands:

```sh
npm run build
npm run test:ui
backend/venv/bin/python -m unittest discover -s backend/tests
SSH_TEST_BACKEND="$PWD/appsail" backend/venv/bin/python -m unittest discover -s backend/tests
python3 scripts/verify_hosted.py
```

Use focused tests during each change, then run the complete relevant checks. Add meaningful tests for hidden-field preservation, draft application, deep links, permission/conflict handling and schedule defaults. Verify actual UI interactions with the available browser tooling; report any visual or live-provider verification limits. No real student records or actual class/work publications are created just to test the redesign.

## Deferred

External calendar synchronization, provider integrations beyond the current companion, automatic AI publication and a general dashboard redesign are outside this V9 simplification.

## Review decision

**Decision: Approved — 21 Nov 2026 (Asia/Kolkata).**

The user approved V9 and authorized its step-by-step implementation with the attached brief. The implementation and its explicit limits are recorded below; existing records and contracts remain in place.

## Implemented first build target — 20 Nov 2026

The attached Teaching Assistant brief extends V9 with a dedicated `/trainer/planner` page. Its actions are Teaching plan, Classes, Task, Assignment and Project. The first combined starter contains two classes, a practice task after each, and one final assignment; the trainer can add/remove/edit records or request a different structured plan from Codex.

One request/context area replaces repeated curriculum and audience selection for this new creation path. Defaults use 18:00 and a 60-minute duration, inheriting the batch's saved teaching weekdays and meeting location. Scheduling preferences remain explicit; natural-language dates in a request do not override these settings. The calendar review is authoritative.

AI generation uses the existing local companion and account. Requests include authorized syllabus excerpts and aggregate learner information, never student names, email addresses or unpublished evaluation guides. JSON proposals pass strict server schema and scope checks before an apply preview. Individual instruction regeneration preserves other fields. The trainer can undo a proposal replacement. Plan drafts, request/context and immutable edit revisions are owner-private in separate additive tables.

Validation resolves actual dates from preferred teaching days, time, blocked dates, assigned instructor coverage and current calendar. Publication requires a validated revision, rechecks the slots, and stops if availability changed. One transaction creates all sessions and work items, preserving class links, relative releases, working time and review targets. A committed plan ID/revision replays the original result after a retry. Private evaluation guides are never copied into student-visible work specs or previews.

Work scheduled to open after a class is delivered by the existing release worker when that time arrives. Class notifications and activity notifications use the existing in-app inbox. External email, managed lab templates and automatic holiday feeds are not configured. The normal student submission receipt, trainer review, requested revision and published feedback system is reused; final grades remain trainer-controlled.

Daily class screens now keep the actual calendar visible; teaching coverage/defaults and lecture notes are disclosures below it. New creation links from the trainer overview, work list and class calendar lead to AI Planner. Existing work edits and legacy deep links still use the advanced editor, preserving all earlier options and draft storage.

### Explicit limits of this increment

- A class reschedule preserves linked work dates. Automatic dependency date propagation is not included; trainers edit the linked activities through the existing versioned work editor.
- AI can help draft instructions, content and evaluation guides. Evidence-aware automatic score proposals and a new grading agent are follow-up work; existing trainer feedback assistance remains available.
- No new team/entitlement policy is invented. The planner's initial audience is currently enrolled individual batch learners; advanced team/evidence/late-join configuration remains in the existing work editor.
- This is an implemented local feature, not a production deployment or an assurance that every provider/account/browser has been verified.


## Verification of this increment

- Frontend production build passed; existing large-chunk warnings remain.
- 174 UI/SSR checks, 9 companion checks and 7 course/catalog checks passed.
- Complete backend suites passed against both source copies: 297 tests each. The latest focused combined-planner tests passed against both copies, including while a catalog build ran concurrently.
- Combined API coverage includes two classes, two tasks and an assignment; scheduled release; student submission; trainer-published evaluation; owner/privacy isolation; stale edits; publication replay; calendar-change rejection; and rollback after a delivery failure.
- The catalog writer previously truncated live JSON files during builds. A concurrent-reader regression reproduced incomplete JSON; sibling-file writes and atomic rename fixed it. This regression is now part of `npm run test:courses`.
- Hosted source closure passed for 39 mirrored files, with private runtime paths excluded. The configured database was backed up before loading the new additive tables; no demo users or publications were inserted into the live workspace.
- Local API and frontend were restarted with `npm run dev:lan`, using the configured database. Browser inspection confirmed the trainer access guard in the available session; that session did not provide a trainer account for visual/interaction verification. No real provider turn was generated during tests. Browser layout, responsive interaction and live Codex acceptance remain manual verification limits.

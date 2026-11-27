# Trainer syllabus assistant

Trainers can draft classes, assignments, tasks and projects from the batch's assigned syllabus. AI never creates a class, publishes work or changes a student record by itself.

## Trainer workflow

1. Open **Trainer → Calendar → Schedule class**, choose a batch if needed, or open **Batch → Syllabus / Classes**.
2. Select **Track → Module → Content / lesson** before the title. Only content assigned to that batch appears. Manual titles and manual planning remain available.
3. Open **Draft with AI**. Connect your own OpenAI API key and a structured-output-capable model if not already configured in Classroom. The saved connection is private to your account and encrypted using the existing server key. Saving settings does not contact the provider.
4. Choose the learner level and optional scenario. Generate a class agenda or practical work. Review the preview and choose **Use this draft** to replace the editable content fields.
5. For classes, confirm the suggested time, agenda, objectives and real meeting details, then save. Calendar and batch schedule show the same occurrence. Enrolled students can read the saved agenda and objectives. Recurrence uses the existing class-series workflow.
6. For work, review instructions, evidence, audience, evaluation and deadlines in the existing builder. Saving a draft remains private. **Publish work / Schedule release** is required before students receive it. A linked class/lesson stays connected in the syllabus planner.

The work builder begins with the teaching batch and named syllabus selectors, before its editable title. AI requires exactly one batch; the existing multi-batch audience workflow remains available for manual work. Work drafts preserve recipients, class links, deadlines, evaluation policies and publication controls. Project stages are placed between the current release and due date and remain editable.

## Grounding and scheduling

The catalog build also produces `backend/teaching_content.json` and its hosted mirror. Each lesson includes its course/module identity, original content and SHA-256 content hash. The server matches the selected lesson against the batch's pinned curriculum and checks the content hash before generation. Missing, stale or mismatched content is rejected; it is never silently replaced by a different lesson. Long lessons use up to 24,000 characters plus their heading outline; the preview indicates when the excerpt is truncated. No student roster, email, profile, grades, batch name or credential is included in the provider context.

AI writes the title, objectives and activity/agenda content. It does not invent dates. The scheduler checks the preferred future time in the batch timezone, then searches 30-minute alternatives over up to 14 days. Suggestions respect batch dates, complete instructor-assignment coverage and scheduled classes for either that trainer or batch. No working-hours or external-calendar availability is implied. Creating the actual class rechecks all scheduling constraints, so a slot booked while AI is generating produces a conflict instead of a duplicate booking.

Class AI planning accepts 15–240 minutes. Manual scheduling retains its existing duration rules. The agenda's segment minutes must add up to the requested duration. Generated project plans must contain ordered stages; tasks and assignments must not acquire project milestones.

## Authorization and data

`/api/trainer/planning-ai/settings` and `/api/trainer/planning-ai/draft` require a current trainer membership and selected organization. Drafting requires the batch's `session.schedule` or `work.create` responsibility, respectively. Students, organization admins and platform management do not gain these AI actions. Existing admin scheduling remains available. The server checks trainer authority and syllabus availability again after a provider response to prevent a slow request from reviving revoked access.

Provider requests reuse the fixed OpenAI Responses integration, bounded structured output, encrypted per-account keys and a shared five-requests-per-minute budget across Classroom and teaching drafts. Requests are explicit and use the trainer's provider credits. No bundled AI subscription, common key or background generation is included.

`batch_class_plans` stores learner-visible agenda/objectives linked to the real class occurrence. Existing session, attendance, syllabus, assignment versioning, recipient and calendar APIs remain authoritative. This is an additional table; existing accounts and tables are retained. Objectives and agendas are also included in exported calendar events.

## Verification

Tests use isolated databases and mocked provider responses. They cover all four draft types, source/hash validation, unauthorized roles and batches, revocation during generation, shared rate limits, calendar conflicts, saved agendas in student/trainer calendars and explicit publication of each work type. UI checks cover content selector ordering, timezone defaults, preservation of work policies and rejecting drafts after their batch or lesson changes. No real AI calls or live training records are created for testing.

Final checks passed: 270 full regression tests against each backend source tree, then the final 10 focused trainer-planning tests against each tree; 148 UI checks; six catalog checks; production build and hosted-source closure. Startup JavaScript remains within budget at 253,097 bytes / 79,458 gzip bytes. Provider responses were mocked, and browser interaction/capture was not exercised.

The local API was restarted against the approved recovered database. Health, readiness, proxy and unauthenticated endpoint checks pass. All 15 accounts and all rows in the 93 existing tables matched the pre-activation backup; only `batch_class_plans` was added. No live classes, student work or provider requests were created during verification.

## Work editor assistant panel

Assignment, task and project creation now use a split workspace: the editable work builder stays on the left and the trainer-only AI assistant stays on the right. Batch and curriculum selection live with the assistant, which remains available across all builder steps. Applying a reviewed AI draft opens the instructions step and refreshes deliverable/acceptance editors so generated values are visible. On narrower screens the assistant stacks above the form. Existing personal API settings, authorization, syllabus grounding, generation checks, draft autosave and explicit publishing remain in place.

## Trainer connection update

Trainer class scheduling and work builders now use the signed-in local Codex assistant. The class form opens its assistant inside the dialog on the right; trainers select a content field and review a response before inserting it. The work builder offers Chat assistant and Syllabus context. These flows contain no API-key setup or automatic generation API calls. Existing Classroom provider endpoints are separate and are not used by these trainer screens. Scheduling remains a manual save validated by the backend for conflicts; Codex suggestions alone do not book a slot.

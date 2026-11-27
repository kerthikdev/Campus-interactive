# Connected campus calendar

Open `/calendar` as a student, `/trainer/calendar` as a trainer, or `/admin/calendar` as an organization admin. Trainer links and the admin navigation include Calendar. The page loads on demand.

- Month, week and agenda views, Today navigation, batch/type/search filters and a timezone selector.
- Day details and event dialogs link back to the real batch class or assigned work.
- Students see classes covered by their enrollment periods and their own released work deadlines. Withdrawn enrollments retain eligible held-class history without exposing future classes.
- Trainers see classes in batches they can read. Shared work deadlines are deduplicated rather than repeated for every recipient. Admin calendars show organization class operations, not individual assessment evidence.
- Authorized trainers/admins can schedule through the existing class form, including recurrence, batch curriculum links, instructor coverage and conflict checks. When several batches are available, the user explicitly chooses one. The selected calendar day prefills the new class date; the class form clearly uses the batch timezone.
- All three roles can create/edit/delete their own private study blocks. These are saved server-side and are never distributed as assignments or visible to another account. Edits/deletes use revisions to reject stale changes.
- Student deadlines use the work engine's effective extension/revision dates. Private future releases are excluded. Completed/submitted work is retained as dated history rather than invented as a new activity.
- Event times use the selected display timezone. Study-block input is converted on the server with daylight-saving ambiguity checks. Calendar day grouping handles local midnight and exclusive end boundaries.
- Local `.ics` export includes the filtered events in the displayed view, with UTC timestamps, escaped text and Unicode-safe line folding. This downloads a file; it does not subscribe or send data to an external calendar service.
- Mobile devices default to agenda. Month grids support arrow-key day selection. Light/dark themes use the existing platform palette. Canceled classes stay in history and can be included with a filter.

`GET /api/calendar` accepts an offset-aware range up to 63 days and an optional authorized batch ID. Results are limited to 1,000 events, with a visible warning when the range needs narrowing. The route enforces the existing organization/MFA, trainer responsibility and student enrollment boundaries. Management accounts do not gain access to student calendars through this route.

The additive `calendar_study_blocks` table stores account-owned events. Existing class, enrollment, work and attendance records remain their original sources. The three original database files are not replaced; local activation uses the already approved recovered workspace via `python3 scripts/run-local-api.py`.

Verification: six calendar integration tests against each backend copy; 17 existing batch-connection/scheduling regressions; UI checks for date boundaries, local timezone grouping, safe calendar export and the connected page; production build, startup bundle budget and hosted source verification. Browser preview access was unavailable during this session, so visual inspection in a real browser was not completed.

## Trainer AI drafting

The [trainer syllabus assistant](TRAINER_AI_PLANNING.md) connects the batch curriculum to editable class agendas and assignment/task/project drafts. Choose a track, module and lesson before the title. Generation is trainer-only; real scheduling and publication still require explicit review and saving through the existing workflows.

## Multiple class content selections

When scheduling a class, choose a track and module, then use the Content / lessons checkboxes. Guide lessons expose chapter checkboxes, so Log Management can cover several chapters in one class. Whole-lesson selection, Select all in module and Clear all are available. Selections persist when browsing another module in the same track; changing tracks resets them. The first selected lesson remains the primary link for older integrations, while all selected lessons and chapter indices are saved for every recurring occurrence and shown in class details.

The server validates every lesson against the batch's pinned curriculum and chapter indices against the matching packaged guide. Selecting content does not mark student learning complete. Existing class records retain their previous single-lesson link. The new content-selection table is additive.

### Completion-driven next class

Trainer batch → Classes & attendance → Plan the next class records teaching coverage separately from learner completion, attendance, and free-form lecture history. Check a whole lesson or individual numbered guide chapters taught up to today. Coverage and teaching weekdays persist per batch with revision conflict protection.

The planner selects the first unfinished chapter (or lesson without numbered chapters) in pinned curriculum order. It schedules one class at 18:00–19:00 in the batch timezone on the next checked teaching day within the batch delivery dates (up to two years ahead), skipping trainer/batch conflicts and uncovered instructor assignment dates. All days are initially eligible. Existing future classes covering that content are reused; existing classes are never moved automatically. Save progress & schedule next class is the explicit action that creates the calendar entry. Saving coverage alone does not create classes. If scheduling fails, coverage remains saved.

The right-side Codex panel uses the existing local companion and browser account sign-in. Its suggested prompt requests a title, objectives and 60-minute agenda as JSON; Apply class draft validates field types/lengths and fills editable fields. It does not schedule or publish via the model. Calendar permissions, content scope and conflicts are validated by the server. No provider API key input is added. Generated agenda timing remains trainer-reviewed.

API: GET/PUT `/api/trainer/batches/{id}/teaching-plan`; POST `/api/trainer/batches/{id}/teaching-plan/next-class`. Writes require `session.schedule`; reads require assigned batch `session.schedule`. Completed content is a map of syllabus lesson IDs to chapter numbers, with an empty array denoting a whole lesson. Plans use a separate additive `batch_teaching_plans` table. Hosted source mirrors are maintained.

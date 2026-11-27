# Connected syllabus delivery

The batch's pinned curriculum is the common source for its topics, classes and practical work. Existing track, module, lesson, student and work IDs are retained. No live users or teaching activities are created by this change.

## Trainer workflow

1. Open **My batches → batch → Curriculum & lesson plans → Syllabus delivery planner**.
2. Choose a track and module. Each topic lists its linked classes and activities. Private preparation plans and delivery notes remain in their own expandable section.
3. Use **Schedule class** to prefill the selected lesson and class topic. Confirm the instructor's availability, batch-local time, meeting details and optional recurrence. Existing scheduling conflicts, assignment coverage, delivery dates and DST checks still apply.
4. Create an assignment, task or project from the topic, or use **Create … for this class** after scheduling. The work builder opens with an editable starter: curriculum link, activity type, objectives, practical instructions, evidence requirements and suggested deadlines. Class-based starters suggest release after class. Tasks suggest two days, assignments seven and projects fourteen, capped at the batch end; trainers can change them before publication.
5. Project starters include Plan, Build and Validate milestones with ordered dependencies. Review recipients, evidence, evaluation and dates before publishing. Autosaved drafts are private; creation does not publish or submit work.

The work builder uses named track/module/lesson/class selectors. Prerequisites are selected by lesson name. Common curriculum is checked across multiple recipient batches; a specific class can link to only its own batch. Activity templates omit the original class link.

## Student workflow

**My batches → batch → Syllabus & linked work** connects each topic to its study page, eligible class occurrences and the student's assigned activities. The work detail also links back to its lesson and related class. Private drafts, unreleased scheduled activities, other students' work and classes outside enrollment periods are excluded.

## Meaning of progress and changes

Class delivery, attendance, personal lesson completion and evaluated work completion remain separate records. A passing review updates the linked activity status; it never marks a lesson complete or changes class attendance. Canceled classes remain historical links on already published work. Newly authored work cannot link to a canceled class. Rescheduling/canceling a class never rewrites existing activity deadlines; scheduled releases with an invalid class require trainer review before release.

Work requirements keep their versioned syllabus/class references. Curriculum edits cannot remove linked tracks, modules, lessons or prerequisites used by a draft or published work version. Ended assignments and organization isolation continue to limit trainer access. Student responses contain only the student's authorized records and exclude private preparation and reviewer notes.

## Implementation and checks

Class links reuse `batch_session_details.lesson_id`; practical work stores an optional `sessionId` in the existing versioned JSON requirements. This introduces no destructive database migration. `syllabus_delivery.py` provides scoped trainer and student syllabus endpoints. Local and hosted source copies are identical.

The isolated workflow suite tests all three work types, topic/class linkage, parent-child curriculum validation, cross-batch rejection, current membership, private/future/other-student visibility, canceled class history and preservation of enrollment boundaries. UI checks cover seeded drafts, named selectors, scoped actions and student-only read controls. Run `npm run test:v6` for the build and regression suites.

## Trainer AI drafting

The [trainer syllabus assistant](TRAINER_AI_PLANNING.md) connects the batch curriculum to editable class agendas and assignment/task/project drafts. Choose a track, module and lesson before the title. Generation is trainer-only; real scheduling and publication still require explicit review and saving through the existing workflows.

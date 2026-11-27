# OrivianCampus V4 — connected learning operations

V4 connects the existing Management, Organization Admin, Trainer and Student portals around organization membership, batch enrollment and pinned curriculum. It preserves existing identities, credentials, curriculum, learning progress, teaching history, submissions, grades, invoices and audit records. It is a local application release, not a claim of public deployment or implementation of every future feature.

## One working handoff

1. **Management** creates the organization, plan and primary admin invitation. A customer organization may be restored before its first admin accepts, so onboarding cannot deadlock. Management sees enabled seats and operational delivery counts, not private teaching notes, student evidence or individual grades.
2. **Admin** accepts the organization invitation, verifies MFA, invites trainers and creates a batch with one or multiple courses. Student invitations may select an open batch led by the chosen trainer. Membership-only invitations remain available when enrollment will be arranged later.
3. **Trainer** signs in at `/trainer/dashboard`. Assigned Curriculum exposes all 20 learning tracks. My Batches shows only current lead assignments. Student Invitations (`/trainer/invitations`) can link a recipient to an open assigned batch.
4. **Student** registers with the exact invited email and one-time code. Membership and any linked batch enrollment are committed together. Capacity, organization access, trainer assignment and issuer membership are checked at redemption; a failure rolls back the new identity and code claim.
5. **Existing identity** signs in and accepts a new organization invitation in Account settings rather than creating duplicate credentials. The role must match; existing passwords, progress and memberships remain intact. Management identities cannot join customer organizations.
6. **Student dashboard** (`/dashboard`) shows actual assigned courses, batches, instructors, required completion, upcoming sessions and announcements. It recommends the first incomplete assigned lesson rather than always starting Linux.
7. **Teaching** records private plans and shared delivery status. Delivering material never completes it for students. Sessions and attendance remain tied to the batch and assigned trainer.
8. **Work and feedback** use the same records in Trainer Assessments/Review Queue and Student My Batch Work (`/learning-work`, also `/assignments`). Practical projects use the same evidence workflow. Published grades remain visible after archival or enrollment completion/withdrawal, subject to enabled organization membership.
9. **Reporting** reads those same enrollments, delivery records, submissions and published results. Management and Admin have organization workflow panels; trainer and student directories show their authorized records.

## Role navigation

- Management: `/management/organizations` → organization → live Organization Workflow panel.
- Admin: `/admin/dashboard` → workflow gaps → people and batches.
- Trainer: `/trainer/dashboard` → batches, invitations, assigned curriculum, sessions, reviews and reports.
- Student: `/dashboard` → assigned courses, `/calendar` for real batch sessions, `/learning-work` for evidence and feedback, `/profile` for persisted account settings.
- Staff links to Calendar, Assignments, Projects, Insights or Team route into that role’s operational workspace instead of a disconnected student/mock view.

The original personal productivity/study pages and legacy tables remain in source/storage; V4 role navigation uses connected operational records. Organization accounts cannot create new legacy, unversioned assignment submissions or grades through the old endpoints. Historical legacy records are retained; they are not silently relabeled as current batch evaluations.

## Membership, invitation and privacy rules

- Current role, enabled organization membership and token revocation state are checked before organization selection. A valid membership elsewhere cannot revive access to a disabled or revoked membership.
- Redemption requires the issuer to remain authorized in the invited organization. Duplicate pending invitations require revocation before replacement.
- Referral ownership is retained for history; batch assignments determine an organization trainer’s student visibility. Changes of trainer preserve batch history while removing the former trainer’s access.
- Management remains distinct from customer admin. Admin MFA remains mandatory; Management displays real enrollment status for admin authenticators.
- Staff progress responses are limited to applicable batch requirements. Personal notes, quiz attempts, unrelated enrollment records and private project data are excluded. Private reviewer notes are also redacted from the admin activity API while the underlying audit record is retained.

## Progress and enrollment consistency

All platform learning-track enrollments can sync to the learning-progress store; active batch courses are derived when reading the student’s enrolled courses. Browser-only enrollment markers remain compatible with older cached data.

Lesson/subpart completion uses per-item changes, merged against the current stored record. Changes from separate views do not replace an unrelated completed lesson. Explicit undo is preserved. Browser hydration applies empty arrays, empty maps and zero counters instead of resurrecting stale local completion.

Failed progress writes are retained in a per-user local outbox and retried on the next write or when connectivity returns. The learning UI exposes pending sync and a Retry action. Reported server progress changes only after a successful sync; local study activity is not presented as a verified assessment score.

Withdrawal/re-enrollment records enrollment intervals. Attendance eligibility checks those intervals, so a rejoined student is not penalized for sessions held during their absence. Existing enrollment records use their original dates until a transition needs interval history.

## Additive storage

New tables: `v4_invitation_batches` and `v4_batch_enrollment_periods`. Existing tables and legacy routes are retained. The startup table creation is additive; no data reset, role rewrite, password reset or mass re-enrollment runs. Hosted AppSail sources mirror the local backend. The API/package version is `4.0.0`; old `OC3` invitation codes and V3 table names remain valid compatibility identifiers.

## Verified boundary and remaining stages

This release connects the current operational workflow. It does not implement managed cloud lab provisioning/credits, course-body archival and custom publishing, automatic proctored marking, recurring calendar integrations, external notification delivery, tracked support tickets, certificates or learner fee collection. Subscription status and organization access remain explicit independent controls. No payment gateway or automatic email is simulated.

Integration checks use temporary databases and synthetic identities. The V4 suite exercises the full Management → Admin → Trainer → Student → reporting chain, capacity rollback, existing-account joining, issuer disablement, restoration before onboarding, attendance gaps, progress merging and role/profile boundaries. Run the full backend suite against both `backend` and `appsail`, plus frontend build, UI checks and course-catalog tests.

> Current connected workflow: see [VERSION4.md](VERSION4.md). Earlier release notes below are retained for history.

# V3 Organization Admin Portal — core release

## Scope and entry

The supplied specification explicitly starts with five connected screens. This release implements **Dashboard → Trainers → Students → Batches → Batch Details**, plus the supporting course catalog, organization settings, reports, usage, billing visibility and organization activity.

- Organization admins sign in at `/login`, select Admin, and land at `/admin/dashboard`.
- Platform Management continues to use `/management/login`. The campus owner identity is not an organization administrator and cannot impersonate one.
- Management creates the organization and its primary admin invitation. Use a dedicated organization-admin email, separate from the platform-owner account.
- Registration at `/signup` requires the email-bound invitation code. The primary admin is the organization owner; additionally invited admins are learning admins.
- Before viewing organization records, admins enroll or verify an authenticator. QR enrollment uses local rendering and the encrypted MFA storage already used by Management. An admin-verified session does not grant Management access.
- The organization selector lists only current enabled memberships. Every request sends `X-Organization-ID`; the server validates it independently of the UI. Switching organizations resets the workspace state.

## Core workflow

1. Management creates a plan, organization and primary admin invitation.
2. The primary admin registers, completes MFA and reviews the organization profile/timezone and allowances.
3. Invite trainers from Trainers. They register with the matching email and one-time code.
4. Invite students from Students, assigning an enabled trainer. Existing identities are handled explicitly rather than silently duplicated.
5. Create a draft batch with a platform course, trainer, delivery dates, timezone, mode and hard capacity.
6. Open enrollment, then add enabled organization students. Late joins are allowed while delivery is in progress. Students may join multiple batches.
7. Schedule sessions inside the batch dates. Trainer and batch overlaps are rejected. Local session input is interpreted in the batch timezone and stored in UTC.
8. Complete a held session, then record attendance. Record corrections with a reason.
9. Review progress scoped to each batch’s pinned completion requirements, and follow the concrete activity/attendance flags in Reports or Action Center.

Draft settings do not block optional onboarding. The checklist reflects actual configuration, invitation, batch and session records; it does not invent task completion.

## People and invitations

People pages support search and pagination, membership state, joined date, batch assignments and recorded learning activity. Details expose organization-scoped enrollment/progress and attendance without private lesson notes. Invitation status is separate from membership and enrollment.

Codes are single-use, email-specific and valid for seven days. They are shown once for manual sharing. No background email is sent automatically. Revoking an unused invitation allows a replacement to be issued. Import and invitation creation are serialized per organization to prevent concurrent duplicate invitations.

### CSV invitation import

Download the blank `email,name` CSV template. Only email is required; name is informational and recipients supply their own name during registration. A preview validates up to 100 rows (under 100 KB), showing malformed emails, duplicates, existing identities, pending invitations and available seats. Confirmation is bound to the operator and organization and expires in ten minutes. Results include row-level created/skipped status and one-time codes. Copy the codes before dismissing the result.

The import creates invitations, not user accounts or batch enrollments. Pending invitations do not reserve seats. Organization seat admission is checked transactionally again when each recipient registers. Retrying a confirmation does not create duplicate active invitations.

Owner-authorized people exports apply the current role/search filters, neutralize spreadsheet formula prefixes and create an organization audit event. Learning admins cannot export personal data through this release’s export endpoint.

## Ownership, roles and access

The MVP roles are:

| Capability | Organization owner | Learning admin |
| --- | --- | --- |
| Manage trainers/students | Yes | Yes |
| Batches, scheduling, attendance | Yes | Yes |
| View courses, reports, usage and activity | Yes | Yes |
| Invite/disable additional learning admins | Yes | No |
| Change profile and attendance threshold | Yes | No |
| View subscription and invoices | Yes | No |
| Export people | Yes | No |
| Change platform billing, entitlements or management roles | No | No |

Ownership follows the enabled primary admin membership. Management must transfer primary responsibility before that owner can be disabled. Additional admins cannot grant themselves owner or Management permissions. Disabling a trainer is blocked while they lead draft/open/running batches; reassign those responsibilities first.

Disabling a membership preserves the identity, authored data, progress, batch enrollments and historical sessions. Tokens issued before disablement remain invalid for that organization after restoration; the user must sign in again. No customer data is deleted by these actions.

## Batch behavior and preservation

- Batch codes are unique within an organization.
- Membership, course, trainer, enrollment, session and attendance links are checked against the selected organization.
- Capacity is a hard limit on currently `enrolled` rows. Admission is serialized, duplicate enrollments reuse the same record, and concurrent requests cannot exceed the limit.
- Enrollment can be enrolled, completed or withdrawn independently of the organization membership. The UI offers enrollment/withdrawal; no academic certificate or assessment result is inferred.
- Withdrawals do not reset lessons, other batches or submissions. Withdrawal time is retained for session eligibility.
- Delivery edits require the current batch revision and a reason. Stale edits receive a conflict.
- Trainer reassignment checks the replacement’s conflicts and transfers future scheduled sessions. Completed sessions keep their original trainer. A new trainer can read progress for the batch’s assigned students.
- Canceling a batch cancels future scheduled sessions and preserves historical records. Completed/canceled batches cannot be reopened in this release.

### Curriculum snapshot boundary

`npm run build` generates the backend catalog from the existing 20 frontend tracks. New batches pin course metadata, lesson requirements and content fingerprints in a snapshot. Later catalog changes do not silently change that batch’s denominator. The platform reader still serves current platform learning content; this release does **not** implement archived content-body delivery, an organization course-authoring engine or full published-course migration. Regenerate the catalog and restart the backend after changing platform curricula.

## Attendance and intervention definitions

Attendance is recorded only after a session’s scheduled end and completed state. Present and late receive full attendance credit. Absent is recorded non-attendance. Excused, canceled and not-recorded entries are excluded from the percentage, so unknown attendance never becomes absent automatically. Counts of recorded qualifying sessions are displayed. Every correction requires a reason and preserves an audit event containing before/after status.

The configured follow-up percentage defaults to 75%; the owner can change it. Reports flag enabled students with recorded attendance below this threshold or no recorded learning activity for at least seven days (including never-active students whose membership is at least seven days old). These are follow-up reasons, not risk/ability predictions. Last login is not substituted for learning activity.

## Supporting screens

- **Course library:** read-only platform courses with a create-batch shortcut. Organization content authoring is deferred.
- **Reports:** current organization memberships, seven-day activity window and all recorded held-session attendance. Data freshness and scope are shown.
- **Labs & usage:** enabled-member seat allowance versus consumption. BYO SSH labs remain available in the learning portal, but cloud runtime/credits/cost/storage are explicitly not metered.
- **Subscription & billing:** owner-only, organization-scoped plan and invoice visibility. There are no mark-paid, price-edit or entitlement-override actions.
- **Profile & settings:** owner changes contact information, default timezone and attendance follow-up threshold with a reason and stale-revision protection.
- **Activity logs:** organization operational events only, with pagination. Internal Management notes, secrets and other organizations’ events are not returned.
- **Support:** opens an email draft addressed to campus support with the organization reference. A tracked ticket system is not connected.

## Deferred stages

The full specification describes later delivery/evaluation capabilities. This core release does not claim to implement custom course authoring/publishing, a new assessment/grading engine, reviewer transfer, recurring-session editing, automated certificates, managed cloud labs, full content-version delivery or student fee collection. Existing learning content and prior records are retained.

The separate trainer teaching workflow now implements assigned-batch access, preparation, trainer attendance, assessments, submissions, feedback and batch announcements. See [TRAINER_PORTAL.md](TRAINER_PORTAL.md) for its permissions and release boundaries.

## Validation

Run:

```bash
npm run build
npm run test:ui
npm run test:courses
PYTHONPYCACHEPREFIX=/tmp/learnhub-admin-cache backend/venv/bin/python -m unittest discover -s backend/tests
SSH_TEST_BACKEND="$PWD/appsail" PYTHONPYCACHEPREFIX=/tmp/learnhub-admin-cache backend/venv/bin/python -m unittest discover -s backend/tests
```

Integration tests use temporary databases and synthetic identities. Coverage includes tenant/header spoofing, role/MFA boundaries, owner protection, membership session revocation, atomic seat/capacity admission, duplicate imports, cross-organization links, trainer reassignment, preserved progress, scheduling conflicts and audited attendance corrections.

## Multiple courses in a batch

The create-batch form now supports independent course checkboxes, search, Select all and Clear. The server accepts `course_ids` (1–20 distinct catalog IDs), while the older single `course_id` request remains compatible. A multi-course batch pins every selected course/version and includes all selected modules/lesson requirements. Progress uses the combined lesson requirements; trainer lesson links use the module’s own course ID. Existing single-course snapshots stay unchanged. This does not rewrite or silently expand an existing batch’s requirements.


### Batch management update

Admins can open **Batches → Assign batches to trainer**, select individual batches or **Select all**, and assign them together. The trainer directory also offers **Assign batches** with that trainer preselected. Completed/canceled batches are excluded. Reassignment transfers future classes using the existing scheduling-conflict checks; the entire operation rolls back if any selected batch is stale or conflicting.

Existing batch headers now offer **Edit courses** and **Delete batch**. Course edits add/remove requirements using the same multi-course picker, preserve pinned snapshots of retained courses and keep student progress and submissions. Courses with saved lesson preparation/delivery records cannot be removed. Historical batch requirements remain locked. A batch can be permanently deleted only with its exact code and only when it has no enrollment, invitations or teaching history; otherwise cancel delivery through **Manage delivery**. All operations enforce organization permissions, revision checks and audit history.

## Temporary local authenticator skip

For the current local preview, run the API with `LOCAL_SKIP_MFA=1` in its process environment. Management and organization-admin portals accept an existing password session without asking for an authenticator code. Their session label reads **Authenticator skipped**. This does not enroll an authenticator, change its secret or issue MFA-verified token claims.

This switch works only outside production and only for a loopback client. Remote requests, disabled identities, incorrect passwords and role/organization restrictions still fail. Restart the API without the flag (or with `LOCAL_SKIP_MFA=0`) to restore the authenticator gate. Both backend source trees use the same rule. Account-specific automatic verification exceptions have been removed from password login.


# Batch-first student and trainer workflows · 16 November 2026

The organization owns access. A **batch** connects its curriculum, student enrollments, trainer assignments, class occurrences, attendance and shared work. A student can join multiple batches; a batch can have multiple trainers. Referral ancestry is retained only as historical metadata and grants no organization learning-record access.

## Connected screens

- **Admin → Batches → batch:** Students, Trainers, Admission, Curriculum, Sessions, Attendance and Settings. Add/invite a student into one or more batches, or establish organization membership and assign later. Student references and phone numbers are organization-scoped. Pending invitations are shown separately from accepted memberships.
- **Trainers:** Start from `/trainer/batches`. Batch assignments carry lead, support or reviewer responsibilities, explicit permissions and effective dates. Preparing work does not itself grant submission-evidence access. Review-only trainers open that batch’s review queue. Ending/replacing an assignment preserves student identities, enrollment periods, submissions, grades and attendance.
- **Remove a trainer assignment:** Admin → batch → Trainers → Current & scheduled assignments → Remove assignment. Reassign future classes first when prompted. Removed/expired assignments move into collapsed Past assignments and grant no current assignment access. The trainer account, other responsibilities and separate organization directory permission remain independent. The directory section displays the current grant and offers only its applicable grant/revoke action.
- **Organization student directory:** Requires a separate `students.directory.read` grant. Its API exposes name, organization reference, batch names and membership status only. It does not expose email, grades, attendance, evidence, notes or profile links. Related learning records still require a current batch responsibility or explicit review delegation.
- **Students → My batches:** `/my-batches` shows current enrollments, enrollment history and join requests. A batch opens its own overview, curriculum, classes/attendance, assignments/tasks/projects, published posts and leave requests. The learning library displays assigned tracks. Pending admission grants no batch classes, work or curriculum access.

## Shared batch code after signup

1. **Admin → Batches → Create batch:** Save the curriculum, capacity and enrollment state. The success screen displays one secure `BATCH-…` code, its expiry and a copy button. The code is saved in **Batch → Settings** and is also reachable from **Admin → Settings → Batch codes & settings**. Share that same code with both trainers and students. The readable batch reference, such as `DEVOPS-01`, is not the secret join code.
2. **Student or trainer → Sign up:** Choose the intended role and create an account. The next screen asks for the shared batch code, previews the organization and batch, and asks the user to confirm the connection.
3. **Admin → batch → Admission:** Review student and trainer requests separately. Valid codes enroll students immediately by default when the enrollment window, available seats and organization access permit it. An admin can explicitly choose a controlled-approval code when needed. Trainers always need explicit admin approval and a lead, support or reviewer responsibility. A trainer application has no teaching privileges before approval.
4. **Approved account:** The onboarding screen refreshes approval status and opens that person's student or trainer batch workspace. Pending and rejected requests grant no batch access. Existing users can enter another code from their batch workspace without recreating their account.

The initial code expires after seven days. Join validation uses a hash, and new codes also have an encrypted copy in `batch_join_code_secrets`, accessible only through organization-admin batch Settings. Codes remain viewable and copyable after refresh and sign-in. Admins can create another code in Settings or revoke/regenerate codes from Admission. Historical codes created before encrypted storage cannot be recovered; the local upgrade creates a saved code for active batches while preserving their existing codes. Code sharing is manual: the app does not claim to have sent an email. Draft batches can recruit trainers while student enrollment remains closed. Registration intent does not grant a privileged role; trainer role, organization membership and batch assignment are issued together by the admin approval transaction. Existing student memberships cannot be promoted through a public trainer application.

Existing accounts are not retroactively blocked by the new signup step. Personal invitations remain supported. A student invitation linked to batches creates its authorized enrollments and completes onboarding during acceptance. Membership-only student invitations and trainer invitations still require a batch connection; a trainer invitation does not itself assign teaching responsibilities. An already authorized connection can be confirmed without adding another enrollment or assignment.

## Other admission paths and controls

Three paths share the same organization and batch checks:

1. **Admin intake:** Add a student name/email, optional phone/reference, and selected batches. Existing enabled members enroll directly. New identities or members receive a personal invitation; the member and all selected enrollments are created together when it is accepted. An empty batch selection leaves the student awaiting enrollment.
2. **Personal invitation:** Intended email, role, expiry, revocation, issuer authority, membership seats and batch capacity are checked at acceptance. Existing users sign in and accept with their current credentials. Retrying an accepted invitation is safe; it does not create another identity or reset a password.
3. **Batch join code:** A signed-in student or trainer previews the batch, then requests admission using the shared-code flow above. Codes have expiry, revocation, regeneration and request limits; hashes validate admission and encrypted copies support the admin Settings view. Unknown/invalid code attempts are rate-limited. Immediate student admission is the default. Student enrollment checks the current enrollment window, enabled organization, membership, batch capacity and subscription allowance in one transaction. Trainer approval checks organization membership and trainer-seat allowances before assigning teaching responsibilities.

A join code is neither a password nor a privileged-role invitation. Students and trainer applicants can register without a personal invitation; admin accounts still require authorized provisioning. Duplicate requests do not consume another code use. Code usage counts submitted requests; it does not reserve a seat before approval. Regeneration revokes the old secret atomically. Retrying an old approved request after access ends never restores access; a fresh admission decision or admin enrollment/assignment is required.

## Teaching and class scheduling

See [Connected syllabus delivery](SYLLABUS_DELIVERY.md) for the topic → class → assignment/task/project workflow. Trainers start from the batch syllabus planner; students see the same topic connections with their own released work.

- Each class occurrence belongs to one batch and has its own instructor, topic, optional lesson/resources, timestamps, meeting/classroom, status and attendance.
- One-time, daily and weekly schedules create explicit occurrences. Local batch clock times are preserved across daylight-saving transitions. Ambiguous/nonexistent local times are rejected and require another time or an explicit offset.
- Admins can choose an instructor with assignment coverage for the entire class, including temporary support. Trainers can schedule/reschedule their own classes only with the corresponding batch permission.
- Conflicts are checked for the batch and instructor, including an instructor’s other organizations, without revealing those other schedules. Duration, delivery-period boundaries and assignment gaps are checked before saving.
- Agenda and weekly-calendar views use the batch timezone. Reschedule one occurrence or this/future scheduled occurrences; completed and canceled history remains intact. Cancellation affects one occurrence, not every class in the series.
- A lead change transfers that lead’s future scheduled classes after conflict checks. Supporting instructors’ classes and completed history remain attached to their original instructors.

## Attendance and work

Attendance uses effective enrollment periods, including gaps during withdrawal. Classes before enrollment and canceled classes do not become absences. Present, late, absent, excused and not-recorded are separate. A held class can save draft attendance or finalize/lock it once every eligible student has a recorded status. Corrections to finalized attendance require an audited admin unlock. Approved full-session leave cannot silently become an absence.

Assignments, tasks and projects reuse the V6 work records and explicit recipient policies. Late joins do not silently receive old work unless its release policy allows it. Student attempts and review history survive instructor replacement and enrollment changes. Student profiles link to the same current work records. Batch reports filter completion to pinned requirements and exclude unrelated course completions. Personal study totals/streaks and a global activity timestamp are not presented as batch-specific evidence.

## Migration and preservation

`Base.metadata.create_all` adds the batch-assignment, admission-policy, join-code, enrollment-request, organization-student-profile, invitation-target, directory-grant, session-details and attendance-submission tables. `batch_authority.migrate` seeds existing lead assignments idempotently under a batch write lock. Existing enrollment periods, roles, passwords, lesson progress, pinned requirements, SSH credentials, work, submissions, grades and attendance are retained. No existing accounts are recreated or reset.

Local and hosted Python source copies are kept identical. Tests use disposable SQLite databases; they do not create test users in the live customer database. Empty batches can be removed only after reference checks; batches with explicit assignment/admission/teaching history must be retained or canceled.

The deletion dialog fetches an organization-scoped eligibility check before showing permanent-delete fields. It lists counts for enrollment, classes, invitations, shared work, trainer assignments and other protected records. The delete endpoint repeats the same checks under the organization write lock. Removing a trainer does not erase assignment history. Used batches offer Cancel batch instead; cancellation preserves history and closes admission. Active batches is the default directory filter; completed and canceled batches remain available under All batch states. No batch is canceled or deleted just by opening this dialog.

## Validation and integration boundaries

`npm run test:v6` runs the production build, UI and course-catalog checks, and the complete integration/authorization suite against both backend source trees. Coverage includes multi-batch intake, approval-only admission, retry safety, concurrent capacity, assignment expiry/end/replacement, directory isolation, separate work preparation/review authority, recurring/DST scheduling, independent/future rescheduling, enrollment history and attendance locking. Results are written to `tmp/v6-validation/`.

Email delivery is not configured: the app issues secure invitation codes/links for authorized sharing and never claims an email was sent. A production deployment still needs its email service, HTTPS hosting, backup/monitoring and external request-rate-limit configuration. Managed cloud labs and executing student code remain outside this workflow. Live browser visual verification has not been counted as passed when browser capture is unavailable.

## Saved batch codes in Settings

Batch Settings always displays the batch reference and a dedicated join-code section with copying, expiry, request usage and approval policy. Main organization Settings lists batches with direct links to their saved codes. These join secrets are never included in student/trainer batch responses, the batch directory or admission metadata. Reading Settings does not issue, revoke or replace codes. New codes preserve earlier codes; **Regenerate** continues to revoke the selected prior code atomically.

The encrypted copy uses the existing management encryption key strategy. Preserve `MANAGEMENT_ENCRYPTION_KEY` (or the private `management_private/mfa.key` fallback) with database backups. Keep that key stable across deployments. Batch deletion removes encrypted copies only when the existing protected-history rules permit deleting the batch.

The development server blocks direct access to `backend`, `appsail`, private key files and `tmp` artifacts. Batch Settings retrieves codes through its authenticated API rather than serving database or encryption files. Live probes confirmed these paths return 403 while the app and drawing fonts remain available.

## Immediate student enrollment and connected requests

New batch codes and additional-code forms default to immediate student enrollment. Joining a valid code creates the organization membership and batch enrollment, confirms its request and completes student onboarding in one transaction. Trainer applications still require explicit admin approval. Expiry, revocation, enrollment windows, capacity, account status and organization allowances remain enforced.

Existing waiting students can reconnect with the same immediate-enrollment code without consuming a second use, including when their earlier request used its final quota slot. A new immediate code can also confirm an existing pending student request without duplicating enrollment. The authenticated confirmation endpoint checks ownership, current code policy and validity before retrying. Historical approved requests never restore withdrawn access.

The Admin batch Students tab shows pending connections beside approved enrollments. Batch cards and headers show pending student counts. Direct enrollment and intake also reconcile an existing pending request and its onboarding gate. The student request screen, onboarding gate and admin roster refresh while visible, preserving open content rather than remounting it on every refresh.

The authorized local policy update changed active codes to immediate student enrollment and confirmed the waiting DevOps-102 student. Existing code values, expiry dates and usage counts were retained; existing teacher requests and assignments were unchanged. A private SQLite backup was taken first.

## Personal invitation acceptance

New links open `/invitations/accept` with their email and code in the URL fragment, rather than a server query. The review shows the organization, intended role and linked batches. Existing accounts sign in with their current credentials and return to the review; new accounts register against the same invitation. Old signup invitation links forward into this flow. A different signed-in email must switch accounts. No password is reset.

Registration and existing-account acceptance share the same atomic server claim: current issuer authority, email, organization, role, expiry, revocation, seats and all linked batch capacities are checked. A failed multi-batch claim rolls back membership/enrollment changes. Retrying an already accepted invitation never restores withdrawn enrollment or ended teaching assignments. A public trainer applicant may accept a trainer invitation only while unattached to any organization or student enrollment; an enrolled student cannot convert through this path.

The accepted organization is selected in the correct role workspace. Admin MFA claims remain intact for ordinary acceptance. Admin-issued trainer invitations grant membership; actual batch teaching assignment remains a separate authorized action. Invitation links are copied for manual sharing; no automatic email delivery is implied.

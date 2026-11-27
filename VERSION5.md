# OrivianCampus V5 — workflow verification and reliability

V5 keeps existing accounts, curriculum, batches, submissions and grading history. Development and hosted backend sources remain aligned. No real customer credentials were reset, no production organizations were created by the tests, and no email or external payment was sent.

## What changed

- Resource loading is keyed by organization, path and refresh version. Navigation cannot render one screen using the previous screen's response. This fixes the blank screen reproduced when moving from Management Plans to Subscriptions, and protects analogous admin/trainer transitions. Abandoned requests cannot overwrite current records.
- A rendering error shows a retry/return screen rather than leaving the entire application blank.
- API calls use a single configured origin/reverse proxy. Network failures no longer automatically replay writes against a second URL; an uncertain first write may already have succeeded. Bearer tokens are attached only to the trusted API origin. SSH WebSocket routing uses that same origin, including local QA proxies, instead of hardcoding port 8000.
- Shared admin/management mutation forms have an immediate pending guard and cannot be dismissed while saving. Commercial routes have independent form/filter state.
- Development signing identity persists in a private local file, so server restarts do not invalidate all sessions. Production startup requires explicit persistent signing/MFA encryption keys, database configuration and HTTPS browser origins. Broad CORS wildcards and embedded Mongo defaults were removed.
- Login failures have a database-backed per-identity budget and retry timeout; unknown identities use the same public error. Management/admin MFA and code replay protection remain enforced. Management session expiry returns to login or verification.
- Responses include private API cache controls, request IDs and basic response safety headers. `/api/ready` checks database connectivity.
- Admin student CSV imports can bind all invitations to an open batch. Acceptance creates organization membership and enrollment together; admins do not have to enroll each accepted student individually. A changed trainer, closed/full batch or exhausted seat allowance is still checked at acceptance.
- Invitation screens offer registration links that prefill the invited email/code. Codes use URL fragments, are removed from the visible URL after prefill, and are not placed in server query strings. CSV results can download registration links together. Codes remain one-use, email-bound and expiring; no unconfigured email service is simulated.
- Student Tasks now has a batch picker. Notifications show actual announcements and published feedback. Knowledge Library shows published articles from enrolled batches. Insights shows actual batch completion, held-class participation and evaluated attempts. Archived source pages remain in the repository, but these navigation routes use connected records.
- V5 identity is shown consistently in the operational portal labels and API settings.

## What was exercised

`backend/tests/test_workflow_v5.py` bootstraps an isolated platform owner, signs in using a real password, enrolls/verifies management MFA, creates the commercial plan and organization, registers the invited admin, signs in and verifies admin MFA, invites/registers a trainer, assigns a multi-course batch, imports and registers students directly into the batch, and exercises teaching plans/delivery, announcements, posts, resources, follow-ups, lesson progress, practical evidence/review, schedule changes, leave, cancellation, assessment submission and published grading. It checks reporting consistency and reads each operational section's API, while rejecting cross-role access and private-note exposure.

The additional runtime tests cover restart-safe signing, private key file permissions, production configuration failure, origin restrictions, response headers and persistent login throttling. Existing integration suites cover invoices and verified offline payment allocation, organization memberships and suspension, batch transfers, concurrency, attendance, invitations, grades, curriculum editing/deletion guards and per-student SSH isolation. A legacy personal-calendar privacy gap was fixed: events now filter by the current owner, and malformed calendar dates return validation errors instead of server errors.

Browser smoke testing used a separate temporary database and local ports 5174/8001. It signed into Management and Admin with real MFA, checked the management navigation screens, every admin navigation section, all trainer batch sections and student navigation. It reproduced and then verified the fix for the Plans → Subscriptions crash, and verified the batch Select all checkbox state. The API workflow creates and connects records; this is not a claim that every possible button, invalid input, browser or screen size has exhaustive interactive coverage.

## Validation results

The V5 build, 74 UI checks, 4 catalog checks and 97 backend tests passed against both deployment copies. The coverage run also produces sanitized HTTP route coverage: a successful endpoint check is distinct from an authorization rejection, and unexercised routes remain explicit. The isolated route-coverage run exercised 126 of 142 HTTP API methods, with successful responses on 117; expected permission/validation failures are recorded separately. Remaining legacy methods are visible in the coverage artifact. Browser checks and API checks provide different evidence; neither is labeled exhaustive button coverage.

## Repeatable validation

Run `npm run test:v5`. It runs the production build, UI checks, course catalog checks and the entire backend suite against both deployment copies. Logs, results and per-route HTTP coverage are written to `tmp/v5-validation/`. Coverage contains method/path/status only, never credentials or request bodies. `npm run test:workflow` runs the fresh-account journey alone. Test accounts use temporary databases and are removed when their test process ends.

## Production launch boundary

This is a verified local application release, not a public production deployment or a guarantee of defect-free behavior. Launch validation still requires the chosen host/domain with HTTPS and reverse proxy, persistent secrets and storage, a production database/migration and backup/restore run, provider setup for any automatic email/payments/managed labs requested, monitoring and recovery ownership, load/concurrency tests at the intended scale, and broader browser/mobile/accessibility testing. Frontend JWT storage remains browser local storage; a same-site HTTP-only cookie session/CSRF design is a separate deployment hardening task. Development server hosting is not the production serving strategy. The build still reports a large initial bundle, which needs profiling and content-loading work at production traffic/device targets.

Existing manually configured SSH labs remain BYO credentials; the QA workflow does not connect to a real student's machine. Payment checks record synthetic offline payments rather than moving funds. Automatically issuing certificates, sending provider notifications, processing payment gateways and managed cloud labs are not claimed as implemented.

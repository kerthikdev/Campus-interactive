# Phase 1 reliability improvements

Implemented within the approved local-code and isolated-test scope. This change does not deploy the service, send email, provision accounts, change MFA policy, or migrate the live database.

## Hosted packaging

The five required batch/syllabus runtime modules are now eligible for source control, along with the new notifications module. `npm run verify:hosted` follows local Python imports from the API and worker, checks 29 hosted source/configuration files, rejects missing/ignored/divergent runtime sources, and confirms private keys, databases, artifacts and credentials remain excluded. Hosted Python requirements intentionally retain their separate deployment pins.

The packaging check is included in `npm run test:v6`. The files still need to be included when the existing workspace changes are committed; this implementation does not create a commit.

## Real notifications

All four portal headers link to their own inbox. Students and trainers receive existing work events; organization admins receive selected enrollment/teaching/attendance events in their selected organization; management receives selected platform operational events only when its role permits audit access. Roles without that permission have an empty operational inbox.

The API checks current memberships, work/batch responsibility and the existing admin/management MFA gates. Operational messages contain a safe event label and organization name, not audit changes, private reasons or invitation secrets. Read state is per account: work updates reuse their existing saved state; operational updates use the additive `account_notification_receipts` table. Audit history is unchanged.

The inbox offers unread filtering, cursor pagination, refresh, individual read actions and mark-all-read through the displayed snapshot time. Newer arrivals remain unread. Polling runs every 30 seconds while visible, with refresh on focus/read events. Account/organization changes hide previous records immediately. The badge uses a dedicated summary endpoint instead of downloading a full work workspace; assignment authorization is cached within each request.

The existing work-updates tab uses the same inbox and retains batch announcements. Operational notifications open the permitted activity/audit page; they are not new approval records or external messages.

## Consistent student metrics

`/api/learning-work/workspace` returns `learningMetrics` using the same current-work calculations as V6 work reports. Dashboard and learning insights share a formatter, preserve valid zero values, exclude draft evaluations and label legacy published results separately. Legacy records remain available without inflating current evaluation counts. Attendance totals include held classes with present/late records; excused classes are separate.

## Loading

Route components load on demand. Student/admin/trainer/management shells keep their navigation visible while a page loads. Teaching previews, the classroom and the full lesson reader are not required to load the initial login shell.

The measured startup JavaScript is approximately 244 KB / 77 KB gzip, compared with the reviewed 1,569 KB / 362 KB gzip entry. This measures JavaScript transfer size, not a browser timing benchmark. CSS and content/classroom downloads are separate. Large on-demand classroom/content chunks remain.

The production manifest is checked by `npm run verify:bundle`: the static startup graph must stay below 350 KB raw and 120 KB gzip, and must not pull the course reader/catalog/classroom into startup. This check is also included in `test:v6`.

## Dependency treatment

Pinned overrides update lodash-es to 4.18.1, Excalidraw's Nano ID 3 to 3.3.20, the Mermaid converter's Nano ID 4 dependency to 5.1.16, KaTeX to 0.18.2 and image-size to 2.0.3. The converter uses Nano ID's unchanged no-argument named API. PptxGenJS's shipped browser/ESM exporter does not import image-size; this application's export path supplies PNG data with explicit dimensions. Actual multi-page PDF and image-slide PPTX creation remain regression-tested.

Production npm audit flags decreased from 16 packages (11 high, 3 moderate, 2 low) to 2 moderate packages, with no high or critical package findings remaining. This is a package audit, not proof of absence of vulnerabilities or a Python dependency audit.

The remaining packages are react-router and react-router-dom. The published fixes require migration from Router 6 to Router 7. A forced major routing migration is outside the compatible-update scope. This application uses BrowserRouter, not production SSR hydration; that limits the SSR-specific advisory's applicability, but does not clear the separate open-redirect advisory. Keep these findings open for the routing migration.

Primary advisories:
- https://github.com/advisories/GHSA-r5fr-rjxr-66jc
- https://github.com/advisories/GHSA-28wg-ghj8-5hjv
- https://github.com/advisories/GHSA-238p-pmpm-9mq7
- https://github.com/advisories/GHSA-5p2g-fcmc-qvqq
- https://github.com/advisories/GHSA-wrjc-x8rr-h8h6
- https://github.com/advisories/GHSA-337j-9hxr-rhxg

## Verification and activation

The full validation command exercises the production build, packaging, startup budget, UI/catalog tests, and the same disposable-database workflow suite against both backend copies. Focused inbox tests cover ownership, MFA, organization boundaries, inaccessible batches, 100+ records, cursor validation, independent saved read state, legacy read compatibility, bulk-read cutoffs, and draft/published metrics. Classroom checks exercise conversion IDs, safe math, PDF and PPTX output.

Validation passed: production build, 29-file hosted packaging check, startup bundle budget, 135 UI checks, 6 catalog checks, and 237 backend workflow tests against each deployment copy. Final focused inbox/metrics regressions also passed against each copy after the request-cache optimization.

Tests use temporary accounts/databases/artifact folders. The existing local API process has not been restarted. A coordinated backend restart is required to activate the new routes and create the additive receipt table in a running installation. Take a database backup as part of that activation. No production deployment was performed.

> Current connected workflow: see [VERSION4.md](VERSION4.md). Earlier release notes below are retained for history.

# Management Portal — V3 foundation

## Entry and identity

- Management sign-in: `/management/login`.
- Customer directory (default landing page): `/management/organizations`.
- Learning / organization sign-in remains `/login`.
- Platform management memberships are separate from organization memberships and from the existing trainer–student reporting chain.
- The existing campus identity `oriviancampus@gmail.com` is the local platform owner. Its existing password is unchanged. No password is stored in source code.

Use dedicated management staff identities; an organization-member identity cannot also be assigned platform-management access in this foundation.

The owner must enroll a time-based authenticator before opening customer records. Choose **Set up authenticator**, scan the displayed QR code in an authenticator app (or use the manual-key fallback; TOTP, 6 digits, 30 seconds), then enter the current code. Later sign-ins require a fresh code. Management-verified tokens expire after eight hours. Codes cannot be replayed; repeated failures trigger a five-minute lockout.

MFA enrollment for the real account is left to the account holder. Automated tests enroll only temporary test identities. Do not share the setup key or authenticator codes in chat.

For the temporary local authenticator skip and how to restore verification, see [Admin Portal · Temporary local authenticator skip](ADMIN_PORTAL.md#temporary-local-authenticator-skip).

## First customer workflow

1. Sign in as Management and complete MFA.
2. **Plans:** create a real package, currency, price and enabled-member allowances. No sample prices or organizations are seeded. Reusing a plan name creates a new immutable version.
3. **Organizations → Create organization:** enter contacts, country, timezone, plan and trial/paid agreement. Review the summary before creation.
4. Copy the one-time admin invitation code. A compose-email link opens your mail app; the application does not send an email automatically.
5. A new organization admin registers at `/signup` with the matching email and code. Existing admin identities can accept another organization invitation from Team & referrals.
6. Organization admins invite trainers; trainers invite students. Redeeming a code adds an organization membership and a reporting relationship.
7. Use the customer tabs for contacts, administrators, subscription, billing, enabled-seat usage, audit activity and access controls.

Invitations are hashed, expire after seven days and can be used once. Pending invitations do not reserve a seat. Enabled membership admission obtains the organization’s database write lock and checks its plan allowance, including simultaneous registrations. An over-capacity redemption fails without creating the user or consuming the code.

## Ownership and access

Organizations own their customer records. Disabling a membership does not delete the identity, student records, subscriptions or invoices. Other enabled organization admins can continue managing the organization even if the original inviting admin is disabled. Trainers still see only their assigned students.

Suspend/restore/archive actions require a reason and the current organization revision. Stale edits receive a conflict instead of overwriting a newer change. The UI presents the access impact before submission. Restoring an organization requires an enabled admin. The last enabled organization admin cannot be disabled; the primary organization owner must be transferred before its membership can be disabled. Primary-admin transfers are audited.

A suspended member may still sign in to see why access is blocked, and an existing admin can accept a new valid organization invitation. Learning APIs and new SSH sessions remain blocked for suspended organization access. BYO SSH servers and already-running remote processes are not terminated by the portal.

A user identity can hold admin memberships in more than one organization. The API accepts `X-Organization-ID` to select the active organization for new referrals. Without it, an ambiguous multi-organization referral request is rejected. The current organization-admin learning workspace does not yet include an organization-switching dropdown; platform Management can independently operate every organization by its stable ID.

## Commercial records

- Prices and money are stored in integer minor units. This release supports INR, USD, EUR and GBP, all with two decimal places.
- Plan versions are immutable. A subscription change is immediate, requires a reason and checks the destination plan against enabled seat usage. Historical invoice snapshots keep their original plan/version/currency.
- Trial expiry and requested period-end cancellation are evaluated when an authorized management API is used. They update lifecycle state and create a system audit event. A continuously scheduled billing worker is a later deployment concern.
- Subscription lifecycle does not silently suspend an organization or delete data. Access remains an explicit, audited management action.
- Invoices have line items, issue/due dates, totals, paid amount and remaining balance. A downloadable text document is available. This is not a certified tax invoice engine; an authorized billing operator must supply accurate line amounts and applicable tax. Automated tax, discounts, credit notes, refunds and legal/tax compliance workflows are not implemented in this foundation.
- Payments record **verified offline funds already received**. They do not initiate a transfer or charge a card. Each requires invoice, exact amount/currency, unique normalized bank reference, received date and verification evidence.
- Invoice allocation and payment insertion commit in one transaction. Duplicate references, mismatched currencies and overpayments are rejected. Partial payments are supported; amounts remain separate by currency.

## Management roles

The Roles & permissions page displays the exact API capability matrix. Owner can operate all foundation functions. Operations manages customers/access/admins; Billing manages commercial records; Support and Analyst have limited read-only customer/usage access. Billing records are not returned to roles without billing-read permission, including audit payloads.

Only Owner can assign/revoke management memberships for existing staff identities. Changes increment the session epoch, invalidating prior management-verified tokens. The last enabled Owner cannot be removed. Disabling management privileges does not delete an organization identity.

To bootstrap a different existing campus identity locally:

```bash
cd backend
./venv/bin/python provision_management.py --email OPERATOR_EMAIL
```

This is a privileged campus-operator command, not a public registration route. Provision the identity first using the existing local account setup process. Do not grant management access merely because someone has an organization admin account.

## Security and persistence

- Configure a persistent random `SECRET_KEY` for stable login tokens across server restarts.
- MFA secrets are Fernet-encrypted in SQL. Configure `MANAGEMENT_ENCRYPTION_KEY` with a valid Fernet key, or mount a private persistent `MANAGEMENT_PRIVATE_DIR`. The local fallback is `backend/management_private/mfa.key` (directory 0700, file 0600), excluded from Git. Preserve it with the database; losing it requires a controlled campus-operator MFA recovery procedure. Never expose it through the UI.
- Management mutations, exports, invitation acceptance, MFA verification and authenticated denied management operations are audited. Request bodies, passwords, invitation codes and MFA secrets are excluded from audit events.
- Audit records have no ordinary update/delete API. Customer data exports require explicit export permission, apply directory filters and neutralize spreadsheet formula prefixes.
- The normal user role field does not grant management capabilities. Every management operation checks current membership, permissions and MFA server-side.

## Explicitly deferred

The supplied specification defines multiple releases. This implementation is the **management foundation**, not every future integration:

- No payment provider, provider webhooks, automated collection, refunds, credits or bank reconciliation feed.
- No automated email delivery, support-ticket system, announcement scheduling or delivery tracking.
- No managed cloud labs, lab budgets, metered runtime, storage measurements or cost attribution. Existing labs remain customer-owned SSH servers.
- No arbitrary platform-policy editor, background export/invoice jobs, scheduled plan changes, customer impersonation or permanent deletion.

The Integrations and Usage pages show these states as unconnected/not metered rather than fabricated healthy/zero totals. They do not present nonfunctional mutation buttons.

## Validation

```bash
npm run build
npm run test:ui
npm run test:courses
PYTHONPYCACHEPREFIX=/tmp/learnhub-management-cache backend/venv/bin/python -m unittest discover -s backend/tests
SSH_TEST_BACKEND="$PWD/appsail" PYTHONPYCACHEPREFIX=/tmp/learnhub-management-cache backend/venv/bin/python -m unittest discover -s backend/tests
```

Tests use isolated databases and synthetic identities. They cover tenant boundaries, management-vs-admin separation, MFA encryption/replay/lockout, permission and session revocation, last-admin/owner checks, stale revisions, invoice arithmetic, idempotent/concurrent payments, concurrent seat limits, invitation ownership and SSH isolation.

> Current connected workflow: see [VERSION4.md](VERSION4.md). Earlier release notes below are retained for history.

# OrivianCampus — Version 3

## Access hierarchy

| Account | How it is created | Can invite | Can monitor |
| --- | --- | --- | --- |
| Admin | Campus operator uses the local provisioning command | Trainers / experts | Their trainers and those trainers’ students |
| Trainer / expert | Redeems their admin’s email-bound referral code | Students | Their assigned students |
| Student | Redeems their trainer’s email-bound referral code | Nobody | Their own progress |

Each code is random, stored only as a SHA-256 digest, valid for seven days and redeemable once. Codes cannot create admins. The issuer and code determine the account role and parent; submitted role/parent fields cannot override them. Revocation and redemption check ownership on the server. Deactivating an issuer prevents code redemption. Referral creation does not send email automatically: the issuer can copy the code or compose an email using their own mail app.

## First admin

From the project directory:

```bash
cd backend
./venv/bin/python provision_admin.py --email YOUR_ADMIN_EMAIL --name "Campus Administrator"
```

The command prompts locally for a password and confirmation (minimum 12 characters). It never prints the password. Do not pass passwords as command-line arguments or put them in chat. Sign in at `http://127.0.0.1:5173/login`, select Admin, and use the account you just provisioned.

The backend must run with the same database configuration and working directory used for provisioning. Configure a persistent private `DATABASE_URL`, SSH credentials storage, and a random `SECRET_KEY` for deployment. Keep provisioning scripts accessible only to campus operators.

## Invitations and progress

1. Admin signs in → Team & referrals → enters the trainer’s email → generates a code.
2. Trainer registers at `/signup` using that email and code. Trainer ownership is assigned automatically.
3. Trainer signs in → Team & referrals → generates a student code for the student’s email.
4. Student registers with the matching email and code, then learns as usual.
5. Trainer dashboard shows assigned students’ completed curriculum items, study minutes, streaks and last recorded learning time. Expand a student to view course progress.
6. Admin dashboard shows their trainers and the progress of each trainer’s cohort. Expand a trainer to see assigned students.

Only codes created by the current issuer appear in invitation history. Copy a new code before dismissing it; it cannot be retrieved later. Revoke unused codes in invitation history. A wrong email or invalid/expired/revoked code does not create an account. Simultaneous redemption cannot create two accounts.

Managers can read scoped learning progress but cannot change a student’s progress. Personal lesson copies are excluded from manager responses. Progress is stored in SQL alongside membership, so management screens do not depend on another person’s browser storage. Counters represent recorded learning activity, not verified skill or time spent physically present.

## Existing accounts and data

The migration adds `v3_account_memberships`, `v3_referral_invites` and `v3_learning_progress`; it does not delete users, change passwords, erase local learning progress, or reassign accounts. Startup no longer creates demo users. Existing unassigned accounts can sign in but cannot issue invitations until explicitly linked by a campus operator. Historical MongoDB progress is not bulk-imported automatically; existing browser caches remain available and subsequent progress updates sync to SQL.

To approve an existing **admin** without changing its password:

```bash
./venv/bin/python provision_admin.py --email EXISTING_ADMIN_EMAIL --approve-existing
```

To link an existing trainer to an approved admin, or an existing student to an approved trainer:

```bash
./venv/bin/python assign_legacy_account.py --parent-email OWNER_EMAIL --member-email EXISTING_MEMBER_EMAIL
```

This command checks roles, refuses an already-linked account, and preserves credentials and learning data. It does not transfer ownership. Never approve seeded/demo administrators for production; provision real campus accounts instead.

The same backend code and setup scripts are included in `appsail/`. Publishing/hosting is separate from running the local V3 build.

## Validation

```bash
npm run build
npm run test:ui
npm run test:courses
PYTHONPYCACHEPREFIX=/tmp/learnhub-python-cache backend/venv/bin/python -m unittest discover -s backend/tests
SSH_TEST_BACKEND="$PWD/appsail" PYTHONPYCACHEPREFIX=/tmp/learnhub-python-cache backend/venv/bin/python -m unittest discover -s backend/tests
```

Integration tests use temporary databases and test-only accounts. They cover authentication, role escalation, owner isolation, code expiry/revocation/email binding, concurrent redemption, persistent progress and SSH credential isolation.

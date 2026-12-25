# Standalone internship portal

The Orivian Campus internship intake, assessment and admin portal run without
LearnHub authentication, APIs, or application database. Applicant records are
stored in the dedicated MongoDB database `oriviancampus_internship`. It uses the
MongoDB cluster URI under the internship-only `INTERNSHIP_MONGODB_URI` setting;
it never reads a generic `MONGODB_URI` or selects LearnHub's database. The portal
creates its own `internship_applications`, `internship_admin_attempts` and
`internship_settings` collections and indexes.

## How it fits together

- `/internship/`: public page and application form.
- `/internship/?assessment=<reference>`: ten-question screening test (five shared,
  five for the role; 70% to pass; one attempt unless the team allows another).
- `/internship/?view=status`: My application. Applicants open it with their
  reference ID and email to see their stage, messages, courses and feedback, and to
  submit project links. No email is sent when the team changes something here.
- `/internship/admin.html`: team portal. **Applicants** handles review; **Programme
  details** opens or closes applications and edits dates, mode, stipend, contact
  and eligibility. Empty details are left off the public page.
- `api/internship.js` serves every `/api/internship/*` address through a rewrite
  in `vercel.json`. Questions are in `api/_internship/questions.js`.

## Configure the independent admin account

Run `npm run configure:internship` in a trusted terminal. It privately prompts
for the exact MongoDB Atlas URI, admin email, and a new admin password. It
verifies access to the dedicated database, creates only this app's collections
and indexes, and writes `.env.local` with owner-only file permissions. It will
not overwrite an existing `.env.local`, and it does not print credentials. Use a
new admin password; do not reuse one pasted into a chat.

## Configure storage and deploy

1. In MongoDB Atlas, ensure the database user's password is exact and URL-encode
   special characters in the URI. Set a network access rule suitable for the
   Orivian Campus production functions. The app selects only its dedicated
   database; it does not query or modify LearnHub's database or collections.
2. Add these environment variables to the Orivian Campus Vercel project:
   `INTERNSHIP_MONGODB_URI` (cluster connection URI), `INTERNSHIP_ADMIN_EMAIL`,
   `INTERNSHIP_ADMIN_PASSWORD_HASH`, and `INTERNSHIP_SESSION_SECRET`.
3. Deploy the app and its `/api/internship/*` functions together. The functions
   create the collections and indexes on first use. Use HTTPS in production.

The admin session is an eight-hour, signed, `HttpOnly`, `SameSite=Strict` cookie.
The password is verified with scrypt. Login attempts are rate limited using the
dedicated database. The browser stores no admin token. Sign out clears the cookie.

Applications are saved to the dedicated database. The browser then sends a courtesy
copy to the internship inbox through FormSubmit; if that fails, the application is
still saved. The copy is never sent from a development server. Course
assignments in the admin portal are tracking metadata; they do not create learner
accounts or grant access in another service.

## Local preview

`npm run dev:dashboard` (port 4170) works without any setup. When the internship
settings are missing it uses a local test store in `dashboard/.internship-dev/`
(git-ignored) and writes a random admin sign-in to `admin.json` in that folder.
This never runs in production: there, missing settings make the service answer
"temporarily unavailable" and the form keeps the applicant's draft.

To develop against MongoDB instead, run `npm run configure:internship` and restart.
Never commit `.env.local`.

Tests: `node --test dashboard/tests/internship*.test.mjs`.

## Existing records

Applications previously stored in LearnHub are not read, copied, or migrated by
this standalone portal. This avoids any runtime connection to LearnHub; move old
records only through a separately approved export/import process if needed.

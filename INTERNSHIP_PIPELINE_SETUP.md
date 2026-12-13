# Standalone internship portal

The Orivian Campus internship intake, assessment and admin portal run without
LearnHub authentication, APIs, or application database. Applicant records are
stored in the dedicated MongoDB database `oriviancampus_internship`. It uses the
MongoDB cluster URI under the internship-only `INTERNSHIP_MONGODB_URI` setting;
it never reads a generic `MONGODB_URI` or selects LearnHub's database. The portal
creates its own `internship_applications` and `internship_admin_attempts`
collections and indexes.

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
   create the two collections and indexes on first use. Use HTTPS in production.

The admin session is an eight-hour, signed, `HttpOnly`, `SameSite=Strict` cookie.
The password is verified with scrypt. Login attempts are rate limited using the
dedicated database. The browser stores no admin token. Sign out clears the cookie.

Applications are saved to the dedicated database and sent to the internship
inbox through the form's configured email delivery provider. Screening attempts
are single-use and their score/result are stored with the application. Course
assignments in the admin portal are tracking metadata; they do not create learner
accounts or grant access in another service.

## Local preview

For local development, run `npm run configure:internship`, then restart with
`npm run dev` (port 4183). Never commit `.env.local`.
Without the internship-specific Mongo URI and admin configuration, the admin
login and application writes fail closed with a setup message. The public site
does not fall back to LearnHub settings.

## Existing records

Applications previously stored in LearnHub are not read, copied, or migrated by
this standalone portal. This avoids any runtime connection to LearnHub; move old
records only through a separately approved export/import process if needed.

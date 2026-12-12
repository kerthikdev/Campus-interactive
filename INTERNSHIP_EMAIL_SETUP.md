# Internship application email setup

Applications are sent from a Vercel serverless function to the fixed inbox
`orivianlabs.tech@gmail.com`. The browser never receives the email provider key.
Submitted applications are not saved in this site's storage; the mail provider
delivers the message and the recipient mailbox may retain it. Drafts remain in
the applicant's browser until they submit or clear them.

## Production configuration

1. Create a Resend account and verify the `orivianlabs.tech` sending domain. Add
   the DNS records Resend provides, including SPF and DKIM, before sending.
2. Create a restricted Resend API key that can send from that verified domain.
3. In the Vercel project for Orivian Campus, add these Production environment
   variables under Project Settings → Environment Variables:

   - `RESEND_API_KEY`: the restricted key. Do not use a `VITE_` prefix.
   - `INTERNSHIP_FROM_EMAIL`: for example,
     `Orivian Campus <internships@orivianlabs.tech>`.

4. Leave these variables unset in Preview and Development unless those deployments
   are deliberately meant to deliver real applications to the production inbox.
   The application form stays disabled when the server endpoint reports that email
   delivery is not configured.
5. Redeploy the Production deployment after adding or changing environment
   variables. Open `/api/internship-application` on that deployment and confirm it
   returns `{"enabled":true}`. Do not submit a real application just to test setup.

The API accepts same-origin JSON POST requests, checks the currently enabled
application window, validates every field and role, caps request size, uses a
honeypot and a best-effort per-runtime request limit, and forwards the email to
Resend with an idempotency key. Provider details and applicant data are not written
to server logs or returned by the API. Resend's idempotency window is 24 hours;
retries from the same open form reuse one key.

The rate limiter is in-memory and best-effort because Vercel functions are
stateless and can run in multiple instances. Before promoting the form to a high
volume public launch, add a shared rate-limit service or Vercel Firewall rule and
monitor Resend sending limits. The fixed recipient cannot be changed by a browser
request.

## Local preview

The Vite/static preview does not run the Vercel function, so the form correctly
remains disabled there. API behavior is covered with mocked provider requests in
`dashboard/tests/internship-api.test.mjs`; those tests never send an email.

# Internship application email setup

The application form posts to FormSubmit's AJAX endpoint for
`orivianlabs.tech@gmail.com`. FormSubmit forwards the submitted fields to that inbox;
this site does not keep a submitted copy. Applicant drafts remain in the
applicant's browser until submission or clearing.

## First-time activation

1. Open the production Internship page and submit a clearly labeled test
   application using non-sensitive test details.
2. Check `orivianlabs.tech@gmail.com` for FormSubmit's activation message and confirm
   the form address. FormSubmit may not forward submissions until the recipient
   confirms the first-time activation request.
3. Submit a second test application and verify the message arrives. Remove the
   test email from the inbox afterward.

The form keeps FormSubmit's spam protection enabled and includes a honeypot. Do
not disable CAPTCHA in the FormSubmit dashboard. FormSubmit's documentation says
it retains submissions for 30 days; the recipient mailbox may retain the email
longer. Make the external processing and retention clear to applicants.

Every accepted application includes an `OC-YYYYMMDD-...` reference in the email
subject and body. Applicants see and can copy it after submission. The success
screen offers a prefilled email to request a status update. FormSubmit only
forwards the application email; it does not provide this site with review
statuses, so live online status lookup requires a separate persistent application
store and a staff workflow for updating statuses.

## Changing the temporary recipient

Update `FORM_SUBMIT_RECIPIENT` in `dashboard/internship/application.js`, then
redeploy. The browser sends directly to FormSubmit, so no provider secret or
Vercel environment variable is needed. The current recipient is a temporary
inbox and should be replaced with the intended internship inbox after setup.

## Verification

Automated tests cover field mapping, the fixed recipient, honeypot and form
consent/privacy copy. Do not submit real applicant information as a delivery
test. A production test requires a clearly identified test submission and
confirmation from the recipient inbox owner.

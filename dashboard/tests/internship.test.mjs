import test from 'node:test';
import assert from 'node:assert/strict';
import { applicationNextSteps, deadlineStatus, enabledRoles, isConfigured, validateApplication } from '../internship/helpers.js';
import { applicationStatusRequestHref, createApplicationReference, FORM_SUBMIT_ENDPOINT, formSubmitPayload, renderApplication } from '../internship/application.js';

test('configuration values hide empty and owner TODO placeholders', () => {
  assert.equal(isConfigured(''), false);
  assert.equal(isConfigured('TODO_OWNER: cohort'), false);
  assert.equal(isConfigured('Remote'), true);
  assert.deepEqual(enabledRoles([{ id: 'x', title: 'X', enabled: true }, { id: 'y', title: 'Y', enabled: false }]).map(({ id }) => id), ['x']);
});

test('deadline status handles absent, future, today and past dates', () => {
  const now = Date.parse('2026-12-12T12:00:00.000Z');
  assert.equal(deadlineStatus('', now), null);
  assert.deepEqual(deadlineStatus('2026-12-13', now), { state: 'open', days: 1, label: '1 day left' });
  assert.deepEqual(deadlineStatus('2026-12-12', now), { state: 'open', days: 0, label: 'Deadline today' });
  assert.equal(deadlineStatus('2026-12-11', now).state, 'closed');
});

test('post-application next steps come from the configured timeline and omit Apply', () => {
  assert.deepEqual(applicationNextSteps([
    { title: 'Apply', date: '' },
    { title: 'Screening task', date: 'Within 5 days' },
    { title: 'Interview', date: '' },
    { title: 'Offer decision', date: 'Week 2' },
    { title: 'Onboarding', date: 'Week 3' },
  ]), [
    { title: 'Screening task', date: 'Within 5 days' },
    { title: 'Interview' },
    { title: 'Offer decision', date: 'Week 2' },
  ]);
});

test('closed applications show a contact path when configured and never collect applicant data', () => {
  const html = renderApplication({ internship: { open: false, contact: { email: 'team@example.com' } }, roles: [] });
  assert.match(html, /Applications closed/);
  assert.match(html, /Get notified about the next cohort/);
  assert.match(html, /mailto:team@example.com/);
  assert.doesNotMatch(html, /<form|<input/);
  const withoutContact = renderApplication({ internship: { open: false, contact: {} }, roles: [] });
  assert.match(withoutContact, /contact for next-cohort updates will be published/);
});

test('application form clearly explains independent database storage and email delivery', () => {
  const html = renderApplication({ internship: { open: true, contact: {}, apply: {} }, roles: [] });
  assert.match(html, /id="internship-form"/);
  assert.doesNotMatch(html, /<fieldset disabled/);
  assert.match(html, /Applications are saved in the Orivian Campus internship portal database/);
  assert.match(html, /emailed to orivianlabs\.tech@gmail\.com/);
  assert.match(html, /name="_honey"/);
  assert.match(html, /may store my application for internship review and share it with FormSubmit/);
  assert.match(html, /Your draft stays in this browser/);
  assert.match(html, /id="submission-status"/);
  assert.equal(FORM_SUBMIT_ENDPOINT, 'https://formsubmit.co/ajax/orivianlabs.tech@gmail.com');
});

test('FormSubmit payload contains the application fields and reply-to without secrets', () => {
  const referenceId = createApplicationReference(new Date('2026-12-13T10:00:00Z'), 'abcd-1234-ef56-7890');
  assert.equal(referenceId, 'OC-20261213-ABCD1234EF567890');
  const payload = formSubmitPayload({
    name: 'Sam Example', email: 'sam@example.com', phone: '', college: 'Example College',
    degreeYear: 'BSc, year 3', city: 'Pune', hours: '8', url: '', why: 'A practical motivation statement.',
    completedCourses: ['lx'],
  }, { title: 'DevOps Engineering' }, referenceId);
  assert.equal(payload.reference_id, referenceId);
  assert.match(payload._subject, new RegExp(referenceId));
  assert.equal(payload.name, 'Sam Example');
  assert.equal(payload.email, 'sam@example.com');
  assert.equal(payload._replyto, 'sam@example.com');
  assert.equal(payload.internship_role, 'DevOps Engineering');
  assert.equal(payload.phone, 'Not provided');
  assert.equal(payload.completed_courses, 'Linux');
  assert.equal(payload._honey, '');
  assert.equal(payload._template, 'table');
  assert.doesNotMatch(JSON.stringify(payload), /api[_-]?key|resend/i);
  assert.match(decodeURIComponent(applicationStatusRequestHref(referenceId)), /Internship application status/);
  assert.match(decodeURIComponent(applicationStatusRequestHref(referenceId)), /Reference ID: OC-20261213-ABCD1234/);
});

test('application validation covers required values, contact formats, hours and consent', () => {
  const valid = {
    name: 'Sam Example', email: 'sam@example.com', college: 'Example College', degreeYear: 'BSc, year 3',
    city: 'Pune', role: 'devops', hours: '8', url: 'https://example.com/profile',
    why: 'I want to practice connecting the systems topics I have learned in a practical project.', consent: true,
  };
  assert.deepEqual(validateApplication(valid), {});
  assert.equal(validateApplication({ ...valid, email: 'not-an-email' }).email, 'Enter a valid email address.');
  assert.equal(validateApplication({ ...valid, url: 'javascript:alert(1)' }).url, 'Enter a complete URL starting with https://.');
  assert.equal(validateApplication({ ...valid, hours: '0' }).hours, 'Enter at least one hour per week.');
  assert.equal(validateApplication({ ...valid, why: 'Too short.' }).why, 'Please write at least 50 characters.');
  assert.equal(validateApplication({ ...valid, consent: false }).consent, 'Please agree before continuing.');
  assert.ok(validateApplication({}).name);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { createApplicationHandler } from '../../api/internship-application.js';

const env = {
  RESEND_API_KEY: 'test_secret_never_returned',
  INTERNSHIP_FROM_EMAIL: 'Orivian Campus <internships@orivianlabs.tech>',
};
const application = {
  name: 'Sam Example', email: 'sam@example.com', phone: '', college: 'Example University',
  degreeYear: 'BSc IT, year 3', city: 'Pune', role: 'devops', hours: '8',
  url: 'https://example.com/profile', completedCourses: ['lx', 'git'],
  why: 'I want to apply my course knowledge by building and explaining practical systems.', consent: true,
  companyWebsite: '',
};
let clientNumber = 1;
function post(payload = application, headers = {}) {
  return new Request('https://campus.example/api/internship-application', {
    method: 'POST', headers: {
      origin: 'https://campus.example', host: 'campus.example', 'x-forwarded-for': `192.0.2.${clientNumber++}`,
      'content-type': 'application/json', 'idempotency-key': 'application-test-123456', ...headers,
    }, body: JSON.stringify(payload),
  });
}

test('status endpoint reveals only whether email delivery is configured', async () => {
  const handle = createApplicationHandler({ env });
  assert.deepEqual(await (await handle(new Request('https://campus.example/api/internship-application'))).json(), { enabled: true });
  const disabled = createApplicationHandler({ env: {} });
  assert.deepEqual(await (await disabled(new Request('https://campus.example/api/internship-application'))).json(), { enabled: false });
});

test('valid application emails the fixed inbox and returns no applicant data', async () => {
  let sent;
  const handle = createApplicationHandler({ env, now: () => Date.parse('2026-12-12T12:00:00Z'), fetchImpl: async (url, options) => {
    sent = { url, options };
    return new Response(JSON.stringify({ id: 'mail_123' }), { status: 200 });
  } });
  const response = await handle(post());
  assert.equal(response.status, 201);
  const result = await response.json();
  assert.deepEqual(result, { ok: true, applicationId: 'mail_123' });
  assert.equal(sent.url, 'https://api.resend.com/emails');
  assert.equal(sent.options.headers.authorization, 'Bearer test_secret_never_returned');
  assert.equal(sent.options.headers['idempotency-key'], 'application-test-123456');
  const mail = JSON.parse(sent.options.body);
  assert.deepEqual(mail.to, ['orivianlabs.tech@gmail.com']);
  assert.equal(mail.reply_to, 'sam@example.com');
  assert.match(mail.text, /Sam Example/);
  assert.match(mail.text, /Linux, Git & GitHub/);
  assert.doesNotMatch(JSON.stringify(result), /Sam Example|sam@example.com|test_secret/);
});

test('rejects cross-origin, malformed, incomplete, oversized and unconfigured submissions without sending', async () => {
  let calls = 0;
  const handle = createApplicationHandler({ env, fetchImpl: async () => { calls += 1; return new Response('{}'); } });
  assert.equal((await handle(post(application, { origin: 'https://attacker.example' }))).status, 403);
  assert.equal((await handle(post({ ...application, consent: false }))).status, 422);
  assert.equal((await handle(post({ ...application, role: 'admin' }))).status, 422);
  assert.equal((await handle(post({ ...application, why: 'short' }))).status, 422);
  assert.equal((await handle(post({ ...application, email: 'not-an-email' }))).status, 422);
  assert.equal((await handle(post({ ...application, why: 'x'.repeat(601) }))).status, 422);
  assert.equal((await handle(post(application, { 'idempotency-key': '' }))).status, 400);
  assert.equal((await handle(post({ ...application, why: 'x'.repeat(13_000) }))).status, 413);
  const unconfigured = createApplicationHandler({ env: {}, fetchImpl: async () => { calls += 1; } });
  assert.equal((await unconfigured(post())).status, 503);
  assert.equal(calls, 0);
});

test('honeypot is accepted without delivery and provider errors do not expose secrets', async () => {
  let calls = 0;
  const handle = createApplicationHandler({ env, fetchImpl: async () => { calls += 1; return new Response('provider secret detail', { status: 500 }); } });
  assert.equal((await handle(post({ ...application, companyWebsite: 'bot filled this' }))).status, 202);
  const response = await handle(post());
  assert.equal(response.status, 502);
  assert.doesNotMatch(await response.text(), /provider secret|test_secret/);
  assert.equal(calls, 1);
});

test('rejects missing idempotency key and applies a best-effort rate limit', async () => {
  let calls = 0;
  const handle = createApplicationHandler({ env, fetchImpl: async () => { calls += 1; return new Response('{"id":"ok"}'); } });
  assert.equal((await handle(post(application, { 'idempotency-key': '' }))).status, 400);
  for (let i = 0; i < 5; i += 1) assert.equal((await handle(post(application, { 'x-forwarded-for': `192.0.2.${i}` }))).status, 201);
  for (let i = 0; i < 5; i += 1) assert.equal((await handle(post(application, { 'x-forwarded-for': '192.0.2.99' }))).status, 201);
  assert.equal((await handle(post(application, { 'x-forwarded-for': '192.0.2.99' }))).status, 429);
  assert.equal(calls, 10);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { promisify } from 'node:util';
import { randomBytes, scrypt as scryptCallback } from 'node:crypto';
import { createInternshipApi } from '../../api/internship/[...path].js';

const scrypt = promisify(scryptCallback);
const email = 'admin@example.com';
const password = 'a-fresh-test-password-123';
const salt = randomBytes(16).toString('hex');
const digest = await scrypt(password, salt, 64, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
const env = {
  INTERNSHIP_MONGODB_URI: 'mongodb://test.invalid', INTERNSHIP_MONGODB_DATABASE: 'oriviancampus_test', INTERNSHIP_ADMIN_EMAIL: email,
  INTERNSHIP_ADMIN_PASSWORD_HASH: `scrypt:${salt}:${Buffer.from(digest).toString('hex')}`,
  INTERNSHIP_SESSION_SECRET: randomBytes(48).toString('base64url'),
};

function mockStore({ persistApplications = false } = {}) {
  const calls = [];
  const applications = [];
  return {
    calls, applications,
    async recordLoginAttempt(bucket) { calls.push(['recordLoginAttempt', bucket]); return 1; },
    async clearLoginAttempt(bucket) { calls.push(['clearLoginAttempt', bucket]); },
    async upsertApplication(input) {
      calls.push(['upsertApplication', input]);
      const existing = applications.find(row => row.intakeKey === input.intakeKey);
      if (existing) return existing.referenceId;
      if (persistApplications) applications.push({ id: input.id, referenceId: input.referenceId, intakeKey: input.intakeKey, details: input.details, createdAt: input.createdAt, status: 'assessment_pending', assessmentScore: null, assessmentSubmitted: false, assignedCourses: [], projects: [], certificationStatus: 'not_started', certificationNote: '' });
      return input.referenceId;
    },
    async listApplications({ status, q, limit, offset }) {
      calls.push(['listApplications', { status, q, limit, offset }]);
      const filtered = applications.filter(row => (!status || row.status === status) && (!q || `${row.details.name} ${row.details.email} ${row.referenceId}`.toLowerCase().includes(q.toLowerCase())));
      return { items: filtered.slice(offset, offset + limit), total: filtered.length, summary: Object.fromEntries(Object.entries(applications.reduce((counts, row) => { counts[row.status] = (counts[row.status] || 0) + 1; return counts; }, {}))) };
    },
    async getApplicationById(id) { calls.push(['getApplicationById', id]); return applications.find(row => row.id === id) || null; },
    async getApplicationByReference(referenceId) { return applications.find(row => row.referenceId === referenceId) || null; },
    async updateProgress(id, values) { const row = applications.find(item => item.id === id && item.assessmentScore >= 70); if (!row) return null; Object.assign(row, values); return row; },
    async submitAssessment(id, score, status) { const row = applications.find(item => item.id === id && !item.assessmentSubmitted); if (!row) return null; Object.assign(row, { assessmentScore: score, assessmentSubmitted: true, status }); return row; },
  };
}

function request(path, { method = 'GET', body, headers = {}, origin = 'https://campus.example' } = {}) {
  return new Request(`https://campus.example/api/internship/${path}`, {
    method,
    headers: { ...(method !== 'GET' ? { origin, 'content-type': 'application/json' } : {}), ...headers },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}

test('standalone API does not fall back to LearnHub when its own database is absent', async () => {
  const api = createInternshipApi({ env: { MONGODB_URI: 'mongodb://learnhub-config-must-not-be-used', INTERNSHIP_ADMIN_EMAIL: email, INTERNSHIP_ADMIN_PASSWORD_HASH: env.INTERNSHIP_ADMIN_PASSWORD_HASH, INTERNSHIP_SESSION_SECRET: env.INTERNSHIP_SESSION_SECRET } });
  const response = await api(request('admin/login', { method: 'POST', body: { email, password } }));
  assert.equal(response.status, 503);
  assert.match((await response.json()).detail, /own database and server-side admin settings/);
});

test('local base64 Mongo URI configuration is recognized without using a generic LearnHub URI', async () => {
  const localEnv = { ...env, INTERNSHIP_MONGODB_URI: undefined, INTERNSHIP_MONGODB_URI_B64: Buffer.from('mongodb+srv://private.example').toString('base64'), MONGODB_URI: 'mongodb://must-not-be-used' };
  const api = createInternshipApi({ env: localEnv, store: mockStore() });
  assert.equal((await api(request('admin/session'))).status, 401);
});

test('admin login issues an HttpOnly cookie and protects the admin API without browser storage tokens', async () => {
  const store = mockStore();
  const api = createInternshipApi({ env, store, now: () => Date.parse('2026-12-13T00:00:00Z') });
  const rejected = await api(request('admin/login', { method: 'POST', body: { email: 'wrong@example.com', password } }));
  assert.equal(rejected.status, 401);
  assert.deepEqual(await (await api(request('admin/session'))).json(), { detail: 'Sign in to continue.' });
  const login = await api(request('admin/login', { method: 'POST', body: { email, password } }));
  assert.equal(login.status, 200);
  const cookie = login.headers.get('set-cookie');
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Strict/);
  assert.doesNotMatch(JSON.stringify(await login.json()), /token|password/i);
  const sessionCookie = cookie.split(';')[0];
  const session = await api(request('admin/session', { headers: { cookie: sessionCookie } }));
  assert.deepEqual(await session.json(), { email });
  const logout = await api(request('admin/logout', { method: 'POST', body: {}, headers: { cookie: sessionCookie } }));
  assert.match(logout.headers.get('set-cookie'), /Max-Age=0/);
  assert.ok(store.calls.every(([operation]) => !/LEARNHUB/i.test(operation)));
});

test('admin login rejects cross-origin requests and bad passwords', async () => {
  const api = createInternshipApi({ env, store: mockStore() });
  assert.equal((await api(request('admin/login', { method: 'POST', origin: 'https://attacker.example', body: { email, password } }))).status, 403);
  assert.equal((await api(request('admin/login', { method: 'POST', body: { email, password: 'wrong-password' } }))).status, 401);
});

test('application submissions require consent and save idempotently to the standalone table', async () => {
  const store = mockStore();
  const api = createInternshipApi({ env, store, now: () => Date.parse('2026-12-13T00:00:00Z') });
  const body = {
    name: 'Sam Example', email: 'sam@example.com', phone: '', college: 'Example University', degreeYear: 'BSc IT, year 3',
    city: 'Pune', role: 'devops', hours: '8', url: 'https://example.com/profile',
    completedCourses: ['lx'], why: 'I want to apply my course knowledge to practical systems and learn with a mentor.', consent: true,
  };
  const headers = { 'idempotency-key': 'application-test-123456' };
  assert.equal((await api(request('applications', { method: 'POST', body: { ...body, consent: false }, headers }))).status, 422);
  const response = await api(request('applications', { method: 'POST', body, headers }));
  assert.equal(response.status, 201);
  assert.match((await response.json()).referenceId, /^OC-20261213-[A-F0-9]{16}$/);
  assert.equal(store.calls.filter(([operation]) => operation === 'upsertApplication').length, 1);
});

test('a submitted application appears in the authenticated admin applicant list', async () => {
  const store = mockStore({ persistApplications: true });
  const api = createInternshipApi({ env, store, now: () => Date.parse('2026-12-13T00:00:00Z') });
  const login = await api(request('admin/login', { method: 'POST', body: { email, password } }));
  const sessionCookie = login.headers.get('set-cookie').split(';')[0];
  const body = {
    name: 'Sam Example', email: 'sam@example.com', phone: '', college: 'Example University', degreeYear: 'BSc IT, year 3',
    city: 'Pune', role: 'devops', hours: '8', url: 'https://example.com/profile', completedCourses: ['lx'],
    why: 'I want to apply my course knowledge to practical systems and learn with a mentor.', consent: true,
  };
  const submitted = await api(request('applications', { method: 'POST', body, headers: { 'idempotency-key': 'application-visible-123456' } }));
  const referenceId = (await submitted.json()).referenceId;
  const response = await api(request('admin/applications?limit=50&offset=0', { headers: { cookie: sessionCookie } }));
  const list = await response.json();
  assert.equal(response.status, 200);
  assert.equal(list.total, 1);
  assert.equal(list.items[0].referenceId, referenceId);
  assert.equal(list.items[0].name, body.name);
  assert.equal(list.items[0].email, body.email);
  assert.equal(list.items[0].status, 'assessment_pending');
});

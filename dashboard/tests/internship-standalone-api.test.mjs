import test from 'node:test';
import assert from 'node:assert/strict';
import { promisify } from 'node:util';
import { randomBytes, scrypt as scryptCallback } from 'node:crypto';
import { createLocalStore } from '../internship-dev-store.mjs';
import { QUESTION_ROLES, questionsFor } from '../../api/_internship/questions.js';
import { INTERNSHIP } from '../internship/data.js';
import handler, { createInternshipApi } from '../../api/internship.js';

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

function mockStore() {
  const calls = [], store = createLocalStore();
  return new Proxy(store, { get: (target, name) => name === 'calls' ? calls : typeof target[name] === 'function' ? (...args) => { calls.push([name, ...args]); return target[name](...args); } : target[name] });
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

const applicant = {
  name: 'Asha Example', email: 'Asha@Example.com', college: 'Example College', degreeYear: 'BSc, year 3', city: 'Pune', role: 'cloud', hours: '12', url: '',
  why: 'I want to practise cloud work on a real project\nand learn from the feedback of a team.', consent: true, completedCourses: ['aws'],
};
async function portal() {
  const store = createLocalStore(); const api = createInternshipApi({ env, store });
  const login = await api(request('admin/login', { method: 'POST', body: { email, password } }));
  const cookie = login.headers.get('set-cookie').split(';')[0];
  let n = 0;
  return {
    store, api, call: async (path, options = {}) => { const r = await api(request(path, options)); return { status: r.status, body: await r.json() }; },
    async admin(path, options = {}) { return this.call(`admin/${path}`, { ...options, headers: { cookie } }); },
    async apply(changes = {}) { return this.call('applications', { method: 'POST', body: { ...applicant, ...changes }, headers: { 'idempotency-key': `test-key-${String(++n).padStart(10, '0')}` } }); },
    async test(ref, role, correct) {
      const answers = Object.fromEntries(questionsFor(role).map((q, i) => [q.id, i < correct ? q.answer : (q.answer + 1) % 4]));
      return this.call(`assessment/${ref}`, { method: 'POST', body: { answers } });
    },
  };
}
const patchOf = (c, changes) => ({ updatedAt: c.updatedAt, status: c.status, assignedCourses: c.assignedCourses, projects: c.projects, certificationStatus: c.certificationStatus, certificationNote: c.certificationNote, ...changes });

test('every enabled role has its own valid question set and answers never reach the browser', async () => {
  assert.deepEqual([...QUESTION_ROLES].sort(), INTERNSHIP.tracks.map(({ id }) => id).sort());
  for (const role of QUESTION_ROLES) {
    const questions = questionsFor(role);
    assert.equal(questions.length, 10); assert.equal(new Set(questions.map(({ id }) => id)).size, 10);
    for (const q of questions) { assert.equal(new Set(q.choices).size, 4); assert.ok(q.answer >= 0 && q.answer < 4); }
  }
  const p = await portal(); const { body } = await p.apply();
  const view = await p.call(`assessment/${body.referenceId}`);
  assert.equal(view.body.questions.length, 10); assert.ok(view.body.questions.some(({ id }) => id === 'cloud-iam'));
  assert.doesNotMatch(JSON.stringify(view.body), /"answer"/);
});

test('full journey: apply, pass, review, assign, submit work, approve', async () => {
  const p = await portal(); const ref = (await p.apply()).body.referenceId;
  assert.equal((await p.test(ref, 'cloud', 7)).body.result, 'passed');
  assert.equal((await p.test(ref, 'cloud', 10)).status, 409);
  let c = (await p.admin('applications')).body.items[0];
  assert.equal(c.motivation, applicant.why);
  c = (await p.admin(`applications/${c.id}`, { method: 'PATCH', body: patchOf(c, { status: 'projects', assignedCourses: ['aws'], projects: [{ title: 'Landing zone', status: 'not_started' }], applicantMessage: 'Welcome', adminNote: 'private remark' }) })).body;
  const access = { referenceId: ref.toLowerCase(), email: 'asha@example.com' };
  let mine = await p.call('workspace', { method: 'POST', body: access });
  assert.equal(mine.body.message, 'Welcome'); assert.doesNotMatch(JSON.stringify(mine.body), /private remark|motivation|phone/);
  const projectId = mine.body.projects[0].id;
  assert.equal((await p.call('workspace/projects', { method: 'POST', body: { ...access, projectId, url: 'javascript:alert(1)' } })).status, 422);
  mine = await p.call('workspace/projects', { method: 'POST', body: { ...access, projectId, url: 'https://github.com/asha/zone', note: 'Done' } });
  assert.equal(mine.body.projects[0].status, 'submitted');
  // the admin still has the older copy open: saving it must not overwrite the submission
  assert.equal((await p.admin(`applications/${c.id}`, { method: 'PATCH', body: patchOf(c, {}) })).status, 409);
  c = (await p.admin('applications')).body.items[0];
  c = (await p.admin(`applications/${c.id}`, { method: 'PATCH', body: patchOf(c, { projects: [{ ...c.projects[0], status: 'approved', url: 'https://evil.example', feedback: 'Good' }] }) })).body;
  assert.equal(c.projects[0].url, 'https://github.com/asha/zone');
  assert.equal((await p.call('workspace/projects', { method: 'POST', body: { ...access, projectId, url: 'https://github.com/asha/two' } })).status, 409);
  assert.deepEqual(c.history.map(({ status }) => status), ['assessment_pending', 'assessment_passed', 'projects']);
});

test('applicants who did not pass can be rejected or retested, not advanced', async () => {
  const p = await portal(); const ref = (await p.apply()).body.referenceId;
  assert.equal((await p.test(ref, 'cloud', 6)).body.result, 'failed');
  let c = (await p.admin('applications')).body.items[0];
  assert.equal((await p.admin(`applications/${c.id}`, { method: 'PATCH', body: patchOf(c, { status: 'learning' }) })).status, 409);
  assert.equal((await p.admin(`applications/${c.id}`, { method: 'PATCH', body: patchOf(c, { assignedCourses: ['aws'] }) })).status, 409);
  c = (await p.admin(`applications/${c.id}`, { method: 'PATCH', body: patchOf(c, { status: 'rejected' }) })).body;
  assert.equal(c.status, 'rejected');
  c = (await p.admin(`applications/${c.id}/reset-assessment`, { method: 'POST', body: {} })).body;
  assert.equal(c.status, 'assessment_pending');
  assert.equal((await p.test(ref, 'cloud', 10)).body.score, 100);
});

test('private routes refuse guesses, missing sessions and duplicate applications', async () => {
  const p = await portal(); const ref = (await p.apply()).body.referenceId;
  assert.equal((await p.call('workspace', { method: 'POST', body: { referenceId: ref, email: 'other@example.com' } })).status, 404);
  assert.equal((await p.call('workspace', { method: 'POST', body: { referenceId: { $ne: null }, email: { $ne: null } } })).status, 404);
  assert.equal((await p.call('workspace', { method: 'POST', body: { referenceId: ref, email: 'asha@example.com' } , origin: 'https://evil.example' })).status, 403);
  assert.equal((await p.apply()).body.code, 'duplicate');
  assert.equal((await p.apply({ role: 'devops' })).status, 201);
  const { id } = (await p.admin('applications?role=cloud')).body.items[0];
  for (const [path, method] of [[`applications/${id}`, 'DELETE'], [`applications/${id}`, 'GET'], ['program', 'PUT'], [`applications/${id}/reset-assessment`, 'POST']]) assert.equal((await p.call(`admin/${path}`, { method, ...(method === 'GET' ? {} : { body: {} }) })).status, 401);
  assert.equal((await p.admin(`applications/${id}`, { method: 'DELETE', body: {} })).status, 200);
  assert.equal((await p.admin('applications')).body.total, 1);
  let last; for (let i = 0; i < 61; i += 1) last = await p.call('workspace', { method: 'POST', body: { referenceId: 'OC-20260101-0000000000000000', email: 'x@example.com' } });
  assert.equal(last.status, 429);
});

test('programme details are validated, published and control whether applications are accepted', async () => {
  const p = await portal();
  assert.equal((await p.call('program')).body.accepting, true);
  assert.doesNotMatch(JSON.stringify((await p.call('program')).body), /TODO/);
  assert.equal((await p.admin('program', { method: 'PUT', body: { open: true, deadline: '2026-02-31' } })).status, 422);
  assert.equal((await p.admin('program', { method: 'PUT', body: { open: false, cohort: 'Spring', eligibility: ['Students'] } })).status, 200);
  const shown = (await p.call('program')).body;
  assert.equal(shown.program.cohort, 'Spring'); assert.equal(shown.accepting, false);
  assert.equal((await p.apply()).status, 409);
});

test('the Vercel entry serves nested paths from either the original or the rewritten URL', async () => {
  for (const url of ['/api/internship/assessment/OC-1', '/api/internship?path=assessment/OC-1', '/api/internship/program']) {
    let text; const res = { setHeader() {}, end(value) { text = value; } };
    await handler({ url, method: 'GET', headers: { host: 'campus.example' } }, res);
    assert.notEqual(JSON.parse(text).detail, 'Endpoint not found.');
  }
  const res = { setHeader() {}, end() {} };
  await handler({ url: '/api/internship/applications', method: 'POST', headers: { host: 'campus.example', origin: 'https://campus.example', 'content-type': 'application/json' }, get body() { throw new Error('bad json'); } }, res);
  assert.equal(res.statusCode, 400);
});

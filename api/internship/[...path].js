import { MongoClient } from 'mongodb';
import { createHash, createHmac, randomBytes, randomUUID, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { COURSE_LINKS, INTERNSHIP } from '../../dashboard/internship/data.js';
import { deadlineStatus, enabledRoles } from '../../dashboard/internship/helpers.js';

const scrypt = promisify(scryptCallback);
const COOKIE = 'oc_internship_admin';
const SESSION_SECONDS = 8 * 60 * 60;
const PASS_MARK = 70;
const SETUP_ERROR = 'Admin sign-in is unavailable until this portal has its own database and server-side admin settings. This is a setup issue, not an incorrect password.';
const QUESTIONS = [
  { id: 'linux-path', prompt: 'Which command prints the current working directory?', choices: ['pwd', 'cd', 'mkdir', 'whoami'], answer: 0 },
  { id: 'git-stage', prompt: 'Which command stages a file for the next Git commit?', choices: ['git push', 'git add', 'git fetch', 'git clone'], answer: 1 },
  { id: 'network-dns', prompt: 'Which system translates a domain name into an IP address?', choices: ['DNS', 'SSH', 'TLS', 'DHCP'], answer: 0 },
  { id: 'http-method', prompt: 'Which HTTP method is commonly used to retrieve a resource?', choices: ['POST', 'PATCH', 'GET', 'DELETE'], answer: 2 },
  { id: 'secret', prompt: 'Where should an application keep a production API secret?', choices: ['Committed source code', 'A public course page', 'A server-side secret store', 'A URL query string'], answer: 2 },
];
const STAGES = ['assessment_pending', 'assessment_passed', 'assessment_failed', 'learning', 'projects', 'certification', 'completed', 'rejected'];
const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-frame-options': 'DENY', ...headers } });
const clean = (value, max) => typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max) : '';
const mongoUri = env => env.INTERNSHIP_MONGODB_URI || (env.INTERNSHIP_MONGODB_URI_B64 ? Buffer.from(env.INTERNSHIP_MONGODB_URI_B64, 'base64').toString('utf8') : '');

function configured(env) {
  return Boolean(mongoUri(env) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(env.INTERNSHIP_ADMIN_EMAIL || '')
    && env.INTERNSHIP_ADMIN_PASSWORD_HASH && env.INTERNSHIP_SESSION_SECRET?.length >= 32);
}

function sameOrigin(request) {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  try { return new URL(origin).origin === new URL(request.url).origin; } catch { return false; }
}

function cookie(request) {
  const entry = (request.headers.get('cookie') || '').split(';').map(item => item.trim()).find(item => item.startsWith(`${COOKIE}=`));
  return entry ? entry.slice(COOKIE.length + 1) : '';
}

function sessionToken(email, expires, secret) {
  const payload = Buffer.from(JSON.stringify({ email, expires, nonce: randomBytes(12).toString('base64url') })).toString('base64url');
  const signature = createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${signature}`;
}

function validSession(request, env, now) {
  const token = cookie(request); const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra || !env.INTERNSHIP_SESSION_SECRET) return null;
  const expected = createHmac('sha256', env.INTERNSHIP_SESSION_SECRET).update(payload).digest();
  let actual;
  try { actual = Buffer.from(signature, 'base64url'); } catch { return null; }
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (session.email !== env.INTERNSHIP_ADMIN_EMAIL.toLowerCase() || session.expires <= now()) return null;
    return session;
  } catch { return null; }
}

async function verifyPassword(password, encoded) {
  const [algorithm, salt, digest] = String(encoded || '').split(':');
  if (algorithm !== 'scrypt' || !/^[a-f0-9]{32}$/i.test(salt || '') || !/^[a-f0-9]{128}$/i.test(digest || '')) return false;
  const expected = Buffer.from(digest, 'hex');
  const actual = await scrypt(password, salt, expected.length, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  return timingSafeEqual(expected, actual);
}

function publicApplication(row) {
  return { referenceId: row.referenceId, status: row.status, submitted: row.assessmentSubmitted, score: row.assessmentScore, passMark: PASS_MARK };
}

function candidate(row) {
  const details = row.details || {};
  return {
    id: row.id || row._id, referenceId: row.referenceId, name: details.name, email: details.email, phone: details.phone,
    college: details.college, degreeYear: details.degreeYear, city: details.city, role: details.role,
    hoursPerWeek: details.hours, portfolioUrl: details.url, motivation: details.why,
    completedCourses: details.completedCourses || [], createdAt: row.createdAt,
    status: row.status, assessmentScore: row.assessmentScore,
    assignedCourses: row.assignedCourses || [], projects: row.projects || [],
    certificationStatus: row.certificationStatus, certificationNote: row.certificationNote,
  };
}

function isOpen(now) { return INTERNSHIP.open === true && deadlineStatus(INTERNSHIP.deadline, now)?.state !== 'closed'; }

function validateApplication(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return null;
  const limits = { name: 120, email: 254, phone: 40, college: 160, degreeYear: 120, city: 100, role: 50, hours: 8, url: 2048, why: 600 };
  if (Object.entries(limits).some(([key, max]) => typeof payload[key] === 'string' && payload[key].length > max)) return null;
  const values = Object.fromEntries(Object.entries(limits).map(([key, max]) => [key, clean(payload[key], max)]));
  values.email = values.email.toLowerCase();
  values.completedCourses = Array.isArray(payload.completedCourses) ? payload.completedCourses.slice(0, 32) : [];
  const role = enabledRoles(INTERNSHIP.tracks).find(item => item.id === values.role);
  const hours = Number(values.hours); let validUrl = true;
  if (values.url) { try { validUrl = ['http:', 'https:'].includes(new URL(values.url).protocol); } catch { validUrl = false; } }
  const coursesValid = values.completedCourses.every(id => typeof id === 'string' && Object.hasOwn(COURSE_LINKS, id));
  if (values.name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email) || !values.college || !values.degreeYear || !values.city || !role
    || !Number.isFinite(hours) || hours < 1 || hours > 168 || !validUrl || values.why.length < 50 || !coursesValid || payload.consent !== true) return null;
  return { values, role };
}

function createStore(env, injectedStore) {
  if (injectedStore) return injectedStore;
  let databasePromise;
  const getDatabase = async () => {
    const uri = mongoUri(env);
    if (!uri) throw new Error('The independent internship MongoDB URI is not configured.');
    databasePromise ||= (async () => {
      const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000, maxPoolSize: 5 });
      await client.connect();
      // Always select the internship database explicitly. Do not use LearnHub's database name from the URI.
      const database = client.db('oriviancampus_internship');
      await Promise.all([
        database.collection('internship_applications').createIndex({ referenceId: 1 }, { unique: true }),
        database.collection('internship_applications').createIndex({ intakeKey: 1 }, { unique: true }),
        database.collection('internship_applications').createIndex({ createdAt: -1 }),
        database.collection('internship_applications').createIndex({ status: 1 }),
      ]);
      return database;
    })().catch(error => { databasePromise = undefined; throw error; });
    return databasePromise;
  };
  const applications = async () => (await getDatabase()).collection('internship_applications');
  const loginAttempts = async () => (await getDatabase()).collection('internship_admin_attempts');
  const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const listFilter = (status, q) => ({
    ...(status ? { status } : {}),
    ...(q ? { $or: [
      { 'details.name': { $regex: escapeRegex(q), $options: 'i' } },
      { 'details.email': { $regex: escapeRegex(q), $options: 'i' } },
      { referenceId: { $regex: escapeRegex(q), $options: 'i' } },
    ] } : {}),
  });
  return {
    async recordLoginAttempt(bucket, nowMs) {
      const nowDate = new Date(nowMs); const cutoff = new Date(nowMs - 15 * 60 * 1000);
      const expired = { $lt: [{ $ifNull: ['$windowStartedAt', new Date(0)] }, cutoff] };
      const row = await (await loginAttempts()).findOneAndUpdate({ _id: bucket }, [{ $set: {
        attempts: { $cond: [expired, 1, { $add: [{ $ifNull: ['$attempts', 0] }, 1] }] },
        windowStartedAt: { $cond: [expired, nowDate, '$windowStartedAt'] },
      } }], { upsert: true, returnDocument: 'after' });
      return row?.attempts || 1;
    },
    async clearLoginAttempt(bucket) { await (await loginAttempts()).deleteOne({ _id: bucket }); },
    async upsertApplication({ id, referenceId: ref, intakeKey, details, createdAt }) {
      const collection = await applications();
      try {
        return (await collection.findOneAndUpdate({ intakeKey }, { $setOnInsert: {
          _id: id, id, referenceId: ref, intakeKey, details, createdAt, status: 'assessment_pending',
          assessmentScore: null, assessmentSubmitted: false, assignedCourses: [], projects: [],
          certificationStatus: 'not_started', certificationNote: '',
        } }, { upsert: true, returnDocument: 'after' }))?.referenceId;
      } catch (error) {
        if (error?.code !== 11000) throw error;
        return (await collection.findOne({ intakeKey }, { projection: { referenceId: 1 } }))?.referenceId;
      }
    },
    async listApplications({ status, q, limit, offset }) {
      const collection = await applications(); const filter = listFilter(status, q);
      const [items, total, counts] = await Promise.all([
        collection.find(filter).sort({ createdAt: -1 }).skip(offset).limit(limit).toArray(),
        collection.countDocuments(filter),
        collection.aggregate([{ $group: { _id: '$status', total: { $sum: 1 } } }]).toArray(),
      ]);
      return { items, total, summary: Object.fromEntries(counts.map(row => [row._id, row.total])) };
    },
    async getApplicationById(id) { return (await applications()).findOne({ id }); },
    async getApplicationByReference(referenceId) { return (await applications()).findOne({ referenceId }); },
    async updateProgress(id, values) {
      const collection = await applications();
      const result = await collection.updateOne({ id, assessmentScore: { $gte: PASS_MARK } }, { $set: values });
      return result.matchedCount ? collection.findOne({ id }) : null;
    },
    async submitAssessment(id, score, status) {
      return (await applications()).findOneAndUpdate({ id, assessmentSubmitted: false }, { $set: { assessmentSubmitted: true, assessmentScore: score, status } }, { returnDocument: 'after' });
    },
  };
}

function dateStamp(now) { return new Date(now()).toISOString().slice(0, 10).replaceAll('-', ''); }
function referenceId(now) { return `OC-${dateStamp(now)}-${randomUUID().replaceAll('-', '').slice(0, 16).toUpperCase()}`; }

export function createInternshipApi({ env = process.env, store: injectedStore, now = Date.now } = {}) {
  const store = createStore(env, injectedStore);
  return async function handle(request) {
    const path = new URL(request.url).pathname.replace(/^\/api\/internship\/?/, '').split('/').filter(Boolean);
    const route = path.join('/'); const method = request.method.toUpperCase();
    const headers = {};
    const secureCookie = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
    const readBody = async maxBytes => {
      const raw = await request.text();
      if (new TextEncoder().encode(raw).byteLength > maxBytes) return { error: json({ detail: 'Request too large.' }, 413) };
      try { return { body: JSON.parse(raw) }; } catch { return { error: json({ detail: 'Send valid JSON.' }, 400) }; }
    };
    const dbFailure = () => json({ detail: 'The independent internship database is not configured or could not be reached.' }, 503);
    const bodyMethod = ['POST', 'PATCH', 'PUT', 'DELETE'].includes(method);
    if (bodyMethod && !sameOrigin(request)) return json({ detail: 'This request is not allowed from this site.' }, 403);
    if (route === 'admin/login' && method === 'POST') {
      if (!configured(env)) return json({ detail: SETUP_ERROR }, 503);
      const parsed = await readBody(4_000); if (parsed.error) return parsed.error;
      const email = clean(parsed.body.email, 254).toLowerCase(); const password = typeof parsed.body.password === 'string' ? parsed.body.password.slice(0, 1024) : '';
      const address = (request.headers.get('x-vercel-forwarded-for') || request.headers.get('x-forwarded-for') || 'unknown').split(',').at(-1).trim();
      const bucket = createHash('sha256').update(`${env.INTERNSHIP_SESSION_SECRET}:${address}`).digest('hex');
      try {
        if (Number(await store.recordLoginAttempt(bucket, now())) > 10) return json({ detail: 'Too many sign-in attempts. Wait 15 minutes and try again.' }, 429);
        const passwordValid = await verifyPassword(password, env.INTERNSHIP_ADMIN_PASSWORD_HASH);
        const valid = email === env.INTERNSHIP_ADMIN_EMAIL.toLowerCase() && passwordValid;
        if (!valid) return json({ detail: 'Email or password is incorrect.' }, 401);
        await store.clearLoginAttempt(bucket);
        const token = sessionToken(email, now() + SESSION_SECONDS * 1000, env.INTERNSHIP_SESSION_SECRET);
        headers['set-cookie'] = `${COOKIE}=${encodeURIComponent(token)}; HttpOnly; Path=/api/internship/admin; SameSite=Strict; Max-Age=${SESSION_SECONDS}${secureCookie}`;
        return json({ email }, 200, headers);
      } catch { return dbFailure(); }
    }
    if (route === 'admin/logout' && method === 'POST') {
      headers['set-cookie'] = `${COOKIE}=; HttpOnly; Path=/api/internship/admin; SameSite=Strict; Max-Age=0${secureCookie}`;
      return json({ ok: true }, 200, headers);
    }
    if (route.startsWith('admin/')) {
      if (!configured(env)) return json({ detail: SETUP_ERROR }, 503);
      const auth = validSession(request, env, now);
      if (!auth) return json({ detail: 'Sign in to continue.' }, 401);
      try {
        if (route === 'admin/session' && method === 'GET') return json({ email: auth.email });
        if (route === 'admin/courses' && method === 'GET') return json(Object.entries(COURSE_LINKS).map(([id, course]) => ({ id, title: course.name })));
        if (route === 'admin/applications' && method === 'GET') {
          const params = new URL(request.url).searchParams;
          const limit = Math.min(100, Math.max(1, Number(params.get('limit')) || 50));
          const offset = Math.max(0, Number(params.get('offset')) || 0);
          const q = clean(params.get('q'), 100); const status = STAGES.includes(params.get('status')) ? params.get('status') : '';
          const result = await store.listApplications({ status, q, limit, offset });
          return json({ items: result.items.map(candidate), summary: result.summary, total: result.total, passMark: PASS_MARK });
        }
        const match = route.match(/^admin\/applications\/([0-9a-f-]{36})$/i);
        if (match && method === 'PATCH') {
          const parsed = await readBody(12_000); if (parsed.error) return parsed.error;
          const body = parsed.body;
          if (!STAGES.includes(body.status) || !Array.isArray(body.assignedCourses) || body.assignedCourses.length > Object.keys(COURSE_LINKS).length
            || body.assignedCourses.some(id => !Object.hasOwn(COURSE_LINKS, id)) || !Array.isArray(body.projects) || body.projects.length > 30
            || !['not_started', 'in_progress', 'earned'].includes(body.certificationStatus) || typeof body.certificationNote !== 'string' || body.certificationNote.length > 500) return json({ detail: 'Check the candidate progress fields.' }, 422);
          const current = await store.getApplicationById(match[1]);
          if (!current) return json({ detail: 'Application not found.' }, 404);
          if (current.assessmentScore === null || current.assessmentScore < PASS_MARK) return json({ detail: 'Candidate progress can only be assigned after the candidate passes screening.' }, 409);
          const safeProjects = body.projects.map(project => ({ title: clean(project?.title, 160), status: ['not_started', 'in_progress', 'submitted', 'approved'].includes(project?.status) ? project.status : 'not_started' })).filter(project => project.title);
          const result = await store.updateProgress(match[1], { status: body.status, assignedCourses: body.assignedCourses, projects: safeProjects, certificationStatus: body.certificationStatus, certificationNote: clean(body.certificationNote, 500) });
          if (!result) return json({ detail: 'Candidate progress can only be assigned after the candidate passes screening.' }, 409);
          return json(candidate(result));
        }
      } catch { return dbFailure(); }
      return json({ detail: 'Endpoint not found.' }, 404);
    }
    if (route === 'applications' && method === 'POST') {
      if (!isOpen(now())) return json({ detail: 'Applications are closed for this cohort.' }, 409);
      if (!request.headers.get('content-type')?.includes('application/json')) return json({ detail: 'Send application data as JSON.' }, 415);
      const parsed = await readBody(12_000); if (parsed.error) return parsed.error;
      const payload = parsed.body;
      if (clean(payload?.companyWebsite, 200)) return json({ accepted: true }, 202);
      const valid = validateApplication(payload);
      if (!valid) return json({ detail: 'Check the application fields and try again.' }, 422);
      const key = request.headers.get('idempotency-key') || '';
      if (!/^[A-Za-z0-9._:-]{16,128}$/.test(key)) return json({ detail: 'Refresh the page and submit again.' }, 400);
      const id = randomUUID(); const ref = referenceId(now);
      try {
        const savedReference = await store.upsertApplication({ id, referenceId: ref, intakeKey: key, details: valid.values, createdAt: new Date(now()) });
        return json({ referenceId: savedReference }, 201);
      } catch { return dbFailure(); }
    }
    const assessment = route.match(/^assessment\/([A-Z0-9-]{1,40})$/i);
    if (assessment && ['GET', 'POST'].includes(method)) {
      try {
        const row = await store.getApplicationByReference(assessment[1].toUpperCase());
        if (!row) return json({ detail: 'We could not find an application with that reference.' }, 404);
        if (method === 'GET') {
          if (row.assessmentSubmitted) return json({ ...publicApplication(row), score: row.assessmentScore, result: row.assessmentScore >= PASS_MARK ? 'passed' : 'failed', questions: [] });
          return json({ referenceId: row.referenceId, submitted: false, passMark: PASS_MARK, questions: QUESTIONS.map(({ answer, ...question }) => question) });
        }
        if (row.assessmentSubmitted) return json({ detail: 'This screening test has already been submitted.' }, 409);
        const parsed = await readBody(4_000); if (parsed.error) return parsed.error;
        const answers = parsed.body?.answers;
        if (!answers || typeof answers !== 'object' || QUESTIONS.some(question => !Number.isInteger(answers[question.id]) || answers[question.id] < 0 || answers[question.id] >= question.choices.length)) return json({ detail: 'Answer every question and try again.' }, 422);
        const score = Math.round(QUESTIONS.filter(question => answers[question.id] === question.answer).length * 100 / QUESTIONS.length);
        const passed = score >= PASS_MARK; const status = passed ? 'assessment_passed' : 'assessment_failed';
        const result = await store.submitAssessment(row.id || row._id, score, status);
        if (!result) return json({ detail: 'This screening test has already been submitted.' }, 409);
        return json({ ...publicApplication(result), score, result: passed ? 'passed' : 'failed' });
      } catch { return dbFailure(); }
    }
    return json({ detail: 'Endpoint not found.' }, 404);
  };
}

const api = createInternshipApi();
export { api };

export default async function handler(req, res) {
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers || {})) if (value !== undefined) headers.set(key, Array.isArray(value) ? value.join(', ') : String(value));
  const url = new URL(req.url || '/', `https://${req.headers?.host || 'localhost'}`);
  let body;
  if (!['GET', 'HEAD'].includes(req.method)) body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body ?? {});
  const request = new Request(url, { method: req.method, headers, ...(body !== undefined ? { body } : {}) });
  const response = await api(request);
  res.statusCode = response.status;
  response.headers.forEach((value, key) => res.setHeader(key, value));
  res.end(await response.text());
}

import { MongoClient } from 'mongodb';
import { createHash, createHmac, randomBytes, randomUUID, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { COURSE_LINKS, INTERNSHIP } from '../dashboard/internship/data.js';
import { cleanProgram, deadlineStatus, enabledRoles, mergeProgram, validWebUrl } from '../dashboard/internship/helpers.js';
import { questionsFor } from './_internship/questions.js';

const scrypt = promisify(scryptCallback);
const COOKIE = 'oc_internship_admin';
const SESSION_SECONDS = 8 * 60 * 60;
const PASS_MARK = 70;
const SETUP_ERROR = 'Admin sign-in is unavailable until this portal has its own database and server-side admin settings. This is a setup issue, not an incorrect password.';
const STAGES = ['assessment_pending', 'assessment_passed', 'assessment_failed', 'interview', 'offer', 'learning', 'projects', 'certification', 'completed', 'rejected'];
const PROJECT_STATUSES = ['not_started', 'in_progress', 'submitted', 'approved'];
const REFERENCE = /^OC-\d{8}-[A-F0-9]{16}$/;
const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-frame-options': 'DENY', ...headers } });
const clean = (value, max) => typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max) : '';
// Same as clean() but keeps line breaks, for longer free text.
const cleanText = (value, max) => typeof value === 'string' ? value.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, max) : '';
const mongoUri = env => env.INTERNSHIP_MONGODB_URI || (env.INTERNSHIP_MONGODB_URI_B64 ? Buffer.from(env.INTERNSHIP_MONGODB_URI_B64, 'base64').toString('utf8') : '');

export function configured(env) {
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

const naturalStatus = row => row.assessmentScore == null ? 'assessment_pending' : row.assessmentScore >= PASS_MARK ? 'assessment_passed' : 'assessment_failed';
const hasPassed = row => row.assessmentScore != null && row.assessmentScore >= PASS_MARK;
// Projects saved before ids existed get a stable positional id.
const projectsOf = row => (row.projects || []).map((project, index) => ({ url: '', note: '', feedback: '', submittedAt: null, ...project, id: project.id || `legacy-${index}` }));

function candidate(row) {
  const details = row.details || {};
  return {
    id: row.id || row._id, referenceId: row.referenceId, name: details.name, email: details.email, phone: details.phone,
    college: details.college, degreeYear: details.degreeYear, city: details.city, role: details.role,
    hoursPerWeek: details.hours, portfolioUrl: details.url, motivation: details.why,
    completedCourses: details.completedCourses || [], createdAt: row.createdAt, updatedAt: row.updatedAt || null,
    status: row.status, assessmentScore: row.assessmentScore ?? null, passed: hasPassed(row),
    assignedCourses: row.assignedCourses || [], projects: projectsOf(row), history: row.history || [],
    certificationStatus: row.certificationStatus || 'not_started', certificationNote: row.certificationNote || '',
    applicantMessage: row.applicantMessage || '', adminNote: row.adminNote || '',
  };
}

// What an applicant may see about their own application. Never includes the private admin note.
function workspaceView(row) {
  const details = row.details || {};
  return {
    referenceId: row.referenceId, name: details.name, role: details.role, status: row.status, createdAt: row.createdAt,
    assessment: { submitted: Boolean(row.assessmentSubmitted), score: row.assessmentScore ?? null, passMark: PASS_MARK, passed: hasPassed(row) },
    message: row.applicantMessage || '', history: (row.history || []).map(({ status, at }) => ({ status, at })),
    assignedCourses: row.assignedCourses || [], projects: projectsOf(row),
    certificationStatus: row.certificationStatus || 'not_started', certificationNote: row.certificationNote || '',
  };
}

function isOpen(program, now) { return program.open === true && deadlineStatus(program.deadline, now)?.state !== 'closed'; }

function validateApplication(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return null;
  const limits = { name: 120, email: 254, phone: 40, college: 160, degreeYear: 120, city: 100, role: 50, hours: 8, url: 2048, why: 600 };
  if (Object.entries(limits).some(([key, max]) => typeof payload[key] === 'string' && payload[key].length > max)) return null;
  const values = Object.fromEntries(Object.entries(limits).map(([key, max]) => [key, (key === 'why' ? cleanText : clean)(payload[key], max)]));
  values.email = values.email.toLowerCase();
  values.completedCourses = Array.isArray(payload.completedCourses) ? [...new Set(payload.completedCourses.slice(0, 32))] : [];
  const role = enabledRoles(INTERNSHIP.tracks).find(item => item.id === values.role);
  const hours = Number(values.hours); let validUrl = true;
  if (values.url) validUrl = validWebUrl(values.url);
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
        database.collection('internship_applications').createIndex({ 'details.email': 1, 'details.role': 1 }),
      ]);
      return database;
    })().catch(error => { databasePromise = undefined; throw error; });
    return databasePromise;
  };
  const applications = async () => (await getDatabase()).collection('internship_applications');
  const loginAttempts = async () => (await getDatabase()).collection('internship_admin_attempts');
  const settings = async () => (await getDatabase()).collection('internship_settings');
  const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const listFilter = (status, q, role) => ({
    ...(status ? { status } : {}),
    ...(role ? { 'details.role': role } : {}),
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
          history: [{ status: 'assessment_pending', at: createdAt }], updatedAt: createdAt,
          certificationStatus: 'not_started', certificationNote: '',
        } }, { upsert: true, returnDocument: 'after' }))?.referenceId;
      } catch (error) {
        if (error?.code !== 11000) throw error;
        return (await collection.findOne({ intakeKey }, { projection: { referenceId: 1 } }))?.referenceId;
      }
    },
    async findDuplicate(email, role) { return (await applications()).findOne({ 'details.email': email, 'details.role': role, status: { $ne: 'rejected' } }, { projection: { referenceId: 1, intakeKey: 1 } }); },
    async getSettings() { return (await settings()).findOne({ _id: 'program' }); },
    async saveSettings(program, updatedAt) { await (await settings()).updateOne({ _id: 'program' }, { $set: { program, updatedAt } }, { upsert: true }); },
    async listApplications({ status, q, role, limit, offset }) {
      const collection = await applications(); const filter = listFilter(status, q, role);
      const [items, total, counts] = await Promise.all([
        collection.find(filter).sort({ createdAt: -1 }).skip(offset).limit(limit).toArray(),
        collection.countDocuments(filter),
        collection.aggregate([{ $group: { _id: '$status', total: { $sum: 1 } } }]).toArray(),
      ]);
      return { items, total, summary: Object.fromEntries(counts.map(row => [row._id, row.total])) };
    },
    async getApplicationById(id) { return (await applications()).findOne({ id }); },
    async getApplicationByReference(referenceId) { return (await applications()).findOne({ referenceId }); },
    // Optimistic lock: `expected` is the updatedAt the caller read. No match means someone else saved first.
    async updateApplication(id, expected, values) {
      return (await applications()).findOneAndUpdate({ id, updatedAt: expected || null }, { $set: values }, { returnDocument: 'after' });
    },
    async deleteApplication(id) { return (await (await applications()).deleteOne({ id })).deletedCount === 1; },
  };
}

function dateStamp(now) { return new Date(now()).toISOString().slice(0, 10).replaceAll('-', ''); }
function referenceId(now) { return `OC-${dateStamp(now)}-${randomUUID().replaceAll('-', '').slice(0, 16).toUpperCase()}`; }

export function createInternshipApi({ env = process.env, store: injectedStore, now = Date.now } = {}) {
  const store = createStore(env, injectedStore);
  const storageReady = () => Boolean(injectedStore || mongoUri(env));
  const program = async () => mergeProgram(INTERNSHIP, (await store.getSettings())?.program);
  const sameTime = (a, b) => (a ? new Date(a).getTime() : 0) === (b ? new Date(b).getTime() : 0);
  const withHistory = (row, status, at) => row.status === status ? (row.history || []) : [...(row.history || []), { status, at }].slice(-60);

  return async function handle(request) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/^\/api\/internship\/?/, '').split('/').filter(Boolean);
    const route = path.join('/'); const method = request.method.toUpperCase();
    const headers = {};
    const secureCookie = url.protocol === 'https:' ? '; Secure' : '';
    const readBody = async maxBytes => {
      const raw = await request.text();
      if (new TextEncoder().encode(raw).byteLength > maxBytes) return { error: json({ detail: 'Request too large.' }, 413) };
      try {
        const body = JSON.parse(raw);
        if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('not an object');
        return { body };
      } catch { return { error: json({ detail: 'Send valid JSON.' }, 400) }; }
    };
    const dbFailure = error => {
      if (storageReady()) console.error('[internship]', error?.name || 'Error', error?.code || '');
      return json({ detail: 'The internship service is temporarily unavailable. Please try again shortly.' }, 503);
    };
    const address = (request.headers.get('x-vercel-forwarded-for') || request.headers.get('x-forwarded-for') || 'unknown').split(',').at(-1).trim();
    const bucketFor = scope => createHash('sha256').update(`${env.INTERNSHIP_SESSION_SECRET || 'internship'}:${scope}${address}`).digest('hex');
    // Shared, database-backed limit per address in 15-minute windows.
    const limited = async (scope, max) => Number(await store.recordLoginAttempt(bucketFor(`${scope}:`), now())) > max;
    const tooMany = () => json({ detail: 'Too many requests from this connection. Wait 15 minutes and try again.' }, 429);

    if (['POST', 'PATCH', 'PUT', 'DELETE'].includes(method) && !sameOrigin(request)) return json({ detail: 'This request is not allowed from this site.' }, 403);

    // ---- admin ----
    if (route === 'admin/login' && method === 'POST') {
      if (!configured(env)) return json({ detail: SETUP_ERROR }, 503);
      const parsed = await readBody(4_000); if (parsed.error) return parsed.error;
      const email = clean(parsed.body.email, 254).toLowerCase(); const password = typeof parsed.body.password === 'string' ? parsed.body.password.slice(0, 1024) : '';
      const bucket = bucketFor('');
      try {
        if (Number(await store.recordLoginAttempt(bucket, now())) > 10) return json({ detail: 'Too many sign-in attempts. Wait 15 minutes and try again.' }, 429);
        const passwordValid = await verifyPassword(password, env.INTERNSHIP_ADMIN_PASSWORD_HASH);
        const valid = email === env.INTERNSHIP_ADMIN_EMAIL.toLowerCase() && passwordValid;
        if (!valid) return json({ detail: 'Email or password is incorrect.' }, 401);
        await store.clearLoginAttempt(bucket);
        const token = sessionToken(email, now() + SESSION_SECONDS * 1000, env.INTERNSHIP_SESSION_SECRET);
        headers['set-cookie'] = `${COOKIE}=${encodeURIComponent(token)}; HttpOnly; Path=/api/internship/admin; SameSite=Strict; Max-Age=${SESSION_SECONDS}${secureCookie}`;
        return json({ email }, 200, headers);
      } catch (error) { return dbFailure(error); }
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
        if (route === 'admin/program' && method === 'GET') { const value = await program(); return json({ program: cleanProgram(value).program, accepting: isOpen(value, now()) }); }
        if (route === 'admin/program' && method === 'PUT') {
          const parsed = await readBody(16_000); if (parsed.error) return parsed.error;
          const { program: next, errors } = cleanProgram(parsed.body);
          if (Object.keys(errors).length) return json({ detail: Object.values(errors)[0], errors }, 422);
          await store.saveSettings(next, new Date(now()));
          return json({ program: next, accepting: isOpen(mergeProgram(INTERNSHIP, next), now()) });
        }
        if (route === 'admin/applications' && method === 'GET') {
          const params = url.searchParams;
          const whole = (value, fallback) => Number.isInteger(Number(value)) && value ? Number(value) : fallback;
          const limit = Math.min(100, Math.max(1, whole(params.get('limit'), 50)));
          const offset = Math.max(0, whole(params.get('offset'), 0));
          const q = clean(params.get('q'), 100); const status = STAGES.includes(params.get('status')) ? params.get('status') : '';
          const role = INTERNSHIP.tracks.some(item => item.id === params.get('role')) ? params.get('role') : '';
          const result = await store.listApplications({ status, q, role, limit, offset });
          return json({ items: result.items.map(candidate), summary: result.summary, total: result.total, passMark: PASS_MARK });
        }
        const match = route.match(/^admin\/applications\/([0-9a-f-]{36})(\/reset-assessment)?$/i);
        if (match) {
          const current = await store.getApplicationById(match[1]);
          if (!current) return json({ detail: 'Application not found.' }, 404);
          const conflict = () => json({ detail: 'This application changed since you opened it. Refresh and try again.' }, 409);
          const at = new Date(Math.max(now(), new Date(current.updatedAt || 0).getTime() + 1));
          if (!match[2] && method === 'GET') return json(candidate(current));
          if (!match[2] && method === 'DELETE') { await store.deleteApplication(match[1]); return json({ ok: true }); }
          if (match[2] && method === 'POST') {
            if (!current.assessmentSubmitted) return json({ detail: 'This applicant has not taken the screening test yet.' }, 409);
            const updated = await store.updateApplication(match[1], current.updatedAt, { assessmentSubmitted: false, assessmentScore: null, status: 'assessment_pending', history: withHistory(current, 'assessment_pending', at), updatedAt: at });
            return updated ? json(candidate(updated)) : conflict();
          }
          if (!match[2] && method === 'PATCH') {
            const parsed = await readBody(40_000); if (parsed.error) return parsed.error;
            const body = parsed.body;
            const courses = body.assignedCourses, projects = body.projects;
            if (!STAGES.includes(body.status) || !Array.isArray(courses) || courses.length > Object.keys(COURSE_LINKS).length
              || courses.some(id => typeof id !== 'string' || !Object.hasOwn(COURSE_LINKS, id)) || !Array.isArray(projects) || projects.length > 30
              || !['not_started', 'in_progress', 'earned'].includes(body.certificationStatus)
              || [['certificationNote', 500], ['applicantMessage', 1000], ['adminNote', 1000]].some(([key, max]) => body[key] !== undefined && (typeof body[key] !== 'string' || body[key].length > max))) return json({ detail: 'Check the candidate progress fields.' }, 422);
            if (body.updatedAt !== undefined && !sameTime(body.updatedAt, current.updatedAt)) return conflict();
            const passed = hasPassed(current);
            const allowed = passed ? STAGES.filter(stage => !['assessment_pending', 'assessment_failed'].includes(stage)) : [naturalStatus(current), 'rejected'];
            if (!allowed.includes(body.status)) return json({ detail: passed ? 'This applicant already passed screening. Choose a later stage.' : 'Only applicants who pass screening can move to this stage.' }, 409);
            const values = { status: body.status, history: withHistory(current, body.status, at), updatedAt: at };
            for (const [key, max] of [['applicantMessage', 1000], ['adminNote', 1000]]) if (body[key] !== undefined) values[key] = cleanText(body[key], max);
            if (passed) {
              const existing = new Map(projectsOf(current).map(project => [project.id, project]));
              values.assignedCourses = [...new Set(courses)];
              values.projects = projects.map(project => {
                const before = existing.get(project?.id);
                return {
                  id: before ? before.id : randomUUID(), title: clean(project?.title, 160),
                  status: PROJECT_STATUSES.includes(project?.status) ? project.status : 'not_started', feedback: cleanText(project?.feedback, 600),
                  url: before?.url || '', note: before?.note || '', submittedAt: before?.submittedAt || null,
                };
              }).filter(project => project.title);
              values.certificationStatus = body.certificationStatus;
              values.certificationNote = clean(body.certificationNote, 500);
            } else if (courses.length || projects.length || body.certificationStatus !== 'not_started') return json({ detail: 'Courses and projects can only be assigned after the applicant passes screening.' }, 409);
            const updated = await store.updateApplication(match[1], current.updatedAt, values);
            return updated ? json(candidate(updated)) : conflict();
          }
        }
      } catch (error) { return dbFailure(error); }
      return json({ detail: 'Endpoint not found.' }, 404);
    }

    // ---- public ----
    if (route === 'program' && method === 'GET') {
      let value = INTERNSHIP, ready = false;
      if (storageReady()) { try { value = await program(); ready = true; } catch (error) { dbFailure(error); } }
      return json({ program: cleanProgram(value).program, ready, accepting: ready && isOpen(value, now()) });
    }
    if (route === 'applications' && method === 'POST') {
      if (!request.headers.get('content-type')?.includes('application/json')) return json({ detail: 'Send application data as JSON.' }, 415);
      const parsed = await readBody(12_000); if (parsed.error) return parsed.error;
      const payload = parsed.body;
      if (clean(payload.companyWebsite, 200)) return json({ accepted: true }, 202);
      try {
        if (!isOpen(await program(), now())) return json({ detail: 'Applications are closed for this cohort.' }, 409);
        const valid = validateApplication(payload);
        if (!valid) return json({ detail: 'Check the application fields and try again.' }, 422);
        const key = request.headers.get('idempotency-key') || '';
        if (!/^[A-Za-z0-9._:-]{16,128}$/.test(key)) return json({ detail: 'Refresh the page and submit again.' }, 400);
        if (await limited('apply', 30)) return tooMany();
        const duplicate = await store.findDuplicate(valid.values.email, valid.values.role);
        if (duplicate && duplicate.intakeKey !== key) return json({ code: 'duplicate', detail: 'An application for this role already exists with this email address. Use your reference ID to track it, or choose another role.' }, 409);
        const savedReference = await store.upsertApplication({ id: randomUUID(), referenceId: referenceId(now), intakeKey: key, details: valid.values, createdAt: new Date(now()) });
        return json({ referenceId: savedReference }, 201);
      } catch (error) { return dbFailure(error); }
    }
    // The reference ID (64 random bits) and the matching email together open an application.
    if (['workspace', 'workspace/projects'].includes(route) && method === 'POST') {
      const parsed = await readBody(6_000); if (parsed.error) return parsed.error;
      const ref = clean(parsed.body.referenceId, 40).toUpperCase(), email = clean(parsed.body.email, 254).toLowerCase();
      try {
        if (await limited('workspace', 60)) return tooMany();
        const row = REFERENCE.test(ref) && email ? await store.getApplicationByReference(ref) : null;
        if (!row || row.details?.email !== email) return json({ detail: 'No application matches that reference ID and email address.' }, 404);
        if (route === 'workspace') return json(workspaceView(row));
        const link = clean(parsed.body.url, 2048);
        if (!validWebUrl(link)) return json({ detail: 'Enter a complete project URL starting with https://.' }, 422);
        const projects = projectsOf(row); const project = projects.find(item => item.id === parsed.body.projectId);
        if (!project) return json({ detail: 'That project is no longer assigned. Refresh the page.' }, 404);
        if (project.status === 'approved' || ['rejected', 'completed'].includes(row.status)) return json({ detail: 'This project is no longer accepting submissions.' }, 409);
        const at = new Date(Math.max(now(), new Date(row.updatedAt || 0).getTime() + 1));
        Object.assign(project, { url: link, note: cleanText(parsed.body.note, 600), status: 'submitted', submittedAt: at });
        const updated = await store.updateApplication(row.id, row.updatedAt, { projects, updatedAt: at });
        return updated ? json(workspaceView(updated)) : json({ detail: 'Your application was just updated by the team. Please submit again.' }, 409);
      } catch (error) { return dbFailure(error); }
    }
    const assessment = route.match(/^assessment\/([A-Z0-9-]{1,40})$/i);
    if (assessment && ['GET', 'POST'].includes(method)) {
      try {
        if (await limited('assessment', 60)) return tooMany();
        const ref = assessment[1].toUpperCase();
        const row = REFERENCE.test(ref) ? await store.getApplicationByReference(ref) : null;
        if (!row) return json({ detail: 'We could not find an application with that reference.' }, 404);
        const questions = questionsFor(row.details?.role);
        const result = value => ({ referenceId: value.referenceId, status: value.status, submitted: true, score: value.assessmentScore, passMark: PASS_MARK, result: hasPassed(value) ? 'passed' : 'failed' });
        if (method === 'GET') return json(row.assessmentSubmitted ? result(row) : { referenceId: row.referenceId, submitted: false, closed: row.status === 'rejected', role: row.details?.role, passMark: PASS_MARK, questions: questions.map(({ answer, ...question }) => question) });
        if (row.assessmentSubmitted) return json({ detail: 'This screening test has already been submitted.' }, 409);
        if (row.status === 'rejected') return json({ detail: 'This application is closed.' }, 409);
        const parsed = await readBody(4_000); if (parsed.error) return parsed.error;
        const answers = parsed.body.answers;
        if (!answers || typeof answers !== 'object' || questions.some(question => !Number.isInteger(answers[question.id]) || answers[question.id] < 0 || answers[question.id] >= question.choices.length)) return json({ detail: 'Answer every question and try again.' }, 422);
        const score = Math.round(questions.filter(question => answers[question.id] === question.answer).length * 100 / questions.length);
        const status = score >= PASS_MARK ? 'assessment_passed' : 'assessment_failed';
        const at = new Date(Math.max(now(), new Date(row.updatedAt || 0).getTime() + 1));
        const saved = await store.updateApplication(row.id, row.updatedAt, { assessmentSubmitted: true, assessmentScore: score, status, history: withHistory(row, status, at), updatedAt: at });
        if (!saved) return json({ detail: 'This screening test has already been submitted.' }, 409);
        return json(result(saved));
      } catch (error) { return dbFailure(error); }
    }
    return json({ detail: 'Endpoint not found.' }, 404);
  };
}

const api = createInternshipApi();
export { api };

// Vercel entry. vercel.json rewrites /api/internship/* here; the original path arrives in req.url,
// or in the `path` query parameter if the platform hands us the rewritten URL.
export default async function handler(req, res) {
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers || {})) if (value !== undefined) headers.set(key, Array.isArray(value) ? value.join(', ') : String(value));
  const url = new URL(req.url || '/', `https://${req.headers?.host || 'localhost'}`);
  const rewritten = url.searchParams.get('path');
  if (/^\/api\/internship\/?$/.test(url.pathname) && rewritten) url.pathname = `/api/internship/${rewritten}`;
  url.searchParams.delete('path');
  let body;
  if (!['GET', 'HEAD'].includes(req.method)) {
    try { body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body ?? {}); } catch { body = ''; } // req.body throws on malformed JSON
  }
  const response = await api(new Request(url, { method: req.method, headers, ...(body !== undefined ? { body } : {}) }));
  res.statusCode = response.status;
  response.headers.forEach((value, key) => res.setHeader(key, value));
  res.end(await response.text());
}

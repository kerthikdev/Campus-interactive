import { COURSE_LINKS, INTERNSHIP } from '../dashboard/internship/data.js';
import { deadlineStatus, enabledRoles } from '../dashboard/internship/helpers.js';

const RECIPIENT = 'orivianlabs.tech@gmail.com';
const MAX_BODY_BYTES = 12_000;
const MAX_REQUESTS_PER_HOUR = 5;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' },
});

function clean(value, max) {
  return typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max) : '';
}

function sameOrigin(request) {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  try {
    const requested = new URL(request.url);
    const supplied = new URL(origin);
    return supplied.origin === requested.origin && request.headers.get('host') === requested.host;
  } catch { return false; }
}

function configured(env) {
  const sender = env.INTERNSHIP_FROM_EMAIL?.trim() || '';
  const address = sender.match(/<([^<>]+)>/)?.[1] || sender;
  return Boolean(env.RESEND_API_KEY?.trim() && EMAIL_RE.test(address) && address.toLowerCase().endsWith('@orivianlabs.tech') && !/[\r\n]/.test(sender));
}

function applicationsOpen(now) {
  return INTERNSHIP.open === true && deadlineStatus(INTERNSHIP.deadline, now)?.state !== 'closed';
}

function validate(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return null;
  const limits = { name: 120, email: 254, phone: 40, college: 160, degreeYear: 120, city: 100, role: 50, hours: 8, url: 2048, why: 600 };
  if (Object.entries(limits).some(([key, max]) => typeof payload[key] === 'string' && payload[key].length > max)) return null;
  if (payload.completedCourses !== undefined && (!Array.isArray(payload.completedCourses) || payload.completedCourses.length > 32)) return null;
  const values = {
    name: clean(payload.name, 120), email: clean(payload.email, 254).toLowerCase(),
    phone: clean(payload.phone, 40), college: clean(payload.college, 160),
    degreeYear: clean(payload.degreeYear, 120), city: clean(payload.city, 100),
    role: clean(payload.role, 50), hours: clean(payload.hours, 8),
    url: clean(payload.url, 2048), why: clean(payload.why, 600),
    completedCourses: Array.isArray(payload.completedCourses) ? payload.completedCourses.slice(0, 32) : [],
  };
  const role = enabledRoles(INTERNSHIP.tracks).find((item) => item.id === values.role);
  const hours = Number(values.hours);
  let validUrl = true;
  if (values.url) {
    try { validUrl = ['http:', 'https:'].includes(new URL(values.url).protocol); } catch { validUrl = false; }
  }
  const knownCourses = values.completedCourses.every((id) => typeof id === 'string' && Object.hasOwn(COURSE_LINKS, id));
  if (values.name.length < 2 || !EMAIL_RE.test(values.email) || !values.college || !values.degreeYear || !values.city
    || !role || !Number.isFinite(hours) || hours < 1 || hours > 168 || !validUrl
    || values.why.length < 50 || !knownCourses || payload.consent !== true) return null;
  return { values, role, hours };
}

function allowedByRateLimit(request, now, rateBuckets) {
  // Prefer Vercel's platform-set IP header so clients cannot choose their bucket.
  // This per-runtime limit is best-effort, not a substitute for a durable WAF.
  const forwarded = request.headers.get('x-vercel-forwarded-for') || request.headers.get('x-forwarded-for') || '';
  const address = forwarded.split(',').map((part) => part.trim()).filter(Boolean).at(-1) || 'unknown';
  const current = (rateBuckets.get(address) || []).filter((time) => now - time < 60 * 60 * 1000);
  if (current.length >= MAX_REQUESTS_PER_HOUR) return false;
  current.push(now);
  rateBuckets.set(address, current);
  if (rateBuckets.size > 5000) {
    for (const [key, times] of rateBuckets) if (!times.some((time) => now - time < 60 * 60 * 1000)) rateBuckets.delete(key);
  }
  return true;
}

function emailText(values, role, courseNames, submittedAt) {
  return [
    'New Orivian Campus internship application', '',
    `Received: ${submittedAt}`, `Role: ${role.title}`, `Name: ${values.name}`,
    `Email: ${values.email}`, `Phone: ${values.phone || 'Not provided'}`,
    `College / institution: ${values.college}`, `Degree and year: ${values.degreeYear}`,
    `City: ${values.city}`, `Available hours per week: ${values.hours}`,
    `Portfolio: ${values.url || 'Not provided'}`,
    `Courses completed: ${courseNames.join(', ') || 'None selected'}`, '',
    'Why they want this internship:', values.why, '',
    'Consent was confirmed in the application form.',
  ].join('\n');
}

export function createApplicationHandler({ env = process.env, fetchImpl = fetch, now = Date.now, rateBuckets = new Map() } = {}) {
  return async function handle(request) {
    const method = request.method.toUpperCase();
    if (method === 'GET') return json({ enabled: configured(env) && applicationsOpen(now()) });
    if (method !== 'POST') return json({ error: { code: 'METHOD_NOT_ALLOWED', message: 'Use GET or POST.' } }, 405);
    if (!sameOrigin(request)) return json({ error: { code: 'ORIGIN_REJECTED', message: 'This request could not be accepted.' } }, 403);
    const timestamp = now();
    if (!applicationsOpen(timestamp)) return json({ error: { code: 'APPLICATIONS_CLOSED', message: 'Applications are closed for this cohort.' } }, 409);
    if (!configured(env)) return json({ error: { code: 'NOT_CONFIGURED', message: 'Application delivery is not available right now.' } }, 503);
    if (!allowedByRateLimit(request, timestamp, rateBuckets)) return json({ error: { code: 'RATE_LIMITED', message: 'Too many applications were submitted from this connection. Try again later.' } }, 429);
    if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
      return json({ error: { code: 'UNSUPPORTED_MEDIA_TYPE', message: 'Send application data as JSON.' } }, 415);
    }
    const declaredLength = Number(request.headers.get('content-length') || 0);
    if (declaredLength > MAX_BODY_BYTES) return json({ error: { code: 'PAYLOAD_TOO_LARGE', message: 'The application is too large.' } }, 413);
    let raw;
    try { raw = await request.text(); } catch { return json({ error: { code: 'INVALID_BODY', message: 'The application could not be read.' } }, 400); }
    if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) return json({ error: { code: 'PAYLOAD_TOO_LARGE', message: 'The application is too large.' } }, 413);
    let payload;
    try { payload = JSON.parse(raw); } catch { return json({ error: { code: 'INVALID_BODY', message: 'Enter a valid application and try again.' } }, 400); }
    if (clean(payload?.companyWebsite, 200)) return json({ ok: true, applicationId: 'accepted' }, 202);
    const parsed = validate(payload);
    if (!parsed) return json({ error: { code: 'INVALID_APPLICATION', message: 'Check the application fields and try again.' } }, 422);
    const idempotencyKey = request.headers.get('idempotency-key') || '';
    if (!/^[A-Za-z0-9._:-]{16,128}$/.test(idempotencyKey)) return json({ error: { code: 'INVALID_REQUEST', message: 'Refresh the page and submit again.' } }, 400);
    const { values, role } = parsed;
    const courseNames = values.completedCourses.map((id) => COURSE_LINKS[id]?.name).filter(Boolean);
    const submittedAt = new Date(timestamp).toISOString();
    let providerResponse;
    try {
      providerResponse = await fetchImpl('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          authorization: `Bearer ${env.RESEND_API_KEY.trim()}`,
          'content-type': 'application/json',
          'idempotency-key': idempotencyKey,
        },
        body: JSON.stringify({
          from: env.INTERNSHIP_FROM_EMAIL.trim(), to: [RECIPIENT],
          reply_to: values.email, subject: `Internship application · ${role.title}`,
          text: emailText(values, role, courseNames, submittedAt),
        }),
        signal: AbortSignal.timeout(10_000),
      });
    } catch {
      return json({ error: { code: 'DELIVERY_UNCONFIRMED', message: 'We could not confirm delivery. Retry this submission; it will not send a duplicate.' } }, 502);
    }
    if (!providerResponse.ok) {
      // Do not return provider response bodies: they may contain internal details.
      return json({ error: { code: 'DELIVERY_FAILED', message: 'We could not send the application. Your draft is still here; please try again.' } }, 502);
    }
    let providerData = {};
    try { providerData = await providerResponse.json(); } catch {}
    const applicationId = typeof providerData.id === 'string' ? providerData.id.slice(0, 100) : 'received';
    return json({ ok: true, applicationId }, 201);
  };
}

export default { fetch: createApplicationHandler() };

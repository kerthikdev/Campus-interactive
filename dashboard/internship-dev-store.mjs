// Local-only storage for the internship portal: used by the Vite dev server when no
// INTERNSHIP_* settings exist, and by the tests. Data lives in dashboard/.internship-dev/
// (git-ignored). Production always uses MongoDB; this file is never part of a build.
import { randomBytes, randomUUID, scryptSync } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';

const copy = value => value == null ? null : structuredClone(value);
const time = value => value ? new Date(value).getTime() : 0;

export function createLocalStore(file) {
  const empty = { applications: [], settings: null };
  const data = file && existsSync(file) ? { ...empty, ...JSON.parse(readFileSync(file, 'utf8')) } : empty;
  const attempts = new Map();
  const save = () => { if (file) { writeFileSync(`${file}.tmp`, JSON.stringify(data, null, 2), { mode: 0o600 }); renameSync(`${file}.tmp`, file); } };
  const find = test => data.applications.find(test);
  return {
    async recordLoginAttempt(bucket, now) {
      const current = attempts.get(bucket);
      const next = current && now - current.start < 15 * 60_000 ? { start: current.start, count: current.count + 1 } : { start: now, count: 1 };
      attempts.set(bucket, next); return next.count;
    },
    async clearLoginAttempt(bucket) { attempts.delete(bucket); },
    async findDuplicate(email, role) { return copy(find(row => row.details.email === email && row.details.role === role && row.status !== 'rejected')); },
    async upsertApplication({ id, referenceId, intakeKey, details, createdAt }) {
      const existing = find(row => row.intakeKey === intakeKey); if (existing) return existing.referenceId;
      data.applications.push({ id, referenceId, intakeKey, details, createdAt, updatedAt: createdAt, status: 'assessment_pending', assessmentScore: null, assessmentSubmitted: false, assignedCourses: [], projects: [], history: [{ status: 'assessment_pending', at: createdAt }], certificationStatus: 'not_started', certificationNote: '' });
      save(); return referenceId;
    },
    async listApplications({ status, q, role, limit, offset }) {
      const rows = data.applications.filter(row => (!status || row.status === status) && (!role || row.details.role === role)
        && (!q || [row.details.name, row.details.email, row.referenceId].some(value => value.toLowerCase().includes(q.toLowerCase())))).sort((a, b) => time(b.createdAt) - time(a.createdAt));
      const summary = {}; for (const row of data.applications) summary[row.status] = (summary[row.status] || 0) + 1;
      return { items: copy(rows.slice(offset, offset + limit)), total: rows.length, summary };
    },
    async getApplicationById(id) { return copy(find(row => row.id === id)); },
    async getApplicationByReference(referenceId) { return copy(find(row => row.referenceId === referenceId)); },
    async updateApplication(id, expected, values) {
      const row = find(item => item.id === id && time(item.updatedAt) === time(expected)); if (!row) return null;
      Object.assign(row, copy(values)); save(); return copy(row);
    },
    async deleteApplication(id) { const before = data.applications.length; data.applications = data.applications.filter(row => row.id !== id); save(); return data.applications.length < before; },
    async getSettings() { return copy(data.settings); },
    async saveSettings(program, updatedAt) { data.settings = { program: copy(program), updatedAt }; save(); },
  };
}

/** Local settings and store. The admin sign-in is generated once per machine into admin.json. */
export function localInternship(directory) {
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const file = `${directory}/admin.json`;
  if (!existsSync(file)) writeFileSync(file, `${JSON.stringify({ email: 'admin@localhost.test', password: randomUUID(), sessionSecret: randomBytes(48).toString('base64url') }, null, 2)}\n`, { mode: 0o600 });
  const admin = JSON.parse(readFileSync(file, 'utf8'));
  const salt = randomBytes(16).toString('hex');
  const env = {
    INTERNSHIP_MONGODB_URI: 'local-store', INTERNSHIP_ADMIN_EMAIL: admin.email, INTERNSHIP_SESSION_SECRET: admin.sessionSecret,
    INTERNSHIP_ADMIN_PASSWORD_HASH: `scrypt:${salt}:${scryptSync(admin.password, salt, 64, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }).toString('hex')}`,
  };
  return { env, store: createLocalStore(`${directory}/store.json`) };
}

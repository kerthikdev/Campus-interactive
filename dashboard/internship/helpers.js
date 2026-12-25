export const isConfigured = (value) => typeof value === 'string' && value.trim() !== '' && !/^TODO_OWNER\s*:/i.test(value.trim());

export function enabledRoles(tracks = []) {
  return tracks.filter((track) => track.enabled === true && track.id && track.title);
}

export function deadlineStatus(value, now = Date.now()) {
  if (!isConfigured(value)) return null;
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const deadline = dateOnly ? Date.parse(`${value}T00:00:00.000Z`) : Date.parse(value);
  if (!Number.isFinite(deadline)) return null;
  if (dateOnly) {
    const today = new Date(now);
    const todayUtc = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
    if (deadline < todayUtc) return { state: 'closed', label: 'Application deadline has passed' };
    const days = Math.round((deadline - todayUtc) / 86_400_000);
    return { state: 'open', days, label: days === 0 ? 'Deadline today' : `${days} ${days === 1 ? 'day' : 'days'} left` };
  }
  const remaining = deadline - now;
  if (remaining < 0) return { state: 'closed', label: 'Application deadline has passed' };
  const days = Math.ceil(remaining / 86_400_000);
  return { state: 'open', days, label: days === 0 ? 'Deadline today' : `${days} ${days === 1 ? 'day' : 'days'} left` };
}

export function validateApplication(values) {
  const errors = {};
  const required = ['name', 'email', 'college', 'degreeYear', 'city', 'role', 'hours', 'why'];
  for (const key of required) if (!String(values[key] ?? '').trim()) errors[key] = 'This field is required.';
  if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = 'Enter a valid email address.';
  if (values.url && !validWebUrl(values.url)) errors.url = 'Enter a complete URL starting with https://.';
  if (values.hours && (!Number.isFinite(Number(values.hours)) || Number(values.hours) < 1)) errors.hours = 'Enter at least one hour per week.';
  else if (Number(values.hours) > 168) errors.hours = 'A week has 168 hours. Enter a smaller number.';
  if (values.name && String(values.name).trim().length < 2) errors.name = 'Enter your full name.';
  const whyLength = String(values.why ?? '').trim().length;
  if (whyLength && whyLength < 50) errors.why = 'Please write at least 50 characters.';
  if (whyLength > 600) errors.why = 'Keep this answer to 600 characters or fewer.';
  if (!values.consent) errors.consent = 'Please agree before continuing.';
  return errors;
}

export function validWebUrl(value) {
  try { const url = new URL(value); return ['http:', 'https:'].includes(url.protocol) && url.hostname.includes('.') && !url.username; }
  catch { return false; }
}

export const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value);
  return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date);
}

// Cohort details an admin can edit from the portal. Everything else stays in data.js.
export const PROGRAM_TEXT = { cohort: 120, duration: 120, mode: 120, location: 160, stipend: 120, hoursPerWeek: 60, contactEmail: 254 };
const PROGRAM_DATES = ['deadline', 'startDate'];
const OUTCOMES = ['certificate', 'mentorFeedback', 'portfolioProject', 'recommendation'];

/** Validates editable cohort details. Placeholders and unknown keys are dropped. */
export function cleanProgram(input = {}) {
  const errors = {}, program = { open: input.open === true };
  for (const [key, max] of Object.entries(PROGRAM_TEXT)) {
    const raw = key === 'contactEmail' ? input.contactEmail ?? input.contact?.email : input[key];
    const value = isConfigured(raw) ? raw.replace(/[\u0000-\u001f\u007f]/g, ' ').trim() : '';
    if (value.length > max) errors[key] = `Keep this under ${max} characters.`;
    program[key] = value.slice(0, max);
  }
  if (program.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(program.contactEmail)) errors.contactEmail = 'Enter a valid contact email address.';
  for (const key of PROGRAM_DATES) {
    const value = isConfigured(input[key]) ? input[key].trim() : '';
    const real = /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(`${value}T00:00:00Z`).toISOString().startsWith(value);
    if (value && !real) errors[key] = 'Enter a real date.';
    program[key] = real ? value : '';
  }
  program.eligibility = (Array.isArray(input.eligibility) ? input.eligibility : []).filter(isConfigured).map((item) => item.trim().slice(0, 240)).slice(0, 12);
  program.outcomes = Object.fromEntries(OUTCOMES.map((key) => [key, input.outcomes?.[key] === true]));
  return { program, errors };
}

/** Saved settings win over the defaults in data.js. */
export function mergeProgram(base, saved) {
  if (!saved) return base;
  const { contactEmail, ...rest } = saved;
  return { ...base, ...rest, contact: { ...base.contact, email: contactEmail || '' } };
}

// The candidate journey, shared by the applicant workspace, the admin portal and the public page.
export const STAGES = [
  ['assessment_pending', 'Screening test'], ['assessment_passed', 'Under review'], ['assessment_failed', 'Not passed'],
  ['interview', 'Interview'], ['offer', 'Offer'], ['learning', 'Learning'], ['projects', 'Projects'],
  ['certification', 'Final review'], ['completed', 'Completed'], ['rejected', 'Not selected'],
];
export const stageLabel = (value) => STAGES.find(([id]) => id === value)?.[1] || value || 'New';

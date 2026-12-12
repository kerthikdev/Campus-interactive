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
  const whyLength = String(values.why ?? '').trim().length;
  if (whyLength && whyLength < 50) errors.why = 'Please write at least 50 characters.';
  if (whyLength > 600) errors.why = 'Keep this answer to 600 characters or fewer.';
  if (!values.consent) errors.consent = 'Please agree before continuing.';
  return errors;
}

function validWebUrl(value) {
  try { const url = new URL(value); return ['http:', 'https:'].includes(url.protocol) && Boolean(url.hostname.includes('.')); }
  catch { return false; }
}

export function applicationNextSteps(timeline = []) {
  const steps = timeline.filter((step) => step?.title && step.title.toLowerCase() !== 'apply');
  return steps.slice(0, 3).map(({ title, date }) => ({
    title,
    ...(isConfigured(date) ? { date } : {}),
  }));
}

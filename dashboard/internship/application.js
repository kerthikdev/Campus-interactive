import { COURSE_LINKS } from './data.js';
import { applicationNextSteps, validateApplication } from './helpers.js';

const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const DRAFT_KEY = 'internship:draft';
const FIELD_IDS = ['name', 'email', 'phone', 'college', 'degreeYear', 'city', 'role', 'hours', 'url', 'why', 'consent'];

function readDraft() {
  try {
    const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}');
    return draft && typeof draft === 'object' && !Array.isArray(draft) ? draft : {};
  } catch { return {}; }
}

function roleCourses(roles) {
  return [...new Set(roles.flatMap((role) => role.prerequisites || []))].filter((id) => COURSE_LINKS[id]);
}

function field(id, label, options = {}) {
  const { type = 'text', required = true, autocomplete = '', placeholder = '', value = '', full = false, min = '' } = options;
  return `<div class="apply-field${full ? ' apply-field--full' : ''}">
    <label for="apply-${id}">${label}${required ? ' <span aria-hidden="true">*</span>' : ''}</label>
    <input id="apply-${id}" name="${id}" type="${type}"${required ? ' required' : ''}${min ? ` min="${esc(min)}"` : ''}${autocomplete ? ` autocomplete="${autocomplete}"` : ''}${placeholder ? ` placeholder="${esc(placeholder)}"` : ''} value="${esc(value)}" aria-describedby="error-${id}" />
    <span class="field-error" id="error-${id}"></span>
  </div>`;
}

export function renderApplication({ internship, roles, selectedRole = '', destinationReady, completedIds = [] }) {
  if (!internship.open) {
    const notification = internship.contact.email
      ? `<p class="apply-notify">Get notified about the next cohort: <a href="mailto:${encodeURIComponent(internship.contact.email).replace(/%40/gi, '@')}">${esc(internship.contact.email)}</a></p>`
      : '<p class="apply-notify">A contact for next-cohort updates will be published when available.</p>';
    return `<section class="card apply-closed" id="apply" aria-labelledby="apply-title"><div class="apply-closed__icon" aria-hidden="true">${iconBriefcase()}</div><div><p class="eyebrow">Applications</p><h2 id="apply-title" tabindex="-1">Applications closed</h2><p>This cohort is not accepting applications right now.</p>${notification}</div></section>`;
  }

  const draft = readDraft();
  const done = new Set(completedIds);
  const selected = selectedRole || draft.role || '';
  const options = roles.map(({ id, title }) => `<option value="${esc(id)}"${selected === id ? ' selected' : ''}>${esc(title)}</option>`).join('');
  const courses = roleCourses(roles).map((id) => {
    const course = COURSE_LINKS[id];
    const checked = Array.isArray(draft.completedCourses) ? draft.completedCourses.includes(id) : done.has(id);
    return `<label class="course-check"><input type="checkbox" name="completedCourses" data-completion-course="${esc(id)}" value="${esc(id)}"${checked ? ' checked' : ''} /><span>${esc(course.name)}</span></label>`;
  }).join('');

  return `<section class="apply-section" id="apply" aria-labelledby="apply-title">
    <div class="apply-heading"><div><p class="eyebrow">Take the next step</p><h2 id="apply-title" tabindex="-1">Apply for the internship</h2><p>Complete the fields below. Your draft stays in this browser until you submit it to the internship team.</p></div><span class="apply-local-note">Saved in this browser only</span></div>
    ${!destinationReady ? `<p class="apply-notice" id="application-availability" role="status"><strong>Checking secure email delivery.</strong> The form stays disabled until the application service is available.</p>` : ''}
    <form id="internship-form" novalidate>
      <fieldset ${destinationReady ? '' : 'disabled'}>
        <legend class="sr-only">Internship application details</legend>
        <div class="apply-fields">
          ${field('name', 'Full name', { autocomplete: 'name', value: draft.name })}
          ${field('email', 'Email address', { type: 'email', autocomplete: 'email', value: draft.email })}
          ${field('phone', 'Phone (optional)', { type: 'tel', required: false, autocomplete: 'tel', value: draft.phone })}
          ${field('college', 'College / institution', { autocomplete: 'organization', value: draft.college })}
          ${field('degreeYear', 'Degree and year', { placeholder: 'For example: B.Sc. IT, year 3', value: draft.degreeYear })}
          ${field('city', 'City', { autocomplete: 'address-level2', value: draft.city })}
          <div class="apply-field"><label for="apply-role">Role <span aria-hidden="true">*</span></label><select id="apply-role" name="role" required aria-describedby="error-role"><option value="">Choose a role</option>${options}</select><span class="field-error" id="error-role"></span></div>
          ${field('hours', 'Available hours per week', { type: 'number', min: '1', placeholder: 'Hours', value: draft.hours })}
          ${field('url', 'GitHub, LinkedIn, or portfolio URL (optional)', { type: 'url', required: false, autocomplete: 'url', placeholder: 'https://', value: draft.url, full: true })}
          <fieldset class="course-fieldset apply-field--full"><legend>Which Orivian courses have you finished?</legend><p class="field-hint">Completed courses are preselected from progress saved in this browser. You can change these selections.</p><div class="course-checks">${courses}</div><span class="field-error" id="error-completedCourses"></span></fieldset>
          <div class="apply-field apply-field--full"><label for="apply-why">Why do you want this internship? <span aria-hidden="true">*</span></label><textarea id="apply-why" name="why" minlength="50" maxlength="600" rows="5" required aria-describedby="error-why why-counter">${esc(draft.why)}</textarea><div class="field-footer"><span class="field-error" id="error-why"></span><span id="why-counter" class="field-hint" aria-live="polite">${String(draft.why || '').length} / 600 · minimum 50</span></div></div>
          <div class="apply-field apply-field--full"><label class="consent-label"><input id="apply-consent" name="consent" type="checkbox" required aria-describedby="error-consent"${draft.consent ? ' checked' : ''} /><span>I agree that Orivian Campus may email my application to orivianlabs.tech@gmail.com for review and contact about this application.</span></label><span class="field-error" id="error-consent"></span></div>
        </div>
        <div class="apply-trap" aria-hidden="true"><label for="apply-company-website">Leave this field empty</label><input id="apply-company-website" name="companyWebsite" type="text" tabindex="-1" autocomplete="off" /></div>
        <div class="apply-actions"><button class="btn btn--primary" type="submit">Submit application ${arrow()}</button><button class="btn" type="button" id="clear-draft">Clear form</button><span id="draft-status" class="field-hint" role="status" aria-live="polite"></span></div>
        <p id="submission-status" class="field-hint apply-submit-status" role="status" aria-live="polite"></p>
      </fieldset>
    </form>
    <div id="application-result" class="application-result" hidden aria-live="polite"></div>
    <p class="apply-privacy-note">Your draft is stored in this browser. On submit, the application is sent to orivianlabs.tech@gmail.com for review. The mail service processes it, and the recipient mailbox may retain it; this site does not keep a submitted copy.</p>
  </section>`;
}

function iconBriefcase() { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12h18m-12 0v2h6v-2"/></svg>'; }
function arrow() { return '<span aria-hidden="true">→</span>'; }

function collect(form) {
  const data = new FormData(form);
  return {
    name: String(data.get('name') || '').trim(), email: String(data.get('email') || '').trim(),
    phone: String(data.get('phone') || '').trim(), college: String(data.get('college') || '').trim(),
    degreeYear: String(data.get('degreeYear') || '').trim(), city: String(data.get('city') || '').trim(),
    role: String(data.get('role') || '').trim(), hours: String(data.get('hours') || '').trim(),
    url: String(data.get('url') || '').trim(), why: String(data.get('why') || '').trim(),
    consent: data.get('consent') === 'on', completedCourses: data.getAll('completedCourses').map(String),
    companyWebsite: String(data.get('companyWebsite') || '').trim(),
  };
}

function showFieldError(form, key, message) {
  const input = form.elements.namedItem(key);
  const error = form.querySelector(`#error-${key}`);
  if (input instanceof HTMLElement && input.type !== 'checkbox') input.setAttribute('aria-invalid', message ? 'true' : 'false');
  if (input instanceof HTMLElement && input.type === 'checkbox') input.setAttribute('aria-invalid', message ? 'true' : 'false');
  if (error) error.textContent = message || '';
}

function successHtml({ applicationId, role, nextSteps = [] }) {
  const afterApply = nextSteps.length ? `<div class="wait-next"><h3>What happens next</h3><ol>${nextSteps.map((step) => `<li>${esc(step.title)}${step.date ? ` · ${esc(step.date)}` : ''}</li>`).join('')}</ol></div>` : '';
  const roleCourses = (role.prerequisites || []).map((id) => COURSE_LINKS[id]).filter(Boolean);
  const whatNext = `<div class="wait-next"><h3>What to do while you wait</h3><p>Continue with the courses linked to your selected role:</p><div>${roleCourses.map((course) => `<a href="${esc(course.href)}">${esc(course.name)} ${arrow()}</a>`).join('')}</div></div>`;
  return `<div class="result-heading"><span class="result-check" aria-hidden="true">✓</span><div><h3 tabindex="-1">Application sent</h3><p>Your application has been emailed to the internship team for review. A copy is not stored on this website.</p><p class="field-hint">Reference: ${esc(applicationId || 'received')}</p></div></div>${afterApply}${whatNext}`;
}

export function attachApplication({ internship, roles, timeline = [] }) {
  const form = document.querySelector('#internship-form');
  if (!form) return;
  let touched = new Set();
  const status = document.querySelector('#draft-status');
  const submissionStatus = document.querySelector('#submission-status');
  const why = form.elements.namedItem('why');
  let activeRequest = false;
  let lastPayload = '';
  let lastIdempotencyKey = '';
  const updateCounter = () => { document.querySelector('#why-counter').textContent = `${why.value.length} / 600 · minimum 50`; };
  const saveDraft = () => {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(collect(form))); status.textContent = 'Draft saved'; }
    catch { status.textContent = 'Draft could not be saved in this browser.'; }
  };
  const validateTouched = () => {
    const errors = validateApplication(collect(form));
    for (const key of touched) showFieldError(form, key, errors[key]);
  };

  form.addEventListener('input', (event) => {
    const key = event.target.name;
    if (FIELD_IDS.includes(key)) { touched.add(key); validateTouched(); }
    if (key === 'why') updateCounter();
    lastPayload = '';
    lastIdempotencyKey = '';
    saveDraft();
  });
  form.addEventListener('change', (event) => {
    const key = event.target.name;
    if (FIELD_IDS.includes(key)) { touched.add(key); validateTouched(); }
    lastPayload = '';
    lastIdempotencyKey = '';
    saveDraft();
  });
  form.addEventListener('blur', (event) => {
    const key = event.target.name;
    if (FIELD_IDS.includes(key)) { touched.add(key); validateTouched(); }
  }, true);
  why.addEventListener('input', updateCounter);

  document.querySelector('#clear-draft').addEventListener('click', () => {
    if (!window.confirm('Clear this application draft from this browser?')) return;
    form.reset();
    try { localStorage.removeItem(DRAFT_KEY); status.textContent = 'Draft cleared'; }
    catch { status.textContent = 'The browser could not clear the saved draft.'; }
    touched = new Set();
    form.querySelectorAll('.field-error').forEach((node) => { node.textContent = ''; });
    form.querySelectorAll('[aria-invalid]').forEach((node) => node.removeAttribute('aria-invalid'));
    updateCounter();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (activeRequest) return;
    if (form.querySelector('fieldset').disabled) {
      submissionStatus.textContent = 'Secure application delivery is not available on this preview yet.';
      return;
    }
    const values = collect(form);
    const errors = validateApplication(values);
    touched = new Set(FIELD_IDS);
    for (const key of FIELD_IDS) showFieldError(form, key, errors[key]);
    const firstInvalid = FIELD_IDS.find((key) => errors[key]);
    if (firstInvalid) { form.elements.namedItem(firstInvalid)?.focus(); return; }

    const role = roles.find(({ id }) => id === values.role);
    if (!role) { form.elements.namedItem('role').focus(); return; }
    const payload = { ...values };
    const payloadKey = JSON.stringify(payload);
    if (payloadKey !== lastPayload) {
      const savedDraft = readDraft();
      const savedKey = savedDraft.submissionKey;
      delete savedDraft.submissionKey;
      const savedMatches = JSON.stringify(savedDraft) === payloadKey;
      lastPayload = payloadKey;
      lastIdempotencyKey = savedMatches && typeof savedKey === 'string' && /^[A-Za-z0-9._:-]{16,128}$/.test(savedKey)
        ? savedKey : crypto.randomUUID();
      try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...payload, submissionKey: lastIdempotencyKey })); } catch {}
    }
    const submitButton = form.querySelector('[type="submit"]');
    activeRequest = true;
    const formFieldset = form.querySelector('fieldset');
    formFieldset.disabled = true;
    status.textContent = 'Draft saved';
    submissionStatus.textContent = 'Sending your application securely…';
    fetch('/api/internship-application', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'content-type': 'application/json', 'accept': 'application/json', 'idempotency-key': lastIdempotencyKey },
      body: JSON.stringify(payload),
    }).then(async (response) => {
      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.ok !== true) throw new Error(data?.error?.message || 'We could not send your application. Your draft is still here; please try again.');
      try { localStorage.removeItem(DRAFT_KEY); } catch {}
      form.hidden = true;
      const result = document.querySelector('#application-result');
      result.innerHTML = successHtml({ applicationId: data.applicationId, role, nextSteps: applicationNextSteps(timeline) });
      result.hidden = false;
      submissionStatus.textContent = '';
      result.querySelector('h3')?.focus();
    }).catch((error) => {
      submissionStatus.textContent = error.message || 'We could not confirm delivery. Retry the same application; duplicate delivery is protected for this attempt.';
    }).finally(() => {
      activeRequest = false;
      if (submitButton.isConnected && !form.hidden) formFieldset.disabled = false;
    });
  });
}

export function applyCompletedCourseProgress(ids) {
  const form = document.querySelector('#internship-form');
  if (!form) return;
  const draft = readDraft();
  if (Array.isArray(draft.completedCourses)) return;
  const completed = new Set(ids);
  form.querySelectorAll('[data-completion-course]').forEach((input) => {
    input.checked = completed.has(input.dataset.completionCourse);
  });
}

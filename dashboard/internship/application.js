import { COURSE_LINKS } from './data.js';
import { escapeHtml as esc, validateApplication } from './helpers.js';
import { rememberApplication } from './workspace.js';

const DRAFT_KEY = 'internship:draft';
export const FORM_SUBMIT_RECIPIENT = 'orivianlabs.tech@gmail.com';
export const FORM_SUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${FORM_SUBMIT_RECIPIENT}`;
export const INTERNSHIP_API = '/api/internship';
const intakeKey = () => globalThis.crypto.randomUUID();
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
  const { type = 'text', required = true, autocomplete = '', placeholder = '', value = '', full = false, min = '', max = '' } = options;
  return `<div class="apply-field${full ? ' apply-field--full' : ''}">
    <label for="apply-${id}">${label}${required ? ' <span aria-hidden="true">*</span>' : ''}</label>
    <input id="apply-${id}" name="${id}" type="${type}"${required ? ' required' : ''}${min ? ` min="${esc(min)}"` : ''}${max ? ` max="${esc(max)}"` : ''}${autocomplete ? ` autocomplete="${autocomplete}"` : ''}${placeholder ? ` placeholder="${esc(placeholder)}"` : ''} value="${esc(value)}" aria-describedby="error-${id}" />
    <span class="field-error" id="error-${id}"></span>
  </div>`;
}

export function renderApplication({ internship, roles, completedIds = [], serviceReady = true }) {
  if (!internship.open) {
    const email = internship.contact?.email;
    const notification = email ? `<p class="apply-notify">Ask about the next cohort: <a href="mailto:${esc(email)}">${esc(email)}</a></p>` : '';
    return `<section class="card apply-closed" id="apply" aria-labelledby="apply-title"><div class="apply-closed__icon" aria-hidden="true">${iconBriefcase()}</div><div><h2 id="apply-title" tabindex="-1">Applications closed</h2><p>This cohort is not accepting applications right now. Already applied? <a href="./?view=status">Track your application</a>.</p>${notification}</div></section>`;
  }

  const draft = readDraft();
  const done = new Set(completedIds);
  const selected = draft.role || '';
  const options = roles.map(({ id, title }) => `<option value="${esc(id)}"${selected === id ? ' selected' : ''}>${esc(title)}</option>`).join('');
  const courses = roleCourses(roles).map((id) => {
    const course = COURSE_LINKS[id];
    const checked = Array.isArray(draft.completedCourses) ? draft.completedCourses.includes(id) : done.has(id);
    return `<label class="course-check"><input type="checkbox" name="completedCourses" data-completion-course="${esc(id)}" value="${esc(id)}"${checked ? ' checked' : ''} /><span>${esc(course.name)}</span></label>`;
  }).join('');

  return `<section class="apply-section" id="apply" aria-labelledby="apply-title">
    <div class="apply-heading"><h2 id="apply-title" tabindex="-1">Apply for the internship</h2><p>It takes about five minutes. What you type is saved as a draft in this browser until you submit.</p></div>
    ${serviceReady ? '' : '<p class="apply-notice" role="alert"><strong>We can’t accept applications at this moment.</strong> The application service is not responding. You can fill in the form now — your draft is kept — and submit later.</p>'}
    <form id="internship-form" novalidate>
      <fieldset>
        <legend class="sr-only">Internship application details</legend>
        <div class="apply-fields">
          ${field('name', 'Full name', { autocomplete: 'name', value: draft.name })}
          ${field('email', 'Email address', { type: 'email', autocomplete: 'email', value: draft.email })}
          ${field('phone', 'Phone (optional)', { type: 'tel', required: false, autocomplete: 'tel', value: draft.phone })}
          ${field('college', 'College / institution', { autocomplete: 'organization', value: draft.college })}
          ${field('degreeYear', 'Degree and year', { placeholder: 'For example: B.Sc. IT, year 3', value: draft.degreeYear })}
          ${field('city', 'City', { autocomplete: 'address-level2', value: draft.city })}
          <div class="apply-field"><label for="apply-role">Role <span aria-hidden="true">*</span></label><select id="apply-role" name="role" required aria-describedby="error-role"><option value="">Choose a role</option>${options}</select><span class="field-error" id="error-role"></span></div>
          ${field('hours', 'Available hours per week', { type: 'number', min: '1', max: '168', value: draft.hours })}
          ${field('url', 'GitHub, LinkedIn, or portfolio URL (optional)', { type: 'url', required: false, autocomplete: 'url', placeholder: 'https://', value: draft.url, full: true })}
          <fieldset class="course-fieldset apply-field--full"><legend>Which Orivian courses have you finished?</legend><p class="field-hint">Courses you completed in this browser are already ticked.</p><div class="course-checks">${courses}</div><span class="field-error" id="error-completedCourses"></span></fieldset>
          <div class="apply-field apply-field--full"><label for="apply-why">Why do you want this internship? <span aria-hidden="true">*</span></label><textarea id="apply-why" name="why" minlength="50" maxlength="600" rows="5" required aria-describedby="error-why why-counter">${esc(draft.why)}</textarea><div class="field-footer"><span class="field-error" id="error-why"></span><span id="why-counter" class="field-hint" aria-live="polite">${String(draft.why || '').length} / 600 · minimum 50</span></div></div>
          <div class="apply-field apply-field--full"><label class="consent-label"><input id="apply-consent" name="consent" type="checkbox" required aria-describedby="error-consent"${draft.consent ? ' checked' : ''} /><span>I agree that Orivian Campus may store my application for internship review and send a copy to its internship inbox (${esc(FORM_SUBMIT_RECIPIENT)}) through the FormSubmit email service.</span></label><span class="field-error" id="error-consent"></span></div>
        </div>
        <div class="apply-trap" aria-hidden="true"><label for="apply-company-website">Leave this field empty</label><input id="apply-company-website" name="_honey" type="text" tabindex="-1" autocomplete="off" /></div>
        <div class="apply-actions"><button class="btn btn--primary" type="submit"${serviceReady ? '' : ' disabled'}>Submit application ${arrow()}</button><button class="btn" type="button" id="clear-draft">Clear form</button><span id="draft-status" class="field-hint" role="status" aria-live="polite"></span></div>
        <p id="submission-status" class="field-hint apply-submit-status" role="alert"></p>
      </fieldset>
    </form>
    <div id="application-result" class="application-result" hidden aria-live="polite"></div>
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
    companyWebsite: String(data.get('_honey') || '').trim(),
  };
}

function showFieldError(form, key, message) {
  const input = form.elements.namedItem(key);
  const error = form.querySelector(`#error-${key}`);
  if (input instanceof HTMLElement && input.type !== 'checkbox') input.setAttribute('aria-invalid', message ? 'true' : 'false');
  if (input instanceof HTMLElement && input.type === 'checkbox') input.setAttribute('aria-invalid', message ? 'true' : 'false');
  if (error) error.textContent = message || '';
}

function successHtml({ referenceId, email }) {
  return `<div class="result-heading"><span class="result-check" aria-hidden="true">✓</span><div><h3 tabindex="-1">Application submitted</h3><p>Next: take the screening test. You can do it now or come back later.</p></div></div>
    <div class="application-reference"><span>Your reference ID</span><code id="application-reference">${esc(referenceId)}</code><button class="btn" id="copy-application-reference" type="button">Copy</button></div>
    <p class="field-hint">Save this ID. You need it with ${esc(email)} to open your application on another device.</p>
    <div class="result-actions"><a class="btn btn--primary" href="./?assessment=${encodeURIComponent(referenceId)}">Start screening test ${arrow()}</a><a class="btn" href="./?view=status">Open my application</a></div>`;
}

// A courtesy copy to the team inbox. The application is already saved, so a failure here
// changes nothing for the applicant. Never sent from a development server.
function emailCopy(values, role, referenceId) {
  if (import.meta.env?.DEV) return;
  fetch(FORM_SUBMIT_ENDPOINT, { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(formSubmitPayload(values, role, referenceId)) }).catch(() => {});
}

export function formSubmitPayload(values, role, referenceId) {
  return {
    reference_id: referenceId,
    name: values.name,
    email: values.email,
    _replyto: values.email,
    _subject: `Internship ${referenceId} · ${role.title}`,
    phone: values.phone || 'Not provided',
    college: values.college,
    degree_and_year: values.degreeYear,
    city: values.city,
    internship_role: role.title,
    available_hours_per_week: values.hours,
    portfolio: values.url || 'Not provided',
    completed_courses: values.completedCourses.length ? values.completedCourses.map((id) => COURSE_LINKS[id]?.name || id).join(', ') : 'None selected',
    motivation: values.why,
    _template: 'table',
    _honey: '',
  };
}

export function attachApplication({ roles }) {
  const form = document.querySelector('#internship-form');
  if (!form) return;
  let touched = new Set();
  const status = document.querySelector('#draft-status');
  const submissionStatus = document.querySelector('#submission-status');
  const why = form.elements.namedItem('why');
  let activeRequest = false;
  const updateCounter = () => { document.querySelector('#why-counter').textContent = `${why.value.length} / 600 · minimum 50`; };
  const saveDraft = () => {
    try { const previous = readDraft(); localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...previous, ...collect(form) })); status.textContent = 'Draft saved'; }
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
    saveDraft();
  });
  form.addEventListener('change', (event) => {
    const key = event.target.name;
    if (FIELD_IDS.includes(key)) { touched.add(key); validateTouched(); }
    saveDraft();
  });
  form.addEventListener('blur', (event) => {
    const key = event.target.name;
    if (FIELD_IDS.includes(key)) { touched.add(key); validateTouched(); }
  }, true);

  document.querySelector('#clear-draft').addEventListener('click', () => {
    if (!window.confirm('Clear this application draft from this browser?')) return;
    form.querySelectorAll('input:not([type=checkbox]), textarea, select').forEach((node) => { node.value = ''; });
    form.querySelectorAll('[type=checkbox]').forEach((node) => { node.checked = false; });
    try { localStorage.removeItem(DRAFT_KEY); status.textContent = 'Draft cleared'; }
    catch { status.textContent = 'The browser could not clear the saved draft.'; }
    touched = new Set();
    form.querySelectorAll('.field-error').forEach((node) => { node.textContent = ''; });
    form.querySelectorAll('[aria-invalid]').forEach((node) => node.removeAttribute('aria-invalid'));
    updateCounter();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (activeRequest) return;
    const values = collect(form);
    if (values.companyWebsite) return;
    const errors = validateApplication(values);
    touched = new Set(FIELD_IDS);
    for (const key of FIELD_IDS) showFieldError(form, key, errors[key]);
    const firstInvalid = FIELD_IDS.find((key) => errors[key]);
    if (firstInvalid) { form.elements.namedItem(firstInvalid)?.focus(); return; }

    const role = roles.find(({ id }) => id === values.role);
    if (!role) { form.elements.namedItem('role').focus(); return; }
    const key = readDraft().intakeKey || intakeKey(); // the same key on a retry can never create a second application
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...values, intakeKey: key })); } catch {}
    const fieldset = form.querySelector('fieldset');
    activeRequest = true; form.dataset.busy = 'true'; fieldset.disabled = true;
    status.textContent = ''; submissionStatus.textContent = 'Submitting your application…';
    try {
      const response = await fetch(`${INTERNSHIP_API}/applications`, {
        method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json', 'idempotency-key': key }, body: JSON.stringify(values),
      }).catch(() => { throw new Error('We could not reach the application service. Check your connection and submit again; your draft is saved.'); });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.referenceId) throw Object.assign(new Error(data.detail || 'We could not save your application. Your draft is kept; please try again.'), { code: data.code });
      try { localStorage.removeItem(DRAFT_KEY); } catch {}
      rememberApplication({ referenceId: data.referenceId, email: values.email.toLowerCase() });
      emailCopy(values, role, data.referenceId);
      showResult(data.referenceId, values.email);
    } catch (error) {
      fieldset.disabled = false;
      submissionStatus.textContent = error.message;
      if (error.code === 'duplicate') submissionStatus.insertAdjacentHTML('beforeend', ' <a href="./?view=status">Track my application</a>');
    } finally { activeRequest = false; delete form.dataset.busy; }
  });

  function showResult(referenceId, email) {
    form.hidden = true;
    const result = document.querySelector('#application-result');
    result.innerHTML = successHtml({ referenceId, email });
    result.hidden = false;
    document.querySelector('.apply-heading').hidden = true;
    result.querySelector('h3').focus();
    result.querySelector('#copy-application-reference').addEventListener('click', async (event) => {
      const button = event.currentTarget;
      try { await navigator.clipboard.writeText(referenceId); button.textContent = 'Copied'; }
      catch {
        button.textContent = 'Press copy now';
        getSelection().selectAllChildren(result.querySelector('#application-reference'));
      }
    });
  }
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

import '../../shared/clean-url.js'; // clean URLs: must stay the first import
import '../../system-design/src/styles.css';
import './internship.css';
import './admin.css';
import { icon } from '../../linux/src/icons.js';
import { INTERNSHIP } from './data.js';
import { escapeHtml as esc, formatDate, stageLabel, STAGES } from './helpers.js';

const root = document.querySelector('#internship-admin');
const PAGE = 50;
const PROJECT_STATUS = [['not_started', 'To do'], ['in_progress', 'Changes requested'], ['submitted', 'Submitted'], ['approved', 'Approved']];
const roleTitle = (id) => INTERNSHIP.tracks.find((track) => track.id === id)?.title || id || '—';
const state = {
  user: null, tab: 'applicants', items: [], selected: null, courses: [], total: 0, offset: 0, summary: {},
  query: '', status: '', role: '', passMark: 70, dirty: false, error: '', notice: '', loaded: false, program: null, accepting: false,
};
let refreshTimer, lastSnapshot = '', loadSequence = 0;

async function api(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(`/api/internship/admin/${path}`, {
      method, cache: 'no-store', credentials: 'same-origin', headers: { accept: 'application/json', ...(body ? { 'content-type': 'application/json' } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  } catch { throw new Error('Could not reach the internship service. Check your connection.'); }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(data.detail || 'The internship service could not complete this request.'), { status: response.status, data });
  return data;
}

const options = (list, selected) => list.map(([value, label]) => `<option value="${esc(value)}"${value === selected ? ' selected' : ''}>${esc(label)}</option>`).join('');

function shell(content) {
  const dark = document.documentElement.dataset.theme === 'dark';
  root.innerHTML = `<div class="hub internship-shell"><header class="topbar ia-topbar"><a class="brand" href="./"><svg class="hub-logo" width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="3" width="11" height="11" rx="3" class="h1"/><rect x="18" y="3" width="11" height="11" rx="3" class="h2"/><rect x="3" y="18" width="11" height="11" rx="3" class="h3"/><rect x="18" y="18" width="11" height="11" rx="3" class="h4"/></svg><span>Internship <mark>Admin</mark></span></a><div class="topbar__right">${state.user ? `<span class="ia-user">${esc(state.user.email)}</span><button class="btn" id="ia-signout" type="button">Sign out</button>` : '<a class="topbar__login" href="./">View internship page</a>'}<button class="icon-btn" id="ia-theme" type="button" aria-label="Toggle dark mode">${icon(dark ? 'sun' : 'moon', 17)}</button></div></header><main class="ia-main">${content}</main></div>`;
  document.querySelector('#ia-theme').addEventListener('click', toggleTheme);
  document.querySelector('#ia-signout')?.addEventListener('click', async () => {
    if (state.dirty && !confirm('Sign out and discard unsaved changes?')) return;
    try { await api('logout', { method: 'POST', body: {} }); signedOut(); }
    catch (error) { if (error.status === 401) signedOut(); else { state.error = `You are still signed in. ${error.message}`; showAlert(); } }
  });
}

function toggleTheme() {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  document.querySelector('#ia-theme').innerHTML = icon(theme === 'dark' ? 'sun' : 'moon', 17);
  try { localStorage.setItem('hub:theme', JSON.stringify(theme)); } catch {}
}

function signedOut(message = '') {
  clearInterval(refreshTimer); refreshTimer = undefined; lastSnapshot = ''; loadSequence += 1;
  Object.assign(state, { user: null, tab: 'applicants', items: [], selected: null, total: 0, offset: 0, summary: {}, query: '', status: '', role: '', dirty: false, error: '', notice: '', loaded: false, program: null });
  loginView(message);
}

function loginView(message = '', email = '') {
  shell(`<section class="ia-login card"><h1>Internship admin</h1><p class="ia-muted">Sign in with the internship team account. It is separate from the learner login.</p><p class="ia-alert" role="alert"${message ? '' : ' hidden'}>${esc(message)}</p><form id="ia-login" class="ia-form"><label>Email address<input name="email" type="email" autocomplete="username" value="${esc(email)}" required /></label><label>Password<input name="password" type="password" autocomplete="current-password" required /></label><button class="btn btn--primary" type="submit">Sign in</button></form></section>`);
  document.querySelector('#ia-login').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget, button = form.querySelector('button'), alert = root.querySelector('.ia-alert');
    button.disabled = true; button.textContent = 'Signing in…'; alert.hidden = true;
    try {
      state.user = await api('login', { method: 'POST', body: { email: form.elements.email.value.trim(), password: form.elements.password.value } });
      await loadPortal();
    } catch (error) {
      alert.textContent = error.message; alert.hidden = false; button.disabled = false; button.textContent = 'Sign in';
      form.elements.password.value = ''; form.elements.password.focus();
    }
  });
}

// ---- applicants ----
function listMarkup() {
  const everyone = Object.values(state.summary).reduce((sum, value) => sum + Number(value || 0), 0);
  const filtered = state.query || state.status || state.role;
  return `<aside class="ia-rail" aria-label="Applicants"><div class="ia-filters">
      <label class="ia-search"><span class="sr-only">Search applicants</span><input id="ia-search" type="search" placeholder="Search name, email or reference" value="${esc(state.query)}" /></label>
      <label><span class="sr-only">Stage</span><select id="ia-filter">${options([['', `All stages (${everyone})`], ...STAGES.map(([id, label]) => [id, `${label} (${state.summary[id] || 0})`])], state.status)}</select></label>
      <label><span class="sr-only">Role</span><select id="ia-role">${options([['', 'All roles'], ...INTERNSHIP.tracks.map((track) => [track.id, track.title])], state.role)}</select></label></div>
    <div class="ia-applicant-list" id="ia-applicant-list">${state.items.length ? state.items.map((item) => `<button type="button" id="ia-row-${esc(item.id)}" class="ia-applicant${item.id === state.selected?.id ? ' is-selected' : ''}" data-candidate="${esc(item.id)}"${item.id === state.selected?.id ? ' aria-current="true"' : ''}><span class="ia-applicant-info"><strong>${esc(item.name)}</strong><small>${esc(roleTitle(item.role))}</small><small>${esc(formatDate(item.createdAt))}${item.assessmentScore === null ? '' : ` · ${item.assessmentScore}%`}${item.projects.some((project) => project.status === 'submitted') ? ' · <b>work to review</b>' : ''}</small></span>${pill(item.status)}</button>`).join('') : `<div class="ia-empty"><strong>${filtered ? 'No applicants match' : 'No applications yet'}</strong><p>${filtered ? 'Change the search or filters.' : 'New applications appear here automatically.'}</p></div>`}</div>
    <div class="ia-pagination"><span>${state.total ? `${state.offset + 1}–${state.offset + state.items.length} of ${state.total}` : '0 applicants'}</span><div><button type="button" class="btn" id="ia-prev" aria-label="Previous page"${state.offset <= 0 ? ' disabled' : ''}>←</button><button type="button" class="btn" id="ia-next" aria-label="Next page"${state.offset + state.items.length >= state.total ? ' disabled' : ''}>→</button></div></div></aside>`;
}

const pill = (status) => `<span class="ia-stage-pill ia-stage-${esc(status)}">${esc(stageLabel(status))}</span>`;
const natural = (candidate) => candidate.assessmentScore === null ? 'assessment_pending' : candidate.passed ? 'assessment_passed' : 'assessment_failed';

function detailMarkup(candidate) {
  const passed = candidate.passed;
  const stages = STAGES.filter(([id]) => passed ? !['assessment_pending', 'assessment_failed'].includes(id) : [natural(candidate), 'rejected'].includes(id));
  const fact = (label, value) => `<div><dt>${label}</dt><dd>${value || '—'}</dd></div>`;
  return `<article><header class="ia-record-head"><div><h2 id="ia-name">${esc(candidate.name)}</h2><p>${esc(roleTitle(candidate.role))} · ${esc(candidate.referenceId)} · applied ${esc(formatDate(candidate.createdAt))}</p></div>${pill(candidate.status)}</header>
    <dl class="ia-profile">${fact('Screening', candidate.assessmentScore === null ? 'Not taken yet' : `<strong>${candidate.assessmentScore}%</strong> · ${passed ? 'passed' : `below ${state.passMark}%`}`)}${fact('Email', `<a href="mailto:${esc(candidate.email)}">${esc(candidate.email)}</a>`)}${fact('Phone', esc(candidate.phone))}${fact('College', esc(candidate.college))}${fact('Degree and year', esc(candidate.degreeYear))}${fact('City', esc(candidate.city))}${fact('Available', `${esc(candidate.hoursPerWeek)} hours / week`)}${fact('Portfolio', candidate.portfolioUrl ? `<a href="${esc(candidate.portfolioUrl)}" target="_blank" rel="noopener noreferrer">${esc(candidate.portfolioUrl)}</a>` : '')}${fact('Courses finished', esc(candidate.completedCourses.map((id) => state.courses.find((course) => course.id === id)?.title || id).join(', ')))}<div class="ia-wide"><dt>Why they want this internship</dt><dd>${esc(candidate.motivation)}</dd></div></dl>
    <form class="ia-editor" id="ia-editor" novalidate>
      <div class="ia-row"><label>Stage<select name="status" id="ia-status">${options(stages, candidate.status)}</select></label>${candidate.assessmentScore === null ? '<p class="ia-hint">More stages unlock once they pass the screening test.</p>' : `<button type="button" class="btn" id="ia-retake">Allow a new test attempt</button>`}</div>
      <label>Message to applicant<textarea name="applicantMessage" id="ia-message" maxlength="1000" rows="3" placeholder="Interview time, joining link, next steps…">${esc(candidate.applicantMessage)}</textarea><small>Shown in their My application page. No email is sent.</small></label>
      <label>Private note<textarea name="adminNote" id="ia-note" maxlength="1000" rows="2">${esc(candidate.adminNote)}</textarea><small>Only visible here.</small></label>
      ${passed ? `<fieldset><legend>Assigned courses</legend><div class="ia-course-list">${state.courses.map((course) => `<label><input type="checkbox" name="course" value="${esc(course.id)}"${candidate.assignedCourses.includes(course.id) ? ' checked' : ''}/><span>${esc(course.title)}</span></label>`).join('')}</div></fieldset>
      <fieldset><legend>Projects</legend><div id="ia-projects">${candidate.projects.map(projectMarkup).join('')}</div><button type="button" class="btn" id="ia-add-project">Add project</button></fieldset>
      <div class="ia-row"><label>Certificate<select name="certificationStatus">${options([['not_started', 'Not started'], ['in_progress', 'In progress'], ['earned', 'Earned']], candidate.certificationStatus)}</select></label><label>Certificate note<input name="certificationNote" maxlength="500" value="${esc(candidate.certificationNote)}" placeholder="Shown to the applicant" /></label></div>` : ''}
      <div class="ia-savebar"><button class="btn btn--primary" type="submit">Save changes</button><span class="ia-save-message" id="ia-save-message" role="status">${esc(state.notice)}</span><button type="button" class="ia-danger" id="ia-delete">Delete application</button></div>
    </form></article>`;
}

function projectMarkup(project = {}) {
  return `<div class="ia-project" data-project="${esc(project.id || '')}"><div class="ia-project-row"><label><span class="sr-only">Project title</span><input name="projectTitle" maxlength="160" value="${esc(project.title || '')}" placeholder="What should they build?" /></label><label><span class="sr-only">Project status</span><select name="projectStatus">${options(PROJECT_STATUS, project.status || 'not_started')}</select></label><button type="button" class="ia-remove-project" aria-label="Remove project">×</button></div>${project.url ? `<p class="ia-submission">Submitted ${esc(formatDate(project.submittedAt))}: <a href="${esc(project.url)}" target="_blank" rel="noopener noreferrer">${esc(project.url)}</a>${project.note ? `<br>${esc(project.note)}` : ''}</p>` : ''}<label><span class="sr-only">Feedback on this project</span><textarea name="projectFeedback" maxlength="600" rows="1" placeholder="Feedback for the applicant">${esc(project.feedback || '')}</textarea></label></div>`;
}

function applicantsMarkup() {
  return `<div class="ia-layout">${listMarkup()}<section class="ia-detail" id="ia-detail" aria-label="Application">${state.selected ? detailMarkup(state.selected) : '<div class="ia-empty"><strong>No application selected</strong><p>Choose an applicant to review their details.</p></div>'}</section></div>`;
}

const keepChanges = () => state.dirty && !confirm('Discard your unsaved changes?');
function setDirty(value) {
  state.dirty = value; state.notice = '';
  const message = document.querySelector('#ia-save-message');
  if (message) { message.textContent = value ? 'Unsaved changes' : ''; message.classList.remove('is-error'); }
}

function filterChange(change) {
  if (keepChanges()) { renderPortal(); return; }
  setDirty(false); Object.assign(state, change, { offset: change.offset ?? 0 }); void loadPortal();
}

function bindApplicants() {
  const search = document.querySelector('#ia-search'); let timer;
  search.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => filterChange({ query: search.value.trim() }), 300); });
  document.querySelector('#ia-filter').addEventListener('change', (event) => filterChange({ status: event.target.value }));
  document.querySelector('#ia-role').addEventListener('change', (event) => filterChange({ role: event.target.value }));
  document.querySelector('#ia-prev').addEventListener('click', () => filterChange({ offset: Math.max(0, state.offset - PAGE) }));
  document.querySelector('#ia-next').addEventListener('click', () => filterChange({ offset: state.offset + PAGE }));
  document.querySelectorAll('[data-candidate]').forEach((button) => button.addEventListener('click', () => {
    if (button.dataset.candidate === state.selected?.id || keepChanges()) return;
    setDirty(false); state.selected = state.items.find((item) => item.id === button.dataset.candidate); renderPortal();
    document.querySelector('#ia-detail').scrollTop = 0;
    if (matchMedia('(max-width: 800px)').matches) document.querySelector('#ia-detail').scrollIntoView();
  }));
  const editor = document.querySelector('#ia-editor');
  if (!editor) return;
  editor.addEventListener('input', () => setDirty(true));
  editor.addEventListener('submit', saveCandidate);
  editor.addEventListener('click', (event) => {
    const remove = event.target.closest('.ia-remove-project');
    if (!remove) return;
    const row = remove.closest('.ia-project');
    if (row.querySelector('.ia-submission') && !confirm('Remove this project and the work submitted for it?')) return;
    row.remove(); setDirty(true);
  });
  document.querySelector('#ia-add-project')?.addEventListener('click', () => {
    const list = document.querySelector('#ia-projects');
    list.insertAdjacentHTML('beforeend', projectMarkup()); list.lastElementChild.querySelector('input').focus(); setDirty(true);
  });
  document.querySelector('#ia-retake')?.addEventListener('click', () => {
    if (confirm(`Clear ${state.selected.name}'s score and let them take the screening test again? Their stage goes back to Screening test.`)) void act(() => api(`applications/${state.selected.id}/reset-assessment`, { method: 'POST', body: {} }), 'New attempt allowed.');
  });
  document.querySelector('#ia-delete').addEventListener('click', async () => {
    const { id, name } = state.selected;
    if (!confirm(`Permanently delete ${name}'s application? This cannot be undone.`)) return;
    try { await api(`applications/${id}`, { method: 'DELETE', body: {} }); state.selected = null; setDirty(false); await loadPortal(); }
    catch (error) { failed(error); }
  });
}

function failed(error) {
  if (error.status === 401) return signedOut('Your session ended. Sign in again.');
  const message = document.querySelector('#ia-save-message');
  if (message) { message.textContent = error.message; message.classList.add('is-error'); }
}

async function act(run, notice) {
  const buttons = document.querySelectorAll('#ia-editor button'); buttons.forEach((button) => { button.disabled = true; });
  try {
    const updated = await run();
    state.selected = updated; state.items = state.items.map((item) => item.id === updated.id ? updated : item);
    setDirty(false); state.notice = notice; lastSnapshot = ''; loadSequence += 1;
    renderPortal(); await loadPortal({ quiet: true });
  } catch (error) { buttons.forEach((button) => { button.disabled = false; }); failed(error); }
}

function saveCandidate(event) {
  event.preventDefault();
  const form = event.currentTarget, candidate = state.selected, value = (name, fallback) => form.elements[name]?.value ?? fallback;
  const body = {
    updatedAt: candidate.updatedAt, status: value('status'), applicantMessage: value('applicantMessage', ''), adminNote: value('adminNote', ''),
    assignedCourses: [...form.querySelectorAll('[name="course"]:checked')].map((input) => input.value),
    projects: [...form.querySelectorAll('.ia-project')].map((row) => ({ id: row.dataset.project || undefined, title: row.querySelector('[name="projectTitle"]').value.trim(), status: row.querySelector('[name="projectStatus"]').value, feedback: row.querySelector('[name="projectFeedback"]').value })),
    certificationStatus: value('certificationStatus', 'not_started'), certificationNote: value('certificationNote', ''),
  };
  const untitled = body.projects.findIndex((project) => !project.title);
  if (untitled >= 0) { failed(new Error('Give every project a title, or remove it.')); form.querySelectorAll('[name="projectTitle"]')[untitled].focus(); return; }
  void act(() => api(`applications/${candidate.id}`, { method: 'PATCH', body }), 'Saved.');
}

async function exportCsv(button) {
  button.disabled = true;
  try {
    const rows = [];
    for (let offset = 0; ; offset += 100) {
      const params = new URLSearchParams({ limit: '100', offset: String(offset), q: state.query, status: state.status, role: state.role });
      const page = await api(`applications?${params}`); rows.push(...page.items);
      if (!page.items.length || rows.length >= page.total) break;
    }
    const columns = [['Reference', 'referenceId'], ['Name', 'name'], ['Email', 'email'], ['Phone', 'phone'], ['Role', (r) => roleTitle(r.role)], ['Stage', (r) => stageLabel(r.status)], ['Score', 'assessmentScore'], ['College', 'college'], ['Degree and year', 'degreeYear'], ['City', 'city'], ['Hours per week', 'hoursPerWeek'], ['Portfolio', 'portfolioUrl'], ['Applied', 'createdAt'], ['Motivation', 'motivation']];
    // A leading = + - @ would run as a formula when the file is opened in a spreadsheet.
    const cell = (value) => { const text = String(value ?? ''); return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`; };
    const csv = [columns.map(([label]) => cell(label)), ...rows.map((row) => columns.map(([, key]) => cell(typeof key === 'function' ? key(row) : row[key])))].map((line) => line.join(',')).join('\r\n');
    const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([`\ufeff${csv}`], { type: 'text/csv' })), download: `internship-applicants-${new Date().toISOString().slice(0, 10)}.csv` });
    link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  } catch (error) { if (error.status === 401) return signedOut('Your session ended. Sign in again.'); state.error = error.message; showAlert(); }
  button.disabled = false;
}

// ---- programme details shown on the public page ----
const TEXT_FIELDS = [['cohort', 'Cohort name', 'Spring 2027'], ['duration', 'Duration', '12 weeks'], ['mode', 'Mode', 'Remote, hybrid or on-site'], ['location', 'Location', ''], ['hoursPerWeek', 'Hours per week', '15'], ['stipend', 'Stipend', ''], ['contactEmail', 'Contact email', '']];
const OUTCOME_FIELDS = [['certificate', 'Certificate'], ['mentorFeedback', 'Mentor feedback'], ['portfolioProject', 'Portfolio project'], ['recommendation', 'Recommendation for top performers']];

function programMarkup() {
  const p = state.program;
  if (!p) return '<p class="ws-loading" role="status">Loading programme details…</p>';
  return `<form class="ia-editor ia-program card" id="ia-program" novalidate><p class="ia-status ${state.accepting ? 'is-open' : ''}">${state.accepting ? 'Applications are open.' : 'Applications are closed.'}</p>
    <label class="ia-check"><input type="checkbox" name="open"${p.open ? ' checked' : ''} /><span>Accept applications</span></label>
    <div class="ia-grid"><label>Application deadline<input type="date" name="deadline" value="${esc(p.deadline)}" /><small>Closes at the end of this day (UTC). Leave empty for no deadline.</small></label><label>Start date<input type="date" name="startDate" value="${esc(p.startDate)}" /></label>
    ${TEXT_FIELDS.map(([key, label, hint]) => `<label>${label}<input name="${key}" type="${key === 'contactEmail' ? 'email' : 'text'}" value="${esc(p[key])}" placeholder="${esc(hint ? `e.g. ${hint}` : '')}" /></label>`).join('')}</div>
    <label>Who can apply<textarea name="eligibility" rows="4" placeholder="One requirement per line">${esc(p.eligibility.join('\n'))}</textarea></label>
    <fieldset><legend>What interns receive</legend><div class="ia-course-list">${OUTCOME_FIELDS.map(([key, label]) => `<label><input type="checkbox" name="${key}"${p.outcomes[key] ? ' checked' : ''} /><span>${label}</span></label>`).join('')}</div></fieldset>
    <p class="ia-hint">Empty fields are left off the public page.</p>
    <div class="ia-savebar"><button class="btn btn--primary" type="submit">Publish details</button><span class="ia-save-message" id="ia-save-message" role="status">${esc(state.notice)}</span><a href="./" target="_blank" rel="noopener">View page</a></div></form>`;
}

function bindProgram() {
  const form = document.querySelector('#ia-program'); if (!form) return;
  form.addEventListener('input', () => setDirty(true));
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = form.querySelector('[type="submit"]'); button.disabled = true;
    const body = { open: form.elements.open.checked, deadline: form.elements.deadline.value, startDate: form.elements.startDate.value, eligibility: form.elements.eligibility.value.split('\n').map((line) => line.trim()).filter(Boolean), outcomes: Object.fromEntries(OUTCOME_FIELDS.map(([key]) => [key, form.elements[key].checked])) };
    for (const [key] of TEXT_FIELDS) body[key] = form.elements[key].value;
    try { const saved = await api('program', { method: 'PUT', body }); Object.assign(state, saved); setDirty(false); state.notice = 'Published.'; renderPortal(); }
    catch (error) { button.disabled = false; failed(error); form.elements[Object.keys(error.data?.errors || {})[0]]?.focus(); }
  });
}

// ---- page ----
function showAlert() { const alert = document.querySelector('#ia-alert'); if (alert) { alert.textContent = state.error; alert.hidden = !state.error; } }

// Repaints keep keyboard focus, the caret and scroll positions, so typing in search is never interrupted.
function renderPortal() {
  const active = document.activeElement, focus = active?.id, caret = active?.selectionStart, typed = active?.id === 'ia-search' ? active.value : null;
  const scroll = ['ia-applicant-list', 'ia-detail'].map((id) => [id, document.getElementById(id)?.scrollTop || 0]);
  const count = (...ids) => ids.reduce((sum, id) => sum + (state.summary[id] || 0), 0);
  const applicants = state.tab === 'applicants';
  shell(`<header class="ia-heading"><nav class="intern-tabs" aria-label="Admin sections"><button type="button" id="ia-tab-applicants" data-tab="applicants"${applicants ? ' aria-current="page"' : ''}>Applicants</button><button type="button" id="ia-tab-program" data-tab="program"${applicants ? '' : ' aria-current="page"'}>Programme details</button></nav>${applicants ? '<div><button class="btn" type="button" id="ia-export">Export CSV</button><button class="btn" type="button" id="ia-refresh">Refresh</button></div>' : ''}</header>
    <p role="alert" class="ia-alert" id="ia-alert"${state.error ? '' : ' hidden'}>${esc(state.error)}</p>
    ${applicants ? `<dl class="ia-summary">${[['All applications', count(...STAGES.map(([id]) => id))], ['Waiting for test', count('assessment_pending')], ['To review', count('assessment_passed')], ['Interview or offer', count('interview', 'offer')], ['Active interns', count('learning', 'projects', 'certification')], ['Completed', count('completed')]].map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>${state.loaded ? applicantsMarkup() : '<p class="ws-loading">Applicants could not be loaded.</p>'}` : programMarkup()}`);
  document.querySelectorAll('[data-tab]').forEach((button) => button.addEventListener('click', async () => {
    if (button.dataset.tab === state.tab || keepChanges()) return;
    setDirty(false); state.tab = button.dataset.tab; state.error = ''; renderPortal();
    if (state.tab === 'applicants') return loadPortal();
    try { Object.assign(state, await api('program')); renderPortal(); }
    catch (error) { if (error.status === 401) signedOut('Your session ended. Sign in again.'); else { state.error = error.message; showAlert(); } }
  }));
  document.querySelector('#ia-refresh')?.addEventListener('click', () => { if (!keepChanges()) { setDirty(false); void loadPortal(); } });
  document.querySelector('#ia-export')?.addEventListener('click', (event) => exportCsv(event.currentTarget));
  if (applicants && state.loaded) bindApplicants(); else if (!applicants) bindProgram();
  for (const [id, top] of scroll) { const node = document.getElementById(id); if (node) node.scrollTop = top; }
  const target = focus && document.getElementById(focus);
  if (target) { if (typed !== null) target.value = typed; target.focus({ preventScroll: true }); if (caret != null) { try { target.setSelectionRange(caret, caret); } catch {} } }
  refreshTimer ||= setInterval(() => { if (document.visibilityState === 'visible' && state.tab === 'applicants' && !state.dirty) void loadPortal({ quiet: true }); }, 30_000);
}

async function loadPortal({ quiet = false } = {}) {
  const sequence = ++loadSequence;
  try {
    const params = new URLSearchParams({ limit: String(PAGE), offset: String(state.offset) });
    if (state.query) params.set('q', state.query);
    if (state.status) params.set('status', state.status);
    if (state.role) params.set('role', state.role);
    const [list, courses] = await Promise.all([api(`applications?${params}`), state.courses.length ? state.courses : api('courses')]);
    if (sequence !== loadSequence || state.dirty) return; // a newer request or an edit took over
    if (!list.items.length && list.total && state.offset) { state.offset = Math.floor((list.total - 1) / PAGE) * PAGE; return loadPortal({ quiet }); }
    const snapshot = JSON.stringify([list, params.toString()]);
    if (quiet && snapshot === lastSnapshot) return;
    lastSnapshot = snapshot;
    Object.assign(state, { items: list.items, summary: list.summary, total: list.total, courses, passMark: list.passMark, loaded: true, error: '' });
    if (!quiet) state.notice = '';
    state.selected = state.items.find((item) => item.id === state.selected?.id) || (quiet && state.selected) || state.items[0] || null;
    renderPortal();
  } catch (error) {
    if (sequence !== loadSequence) return;
    if (error.status === 401) return signedOut('Your session ended. Sign in again.');
    state.error = error.message;
    if (state.loaded) showAlert(); else renderPortal();
  }
}

window.addEventListener('beforeunload', (event) => { if (state.dirty) event.preventDefault(); });
shell('<p class="ws-loading" role="status">Loading…</p>');
api('session').then((user) => { state.user = user; return loadPortal(); }).catch((error) => loginView(error.status === 401 ? '' : error.message));

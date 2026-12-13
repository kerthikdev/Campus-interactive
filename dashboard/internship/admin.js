import '../../system-design/src/styles.css';
import './admin.css';

const root = document.querySelector('#internship-admin');
const STAGES = [
  ['assessment_pending', 'Test pending'], ['assessment_passed', 'Test passed'],
  ['assessment_failed', 'Test failed'], ['learning', 'Learning'], ['projects', 'Projects'],
  ['certification', 'Certification'], ['completed', 'Completed'], ['rejected', 'Rejected'],
];
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const state = { user: null, items: [], selected: null, courses: [], total: 0, offset: 0, query: '', status: '', passMark: 70, busy: false, editorDirty: false };
let refreshTimer;
let lastSnapshot = '';

async function api(path, { method = 'GET', body } = {}) {
  const response = await fetch(`/api/internship/admin/${path}`, {
    method, cache: 'no-store', credentials: 'same-origin', headers: { accept: 'application/json', ...(body ? { 'content-type': 'application/json' } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  let data = {};
  try { data = await response.json(); } catch {}
  if (!response.ok) throw Object.assign(new Error(data.detail || 'The internship service could not complete this request.'), { status: response.status, data });
  return data;
}

function shell(content) {
  root.innerHTML = `<div class="hub internship-shell"><header class="topbar ia-topbar"><a class="brand" href="../" aria-label="Orivian Campus internship"><svg class="hub-logo" width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="3" width="11" height="11" rx="3" class="h1"/><rect x="18" y="3" width="11" height="11" rx="3" class="h2"/><rect x="3" y="18" width="11" height="11" rx="3" class="h3"/><rect x="18" y="18" width="11" height="11" rx="3" class="h4"/></svg><span>Orivian <mark>Campus</mark></span></a><span class="ia-topbar-label">Internship administration</span><div class="topbar__right"><a class="topbar__login" href="../">View internship</a><button class="icon-btn" id="ia-theme" type="button" aria-label="Toggle dark mode">◐</button></div></header><main class="ia-main">${content}</main></div>`;
  document.querySelector('#ia-theme')?.addEventListener('click', toggleTheme);
}

function toggleTheme() {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem('hub:theme', JSON.stringify(theme)); } catch {}
}

function loginView(message = '') {
  clearInterval(refreshTimer); refreshTimer = undefined; lastSnapshot = '';
  shell(`<section class="ia-login card"><p class="eyebrow">Restricted workspace · Orivian Campus</p><h1>Internship admin</h1><p class="ia-muted">Sign in with the admin account configured for this standalone internship portal.</p>${message ? `<p class="ia-alert" role="alert">${esc(message)}</p>` : ''}<form id="ia-login" class="ia-form"><label>Email address<input name="email" type="email" autocomplete="username" required /></label><label>Password<input name="password" type="password" autocomplete="current-password" required /></label><button class="btn btn--primary" type="submit">Sign in securely →</button></form><p class="ia-footnote">Applicant details are stored in this portal’s separate database. LearnHub login and records are not used.</p></section>`);
  document.querySelector('#ia-login').addEventListener('submit', signIn);
}

async function signIn(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button'); button.disabled = true; button.textContent = 'Verifying…';
  const fields = new FormData(form);
  try {
    state.user = await api('login', { method: 'POST', body: { email: String(fields.get('email')).trim(), password: String(fields.get('password')) } });
    return loadPortal();
  } catch (error) { loginView(error.message); }
}

function stageLabel(value) { return STAGES.find(([id]) => id === value)?.[1] || value || 'New'; }
function shortDate(value) { return value ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value)) : '—'; }

function listMarkup() {
  const counts = Object.values(state.summary || {}).reduce((sum, value) => sum + Number(value || 0), 0);
  return `<div class="ia-layout"><aside class="ia-rail"><div class="ia-rail-heading"><div><p class="eyebrow">Applicant pipeline</p><h2>Applications</h2></div><button class="icon-btn" id="ia-refresh" aria-label="Refresh applicants">↻</button></div><p class="ia-refresh-status" role="status" aria-live="polite">New submissions sync automatically.</p><label class="ia-search"><span class="sr-only">Search applicants</span><input id="ia-search" type="search" placeholder="Name, email or reference" value="${esc(state.query)}" /></label><label class="ia-filter"><span>Stage</span><select id="ia-filter"><option value="">All applicants · ${counts}</option>${STAGES.map(([value, label]) => `<option value="${value}"${state.status === value ? ' selected' : ''}>${label}${state.summary?.[value] ? ` · ${state.summary[value]}` : ''}</option>`).join('')}</select></label><div class="ia-applicant-list" id="ia-applicant-list">${state.items.length ? state.items.map((item, i) => `<button class="ia-applicant${item.id === state.selected?.id ? ' is-selected' : ''}" data-candidate="${esc(item.id)}"><span class="ia-applicant-index">${String(state.offset + i + 1).padStart(2, '0')}</span><span class="ia-applicant-info"><strong>${esc(item.name)}</strong><small>${esc(item.role)} · ${esc(item.referenceId)}</small></span><span class="ia-stage-pill ia-stage-${esc(item.status)}">${esc(stageLabel(item.status))}</span></button>`).join('') : `<div class="ia-empty"><strong>No applications found</strong><p>${state.total ? 'Try a different search or stage.' : 'New applications will appear here after submission.'}</p></div>`}</div><div class="ia-pagination"><span>${state.total ? `${state.offset + 1}–${Math.min(state.offset + state.items.length, state.total)} of ${state.total}` : '0 applicants'}</span><div><button class="btn" id="ia-prev" ${state.offset <= 0 ? 'disabled' : ''}>←</button><button class="btn" id="ia-next" ${state.offset + state.items.length >= state.total ? 'disabled' : ''}>→</button></div></div></aside><section class="ia-detail" id="ia-detail">${state.selected ? detailMarkup(state.selected) : '<div class="ia-detail-empty"><span>01</span><h2>Select an application</h2><p>Review the screening result and manage the next steps for each candidate.</p></div>'}</section></div>`;
}

function detailMarkup(candidate) {
  const editable = candidate.assessmentScore !== null && candidate.assessmentScore >= state.passMark;
  return `<article class="ia-record"><header class="ia-record-head"><div><p class="eyebrow">${esc(candidate.referenceId)} · received ${shortDate(candidate.createdAt)}</p><h1>${esc(candidate.name)}</h1><p>${esc(candidate.role)} <span aria-hidden="true">·</span> ${esc(candidate.college)} · ${esc(candidate.city)}</p></div><span class="ia-stage-pill ia-stage-${esc(candidate.status)}">${esc(stageLabel(candidate.status))}</span></header><div class="ia-metrics"><div><small>Screening score</small><strong>${candidate.assessmentScore === null ? 'Not taken' : `${candidate.assessmentScore}%`}</strong><span>Pass mark ${state.passMark}% · ${candidate.assessmentScore === null ? 'Pending' : candidate.assessmentScore >= state.passMark ? 'Passed' : 'Failed'}</span></div><div><small>Submitted</small><strong>${shortDate(candidate.createdAt)}</strong><span>${esc(candidate.degreeYear)} · ${esc(candidate.hoursPerWeek)} hrs/week</span></div><div><small>Learning tracks</small><strong>${candidate.assignedCourses?.length || 0} assigned</strong><span>${candidate.completedCourses?.length || 0} completed before applying</span></div></div><div class="ia-columns"><section class="ia-section"><div class="ia-section-title"><div><p class="eyebrow">Candidate profile</p><h2>Application details</h2></div></div><dl class="ia-profile"><div><dt>Email</dt><dd><a href="mailto:${encodeURIComponent(candidate.email || '')}">${esc(candidate.email || '—')}</a></dd></div><div><dt>Phone</dt><dd>${esc(candidate.phone || '—')}</dd></div><div><dt>Degree and year</dt><dd>${esc(candidate.degreeYear || '—')}</dd></div><div><dt>Portfolio</dt><dd>${candidate.portfolioUrl ? `<a href="${esc(candidate.portfolioUrl)}" target="_blank" rel="noreferrer">Open portfolio ↗</a>` : '—'}</dd></div><div class="ia-profile-wide"><dt>Motivation</dt><dd>${esc(candidate.motivation || '—')}</dd></div></dl></section><section class="ia-section"><div class="ia-section-title"><div><p class="eyebrow">Workflow</p><h2>Candidate progress</h2></div></div><form class="ia-editor" id="ia-editor" data-candidate="${esc(candidate.id)}"><label>Pipeline stage<select name="status" ${!editable ? 'disabled' : ''}>${STAGES.map(([value, label]) => `<option value="${value}"${candidate.status === value ? ' selected' : ''}>${label}</option>`).join('')}</select></label><fieldset ${!editable ? 'disabled' : ''}><legend>Assign courses</legend><div class="ia-course-list">${state.courses.map(course => `<label><input type="checkbox" name="course" value="${esc(course.id)}"${candidate.assignedCourses?.includes(course.id) ? ' checked' : ''}/><span>${esc(course.title)}</span></label>`).join('')}</div></fieldset><div class="ia-projects-head"><strong>Projects</strong><button type="button" class="btn" id="ia-add-project" ${!editable ? 'disabled' : ''}>+ Add</button></div><div id="ia-projects">${(candidate.projects || []).map((project, index) => projectMarkup(project, index, !editable)).join('')}</div><label>Certification<select name="certificationStatus" ${!editable ? 'disabled' : ''}><option value="not_started"${candidate.certificationStatus === 'not_started' ? ' selected' : ''}>Not started</option><option value="in_progress"${candidate.certificationStatus === 'in_progress' ? ' selected' : ''}>In progress</option><option value="earned"${candidate.certificationStatus === 'earned' ? ' selected' : ''}>Earned</option></select></label><label>Certification note<textarea name="certificationNote" maxlength="500" ${!editable ? 'disabled' : ''}>${esc(candidate.certificationNote || '')}</textarea></label><button class="btn btn--primary" type="submit" ${!editable ? 'disabled' : ''}>Save candidate progress</button>${!editable ? '<p class="ia-hint">Course and project progress unlocks after the candidate passes screening.</p>' : ''}<p class="ia-save-message" id="ia-save-message" role="status"></p></form></section></div></article>`;
}

function projectMarkup(project = { title: '', status: 'not_started' }, index, disabled = false) {
  return `<div class="ia-project-row"><label><span class="sr-only">Project ${index + 1} title</span><input name="projectTitle" maxlength="160" value="${esc(project.title)}" placeholder="Project milestone" ${disabled ? 'disabled' : ''}/></label><label><span class="sr-only">Project ${index + 1} status</span><select name="projectStatus" ${disabled ? 'disabled' : ''}><option value="not_started"${project.status === 'not_started' ? ' selected' : ''}>Not started</option><option value="in_progress"${project.status === 'in_progress' ? ' selected' : ''}>In progress</option><option value="submitted"${project.status === 'submitted' ? ' selected' : ''}>Submitted</option><option value="approved"${project.status === 'approved' ? ' selected' : ''}>Approved</option></select></label><button type="button" class="ia-remove-project" aria-label="Remove project ${index + 1}" ${disabled ? 'disabled' : ''}>×</button></div>`;
}

function bindPortal() {
  document.querySelector('#ia-refresh').addEventListener('click', () => loadPortal());
  const search = document.querySelector('#ia-search'); let timer;
  search.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { state.query = search.value.trim(); state.offset = 0; loadPortal(); }, 220); });
  document.querySelector('#ia-filter').addEventListener('change', event => { state.status = event.target.value; state.offset = 0; loadPortal(); });
  document.querySelector('#ia-prev').addEventListener('click', () => { state.offset = Math.max(0, state.offset - 50); loadPortal(); });
  document.querySelector('#ia-next').addEventListener('click', () => { state.offset += 50; loadPortal(); });
  document.querySelectorAll('[data-candidate]').forEach(button => button.addEventListener('click', () => {
    if (state.editorDirty) { document.querySelector('.ia-refresh-status').textContent = 'Save candidate changes before switching applicants.'; return; }
    selectCandidate(button.dataset.candidate);
  }));
  const editor = document.querySelector('#ia-editor');
  editor?.addEventListener('input', () => { state.editorDirty = true; document.querySelector('.ia-refresh-status').textContent = 'Unsaved candidate changes. Save to resume automatic updates.'; });
  editor?.addEventListener('change', () => { state.editorDirty = true; document.querySelector('.ia-refresh-status').textContent = 'Unsaved candidate changes. Save to resume automatic updates.'; });
  editor?.addEventListener('submit', saveCandidate);
  document.querySelector('#ia-add-project')?.addEventListener('click', () => { const target = document.querySelector('#ia-projects'); target.insertAdjacentHTML('beforeend', projectMarkup({ title: '', status: 'not_started' }, target.querySelectorAll('.ia-project-row').length)); bindProjectRemove(); });
  bindProjectRemove();
}

function bindProjectRemove() { document.querySelectorAll('.ia-remove-project').forEach(button => button.addEventListener('click', () => button.closest('.ia-project-row').remove())); }

async function selectCandidate(id) {
  state.selected = state.items.find(item => item.id === id) || state.selected;
  renderPortal();
}

async function saveCandidate(event) {
  event.preventDefault(); const form = event.currentTarget, candidate = state.selected;
  const message = document.querySelector('#ia-save-message'); const button = form.querySelector('[type="submit"]');
  button.disabled = true; message.textContent = 'Saving…';
  const projects = [...form.querySelectorAll('.ia-project-row')].map(row => ({ title: row.querySelector('[name="projectTitle"]').value.trim(), status: row.querySelector('[name="projectStatus"]').value })).filter(project => project.title);
  const body = {
    status: form.elements.status.value,
    assignedCourses: [...form.querySelectorAll('[name="course"]:checked')].map(input => input.value), projects,
    certificationStatus: form.elements.certificationStatus.value,
    certificationNote: form.elements.certificationNote.value.trim(),
  };
  try {
    const updated = await api(`applications/${encodeURIComponent(candidate.id)}`, { method: 'PATCH', body });
    state.selected = updated; state.items = state.items.map(item => item.id === updated.id ? updated : item);
    state.editorDirty = false; message.textContent = 'Progress saved.'; renderPortal();
  } catch (error) { message.textContent = error.message; message.classList.add('is-error'); button.disabled = false; }
}

function renderPortal() {
  shell(`<header class="ia-page-heading"><div><p class="eyebrow">Orivian Campus · Internship</p><h1>Applicant pipeline</h1><p>Review applications, verify screening outcomes, and guide candidates through learning, projects, and certification.</p></div><div class="ia-owner"><span class="ia-owner-dot" aria-hidden="true"></span><span>${esc(state.user?.email || '')}<small>Standalone admin access</small></span><button class="btn" id="ia-signout">Sign out</button></div></header>${state.error ? `<p role="alert" class="ia-alert">${esc(state.error)}</p>` : ''}<section class="ia-summary" aria-label="Applicant pipeline totals">${[['All',state.total],['Test pending',state.summary?.assessment_pending||0],['Passed',state.summary?.assessment_passed||0],['Learning',state.summary?.learning||0],['Projects',state.summary?.projects||0],['Certified',state.summary?.certification||0]].map(([label,value]) => `<div><strong>${value}</strong><span>${label}</span></div>`).join('')}</section>${listMarkup()}<footer class="ia-privacy">Applicant contact details are visible only in this authenticated internship workspace and stored in its independent database.</footer>`);
  document.querySelector('#ia-signout').addEventListener('click', async () => { try { await api('logout', { method: 'POST', body: {} }); } finally { state.user = null; loginView(); } });
  bindPortal();
  if (!refreshTimer) refreshTimer = setInterval(() => {
    if (document.visibilityState === 'visible') loadPortal({ quiet: true });
  }, 30_000);
}

async function loadPortal({ quiet = false } = {}) {
  if (state.editorDirty) {
    if (!quiet) document.querySelector('.ia-refresh-status').textContent = 'Save candidate changes before refreshing the applicant list.';
    return;
  }
  state.error = '';
  try {
    const params = new URLSearchParams({ limit: '50', offset: String(state.offset) });
    if (state.query) params.set('q', state.query);
    if (state.status) params.set('status', state.status);
    const [list, courses, profile] = await Promise.all([
      api(`applications?${params}`), api('courses'), api('session'),
    ]);
    const items = list.items || []; const summary = list.summary || {}; const total = list.total || 0;
    const nextSnapshot = JSON.stringify({ items, summary, total, courses, passMark: list.passMark || 70 });
    if (quiet && nextSnapshot === lastSnapshot) return;
    state.items = items; state.summary = summary; state.total = total;
    state.courses = courses || []; state.passMark = list.passMark || 70; state.user = profile;
    if (state.selected) state.selected = state.items.find(item => item.id === state.selected.id) || null;
    if (!state.selected && state.items.length) state.selected = state.items[0];
    lastSnapshot = nextSnapshot;
    renderPortal();
  } catch (error) {
    if (error.status === 401 || error.status === 403) { state.user = null; return loginView(); }
    state.error = error.message; renderPortal();
  }
}

loginView();
api('session').then(profile => { state.user = profile; loadPortal(); }).catch(error => {
  if (error.status === 503) loginView(error.message);
});

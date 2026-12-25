// "My application": an applicant opens their own record with the reference ID and email.
import { COURSE_LINKS, INTERNSHIP } from './data.js';
import { escapeHtml as esc, formatDate, stageLabel } from './helpers.js';

const SAVED_KEY = 'internship:application';
const JOURNEY = ['applied', 'assessment_passed', 'interview', 'offer', 'learning', 'projects', 'certification', 'completed'];
const JOURNEY_LABEL = { applied: 'Screening test', completed: 'Completed' };
const PROJECT_LABEL = { not_started: 'To do', in_progress: 'Changes requested', submitted: 'Waiting for review', approved: 'Approved' };
const SUMMARY = {
  assessment_pending: 'Take the screening test to move your application forward.',
  assessment_passed: 'You passed screening. The team is reviewing your application.',
  assessment_failed: 'Your score was below the pass mark. The team will post an update here if there is a next step.',
  interview: 'You have been shortlisted for an interview. Check the message below for details.',
  offer: 'The team has made you an offer. Check the message below for details.',
  learning: 'Work through your assigned courses.',
  projects: 'Build your projects and submit a link to each one.',
  certification: 'Your work is in final review.',
  completed: 'You have completed the internship. Congratulations!',
  rejected: 'This application was not selected.',
};

function saved() { try { return JSON.parse(localStorage.getItem(SAVED_KEY) || 'null'); } catch { return null; } }
export function rememberApplication(value) { try { localStorage.setItem(SAVED_KEY, JSON.stringify(value)); } catch {} }
function forget() { try { localStorage.removeItem(SAVED_KEY); } catch {} }

async function post(path, body) {
  const response = await fetch(`/api/internship/${path}`, { method: 'POST', cache: 'no-store', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify(body) })
    .catch(() => { throw new Error('We could not reach the internship service. Check your connection and try again.'); });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(data.detail || 'The internship service is unavailable. Please try again shortly.'), { status: response.status });
  return data;
}

export async function renderWorkspace(host) {
  const access = saved();
  if (!access?.referenceId || !access?.email) return lookup(host);
  host.innerHTML = '<p class="ws-loading" role="status">Opening your application…</p>';
  try { const data = await post('workspace', access); if (host.isConnected) dashboard(host, data, access); }
  catch (error) {
    if (error.status === 404) forget();
    if (host.isConnected) lookup(host, access, error.message);
  }
}

function lookup(host, values = {}, message = '') {
  host.innerHTML = `<section class="card ws-lookup" aria-labelledby="ws-title"><h1 id="ws-title">Track my application</h1><p>Enter the reference ID you received when you applied, and the same email address.</p>
    <form id="ws-form" novalidate><div class="apply-field"><label for="ws-reference">Reference ID</label><input id="ws-reference" name="referenceId" required autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="OC-20260101-0123456789ABCDEF" value="${esc(values.referenceId || '')}" /></div>
    <div class="apply-field"><label for="ws-email">Email address</label><input id="ws-email" name="email" type="email" required autocomplete="email" value="${esc(values.email || '')}" /></div>
    <p class="form-error" id="ws-error" role="alert">${esc(message)}</p><button class="btn btn--primary" type="submit">Open application</button></form>
    <p class="field-hint">Haven’t applied yet? <a href="./#apply">Apply for the internship</a>.</p></section>`;
  const form = host.querySelector('form');
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = form.querySelector('button'), error = form.querySelector('#ws-error');
    const access = { referenceId: form.elements.referenceId.value.trim().toUpperCase(), email: form.elements.email.value.trim().toLowerCase() };
    if (!access.referenceId || !access.email) { error.textContent = 'Enter both your reference ID and your email address.'; (access.referenceId ? form.elements.email : form.elements.referenceId).focus(); return; }
    button.disabled = true; error.textContent = '';
    try { const data = await post('workspace', access); rememberApplication(access); dashboard(host, data, access); }
    catch (failure) { error.textContent = failure.message; button.disabled = false; }
  });
}

function journey(data) {
  const position = { assessment_pending: 0, assessment_failed: 0 }[data.status] ?? JOURNEY.indexOf(data.status);
  if (data.status === 'rejected') return '';
  return `<ol class="ws-journey" aria-label="Your progress">${JOURNEY.map((stage, index) => {
    const state = data.status === 'completed' || index < position ? 'done' : index === position ? 'now' : 'next';
    return `<li class="is-${state}"${state === 'now' ? ' aria-current="step"' : ''}><span aria-hidden="true">${state === 'done' ? '✓' : index + 1}</span>${esc(JOURNEY_LABEL[stage] || stageLabel(stage))}${state === 'done' ? '<span class="sr-only"> (done)</span>' : ''}</li>`;
  }).join('')}</ol>`;
}

function projectCard(project, locked) {
  const canSubmit = !locked && project.status !== 'approved';
  return `<article class="ws-project"><header><h3>${esc(project.title)}</h3><span class="ws-pill is-${esc(project.status)}">${esc(PROJECT_LABEL[project.status] || project.status)}</span></header>
    ${project.feedback ? `<p class="ws-feedback"><strong>Feedback</strong>${esc(project.feedback)}</p>` : ''}
    ${project.url ? `<p class="ws-link">Submitted ${esc(formatDate(project.submittedAt))}: <a href="${esc(project.url)}" target="_blank" rel="noopener noreferrer">${esc(project.url)}</a></p>` : ''}
    ${canSubmit ? `<form data-project="${esc(project.id)}" novalidate><div class="apply-field"><label for="url-${esc(project.id)}">${project.url ? 'New link' : 'Link to your work'}</label><input id="url-${esc(project.id)}" name="url" type="url" required placeholder="https://github.com/…" /></div><div class="apply-field"><label for="note-${esc(project.id)}">Note for the reviewer (optional)</label><textarea id="note-${esc(project.id)}" name="note" maxlength="600" rows="2"></textarea></div><p class="form-error" role="alert"></p><button class="btn" type="submit">${project.url ? 'Submit again' : 'Submit project'}</button></form>` : ''}</article>`;
}

function dashboard(host, data, access) {
  const role = INTERNSHIP.tracks.find((track) => track.id === data.role)?.title || data.role;
  const locked = ['rejected', 'completed'].includes(data.status);
  const { assessment } = data;
  const certificate = { in_progress: 'In progress', earned: 'Earned' }[data.certificationStatus];
  host.innerHTML = `<header class="ws-head"><div><p class="ws-ref">${esc(data.referenceId)} · applied ${esc(formatDate(data.createdAt))}</p><h1 tabindex="-1">${esc(data.name)}</h1><p>${esc(role)}</p></div><div class="ws-head__actions"><button class="btn" type="button" id="ws-refresh">Refresh</button><button class="btn" type="button" id="ws-exit">Close on this device</button></div></header>
    <section class="card ws-status is-${esc(data.status)}" aria-label="Current status"><h2>${esc(stageLabel(data.status))}</h2><p>${esc(SUMMARY[data.status] || '')}</p>
      ${assessment.submitted ? `<p class="ws-score">Screening score <strong>${Number(assessment.score)}%</strong> · pass mark ${Number(assessment.passMark)}%</p>` : data.status === 'assessment_pending' ? `<a class="btn btn--primary" href="./?assessment=${encodeURIComponent(data.referenceId)}">Start screening test <span aria-hidden="true">→</span></a>` : ''}
      ${data.message ? `<div class="ws-message"><strong>Message from the internship team</strong><p>${esc(data.message)}</p></div>` : ''}${journey(data)}</section>
    ${data.assignedCourses.length ? `<section class="ws-section"><h2>Your courses</h2><ul class="ws-courses">${data.assignedCourses.filter((id) => COURSE_LINKS[id]).map((id) => `<li><a href="${esc(COURSE_LINKS[id].href)}">${esc(COURSE_LINKS[id].name)}<span data-ws-course="${esc(id)}"></span></a></li>`).join('')}</ul><p class="field-hint">Progress is read from this browser.</p></section>` : ''}
    ${data.projects.length ? `<section class="ws-section"><h2>Your projects</h2><div class="ws-projects">${data.projects.map((project) => projectCard(project, locked)).join('')}</div></section>` : ''}
    ${certificate ? `<section class="ws-section"><h2>Certificate</h2><p>${esc(certificate)}${data.certificationNote ? ` — ${esc(data.certificationNote)}` : ''}</p></section>` : ''}
    ${data.history.length ? `<section class="ws-section"><h2>History</h2><ol class="ws-history">${[...data.history].reverse().map((item) => `<li><span>${esc(formatDate(item.at))}</span>${esc(stageLabel(item.status))}</li>`).join('')}</ol></section>` : ''}`;
  host.querySelector('#ws-refresh').addEventListener('click', () => {
    if ([...host.querySelectorAll('[data-project] input, [data-project] textarea')].some((input) => input.value.trim()) && !confirm('Refresh and discard the project link you typed?')) return;
    void renderWorkspace(host);
  });
  host.querySelector('#ws-exit').addEventListener('click', () => { forget(); lookup(host); host.querySelector('input').focus(); });
  host.querySelectorAll('[data-project]').forEach((form) => form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = form.querySelector('button'), error = form.querySelector('.form-error');
    button.disabled = true; error.textContent = '';
    try {
      const next = await post('workspace/projects', { ...access, projectId: form.dataset.project, url: form.elements.url.value.trim(), note: form.elements.note.value });
      dashboard(host, next, access);
      host.querySelector('.ws-projects')?.insertAdjacentHTML('beforebegin', '<p class="ws-ok" role="status">Project submitted for review.</p>');
    } catch (failure) { error.textContent = failure.message; button.disabled = false; }
  }));
  if (data.assignedCourses.length) import('./course-progress.js').then(({ courseProgressSnapshot }) => {
    for (const node of host.querySelectorAll('[data-ws-course]')) {
      const { done, total, complete } = courseProgressSnapshot(node.dataset.wsCourse);
      node.textContent = complete ? '✓ Complete' : `${done}/${total} topics`;
    }
  }).catch(() => {});
}

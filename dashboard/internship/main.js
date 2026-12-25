import '../../shared/clean-url.js'; // clean URLs: must stay the first import
import '../../system-design/src/styles.css';
import '../src/dashboard.css';
import './internship.css';
import { icon } from '../../linux/src/icons.js';
import { renderTopbar } from '../src/topbar.js';
import { COURSE_LINKS, INTERNSHIP as DEFAULTS } from './data.js';
import { applyCompletedCourseProgress, attachApplication, INTERNSHIP_API, renderApplication } from './application.js';
import { deadlineStatus, enabledRoles, escapeHtml as esc, formatDate, isConfigured, mergeProgram } from './helpers.js';
import { renderAssessment } from './assessment.js';
import { renderWorkspace } from './workspace.js';

let INTERNSHIP = DEFAULTS;
let service = { checked: false, ready: true }; // is the application service reachable?
let progressState = null;
const roles = enabledRoles(DEFAULTS.tracks);
const TRACKS = [
  { id: 'devops', name: 'DevOps', icon: 'git' },
  { course: 'cloud' }, { course: 'sd' }, { course: 'sre' }, { course: 'ai' },
  { id: 'ot', name: 'OT', icon: 'cpu' },
];
const TRACK_COURSES = [
  { id: 'cloud', name: 'Cloud', icon: 'globe', path: './cloud/' },
  { id: 'sd', name: 'System Design', icon: 'network', path: './system-design/' },
  { id: 'sre', name: 'SRE', icon: 'activity', path: './sre/' },
  { id: 'ai', name: 'AI', icon: 'sparkles', path: './ai/' },
];
const courseById = (id) => TRACK_COURSES.find((course) => course.id === id);
const ROLE_ICONS = { ai: 'sparkles', cloud: 'globe', sre: 'activity', 'system-design': 'network' };

// ---- views: the landing page, ?view=status (My application) and ?assessment=<reference> ----
function currentView() {
  const params = new URLSearchParams(location.search);
  if (params.get('assessment')) return { name: 'assessment', reference: params.get('assessment') };
  if (params.get('view') === 'status') return { name: 'status' };
  return { name: 'home' };
}

function chips() {
  const values = [
    ['Cohort', INTERNSHIP.cohort], ['Starts', INTERNSHIP.startDate && formatDate(INTERNSHIP.startDate)], ['Duration', INTERNSHIP.duration],
    ['Mode', INTERNSHIP.mode], ['Location', INTERNSHIP.location], ['Hours', INTERNSHIP.hoursPerWeek && `${INTERNSHIP.hoursPerWeek} / week`], ['Stipend', INTERNSHIP.stipend],
  ].filter(([, value]) => isConfigured(value));
  if (INTERNSHIP.outcomes?.certificate === true) values.push(['Outcome', 'Certificate']);
  return values.length ? `<dl class="intern-chips" aria-label="Cohort details">${values.map(([label, value]) => `<div class="intern-chip"><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>` : '';
}

function heroArt() {
  return `<svg class="intern-art" viewBox="0 0 430 300" role="img" aria-labelledby="intern-art-title intern-art-desc">
    <title id="intern-art-title">A path from learning to a project</title><desc id="intern-art-desc">Three connected isometric blocks represent skills, a project, and a reviewable result.</desc>
    <path d="M62 224 214 136l150 87-151 66z" fill="var(--card-2)" stroke="var(--line-strong)" stroke-width="2"/>
    <path d="m88 176 66-38 65 38-66 39z" fill="var(--server-1)" stroke="var(--edge)" stroke-width="3"/><path d="m88 176 65 39v43l-65-38z" fill="var(--server-2)" stroke="var(--edge)" stroke-width="3"/><path d="m153 215 66-39v43l-66 39z" fill="var(--server-3)" stroke="var(--edge)" stroke-width="3"/>
    <path d="m184 121 66-38 65 38-66 39z" fill="var(--dns-1)" stroke="var(--edge)" stroke-width="3"/><path d="m184 121 65 39v43l-65-38z" fill="var(--dns-2)" stroke="var(--edge)" stroke-width="3"/><path d="m249 160 66-39v43l-66 39z" fill="var(--dns-3)" stroke="var(--edge)" stroke-width="3"/>
    <path d="m278 211 50-29 50 29-50 29z" fill="var(--cache-1)" stroke="var(--edge)" stroke-width="3"/><path d="m278 211 50 29v34l-50-29z" fill="var(--cache-2)" stroke="var(--edge)" stroke-width="3"/><path d="m328 240 50-29v34l-50 29z" fill="var(--cache-3)" stroke="var(--edge)" stroke-width="3"/>
    <path d="m161 165 30-18m124 15 24 34" stroke="var(--edge)" stroke-width="3" stroke-dasharray="5 6"/><circle cx="191" cy="147" r="5" fill="var(--rust)"/><circle cx="339" cy="196" r="5" fill="var(--green-3)"/>
    <text x="153" y="181" class="intern-art__label">skills</text><text x="249" y="126" class="intern-art__label">project</text><text x="328" y="215" class="intern-art__label">result</text>
  </svg>`;
}

const progressText = (item) => !progressState ? '…' : item.complete ? '✓ Complete' : item.done ? `${item.done}/${item.total} topics` : 'Not started';

function roleCard(role, open) {
  const progress = role.prerequisites.map((id) => ({ id, course: COURSE_LINKS[id], ...(progressState?.[id] || { done: 0, total: 0, complete: false }) })).filter((item) => item.course);
  return `<article class="card role-card">
    <div class="role-card__head"><span class="role-icon" aria-hidden="true">${icon(ROLE_ICONS[role.id] || 'terminal', 18)}</span><h3>${esc(role.title)}</h3></div>
    <p class="role-card__summary">${esc(role.summary)}</p>
    <div class="role-card__section"><h4>You will build</h4><p>${esc(role.build)}</p></div>
    <div class="role-card__section"><h4>Prepare with these courses</h4><ul class="role-course-list">${progress.map((item) => `<li><a href="${esc(item.course.href)}">${esc(item.course.name)} <span data-course-progress="${esc(item.id)}">${progressText(item)}</span></a></li>`).join('')}</ul></div>
    ${open ? `<button class="btn btn--primary role-apply" type="button" data-role="${esc(role.id)}">Apply for this role ${icon('right', 14)}</button>` : ''}
  </article>`;
}

function eligibility() {
  const values = (INTERNSHIP.eligibility || []).filter(isConfigured);
  if (!values.length) return '';
  return `<section class="intern-section" aria-labelledby="eligibility-title"><div class="section-title"><h2 id="eligibility-title">Who can apply</h2></div><ul class="eligibility-list">${values.map((item) => `<li>${icon('check', 16)}<span>${esc(item)}</span></li>`).join('')}</ul></section>`;
}

function timeline() {
  return `<section class="intern-section" id="how" aria-labelledby="timeline-title"><div class="section-title"><h2 id="timeline-title">How it works</h2><p>You can follow every step in <a href="./?view=status">My application</a> with your reference ID and email.</p></div><ol class="timeline">${INTERNSHIP.timeline.map((step, i) => `<li><span class="timeline__number">${i + 1}</span><div><h3>${esc(step.title)}</h3><p>${esc(step.body || '')}</p></div></li>`).join('')}</ol></section>`;
}

const OUTCOMES = [
  ['certificate', 'Certificate', 'A certificate of completion.'],
  ['mentorFeedback', 'Mentor feedback', 'Feedback on your work and project decisions.'],
  ['portfolioProject', 'Portfolio project', 'A project you can present in your portfolio.'],
  ['recommendation', 'Recommendation', 'A recommendation for top performers.'],
];
const confirmedOutcomes = () => OUTCOMES.filter(([key]) => INTERNSHIP.outcomes?.[key] === true);
function outcomes() {
  const available = confirmedOutcomes();
  if (!available.length) return '';
  return `<section class="intern-section" aria-labelledby="outcomes-title"><div class="section-title"><h2 id="outcomes-title">What you get</h2></div><div class="outcomes-grid">${available.map(([, title, body]) => `<article class="outcome-item">${icon('check', 17)}<div><h3>${esc(title)}</h3><p>${esc(body)}</p></div></article>`).join('')}</div></section>`;
}

// Questions whose answer the team has not published yet are left out instead of saying so.
function faqAnswer(id) {
  const contact = INTERNSHIP.contact?.email;
  return {
    eligibility: (INTERNSHIP.eligibility || []).filter(isConfigured).join(' '),
    mode: isConfigured(INTERNSHIP.mode) ? `${INTERNSHIP.mode}${isConfigured(INTERNSHIP.location) ? ` · ${INTERNSHIP.location}` : ''}.` : '',
    time: isConfigured(INTERNSHIP.hoursPerWeek) ? `${INTERNSHIP.hoursPerWeek} hours per week.` : '',
    experience: 'Each role lists the campus courses that prepare you for it. The screening test covers command line, Git, networking and web basics, plus questions on your chosen role.',
    test: 'It opens as soon as you apply, and you can come back to it later with your reference ID. There are ten multiple-choice questions, the pass mark is 70%, and you can submit once. Your score is shown immediately.',
    response: `Updates are posted in My application: your stage, messages from the team, assigned courses and project feedback.${contact ? ` For anything else, write to ${contact}.` : ''}`,
    outcomes: confirmedOutcomes().map(([, title]) => title).join(', ') + (confirmedOutcomes().length ? '.' : ''),
    lost: contact ? `Write to ${contact} from the email address you applied with.` : '',
  }[id] || '';
}

function faq() {
  const items = INTERNSHIP.faqs.map((item) => ({ q: item.q, a: faqAnswer(item.id) })).filter((item) => item.a);
  return `<section class="intern-section faq-section" aria-labelledby="faq-title"><div class="section-title"><h2 id="faq-title">Questions</h2></div><div class="faq-list">${items.map((item) => `<details><summary>${esc(item.q)}</summary><p>${esc(item.a)}</p></details>`).join('')}</div></section>`;
}

function schema() {
  if (!isConfigured(INTERNSHIP.programName) || !isConfigured(INTERNSHIP.schemaDescription)) return '';
  const json = {
    '@context': 'https://schema.org', '@type': 'EducationalOccupationalProgram',
    name: INTERNSHIP.programName, description: INTERNSHIP.schemaDescription,
    ...(isConfigured(INTERNSHIP.startDate) ? { startDate: INTERNSHIP.startDate } : {}),
    ...(isConfigured(INTERNSHIP.duration) ? { timeToComplete: INTERNSHIP.duration } : {}),
  };
  return `<script type="application/ld+json">${JSON.stringify(json).replace(/</g, '\\u003c')}</script>`;
}

function home() {
  const deadline = deadlineStatus(INTERNSHIP.deadline);
  const open = INTERNSHIP.open === true && deadline?.state !== 'closed';
  return `<section class="intern-hero" aria-labelledby="intern-title"><div class="intern-hero__copy">
      <p class="eyebrow">Orivian Campus Internship</p>
      <h1 id="intern-title">Learn the craft.<br /><span>Show your work.</span></h1>
      <p class="intern-hero__lede">Pick a role, pass a short screening test, then learn and build with the campus courses. Apply and follow your progress here.</p>
      ${chips()}
      ${deadline ? `<p class="deadline-pill ${deadline.state === 'closed' ? 'is-closed' : ''}">${icon('clock', 16)} ${deadline.state === 'closed' ? '' : `Apply by ${esc(formatDate(INTERNSHIP.deadline))} · `}${esc(deadline.label)}</p>` : ''}
      <div class="intern-hero__actions"><a class="btn btn--primary" href="#apply">${open ? 'Apply now' : 'Applications closed'} ${icon('right', 15)}</a><a class="btn" href="./?view=status">Track my application</a></div>
    </div><div class="intern-hero__art">${heroArt()}</div></section>
    <section class="intern-section" id="roles" aria-labelledby="roles-title"><div class="section-title"><h2 id="roles-title">Choose a role</h2><p>Course progress is read from this browser.</p></div><div class="roles-grid">${roles.map((role) => roleCard(role, open)).join('')}</div></section>
    ${timeline()}${eligibility()}${outcomes()}
    ${renderApplication({ internship: { ...INTERNSHIP, open }, roles, completedIds: progressState?.completedIds || [], serviceReady: service.ready })}
    ${faq()}`;
}

function shell(view, content) {
  const tab = (name, href, label) => `<a href="${href}"${view === name ? ' aria-current="page"' : ''}>${label}</a>`;
  const contact = INTERNSHIP.contact?.email;
  document.querySelector('#app').innerHTML = `<div class="hub internship-shell">
    <a class="skip-link" href="#main-content">Skip to main content</a>
    ${renderTopbar({ active: 'internship', tracks: TRACKS, courseById, base: '../' })}
    <nav class="intern-tabs" aria-label="Internship">${tab('home', './', 'Internship')}${tab('status', './?view=status', 'My application')}</nav>
    <main class="internship-main" id="main-content" tabindex="-1">${content}</main>
    <footer class="intern-footer"><span>Orivian Campus Internship</span>${contact ? `<a href="mailto:${esc(contact)}">${esc(contact)}</a>` : ''}<a href="./admin.html">Team sign-in</a></footer>
  </div>`;
  document.querySelector('#theme-btn').addEventListener('click', toggleTheme);
}

const motionOkay = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function renderHome() {
  document.title = 'Internship — Orivian Campus';
  shell('home', home() + schema());
  document.querySelectorAll('[data-role]').forEach((button) => button.addEventListener('click', () => {
    const select = document.querySelector('#apply-role');
    if (!select) return;
    select.value = button.dataset.role;
    select.dispatchEvent(new Event('change', { bubbles: true })); // saves the choice in the draft
    document.querySelector('#apply').scrollIntoView({ behavior: motionOkay() ? 'smooth' : 'auto', block: 'start' });
    select.focus({ preventScroll: true });
  }));
  attachApplication({ roles });
}

let shown = '';
function render({ arrived = false } = {}) {
  const view = currentView();
  shown = JSON.stringify(view);
  if (view.name === 'assessment') {
    document.title = 'Screening test — Orivian Campus';
    shell('status', '<div id="internship-assessment"></div>');
    void renderAssessment(view.reference);
  } else if (view.name === 'status') {
    document.title = 'My application — Orivian Campus';
    shell('status', '<div id="internship-workspace"></div>');
    void renderWorkspace(document.querySelector('#internship-workspace'));
  } else renderHome();
  if (!arrived) return;
  const target = location.hash.length > 1 && !location.hash.includes('/') ? document.getElementById(location.hash.slice(1)) : null;
  if (target) target.scrollIntoView(); else { window.scrollTo(0, 0); document.querySelector('#main-content').focus({ preventScroll: true }); }
}

async function loadCourseProgress() {
  const ids = [...new Set(roles.flatMap((role) => role.prerequisites || []))].filter((id) => COURSE_LINKS[id]);
  try {
    const progress = await import('./course-progress.js');
    progressState = Object.fromEntries(ids.map((id) => [id, progress.courseProgressSnapshot(id)]));
    progressState.completedIds = progress.completedCourseIds(ids);
    for (const id of ids) document.querySelectorAll(`[data-course-progress="${CSS.escape(id)}"]`).forEach((node) => { node.textContent = progressText(progressState[id]); });
    applyCompletedCourseProgress(progressState.completedIds);
  } catch {
    document.querySelectorAll('[data-course-progress]').forEach((node) => { node.textContent = ''; });
  }
}

async function loadProgram() {
  let next = { ready: false, program: null };
  try {
    const response = await fetch(`${INTERNSHIP_API}/program`, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(12_000) });
    if (response.ok) next = await response.json();
  } catch {}
  const merged = next.program ? mergeProgram(DEFAULTS, next.program) : DEFAULTS;
  const changed = JSON.stringify(merged) !== JSON.stringify(INTERNSHIP) || Boolean(next.ready) !== service.ready;
  INTERNSHIP = merged; service = { checked: true, ready: Boolean(next.ready) };
  if (!changed || currentView().name !== 'home' || document.querySelector('#internship-form')?.dataset.busy) return;
  // Repaint with the saved details without losing the reader's place; the form refills from its draft.
  const focused = document.activeElement?.id, y = window.scrollY;
  renderHome();
  window.scrollTo(0, y);
  if (focused && focused !== 'main-content') document.getElementById(focused)?.focus({ preventScroll: true });
}

function toggleTheme() {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  document.querySelector('#theme-btn').innerHTML = icon(theme === 'dark' ? 'sun' : 'moon', 17); // only the icon: repainting the page would lose test answers
  try { for (const key of ['hub:theme', 'lx:theme', 'nw:theme', 'sd:theme']) localStorage.setItem(key, JSON.stringify(theme)); } catch {}
}

render({ arrived: true });
void loadProgram();
void loadCourseProgress();
// Link clicks and Back/Forward inside the portal arrive as hashchange (see shared/clean-url.js).
window.addEventListener('hashchange', () => { if (JSON.stringify(currentView()) !== shown) render({ arrived: true }); });

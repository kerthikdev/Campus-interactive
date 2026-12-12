import '../../system-design/src/styles.css';
import '../src/dashboard.css';
import './internship.css';
import { icon } from '../../linux/src/icons.js';
import { renderTopbar } from '../src/topbar.js';
import { COURSE_LINKS, INTERNSHIP } from './data.js';
import { applyCompletedCourseProgress, attachApplication, renderApplication } from './application.js';
import { deadlineStatus, enabledRoles, isConfigured } from './helpers.js';

const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const roles = enabledRoles(INTERNSHIP.tracks);
const TRACKS = [
  { id: 'devops', name: 'DevOps', icon: 'git' },
  { course: 'cloud' }, { course: 'sd' }, { course: 'sre' }, { course: 'ai' },
];
const TRACK_COURSES = [
  { id: 'cloud', name: 'Cloud', icon: 'globe', path: './cloud/' },
  { id: 'sd', name: 'System Design', icon: 'network', path: './system-design/' },
  { id: 'sre', name: 'SRE', icon: 'activity', path: './sre/' },
  { id: 'ai', name: 'AI', icon: 'sparkles', path: './ai/' },
];
const courseById = (id) => TRACK_COURSES.find((course) => course.id === id);
let progressState = null;
let applicationServiceReady = false;

function missingConfiguration() {
  const fields = [
    ['cohort', INTERNSHIP.cohort], ['deadline', INTERNSHIP.deadline], ['startDate', INTERNSHIP.startDate],
    ['duration', INTERNSHIP.duration], ['mode', INTERNSHIP.mode], ['location', INTERNSHIP.location],
    ['stipend', INTERNSHIP.stipend], ['hoursPerWeek', INTERNSHIP.hoursPerWeek],
    ['eligibility', INTERNSHIP.eligibility?.filter(isConfigured).length ? 'configured' : ''],
  ];
  const missing = fields.filter(([, value]) => !isConfigured(value)).map(([name]) => name);
  if (import.meta.env.DEV && missing.length) console.info(`Internship launch details not configured: ${missing.join(', ')}`);
}

function chips() {
  const values = [
    ['Cohort', INTERNSHIP.cohort], ['Mode', INTERNSHIP.mode], ['Duration', INTERNSHIP.duration],
    ['Stipend', INTERNSHIP.stipend],
  ].filter(([, value]) => isConfigured(value));
  if (INTERNSHIP.outcomes?.certificate === true) values.push(['Outcome', 'Certificate']);
  return values.map(([label, value]) => `<span class="intern-chip"><span>${esc(label)}</span><b>${esc(value)}</b></span>`).join('');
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

function roleCard(role, destinationReady) {
  const progress = role.prerequisites.map((id) => ({ id, course: COURSE_LINKS[id], ...(progressState?.[id] || { done: 0, total: 0, complete: false }) })).filter((item) => item.course);
  const completed = progress.filter((item) => item.complete).length;
  return `<article class="card role-card">
    <div class="role-card__head"><span class="role-icon" aria-hidden="true">${icon(role.id === 'ai' ? 'sparkles' : role.id === 'cloud' ? 'globe' : role.id === 'sre' ? 'activity' : role.id === 'system-design' ? 'network' : 'terminal', 18)}</span><div><p class="eyebrow">Role path</p><h3>${esc(role.title)}</h3></div></div>
    <p class="role-card__summary">${esc(role.summary)}</p>
    <div class="role-card__section"><h4>Skills in this path</h4><div class="skill-tags">${role.skills.map((skill) => `<span>${esc(skill)}</span>`).join('')}</div></div>
    <div class="role-card__section"><h4>Project direction</h4><p>${esc(role.build)}</p></div>
    <div class="role-card__section"><h4>Learn first <span class="muted" data-role-progress="${esc(role.id)}">${progressState ? `${completed}/${progress.length} courses complete` : 'Checking saved progress…'}</span></h4><ul class="role-course-list">${progress.map((item) => `<li><a href="${esc(item.course.href)}">${esc(item.course.name)} <span data-course-progress="${esc(item.id)}">${progressState ? (item.complete ? '✓ Complete' : item.done ? `${item.done}/${item.total} topics` : 'Not started') : 'Checking…'}</span></a></li>`).join('')}</ul></div>
    <button class="btn btn--primary role-apply" type="button" data-role="${esc(role.id)}">${destinationReady ? 'Apply for this role' : 'Prepare for this role'} ${icon('right', 14)}</button>
  </article>`;
}

function preparation() {
  const ids = [...new Set(roles.flatMap((role) => role.prerequisites || []))].filter((id) => COURSE_LINKS[id]);
  if (!ids.length) return '';
  return `<section class="intern-section prep-section" aria-labelledby="prep-title"><div class="section-title"><p class="eyebrow">Get ready</p><h2 id="prep-title">Recommended preparation</h2><p>These courses connect to the roles above. Your progress is read from this browser.</p></div><ul class="prep-list">${ids.map((id) => {
    const course = COURSE_LINKS[id], progress = progressState?.[id] || { done: 0, total: 0, complete: false };
    const state = progress.complete ? 'Complete' : progress.done ? `${progress.done} of ${progress.total} topics` : 'Not started';
    return `<li><a href="${esc(course.href)}"><span class="prep-check${progress.complete ? ' is-complete' : ''}" data-prep-indicator="${esc(id)}" aria-hidden="true">${progress.complete ? '✓' : '→'}</span><span>${esc(course.name)}</span><small data-course-progress="${esc(id)}">${progressState ? esc(state) : 'Checking progress…'}</small></a></li>`;
  }).join('')}</ul></section>`;
}

function eligibility() {
  const values = (INTERNSHIP.eligibility || []).filter(isConfigured);
  return `<section class="intern-section eligibility-section" aria-labelledby="eligibility-title"><div class="section-title"><p class="eyebrow">Before you apply</p><h2 id="eligibility-title">Who can apply</h2></div>${values.length ? `<ul class="eligibility-list">${values.map((item) => `<li>${icon('check', 16)}<span>${esc(item)}</span></li>`).join('')}</ul>` : '<p class="data-pending">Eligibility criteria will be published when confirmed.</p>'}${preparation()}</section>`;
}

function timeline() {
  const steps = (INTERNSHIP.timeline || []).filter((item) => isConfigured(item.title) && (!item.requiresOutcome || INTERNSHIP.outcomes?.[item.requiresOutcome] === true));
  if (!steps.length) return '';
  return `<section class="intern-section timeline-section" aria-labelledby="timeline-title"><div class="section-title"><p class="eyebrow">From application to project</p><h2 id="timeline-title">How it works</h2></div><ol class="timeline">${steps.map((step, i) => `<li><span class="timeline__number">${String(i + 1).padStart(2, '0')}</span><div><h3>${esc(step.title)}</h3>${isConfigured(step.date) ? `<p>${esc(step.date)}</p>` : ''}</div></li>`).join('')}</ol></section>`;
}

function outcomes() {
  const available = [
    ['certificate', 'Certificate', 'A certificate of completion.'],
    ['mentorFeedback', 'Mentor feedback', 'Feedback on your work and project decisions.'],
    ['portfolioProject', 'Portfolio project', 'A project artifact you can present in your portfolio.'],
    ['recommendation', 'Recommendation', 'A recommendation for top performers.'],
  ].filter(([key]) => INTERNSHIP.outcomes?.[key] === true);
  if (!available.length) return '';
  return `<section class="intern-section outcomes-section" aria-labelledby="outcomes-title"><div class="section-title"><p class="eyebrow">Program outcomes</p><h2 id="outcomes-title">What you get</h2></div><div class="outcomes-grid">${available.map(([key, title, body]) => `<article class="outcome-item">${icon('check', 17)}<div><h3>${esc(title)}</h3><p>${esc(body)}</p></div></article>`).join('')}</div></section>`;
}

function faqAnswer(id) {
  const eligibilityText = (INTERNSHIP.eligibility || []).filter(isConfigured).join(' ');
  const completedOutcomes = Object.entries(INTERNSHIP.outcomes || {}).filter(([, value]) => value === true).map(([key]) => key);
  const answers = {
    eligibility: eligibilityText || 'Eligibility criteria have not been confirmed yet.',
    mode: isConfigured(INTERNSHIP.mode) ? `${INTERNSHIP.mode}${isConfigured(INTERNSHIP.location) ? ` · ${INTERNSHIP.location}` : ''}.` : 'The work mode has not been confirmed yet.',
    experience: 'Review the recommended preparation for each role. Any formal experience requirement will be stated here when confirmed.',
    time: isConfigured(INTERNSHIP.hoursPerWeek) ? `${INTERNSHIP.hoursPerWeek} hours per week.` : 'Weekly time expectations have not been announced yet.',
    outcomes: completedOutcomes.length ? `Confirmed outcomes are listed above: ${completedOutcomes.join(', ')}.` : 'Confirmed program outcomes will be listed above when available.',
    response: isConfigured(INTERNSHIP.contact?.email) ? `For application questions, contact ${INTERNSHIP.contact.email}.` : 'The application response channel has not been announced yet.',
  };
  return answers[id] || '';
}

function faq() {
  const items = (INTERNSHIP.faqs || []).filter((item) => isConfigured(item.q));
  if (!items.length) return '';
  return `<section class="intern-section faq-section" aria-labelledby="faq-title"><div class="section-title"><p class="eyebrow">Good to know</p><h2 id="faq-title">Frequently asked questions</h2></div><div class="faq-list">${items.map((item) => `<details><summary>${esc(item.q)}</summary><p>${esc(faqAnswer(item.id))}</p></details>`).join('')}</div></section>`;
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

function render() {
  const deadline = deadlineStatus(INTERNSHIP.deadline);
  const applicationData = { ...INTERNSHIP, open: INTERNSHIP.open === true && deadline?.state !== 'closed' };
  const destinationReady = applicationData.open && applicationServiceReady;
  document.title = 'Internship — Orivian Campus';
  const contact = isConfigured(INTERNSHIP.contact?.email) ? `<a href="mailto:${encodeURIComponent(INTERNSHIP.contact.email)}">${esc(INTERNSHIP.contact.email)}</a>` : '';
  document.querySelector('#app').innerHTML = `<div class="hub internship-shell">
    <a class="skip-link" href="#main-content">Skip to main content</a>
    ${renderTopbar({ active: 'internship', tracks: TRACKS, courseById, base: '../' })}
    <main class="internship-main" id="main-content">
      <section class="intern-hero" aria-labelledby="intern-title"><div class="intern-hero__copy">
        <p class="eyebrow"><span class="hero-mark">${icon('users', 14)}</span> Orivian Campus Internship</p>
        <h1 id="intern-title">Learn the craft.<br /><span>Show your work.</span></h1>
        <p class="intern-hero__lede">Explore role paths that connect the courses you’ve studied to practical project work. Review the confirmed cohort details and application steps before you begin.</p>
        ${chips() ? `<div class="intern-chips" aria-label="Cohort details">${chips()}</div>` : '<p class="details-pending">Cohort details are being prepared.</p>'}
        ${deadline ? `<p class="deadline-pill ${deadline.state === 'closed' ? 'is-closed' : ''}" role="status">${icon('clock', 16)} ${esc(deadline.label)}</p>` : ''}
        <div class="intern-hero__actions"><a class="btn btn--primary" data-application-cta href="#apply">${!applicationData.open ? 'Applications closed' : destinationReady ? 'Apply now' : 'Applications open soon'} ${icon('right', 15)}</a><a class="btn" href="#roles">Explore roles</a></div>
      </div><div class="intern-hero__art">${heroArt()}<span class="art-caption">Learn · build · explain</span></div></section>

      <section class="intern-section why-section" aria-labelledby="why-title"><div class="section-title"><p class="eyebrow">The learning experience</p><h2 id="why-title">Turn course knowledge into practice</h2><p>Use a role path to focus your learning and make your work easier to explain.</p></div><div class="why-grid">
        <article><span class="why-number">01</span><h3>Start with a problem</h3><p>Break a practical scenario into requirements, choices, and small steps.</p></article>
        <article><span class="why-number">02</span><h3>Connect the skills</h3><p>Bring ideas from several courses together in one role-focused path.</p></article>
        <article><span class="why-number">03</span><h3>Make decisions visible</h3><p>Describe what you built and why you chose that approach.</p></article>
        <article><span class="why-number">04</span><h3>Keep a clear record</h3><p>Organize your project notes and results so others can review your work.</p></article>
      </div></section>

      <section class="intern-section roles-section" id="roles" aria-labelledby="roles-title"><div class="section-title section-title--row"><div><p class="eyebrow">Choose your direction</p><h2 id="roles-title">Explore role paths</h2><p>Each path links to courses on this campus. Progress is shown from your browser.</p></div><span class="role-count">${roles.length} paths</span></div><div class="roles-grid">${roles.length ? roles.map((role) => roleCard(role, destinationReady)).join('') : '<p class="data-pending">No roles are listed for this cohort yet.</p>'}</div></section>

      ${eligibility()}
      ${timeline()}
      ${outcomes()}
      ${renderApplication({ internship: applicationData, roles, destinationReady, completedIds: progressState?.completedIds || [] })}
      ${faq()}
      <footer class="intern-footer"><span>Orivian Campus · Internship</span>${contact ? `<span>Questions? ${contact}</span>` : ''}<span>Drafts stay in this browser. Submitted applications are emailed to orivianlabs.tech@gmail.com for review.</span></footer>
    </main>
  </div>${schema()}`;

  document.querySelector('#theme-btn').addEventListener('click', toggleTheme);
  document.querySelectorAll('[data-role]').forEach((button) => button.addEventListener('click', () => {
    const select = document.querySelector('#apply-role');
    if (select) select.value = button.dataset.role;
    document.querySelector('#apply')?.scrollIntoView({ behavior: motionOkay() ? 'smooth' : 'auto', block: 'start' });
    (select?.matches(':disabled') ? document.querySelector('#apply-title') : select)?.focus({ preventScroll: true });
  }));
  attachApplication({ internship: applicationData, roles, timeline: INTERNSHIP.timeline });
}

async function checkApplicationService() {
  const deadline = deadlineStatus(INTERNSHIP.deadline);
  if (INTERNSHIP.open !== true || deadline?.state === 'closed') return;
  const notice = document.querySelector('#application-availability');
  const localPreview = ['localhost', '127.0.0.1', '::1'].includes(location.hostname);
  try {
    const response = await fetch('/api/internship-application', { headers: { accept: 'application/json' }, cache: 'no-store', credentials: 'same-origin' });
    const status = await response.json();
    if (!response.ok) throw new Error('service unavailable');
    if (status?.enabled !== true) {
      if (notice) notice.innerHTML = localPreview
        ? '<strong>Email delivery is not connected to this local preview.</strong> The form stays disabled here; it unlocks on production after the email service is configured.'
        : '<strong>Applications are temporarily unavailable.</strong> Secure email delivery is not configured for this deployment, so your information will not be sent.';
      return;
    }
    applicationServiceReady = true;
    const fieldset = document.querySelector('#internship-form fieldset');
    if (fieldset) fieldset.disabled = false;
    notice?.remove();
    const cta = document.querySelector('[data-application-cta]');
    if (cta) cta.innerHTML = `Apply now ${icon('right', 15)}`;
    document.querySelectorAll('[data-role]').forEach((button) => {
      button.innerHTML = `Apply for this role ${icon('right', 14)}`;
    });
  } catch {
    if (notice) notice.innerHTML = localPreview
      ? '<strong>Email delivery is not connected to this local preview.</strong> The form stays disabled here; it unlocks on production after the email service is configured.'
      : '<strong>We could not reach the application service.</strong> Your details have not been sent. Please try again later.';
  }
}

async function loadCourseProgress() {
  const ids = [...new Set(roles.flatMap((role) => role.prerequisites || []))].filter((id) => COURSE_LINKS[id]);
  try {
    const progress = await import('./course-progress.js');
    progressState = Object.fromEntries(ids.map((id) => [id, progress.courseProgressSnapshot(id)]));
    progressState.completedIds = progress.completedCourseIds(ids);
    for (const role of roles) {
      const values = role.prerequisites.map((id) => progressState[id]).filter(Boolean);
      const total = values.filter(({ complete }) => complete).length;
      const label = document.querySelector(`[data-role-progress="${CSS.escape(role.id)}"]`);
      if (label) label.textContent = `${total}/${values.length} courses complete`;
    }
    for (const [id, value] of Object.entries(progressState)) {
      if (id === 'completedIds') continue;
      const state = value.complete ? '✓ Complete' : value.done ? `${value.done}/${value.total} topics` : 'Not started';
      document.querySelectorAll(`[data-course-progress="${CSS.escape(id)}"]`).forEach((node) => { node.textContent = state; });
      const marker = document.querySelector(`[data-prep-indicator="${CSS.escape(id)}"]`);
      if (marker && value.complete) { marker.classList.add('is-complete'); marker.textContent = '✓'; }
    }
    applyCompletedCourseProgress(progressState.completedIds);
  } catch {
    document.querySelectorAll('[data-role-progress], [data-course-progress]').forEach((node) => { node.textContent = 'Progress unavailable'; });
  }
}

function motionOkay() { return !window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

function toggleTheme() {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem('hub:theme', JSON.stringify(theme));
    for (const key of ['lx:theme', 'nw:theme', 'sd:theme']) localStorage.setItem(key, JSON.stringify(theme));
  } catch {}
  render();
}

missingConfiguration();
render();
loadCourseProgress();
checkApplicationService();
if (INTERNSHIP.deadline) {
  const nextDay = () => {
    const now = new Date();
    const next = new Date(now);
    next.setHours(24, 0, 0, 0);
    window.setTimeout(() => { render(); nextDay(); }, Math.max(1000, next.getTime() - now.getTime()));
  };
  nextDay();
}

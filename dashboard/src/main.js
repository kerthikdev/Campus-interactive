import '../../shared/clean-url.js'; // clean URLs: must stay the first import
import { route as __route } from '../../shared/clean-url.js';
import { OT_CATALOG } from '../ot/catalog.js';
import { coursework, bindCoursework } from './coursework.js';
import { completion } from './completion.js';
// Course dashboard. Home shows the tracks — DevOps, Cloud, System Design, SRE, AI and OT.
// DevOps (20 courses) and OT (10 courses) are programs with their own pages (#/devops, #/ot); the others are one course each.
// Catalogs come straight from each course's own course.js, and progress is read from
// the same account storage keys the courses write (they share this origin when served
// together from /site), so the numbers always match the courses.
import '../../system-design/src/styles.css';
import './dashboard.css';
import { icon } from '../../linux/src/icons.js'; // superset of the course icon sets
import * as SD from '../../system-design/src/course.js';
import * as LX from '../../linux/src/course.js';
import * as NW from '../../networking/src/course.js';
// every course made by scripts/create-course.mjs (Cloud, SRE, AI and DevOps courses 3–20)
import { GENERATED } from './courses.generated.js';
import { practiceProgress, storageFor } from '../../shared/practice/model.js';
import { projects as legacyLinuxProjects } from '../../linux/src/practice-data/index.json';
import { renderTopbar } from './topbar.js';

// hand-built courses + generated ones
const COURSES = [
  {
    id: 'sd', prefix: 'sd:', path: './system-design/', name: 'System Design', icon: 'network', accent: '#d5b07a', tint: 'var(--dns-1)',
    blurb: 'From one server to millions of users: load balancing, caching, sharding, queues, consensus and whole-system designs.',
    unit: 'lessons', data: SD, extras: ['Practice quiz', 'Design Lab', 'Cheat Sheets'],
  },
  {
    id: 'lx', group: 'devops', prefix: 'lx:', path: './linux/', name: 'Linux', icon: 'terminal', accent: '#7fc278', tint: 'var(--cache-1)',
    blurb: 'Explore all 32 Linux sections, with interactive lessons, theory and hands-on labs.',
    unit: 'sections', data: LX, extras: ['Hands-on labs', 'Playground shell', 'Cheat Sheets'],
  },
  {
    id: 'nw', group: 'devops', prefix: 'nw:', path: './networking/', name: 'Networking', icon: 'globe', accent: '#2f86ce', tint: 'var(--server-1)',
    blurb: 'Thirty sections from networking basics, OSI and IP addressing to routing, DNS, security, cloud and Kubernetes networking.',
    unit: 'sections', data: NW, extras: ['Basics · Core · Advanced filters'],
  },
  ...GENERATED,
  ...OT_CATALOG,
];

// The five tracks on the home page, in order. A track is either one course (course: id)
// or a program of several courses with its own page (courses: [ids], in path order).
const TRACKS = [
  {
    id: 'devops', name: 'DevOps', icon: 'git', accent: '#e8834d', tint: 'var(--lb-1)',
    courses: ['lx', 'nw', ...GENERATED.filter((c) => c.group === 'devops').map((c) => c.id)],
    blurb: 'A 20-course path from your first Linux command to Kubernetes, infrastructure as code, observability, security and SRE.',
  },
  { course: 'cloud' },
  { course: 'sd' },
  { course: 'sre' },
  { course: 'ai' },
  {
    id: 'ot', name: 'OT', icon: 'cpu', accent: '#2f9e8f', tint: 'var(--cdn-1)',
    courses: OT_CATALOG.map((c) => c.id),
    blurb: 'A 10-course, job-ready path in Operational Technology security: control systems, industrial networks and protocols, IEC 62443, threats, OT SOC, incident response, labs and career.',
  },
];
const courseById = (id) => COURSES.find((c) => c.id === id);
const programs = TRACKS.filter((t) => t.courses);
const programOf = (c) => programs.find((t) => t.courses.includes(c.id));
const trackName = (c) => (programOf(c) ? `${programOf(c).name} · ${c.name}` : c.name);
const currentProgram = () => programs.find((t) => __route.hash === `#/${t.id}`);

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const read = (key, fallback) => { try { const v = (globalThis.campusStorage ?? localStorage).getItem(key); return v == null ? fallback : JSON.parse(v); } catch { return fallback; } };
const write = (key, v) => { try { (globalThis.campusStorage ?? localStorage).setItem(key, JSON.stringify(v)); } catch {} };

const ui = { tab: read('hub:tab', 'cloud'), query: '' };

// ------------------------------------------------------------------ stats
const theoryId = (c) => c.id === 'lx' ? 'linux' : c.id === 'nw' ? 'networking' : c.id;
const interactiveLinuxHome = './linux/#/practice/section/basics';
const theoryLink = (c) => c.id === 'lx' ? './linux/#/practice/theory/library' : './devops-theory/#/' + theoryId(c);

function stats(c) {
  const progress = read(c.prefix + 'progress', {});
  const lessons = c.data.LESSONS;
  let stepsTotal = 0, stepsDone = 0, done = 0, started = 0, full = 0;
  for (const l of lessons) {
    const n = l.steps.length, r = progress[l.id] ?? -1;
    stepsTotal += n;
    stepsDone += Math.min(n, r + 1);
    if (r >= n - 1) done++;
    if (r >= 0) started++;
    if (!l.outline && !l.stub && c.id !== 'nw') full++;
  }
  const last = c.data.lessonById?.(read(c.prefix + 'last', null));
  const quiz = read(c.prefix + 'quiz', null);
  return {
    lessons: lessons.length, stepsTotal, stepsDone, done, started, full, last, progress,
    pct: completion(stepsDone, stepsTotal),
    quizAnswered: quiz ? Object.keys(quiz).length : null,
    ...practiceProgress(storageFor(c.prefix)).summary(c.id === 'lx' ? legacyLinuxProjects : []),
  };
}

const link = (c, lesson, step = 0) => `${c.path}#/${lesson.id}/${step + 1}`;
const nextStep = (c, s, lesson) => Math.min(lesson.steps.length - 1, (s.progress[lesson.id] ?? -1) + 1);

// ------------------------------------------------------------------ render
function render() {
  const program = currentProgram();
  const role = globalThis.campusStorage?.role;
  const portal = role === 'student' ? 'Student portal' : role === 'trainer' || role === 'admin' ? 'Trainer portal' : 'Student OS';
  // courses on this page: a program page shows its courses; home shows every course
  const pageCourses = program ? program.courses.map(courseById) : COURSES;
  const explorerCourses = program ? pageCourses : TRACKS.filter((t) => t.course).map((t) => courseById(t.course));
  if (!explorerCourses.some((c) => c.id === ui.tab)) ui.tab = explorerCourses[0].id;
  const all = pageCourses.map((c) => ({ c, s: stats(c) }));
  const T = all.reduce((a, { s }) => ({ lessons: a.lessons + s.lessons, steps: a.steps + s.stepsTotal, done: a.done + s.stepsDone, finished: a.finished + s.done }), { lessons: 0, steps: 0, done: 0, finished: 0 });
  const overall = completion(T.done, T.steps);
  const resume = all.filter(({ s }) => s.last && s.started);

  $('#app').innerHTML = `
  <div class="hub">
    ${renderTopbar({ active: program?.id || '', tracks: TRACKS, courseById, homeHref: '#/tracks' })}

    <main class="hub-main">
      <section class="hero">
        <div class="hero__text">
          ${program ? `<a class="crumb" href="#/tracks">${icon('left', 13)} All tracks</a>` : `<span class="eyebrow">${globalThis.campusStorage ? esc(globalThis.campusStorage.name) + ' · My progress' : 'Your learning'}</span>`}
          <h1>${program ? `${program.name}: ${program.courses.length} courses` : overall ? `You’re ${overall}% through everything.` : `${TRACKS.length} learning tracks, one place.`}</h1>
          <p class="subtitle">${program ? `${esc(program.blurb)} Take them in order, or jump to the one you need.` : 'Every idea is an animated diagram you step through. Pick up where you left off, or start something new.'}</p>
          <div class="hero-actions">
            ${location.port === '4183' ? `<a class="btn btn--primary os-shortcut" href="/student-os">${icon('layers', 16)} Open ${portal} <span aria-hidden="true">→</span></a>` : ''}
            ${program?.id === 'ot' ? `<a class="btn btn--sm" href="./ot/?view=syllabus">${icon('book', 14)} Full OT syllabus</a>` : ''}
            ${program?.id === 'devops' ? `<a class="btn btn--sm" href="${interactiveLinuxHome}">${icon('terminal', 14)} Interactive Linux</a><a class="btn btn--sm" href="./devops-theory/">${icon('book', 14)} DevOps Theory</a>` : ''}
          </div>
        </div>
        <div class="kpis">
          ${program ? kpi('layers', 'Courses', program.courses.length) : kpi('layers', 'Tracks', TRACKS.length)}
          ${kpi('book', 'Topics', T.lessons)}
          ${kpi('list', 'Steps done', `${T.done.toLocaleString()} <small>/ ${T.steps.toLocaleString()}</small>`)}
          ${kpi('check', 'Topics finished', T.finished)}
          <div class="kpi kpi--ring">${ring(overall)}<span class="kpi__label">Overall</span></div>
        </div>
      </section>
      ${coursework()}

      ${resume.length ? `
      <section class="resume">
        <div class="section-head"><span class="eyebrow">Continue where you left off</span></div>
        <div class="resume__row">
          ${resume.map(({ c, s }) => `
            <a class="card resume-card" href="${link(c, s.last, nextStep(c, s, s.last))}" style="--accent:${c.accent}">
              <span class="resume-card__icon" style="background:${c.tint}">${icon(c.icon, 18)}</span>
              <span class="resume-card__text"><small>${esc(trackName(c))}</small><b>${esc(s.last.title)}</b>
                <span class="muted small">step ${Math.min(s.last.steps.length, (s.progress[s.last.id] ?? -1) + 2)} of ${s.last.steps.length}</span></span>
              <span class="resume-card__go">${icon('right', 16)}</span>
            </a>`).join('')}
        </div>
      </section>` : ''}

      <section>
        <div class="section-head"><span class="eyebrow">${program ? `${program.name} courses` : 'Tracks'}</span></div>
        <div class="courses">
          ${program
            ? all.map(({ c, s }, i) => courseCard(c, s, i + 1)).join('')
            : TRACKS.map((t) => (t.course ? courseCard(courseById(t.course), stats(courseById(t.course))) : trackCard(t))).join('')}
        </div>
      </section>

      <section class="explorer card">
        <div class="explorer__head">
          <div class="explorer__tabs">${explorerCourses.map((c) => `<button class="gchip ${ui.tab === c.id ? 'is-active' : ''}" data-tab="${c.id}">${icon(c.icon, 13)} ${esc(c.name)}</button>`).join('')}</div>
          <label class="explorer__search">${icon('search', 14)}<input id="q" placeholder="Filter topics…" value="${esc(ui.query)}" /></label>
        </div>
        <div class="explorer__list" id="explorer-list">${explorer()}</div>
      </section>

      <footer class="hub-foot muted small">Progress is saved in this browser. Each course also works on its own.</footer>
    </main>
  </div>`;

  bindCoursework();
  $('#theme-btn').onclick = toggleTheme;
  document.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => { ui.tab = b.dataset.tab; write('hub:tab', ui.tab); render(); }));
  const q = $('#q');
  q.oninput = () => { ui.query = q.value; $('#explorer-list').innerHTML = explorer(); };
}

const kpi = (ic, label, value) => `<div class="kpi"><span class="kpi__icon">${icon(ic, 15)}</span><span class="kpi__value">${value}</span><span class="kpi__label">${label}</span></div>`;

function ring(pct) {
  const r = 26, c = 2 * Math.PI * r;
  return `<svg class="ring" viewBox="0 0 64 64" width="64" height="64"><circle cx="32" cy="32" r="${r}" class="ring__track"/><circle cx="32" cy="32" r="${r}" class="ring__fill" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct / 100)}"/><text x="32" y="37" text-anchor="middle" class="ring__text">${pct}%</text></svg>`;
}

function courseCard(c, s, number) {
  const first = c.data.LESSONS[0];
  const target = s.last && s.started ? link(c, s.last, nextStep(c, s, s.last)) : link(c, first);
  const chapters = c.data.CHAPTERS;
  const content = c.id === 'sd' ? `${s.full} / ${s.lessons} full walkthroughs`
    : c.id === 'lx' ? '32 free sections'
    : `${s.lessons} topics · ${c.data.CHAPTERS.every((ch) => ch.items) ? c.data.CHAPTERS.reduce((n, ch) => n + ch.items.length, 0) : s.stepsTotal - s.lessons} subtopics`;
  return `
  <article class="card course" style="--accent:${c.accent}">
    <div class="course__top" style="background:${c.tint}">
      <span class="course__icon">${icon(c.icon, 22)}</span>
      <div>${number ? `<span class="course__num">Course ${number}</span>` : ''}<h2>${esc(c.name)}</h2><span class="muted small">${s.lessons} ${c.unit} · ${s.stepsTotal} steps</span></div>
      ${ring(s.pct)}
    </div>
    <p class="course__blurb">${c.blurb}</p>
    <div class="course__bar"><i style="width:${s.pct}%"></i></div>
    <dl class="course__facts">
      <div><dt>Topics finished</dt><dd>${s.done} / ${s.lessons}</dd></div>
      <div><dt>Steps done</dt><dd>${s.stepsDone} / ${s.stepsTotal}</dd></div>
      ${s.labsDone ? `<div><dt>Labs done</dt><dd>${s.labsDone}</dd></div>` : ''}
      ${s.projectsDone ? `<div><dt>Projects done</dt><dd>${s.projectsDone}</dd></div>` : ''}
      ${s.quizzesPassed ? `<div><dt>Quizzes passed</dt><dd>${s.quizzesPassed}</dd></div>` : ''}
      ${s.theoryRead ? `<div><dt>Theory read</dt><dd>${s.theoryRead}</dd></div>` : ''}
      ${s.quizAnswered ? `<div><dt>Quiz answered</dt><dd>${s.quizAnswered}</dd></div>` : ''}
    </dl>
    <div class="course__tags">
      <span class="tag tag--insight">${content}</span>
      ${c.extras.map((e) => `<span class="pillx">${e}</span>`).join('')}
    </div>
    <div class="course__chapters">${chapters.slice(0, 4).map((ch) => `<span>${esc(ch.title)}</span>`).join('')}${chapters.length > 4 ? `<span class="muted">+${chapters.length - 4} more</span>` : ''}</div>
    <div class="course__actions${c.group === 'devops' ? ' course__actions--theory' : ''}">
      <a class="btn btn--primary" href="${target}"><span>${s.started ? 'Continue' : 'Start course'}</span>${icon('right', 15)}</a>
      <a class="btn" href="${c.path}">${icon('book', 14)}<span>Open</span></a>
      ${c.group === 'ot' ? '' : `<a class="btn" href="${c.path}#/practice">${icon('cog', 14)}<span>Practice</span></a>`}
      ${c.group === 'devops' ? `<a class="btn" href="${theoryLink(c)}">${icon('file', 14)}<span>Theory</span></a>` : ''}
    </div>
  </article>`;
}

// Home-page card for a program: combined progress, the first few courses, and a link
// to the program's own page where every course has a full card.
function trackCard(t) {
  const members = t.courses.map((id) => { const c = courseById(id); return { c, s: stats(c) }; });
  const sum = (k) => members.reduce((n, { s }) => n + s[k], 0);
  const steps = sum('stepsTotal'), done = sum('stepsDone'), pct = completion(done, steps);
  const latest = members.filter(({ s }) => s.last && s.started).sort((a, b) => b.s.pct - a.s.pct)[0];
  const PREVIEW = 4;
  return `
  <article class="card course track" style="--accent:${t.accent}">
    <a class="course__top track__top" href="#/${t.id}" style="background:${t.tint}">
      <span class="course__icon">${icon(t.icon, 22)}</span>
      <div><h2>${t.name}</h2><span class="muted small">${members.length} courses · ${sum('lessons')} topics</span></div>
      ${ring(pct)}
    </a>
    <p class="course__blurb">${t.blurb}</p>
    <div class="course__bar"><i style="width:${pct}%"></i></div>
    <dl class="course__facts">
      <div><dt>Courses</dt><dd>${members.filter(({ s }) => s.done === s.lessons).length} / ${members.length}</dd></div>
      <div><dt>Topics</dt><dd>${sum('done')} / ${sum('lessons')}</dd></div>
      <div><dt>Steps</dt><dd>${done} / ${steps}</dd></div>
    </dl>
    <ol class="track__courses">
      ${members.slice(0, PREVIEW).map(({ c, s }, i) => `
        <li><a href="${s.last && s.started ? link(c, s.last, nextStep(c, s, s.last)) : c.path}" style="--accent:${c.accent}">
          <span class="track__num">${String(i + 1).padStart(2, '0')}</span>
          <span class="track__icon" style="background:${c.tint}">${icon(c.icon, 15)}</span>
          <span class="track__name"><b>${esc(c.name)}</b><small class="muted">${s.lessons} ${c.unit} · ${s.pct}%</small></span>
          <span class="track__bar"><i style="width:${s.pct}%"></i></span>
          ${icon('right', 14)}
        </a></li>`).join('')}
      ${members.length > PREVIEW ? `<li><a class="track__more" href="#/${t.id}">${icon('grid', 13)} +${members.length - PREVIEW} more courses: ${members.slice(PREVIEW, PREVIEW + 3).map(({ c }) => esc(c.name)).join(', ')}…</a></li>` : ''}
    </ol>
    <div class="course__actions">
      <a class="btn btn--primary" href="#/${t.id}"><span>View all ${members.length} courses</span>${icon('right', 15)}</a>
      ${latest ? `<a class="btn" href="${link(latest.c, latest.s.last, nextStep(latest.c, latest.s, latest.s.last))}">${icon('play', 14)}<span>Continue</span></a>` : ''}
    </div>
  </article>`;
}

function explorer() {
  const c = COURSES.find((x) => x.id === ui.tab) || COURSES[0];
  const s = stats(c);
  const q = ui.query.trim().toLowerCase();
  const rows = c.data.CHAPTERS.map((ch) => {
    const lessons = ch.lessonObjs.filter((l) => !q || l.title.toLowerCase().includes(q) || ch.title.toLowerCase().includes(q)
      || l.steps.some((st) => (st.title || '').toLowerCase().includes(q)));
    if (!lessons.length) return '';
    const items = lessons.map((l) => {
      const n = l.steps.length, r = s.progress[l.id] ?? -1, pct = Math.round((Math.min(n, r + 1) / n) * 100);
      const state = r >= n - 1 ? 'done' : r >= 0 ? 'started' : 'new';
      return `<a class="topic topic--${state}" href="${link(c, l, r >= 0 && r < n - 1 ? r + 1 : 0)}">
        <span class="topic__status">${icon(state === 'done' ? 'check' : state === 'started' ? 'play' : 'file', 13)}</span>
        <span class="topic__name">${esc(l.title)}${l.outline || c.id === 'nw' ? '<em>outline</em>' : ''}</span>
        <span class="topic__steps muted small">${n} steps</span>
        <span class="topic__bar"><i style="width:${pct}%"></i></span>
      </a>`;
    }).join('');
    const single = ch.lessonObjs.length === 1;
    return `<div class="chap ${single ? 'chap--single' : ''}">
      ${single ? '' : `<div class="chap__head"><span class="folder" style="--folder:${ch.color}">${icon('folder', 15)}</span>${ch.number}. ${esc(ch.title)}</div>`}
      ${items}
    </div>`;
  }).join('');
  return rows || '<p class="muted small" style="padding:12px">No topics match.</p>';
}

function toggleTheme() {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = t;
  // keep every course in the same theme
  for (const k of ['hub:theme', ...COURSES.map((c) => c.prefix + 'theme')]) write(k, t);
  render();
}

render();
// progress may change in another tab: refresh when coming back
window.addEventListener('focus', async () => {
  if (document.querySelector('.cw-dialog[open]')) return;
  await globalThis.campusStorage?.refresh();
  render();
});
window.addEventListener('storage', render);
window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });

import '../../shared/clean-url.js'; // clean URLs: must stay the first import
import { route as __route } from '../../shared/clean-url.js';
import { classroomRoute, createClassroomView } from '../../shared/classroom/course-view.js';
import '../../shared/course/course-header.css';
import { courseNavigation, connectCourseNavigation } from '../../shared/course/navigation.js';
import './styles.css';
import { createPractice } from '../../shared/practice/shell.js';
import { coursePracticeData, labAddress, practiceHome, practiceRoute } from '../../shared/practice/model.js';
import { icon } from './icons.js';
import { store, progress } from './store.js';
import { CHAPTERS, LESSONS, lessonById, resolveStep } from './course.js';
import { Stage } from './stage.js';
import { renderPractice } from './practice.js';
import { renderLab, stopLab } from './lab.js';

const practiceData = coursePracticeData(import.meta.glob('./practice/{theory,labs,projects,quiz}.json', { eager: true, import: 'default' }));
const renderCoursePractice = createPractice({
  title: "System Design", topics: LESSONS, store, data: practiceData, legacy: { renderQuiz: renderPractice },
});

const $ = (sel, root = document) => root.querySelector(sel);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const TAGS = {
  setup: 'Setup', problem: 'Problem', solution: 'Solution', technique: 'Technique',
  tradeoff: 'Trade-off', insight: 'Insight', recap: 'Recap',
};
const CALLOUTS = {
  key: { label: 'Key idea', icon: 'sparkles' },
  tip: { label: 'Good to know', icon: 'bulb' },
  warn: { label: 'Watch out', icon: 'alert' },
};

const state = {
  view: 'learn',
  lesson: null,
  step: 0,
  paused: false,
  open: store.get('open', { foundations: true }), // expanded chapters
};

// ---------------------------------------------------------------- shell

$('#app').innerHTML = `
<div class="window">
  <header class="topbar">
    <button class="icon-btn menu-btn" id="menu-btn" aria-label="Open the course menu">${icon('menu', 18)}</button>
    <a class="brand" href="../" title="Back to dashboard" aria-label="Back to dashboard">
      <svg class="logo" width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 11v4M8 19v-4h16v4" fill="none"/><rect x="9" y="3" width="14" height="8" rx="2.5" class="l1"/><rect x="2.5" y="19.5" width="11" height="9" rx="2.5" class="l2"/><rect x="18.5" y="19.5" width="11" height="9" rx="2.5" class="l3"/></svg>
      <span>System <mark>Design</mark></span>
    </a>
    ${courseNavigation(icon, 'system-design', 'lab')}
    <div class="topbar__right">
      <button class="search-trigger" id="search-open" aria-label="Search the course">
        ${icon('search', 15)}<span>Search lessons &amp; concepts…</span><kbd>Ctrl K</kbd>
      </button>
      <button class="icon-btn search-icon" id="search-open-2" aria-label="Search the course">${icon('search', 17)}</button>
      <a class="icon-btn" href="../" title="All courses" aria-label="All courses">${icon('grid', 17)}</a>
      <button class="icon-btn" id="theme-btn" aria-label="Toggle dark mode"></button>
    </div>
  </header>

  <div class="layout" id="layout">
    <div class="scrim" id="scrim"></div>
    <aside class="sidebar" id="sidebar">
      <div class="sidebar__head">
        <span class="sidebar__title">${icon('folder', 16)} Course</span>
        <span class="muted small">${LESSONS.length} lessons</span>
      </div>
      <nav class="tree" id="tree"></nav>
      <button class="progress-box" id="progress-box">
        <span>Progress</span><span id="progress-count"></span>${icon('chevron', 14)}
      </button>
    </aside>

    <main class="main" id="learn-view">
      <section class="lesson-head">
        <div class="lesson-head__text">
          <div class="crumbs" id="crumbs"></div>
          <h1 id="lesson-title"></h1>
          <p class="subtitle" id="lesson-sub"></p>
        </div>
        <div class="badges" id="badges"></div>
      </section>

      <section class="card stage" id="stage-card">
        <div class="stage__top">
          <div class="metrics" id="metrics"></div>
          <div class="stage__controls">
            <button class="btn btn--sm" id="replay-btn">${icon('replay', 14)}<span>Replay</span></button>
            <button class="btn btn--sm" id="pause-btn"></button>
            <button class="btn btn--sm btn--icon" id="full-btn" aria-label="Show the diagram full screen">${icon('maximize', 14)}</button>
          </div>
        </div>
        <svg class="stage__svg" id="stage-svg" role="img" aria-label="Animated system diagram"></svg>
        <div class="legend" id="legend"></div>
      </section>

      <section class="card stepper">
        <div class="stepper__head"><span class="eyebrow">In this lesson</span><span class="muted small" id="step-count"></span></div>
        <ol class="stepper__list" id="stepper"></ol>
      </section>
    </main>

    <aside class="guide" id="guide">
      <section class="card guide__card">
        <div class="guide__top"><span class="eyebrow" id="g-step"></span><span class="tag" id="g-tag"></span></div>
        <h2 id="g-title"></h2>
        <div class="guide__body" id="g-body"></div>
        <div class="guide__nav">
          <button class="btn" id="back-btn">${icon('left', 15)}<span>Back</span></button>
          <button class="btn btn--primary" id="next-btn"></button>
        </div>
        <div class="hints">${icon('keyboard', 13)} <kbd>←</kbd><kbd>→</kbd> step · <kbd>R</kbd> replay · <kbd>Space</kbd> pause</div>
      </section>
      <section class="card learn-card">
        <span class="eyebrow">You’ll learn</span>
        <ul class="checklist" id="learn-list"></ul>
            <a class="btn btn--sm learn-practice" id="learn-practice" href="#/practice/lab">Practice this step</a>
      </section>
    </aside>

    <main class="main other-view" id="other-view" hidden></main>
  </div>

  <div class="mobile-nav" id="mobile-nav">
    <button class="btn" id="m-back">${icon('left', 15)}<span>Back</span></button>
    <button class="btn btn--primary" id="m-next"></button>
  </div>
</div>

<div class="modal" id="search-modal" hidden>
  <div class="modal__panel" role="dialog" aria-label="Search">
    <div class="modal__search">${icon('search', 17)}<input id="search-input" placeholder="Search lessons & concepts…" autocomplete="off" /><kbd>Esc</kbd></div>
    <ul class="results" id="search-results"></ul>
  </div>
</div>`;

const stage = new Stage($('#stage-svg'));

// ---------------------------------------------------------------- theme

function setTheme(t) {
  document.documentElement.dataset.theme = t;
  store.set('theme', t);
  $('#theme-btn').innerHTML = icon(t === 'dark' ? 'sun' : 'moon', 17);
  $('meta[name=theme-color]').setAttribute('content', t === 'dark' ? '#211e1a' : '#f4ebe0');
}
setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
$('#theme-btn').onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');

// ---------------------------------------------------------------- sidebar

function renderTree() {
  const done = progress.all();
  const isDone = (l) => (done[l.id] ?? -1) >= l.steps.length - 1;
  $('#tree').innerHTML = CHAPTERS.map((ch) => {
    const n = ch.lessonObjs.filter(isDone).length;
    const open = state.open[ch.id];
    return `
      <div class="chapter ${open ? 'is-open' : ''}">
        <button class="chapter__btn" data-chapter="${ch.id}" aria-expanded="${!!open}">
          ${icon('chevron', 14, 'chev')}
          <span class="folder" style="--folder:${ch.color}">${icon('folder', 17)}</span>
          <span class="chapter__name">${ch.number}. ${esc(ch.title)}</span>
          <span class="chapter__count">${n}/${ch.lessonObjs.length}</span>
        </button>
        <ul class="chapter__lessons">
          ${ch.lessonObjs.map((l) => `
            <li><a href="#/${l.id}/1" class="lesson-link ${state.lesson?.id === l.id ? 'is-active' : ''} ${isDone(l) ? 'is-done' : ''} ${l.stub ? 'is-stub' : ''}">
              ${icon(isDone(l) ? 'check' : 'file', 14)}<span>${esc(l.title)}</span></a></li>`).join('')}
        </ul>
      </div>`;
  }).join('');
  const total = LESSONS.filter(isDone).length;
  $('#progress-count').textContent = `${total} / ${LESSONS.length}`;
}

$('#tree').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-chapter]');
  if (btn) {
    const id = btn.dataset.chapter;
    state.open[id] = !state.open[id];
    store.set('open', state.open);
    renderTree();
  } else if (e.target.closest('.lesson-link')) {
    closeDrawer();
  }
});

$('#progress-box').onclick = () => {
  if (confirm('Reset your course progress?')) {
    progress.reset();
    renderTree();
    renderStep();
  }
};

const closeDrawer = () => document.body.classList.remove('drawer-open');
$('#menu-btn').onclick = () => document.body.classList.toggle('drawer-open');
$('#scrim').onclick = closeDrawer;

// ---------------------------------------------------------------- lesson

function openLesson(lesson, step) {
  const changed = state.lesson !== lesson;
  state.lesson = lesson;
  state.step = Math.max(0, Math.min(step, lesson.steps.length - 1));
  if (changed) {
    state.open[lesson.chapter.id] = true;
    stage.load(lesson);
    renderLessonHead();
  }
  renderStep(changed);
  renderTree();
}

function renderLessonHead() {
  const l = state.lesson;
  $('#crumbs').innerHTML = `<span>${l.chapter.number}. ${esc(l.chapter.title)}</span><span class="sep">/</span><span>Lesson ${l.index + 1} of ${l.chapter.lessonObjs.length}</span>`;
  $('#lesson-title').textContent = l.title;
  $('#lesson-sub').textContent = l.subtitle;
  $('#badges').innerHTML = `
    <span class="badge badge--orange">${icon('clock', 13)} ${l.minutes} min</span>
    <span class="badge badge--green">${icon('bars', 13)} ${l.level}</span>
    <span class="badge badge--violet">${icon('list', 13)} ${l.steps.length} steps</span>`;
  $('#legend').innerHTML = l.legend.map((g) => `<span class="legend__item"><i class="dot dot--${g.kind}"></i>${esc(g.label)}</span>`).join('');
  document.title = `${l.title} — System Design`;
}

function renderStep(instant = false) {
  const l = state.lesson;
  if (!l) return;
  const i = state.step;
  const s = resolveStep(l, i);
  $('#learn-practice').href = labAddress(null, { topic: l.id, step: i + 1 });
  progress.mark(l.id, i);

  stage.show(s, { instant });

  // metrics row
  $('#metrics').innerHTML = l.metrics.map((m) => {
    const raw = s.metrics[m.id];
    const v = raw == null ? { v: '—' } : typeof raw === 'object' ? raw : { v: raw };
    return `<div class="metric ${v.tone ? 'metric--' + v.tone : ''}"><span class="metric__label">${icon(m.icon, 11)} ${esc(m.label)}</span><span class="metric__value">${esc(v.v)}</span></div>`;
  }).join('');

  // guide
  const n = l.steps.length;
  $('#g-step').textContent = `Step ${i + 1} / ${n}`;
  const tag = $('#g-tag');
  tag.className = `tag tag--${s.tag}`;
  tag.textContent = TAGS[s.tag] || s.tag;
  $('#g-title').textContent = s.title;
  let body = s.body.map((p) => `<p>${p}</p>`).join('');
  if (s.callout) {
    const c = CALLOUTS[s.callout.type] || CALLOUTS.key;
    body += `<div class="callout callout--${s.callout.type}"><span class="callout__icon">${icon(c.icon, 15)}</span><div><span class="eyebrow">${c.label}</span><p>${s.callout.text}</p></div></div>`;
  }
  if (s.changes?.length) {
    body += `<span class="eyebrow changes__title">What changed</span><ul class="changes">${s.changes.map((c) => `<li><b class="op op--${{ '+': 'add', '-': 'rem', '~': 'mod', '!': 'rem', '=': 'add' }[c.op] || 'mod'}">${esc(c.op)}</b>${esc(c.text)}</li>`).join('')}</ul>`;
  }
  const bodyEl = $('#g-body');
  bodyEl.innerHTML = body;
  bodyEl.classList.remove('fade-in');
  void bodyEl.offsetWidth;
  bodyEl.classList.add('fade-in');

  const atEnd = i === n - 1;
  const nextLesson = LESSONS[LESSONS.indexOf(l) + 1];
  const nextLabel = atEnd
    ? nextLesson ? `Next lesson` : 'Finish'
    : `Next: ${l.steps[i + 1].short}`;
  for (const id of ['#next-btn', '#m-next']) $(id).innerHTML = `<span>${esc(nextLabel)}</span>${icon('right', 15)}`;
  for (const id of ['#back-btn', '#m-back']) $(id).disabled = i === 0;

  // stepper
  const reached = progress.reached(l.id);
  $('#step-count').textContent = `Step ${i + 1} of ${n}`;
  $('#stepper').innerHTML = l.steps.map((st, k) => `
    <li class="${k < i ? 'is-past' : ''} ${k === i ? 'is-current' : ''} ${k <= reached ? 'is-seen' : ''}">
      <button data-step="${k}"><span class="num">${k + 1}</span><span class="lbl">${esc(st.short)}</span></button>
    </li>`).join('');
  const list = $('#stepper'), cur = list.querySelector('.is-current');
  if (cur) list.scrollLeft = cur.offsetLeft - list.clientWidth / 2 + cur.offsetWidth / 2;

  // checklist
  $('#learn-list').innerHTML = l.learn.map((it) => `<li class="${i >= it.at || reached >= n - 1 ? 'is-checked' : ''}"><span class="box">${icon('check', 11)}</span>${esc(it.text)}</li>`).join('');
}

function go(delta) {
  const l = state.lesson;
  if (!l) return;
  const target = state.step + delta;
  if (target >= l.steps.length) {
    const next = LESSONS[LESSONS.indexOf(l) + 1];
    if (next) __route.hash = `#/${next.id}/1`;
    return;
  }
  if (target < 0) return;
  __route.hash = `#/${l.id}/${target + 1}`;
}

$('#next-btn').onclick = $('#m-next').onclick = () => go(1);
$('#back-btn').onclick = $('#m-back').onclick = () => go(-1);
$('#stepper').addEventListener('click', (e) => {
  const b = e.target.closest('[data-step]');
  if (b) __route.hash = `#/${state.lesson.id}/${+b.dataset.step + 1}`;
});

function setPaused(p) {
  state.paused = p;
  stage.setPaused(p);
  $('#pause-btn').innerHTML = p ? `${icon('play', 14)}<span>Play</span>` : `${icon('pause', 14)}<span>Pause</span>`;
}
setPaused(false);
$('#pause-btn').onclick = () => setPaused(!state.paused);
$('#replay-btn').onclick = () => { stage.replay(); setPaused(false); };
$('#full-btn').onclick = () => {
  const card = $('#stage-card');
  if (document.fullscreenElement) document.exitFullscreen();
  else card.requestFullscreen?.();
};

// ---------------------------------------------------------------- other views

const VIEWS = ['lab', 'cheats'];

// [title, lesson to link, rows]
const CHEATS = [
  ['Latency numbers', 'latency-throughput', [
    ['L1 cache reference', '0.5 ns'], ['Main memory reference', '100 ns'], ['Read 1 MB from memory', '250 µs'],
    ['SSD random read', '100 µs'], ['Round trip in a datacenter', '0.5 ms'], ['Read 1 MB from SSD', '1 ms'],
    ['Disk seek', '10 ms'], ['Round trip US ↔ Europe', '~80 ms'], ['Round trip US ↔ Australia', '~200 ms'],
  ]],
  ['Napkin math', 'napkin-math', [
    ['Seconds in a day', '~86,400 ≈ 10⁵'], ['1M requests / day', '≈ 12 req/s'], ['Peak traffic', '≈ 2–3× average'],
    ['1 KB × 1M / day', '≈ 1 GB / day'], ['Single app server', '~1k req/s'], ['Single SQL database', '~1k–10k queries/s'],
    ['Redis node', '~100k ops/s'], ['Base62, 7 chars', '≈ 3.5 trillion codes'],
  ]],
  ['Availability', 'redundancy', [
    ['99%', '3.65 days down / year'], ['99.9%', '8.8 hours / year'], ['99.99%', '53 minutes / year'], ['99.999%', '5.3 minutes / year'],
    ['Two parts in series', 'multiply: 99.9% × 99.9% = 99.8%'], ['Two parts in parallel', '1 − (0.1% × 0.1%) = 99.9999%'],
  ]],
  ['Pick a tool', 'hld-lld', [
    ['Repeated reads', 'Cache'], ['Static assets far away', 'CDN'], ['Spiky / slow background work', 'Queue + workers'],
    ['One event, many consumers', 'Pub/Sub'], ['Read-heavy database', 'Read replicas'], ['Writes or data outgrow one DB', 'Sharding'],
    ['One server overloaded', 'Load balancer + scale out'], ['Abusive clients', 'Rate limiter'], ['Instant updates to clients', 'WebSockets / SSE'],
  ]],
  ['Databases', 'sql-nosql', [
    ['Transactions, joins, unknown queries', 'SQL (Postgres, MySQL)'], ['Huge scale, key lookups', 'Key-value (DynamoDB, Redis)'],
    ['Flexible documents', 'Document (MongoDB)'], ['Massive write throughput', 'Wide-column / LSM (Cassandra)'],
    ['Search & text', 'Search index (Elasticsearch)'], ['Big files', 'Object storage (S3)'], ['Analytics', 'Warehouse (BigQuery, Snowflake)'],
  ]],
  ['Consistency', 'cap', [
    ['Partition happens', 'choose Consistency or Availability'], ['Quorum rule', 'R + W > N'], ['Async replicas', 'reads may be stale'],
    ['Read-your-writes', 'read from primary after a write'], ['Consensus majority', '3 nodes → 1 failure, 5 → 2'],
    ['Cross-service consistency', 'Sagas + compensations'],
  ]],
  ['Resilience patterns', 'timeouts-retries', [
    ['Every remote call', 'Timeout'], ['Transient failure', 'Retry + exponential backoff + jitter'], ['Failing dependency', 'Circuit breaker'],
    ['Safe retries', 'Idempotency keys'], ['Poison messages', 'Dead-letter queue'], ['Overload', 'Rate limit / shed load'],
  ]],
  ['HTTP status codes', 'apis', [
    ['200 / 201', 'OK / Created'], ['301 / 302', 'Moved permanently / temporarily'], ['304', 'Not modified (cache)'],
    ['400 / 401 / 403', 'Bad request / Unauthenticated / Forbidden'], ['404 / 409', 'Not found / Conflict'],
    ['429', 'Too many requests'], ['500 / 502 / 503 / 504', 'Error / Bad gateway / Unavailable / Timeout'],
  ]],
];

const classroom = createClassroomView('system-design', () => $('#menu-btn').click());

function renderOther(view) {
  const box = $('#other-view');
  if (view === 'classroom') { void classroom.render(box); return; }
  if (view === 'cheats') {
    box.innerHTML = `
      <section class="lesson-head"><div class="lesson-head__text"><h1>Cheat Sheets</h1><p class="subtitle">The numbers and rules of thumb worth keeping on hand.</p></div></section>
      <div class="cheats">${CHEATS.map(([t, lesson, rows]) => `
        <section class="card cheat"><div class="cheat__head"><span class="eyebrow">${esc(t)}</span><a class="question__lesson" href="#/${lesson}/1">${icon('book', 12)} lesson</a></div>
          <dl>${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        </section>`).join('')}</div>`;
    return;
  }
  if (view === 'practice') renderCoursePractice(box, practiceRoute(__route.hash));
  else if (view === 'lab') renderLab(box);
}

function setView(view) {
  classroom.leave();
  document.body.classList.toggle('view-classroom', view === 'classroom');
  if (state.view === 'lab' && view !== 'lab') stopLab();
  state.view = view;
  stage.setPaused(view !== 'learn' || state.paused);
  document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('is-active', t.dataset.view === view));
  const learn = view === 'learn';
  document.body.classList.toggle('view-other', !learn);
  document.body.classList.toggle('view-practice', view === 'practice');
  $('#learn-view').hidden = !learn;
  $('#guide').hidden = !learn;
  $('#other-view').hidden = learn;
  if (!learn) renderOther(view);
}

connectCourseNavigation();

document.querySelector('.tabs').addEventListener('click', (e) => {
  const t = e.target.closest('.tab[data-view]');
  if (!t) return;
  if (t.dataset.view === 'learn') __route.hash = state.lesson ? `#/${state.lesson.id}/${state.step + 1}` : '#/';
  else if (t.dataset.view === 'classroom') __route.hash = '#/practice/classroom';
  else __route.hash = t.dataset.view === 'practice' ? practiceHome(store) : `#/${t.dataset.view}`;
});

// ---------------------------------------------------------------- search

const searchIndex = LESSONS.flatMap((l) => [
  { lesson: l, step: 0, title: l.title, meta: `${l.chapter.number}. ${l.chapter.title}`, text: `${l.title} ${l.subtitle}`.toLowerCase(), kind: 'lesson' },
  ...(l.stub ? [] : l.steps.map((s, i) => ({ lesson: l, step: i, title: s.title, meta: `${l.title} · step ${i + 1}`, text: `${s.title} ${s.short} ${s.body.join(' ')}`.toLowerCase().replace(/<[^>]+>/g, ''), kind: 'step' }))),
]);
let results = [];
let sel = 0;

function openSearch() {
  $('#search-modal').hidden = false;
  $('#search-input').value = '';
  runSearch();
  $('#search-input').focus();
}
const closeSearch = () => { $('#search-modal').hidden = true; };

function runSearch() {
  const q = $('#search-input').value.trim().toLowerCase();
  const words = q.split(/\s+/).filter(Boolean);
  results = (words.length ? searchIndex.filter((r) => words.every((w) => r.text.includes(w))) : searchIndex.filter((r) => r.kind === 'lesson')).slice(0, 12);
  sel = 0;
  drawResults();
}
function drawResults() {
  $('#search-results').innerHTML = results.length
    ? results.map((r, k) => `<li class="${k === sel ? 'is-sel' : ''}" data-k="${k}">${icon(r.kind === 'lesson' ? 'book' : 'chevron', 14)}<span class="r__title">${esc(r.title)}</span><span class="r__meta">${esc(r.meta)}</span></li>`).join('')
    : '<li class="empty">No matches</li>';
}
function pick(r) {
  if (!r) return;
  closeSearch();
  __route.hash = `#/${r.lesson.id}/${r.step + 1}`;
}
$('#search-open').onclick = $('#search-open-2').onclick = openSearch;
$('#search-input').addEventListener('input', runSearch);
$('#search-results').addEventListener('click', (e) => {
  const li = e.target.closest('[data-k]');
  if (li) pick(results[+li.dataset.k]);
});
$('#search-modal').addEventListener('click', (e) => { if (e.target.id === 'search-modal') closeSearch(); });
$('#search-input').addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') { sel = Math.min(results.length - 1, sel + 1); drawResults(); e.preventDefault(); }
  else if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); drawResults(); e.preventDefault(); }
  else if (e.key === 'Enter') pick(results[sel]);
});

// ---------------------------------------------------------------- keyboard

document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); return; }
  if (e.key === 'Escape') { closeSearch(); closeDrawer(); return; }
  if (!$('#search-modal').hidden || e.target.matches('input, textarea') || state.view !== 'learn') return;
  if (e.key === 'ArrowRight') go(1);
  else if (e.key === 'ArrowLeft') go(-1);
  else if (e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey) { stage.replay(); setPaused(false); }
  else if (e.key === ' ') { e.preventDefault(); setPaused(!state.paused); }
});

// ---------------------------------------------------------------- routing: #/lesson-id/step

function route() {
  if (classroomRoute.test(__route.hash)) {
    setView('classroom');
    renderTree();
    return;
  }
  if (practiceRoute(__route.hash)) {
    setView('practice');
    renderTree();
    return;
  }
  const m = /^#\/([\w-]+)(?:\/(\d+))?$/.exec(__route.hash);
  if (m && VIEWS.includes(m[1])) {
    setView(m[1]);
    renderTree();
    return;
  }
  const lesson = (m && lessonById(m[1])) || lessonById(store.get('last', 'request-lifecycle')) || LESSONS[0];
  const step = m && m[2] ? +m[2] - 1 : 0;
  setView('learn');
  store.set('last', lesson.id);
  openLesson(lesson, step);
}
window.addEventListener('hashchange', route);
route();

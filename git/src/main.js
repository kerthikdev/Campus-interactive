import '../../shared/clean-url.js'; // clean URLs: must stay the first import
import { route as __route } from '../../shared/clean-url.js';
import { classroomRoute, createClassroomView } from '../../shared/classroom/course-view.js';
import '../../shared/course/course-header.css';
import { courseNavigation, connectCourseNavigation } from '../../shared/course/navigation.js';
import { rebaseStart } from './sim/rebase-sim.js';
import { forkStart } from './sim/fork-sim.js';
import { prStart } from './sim/pr-sim.js';
import { mergeStart } from './sim/merge-sim.js';
import { syncStart } from './sim/remote-sim.js';
import { mountAuthLab } from './interactive/auth-tasks.js';
import { mountGithubLab } from './interactive/github-tasks.js';
import { undoDemo } from './sim/undo.js';
import { historyDemo } from './sim/history.js';
import './styles.css';
import { createPractice, renderPlaygroundUnavailable } from '../../shared/practice/shell.js';
import { coursePracticeData, labAddress, practiceHome, practiceRoute } from '../../shared/practice/model.js';
import { icon } from './icons.js';
import { store, progress } from './store.js';
import { CHAPTERS, LESSONS, lessonById, resolveStep } from './course.js';
import { commitTasks } from './interactive/commits-tasks.js';
import { gitState } from './sim/git-sim.js';
import { mountTryScene, mountLabSimulator } from './interactive/scene-controller.js';
import { Stage } from './stage.js';
import { CHEATS } from './cheats.js';

const practiceData = coursePracticeData(import.meta.glob('./practice/{theory,labs,projects,quiz}.json', { eager: true, import: 'default' }));
const renderCoursePractice = createPractice({
  title: "Git & GitHub", topics: LESSONS, store, data: practiceData,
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
    <a class="brand" href="../#/devops" title="Back to dashboard" aria-label="Back to dashboard">
      <svg class="logo logo--term" width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><rect x="2.5" y="4.5" width="27" height="23" rx="4" class="lt-bg"/><path d="M8 12l5 4-5 4" class="lt-prompt"/><path d="M15.5 21h8" class="lt-cursor"/></svg>
      <span><mark>Git & GitHub</mark></span>
    </a>
    ${courseNavigation(icon, 'git')}
    <div class="topbar__right">
      <a class="btn btn--sm course-theory-link" href="../devops-theory/#/git">${icon('book', 14)} Theory</a>
      <button class="search-trigger" id="search-open" aria-label="Search the course">
        ${icon('search', 15)}<span>Search topics…</span><kbd>Ctrl K</kbd>
      </button>
      <button class="icon-btn search-icon" id="search-open-2" aria-label="Search the course">${icon('search', 17)}</button>
      <a class="icon-btn" href="../#/devops" title="All devops courses" aria-label="All courses">${icon('grid', 17)}</a>
      <button class="icon-btn" id="theme-btn" aria-label="Toggle dark mode"></button>
    </div>
  </header>

  <div class="layout" id="layout">
    <div class="scrim" id="scrim"></div>
    <aside class="sidebar" id="sidebar">
      <div class="sidebar__head">
        <span class="sidebar__title">${icon('folder', 16)} Course</span>
        <span class="muted small">${LESSONS.length} sections</span>
      </div>
      <a class="btn btn--sm" href="../devops-theory/#/git">${icon('book', 13)} Read theory</a>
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
          <div class="stage__controls">
            <button class="btn btn--sm" id="replay-btn">${icon('replay', 14)}<span>Replay</span></button>
            <button class="btn btn--sm" id="pause-btn"></button>
            <button class="btn btn--sm btn--icon" id="full-btn" aria-label="Show the diagram full screen">${icon('maximize', 14)}</button>
          </div>
        </div>
        <svg class="stage__svg" id="stage-svg" role="img" aria-label="Animated system diagram"></svg>
        <div class="legend" id="legend"></div>
        <div class="dock" id="dock">
          <div class="term-card" id="term-card"></div>
          <aside class="status" aria-label="Status"><div class="status__head">${icon('activity', 12)} Status</div><div class="metrics" id="metrics"></div></aside>
        </div>
      </section>

      <section class="card stepper">
        <div class="stepper__head"><span class="eyebrow">In this lesson</span><span class="muted small" id="step-count"></span></div>
        <ol class="stepper__list" id="stepper"></ol>
      </section>
    </main>

    <aside class="guide" id="guide">
      <section class="card guide__card">
        <div class="guide__top"><span class="eyebrow" id="g-step"></span><span class="tag" id="g-tag"></span></div>
        <figure id="overview-illustration" hidden></figure>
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
    <div class="modal__search">${icon('search', 17)}<input id="search-input" placeholder="Search topics…" autocomplete="off" /><kbd>Esc</kbd></div>
    <ul class="results" id="search-results"></ul>
  </div>
</div>`;

const stage = new Stage($('#stage-svg'));
let disposeTry;
const tryDone = (lesson, step) => {
  const done = store.get(lesson.id + '-try', []);
  return lesson.id==='auth' ? done?.[step]===true : Array.isArray(done) && done.includes(step);
};
const stepDone = (lesson, step) => lesson.steps[step]?.try ? tryDone(lesson, step) : progress.reached(lesson.id) >= step;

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
  const isDone = (l) => l.steps.some(step => step.try) ? l.steps.every((_, i) => stepDone(l, i)) : (done[l.id] ?? -1) >= l.steps.length - 1;
  // one folder per section; inside: Overview + the section's "what you learn" items,
  // each linking to the step that covers it
  $('#tree').innerHTML = CHAPTERS.map((ch, index) => {
    const l = ch.lessonObjs[0];
    const itemsDone = ch.items.filter(([, st]) => stepDone(l, st)).length;
    const open = state.open[ch.id];
    const here = state.lesson?.id === l.id;
    const startOfLevel = CHAPTERS[index - 1]?.level !== ch.level;
    const group = ch.level === 'Beginner' ? 'Basics' : 'Core';
    return `
      ${startOfLevel ? `<h2 class="git-section-group">${group} <small>${ch.level}</small></h2>` : ''}
      <div class="chapter ${open ? 'is-open' : ''} ${here ? 'is-here' : ''}">
        <button class="chapter__btn" data-chapter="${ch.id}" aria-expanded="${!!open}">
          ${icon('chevron', 14, 'chev')}
          <span class="folder" style="--folder:${ch.color}">${icon('folder', 17)}</span>
          <span class="chapter__name">${ch.number}. ${esc(ch.title)}</span>
          <span class="chapter__count">${isDone(l) ? icon('check', 12) : `${itemsDone}/${ch.items.length}`}</span>
        </button>
        <ul class="chapter__lessons">
          <li><a href="#/${l.id}/1" class="lesson-link ${here && state.step === 0 ? 'is-active' : ''} ${l.outline ? 'is-stub' : ''}">${icon('book', 14)}<span>Overview</span></a></li>
          ${ch.items.map(([label, st]) => `
            <li><a href="#/${l.id}/${st + 1}" class="lesson-link ${here && state.step === st ? 'is-active' : ''} ${stepDone(l, st) ? 'is-done' : ''} ${l.outline ? 'is-stub' : ''}">
              ${icon(stepDone(l, st) ? 'check' : 'file', 14)}<span>${esc(label)}</span></a></li>`).join('')}
          <li><a href="#/${l.id}/${l.steps.length}" class="lesson-link ${here && state.step === l.steps.length - 1 ? 'is-active' : ''}">${icon('check', 14)}<span>Recap</span></a></li>
        </ul>
      </div>`;
  }).join('');
  const total = LESSONS.filter(isDone).length;
  $('#progress-count').textContent = `${total} / ${LESSONS.length}`;
  $('#tree .chapter.is-here')?.scrollIntoView({ block: 'nearest' });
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
    for (const lesson of LESSONS) if (lesson.steps.some(step => step.try)) store.set(lesson.id + '-try', []);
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
  $('#crumbs').innerHTML = `<span>${l.chapter.number}. ${esc(l.chapter.title)}</span><span class="sep">/</span><span>Section ${l.topic} of ${LESSONS.length}</span>`;
  $('#lesson-title').textContent = l.title;
  $('#lesson-sub').textContent = l.subtitle;
  $('#badges').innerHTML = `
    <span class="badge badge--orange">${icon('clock', 13)} ${l.minutes} min</span>
    <span class="badge badge--green">${icon('bars', 13)} ${l.level}</span>
    <span class="badge badge--violet">${icon('list', 13)} ${l.steps.length} steps</span>`;
  $('#legend').innerHTML = l.legend.map((g) => `<span class="legend__item"><i class="dot dot--${g.kind}"></i>${esc(g.label)}</span>`).join('');
  document.title = `${l.title} — Learn Git & GitHub`;
}

function renderStep(instant = false) {
  const l = state.lesson;
  if (!l) return;
  const i = state.step;
  const s = resolveStep(l, i);
  $('#learn-practice').href = labAddress(null, { topic: l.id, step: i + 1 });
  disposeTry?.();
  disposeTry = undefined;
  if (!s.try) progress.mark(l.id, i);
  $('#overview-illustration').hidden = true;

  stage.show({ ...s, panels: (s.panels || []).filter((p) => !p.term) }, { instant });

  // terminal output for this step, rendered as a real (always readable) terminal
  const tp = (s.panels || []).find((p) => p.term);
  const tc = $('#term-card');
  if (!tp) {
    tc.innerHTML = '<div class="term-card__bar"><i></i><i></i><i></i><span>bash</span></div><pre class="term-card__body"><span class="tc"># No command in this step — read the diagram, then press Next.</span>\n<span class="tp">$ </span><span class="caret"></span></pre>';
  } else {
    // lines print one after another, like a real terminal (CSS handles reduced motion)
    tc.innerHTML = '<div class="term-card__bar"><i></i><i></i><i></i><span>' + esc(tp.title || 'bash') + '</span></div><pre class="term-card__body">' +
      tp.lines.map((l, n) => '<span class="ln" style="--i:' + n + '">' + (l.startsWith('$ ') ? '<span class="tp">$ </span><b>' + esc(l.slice(2)) + '</b>'
        : l.startsWith('# ') ? '<span class="tc">' + esc(l) + '</span>'
        : l.startsWith('! ') ? '<span class="te">' + esc(l.slice(2)) + '</span>'
        : esc(l)) + '</span>').join('') + '</pre>';
  }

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
  $('#step-count').textContent = `Step ${i + 1} of ${n}`;
  $('#stepper').innerHTML = l.steps.map((st, k) => `
    <li class="${k < i ? 'is-past' : ''} ${k === i ? 'is-current' : ''} ${stepDone(l, k) ? 'is-seen' : ''}">
      <button data-step="${k}"><span class="num">${k + 1}</span><span class="lbl">${esc(st.short)}</span></button>
    </li>`).join('');
  const list = $('#stepper'), cur = list.querySelector('.is-current');
  if (cur) list.scrollLeft = cur.offsetLeft - list.clientWidth / 2 + cur.offsetWidth / 2;

  // checklist
  $('#learn-list').innerHTML = l.learn.map((it) => `<li class="${(s.try ? stepDone(l, it.at) : i >= it.at || progress.reached(l.id) >= n - 1) ? 'is-checked' : ''}"><span class="box">${icon('check', 11)}</span>${esc(it.text)}</li>`).join('');
  if (s.try) disposeTry = mountTryScene({
    card: $('#stage-card'), stage, task: s.try, index: s.try.kind ? -1 : i, completed: tryDone(l, i),
    completedSteps: () => l.steps.map((_,index) => tryDone(l,index)),
    watch: () => {
      stage.show({ ...s, panels: (s.panels || []).filter(panel => !panel.term) }, { instant: true });
      $('#term-card').innerHTML = '<div class="term-card__bar"><span>Example terminal</span></div><pre class="term-card__body"></pre>';
      stage.updateReadout(stage.readoutPlayback?.initial ?? { ...s, ...s.reveal.at(-1), still: true });
    },
    onComplete: () => {
      const previous = store.get(l.id + '-try', []);
      const completion=l.id==='auth'?{...previous,[i]:true}:[...new Set([...(Array.isArray(previous) ? previous : []), i])];
      store.set(l.id + '-try',completion);
      if (l.steps.every((_, step) => tryDone(l, step))) progress.mark(l.id, l.steps.length - 1);
      $('#stepper .is-current').classList.add('is-seen');
      for (const [index, item] of l.learn.entries()) {
        if (tryDone(l, item.at)) $('#learn-list').children[index]?.classList.add('is-checked');
      }
      renderTree();
    },
  });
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
$('#replay-btn').onclick = () => { if (!$('#stage-card').classList.contains('git-try-active')) stage.replay(); setPaused(false); };
$('#full-btn').onclick = () => {
  const card = $('#stage-card');
  if (document.fullscreenElement) document.exitFullscreen();
  else card.requestFullscreen?.();
};

// ---------------------------------------------------------------- other views

const VIEWS = ['play', 'cheats'];

const classroom = createClassroomView('git', () => $('#menu-btn').click());

function renderOther(view) {
  const box = $('#other-view');
  if (view === 'classroom') { void classroom.render(box); return; }
  if (view === 'practice') {
    const route = practiceRoute(__route.hash);
    renderCoursePractice(box, route);
    if(route?.section==='lab'&&route.parts[0]==='connect-a-new-laptop') {
      const hash=__route.hash;
      queueMicrotask(()=>{if(__route.hash===hash) mountAuthLab(box);});
    }
    if(route?.section==='lab'&&route.parts[0]==='put-notes-app-on-github') {
      const hash=__route.hash;
      queueMicrotask(()=>{if(__route.hash===hash) mountGithubLab(box);});
    }
    if (route?.section === 'lab' && ['your-first-repository', 'clean-commits', 'bug-detective', 'bad-monday', 'stay-in-sync-with-sam', 'build-search-on-a-branch', 'merge-search-into-main', 'ship-search-through-pr', 'first-open-source-fix', 'tidy-search-history'].includes(route.parts[0])) {
      const hash = __route.hash;
      queueMicrotask(() => {
        if (__route.hash !== hash) return;
        const lab = practiceData.labs.find(item => item.id === route.parts[0]);
        if (lab) mountLabSimulator(box, lab, lab.id === 'clean-commits' ? commitTasks[6].start() : lab.id === 'bug-detective' ? historyDemo() : lab.id === 'bad-monday' ? undoDemo('restore') : lab.topic==='remotes' ? syncStart('reject') : lab.topic==='branches' ? syncStart('branch-recap') : lab.topic==='merging' ? mergeStart('conflict') : lab.topic==='pull-requests' ? {...prStart(1),prLabEnabled:true} : lab.topic==='rebase' ? {...rebaseStart(5),rebaseLabEnabled:true} : lab.topic==='forks' ? {...forkStart(),forkLabEnabled:true} : gitState());
      });
    }
    return;
  }
  if (view === 'play') { renderPlaygroundUnavailable(box); return; }
  if (view === 'cheats') {
    box.innerHTML = `
      <section class="lesson-head"><div class="lesson-head__text"><h1>Cheat Sheets</h1><p class="subtitle">The commands worth keeping at your fingertips.</p></div></section>
      <div class="cheats">${CHEATS.map(([t, lesson, rows]) => `
        <section class="card cheat"><div class="cheat__head"><span class="eyebrow">${esc(t)}</span><a class="question__lesson" href="#/${lesson}/1">${icon('book', 12)} lesson</a></div>
          <dl>${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        </section>`).join('')}</div>`;
    return;
  }
}

function setView(view) {
  classroom.leave();
  document.body.classList.toggle('view-classroom', view === 'classroom');
  state.view = view;
  stage.setPaused(view !== 'learn' || state.paused);
  document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('is-active', t.dataset.view === view));
  const learn = view === 'learn';
  document.body.classList.toggle('view-other', !learn);
  document.body.classList.toggle('view-practice', view === 'practice');
  $('#learn-view').hidden = !learn;
  $('#guide').hidden = !learn;
  $('#other-view').hidden = learn;
  if (!learn) { disposeTry?.(); disposeTry = undefined; renderOther(view); }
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
  if (!$('#search-modal').hidden || e.target.closest('input, textarea, select, .git-try, .git-command, .node[role=button]') || state.view !== 'learn') return;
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
  const lesson = (m && lessonById(m[1])) || lessonById(store.get('last', "version-control")) || LESSONS[0];
  const step = m && m[2] ? +m[2] - 1 : 0;
  setView('learn');
  store.set('last', lesson.id);
  openLesson(lesson, step);
}
window.addEventListener('hashchange', route);
route();

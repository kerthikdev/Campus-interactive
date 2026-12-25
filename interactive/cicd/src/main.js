import '../../../shared/clean-url.js'; // clean URLs: must stay the first import
import { route as __route } from '../../../shared/clean-url.js';
import { classroomRoute, createClassroomView } from '../../../shared/classroom/course-view.js';
import '../../../shared/course/course-header.css';
import { courseNavigation, connectCourseNavigation } from '../../../shared/course/navigation.js';
import './styles.css';
import { createPractice, renderPlaygroundUnavailable } from '../../shared/practice/shell.js';
import { coursePracticeData, labAddress, practiceHome, practiceRoute } from '../../shared/practice/model.js';
import { icon } from './icons.js';
import { store, progress } from './store.js';
import { CHAPTERS, LESSONS, lessonById, nextLessonAfter, resolveStep } from './course.js';
import { Stage } from './stage.js';
import { bindDiagramInteraction, relatedCommand } from './diagram-interaction.js';
import { CHEATS } from './cheats.js';

const practiceData = coursePracticeData(import.meta.glob('./practice/{theory,labs,projects,quiz}.json', { eager: true, import: 'default' }));
const practiceTopics = practiceData.theory.map(({ id }) => lessonById(id));
const practiceIds = new Set(practiceTopics.map(({ id }) => id));
const renderCoursePractice = createPractice({
  title: "CI/CD", topics: practiceTopics, store, data: practiceData,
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
  open: store.get('open', { foundations: true }), // expanded chapters
};

// ---------------------------------------------------------------- shell

$('#app').innerHTML = `
<div class="window">
  <header class="topbar">
    <button class="icon-btn menu-btn" id="menu-btn" aria-label="Open the course menu">${icon('menu', 18)}</button>
    <a class="brand" href="../#/devops" title="Back to dashboard" aria-label="Back to dashboard">
      <svg class="logo logo--term" width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><rect x="2.5" y="4.5" width="27" height="23" rx="4" class="lt-bg"/><path d="M8 12l5 4-5 4" class="lt-prompt"/><path d="M15.5 21h8" class="lt-cursor"/></svg>
      <span><mark>CI/CD</mark></span>
    </a>
    ${courseNavigation(icon, 'cicd')}
    <div class="topbar__right">
      <a class="btn btn--sm course-theory-link" href="../devops-theory/#/cicd">${icon('book', 14)} Theory</a>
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
      <a class="btn btn--sm" href="../devops-theory/#/cicd">${icon('book', 13)} Read theory</a>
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

      <section class="card stage stage--medium" id="stage-card">
        <div class="stage__top">
          <div class="metrics" id="metrics"></div>
          <div class="stage__workflow-tools" id="stage-workflow-tools" hidden></div>
          <div class="stage__controls">
            <button class="btn btn--sm" id="replay-btn">${icon('replay', 14)}<span>Replay</span></button>
            <button class="btn btn--sm" id="pause-btn"></button>
            <button class="btn btn--sm btn--icon" id="full-btn" aria-label="Show the diagram full screen">${icon('maximize', 14)}</button>
          </div>
        </div>
        <div class="stage__canvas">
          <div class="diagram-zoom" id="diagram-zoom" role="group" aria-label="Diagram zoom" hidden>
            <button type="button" class="btn btn--sm" id="zoom-out" aria-label="Zoom out">−</button>
            <button type="button" class="btn btn--sm" id="zoom-in" aria-label="Zoom in">+</button>
            <button type="button" class="btn btn--sm" id="zoom-fit" aria-keyshortcuts="0" aria-label="Fit diagram">Fit</button>
          </div>
          <svg class="stage__svg" id="stage-svg" role="img" aria-label="Animated system diagram"></svg>
          <aside class="diagram-node-card" id="diagram-node-card" aria-labelledby="diagram-node-title" hidden>
            <button type="button" class="btn btn--sm btn--icon" id="diagram-node-close" aria-label="Close node details">${icon('x', 14)}</button>
            <h3 id="diagram-node-title"></h3>
            <p id="diagram-node-role"></p>
            <p id="diagram-node-note"></p>
            <code id="diagram-node-command"></code>
            <p id="diagram-node-guide"></p>
          </aside>
        </div>
        <details class="stage__node-list" id="stage-node-list" hidden>
          <summary>Diagram stages</summary>
          <ul id="stage-node-names"></ul>
        </details>
        <div class="stage__caption" id="stage-caption" role="status" hidden></div>
        <div class="stage__transport" id="stage-transport" hidden>
          <div class="diagram-playback" id="diagram-playback" role="group" aria-label="Playback">
            <button type="button" class="btn btn--sm btn--icon" id="previous-beat" aria-keyshortcuts="," aria-label="Previous beat">${icon('left', 14)}</button>
            <button type="button" class="btn btn--sm btn--icon" id="next-beat" aria-keyshortcuts="." aria-label="Next beat">${icon('right', 14)}</button>
            <div class="diagram-progress">
              <label for="diagram-progress">Beat <span id="diagram-progress-text"></span></label>
              <progress id="diagram-progress" value="1" max="1"></progress>
              <input id="diagram-seek" type="range" min="1" max="1" value="1" aria-label="Seek animation beat" hidden>
            </div>
            <label class="diagram-speed">Speed
              <select id="diagram-speed" aria-label="Playback speed">
                <option value="0.5">0.5×</option>
                <option value="1" selected>1×</option>
                <option value="1.5">1.5×</option>
              </select>
            </label>
          </div>
        </div>
        <div class="beat-controls" id="beat-controls" role="group" aria-label="Animation beats" hidden></div>
        <button type="button" class="btn btn--sm transcript-toggle" id="transcript-toggle" aria-controls="term-card" aria-expanded="false" hidden>Transcript</button>
        <div class="term-card" id="term-card" hidden></div>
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
bindDiagramInteraction(stage);
const transcriptToggle = $('#transcript-toggle');
let transcriptOpen = store.get('transcriptOpen', false);
transcriptToggle.onclick = () => {
  transcriptOpen = !transcriptOpen;
  store.set('transcriptOpen', transcriptOpen);
  transcriptToggle.setAttribute('aria-expanded', String(transcriptOpen));
  $('#term-card').hidden = !transcriptOpen;
};
const portrait = matchMedia('(max-width: 560px)');
portrait.addEventListener('change', ({ matches }) => stage.refreshLayout(matches));

const drawerMode = matchMedia('(max-width: 1199px)');
let diagramVisible = false;
function syncPlaybackVisibility() {
  const drawerCoversDiagram = drawerMode.matches && document.body.classList.contains('drawer-open');
  stage.setPlaybackVisible(diagramVisible && state.view === 'learn' &&
    $('#search-modal').hidden && !drawerCoversDiagram);
}
drawerMode.addEventListener('change', syncPlaybackVisibility);
const diagramObserver = new IntersectionObserver(entries => {
  const entry = entries.at(-1);
  diagramVisible = entry.isIntersecting && entry.intersectionRatio >= 0.5;
  syncPlaybackVisibility();
}, { threshold: 0.5 });
diagramObserver.observe(stage.svg);
document.addEventListener('visibilitychange', () => stage.setTabVisible(!document.hidden));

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
  $('#tree').innerHTML = CHAPTERS.map((ch, index) => {
    const partStart = index === 0 || ch.part.number !== CHAPTERS[index - 1].part.number;
    const l = ch.lessonObjs[0];
    const reached = done[l.id] ?? -1;
    const itemsDone = ch.items.filter(([, st]) => reached >= st).length;
    const open = state.open[ch.id];
    const here = state.lesson?.id === l.id;
    return `
      ${partStart ? `<h2 class="course-part">Part ${ch.part.number} · ${esc(ch.part.name)}</h2>` : ''}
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
            <li><a href="#/${l.id}/${st + 1}" class="lesson-link ${here && state.step === st ? 'is-active' : ''} ${reached >= st ? 'is-done' : ''} ${l.outline ? 'is-stub' : ''}">
              ${icon(reached >= st ? 'check' : 'file', 14)}<span>${esc(label)}</span></a></li>`).join('')}
          <li><a href="#/${l.id}/${l.steps.length}" class="lesson-link ${here && state.step === l.steps.length - 1 ? 'is-active' : ''}">
            ${icon(isDone(l) ? 'check' : 'book', 14)}<span>Recap</span></a></li>
        </ul>
      </div>`;
  }).join('');
  const total = LESSONS.filter(isDone).length;
  $('#progress-count').textContent = `${total} / ${LESSONS.length}`;
  $('#tree .chapter.is-here')?.scrollIntoView({ block: 'nearest' });
}

$('#tree').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-chapter]');
  const link = e.target.closest('.lesson-link');
  if (btn) {
    const id = btn.dataset.chapter;
    state.open[id] = !state.open[id];
    store.set('open', state.open);
    renderTree();
  } else if (link && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
    e.preventDefault();
    closeDrawer();
    navigate(link.dataset.hash || link.hash);
  }
});

$('#progress-box').onclick = () => {
  if (confirm('Reset your course progress?')) {
    progress.reset();
    renderTree();
    renderStep();
  }
};

const closeDrawer = () => {
  document.body.classList.remove('drawer-open');
  syncPlaybackVisibility();
};
$('#menu-btn').onclick = () => {
  document.body.classList.toggle('drawer-open');
  syncPlaybackVisibility();
};
$('#scrim').onclick = closeDrawer;

// ---------------------------------------------------------------- lesson

function openLesson(lesson, step) {
  const changed = state.lesson !== lesson;
  state.lesson = lesson;
  state.step = Math.max(0, Math.min(step, lesson.steps.length - 1));
  if (changed) {
    state.open[lesson.chapter.id] = true;
    $('#stage-card').classList.toggle('stage--landscape', lesson.diagram === 'landscape');
    const interactive = Boolean(lesson.interactiveDiagram);
    $('#stage-card').classList.toggle('stage--interactive', interactive);
    const transport = $('#stage-transport');
    const workflow = ['github-actions', 'gitlab-ci', 'other-ci-tools'].includes(lesson.id);
    const workflowTools = $('#stage-workflow-tools');
    const controls = $('.stage__controls');
    transport.hidden = !interactive;
    workflowTools.hidden = !workflow;
    $('#diagram-seek').hidden = !workflow;
    $('#diagram-progress').hidden = workflow;
    $('#diagram-zoom').hidden = !interactive;
    (interactive ? transport : $('.stage__top')).append(controls);
    controls.append($('#full-btn'));
    if (workflow) workflowTools.append($('#diagram-zoom'), $('#full-btn'));
    else if (interactive) transport.append($('#diagram-zoom'));
    stage.load(lesson);
    renderLessonHead();
  }
  renderStep();
  renderTree();
}

function renderLessonHead() {
  const l = state.lesson;
  const breadcrumb = l.archived ? 'Archived lesson' : `Part ${l.chapter.part.number} · ${l.chapter.part.name}`;
  $('#crumbs').innerHTML = `<span>${esc(breadcrumb)}</span>${l.archived ? '' : `<span class="sep">/</span><span>Topic ${l.topic} of ${LESSONS.length}</span>`}`;
  $('#lesson-title').textContent = l.title;
  $('#lesson-sub').textContent = l.subtitle;
  $('#badges').innerHTML = `
    <span class="badge badge--orange">${icon('clock', 13)} ${l.minutes} min</span>
    <span class="badge badge--green">${icon('bars', 13)} ${l.level}</span>
    <span class="badge badge--violet">${icon('list', 13)} ${l.steps.length} steps</span>`;
  $('#legend').innerHTML = l.legend.map((g) => `<span class="legend__item"><i class="dot dot--${g.kind}"></i>${esc(g.label)}</span>`).join('');
  document.title = `${l.title} — Learn CI/CD`;
}

function renderStep() {
  const l = state.lesson;
  if (!l) return;
  const i = state.step;
  const s = resolveStep(l, i);
  $('#stage-card').classList.toggle('stage--story', Boolean(s.commandGuide));
  $('#stage-node-list').hidden = ![s, ...(s.reveal ?? [])].some(({ show }) => show.length >= 4);
  $('#learn-practice').href = labAddress(null, { topic: l.id, step: i + 1 });
  $('#learn-practice').hidden = !practiceIds.has(l.id);
  progress.mark(l.id, i);
  $('#overview-illustration').hidden = true;

  const terminalLines = Math.max(0, ...[s, ...(s.reveal ?? [])].map((frame) =>
    frame.panels?.find((panel) => panel.term)?.lines.length ?? 0));
  $('#term-card').style.setProperty('--terminal-lines', terminalLines);
  const beats = $('#beat-controls');
  beats.hidden = !s.reveal?.length || !s.beatLabels?.length;
  beats.innerHTML = beats.hidden ? '' : s.beatLabels.map((label, index) =>
    `<button type="button" class="beat-chip" data-beat="${index}"><span>${index + 1}</span> ${esc(label)}</button>`).join('');
  closeNodeDetails();
  stage.show(s, { instant: true });

  // guide
  const n = l.steps.length;
  $('#g-step').textContent = `Step ${i + 1} / ${n}`;
  const tag = $('#g-tag');
  tag.className = `tag tag--${s.tag}`;
  tag.textContent = TAGS[s.tag] || s.tag;
  $('#g-title').textContent = s.title;
  let body = s.body.map((p) => `<p>${p}</p>`).join('');
  if (s.comparison) {
    const { columns, rows } = s.comparison;
    body += `<div class="tool-comparison" tabindex="0" role="region" aria-label="Tool comparison">
      <table><caption>CI/CD tools at a glance</caption>
      <thead><tr>${columns.map(column => `<th scope="col">${esc(column)}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(([tool, ...cells]) => `<tr><th scope="row">${esc(tool)}</th>${cells.map((cell, index) =>
        `<td><span class="tool-comparison__field" aria-hidden="true">${esc(columns[index + 1])}</span>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table></div>`;
  }
  if (s.callout) {
    const c = CALLOUTS[s.callout.type] || CALLOUTS.key;
    body += `<div class="callout callout--${s.callout.type}"><span class="callout__icon">${icon(c.icon, 15)}</span><div><span class="eyebrow">${c.label}</span><p>${s.callout.text}</p></div></div>`;
  }
  if (s.changes?.length) {
    body += `<span class="eyebrow changes__title">What changed</span><ul class="changes">${s.changes.map((c) => `<li><b class="op op--${{ '+': 'add', '-': 'rem', '~': 'mod', '!': 'rem', '=': 'add' }[c.op] || 'mod'}">${esc(c.op)}</b>${esc(c.text)}</li>`).join('')}</ul>`;
  }
  if (s.commandGuide) {
    body += `<details class="command-guide" open><summary>Command walkthrough</summary><dl>${Object.entries(s.commandGuide).map(([command, detail]) =>
      `<dt><code>${esc(command)}</code></dt><dd>${esc(detail)}</dd>`).join('')}</dl></details>`;
  }
  if (s.nodeYaml) {
    const definitions = new Map(Object.values(s.nodeYaml).map(({ key, explanation }) => [key, explanation]));
    for (const [key, detail] of Object.entries(s.configGuide ?? {})) definitions.set(key, detail);
    if (definitions.size) {
      body += `<details class="command-guide"><summary>YAML walkthrough</summary><dl>${[...definitions].map(([key, detail]) =>
        `<dt><code>${esc(key)}</code></dt><dd>${esc(detail)}</dd>`).join('')}</dl></details>`;
    }
  }
  const bodyEl = $('#g-body');
  bodyEl.innerHTML = body;
  bodyEl.classList.remove('fade-in');
  void bodyEl.offsetWidth;
  bodyEl.classList.add('fade-in');

  const atEnd = i === n - 1;
  const nextLesson = nextLessonAfter(l);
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

stage.onBeat = (index, total, s) => {
  const { nodes } = state.lesson;
  if (stage.interactive) {
    closeNodeDetails();
    stage.highlightNode(stage.svg.contains(document.activeElement) ? document.activeElement.dataset.id : undefined);
    $('#previous-beat').disabled = index === 0;
    $('#next-beat').disabled = index === total - 1;
    $('#diagram-progress').max = total;
    $('#diagram-progress').value = index + 1;
    $('#diagram-progress-text').textContent = `${index + 1} / ${total}`;
    const seek = $('#diagram-seek');
    seek.max = total;
    seek.value = index + 1;
    seek.setAttribute('aria-valuetext', `Beat ${index + 1} of ${total}`);
  }
  const visible = (s.show ?? []).map((id) => s.labels?.[id] ?? nodes[id]?.label ?? id);
  $('#stage-svg').setAttribute('aria-label', visible.length ? `Diagram showing ${visible.join(', ')}` : 'Lesson diagram');
  if (!$('#stage-node-list').hidden) {
    $('#stage-node-names').innerHTML = visible.filter(Boolean).map((name) => `<li>${esc(name)}</li>`).join('');
  }
  const caption = $('#stage-caption');
  caption.hidden = total < 2 || !s.caption;
  caption.innerHTML = caption.hidden ? '' : s.caption;
  for (const chip of $('#beat-controls').children) {
    if (+chip.dataset.beat === index) chip.setAttribute('aria-current', 'step');
    else chip.removeAttribute('aria-current');
  }

  // Keep the transcript outside the SVG so it stays readable at any zoom.
  const tp = (s.panels || []).find((p) => p.term);
  const tc = $('#term-card');
  const hasDrawer = Boolean(tp);
  transcriptToggle.hidden = !hasDrawer;
  transcriptToggle.setAttribute('aria-expanded', String(hasDrawer && transcriptOpen));
  tc.hidden = !tp || (hasDrawer && !transcriptOpen);
  tc.innerHTML = tp
    ? '<div class="term-card__bar"><i></i><i></i><i></i><span>' + esc(tp.title || 'bash') + '</span></div><pre class="term-card__body">' +
      tp.lines.map((l, line) => tp.highlights?.includes(line) ? `<mark class="term-card__highlight">${esc(l)}</mark>`
        : l.startsWith('$ ') ? '<span class="tp">$ </span><b>' + esc(l.slice(2)) + '</b>'
        : l.startsWith('# ') ? '<span class="tc">' + esc(l) + '</span>'
        : l.startsWith('! ') ? '<span class="te">' + esc(l.slice(2)) + '</span>'
        : esc(l)).join('\n') + '</pre>'
    : '';

  // metrics row
  $('#metrics').innerHTML = state.lesson.metrics.map((m) => {
    const raw = s.metrics[m.id];
    const v = raw == null ? { v: '—' } : typeof raw === 'object' ? raw : { v: raw };
    return `<div data-metric="${m.id}" class="metric ${v.tone ? 'metric--' + v.tone : ''}"><span class="metric__label">${icon(m.icon, 11)} ${esc(m.label)}</span><span class="metric__value">${esc(v.v)}</span></div>`;
  }).join('');
};

$('#beat-controls').addEventListener('click', (event) => {
  const chip = event.target.closest('[data-beat]');
  if (chip) stage.seek(+chip.dataset.beat);
});

function go(delta) {
  const l = state.lesson;
  if (!l) return;
  const target = state.step + delta;
  if (target >= l.steps.length) {
    const next = nextLessonAfter(l);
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
  if (b) navigate(`#/${state.lesson.id}/${+b.dataset.step + 1}`);
});

function renderPlayButton() {
  const paused = stage.paused;
  const label = stage.finished ? 'Replay' : paused ? 'Play' : 'Pause';
  $('#replay-btn').hidden = stage.finished;
  $('#pause-btn').setAttribute('aria-pressed', String(paused));
  $('#pause-btn').innerHTML = `${icon(label.toLowerCase(), 14)}<span>${label}</span>`;
}

function togglePlayback() {
  stage.setPaused(!stage.paused);
}

function closeNodeDetails(restoreFocus = false) {
  const card = $('#diagram-node-card');
  if (card.hidden) return false;
  const node = stage.nodeEls[stage.selectedNode]?.g;
  stage.selectedNode = undefined;
  card.hidden = true;
  stage.highlightNode();
  if (restoreFocus && node?.hasAttribute('tabindex')) node.focus();
  return true;
}

stage.onInspect = id => {
  stage.setPaused(true);
  const node = stage.nodeEls[id];
  const frame = stage.frames[stage.beat];
  const { commandGuide, nodeYaml } = state.lesson.steps[state.step];
  const yaml = nodeYaml?.[id];
  const command = relatedCommand(stage.frames, stage.beat, id, commandGuide);
  const tag = frame.badges?.[id] ?? frame.tags?.[id];
  stage.selectedNode = id;
  stage.highlightNode(id);
  $('#diagram-node-title').textContent = frame.labels?.[id] ?? node.n.label;
  $('#diagram-node-role').textContent = tag?.text ?? '';
  $('#diagram-node-note').textContent = state.lesson.nodeNotes[id];
  $('#diagram-node-command').textContent = yaml?.key ?? command ?? '';
  $('#diagram-node-guide').textContent = yaml?.explanation ?? commandGuide[command] ?? '';
  $('#diagram-node-card').hidden = false;
  $('#diagram-node-close').focus();
};

stage.onPlaybackChange = renderPlayButton;
renderPlayButton();
$('#pause-btn').onclick = togglePlayback;
$('#diagram-seek').oninput = event => stage.seek(Number(event.target.value) - 1);
$('#previous-beat').onclick = () => stage.moveBeat(-1);
$('#next-beat').onclick = () => stage.moveBeat(1);
$('#diagram-speed').onchange = event => stage.setSpeed(+event.target.value);
$('#zoom-in').onclick = () => stage.zoom(1.25);
$('#zoom-out').onclick = () => stage.zoom(0.8);
$('#zoom-fit').onclick = () => stage.fitScene();
$('#diagram-node-close').onclick = () => closeNodeDetails(true);
$('#replay-btn').onclick = () => stage.replay();
$('#full-btn').onclick = () => {
  const card = $('#stage-card');
  if (document.fullscreenElement) document.exitFullscreen();
  else card.requestFullscreen?.();
};

// ---------------------------------------------------------------- other views

const VIEWS = ['play', 'cheats'];

const classroom = createClassroomView('cicd', () => $('#menu-btn').click());

function renderOther(view) {
  const box = $('#other-view');
  if (view === 'classroom') { void classroom.render(box); return; }
  if (view === 'practice') { renderCoursePractice(box, practiceRoute(__route.hash)); return; }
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
  document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('is-active', t.dataset.view === view));
  const learn = view === 'learn';
  document.body.classList.toggle('view-other', !learn);
  document.body.classList.toggle('view-practice', view === 'practice');
  $('#learn-view').hidden = !learn;
  $('#guide').hidden = !learn;
  $('#other-view').hidden = learn;
  syncPlaybackVisibility();
  if (!learn) renderOther(view);
}

connectCourseNavigation();

document.querySelector('.tabs').addEventListener('click', (e) => {
  const t = e.target.closest('.tab[data-view]');
  if (!t) return;
  if (t.dataset.view === 'learn') navigate(state.lesson ? `#/${state.lesson.id}/${state.step + 1}` : '#/');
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
  syncPlaybackVisibility();
  $('#search-input').value = '';
  runSearch();
  $('#search-input').focus();
}
const closeSearch = () => {
  $('#search-modal').hidden = true;
  syncPlaybackVisibility();
};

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
  navigate(`#/${r.lesson.id}/${r.step + 1}`);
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
  if (e.key === 'Escape') { if (closeNodeDetails(true)) return; closeSearch(); closeDrawer(); return; }
  if (!$('#search-modal').hidden || e.target.matches('input, textarea, select') || state.view !== 'learn') return;
  if (e.key === 'ArrowRight') go(1);
  else if (e.key === 'ArrowLeft') go(-1);
  else if (e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey) stage.replay();
  else if (e.key === ' ' && !e.target.closest('button, a, summary, [contenteditable]')) { e.preventDefault(); togglePlayback(); }
  else if (stage.interactive && !e.ctrlKey && !e.metaKey && !e.altKey) {
    const action = { ',': () => stage.moveBeat(-1), '.': () => stage.moveBeat(1),
      '+': () => stage.zoom(1.25), '-': () => stage.zoom(0.8), '0': () => stage.fitScene() }[e.key];
    if (action) { e.preventDefault(); action(); }
  }
});

// ---------------------------------------------------------------- routing: #/lesson-id/step

function navigate(hash) {
  if (__route.hash === hash) route();
  else __route.hash = hash;
}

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
  const lesson = (m && lessonById(m[1])) || lessonById(store.get('last', LESSONS[0].id)) || LESSONS[0];
  const step = m && m[2] ? +m[2] - 1 : 0;
  setView('learn');
  store.set('last', lesson.id);
  openLesson(lesson, step);
}
window.addEventListener('hashchange', route);
route();

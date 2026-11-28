import './styles.css';
import { icon } from './icons.js';
import { store, progress } from './store.js';
import { CHAPTERS, LESSONS, lessonById, resolveStep } from './course.js';
import { Stage } from './stage.js';
import { createPractice } from '../../shared/practice/shell.js';
import { labAddress, practiceHome, practiceRoute } from '../../shared/practice/model.js';
import { data, legacy } from './practice/data.js';
import { hasStepPractice, isLateCourseSection } from './lesson-practice-links.js';
import { theoryRouteFor } from './theory-map.js';
import { renderPlayground, stopPlayground } from './playground.js';

const renderCoursePractice = createPractice({ title: 'Linux', topics: LESSONS, store, data, legacy, playground: '#/play' });
const legacyTopics = new Set(LESSONS.map(({ id }) => id));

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
      <span>Learn <mark>Linux</mark></span>
    </a>
    <nav class="tabs" aria-label="Sections">
      <button class="tab" data-view="learn">${icon('book', 15)}<span>Learn</span></button>
      <button class="tab" data-view="practice">${icon('cog', 15)}<span>Practice</span></button>
      <button class="tab" data-view="play">${icon('terminal', 15)}<span>Playground</span></button>
      <button class="tab" data-view="cheats">${icon('grid', 15)}<span>Cheatsheets</span></button>
    </nav>
    <div class="topbar__right">
      <button class="search-trigger" id="search-open" aria-label="Search the course">
        ${icon('search', 15)}<span>Search topics &amp; commands…</span><kbd>Ctrl K</kbd>
      </button>
      <button class="icon-btn search-icon" id="search-open-2" aria-label="Search the course">${icon('search', 17)}</button>
      <a class="icon-btn" href="../#/devops" title="All DevOps courses" aria-label="All courses">${icon('grid', 17)}</a>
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
      <nav class="tree" id="tree"></nav>
      <button class="progress-box" id="progress-box">
        <span>Progress</span><span id="progress-count"></span>${icon('chevron', 14)}
      </button>
    </aside>

    <main class="main main--canvas" id="learn-view">
      <section class="lesson-head">
        <div class="lesson-head__text">
          <div class="crumbs" id="crumbs"></div>
          <h1 id="lesson-title"></h1>
          <p class="subtitle" id="lesson-sub"></p>
        </div>
        <div class="badges" id="badges"></div>
      </section>

      <div class="lesson-scene" id="lesson-scene">
        <section class="card stage" id="stage-card">
          <div class="stage__top">
            <div class="metrics" id="metrics"></div>
            <div class="stage__controls">
              <button class="btn btn--sm" id="replay-btn">${icon('replay', 14)}<span>Replay</span></button>
              <button class="btn btn--sm" id="pause-btn"></button>
              <button class="btn btn--sm btn--icon" id="full-btn" aria-label="Show the diagram and terminal full screen">${icon('maximize', 14)}</button>
            </div>
          </div>
          <div class="stage__caption">
            <div class="beat-controls" id="beat-controls" role="group" aria-label="Play animation from a beat" hidden></div>
            <div class="beat" id="beat" hidden aria-live="polite"><span class="beat__dots" id="beat-dots"></span><span class="beat__text" id="beat-text"></span></div>
          </div>
          <svg class="stage__svg" id="stage-svg" role="img" aria-label="Animated system diagram"></svg>
          <output id="stage-node-detail" class="stage-node-detail" aria-live="polite" hidden></output>
          <div class="legend" id="legend"></div>
        </section>
        <section class="term-card" id="term-card" aria-label="Lesson terminal">
          <div class="term-card__bar"><span>Lesson terminal</span><span id="term-shell"></span></div>
          <pre class="term-card__body" id="term-transcript" tabindex="0" aria-label="Command transcript"></pre>
        </section>
      </div>

      <aside class="lesson-side" aria-label="Lesson progress and notes">
        <section class="card stepper" aria-label="In this lesson">
          <div class="stepper__head"><span class="eyebrow">In this lesson</span><span class="muted small" id="step-count"></span></div>
          <ol class="stepper__list" id="stepper"></ol>
          <div class="stepper__foot">
            <p class="stepper__current" id="step-name"></p>
            <label class="reader-switch">
              <input id="reader-switch" type="checkbox" role="switch" aria-controls="term-card guide" checked>
              Terminal &amp; notes
            </label>
          </div>
        </section>

        <div class="guide" id="guide">
          <section class="card guide__card">
            <div class="guide__top"><span class="tag" id="g-tag"></span></div>
            <h2 id="g-title"></h2>
            <div class="guide__body" tabindex="0" aria-labelledby="g-title">
              <div id="g-body"></div>
              <figure class="guide__overview-art" id="overview-illustration" hidden>
                <img src="./illustrations/linux-terminal-overview.png" alt="Isometric laptop showing a Linux terminal" />
                <figcaption>Start here: this is the computer where your commands begin.</figcaption>
              </figure>
            </div>
            <div class="guide__nav">
              <button class="btn" id="back-btn">${icon('left', 15)}<span>Back</span></button>
              <button class="btn btn--primary" id="next-btn"></button>
            </div>
            <div class="hints">${icon('keyboard', 13)} <kbd>←</kbd><kbd>→</kbd> step · <kbd>R</kbd> replay · <kbd>Space</kbd> pause</div>
          </section>
          <details class="card learn-card" id="learn-checklist">
            <summary class="eyebrow">You’ll learn</summary>
            <ul class="checklist" id="learn-list"></ul>
            <a class="btn btn--sm learn-practice" id="learn-practice" href="#/practice">Practice this step</a>
            <a class="btn btn--sm learn-practice" id="learn-theory" href="#/practice/theory" hidden>Read theory</a>
          </details>
        </div>
      </aside>
    </main>

    <main class="main other-view" id="other-view" hidden></main>
  </div>

  <div class="mobile-nav" id="mobile-nav">
    <button class="btn" id="m-back">${icon('left', 15)}<span>Back</span></button>
    <button class="btn btn--primary" id="m-next"></button>
  </div>
</div>

<div class="modal" id="search-modal" hidden>
  <div class="modal__panel" role="dialog" aria-label="Search">
    <div class="modal__search">${icon('search', 17)}<input id="search-input" placeholder="Search topics & commands…" autocomplete="off" /><kbd>Esc</kbd></div>
    <ul class="results" id="search-results"></ul>
  </div>
</div>`;

const stage = new Stage($('#stage-svg'));
const beatControls = $('#beat-controls');
const nodeDetail = $('#stage-node-detail');
const stageSvg = $('#stage-svg');
function showNodeDetail(event) {
  if (!stage.currentStep?.nodeDetails) return;
  const node = event.target.closest('.node[role="button"][tabindex="0"]');
  if (!node) return;
  if (event.type === 'keydown') {
    if (event.key === 'Escape') { nodeDetail.hidden = true; return; }
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
  }
  const detail = node.getAttribute('aria-label');
  const alreadyOpen = !nodeDetail.hidden && nodeDetail.textContent === detail;
  nodeDetail.textContent = detail;
  nodeDetail.hidden = alreadyOpen;
}
stageSvg.addEventListener('click', showNodeDetail);
stageSvg.addEventListener('keydown', showNodeDetail);
// The caption follows the animation beat by beat (only for steps that
// tell a story in beats — a step with a single static scene shows no caption)
stage.onBeat = (index, total, caption) => {
  nodeDetail.hidden = true;
  const step = stage.currentStep;
  const frame = stage.activeFrame;
  renderMetrics(step.metricDefinitions ?? state.lesson.metrics, { ...step.metrics, ...frame?.metrics });
  renderTranscript(frame?.panels ?? step.panels, frame?.listingMotion, frame?.listingSizes);
  const box = $('#beat');
  box.hidden = !caption;
  if (!caption) return;
  if (!beatControls.hidden) {
    for (const [i, button] of Array.from(beatControls.children).entries()) {
      if (i === index) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
      button.classList.toggle('is-past', i < index);
    }
    const active = beatControls.children[index];
    if (active) beatControls.scrollLeft = active.offsetLeft - (beatControls.clientWidth - active.offsetWidth) / 2;
  }
  $('#beat-dots').innerHTML = total > 1 ? Array.from({ length: total }, (_, k) => `<i class="${k < index ? 'is-past' : k === index ? 'is-on' : ''}"></i>`).join('') : '';
  const t = $('#beat-text');
  t.innerHTML = caption; // authored lesson content (may contain <code>/<b>)
  t.classList.remove('beat__text--in');
  void t.offsetWidth;
  t.classList.add('beat__text--in');
};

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
  // one folder per section; inside: Overview + the section's "what you learn" items,
  // each linking to the step that covers it
  $('#tree').innerHTML = CHAPTERS.map((ch) => {
    const l = ch.lessonObjs[0];
    const reached = done[l.id] ?? -1;
    const subtopics = ch.items.filter(([label]) => label !== 'Recap');
    const itemsDone = subtopics.filter(([, st]) => reached >= st).length;
    const open = state.open[ch.id];
    const here = state.lesson?.id === l.id;
    return `
      <div class="chapter ${open ? 'is-open' : ''} ${here ? 'is-here' : ''}">
        <button class="chapter__btn" data-chapter="${ch.id}" aria-expanded="${!!open}">
          ${icon('chevron', 14, 'chev')}
          <span class="folder" style="--folder:${ch.color}">${icon('folder', 17)}</span>
          <span class="chapter__name">${ch.number}. ${esc(ch.title)}</span>
          <span class="chapter__count">${isDone(l) ? icon('check', 12) : `${itemsDone}/${subtopics.length}`}</span>
        </button>
        <ul class="chapter__lessons">
          <li><a href="#/${l.id}/1" class="lesson-link ${here && state.step === 0 ? 'is-active' : ''} ${l.outline ? 'is-stub' : ''}">${icon('book', 14)}<span>Overview</span></a></li>
          ${ch.items.map(([label, st]) => `
            <li><a href="#/${l.id}/${st + 1}" class="lesson-link ${here && state.step === st ? 'is-active' : ''} ${reached >= st ? 'is-done' : ''} ${l.outline ? 'is-stub' : ''}">
              ${icon(reached >= st ? 'check' : 'file', 14)}<span>${esc(label)}</span></a></li>`).join('')}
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
  const nextStep = Math.max(0, Math.min(step, lesson.steps.length - 1));
  if (changed || nextStep !== state.step) $('#layout').scrollTop = 0;
  state.lesson = lesson;
  state.step = nextStep;
  if (changed) {
    state.open[lesson.chapter.id] = true;
    stage.load(lesson);
    renderLessonHead();
  }
  renderStep();
  renderTree();
}

function renderLessonHead() {
  const l = state.lesson;
  $('#stage-card').classList.toggle('stage--landscape', l.diagram === 'landscape');
  $('#stage-card').dataset.lesson = l.id;
  $('#crumbs').innerHTML = `<span>${l.chapter.number}. ${esc(l.chapter.title)}</span><span class="sep">/</span><span>Section ${l.topic} of ${LESSONS.length}</span>`;
  $('#lesson-sub').textContent = l.subtitle;
  $('#badges').innerHTML = `
    <span class="badge badge--orange">${icon('clock', 13)} ${l.minutes} min</span>
    <span class="badge badge--green">${icon('bars', 13)} ${l.level}</span>
    <span class="badge badge--violet">${icon('list', 13)} ${l.steps.length} steps</span>`;
  $('#legend').innerHTML = l.legend.map((g) => `<span class="legend__item"><i class="dot dot--${g.kind}"></i>${esc(g.label)}</span>`).join('');
}

function renderMetrics(definitions, metrics) {
  $('#metrics').innerHTML = definitions.map((m) => {
    const raw = metrics[m.id];
    const v = raw == null ? { v: '—' } : typeof raw === 'object' ? raw : { v: raw };
    return `<div class="metric ${v.tone ? 'metric--' + v.tone : ''}" data-metric="${esc(m.id)}"><span class="metric__label">${icon(m.icon, 11)} ${esc(m.label)}</span><span class="metric__value" title="${esc(v.v)}">${esc(v.v)}</span></div>`;
  }).join('');
}

// Keep the transcript text intact while revealing the output fields in order.
function listingOutput(line, motion, row, sizes) {
  const columns = (motion === 'columns' || motion === 'sizes') && /^[d-][rwx-]{9} /.test(line);
  const entryNames = motion === 'entries' || motion === 'hidden';
  if (!columns && !entryNames && motion !== 'path') return undefined;
  const parts = motion === 'path' ? [line] : line.split(/( +)/);
  const fields = ['Permissions', 'Links', 'Owner', 'Group', 'Size', 'Modified', 'Modified', 'Modified', 'Name'];
  return parts.map((part, i) => {
    if (i % 2) return esc(part);
    const field = i / 2;
    const size = motion === 'sizes' && field === 4;
    const hidden = motion === 'hidden' && part.startsWith('.') && part.length > 2;
    const useDelay = motion === 'hidden' ? (hidden ? 400 : 0) : row * 190 + field * (entryNames ? 300 : 65);
    const title = columns && fields[field] ? ` title="${fields[field]}"` : '';
    const previous = size && sizes?.[parts.at(-1)];
    const value = previous ? `<span class="listing-size"><span class="listing-size__old" aria-hidden="true" data-previous="${esc(previous)}"></span><span class="listing-size__new">${esc(part)}</span></span>` : esc(part);
    return `<span class="listing-field${size || hidden || motion === 'path' ? ' listing-field--focus' : ''}"${title} style="--listing-delay:${useDelay}ms">${value}</span>`;
  }).join('');
}

let transcriptLines = [];
function renderTranscript(panels, listingMotion, listingSizes) {
  const tp = panels?.find((p) => p.term);
  const lines = tp?.lines ?? [];
  const terminalTitle = tp?.title || 'bash';
  $('#term-shell').textContent = !lines.length ? '' : state.lesson?.id === 'basics'
    ? terminalTitle + ' · Example output' : terminalTitle;
  const transcript = $('#term-transcript');
  transcript.classList.toggle('has-listing-motion', Boolean(listingMotion));
  if (!lines.length) {
    transcript.innerHTML = '<span class="tc">This beat has no command to run.</span>';
    transcriptLines = [];
    return;
  }
  let unchanged = 0;
  while (unchanged < lines.length && lines[unchanged] === transcriptLines[unchanged]) unchanged++;
  if (!listingMotion && unchanged === lines.length && unchanged === transcriptLines.length) return;

  const prompt = lines.findLastIndex(line => line === '$' || line.startsWith('$ '));
  transcript.innerHTML = lines.map((line, index) => {
    const command = line.startsWith('$ ');
    const listing = listingMotion && index > prompt ? listingOutput(line, listingMotion, index - prompt - 1, listingSizes) : undefined;
    const content = listing ?? (command ? '<span class="tp">$ </span><b>' + esc(line.slice(2)) + '</b>'
      : line === '$' ? '<span class="tp">$</span>'
      : line.startsWith('# ') ? '<span class="tc">' + esc(line) + '</span>'
      : line.startsWith('! ') ? '<span class="te">' + esc(line.slice(2)) + '</span>'
      : esc(line));
    const printing = index >= unchanged;
    const delay = printing ? ` style="--print-delay:${(index - unchanged) * 75}ms"` : '';
    return `<span class="term-line${index === prompt ? ' has-caret' : ''}${printing ? ' is-printing' : ''}"${delay}>${content}</span>`;
  }).join('\n');
  transcript.scrollTop = 0;
  transcriptLines = lines;
}

function renderStep() {
  const l = state.lesson;
  if (!l) return;
  const i = state.step;
  const s = resolveStep(l, i);
  const practice = $('#learn-practice');
  practice.href = labAddress(null, { topic: l.id, step: i + 1 });
  practice.hidden = isLateCourseSection(l.id);
  if (practice.hidden) {
    hasStepPractice(l.id, i + 1).then(matches => {
      if (state.lesson === l && state.step === i) practice.hidden = !matches;
    }).catch(() => {});
  }
  const route = theoryRouteFor(l.id, s);
  const theory = $('#learn-theory');
  theory.hidden = !route;
  if (route) theory.href = route;
  const labels = s.beatLabels ?? [];
  const hasBeatControls = labels.length > 0;
  $('#stage-card').classList.toggle('stage--story', hasBeatControls);
  $('#lesson-title').textContent = hasBeatControls ? s.title : l.title;
  document.title = hasBeatControls ? `${s.title} — ${l.title}` : `${l.title} — Learn Linux`;
  beatControls.hidden = !hasBeatControls;
  beatControls.innerHTML = labels.map((label, index) => `<button type="button" data-beat="${index}">${esc(label)}</button>`).join('');
  $('#beat-dots').hidden = hasBeatControls;
  progress.mark(l.id, i);
  $('#overview-illustration').hidden = !(l.id==='basics'&&i===0);
  stage.show(s);

  // guide
  const n = l.steps.length;
  const tag = $('#g-tag');
  tag.className = `tag tag--${s.tag}`;
  tag.textContent = TAGS[s.tag] || s.tag;
  $('#g-title').textContent = hasBeatControls ? 'Lesson notes' : s.title;
  let body = s.body.map((p) => `<p>${p}</p>`).join('');
  if (s.callout) {
    const c = CALLOUTS[s.callout.type] || CALLOUTS.key;
    body += `<div class="callout callout--${s.callout.type}"><span class="callout__icon">${icon(c.icon, 15)}</span><div><span class="eyebrow">${c.label}</span><div class="callout__text">${s.callout.text}</div></div></div>`;
  }
  if (s.changes?.length) {
    body += `<span class="eyebrow changes__title">What changed</span><ul class="changes">${s.changes.map((c) => `<li><b class="op op--${{ '+': 'add', '-': 'rem', '~': 'mod', '!': 'rem', '=': 'add' }[c.op] || 'mod'}">${esc(c.op)}</b>${esc(c.text)}</li>`).join('')}</ul>`;
  }
  if (s.commandGuide) {
    body += `<details class="command-guide" open><summary>Command walkthrough</summary><dl>${Object.entries(s.commandGuide).map(([command, detail]) =>
      `<dt><code>${esc(command)}</code></dt><dd>${esc(detail)}</dd>`).join('')}</dl></details>`;
  }
  const bodyEl = $('#g-body');
  bodyEl.innerHTML = body;
  bodyEl.parentElement.scrollTop = 0;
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
  $('#step-name').textContent = s.short;
  const list = $('#stepper');
  const keepStepFocus = list.contains(document.activeElement);
  list.innerHTML = l.steps.map((st, k) => `
    <li class="${k < i ? 'is-past' : ''} ${k === i ? 'is-current' : ''} ${k <= reached ? 'is-seen' : ''}">
      <button type="button" data-step="${k}" aria-label="Step ${k + 1}, ${esc(st.short)}" title="${esc(st.short)}"${k === i ? ' aria-current="step"' : ''}><span class="num">${k + 1}</span></button>
    </li>`).join('');
  const current = list.querySelector('.is-current');
  list.scrollLeft = current.offsetLeft - (list.clientWidth - current.offsetWidth) / 2;
  if (keepStepFocus) $('button', current).focus({ preventScroll: true });

  // checklist
  $('#learn-list').innerHTML = l.learn.map((it) => `<li class="${reached >= it.at ? 'is-checked' : ''}"><span class="box">${icon('check', 11)}</span>${esc(it.text)}</li>`).join('');
}

function go(delta) {
  const l = state.lesson;
  if (!l) return;
  const target = state.step + delta;
  if (target >= l.steps.length) {
    const next = LESSONS[LESSONS.indexOf(l) + 1];
    if (next) location.hash = `#/${next.id}/1`;
    return;
  }
  if (target < 0) return;
  location.hash = `#/${l.id}/${target + 1}`;
}

$('#next-btn').onclick = $('#m-next').onclick = () => go(1);
$('#back-btn').onclick = $('#m-back').onclick = () => go(-1);
$('#stepper').addEventListener('click', (e) => {
  const b = e.target.closest('[data-step]');
  if (b) location.hash = `#/${state.lesson.id}/${+b.dataset.step + 1}`;
});

function setPaused(p) {
  state.paused = p;
  stage.setPaused(p);
  $('#pause-btn').innerHTML = p ? `${icon('play', 14)}<span>Play</span>` : `${icon('pause', 14)}<span>Pause</span>`;
}
setPaused(false);
$('#pause-btn').onclick = () => setPaused(!state.paused);
$('#replay-btn').onclick = () => { stage.replay(); setPaused(false); };
beatControls.addEventListener('click', event => {
  const button = event.target.closest('[data-beat]');
  if (!button) return;
  stage.replay(Number(button.dataset.beat));
  setPaused(false);
});
$('#full-btn').onclick = () => {
  const card = $('#lesson-scene');
  if (document.fullscreenElement) document.exitFullscreen();
  else card.requestFullscreen?.();
};
$('#reader-switch').onchange = (event) => {
  $('#learn-view').classList.toggle('main--diagram-only', !event.currentTarget.checked);
};

// ---------------------------------------------------------------- other views

const VIEWS = ['practice', 'play', 'cheats'];

// [title, lesson to link, rows]
const CHEATS = [
  ['Navigation & files', 'commands', [
    ['pwd', 'print working directory'], ['ls -lah', 'list all, long, human sizes'], ['cd - / cd ~', 'previous dir / home'],
    ['mkdir -p a/b/c', 'make nested directories'], ['cp -r src dst', 'copy a directory'], ['mv old new', 'move or rename'],
    ['rm -i file', 'delete, ask first'], ['find . -name "*.log"', 'search by name'],
  ]],
  ['Viewing text', 'text', [
    ['cat / less file', 'print / page through'], ['head -n 20 / tail -f', 'first lines / follow growth'], ['grep -rn "error" .', 'search recursively with line numbers'],
    ['cut -d: -f1 /etc/passwd', 'pick a field'], ['sort | uniq -c', 'count duplicates'], ["awk '{print $1}'", 'print a column'], ["sed -i 's/a/b/g' f", 'replace in place'],
  ]],
  ['Users & permissions', 'permissions', [
    ['sudo useradd -m -s /bin/bash bob', 'create a user'], ['sudo passwd bob', 'set password'], ['sudo usermod -aG docker bob', 'add to a group'],
    ['id bob / groups bob', 'show ids & groups'], ['chmod 640 file', 'rw- r-- ---'], ['chmod u+x script.sh', 'make executable'],
    ['chown alice:dev file', 'change owner & group'], ['umask 022', 'default: files 644, dirs 755'],
  ]],
  ['Permission numbers', 'permissions', [
    ['r / w / x', '4 / 2 / 1'], ['7', 'rwx'], ['6', 'rw-'], ['5', 'r-x'], ['4', 'r--'], ['755', 'rwxr-xr-x (dirs, scripts)'], ['644', 'rw-r--r-- (files)'], ['600', 'rw------- (private keys)'],
  ]],
  ['Processes & services', 'services', [
    ['ps aux | grep nginx', 'find a process'], ['top / htop', 'live view'], ['kill PID / kill -9 PID', 'ask nicely / force'],
    ['nice -n 10 cmd', 'run at lower priority'], ['jobs, bg, fg', 'shell job control'], ['systemctl status nginx', 'service state'],
    ['systemctl enable --now nginx', 'start + start at boot'], ['journalctl -u nginx -f', 'follow service logs'],
  ]],
  ['Packages', 'packages', [
    ['apt update && apt upgrade', 'Debian / Ubuntu'], ['apt install nginx', 'install'], ['apt remove / purge', 'remove (+config)'],
    ['dnf install nginx', 'Fedora / RHEL'], ['dpkg -l | grep ssl', 'installed .deb packages'], ['rpm -qa | grep ssl', 'installed .rpm packages'],
  ]],
  ['Disks & storage', 'filesystems', [
    ['lsblk', 'block devices tree'], ['blkid', 'UUIDs & fs types'], ['df -h', 'free space per filesystem'], ['du -sh *', 'size of each item'],
    ['mount /dev/sdb1 /data', 'attach a filesystem'], ['/etc/fstab', 'mounts at boot'], ['pvcreate · vgcreate · lvcreate', 'LVM setup'],
    ['lvextend -r -L +10G vg/lv', 'grow LV + filesystem'], ['swapon --show', 'active swap'],
  ]],
  ['Networking & SSH', 'networking', [
    ['ip a / ip r', 'addresses / routes'], ['ping -c 4 host', 'reachability'], ['ss -tulpn', 'listening ports'], ['traceroute host', 'path to host'],
    ['dig example.com', 'DNS lookup'], ['curl -I https://site', 'HTTP headers'], ['ssh-keygen -t ed25519', 'make a key pair'],
    ['ssh-copy-id user@host', 'install your key'], ['scp file user@host:/tmp', 'copy over SSH'],
  ]],
  ['Scheduling & logs', 'scheduling', [
    ['crontab -e', 'edit your cron jobs'], ['*/5 * * * *', 'every 5 minutes'], ['0 2 * * 0', '02:00 every Sunday'], ['at now + 1 hour', 'run once later'],
    ['systemctl list-timers', 'systemd timers'], ['/var/log/syslog, auth.log', 'classic logs'], ['journalctl -p err -b', 'errors since boot'],
  ]],
  ['Monitoring & troubleshooting', 'troubleshooting', [
    ['uptime', 'load averages'], ['free -h', 'memory & swap'], ['vmstat 1', 'CPU, memory, IO per second'], ['iostat -x 1', 'disk utilisation'],
    ['df -h / du -sh', 'disk full?'], ['dmesg -T | tail', 'kernel messages'], ['ss -tulpn / ping / dig', 'network checks'], ['systemctl --failed', 'broken services'],
  ]],
];

function renderOther(view) {
  const box = $('#other-view');
  if (view === 'cheats') {
    box.innerHTML = `
      <section class="lesson-head"><div class="lesson-head__text"><h1>Cheatsheets</h1><p class="subtitle">The commands worth keeping at your fingertips.</p></div></section>
      <div class="cheats">${CHEATS.map(([t, lesson, rows]) => `
        <section class="card cheat"><div class="cheat__head"><span class="eyebrow">${esc(t)}</span><a class="question__lesson" href="#/${lesson}/1">${icon('book', 12)} lesson</a></div>
          <dl>${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        </section>`).join('')}</div>`;
    return;
  }
  if (view === 'practice') renderCoursePractice(box, practiceRoute(location.hash, { legacyTopics }));
  else if (view === 'play') renderPlayground(box);
}

function setView(view) {
  if (state.view === 'play' && view !== 'play') stopPlayground();
  state.view = view;
  stage.setPaused(view !== 'learn' || state.paused);
  document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('is-active', t.dataset.view === view));
  const learn = view === 'learn';
  document.body.classList.toggle('view-other', !learn);
  document.body.classList.toggle('view-practice', view === 'practice');
  if (view === 'practice') document.title = 'Practice — Learn Linux';
  $('#learn-view').hidden = !learn;
  $('#other-view').hidden = learn;
  if (!learn) renderOther(view);
}

document.querySelector('.tabs').addEventListener('click', (e) => {
  const t = e.target.closest('.tab');
  if (!t) return;
  if (t.dataset.view === 'learn') location.hash = state.lesson ? `#/${state.lesson.id}/${state.step + 1}` : '#/';
  else location.hash = t.dataset.view === 'practice' ? practiceHome(store) : `#/${t.dataset.view}`;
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
  location.hash = `#/${r.lesson.id}/${r.step + 1}`;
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
  if (!$('#search-modal').hidden || e.target.matches('input, textarea, #term-transcript, .guide__body') || state.view !== 'learn') return;
  if (e.key === 'ArrowRight') go(1);
  else if (e.key === 'ArrowLeft') go(-1);
  else if (e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey) { stage.replay(); setPaused(false); }
  else if (e.key === ' ' && !e.target.closest('button, a[href], summary, [role=button], [contenteditable]')) { e.preventDefault(); setPaused(!state.paused); }
});

// ---------------------------------------------------------------- routing: #/lesson-id/step

function route() {
  // Bookmarks from the retired player return to the original overview.
  if (/^#\/basics\/\d+\/\d+\/\d+$/.test(location.hash)) {
    history.replaceState(history.state, '', '#/basics/1');
  }
  if (practiceRoute(location.hash, { legacyTopics })) {
    setView('practice');
    renderTree();
    return;
  }
  const m = /^#\/([\w-]+)(?:\/(\d+))?$/.exec(location.hash);
  if (m && VIEWS.includes(m[1])) {
    setView(m[1]);
    renderTree();
    return;
  }
  const lesson = (m && lessonById(m[1])) || lessonById(store.get('last', 'basics')) || LESSONS[0];
  const step = m && m[2] ? +m[2] - 1 : 0;
  setView('learn');
  store.set('last', lesson.id);
  openLesson(lesson, step);
}
window.addEventListener('hashchange', route);
route();

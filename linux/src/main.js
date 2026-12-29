import { route as __route } from '../../shared/clean-url.js';
import './styles.css';
import { renderBible } from './bible/view.js';
import { dashboardUrl, MORE_ICON } from '../../shared/course/navigation.js';
import { icon } from './icons.js';
import { store, progress } from './store.js';
import { LESSONS, lessonById, resolveStep } from './course.js';
import { Stage } from './stage.js';
import { initialSearchIndex, guideSearchIndex, rankCourseSearch } from './practice/search-index.js';
import { createPractice } from '../../shared/practice/shell.js';
import { labAddress, practiceRoute } from '../../shared/practice/model.js';
import { data, legacy } from './practice/data.js';
import { overviewHref, overviewSidebar, referenceCells, renderJourney, sectionJourney } from './practice/journey.js';
const journeyContext = { store, learnProgress: progress, data, legacy, labDetails: new Map() };
const journeyDetails = new Map();
let journeyGuides;
function loadJourneyProgress(ids) {
  journeyGuides ??= legacy.loadTheoryGuides().then(guides => { journeyContext.guides = guides; })
    .catch(error => { journeyGuides = undefined; throw error; });
  return Promise.all([journeyGuides, ...ids.map(id => {
    if (!journeyDetails.has(id)) journeyDetails.set(id, import('./practice/topic-lab-details.js')
      .then(({ loadTopicLabDetails }) => loadTopicLabDetails(id))
      .then(details => journeyContext.labDetails.set(id, details))
      .catch(error => { journeyDetails.delete(id); throw error; }));
    return journeyDetails.get(id);
  })]);
}
import { withConceptOpening } from './practice/learn-opening.js';
import { hasStepPractice, isLateCourseSection } from './lesson-practice-links.js';
import { theoryRouteFor } from './theory-map.js';
import { renderCheatsheets } from './cheatsheets.js';
import { renderPlayground, stopPlayground } from './playground.js';
import { createPartPlayer } from './parts/player.js';
import { PART_SCENES } from './parts/index.js';
import { mountPartPractice } from './parts/practice.js';
import './parts/parts.css';
import { interactiveStage } from './parts/interactive.js';
import { createLessonTerminal } from './parts/terminal.js';
import { mountDecision } from './parts/decision.js';
import { beginnerPart } from './parts/beginner-data.js';

const renderCoursePractice = createPractice({ title: 'Linux', topics: LESSONS, store, data, legacy, playground: '#/play', async journeyLayout(box, context) {
  box.textContent = 'Loading section progress…';
  await loadJourneyProgress(LESSONS.map(lesson => lesson.id));
  if (box.isConnected && !box.closest('[hidden]')) {
    renderJourney(box, overviewSection(), LESSONS, journeyContext);
    renderTree();
  }
}, catalogLayout: async (kind, box, context) => {
  const { renderPracticeCatalog } = await import('./practice/catalog.js');
  if (box.isConnected && !box.closest('[hidden]')) renderPracticeCatalog(kind, box, context);
}, async topicLayout(box, context) {
  const { renderTopicLabs } = await import('./practice/topic-labs.js');
  const index = LESSONS.findIndex(lesson => lesson.id === context.topic);
  if (box.isConnected && !box.closest('[hidden]')) {
    return renderTopicLabs(box, { ...context, lesson: LESSONS[index], number: index + 1,
      previous: LESSONS[index - 1], next: LESSONS[index + 1] });
  }
} });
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
  part: 0, // only for lessons split into parts
  paused: false,
};

const dashboardHref = dashboardUrl();
const desktopSections = matchMedia('(min-width: 1200px)');
document.body.classList.toggle('sections-collapsed', store.get('sections-collapsed', false));
function syncSectionToggle() {
  const pinned = desktopSections.matches && !document.body.classList.contains('section-sidebar-overlay');
  $('#menu-btn').setAttribute('aria-expanded', String(pinned
    ? !document.body.classList.contains('sections-collapsed') : document.body.classList.contains('drawer-open')));
}
desktopSections.addEventListener('change', syncSectionToggle);

// ---------------------------------------------------------------- shell

$('#app').innerHTML = `
<div class="window">
  <header class="topbar">
    <button class="icon-btn menu-btn" id="menu-btn" aria-label="Sections" aria-controls="sidebar" aria-expanded="false">${icon('menu', 18)}<span>Sections</span></button>
    <a class="brand" href="${esc(dashboardHref)}" title="Back to dashboard" aria-label="Back to dashboard">
      <svg class="logo logo--term" width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><rect x="2.5" y="4.5" width="27" height="23" rx="4" class="lt-bg"/><path d="M8 12l5 4-5 4" class="lt-prompt"/><path d="M15.5 21h8" class="lt-cursor"/></svg>
      <span><mark>Linux</mark></span>
    </a>
    <button type="button" class="icon-btn" id="site-menu-toggle" aria-label="Course navigation" aria-controls="site-navigation" aria-expanded="false">${MORE_ICON}</button>
    <nav class="tabs" id="site-navigation" aria-label="Course navigation">
      <button class="tab" data-view="learn">${icon('play', 15)}<span>Lessons</span></button>
      <button class="tab" data-view="practice">${icon('target', 15)}<span>Practice</span></button>
      <button class="tab" data-view="bible">${icon('book', 15)}<span>Syllabus</span></button>
      <button class="tab" data-view="classroom">${icon('layout', 15)}<span>Whiteboard</span></button>
      <button class="tab" data-view="play">${icon('terminal', 15)}<span>Playground</span></button>
      <button class="tab" data-view="cheats">${icon('list', 15)}<span>Cheat Sheets</span></button>
      <a class="tab tab--dashboard" href="${esc(dashboardHref)}">${icon('grid', 15)}<span>All Courses</span></a>
    </nav>
    <div class="topbar__right">
      <button class="icon-btn" id="search-open" aria-label="Search the course" title="Search the course (Ctrl+K)">${icon('search', 17)}</button>
      <button class="icon-btn" id="theme-btn" aria-label="Toggle dark mode"></button>
    </div>
  </header>

  <nav class="section-mode" id="section-mode" aria-label="Section activities" hidden></nav>
  <div class="layout" id="layout">
    <div class="scrim" id="scrim"></div>
    <aside class="sidebar" id="sidebar">
      <div class="sidebar__head">
        <span class="sidebar__title">${icon('folder', 16)} Course</span>
        <span class="muted small">${LESSONS.length} sections</span>
      </div>
      <button type="button" class="btn btn--sm" id="close-sections" hidden>Close sections</button>
      <input id="overview-search" type="search" placeholder="Find a section" aria-label="Find a section" hidden>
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
            <p class="part-title" id="part-title" hidden></p>
            <div class="stage__controls">
              <div class="speed" id="part-speed" role="group" aria-label="Animation speed" hidden><button type="button" id="speed-down" aria-label="Slower">−</button><output id="speed-value" aria-live="polite">1×</output><button type="button" id="speed-up" aria-label="Faster">+</button></div>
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
          <svg id="part-svg" role="img" aria-label="Animation"></svg>
          <div id="part-bar" role="group" aria-label="Parts of this topic"></div>
          <output id="stage-node-detail" class="stage-node-detail" aria-live="polite" hidden></output>
          <div class="legend" id="legend"></div>
        </section>
        <section class="term-card" id="term-card" aria-label="Lesson terminal">
          <div class="term-card__bar"><span>Lesson terminal</span><span id="term-shell"></span>
            <div class="part-tools" hidden>
              <span title="Sample terminal output; not a live Linux shell">Guided transcript</span>
              <button type="button" data-reset hidden>Reset</button>
              <button type="button" data-mode>Try commands</button>
            </div>
          </div>
          <pre class="term-card__body" id="term-transcript" tabindex="0" aria-label="Command transcript"></pre>
          <form class="part-input" autocomplete="off" hidden>
            <span class="tp" aria-hidden="true">$ </span>
            <input aria-label="Type the example command" autocapitalize="off" spellcheck="false" placeholder="Type the command above">
            <button type="button">Fill</button>
            <button type="submit">Run</button>
          </form>
          <div class="part-feedback" role="status"></div>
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
              <section class="part-questions" id="part-questions" hidden></section>
              <figure class="guide__overview-art" id="overview-illustration" hidden>
                <img src="${import.meta.env.BASE_URL}illustrations/linux-terminal-overview.png" alt="Isometric laptop showing a Linux terminal" />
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
            <nav class="section-next" id="section-next" aria-label="Continue this section" hidden></nav>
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

<div class="modal" id="search-modal" role="dialog" aria-modal="true" aria-label="Search Linux course" hidden>
  <div class="modal__panel" role="dialog" aria-label="Search">
    <div class="modal__search">${icon('search', 17)}<input id="search-input" role="combobox" aria-expanded="true" aria-controls="search-results" aria-autocomplete="list" aria-label="Search Linux course" placeholder="Search topics & commands…" autocomplete="off" /><kbd>Esc</kbd></div>
    <ul class="results" id="search-results" role="listbox" aria-label="Matches"></ul>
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
  if (!document.body.classList.contains('view-parts')) renderTranscript(frame?.panels ?? step.panels, frame?.listingMotion, frame?.listingSizes);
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

function overviewSection() {
  const requested = /^#\/practice\/section\/([\w-]+)$/.exec(__route.hash)?.[1];
  return (lessonById(requested) ?? lessonById(store.get('overview-section', null)) ?? LESSONS[0]).id;
}

function renderTree() {
  const search = $('#overview-search');
  const overlay = document.body.classList.contains('section-sidebar-overlay');
  search.hidden = false;
  $('#close-sections').hidden = !overlay && !['learn', 'practice'].includes(state.view);
  $('#sidebar .sidebar__head').hidden = true;
  $('#progress-box').hidden = true;
  const selected = state.sectionId || overviewSection();
  $('#tree').innerHTML = overviewSidebar(LESSONS, selected, journeyContext, search.value, state.sectionMode,
    state.view === 'learn' ? state.step : null);
  if (!search.value) $('#tree [aria-current="page"]')?.scrollIntoView({ block: 'nearest' });
}

$('#overview-search').addEventListener('input', renderTree);
$('#tree').addEventListener('toggle', event => {
  if (event.target.matches('.overview-sidebar__steps')) store.set('section-steps-open', event.target.open);
}, true);
$('#tree').addEventListener('click', event => {
  if (event.target.closest('a')) closeDrawer();
});

$('#progress-box').onclick = () => {
  if (confirm('Reset your course progress?')) {
    progress.reset();
    renderTree();
    renderStep();
  }
};

const closeDrawer = () => {
  const wasOpen = document.body.classList.contains('drawer-open');
  document.body.classList.remove('drawer-open');
  const trigger = $('#section-sidebar-toggle');
  trigger?.setAttribute('aria-expanded', 'false');
  if (wasOpen) (trigger && !trigger.closest('[hidden]') ? trigger : $('#menu-btn')).focus({ preventScroll: true });
  syncSectionToggle();
};
$('#menu-btn').onclick = () => {
  if (desktopSections.matches && !document.body.classList.contains('section-sidebar-overlay')) {
    const hidden = document.body.classList.toggle('sections-collapsed');
    store.set('sections-collapsed', hidden);
    syncSectionToggle();
    return;
  }
  const open = document.body.classList.toggle('drawer-open');
  $('#menu-btn').setAttribute('aria-expanded', String(open));
  if (open && document.body.classList.contains('view-section-overview')) $('#overview-search').focus();
};
$('#scrim').onclick = $('#close-sections').onclick = closeDrawer;
$('#sidebar').addEventListener('keydown', event => {
  if (event.key !== 'Tab' || !document.body.classList.contains('drawer-open')) return;
  const items = [...$('#sidebar').querySelectorAll('button, input, a[href]')].filter(item => item.getClientRects().length);
  const first = items[0], last = items.at(-1);
  if (event.shiftKey ? event.target !== first : event.target !== last) return;
  event.preventDefault();
  (event.shiftKey ? last : first)?.focus();
});

// ---------------------------------------------------------------- lesson

function openLesson(lesson, step) {
  const changed = state.lesson !== lesson;
  const enterAtLastPart = state.enterBack;
  state.enterBack = false;
  const nextStep = Math.max(0, Math.min(step, lesson.steps.length - 1));
  // A bookmarked/typed step past the end (e.g. #/basics/99) shows the last step; keep the
  // address truthful so reload, share and the "current step" highlight all agree.
  const canonical = '#/' + lesson.id + '/' + (nextStep + 1);
  if (__route.hash.startsWith('#/' + lesson.id + '/') && __route.hash !== canonical) {
    history.replaceState(history.state, '', canonical);
  }
  if (changed || nextStep !== state.step) {
    $('#layout').scrollTop = 0;
    state.part = enterAtLastPart ? Infinity : 0; // Back enters a topic at its last part
  }
  state.lesson = lesson;
  state.step = nextStep;
  store.set("learn-position:" + lesson.id, nextStep);
  if (changed) {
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

// ---------------------------------------------------------------- parts: one animation each

const lessonTerminal = createLessonTerminal($('#term-card'));
const player = createPartPlayer($('#part-svg'));
const openInteractive = interactiveStage($('#stage-card'), lessonTerminal, player, setPaused);
const SPEEDS = [0.25, 0.5, 0.75, 1, 1.5];
let speed = SPEEDS.includes(store.get('speed', 1)) ? store.get('speed', 1) : 1;
function setSpeed(value) {
  speed = value;
  player.setSpeed(value);
  store.set('speed', value);
  $('#speed-value').textContent = `${value}×`;
  $('#speed-down').disabled = value === SPEEDS[0];
  $('#speed-up').disabled = value === SPEEDS.at(-1);
}
setSpeed(speed);
$('#speed-down').onclick = () => setSpeed(SPEEDS[Math.max(0, SPEEDS.indexOf(speed) - 1)]);
$('#speed-up').onclick = () => setSpeed(SPEEDS[Math.min(SPEEDS.length - 1, SPEEDS.indexOf(speed) + 1)]);
window.__scene = (fraction) => player.seek(fraction); // used by scripts/check-parts.mjs

/** Shows the current part of a step, or leaves the part view. Returns the part. */
function showPart(lesson, step) {
  const { parts } = step;
  document.body.classList.toggle('view-parts', Boolean(parts));
  $('#part-speed').hidden = $('#part-title').hidden = !parts;
  if (!parts) {
    openInteractive();
    lessonTerminal.open(null);
    mountPartPractice($('#part-questions'), step.questions);
    player.close();
    return null;
  }
  const index = state.part = Math.min(state.part, parts.length - 1);
  const part = parts[index];
  transcriptLines = [];
  lessonTerminal.open(part);
  openInteractive(lesson.id, state.step + 1, part);
  const review = !part.practice || index === parts.length - 1;
  mountPartPractice($('#part-questions'), review ? step.questions : []);
  $('#part-title').innerHTML = `<b>Part ${index + 1} of ${parts.length}</b> ${esc(part.title)}`;
  $('#part-svg').setAttribute('aria-label', `Animation: ${part.title}`);
  $('#part-bar').innerHTML = parts.map((p, k) => `<button type="button" class="part-chip ${k < index ? 'is-seen' : ''}" data-part="${k}"${k === index ? ' aria-current="step"' : ''}><b>${k + 1}</b>${esc(p.label)}</button>`).join('');
  player.open(lesson, part, PART_SCENES[lesson.id]);
  setPaused(false);
  return part;
}
$('#part-bar').addEventListener('click', (event) => {
  const chip = event.target.closest('[data-part]');
  if (!chip) return;
  state.part = Number(chip.dataset.part);
  renderStep();
  $(`#part-bar [data-part="${state.part}"]`)?.focus({ preventScroll: true });
});

function partBody(topic, lessonIndex, step, part) {
  const easy = beginnerPart(topic, lessonIndex, state.part);
  const context = `<p class="part-of">${esc(step.title)} · part ${state.part + 1} of ${step.parts.length}</p>`;
  const practice = part.practice ? '<section class="part-task" aria-label="Practice this part"></section>' : '';
  const original = part.body.map(text => `<p>${text}</p>`).join('')
    + `<div class="callout callout--key"><span class="callout__icon">${icon('sparkles', 15)}</span><div><span class="eyebrow">Key idea</span><div class="callout__text">${part.key}</div></div></div>`
    + `<div class="part-example"><span class="eyebrow">On the job</span><p>${part.example}</p></div>`;
  if (!easy) return context + original + practice;
  // Teach first, then offer a quick check. Keep the original precision one tap away.
  const intro = state.part === 0 ? `<div class="beginner-situation"><span class="beginner-kicker">When you use this</span><p>${esc(easy.intro)}</p></div>` : '';
  return context + intro
    + `<section class="beginner-explanation" aria-label="Simple explanation">
        <span class="beginner-kicker">In simple words</span>
        <p>${esc(easy.plain)}</p>
        <div class="beginner-watch"><span class="beginner-kicker">What to notice</span><p>${esc(easy.notice)}</p></div>
      </section>`
    + practice
    + `<details class="beginner-technical"><summary>Technical details &amp; job notes</summary><div>${original}</div></details>`;
}

function renderStep() {
  const l = state.lesson;
  if (!l) return;
  const i = state.step;
  const s = withConceptOpening(resolveStep(l, i), l.id, i);
  const practice = $('#learn-practice');
  practice.href = labAddress(null, { topic: l.id, step: i + 1 });
  practice.hidden = isLateCourseSection(l.id);
  if (practice.hidden) {
    hasStepPractice(l.id, i + 1).then(matches => {
      if (state.lesson === l && state.step === i) practice.hidden = !matches;
    }).catch(() => {});
  }
  const route = theoryRouteFor(l.id, s, i);
  const theory = $('#learn-theory');
  theory.hidden = !route;
  if (route) theory.href = route;
  const labels = s.beatLabels ?? [];
  const hasBeatControls = labels.length > 0;
  $('#stage-card').classList.toggle('stage--story', hasBeatControls);
  $('#lesson-sub').textContent = s.goal ?? l.subtitle;
  $('#lesson-title').textContent = hasBeatControls ? s.title : l.title;
  document.title = hasBeatControls ? `${s.title} — ${l.title}` : `${l.title} — Learn Linux`;
  beatControls.hidden = !hasBeatControls;
  beatControls.innerHTML = labels.map((label, index) => `<button type="button" data-beat="${index}">${esc(label)}</button>`).join('');
  $('#beat-dots').hidden = hasBeatControls;
  progress.mark(l.id, i);
  const part = showPart(l, s);
  $('#overview-illustration').hidden = Boolean(part) || !(l.id==='basics'&&i===0);
  if (part) stage.setPaused(true);
  else { stage.setPaused(state.paused); stage.show(s); }

  // guide
  const n = l.steps.length;
  const tag = $('#g-tag');
  const openingTag = s.openingPreview ? 'setup' : s.tag;
  tag.className = `tag tag--${openingTag}`;
  tag.textContent = s.openingPreview || s.overviewMap ? 'Concept' : TAGS[s.tag] || s.tag;
  $('#g-title').textContent = part ? part.title : hasBeatControls ? 'Lesson notes' : s.title;
  const relatesToMistake = text => /fails|denied|missing|reject|typo/i.test(text);
  const paragraphs = s.openingPreview ? [s.conceptSummary ?? s.openingPreview.caption, ...s.body.filter(text => !relatesToMistake(text))] : s.body;
  let body = (s.overviewSubtitle ? `<p class="subtitle">${esc(s.overviewSubtitle)}</p>` : '') + paragraphs.map(text => `<p>${text}</p>`).join('');
  if (s.openingPreview) body += `<details class="command-guide"><summary>Common mistake</summary><p>${s.caption}</p>${s.body.filter(relatesToMistake).map(text => `<p>${text}</p>`).join('')}</details>`;
  if (s.callout) {
    const c = CALLOUTS[s.callout.type] || CALLOUTS.key;
    body += `<div class="callout callout--${s.callout.type}"><span class="callout__icon">${icon(c.icon, 15)}</span><div><span class="eyebrow">${c.label}</span><div class="callout__text">${s.callout.text}</div></div></div>`;
  }
  if (s.overviewMap) {
    body += `<h3>Where Linux runs</h3><p>${esc(s.overviewWhere)}</p>
      <nav aria-label="This lesson’s map"><h3>This lesson’s map</h3><ol>${l.steps.map((step, index) =>
        `<li><a href="#/${esc(l.id)}/${index + 1}"${index === i ? ' aria-current="step"' : ''}>${esc(step.title)}</a> · ${esc(s.overviewMap[index])}</li>`).join('')}</ol></nav>
      <details class="command-guide"><summary>Common mistake</summary><p>${s.overviewMistake}</p></details>`;
  }
  if (s.changes?.length) {
    body += `<span class="eyebrow changes__title">What changed</span><ul class="changes">${s.changes.map((c) => `<li><b class="op op--${{ '+': 'add', '-': 'rem', '~': 'mod', '!': 'rem', '=': 'add' }[c.op] || 'mod'}">${esc(c.op)}</b>${esc(c.text)}</li>`).join('')}</ul>`;
  }
  if (s.commandGuide) {
    body += `<details class="command-guide" open><summary>Command walkthrough</summary><dl>${Object.entries(s.commandGuide).map(([command, detail]) =>
      `<dt><code>${esc(command)}</code></dt><dd>${esc(detail)}</dd>`).join('')}</dl></details>`;
  }
  if (part) body = partBody(l.id, i, s, part);
  const bodyEl = $('#g-body');
  bodyEl.innerHTML = body;
  if (part?.practice) mountDecision(bodyEl.querySelector('.part-task'), part.practice);
  bodyEl.parentElement.scrollTop = 0;
  bodyEl.classList.remove('fade-in');
  void bodyEl.offsetWidth;
  bodyEl.classList.add('fade-in');

  const nextPart = s.parts?.[state.part + 1];
  const atEnd = i === n - 1 && !nextPart;
  const nextActivity = atEnd && (sectionJourney(l, journeyContext).activities.slice(1).find(activity => !activity.done && activity.href)
    ?? sectionJourney(l, journeyContext).activities[1]);
  const sectionNext = $('#section-next');
  sectionNext.hidden = !atEnd;
  if (atEnd) {
    const id = esc(l.id);
    const quiz = data.quiz.some(bank => bank.topic === l.id);
    sectionNext.innerHTML = `<a class="btn btn--sm" href="#/practice/theory/${id}">Theory</a>
      <a class="btn btn--sm" href="#/practice/lab?topic=${id}">Lab</a>
      ${quiz ? `<a class="btn btn--sm" href="#/practice/quiz/${id}">Quiz</a>` : ''}`;
  }
  const nextLabel = atEnd
    ? 'Next: ' + nextActivity.title
    : `Next: ${nextPart ? nextPart.label : l.steps[i + 1].short}`;
  for (const id of ['#next-btn', '#m-next']) {
    const button = $(id);
    button.innerHTML = `<span>${esc(nextLabel)}</span>${icon('right', 15)}`;
    button.onclick = nextActivity ? () => { __route.hash = nextActivity.href; } : () => go(1);
  }
  for (const id of ['#back-btn', '#m-back']) $(id).disabled = i === 0 && l === LESSONS[0] && !state.part;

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
  if (l.steps[state.step].parts?.[state.part + delta]) {
    state.part += delta;
    renderStep();
    return;
  }
  state.enterBack = delta < 0;
  const target = state.step + delta;
  if (target >= l.steps.length) {
    const next = LESSONS[LESSONS.indexOf(l) + 1];
    if (next) __route.hash = `#/${next.id}/1`;
    return;
  }
  if (target < 0) {
    const previous = LESSONS[LESSONS.indexOf(l) - 1];
    if (previous) __route.hash = `#/${previous.id}/${previous.steps.length}`;
    return;
  }
  __route.hash = `#/${l.id}/${target + 1}`;
}

$('#back-btn').onclick = $('#m-back').onclick = () => go(-1);
$('#stepper').addEventListener('click', (e) => {
  const b = e.target.closest('[data-step]');
  if (b) __route.hash = `#/${state.lesson.id}/${+b.dataset.step + 1}`;
});

function setPaused(p) {
  state.paused = p;
  player.setPaused(p);
  stage.setPaused(p || document.body.classList.contains('view-parts'));
  $('#pause-btn').innerHTML = p ? `${icon('play', 14)}<span>Play</span>` : `${icon('pause', 14)}<span>Pause</span>`;
}
setPaused(false);
function replayStage() {
  if (document.body.classList.contains('view-parts')) {
    const part = state.lesson.steps[state.step].parts[state.part];
    if (part) openInteractive(state.lesson.id, state.step+1, part);
    player.replay();
  }
  else stage.replay();
  setPaused(false);
}
$('#pause-btn').onclick = () => setPaused(!state.paused);
$('#replay-btn').onclick = replayStage;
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


let disposeClassroom;
let classroomRender = 0;
function renderOther(view) {
  const current = ++classroomRender;
  disposeClassroom?.();
  disposeClassroom = undefined;
  const box = $('#other-view');
  if (view === 'bible') {
    const [, , courseOrDomain, domain] = __route.hash.split('/');
    const namedCourse = /^[a-z]/.test(courseOrDomain ?? '');
    renderBible(box, namedCourse ? domain : courseOrDomain, namedCourse ? courseOrDomain : 'linux');
    window.scrollTo(0, 0);
    return;
  }
  if (view === 'classroom') {
    const id = __route.hash.split('/')[3];
    box.textContent = 'Opening Whiteboard…';
    import('../../shared/classroom/classroom.js').then(({ mountClassroom }) => {
      if (current !== classroomRender || state.view !== 'classroom') return;
      disposeClassroom = mountClassroom(box, {
        id, openSections: () => $('#menu-btn').click(),
        loadEditor: async () => (await import('./practice/classroom-editor.js')).mountEditor,
      });
    }).catch(() => {
      if (current === classroomRender) box.textContent = 'Whiteboard did not load. Try refreshing this page.';
    });
    return;
  }
  if (view === 'cheats') {
    renderCheatsheets(box);
    return;
  }
  if (view === 'practice') {
    const hub = /^#\/practice\/section\/([\w-]+)$/.exec(__route.hash);
    const home = hub || /^#\/practice(?:\/home)?\/?$/.test(__route.hash);
    renderCoursePractice(box, home ? { section: 'home', parts: hub ? [hub[1]] : [], query: new URLSearchParams() }
      : practiceRoute(__route.hash, { legacyTopics }));
  }
  else if (view === 'play') renderPlayground(box);
}

function setView(view) {
  if (state.view === 'play' && view !== 'play') stopPlayground();
  state.view = view;
  stage.setPaused(view !== 'learn' || state.paused || document.body.classList.contains('view-parts'));
  player.setPaused(view !== 'learn' || state.paused);
  if (view !== 'learn') document.body.classList.remove('view-parts'); // the lesson view adds it again
  document.querySelectorAll('.tab[data-view]').forEach(tab => {
    const active = tab.dataset.view === view;
    tab.classList.toggle('is-active', active);
    if (active) tab.setAttribute('aria-current', 'page');
    else tab.removeAttribute('aria-current');
  });
  const learn = view === 'learn';
  if (learn) {
    classroomRender++;
    disposeClassroom?.();
    disposeClassroom = undefined;
  }
  document.body.classList.toggle('view-bible', view === 'bible');
  document.body.classList.toggle('view-classroom', view === 'classroom');
  document.body.classList.toggle('view-other', !learn);
  document.body.classList.toggle('view-practice', view === 'practice');
  const journeyHome = view === 'practice' && /^#\/practice(?:\/(?:home|section\/[\w-]+))?\/?$/.test(__route.hash);
  const practice = view === 'practice' && !journeyHome ? practiceRoute(__route.hash, { legacyTopics }) : null;
  const theory = practice?.section === 'theory';
  const [itemId] = practice?.parts ?? [];
  const workspace = Boolean(itemId && (practice.section === 'lab'
    ? [...data.labs, ...legacy.labs].some(lab => lab.id === itemId)
    : practice.section === 'projects' && [...data.projects, ...legacy.projects].some(project => project.id === itemId)));
  document.body.classList.toggle('view-practice-workspace', workspace);
  document.body.classList.toggle('view-theory', theory);
  const reference = view === 'cheats';
  document.body.classList.toggle('view-journey-home', journeyHome);
  document.body.classList.toggle('view-cheats', reference);
  document.body.classList.toggle('view-playground', view === 'play');
  const overview = view === 'classroom' || journeyHome || learn
    || ['theory', 'lab', 'projects', 'quiz'].includes(practice?.section);
  document.body.classList.toggle('view-section-overview', overview);
  $('#menu-btn').classList.toggle('menu-btn--sections', overview);
  const drawerOnly = overview && !journeyHome && !learn;
  document.body.classList.toggle('section-sidebar-overlay', drawerOnly);
  const focusView = (theory || reference || workspace || view === 'play' || view === 'bible') && !overview;
  $('#sidebar').hidden = focusView;
  $('#menu-btn').hidden = focusView || (drawerOnly && Boolean(state.sectionId));
  if (focusView || overview) closeDrawer();
  syncSectionToggle();
  if (view === 'classroom') document.title = 'Whiteboard — Learn Linux';
  if (view === 'bible') document.title = 'Syllabus — Learn Linux';
  if (reference) document.title = 'Cheat Sheets — Learn Linux';
  if (view === 'practice') document.title = 'Practice — Learn Linux';
  $('#learn-view').hidden = !learn;
  $('#other-view').hidden = learn;
  if (!learn) renderOther(view);
}

const siteNavigation = $('#site-navigation');
const navigationToggle = $('#site-menu-toggle');
function closeSiteNavigation() {
  navigationToggle.setAttribute('aria-expanded', 'false');
}
navigationToggle.onclick = () => {
  if (navigationToggle.getAttribute('aria-expanded') === 'true') closeSiteNavigation();
  else navigationToggle.setAttribute('aria-expanded', 'true');
};
document.addEventListener('click', event => {
  if (!event.target.closest('#site-navigation, #site-menu-toggle')) closeSiteNavigation();
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (navigationToggle.getAttribute('aria-expanded') === 'true') {
    closeSiteNavigation();
    navigationToggle.focus();
  }
});
window.addEventListener('hashchange', closeSiteNavigation);
document.querySelector('.tabs').addEventListener('click', (e) => {
  const t = e.target.closest('.tab[data-view]');
  if (!t) return;
  if (navigationToggle.getAttribute('aria-expanded') === 'true') navigationToggle.focus();
  closeSiteNavigation();
  if (t.dataset.view === 'learn') __route.hash = sectionJourney(lessonById(state.sectionId || store.get('last', 'basics')) ?? LESSONS[0], journeyContext).activities[0].href;
  else if (t.dataset.view === 'classroom') __route.hash = '#/practice/classroom';
  else __route.hash = t.dataset.view === 'practice' ? '#/practice/home' : `#/${t.dataset.view}`;
});

// ---------------------------------------------------------------- search

const searchIndex = initialSearchIndex(LESSONS, data, legacy);
let guideIndex = [];
let guideIndexRequest;
let results = [];
let sel = 0;
let searchOpener;

function openSearch() {
  if ($('#search-modal').hidden) searchOpener = document.activeElement;
  $('#search-modal').hidden = false;
  $('#search-input').value = '';
  runSearch();
  $('#search-input').focus();
  guideIndexRequest ??= legacy.loadTheoryGuides().then(guides => {
    guideIndex = guideSearchIndex(LESSONS, guides);
    if (!$('#search-modal').hidden) runSearch();
  }).catch(() => { guideIndexRequest = null; });
}
const closeSearch = () => {
  if ($('#search-modal').hidden) return;
  $('#search-modal').hidden = true;
  searchOpener?.focus({ preventScroll: true });
};

function runSearch() {
  const ranked = rankCourseSearch([...searchIndex, ...guideIndex], $('#search-input').value);
  const groups = new Map();
  for (const item of ranked) {
    if (!groups.has(item.type)) groups.set(item.type, []);
    groups.get(item.type).push(item);
  }
  results = [...groups.values()].flat();
  sel = 0;
  drawResults();
}
function drawResults() {
  let type;
  $('#search-results').innerHTML = results.length
    ? results.map((r, k) => {
      const heading = type === r.type ? '' : `<li class="results__group" role="presentation">${esc(r.type)}</li>`;
      type = r.type;
      return heading + `<li id="search-option-${k}" role="option" aria-selected="${k === sel}" class="${k === sel ? 'is-sel' : ''}" data-k="${k}">${icon('book', 14)}<span class="r__title">${esc(r.title)}</span><span class="r__meta">${esc(r.meta ?? '')}</span></li>`;
    }).join('')
    : '<li class="empty" role="presentation">No matches. Try a section name or command.</li>';
  const input = $('#search-input');
  if (results.length) input.setAttribute('aria-activedescendant', 'search-option-' + sel);
  else input.removeAttribute('aria-activedescendant');
}
function pick(r) {
  if (!r) return;
  closeSearch();
  __route.hash = r.href;
}
$('#search-open').onclick = openSearch;
$('#search-input').addEventListener('input', runSearch);
$('#search-results').addEventListener('click', (e) => {
  const li = e.target.closest('[data-k]');
  if (li) pick(results[+li.dataset.k]);
});
$('#search-modal').addEventListener('click', (e) => { if (e.target.id === 'search-modal') closeSearch(); });
$('#search-input').addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' && results.length) { sel = Math.min(results.length - 1, sel + 1); drawResults(); $('#search-option-' + sel)?.scrollIntoView({ block: 'nearest' }); e.preventDefault(); }
  else if (e.key === 'ArrowUp' && results.length) { sel = Math.max(0, sel - 1); drawResults(); $('#search-option-' + sel)?.scrollIntoView({ block: 'nearest' }); e.preventDefault(); }
  else if (e.key === 'Enter') pick(results[sel]);
});

// ---------------------------------------------------------------- keyboard

document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); return; }
  if (e.key === 'Escape') { closeSearch(); closeDrawer(); return; }
  if (!$('#search-modal').hidden || e.target.matches('input, textarea, #term-transcript, .guide__body') || state.view !== 'learn') return;
  if (e.key === 'ArrowRight') go(1);
  else if (e.key === 'ArrowLeft') go(-1);
  else if (e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey) replayStage();
  else if (e.key === ' ' && !e.target.closest('button, a[href], summary, [role=button], [contenteditable]')) { e.preventDefault(); setPaused(!state.paused); }
});

// ---------------------------------------------------------------- routing: #/lesson-id/step

function route() {
  if (/^#\/bible(?:\/[a-z][a-z0-9-]*(?:\/\d+)?|\/\d+)?\/?$/.test(__route.hash)) {
    updateSection(null);
    setView('bible');
    return;
  }
  // Bookmarks from the retired player return to the original overview.
  if (/^#\/basics\/\d+\/\d+\/\d+$/.test(__route.hash)) {
    history.replaceState(history.state, '', '#/basics/1');
  }
  if (!__route.hash || __route.hash === '#/') {
    history.replaceState(history.state, '', '#/practice/home');
  }
  if (/^#\/practice\/classroom(?:\/[\w-]+)?\/?$/.test(__route.hash)) {
    updateSection(null);
    setView('classroom');
    renderTree();
    return;
  }
  if (/^#\/practice(?:\/(?:home|section\/[\w-]+))?\/?$/.test(__route.hash)) {
    store.set('overview-section', overviewSection());
    updateSection(null);
    setView('practice');
    renderTree();
    return;
  }
  const practice = practiceRoute(__route.hash, { legacyTopics });
  if (practice) {
    const [part] = practice.parts;
    const project = [...data.projects, ...legacy.projects].find(project => project.id === part);
    const lab = [...data.labs, ...legacy.labs].find(lab => lab.id === part);
    const requested = practice.query.get('topic');
    const section = practice.section === 'projects' ? (project ? (project.sections?.includes(requested) ? requested : project.sections?.[0] ?? requested) : requested)
      : practice.section === 'lab' ? lab?.topic ?? requested
      : practice.section === 'theory' || practice.section === 'quiz' ? part : null;
    const mode = { theory: 'Theory', lab: 'Lab', quiz: 'Quiz', projects: 'Project' }[practice.section];
    const attempt = mode === 'Quiz' && store.get('quiz-attempt:' + section, null);
    updateSection(section, mode, lab?.title ?? project?.title ?? (attempt ? 'Question ' + (attempt.cursor + 1) : mode));
    if (lab) store.set('journey-lab:' + lab.topic, lab.id);
    setView('practice');
    renderTree();
    return;
  }
  const m = /^#\/([\w-]+)(?:\/(\d+))?$/.exec(__route.hash);
  if (m && VIEWS.includes(m[1])) {
    updateSection(null);
    setView(m[1]);
    renderTree();
    return;
  }
  const lesson = (m && lessonById(m[1])) || lessonById(store.get('last', 'basics')) || LESSONS[0];
  const step = m && m[2] ? +m[2] - 1 : 0;
  state.sectionId = lesson.id;
  state.sectionMode = 'Learn';
  setView('learn');
  store.set('last', lesson.id);
  openLesson(lesson, step);
  updateSection(lesson.id, "Learn", "Step " + (state.step + 1) + " · " + lesson.steps[state.step].title);
}
function updateSection(id, mode, position) {
  const lesson = id && lessonById(id);
  state.sectionId = lesson?.id;
  state.sectionMode = mode;
  const bar = $('#section-mode');
  bar.hidden = !lesson;
  document.body.classList.toggle('has-section-mode', Boolean(lesson));
  if (!lesson) return;
  const section = sectionJourney(lesson, journeyContext);
  bar.classList.add('section-mode--reference');
  bar.innerHTML = `<button type="button" class="btn btn--sm" id="section-sidebar-toggle" aria-controls="sidebar" aria-expanded="false" ${mode === 'Learn' ? 'hidden' : ''}>☰ Sections</button>
    <a class="section-mode__home" href="${overviewHref(id)}" aria-label="${esc(section.title)} section overview">${esc(section.title)}</a>
    <div class="journey__links"></div>`;
  $('#section-sidebar-toggle').onclick = event => {
    if (document.body.classList.contains('drawer-open')) { closeDrawer(); return; }
    document.body.classList.add('drawer-open');
    event.currentTarget.setAttribute('aria-expanded', 'true');
    $('#close-sections').focus();
  };
  paintSectionProgress();
  if (!['Theory', 'Lab', 'Project'].includes(mode)) return;
  store.set('overview-section', id);
  loadJourneyProgress([id]).then(paintSectionProgress).catch(() => {});
  if ((mode === 'Lab' || mode === 'Project') && position === mode) return;
  const href = mode === 'Theory'
    ? (__route.hash.split('?')[0].split('/').length > 4 ? __route.hash : section.activities[1].href)
    : __route.hash;
  const item = { section: id, mode, title: section.title, position, href };
  store.set('overview-recent:' + id, item);
  const recent = store.get('journey-recent', []);
  store.set('journey-recent', [item, ...recent.filter(entry => entry.section !== id || entry.mode !== mode)].slice(0, 4));
}
function paintSectionProgress() {
  const lesson = state.sectionId && lessonById(state.sectionId);
  if (!lesson) return;
  const section = sectionJourney(lesson, journeyContext);
  const links = $('#section-mode .journey__links');
  if ($('#section-mode').hidden || !links) return;
  const markup = referenceCells(section, state.sectionMode);
  if (links.innerHTML !== markup && links.dataset.markup !== markup) {
    const focused = links.contains(document.activeElement) ? document.activeElement.getAttribute('aria-current') : null;
    links.innerHTML = markup;
    links.dataset.markup = markup;
    if (focused) links.querySelector('[aria-current]')?.focus({ preventScroll: true });
  }
}
window.addEventListener('linux-practice-progress', paintSectionProgress);
window.addEventListener('hashchange', route);
route();

import '../../shared/clean-url.js'; // clean URLs: must stay the first import
import { route as __route } from '../../shared/clean-url.js';
import { drawDeviceLesson, mountDevicePractice } from './device-view.js';
import { drawIpLesson, mountAddressClassifier, mountSubnetPractice } from './ip-lesson-view.js';
import { createPacketInspector } from './packet-inspector.js';
import { journeyTime } from './packet-journey.js';
import { renderFundamentalsConcept } from './network-concepts.js';
import { drawOsiStack } from './osi-stack.js';
import { createCapturePlayer } from './capture.js';
import '../../shared/course/course-header.css';
import './styles.css';
import '../../shared/course/theme.css';
import './scenes/scenes.css';
import { courseNavigation, connectCourseNavigation, dashboardUrl } from '../../shared/course/navigation.js';
import { createPractice, renderPlaygroundUnavailable } from '../../shared/practice/shell.js';
import { coursePracticeData, labAddress, practiceRoute } from '../../shared/practice/model.js';
import { icon } from './icons.js';
import { store, progress } from './store.js';
import { CHAPTERS, LESSONS, GROUPS, lessonById, resolveStep } from './course.js';
import { Stage } from './stage.js';
import { CHEATS } from './cheatsheets.js';
import { openScene, mountTips } from './scenes/kit.js';
import { SCENES as FUNDAMENTALS_SCENES } from './scenes/fundamentals.js';
import { SCENES as OSI_SCENES } from './scenes/osi.js';
import { SCENES as TCPIP_SCENES } from './scenes/tcpip.js';
import { SCENES as IP_SCENES } from './scenes/ip-addressing.js';
import { SCENES as SUBNET_SCENES } from './scenes/subnetting.js';
import { SCENES as DEVICE_SCENES } from './scenes/devices.js';

// Lessons whose topics are split into parts, each with its own animation.
const PART_SCENES = { fundamentals: FUNDAMENTALS_SCENES, osi: OSI_SCENES, tcpip: TCPIP_SCENES, 'ip-addressing': IP_SCENES, subnetting: SUBNET_SCENES, devices: DEVICE_SCENES };

const practiceData = coursePracticeData(import.meta.glob('./practice/{theory,labs,projects,quiz}.json', { eager: true, import: 'default' }));
const renderCoursePractice = createPractice({
  title: "Networking", topics: LESSONS, store, data: practiceData,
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
  part: 0,
  paused: false,
  open: store.get('open', { fundamentals: true }), // expanded sections
  group: store.get('group', 'all'), // sidebar filter
};

const dashboardHref = esc(dashboardUrl());
const networkingTheoryHref = esc(new URL('./devops-theory/#/networking',
  new URL(dashboardUrl(), location.origin + import.meta.env.BASE_URL)).href);

// ---------------------------------------------------------------- shell

$('#app').innerHTML = `
<div class="window">
  <header class="topbar">
    <button class="icon-btn menu-btn" id="menu-btn" aria-label="Sections" aria-controls="sidebar" aria-expanded="false">${icon('menu', 18)}<span>Sections</span></button>
    <a class="brand" href="${dashboardHref}" title="Back to dashboard" aria-label="Back to dashboard">
      <svg class="logo logo--net" width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 9v6M7 21v-4h18v4" class="ln-wire"/><circle cx="16" cy="7" r="4.5" class="ln-a"/><circle cx="7" cy="24" r="4.5" class="ln-b"/><circle cx="25" cy="24" r="4.5" class="ln-c"/></svg>
      <span><mark>Networking</mark></span>
    </a>
    ${courseNavigation(icon, 'networking')}
    <div class="topbar__right">
      <button class="search-trigger" id="search-open" aria-label="Search the course">
        ${icon('search', 15)}<span>Search topics…</span><kbd>Ctrl K</kbd>
      </button>
      <button class="icon-btn search-icon" id="search-open-2" aria-label="Search the course">${icon('search', 17)}</button>
      <a class="icon-btn" href="${dashboardHref}" title="All DevOps courses" aria-label="All courses">${icon('grid', 17)}</a>
      <button class="icon-btn" id="theme-btn" aria-label="Toggle dark mode"></button>
    </div>
  </header>

  <div class="layout" id="layout">
    <div class="scrim" id="scrim"></div>
    <aside class="sidebar" id="sidebar">
      <div class="sidebar__head">
        <span class="sidebar__title">${icon('network', 16)} Sections</span>
        <span class="muted small">${LESSONS.length} sections</span>
      </div>
      <div class="group-chips" id="group-chips"></div>
      <a class="btn btn--sm" href="${networkingTheoryHref}">${icon('book', 13)} Read theory</a>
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
        <div class="badges" id="badges"></div><div id="capture-osi" aria-label="OSI layers" hidden></div>
      </section>

      <section class="card stage" id="stage-card">
        <div id="capture-views" role="group" aria-label="Diagram view" hidden><button class="btn btn--sm" data-view="network">Network</button><button class="btn btn--sm" data-view="sequence">Sequence</button></div>
        <div class="stage__top">
          <div class="metrics" id="metrics"></div><p class="part-title" id="part-title" hidden></p>
          <div class="stage__controls">
            <div id="packet-controls" hidden><select id="packet-speed" aria-label="Packet speed"><option value=".5">0.5×</option><option value="1" selected>1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select><button class="btn btn--sm" id="packet-hop">Step hop</button></div>
            <div class="speed" id="part-speed" role="group" aria-label="Animation speed" hidden><button type="button" id="speed-down" aria-label="Slower">−</button><output id="speed-value" aria-live="polite">1×</output><button type="button" id="speed-up" aria-label="Faster">+</button></div>
            <button class="btn btn--sm" id="replay-btn">${icon('replay', 14)}<span>Replay</span></button>
            <button class="btn btn--sm" id="pause-btn"></button>
            <button class="btn btn--sm btn--icon" id="full-btn" aria-label="Show the diagram full screen">${icon('maximize', 14)}</button>
          </div>
        </div>
        <div id="ip-visual" hidden></div>
        <div class="osi-visual" id="osi-visual" role="group" aria-label="OSI layer stacks" hidden></div>
        <svg class="stage__svg" id="stage-svg" role="img" aria-label="Animated system diagram"></svg>
        <svg id="capture-sequence" role="img" aria-label="Packet sequence diagram" hidden></svg>
        <p id="capture-status" hidden aria-live="polite"></p>
        <section id="capture-flow" hidden></section>
        <div id="fundamentals-concept" hidden></div>
        <div id="packet-label-slot"><div id="packet-label" hidden></div></div><section id="packet-inspector" aria-label="Packet details" hidden></section>
        <div id="http-url" hidden></div>
        <div id="http-beats" hidden><div id="beat-buttons" role="group" aria-label="Animation beats"></div><p id="beat-caption" aria-live="polite"></p></div>
        <div class="legend" id="legend"></div>
        <div class="network-dock" id="network-dock" hidden>
          <div class="term-card" id="term-card" hidden></div>
          <section class="network-status" id="network-status" hidden aria-label="HTTP message status"></section>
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
        <h2 id="g-title"></h2>
        <div class="guide-scroll"><div class="guide__body" id="g-body"></div><div id="guide-media"></div><div id="ip-classifier"></div></div>
        <section id="capture-packet" hidden aria-label="Current packet"></section><dl id="capture-details" hidden></dl>
        <div class="guide__nav">
          <button class="btn" id="back-btn">${icon('left', 15)}<span>Back</span></button>
          <button class="btn btn--primary" id="next-btn"></button>
        </div>
        <div class="hints">${icon('keyboard', 13)} <kbd>←</kbd><kbd>→</kbd> step · <kbd>R</kbd> replay · <kbd>Space</kbd> pause</div>
      </section>
      <details class="card learn-card" open>
        <summary class="eyebrow">You’ll learn</summary>
        <ul class="checklist" id="learn-list"></ul>
            <a class="btn btn--sm learn-practice" id="learn-practice" href="#/practice/lab">Practice this step</a>
      </details>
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
    <div class="modal__search">${icon('search', 17)}<input id="search-input" placeholder="Search sections &amp; topics…" autocomplete="off" /><kbd>Esc</kbd></div>
    <ul class="results" id="search-results"></ul>
  </div>
</div>`;

const stage = new Stage($('#stage-svg'));
const tips = mountTips($('#stage-svg'));
window.__scene = (fraction) => stage.seek?.(fraction); // lets the layout check look at any moment

/** Topic number inside a section: "1.0" is the overview, "1.4" the fourth topic. */
const topicNo = (lesson, step) => `${Number(lesson.chapter.number)}.${step}`;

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
  $('#group-chips').innerHTML = GROUPS.map(([g, label]) => {
    const n = g === 'all' ? CHAPTERS.length : CHAPTERS.filter((c) => c.group === g).length;
    return `<button class="gchip gchip--${g} ${state.group === g ? 'is-active' : ''}" data-group="${g}">${label} <b>${n}</b></button>`;
  }).join('');
  $('#tree').innerHTML = CHAPTERS.filter((ch) => state.group === 'all' || ch.group === state.group).map((ch) => {
    const l = ch.lessonObjs[0];
    const reached = done[l.id] ?? -1;
    const itemsDone = ch.items.filter(([, st]) => reached >= st).length;
    const open = state.open[ch.id];
    const here = state.lesson?.id === l.id || state.lesson?.deepOf?.id === l.id;
    const hereStep = state.lesson?.deepOf?.id === l.id ? state.lesson.deepOf.step : state.step;
    return `
      <div class="chapter ${open ? 'is-open' : ''} ${here ? 'is-here' : ''}">
        <button class="chapter__btn" data-chapter="${ch.id}" aria-expanded="${!!open}">
          ${icon('chevron', 14, 'chev')}
          <span class="chapter__no" style="--folder:${ch.color}">${ch.number}</span>
          <span class="chapter__name">${esc(ch.title)}<small>${esc(ch.tagline)}</small></span>
          <span class="chapter__count">${isDone(l) ? icon('check', 12) : `${itemsDone}/${ch.items.length}`}</span>
        </button>
        <ul class="chapter__lessons">
          <li><a href="#/${l.id}/1" class="lesson-link ${here && hereStep === 0 ? 'is-active' : ''} ${l.outline ? 'is-stub' : ''}"><b class="topic-no">${topicNo(l, 0)}</b><span>Overview</span></a></li>
          ${ch.items.map(([label, st]) => `
            <li><a href="#/${l.id}/${st + 1}" class="lesson-link ${here && hereStep === st ? 'is-active' : ''} ${reached >= st ? 'is-done' : ''} ${l.outline ? 'is-stub' : ''}">
              <b class="topic-no">${topicNo(l, st)}</b><span>${esc(label)}</span>${reached >= st ? `<span class="topic-done" aria-label="Done">${icon('check', 12)}</span>` : ''}</a></li>`).join('')}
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

$('#group-chips').addEventListener('click', (e) => {
  const b = e.target.closest('[data-group]');
  if (!b) return;
  state.group = b.dataset.group;
  store.set('group', state.group);
  renderTree();
});

$('#progress-box').onclick = () => {
  if (confirm('Reset your course progress?')) {
    progress.reset();
    renderTree();
    renderStep();
  }
};

const menu = $('#menu-btn');
const closeDrawer = () => {
  document.body.classList.remove('drawer-open');
  if (menu.getAttribute('aria-expanded') === 'true') menu.focus();
  menu.setAttribute('aria-expanded', 'false');
};
menu.onclick = () => {
  if (document.body.classList.contains('drawer-open')) return closeDrawer();
  document.body.classList.add('drawer-open');
  menu.setAttribute('aria-expanded', 'true');
  $('#sidebar a')?.focus();
};
$('#scrim').onclick = closeDrawer;

// ---------------------------------------------------------------- lesson

let enterAtLastPart = false; // set when Back crosses into the previous topic
function openLesson(lesson, step) {
  const moved = state.lesson !== lesson;
  const changed = moved || state.reload; // coming back from another tab redraws the lesson at the same part
  state.reload = false;
  if (moved || state.step !== step) { state.part = enterAtLastPart ? Infinity : 0; }
  enterAtLastPart = false;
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
  $('#crumbs').innerHTML = l.deepOf ? `<span>${l.chapter.number}. ${esc(l.chapter.title)}</span><span class="sep">/</span><span>Deep dive</span>`
    : `<span>Section ${l.chapter.number} of ${LESSONS.length}</span><span class="sep">/</span><span id="crumb-topic"></span>`;
  $('#lesson-title').innerHTML = `${l.deepOf ? '' : `<span class="section-no">${l.chapter.number}</span>`}${esc(l.title)}`;
  $('#lesson-sub').textContent = l.subtitle;
  $('#badges').innerHTML = `
    <span class="badge badge--orange">${icon('clock', 13)} ${l.minutes} min</span>
    <span class="badge badge--green">${icon('bars', 13)} ${l.level}</span>
    <span class="badge badge--violet">${icon('list', 13)} ${l.deepOf ? `${l.steps.length} steps` : `${l.steps.length - 1} topics`}</span>`;
  $('#legend').innerHTML = l.legend.map((g) => `<span class="legend__item"><i class="dot dot--${g.kind}"></i>${esc(g.label)}</span>`).join('');
  document.title = `${l.title} — Learn Networking`;
}

let playback;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const capturePlayer = createCapturePlayer({
  stage, stageSvg: $('#stage-svg'), sequenceSvg: $('#capture-sequence'),
  controls: $('#capture-views'), panel: $('#capture-flow'), card: $('#capture-packet'), status: $('#capture-status'),
  osi: $('#capture-osi'), esc, reducedMotion,
  navigate: index => { __route.hash = `#/${state.lesson.id}/${index + 1}`; },
});

function drawFrame(lesson, frame) {
  const l = lesson;
  const s = frame;
  // terminal output for this step, rendered as a real (always readable) terminal
  const tp = (s.panels || []).find((p) => p.term);
  const tc = $('#term-card');
  tc.hidden = !tp;
  $('#network-dock').hidden = !tp;
  const status = $('#network-status');
  status.hidden = !playback;
  if (playback) {
    const code = /^(200|404)\b/.test(s.metrics.result.v) ? s.metrics.result.v : '—';
    const details = s.dnsDetails ?? [
      ['Method', s.requestPath ? 'GET' : '—'], ['Path', s.requestPath ?? '—'], ['Status', code],
    ];
    status.innerHTML = '<strong class="eyebrow">Status</strong><dl>' + details.map(([label,value])=>`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('') + '</dl>';
  }
  if (tp) {
    tc.innerHTML = '<div class="term-card__bar"><i></i><i></i><i></i><span>' + esc(tp.title || 'bash') + '</span></div><pre class="term-card__body">' +
      tp.lines.map((l) => l.startsWith('$ ') ? '<span class="tp">$ </span><b>' + esc(l.slice(2)) + '</b>'
        : l.startsWith('# ') ? '<span class="tc">' + esc(l) + '</span>'
        : l.startsWith('! ') ? '<span class="te">' + esc(l.slice(2)) + '</span>'
        : esc(l)).join('\n') + '</pre>';
  }

  // metrics row
  $('#metrics').innerHTML = l.metrics.map((m) => {
    const raw = s.metrics[m.id];
    const v = raw == null ? { v: '—' } : typeof raw === 'object' ? raw : { v: raw };
    return `<div class="metric ${v.tone ? 'metric--' + v.tone : ''}"><span class="metric__label">${icon(m.icon, 11)} ${esc(m.label)}</span><span class="metric__value">${esc(v.v)}</span></div>`;
  }).join('');

}

const packetSpeed = $('#packet-speed');
const savedSpeed = store.get('packet-speed', '1');
packetSpeed.value = ['.5','1','1.5','2'].includes(savedSpeed) ? savedSpeed : '1';
stage.journeySpeed = Number(packetSpeed.value);
packetSpeed.onchange = () => {
  stage.journeySpeed = Number(packetSpeed.value);
  store.set('packet-speed', packetSpeed.value);
};
const inspector = createPacketInspector($('#packet-inspector'), $('#packet-label'), $('#stage-svg'), $('#packet-controls'), esc);
stage.onJourney = state => inspector.update(state, playback?.lesson || stage.lesson, reducedMotion.matches);
stage.onJourneyLabel = inspector.place;
stage.onInspectJourney = () => setPaused(true);
$('#packet-hop').onclick = () => { if (stage.stepJourney()) setPaused(true); };

function showBeat(index, instant = false, selected = false) {
  const { lesson, frames } = playback;
  const frame = frames[index];
  playback.index = index;
  playback.elapsed = frame.after ?? 0;
  const still = reducedMotion.matches;
  drawOsiStack($('#osi-visual'), frame.osi, esc);
  if (frame.deviceScene) drawDeviceLesson($('#ip-visual'),frame.deviceScene);
  else drawIpLesson($('#ip-visual'), frame.ipScene);
  $('#stage-card').classList.toggle('ip-address-only', Boolean((frame.ipScene || frame.deviceScene) && !frame.show.length));
  const concept = $('#fundamentals-concept');
  concept.innerHTML = frame.concept ? renderFundamentalsConcept(frame.concept) : '';
  concept.hidden = !concept.innerHTML;
  drawFrame(lesson, frame);
  $('#beat-caption').textContent = frame.caption;
  $('#stage-svg').setAttribute('aria-label', frame.caption);
  const url = $('#http-url');
  url.hidden = !frame.urlPart;
  if (frame.urlPart) {
    url.innerHTML = [['Scheme','http://'],['Host','example.com'],['Port',':80'],['Path','/index.html']]
      .map(([key,value]) => `<span class="${key === frame.urlPart ? 'url-current' : ''}" data-part="${key}">${value}</span>`).join('') +
      `<small>${frame.urlPart}</small>`;
  }
  stage.show({ ...frame, staged: true, still, selectedBeat: selected, flows: still ? frame.flows.filter(flow => flow.info) : frame.flows,
    panels: (frame.panels || []).filter(panel => !panel.term) }, { instant: instant || still });
  for (const [i, button] of [...$('#beat-buttons').children].entries()) {
    if (i === index) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  }
}

// ---------------------------------------------------------------- parts: one animation each

const SPEEDS = [0.25, 0.5, 0.75, 1, 1.5];
let closeScene = null;
function setSpeed(value) {
  const i = SPEEDS.indexOf(value);
  stage.speed = value;
  store.set('speed', value);
  $('#speed-value').textContent = `${value}×`;
  $('#speed-down').disabled = i === 0;
  $('#speed-up').disabled = i === SPEEDS.length - 1;
}
setSpeed(SPEEDS.includes(store.get('speed', 1)) ? store.get('speed', 1) : 1);
$('#speed-down').onclick = () => setSpeed(SPEEDS[Math.max(0, SPEEDS.indexOf(stage.speed) - 1)]);
$('#speed-up').onclick = () => setSpeed(SPEEDS[Math.min(SPEEDS.length - 1, SPEEDS.indexOf(stage.speed) + 1)]);

function leaveParts() {
  closeScene?.();
  closeScene = null;
  tips.hide();
  document.body.classList.remove('view-parts');
  $('#part-speed').hidden = $('#part-title').hidden = true;
}

function showPart(lesson, parts) {
  const index = state.part = Math.min(state.part, parts.length - 1);
  const part = parts[index];
  closeScene?.();
  tips.hide();
  document.body.classList.add('view-parts');
  document.body.classList.remove('view-http-beats');
  playback = undefined;
  inspector.update(null);
  drawIpLesson($('#ip-visual'), null);
  drawOsiStack($('#osi-visual'), null, esc);
  $('#stage-card').classList.remove('ip-address-only');
  for (const id of ['#fundamentals-concept', '#http-url', '#network-dock']) $(id).hidden = true;
  $('#metrics').replaceChildren();
  $('#part-speed').hidden = $('#part-title').hidden = false;
  $('#part-title').innerHTML = `<b>Part ${index + 1} of ${parts.length}</b> ${esc(part.title)}`;
  $('#stage-svg').setAttribute('aria-label', `Animation: ${part.title}`);
  closeScene = openScene(stage, lesson, part, PART_SCENES[lesson.id], { still: reducedMotion.matches });
  $('#http-beats').hidden = false;
  $('#beat-caption').textContent = '';
  $('#beat-buttons').innerHTML = parts.map((p, i) => `<button type="button" class="part-chip ${i < index ? 'is-seen' : ''}" data-part="${i}" ${i === index ? 'aria-current="step"' : ''}><b>${i + 1}</b>${esc(p.label)}</button>`).join('');
  return part;
}
$('#beat-buttons').addEventListener('click', (event) => {
  const chip = event.target.closest('[data-part]');
  if (chip) { state.part = Number(chip.dataset.part); renderStep(true); $(`#beat-buttons [data-part="${state.part}"]`)?.focus({ preventScroll: true }); }
});

function startBeats(lesson, step, instant) {
  playback = undefined;
  drawIpLesson($('#ip-visual'), null);
  $('#stage-card').classList.remove('ip-address-only');
  drawOsiStack($('#osi-visual'), null, esc);
  $('#fundamentals-concept').hidden = true;
  $('#http-beats').hidden = !step.reveal?.length;
  document.body.classList.toggle('view-http-beats', !!step.reveal?.length);
  if (!step.reveal?.length) {
    $('#http-url').hidden = true;
    $('#stage-svg').setAttribute('aria-label', 'Animated system diagram');
    stage.show({ ...step, panels: (step.panels || []).filter(panel => !panel.term) }, { instant });
    drawFrame(lesson, step);
    return;
  }
  const frames = [step];
  for (const beat of step.reveal) {
    const previous = frames.at(-1);
    frames.push({ ...previous, ...beat, metrics: { ...previous.metrics, ...beat.metrics } });
  }
  playback = { lesson, frames };
  $('#beat-buttons').replaceChildren(...frames.map((frame, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn--sm';
    button.textContent = frame.label;
    button.setAttribute('aria-label', `Beat ${index + 1}: ${frame.label}`);
    button.onclick = () => { showBeat(index, true, true); setPaused(true); };
    return button;
  }));
  showBeat(reducedMotion.matches ? frames.length - 1 : 0, instant);
}

stage.onTick = elapsed => {
  if (!playback || reducedMotion.matches || state.view !== 'learn') return;
  playback.elapsed += elapsed;
  const next = playback.index + 1;
  const minimum = Math.max(0, ...stage.flows.filter(flow => flow.info)
    .map(flow => flow.delay + journeyTime(flow.path.length - 1) + (flow.count - 1) * 400));
  if (playback.frames[next]?.after <= playback.elapsed && stage.time >= minimum) showBeat(next);
};

function replayAnimation() {
  if (playback) showBeat(reducedMotion.matches ? playback.frames.length - 1 : 0, true);
  else stage.replay();
  stage.panX = undefined;
  setPaused(false);
}

function arrangeLessonMedia(section) {
  document.body.classList.toggle('view-section-learn', section);
  const target = section ? $('#guide-media') : $('#stage-card');
  for (const selector of ['#fundamentals-concept', '#network-dock']) {
    const item = $(selector);
    if (item.parentElement !== target) target.append(item);
  }
  if (section !== $('.learn-card').classList.contains('section-checklist')) {
    $('.learn-card').open = !section;
    $('.learn-card').classList.toggle('section-checklist', section);
  }
}

function renderStep(instant = false) {
  const l = state.lesson;
  if (!l) return;
  const i = state.step;
  const s = resolveStep(l, i);
  $('#learn-practice').href = labAddress(null, { topic: l.id, step: i + 1 });
  progress.mark(l.id, i);

  arrangeLessonMedia(!l.deepOf);
  document.body.classList.toggle('view-capture', Boolean(l.capture));
  let part;
  if (s.parts) {
    capturePlayer.close();
    part = showPart(l, s.parts);
    setPaused(false);
  } else if (closeScene) {
    leaveParts();
    stage.load(l);
  }
  if (s.parts) { /* drawn above */ } else if (l.capture) {
    drawIpLesson($('#ip-visual'), null);
  $('#stage-card').classList.remove('ip-address-only');
  drawOsiStack($('#osi-visual'), null, esc);
    $('#fundamentals-concept').hidden = true;
    playback = undefined;
    document.body.classList.remove('view-http-beats');
    for (const id of ['#http-beats', '#http-url', '#network-dock']) $(id).hidden = true;
    capturePlayer.open(l, i);
  } else {
    capturePlayer.close();
    stage.setPaused(state.paused);
    startBeats(l, s, instant);
  }
  const details = $('#capture-details');
  details.hidden = !s.details;
  details.innerHTML = (s.details ?? []).map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('');

  // guide
  const n = l.steps.length;
  $('#g-step').textContent = l.deepOf ? `Step ${i + 1} / ${n}` : `Topic ${topicNo(l, i)}`;
  if (!l.deepOf) $('#crumb-topic').textContent = `${topicNo(l, i)} ${i ? s.title : 'Overview'}`;
  const tag = $('#g-tag');
  tag.className = `tag tag--${s.tag}`;
  tag.textContent = TAGS[s.tag] || s.tag;
  $('#g-title').textContent = part ? part.title : s.title;
  let body = (part ?? s).body.map((p) => `<p>${p}</p>`).join('');
  if (s.callout) {
    const c = CALLOUTS[s.callout.type] || CALLOUTS.key;
    body += `<div class="callout callout--${s.callout.type}"><span class="callout__icon">${icon(c.icon, 15)}</span><div><span class="eyebrow">${c.label}</span><p>${s.callout.text}</p></div></div>`;
  }
  if (part) {
    body = `<p class="part-of">${i ? esc(s.title) : 'Overview'} · part ${state.part + 1} of ${s.parts.length}</p>` + body
      + `<div class="callout callout--key"><span class="callout__icon">${icon('sparkles', 15)}</span><div><span class="eyebrow">Key idea</span><p>${part.key}</p></div></div>`
      + `<div class="part-example"><span class="eyebrow">Example</span><p>${part.example}</p></div>`;
  }
  if (s.changes?.length) {
    body += `<span class="eyebrow changes__title">What changed</span><ul class="changes">${s.changes.map((c) => `<li><b class="op op--${{ '+': 'add', '-': 'rem', '~': 'mod', '!': 'rem', '=': 'add' }[c.op] || 'mod'}">${esc(c.op)}</b>${esc(c.text)}</li>`).join('')}</ul>`;
  }
  if (s.facts) body += '<h3>Protocol facts</h3><dl class="https-facts">' + s.facts.map(([key,value]) => `<div><dt>${esc(key)}</dt><dd>${esc(value)}</dd></div>`).join('') + '</dl>';
  if (s.deep) body = `<p class="deep-link"><a class="btn btn--sm" href="#/${esc(s.deep.id)}/1">${icon('play', 13)} Open the ${esc(s.deep.title)} packet walkthrough</a></p>` + body;
  if (s.lessonMap) body += '<nav class="lesson-map" aria-label="Topics in this section"><h3>Topics in this section</h3><ul>' + l.learn.map(item => `<li><a href="#/${esc(l.id)}/${item.at + 1}"><b class="topic-no">${topicNo(l, item.at)}</b>${esc(item.text)}</a></li>`).join('') + '</ul></nav>';
  if (l.capture && i) body = `<p class="capture-subtitle">${esc(s.subtitle)}</p>` + body;
  if (l.capture) $('#g-step').textContent = i ? `Step ${i} of ${n - 1}` : 'Protocol overview';
  const bodyEl = $('#g-body');
  bodyEl.innerHTML = body;
  const classifier = $('#ip-classifier');
  if (s.classifier) mountAddressClassifier(classifier);
  else if (s.questions || s.planner) mountSubnetPractice(classifier, s);
  else if (s.deviceQuestions || s.buildDevices) mountDevicePractice(classifier,s);
  else classifier.replaceChildren();
  bodyEl.classList.remove('fade-in');
  void bodyEl.offsetWidth;
  bodyEl.classList.add('fade-in');

  const nextPart = s.parts?.[state.part + 1];
  const atEnd = i === n - 1 && !nextPart;
  const nextLesson = LESSONS[LESSONS.indexOf(l) + 1];
  const nextLabel = atEnd
    ? l.deepOf ? `Back to ${l.deepOf.title}` : nextLesson ? `Next section` : 'Finish'
    : nextPart ? `Next: ${nextPart.label}`
    : `Next: ${l.deepOf ? '' : `${topicNo(l, i + 1)} `}${l.steps[i + 1].short}`;
  for (const id of ['#next-btn', '#m-next']) {
    $(id).innerHTML = `<span>${esc(!l.deepOf && !atEnd && !s.parts && id === '#next-btn' ? 'Next' : nextLabel)}</span>${icon('right', 15)}`;
    $(id).title = nextLabel;
  }
  for (const id of ['#back-btn', '#m-back']) $(id).disabled = i === 0 && !(part && state.part > 0);

  // stepper
  const reached = progress.reached(l.id);
  $('#step-count').textContent = `Step ${i + 1} of ${n}`;
  $('#stepper').innerHTML = l.steps.map((st, k) => `
    <li class="${k < i ? 'is-past' : ''} ${k === i ? 'is-current' : ''} ${k <= reached ? 'is-seen' : ''}">
      <button data-step="${k}" title="${esc(st.title)}" aria-label="${l.deepOf ? `Step ${k + 1}` : `Topic ${topicNo(l, k)}`}: ${esc(st.title)}" ${k === i ? 'aria-current="step"' : ''}><span class="num">${l.deepOf ? k + 1 : topicNo(l, k)}</span><span class="lbl">${esc(st.short)}</span></button>
    </li>`).join('');
  const list = $('#stepper'), cur = list.querySelector('.is-current');
  if (cur && !l.deepOf) $('#step-count').textContent = i ? `Topic ${i} of ${n - 1} · ${s.title}` : `Overview · ${n - 1} topics`;
  if (cur) list.scrollLeft = cur.offsetLeft - list.clientWidth / 2 + cur.offsetWidth / 2;

  // checklist
  $('#learn-list').innerHTML = l.learn.map((it) => `<li class="${i >= it.at || reached >= n - 1 ? 'is-checked' : ''}"><span class="box">${icon('check', 11)}</span>${esc(it.text)}</li>`).join('');
}

function go(delta) {
  const l = state.lesson;
  if (!l) return;
  const parts = l.steps[state.step].parts;
  if (parts?.[state.part + delta]) { state.part += delta; renderStep(true); return; }
  const target = state.step + delta;
  if (target >= l.steps.length) {
    if (l.deepOf) { __route.hash = `#/${l.deepOf.id}/${l.deepOf.step + 1}`; return; }
    const next = LESSONS[LESSONS.indexOf(l) + 1];
    if (next) __route.hash = `#/${next.id}/1`;
    return;
  }
  if (target < 0) return;
  enterAtLastPart = delta < 0;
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
$('#replay-btn').onclick = replayAnimation;
$('#full-btn').onclick = () => {
  const card = $('#stage-card');
  if (document.fullscreenElement) document.exitFullscreen();
  else card.requestFullscreen?.();
};

// ---------------------------------------------------------------- other views

const VIEWS = ['play', 'cheats'];


let disposeClassroom;
let viewRevision = 0;

function renderOther(view) {
  const box = $('#other-view');
  if (view === 'classroom') {
    const revision = viewRevision;
    box.textContent = 'Opening Whiteboard…';
    import('../../shared/classroom/classroom.js').then(({ mountClassroom }) => {
      if (revision !== viewRevision) return;
      disposeClassroom = mountClassroom(box, {
        courseId: 'networking',
        id: __route.hash.split('/')[3],
        openSections: () => menu.click(),
        loadEditor: async () => (await import('../../shared/classroom/editor.js')).mountEditor,
      });
    }).catch(() => {
      if (revision === viewRevision) box.textContent = 'Whiteboard did not load. Try refreshing this page.';
    });
    return;
  }
  if (view === 'practice') {
    const route = practiceRoute(__route.hash);
    if (/^#\/practice(?:\/home)?\/?$/.test(__route.hash) && !Object.values(practiceData).some(items => items.length)) {
      box.innerHTML = `<section class="course-practice-home">
        <h1>Networking practice</h1>
        <div class="card"><h2>Theory</h2><a class="btn btn--primary" href="${networkingTheoryHref}">Read networking theory</a></div>
      </section>`;
    } else renderCoursePractice(box, route);
    return;
  }
  if (view === 'play') { renderPlaygroundUnavailable(box); return; }
  if (view === 'cheats') {
    box.innerHTML = `
      <section class="lesson-head"><div class="lesson-head__text"><h1>Cheat Sheets</h1><p class="subtitle">Numbers, tables and commands network engineers use every day.</p></div></section>
      <div class="cheats">${CHEATS.map(([t, lesson, rows]) => `
        <section class="card cheat"><div class="cheat__head"><span class="eyebrow">${esc(t)}</span><a class="question__lesson" href="#/${lesson}/1">${icon('book', 12)} Section ${lessonById(lesson).chapter.number}</a></div>
          <dl>${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        </section>`).join('')}</div>`;
    return;
  }
}

function setView(view) {
  viewRevision++;
  disposeClassroom?.();
  disposeClassroom = undefined;
  document.body.classList.toggle('view-classroom', view === 'classroom');
  document.body.classList.toggle('section-sidebar-overlay', view === 'classroom');
  closeDrawer();
  state.view = view;
  stage.setPaused(view !== 'learn' || state.paused);
  document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('is-active', t.dataset.view === view));
  const learn = view === 'learn';
  document.body.classList.toggle('view-other', !learn);
  document.body.classList.toggle('view-practice', view === 'practice');
  $('#learn-view').hidden = !learn;
  $('#guide').hidden = !learn;
  $('#other-view').hidden = learn;
  if (!learn) { if (closeScene) { leaveParts(); state.reload = true; } inspector.update(null); document.body.classList.remove('view-section-learn'); capturePlayer.close(); document.body.classList.remove('view-capture'); playback = undefined; document.body.classList.remove('view-http-beats'); renderOther(view); }
}

connectCourseNavigation();

document.querySelector('.tabs').addEventListener('click', (e) => {
  const t = e.target.closest('.tab[data-view]');
  if (!t) return;
  if (t.dataset.view === 'learn') __route.hash = state.lesson ? `#/${state.lesson.id}/${state.step + 1}` : '#/';
  else if (t.dataset.view === 'classroom') __route.hash = '#/practice/classroom';
  else __route.hash = t.dataset.view === 'practice' ? '#/practice' : `#/${t.dataset.view}`;
});

// ---------------------------------------------------------------- search

const searchIndex = LESSONS.flatMap((l) => [
  { lesson: l, step: 0, title: `${l.chapter.number} ${l.title}`, meta: `${l.steps.length - 1} topics`, text: `${l.chapter.number} ${l.title} ${l.subtitle}`.toLowerCase(), kind: 'lesson' },
  ...(l.stub ? [] : l.steps.map((s, i) => ({ lesson: l, step: i, title: l.deepOf ? s.title : `${topicNo(l, i)} ${i ? s.title : 'Overview'}`, meta: l.title, text: `${topicNo(l, i)} ${s.title} ${s.short} ${s.body.join(' ')}`.toLowerCase().replace(/<[^>]+>/g, ''), kind: 'step' }))),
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
  if (!e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest('button, a[href], select') && capturePlayer.key(e.key.toLowerCase())) { e.preventDefault(); return; }
  if (e.key === 'ArrowRight' && state.paused && stage.stepJourney()) return;
  if (e.key === 'ArrowRight') go(1);
  else if (e.key === 'ArrowLeft') go(-1);
  else if (e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey) { replayAnimation(); }
  else if (e.key === ' ' && (!playback || !e.target.closest('button, a[href]'))) { e.preventDefault(); setPaused(!state.paused); }
});

// ---------------------------------------------------------------- routing: #/lesson-id/step

function route() {
  if (/^#\/practice\/classroom(?:\/[\w-]+)?\/?$/.test(__route.hash)) {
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
  const lesson = (m && lessonById(m[1])) || lessonById(store.get('last', 'fundamentals')) || LESSONS[0];
  const step = m && m[2] ? +m[2] - 1 : 0;
  setView('learn');
  store.set('last', lesson.id);
  openLesson(lesson, step);
}
window.addEventListener('hashchange', route);
route();

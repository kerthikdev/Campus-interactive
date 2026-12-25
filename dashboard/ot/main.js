import { route as __route } from '../../shared/clean-url.js';
import { icon } from '../../linux/src/icons.js';
import { renderTopbar } from '../src/topbar.js';
import { Stage, GIT_ART, KINDS } from '../../git/src/stage.js';
import { DOMAINS, LESSONS, TOPICS } from './course.js';
import './ot.css';
import { drawTankWater } from './art3d-ot.js';
import { drawFx, setFxSpeed } from './fx.js';

import { tracks } from './tracks.js';

// OT-only SVG stills are added to the existing Stage engine at runtime. They do not
// change the Git course's shared renderer or visuals.
GIT_ART.otSensor = ['Industrial process sensor', 'server', [
  ['side', 'M-31-52 0-68 31-52v37L0 1-31-15Z'],
  ['top', 'M-31-52 0-69 31-52 0-35Z'],
  ['paper', 'M-23-49 0-61 23-49v17L0-20-23-32Z'],
  ['line', 'M-16-46 0-54 16-46v9L0-29-16-37Z M-9-43v5m5-8v6m5-10v7M0-68v-12m-6 0h12M-22-8h44'],
  ['deep', 'M-4-20v46m8-46v46m-13-8h18m-13 13h8'],
]];
KINDS.otSensor = { shape: 'otSensor', tone: 'server', s: 4.2, h: 2.0 };
GIT_ART.otTank = ['Isometric process tank', 'server', [
  ['side', 'M-38-48v72a38 18 0 0 0 76 0v-72a38 18 0 0 0-76 0Z'],
  ['top', 'M-38-48a38 18 0 1 0 76 0a38 18 0 1 0-76 0Z'],
  ['paper', 'M-35-15a35 16 0 0 0 70 0v39a35 16 0 0 1-70 0Z'],
  ['line', 'M-35-15a35 16 0 0 0 70 0M-35-15v39m70-39v39'],
]];
KINDS.otTank = { shape: 'otTank', tone: 'server', s: 4.8, h: 2.4 };
GIT_ART.otPLC = ['Programmable logic controller', 'server', [
  ['side', 'M-49-43 0-66 49-43v66L0 46-49 23Z'],
  ['top', 'M-49-43 0-69 49-43 0-17Z'],
  ['paper', 'M-30-43 0-58 30-43 0-27Z'],
  ['line', 'M-24-8h48M-24 3h48M-24 14h48M-39-42v13m78-13v13m-39 25v34'],
]];
KINDS.otPLC = { shape: 'otPLC', tone: 'lb', s: 4.4, h: 2.2 };
GIT_ART.otValve = ['Industrial valve actuator', 'server', [
  ['side', 'M-42-26 0-46 42-26v39L0 34-42 13Z'],
  ['top', 'M-42-26 0-48 42-26 0-4Z'],
  ['paper', 'M-30-23 0-39 30-23 0-8Z'],
  ['line', 'M0-4v-35m-11 5h22M-18 8h36M-8-39v-13m16 13v-13m-26-4h36'],
]];
KINDS.otValve = { shape: 'otValve', tone: 'cache', s: 4.0, h: 1.8 };
KINDS.otAttacker = { shape: 'otAttacker', tone: 'hot', s: 4.2, h: 2.0 };
KINDS.otPressure = { shape: 'otPressure', tone: 'server', s: 4.2, h: 2.0 };
KINDS.otFlow = { shape: 'otFlow', tone: 'server', s: 4.2, h: 1.6 };
KINDS.otTemp = { shape: 'otTemp', tone: 'server', s: 4.2, h: 2.0 };
KINDS.otSwitch = { shape: 'otSwitch', tone: 'server', s: 4.2, h: 1.8 };
KINDS.otHandheld = { shape: 'otHandheld', tone: 'server', s: 4.2, h: 2.0 };
KINDS.otVFD = { shape: 'otVFD', tone: 'server', s: 4.2, h: 2.2 };
KINDS.otMotor = { shape: 'otMotor', tone: 'server', s: 4.4, h: 1.8 };
KINDS.otRTU = { shape: 'otRTU', tone: 'server', s: 4.4, h: 2.4 };
KINDS.otIED = { shape: 'otIED', tone: 'server', s: 4.2, h: 2.2 };
KINDS.otBreaker = { shape: 'otBreaker', tone: 'server', s: 4.2, h: 2.4 };
KINDS.otConsole = { shape: 'otConsole', tone: 'server', s: 4.6, h: 1.9 };
KINDS.otRack = { shape: 'otRack', tone: 'server', s: 4.0, h: 2.6 };
for (const [k, s, h] of [['otEWS', 4.6, 2.0], ['otServer', 4.2, 2.2], ['otHistorian', 4.4, 2.2], ['otDomain', 4.2, 2.3], ['otNAS', 4.2, 2.0],
  ['otGateway', 4.2, 1.9], ['otMast', 4.2, 2.6], ['otFirewall', 4.2, 1.9], ['otIDS', 4.2, 1.8], ['otSIEM', 4.4, 2.0], ['otFile', 4.0, 1.4], ['otUSB', 3.8, 1.3],
  ['otChip', 4.0, 1.3], ['otCloud', 4.4, 2.0], ['otNetSwitch', 4.2, 1.5], ['otPerson', 3.8, 2.0]]) KINDS[k] = { shape: k, tone: 'server', s, h };

const key = 'ot:learn-progress';
const read = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved?.lessons) return saved;
    if (saved && Number.isInteger(saved.step)) return { lessons: { 'ot-introduction': { step: saved.step, furthest: saved.step, done: Boolean(saved.done) } } };
  } catch {}
  return { lessons: {} };
};
const save = (value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };
let progress = read();
// Deep links from the dashboard: #/<sectionId>/<step>
const fromHash = () => {
  const [, id, n] = __route.hash.match(/^#\/([\w-]+)(?:\/(\d+))?/) || [];
  const index = LESSONS.findIndex((l) => l.id === id);
  return index < 0 ? null : { index, step: n ? Number(n) - 1 : null };
};
const linked = fromHash();
let lessonIndex = linked?.index ?? 0;
let lesson = LESSONS[lessonIndex];
let current = Math.max(0, Math.min(lesson.steps.length - 1, linked?.step ?? (progress.lessons[lesson.id]?.step || 0)));
let runFurthest = current;
let beat = 0;
// A step may hold several animated beats; `view()` is what is on screen now.
const beatsOf = (st) => st?.beats || null;
const view = () => { const st = lesson.steps[current]; const b = beatsOf(st); return b ? { ...st, ...b[beat] } : st; };
let lessonPlayback = false;
let playbackTimer = null;
let playbackDeadline = 0;
let playbackRemaining = 0;
const PLAYBACK_STEP_MS = 7000;
// Mirror progress into the dashboard's per-course keys so the OT cards and rings stay in step.
function syncDashboard() {
  const course = lessonLocation(lessonIndex).topic.domain.id;
  const prefix = `ot-${course}:`;
  try {
    const p = JSON.parse(localStorage.getItem(prefix + 'progress') || '{}');
    p[lesson.id] = Math.max(p[lesson.id] ?? -1, progress.lessons[lesson.id].furthest);
    localStorage.setItem(prefix + 'progress', JSON.stringify(p));
    localStorage.setItem(prefix + 'last', JSON.stringify(lesson.id));
  } catch {}
}
addEventListener('hashchange', () => {
  const target = fromHash();
  if (!target) return;
  if (target.index !== lessonIndex) { lessonIndex = target.index; lesson = LESSONS[lessonIndex]; current = 0; runFurthest = 0; loadStageLayout(); }
  if (target.step != null && target.step !== current) show(target.step);
});
const lessonByTopic = new Map(LESSONS.map((l, i) => [l.id, i]));
function lessonLocation(index) {
  const topic = TOPICS.find((t) => t.id === LESSONS[index]?.id) || TOPICS[0];
  return { domainIndex: topic.di, topicIndex: topic.ti, topic };
}

// Edge labels and moving-flow labels both default to the middle of a link, so when a flow
// travels along a labelled edge the two pills land on top of each other. Keep the flow's.
// A flow label sits on one leg of its path; short legs push it onto the node drawings,
// so unless the lesson chose a leg, use the longest one.
function withLongestLeg(f) {
  if (!f.label || !f.path || f.path.length < 3 || f.labelSeg !== undefined) return f;
  const at = (id) => stage.nodeEls?.[id]?.n;
  let best = 0, bestLen = -1;
  for (let i = 0; i < f.path.length - 1; i++) {
    const a = at(f.path[i]), b = at(f.path[i + 1]);
    if (!a || !b) continue;
    const len = Math.hypot(a.x - b.x, a.y - b.y);
    if (len > bestLen) { bestLen = len; best = i; }
  }
  return { ...f, labelSeg: best };
}

// Laptop-style nodes (HMI, workstations) wear their name as a pill right where links
// arrive, so slide a centred link pill toward the other end of that link.
function awayFromTags(item) {
  if (!item.label || (item.labelAt ?? 0.5) !== 0.5) return item;
  const tagged = (id) => stage.nodeEls?.[id]?.n?.kind === 'client';
  let a, b;
  if (item.path) { const leg = Math.min(item.labelSeg ?? 0, item.path.length - 2); a = item.path[leg]; b = item.path[leg + 1]; }
  else { a = item.from; b = item.to; }
  if (tagged(b) && !tagged(a)) return { ...item, labelAt: 0.36 };
  if (tagged(a) && !tagged(b)) return { ...item, labelAt: 0.64 };
  return item;
}

function separateLabels(edges = [], flows = []) {
  const busy = new Set();
  const outFlows = flows.map((raw) => {
    const f = withLongestLeg(raw);
    if (!f.label || !f.path) return f;
    const leg = Math.min(f.labelSeg ?? 0, f.path.length - 2);
    const a = f.path[leg], b = f.path[leg + 1];
    const hit = edges.some((e) => e.label && ((e.from === a && e.to === b) || (e.from === b && e.to === a)));
    if (!hit) return f;
    busy.add(`${a}|${b}`); busy.add(`${b}|${a}`);
    return f;
  });
  // The moving label already names this link, so the static one would only crowd it.
  const outEdges = edges.map((e) => (e.label && busy.has(`${e.from}|${e.to}`) ? { ...e, label: undefined } : e));
  return { edges: outEdges.map(awayFromTags), flows: outFlows.map(awayFromTags) };
}

// Short names ("Pump station", "Operator HMI") would wrap onto the subtitle; keep them on one line.
const oneLine = (text) => (typeof text === 'string' && text.length <= 18 ? text.replace(/ /g, '\u00a0') : text);
function stageLabels(labels = {}) {
  const out = {};
  for (const [id, node] of Object.entries(lesson.nodes || {})) out[id] = oneLine(labels[id] ?? node.label);
  return out;
}

function declutter(step) {
  // Ground zones are drawn for the wide isometric layout; the phone layout is vertical.
  if (matchMedia('(max-width: 680px)').matches && step.zones) {
    step = { ...step, zones: undefined, reveal: step.reveal?.map(({ zones, ...frame }) => frame) };
  }
  const base = separateLabels(step.edges, step.flows);
  const reveal = step.reveal?.map((frame) => {
    const fixed = frame.edges || frame.flows ? separateLabels(frame.edges || step.edges, frame.flows || step.flows) : {};
    return { ...frame, ...fixed, labels: stageLabels({ ...step.labels, ...frame.labels }) };
  });
  return { ...step, ...base, labels: stageLabels(step.labels), ...(reveal ? { reveal } : {}) };
}

// Keep the two comparison rows fixed while the lesson changes focus.
// ---- keep link/flow label pills off device names ----
// Short links between stacked devices can leave a label pill sitting on a node's name or
// subtitle. After each draw, slide any colliding pill to the nearest clear spot beside its
// line (small vertical / sideways steps), keeping its original spot when it is already clear.
const PILL_STEPS = [[0, 0], [0, -16], [0, 16], [0, -30], [0, 30], [-46, 0], [46, 0], [0, -44], [0, 44], [-46, -24], [46, -24], [-46, 24], [46, 24], [-80, 0], [80, 0], [0, -60], [0, 60], [-80, -40], [80, -40], [-80, 40], [80, 40], [-120, 0], [120, 0]];
function clearPills() {
  const svg = stage.svg;
  const ctm = svg.getScreenCTM();
  if (!ctm) return;
  const k = ctm.a || 1;
  const shown = (e) => { for (let n = e; n && n !== svg; n = n.parentNode) { const cs = getComputedStyle(n); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05) return false; } return true; };
  const box = (e, pad = 3) => { const r = e.getBoundingClientRect(); return [r.left - pad, r.top - pad, r.right + pad, r.bottom + pad]; };
  const hit = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  const blocks = [...svg.querySelectorAll('.node:not(.is-hidden) .node__label, .node:not(.is-hidden) .node__sub, .node:not(.is-hidden) .pill--label')]
    .filter((e) => (e.textContent || '').trim() && shown(e)).map((e) => box(e));
  // Animation badges count even while they are still waiting to fade in (their place is fixed).
  for (const e of svg.querySelectorAll('.ot-fx--over .fx-badge')) { const r = e.getBoundingClientRect(); if (r.width) blocks.push(box(e, 4)); }
  // Device art is an obstacle too (slightly shrunk: an isometric model leaves its box corners empty).
  const arts = [...svg.querySelectorAll('.node:not(.is-hidden) .node__body')].filter(shown).map((e) => {
    const [l, t, r, bt] = box(e, 0), sx = (r - l) * 0.12, sy = (bt - t) * 0.08;
    return [l + sx, t + sy, r - sx, bt - sy];
  });
  const pills = [...svg.querySelectorAll('.labels .pill')].filter(shown);
  for (const g of pills) {
    if (!g.dataset.ox) {
      const m = /translate\(([-\d.]+)[ ,]([-\d.]+)\)/.exec(g.getAttribute('transform') || '');
      if (!m) continue;
      g.dataset.ox = m[1]; g.dataset.oy = m[2];
    }
    const ox = +g.dataset.ox, oy = +g.dataset.oy;
    g.setAttribute('transform', `translate(${ox},${oy})`);
    const base = box(g, 2);
    let best = null;
    for (const [dx, dy] of PILL_STEPS) {
      const b = [base[0] + dx * k, base[1] + dy * k, base[2] + dx * k, base[3] + dy * k];
      const cost = blocks.reduce((sum, o) => sum + hit(b, o), 0) + arts.reduce((sum, o) => sum + hit(b, o) * 0.7, 0) + (Math.abs(dx) + Math.abs(dy)) * 0.05;
      if (!best || cost < best.cost - 0.5) best = { dx, dy, cost, b };
      if (cost === 0) break;
    }
    g.setAttribute('transform', `translate(${ox + best.dx},${oy + best.dy})`);
    blocks.push(best.b);
  }
}
let pillTimers = [];
function schedulePillClear() {
  pillTimers.forEach(clearTimeout);
  clearPills();
  pillTimers = [120, 700].map((t) => setTimeout(clearPills, t));
}

function showDiagram(step, instant) {
  step = declutter(step);
  const comparison = lesson.id === 'ot-it-vs-ot-security';
  const svg = stage.svg;
  const { domainIndex } = lessonLocation(lessonIndex);
  document.querySelector('#diagram-kind').textContent = lesson.diagramLabel
    || (lesson.id === 'ot-introduction' ? 'Control loop' : comparison ? 'IT & OT security' : DOMAINS[domainIndex].title);
  svg.setAttribute('aria-label', [step.title, step.example].filter(Boolean).join('. '));
  if (!comparison) return stage.show(step, { instant });

  stage.show({ ...step, still: matchMedia('(prefers-reduced-motion: reduce)').matches }, { instant: true });
  // The Stage normally trims against ground footprints. Use the visible faces
  // here, with a separate vertical link for the gateway's forwarding decision.
  const routes = {
    'identity-office': [[-59,-112],[57,-112]],
    'plc-valve': [[-96,102],[99,102]],
    'engineer-boundary': [[40,-112],[-64,-112]],
    'boundary-plc': [[-145,-38],[-145,39]],
  };
  const captions = {
    'identity-office': 'Sign-in', 'plc-valve': 'CLOSE',
    'engineer-boundary': 'Read', 'boundary-plc': 'Approved',
  };
  const focus = step.flows[0]?.path;
  for (const id of step.show) {
    stage.nodeEls[id].g.classList.toggle('ot-context', Boolean(focus && !focus.includes(id)));
  }
  const paths = new Map();
  step.edges.forEach(({from, to}, i) => {
    const key = from + '-' + to;
    const points = routes[key];
    const line = stage.layers.edges.children[i];
    line.setAttribute('points', points.join(' '));
    const label = document.createElementNS(svg.namespaceURI, 'text');
    const [[x1,y1],[x2,y2]] = points;
    const vertical = x1 === x2;
    label.setAttribute('x', vertical ? x1 + 15 : (x1 + x2) / 2);
    label.setAttribute('y', (y1 + y2) / 2 + (vertical ? 6 : -16));
    label.setAttribute('text-anchor', vertical ? 'start' : 'middle');
    label.setAttribute('class', 'ot-signal');
    label.textContent = captions[key];
    stage.layers.labels.append(label);
    if (focus && !focus.includes(from)) {
      line.classList.add('ot-context');
      label.classList.add('ot-context');
    }
    paths.set(key, points);
  });
  // Travel only on visible segments, with a handoff at the gateway.
  stage.layers.packets.setAttribute('transform', 'translate(0 4)');
  for (const flow of stage.flows) {
    flow.total = 0;
    flow.segs = flow.path.slice(1).map((to, leg) => {
      const [a,b] = paths.get(flow.path[leg] + '-' + to);
      const start = flow.total;
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      flow.total += len;
      return { a, b, start, len, leg };
    });
  }
  const view = [-275, -240, 550, 460];
  stage.target = view;
  stage.camFrom = [...view];
  stage.view = [...view];
  svg.setAttribute('viewBox', view.join(' '));
}

function setPauseButton(paused) {
  const button = document.querySelector('#pause');
  button.dataset.paused = String(paused);
  button.innerHTML = `${icon(paused ? 'play' : 'pause', 13)} ${paused ? 'Play' : 'Pause'}`;
}
function stopLessonPlayback() {
  clearTimeout(playbackTimer);
  playbackTimer = null;
  playbackDeadline = 0;
  playbackRemaining = 0;
  lessonPlayback = false;
}
function scheduleLessonPlayback(delay = PLAYBACK_STEP_MS) {
  clearTimeout(playbackTimer);
  delay /= speed;
  playbackRemaining = delay;
  playbackDeadline = Date.now() + delay;
  playbackTimer = setTimeout(() => {
    playbackTimer = null;
    if (!lessonPlayback || stage.paused) return;
    const beats = beatsOf(lesson.steps[current]);
    if (current >= lesson.steps.length - 1 && (!beats || beat >= beats.length - 1)) {
      stopLessonPlayback();
      return;
    }
    if (beats && beat < beats.length - 1) show(current, { playback: true, beat: beat + 1 });
    else show(current + 1, { playback: true });
    scheduleLessonPlayback();
  }, delay);
}

document.querySelector('#app').innerHTML = `
  <div class="ot-app">
    ${renderTopbar({ active: 'ot', tracks, courseById: () => null, homeHref: '../#/tracks' })}
    <main class="ot-layout">
      <aside class="ot-sidebar" aria-label="OT syllabus">
        <details class="ot-outline" open>
        <summary class="ot-sidebar__head"><span class="eyebrow">OT COURSES</span><span class="muted small">${LESSONS.length} / ${TOPICS.length} live</span></summary>
        <div class="ot-tree">${DOMAINS.map((domain, di) => `
          <section class="ot-domain">
            <h2><span>${String(di + 1).padStart(2, '0')}</span>${domain.title}<em class="ot-level">${domain.level}</em></h2>
            <ul>${domain.topics.map((item, ti) => {
              const topic = item.title;
              const index = lessonByTopic.get(item.id) ?? -1;
              const ready = index >= 0;
              const saved = ready ? progress.lessons[LESSONS[index].id] : null;
              if (!ready) return `<li><details class="ot-soon-item"><summary class="ot-topic ot-topic--soon"><span class="ot-topic__state">${ti + 1}</span><span>${topic}</span><em class="ot-soon">outline</em></summary>
                <div class="ot-outline-card"><p>${item.summary}</p><ul>${item.subtopics.map((x) => `<li>${x}</li>`).join('')}</ul></div></details></li>`;
              return `<li><${ready ? 'button' : 'div'} ${ready ? `type="button" data-lesson="${index}" class="ot-topic ${lessonIndex === index ? 'is-active' : ''}" ${lessonIndex === index ? 'aria-current="step"' : ''}` : 'class="ot-topic ot-topic--soon"'}>
                <span class="ot-topic__state">${saved?.done ? '✓' : String(ti + 1)}</span>
                <span>${topic}</span>${ready ? (saved?.done ? '<small>Completed</small>' : saved ? `<small>Step ${saved.step + 1} of ${LESSONS[index].steps.length}</small>` : '') : '<em class="ot-soon">soon</em>'}
              </${ready ? 'button' : 'div'}></li>`;
            }).join('')}</ul>
          </section>`).join('')}</div>
        </details>
        <a class="btn ot-syllabus" href="./?view=syllabus">${icon('book', 14)} Full OT syllabus</a>
      </aside>

      <section class="ot-content">
        <div class="ot-crumb"><a href="../#/tracks">All tracks</a><span>/</span><a href="../#/ot">OT</a><span>/</span><span id="domain-crumb">OT Fundamentals</span></div>
        <header class="ot-lesson-head">
          <div><span class="eyebrow" id="lesson-eyebrow"></span><h1 id="lesson-title"></h1><p id="lesson-subtitle"></p></div>
          <span class="ot-time" id="lesson-time"></span>
        </header>

        <div class="ot-planbar" id="planbar">
          <div class="ot-planbar__head"><span class="eyebrow">Lesson plan</span><span class="ot-planbar__count" id="map-count"></span></div>
          <div class="ot-planbar__track">
            <button type="button" class="ot-planbar__arrow" id="plan-prev" aria-label="Show earlier steps">‹</button>
            <nav class="ot-stepper" id="stepper" aria-label="Steps in this lesson"></nav>
            <button type="button" class="ot-planbar__arrow" id="plan-next" aria-label="Show later steps">›</button>
          </div>
        </div>
        <div class="ot-workspace">
          <section class="ot-stage card" aria-label="Animated industrial control diagram">
            <div class="ot-stage__top"><span class="ot-stage__label">${icon('network', 14)} <span id="diagram-kind">Control loop</span></span>
              <div class="ot-stage__controls"><button class="btn btn--sm" id="replay" aria-label="Replay the lesson from the first step">${icon('replay', 13)} Replay</button><button class="btn btn--sm" id="pause" data-paused="false">${icon('pause', 13)} Pause</button><span class="ot-speed" role="group" aria-label="Animation speed" title="Animation speed"><button type="button" class="ot-speed__btn" id="speed-down" aria-label="Slower">−</button><output id="speed-value" class="ot-speed__value" aria-live="polite">1×</output><button type="button" class="ot-speed__btn" id="speed-up" aria-label="Faster">+</button></span><span class="ot-zoom" role="group" aria-label="Camera"><button class="btn btn--sm" id="zoom-out" aria-label="Zoom out" title="Zoom out (Ctrl + scroll)">−</button><button class="btn btn--sm" id="zoom-fit" aria-label="Fit the scene" title="Fit the scene">Fit</button><button class="btn btn--sm" id="zoom-in" aria-label="Zoom in" title="Zoom in (Ctrl + scroll)">+</button></span></div>
            </div>
            <svg id="diagram" class="ot-stage__svg" role="img" aria-label="Animated OT system diagram"></svg>
            <div class="ot-legend"><span><i class="ot-dot ot-dot--input"></i> measurement / command</span><span><i class="ot-dot ot-dot--result"></i> status / response</span></div>
          </section>

          <aside class="ot-step-card card">
            <div class="ot-step-card__top"><span class="eyebrow">STEP</span><span id="step-count"></span></div>
            <div class="ot-progress"><i id="progress-bar"></i></div>
            <div class="ot-guide" aria-live="polite"><span class="ot-tag" id="step-tag"></span><h2 id="beat-title"></h2><p id="beat-copy"></p><div class="ot-callout" id="callout"></div><div class="ot-example" id="step-example" hidden><span>Scenario</span><code></code></div></div>
            <div class="ot-card-parts" id="card-parts" hidden></div>
            <div class="ot-step-card__actions"><button class="btn" id="prev">← Previous</button><button class="btn btn--primary" id="next">Next step →</button></div>
            <p class="ot-save-note">Saved in this browser · use ← → keys</p>
          </aside>
        </div>

      </section>
    </main>
  </div>`;

document.querySelector('.hub-nav .is-active')?.scrollIntoView({ block: 'nearest', inline: 'center' });
if (matchMedia('(max-width: 680px)').matches) {
  document.querySelector('.ot-outline')?.removeAttribute('open');
  document.querySelector('.ot-map')?.removeAttribute('open');
}

// Lesson plan strip: one row of steps, scrolled so the active step sits in the middle.
let planbarReady = false;
function centreActiveStep(smooth) {
  const bar = document.querySelector('#stepper'), item = bar?.querySelector('.ot-stepper__item.is-active');
  if (!item) return;
  const b = bar.getBoundingClientRect(), r = item.getBoundingClientRect();
  const target = bar.scrollLeft + (r.left - b.left) - (b.width - r.width) / 2;
  bar.scrollTo({ left: Math.max(0, target), behavior: smooth ? 'smooth' : 'instant' });
  updatePlanbar();
}
function updatePlanbar() {
  const bar = document.querySelector('#stepper'), wrap = document.querySelector('#planbar');
  if (!bar || !wrap) return;
  const max = bar.scrollWidth - bar.clientWidth;
  const atStart = bar.scrollLeft <= 2, atEnd = bar.scrollLeft >= max - 2;
  wrap.classList.toggle('is-scrollable', max > 2);
  wrap.classList.toggle('at-start', atStart);
  wrap.classList.toggle('at-end', atEnd);
  document.querySelector('#plan-prev').disabled = atStart;
  document.querySelector('#plan-next').disabled = atEnd;
}
document.querySelector('#stepper').addEventListener('scroll', updatePlanbar, { passive: true });
addEventListener('resize', updatePlanbar);
for (const [id, dir] of [['#plan-prev', -1], ['#plan-next', 1]]) {
  document.querySelector(id).addEventListener('click', () => {
    const bar = document.querySelector('#stepper');
    bar.scrollBy({ left: dir * bar.clientWidth * 0.8, behavior: 'smooth' });
  });
}

let tankFillFrame = 0;
function updateTankWater(step, instant = true) {
  if (!lesson.tank && lesson.id !== 'ot-introduction') return;
  const water3d = document.querySelector('#diagram [data-id="tank"] .ot-water');
  const water = water3d || document.querySelector('#diagram [data-id="tank"] .git-art__paper');
  if (!water) return;
  cancelAnimationFrame(tankFillFrame);
  const target = Math.max(0, Math.min(100, Number(step.tankLevel ?? 32)));
  const hasLevel = Number.isFinite(Number(water.dataset.level));
  const from = hasLevel ? Number(water.dataset.level) : target;
  const draw = (level) => {
    if (water3d) { drawTankWater(water3d, level); return; }
    const surfaceY = 24 - level * 0.72;
    water.setAttribute('d', `M-35 ${surfaceY.toFixed(1)} a35 16 0 0 0 70 0 v${(24 - surfaceY).toFixed(1)} a35 16 0 0 1-70 0Z`);
    water.dataset.level = String(level);
  };
  if (instant || !hasLevel || from === target) { draw(target); return; }
  const started = performance.now();
  const frame = (now) => {
    const t = Math.min(1, (now - started) / 900);
    const eased = t * t * (3 - 2 * t);
    draw(from + (target - from) * eased);
    if (t < 1) tankFillFrame = requestAnimationFrame(frame);
  };
  tankFillFrame = requestAnimationFrame(frame);
}
// Subtitle under each node: a step can set it (subs / valveState); a renamed node drops the
// generic subtitle it was defined with; and it always sits below however many lines the name takes.
function updateValveState(step) {
  const generic = !lesson.deep;
  for (const [id, ne] of Object.entries(stage.nodeEls || {})) {
    if (!ne.labelEl) continue;
    let text = step.subs?.[id];
    if (text === undefined && id === 'valve' && step.valveState && (lesson.tank || lesson.id === 'ot-introduction')) text = step.valveState;
    if (text === undefined) text = generic || step.labels?.[id] === undefined ? ne.n.sub : '';
    let sub = ne.g.querySelector('.node__sub');
    if (!text) { if (sub) sub.textContent = ''; continue; }
    if (!sub) sub = el2('text', { x: ne.labelEl.getAttribute('x'), 'text-anchor': 'middle', class: 'node__sub' }, ne.g);
    const lines = ne.labelEl.childNodes.length;
    sub.setAttribute('y', Number(ne.labelEl.getAttribute('y')) + 19 + (lines > 1 ? 16 : 0));
    sub.textContent = text;
  }
}
function el2(tag, attrs, parent) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  parent.appendChild(node);
  return node;
}

const stage = new Stage(document.querySelector('#diagram'));
// Camera: the shared Stage may zoom up to 1.35×, which makes parts with only 2–4 nodes look
// blown up next to busier parts. Cap the zoom so every part reads at a similar scale.
const MAX_ZOOM = 0.9;
{
  const baseFit = stage.fit.bind(stage);
  stage.fit = (visible, instant, extra, compact) => {
    const bf = bandStep && bandFrame(bandStep);
    if (bf?.hasFull) extra = [...(extra || []), { minX: bf.minX, maxX: bf.minX + 220, minY: bf.labelY - 20, maxY: bf.labelY + 10 }];
    baseFit(visible, instant, extra, compact);
    const vp = stage.svg.getBoundingClientRect();
    if (!vp.width || !vp.height || !stage.target) return;
    let [x, y, w, h] = stage.target;
    // Margin so the (1.4×) animation badges at the scene edges are never clipped.
    x -= 50; w += 100; y -= 50; h += 70;
    const cx = x + w / 2, cy = y + h / 2;
    // With "meet" scaling the zoom is the smaller ratio.
    const zoom = Math.min(vp.width / w, vp.height / h);
    if (zoom > MAX_ZOOM) { w *= zoom / MAX_ZOOM; h *= zoom / MAX_ZOOM; }
    stage.target = [cx - w / 2, cy - h / 2, w, h];
    fitTarget = [...stage.target];
    if (holdShot && holdShot[0]) { stage.target = [...holdShot[0]]; return; }
    if (instant) { stage.view = [...stage.target]; stage.svg.setAttribute('viewBox', stage.view.map((v) => v.toFixed(1)).join(' ')); stage.camFrom = [...stage.view]; }
  };
}
let compactStage = null;
let fitTarget = null;
// Set while a timed reveal re-applies the scene: [shot to keep] keeps the director's camera.
let holdShot = null;
let stageLayoutKey = null;

// ---- per-part layout for deep lessons (desktop) ----
// A deep lesson places every device once on a large plant map. When one part shows only a
// vertical chain from that map (e.g. HMI → SCADA → PLC → tank), the camera has to fit a tall,
// narrow column and everything looks zoomed in. For such parts the chain is folded into a
// diagonal staircase: rows keep their order and their nodes keep their left-to-right order,
// but rows move closer together and each row shifts right, so the part fills the stage width.
let deepBase = null;
let partLayoutKey = null;
function loadPositions(positions, keepView) {
  const nodes = Object.fromEntries(Object.entries(lesson.nodes).map(([id, node]) => {
    const point = positions[id];
    if (!point) return [id, node];
    const [sx, sy] = point;
    const sum = sy / 17;
    const diff = sx / (Math.cos(Math.PI / 6) * 34);
    return [id, { ...node, x: (sum + diff) / 2, y: (sum - diff) / 2 }];
  }));
  stage.load({ ...lesson, nodes }, { keepView });
}
const ROW_GAP = 235, MIN_SHIFT = 310;
function foldPositions(base, show) {
  const ids = (show || []).filter((id) => base[id]);
  // Two devices far apart on the plant map: draw them closer so the camera can zoom in.
  if (ids.length === 2) {
    const [[ax, ay], [bx, by]] = ids.map((id) => base[id]);
    const d = Math.hypot(bx - ax, by - ay), want = 480;
    if (d <= want) return base;
    const k = (1 - want / d) / 2, out = { ...base };
    out[ids[0]] = [ax + (bx - ax) * k, ay + (by - ay) * k];
    out[ids[1]] = [bx - (bx - ax) * k, by - (by - ay) * k];
    return out;
  }
  if (ids.length < 3) return base;
  const xs = ids.map((id) => base[id][0]), ys = ids.map((id) => base[id][1]);
  const W = Math.max(...xs) - Math.min(...xs), H = Math.max(...ys) - Math.min(...ys);
  const rows = [];
  for (const y of [...new Set(ys)].sort((a, b) => a - b)) if (!rows.length || y - rows[rows.length - 1] > 60) rows.push(y);
  if (rows.length < 3 || H < W * 2) return base;
  const R = rows.length, newH = (R - 1) * ROW_GAP;
  const shift = Math.max(MIN_SHIFT, (1.4 * newH - W) / (R - 1));
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2, cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const out = { ...base };
  for (const id of ids) {
    const [x, y] = base[id];
    const r = rows.reduce((best, ry, i) => (Math.abs(ry - y) < Math.abs(rows[best] - y) ? i : best), 0);
    const k = r - (R - 1) / 2;
    out[id] = [Math.round(cx + (x - cx) + k * shift), Math.round(cy + k * ROW_GAP)];
  }
  return out;
}
// ---- level bands (Purdue-style horizontal levels) for deep lessons that export `bands` ----
// Bands are screen-space rectangles behind the scene, each with a caption at its top-left.
// A band with x0/x1 is a side zone (e.g. the safety zone) and is drawn only when a visible
// device sits inside it. `step.band` (id or list) highlights the level being taught.
let bandStep = null;
// ---- per-part camera layout ----
// Every device sits once on a large plant map. A part that shows only a few of them would
// otherwise be framed with large empty gaps (unused rows and columns), leaving the devices tiny.
// For each part, the visible devices' columns and rows are pulled together: gaps wider than
// GAP_X / GAP_Y are shortened to that size, so the camera can frame them closely.
const GAP_X = 340, GAP_Y = 285;
function axisMap(vals, cap) {
  const sorted = [...new Set(vals)].sort((a, b) => a - b);
  const groups = [];
  for (const v of sorted) {
    const last = groups[groups.length - 1];
    if (last && v - last.hi <= 40) last.hi = v; else groups.push({ lo: v, hi: v, shift: 0 });
  }
  for (let i = 1; i < groups.length; i++) {
    const gap = groups[i].lo - groups[i - 1].hi;
    groups[i].shift = groups[i - 1].shift + Math.max(0, gap - cap);
  }
  return (v) => { let sh = 0; for (const g of groups) if (v >= g.lo - 40) sh = g.shift; return v - sh; };
}
let partPos = null;
function compactPositions(base, show) {
  const ids = (show || []).filter((id) => base[id]);
  if (ids.length < 2) return base;
  const mx = axisMap(ids.map((id) => base[id][0]), GAP_X);
  const my = axisMap(ids.map((id) => base[id][1]), GAP_Y);
  const out = { ...base };
  for (const id of ids) out[id] = [mx(base[id][0]), my(base[id][1])];
  return out;
}
function bandFrame(step) {
  const bands = lesson.deep?.bands;
  if (!bands || compactStage || !deepBase || !partPos) return null;
  const ids = (step.show || []).filter((id) => deepBase[id]);
  if (!ids.length) return null;
  const xs = ids.map((id) => partPos[id][0]), ys = ids.map((id) => partPos[id][1]);
  const inside = (b, id) => { const [x, y] = deepBase[id]; return (b.x0 == null || (x >= b.x0 && x <= b.x1)) && y >= b.y0 && y <= b.y1; };
  const list = [];
  for (const b of bands) {
    const members = ids.filter((id) => inside(b, id));
    if (!members.length) continue;
    // Keep the band's margins around its visible members, measured on the original map.
    // Fixed padding around the visible members, so a zone never keeps empty space for hidden devices.
    const mxs = members.map((id) => partPos[id][0]), mys = members.map((id) => partPos[id][1]);
    const Y0 = Math.min(...mys) - 165, Y1 = Math.max(...mys) + 118;
    const X0 = b.x0 == null ? null : Math.min(...mxs) - 165;
    const X1 = b.x1 == null ? null : Math.max(...mxs) + 165;
    list.push({ ...b, X0, X1, Y0, Y1 });
  }
  const full = list.filter((b) => b.X0 == null);
  return { hasFull: full.length > 0, minX: Math.min(...xs) - 330, maxX: Math.max(...xs) + 210, list, labelY: full.length ? Math.min(...full.map((b) => b.Y0)) + 34 : Math.min(...ys) };
}
function drawBands(step) {
  const Z = stage.layers.zones;
  Z.querySelectorAll('.ot-band').forEach((n) => n.remove());
  const f = bandFrame(step);
  if (!f) return;
  const focus = new Set([].concat(step.band || []));
  for (const b of f.list) {
    const x0 = b.X0 ?? f.minX, x1 = b.X1 ?? f.maxX;
    const g = el2('g', { class: `ot-band ot-band--${b.tone || 'plain'}${focus.has(b.id) ? ' is-focus' : ''}` }, Z);
    el2('rect', { x: x0, y: b.Y0 + 5, width: x1 - x0, height: b.Y1 - b.Y0 - 10, rx: 18 }, g);
    const t = el2('text', { x: x0 + 20, y: b.Y0 + 34, class: 'ot-band__label' }, g);
    t.textContent = b.label;
  }
}
function relayoutForPart(step, keepView = true) {
  if (!deepBase) return false;
  partPos = compactPositions(deepBase, step.show);
  const positions = lesson.deep?.fold === false ? partPos : foldPositions(partPos, step.show);
  const key = JSON.stringify((step.show || []).map((id) => positions[id]));
  if (key === partLayoutKey) return false;
  partLayoutKey = key;
  loadPositions(positions, keepView);
  return true;
}
function loadStageLayout() {
  const compact = window.matchMedia('(max-width: 680px)').matches;
  const layoutKey = `${lesson.id}:${compact}`;
  if (layoutKey === stageLayoutKey && stage.lesson) return;
  stageLayoutKey = layoutKey;
  compactStage = compact;
  document.querySelector('.ot-stage').classList.toggle('ot-stage--network-map', lessonLocation(lessonIndex).topic.domain.id === 'networking');
  document.querySelector('.ot-stage').classList.toggle('ot-stage--control-loop', lesson.id === 'ot-introduction');
  document.querySelector('.ot-stage').classList.remove('ot-stage--security-map');
  let positions = null;
  if (lesson.id === 'ot-introduction' && compact) {
    // Keep the tank directly below its transmitter, with the controller and
    // actuator in a second column. This makes the feedback and output paths short.
    positions = {
      sensor: [-110, -380], plc: [110, -380],
      tank: [-110, -120], valve: [110, -120],
      scada: [110, 160], hmi: [110, 440],
    };
  } else if (lesson.id === 'ot-introduction') {
    // Arrange the process feedback vertically and the control path horizontally:
    // tank → transmitter → PLC → valve. SCADA/HMI sit below for the final beat.
    positions = {
      sensor: [-230, -60], plc: [0, -60], valve: [230, -60],
      tank: [-230, 170], scada: [0, 180], hmi: [230, 350],
    };
  } else if (lesson.id === 'ot-it-vs-ot-security') {
    document.querySelector('.ot-stage').classList.add('ot-stage--security-map');
    positions = {
      identity: [-145,-85], office: [145,-85],
      plc: [-145,112], valve: [145,112],
      engineer: [145,-85], boundary: [-145,-85],
    };
  } else if (lesson.id === 'ot-industrial-network-architecture') {
    // Keep seven architecture roles legible in a stepped path instead of
    // forcing the desktop-wide topology into the stage's narrow card.
    positions = compact ? {
      sensor: [-110, -250], plc: [110, -250], controlNet: [110, -80],
      scada: [-110, -80], historian: [-110, 90], boundary: [110, 90], business: [110, 260],
    } : {
      sensor: [-230, -100], plc: [0, -100], controlNet: [230, -100],
      scada: [230, 100], boundary: [0, 100], business: [-230, 100], historian: [230, 300],
    };
  } else if (lesson.id === 'ot-purdue-model') {
    const ys = [-500, -300, -100, 100, 300, 500];
    positions = { enterprise: [0, ys[0]], dmz: [0, ys[1]], site: [0, ys[2]], ops: [0, ys[3]], control: [0, ys[4]], process: [0, ys[5]] };
  } else if (lesson.id === 'ot-network-segmentation' || lesson.id === 'ot-industrial-firewalls') {
    if (compact) {
      const xs = [-115, 115, -115, 115, -115];
      const ys = [-400, -200, 0, 200, 400];
      positions = lesson.id === 'ot-network-segmentation'
        ? { enterprise: [xs[0], ys[0]], dmz: [xs[1], ys[1]], scada: [xs[2], ys[2]], plc: [xs[3], ys[3]], sensor: [xs[4], ys[4]] }
        : { enterprise: [xs[0], ys[0]], firewall: [xs[1], ys[1]], scada: [xs[2], ys[2]], plc: [xs[3], ys[3]], field: [xs[4], ys[4]] };
    } else {
      const x = 250, y = 180;
      positions = lesson.id === 'ot-network-segmentation' ? {
        enterprise: [-x, -y], dmz: [0, -y], scada: [x, -y], plc: [x, y], sensor: [0, y],
      } : {
        enterprise: [-x, -y], firewall: [0, -y], scada: [x, -y], plc: [x, y], field: [0, y],
      };
    }
  } else if (lesson.id === 'ot-industrial-network-monitoring') {
    if (compact) positions = { field: [-115, -400], tap: [115, -200], monitor: [-115, 0], logs: [115, 200], soc: [-115, 400] };
    else positions = { field: [-250, -180], tap: [0, -180], monitor: [250, -180], logs: [250, 180], soc: [0, 180] };
  }
  if (!positions && lesson.deep?.layout) {
    const a = compact ? { a: [0, -260], b: [0, 0], c: [0, 260] } : { a: [-270, 0], b: [0, 0], c: [270, 0] };
    positions = { ...a, ...(compact ? lesson.deep.layout.compact : lesson.deep.layout.wide) };
  }
  if (!positions && lesson.generic) {
    positions = compact ? { a: [0, -260], b: [0, 0], c: [0, 260] } : { a: [-270, 0], b: [0, 0], c: [270, 0] };
  }
  deepBase = lesson.deep?.layout && !compact ? positions : null;
  partLayoutKey = null;
  if (!positions) stage.load(lesson);
  else if (deepBase) relayoutForPart(view(), false);
  else loadPositions(positions, false);
  showDiagram(view(), true);
  schedulePillClear();
  updateTankWater(view(), true);
  updateValveState(view());
}
loadStageLayout();
window.addEventListener('resize', loadStageLayout, { passive: true });

let revealTimers = [];
function show(index, { instant = false, playback = false, beat: wantBeat = 0 } = {}) {
  if (!playback && lessonPlayback) stopLessonPlayback();
  if (!playback && stage.paused) {
    stage.setPaused(false);
    setPauseButton(false);
  }
  current = Math.max(0, Math.min(lesson.steps.length - 1, index));
  const beats = beatsOf(lesson.steps[current]);
  beat = beats ? Math.max(0, Math.min(beats.length - 1, wantBeat < 0 ? beats.length + wantBeat : wantBeat)) : 0;
  const step = view();
  const saved = progress.lessons[lesson.id] || { furthest: -1, done: false };
  progress.lessons[lesson.id] = { step: current, furthest: Math.max(saved.furthest ?? -1, current), done: Boolean(saved.done || current === lesson.steps.length - 1) };
  save(progress);
  syncDashboard();
  history.replaceState(null, '', `#/${lesson.id}/${current + 1}`);
  bandStep = step;
  const rebuilt = relayoutForPart(step);
  showDiagram(step, instant);
  drawBands(step);
  schedulePillClear();
  updateTankWater(step, instant || rebuilt);
  updateValveState(step);
  drawFx(stage, step);
  startDirector(step);
  revealTimers.forEach(clearTimeout);
  revealTimers = (step.reveal || []).map((frame) => setTimeout(() => {
    const merged = { ...step, ...frame };
    updateTankWater(merged, false);
    updateValveState(merged);
  }, Math.max(0, Number(frame.after) || 0) / speed + 40));
  const { domainIndex, topicIndex } = lessonLocation(lessonIndex);
  document.querySelector('#lesson-eyebrow').textContent = `COURSE ${String(domainIndex + 1).padStart(2, '0')} · SECTION ${String(topicIndex + 1).padStart(2, '0')} · ${DOMAINS[domainIndex].title.toUpperCase()}`;
  document.querySelector('#domain-crumb').textContent = DOMAINS[domainIndex].title;
  document.querySelector('#lesson-title').textContent = lesson.title;
  document.querySelector('#lesson-subtitle').textContent = lesson.subtitle;
  document.querySelector('#lesson-time').innerHTML = `${icon('timer', 14)} ${lesson.minutes} min`;
  document.querySelector('#beat-title').textContent = step.title;
  document.querySelector('#beat-copy').textContent = step.body;
  const example = document.querySelector('#step-example');
  example.hidden = !step.example;
  example.querySelector('code').textContent = step.example || '';
  document.querySelector('#callout').textContent = step.callout;
  document.querySelector('#step-tag').textContent = beats ? `${lesson.steps[current].title} · part ${beat + 1} of ${beats.length}` : (step.tag || '');
  document.querySelector('#step-count').textContent = `Step ${current + 1} of ${lesson.steps.length}`;
  const within = beats ? (beat + 1) / beats.length : 1;
  document.querySelector('#progress-bar').style.width = `${((current + within) / lesson.steps.length) * 100}%`;
  // Map checkmarks describe this run. The sidebar retains lifetime completion.
  runFurthest = Math.max(runFurthest, current);
  const furthest = runFurthest;
  const partCount = lesson.steps.reduce((n, item) => n + (item.beats?.length || 1), 0);
  document.querySelector('#map-count').textContent = `${lesson.steps.length} steps · ${partCount} parts`;
  document.querySelector('#stepper').innerHTML = `<ol>${lesson.steps.map((item, i) => {
    const parts = item.beats?.length || 1;
    const seen = i < current ? parts : i === current ? beat + 1 : 0;
    const state = i === current ? 'is-active' : i < furthest ? 'is-seen' : '';
    return `<li><button type="button" class="ot-stepper__item ${state}" data-step="${i}" title="${item.short}" ${i === current ? 'aria-current="step"' : ''}><b>${i < furthest && i !== current ? '✓' : i + 1}</b><span>${item.short}</span><small>${parts > 1 ? (seen ? `part ${seen} of ${parts}` : `${parts} parts`) : (seen ? 'done' : '1 screen')}</small></button></li>`;
  }).join('')}</ol>`;
  const cardParts = document.querySelector('#card-parts');
  cardParts.hidden = !beats;
  cardParts.innerHTML = beats ? `<span class="ot-card-parts__label">Parts in this step</span><ol>${beats.map((b, k) => `<li><button type="button" class="ot-card-part ${k === beat ? 'is-active' : ''} ${k < beat ? 'is-seen' : ''}" data-beat="${k}" ${k === beat ? 'aria-current="true"' : ''}><b>${k < beat ? '✓' : k + 1}</b>${b.short}</button></li>`).join('')}</ol>` : '';
  {
    const bar = document.querySelector('#stepper'), item = bar.querySelector('.ot-stepper__item.is-active');
    updatePlanbar();
    if (item) requestAnimationFrame(() => { centreActiveStep(planbarReady); planbarReady = true; });
  }
  document.querySelectorAll('[data-step]').forEach((button) => button.addEventListener('click', () => show(Number(button.dataset.step))));
  document.querySelectorAll('[data-beat]').forEach((button) => button.addEventListener('click', () => show(current, { beat: Number(button.dataset.beat) })));
  document.querySelectorAll('[data-lesson]').forEach((button) => {
    const index = Number(button.dataset.lesson);
    const active = index === lessonIndex;
    const lessonProgress = progress.lessons[LESSONS[index].id];
    button.classList.toggle('is-active', active);
    if (active) button.setAttribute('aria-current', 'step'); else button.removeAttribute('aria-current');
    button.querySelector('.ot-topic__state').textContent = lessonProgress?.done ? '✓' : String(lessonLocation(index).topicIndex + 1);
    let status = button.querySelector('small');
    const label = lessonProgress?.done ? 'Completed' : lessonProgress ? `Step ${lessonProgress.step + 1} of ${LESSONS[index].steps.length}` : '';
    if (label && !status) { status = document.createElement('small'); button.append(status); }
    if (status && label) status.textContent = label;
    if (status && !label) status.remove();
  });
  const completed = LESSONS.filter((item) => progress.lessons[item.id]?.done).length;
  document.querySelector('.ot-sidebar__head .muted').textContent = `${completed} / ${LESSONS.length} complete`;
  document.querySelector('#prev').disabled = current === 0 && beat === 0;
  const finished = current === lesson.steps.length - 1 && (!beats || beat === beats.length - 1);
  const lastLesson = lessonIndex >= LESSONS.length - 1;
  document.querySelector('#next').disabled = finished && lastLesson;
  document.querySelector('#next').textContent = finished ? (lastLesson ? 'Course complete ✓' : 'Next section →') : 'Next step →';
}

// ---- playback speed (0.25× – 1.5×) ----
// Scales the stage clock (packets, camera), timed reveals, badge timers and the CSS animations.
const SPEEDS = [0.25, 0.5, 0.75, 1, 1.5];
let speed = SPEEDS.includes(Number(localStorage.getItem('ot:speed'))) ? Number(localStorage.getItem('ot:speed')) : 1;
function applySpeed() {
  stage.speed = speed;
  setFxSpeed(speed);
  for (const a of stage.svg.getAnimations?.({ subtree: true }) || []) if (a.playbackRate !== speed) a.playbackRate = speed;
}
function setSpeed(v) {
  speed = v;
  localStorage.setItem('ot:speed', String(v));
  const i = SPEEDS.indexOf(v);
  document.querySelector('#speed-value').textContent = `${v}×`;
  document.querySelector('#speed-down').disabled = i <= 0;
  document.querySelector('#speed-up').disabled = i >= SPEEDS.length - 1;
  applySpeed();
}
const stepSpeed = (d) => setSpeed(SPEEDS[Math.min(SPEEDS.length - 1, Math.max(0, SPEEDS.indexOf(speed) + d))]);
document.querySelector('#speed-down').addEventListener('click', () => stepSpeed(-1));
document.querySelector('#speed-up').addEventListener('click', () => stepSpeed(1));
setSpeed(speed);
let speedCheck = 0;

// Guard the camera: never hand the SVG a zero or negative view size (can happen
// for one frame while the stage is being resized or re-framed).
{
  const el = stage.svg, set = el.setAttribute.bind(el);
  el.setAttribute = (name, value) => {
    if (name === 'viewBox') {
      const v = String(value).trim().split(/\s+/).map(Number);
      if (v.length !== 4 || v.some((n) => !Number.isFinite(n)) || v[2] <= 0 || v[3] <= 0) return;
    }
    set(name, value);
  };
}
const baseApply = stage.apply.bind(stage);
stage.apply = (st, opts = {}) => {
  if (!opts.reveal) return baseApply(st, opts);
  const keep = director || directorDone ? [stage.target || stage.view] : null;
  holdShot = keep;
  try { baseApply(st, opts); } finally { holdShot = null; }
  // the reveal redrew the labels at their raw spots: clear them again
  schedulePillClear();
  // the reveal restarted the packets: re-plan the shots from the new timeline, no overview
  if (keep && directorStep) startDirector(directorStep, { resume: true });
};
// ---- automatic camera director ----
// When a part's whole scene is too small to read, the camera directs itself along the part's
// own timeline, always at a readable zoom (never below READABLE):
//   overview (whole scene, ~1 s) → each packet hop framed with both of its devices (or, for a
//   hop too long to show large, a smooth follow of the packet) → each device as its animation
//   badge fires → a final shot of where the story lands. Manual zoom or pan stops it.
const READABLE = 0.66, MAX_ZOOM_SHOT = 0.9, OVERVIEW_MS = 1100, DWELL_MS = 1300, FX_HOLD_MS = 1700;
let director = null, directorStep = null, directorDone = false;
const vpSize = () => { const r = stage.svg.getBoundingClientRect(); return [r.width || 1, r.height || 1]; };
const zoomOf = (v) => { const [W, H] = vpSize(); return Math.min(W / v[2], H / v[3]); };
function viewAt(cx, cy, z) { const [W, H] = vpSize(); const w = W / z, h = H / z; return [cx - w / 2, cy - h / 2, w, h]; }
// Frame a box as large as possible (≤ MAX_ZOOM_SHOT). null when it cannot be read at READABLE.
function frameBox(b) {
  const [W, H] = vpSize();
  const z = Math.min(MAX_ZOOM_SHOT, W / (b[2] - b[0]), H / (b[3] - b[1]));
  return z >= READABLE ? viewAt((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, z) : null;
}
function nodesBox(ids) {
  let b = [Infinity, Infinity, -Infinity, -Infinity];
  for (const id of ids) {
    const ne = stage.nodeEls[id];
    if (!ne?.bounds || ne.g?.classList.contains('is-hidden')) continue;
    // real extent of the device: art, name, subtitle and name tag (+ room above for the badge)
    let g = null; try { g = ne.g.getBBox(); } catch { /* not rendered */ }
    const minX = Math.min(ne.bounds.minX, g ? g.x : Infinity) - 60, maxX = Math.max(ne.bounds.maxX, g ? g.x + g.width : -Infinity) + 60;
    const maxY = Math.max(ne.bottomY + 40, g ? g.y + g.height : -Infinity) + 36;
    b = [Math.min(b[0], minX), Math.min(b[1], ne.top - 130), Math.max(b[2], maxX), Math.max(b[3], maxY)];
  }
  return isFinite(b[0]) ? b : null;
}
const union = (a, b) => (!a ? b : !b ? a : [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
function packetAt(f, t) {
  const tt = t - (f.delay || 0);
  if (tt < 0 || tt > f.dur || !f.segs?.length) return null;
  const d = (tt / f.dur) * f.total;
  const seg = f.segs.find((x) => d <= x.start + x.len) || f.segs[f.segs.length - 1];
  const k = seg.len ? (d - seg.start) / seg.len : 0;
  return { x: seg.a[0] + (seg.b[0] - seg.a[0]) * k, y: seg.a[1] + (seg.b[1] - seg.a[1]) * k, leg: seg.leg ?? 0, k, seg };
}
// Expand a shot to take in devices it cuts in half, as long as it stays readable.
function pillBoxes() {
  const inv = stage.svg.getScreenCTM()?.inverse();
  if (!inv) return [];
  return [...stage.svg.querySelectorAll('.labels .pill')].map((e) => {
    const r = e.getBoundingClientRect();
    if (!r.width) return null;
    const p = new DOMPoint(r.left, r.top).matrixTransform(inv), q = new DOMPoint(r.right, r.bottom).matrixTransform(inv);
    return [p.x - 6, p.y - 6, q.x + 6, q.y + 6];
  }).filter(Boolean);
}
function completeShot(v, ids, keep = null) {
  for (const box of [...ids.map((id) => nodesBox([id])), ...pillBoxes()]) {
    if (!box) continue;
    const [x, y, w, h] = v;
    const ix = Math.max(0, Math.min(box[2], x + w) - Math.max(box[0], x)), iy = Math.max(0, Math.min(box[3], y + h) - Math.max(box[1], y));
    if (!(ix * iy > 0 && (ix < box[2] - box[0] - 1 || iy < box[3] - box[1] - 1))) continue;
    const grown = frameBox(union([x, y, x + w, y + h], box));
    if (grown) { v = grown; continue; }
    // can't take it in readably: slide the shot so it is fully out instead of cut in half,
    // as long as the devices this shot is about stay fully inside
    const cand = [
      [box[2] + 4 - x, 0], [box[0] - 4 - (x + w), 0], [0, box[3] + 4 - y], [0, box[1] - 4 - (y + h)],
    ].filter(([dx, dy]) => Math.abs(dx) < w * 0.35 && Math.abs(dy) < h * 0.35)
      .sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
    for (const [dx, dy] of cand) {
      const nv = [x + dx, y + dy, w, h];
      if (!keep) { v = nv; break; }
      // the subject must stay fully inside AND near the centre: a slide that parks it at the
      // edge (and cuts its badges off) is worse than a neighbour cut at the border
      const inside = keep[0] >= nv[0] && keep[1] >= nv[1] && keep[2] <= nv[0] + w && keep[3] <= nv[1] + h;
      const offX = Math.abs((keep[0] + keep[2]) / 2 - (nv[0] + w / 2)), offY = Math.abs((keep[1] + keep[3]) / 2 - (nv[1] + h / 2));
      if (inside && offX <= w * 0.15 && offY <= h * 0.15) { v = nv; break; }
    }
  }
  return v;
}
function startDirector(step, { resume = false } = {}) {
  director = null;
  if (!resume) { directorStep = step; directorDone = false; }
  if (compactStage || !fitTarget || zoomOf(fitTarget) >= READABLE) return;
  // Summary parts are about the whole picture: keep the full scene, no zooming in.
  if (/recap|summary|big picture|overview|putting it together/i.test(`${step.short || ''} ${step.tag || ''} ${step.title || ''}`)) return;
  const shown = step.show || Object.keys(stage.nodeEls);
  const flows = (stage.flows || []).filter((f) => f.segs?.length && f.path?.length > 1);
  const fx = (step.fx || [])
    .map((f) => ({ at: Math.max(OVERVIEW_MS, f.at || 0), ids: [f.node, f.from, f.to].filter((id) => id && stage.nodeEls[id]) }))
    .filter((e) => e.ids.length)
    .sort((a, b) => a.at - b.at);
  const flowEnd = flows.reduce((m, f) => Math.max(m, (f.delay || 0) + f.dur), 0);
  const fxEnd = fx.reduce((m, e) => Math.max(m, e.at + FX_HOLD_MS), 0);
  // Final shot: where the animations land (fx devices + end of each packet path).
  const landIds = [...new Set([...fx.flatMap((e) => e.ids), ...flows.map((f) => f.path[f.path.length - 1])])];
  let settle = frameBox(nodesBox(landIds) || [0, 0, 1, 1]);
  if (!settle) {
    // too spread to show together: land on the last thing that happens
    const lastFx = fx[fx.length - 1];
    const lastFlow = [...flows].sort((a, b) => (a.delay || 0) + a.dur - ((b.delay || 0) + b.dur)).pop();
    const ids = lastFx && (!lastFlow || lastFx.at >= (lastFlow.delay || 0) + lastFlow.dur) ? lastFx.ids : lastFlow ? lastFlow.path.slice(-2) : [];
    const box = nodesBox(ids);
    settle = box && (frameBox(box) || viewAt((box[0] + box[2]) / 2, (box[1] + box[3]) / 2, READABLE));
  }
  if (settle && settle !== fitTarget) settle = completeShot(settle, shown, nodesBox(landIds));
  director = { flows, fx: resume ? [] : fx, settle, shown, end: Math.max(flowEnd, resume ? 0 : fxEnd, resume ? 0 : OVERVIEW_MS), subject: resume ? 'resume' : 'overview', since: resume ? -1e9 : 0, resume };
}
// What should the camera look at, at stage time t?
function subjectAt(d, t) {
  for (const f of d.flows) {
    const p = packetAt(f, t);
    if (!p) continue;
    const a = f.path[p.leg], b = f.path[p.leg + 1];
    const hop = frameBox(nodesBox([a, b]) || [0, 0, 1, 1]);
    if (hop) return { key: `hop:${f.path.join('>')}:${p.leg}`, view: completeShot(hop, d.shown, nodesBox([a, b])) };
    // long hop: follow the packet, looking a little ahead toward the next device
    const nb = stage.nodeEls[b];
    const bx = nb ? (nb.bounds.minX + nb.bounds.maxX) / 2 : p.x, by = nb ? (nb.top + nb.bottomY) / 2 : p.y;
    const lx = p.x + (bx - p.x) * 0.25, ly = p.y + (by - p.y) * 0.25;
    return { key: `follow:${f.path.join('>')}:${p.leg}`, view: viewAt(lx, ly - 40, Math.max(READABLE, 0.74)), follow: true };
  }
  const live = d.fx.filter((e) => t >= e.at && t < e.at + FX_HOLD_MS).pop();
  if (live) {
    const box = nodesBox(live.ids);
    const v = box && (frameBox(box) || viewAt((box[0] + box[2]) / 2, (box[1] + box[3]) / 2, READABLE));
    if (v) return { key: `fx:${live.ids.join(',')}`, view: completeShot(v, d.shown, box) };
  }
  return null;
}

function stickBandLabels() {
  const v = stage.view;
  if (!v) return;
  for (const g of stage.layers.zones.querySelectorAll('.ot-band')) {
    const r = g.firstChild, t = g.lastChild;
    const x0 = +r.getAttribute('x'), x1 = x0 + +r.getAttribute('width');
    const y0 = +r.getAttribute('y'), y1 = y0 + +r.getAttribute('height');
    const x = Math.min(Math.max(x0 + 20, v[0] + 24), x1 - 180);
    const y = Math.min(Math.max(y0 + 29, v[1] + 30), y1 - 10);
    t.setAttribute('x', x.toFixed(1)); t.setAttribute('y', y.toFixed(1));
  }
}
function directorTick() {
  requestAnimationFrame(directorTick);
  stickBandLabels();
  if (speed !== 1 && performance.now() - speedCheck > 250) { speedCheck = performance.now(); applySpeed(); }
  const d = director;
  if (!d || !stage.view) return;
  const t = stage.time;
  if (t < OVERVIEW_MS && !d.resume) return; // establishing shot
  if (t >= d.end) { if (d.settle) setCamera(d.settle); director = null; directorDone = true; return; }
  const sub = subjectAt(d, t);
  if (!sub) return; // nothing new is happening: hold the current shot
  if (sub.key !== d.subject) {
    // hold each shot long enough to read, unless the packet is already leaving it
    if (t - d.since < DWELL_MS && !sub.follow && d.subject !== 'overview') return;
    d.subject = sub.key; d.since = t;
    setCamera(sub.view);
    d.easeUntil = performance.now() + 750;
    return;
  }
  if (sub.follow && performance.now() >= d.easeUntil) {
    const nv = stage.view.map((c, i) => c + (sub.view[i] - c) * 0.08);
    stage.view = nv; stage.target = [...nv]; stage.camFrom = [...nv];
    stage.svg.setAttribute('viewBox', nv.map((n) => n.toFixed(1)).join(' '));
  } else if (sub.follow) {
    stage.target = sub.view;
  }
}
requestAnimationFrame(directorTick);

show(current, { instant: true });
// Keep each beat on screen while the learner reads it. Replay is the explicit
// autoplay control; Next advances one story beat at a time.
function goNext(opts = {}) {
  const beats = beatsOf(lesson.steps[current]);
  if (beats && beat < beats.length - 1) return show(current, { ...opts, beat: beat + 1 });
  if (current < lesson.steps.length - 1) return show(current + 1, opts);
  if (lessonIndex < LESSONS.length - 1) return openLesson(lessonIndex + 1);
}
function goPrev() {
  if (beatsOf(lesson.steps[current]) && beat > 0) return show(current, { beat: beat - 1 });
  if (current > 0) show(current - 1, { beat: -1 });
}
document.querySelector('#prev').addEventListener('click', goPrev);
document.querySelector('#next').addEventListener('click', () => goNext());
document.querySelectorAll('[data-lesson]').forEach((button) => button.addEventListener('click', () => openLesson(Number(button.dataset.lesson))));
function openLesson(index) {
  lessonIndex = Math.max(0, Math.min(LESSONS.length - 1, index));
  lesson = LESSONS[lessonIndex];
  restartLesson();
}
function restartLesson() {
  stopLessonPlayback();
  stage.setPaused(false);
  setPauseButton(false);
  current = 0;
  runFurthest = 0;
  loadStageLayout();
  lessonPlayback = true;
  show(0, { instant: true, playback: true });
  scheduleLessonPlayback();
}
document.querySelector('#replay').addEventListener('click', restartLesson);
// ---- learner camera: zoom buttons, Ctrl/pinch + scroll, drag to pan, Fit to reset ----
function setCamera(view) {
  stage.target = view;
  stage.camFrom = [...(stage.view || view)];
  stage.camStart = performance.now();
}
function zoomBy(f, px, py) {
  const [x, y, w, h] = stage.target || stage.view;
  const nw = Math.min(6000, Math.max(320, w * f)), k = nw / w;
  const cx = px ?? x + w / 2, cy = py ?? y + h / 2;
  setCamera([cx - (cx - x) * k, cy - (cy - y) * k, w * k, h * k]);
}
document.querySelector('#zoom-in').addEventListener('click', () => { director = null; directorDone = true; directorStep = null; zoomBy(0.8); });
document.querySelector('#zoom-out').addEventListener('click', () => { director = null; directorDone = true; directorStep = null; zoomBy(1.25); });
document.querySelector('#zoom-fit').addEventListener('click', () => { director = null; directorDone = true; directorStep = null; if (fitTarget) setCamera([...fitTarget]); });
{
  const svg = stage.svg;
  const toWorld = (e) => {
    const r = svg.getBoundingClientRect(), [x, y, w, h] = stage.view;
    const s = Math.max(w / r.width, h / r.height); // viewBox uses "meet" scaling
    return [x + w / 2 + (e.clientX - r.left - r.width / 2) * s, y + h / 2 + (e.clientY - r.top - r.height / 2) * s, s];
  };
  svg.addEventListener('wheel', (e) => {
    if (!e.ctrlKey && !e.metaKey) return; // plain scrolling keeps scrolling the page
    e.preventDefault();
    director = null; directorDone = true; directorStep = null;
    const [wx, wy] = toWorld(e);
    zoomBy(Math.exp(e.deltaY * 0.004), wx, wy);
  }, { passive: false });
  let drag = null;
  svg.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target.closest('.fx-badge, .fx-travel, a, button')) return;
    director = null; directorDone = true; directorStep = null;
    drag = { x: e.clientX, y: e.clientY, view: [...stage.view], s: toWorld(e)[2] };
    svg.setPointerCapture(e.pointerId);
    svg.classList.add('is-panning');
  });
  svg.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const [x, y, w, h] = drag.view;
    const v = [x - (e.clientX - drag.x) * drag.s, y - (e.clientY - drag.y) * drag.s, w, h];
    stage.view = v; stage.target = [...v]; stage.camFrom = [...v];
    svg.setAttribute('viewBox', v.map((n) => n.toFixed(1)).join(' '));
  });
  const end = () => { drag = null; svg.classList.remove('is-panning'); };
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);
}

document.querySelector('#pause').addEventListener('click', (event) => {
  const paused = event.currentTarget.dataset.paused !== 'true';
  if (paused && lessonPlayback) {
    playbackRemaining = Math.max(0, playbackDeadline - Date.now());
    clearTimeout(playbackTimer);
    playbackTimer = null;
  }
  stage.setPaused(paused);
  setPauseButton(paused);
  if (!paused && lessonPlayback) scheduleLessonPlayback(playbackRemaining || PLAYBACK_STEP_MS);
});
document.querySelector('#theme-btn')?.addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem('hub:theme', JSON.stringify(theme)); } catch {}
});
document.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || /INPUT|TEXTAREA/.test(event.target.tagName)) return;
  if (event.key === 'ArrowRight') goNext();
  if (event.key === 'ArrowLeft') goPrev();
});

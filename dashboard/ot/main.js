import { icon } from '../../linux/src/icons.js';
import { renderTopbar } from '../src/topbar.js';
import { Stage, GIT_ART, KINDS } from './renderer/stage.js';
import { DOMAINS, LESSONS, TOPICS } from './course.js';
import './ot.css';
import { drawTankWater } from './art3d-ot.js';
import { drawFx } from './fx.js';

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
  ['otGateway', 4.2, 1.9], ['otFirewall', 4.2, 1.9], ['otIDS', 4.2, 1.8], ['otSIEM', 4.4, 2.0], ['otFile', 4.0, 1.4], ['otUSB', 3.8, 1.3],
  ['otChip', 4.0, 1.3], ['otCloud', 4.4, 2.0], ['otNetSwitch', 4.2, 1.5], ['otPerson', 3.8, 2.0],
  ['otMast', 4.2, 2.6], ['otDish', 4.2, 2.1], ['otWInst', 4.0, 2.0], ['otWGate', 4.2, 2.1], ['otSerial', 4.0, 1.8], ['otFibre', 4.2, 1.6], ['otDrawing', 4.2, 1.3]]) KINDS[k] = { shape: k, tone: 'server', s, h };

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
  const [, id, n] = location.hash.match(/^#\/([\w-]+)(?:\/(\d+))?/) || [];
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
  const changed = target.index !== lessonIndex;
  if (changed) {
    lessonIndex = target.index;
    lesson = LESSONS[lessonIndex];
    current = 0;
    beat = 0;
    runFurthest = 0;
    loadStageLayout();
  }
  if (changed || target.step !== current) show(target.step ?? 0, { instant: changed });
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
const PILL_STEPS = [[0, 0], [0, -16], [0, 16], [0, -30], [0, 30], [-46, 0], [46, 0], [0, -44], [0, 44], [-46, -24], [46, -24], [-46, 24], [46, 24], [-80, 0], [80, 0]];
function clearPills() {
  const svg = stage.svg;
  const ctm = svg.getScreenCTM();
  if (!ctm) return;
  const k = ctm.a || 1;
  const shown = (e) => { for (let n = e; n && n !== svg; n = n.parentNode) { const cs = getComputedStyle(n); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05) return false; } return true; };
  const box = (e, pad = 3) => { const r = e.getBoundingClientRect(); return [r.left - pad, r.top - pad, r.right + pad, r.bottom + pad]; };
  const hit = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  const blocks = [...svg.querySelectorAll('.node:not(.is-hidden) .node__label, .node:not(.is-hidden) .node__sub, .node:not(.is-hidden) .pill--label, .ot-fx .fx-badge')]
    .filter((e) => (e.textContent || '').trim() && shown(e)).map((e) => box(e));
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
      const cost = blocks.reduce((sum, o) => sum + hit(b, o), 0);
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
    ${renderTopbar({ active: 'ot', base: '../', tracks, courseById: () => null, homeHref: '../#/tracks' })}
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

        <nav class="ot-stepper" id="stepper" aria-label="Steps in this lesson"></nav>
        <div class="ot-workspace">
          <section class="ot-stage card" aria-label="Animated industrial control diagram">
            <div class="ot-stage__top"><span class="ot-stage__label">${icon('network', 14)} <span id="diagram-kind">Control loop</span></span>
              <div class="ot-stage__controls"><button class="btn btn--sm" id="replay" aria-label="Replay the lesson from the first step">${icon('replay', 13)} Replay</button><button class="btn btn--sm" id="pause" data-paused="false">${icon('pause', 13)} Pause</button></div>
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

        <section class="ot-plan card" aria-label="Lesson plan">
          <header class="ot-plan__head"><span class="eyebrow">LESSON PLAN</span><span class="muted small" id="map-count"></span></header>
          <ol id="step-list" class="ot-plan__steps"></ol>
          <div class="ot-plan__parts" id="beat-row" hidden></div>
        </section>
      </section>
    </main>
  </div>`;

document.querySelector('.hub-nav .is-active')?.scrollIntoView({ block: 'nearest', inline: 'center' });
if (matchMedia('(max-width: 680px)').matches) {
  document.querySelector('.ot-outline')?.removeAttribute('open');
  document.querySelector('.ot-map')?.removeAttribute('open');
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
const MAX_ZOOM = 0.7;
{
  const baseFit = stage.fit.bind(stage);
  stage.fit = (visible, instant, extra, compact) => {
    baseFit(visible, instant, extra, compact);
    const vp = stage.svg.getBoundingClientRect();
    if (!vp.width || !vp.height || !stage.target) return;
    let [x, y, w, h] = stage.target;
    const cx = x + w / 2, cy = y + h / 2;
    // With "meet" scaling the zoom is the smaller ratio.
    const zoom = Math.min(vp.width / w, vp.height / h);
    if (zoom > MAX_ZOOM) { w *= zoom / MAX_ZOOM; h *= zoom / MAX_ZOOM; }
    stage.target = [cx - w / 2, cy - h / 2, w, h];
    if (instant) { stage.view = [...stage.target]; stage.svg.setAttribute('viewBox', stage.view.map((v) => v.toFixed(1)).join(' ')); stage.camFrom = [...stage.view]; }
  };
}
let compactStage = null;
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
const ROW_GAP = 250, MIN_SHIFT = 330;
function foldPositions(base, show) {
  const ids = (show || []).filter((id) => base[id]);
  if (ids.length < 3) return base;
  const xs = ids.map((id) => base[id][0]), ys = ids.map((id) => base[id][1]);
  const W = Math.max(...xs) - Math.min(...xs), H = Math.max(...ys) - Math.min(...ys);
  const rows = [];
  for (const y of [...new Set(ys)].sort((a, b) => a - b)) if (!rows.length || y - rows[rows.length - 1] > 60) rows.push(y);
  if (rows.length < 3 || H < W * 2) return base;
  const R = rows.length, newH = (R - 1) * ROW_GAP;
  const shift = Math.max(MIN_SHIFT, (1.7 * newH - W) / (R - 1));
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
function relayoutForPart(step, keepView = true) {
  if (!deepBase) return false;
  const positions = foldPositions(deepBase, step.show);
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
  const rebuilt = relayoutForPart(step);
  showDiagram(step, instant);
  schedulePillClear();
  updateTankWater(step, instant || rebuilt);
  updateValveState(step);
  drawFx(stage, step);
  revealTimers.forEach(clearTimeout);
  revealTimers = (step.reveal || []).map((frame) => setTimeout(() => {
    const merged = { ...step, ...frame };
    updateTankWater(merged, false);
    updateValveState(merged);
  }, Math.max(0, Number(frame.after) || 0) + 40));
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
  document.querySelector('#step-list').innerHTML = lesson.steps.map((item, i) => {
    const parts = item.beats?.length || 1;
    const seenUpTo = i < current ? parts : i === current ? beat + 1 : 0;
    const dots = Array.from({ length: parts }, (_, k) => `<i class="${k < seenUpTo ? 'is-on' : ''}"></i>`).join('');
    const state = i === current ? 'is-active' : i < furthest ? 'is-seen' : '';
    return `<li><button type="button" class="ot-plan__step ${state}" data-step="${i}" ${i === current ? 'aria-current="step"' : ''}>
      <span class="ot-plan__num">${i < furthest && i !== current ? '✓' : i + 1}</span>
      <span class="ot-plan__title">${item.short}</span>
      <span class="ot-plan__meta">${parts > 1 ? `${parts} parts` : '1 screen'}</span>
      <span class="ot-plan__dots" aria-hidden="true">${dots}</span>
    </button></li>`;
  }).join('');
  document.querySelector('#stepper').innerHTML = `<ol>${lesson.steps.map((item, i) => {
    const parts = item.beats?.length || 1;
    const seen = i < current ? parts : i === current ? beat + 1 : 0;
    const state = i === current ? 'is-active' : i < furthest ? 'is-seen' : '';
    return `<li><button type="button" class="ot-stepper__item ${state}" data-step="${i}" title="${item.short}" ${i === current ? 'aria-current="step"' : ''}><b>${i < furthest && i !== current ? '✓' : i + 1}</b><span>${item.short}</span><small>${parts > 1 ? `part ${seen} of ${parts}` : (seen ? "done" : "1 screen")}</small></button></li>`;
  }).join('')}</ol>`;
  const cardParts = document.querySelector('#card-parts');
  cardParts.hidden = !beats;
  cardParts.innerHTML = beats ? `<span class="ot-card-parts__label">Parts in this step</span><ol>${beats.map((b, k) => `<li><button type="button" class="ot-card-part ${k === beat ? 'is-active' : ''} ${k < beat ? 'is-seen' : ''}" data-beat="${k}" ${k === beat ? 'aria-current="true"' : ''}><b>${k < beat ? '✓' : k + 1}</b>${b.short}</button></li>`).join('')}</ol>` : '';
  {
    const bar = document.querySelector('#stepper'), item = bar.querySelector('.ot-stepper__item.is-active');
    if (item) {
      const left = item.offsetLeft - bar.offsetLeft, right = left + item.offsetWidth;
      if (left < bar.scrollLeft) bar.scrollLeft = left - 8;
      else if (right > bar.scrollLeft + bar.clientWidth) bar.scrollLeft = right - bar.clientWidth + 8;
    }
  }
  const beatRow = document.querySelector('#beat-row');
  beatRow.hidden = !beats;
  beatRow.innerHTML = beats ? `<span class="ot-plan__parts-label">Step ${current + 1} · ${lesson.steps[current].short}</span><ol>${beats.map((b, k) => `<li><button type="button" class="ot-beat ${k === beat ? 'is-active' : ''} ${k < beat ? 'is-seen' : ''}" data-beat="${k}" ${k === beat ? 'aria-current="true"' : ''}><b>${k + 1}</b>${b.short}</button></li>`).join('')}</ol>` : '';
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
  beat = 0;
  runFurthest = 0;
  loadStageLayout();
  lessonPlayback = true;
  show(0, { instant: true, playback: true });
  scheduleLessonPlayback();
}
document.querySelector('#replay').addEventListener('click', restartLesson);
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

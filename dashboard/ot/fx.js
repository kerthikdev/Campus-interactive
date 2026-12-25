// Concept effects for OT walkthroughs. Each part can add `fx: [{ t, node, ... }]` so the idea it
// teaches has its own motion (a radar sweep for monitoring, a padlock for encryption, a shield
// for a blocked attack ...) on top of the data flowing along the links.
//
//   t      effect name (see FX below)       node   node the effect sits on
//   at     start delay in ms                tone   red | green | amber | blue | gold | ink
//   text   short caption beside the badge   from/to  for travelling effects (key, bug)
//   value  0..1 for gauge, a number for counter
import { iso } from '../../git/src/stage.js';

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (parent) parent.appendChild(node);
  return node;
};

const DEFAULT_TONE = {
  radar: 'green', alarm: 'red', block: 'green', lock: 'green', unlock: 'red', check: 'green', deny: 'red',
  crown: 'gold', layers: 'blue', gauge: 'amber', logs: 'blue', key: 'gold', bug: 'red', eye: 'green',
  clock: 'amber', pulse: 'green', gear: 'blue', people: 'blue', doc: 'blue', burst: 'red', counter: 'red',
  drop: 'blue', bolt: 'amber', flame: 'red',
};

let timers = [];

// What each animation means. Shown in the popup when a learner hovers, taps or focuses a badge.
export const MEANING = {
  radar: ['Sensing / scanning', 'Rings spreading out mean this device is actively measuring, listening or scanning.', 'sensing'],
  alarm: ['Alarm', 'A swinging red bell with a glow means an abnormal condition that needs attention now.', 'alarm'],
  block: ['Blocked', 'A shield with a cross means traffic or an action was stopped at this point.', 'blocked'],
  lock: ['Protected / locked', 'A closed padlock means protected: encrypted, write-protected, or held in a safe state.', 'locked'],
  unlock: ['Unprotected', 'An open padlock means anyone who can reach this can read or change it — no protection.', 'open'],
  check: ['Confirmed / OK', 'A green tick means the check passed or the state is confirmed.', 'OK'],
  deny: ['Rejected / wrong', 'A red cross means a value is wrong, a command was refused, or something failed.', 'failed'],
  crown: ['High-value asset', 'A crown marks a “crown jewel”: compromising it would hurt the process most.', 'crown jewel'],
  layers: ['Layers', 'Coloured rings stacking under a device mean several layers or copies: defence in depth, redundancy, or parts of one system.', 'layers'],
  gauge: ['Value meter', 'The bar fills to show a value as a share of its full range.', ''],
  logs: ['Records being written', 'Lines stacking up are log entries or records being stored here.', 'records'],
  key: ['Credentials moving', 'A key travelling between devices means credentials or access are being presented.', ''],
  bug: ['Malware moving', 'A red bug travelling between devices means malicious code is spreading along that path.', ''],
  eye: ['Watching', 'A blinking eye means this device or person is observing traffic or the process.', 'watching'],
  clock: ['Time matters', 'A clock with a turning hand means timing: a delay, a window, a schedule or an age.', 'timer'],
  pulse: ['Live signal', 'A moving trace means a continuous, live signal or cycle that repeats.', 'live'],
  gear: ['Working / running', 'A turning gear means this device is actively working: executing logic or driving machinery.', 'running'],
  people: ['People and roles', 'People icons mark the humans or teams involved at this point.', ''],
  doc: ['Definition / document', 'A page writing itself marks a name, rule, record or document that defines something.', 'docs'],
  burst: ['Physical impact', 'Rays bursting from a device mean a physical effect: damage, spill or a sudden change.', 'impact'],
  counter: ['Counting', 'The number counts up to show a measured amount or a running total.', ''],
  drop: ['Liquid flow', 'A falling drop means liquid moving into or through this equipment.', 'flow'],
  bolt: ['Power / switching', 'A lightning bolt means electrical power is being switched or supplied.', 'power'],
  flame: ['Hazard', 'A flame marks a hazardous material or a fire / explosion risk.', 'hazard'],
};
let currentFx = null;
function tagFx(node) {
  if (!currentFx) return;
  const m = MEANING[currentFx.t] || [];
  node.dataset.fxTitle = m[0] || currentFx.t;
  node.dataset.fxWhat = m[1] || '';
  node.dataset.fxHere = currentFx.info || currentFx.text || '';
  node.setAttribute('tabindex', '0');
  node.setAttribute('role', 'button');
  node.setAttribute('aria-label', `${node.dataset.fxTitle}${node.dataset.fxHere ? ': ' + node.dataset.fxHere : ''}. ${node.dataset.fxWhat}`);
}

// Where a node is on screen: ground centre, top of its art and its width.
function anchor(ne) {
  const [gx, gy] = iso(ne.n.x, ne.n.y);
  const w = (ne.bounds?.maxX ?? gx + 60) - (ne.bounds?.minX ?? gx - 60);
  return { gx, gy, cx: ne.cx, top: ne.top, w, ne };
}

// Every badge-like effect is built around (0,0) inside a wrapper that remembers its node and
// its local box; place() later moves it to the clearest spot around that node.
let wrappers = [];
// Playback speed chosen by the learner (0.25×–1.5×); timers below are scaled by it.
let fxSpeed = 1;
export function setFxSpeed(v) { fxSpeed = v || 1; }
// Badges and captions are drawn at 1.4× so they stay readable next to the 3D models.
const FX_SCALE = 1.4;
function holder(g, ne, box) {
  const w = el('g', { class: 'fx-badge' }, g);
  tagFx(w);
  wrappers.push({ w, ne, box });
  return w;
}
const capWidth = (text) => (text ? text.length * 6.4 + 16 : 0);
function caption(parent, x, text) {
  const w = capWidth(text);
  const cap = el('g', { class: 'fx-cap', transform: `translate(${x} 0)` }, parent);
  el('rect', { x: 0, y: -10, width: w, height: 20, rx: 10, class: 'fx-cap__bg' }, cap);
  el('text', { x: w / 2, y: 4, 'text-anchor': 'middle', class: 'fx-cap__text' }, cap).textContent = text;
}
// A round badge with an optional caption pill to its right.
function badge(g, a, text) {
  const b = holder(g, a.ne, [-17, -17, text ? 20 + capWidth(text) : 17, 17]);
  const pop = el('g', { class: 'fx-pop' }, b);
  el('circle', { r: 16, class: 'fx-disc' }, pop);
  if (text) caption(b, 20, text);
  return pop;
}
const glyph = (pop, d, cls = 'fx-glyph') => el('path', { d, class: cls }, pop);
const diamond = (a, s) => {
  const rx = a.w * s, ry = rx * 0.577;
  return `${a.gx},${a.gy - ry} ${a.gx + rx},${a.gy} ${a.gx},${a.gy + ry} ${a.gx - rx},${a.gy}`;
};

const FX = {
  // expanding rings on the floor: scanning, sensing, monitoring
  radar(g, a, f, under) {
    for (let i = 0; i < 3; i++) el('ellipse', { cx: a.gx, cy: a.gy, rx: a.w * 0.5, ry: a.w * 0.29, class: 'fx-ring', style: `animation-delay: calc(var(--d) + ${i * 700}ms)` }, under);
    badge(g, a, f.text).append(el('circle', { r: 5, class: 'fx-dot' }));
  },
  // red glow under the node and a swinging bell
  alarm(g, a, f, under) {
    el('ellipse', { cx: a.gx, cy: a.gy, rx: a.w * 0.62, ry: a.w * 0.36, class: 'fx-glow' }, under);
    const pop = badge(g, a, f.text);
    const bell = el('g', { class: 'fx-swing' }, pop);
    glyph(bell, 'M-7 4h14l-2-3v-5a5 5 0 0 0-10 0v5z M-2 6a2 2 0 0 0 4 0', 'fx-glyph fx-glyph--fill');
  },
  // shield pops up and a ripple bounces off it: an attempt was stopped
  block(g, a, f, under) {
    el('ellipse', { cx: a.gx, cy: a.gy, rx: a.w * 0.5, ry: a.w * 0.29, class: 'fx-ring fx-ring--once' }, under);
    const pop = badge(g, a, f.text);
    glyph(pop, 'M0-10l8 3v6c0 5-4 8-8 10-4-2-8-5-8-10v-6z', 'fx-glyph fx-glyph--fill');
    glyph(pop, 'M-3-3l6 6M3-3l-6 6', 'fx-glyph fx-glyph--cut');
  },
  // padlock: shackle drops shut (encrypted / protected)
  lock(g, a, f) {
    const pop = badge(g, a, f.text);
    el('rect', { x: -7, y: -2, width: 14, height: 10, rx: 2, class: 'fx-glyph fx-glyph--fill' }, pop);
    el('path', { d: 'M-4-2v-4a4 4 0 0 1 8 0v4', class: 'fx-glyph fx-shackle' }, pop);
  },
  // open padlock: plain text, no protection
  unlock(g, a, f) {
    const pop = badge(g, a, f.text);
    el('rect', { x: -7, y: -2, width: 14, height: 10, rx: 2, class: 'fx-glyph fx-glyph--fill' }, pop);
    el('path', { d: 'M-4-2v-4a4 4 0 0 1 8 0', class: 'fx-glyph fx-shackle-open' }, pop);
  },
  check(g, a, f) { glyph(badge(g, a, f.text), 'M-6 0l4 4 8-8', 'fx-glyph fx-draw'); },
  deny(g, a, f) { glyph(el('g', { class: 'fx-shake' }, badge(g, a, f.text)), 'M-5-5l10 10M5-5l-10 10', 'fx-glyph fx-draw'); },
  // floating crown: a crown-jewel asset
  crown(g, a, f) {
    const pop = badge(g, a, f.text);
    glyph(el('g', { class: 'fx-bob' }, pop), 'M-8 5h16l1-10-5 4-4-6-4 6-5-4z', 'fx-glyph fx-glyph--fill');
  },
  // nested rings drawn one by one: defence in depth
  layers(g, a, f, under) {
    const tones = ['green', 'blue', 'amber', 'red'];
    const n = f.count || 4;
    for (let i = 0; i < n; i++) {
      el('polygon', { points: diamond(a, 0.46 + i * 0.09), class: `fx-layer fx-layer--${tones[i % 4]}`, style: `animation-delay: calc(var(--d) + ${i * 450}ms)` }, under);
    }
    const pop = badge(g, a, f.text);
    for (let i = 0; i < 3; i++) el('path', { d: `M-7 ${-5 + i * 5}l7-3.5 7 3.5-7 3.5z`, class: 'fx-glyph' }, pop);
  },
  // meter fills to a value: risk, level, load
  gauge(g, a, f) {
    const v = Math.max(0, Math.min(1, f.value ?? 0.5));
    const tone = f.tone || (v > 0.66 ? 'red' : v > 0.4 ? 'amber' : 'green');
    g.setAttribute('class', `fx fx--gauge fx--${tone}`);
    const b = holder(g, a.ne, [-52, f.text ? -24 : -7, 52, 7]);
    el('rect', { x: -50, y: -5, width: 100, height: 10, rx: 5, class: 'fx-meter' }, b);
    el('rect', { x: -50, y: -5, width: 100 * v, height: 10, rx: 5, class: 'fx-meter__fill' }, b);
    if (f.text) el('text', { x: 0, y: -11, 'text-anchor': 'middle', class: 'fx-cap__text fx-meter__text' }, b).textContent = f.text;
  },
  // log lines stacking up
  logs(g, a, f) {
    const b = holder(g, a.ne, [-22, -30, f.text ? 28 + capWidth(f.text) : 22, 6]);
    for (let i = 0; i < 4; i++) el('rect', { x: -20, y: -i * 8, width: 40 - (i % 2) * 10, height: 5, rx: 2, class: 'fx-logline', style: `animation-delay: calc(var(--d) + ${i * 380}ms)` }, b);
    if (f.text) caption(b, 28, f.text);
  },
  // an icon that travels from one node to another
  key(g, a, f, under, stage) { travel(g, f, stage, (p) => { glyph(p, 'M-9 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0M-1 0h11M6 0v4M9 0v3', 'fx-glyph'); }); },
  bug(g, a, f, under, stage) {
    travel(g, f, stage, (p) => {
      const w = el('g', { class: 'fx-wiggle' }, p);
      el('ellipse', { rx: 5, ry: 7, class: 'fx-glyph fx-glyph--fill' }, w);
      glyph(w, 'M-5-3h-4M-5 2h-4M5-3h4M5 2h4M-2-7l-2-3M2-7l2-3');
    });
  },
  // blinking eye: watching passively
  eye(g, a, f) {
    const pop = badge(g, a, f.text);
    const lid = el('g', { class: 'fx-blink' }, pop);
    glyph(lid, 'M-9 0q9-9 18 0q-9 9-18 0z');
    el('circle', { r: 3, class: 'fx-glyph fx-glyph--fill' }, lid);
  },
  // clock with a turning hand: time, windows, lifetimes
  clock(g, a, f) {
    const pop = badge(g, a, f.text);
    el('circle', { r: 8, class: 'fx-glyph' }, pop);
    el('path', { d: 'M0 0v-6', class: 'fx-glyph fx-hand' }, pop);
    el('path', { d: 'M0 0h4', class: 'fx-glyph' }, pop);
  },
  // heartbeat trace drawn over and over: real time, every scan
  pulse(g, a, f) {
    const b = holder(g, a.ne, [-46, f.text ? -30 : -16, 46, 14]);
    el('rect', { x: -46, y: -16, width: 92, height: 30, rx: 8, class: 'fx-cap__bg' }, b);
    el('path', { d: 'M-40 0h22l5-10 6 18 5-14 4 6h38', class: 'fx-trace-base' }, b);
    el('path', { d: 'M-40 0h22l5-10 6 18 5-14 4 6h38', pathLength: 100, class: 'fx-trace' }, b);
    if (f.text) el('text', { x: 0, y: -21, 'text-anchor': 'middle', class: 'fx-cap__text' }, b).textContent = f.text;
  },
  // turning gear: logic, automation
  gear(g, a, f) {
    const pop = badge(g, a, f.text);
    const s = el('g', { class: 'fx-spin' }, pop);
    let d = '';
    for (let i = 0; i < 16; i++) {
      const r = i % 2 ? 6.6 : 10, ang = (i * Math.PI) / 8;
      const r2 = i % 2 ? 6.6 : 10, ang2 = ((i + 1) * Math.PI) / 8 - 0.12;
      d += `${i ? 'L' : 'M'}${(r * Math.cos(ang + 0.12)).toFixed(2)} ${(r * Math.sin(ang + 0.12)).toFixed(2)}L${(r2 * Math.cos(ang2)).toFixed(2)} ${(r2 * Math.sin(ang2)).toFixed(2)}`;
    }
    el('path', { d: d + 'Z', class: 'fx-glyph fx-glyph--fill' }, s);
    el('circle', { r: 2.8, class: 'fx-hub' }, s);
  },
  // people appear one by one: teams, roles
  people(g, a, f) {
    const n = f.count || 3;
    const b = holder(g, a.ne, [-13, -13, (n - 1) * 26 + 13 + (f.text ? 6 + capWidth(f.text) : 0), 13]);
    for (let i = 0; i < n; i++) {
      const p = el('g', { class: 'fx-person', style: `animation-delay: calc(var(--d) + ${i * 300}ms)` }, el('g', { transform: `translate(${i * 26} 0)` }, b));
      el('circle', { r: 12, class: 'fx-disc' }, p);
      glyph(p, 'M0-6a3 3 0 1 0 0.1 0M-6 7a6 5 0 0 1 12 0', 'fx-glyph');
    }
    if (f.text) caption(b, (n - 1) * 26 + 18, f.text);
  },
  // a page whose lines write themselves: policies, procedures, records
  doc(g, a, f) {
    const pop = badge(g, a, f.text);
    el('path', { d: 'M-6-9h9l3 3v15h-12z', class: 'fx-glyph' }, pop);
    for (let i = 0; i < 3; i++) el('path', { d: `M-3 ${-3 + i * 4}h6`, class: 'fx-glyph fx-write', style: `animation-delay: calc(var(--d) + ${300 + i * 300}ms)` }, pop);
  },
  // impact burst: something physical went wrong
  burst(g, a, f, under) {
    const b = el('g', { class: 'fx-burst' }, el('g', { transform: `translate(${a.gx} ${a.gy - 20})` }, under));
    for (let i = 0; i < 10; i++) el('path', { d: `M0 -${a.w * 0.42}v-${a.w * 0.16}`, transform: `rotate(${i * 36})`, class: 'fx-ray' }, b);
    badge(g, a, f.text).append(el('path', { d: 'M0-8v9M0 5v1', class: 'fx-glyph' }));
  },
  // number counting up: failed logons, probes, years
  counter(g, a, f) {
    const pop = badge(g, a, f.text || '');
    const t = el('text', { y: 4, 'text-anchor': 'middle', class: 'fx-num' }, pop);
    const end = Number(f.value) || 30, start = performance.now() + (f.at || 0) / fxSpeed;
    t.textContent = '0';
    const tick = () => {
      const k = Math.min(1, Math.max(0, (performance.now() - start) / (1600 / fxSpeed)));
      t.textContent = String(Math.round(end * k));
      if (k < 1) timers.push(setTimeout(tick, 60));
    };
    timers.push(setTimeout(tick, (f.at || 0) / fxSpeed));
  },
  // water drop falling into a node: level, flow, process
  drop(g, a, f) { glyph(el('g', { class: 'fx-fall' }, badge(g, a, f.text)), 'M0-8q7 8 0 14q-7-6 0-14z', 'fx-glyph fx-glyph--fill'); },
  // lightning: power, electrical, energy
  bolt(g, a, f) { glyph(el('g', { class: 'fx-flash' }, badge(g, a, f.text)), 'M2-10l-8 11h6l-2 9 8-11h-6z', 'fx-glyph fx-glyph--fill'); },
  // flame: fire, explosion risk, harm
  flame(g, a, f) { glyph(el('g', { class: 'fx-flicker' }, badge(g, a, f.text)), 'M0-10c6 6 7 9 5 14a5 5 0 0 1-10 0c-1-4 2-6 3-9 1 2 2 3 2 5z', 'fx-glyph fx-glyph--fill'); },
};

// Travelling icon along a straight path between two nodes, repeating.
function travel(g, f, stage, draw) {
  const A = stage.nodeEls[f.from], B = stage.nodeEls[f.to];
  if (!A || !B) return;
  const a = anchor(A), b = anchor(B);
  const mover = el('g', { class: 'fx-travel', style: `--x0:${a.cx}px;--y0:${a.top - 30}px;--x1:${b.cx}px;--y1:${b.top - 30}px` }, g);
  tagFx(mover);
  const scaler = el('g', { transform: `scale(${FX_SCALE})` }, mover);
  const p = el('g', { class: 'fx-pop' }, scaler);
  el('circle', { r: 14, class: 'fx-disc' }, p);
  draw(p);
}

// ---- placement: try spots around the node and keep the one that covers the least ----
const overlap = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
function place(stage, shown) {
  const svg = stage.svg;
  const inv = svg.getScreenCTM()?.inverse();
  if (!inv) return;
  const toUser = (r) => {
    const p = new DOMPoint(r.left, r.top).matrixTransform(inv), q = new DOMPoint(r.right, r.bottom).matrixTransform(inv);
    return [p.x, p.y, q.x, q.y];
  };
  const boxes = [];
  for (const node of svg.querySelectorAll('.pill, .node__label, .node__sub, .zone__label, .ot-band__label')) {
    if (node.closest('.ot-fx')) continue;
    const owner = node.closest('[data-id]');
    if (owner && !shown.has(owner.dataset.id)) continue;
    const r = node.getBoundingClientRect();
    if (r.width && r.height) boxes.push(toUser(r));
  }
  for (const id of shown) {
    const b = stage.nodeEls[id]?.bounds;
    if (b) boxes.push([b.minX + 6, b.minY + 4, b.maxX - 6, b.maxY - 4]);
  }
  const pts = [];
  for (const line of stage.layers.edges.querySelectorAll('polyline, path, line')) {
    if (!line.getTotalLength) continue;
    let L = 0; try { L = line.getTotalLength(); } catch { continue; }
    for (let d = 0; d <= L; d += 8) { const p = line.getPointAtLength(d); pts.push([p.x, p.y]); }
  }
  const view = stage.target || stage.view;
  for (const { w, ne, box } of wrappers) {
    const b = ne.bounds || { minX: ne.cx - 50, maxX: ne.cx + 50, minY: ne.top, maxY: ne.bottomY };
    const midY = (b.minY + b.maxY) / 2;
    const [x0, y0, x1, y1] = box.map((v) => v * FX_SCALE);
    const spots = [
      [ne.cx - (x0 + x1) / 2 + (x0 + 17 > 0 ? 0 : 0), b.minY - y1 - 8],       // above
      [b.maxX - 18 - x0, b.minY + 18 - y1],                                     // top-right corner
      [b.maxX + 8 - x0, midY - (y0 + y1) / 2],                                  // right
      [b.minX + 18 - x1, b.minY + 18 - y1],                                     // top-left corner
      [b.minX - 8 - x1, midY - (y0 + y1) / 2],                                  // left
      [b.maxX - 14 - x0, b.maxY - 26 - y0],                                     // lower right
      [b.minX + 14 - x1, b.maxY - 26 - y0],                                     // lower left
    ];
    let best = null;
    spots.forEach(([x, y], i) => {
      const r = [x + x0 - 4, y + y0 - 4, x + x1 + 4, y + y1 + 4];
      let score = i * 40;
      for (const o of boxes) score += overlap(r, o) * 3;
      for (const [px, py] of pts) if (px > r[0] && px < r[2] && py > r[1] && py < r[3]) score += 260;
      if (view && (r[0] < view[0] || r[1] < view[1] || r[2] > view[0] + view[2] || r[3] > view[1] + view[3])) score += 4000;
      if (!best || score < best.score) best = { x, y, r, score };
    });
    w.setAttribute('transform', `translate(${best.x.toFixed(1)} ${best.y.toFixed(1)}) scale(${FX_SCALE})`);
    boxes.push(best.r);
  }
}

export function clearFx(stage) {
  timers.forEach(clearTimeout); timers = [];
  stage.svg.querySelectorAll('.ot-fx').forEach((n) => n.remove());
}

export function drawFx(stage, step) {
  clearFx(stage);
  wrappers = [];
  const list = step.fx || [];
  if (!list.length || !stage.layers?.nodes) return;
  const shown = new Set(step.show || []);
  const under = el('g', { class: 'ot-fx ot-fx--under', 'aria-hidden': 'true' });
  stage.layers.nodes.before(under);
  const over = el('g', { class: 'ot-fx ot-fx--over', 'aria-hidden': 'true' }, stage.svg);
  for (const f of list) {
    const draw = FX[f.t];
    const ne = stage.nodeEls[f.node || f.to];
    if (!draw || !ne || !shown.has(f.node || f.to) || (f.from && !shown.has(f.from))) continue;
    const tone = f.tone || DEFAULT_TONE[f.t] || 'blue';
    const style = `--d:${f.at || 0}ms`;
    const g = el('g', { class: `fx fx--${f.t} fx--${tone}`, style }, over);
    const u = el('g', { class: `fx fx--${f.t} fx--${tone}`, style }, under);
    const ff = { ...f, text: f.text ?? (MEANING[f.t]?.[2] || '') };
    currentFx = ff;
    draw(g, anchor(ne), ff, u, stage);
    currentFx = null;
  }
  place(stage, shown);
  wirePopup(stage);
}

// ---- explanation popup: hover, focus or tap any effect badge ----
function wirePopup(stage) {
  const svg = stage.svg;
  const host = svg.parentElement;
  if (!host) return;
  let pop = host.querySelector(':scope > .ot-fx-pop');
  if (!pop) {
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    pop = document.createElement('div');
    pop.className = 'ot-fx-pop';
    pop.setAttribute('role', 'tooltip');
    pop.hidden = true;
    host.appendChild(pop);
  }
  if (svg.dataset.fxPopup) return;
  svg.dataset.fxPopup = '1';
  let pinned = null;
  const target = (e) => e.target.closest?.('[data-fx-title]');
  const showFor = (node) => {
    const r = node.getBoundingClientRect(), h = host.getBoundingClientRect();
    pop.innerHTML = '';
    const t = document.createElement('b'); t.textContent = node.dataset.fxTitle;
    const w = document.createElement('p'); w.textContent = node.dataset.fxWhat;
    pop.append(t, w);
    if (node.dataset.fxHere) { const here = document.createElement('p'); here.className = 'ot-fx-pop__here'; here.textContent = `Here: ${node.dataset.fxHere}`; pop.append(here); }
    pop.hidden = false;
    const pw = pop.offsetWidth, ph = pop.offsetHeight;
    let x = r.left - h.left + r.width / 2 - pw / 2, y = r.top - h.top - ph - 10;
    if (y < 6) y = r.bottom - h.top + 10;
    x = Math.max(6, Math.min(h.width - pw - 6, x));
    pop.style.left = `${x}px`; pop.style.top = `${y}px`;
  };
  const hide = () => { if (!pinned) pop.hidden = true; };
  svg.addEventListener('pointerover', (e) => { const n = target(e); if (n && !pinned) showFor(n); });
  svg.addEventListener('pointerout', (e) => { if (target(e)) hide(); });
  svg.addEventListener('focusin', (e) => { const n = target(e); if (n) showFor(n); });
  svg.addEventListener('focusout', hide);
  svg.addEventListener('click', (e) => {
    const n = target(e);
    if (!n) { pinned = null; pop.hidden = true; return; }
    pinned = pinned === n ? null : n;
    showFor(n);
    if (!pinned) pop.hidden = true;
  });
  svg.addEventListener('keydown', (e) => {
    const n = target(e);
    if (n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pinned = pinned === n ? null : n; showFor(n); }
    if (e.key === 'Escape') { pinned = null; pop.hidden = true; }
  });
}

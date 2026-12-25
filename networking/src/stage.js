import { gapMs, hopTime, journeyTime, packetJourney } from './packet-journey.js';
import { drawArt3D, drawNetworkPacket } from './art3d.js';
// The diagram stage: an isometric SVG scene that a lesson step describes as data.
//
// World coordinates (x, y) sit on the ground plane; z goes up. iso() projects them to
// screen space. Each step says which nodes are visible, which edges connect them,
// which packets ("flows") travel along which paths, plus per-node stats and badges.
// The camera tweens its viewBox to fit whatever is visible.
import { PATHS } from './icons.js';

const NS = 'http://www.w3.org/2000/svg';
const U = 34; // pixels per world unit
const C30 = Math.cos(Math.PI / 6);
const CHAR_W = 8.2; // JetBrains Mono at 13.5px — monospace makes pill widths predictable

export const iso = (x, y, z = 0) => [(x - y) * C30 * U, (x + y) * 0.5 * U - z * U];

// Default look of each node kind: icon, footprint size and height (world units).
export const KINDS = {
  browser: { icon: 'terminal', s: 3, h: 1.7 },
  router: { icon: 'network', s: 3, h: 1.6 },
  eve: { icon: 'user', s: 3, h: 1.6 },
  server: { icon: 'server', s: 3.0, h: 1.6 },
  dns: { icon: 'globe', s: 3.0, h: 1.6 },
  db: { icon: 'database', s: 2.8, h: 1.9, shape: 'cylinder' },
  cache: { icon: 'zap', s: 2.8, h: 1.45 },
  lb: { icon: 'split', s: 3.0, h: 1.45 },
  cdn: { icon: 'globe', s: 3.0, h: 1.6 },
  queue: { icon: 'inbox', s: 3.0, h: 1.3 },
  worker: { icon: 'cog', s: 2.8, h: 1.4, tone: 'cdn' },
  gateway: { icon: 'shield', s: 2.8, h: 1.3, tone: 'lb' },
  auth: { icon: 'lock', s: 3.0, h: 1.6, tone: 'queue' },
  storage: { icon: 'layers', s: 3.0, h: 1.6, tone: 'dns' },
  monitor: { icon: 'activity', s: 3.0, h: 1.6, tone: 'cache' },
  // Linux building blocks
  shell: { icon: 'terminal', s: 2.8, h: 1.4, tone: 'dns' },
  kernel: { icon: 'cpu', s: 3.2, h: 1.7, tone: 'lb' },
  hw: { icon: 'hdd', s: 3.2, h: 1.1, tone: 'client' },
  file: { icon: 'file', s: 2.2, h: 1.2, tone: 'server' },
  dir: { icon: 'folder', s: 2.6, h: 1.3, tone: 'dns' },
  disk: { icon: 'hdd', s: 2.8, h: 1.4, tone: 'db' },
  proc: { icon: 'cog', s: 2.4, h: 1.25, tone: 'cdn' },
  service: { icon: 'zap', s: 2.6, h: 1.35, tone: 'cache' },
  pkg: { icon: 'package', s: 2.6, h: 1.35, tone: 'lb' },
  user: { icon: 'user', s: 2.4, h: 1.25, tone: 'server' },
  group: { icon: 'users', s: 2.8, h: 1.25, tone: 'cache' },
  container: { icon: 'box', s: 2.6, h: 1.4, tone: 'cdn' },
  firewall: { icon: 'shield', s: 2.6, h: 1.5, tone: 'queue' },
  log: { icon: 'list', s: 2.4, h: 1.25, tone: 'dns' },
  client: { shape: 'client', s: 3.6, h: 0.45 },
  users: { shape: 'crowd', s: 3.4, h: 0.35 },
};

function el(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
const pts = (list) => list.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

function nestedIcon(parent, name, cx, cy, size) {
  const s = el('svg', {
    x: cx - size / 2, y: cy - size / 2, width: size, height: size, viewBox: '0 0 24 24',
    fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    class: 'node__icon',
  }, parent);
  s.innerHTML = PATHS[name] || '';
  return s;
}

function pill(parent, text, cx, cy, cls = '', iconName) {
  const w = text.length * CHAR_W + 26 + (iconName ? 20 : 0);
  const g = el('g', { class: `pill ${cls}`, transform: `translate(${cx.toFixed(1)},${cy.toFixed(1)})` }, parent);
  el('rect', { x: -w / 2 + 2, y: -14 + 3, width: w, height: 28, rx: 14, class: 'pill__drop' }, g);
  el('rect', { x: -w / 2, y: -14, width: w, height: 28, rx: 14, class: 'pill__bg' }, g);
  let tx = 0;
  if (iconName) {
    nestedIcon(g, iconName, -w / 2 + 20, 0, 16);
    tx = 10;
  }
  const t = el('text', { x: tx, y: 5, 'text-anchor': 'middle', class: 'pill__text' }, g);
  t.textContent = text;
  return { g, w };
}

// Tag/badge tones: friendly names → pill classes.
const TONES = { green: 'ok', amber: 'warn', red: 'bad', violet: 'violet', plain: 'plain', ok: 'ok', warn: 'warn', bad: 'bad' };

// A floating info card in the scene. Lines may start with "! " (warning), "# " (muted
// note) or "= " (result); **text** is bold. chart: 'hockey' draws latency vs utilisation
// with a marker. Returns the card's screen rect so the camera can include it.
function drawPanel(parent, p) {
  const [ax, ay] = iso(p.at[0], p.at[1], 0);
  const x = ax + (p.dx || 0), y = ay + (p.dy || 0);
  const lines = p.lines || [];
  const LW = 6.9, LH = 18;
  const textW = Math.max((p.title || '').length * 7.6 + 46, ...lines.map((l) => l.replace(/\*\*/g, '').replace(/^[!#=] /, '').length * LW + 30));
  const w = p.w || Math.max(210, textW);
  const chartH = p.chart === 'hockey' ? 112 : 0;
  const h = 38 + lines.length * LH + chartH + 10;
  const g = el('g', { class: `panel ${p.term ? 'panel--term' : ''}`, transform: `translate(${x.toFixed(1)},${y.toFixed(1)})` }, parent);
  el('rect', { x: 2, y: 3, width: w, height: h, rx: 10, class: 'panel__drop' }, g);
  el('rect', { x: 0, y: 0, width: w, height: h, rx: 10, class: 'panel__bg' }, g);
  if (p.term) {
    // terminal window: traffic-light dots, "$ " lines are commands, the rest is output
    ['#e5534b', '#e8a33a', '#7fc278'].forEach((c, i) => el('circle', { cx: 16 + i * 14, cy: 18, r: 4.5, fill: c }, g));
    const t = el('text', { x: w / 2, y: 22, 'text-anchor': 'middle', class: 'panel__title' }, g);
    t.textContent = p.title || 'bash';
    el('line', { x1: 0, y1: 36, x2: w, y2: 36, class: 'panel__rule' }, g);
    lines.forEach((raw, i) => {
      const row = el('text', { x: 14, y: 56 + i * LH, class: 'panel__line' }, g);
      if (raw.startsWith('$ ')) {
        el('tspan', { class: 'term__prompt' }, row).textContent = '$ ';
        el('tspan', { class: 'term__cmd' }, row).textContent = raw.slice(2);
      } else if (raw.startsWith('# ')) {
        row.setAttribute('class', 'panel__line term__comment');
        row.textContent = raw;
      } else if (raw.startsWith('! ')) {
        row.setAttribute('class', 'panel__line term__error');
        row.textContent = raw.slice(2);
      } else {
        row.textContent = raw;
      }
    });
    return { minX: x - 10, maxX: x + w + 14, minY: y - 10, maxY: y + h + 14 };
  }
  if (p.icon) nestedIcon(g, p.icon, 20, 20, 15);
  const t = el('text', { x: p.icon ? 34 : 14, y: 25, class: 'panel__title' }, g);
  t.textContent = p.title || '';
  el('line', { x1: 0, y1: 36, x2: w, y2: 36, class: 'panel__rule' }, g);
  lines.forEach((raw, i) => {
    const kind = { '!': 'warn', '#': 'note', '=': 'result' }[raw[0]] && raw[1] === ' ' ? { '!': 'warn', '#': 'note', '=': 'result' }[raw[0]] : '';
    const text = kind ? raw.slice(2) : raw;
    const row = el('text', { x: 14, y: 56 + i * LH, class: `panel__line ${kind ? 'panel__line--' + kind : ''}` }, g);
    row.setAttribute('xml:space', 'preserve');
    text.split(/(\*\*[^*]+\*\*)/).forEach((part) => {
      if (!part) return;
      const span = el('tspan', part.startsWith('**') ? { class: 'panel__bold' } : {}, row);
      span.textContent = part.replace(/\*\*/g, '');
    });
  });
  if (p.chart === 'hockey') {
    const cx0 = 34, cy0 = 44 + lines.length * LH, cw = w - 52, ch = 86;
    const c = el('g', { transform: `translate(${cx0},${cy0})` }, g);
    el('path', { d: `M0,0 V${ch} H${cw}`, class: 'chart__axis' }, c);
    const lat = (u) => Math.min(1, 0.08 / (1 - Math.min(u, 0.985)));
    let d = '';
    for (let i = 0; i <= 120; i++) {
      const u = i / 120;
      d += `${i ? 'L' : 'M'}${(u * cw).toFixed(1)},${(ch - lat(u) * (ch - 6)).toFixed(1)}`;
      if (lat(u) >= 1) break; // stop where the curve leaves the chart
    }
    el('path', { d, class: 'chart__curve' }, c);
    const m = p.marker ?? 0;
    const mx = m * cw, my = ch - lat(m) * (ch - 6);
    el('line', { x1: mx, y1: my, x2: mx, y2: ch, class: 'chart__guide' }, c);
    el('circle', { cx: mx, cy: my, r: 6, class: `chart__dot ${m >= 0.9 ? 'chart__dot--bad' : m >= 0.65 ? 'chart__dot--warn' : ''}` }, c);
    const yl = el('text', { x: -8, y: 10, 'text-anchor': 'end', class: 'chart__label' }, c);
    yl.textContent = 'wait';
    const xl = el('text', { x: cw, y: ch + 15, 'text-anchor': 'end', class: 'chart__label' }, c);
    xl.textContent = 'busy →';
    const ml = el('text', { x: Math.min(mx + 9, cw - 30), y: Math.max(my - 8, 10), class: 'chart__mark' }, c);
    ml.textContent = `${Math.round(m * 100)}%`;
  }
  return { minX: x - 10, maxX: x + w + 14, minY: y - 10, maxY: y + h + 14 };
}

// A closed path through `P` with every corner rounded by radius r (clamped to fit).
function roundPath(P, r) {
  const n = P.length;
  let d = '';
  for (let i = 0; i < n; i++) {
    const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n];
    const v1 = [p0[0] - p1[0], p0[1] - p1[1]], v2 = [p2[0] - p1[0], p2[1] - p1[1]];
    const l1 = Math.hypot(...v1) || 1, l2 = Math.hypot(...v2) || 1;
    const rr = Math.min(r, l1 / 2.2, l2 / 2.2);
    const a = [p1[0] + (v1[0] / l1) * rr, p1[1] + (v1[1] / l1) * rr];
    const b = [p1[0] + (v2[0] / l2) * rr, p1[1] + (v2[1] / l2) * rr];
    d += `${i ? 'L' : 'M'}${a[0].toFixed(1)},${a[1].toFixed(1)}Q${p1[0].toFixed(1)},${p1[1].toFixed(1)} ${b[0].toFixed(1)},${b[1].toFixed(1)}`;
  }
  return d + 'Z';
}
let clipSeq = 0;

// Node labels: long two-word names ("Load Balancer", "Web Server") wrap onto two lines.
function setLabel(textEl, text) {
  textEl.textContent = '';
  const x = textEl.getAttribute('x');
  const words = String(text ?? '').split(' ');
  const lines = text && text.length > 9 && words.length > 1
    ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')]
    : [text ?? ''];
  lines.forEach((line, i) => {
    const t = el('tspan', { x, dy: i ? '1.15em' : lines.length > 1 ? '-0.25em' : '0' }, textEl);
    t.textContent = line;
  });
}

// An isometric box drawn as a soft, rounded cube: three faces clipped to a rounded
// hexagon silhouette, a light sheen on the top face, faint inner edges and a thick
// outline. `sy` makes the footprint rectangular (users platform).
function drawBox(g, x, y, s, h, sy = s) {
  const a = s / 2, b = sy / 2;
  const R = Math.min(14, Math.max(6, s * 4.2));
  el('ellipse', { cx: iso(x + 0.7, y + 0.7)[0], cy: iso(x + 0.7, y + 0.7)[1], rx: ((s + sy) / 2) * U * 1.05, ry: ((s + sy) / 2) * U * 0.55, class: 'node__shadow' }, g);
  const sil = [iso(x - a, y - b, h), iso(x + a, y - b, h), iso(x + a, y - b, 0), iso(x + a, y + b, 0), iso(x - a, y + b, 0), iso(x - a, y + b, h)];
  const silD = roundPath(sil, R);
  const id = `nclip${++clipSeq}`;
  el('path', { d: silD }, el('clipPath', { id }, g));
  const body = el('g', { 'clip-path': `url(#${id})` }, g);
  const top = [iso(x - a, y - b, h), iso(x + a, y - b, h), iso(x + a, y + b, h), iso(x - a, y + b, h)];
  const right = [iso(x + a, y - b, h), iso(x + a, y + b, h), iso(x + a, y + b, 0), iso(x + a, y - b, 0)];
  const left = [iso(x - a, y + b, h), iso(x + a, y + b, h), iso(x + a, y + b, 0), iso(x - a, y + b, 0)];
  el('polygon', { points: pts(left), class: 'face face--left' }, body);
  el('polygon', { points: pts(right), class: 'face face--right' }, body);
  el('path', { d: roundPath(top, R * 0.8), class: 'face face--top' }, body);
  // sheen: a soft lighter band across the back half of the top face
  const k = 0.42;
  el('polygon', { points: pts([iso(x - a, y - b, h), iso(x + a, y - b, h), iso(x + a, y - b + sy * k, h), iso(x - a + s * k, y - b + sy * k, h), iso(x - a + s * k, y + b, h), iso(x - a, y + b, h)]), class: 'face--sheen' }, body);
  el('polyline', { points: pts([iso(x - a, y + b, h), iso(x + a, y + b, h), iso(x + a, y - b, h)]), class: 'node__edge' }, body);
  el('line', { x1: iso(x + a, y + b, h)[0], y1: iso(x + a, y + b, h)[1], x2: iso(x + a, y + b, 0)[0], y2: iso(x + a, y + b, 0)[1], class: 'node__edge node__edge--soft' }, body);
  el('path', { d: silD, class: 'node__outline' }, g);
}

// A database cylinder standing on the ground.
function drawCylinder(g, x, y, s, h) {
  const [cx, cyTop] = iso(x, y, h);
  const cyBot = iso(x, y, 0)[1];
  const rx = s * U * C30 * 0.92, ry = rx * 0.5;
  el('ellipse', { cx: iso(x + 0.7, y + 0.7)[0], cy: iso(x + 0.7, y + 0.7)[1], rx: s * U * 1.0, ry: s * U * 0.52, class: 'node__shadow' }, g);
  const body = `M${cx - rx},${cyTop} V${cyBot} A${rx},${ry} 0 0 0 ${cx + rx},${cyBot} V${cyTop} Z`;
  el('path', { d: body, class: 'face face--left' }, g);
  el('path', { d: `M${cx},${cyTop + ry} V${cyBot + ry} A${rx},${ry} 0 0 0 ${cx + rx},${cyBot} V${cyTop} Z`, class: 'face face--right' }, g);
  // a ring a third of the way down, like stacked platters
  el('path', { d: `M${cx - rx},${cyTop + (cyBot - cyTop) * 0.45} A${rx},${ry} 0 0 0 ${cx + rx},${cyTop + (cyBot - cyTop) * 0.45}`, class: 'node__edge node__edge--soft' }, g);
  el('ellipse', { cx, cy: cyTop, rx, ry, class: 'face face--top' }, g);
  el('ellipse', { cx: cx - rx * 0.18, cy: cyTop - ry * 0.18, rx: rx * 0.55, ry: ry * 0.45, class: 'face--sheen' }, g);
  el('path', { d: body, class: 'node__outline' }, g);
  el('ellipse', { cx, cy: cyTop, rx, ry, class: 'node__outline' }, g);
  return { top: cyTop - ry, bottom: cyBot + ry, minX: cx - rx, maxX: cx + rx };
}

// A crowd of little people standing on a slab: the "users" node. The slab grows with
// the crowd. Returns the slab size so the caller can compute bounds.
const PEOPLE = ['person--orange', 'person--green', 'person--blue', 'person--violet', 'person--yellow'];
const SPACING = 0.82;
function drawCrowd(g, x, y, h, count) {
  count = Math.max(1, Math.min(40, Math.round(count)));
  const cols = Math.min(8, Math.max(2, Math.ceil(Math.sqrt(count * 1.4))));
  const rows = Math.ceil(count / cols);
  const sx = Math.max(3.6, rows * SPACING + 1.6);
  const sy = Math.max(3.6, cols * SPACING + 1.6);
  drawBox(g, x, y, sx, h, sy);
  const spots = [];
  for (let i = 0; i < count; i++) {
    const r = Math.floor(i / cols), c = i % cols;
    // centre the last, partly filled row, and wobble positions a little so it reads as a crowd
    const inRow = r === rows - 1 ? count - r * cols : cols;
    const jx = (((i * 37) % 7) - 3) * 0.03, jy = (((i * 53) % 5) - 2) * 0.04;
    spots.push({
      // nudged forward: figures rise above their feet, so this keeps the crowd visually centred
      px: x + 0.35 - ((rows - 1) * SPACING) / 2 + r * SPACING + jx,
      py: y + 0.35 - ((inRow - 1) * SPACING) / 2 + c * SPACING + jy,
      cls: PEOPLE[(i * 3 + r) % PEOPLE.length],
    });
  }
  spots.sort((p, q) => p.px + p.py - (q.px + q.py)); // back to front
  let topY = Infinity;
  for (const p of spots) {
    const [sx2, sy2] = iso(p.px, p.py, h);
    const person = el('g', { class: `person ${p.cls}`, transform: `translate(${sx2.toFixed(1)},${sy2.toFixed(1)})` }, g);
    el('ellipse', { cx: 1, cy: 0, rx: 8.5, ry: 4, class: 'person__shadow' }, person);
    el('rect', { x: -7, y: -23, width: 14, height: 23, rx: 7, class: 'person__body' }, person);
    el('circle', { cx: 0, cy: -29.5, r: 6.2, class: 'person__head' }, person);
    topY = Math.min(topY, sy2 - 37);
  }
  return { sx, sy, topY };
}

// A laptop on a slab: the "you" node.
function drawClient(g, x, y, s, h) {
  drawBox(g, x, y, s, h);
  const z = h;
  const bx = 0.95, by = 0.7;
  const base = [iso(x - bx, y - by, z + 0.08), iso(x + bx, y - by, z + 0.08), iso(x + bx, y + by, z + 0.08), iso(x - bx, y + by, z + 0.08)];
  el('polygon', { points: pts(base), class: 'laptop__base' }, g);
  // keyboard lines
  for (let i = 1; i <= 3; i++) {
    const yy = y - by + 0.25 + i * 0.25;
    el('line', { x1: iso(x - bx + 0.25, yy, z + 0.08)[0], y1: iso(x - bx + 0.25, yy, z + 0.08)[1], x2: iso(x + bx - 0.5, yy, z + 0.08)[0], y2: iso(x + bx - 0.5, yy, z + 0.08)[1], class: 'laptop__keys' }, g);
  }
  // the screen stands on the back edge (x - bx), facing the viewer's right
  const sx = x - bx, sh = 1.5;
  const screen = [iso(sx, y - by, z + 0.08), iso(sx, y + by, z + 0.08), iso(sx - 0.15, y + by, z + sh), iso(sx - 0.15, y - by, z + sh)];
  el('polygon', { points: pts(screen), class: 'laptop__screen' }, g);
  const inner = [iso(sx - 0.02, y - by + 0.14, z + 0.25), iso(sx - 0.02, y + by - 0.14, z + 0.25), iso(sx - 0.13, y + by - 0.14, z + sh - 0.14), iso(sx - 0.13, y - by + 0.14, z + sh - 0.14)];
  el('polygon', { points: pts(inner), class: 'laptop__glass' }, g);
}

export class Stage {
  constructor(svg) {
    this.svg = svg;
    this.svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    this.time = 0;
    this.paused = false;
    this.view = null; // current viewBox [x, y, w, h]
    this.target = null;
    this.layers = {};
    this.flows = [];
    this.lastTs = 0;
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
    this.resizeObserver = new ResizeObserver(() => {
      if (this.svg.closest('.view-section-learn') && this.fitScene && this.svg.clientWidth && this.svg.clientHeight) {
        this.fit(...this.fitScene);
      }
    });
    this.resizeObserver.observe(this.svg);
  }

  // Build the scene for a lesson: every node is created once, steps toggle them.
  load(lesson, { keepView = false } = {}) {
    this.lesson = lesson;
    this.svg.innerHTML = '';
    if (!keepView) this.view = null;
    const L = this.layers;
    // arrowheads: one marker per edge style, ids unique per stage (several stages can exist)
    this.uid = this.uid || `s${++Stage.count}`;
    const defs = el('defs', {}, this.svg);
    for (const style of ['base', 'off', 'hot', 'dead', 'long']) {
      const m = el('marker', { id: `${this.uid}-${style}`, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse', markerUnits: 'userSpaceOnUse' }, defs);
      m.setAttribute('markerWidth', 11);
      m.setAttribute('markerHeight', 11);
      el('path', { d: 'M0,0 L10,5 L0,10 z', class: `edge-head edge-head--${style}` }, m);
    }
    L.grid = el('g', { class: 'grid' }, this.svg);
    L.zones = el('g', { class: 'zones' }, this.svg);
    L.edges = el('g', { class: 'edges' }, this.svg);
    L.packets = el('g', { class: 'packets' }, this.svg);
    L.queues = el('g', { class: 'queues' }, this.svg);
    L.nodes = el('g', { class: 'nodes' }, this.svg);
    L.labels = el('g', { class: 'labels' }, this.svg);
    L.panels = el('g', { class: 'panels' }, this.svg);
    for (let k = -30; k <= 40; k += 1) {
      const a = iso(k, -30), b = iso(k, 40), c = iso(-30, k), d = iso(40, k);
      el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1] }, L.grid);
      el('line', { x1: c[0], y1: c[1], x2: d[0], y2: d[1] }, L.grid);
    }
    this.nodeEls = {};
    const entries = Object.entries(lesson.nodes).sort(([, a], [, b]) => a.x + a.y - (b.x + b.y));
    for (const [id, n] of entries) this.nodeEls[id] = this.buildNode(id, n);
  }

  buildNode(id, n) {
    const kind = KINDS[n.kind] || KINDS.server;
    const s = n.s ?? kind.s, h = n.h ?? kind.h;
    const g = el('g', { class: `node node--${n.tone || kind.tone || n.kind} is-hidden`, 'data-id': id }, this.layers.nodes);
    const body = el('g', { class: 'node__body' }, g);
    if (n.art) {
      const [cx, cy] = iso(n.x, n.y);
      const k = n.scale ?? 1;
      const model = el('g', { transform: `translate(${cx},${cy}) scale(${k})` }, body);
      const art = drawArt3D(model, el, n.kind, n);
      if (art) return {
        g, hud: el('g', { class: 'node__hud' }, g), model, n, s, h, cx,
        top: cy + art.top * k, bottomY: cy + art.bottom * k,
        bounds: { minX: cx - (art.width * k) / 2, maxX: cx + (art.width * k) / 2 },
        fa: s / 2, fb: s / 2,
      };
    }
    if (kind.shape === 'crowd') {
      const deco = el('g', { class: 'node__deco' }, g);
      const ne = { g, body, deco, n, h, crowd: null, users: true, client: true };
      this.drawUsers(ne, n.crowd ?? 3, n.label);
      ne.hud = el('g', { class: 'node__hud' }, g);
      return ne;
    }
    let cyl = null;
    if (kind.shape === 'client') drawClient(body, n.x, n.y, s, h);
    else if (kind.shape === 'cylinder') cyl = drawCylinder(body, n.x, n.y, s, h);
    else drawBox(body, n.x, n.y, s, h);

    let [cx, cy] = iso(n.x, n.y, h / 2);
    let topY = iso(n.x - s / 2, n.y - s / 2, h)[1];
    let bottomY = iso(n.x + s / 2, n.y + s / 2, 0)[1];
    if (cyl) { topY = cyl.top; bottomY = cyl.bottom; cy = (cyl.top + cyl.bottom) / 2 + 8; }
    const deco = el('g', { class: 'node__deco' }, g);
    let labelEl = null, clientLabel = null;
    if (kind.shape === 'client') {
      clientLabel = el('g', {}, deco);
      if (n.label) pill(clientLabel, n.label, cx, bottomY + 20, 'pill--label', 'user');
    } else if (n.label === '') {
      // unlabelled (e.g. one of many small servers): icon only, scaled to the box
      nestedIcon(deco, n.icon ?? kind.icon, cx, cy - 2, Math.min(22, s * 9));
    } else {
      const small = s < 2.4;
      nestedIcon(deco, n.icon ?? kind.icon, cx, cy - (small ? 14 : 22), small ? 22 : 30);
      labelEl = el('text', { x: cx, y: cy + (small ? 10 : 14), 'text-anchor': 'middle', class: `node__label ${small ? 'node__label--sm' : ''}` }, deco);
      setLabel(labelEl, n.label ?? id);
      if (n.sub) {
        const lines = labelEl.childNodes.length;
        const st = el('text', { x: cx, y: cy + (small ? 26 : 32) + (lines > 1 ? 16 : 0), 'text-anchor': 'middle', class: 'node__sub' }, deco);
        st.textContent = n.sub;
      }
    }
    // the down-state marker
    const x = el('g', { class: 'node__x', transform: `translate(${cx},${cy})` }, g);
    el('circle', { r: 13 }, x);
    el('path', { d: 'M-5,-5 L5,5 M5,-5 L-5,5' }, x);

    const hud = el('g', { class: 'node__hud' }, g); // stats + badges, rebuilt per step
    const bounds = { minX: iso(n.x - s / 2, n.y + s / 2)[0], maxX: iso(n.x + s / 2, n.y - s / 2)[0], minY: topY, maxY: bottomY };
    if (kind.shape === 'client') bounds.minY = iso(n.x - 1.1, n.y, h + 1.6)[1];
    return {
      g, hud, n, s, h, top: kind.shape === 'client' ? bounds.minY : topY, cx, bottomY, bounds,
      client: kind.shape === 'client', labelEl, clientLabel, labelText: n.label, fa: s / 2, fb: s / 2,
    };
  }

  // (Re)draw a users node for a given crowd size; the slab, label and bounds follow it.
  drawUsers(ne, count, label) {
    const { n, h } = ne;
    ne.crowd = count;
    ne.labelText = label;
    ne.body.innerHTML = '';
    ne.deco.innerHTML = '';
    const { sx, sy, topY } = drawCrowd(ne.body, n.x, n.y, h, count);
    const a = sx / 2, b = sy / 2;
    ne.cx = iso(n.x, n.y, h)[0];
    ne.bottomY = iso(n.x + a, n.y + b, 0)[1];
    ne.top = Math.min(topY, iso(n.x - a, n.y - b, h)[1]);
    ne.bounds = { minX: iso(n.x - a, n.y + b)[0], maxX: iso(n.x + a, n.y - b)[0], minY: ne.top, maxY: ne.bottomY };
    ne.fa = a; ne.fb = b;
    if (label) pill(ne.deco, label, iso(n.x + a, n.y + b, 0)[0], ne.bottomY + 20, 'pill--label', 'users');
  }

  // World position + footprint half-size of a node or zone (edges and flows can target either).
  endpoint(id) {
    const ne = this.nodeEls[id];
    if (ne) return { x: ne.n.x, y: ne.n.y, fa: ne.fa, fb: ne.fb, h: ne.users ? 0.6 : ne.client ? 1.2 : ne.h };
    const z = this.zoneMap?.[id];
    if (z) return { x: (z.x0 + z.x1) / 2, y: (z.y0 + z.y1) / 2, fa: (z.x1 - z.x0) / 2, fb: (z.y1 - z.y0) / 2 };
    return null;
  }

  // Ground-plane segment from a to b, trimmed so it starts and ends at the footprints.
  trimmed(a, b, padA = 0.3, padB = 0.45) {
    const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1;
    const ux = dx / L, uy = dy / L;
    const ext = (e) => Math.min(Math.abs(ux) > 1e-6 ? e.fa / Math.abs(ux) : Infinity, Math.abs(uy) > 1e-6 ? e.fb / Math.abs(uy) : Infinity);
    // a box hides the ground behind it (screen-up): when an arrow touches a node's back
    // side, stop further out so the line and arrowhead stay visible
    const behind = ux + uy; // > 0: travelling towards the viewer
    let ta = ext(a) + padA + (behind < 0 ? (a.h || 0) * 1.3 : 0);
    let tb = ext(b) + padB + (behind > 0 ? (b.h || 0) * 1.3 : 0);
    if (ta + tb > L - 0.4) { ta = 0; tb = 0; }
    return [iso(a.x + ux * ta, a.y + uy * ta), iso(b.x - ux * tb, b.y - uy * tb)];
  }

  // Links run along the grid axes like cables on a floor plan: an L with one corner
  // (move along y first, then x; route: 'xy' flips it, 'straight' disables it).
  corner(a, b, mode) {
    if (mode === 'straight') return null;
    if (Math.abs(b.x - a.x) < 0.8 || Math.abs(b.y - a.y) < 0.8) return null;
    const clear = (c) => [a, b].every((e) => !(Math.abs(c.x - e.x) < (e.fa || 0) + 0.4 && Math.abs(c.y - e.y) < (e.fb || 0) + 0.4));
    const c = mode === 'xy' ? { x: b.x, y: a.y } : { x: a.x, y: b.y };
    return clear(c) ? c : null;
  }

  // Screen points of a routed, footprint-trimmed link from a to b. Both L-shapes (and the
  // straight line) are tried and the one with the most visible length wins — a leg that
  // tucks behind a cube gets trimmed to almost nothing. The choice is remembered so the
  // packets on that link take the same path.
  routed(a, b, mode) {
    const via = (c) => {
      if (!c) return this.trimmed(a, b);
      const pc = { x: c.x, y: c.y, fa: 0, fb: 0, h: 0 };
      const [p] = this.trimmed(a, pc, 0.3, 0);
      const [, q] = this.trimmed(pc, b, 0, 0.45);
      return [p, iso(c.x, c.y), q];
    };
    const len = (P) => P.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - P[i][0], q[1] - P[i][1]), 0);
    const cands = mode === 'straight' ? [null]
      : mode === 'xy' || mode === 'yx' ? [this.corner(a, b, mode)]
      : [this.corner(a, b, 'yx'), this.corner(a, b, 'xy'), null];
    let best = null, bestC = null, bestL = -1;
    for (const c of cands) {
      if (c && cands.indexOf(c) !== cands.findIndex((d) => d && d.x === c.x && d.y === c.y)) continue;
      const P = via(c), L = len(P) * (c ? 1 : 0.8); // mild preference for grid-aligned links
      if (L > bestL) { best = P; bestC = c; bestL = L; }
    }
    this.routeChoice.set(this.routeKey(a, b), bestC);
    return best;
  }

  routeKey(a, b) {
    const k1 = `${a.x},${a.y}`, k2 = `${b.x},${b.y}`;
    return k1 < k2 ? `${k1}|${k2}` : `${k2}|${k1}`;
  }

  // Apply a resolved step (see resolveStep in course.js).
  show(step, { instant = false } = {}) {
    const visible = new Set(step.show || []);
    const labels = step.labels || {};
    const entering = new Set();
    for (const [id, ne] of Object.entries(this.nodeEls)) {
      const label = labels[id] ?? ne.n.label;
      if (ne.users) {
        const crowd = (step.crowds || {})[id] ?? ne.n.crowd ?? 3;
        if (crowd !== ne.crowd || label !== ne.labelText) this.drawUsers(ne, crowd, label);
      } else if (label !== ne.labelText) {
        ne.labelText = label;
        if (ne.labelEl) setLabel(ne.labelEl, label);
        if (ne.clientLabel) {
          ne.clientLabel.innerHTML = '';
          if (label) pill(ne.clientLabel, label, ne.cx, ne.bottomY + 20, 'pill--label', 'user');
        }
      }
      const st = (step.states || {})[id];
      const enters = Boolean(step.staged) && !instant && !step.still && visible.has(id) && ne.g.classList.contains('is-hidden');
      if (enters) entering.add(id);
      ne.g.classList.toggle('beat-enter', enters);
      ne.g.classList.toggle('beat-still', !!step.still);
      ne.g.classList.toggle('is-hidden', !visible.has(id));
      for (const c of ['is-dim', 'is-hot', 'is-down', 'is-ok', 'is-focus']) ne.g.classList.remove(c);
      if (step.selected === id) ne.g.classList.add('is-focus');
      if (st && st !== 'focus') ne.g.classList.add(`is-${st}`);
      if (ne.model && visible.has(id)) {
        const appearance = step.artStates?.[id];
        if (appearance !== ne.appearance) {
          ne.appearance = appearance;
          ne.model.replaceChildren();
          drawArt3D(ne.model, el, ne.n.kind, { ...ne.n, ...appearance });
        }
      }
      this.drawHud(ne, (step.stats || {})[id], (step.badges || {})[id], (step.tags || {})[id]);
    }

    // zones: dashed areas on the ground ("WEB TIER · 10 SERVERS")
    const Z = this.layers.zones;
    Z.innerHTML = '';
    this.zoneMap = {};
    const extra = []; // screen rects the camera must also fit
    for (const z of step.zones || []) {
      this.zoneMap[z.id] = z;
      const c = [iso(z.x0, z.y0), iso(z.x1, z.y0), iso(z.x1, z.y1), iso(z.x0, z.y1)];
      el('polygon', { points: pts(c), class: 'zone' }, Z);
      if (z.label) {
        // along the front-left edge, just outside the zone
        const [lx, ly] = iso(z.x1 + 0.9, (z.y0 + z.y1) / 2 + 0.9);
        const t = el('text', { x: lx, y: ly + 6, 'text-anchor': 'middle', class: 'zone__label' }, Z);
        t.textContent = z.label;
      }
      extra.push({ minX: c[3][0] - 20, maxX: c[1][0] + 20, minY: c[0][1] - 20, maxY: c[2][1] + 40 });
    }

    // edges: solid arrows trimmed to the node footprints, optional labels
    const E = this.layers.edges;
    E.innerHTML = '';
    this.routeChoice = new Map();
    this.layers.labels.innerHTML = '';
    for (const raw of step.edges || []) {
      const e = Array.isArray(raw) ? { from: raw[0], to: raw[1], style: raw[2], label: raw[3], tone: raw[4] } : raw;
      const a = this.endpoint(e.from), b = this.endpoint(e.to);
      if (!a || !b) continue;
      const P = this.routed(a, b, e.route);
      const style = e.style || 'base';
      const line = el('polyline', { points: pts(P), class: `edge edge--${style}` }, E);
      if (step.staged) {
        line.classList.add('net-link');
        if (e.cached) line.classList.add('net-link-cached');
        if (e.pipe) line.classList.add('net-link-pipe');
        if (!step.still && step.flows?.length && !e.cached) line.classList.add('net-link-live');
      }
      const delayed = entering.has(e.from) || entering.has(e.to);
      if (delayed) line.classList.add('beat-link-enter');
      const heads = e.heads ?? 'end';
      if (heads !== 'none') line.setAttribute('marker-end', `url(#${this.uid}-${style})`);
      if (heads === 'both') line.setAttribute('marker-start', `url(#${this.uid}-${style})`);
      if (e.label && (!step.staged || step.still || step.selectedBeat || !step.flows?.length || e.cached || e.pipe)) {
        // put the label on the longest leg of the link
        let best = 0, bl = -1;
        for (let i = 0; i < P.length - 1; i++) {
          const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]);
          if (l > bl) { bl = l; best = i; }
        }
        const p = P[best], q = P[best + 1], k = e.labelAt ?? 0.5;
        pill(this.layers.labels, e.label, p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k - 20, `pill--flow pill--${e.tone || 'plain'}${delayed ? ' beat-link-enter' : ''}${step.selectedBeat && step.flows?.length && !e.cached && !e.pipe ? ' net-seek-label' : ''}`);
      }
    }

    // queues: requests waiting in line in front of a busy node
    const Q = this.layers.queues;
    Q.innerHTML = '';
    for (const [id, spec] of Object.entries(step.queues || {})) {
      const q = typeof spec === 'number' ? { n: spec } : spec;
      const tgt = this.endpoint(id), src = q.from && this.endpoint(q.from);
      if (!tgt) continue;
      const dx = src ? src.x - tgt.x : -1, dy = src ? src.y - tgt.y : 0, L = Math.hypot(dx, dy) || 1;
      const ux = dx / L, uy = dy / L;
      const start = Math.min(tgt.fa / Math.max(Math.abs(ux), 1e-6), tgt.fb / Math.max(Math.abs(uy), 1e-6)) + 0.55;
      for (let i = 0; i < q.n; i++) {
        const [x, y] = iso(tgt.x + ux * (start + i * 0.62), tgt.y + uy * (start + i * 0.62), 0.05);
        const d = el('g', { class: 'qdot', transform: `translate(${x.toFixed(1)},${(y - 4).toFixed(1)})` }, Q);
        d.style.animationDelay = `${i * 0.12}s`;
        el('circle', { r: 6 }, d);
      }
    }

    // flows → packets (+ optional labels)
    this.layers.packets.innerHTML = '';
    this.flows = (step.flows || []).map(f => this.buildFlow(entering.size ? { ...f, delay: (f.delay ?? 0) + 540 } : f)).filter(Boolean);
    this.time = 0;
    this.journeyStill = step.still;
    this.manualHop = 0;
    this.highlightedHop?.classList.remove('packet-hop-active');
    this.highlightedHop = null;
    this.onJourney?.(null);

    // info panels floating in the scene
    const P = this.layers.panels;
    P.innerHTML = '';
    for (const p of step.panels || []) extra.push(drawPanel(P, p));

    this.packetObstacles = step.staged
      ? [...visible].map(id => this.nodeEls[id].g.getBBox())
      : [];
    this.fitScene = [visible, step.still || matchMedia('(prefers-reduced-motion: reduce)').matches, extra, step.staged];
    this.fit(visible, instant, extra, step.staged);
  }

  drawHud(ne, stats, badge, tag) {
    ne.hud.innerHTML = '';
    let y = ne.top - 26;
    const tags = !tag ? [] : Array.isArray(tag) ? tag : [tag];
    for (const t of tags) {
      const o = typeof t === 'string' ? { text: t, icon: 'globe' } : t;
      pill(ne.hud, o.text, ne.cx, y, `pill--tag pill--${TONES[o.tone] || 'plain'}`, o.icon);
      y -= 36;
    }
    if (stats && stats.cpu != null) {
      const w = 112;
      const g = el('g', { class: `stat ${stats.cpu >= 85 ? 'stat--bad' : stats.cpu >= 65 ? 'stat--warn' : ''}`, transform: `translate(${ne.cx},${y})` }, ne.hud);
      el('rect', { x: -w / 2 + 2, y: -10, width: w, height: 26, rx: 13, class: 'pill__drop' }, g);
      el('rect', { x: -w / 2, y: -13, width: w, height: 26, rx: 13, class: 'pill__bg' }, g);
      nestedIcon(g, 'cog', -w / 2 + 16, 0, 14);
      el('rect', { x: -w / 2 + 29, y: -3.5, width: 40, height: 7, rx: 3.5, class: 'stat__track' }, g);
      el('rect', { x: -w / 2 + 29, y: -3.5, width: Math.max(5, (40 * Math.min(100, stats.cpu)) / 100), height: 7, rx: 3.5, class: 'stat__fill' }, g);
      const t = el('text', { x: w / 2 - 11, y: 4.5, 'text-anchor': 'end', class: 'stat__text' }, g);
      t.textContent = `${stats.cpu}%`;
      y -= 34;
    }
    const b = typeof badge === 'string' ? { text: badge } : badge;
    if (b && b.text) {
      pill(ne.hud, b.text, ne.cx, y, `pill--badge pill--${TONES[b.tone] || b.tone || 'bad'}`, b.icon);
    }
  }

  buildFlow(f) {
    const nodes = f.path.map((id) => this.endpoint(id));
    if (nodes.some((n) => !n)) return null;
    // packets follow the same routed L-shapes as the links
    // (each point remembers which leg of the path it starts, so `kinds` still applies per leg)
    const points = [], legOf = [];
    nodes.forEach((n, i) => {
      points.push(iso(n.x, n.y, 0.05)); legOf.push(i);
      const next = nodes[i + 1];
      // same path as the link between these two (if one is drawn), else the default L
      const key = next && this.routeKey(n, next);
      const c = next && (this.routeChoice?.has(key) ? this.routeChoice.get(key) : this.corner(n, next, f.route || 'yx'));
      if (c) { points.push(iso(c.x, c.y, 0.05)); legOf.push(i); }
    });
    const segs = [];
    let total = 0;
    for (let i = 0; i < points.length - 1; i++) {
      const len = Math.hypot(points[i + 1][0] - points[i][0], points[i + 1][1] - points[i][1]);
      segs.push({ a: points[i], b: points[i + 1], len, start: total, leg: legOf[i] });
      total += len;
    }
    const dur = f.dur ?? Math.max(900, (nodes.length - 1) * 900);
    const flow = {
      ...f, points, segs, total, dur,
      period: f.period ?? dur + 700,
      count: f.count ?? 1,
      delay: f.delay ?? 0,
      els: [],
    };
    for (let i = 0; i < flow.count; i++) {
      const g = el('g', { class: 'packet' }, this.layers.packets);
      flow.els.push(g);
    }
    if (f.label) {
      // label sits on the longest piece of the requested leg
      const leg = Math.min(f.labelSeg ?? 0, nodes.length - 2);
      const s = segs.filter((x) => x.leg === leg).sort((p, q) => q.len - p.len)[0] || segs[0];
      pill(this.layers.labels, f.label, (s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2 - 22, `pill--flow pill--${f.labelTone || 'plain'}`);
    }
    return flow;
  }

  // Which packet kind is on the given segment (lets a round trip go out as a request
  // and come back as a response).
  kindAt(flow, segIndex) {
    if (flow.kinds) return flow.kinds[segIndex] ?? flow.kinds[flow.kinds.length - 1];
    return flow.kind || 'request';
  }

  inspectedJourney() {
    const first = this.flows.find(item => item.info);
    if (!first?.cycle || this.journeyStill) return first;
    const clock = this.time % first.cycle;
    return this.flows.findLast(flow => flow.info && flow.delay <= clock) ?? first;
  }

  stepJourney() {
    const flow = this.inspectedJourney();
    if (!flow) return false;
    const links = flow.path.length - 1;
    const current = this.journeyStill ? this.manualHop
      : packetJourney(links, flow.cycle ? Math.max(0, this.time % flow.cycle - flow.delay) : Math.max(0, this.time - flow.delay) % (journeyTime(links) + gapMs)).hop;
    const next = current >= links ? 0 : current + 1;
    if (this.journeyStill) this.manualHop = next;
    else this.time = flow.delay + hopTime(next);
    this.drawPackets();
    return true;
  }

  drawJourney(flow, first) {
    const links = flow.path.length - 1;
    const total = journeyTime(links);
    const interval = total + gapMs;
    const scale = this.svg.getScreenCTM()?.a || 1;
    const view = this.view;
    if (!view || !this.svg.clientWidth || scale <= 0) {
      if (first) this.onJourney?.({ flow, hop: this.manualHop, stopped: true });
      return;
    }
    for (const [i, group] of flow.els.entries()) {
      const clock = (flow.cycle ? this.time % flow.cycle : this.time) - flow.delay - i * 400;
      const elapsed = flow.cycle ? Math.max(0,clock) : Math.max(0, clock) % interval;
      const state = this.journeyStill
        ? { hop: this.manualHop, stopped: true, arrived: this.manualHop === links }
        : packetJourney(links, elapsed);
      const node = flow.path[state.hop];
      if (first && !i) {
        const highlighted = state.stopped ? this.nodeEls[node]?.g : null;
        if (highlighted !== this.highlightedHop) {
          this.highlightedHop?.classList.remove('packet-hop-active');
          highlighted?.classList.add('packet-hop-active');
          this.highlightedHop = highlighted;
        }
        this.onJourney?.({ flow, ...state });
      }
      let [x,y] = this.endpoint(node) ? iso(this.lesson.nodes[node].x,this.lesson.nodes[node].y,.05) : flow.points[0];
      if (!state.stopped) {
        const pieces = flow.segs.filter(segment => segment.leg === state.leg);
        const distance = pieces.reduce((sum, segment) => sum + segment.len, 0) * state.progress;
        let segment = pieces[0];
        let remaining = distance;
        for (const piece of pieces) {
          segment = piece;
          if (remaining <= piece.len) break;
          remaining -= piece.len;
        }
        const fraction = segment.len ? Math.min(1, remaining / segment.len) : 0;
        x = segment.a[0] + (segment.b[0] - segment.a[0]) * fraction;
        y = segment.a[1] + (segment.b[1] - segment.a[1]) * fraction;
      }
      if (!group.firstChild) {
        group.setAttribute('class', 'packet packet--journey');
        group.setAttribute('tabindex', '0');
        group.setAttribute('role', 'button');
        group.setAttribute('aria-label', 'Inspect ' + flow.info.what);
        group.addEventListener('click', () => this.onInspectJourney?.());
        group.addEventListener('focus', () => this.onInspectJourney?.());
        group.addEventListener('keydown', event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            event.stopPropagation();
            this.onInspectJourney?.();
          }
        });
        drawNetworkPacket(group, el, flow.kind, '');
        group.querySelectorAll('.net-packet-pill,.net-model-text').forEach(element => element.remove());
        if (Array.isArray(flow.cargo)) {
          el('text', { x: 0, y: 3, 'text-anchor': 'middle', class: 'net-model-text' }, group).textContent = flow.cargo[i];
        }
      }
      const label = Array.isArray(flow.cargo) ? flow.cargo[i] + '/' + flow.cargo.length : flow.cargo;
      group.style.display = (this.journeyStill ? Boolean(flow.cycle && !first) : ((i > 0 || flow.cycle) && clock < 0 || elapsed >= total)) ? 'none' : '';
      group.dataset.arrived = String(Boolean(state.arrived));
      group.setAttribute('transform', `translate(${x},${y - 15 / scale}) scale(${1 / scale})`);
      if (first && !i) this.onJourneyLabel?.({ x, y, text: (state.arrived ? (flow.kind === 'fail' && flow.info.action ? '✗ ' : '✓ ') : flow.kind === 'response' ? '← ' : '→ ') + label });
    }
  }

  drawPackets() {
    const inspectedJourney = this.inspectedJourney();
    for (const f of this.flows) {
      if (f.info) {
        this.drawJourney(f, f === inspectedJourney);
        continue;
      }
      for (let i = 0; i < f.count; i++) {
        const g = f.els[i];
        const t = this.time - f.delay - (i * f.period) / f.count;
        const phase = t < 0 ? -1 : (t % f.period) / f.dur;
        if (phase < 0 || phase > 1) {
          g.style.display = 'none';
          continue;
        }
        const progress = f.cargo ? phase * phase * (3 - 2 * phase) : phase;
        const d = progress * f.total;
        let si = f.segs.findIndex((s) => d <= s.start + s.len);
        if (si < 0) si = f.segs.length - 1;
        const s = f.segs[si];
        const k = s.len ? (d - s.start) / s.len : 0;
        const x = s.a[0] + (s.b[0] - s.a[0]) * k;
        const y = s.a[1] + (s.b[1] - s.a[1]) * k;
        const kind = this.kindAt(f, s.leg);
        if (g.dataset.kind !== kind) {
          g.dataset.kind = kind;
          g.setAttribute('class', `packet packet--${kind}`);
          if (f.cargo) {
            g.replaceChildren();
            drawNetworkPacket(g, el, kind, Array.isArray(f.cargo) ? f.cargo[i] : f.cargo);
          } else g.innerHTML = kind === 'heavy'
            ? '<rect x="-8" y="-8" width="16" height="16" rx="3.5"/>'
            : '<circle r="7"/>';
        }
        g.style.display = '';
        if (f.cargo) {
          const label = Array.isArray(f.cargo) ? f.cargo[i] : f.cargo;
          const half = Math.max(48, label.length * 7 + 18) / 2;
          const covered = this.packetObstacles.some(box =>
            x + half > box.x && x - half < box.x + box.width &&
            y - 4 > box.y && y - 62 < box.y + box.height);
          g.style.display = covered && !f.keepEnvelopeVisible ? 'none' : '';
          if (f.keepEnvelopeVisible) g.classList.toggle('packet--covered-label', covered);
        }
        g.setAttribute('transform', `translate(${x.toFixed(1)},${(y - (f.cargo ? 22 : 4)).toFixed(1)})`);
      }
    }
  }

  fit(visible, instant, extra = [], staged = false) {
    // Part scenes (scenes/kit.js) drive the camera themselves.
    if (this.frame) { this.target = null; return; }
    if (this.svg.closest('.view-section-learn') && this.svg.clientWidth && this.svg.clientHeight) {
      const elements = [...visible].map(id => this.nodeEls[id]?.g).filter(Boolean);
      elements.push(...this.layers.labels.children);
      const bounds = [...extra, ...elements.map(node => {
        const { x, y, width, height } = node.getBBox();
        return { minX: x, minY: y, maxX: x + width, maxY: y + height };
      })];
      if (bounds.length) {
        const left = Math.min(...bounds.map(box => box.minX));
        const right = Math.max(...bounds.map(box => box.maxX));
        const top = Math.min(...bounds.map(box => box.minY));
        const bottom = Math.max(...bounds.map(box => box.maxY));
        const width = this.svg.clientWidth, height = this.svg.clientHeight;
        const widest = Math.max(90, ...elements.slice(0, visible.size).map(node => node.getBBox().width));
        const scale = Math.min(width * .88 / Math.max(1, right - left), height * .84 / Math.max(1, bottom - top),
          width * (this.lesson.outline ? .32 : .24) / widest, this.lesson.outline ? 2.1 : 1.65);
        this.target = [(left + right - width / scale) / 2, (top + bottom - height / scale) / 2, width / scale, height / scale];
        this.camFrom = instant || !this.view ? [...this.target] : [...this.view];
        this.view = [...this.camFrom];
        this.svg.setAttribute('viewBox', this.view.join(' '));
        this.camStart = performance.now();
        return;
      }
    }
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const r of extra) {
      minX = Math.min(minX, r.minX); maxX = Math.max(maxX, r.maxX);
      minY = Math.min(minY, r.minY); maxY = Math.max(maxY, r.maxY);
    }
    for (const id of visible) {
      const ne = this.nodeEls[id];
      if (!ne) continue;
      minX = Math.min(minX, ne.bounds.minX - 34);
      maxX = Math.max(maxX, ne.bounds.maxX + 34);
      minY = Math.min(minY, ne.top - (staged ? 52 : 84));
      if (staged && ne.hud.childElementCount) {
        const hud = ne.hud.getBBox();
        minX = Math.min(minX, hud.x - 12);
        maxX = Math.max(maxX, hud.x + hud.width + 12);
        minY = Math.min(minY, hud.y - 15);
      }
      maxY = Math.max(maxY, ne.bottomY + (ne.client ? 52 : 26));
    }
    if (!isFinite(minX)) [minX, minY, maxX, maxY] = [-200, -150, 200, 150];
    let w = maxX - minX, h = maxY - minY;
    const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    // never zoom in so far that a single node fills the stage
    const viewport = this.svg.getBoundingClientRect();
    w = Math.max(w, staged ? viewport.width / 1.38 : 470);
    h = Math.max(h, staged ? viewport.height / 1.38 : 300);
    this.target = [cx - w / 2, cy - h / 2, w, h];
    if (instant || !this.view) {
      this.view = [...this.target];
      if (staged) this.svg.setAttribute('viewBox', this.view.join(' '));
    }
    this.camFrom = [...this.view];
    this.camStart = performance.now();
  }

  replay() {
    this.time = 0;
  }

  setPaused(p) {
    this.paused = p;
    this.svg.classList.toggle('beat-paused', p);
  }

  destroy() {
    this.dead = true;
    this.resizeObserver.disconnect();
  }

  static count = 0;

  loop(ts) {
    if (this.dead) return;
    const dt = this.lastTs ? Math.min(64, ts - this.lastTs) : 16;
    this.lastTs = ts;
    if (!this.paused) {
      this.time += dt * (this.flows.some(flow => flow.info) ? this.journeySpeed ?? 1 : this.speed ?? 1);
      this.onTick?.(dt);
    }
    if (this.target && this.view) {
      const k = Math.min(1, (ts - this.camStart) / 750);
      const e = 1 - Math.pow(1 - k, 3);
      this.view = this.camFrom.map((v, i) => v + (this.target[i] - v) * e);
      this.svg.setAttribute('viewBox', this.view.map((v) => v.toFixed(1)).join(' '));
    }
    if (this.flows.length) this.drawPackets();
    this.onFrame?.();
    requestAnimationFrame(this.loop);
  }
}

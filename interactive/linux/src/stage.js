// The diagram stage: an isometric SVG scene that a lesson step describes as data.
//
// World coordinates (x, y) sit on the ground plane; z goes up. iso() projects them to
// screen space. Each step says which nodes are visible, which edges connect them,
// which packets ("flows") travel along which paths, plus per-node stats and badges.
// A step can keep its full route in view or make room before each reveal.
import { PATHS } from './icons.js';

const NS = 'http://www.w3.org/2000/svg';
const U = 34; // pixels per world unit
const C30 = Math.cos(Math.PI / 6);
const CHAR_W = 8.2; // JetBrains Mono at 13.5px — monospace makes pill widths predictable
const TARGET_ZOOM = 1.2;
const OPENING_ZOOM = 1.55;
const MIN_ZOOM = 1.0;
const PHONE_ZOOM = 0.7;
const LEGACY_ZOOM = 0.48;
const CAMERA_MS = 600;
const HOP_MS = 900;

export const iso = (x, y, z = 0) => [(x - y) * C30 * U, (x + y) * 0.5 * U - z * U];

// Default look of each node kind: icon, footprint size and height (world units).
export const KINDS = {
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
const center = (b) => [(b.minX + b.maxX) / 2, (b.minY + b.maxY) / 2];

function landscapeLink(a, b) {
  const p = center(a), q = center(b);
  const dx = q[0] - p[0], dy = q[1] - p[1];
  if (!dx && !dy) return [p, q];
  const exit = (r) => Math.min((r.maxX - r.minX + 6) / (2 * Math.abs(dx)), (r.maxY - r.minY + 6) / (2 * Math.abs(dy)));
  let start = exit(a), end = 1 - exit(b);
  if (start > end) start = end = (start + end) / 2;
  return [start, end].map(t => [p[0] + t * dx, p[1] + t * dy]);
}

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
  g.box = { cx, cy, w, h: 28 };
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

// Project the keyboard and display on separate planes that meet at the hinge.
function drawClient(g, x, y, s, h) {
  drawBox(g, x, y, s, h);
  const scale = s / 3.6;
  const project = (depth, across, height) => iso(x + depth * scale, y + across * scale, h + height * scale);
  const plane = (origin, right, down, height) => {
    const [ox, oy] = origin;
    const a = (right[0] - ox) / 100, b = (right[1] - oy) / 100;
    const c = (down[0] - ox) / height, d = (down[1] - oy) / height;
    return el('g', { transform: `matrix(${a} ${b} ${c} ${d} ${ox} ${oy})` }, g);
  };
  const rect = (parent, cls, x, y, width, height, rx) =>
    el('rect', { x, y, width, height, rx, class: cls }, parent);

  const rear = -1.02, front = 1.02;
  const left = 1.24, right = -1.24;
  const deckHeight = 0.14;
  const screenTop = 1.70, lean = 0.18, thickness = 0.11;
  const topLeft = project(rear - lean, left, screenTop);
  const topRight = project(rear - lean, right, screenTop);
  const hinge = project(rear, left, deckHeight);
  const backTopLeft = project(rear - lean - thickness, left, screenTop + 0.03);
  const backTopRight = project(rear - lean - thickness, right, screenTop + 0.03);
  const lid = plane(backTopLeft, backTopRight, project(rear - thickness, left, deckHeight), 68);
  rect(lid, 'laptop__lid', 0, 0, 100, 68, 5);

  const screen = plane(topLeft, topRight, hinge, 68);
  rect(screen, 'laptop__bezel', 0, 0, 100, 68, 5);
  rect(screen, 'laptop__glass', 6, 6, 88, 55, 3);
  rect(screen, 'laptop__toolbar', 6, 6, 88, 10, 3);
  for (const [cx, tone] of [[13, 'fail'], [20, 'request'], [27, 'response']]) {
    el('circle', { cx, cy: 11, r: 2.1, class: `laptop__light laptop__light--${tone}` }, screen);
  }
  el('path', { d: 'M16 24l5 4-5 4m9 0h5', class: 'laptop__prompt' }, screen);
  rect(screen, 'laptop__line', 36, 26, 42, 3, 1.5);
  rect(screen, 'laptop__line', 16, 39, 46, 3, 1.5);
  rect(screen, 'laptop__line', 16, 48, 28, 3, 1.5);
  rect(screen, 'laptop__cursor', 49, 47, 4, 6, 1);

  const deckSide = plane(project(rear, left, 0.02), project(rear, right, 0.02), project(front, left, 0.02), 60);
  rect(deckSide, 'laptop__lid', 0, 0, 100, 60, 6);
  const deck = plane(hinge, project(rear, right, deckHeight), project(front, left, deckHeight), 60);
  rect(deck, 'laptop__base', 0, 0, 100, 60, 6);
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 9; col++) {
      rect(deck, 'laptop__key', 10 + col * 9 + row * 2, 8 + row * 8, 7, 5, 1.2);
    }
  }
  rect(deck, 'laptop__key', 32, 32, 36, 4, 1.2);
  rect(deck, 'laptop__trackpad', 36, 41, 28, 13, 2.5);
  return backTopRight[1];
}

export class Stage {
  constructor(svg) {
    this.svg = svg;
    this.svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    this.time = 0;
    this.paused = false;
    this.layers = {};
    this.flows = [];
    this.pending = [];
    this.motion = matchMedia('(prefers-reduced-motion: reduce)');
    this.onScreen = false;
    this.loop = this.loop.bind(this);
    this.onVisibility = () => this.syncPlayback();
    this.onMotion = () => { if (this.currentStep) this.show(this.currentStep); };
    this.motion.addEventListener('change', this.onMotion);
    document.addEventListener('visibilitychange', this.onVisibility);
    this.intersectionObserver = new IntersectionObserver(([entry]) => {
      this.onScreen = entry.isIntersecting;
      this.syncPlayback();
    });
    this.intersectionObserver.observe(svg);
    this.resizeObserver = new ResizeObserver(() => {
      if (this.cameraFrames) this.frameBeat(this.framedBeat);
    });
    this.resizeObserver.observe(svg);
  }

  // Build the scene for a lesson: every node is created once, steps toggle them.
  load(lesson) {
    this.lesson = lesson;
    this.landscape = lesson.diagram === 'landscape';
    this.svg.innerHTML = '';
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
    this.gridMask = null;
    if (lesson.gridFade) {
      const gradient = el('radialGradient', { id: `${this.uid}-grid-fade` }, defs);
      el('stop', { offset: '30%', 'stop-color': 'white' }, gradient);
      el('stop', { offset: '72%', 'stop-color': 'white', 'stop-opacity': '.55' }, gradient);
      el('stop', { offset: '100%', 'stop-color': 'white', 'stop-opacity': '0' }, gradient);
      const mask = el('mask', { id: `${this.uid}-grid-mask` }, defs);
      this.gridMask = el('rect', { fill: `url(#${gradient.id})` }, mask);
      L.grid.setAttribute('mask', `url(#${mask.id})`);
    }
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
    if (kind.shape === 'crowd') {
      const deco = el('g', { class: 'node__deco' }, g);
      const ne = { g, body, deco, n, h, crowd: null, users: true, client: true };
      this.drawUsers(ne, n.crowd ?? 3, n.label);
      ne.hud = el('g', { class: 'node__hud' }, g);
      return ne;
    }
    let cyl = null, clientTop = Infinity;
    if (kind.shape === 'client') clientTop = drawClient(body, n.x, n.y, s, h);
    else if (kind.shape === 'cylinder') cyl = drawCylinder(body, n.x, n.y, s, h);
    else drawBox(body, n.x, n.y, s, h);

    let [cx, cy] = iso(n.x, n.y, h / 2);
    let topY = Math.min(clientTop, iso(n.x - s / 2, n.y - s / 2, h)[1]);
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
    const errorLift = this.landscape ? 23 : s < 2.4 ? 14 : 22;
    const x = el('g', { class: 'node__x', transform: `translate(${cx},${cy - (n.label === '' ? 2 : errorLift)})` }, g);
    el('circle', { r: 13 }, x);
    el('path', { d: 'M-5,-5 L5,5 M5,-5 L-5,5' }, x);

    const hud = el('g', { class: 'node__hud' }, g); // stats + badges, rebuilt per step
    const bounds = { minX: iso(n.x - s / 2, n.y + s / 2)[0], maxX: iso(n.x + s / 2, n.y - s / 2)[0], minY: topY, maxY: bottomY };
    return {
      g, body, hud, deco, n, s, h, top: topY, cx, bottomY, bounds,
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
    if (ne) return { x: ne.n.x, y: ne.n.y, fa: ne.fa, fb: ne.fb, h: ne.users ? 0.6 : ne.client ? 1.2 : ne.h, bounds: ne.bounds };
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

  // Apply a resolved step (see resolveStep in course.js). A step may tell its story in
  // timed "beats": reveal frames ({ after: ms, ...changes, caption }) applied on top of the
  // step. They run on the stage clock, so Pause holds the story and Replay restarts it.
  // onBeat(index, total, caption) lets the page show the current beat's caption.
  show(step, { replay = false, startAt = 0 } = {}) {
    this.cancelPlayback();
    this.lastTick = null;
    this.currentStep = step;
    this.progressiveCamera = this.landscape && !step.fixedCamera;
    const { reveal = [], ...initial } = step;
    this.pending = reveal.map((f, i) => ({ ...f, index: i + 1, after: Math.max(0, Number(f.after) || 0) })).sort((a, b) => a.after - b.after);
    this.cameraFrames = [];
    const nodes = new Set();
    const extras = [];
    // Measure authored labels and bands before moving the camera toward them.
    for (const frame of [{ index: 0 }, ...this.pending]) {
      const scene = { ...initial, ...frame };
      (scene.show || []).forEach(id => nodes.add(id));
      extras.push(...this.renderScene(scene));
      if (this.progressiveCamera) this.cameraFrames[frame.index] = { nodes: new Set(nodes), extras: extras.slice() };
    }
    if (!this.progressiveCamera) this.cameraFrames[0] = { nodes, extras };
    this.shown = new Set();
    this.beatInitial = initial;
    this.beatTotal = reveal.length + 1;
    const requested = this.pending.find(frame => frame.index === startAt);
    const reducedEnd = this.motion.matches && !replay ? this.pending.at(-1) : undefined;
    const start = requested ?? reducedEnd ?? { index: 0, after: 0 };
    this.beatClock = start.after;
    if (start.index) this.pending = this.pending.slice(this.pending.indexOf(start) + 1);
    this.frameBeat(start.index, { animate: !replay && this.canPlay() });
    this.renderBeat(start);
    this.syncPlayback();
  }

  renderBeat({ after, index, ...frame }) {
    this.activeFrame = frame;
    const scene = { ...this.beatInitial, ...frame };
    this.renderScene(scene, true);
    this.onBeat?.(index, this.beatTotal, scene.caption);
  }

  renderScene(step, live = false) {
    const visible = new Set(step.show || []);
    const labels = step.labels || {};
    const cues = step.nodeCues || {};
    let entrance = 0;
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
      ne.g.classList.toggle('is-hidden', !visible.has(id));
      const entering = live && !this.motion.matches && visible.has(id) && !this.shown.has(id) &&
        st !== 'hidden' && cues[id]?.before !== 'hidden';
      ne.g.classList.toggle('is-entering', entering);
      if (entering) ne.g.style.setProperty('--enter-delay', `${entrance++ * 100}ms`);
      for (const c of ['is-dim', 'is-hot', 'is-down', 'is-ok', 'is-focus']) ne.g.classList.remove(c);
      if (step.selected === id) ne.g.classList.add('is-focus');
      if (st && st !== 'focus') ne.g.classList.add(`is-${st}`);
      this.drawHud(ne, (step.stats || {})[id], (step.badges || {})[id], (step.tags || {})[id]);
    }

    // zones: dashed areas on the ground ("WEB TIER · 10 SERVERS")
    const Z = this.layers.zones;
    Z.innerHTML = '';
    this.zoneMap = {};
    const extra = []; // screen rects the camera must also fit
    for (const z of step.zones || []) {
      if (z.band) {
        // a band: a screen-aligned strip for a layer of a stack drawn top-to-bottom.
        // Positions on the stack are (x, y) = (c + d, c - d): c = depth, d = left/right.
        const [c0, c1] = z.band, [d0, d1] = z.span || [-7, 7];
        const c = z.axis === 'horizontal'
          ? [iso(c0 + d0, d0 - c0), iso(c1 + d0, d0 - c1), iso(c1 + d1, d1 - c1), iso(c0 + d1, d1 - c0)]
          : [iso(c0 + d0, c0 - d0), iso(c0 + d1, c0 - d1), iso(c1 + d1, c1 - d1), iso(c1 + d0, c1 - d0)];
        el('polygon', { points: pts(c), class: `zone zone--band ${z.tone ? 'zone--' + z.tone : ''}` }, Z);
        if (z.label) {
          // bottom-left by default; labelEnd: true puts it at the bottom-right
          const t = z.labelEnd
            ? el('text', { x: c[2][0] - 14, y: c[2][1] - 9, 'text-anchor': 'end', class: 'zone__label zone__label--band' }, Z)
            : el('text', { x: c[3][0] + 14, y: c[3][1] - 9, class: 'zone__label zone__label--band' }, Z);
          t.textContent = z.label;
        }
        extra.push({ minX: c[0][0] - 10, maxX: c[1][0] + 10, minY: c[0][1] - 10, maxY: c[2][1] + 10 });
        continue;
      }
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
    this.visibleLinks = new Set();
    this.routeChoice = new Map();
    this.layers.labels.innerHTML = '';
    const timedEdges = [];
    for (const raw of step.edges || []) {
      const e = Array.isArray(raw) ? { from: raw[0], to: raw[1], style: raw[2], label: raw[3], tone: raw[4] } : raw;
      const a = this.endpoint(e.from), b = this.endpoint(e.to);
      if (!a || !b) continue;
      const P = this.landscape && a.bounds && b.bounds ? landscapeLink(a.bounds, b.bounds) : this.routed(a, b, e.route ?? step.route);
      if (P.length === 2 && P[0][0] === P[1][0] && P[0][1] === P[1][1]) continue;
      this.visibleLinks.add(this.routeKey(a, b));
      const style = e.style || 'base';
      const line = el('polyline', { points: pts(P), class: `edge edge--${style}` }, E);
      if (cues[e.from] || cues[e.to]) timedEdges.push({ line, ids: [e.from, e.to] });
      const heads = e.heads ?? 'end';
      if (heads !== 'none') line.setAttribute('marker-end', `url(#${this.uid}-${style})`);
      const shortLink = P.length === 2 && Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]) < 20;
      if (heads === 'both' && !(this.landscape && shortLink)) line.setAttribute('marker-start', `url(#${this.uid}-${style})`);
      if (e.label) {
        // put the label on the longest leg of the link
        let best = 0, bl = -1;
        for (let i = 0; i < P.length - 1; i++) {
          const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]);
          if (l > bl) { bl = l; best = i; }
        }
        const p = P[best], q = P[best + 1], k = e.labelAt ?? 0.5;
        const y = p[1] + (q[1] - p[1]) * k;
        const usualLift = this.landscape && shortLink && a.bounds && b.bounds
          ? Math.max(20, y - Math.min(a.bounds.minY, b.bounds.minY) + 24)
          : 20;
        const lift = e.labelLift ?? usualLift;
        const lab = pill(this.layers.labels, e.label, p[0] + (q[0] - p[0]) * k, y - lift, `pill--flow pill--${e.tone || 'plain'}`);
        lab.g.seg = { p, q, k, lift };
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
    this.defaultRoute = step.route;
    this.flows = (step.flows || []).map((f) => this.buildFlow(f)).filter(Boolean);
    if (live) this.shown = visible;
    this.time = 0;
    if (live) {
      this.nodeCues = Object.entries(cues).map(([id, cue]) => ({ ...cue, node: this.nodeEls[id].g, end: step.states?.[id] }));
      this.timedEdges = timedEdges;
      this.applyNodeCues();
    }

    // info panels floating in the scene
    const P = this.layers.panels;
    P.innerHTML = '';
    for (const p of step.panels || []) {
      if (!p.term) extra.push(drawPanel(P, p));
    }

    extra.push(...this.declutter(visible));
    return extra;
  }

  // Optional cues run on the same clock as their packet. Reduced motion applies the result immediately.
  applyNodeCues() {
    let changed = false;
    for (const cue of this.nodeCues) {
      const before = !this.motion.matches && this.time < cue.at;
      if (before === cue.pending) continue;
      changed = true;
      cue.pending = before;
      if (cue.before) cue.node.classList.toggle(`is-${cue.before}`, before);
      if (cue.end) cue.node.classList.toggle(`is-${cue.end}`, !before);
    }
    if (!changed) return;
    for (const { line, ids } of this.timedEdges) {
      line.style.visibility = ids.some(id => this.nodeEls[id].g.classList.contains('is-hidden')) ? 'hidden' : '';
    }
  }

  // Keep text from colliding: a node's tag/badge stack goes above it when that space is
  // free, else beside or below it; link and flow labels slide along their line. Boxes are
  // in scene coordinates. Returns the moved boxes so the camera keeps them in view.
  declutter(visible) {
    const box = (b, dx = 0, dy = 0) => ({ l: b.cx + dx - b.w / 2 - 8, r: b.cx + dx + b.w / 2 + 8, t: b.cy + dy - b.h / 2 - 6, b: b.cy + dy + b.h / 2 + 6 });
    const hit = (a, o) => Math.max(0, Math.min(a.r, o.r) - Math.max(a.l, o.l)) * Math.max(0, Math.min(a.b, o.b) - Math.max(a.t, o.t));
    const obstacles = [];
    const ids = [...visible].filter((id) => this.nodeEls[id]);
    for (const id of ids) {
      const ne = this.nodeEls[id], B = ne.bounds, w = B.maxX - B.minX;
      // the diamond's middle band, where its icon, name and subtitle are
      obstacles.push({ l: B.minX + w * 0.14, r: B.maxX - w * 0.14, t: ne.top + 2, b: ne.bottomY - 4, node: id });
      ne.deco?.querySelectorAll('.pill').forEach((g) => g.box && obstacles.push(box(g.box)));
    }
    this.layers.zones.querySelectorAll('.zone__label').forEach((t) => {
      try { const b = t.getBBox(); if (b.width) obstacles.push({ l: b.x - 3, r: b.x + b.width + 3, t: b.y - 2, b: b.y + b.height + 2 }); } catch { /* not rendered */ }
    });
    const cost = (boxes, skip) => boxes.reduce((sum, a) => sum + obstacles.reduce((s2, o) => s2 + (o.node && o.node === skip ? 0 : hit(a, o)), 0), 0);
    const moved = [];

    // 1. tag/badge stacks, nodes nearest the viewer first
    for (const id of ids.sort((a, b) => this.nodeEls[b].bottomY - this.nodeEls[a].bottomY)) {
      const ne = this.nodeEls[id];
      const parts = [...ne.hud.children].map((g) => g.box).filter(Boolean);
      if (!parts.length) continue;
      const top = Math.min(...parts.map((p) => p.cy - p.h / 2)), bot = Math.max(...parts.map((p) => p.cy + p.h / 2));
      const half = Math.max(...parts.map((p) => p.w / 2));
      const B = ne.bounds, midY = (ne.top + ne.bottomY) / 2, stackMid = (top + bot) / 2;
      const below = [0, ne.bottomY + (this.landscape ? 18 : 22) - top];
      const tries = [
        [0, 0],                                                     // above (default)
        [B.maxX - ne.cx + half - 6, midY - stackMid],               // right
        [B.minX - ne.cx - half + 6, midY - stackMid],               // left
        below,
        [B.maxX - ne.cx + half - 6, ne.top - 6 - bot],              // above-right
        [B.minX - ne.cx - half + 6, ne.top - 6 - bot],              // above-left
      ];
      if (ne.n.hudBelow) tries.unshift(below);
      let best = tries[0], bestCost = Infinity;
      for (const [dx, dy] of tries) {
        const c = cost(parts.map((p) => box(p, dx, dy)), id);
        if (c < bestCost - 1) { best = [dx, dy]; bestCost = c; }
        if (c === 0) break;
      }
      const [dx, dy] = best;
      if (dx || dy) ne.hud.setAttribute('transform', `translate(${dx.toFixed(1)},${dy.toFixed(1)})`);
      for (const p of parts) {
        const b = box(p, dx, dy);
        obstacles.push(b);
        moved.push({ minX: b.l, maxX: b.r, minY: b.t, maxY: b.b });
      }
    }

    // 2. link and flow labels slide along their line (above it, then below it)
    for (const g of this.layers.labels.children) {
      const b0 = g.box, sg = g.seg;
      if (!b0 || !sg) { if (b0) obstacles.push(box(b0)); continue; }
      let best = null, bestCost = Infinity;
      // above the line, beside it (right, then left), then below it
      const side = b0.w / 2 + 14;
      for (const [sx, lift] of [[0, sg.lift], [side, 0], [-side, 0], [0, -sg.lift]]) {
        for (const k of [sg.k, 0.35, 0.65, 0.25, 0.75, 0.15, 0.85]) {
          const cx = sg.p[0] + (sg.q[0] - sg.p[0]) * k + sx, cy = sg.p[1] + (sg.q[1] - sg.p[1]) * k - lift;
          const c = cost([box({ ...b0, cx, cy })]);
          if (c < bestCost - 1) { best = [cx, cy]; bestCost = c; }
          if (c === 0) break;
        }
        if (bestCost === 0) break;
      }
      g.setAttribute('transform', `translate(${best[0].toFixed(1)},${best[1].toFixed(1)})`);
      const b = box({ ...b0, cx: best[0], cy: best[1] });
      obstacles.push(b);
      moved.push({ minX: b.l, maxX: b.r, minY: b.t, maxY: b.b });
    }
    return moved;
  }

  drawHud(ne, stats, badge, tag) {
    ne.hud.innerHTML = '';
    ne.hud.removeAttribute('transform');
    let y = ne.top - 26;
    const tags = !tag ? [] : Array.isArray(tag) ? tag : [tag];
    for (const t of tags) {
      const o = typeof t === 'string' ? { text: t, icon: 'globe' } : t;
      pill(ne.hud, o.text, ne.cx, y, `pill--tag pill--${TONES[o.tone] || 'plain'}`, o.icon);
      y -= 36;
    }
    const percent = stats?.cpu ?? stats?.use;
    if (percent != null) {
      const w = 112;
      const g = el('g', { class: `stat ${percent >= 85 ? 'stat--bad' : percent >= 65 ? 'stat--warn' : ''}`, transform: `translate(${ne.cx},${y})` }, ne.hud);
      el('rect', { x: -w / 2 + 2, y: -10, width: w, height: 26, rx: 13, class: 'pill__drop' }, g);
      el('rect', { x: -w / 2, y: -13, width: w, height: 26, rx: 13, class: 'pill__bg' }, g);
      nestedIcon(g, stats.use == null ? 'cog' : 'hdd', -w / 2 + 16, 0, 14);
      el('rect', { x: -w / 2 + 29, y: -3.5, width: 40, height: 7, rx: 3.5, class: 'stat__track' }, g);
      el('rect', { x: -w / 2 + 29, y: -3.5, width: Math.max(5, (40 * Math.min(100, percent)) / 100), height: 7, rx: 3.5, class: 'stat__fill' }, g);
      const t = el('text', { x: w / 2 - 11, y: 4.5, 'text-anchor': 'end', class: 'stat__text' }, g);
      t.textContent = `${percent}%`;
      g.box = { cx: ne.cx, cy: y, w, h: 26 };
      y -= 34;
    }
    const b = typeof badge === 'string' ? { text: badge } : badge;
    if (b && b.text) {
      pill(ne.hud, b.text, ne.cx, y, `pill--badge pill--${TONES[b.tone] || b.tone || 'bad'}`, b.icon);
    }
  }

  buildFlow(f) {
    const nodes = f.path.map((id) => this.endpoint(id));
    if (nodes.length < 2 || nodes.some((n) => !n)) return null;
    if (this.motion.matches) {
      for (let i = 0; i < nodes.length - 1; i++) {
        if (f.movingNode === f.path[i]) continue;
        const a = nodes[i], b = nodes[i + 1], key = this.routeKey(a, b);
        if (this.visibleLinks.has(key)) continue;
        const style = this.kindAt(f, i) === 'fail' ? 'dead' : 'off';
        const path = this.landscape && a.bounds && b.bounds ? landscapeLink(a.bounds, b.bounds) : this.routed(a, b, f.route ?? this.defaultRoute);
        el('polyline', { points: pts(path), class: `edge edge--${style} flow-static`, 'marker-end': `url(#${this.uid}-${style})` }, this.layers.packets);
        this.visibleLinks.add(key);
      }
      return null;
    }
    // packets follow the same routed L-shapes as the links
    // (each point remembers which leg of the path it starts, so `kinds` still applies per leg)
    const points = [], legOf = [];
    nodes.forEach((n, i) => {
      points.push(this.landscape && n.bounds ? center(n.bounds) : iso(n.x, n.y, 0.05)); legOf.push(i);
      const next = nodes[i + 1];
      // same path as the link between these two (if one is drawn), else the default L
      const key = next && this.routeKey(n, next);
      const c = next && (this.routeChoice?.has(key) ? this.routeChoice.get(key) : this.corner(n, next, f.route || this.defaultRoute || 'yx'));
      if (c) { points.push(iso(c.x, c.y, 0.05)); legOf.push(i); }
    });
    const segs = [];
    let total = 0;
    for (let i = 0; i < points.length - 1; i++) {
      const len = Math.hypot(points[i + 1][0] - points[i][0], points[i + 1][1] - points[i][1]);
      segs.push({ a: points[i], b: points[i + 1], len, start: total, leg: legOf[i] });
      total += len;
    }
    const dur = this.landscape ? (nodes.length - 1) * (f.hopMs ?? HOP_MS) : (f.dur ?? (nodes.length - 1) * HOP_MS);
    const count = f.count ?? 1;
    const interval = (f.period ?? dur + 700) / count;
    const delay = f.delay ?? 0;
    const flow = {
      ...f, points, segs, total, dur,
      count, interval, delay, end: delay + (count - 1) * interval + dur,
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
      const lab = pill(this.layers.labels, f.label, (s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2 - 22, `pill--flow pill--${f.labelTone || 'plain'}`);
      lab.g.seg = { p: s.a, q: s.b, k: 0.5, lift: 22 };
    }
    return flow;
  }

  // Which packet kind is on the given segment (lets a round trip go out as a request
  // and come back as a response).
  kindAt(flow, segIndex) {
    if (flow.kinds) return flow.kinds[segIndex] ?? flow.kinds[flow.kinds.length - 1];
    return flow.kind || 'request';
  }

  drawPackets() {
    for (const f of this.flows) {
      for (let i = 0; i < f.count; i++) {
        const g = f.els[i];
        const t = this.time - f.delay - i * f.interval;
        const phase = t / f.dur;
        if (phase < 0 || phase >= 1) {
          g.style.display = 'none';
          continue;
        }
        const hop = Math.min(f.path.length - 2, Math.floor(phase * (f.path.length - 1)));
        const d = phase * f.total;
        let si = f.segs.findIndex((s) => d <= s.start + s.len);
        if (this.landscape) si = hop;
        const s = f.segs[si < 0 ? f.segs.length - 1 : si];
        const k = this.landscape ? phase * (f.path.length - 1) - hop : s.len ? (d - s.start) / s.len : 0;
        const x = s.a[0] + (s.b[0] - s.a[0]) * k;
        const y = s.a[1] + (s.b[1] - s.a[1]) * k;
        const kind = this.kindAt(f, s.leg);
        if (g.dataset.kind !== kind) {
          g.dataset.kind = kind;
          g.setAttribute('class', `packet packet--${kind}`);
          g.innerHTML = kind === 'heavy'
            ? '<rect x="-8" y="-8" width="16" height="16" rx="3.5"/>'
            : '<circle r="7"/>';
          if (f.movingNode) {
            const node = this.nodeEls[f.movingNode];
            const [cx, cy] = center(node.bounds);
            g.replaceChildren();
            const art = el('g', { class: 'node--server', transform: `scale(.55) translate(${-cx},${-cy})` }, g);
            art.append(node.body.cloneNode(true), node.deco.querySelector('.node__icon').cloneNode(true));
          } else if (f.file && kind === 'heavy') nestedIcon(g, 'file', 0, 0, 12);
        }
        g.style.display = '';
        g.setAttribute('transform', `translate(${x.toFixed(1)},${(y - 4).toFixed(1)})`);
      }
    }
  }

  frameBeat(index, { animate = false, beforeReveal = false } = {}) {
    this.framedBeat = index;
    const { nodes, extras } = this.cameraFrames[this.progressiveCamera ? index : 0];
    const rect = this.svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const r of extras) {
      minX = Math.min(minX, r.minX); maxX = Math.max(maxX, r.maxX);
      minY = Math.min(minY, r.minY); maxY = Math.max(maxY, r.maxY);
    }
    for (const id of nodes) {
      const ne = this.nodeEls[id];
      if (!ne) continue;
      minX = Math.min(minX, ne.bounds.minX - (this.landscape ? 0 : 34));
      maxX = Math.max(maxX, ne.bounds.maxX + (this.landscape ? 0 : 34));
      minY = Math.min(minY, ne.top - (this.landscape ? 0 : 84));
      const bottomPad = this.landscape ? (ne.client ? 39 : 8) : (ne.client ? 52 : 26);
      maxY = Math.max(maxY, ne.bottomY + bottomPad);
    }
    if (!isFinite(minX)) [minX, minY, maxX, maxY] = [-200, -150, 200, 150];
    let w = maxX - minX, h = maxY - minY;
    const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    let target = LEGACY_ZOOM;
    if (this.landscape) {
      target = index === 0 && nodes.size <= 2 ? OPENING_ZOOM : TARGET_ZOOM;
      const min = window.innerWidth >= 1200 ? MIN_ZOOM : PHONE_ZOOM;
      // Spend spare room on margins without sacrificing the readable zoom target.
      w += Math.min(28, Math.max(0, rect.width / min - w));
      h += Math.min(36, Math.max(0, rect.height / min - h));
      w += this.currentStep.diagramInset ?? 0;
    } else {
      w = Math.max(w, 470);
      h = Math.max(h, 300);
    }
    w = Math.ceil(Math.max(w, rect.width / target) * 10) / 10;
    h = Math.ceil(Math.max(h, rect.height / target) * 10) / 10;
    const targetBox = [cx - w / 2, cy - h / 2, w, h];
    this.camera = null;
    if (animate && this.viewBox && !this.motion.matches) {
      const [x, y, width, height] = this.viewBox;
      const left = Math.min(x, targetBox[0]), top = Math.min(y, targetBox[1]);
      const start = beforeReveal ? this.viewBox : [left, top, Math.max(x + width, targetBox[0] + w) - left, Math.max(y + height, targetBox[1] + h) - top];
      if (start.some((value, i) => Math.abs(value - targetBox[i]) > .1)) {
        this.camera = { start, target: targetBox, elapsed: 0 };
        this.setViewBox(start);
        return;
      }
    }
    this.setViewBox(targetBox);
  }

  setViewBox(box) {
    this.viewBox = box;
    this.svg.setAttribute('viewBox', box.map(v => v.toFixed(1)).join(' '));
    if (this.gridMask) {
      const [x, y, width, height] = box;
      for (const [name, value] of Object.entries({ x, y, width, height })) this.gridMask.setAttribute(name, value);
    }
  }

  replay(from = 0) {
    if (this.currentStep) this.show(this.currentStep, { replay: true, startAt: from });
  }

  setPaused(p) {
    this.paused = p;
    this.syncPlayback();
  }

  destroy() {
    this.dead = true;
    this.resizeObserver.disconnect();
    this.intersectionObserver.disconnect();
    this.motion.removeEventListener('change', this.onMotion);
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.cancelPlayback();
  }

  static count = 0;

  canPlay() {
    return !this.dead && !this.paused && this.onScreen && !document.hidden;
  }

  cancelPlayback() {
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.beatTimer);
    this.frameId = this.beatTimer = null;
  }

  advanceClock(now) {
    const elapsed = this.lastTick == null ? 0 : Math.max(0, now - this.lastTick);
    this.lastTick = now;
    this.beatClock += elapsed;
    this.time += elapsed;
    if (this.camera) this.camera.elapsed += elapsed;
  }

  nextBeatTime(beat) {
    const prepareCamera = this.progressiveCamera && !this.motion.matches && this.framedBeat !== beat.index;
    return beat.after - (prepareCamera ? CAMERA_MS : 0);
  }

  syncPlayback() {
    const playing = this.canPlay();
    this.svg.classList.toggle('is-suspended', !playing);
    if (!playing) {
      if (this.lastTick != null) this.advanceClock(performance.now());
      this.cancelPlayback();
      this.lastTick = null;
      return;
    }
    if (this.frameId != null || this.beatTimer != null) return;
    if (this.camera || this.flows.some(flow => this.time < flow.end) || this.nodeCues?.some(cue => cue.pending)) {
      this.lastTick ??= performance.now();
      this.frameId = requestAnimationFrame(this.loop);
    } else if (this.pending.length) {
      this.lastTick ??= performance.now();
      this.beatTimer = setTimeout(() => this.loop(performance.now()), Math.max(0, this.nextBeatTime(this.pending[0]) - this.beatClock));
    } else {
      this.lastTick = null;
    }
  }

  loop(ts) {
    this.frameId = this.beatTimer = null;
    if (!this.canPlay()) return;
    this.advanceClock(ts);
    while (this.pending.length && this.beatClock >= this.pending[0].after) {
      const beat = this.pending.shift();
      if (this.progressiveCamera) {
        if (this.framedBeat !== beat.index) this.frameBeat(beat.index);
        if (this.camera) this.setViewBox(this.camera.target);
        this.camera = null;
      }
      this.renderBeat(beat);
    }
    const next = this.pending[0];
    if (this.progressiveCamera && !this.motion.matches && next && this.framedBeat !== next.index && this.beatClock >= this.nextBeatTime(next)) {
      this.frameBeat(next.index, { animate: true, beforeReveal: true });
    }
    if (this.flows.length) this.drawPackets();
    if (this.nodeCues.length) this.applyNodeCues();
    if (this.camera) {
      const { start, target, elapsed } = this.camera;
      const progress = 1 - (1 - Math.min(1, elapsed / CAMERA_MS)) ** 3;
      this.setViewBox(start.map((value, i) => value + (target[i] - value) * progress));
      if (progress === 1) this.camera = null;
    }
    this.syncPlayback();
  }
}

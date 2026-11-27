// The diagram stage: an isometric SVG scene that a lesson step describes as data.
//
// World coordinates (x, y) sit on the ground plane; z goes up. iso() projects them to
// screen space. Each step says which nodes are visible, which edges connect them,
// which packets ("flows") travel along which paths, plus per-node stats and badges.
// One camera frame contains the geometry of the entire step.
import { PATHS } from './icons.js';
import { zoomView } from './diagram-camera.js';

const NS = 'http://www.w3.org/2000/svg';
const U = 34; // pixels per world unit
const C30 = Math.cos(Math.PI / 6);
const MEDIUM_VIEW = {
  phone: { scale: 0.83, minimum: 0.745 },
  compact: { scale: 0.79, minimum: 0.76 },
  desktop: { scale: 0.88, minimum: 0.82 },
  wide: { scale: 0.98, minimum: 0.89 },
  full: { scale: 1.20, minimum: 0.89 },
  padding: 12,
  cube: 2.58,
  compactRows: 0.80,
  phoneLayout: { x: 0.80, y: 0.65, size: 0.80, columnGap: 145, rowGap: 130 },
  wideLayout: { columnGap: 166, rowGap: 185 },
};
const LINK_LABEL_OFFSETS = [];
const MIN_CONNECTOR_LENGTH = 34;
for (let x = -144; x <= 144; x += 12) {
  for (let y = -108; y <= 108; y += 12) LINK_LABEL_OFFSETS.push([x, y]);
}
LINK_LABEL_OFFSETS.sort(([ax, ay], [bx, by]) => Math.hypot(ax, ay) - Math.hypot(bx, by));

export function mediumView([left, top, right, bottom], width, height, profile = MEDIUM_VIEW.desktop,
  visible = [left, top, right, bottom]) {
  const maxFit = Math.min((width - MEDIUM_VIEW.padding) / Math.max(1, right - left),
    (height - MEDIUM_VIEW.padding) / Math.max(1, bottom - top));
  const scale = Math.max(profile.minimum, Math.min(profile.scale, maxFit));
  const w = width / scale, h = height / scale;
  return [(visible[0] + visible[2] - w) / 2, (visible[1] + visible[3] - h) / 2, w, h];
}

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

function nestedIcon(parent, name, cx, cy, size) {
  const s = el('svg', {
    x: cx - size / 2, y: cy - size / 2, width: size, height: size, viewBox: '0 0 24 24',
    fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    class: 'node__icon',
  }, parent);
  s.innerHTML = PATHS[name] || '';
  return s;
}

function wrappedLines(text, maximum) {
  const lines = [];
  let remaining = text;
  while (remaining.length > maximum) {
    const end = Math.max(remaining.lastIndexOf(' ', maximum), remaining.lastIndexOf('/', maximum), remaining.lastIndexOf('-', maximum));
    const length = end >= maximum / 2 ? end + 1 : maximum;
    lines.push(remaining.slice(0, length));
    remaining = remaining.slice(length);
  }
  return [...lines, remaining];
}

function pill(parent, text, cx, cy, cls = '', iconName) {
  const lines = wrappedLines(text, 24);
  const w = Math.max(...lines.map(line => line.trim().length)) * 9.4 + 16 + (iconName ? 20 : 0);
  const h = 28 + (lines.length - 1) * 18;
  const g = el('g', { class: `pill ${cls}`, transform: `translate(${cx.toFixed(1)},${cy.toFixed(1)})` }, parent);
  el('rect', { x: -w / 2 + 2, y: -h / 2 + 3, width: w, height: h, rx: 14, class: 'pill__drop' }, g);
  el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 14, class: 'pill__bg' }, g);
  let tx = 0;
  if (iconName) {
    nestedIcon(g, iconName, -w / 2 + 20, 0, 16);
    tx = 10;
  }
  const t = el('text', { 'text-anchor': 'middle', class: 'pill__text' }, g);
  lines.forEach((line, index) => {
    el('tspan', { x: tx, y: 5 + (index - (lines.length - 1) / 2) * 18 }, t).textContent = line;
  });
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
function setLabel(textEl, text, labelLines) {
  textEl.textContent = '';
  const x = textEl.getAttribute('x');
  const words = String(text ?? '').split(' ');
  const lines = labelLines ?? (text && text.length > 9 && words.length > 1
    ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')]
    : [text ?? '']);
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
function drawCrowd(g, x, y, h, count, size) {
  count = Math.max(1, Math.min(40, Math.round(count)));
  const cols = Math.min(8, Math.max(2, Math.ceil(Math.sqrt(count * 1.4))));
  const rows = Math.ceil(count / cols);
  const rowWidth = Math.max(3.6, rows * SPACING + 1.6);
  const columnWidth = Math.max(3.6, cols * SPACING + 1.6);
  const scale = size * 2 / (rowWidth + columnWidth);
  const sx = rowWidth * scale, sy = columnWidth * scale;
  drawBox(g, x, y, sx, h, sy);
  const spots = [];
  for (let i = 0; i < count; i++) {
    const r = Math.floor(i / cols), c = i % cols;
    // centre the last, partly filled row, and wobble positions a little so it reads as a crowd
    const inRow = r === rows - 1 ? count - r * cols : cols;
    const jx = (((i * 37) % 7) - 3) * 0.03, jy = (((i * 53) % 5) - 2) * 0.04;
    spots.push({
      // nudged forward: figures rise above their feet, so this keeps the crowd visually centred
      px: x + (0.35 - ((rows - 1) * SPACING) / 2 + r * SPACING + jx) * scale,
      py: y + (0.35 - ((inRow - 1) * SPACING) / 2 + c * SPACING + jy) * scale,
      cls: PEOPLE[(i * 3 + r) % PEOPLE.length],
    });
  }
  spots.sort((p, q) => p.px + p.py - (q.px + q.py)); // back to front
  let topY = Infinity;
  for (const p of spots) {
    const [sx2, sy2] = iso(p.px, p.py, h);
    const person = el('g', { class: `person ${p.cls}`, transform: `translate(${sx2.toFixed(1)},${sy2.toFixed(1)}) scale(${scale})` }, g);
    el('ellipse', { cx: 1, cy: 0, rx: 8.5, ry: 4, class: 'person__shadow' }, person);
    el('rect', { x: -7, y: -23, width: 14, height: 23, rx: 7, class: 'person__body' }, person);
    el('circle', { cx: 0, cy: -29.5, r: 6.2, class: 'person__head' }, person);
    topY = Math.min(topY, sy2 - 37 * scale);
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
    this.beatClock = 0;
    this.speed = 1;
    this.playback = 'playing';
    this.playbackVisible = false;
    this.tabVisible = !document.hidden;
    this.view = null; // current viewBox [x, y, w, h]
    this.target = null;
    this.layers = {};
    this.flows = [];
    this.motion = matchMedia('(prefers-reduced-motion: reduce)');
    this.onMotionChange = () => this.refreshLayout();
    this.motion.addEventListener('change', this.onMotionChange);
    this.syncPlaybackVisibility();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
    this.resizeObserver = new ResizeObserver(() => this.refreshLayout());
    this.resizeObserver.observe(svg);
    document.fonts.ready.then(() => this.refreshLayout());
  }

  // Build the scene for a lesson: every node is created once, steps toggle them.
  load(lesson) {
    this.lesson = lesson;
    this.frames = [];
    this.fixedBounds = null;
    this.landscape = lesson.diagram === 'landscape';
    this.interactive = Boolean(lesson.interactiveDiagram);
    this.portrait = matchMedia('(max-width: 560px)').matches;
    this.svg.classList.toggle('has-interactive-diagram', this.interactive);
    this.svg.setAttribute('role', this.interactive ? 'group' : 'img');
    this.svg.innerHTML = '';
    this.view = null;
    this.target = null;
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
      for (const [offset, opacity] of [['30%', 1], ['72%', 0.55], ['100%', 0]]) {
        el('stop', { offset, 'stop-color': 'white', 'stop-opacity': opacity }, gradient);
      }
      const mask = el('mask', { id: `${this.uid}-grid-mask`, maskUnits: 'userSpaceOnUse' }, defs);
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
  }

  // Keep replacement nodes in the same slot and compact older, wide layouts.
  layoutStep() {
    const ids = new Set(this.frames.flatMap(frame => frame.show ?? []));
    const positions = new Map();
    for (const id of ids) {
      const node = this.lesson.nodes[id];
      if (!node) continue;
      const key = `${node.x},${node.y}`;
      const slot = positions.get(key) ?? { point: iso(node.x, node.y), ids: [] };
      slot.ids.push(id);
      positions.set(key, slot);
    }

    const slots = [...positions.values()];
    const x = slots.map(slot => slot.point[0]);
    const y = slots.map(slot => slot.point[1]);
    const spanX = Math.max(...x) - Math.min(...x);
    const spanY = Math.max(...y) - Math.min(...y);
    const fold = this.portrait
      ? !this.interactive && (slots.length > 3 || spanY > 65 || spanX > 510)
      : spanX > 590 || spanY > 245;
    if (fold) this.foldSlots(slots);

    this.layers.nodes.replaceChildren();
    this.nodeEls = {};
    const phone = MEDIUM_VIEW.phoneLayout;
    const projected = slots.flatMap(({ point: [sx, sy], ids }) => {
      const px = !fold && this.portrait ? sy * phone.x : sx;
      const py = fold ? sy : this.portrait ? sx * phone.y : sy * MEDIUM_VIEW.compactRows;
      return ids.map(id => {
        const node = this.lesson.nodes[id];
        const cylinder = KINDS[node.kind]?.shape === 'cylinder';
        const s = MEDIUM_VIEW.cube * (cylinder ? 1 / 0.92 : 1) * (this.portrait ? phone.size : 1);
        const x = (px / (C30 * U) + py / (0.5 * U)) / 2;
        const y = (py / (0.5 * U) - px / (C30 * U)) / 2;
        return [id, { ...node, s, x, y }];
      });
    });
    projected.sort(([, a], [, b]) => a.x + a.y - (b.x + b.y));
    for (const [id, node] of projected) this.nodeEls[id] = this.buildNode(id, node);
  }

  foldSlots(slots) {
    slots.sort((a, b) => Math.round(a.point[1] / 110) - Math.round(b.point[1] / 110)
      || a.point[0] - b.point[0]);
    const columns = this.portrait ? (slots.length > 6 ? 3 : 2) : Math.ceil(slots.length / 2);
    const rows = Math.ceil(slots.length / columns);
    const { columnGap, rowGap } = this.portrait ? MEDIUM_VIEW.phoneLayout : MEDIUM_VIEW.wideLayout;
    slots.forEach((slot, index) => {
      const row = Math.floor(index / columns);
      const inRow = Math.min(columns, slots.length - row * columns);
      const col = index % columns;
      slot.point = [((row % 2 ? inRow - col - 1 : col) - (inRow - 1) / 2) * columnGap,
        (row - (rows - 1) / 2) * rowGap];
    });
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
    let labelEl = null, clientLabel = null, iconY = cy;
    if (kind.shape === 'client') {
      clientLabel = el('g', {}, deco);
      if (n.label) pill(clientLabel, n.label, cx, bottomY + (this.interactive ? 16 : 20), 'pill--label', 'user');
    } else if (n.label === '') {
      // unlabelled (e.g. one of many small servers): icon only, scaled to the box
      iconY = cy - 2;
      nestedIcon(deco, n.icon ?? kind.icon, cx, iconY, Math.min(22, s * 9));
    } else {
      const small = s < 2.4;
      const detail = n.sub ? wrappedLines(n.sub, this.portrait ? 12 : 15) : [];
      const baseline = cy + (small ? 10 : 14) - detail.length * 8;
      iconY = baseline - (small ? 24 : 36);
      nestedIcon(deco, n.icon ?? kind.icon, cx, iconY, small ? 22 : 30);
      labelEl = el('text', { x: cx, y: baseline, 'text-anchor': 'middle', class: `node__label ${small ? 'node__label--sm' : ''}` }, deco);
      setLabel(labelEl, n.label ?? id, n.labelLines);
      if (detail.length) {
        const y = baseline + 25 + (labelEl.childNodes.length > 1 ? 16 : 0);
        const sub = el('text', { 'text-anchor': 'middle', class: 'node__sub' }, deco);
        detail.forEach((line, index) => {
          el('tspan', { x: cx, y: y + index * 18 }, sub).textContent = line;
        });
      }
    }
    // Replace the node icon on failure so the label is still legible.
    const x = el('g', { class: 'node__x', transform: `translate(${cx},${iconY})` }, g);
    el('circle', { r: 13 }, x);
    el('path', { d: 'M-5,-5 L5,5 M5,-5 L-5,5' }, x);

    const hud = el('g', { class: 'node__hud' }, g); // stats + badges, rebuilt per step
    return {
      g, body, hud, n, s, h, top: topY, cx, bottomY,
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
    const { sx, sy, topY } = drawCrowd(ne.body, n.x, n.y, h, count, n.s);
    const a = sx / 2, b = sy / 2;
    ne.cx = iso(n.x, n.y, h)[0];
    ne.bottomY = iso(n.x + a, n.y + b, 0)[1];
    ne.top = Math.min(topY, iso(n.x - a, n.y - b, h)[1]);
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
    // Rounded world coordinates can give a level edge a tiny vertical slope.
    let ta = ext(a) + padA + (behind < -0.01 ? (a.h || 0) * 1.3 : 0);
    let tb = ext(b) + padB + (behind > 0.01 ? (b.h || 0) * 1.3 : 0);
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
    let best = null, bestL = -1;
    for (const c of cands) {
      if (c && cands.indexOf(c) !== cands.findIndex((d) => d && d.x === c.x && d.y === c.y)) continue;
      const P = via(c), L = len(P) * (c ? 1 : 0.8); // mild preference for grid-aligned links
      if (L > bestL) { best = P; bestL = L; }
    }
    return best;
  }

  connectorGeometry(id) {
    const node = this.nodeEls[id];
    if (!node) return null;
    const outlines = [...node.body.querySelectorAll('.node__outline')];
    const [left, top, right, bottom] = this.sceneBounds(outlines.map(outline => outline.getBBox()));
    const name = node.g.querySelector('.pill--label');
    const nameBox = name?.getBBox();
    const origin = name?.transform.baseVal.getItem(0).matrix;
    return {
      center: [(left + right) / 2, (top + bottom) / 2],
      bounds: [left, top, right, bottom],
      contains: ([x, y]) => (
        (x >= left && x <= right && y >= top && y <= bottom
          && outlines.some(outline => outline.isPointInFill(new DOMPoint(x, y))))
        || (nameBox && x >= nameBox.x + origin.e && x <= nameBox.x + origin.e + nameBox.width
          && y >= nameBox.y + origin.f && y <= nameBox.y + origin.f + nameBox.height)
      ),
      radius: Math.hypot(right - left, bottom - top) / 2,
    };
  }

  // Clip at the drawn silhouette. Ground-plane clearance over-trims shallow links.
  connectorPort(node, toward, padding) {
    const [x, y] = node.center;
    const dx = toward[0] - x, dy = toward[1] - y;
    const distance = Math.hypot(dx, dy);
    if (!distance) return node.center;
    const along = amount => [x + dx * amount / distance, y + dy * amount / distance];
    let inside = 0, outside = Math.min(node.radius + 1, distance);
    for (let i = 0; i < 10; i++) {
      const middle = (inside + outside) / 2;
      if (node.contains(along(middle))) inside = middle;
      else outside = middle;
    }
    return along(Math.min(distance, outside + padding));
  }

  visibleConnector(from, to, fallback, geometries, mode) {
    const source = geometries.get(from), destination = geometries.get(to);
    if (!source || !destination) return fallback;
    const [ax, ay] = source.center, [bx, by] = destination.center;
    const dx = bx - ax, dy = by - ay;
    const distance = Math.hypot(dx, dy);
    if (distance < 1) return fallback;
    const obstacles = [...geometries.values()];
    const length = route => route.slice(1).reduce((total, point, index) =>
      total + Math.hypot(point[0] - route[index][0], point[1] - route[index][1]), 0);
    const clear = route => route.slice(1).every(([x, y], index) => {
      const [px, py] = route[index];
      const samples = Math.max(1, Math.ceil(Math.hypot(x - px, y - py) / 2));
      for (let i = 0; i <= samples; i++) {
        const p = [px + (x - px) * i / samples, py + (y - py) * i / samples];
        if (obstacles.some(node => node.contains(p))) return false;
      }
      return true;
    });
    if (mode !== 'straight' && length(fallback) >= MIN_CONNECTOR_LENGTH && clear(fallback)) return fallback;

    const direct = [this.connectorPort(source, destination.center, 4),
      this.connectorPort(destination, source.center, 5)];
    const forward = (direct[1][0] - direct[0][0]) * dx + (direct[1][1] - direct[0][1]) * dy > 0;
    const clearDirect = forward && clear(direct);
    if (clearDirect && length(direct) >= MIN_CONNECTOR_LENGTH) return direct;
    const middle = [(ax + bx) / 2, (ay + by) / 2];
    const turns = [24, -24, 48, -48, 72, -72, 96, -96, 132, -132, 168, -168].map(offset =>
      [[middle[0] - dy / distance * offset, middle[1] + dx / distance * offset]]);
    turns.push([[ax, middle[1]], [bx, middle[1]]], [[middle[0], ay], [middle[0], by]]);
    for (const waypoints of turns) {
      const route = [this.connectorPort(source, waypoints[0], 4), ...waypoints,
        this.connectorPort(destination, waypoints.at(-1), 5)];
      if (length(route) >= MIN_CONNECTOR_LENGTH && clear(route)) return route;
    }
    const detour = this.connectorDetour(source, destination, obstacles, clear);
    if (detour) return detour;
    return clearDirect ? direct : fallback;
  }

  // In denser diagrams, route through the free space between adjacent nodes.
  connectorDetour(source, destination, obstacles, clear) {
    const corners = obstacles.flatMap(({ bounds: [left, top, right, bottom] }) =>
      [[left - 6, top - 6], [right + 6, top - 6], [left - 6, bottom + 6], [right + 6, bottom + 6]]);
    const points = [source.center, destination.center, ...corners];
    const costs = points.map((_, index) => index ? Infinity : 0);
    const routes = [[]];
    const used = new Set();
    for (;;) {
      const current = costs.reduce((best, cost, index) =>
        !used.has(index) && cost < (costs[best] ?? Infinity) ? index : best, -1);
      if (current === -1) return null;
      if (current === 1) return routes[1];
      used.add(current);
      for (const [index, point] of points.entries()) {
        if (used.has(index)) continue;
        const a = current === 0 ? this.connectorPort(source, point, 4) : points[current];
        const b = index === 1 ? this.connectorPort(destination, a, 5) : point;
        const cost = costs[current] + Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (cost >= costs[index] || !clear([a, b])) continue;
        costs[index] = cost;
        routes[index] = current === 0 ? [a, b] : [...routes[current], b];
      }
    }
  }

  // Render all fixed-camera frames up front so the camera includes labels as well as nodes.
  show(step, { instant = false } = {}) {
    const { reveal = [], ...initial } = step;
    this.frames = [initial, ...reveal.map((frame) => ({ ...initial, ...frame }))];
    this.fixedBounds = null;
    this.manualView = false;
    this.prepareStep();
    this.replay(instant);
  }

  seek(index) {
    if (!this.frames?.[index]) return;
    this.setPaused(true);
    this.displayBeat(index);
  }

  displayBeat(index, instant = false) {
    const frame = this.frames?.[index];
    if (!frame) return;
    this.beat = index;
    this.beatClock = frame.after ?? 0;
    this.time = 0;
    this.apply(frame, instant);
    this.onBeat?.(index, this.frames.length, frame);
  }

  apply(step, instant) {
    this.visibleBounds = this.sceneBounds(this.renderScene(step));
    this.fitMedium(instant || this.motion.matches || !this.interactive);
    if (!this.motion.matches && this.flows.length) this.drawPackets();
  }

  prepareStep() {
    this.layoutStep();
    this.measureStep();
    this.lastScene = null;
  }

  refreshLayout(portrait = this.portrait) {
    const changed = portrait !== this.portrait;
    this.portrait = portrait;
    if (this.dead || !this.fixedBounds || !this.svg.clientWidth || !this.svg.clientHeight) return;
    const frame = this.frames[this.beat];
    if (changed) this.layoutStep();
    this.measureStep();
    this.apply(frame, true);
    if (this.selectedNode) this.highlightNode(this.selectedNode);
  }

  measureStep() {
    const lastScene = this.lastScene;
    this.svg.classList.add('is-measuring');
    this.prepareLabelArea();
    this.fixedBounds = this.sceneBounds(this.frames.flatMap(frame => this.renderScene(frame)));
    this.lastScene = lastScene;
    this.svg.classList.remove('is-measuring');
  }

  renderScene(step) {
    const visible = new Set(step.show || []);
    const visibleSlots = new Set([...visible].map((id) => this.nodeEls[id]?.n)
      .filter(Boolean).map(({ x, y }) => `${x},${y}`));
    const labels = step.labels || {};
    const focus = step.selected ?? Object.keys(step.badges ?? {})[0] ?? Object.keys(step.tags ?? {})[0];
    const activeEdges = new Map();
    this.activeRoutes = new Map();
    if (this.interactive) {
      for (const flow of step.flows ?? []) {
        for (let i = 1; i < flow.path.length; i++) activeEdges.set(`${flow.path[i - 1]}|${flow.path[i]}`, flow.kind);
      }
    }
    const edgeKeys = new Set();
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
          if (label) pill(ne.clientLabel, label, ne.cx, ne.bottomY + (this.interactive ? 16 : 20), 'pill--label', 'user');
        }
      }
      const st = (step.states || {})[id];
      const hidden = !visible.has(id);
      ne.g.classList.toggle('is-hidden', hidden);
      if (this.interactive) {
        ne.g.setAttribute('role', 'button');
        ne.g.setAttribute('aria-label', label);
        const changed = this.lastScene?.states?.[id] !== st || this.lastScene?.focus !== id;
        ne.g.classList.toggle('is-arriving', !hidden && !this.lastScene?.visible.has(id));
        ne.g.classList.toggle('is-pulsing', !hidden && focus === id && changed);
        if (hidden) {
          if (document.activeElement === ne.g) ne.g.blur();
          ne.g.removeAttribute('tabindex');
          ne.g.setAttribute('aria-hidden', 'true');
        } else {
          ne.g.setAttribute('tabindex', '0');
          ne.g.removeAttribute('aria-hidden');
        }
      }
      ne.g.classList.toggle('is-replaced', hidden && visibleSlots.has(`${ne.n.x},${ne.n.y}`));
      for (const c of ['is-dim', 'is-hot', 'is-down', 'is-ok', 'is-focus', 'is-omitted']) ne.g.classList.remove(c);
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
    this.layers.labels.innerHTML = '';
    const geometries = new Map([...visible].map(id => [id, this.connectorGeometry(id)]).filter(([, node]) => node));
    for (const raw of step.edges || []) {
      const e = Array.isArray(raw) ? { from: raw[0], to: raw[1], style: raw[2], label: raw[3], tone: raw[4] } : raw;
      const a = this.endpoint(e.from), b = this.endpoint(e.to);
      if (!a || !b) continue;
      const mode = e.route ?? step.route;
      const original = this.routed(a, b, mode);
      const P = this.visibleConnector(e.from, e.to, original, geometries, mode);
      const style = e.style || 'base';
      const line = el('polyline', { points: pts(P), class: `edge edge--${style}` }, E);
      line.dataset.from = e.from;
      line.dataset.to = e.to;
      const pair = `${e.from}|${e.to}`;
      this.activeRoutes.set(pair, P);
      if (this.interactive) {
        const key = `${pair}|${style}|${e.label ?? ''}`;
        edgeKeys.add(key);
        if (!this.lastScene?.edges.has(key)) {
          line.setAttribute('pathLength', '1');
          line.classList.add('edge--revealing');
        }
        const kind = activeEdges.get(pair);
        if (kind) {
          line.classList.add('edge--active');
          line.dataset.signal = kind;
        }
      }
      const heads = e.heads ?? 'end';
      if (heads !== 'none') line.setAttribute('marker-end', `url(#${this.uid}-${style})`);
      if (heads === 'both') line.setAttribute('marker-start', `url(#${this.uid}-${style})`);
      if (e.label) {
        // put the label on the longest leg of the link
        let best = 0, bl = -1;
        for (let i = 0; i < P.length - 1; i++) {
          const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]);
          if (l > bl) { bl = l; best = i; }
        }
        const p = P[best], q = P[best + 1], k = e.labelAt ?? 0.5;
        const vertical = Math.abs(p[1] - q[1]) > Math.abs(p[0] - q[0]);
        const offset = this.interactive ? (vertical ? 0 : e.labelBelow ? -68 : 20) : 20;
        const { g } = pill(this.layers.labels, e.label, p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k - offset, `pill--flow pill--${e.tone || 'plain'}`);
        if (this.interactive) {
          g.dataset.from = e.from;
          g.dataset.to = e.to;
        }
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
    this.flows = (step.flows || []).filter(f => !this.motion.matches || f.label)
      .map(f => this.buildFlow(f)).filter(Boolean);

    // info panels floating in the scene
    const P = this.layers.panels;
    P.innerHTML = '';
    for (const p of step.panels || []) {
      if (!p.term) extra.push(drawPanel(P, p));
    }

    if (this.landscape) extra.push(...this.placeLabels(visible));
    if (this.interactive) this.lastScene = { visible, edges: edgeKeys, states: step.states, focus };
    for (const node of [...visible].map((id) => this.nodeEls[id]).filter(Boolean)) {
      extra.push((node.body.querySelector('.node__outline') ?? node.body).getBBox());
      if (node.client) extra.push(node.body.getBBox());
      extra.push(node.g.querySelector('.node__deco').getBBox());
      if (!this.landscape && node.hud.childElementCount) extra.push(node.hud.getBBox());
    }
    for (const layer of [E, Q]) {
      if (layer.childElementCount) extra.push(layer.getBBox());
    }
    return extra;
  }

  highlightNode(id) {
    const active = this.nodeEls[id]?.g;
    const focus = active && !active.classList.contains('is-hidden') ? id : undefined;
    const neighbors = new Set([focus]);
    for (const layer of [this.layers.edges, this.layers.labels]) {
      for (const item of layer.children) {
        const { from, to } = item.dataset;
        const connected = focus && (from === focus || to === focus);
        if (connected) neighbors.add(from === focus ? to : from);
        item.classList.toggle('is-context-dim', Boolean(focus && !connected));
        item.classList.toggle('is-connected', Boolean(connected));
      }
    }
    for (const [node, { g }] of Object.entries(this.nodeEls)) {
      g.classList.toggle('is-context-dim', Boolean(focus && !g.classList.contains('is-hidden') && !neighbors.has(node)));
      g.classList.toggle('is-inspected', node === focus);
    }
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
    const segs = [];
    let total = 0;
    for (let leg = 0; leg < nodes.length - 1; leg++) {
      const from = f.path[leg], to = f.path[leg + 1];
      const reverse = this.activeRoutes.get(`${to}|${from}`);
      const route = this.activeRoutes.get(`${from}|${to}`)
        ?? (reverse ? [...reverse].reverse() : this.routed(nodes[leg], nodes[leg + 1], f.route));
      for (let i = 1; i < route.length; i++) {
        const a = route[i - 1], b = route[i];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (!len) continue;
        segs.push({ a, b, len, start: total, leg });
        total += len;
      }
    }
    if (!segs.length) return null;
    const dur = f.dur ?? Math.max(900, (nodes.length - 1) * 900);
    const flow = {
      ...f, segs, total, dur,
      period: f.period ?? dur + 700,
      count: f.count ?? 1,
      delay: f.delay ?? 0,
      els: [],
    };
    if (f.label) {
      // label sits on the longest piece of the requested leg
      const leg = Math.min(f.labelSeg ?? 0, nodes.length - 2);
      const s = segs.filter((x) => x.leg === leg).sort((p, q) => q.len - p.len)[0] || segs[0];
      pill(this.layers.labels, f.label, (s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2 - 22, `pill--flow pill--${f.labelTone || 'plain'}`);
    }
    if (this.motion.matches) return null;
    for (let i = 0; i < flow.count; i++) {
      const g = el('g', { class: 'packet' }, this.layers.packets);
      flow.els.push(g);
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
        const t = this.time - f.delay - (i * f.period) / f.count;
        const phase = t < 0 ? -1 : (t % f.period) / f.dur;
        if (phase < 0 || phase > 1) {
          g.style.display = 'none';
          continue;
        }
        const d = phase * f.total;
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
          g.innerHTML = kind === 'heavy'
            ? '<rect x="-8" y="-8" width="16" height="16" rx="3.5"/>'
            : '<circle r="7"/>';
        }
        g.style.display = '';
        g.setAttribute('transform', `translate(${x.toFixed(1)},${(y - 4).toFixed(1)})`);
      }
    }
  }

  placeLabels(visible) {
    const nodes = [...visible].map(id => this.nodeEls[id]).filter(Boolean);
    const occupied = nodes.flatMap(node => [
      (node.body.querySelector('.node__outline') ?? node.body).getBBox(),
      node.g.querySelector('.node__deco').getBBox(),
    ]);
    const badges = nodes.flatMap(node => [...node.hud.children]);
    const arrowSamples = [...this.activeRoutes.values()].flatMap(route =>
      route.slice(1).flatMap(([x, y], index) => {
        const [px, py] = route[index];
        const steps = Math.max(1, Math.ceil(Math.hypot(x - px, y - py) / 5));
        return Array.from({ length: steps + 1 }, (_, i) => [px + (x - px) * i / steps, py + (y - py) * i / steps]);
      }));
    const placed = [];
    for (const label of [...badges, ...this.layers.labels.children]) {
      const transform = label.transform.baseVal.getItem(0).matrix;
      const box = label.getBBox();
      const x = transform.e, y = transform.f;
      const slots = [[0, 0], [0, -24], [0, 24], [-30, -32], [30, -32], [0, -52], [0, 52], [-55, 25], [55, 25]];
      slots.push(...LINK_LABEL_OFFSETS);
      const area = this.labelArea;
      const fits = ([dx, dy], keepShaftVisible = true) => {
        const left = box.x + x + dx, top = box.y + y + dy;
        const right = left + box.width, bottom = top + box.height;
        return (!area || (left >= area.left && right <= area.right && top >= area.top && bottom <= area.bottom))
          && occupied.every(r => right + 4 <= r.x || r.x + r.width + 4 <= left
            || bottom + 4 <= r.y || r.y + r.height + 4 <= top)
          && (!keepShaftVisible || !arrowSamples.some(([x, y]) =>
            x >= left - 3 && x <= right + 3 && y >= top - 3 && y <= bottom + 3));
      };
      let slot = slots.find(slot => fits(slot));
      if (!slot && area) {
        const candidates = [];
        for (let left = area.left; left + box.width <= area.right; left += 12) {
          for (let top = area.top; top + box.height <= area.bottom; top += 12) {
            const candidate = [left - box.x - x, top - box.y - y];
            if (fits(candidate)) candidates.push(candidate);
          }
        }
        slot = candidates.reduce((best, candidate) =>
          !best || Math.hypot(...candidate) < Math.hypot(...best) ? candidate : best, undefined);
      }
      slot ??= slots.find(slot => fits(slot, false));
      const [dx, dy] = slot ?? [0, 0];
      label.setAttribute('transform', `translate(${x + dx},${y + dy})`);
      const rect = { x: box.x + x + dx, y: box.y + y + dy, width: box.width, height: box.height };
      occupied.push(rect);
      placed.push(rect);
    }
    return placed;
  }

  sceneBounds(rects) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const r of rects) {
      minX = Math.min(minX, r.minX ?? r.x);
      minY = Math.min(minY, r.minY ?? r.y);
      maxX = Math.max(maxX, r.maxX ?? r.x + r.width);
      maxY = Math.max(maxY, r.maxY ?? r.y + r.height);
    }
    if (!Number.isFinite(minX)) return [-200, -150, 200, 150];
    return [minX, minY, maxX, maxY];
  }

  cameraProfile() {
    if (document.fullscreenElement?.contains(this.svg)) return MEDIUM_VIEW.full;
    if (this.portrait) return MEDIUM_VIEW.phone;
    if (innerWidth >= 1600) return MEDIUM_VIEW.wide;
    return innerHeight <= 790 ? MEDIUM_VIEW.compact : MEDIUM_VIEW.desktop;
  }

  prepareLabelArea() {
    const dimensions = Object.values(this.nodeEls).map(node =>
      (node.body.querySelector('.node__outline') ?? node.body).getBBox());
    const [left, top, right, bottom] = this.sceneBounds(dimensions);
    const minimum = this.cameraProfile().minimum;
    const width = (this.svg.clientWidth - MEDIUM_VIEW.padding) / minimum;
    const height = (this.svg.clientHeight - MEDIUM_VIEW.padding) / minimum;
    const centreX = (left + right) / 2;
    const centreY = (top + bottom) / 2 - 18;
    this.labelArea = { left: centreX - width / 2, top: centreY - height / 2,
      right: centreX + width / 2, bottom: centreY + height / 2 };
  }

  fitMedium(instant) {
    const width = this.svg.clientWidth, height = this.svg.clientHeight;
    if (!width || !height) return;
    const bounds = this.fixedBounds;
    this.fittedView = mediumView(bounds, width, height, this.cameraProfile(), this.visibleBounds);
    if (!this.manualView) this.moveCamera(this.fittedView, instant);
  }

  moveCamera(target, instant) {
    this.target = target;
    if (instant || !this.view) this.view = [...target];
    this.camFrom = [...this.view];
    this.camStart = performance.now();
    this.updateView();
  }

  fitScene() {
    if (!this.interactive || !this.fittedView) return;
    this.manualView = false;
    this.moveCamera(this.fittedView, this.motion.matches);
  }

  zoom(factor, anchor) {
    if (!this.interactive || !this.view || !this.fittedView) return;
    const [x, y, w, h] = this.view;
    this.manualView = true;
    this.moveCamera(zoomView(this.view, this.fittedView, factor, anchor ?? [x + w / 2, y + h / 2]), true);
  }

  pan(dx, dy) {
    if (!this.interactive || !this.view) return;
    const [x, y, w, h] = this.view;
    this.manualView = true;
    this.moveCamera([x + dx, y + dy, w, h], true);
  }

  moveBeat(delta) {
    const index = this.beat + delta;
    if (index < 0 || index >= this.frames.length) return;
    this.seek(index);
  }

  setSpeed(speed) {
    if (![0.5, 1, 1.5].includes(speed)) return;
    this.speed = speed;
    this.svg?.style.setProperty('--playback-rate', speed);
  }

  updateView() {
    this.svg.setAttribute('viewBox', this.view.map((v) => v.toFixed(1)).join(' '));
    if (this.gridMask) {
      const [x, y, width, height] = this.view;
      for (const name of ['x', 'y', 'width', 'height']) {
        const value = { x, y, width, height }[name];
        this.gridMask.setAttribute(name, value);
        this.gridMask.parentElement.setAttribute(name, value);
      }
    }
  }

  replay(instant = false) {
    this.lastTs = undefined;
    this.lastScene = null;
    this.setPlayback('playing');
    this.displayBeat(0, instant);
  }

  get paused() { return this.playback !== 'playing'; }
  get finished() { return this.playback === 'finished'; }
  get canAdvance() { return !this.paused && this.playbackVisible && this.tabVisible; }

  setPaused(p) {
    if (!p && this.finished) this.replay();
    else this.setPlayback(p ? 'paused' : 'playing');
  }

  setPlayback(playback) {
    if (this.playback === playback) return;
    this.playback = playback;
    this.syncPlaybackVisibility();
    this.onPlaybackChange?.();
  }

  setPlaybackVisible(visible) {
    if (this.playbackVisible === visible) return;
    this.playbackVisible = visible;
    this.syncPlaybackVisibility();
  }

  setTabVisible(visible) {
    if (this.tabVisible === visible) return;
    this.tabVisible = visible;
    this.syncPlaybackVisibility();
    if (visible && !this.paused) this.replay(true);
  }

  syncPlaybackVisibility() {
    this.lastTs = undefined;
    this.svg?.classList?.toggle('is-playback-suspended', !this.canAdvance);
  }

  destroy() {
    this.dead = true;
    this.motion.removeEventListener('change', this.onMotionChange);
    this.resizeObserver.disconnect();
  }

  static count = 0;

  loop(ts) {
    if (this.dead) return;
    if (this.canAdvance && this.frames?.length) {
      // Drop time spent off-screen or stalled. Give each newly rendered beat its own hold.
      const dt = this.lastTs == null ? 0 : Math.min(64, ts - this.lastTs);
      this.lastTs = ts;
      const elapsed = dt * this.speed;
      if (!this.motion.matches) this.time += elapsed;
      this.beatClock += elapsed;
      const next = this.frames?.[this.beat + 1];
      if (next && this.beatClock >= next.after) this.displayBeat(this.beat + 1);
      else if (!next && this.frames.length > 1 &&
        this.beatClock >= this.frames[this.beat].after + this.frames[1].after) {
        this.setPlayback('finished');
      }
      if (this.flows.length && !this.motion.matches) this.drawPackets();
    }
    if (this.target && this.view && this.view.some((value, i) => value !== this.target[i])) {
      const k = Math.min(1, (ts - this.camStart) / (this.interactive ? 600 : 750));
      const eased = 1 - Math.pow(1 - (this.interactive ? Math.max(0, k) : k), 3);
      this.view = this.camFrom.map((v, i) => v + (this.target[i] - v) * eased);
      this.updateView();
    }
    requestAnimationFrame(this.loop);
  }
}

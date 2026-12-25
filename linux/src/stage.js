// The diagram stage: an isometric SVG scene that a lesson step describes as data.
//
// World coordinates (x, y) sit on the ground plane; z goes up. iso() projects them to
// screen space. Each step says which nodes are visible, which edges connect them,
// which packets ("flows") travel along which paths, plus per-node stats and badges.
// A step can keep its full route in view or make room before each reveal.
import { PATHS } from './icons.js';
import { renderSshScene, sshSceneIds } from './scenes/ssh.js';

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
  file: { pilotShape: 'file', icon: 'file', s: 2.2, h: 1.2, tone: 'server' },
  dir: { pilotShape: 'dir', icon: 'folder', s: 2.6, h: 1.3, tone: 'dns' },
  disk: { icon: 'hdd', s: 2.8, h: 1.4, tone: 'db' },
  proc: { pilotShape: 'proc', icon: 'cog', s: 2.4, h: 1.25, tone: 'cdn' },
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

function shapeFace(parent, d, tone) {
  return el('path', { d, class: `face face--${tone} node__outline` }, parent);
}

function shapeDetail(parent, d, detail = '') {
  return el('path', { d, class: `pilot-shape__detail ${detail}` }, parent);
}

function drawCommandCard(g) {
  shapeFace(g, 'M-30,-13l6,-5h55v27l-6,5h-55Z', 'right');
  shapeFace(g, 'M-30,-13h55v27h-55Z', 'top');
  shapeDetail(g, 'M-21,-6l5,4-5,4');
  shapeDetail(g, 'M-10,2h8', 'pilot-shape__cursor');
  shapeDetail(g, 'M-21,8H16', 'pilot-shape__progress');
}

function drawFileSheet(g) {
  shapeFace(g, 'M-18,-15l5,-4H11L23,-8V12l-5,4h-36Z', 'right');
  shapeFace(g, 'M-18,-15H6L18,-4v20h-36Z', 'top');
  shapeDetail(g, 'M6,-15v11h12');
  for (const [i, y] of [1, 6, 11].entries()) {
    shapeDetail(g, `M-11,${y}h${i === 2 ? 13 : 20}`, 'pilot-shape__line')
      .style.setProperty('--line-delay', `${i * 130}ms`);
  }
}

function drawFolder(g) {
  shapeFace(g, 'M-28,-10l6,-5h18l6,5h25v22l-5,4h-50Z', 'right');
  shapeFace(g, 'M-28,-10h18l6,5h26v21h-50Z', 'left');
  const flap = el('g', { class: 'pilot-shape__flap' }, g);
  shapeFace(flap, 'M-28,16l4,-17h51l-5,17Z', 'top');
  shapeDetail(flap, 'M-17,5h10');
}

const PILOT_SHAPES = { proc: drawCommandCard, file: drawFileSheet, dir: drawFolder };

const EXTENDED_SHAPES = {
  shell(g) {
    shapeFace(g, 'M-28,-11l5,-5h53v26l-5,5h-53Z', 'right');
    shapeFace(g, 'M-28,-11h53v26h-53Z', 'top');
    shapeDetail(g, 'M-21,-5l5,4-5,4m12,0h9', 'extended-shape__signal');
    shapeDetail(g, 'M-21,9h37');
  },
  user(g) {
    shapeFace(g, 'M-21,14v-7q0,-7 11,-7h20q11,0 11,7v7Z', 'left');
    shapeFace(g, 'M-8,-7a8,8 0 1,1 16,0a8,8 0 1,1 -16,0Z', 'top');
    shapeDetail(g, 'M-5,7h10', 'extended-shape__signal');
  },
  group(g) {
    shapeFace(g, 'M-27,14v-27h54v27Z', 'top');
    shapeDetail(g, 'M-18,7q0,-8 7,-8t7,8m8,0q0,-8 7,-8t7,8M-14,-6a3,3 0 1,1 6,0a3,3 0 1,1 -6,0m22,0a3,3 0 1,1 6,0a3,3 0 1,1 -6,0');
    shapeDetail(g, 'M-3,9h6', 'extended-shape__signal');
  },
  service(g) {
    shapeFace(g, 'M-18,-14l7,-4h29v28l-7,4h-29Z', 'right');
    shapeFace(g, 'M-18,-14h29v28h-29Z', 'top');
    shapeDetail(g, 'M-12,-3h17m-17,6h17');
    shapeDetail(g, 'M-11,9h4', 'extended-shape__signal');
  },
  pkg(g) {
    shapeFace(g, 'M-23,-9l8,-6h38v24l-8,6h-38Z', 'right');
    shapeFace(g, 'M-23,-9h38v24h-38Z', 'top');
    shapeDetail(g, 'M-9,-9l8,-6m-8,6v15h7V-9l8,-6');
    shapeDetail(g, 'M4,8h6', 'extended-shape__signal');
  },
  netCard(g) {
    shapeFace(g, 'M-28,-7l9,-6h45v18l-8,6h-46Z', 'right');
    shapeFace(g, 'M-28,-7h46v18h-46Z', 'top');
    shapeDetail(g, 'M-22,-2h14v8h-14Zm18,2h10m0,4h6', 'extended-shape__signal');
  },
  netSwitch(g) {
    shapeFace(g, 'M-27,-6l9,-6h44v15l-9,6h-44Z', 'right');
    shapeFace(g, 'M-27,-6h44V9h-44Z', 'top');
    shapeDetail(g, 'M-22,-2h6v5h-6Zm9,0h6v5h-6Zm9,0h6v5h-6Zm9,0h6v5h-6Z', 'extended-shape__signal');
  },
  netRouter(g) {
    shapeFace(g, 'M-26,-5l10,-9h42v14l-10,9h-42Z', 'right');
    shapeFace(g, 'M-26,-5l10,-9h42L16,-5Z', 'top');
    shapeDetail(g, 'M-19,-2v-14m33,13v-16M-19,3h3m5,0h3m5,0h3', 'extended-shape__signal');
  },
  netDns(g) {
    EXTENDED_SHAPES.server(g);
    shapeDetail(g, 'M-7,-3a7,7 0 1,0 14,0a7,7 0 1,0-14,0Zm0,0h14m-7,-7q-5,7 0,14m0,-14q5,7 0,14');
  },
  portDoor(g) {
    shapeFace(g, 'M-15,-14l7,-5h24v28l-7,5h-24Z', 'right');
    shapeFace(g, 'M-15,-14h24v28h-24Z', 'top');
    shapeDetail(g, 'M-10,10v-18H4V9', 'extended-shape__signal');
    shapeFace(el('g', { class: 'network-door' }, g), 'M-10,-8L1,-5V13L-10,10Z', 'left');
  },
  ttlCounter(g) {
    EXTENDED_SHAPES.netCard(g);
    shapeDetail(g, 'M-10,-3h17m-15,5h11');
  },
  pool(g) {
    shapeFace(g, 'M-24,-8l9,-7h39v20l-9,8h-39Z', 'right');
    shapeFace(g, 'M-24,-8h39v21h-39Z', 'left');
    shapeFace(g, 'M-24,-8l9,-7h39l-9,7Z', 'top');
    shapeDetail(g, 'M-16,-1h23m-23,5h23m-23,5h12', 'extended-shape__signal');
  },
  volume(g) {
    shapeFace(g, 'M-18,-7l8,-7h30v20l-8,7h-30Z', 'right');
    shapeFace(g, 'M-18,-7h30v20h-30Z', 'left');
    shapeFace(g, 'M-18,-7l8,-7h30l-8,7Z', 'top');
    shapeDetail(g, 'M-12,3h18');
  },
  volumeWide(g) {
    const group = el('g', { transform: 'scale(1.38 1)' }, g);
    EXTENDED_SHAPES.volume(group);
  },
  filesystem(g) {
    EXTENDED_SHAPES.volume(g);
    shapeDetail(g, 'M-13,-2h20v11h-20Zm7,0v11m7,-11v11m-14,-5h20', 'extended-shape__signal');
  },
  filesystemWide(g) {
    const group = el('g', { transform: 'scale(1.38 1)' }, g);
    EXTENDED_SHAPES.filesystem(group);
  },
  snapshot(g) {
    EXTENDED_SHAPES.volume(g);
    shapeDetail(g, 'M-10,2h7v7h-7Zm11,-1h7v7H1Z');
  },
  storageBlock(g) {
    EXTENDED_SHAPES.volume(g);
    shapeDetail(g, 'M-12,-1h18v10h-18Z');
  },
  storageGauge(g, node) {
    shapeFace(g, 'M-26,-8l7,-5h48v20l-7,5h-48Z', 'right');
    shapeFace(g, 'M-26,-8h48v20h-48Z', 'top');
    shapeDetail(g, 'M-20,-3h36v10h-36Z');
    el('rect', { x: -18, y: -1, width: 32 * node.fill, height: 6, rx: 1, class: 'storage-capacity' }, g);
  },
  physical(g) {
    EXTENDED_SHAPES.disk(g);
    shapeDetail(g, 'M3,-10h15v15H3Z M6,-3l3,3 6,-7', 'extended-shape__signal');
  },
  extents(g) {
    shapeFace(g, 'M-27,-8l6,-4h48v21l-6,4h-48Z', 'right');
    shapeFace(g, 'M-27,-8h48v21h-48Z', 'top');
    shapeDetail(g, 'M-16,-3v11m10,-11v11m10,-11v11m10,-11v11', 'extended-shape__signal');
  },
  disk(g) {
    shapeFace(g, 'M-28,-9l7,-5h49v23l-7,5h-49Z', 'right');
    shapeFace(g, 'M-28,-9h49v23h-49Z', 'top');
    shapeDetail(g, 'M-21,-3h33v8h-33Z');
    shapeDetail(g, 'M-16,9h5m13,0h5', 'extended-shape__signal');
  },
  kernel(g) {
    shapeFace(g, 'M-22,-10h44v22h-44Z', 'left');
    shapeDetail(g, 'M-15,-15v5m10,-5v5m10,-5v5m10,-5v5M-15,12v5m10,-5v5m10,-5v5m10,-5v5');
    shapeDetail(g, 'M-10,-4h20v9h-20Z', 'extended-shape__signal');
  },
  clock(parent) {
    const g = el('g', { transform: 'translate(0,-6)' }, parent);
    shapeFace(g, 'M-20,-20h38l5,5v36l-5,5h-38Z', 'right');
    shapeFace(g, 'M-23,-23h41v41h-41Z', 'top');
    shapeDetail(g, 'M-3,-18a16,16 0 1 1 0,32a16,16 0 1 1 0,-32Z M-3,-13v11l8,5');
  },
  schedule(g) {
    drawFileSheet(g);
    shapeDetail(g, 'M-13,-6h23m-23,6h23m-23,6h23m-15,-13v15m7,-15v15');
  },
  filter(g) {
    shapeFace(g, 'M-22,-15l7,-6h40l-7,6Z', 'top');
    shapeFace(g, 'M18,-15l7,-6v12L9,9v9l-7,6V9Z', 'right');
    shapeFace(g, 'M-22,-15h40v11L2,9v15l-8,-4V9L-22,-4Z', 'left');
    shapeDetail(g, 'M-15,-9h26m-20,6H5');
  },
  log(g) {
    drawFileSheet(g);
    shapeDetail(g, 'M-14,1h1m-1,5h1m-1,5h1');
  },
  server(g) {
    shapeFace(g, 'M-17,-13l7,-5h29v27l-7,5h-29Z', 'right');
    shapeFace(g, 'M-17,-13h29v27h-29Z', 'top');
    shapeDetail(g, 'M-12,-4h19m-19,8h19');
    shapeDetail(g, 'M-11,-8h3m-3,8h3m-3,9h3', 'extended-shape__signal');
  },
};

export function nodeShape(node, enabled, extended = false) {
  if (!enabled || ['db', 'client', 'users'].includes(node.kind) || node.shape === 'box') return undefined;
  if (Object.hasOwn(PILOT_SHAPES, node.shape)) return node.shape;
  if (extended) {
    if (Object.hasOwn(EXTENDED_SHAPES, node.shape)) return node.shape;
    if (Object.hasOwn(EXTENDED_SHAPES, node.kind)) return node.kind;
  }
  return KINDS[node.kind]?.pilotShape;
}

export function shapeFocus(scene, nodes, extended = false) {
  const shown = scene.show ?? [];
  const state = scene.states ?? {};
  const eligible = id => nodes[id]?.shape && shown.includes(id) && !['hidden', 'down', 'dim'].includes(state[id]);
  if (eligible(scene.selected)) return scene.selected;
  const hot = shown.find(id => state[id] === 'hot' && eligible(id));
  if (hot) return hot;
  // These scenes communicate work through packets even when no node is marked hot.
  for (const flow of scene.flows ?? []) {
    const target = (extended && flow.path.findLast(id => nodes[id]?.shape !== 'shell' && eligible(id)))
      || flow.path.findLast(eligible);
    if (target) return target;
  }
  return undefined;
}

// Device art for the Kernel and Syscalls previews. The existing node bounds still
// own the layout, link endpoints and labels.
function drawBasicsDevice(node, shape, active) {
  const [x, y] = iso(node.n.x, node.n.y, node.h / 2);
  const scale = Math.min(1, node.s / 1.85);
  const compactChip = shape === 'cpu';
  const height = compactChip ? scale * 0.72 : scale;
  const lift = compactChip ? 19 : 22;
  const g = el('g', { 'aria-hidden': 'true', transform: `translate(${x},${y - lift}) scale(${scale},${height})`,
    class: `basics-device basics-device--${shape}${active ? ' basics-device--active' : ''}` }, node.body);
  if (shape === 'terminal') {
    shapeFace(g, 'M-27,-10l5,-4h51v24l-5,4h-51Z', 'right');
    shapeFace(g, 'M-27,-10h51v24h-51Z', 'top');
    shapeDetail(g, 'M-20,-3l5,4-5,4m10,0h9');
  } else if (shape === 'chip' || shape === 'cpu') {
    shapeDetail(g, 'M-19,-15v5m12,-5v5m12,-5v5m12,-5v5M-19,10v5m12,-5v5m12,-5v5m12,-5v5M-29,-5h5m-5,10h5m48,-10h5m-5,10h5');
    shapeFace(g, 'M-24,-10l4,-3h47v21l-4,3h-47Z', 'right');
    shapeFace(g, 'M-24,-10h47v21h-47Z', 'top');
    if (shape === 'cpu') {
      for (const [i, x] of [-18, -8, 2, 12].entries()) {
        const core = el('rect', { x, y: -5, width: 7, height: 11, rx: 1, class: 'device-core' }, g);
        core.style.setProperty('--core-delay', `${i * 130}ms`);
      }
    } else {
      shapeDetail(g, 'M-12,-3h24v7h-24Z');
    }
  } else if (shape === 'memory') {
    shapeFace(g, 'M-28,-8l5,-4h52v20l-5,4h-52Z', 'right');
    shapeFace(g, 'M-28,-8h52v20h-52Z', 'top');
    shapeDetail(g, 'M-21,-2h39v8h-39Z');
    el('rect', { x: -19, y: 0, width: 35, height: 4, rx: 1, class: 'device-capacity' }, g);
  } else {
    shapeFace(g, 'M-26,-9l6,-4h48v22l-6,4h-48Z', 'right');
    shapeFace(g, 'M-26,-9h48v22h-48Z', 'top');
    shapeDetail(g, 'M-19,-4h21v11h-21Z M-15,7v-4m6,4v-4m6,4v-4M10,-3h5m-5,7h5');
  }
  return g;
}

const CARGO_ICONS = { command: 'terminal', text: 'file', data: 'package' };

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
  constructor(svg, { still = false } = {}) {
    this.still = still;
    this.svg = svg;
    this.svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    this.time = 0;
    this.paused = still;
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
  load(lesson, step) {
    this.lesson = lesson;
    this.stageNodes = step?.sceneNodes;
    this.routeBelowLabels = step?.routeBelowLabels;
    this.landscape = lesson.diagram === 'landscape';
    this.shapes = Boolean(step?.shapes ?? lesson.shapes);
    this.extendedShapes = Boolean(step?.extendedShapes ?? lesson.extendedShapes);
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
    const entries = Object.entries(this.stageNodes ?? lesson.nodes).sort(([, a], [, b]) => a.x + a.y - (b.x + b.y));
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
    const shape = nodeShape(n, this.shapes, this.extendedShapes);
    let cyl = null, clientTop = Infinity;
    if (kind.shape === 'client') clientTop = drawClient(body, n.x, n.y, s, h);
    else if (kind.shape === 'cylinder') cyl = drawCylinder(body, n.x, n.y, s, h);
    else if (!shape) drawBox(body, n.x, n.y, s, h);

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
      if (!shape) nestedIcon(deco, n.icon ?? kind.icon, cx, cy - 2, Math.min(22, s * 9));
    } else {
      const small = s < 2.4;
      if (!shape) nestedIcon(deco, n.icon ?? kind.icon, cx, cy - (small ? 14 : 22), small ? 22 : 30);
      labelEl = el('text', { x: cx, y: cy + (small ? 10 : 14), 'text-anchor': 'middle', class: `node__label ${small ? 'node__label--sm' : ''}` }, deco);
      setLabel(labelEl, n.label ?? id);
      if (n.sub) {
        const lines = labelEl.childNodes.length;
        const st = el('text', { x: cx, y: cy + (small ? 26 : 32) + (lines > 1 ? 16 : 0), 'text-anchor': 'middle', class: 'node__sub' }, deco);
        st.textContent = n.sub;
      }
    }
    let shapeY;
    if (shape) {
      // Reserve room for two label lines, including labels supplied by later beats.
      const labelTop = n.label === '' ? bottomY : cy + (s < 2.4 ? 10 : 14) - 23;
      const scale = Math.min(1.2, s / 1.9, (labelTop - topY - 6) / 38);
      const singleLineRoom = labelEl?.childNodes.length === 1
        ? Math.max(0, Math.min(14, labelEl.getBBox().y - labelTop + 2)) : 0;
      shapeY = labelTop - 4 - 16 * scale + singleLineRoom;
      const artwork = el('g', { class: `pilot-shape pilot-shape--${shape}`,
        transform: `translate(${cx},${shapeY}) scale(${scale})`, 'aria-hidden': 'true' }, body);
      const draw = PILOT_SHAPES[shape] ?? EXTENDED_SHAPES[shape];
      draw(this.routeBelowLabels ? el('g', { class: 'storage-art' }, artwork) : artwork, n);
    }
    // the down-state marker
    const errorLift = this.landscape ? 23 : s < 2.4 ? 14 : 22;
    const x = el('g', { class: 'node__x', transform: `translate(${cx},${shapeY ?? (cy - (n.label === '' ? 2 : errorLift))})` }, g);
    el('circle', { r: 13 }, x);
    el('path', { d: 'M-5,-5 L5,5 M5,-5 L-5,5' }, x);

    const hud = el('g', { class: 'node__hud' }, g); // stats + badges, rebuilt per step
    const bounds = { minX: iso(n.x - s / 2, n.y + s / 2)[0], maxX: iso(n.x + s / 2, n.y - s / 2)[0], minY: topY, maxY: bottomY };
    let routeBounds;
    if (this.stageNodes) {
      const box = (shape ? body : body.querySelector('.node__outline') ?? body).getBBox();
      routeBounds = { minX: box.x, maxX: box.x + box.width, minY: box.y, maxY: box.y + box.height };
      if (this.routeBelowLabels && !kind.shape) {
        const labelBounds = deco.getBBox();
        routeBounds.maxY = Math.max(routeBounds.maxY, labelBounds.y + labelBounds.height);
        routeBounds.minX = Math.min(routeBounds.minX, labelBounds.x);
        routeBounds.maxX = Math.max(routeBounds.maxX, labelBounds.x + labelBounds.width);
      }
    }
    return {
      g, body, hud, deco, n, s, h, top: topY, cx, bottomY, bounds, routeBounds, shape,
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
    if (ne) return { x: ne.n.x, y: ne.n.y, fa: ne.fa, fb: ne.fb, h: ne.users ? 0.6 : ne.client ? 1.2 : ne.h, bounds: ne.routeBounds ?? ne.bounds };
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
    if (this.stageNodes !== step.sceneNodes) this.load(this.lesson, step);
    this.currentStep = step;
    this.customScene = sshSceneIds.includes(step.sshScene) ? renderSshScene : null;
    this.svg.classList.toggle('has-lvm-scene', Boolean(this.customScene));
    this.svg.classList.toggle('has-ssh-scene', this.customScene === renderSshScene);
    this.svg.classList.toggle('has-storage-stage-preview', Boolean(this.stageNodes));
    this.svg.setAttribute('role', this.customScene || this.stageNodes ? 'group' : 'img');
    this.svg.setAttribute('aria-label', this.customScene ? step.title : 'Animated system diagram');
    this.progressiveCamera = this.landscape && !step.fixedCamera;
    const { reveal = [], openingPreview, ...base } = step;
    const initial = { ...base, ...base.stageFrame };
    this.pending = reveal.map((f, i) => ({ ...f, ...f.stageFrame, index: i + 1, after: Math.max(0, Number(f.after) || 0) })).sort((a, b) => a.after - b.after);
    this.cameraFrames = [];
    const nodes = new Set();
    const extras = [];
    // Measure authored labels and bands before moving the camera toward them.
    for (const frame of [{ ...openingPreview, index: 0 }, ...this.pending]) {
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
    const start = requested ?? reducedEnd ?? { ...openingPreview, index: 0, after: 0 };
    this.beatClock = start.after;
    if (start.index) this.pending = this.pending.slice(this.pending.indexOf(start) + 1);
    this.frameBeat(start.index, { animate: !replay && this.canPlay() });
    this.renderBeat(start);
    this.syncPlayback();
  }

  renderBeat({ after, index, ...frame }) {
    this.activeFrame = frame;
    const scene = { ...this.beatInitial, ...frame };
    if (this.customScene) {
      this.nodeCues = [];
      const panels = this.layers.panels;
      const focused = panels.contains(document.activeElement) ? document.activeElement.getAttribute('aria-label') : null;
      panels.replaceChildren();
      if (this.customScene === renderSshScene) {
        renderSshScene(panels, scene, {
          iso: (x, y, z) => iso(x / 34, y / 34, z / 34),
          client: root => {
            drawClient(el('g', { transform: 'translate(0 -15) scale(.50)' }, root), 0, 0, 2, .35);
            root.querySelector('.node__shadow')?.remove();
          },
          terminal: root => drawCommandCard(el('g', { transform: 'translate(0 -13) scale(.68)' }, root)),
          file: root => drawFileSheet(el('g', { transform: 'translate(0 -14) scale(.76)' }, root)),
          folder: root => drawFolder(el('g', { transform: 'translate(0 -14) scale(.78)' }, root)),
        });
      } else this.customScene(panels, scene);
      if (focused) {
        const options = [...panels.querySelectorAll('[tabindex]')];
        (options.find(item => item.getAttribute('aria-label') === focused) ?? options[0])?.focus({ preventScroll: true });
      }
    } else {
      this.renderScene(scene, true);
    }
    if (this.shapes) {
      const artwork = this.layers.nodes.querySelector('.is-working .pilot-shape');
      for (const animation of artwork?.getAnimations({ subtree: true }) ?? []) animation.currentTime = 0;
    }
    if (this.stageNodes) {
      for (const node of this.svg.querySelectorAll('[data-storage-motion]')) {
        for (const animation of node.getAnimations({ subtree: true })) animation.currentTime = 0;
      }
    }
    if (scene.listingMotion === 'path') {
      for (const animation of this.nodeEls.cwd.labelEl.getAnimations()) animation.currentTime = 0;
    }
    this.onBeat?.(index, this.beatTotal, scene.caption);
  }

  renderScene(step, live = false) {
    const visible = new Set(step.show || []);
    const labels = step.labels || {};
    const cues = step.nodeCues || {};
    const focus = live && this.shapes ? shapeFocus(step, this.nodeEls, this.extendedShapes) : undefined;
    let entrance = 0;
    const enterAt = new Map(); // node id -> entrance delay (ms), so its links wait for it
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
      if (this.stageNodes && live) {
        ne.g.setAttribute('role', this.currentStep?.nodeDetails ? 'button' : 'img');
        ne.g.setAttribute('aria-label', ne.n.description);
        const shown = visible.has(id) && st !== 'hidden';
        ne.g.setAttribute('aria-hidden', String(!shown));
        if (shown) ne.g.setAttribute('tabindex', '0');
        else ne.g.removeAttribute('tabindex');
        if (!ne.g.querySelector(':scope > title')) el('title', {}, ne.g).textContent = ne.n.description;
      }
      const entering = live && !this.still && !this.motion.matches && visible.has(id) && !this.shown.has(id) &&
        st !== 'hidden' && cues[id]?.before !== 'hidden';
      ne.g.classList.toggle('is-entering', entering);
      if (entering) {
        enterAt.set(id, entrance * 100);
        ne.g.style.setProperty('--enter-delay', `${entrance++ * 100}ms`);
      }
      for (const c of ['is-dim', 'is-hot', 'is-down', 'is-ok', 'is-focus']) ne.g.classList.remove(c);
      if (ne.shape) ne.g.classList.toggle('is-working', id === focus);
      if (this.stageNodes) {
        const motion = step.storageMotion?.[id];
        if (live && motion) ne.g.setAttribute('data-storage-motion', motion);
        else ne.g.removeAttribute('data-storage-motion');
      }
      if (live && (step.basicsVisuals?.[id] || ne.basicsArt)) {
        ne.basicsArt?.remove();
        const device = visible.has(id) && step.basicsVisuals?.[id];
        ne.basicsArt = device ? drawBasicsDevice(ne, device, step.deviceFocus === id) : null;
        ne.g.classList.toggle('has-basics-device', Boolean(device));
      }
      ne.g.classList.toggle('is-path-output', step.listingMotion === 'path' && id === 'cwd');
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
      // A link to a node that is still appearing waits until that node has landed.
      const waitFor = Math.max(enterAt.get(e.from) ?? -1, enterAt.get(e.to) ?? -1);
      const linkDelay = waitFor >= 0 ? `${waitFor + 260}ms` : null;
      if (linkDelay) {
        line.classList.add('is-entering');
        line.style.setProperty('--enter-delay', linkDelay);
      }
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
        if (linkDelay) {
          lab.g.classList.add('is-entering');
          lab.g.style.setProperty('--enter-delay', linkDelay);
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
    this.defaultRoute = step.route;
    this.flows = (step.flows || []).map((f) => this.buildFlow(f)).filter(Boolean);
    if (live) this.shown = visible;
    this.time = 0;
    if (live) {
      this.nodeCues = Object.entries(cues).map(([id, cue]) => ({ ...cue, node: this.nodeEls[id].g, end: cue.end ?? step.states?.[id] }));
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
    if (live && step.directoryRoute) this.drawDirectoryMarker(P, step.directoryRoute);
    return extra;
  }

  drawDirectoryMarker(parent, route) {
    const stops = route.map(id => this.nodeEls[id]);
    const end = stops.at(-1);
    const x = end.cx - 24, y = end.top + 31;
    const pin = el('g', { transform: `translate(${x},${y})`, 'aria-hidden': 'true' }, parent);
    const graphic = el('g', { class: 'directory-marker' }, pin);
    el('path', { d: 'M0,6C-2,2-6,0-6,-4a6,6 0 1,1 12,0C6,0 2,2 0,6Z' }, graphic);
    el('circle', { cx: 0, cy: -4, r: 2 }, graphic);
    if (stops.length === 1) return;
    const offset = node => `${node.cx - end.cx}px, ${node.top - end.top}px`;
    graphic.style.setProperty('--directory-start', offset(stops[0]));
    graphic.style.setProperty('--directory-via', offset(stops.length === 3 ? stops[1] : stops[0]));
    graphic.classList.add(stops.length === 3 ? 'directory-marker--via' : 'directory-marker--walk');
    end.hud.classList.add('directory-arrival');
    for (const animation of end.hud.getAnimations()) animation.currentTime = 0;
  }

  // Optional cues run on the same clock as their packet. Reduced motion applies the result immediately.
  applyNodeCues() {
    let changed = false;
    for (const cue of this.nodeCues) {
      const before = !this.still && !this.motion.matches && this.time < cue.at;
      if (before === cue.pending) continue;
      changed = true;
      cue.pending = before;
      if (cue.before) cue.node.classList.toggle(`is-${cue.before}`, before);
      if (cue.end) cue.node.classList.toggle(`is-${cue.end}`, !before);
      if (this.stageNodes) {
        const shown = !cue.node.classList.contains('is-hidden');
        cue.node.setAttribute('aria-hidden', String(!shown));
        if (shown) cue.node.setAttribute('tabindex', '0');
        else cue.node.removeAttribute('tabindex');
      }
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
    ne.hud.classList.remove('directory-arrival');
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
    if (this.still || this.motion.matches) {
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
      const leg = legOf[i];
      const from = nodes[leg].bounds, to = nodes[leg + 1].bounds;
      // Cargo stays on the visible link, clear of the labels at its endpoints.
      const [a, b] = f.cargo && this.landscape && from && to
        ? landscapeLink(from, to) : [points[i], points[i + 1]];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      segs.push({ a, b, len, start: total, leg });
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
            const box = node.shape ? node.body.getBBox() : null;
            const [cx, cy] = box ? [box.x + box.width / 2, box.y + box.height / 2] : center(node.bounds);
            g.replaceChildren();
            const art = el('g', { class: 'node--server', transform: `scale(.55) translate(${-cx},${-cy})` }, g);
            art.append(node.body.cloneNode(true));
            const icon = node.deco.querySelector('.node__icon');
            if (icon) art.append(icon.cloneNode(true));
          } else if (f.cargo) {
            const cargo = f.cargo === 'return' ? (kind === 'response' ? 'text' : 'command') : f.cargo;
            g.dataset.cargo = cargo;
            g.innerHTML = '<circle r="9"/>';
            if (cargo === 'error') el('path', { d: 'M-3,-3l6,6m-6,0l6,-6', class: 'packet__error' }, g);
            else nestedIcon(g, CARGO_ICONS[cargo], 0, 0, 12);
            if (f.cargoText) el('text', { y: -13, 'text-anchor': 'middle', class: 'storage-cargo-text' }, g).textContent = f.cargoText;
          } else if (f.file && kind === 'heavy') nestedIcon(g, 'file', 0, 0, 12);
        }
        g.style.display = '';
        g.setAttribute('transform', `translate(${x.toFixed(1)},${(y - 4).toFixed(1)})`);
      }
    }
  }

  frameBeat(index, { animate = false, beforeReveal = false } = {}) {
    this.framedBeat = index;
    if (this.customScene) {
      this.camera = null;
      this.setViewBox([0, 0, 360, 210]);
      return;
    }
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
      w += (this.currentStep.diagramInset ?? 0) + (window.innerWidth < 600 ? 28 : 0);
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

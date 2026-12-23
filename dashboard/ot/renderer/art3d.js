// 3D isometric objects for the Git course stage.
//
// For Remotes and all later topics, add new visuals as ART3D recipes. Reuse the
// builder and face details below for models and moving objects. GIT_ART retains
// legacy metadata and paths for older content and should not supply new artwork.
//
// Every object is built from real isometric solids (boxes, cylinders, spheres and
// extruded cut-outs) that share one light: top faces lightest, left faces mid, right
// faces darkest. Each object stands on a rounded pedestal, so the scene reads as a set
// of small 3D models rather than flat icons. Details (lines, pictures, labels) are drawn
// *onto* faces through an affine matrix, so they follow the face's perspective.
//
// World units match stage.js (U = 34 px per unit, the same iso projection). An object is
// drawn around its node's origin; z = 0 is the ground, PED is the pedestal top.

const NS = 'http://www.w3.org/2000/svg';
const U = 34;
const C30 = Math.cos(Math.PI / 6);
const PED = 0.3; // pedestal height: objects stand at z = PED
let clipSeq = 0;

function el(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) if (attrs[k] !== undefined && attrs[k] !== null) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
const r2 = (n) => Math.round(n * 100) / 100;
const dir = (dx, dy, dz) => [(dx - dy) * C30 * U, (dx + dy) * 0.5 * U - dz * U];

// Plane frames: origin is the local (0, 0); u runs along the face, v runs "down" the face.
const FRAMES = {
  L: { u: [1, 0, 0], v: [0, 0, -1], back: [0, -1, 0] }, // a face looking toward +y (screen left)
  R: { u: [0, -1, 0], v: [0, 0, -1], back: [-1, 0, 0] }, // a face looking toward +x (screen right)
  T: { u: [1, 0, 0], v: [0, 1, 0], back: [0, 0, -1] }, // lying flat, looking up
};

export function makeBuilder(root) {
  const ext = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity };
  const grow = (x, y) => {
    if (x < ext.minX) ext.minX = x; if (x > ext.maxX) ext.maxX = x;
    if (y < ext.minY) ext.minY = y; if (y > ext.maxY) ext.maxY = y;
  };
  const P = (x, y, z = 0) => {
    const p = [(x - y) * C30 * U, (x + y) * 0.5 * U - z * U];
    grow(p[0], p[1]);
    return p;
  };
  const pts = (list) => list.map((q) => P(...q)).map((p) => `${r2(p[0])},${r2(p[1])}`).join(' ');
  let parent = root;

  const B = {
    ext, P,
    // Run fn with drawing redirected into a group (for ghosts, highlights, animation hooks).
    group(cls, fn) {
      const prev = parent;
      parent = el('g', { class: cls }, prev);
      try { fn(); } finally { parent = prev; }
    },
    // A content layer mapped onto a plane: local units are world units.
    plane(name, o, scale = 1, extra = '') {
      const f = FRAMES[name];
      const [a, b] = dir(...f.u), [c, d] = dir(...f.v);
      const [e, g] = P(...o);
      return el('g', {
        class: 'i3-face',
        transform: `matrix(${r2(a * scale)} ${r2(b * scale)} ${r2(c * scale)} ${r2(d * scale)} ${r2(e)} ${r2(g)})${extra ? ' ' + extra : ''}`,
      }, parent);
    },
    // An axis-aligned box centred on (cx, cy), standing on z, size w (x) × d (y) × h (z).
    box(cx, cy, z, w, d, h, tone = 'node', cls = '') {
      const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - d / 2, y1 = cy + d / 2, z1 = z + h;
      const g = el('g', { class: `i3-solid tn-${tone} ${cls}` }, parent);
      el('polygon', { points: pts([[x0, y1, z1], [x1, y1, z1], [x1, y1, z], [x0, y1, z]]), class: 'f2' }, g);
      el('polygon', { points: pts([[x1, y0, z1], [x1, y1, z1], [x1, y1, z], [x1, y0, z]]), class: 'f3' }, g);
      el('polygon', { points: pts([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]), class: 'f1' }, g);
      const prev = parent; parent = g;
      const faces = {
        left: () => B.plane('L', [x0, y1, z1]),
        right: () => B.plane('R', [x1, y1, z1]),
        top: () => B.plane('T', [x0, y0, z1]),
      };
      parent = prev;
      return { g, w, d, h, ...faces, left: () => inside(g, faces.left), right: () => inside(g, faces.right), top: () => inside(g, faces.top) };
    },
    // An open-topped crate: outer walls, a dark floor, back walls, then contents, then the
    // front walls drawn again so the contents sit *inside*.
    crate(cx, cy, z, w, d, h, tone, t, contents) {
      const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - d / 2, y1 = cy + d / 2, z1 = z + h, zf = z + 0.1;
      const g = el('g', { class: `i3-solid tn-${tone}` }, parent);
      const front = () => {
        el('polygon', { points: pts([[x0, y1, z1], [x1, y1, z1], [x1, y1, z], [x0, y1, z]]), class: 'f2' }, g);
        el('polygon', { points: pts([[x1, y0, z1], [x1, y1, z1], [x1, y1, z], [x1, y0, z]]), class: 'f3' }, g);
      };
      front();
      el('polygon', { points: pts([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]), class: 'f1' }, g);
      el('polygon', { points: pts([[x0 + t, y0 + t, zf], [x1 - t, y0 + t, zf], [x1 - t, y1 - t, zf], [x0 + t, y1 - t, zf]]), class: 'f3 dim' }, g);
      el('polygon', { points: pts([[x0 + t, y0 + t, z1], [x1 - t, y0 + t, z1], [x1 - t, y0 + t, zf], [x0 + t, y0 + t, zf]]), class: 'f2 dim' }, g);
      el('polygon', { points: pts([[x0 + t, y0 + t, z1], [x0 + t, y1 - t, z1], [x0 + t, y1 - t, zf], [x0 + t, y0 + t, zf]]), class: 'f3' }, g);
      if (contents) contents(zf);
      const g2 = el('g', { class: `i3-solid tn-${tone}` }, parent);
      el('polygon', { points: pts([[x0, y1, z1], [x1, y1, z1], [x1, y1, z], [x0, y1, z]]), class: 'f2' }, g2);
      el('polygon', { points: pts([[x1, y0, z1], [x1, y1, z1], [x1, y1, z], [x1, y0, z]]), class: 'f3' }, g2);
      el('polygon', { points: pts([[x0, y1, z1], [x1, y1, z1], [x1 - t, y1 - t, z1], [x0 + t, y1 - t, z1]]), class: 'f1' }, g2);
      el('polygon', { points: pts([[x1, y0, z1], [x1, y1, z1], [x1 - t, y1 - t, z1], [x1 - t, y0 + t, z1]]), class: 'f1' }, g2);
      return { left: () => inside(g2, () => B.plane('L', [x0, y1, z1])), right: () => inside(g2, () => B.plane('R', [x1, y1, z1])) };
    },
    // A vertical cylinder. top() returns a layer centred on the top disc.
    cyl(cx, cy, z, r, h, tone = 'node', cls = '') {
      const [tx, ty] = P(cx, cy, z + h), [bx, by] = P(cx, cy, z);
      const rx = r * Math.SQRT2 * C30 * U, ry = r * Math.SQRT2 * 0.5 * U;
      grow(tx - rx, ty - ry); grow(bx + rx, by + ry);
      const g = el('g', { class: `i3-solid tn-${tone} ${cls}` }, parent);
      const body = `M${r2(tx - rx)} ${r2(ty)}L${r2(bx - rx)} ${r2(by)}A${r2(rx)} ${r2(ry)} 0 0 0 ${r2(bx + rx)} ${r2(by)}L${r2(tx + rx)} ${r2(ty)}Z`;
      el('path', { d: body, class: 'f2' }, g);
      el('path', { d: `M${r2(tx)} ${r2(ty + ry)}L${r2(bx)} ${r2(by + ry)}A${r2(rx)} ${r2(ry)} 0 0 0 ${r2(bx + rx)} ${r2(by)}L${r2(tx + rx)} ${r2(ty)}Z`, class: 'f3 nost' }, g);
      el('path', { d: body, class: 'outline' }, g);
      el('ellipse', { cx: r2(tx), cy: r2(ty), rx: r2(rx), ry: r2(ry), class: 'f1' }, g);
      return { g, top: () => inside(g, () => B.plane('T', [cx, cy, z + h])) };
    },
    sphere(cx, cy, z, r, tone = 'node') {
      const [x, y] = P(cx, cy, z + r);
      const R = r * U * 1.05;
      grow(x - R, y - R); grow(x + R, y + R);
      const g = el('g', { class: `i3-solid tn-${tone}` }, parent);
      el('circle', { cx: r2(x), cy: r2(y), r: r2(R), class: 'f2' }, g);
      el('path', { d: `M${r2(x - R * 0.2)} ${r2(y + R * 0.98)}A${r2(R)} ${r2(R)} 0 0 0 ${r2(x + R)} ${r2(y)}A${r2(R * 0.9)} ${r2(R * 1.1)} 0 0 1 ${r2(x - R * 0.2)} ${r2(y + R * 0.98)}Z`, class: 'f3 nost' }, g);
      el('circle', { cx: r2(x - R * 0.3), cy: r2(y - R * 0.32), r: r2(R * 0.45), class: 'f1 nost' }, g);
      el('circle', { cx: r2(x), cy: r2(y), r: r2(R), class: 'outline' }, g);
      return { x, y, R, g };
    },
    // An extruded cut-out: a 2D path (local units, `size` = [w, h] for bounds) lying in a
    // plane, pushed back by `depth`. Returns a layer on its front face.
    cutout({ plane = 'L', o, d, depth = 0.1, tone = 'node', scale = 1, size = [1, 1], rot = '', cls = '', rule }) {
      const f = FRAMES[plane];
      const n = Math.max(2, Math.ceil((depth * U) / 2.2));
      const g = el('g', { class: `i3-solid tn-${tone} ${cls}` }, parent);
      const at = (k) => [o[0] + f.back[0] * depth * k, o[1] + f.back[1] * depth * k, o[2] + f.back[2] * depth * k];
      // bounds: the corners of the size box at the front and the back
      for (const k of [0, 1]) for (const [u, v] of [[0, 0], [size[0], 0], [0, size[1]], [size[0], size[1]]]) {
        const q = at(k);
        P(q[0] + (f.u[0] * u + f.v[0] * v) * scale, q[1] + (f.u[1] * u + f.v[1] * v) * scale, q[2] + (f.u[2] * u + f.v[2] * v) * scale);
      }
      const prev = parent; parent = g;
      for (let i = n; i >= 0; i--) {
        const layer = B.plane(plane, at(i / n), scale, rot);
        el('path', { d, class: i === 0 ? 'f1' : i === n ? 'f3' : 'f3 nost', 'fill-rule': rule }, layer);
      }
      const front = B.plane(plane, at(0), scale, rot);
      parent = prev;
      return front;
    },
    // The rounded slab every object stands on.
    pedestal(w = 2.4, d = 2.4, tone = 'stone', h = PED, rad = 0.34) {
      const ring = (z) => {
        const out = [];
        const corners = [[w / 2 - rad, -d / 2 + rad, -90], [w / 2 - rad, d / 2 - rad, 0], [-w / 2 + rad, d / 2 - rad, 90], [-w / 2 + rad, -d / 2 + rad, 180]];
        for (const [cx, cy, a0] of corners) for (let k = 0; k <= 6; k++) {
          const a = ((a0 + k * 15) * Math.PI) / 180;
          out.push(P(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, z));
        }
        return out;
      };
      const top = ring(h), bottom = ring(0);
      const hull = convexHull([...top, ...bottom]);
      const sh = P(0.35, 0.35);
      el('ellipse', { cx: r2(sh[0]), cy: r2(sh[1] + 4), rx: r2(((w + d) / 2) * U * 0.95), ry: r2(((w + d) / 2) * U * 0.5), class: 'node__shadow' }, parent);
      const g = el('g', { class: `i3-solid i3-pedestal tn-${tone}` }, parent);
      const hullD = 'M' + hull.map((p) => `${r2(p[0])} ${r2(p[1])}`).join('L') + 'Z';
      el('path', { d: hullD, class: 'f2' }, g);
      const id = `i3clip${++clipSeq}`;
      const fx = P(w / 2 - rad * 0.3, d / 2 - rad * 0.3, 0)[0];
      el('rect', { x: r2(fx), y: -9999, width: 19999, height: 19999 }, el('clipPath', { id }, g));
      el('path', { d: hullD, class: 'f3 nost', 'clip-path': `url(#${id})` }, g);
      el('path', { d: hullD, class: 'outline' }, g);
      el('path', { d: 'M' + top.map((p) => `${r2(p[0])} ${r2(p[1])}`).join('L') + 'Z', class: 'f1' }, g);
      return g;
    },
    line3(a, b, cls = 'ln') {
      const p = P(...a), q = P(...b);
      return el('line', { x1: r2(p[0]), y1: r2(p[1]), x2: r2(q[0]), y2: r2(q[1]), class: cls }, parent);
    },
    poly3(list, cls) { return el('polygon', { points: pts(list), class: cls }, parent); },
  };
  function inside(g, make) { const prev = parent; parent = g; const layer = make(); parent = prev; return layer; }
  return B;
}

function convexHull(points) {
  const p = points.map((q) => [q[0], q[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower = [], upper = [];
  for (const q of p) { while (lower.length >= 2 && cross(lower.at(-2), lower.at(-1), q) <= 0) lower.pop(); lower.push(q); }
  for (const q of [...p].reverse()) { while (upper.length >= 2 && cross(upper.at(-2), upper.at(-1), q) <= 0) upper.pop(); upper.push(q); }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

// ── drawing helpers for face layers (local units) ──────────────────────────────────────
const R = (g, x, y, w, h, cls, rx) => el('rect', { x, y, width: w, height: h, rx, class: cls }, g);
const Ln = (g, x1, y1, x2, y2, cls = 'ln') => el('line', { x1, y1, x2, y2, class: cls }, g);
const Ci = (g, cx, cy, r, cls) => el('circle', { cx, cy, r, class: cls }, g);
const Pa = (g, d, cls) => el('path', { d, class: cls }, g);
const Tx = (g, x, y, text, size, cls = 'tx', anchor = 'start') => {
  const t = el('text', { x, y, 'font-size': size, class: cls, 'text-anchor': anchor }, g);
  t.textContent = text;
  return t;
};
const scaled = (g, s) => (s === 1 ? g : el('g', { transform: `scale(${s})` }, g));

// a small landscape picture: sky, sun and a hill
function picture(g, x, y, w, h) {
  R(g, x, y, w, h, 'c-sky');
  Ci(g, x + w * 0.74, y + h * 0.3, Math.min(w, h) * 0.13, 'c-sun nost');
  Pa(g, `M${x} ${y + h}V${y + h * 0.72}Q${x + w * 0.3} ${y + h * 0.38} ${x + w * 0.58} ${y + h * 0.7}T${x + w} ${y + h * 0.6}V${y + h}Z`, 'c-hill');
  R(g, x, y, w, h, 'ln-box');
}
function textLines(g, x, y, widths, gap, cls = 'ln-soft') {
  widths.forEach((w, i) => Ln(g, x, y + i * gap, x + w, y + i * gap, cls));
}

// ── reusable parts ──────────────────────────────────────────────────────────────────────
function photoCard(B, cx, cy, z, s = 1, plane = 'L', caption = true) {
  const w = 1.3 * s, h = 1.5 * s, t = 0.1 * s;
  const card = plane === 'L' ? B.box(cx, cy, z, w, t, h, 'paper') : B.box(cx, cy, z, t, w, h, 'paper');
  const f = scaled(plane === 'L' ? card.left() : card.right(), s);
  picture(f, 0.1, 0.1, 1.1, 1.0);
  if (caption) textLines(f, 0.15, 1.28, [0.8], 0.1);
  return card;
}
function personPart(B, cx, cy, tone = 'node', s = 1) {
  const z = PED;
  B.cyl(cx, cy, z, 0.36 * s, 0.72 * s, tone);
  B.box(cx, cy, z + 0.48 * s, 0.92 * s, 0.48 * s, 0.20 * s, tone);
  B.cyl(cx, cy, z + 0.72 * s, 0.13 * s, 0.06 * s, 'skin');
  const head = B.sphere(cx, cy, z + 0.76 * s, 0.27 * s, 'skin');
  const { x, y, R: rr } = head;
  el('path', {
    d: `M${r2(x - rr)} ${r2(y - rr * 0.05)}A${r2(rr)} ${r2(rr)} 0 0 1 ${r2(x + rr)} ${r2(y - rr * 0.05)}C${r2(x + rr * 0.45)} ${r2(y - rr * 0.6)} ${r2(x - rr * 0.35)} ${r2(y - rr * 0.35)} ${r2(x - rr)} ${r2(y - rr * 0.05)}Z`,
    class: 'c-hair',
  }, head.g);
  el('circle', { cx: r2(x - rr * 0.35), cy: r2(y + rr * 0.15), r: r2(rr * 0.09), class: 'c-ink nost' }, head.g);
  el('circle', { cx: r2(x + rr * 0.2), cy: r2(y + rr * 0.15), r: r2(rr * 0.09), class: 'c-ink nost' }, head.g);
  return z + 0.76 * s + 0.54 * s; // top of the head
}
function docPart(B, cx, cy, s = 1) {
  B.cutout({ plane: 'L', o: [cx - 0.5 * s, cy - 0.14 * s, PED + 1.6 * s], d: 'M0 0H1.15V1.6H0Z', depth: 0.03, tone: 'paper', scale: s, size: [1.15, 1.6] });
  const f = B.cutout({ plane: 'L', o: [cx - 0.65 * s, cy, PED + 1.55 * s], d: 'M0 0H0.85L1.2 0.35V1.55H0Z', depth: 0.05, tone: 'paper', scale: s, size: [1.2, 1.55] });
  Pa(f, 'M0.85 0V0.35H1.2Z', 'c-fold');
  textLines(f, 0.15, 0.5, [0.75, 0.9, 0.6, 0.85], 0.22);
  return f;
}
function lockPart(B, cx, cy, s = 1, tone = 'yellow') {
  B.cutout({ plane: 'L', o: [cx - 0.42 * s, cy, PED + 1.62 * s], d: 'M0 0.75V0.42A0.42 0.42 0 0 1 0.84 0.42V0.75H0.66V0.42A0.24 0.24 0 0 0 0.18 0.42V0.75Z', depth: 0.16, tone: 'steel', scale: s, size: [0.84, 0.75] });
  const body = B.box(cx, cy, PED, 1.2 * s, 0.6 * s, 0.95 * s, tone);
  const f = scaled(body.left(), s);
  Ci(f, 0.6, 0.38, 0.12, 'c-ink nost');
  Pa(f, 'M0.55 0.42H0.65L0.69 0.72H0.51Z', 'c-ink nost');
  return body;
}
function keyPath() {
  return 'M0 0.16A0.16 0.16 0 1 1 0.32 0.16A0.16 0.16 0 1 1 0 0.16ZM0.08 0.16A0.08 0.08 0 1 0 0.24 0.16A0.08 0.08 0 1 0 0.08 0.16ZM0.3 0.12H1.05V0.2H0.3ZM0.82 0.2V0.32H0.9V0.2ZM0.66 0.2V0.28H0.74V0.2Z';
}
function cloudPart(B, cx, cy, z, s = 1, tone = 'cloud') {
  return B.cutout({
    plane: 'L', o: [cx - 1.2 * s, cy, z], scale: s, size: [2.4, 1.05], depth: 0.32, tone,
    d: 'M0.38 1.05A0.36 0.36 0 0 1 0.42 0.36A0.5 0.5 0 0 1 1.3 0.2A0.42 0.42 0 0 1 2.02 0.52A0.28 0.28 0 0 1 2.1 1.05Z',
  });
}
function windows(f, cols, rows, x, y, w, h, gx, gy, lit = -1) {
  let k = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++, k++) R(f, x + c * (w + gx), y + r * (h + gy), w, h, k === lit ? 'c-sun' : 'c-glass');
}

// ── the objects ────────────────────────────────────────────────────────────────────────
function flagPart(B,tone) {
  B.pedestal(2.1,1.7);
  B.box(-.43,0,PED,.11,.11,1.52,'steel');
  const flag=B.box(.13,0,PED+.85,1.1,.1,.61,tone);
  textLines(flag.left(),.14,.22,[.76,.53],.17,'ln-strong');
}

export const ART3D = {
  baseSocket(B) {
    B.pedestal(2.45,1.9); B.crate(0,0,PED,1.63,1.14,.32,'green',.15,z=>photoCard(B,0,0,z,.63));
  },
  todoBoard(B) {
    B.pedestal(2.4,1.8);
    const face=B.box(0,0,PED,1.45,.13,1.37,'paper').left();
    Tx(face,.16,.29,'REBASE TODO',.15,'tx-strong');
    for(const [i,word] of ['pick','reword','fixup','drop'].entries())Tx(face,.19,.55+i*.18,word,.13,'tx');
    B.box(0,.08,PED+1.3,.58,.17,.13,'blue');
  },
  glueStation(B) {
    B.pedestal(2.65,1.9);
    for(const x of [-.78,.78])B.box(x,0,PED,.17,.33,1.42,'steel');
    B.box(0,0,PED+1.36,1.77,.38,.2,'blue');
    photoCard(B,-.13,0,PED+.08,.63);
    photoCard(B,.28,0,PED+.04,.65);
  },
  shredder(B) {
    B.pedestal(2.15,1.7); B.crate(0,0,PED,1.55,1.12,.66,'red',.14,z=>photoCard(B,0,0,z,.54));
    for(const x of [-.46,-.21,.07,.36])B.box(x,.63,PED,.08,.16,.42,'paper');
  },
  pauseFlag(B) {
    B.pedestal(2,1.6);
    B.box(0,0,PED,.13,.13,1.62,'wood');
    const face=B.box(.39,0,PED+1.04,1.01,.12,.47,'yellow').left();
    Tx(face,.49,.28,'PAUSED',.16,'tx-strong','middle');
  },
  sharedFence(B) {
    B.pedestal(2.55,1.8);
    for(const x of [-.83,-.41,0,.41,.83])B.box(x,0,PED,.12,.14,1.04,'wood');
    for(const z of [.29,.73])B.box(0,.1,PED+z,1.87,.13,.13,'wood');
    const face=B.box(0,.24,PED+.43,1.42,.09,.36,'red').left();
    Tx(face,.7,.22,'SHARED',.17,'tx-strong','middle');
  },
  leaseLock(B) {
    B.pedestal(2.2,1.75);
    B.box(0,0,PED,1.18,.48,.71,'yellow');
    for(const x of [-.33,.33])B.cyl(x,0,PED+.71,.09,.54,'steel');
    B.box(0,0,PED+1.2,.76,.19,.14,'steel');
    const face=B.box(.32,.35,PED+.21,.73,.09,.36,'paper').left();
    Tx(face,.37,.22,'LEASE',.144,'tx-strong','middle');
  },
  upstreamHouse(B) {
    B.pedestal(2.7,2);
    B.box(0,0,PED,1.55,1.18,1.57,'blue');
    B.box(0,0,PED+1.57,1.75,1.33,.13,'paper');
    for (const x of [-.43,.08,.59]) B.box(x,.62,PED+.84,.25,.06,.37,'paper');
    B.box(.04,.65,PED,.55,.1,.65,'ink');
    const badge=B.box(.1,.76,PED+.33,.4,.1,.27,'yellow');
    Tx(badge.left(),.20,.17,'LOCK',.075,'tx-strong','middle');
  },
  forkHouse(B) {
    B.pedestal(2.4,1.7);
    B.box(0,0,PED,1.27,1.04,1.13,'green');
    B.box(0,0,PED+1.13,1.47,1.2,.14,'paper');
    const face=B.box(.05,.58,PED+.45,.89,.06,.38,'paper').left();
    Tx(face,.44,.22,'FORK',.15,'tx-strong','middle');
  },
  copyBeam(B) {
    B.pedestal(2.25,1.65);
    B.box(0,0,PED,1.8,.36,.13,'blue');
    photoCard(B,-.55,0,PED+.16,.51);
    photoCard(B,.55,0,PED+.16,.51);
  },
  twoBridges(B) {
    B.pedestal(2.6,1.8);
    for(const [y,tone] of [[-.42,'green'],[.42,'blue']]){
      B.box(0,y,PED,2.1,.27,.18,tone);
      for(const x of [-.75,.75])B.box(x,y,PED+.18,.17,.3,.31,'wood');
    }
    B.sphere(.75,.42,PED+.44,.17,'red');
  },
  behindMeter(B) {
    B.pedestal(2.3,1.65);
    const face=B.box(0,0,PED+.31,1.65,.14,.89,'paper').left();
    Tx(face,.21,.33,'↑ Ahead',.16,'tx-strong');
    Tx(face,.21,.67,'↓ Behind',.16,'tx');
    B.box(0,0,PED,.31,.24,.39,'wood');
  },
  crossEnvelope(B) {
    B.pedestal(2.4,1.7);
    const f=B.box(0,0,PED,1.52,.14,1.05,'paper').left();
    Pa(f,'M0 .04L.76 .55L1.52 .04','ln-strong');
    Tx(f,.76,.77,'Cross-fork PR',.128,'tx-strong','middle');
  },
  maintainerKey(B) {
    B.pedestal(2.1,1.55);
    B.cyl(-.48,0,PED,.27,.19,'yellow');
    B.box(.16,0,PED,1.11,.17,.16,'yellow');
    for(const x of [.45,.72])B.box(x,.15,PED,.16,.27,.16,'yellow');
  },
  noticeBoard(B) {
    B.pedestal(2.6,1.8);
    for(const x of [-.7,.7])B.box(x,0,PED,.13,.13,1.45,'wood');
    const face=B.box(0,0,PED+.54,1.77,.12,1.14,'wood').left();
    Tx(face,.17,.29,'CONTRIBUTING',.14,'tx-strong');
    Tx(face,.17,.58,'LICENSE · MIT',.13,'tx');
    Tx(face,.17,.89,'SECURITY',.14,'tx');
  },
  labelTags(B) {
    B.pedestal(2.25,1.75);
    for(const [i,label,tone] of [[0,'First issue','green'],[1,'Assigned','yellow'],[2,'Private','red']]){
      const face=B.box(0,i*.24,PED+i*.32,1.49,.12,.34,tone).left();
      Tx(face,.74,.23,label,.147,'tx-strong','middle');
    }
  },
  requestEnvelope(B) {
    B.pedestal(2.4,1.7);
    const face=B.box(0,0,PED,1.7,.13,1.02,'paper').left();
    Pa(face,'M0 .02L.85 .58L1.7 .02','ln-strong');
    Tx(face,.85,.78,'PULL REQUEST',.15,'tx-strong','middle');
    B.cyl(.55,.16,PED+.55,.18,.1,'red');
  },
  prDesk(B) {
    B.pedestal(2.8,1.9);
    B.box(0,0,PED,2.46,1.48,.39,'wood');
    const diff=B.box(.13,-.18,PED+.4,1.46,.08,.96,'paper').left();
    Tx(diff,.14,.26,'DIFF',.2,'tx-strong');
    Tx(diff,.17,.54,'− old',.15,'tx');
    Tx(diff,.17,.77,'+ new',.15,'tx');
    for(const x of [-.49,.32])B.cyl(x,.42,PED+.4,.19,.12,'blue');
  },
  draftTent(B) {
    B.pedestal(2.3,1.8);
    B.cutout({plane:'L',o:[-.84,0,PED],d:'M0 0L.84 1.3L1.68 0Z',depth:.7,tone:'orange',size:[1.68,1.3]});
    const face=B.box(.05,.2,PED+.19,.96,.07,.37,'paper').left();
    Tx(face,.48,.22,'Draft',.16,'tx-strong','middle');
  },
  commentPin(B) {
    B.pedestal(2,1.55);
    B.box(-.36,0,PED,.14,.14,1.24,'ink');
    const face=B.box(.17,0,PED+.68,1.23,.12,.62,'blue').left();
    Tx(face,.61,.36,'Line 8',.15,'tx-strong','middle');
    B.sphere(-.36,.15,PED+.23,.19,'orange');
  },
  suggestionCard(B) {
    B.pedestal(2.35,1.6);
    const face=B.box(0,0,PED,1.56,.12,1.04,'yellow').left();
    Tx(face,.16,.28,'Suggested edit',.14,'tx-strong');
    Tx(face,.16,.63,'+ title.trim()',.14,'tx');
    B.box(0,.28,PED,.91,.31,.14,'green');
  },
  reviewStamps(B) {
    B.pedestal(2.65,1.7);
    for(const [x,tone,label] of [[-.74,'green','✓'],[0,'paper','·'],[.74,'red','×']]){
      const face=B.box(x,0,PED,.63,.56,.22,tone).left();
      Tx(face,.31,.16,label,.15,'tx-strong','middle');
      B.cyl(x,0,PED+.22,.12,.41,tone);
      B.sphere(x,0,PED+.59,.22,tone);
    }
  },
  checkRobots(B) {
    B.pedestal(2.75,1.8);
    for(const [x,tone,label] of [[-.76,'green','✓'],[0,'yellow','·'],[.76,'red','×']]){
      B.box(x,0,PED,.59,.57,.7,'steel');
      const face=B.box(x,0,PED+.7,.57,.6,.48,tone).left();
      Tx(face,.28,.3,label,.22,'tx-strong','middle');
    }
  },
  mergeGate(B) {
    B.pedestal(2.65,1.85);
    for(const y of [-.29,.29])B.box(0,y,PED,2.18,.11,.11,'ink');
    B.box(-.45,.56,PED,.2,.2,1.25,'wood');
    B.box(.08,.56,PED+1.05,1.25,.18,.2,'orange');
    for(const x of [-.33,.06,.43])B.cyl(x,.56,PED+1.23,.1,.11,'green');
  },
  issueTicket(B) {
    B.pedestal(2.25,1.62);
    const face=B.box(0,0,PED,1.53,.11,.91,'paper').left();
    Tx(face,.14,.28,'Issue',.17,'tx-strong');
    textLines(face,.15,.44,[1.1,.84,.98],.12,'ln-soft');
    B.cyl(.53,.18,PED+.55,.21,.14,'green');
  },
  syncBridge(B) {
    B.pedestal(3.5,1.8);
    for(const x of [-1.1,1.1]) B.box(x,0,PED,.35,1,.55,'stone');
    const road=B.box(0,0,PED+.55,3,1,.14,'steel');
    textLines(road.top(),.35,.5,[2.3],.14);
    for(const y of [-.46,.46])B.box(0,y,PED+.69,3,.08,.23,'blue');
  },
  syncCart(B) {
    B.pedestal(2.3,1.8);
    for(const x of [-.52,.52])for(const y of [-.38,.38]) B.cyl(x,y,PED,.19,.19,'ink');
    B.crate(0,0,PED+.18,1.45,1,.42,'blue',.09,z=>photoCard(B,0,0,z,.53));
    B.box(-.92,0,PED+.38,.51,.08,.08,'steel');
  },
  syncShelf(B) {
    B.pedestal(2.7,1.8);
    B.box(-1,0,PED,.16,.9,1.35,'wood');
    B.box(1,0,PED,.16,.9,1.35,'wood');
    for(const z of [.22,.94]){
      B.box(0,0,PED+z,2,.9,.12,'wood');
      photoCard(B,-.34,0,PED+z+.12,.48);
      photoCard(B,.37,0,PED+z+.12,.48);
    }
  },
  syncMailbox(B) {
    B.pedestal(2,1.7);
    B.box(0,0,PED,.18,.18,.9,'steel');
    const box=B.box(0,0,PED+.85,1.4,.85,.62,'blue');
    R(box.left(),.2,.18,1,.12,'c-ink');
    B.box(.74,0,PED+1.11,.08,.08,.7,'orange');
  },
  syncString(B) {
    B.pedestal(2.4,1.7);
    for(const x of [-.7,.7]) {
      B.box(x,0,PED,.09,.09,.92,'steel');
      B.box(x,0,PED+.75,.7,.14,.44,'yellow');
    }
    B.line3([-.7,0,PED+.74],[.7,0,PED+.74],'ln-strong');
  },
  syncScore(B) {
    B.pedestal(2.4,1.7);
    B.box(0,0,PED,.15,.15,.95,'steel');
    const panel=B.box(0,0,PED+.65,1.8,.16,1,'ink').left();
    Tx(panel,.23,.65,'↑ ↓',.42,'tx-strong');
    Ci(panel,1.46,.46,.14,'c-green');
  },
  syncCrane(B) {
    B.pedestal(2.4,2);
    B.box(-.62,0,PED,.22,.22,1.75,'orange');
    B.box(.12,0,PED+1.56,1.65,.2,.2,'orange');
    B.line3([.8,0,PED+1.55],[.8,0,PED+.76],'ln-strong');
    photoCard(B,.8,0,PED+.22,.52);
  },
  syncGuard(B) {
    B.pedestal(2.6,1.7);
    B.box(-.83,0,PED,.2,.35,1.25,'stone');
    B.box(.83,0,PED,.2,.35,1.25,'stone');
    const bar=B.box(0,0,PED+.9,1.65,.14,.25,'red').left();
    textLines(bar,.15,.12,[1.36],.1,'ln-strong');
  },
  branchFlag(B) { flagPart(B,'green'); },
  headPin(B) {
    B.pedestal(2,1.8);B.cyl(0,0,PED,.1,.87,'steel');B.sphere(0,0,PED+.72,.31,'orange');
  },
  railSwitch(B) {
    B.pedestal(2.6,1.8);
    B.box(0,.35,PED,2.1,.19,.19,'steel');B.box(.16,-.25,PED,1.6,.19,.19,'steel');
    B.box(-.6,0,PED,.14,.14,.95,'orange');
    B.sphere(-.6,0,PED+.85,.19,'orange');
  },
  peelLabel(B) { flagPart(B,'yellow'); B.box(.6,.35,PED,.57,.3,.19,'orange'); },
  cloudFlag(B) { flagPart(B,'blue'); cloudPart(B,0,-.5,PED+1.3); },
  nameTag(B) {
    B.pedestal(2.4,1.8);
    const box=B.box(0,0,PED,1.45,1,.72,'blue');
    R(box.left(),.15,.2,1.15,.12,'c-ink');
    const strip=B.box(0,.53,PED+.28,1.18,.24,.06,'paper');
    textLines(strip.top(),.12,.12,[.84],.1);
  },
  desk(B) {
    B.pedestal(2.7, 2.0);
    for (const [x, y] of [[-0.9, -0.5], [-0.9, 0.5], [0.9, -0.5], [0.9, 0.5]]) B.box(x, y, PED, 0.14, 0.14, 0.8, 'wood');
    B.box(0, 0, PED + 0.8, 2.25, 1.35, 0.14, 'wood');
    const s1 = B.box(-0.42, 0.08, PED + 0.94, 0.78, 0.58, 0.03, 'paper');
    textLines(s1.top(), 0.12, 0.15, [0.5, 0.42, 0.55], 0.13);
    const s2 = B.box(0.38, -0.18, PED + 0.94, 0.62, 0.52, 0.03, 'paper');
    textLines(s2.top(), 0.1, 0.14, [0.4, 0.35], 0.14);
    B.cyl(0.78, 0.38, PED + 0.94, 0.13, 0.26, 'blue');
  },
  tray(B) {
    B.pedestal(2.4, 2.1);
    B.crate(0, 0, PED, 1.9, 1.5, 0.66, 'blue', 0.1, (zf) => {
      const sheet = B.box(0.05, -0.05, zf, 1.0, 0.05, 0.82, 'paper');
      textLines(sheet.left(), 0.12, 0.18, [0.6, 0.72, 0.5], 0.14);
    });
  },
  vault(B) {
    B.pedestal(2.3, 2.1);
    const cab = B.box(0, -0.2, PED, 1.5, 1.2, 2.0, 'green');
    const f = cab.left();
    for (let i = 0; i < 3; i++) {
      R(f, 0.1, 0.12 + i * 0.63, 1.3, 0.52, 'c-panel');
      R(f, 0.22, 0.2 + i * 0.63, 0.32, 0.14, 'c-paper');
      R(f, 0.6, 0.36 + i * 0.63, 0.34, 0.07, 'c-ink nost', 0.03);
    }
    Ln(cab.right(), 0.6, 0.1, 0.6, 1.9, 'ln-soft');
    const drawer = B.box(0, 0.62, PED + 0.72, 1.28, 0.46, 0.48, 'green');
    R(drawer.left(), 0.48, 0.2, 0.34, 0.07, 'c-ink nost', 0.03);
    for (const x of [-0.3, 0, 0.3]) B.box(x, 0.62, PED + 1.2, 0.04, 0.36, 0.14, 'paper');
  },
  album(B) {
    B.pedestal(2.5, 2.1);
    photoCard(B, 0.25, -0.75, PED, 0.6);
    const pages = B.box(0, 0.05, PED, 1.8, 1.35, 0.28, 'paper');
    for (const [face, w] of [[pages.left(), 1.76], [pages.right(), 1.31]]) for (let i = 1; i < 4; i++) Ln(face, 0.04, i * 0.07, w, i * 0.07, 'ln-soft');
    const cover = B.box(0, 0.05, PED + 0.28, 1.95, 1.5, 0.07, 'green');
    const t = cover.top();
    R(t, 0.4, 0.3, 1.15, 0.9, 'c-paper');
    picture(t, 0.5, 0.38, 0.95, 0.66);
  },
  camera(B) {
    B.pedestal(2.3, 2.0);
    const body = B.box(0, -0.15, PED, 1.6, 1.0, 0.95, 'ink');
    R(body.left(), 0, 0.28, 1.6, 0.42, 'c-grip');
    B.box(-0.3, -0.2, PED + 0.95, 0.55, 0.5, 0.24, 'ink');
    B.box(0.5, -0.45, PED + 0.95, 0.34, 0.28, 0.12, 'paper', 'i3-flash');
    B.cyl(0.45, 0.12, PED + 0.95, 0.09, 0.09, 'orange');
    const lens = B.cutout({ plane: 'L', o: [-0.42, 0.68, PED + 0.88], d: 'M0.02 0.42A0.4 0.4 0 1 1 0.82 0.42A0.4 0.4 0 1 1 0.02 0.42Z', depth: 0.34, tone: 'steel', size: [0.84, 0.84] });
    Ci(lens, 0.42, 0.42, 0.29, 'c-glass');
    Ci(lens, 0.42, 0.42, 0.15, 'c-ink nost');
    Ci(lens, 0.33, 0.32, 0.06, 'c-white nost');
  },
  photo(B) {
    B.pedestal(2.0, 1.7);
    photoCard(B, 0, 0.05, PED + 0.05, 1.08);
    B.box(0, 0.25, PED, 1.1, 0.4, 0.1, 'ink');
  },
  timeline(B) {
    B.pedestal(6.0, 1.4);
    B.cutout({ plane: 'T', o: [-2.7, -0.12, PED + 0.12], d: 'M0 0H5.3V0.24H0Z', depth: 0.12, tone: 'ink', size: [5.3, 0.24] });
    B.cutout({ plane: 'T', o: [2.6, -0.32, PED + 0.12], d: 'M0 0L0.5 0.32L0 0.64Z', depth: 0.12, tone: 'ink', size: [0.5, 0.64] });
    for (const x of [-1.8, 0, 1.8]) { B.cyl(x, 0.05, PED + 0.12, 0.09, 0.08, 'orange'); photoCard(B, x, 0, PED + 0.2, 0.62); }
  },
  doc(B) {
    B.pedestal(2.0, 1.7);
    docPart(B, 0, 0.1, 1);
  },
  person(B) {
    B.pedestal(1.9, 1.7);
    personPart(B, 0, 0, 'node', 1.24);
  },
  cloud(B) {
    B.pedestal(2.7, 2.3);
    cloudPart(B, -0.1, -0.75, PED + 2.45);
    const b = B.box(0, 0.25, PED, 1.35, 1.2, 1.3, 'blue');
    windows(b.left(), 3, 2, 0.15, 0.2, 0.25, 0.3, 0.15, 0.2);
    R(b.left(), 0.55, 0.95, 0.25, 0.35, 'c-ink nost');
    windows(b.right(), 2, 2, 0.2, 0.2, 0.3, 0.3, 0.2, 0.2);
    B.box(0, 0.25, PED + 1.3, 1.5, 1.35, 0.1, 'blue');
  },
  folder(B) {
    B.pedestal(2.4, 1.8);
    B.cutout({ plane: 'L', o: [-0.95, -0.12, PED + 1.6], d: 'M0 0.22H0.6L0.75 0H1.25L1.4 0.22H1.9V1.6H0Z', depth: 0.1, tone: 'yellow', size: [1.9, 1.6] });
    const paper = B.box(0, 0.02, PED + 0.2, 1.6, 0.04, 1.3, 'paper');
    textLines(paper.left(), 0.15, 0.18, [0.9, 1.1], 0.16);
    const front = B.box(0, 0.2, PED, 1.9, 0.08, 1.12, 'yellow');
    R(front.left(), 0.6, 0.35, 0.7, 0.24, 'c-paper', 0.04);
  },
  idcard(B) {
    B.pedestal(2.2, 1.6);
    B.box(0, 0.05, PED + 1.07, 0.35, 0.18, 0.28, 'orange');
    const card = B.box(0, 0.05, PED + 0.06, 1.8, 0.08, 1.12, 'paper');
    const f = card.left();
    R(f, 0, 0, 1.8, 0.26, 'c-orange');
    Ci(f, 0.42, 0.66, 0.24, 'c-sky');
    Ci(f, 0.42, 0.6, 0.09, 'c-paper nost');
    Pa(f, 'M0.26 0.84Q0.42 0.66 0.58 0.84', 'c-paper nost');
    textLines(f, 0.82, 0.55, [0.8, 0.6, 0.7], 0.2);
    B.box(0, 0.3, PED, 1.1, 0.35, 0.1, 'ink');
  },
  installer(B) {
    B.pedestal(2.3, 2.1);
    const box = B.box(0, 0, PED, 1.55, 1.35, 1.0, 'wood');
    R(box.top(), 0, 0.58, 1.55, 0.2, 'c-tape');
    Pa(box.left(), 'M0.66 0.18H0.9V0.46H1.06L0.78 0.8L0.5 0.46H0.66Z', 'c-green');
    R(box.right(), 0.25, 0.32, 0.85, 0.34, 'c-paper', 0.04);
    Tx(box.right(), 0.67, 0.56, 'git', 0.22, 'tx-strong', 'middle');
  },
  lamp(B) {
    B.pedestal(2.1, 1.9);
    B.group('i3-beam', () => {
      const g = B.plane('T', [0.45, -0.1, PED + 0.002]);
      Ci(g, 0, 0, 0.62, 'c-beam nost');
      B.poly3([[0.27, -0.3, PED + 1.12], [0.63, -0.3, PED + 1.12], [1.0, 0.2, PED], [-0.05, -0.55, PED]], 'c-beam nost');
    });
    B.cyl(-0.4, -0.3, PED, 0.34, 0.1, 'ink');
    B.box(-0.4, -0.3, PED + 0.1, 0.08, 0.08, 1.38, 'ink');
    B.box(0.02, -0.3, PED + 1.42, 0.9, 0.08, 0.08, 'ink');
    B.cyl(0.45, -0.3, PED + 1.12, 0.33, 0.24, 'orange');
    B.cyl(0.45, -0.3, PED + 1.28, 0.24, 0.13, 'orange');
    B.cyl(0.45, -0.3, PED + 1.41, 0.15, 0.09, 'orange');
  },
  scissors(B) {
    B.pedestal(2.3, 1.8);
    const strip = B.box(0.55, 0.45, PED, 0.75, 0.38, 0.02, 'paper');
    R(strip.top(), 0.05, 0.08, 0.65, 0.12, 'c-add');
    B.cutout({ plane: 'T', o: [-1.0, -0.35, PED + 0.12], d: 'M0.9 0.28L1.95 0.08L2.0 0.17L1.02 0.46ZM0.9 0.48L1.95 0.6L1.9 0.69L1.02 0.33Z', depth: 0.14, tone: 'steel', size: [2.0, 0.7] });
    B.cutout({ plane: 'T', o: [-1.0, -0.35, PED + 0.12], d: 'M0.12 0.12A0.33 0.24 0 1 1 0.78 0.12A0.33 0.24 0 1 1 0.12 0.12ZM0.28 0.12A0.17 0.11 0 1 0 0.62 0.12A0.17 0.11 0 1 0 0.28 0.12ZM0.12 0.7A0.33 0.24 0 1 1 0.78 0.7A0.33 0.24 0 1 1 0.12 0.7ZM0.28 0.7A0.17 0.11 0 1 0 0.62 0.7A0.17 0.11 0 1 0 0.28 0.7Z', depth: 0.18, tone: 'orange', size: [0.8, 0.95], rule: 'evenodd' });
  },
  sheet(B) {
    B.pedestal(2.0, 1.7);
    const card = B.box(0, 0.05, PED + 0.06, 1.5, 0.08, 1.85, 'paper');
    const f = card.left();
    Ln(f, 0.12, 0.16, 0.9, 0.16, 'ln-strong');
    [['', 0.6], ['+', 0.95], ['+', 0.8], ['', 0.7], ['−', 0.9], ['', 0.5]].forEach(([mark, w], i) => {
      const y = 0.42 + i * 0.23;
      if (mark) R(f, 0.06, y - 0.1, 1.38, 0.2, mark === '+' ? 'c-add-bg nost' : 'c-del-bg nost');
      if (mark) Tx(f, 0.12, y + 0.06, mark, 0.18, mark === '+' ? 'tx-add' : 'tx-del');
      Ln(f, 0.32, y, 0.32 + w, y, 'ln-code');
    });
    B.box(0, 0.28, PED, 1.1, 0.36, 0.1, 'ink');
  },
  glasses(B) {
    B.pedestal(2.3, 1.7);
    for (const x of [-0.92, 0.92]) B.box(x, -0.3, PED + 1.12, 0.06, 0.9, 0.06, 'ink');
    B.box(0, 0.12, PED, 0.18, 0.18, 0.78, 'ink');
    B.box(0, 0.12, PED, 0.8, 0.5, 0.08, 'ink');
    const f = B.cutout({ plane: 'L', o: [-0.95, 0.18, PED + 1.48], d: 'M0.1 0.36A0.35 0.35 0 1 1 0.8 0.36A0.35 0.35 0 1 1 0.1 0.36ZM1.1 0.36A0.35 0.35 0 1 1 1.8 0.36A0.35 0.35 0 1 1 1.1 0.36ZM0.78 0.3Q0.95 0.18 1.12 0.3V0.4Q0.95 0.28 0.78 0.4Z', depth: 0.08, tone: 'ink', size: [1.9, 0.72] });
    Ci(f, 0.45, 0.36, 0.27, 'c-glass');
    Ci(f, 1.45, 0.36, 0.27, 'c-glass');
    Ln(f, 0.32, 0.3, 0.58, 0.3, 'ln-add'); Ln(f, 0.45, 0.18, 0.45, 0.42, 'ln-add');
    Ln(f, 1.32, 0.36, 1.58, 0.36, 'ln-del');
  },
  caption(B) {
    B.pedestal(2.3, 1.8);
    B.box(0, -0.38, PED, 0.08, 0.08, 1.45, 'wood');
    const card = B.box(0, 0, PED + 0.38, 1.65, 0.08, 1.0, 'paper');
    const f = card.left();
    Ln(f, 0.15, 0.22, 1.2, 0.22, 'ln-strong');
    textLines(f, 0.15, 0.42, [1.1, 0.8], 0.14);
    R(f, 0.15, 0.74, 1.35, 0.12, 'c-meter', 0.06);
    R(f, 0.15, 0.74, 0.95, 0.12, 'c-green nost', 0.06);
    for (const x of [-0.62, 0.62]) B.box(x, 0.1, PED, 0.08, 0.08, 0.38, 'wood');
    B.box(0, 0.14, PED + 0.34, 1.8, 0.22, 0.05, 'wood');
    B.box(0.45, 0.72, PED, 0.95, 0.1, 0.1, 'yellow');
  },
  ignore(B) {
    B.pedestal(2.1, 1.7);
    B.box(0, 0, PED + 0.03, 1.5, 0.1, 1.95, 'wood');
    const paper = B.box(0, 0.07, PED + 0.12, 1.3, 0.03, 1.55, 'paper');
    const f = paper.left();
    for (let i = 0; i < 4; i++) {
      const y = 0.32 + i * 0.32;
      Pa(f, `M0.14 ${y - 0.07}l0.14 0.14m0-0.14l-0.14 0.14`, 'ln-del');
      Ln(f, 0.4, y, 1.1 - (i % 2) * 0.25, y, 'ln-soft');
    }
    B.box(0, 0.1, PED + 1.74, 0.55, 0.12, 0.28, 'steel');
    B.box(0, 0.28, PED, 1.0, 0.36, 0.08, 'ink');
  },
  junk(B) {
    B.pedestal(2.5, 2.1);
    B.box(0, 0, PED, 1.7, 1.4, 0.5, 'orange');
    const b2 = B.box(-0.1, 0.05, PED + 0.5, 1.35, 1.1, 0.42, 'yellow');
    textLines(b2.left(), 0.15, 0.2, [0.6], 0.1);
    B.box(0.12, -0.1, PED + 0.92, 1.0, 0.85, 0.38, 'pink');
    B.box(-0.05, 0, PED + 1.3, 0.62, 0.5, 0.3, 'blue');
    B.box(0.72, 0.72, PED, 0.4, 0.3, 0.22, 'paper');
  },
  historyRail(B) {
    B.pedestal(6.0, 2.4);
    B.cutout({ plane: 'T', o: [-2.7, 0.3, PED + 0.1], d: 'M0 0H5.4V0.22H0Z', depth: 0.1, tone: 'ink', size: [5.4, 0.22] });
    B.cutout({ plane: 'T', o: [-2.7, 0.3, PED + 0.1], d: 'M1.1 0C1.7 0 1.8 -0.85 2.5 -0.85H3.3C4.0 -0.85 4.1 0 4.7 0V0.22C4.0 0.22 3.9 -0.63 3.3 -0.63H2.5C1.9 -0.63 1.8 0.22 1.1 0.22Z', depth: 0.1, tone: 'orange', size: [4.7, 0.22] });
    const cards = [[-0.05, -0.45, 'orange'], [-2.0, 0.4], [-0.7, 0.4], [0.7, 0.4], [2.0, 0.4]];
    cards.sort((a, b) => a[0] + a[1] - (b[0] + b[1]));
    for (const [x, y] of cards) photoCard(B, x, y, PED + 0.2, 0.58);
  },
  historyFunnel(B) {
    B.pedestal(2.3, 2.1);
    B.cyl(0, 0, PED, 0.12, 0.62, 'orange');
    [[0.26, 0.62], [0.44, 0.76], [0.62, 0.9], [0.8, 1.04]].forEach(([r, z]) => B.cyl(0, 0, PED + z, r, 0.15, 'orange'));
    const rim = B.cyl(0, 0, PED + 1.19, 0.87, 0.16, 'orange');
    const mouth = rim.top();
    Ci(mouth, 0, 0, 0.69, 'c-funnel-inner');
    Ci(mouth, 0.12, 0.14, 0.42, 'c-hole');
    photoCard(B, -0.15, -0.1, PED + 1.45, 0.45, 'L', false);
    photoCard(B, 0.35, -0.35, PED + 1.85, 0.4, 'L', false);
    photoCard(B, 0.62, 0.72, PED, 0.45);
  },
  openPhoto(B) {
    B.pedestal(2.5, 2.5);
    const a = B.box(0.1, -0.8, PED, 1.6, 0.08, 1.75, 'paper');
    const fa = a.left();
    Ci(fa, 0.3, 0.32, 0.16, 'c-orange');
    Ln(fa, 0.55, 0.28, 1.4, 0.28, 'ln-strong');
    textLines(fa, 0.55, 0.45, [0.6], 0.1);
    picture(fa, 0.15, 0.7, 1.3, 0.85);
    const b = B.box(-0.8, 0.1, PED, 0.08, 1.6, 1.75, 'paper');
    const fb = b.right();
    for (let i = 0; i < 5; i++) {
      const y = 0.3 + i * 0.28;
      if (i === 1 || i === 2) R(fb, 0.08, y - 0.1, 1.44, 0.2, 'c-add-bg nost');
      if (i === 3) R(fb, 0.08, y - 0.1, 1.44, 0.2, 'c-del-bg nost');
      Ln(fb, 0.2, y, 0.2 + [0.9, 1.1, 0.8, 1.0, 0.6][i], y, 'ln-code');
    }
  },
  lightTable(B) {
    B.pedestal(2.7, 2.1);
    for (const [x, y] of [[-0.9, -0.5], [-0.9, 0.5], [0.9, -0.5], [0.9, 0.5]]) B.box(x, y, PED, 0.12, 0.12, 0.7, 'ink');
    const top = B.box(0, 0, PED + 0.7, 2.25, 1.35, 0.14, 'glow');
    Pa(top.top(), 'M0.95 0.45Q1.12 0.3 1.3 0.45M0.95 0.75Q1.12 0.6 1.3 0.75', 'ln-glow');
    for (const [x, y] of [[-0.52, 0.05], [0.52, -0.05]]) {
      const p = B.box(x, y, PED + 0.84, 0.78, 0.66, 0.03, 'paper');
      picture(p.top(), 0.06, 0.06, 0.66, 0.54);
    }
  },
  nameStickers(B) {
    B.pedestal(2.1, 1.7);
    const sheet = B.box(-0.12, 0.05, PED + 0.03, 1.4, 0.08, 1.85, 'paper');
    const f = sheet.left();
    ['c-blue', 'c-orange', 'c-green', 'c-blue', 'c-orange'].forEach((cls, i) => {
      const y = 0.25 + i * 0.32;
      Ci(f, 0.15, y, 0.06, cls + ' nost');
      Ln(f, 0.3, y, 1.1 - (i % 3) * 0.15, y, 'ln-code');
    });
    [[0.3, 'blue'], [0.78, 'orange'], [1.26, 'green']].forEach(([dz, tone]) => B.box(0.68, 0.05, PED + 1.62 - dz, 0.28, 0.12, 0.22, tone));
  },
  caseBoard(B) {
    B.pedestal(2.7, 1.8);
    for (const x of [-0.85, 0.85]) B.box(x, -0.05, PED, 0.1, 0.1, 0.5, 'wood');
    const board = B.box(0, 0, PED + 0.45, 2.25, 0.12, 1.5, 'cork');
    const f = board.left();
    R(f, 0.18, 0.2, 0.5, 0.42, 'c-paper'); picture(f, 0.23, 0.25, 0.4, 0.3);
    R(f, 0.88, 0.36, 0.5, 0.42, 'c-note');
    R(f, 1.56, 0.16, 0.5, 0.42, 'c-sky');
    Pa(f, 'M0.43 0.22L1.13 0.38L1.81 0.18', 'ln-string');
    for (const [x, y] of [[0.43, 0.22], [1.13, 0.38], [1.81, 0.18]]) Ci(f, x, y, 0.05, 'c-red');
    for (const x of [0.2, 0.9, 1.58]) R(f, x, 0.95, 0.46, 0.38, 'ln-slot');
  },
  undoMap(B) {
    B.pedestal(2.4, 2.1);
    const blue = B.cutout({ plane: 'L', o: [-1.15, 0.1, PED + 1.12], d: 'M0.25 0H1.15V0.4H0.25L0 0.2Z', depth: 0.07, tone: 'blue', size: [1.15, 0.4] });
    Ln(blue, 0.35, 0.2, 0.95, 0.2, 'ln-soft');
    B.box(0, 0, PED, 0.16, 0.16, 2.15, 'wood');
    const green = B.cutout({ plane: 'L', o: [-0.04, 0.1, PED + 2.05], d: 'M0 0H0.9L1.15 0.2L0.9 0.4H0Z', depth: 0.07, tone: 'green', size: [1.15, 0.4] });
    Ln(green, 0.12, 0.2, 0.75, 0.2, 'ln-soft');
    const yellow = B.cutout({ plane: 'R', o: [0.1, 1.2, PED + 1.6], d: 'M0.25 0H1.15V0.4H0.25L0 0.2Z', depth: 0.07, tone: 'yellow', size: [1.15, 0.4] });
    Ln(yellow, 0.35, 0.2, 0.95, 0.2, 'ln-soft');
  },
  undoEraser(B) {
    B.pedestal(2.3, 1.9);
    const sheet = B.box(0, 0.2, PED, 1.9, 1.2, 0.02, 'paper');
    Pa(sheet.top(), 'M0.2 0.85Q0.5 0.7 0.8 0.9T1.5 0.85', 'ln-smudge');
    B.box(0.15, 0, PED + 0.02, 1.55, 0.72, 0.42, 'pink');
    const sleeve = B.box(-0.2, 0, PED + 0.02, 0.75, 0.8, 0.48, 'blue');
    textLines(sleeve.left(), 0.12, 0.18, [0.5, 0.35], 0.13, 'ln-light');
    for (const [x, y] of [[0.95, 0.55], [1.05, 0.25], [0.75, 0.68]]) B.box(x, y, PED + 0.02, 0.09, 0.09, 0.06, 'pink');
  },
  undoGauge(B) {
    B.pedestal(2.3, 1.7);
    B.box(0, 0.1, PED, 1.75, 0.62, 0.35, 'ink');
    const f = B.cutout({ plane: 'L', o: [-0.82, 0.12, PED + 1.35], d: 'M0 1.0A0.82 0.82 0 0 1 1.64 1.0Z', depth: 0.14, tone: 'paper', size: [1.64, 1.0] });
    Pa(f, 'M0.16 1.0A0.66 0.66 0 0 1 0.35 0.53', 'arc-good');
    Pa(f, 'M0.38 0.5A0.66 0.66 0 0 1 1.26 0.5', 'arc-warn');
    Pa(f, 'M1.29 0.53A0.66 0.66 0 0 1 1.48 1.0', 'arc-bad');
    Ln(f, 0.82, 0.98, 1.22, 0.58, 'ln-needle');
    Ci(f, 0.82, 0.98, 0.08, 'c-ink nost');
  },
  undoHand(B) {
    B.pedestal(2.1, 1.8);
    const card = B.box(0, 0.02, PED + 1.18, 1.25, 0.06, 0.88, 'paper');
    textLines(card.left(), 0.15, 0.22, [0.8, 0.95, 0.6], 0.18);
    B.cutout({ plane: 'L', o: [-0.55, 0.18, PED + 1.62], d: 'M0.25 1.18H0.82V1.62H0.25Z', depth: 0.22, tone: 'blue', size: [0.85, 1.62] });
    B.cutout({ plane: 'L', o: [-0.55, 0.2, PED + 1.62], d: 'M0.1 0.42Q0.1 0.1 0.3 0.12L0.36 0.36L0.45 0.04Q0.6 0 0.62 0.14L0.6 0.38L0.74 0.08Q0.9 0.04 0.88 0.24L0.8 0.52Q1.04 0.42 1.05 0.62L0.86 0.96Q0.7 1.2 0.42 1.2Q0.1 1.16 0.1 0.82Z', depth: 0.22, tone: 'skin', size: [1.05, 1.2] });
    B.cutout({ plane: 'L', o: [0.62, 0.3, PED + 1.6], d: 'M0.18 0L0.36 0.24H0.25V0.6H0.11V0.24H0Z', depth: 0.06, tone: 'green', size: [0.36, 0.6] });
  },
  undoDial(B) {
    B.pedestal(2.4, 2.1);
    const base = B.box(0, 0, PED, 1.65, 1.45, 0.35, 'ink');
    const t = base.top();
    Ci(t, 0.22, 1.12, 0.1, 'c-green nost'); Ci(t, 0.82, 1.32, 0.1, 'c-amber nost'); Ci(t, 1.42, 1.12, 0.1, 'c-red nost');
    const knob = B.cyl(0, 0, PED + 0.35, 0.5, 0.34, 'orange');
    Ln(knob.top(), 0, 0, 0.12, 0.4, 'ln-needle');
    B.cyl(0, 0, PED + 0.69, 0.14, 0.07, 'paper');
  },
  undoMirror(B) {
    B.pedestal(2.5, 2.5);
    const a = B.box(0.1, -0.8, PED, 1.6, 0.08, 1.75, 'paper');
    const fa = a.left();
    picture(fa, 0.15, 0.15, 1.3, 0.75);
    for (let i = 0; i < 2; i++) { R(fa, 0.15, 1.08 + i * 0.26, 1.3, 0.18, 'c-del-bg nost'); Tx(fa, 0.22, 1.23 + i * 0.26, '−', 0.18, 'tx-del'); }
    const b = B.box(-0.8, 0.1, PED, 0.08, 1.6, 1.75, 'paper');
    const fb = b.right();
    picture(fb, 0.15, 0.15, 1.3, 0.75);
    for (let i = 0; i < 2; i++) { R(fb, 0.15, 1.08 + i * 0.26, 1.3, 0.18, 'c-add-bg nost'); Tx(fb, 0.22, 1.23 + i * 0.26, '+', 0.18, 'tx-add'); }
  },
  undoTrail(B) {
    B.pedestal(2.7, 2.1);
    [[-1.05, 0.55], [-0.6, 0.15], [-0.15, 0.55], [0.3, 0.15]].forEach(([x, y], i) => {
      B.cutout({ plane: 'T', o: [x, y, PED + 0.03], d: 'M0 0.14A0.11 0.18 0 1 0 0.22 0.14A0.11 0.18 0 1 0 0 0.14ZM0.04 -0.16A0.06 0.06 0 1 0 0.16 -0.16A0.06 0.06 0 1 0 0.04 -0.16Z', depth: 0.03, tone: 'ink', size: [0.22, 0.32], cls: i === 3 ? 'i3-fade' : '' });
    });
    B.group('i3-ghost', () => photoCard(B, 0.75, -0.4, PED, 0.85));
  },
  undoShared(B) {
    B.pedestal(2.5, 1.9);
    personPart(B, -0.55, -0.15, 'node', 1);
    photoCard(B, 0.55, 0.25, PED, 0.75);
  },
  githubRooms(B) {
    B.pedestal(2.8, 2.4);
    cloudPart(B, -0.15, -0.85, PED + 2.7);
    for (let i = 0; i < 3; i++) {
      const fl = B.box(0, 0.25, PED + i * 0.55, 1.5, 1.3, 0.55, 'blue');
      windows(fl.left(), 3, 1, 0.18, 0.15, 0.3, 0.25, 0.15, 0, i === 1 ? 1 : -1);
      windows(fl.right(), 2, 1, 0.22, 0.15, 0.32, 0.25, 0.25, 0);
    }
    B.box(0, 0.25, PED + 1.65, 1.62, 1.42, 0.1, 'blue');
    B.box(0.45, 0, PED + 1.75, 0.05, 0.05, 0.6, 'ink');
    B.cutout({ plane: 'L', o: [0.48, 0.0, PED + 2.35], d: 'M0 0H0.45L0.35 0.13L0.45 0.26H0Z', depth: 0.02, tone: 'orange', size: [0.45, 0.26] });
  },
  githubWindow(B) {
    B.pedestal(2.7, 1.7);
    B.box(0, 0.1, PED, 1.0, 0.6, 0.06, 'ink');
    B.box(0, 0.05, PED + 0.06, 0.2, 0.15, 0.3, 'ink');
    const scr = B.box(0, -0.05, PED + 0.33, 2.25, 0.1, 1.5, 'paper');
    const f = scr.left();
    R(f, 0, 0, 2.25, 0.22, 'c-bar');
    Ci(f, 0.12, 0.11, 0.04, 'c-red nost'); Ci(f, 0.24, 0.11, 0.04, 'c-amber nost'); Ci(f, 0.36, 0.11, 0.04, 'c-green nost');
    R(f, 0.52, 0.05, 1.55, 0.12, 'c-paper', 0.06);
    Ln(f, 0.15, 0.38, 0.95, 0.38, 'ln-strong');
    for (let i = 0; i < 3; i++) R(f, 0.15 + i * 0.36, 0.48, 0.3, 0.08, i === 0 ? 'c-orange nost' : 'c-row nost');
    for (let i = 0; i < 4; i++) R(f, 0.15, 0.66 + i * 0.18, 1.3, 0.13, 'c-row nost');
    R(f, 1.58, 0.66, 0.52, 0.66, 'c-row nost');
  },
  githubStarter(B) {
    B.pedestal(2.7, 2.2);
    docPart(B, -0.65, -0.45, 0.62);
    B.box(0.5, -0.45, PED, 0.9, 0.06, 1.15, 'wood');
    const clip = B.box(0.5, -0.41, PED + 0.08, 0.78, 0.03, 0.92, 'paper');
    for (let i = 0; i < 3; i++) Pa(clip.left(), `M0.1 ${0.2 + i * 0.25}l0.1 0.1m0-0.1l-0.1 0.1`, 'ln-del');
    B.box(0.5, -0.39, PED + 1.06, 0.34, 0.07, 0.14, 'steel');
    const cert = B.box(0.05, 0.55, PED, 1.2, 0.06, 0.85, 'paper');
    const f = cert.left();
    R(f, 0.06, 0.06, 1.08, 0.73, 'ln-box');
    Ln(f, 0.2, 0.25, 0.9, 0.25, 'ln-strong');
    textLines(f, 0.2, 0.42, [0.6], 0.1);
    Ci(f, 0.92, 0.6, 0.13, 'c-red');
    Pa(f, 'M0.86 0.7L0.82 0.86L0.9 0.8L0.98 0.86L0.96 0.7', 'c-red');
  },
  githubLock(B) {
    B.pedestal(2.0, 1.8);
    lockPart(B, 0, 0, 1.05);
  },
  githubHotspot(B) {
    B.pedestal(2.2, 2.2);
    const g = B.plane('T', [0, 0, PED + 0.003]);
    Ci(g, 0, 0, 0.9, 'c-beam nost');
    Ci(g, 0, 0, 0.7, 'ln-pulse');
    const m = B.cyl(0, 0, PED, 0.38, 0.28, 'orange');
    Tx(m.top(), 0, 0.12, '1', 0.36, 'tx-strong', 'middle');
    const pin = B.cutout({ plane: 'L', o: [-0.3, 0.02, PED + 1.55], d: 'M0.3 0A0.3 0.3 0 0 1 0.6 0.3Q0.6 0.55 0.3 0.95Q0 0.55 0 0.3A0.3 0.3 0 0 1 0.3 0Z', depth: 0.14, tone: 'red', size: [0.6, 0.95] });
    Ci(pin, 0.3, 0.3, 0.12, 'c-paper nost');
  },
  authGate(B) {
    B.pedestal(2.8, 1.8);
    B.box(-1.0, 0, PED, 0.36, 0.55, 1.85, 'stone');
    const door = B.box(0, -0.02, PED, 1.64, 0.14, 1.6, 'blue');
    const f = door.left();
    R(f, 0.12, 0.12, 0.62, 0.62, 'c-panel'); R(f, 0.9, 0.12, 0.62, 0.62, 'c-panel');
    R(f, 0.12, 0.86, 0.62, 0.62, 'c-panel'); R(f, 0.9, 0.86, 0.62, 0.62, 'c-panel');
    Ci(f, 0.82, 0.85, 0.05, 'c-amber');
    B.box(1.0, 0, PED, 0.36, 0.55, 1.85, 'stone');
    const lintel = B.box(0, 0, PED + 1.85, 2.4, 0.6, 0.2, 'stone');
    R(lintel.left(), 0.75, 0.04, 0.9, 0.12, 'c-paper', 0.03);
  },
  authRing(B) {
    B.pedestal(2.4, 2.2);
    B.cutout({ plane: 'T', o: [-0.1, -0.1, PED + 0.07], d: 'M-0.55 0A0.55 0.55 0 1 0 0.55 0A0.55 0.55 0 1 0 -0.55 0ZM-0.44 0A0.44 0.44 0 1 0 0.44 0A0.44 0.44 0 1 0 -0.44 0Z', depth: 0.17, tone: 'steel', size: [0.6, 0.6], rule: 'evenodd' });
    [[0.35, 0.15, 25, 'yellow'], [-0.15, 0.4, 100, 'blue'], [0.3, -0.45, -40, 'green']].forEach(([x, y, deg, tone]) => {
      B.cutout({ plane: 'T', o: [x, y, PED + 0.05], d: keyPath(), depth: 0.12, tone, size: [1.05, 0.32], rot: `rotate(${deg})`, rule: 'evenodd' });
    });
  },
  authWallet(B) {
    B.pedestal(2.4, 2.0);
    B.box(0, 0.1, PED, 1.75, 1.25, 0.3, 'leather');
    const card = B.box(0.25, -0.38, PED + 0.3, 1.0, 0.75, 0.03, 'blue');
    R(card.top(), 0.1, 0.1, 0.25, 0.18, 'c-amber nost');
    const flap = B.box(0, 0.4, PED + 0.3, 1.75, 0.65, 0.07, 'leather');
    R(flap.top(), 0.08, 0.06, 1.59, 0.53, 'ln-stitch');
    B.box(0, 0.74, PED + 0.18, 0.28, 0.05, 0.2, 'steel');
  },
  authPass(B) {
    B.pedestal(2.0, 1.7);
    B.cutout({ plane: 'L', o: [-0.45, 0.06, PED + 2.25], d: 'M0 0L0.38 0.5H0.52L0.9 0H0.75L0.45 0.4L0.15 0Z', depth: 0.03, tone: 'blue', size: [0.9, 0.5] });
    const card = B.box(0, 0.06, PED + 0.12, 1.3, 0.08, 1.62, 'paper');
    const f = card.left();
    R(f, 0, 0, 1.3, 0.3, 'c-blue');
    Tx(f, 0.65, 0.21, 'PASS', 0.15, 'tx-white', 'middle');
    R(f, 0.12, 0.45, 0.42, 0.48, 'c-sky');
    textLines(f, 0.65, 0.55, [0.5, 0.4, 0.45], 0.16);
    for (let i = 0; i < 9; i++) if ((i * 5) % 3) R(f, 0.14 + (i % 3) * 0.1, 1.1 + Math.floor(i / 3) * 0.1, 0.08, 0.08, 'c-ink nost');
    Ci(f, 0.95, 1.25, 0.2, 'ln-stamp');
    B.box(0, 0.06, PED + 1.72, 0.26, 0.1, 0.12, 'steel');
    B.box(0, 0.3, PED, 0.95, 0.36, 0.14, 'ink');
  },
  authDesk(B) {
    B.pedestal(2.7, 2.3);
    personPart(B, 0, -0.62, 'node', 0.95);
    const counter = B.box(0, 0.3, PED, 2.1, 0.78, 0.88, 'wood');
    const f = counter.left();
    R(f, 0.15, 0.15, 0.85, 0.55, 'c-panel'); R(f, 1.1, 0.15, 0.85, 0.55, 'c-panel');
    R(f, 0.72, 0.28, 0.66, 0.28, 'c-paper', 0.04);
    Tx(f, 1.05, 0.49, 'DESK', 0.17, 'tx-strong', 'middle');
    B.box(0, 0.3, PED + 0.88, 2.25, 0.92, 0.08, 'paper');
    B.cyl(0.62, 0.42, PED + 0.96, 0.18, 0.04, 'steel');
    B.sphere(0.62, 0.42, PED + 0.92, 0.14, 'yellow');
  },
  authPair(B) {
    B.pedestal(2.6, 1.9);
    lockPart(B, -0.55, -0.2, 0.78, 'green');
    B.cutout({ plane: 'T', o: [0.05, 0.45, PED + 0.06], d: keyPath(), depth: 0.06, tone: 'yellow', scale: 1.2, size: [1.05, 0.32], rule: 'evenodd' });
  },
  authBadge(B) {
    B.pedestal(2.0, 1.7);
    const card = B.box(0, 0.05, PED + 0.1, 1.45, 0.08, 1.65, 'paper');
    const f = card.left();
    R(f, 0, 0, 1.45, 0.28, 'c-green');
    for (let r = 0.12; r <= 0.46; r += 0.085) Pa(f, `M${0.72 - r} 0.95A${r} ${r * 1.15} 0 1 1 ${0.72 + r} 0.95`, 'ln-print');
    Ci(f, 1.12, 1.38, 0.17, 'c-green');
    Pa(f, 'M1.04 1.38l0.06 0.06 0.1-0.12', 'ln-white');
    B.box(0, 0.3, PED, 0.95, 0.36, 0.12, 'ink');
  },
  authGuide(B) {
    B.pedestal(2.3, 1.9);
    const top = personPart(B, -0.4, -0.15, 'node', 1.05);
    B.cyl(-0.4, -0.15, top - 0.12, 0.36, 0.04, 'ink');
    B.cyl(-0.4, -0.15, top - 0.08, 0.22, 0.22, 'ink');
    const card = B.box(0.5, 0.35, PED + 0.55, 0.85, 0.06, 0.55, 'paper');
    const f = card.left();
    Tx(f, 0.42, 0.24, 'ABCD-1234', 0.12, 'tx-strong', 'middle');
    for (let i = 0; i < 4; i++) R(f, 0.1 + i * 0.18, 0.33, 0.14, 0.12, 'ln-box');
  },
  mergeJunction(B) {
    B.pedestal(2.9, 2.45);
    for (const offset of [-.24,.24]) {
      B.line3([-1.12,-.76+offset,PED+.1],[.15,offset,PED+.1],'ln-chain');
      B.line3([-1.12,.76+offset,PED+.1],[.15,offset,PED+.1],'ln-chain');
      B.line3([.15,offset,PED+.1],[1.12,offset,PED+.1],'ln-chain');
    }
    B.box(.2,.64,PED,.42,.42,.13,'ink');
    B.line3([.2,.64,PED+.13],[-.1,.72,PED+.75],'ln-chain');
    B.sphere(-.1,.72,PED+.75,.18,'orange');
  },
  slideTrain(B) {
    B.pedestal(2.9, 1.8);
    for (const y of [-.3,.3]) B.box(0,y,PED,2.5,.09,.07,'ink');
    B.box(.4,0,PED+.1,1.25,.9,.24,'blue');
    B.box(.4,0,PED+.34,.1,.1,.9,'wood');
    const flag=B.box(.73,0,PED+.93,.66,.08,.38,'green');
    Tx(flag.left(),.31,.23,'main',.16,'tx-strong','middle');
  },
  twoParentPhoto(B) {
    B.pedestal(2.5,2.1);
    photoCard(B,0,0,PED+.6,.95);
    for (const x of [-.76,.76]) {
      B.line3([x,.3,PED+.08],[x*.48,0,PED+.76],'ln-chain');
      B.cyl(x,.3,PED+.05,.14,.16,'orange');
    }
  },
  ancestorStone(B) {
    B.pedestal(2.2,1.7);
    B.cyl(0,0,PED,.56,.46,'wood');
    photoCard(B,0,0,PED+.48,.64);
  },
  threeWayTable(B) {
    B.pedestal(3.1,2.2);
    B.box(0,0,PED,2.75,1.75,.28,'wood');
    for (const [i,name,tone] of [[-1,'OURS','blue'],[0,'BASE','paper'],[1,'THEIRS','orange']]) {
      const card=B.box(i*.82,0,PED+.29,.75,.09,.76,tone);
      Tx(card.left(),.37,.33,name,.14,'tx-strong','middle');
    }
  },
  conflictSheet(B) {
    B.pedestal(2.2,1.65);
    const left=B.box(-.37,0,PED,.71,.11,1.18,'blue');
    const right=B.box(.38,0,PED,.71,.11,1.18,'orange');
    Tx(left.left(),.34,.4,'<<<<',.16,'tx-strong','middle');
    Tx(right.left(),.35,.77,'>>>>',.16,'tx-strong','middle');
    B.box(0,.07,PED+.52,.3,.1,.54,'red');
  },
  resolveDesk(B) {
    B.pedestal(2.8,1.9);
    B.box(0,0,PED,2.42,1.55,.34,'wood');
    for (const [x,tone] of [[-.68,'blue'],[0,'green'],[.68,'orange']])
      B.box(x,.38,PED+.34,.51,.44,.16,tone);
    photoCard(B,0,-.34,PED+.35,.6);
  },
  abortLever(B) {
    B.pedestal(2.1,1.7);
    B.box(0,0,PED,.92,.89,.24,'ink');
    B.line3([0,0,PED+.24],[-.55,0,PED+1.15],'ln-chain');
    B.sphere(-.55,0,PED+1.15,.28,'red');
  },
  authAddress(B) {
    B.pedestal(2.4, 1.8);
    B.box(-0.78, 0, PED, 0.15, 0.15, 2.0, 'wood');
    B.box(-0.12, 0, PED + 1.86, 1.35, 0.1, 0.1, 'wood');
    B.line3([-0.55, 0, PED + 1.86], [-0.55, 0, PED + 1.58], 'ln-chain');
    B.line3([0.42, 0, PED + 1.86], [0.42, 0, PED + 1.58], 'ln-chain');
    const board = B.box(-0.06, 0, PED + 0.82, 1.3, 0.08, 0.76, 'paper');
    const f = board.left();
    Tx(f, 0.1, 0.28, 'https://', 0.15, 'tx-strong');
    Tx(f, 0.1, 0.56, 'git@github…', 0.13, 'tx');
    Pa(f, 'M1.0 0.2H1.15L1.2 0.25L1.15 0.3H1.0Z', 'c-green');
  },
};

export function drawArt3D(parent, kind, n, x, y, title) {
  const g = el('g', { class: 'git-art i3', transform: `translate(${r2(x)} ${r2(y)})`, role: 'img' }, parent);
  el('title', {}, g).textContent = title;
  const B = makeBuilder(g);
  ART3D[kind](B, n);
  return B.ext;
}


export function drawArtCargo(parent, kind) {
  const group = el('g', { class: 'i3 git-cargo', transform: 'scale(.52)' }, parent);
  const B = makeBuilder(group);
  if (kind === 'photo') {
    photoCard(B, 0, 0, 0, 0.9);
    return;
  }
  if (kind === 'flash') {
    B.cutout({ plane: 'L', o: [-0.5, 0, 0.7], d: 'M0.55 0L0.66 0.39L1.08 0.28L0.8 0.61L1.05 0.89L0.66 0.8L0.53 1.16L0.42 0.81L0.03 0.91L0.28 0.59L0.04 0.29L0.43 0.4Z', depth: 0.12, tone: 'yellow', size: [1.08, 1.16] });
    return;
  }
  const sheet = B.box(0, 0, 0, 1.15, 0.14, 1.35, kind === 'seal' ? 'green' : 'paper');
  const face = sheet.left();
  if (kind === 'seal') Pa(face, 'M0.2 0.61L0.42 0.83L0.93 0.31L0.93 0.49L0.42 1L0.2 0.78Z', 'c-ink');
  else textLines(face, 0.18, 0.32, [0.78, 0.58, 0.72], 0.24, 'ln-strong');
}

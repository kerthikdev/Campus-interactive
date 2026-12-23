// 3D isometric models for OT field equipment, registered on the shared Stage's ART3D table
// at runtime. Nothing in the Git course's art3d.js changes; OT lessons simply gain four
// extra models. Units: 1 world unit = 34 px; objects stand on a pedestal top (z = PED).
import { ART3D } from './renderer/art3d.js';

const NS = 'http://www.w3.org/2000/svg';
const PED = 0.3;
const C30 = Math.cos(Math.PI / 6);
const U = 34;
const r2 = (n) => Math.round(n * 100) / 100;
function el(tag, attrs, parent) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  parent.appendChild(node);
  return node;
}
const dot = (face, x, y, r, cls) => el('circle', { cx: x, cy: y, r, class: `${cls} nost` }, face);
const rect = (face, x, y, w, h, cls) => el('rect', { x, y, width: w, height: h, class: cls }, face);

// Draw a model larger than the builder's default size (line widths stay constant).
const scaled = (k, draw) => (B, n) => {
  B.group('ot-scaled', () => {
    const mark = B.line3([0, 0, 0], [0, 0, 0]);
    const g = mark.parentNode;
    mark.remove();
    draw(B, n);
    g.setAttribute('transform', `scale(${k})`);
  });
  for (const key of ['minX', 'maxX', 'minY', 'maxY']) B.ext[key] *= k;
};

// Water geometry for the glass tank; also used by the player to animate the level.
const TANK = { r: 0.8, h: 1.9, z: PED + 0.06 };
export function drawTankWater(group, level) {
  const { bx, by, span, rx, ry } = group.dataset;
  const ty = Number(by) - (Math.max(0, Math.min(100, level)) / 100) * Number(span);
  const X = Number(bx), Y = Number(by), RX = Number(rx), RY = Number(ry);
  group.querySelector('.ot-water__body').setAttribute('d',
    `M${r2(X - RX)} ${r2(ty)}L${r2(X - RX)} ${r2(Y)}A${r2(RX)} ${r2(RY)} 0 0 0 ${r2(X + RX)} ${r2(Y)}L${r2(X + RX)} ${r2(ty)}Z`);
  const top = group.querySelector('.ot-water__top');
  top.setAttribute('cy', r2(ty));
  group.dataset.level = String(level);
}

// Storage tank: a glass-walled cylinder so learners can see the level change.
ART3D.otTank = scaled(1.3, (B, n) => {
  B.pedestal(2.4, 2.4);
  const shell = B.cyl(0, 0, PED, 0.9, 2.05, 'steel', 'ot-glass');
  // water sits inside the glass
  const [bx, by] = B.P(0, 0, TANK.z);
  const rx = TANK.r * Math.SQRT2 * C30 * U, ry = TANK.r * Math.SQRT2 * 0.5 * U;
  const water = el('g', { class: 'ot-water', 'data-bx': r2(bx), 'data-by': r2(by), 'data-span': r2(TANK.h * U), 'data-rx': r2(rx), 'data-ry': r2(ry) }, shell.g);
  el('path', { class: 'ot-water__body' }, water);
  el('ellipse', { class: 'ot-water__top', cx: r2(bx), rx: r2(rx), ry: r2(ry) }, water);
  drawTankWater(water, Number(n?.level ?? 32));
  // glass highlight and level marks on the front
  const [hx, hy] = B.P(0.15, 0.85, PED + 1.8), [lx, ly] = B.P(0.15, 0.85, PED + 0.35);
  el('line', { x1: r2(hx), y1: r2(hy), x2: r2(lx), y2: r2(ly), class: 'ln-light' }, shell.g);
  for (const k of [0.25, 0.5, 0.75]) B.line3([-0.62, 0.62, PED + 0.06 + k * TANK.h], [-0.45, 0.78, PED + 0.06 + k * TANK.h], 'ln-soft');
  // roof hatch and inlet nozzle
  B.cyl(-0.25, -0.25, PED + 2.05, 0.2, 0.12, 'steel');
  B.box(0.38, -0.3, PED + 2.05, 0.18, 0.18, 0.32, 'steel');
});

// Level transmitter: a housing with a display, mounted on a nozzle.
ART3D.otSensor = scaled(1.4, (B) => {
  B.pedestal(1.75, 1.75);
  B.cyl(0, 0, PED, 0.13, 0.62, 'steel');
  B.box(0, 0, PED + 0.62, 0.62, 0.62, 0.12, 'steel');
  B.cyl(0, 0, PED + 0.74, 0.14, 0.18, 'steel');
  const head = B.cyl(0, 0, PED + 0.92, 0.46, 0.56, 'blue');
  const top = head.top();
  el('circle', { cx: 0, cy: 0, r: 0.3, class: 'c-glass' }, top);
  rect(top, -0.17, -0.05, 0.34, 0.1, 'c-ink nost');
  B.box(0.5, 0, PED + 1.12, 0.22, 0.14, 0.14, 'ink');
});

// PLC: power supply, CPU and I/O cards on a backplate, with status LEDs.
ART3D.otPLC = scaled(1.4, (B) => {
  B.pedestal(2.55, 1.75);
  B.box(0, -0.2, PED, 1.95, 0.16, 1.22, 'steel');
  B.box(0, -0.02, PED + 0.12, 1.85, 0.1, 0.08, 'ink');
  const cards = [['yellow', 'PS'], ['blue', 'CPU'], ['green', 'AI'], ['green', 'AO'], ['orange', 'DI'], ['orange', 'DO']];
  cards.forEach(([tone, name], i) => {
    const x = -0.78 + i * 0.31;
    const card = B.box(x, 0.12, PED + 0.08, 0.28, 0.44, 1.0, tone);
    const face = card.left();
    rect(face, 0.04, 0.06, 0.2, 0.1, 'c-paper');
    for (let k = 0; k < (name === 'CPU' ? 2 : 4); k++) dot(face, 0.08 + (k % 2) * 0.12, 0.27 + Math.floor(k / 2) * 0.1, 0.03, k === 0 ? 'c-green' : k === 3 ? 'c-amber' : 'c-green');
    if (name === 'CPU') rect(face, 0.04, 0.48, 0.2, 0.14, 'c-glass');
    else for (let k = 0; k < 5; k++) rect(face, 0.05, 0.5 + k * 0.08, 0.18, 0.04, 'c-row nost');
  });
});

// Control valve: flanged inline body with a pneumatic actuator on top.
ART3D.otValve = scaled(1.4, (B) => {
  B.pedestal(2.5, 1.7);
  const y = 0, pz = PED + 0.18, ps = 0.34;
  B.box(-0.95, y, pz, 0.5, ps, ps, 'steel');
  B.box(-0.62, y, pz - 0.08, 0.1, 0.5, 0.5, 'steel');
  B.box(-0.44, y, pz, 0.26, ps, ps, 'steel');
  B.box(0, y, PED + 0.08, 0.62, 0.6, 0.56, 'green');
  B.box(0.44, y, pz, 0.26, ps, ps, 'steel');
  B.box(0.62, y, pz - 0.08, 0.1, 0.5, 0.5, 'steel');
  B.box(0.95, y, pz, 0.5, ps, ps, 'steel');
  B.cyl(0, 0, PED + 0.64, 0.07, 0.32, 'steel');
  B.box(0, 0, PED + 0.86, 0.5, 0.5, 0.06, 'steel');
  const act = B.cyl(0, 0, PED + 0.92, 0.5, 0.42, 'green');
  el('circle', { cx: 0, cy: 0, r: 0.12, class: 'c-amber' }, act.top());
  B.box(0, 0, PED + 1.34, 0.16, 0.16, 0.16, 'yellow');
});

// Attacker: a hooded figure at a laptop on a red base, so a threat actor never looks like
// one of the plant's own systems.
ART3D.otAttacker = scaled(1.3, (B) => {
  B.pedestal(2.1, 1.9, 'red');
  B.cyl(0, -0.42, PED, 0.34, 0.78, 'ink');
  B.sphere(0, -0.42, PED + 0.74, 0.3, 'ink');
  B.box(0, 0.08, PED, 1.0, 0.5, 0.42, 'ink');
  B.box(0, 0.12, PED + 0.42, 0.78, 0.4, 0.05, 'steel');
  const screen = B.box(0, -0.1, PED + 0.47, 0.78, 0.05, 0.5, 'ink').left();
  rect(screen, 0.05, 0.05, 0.68, 0.4, 'c-red');
  el('text', { x: 0.12, y: 0.3, 'font-size': 0.2, class: 'tx-white' }, screen).textContent = '>_';
});

// ---- Field devices (Course 2) ----
// A transmitter head on a short neck; shared by the pressure, flow and temperature models.
function txHead(B, x, y, z, tone) {
  B.cyl(x, y, z, 0.12, 0.16, 'steel');
  const head = B.cyl(x, y, z + 0.16, 0.38, 0.46, tone);
  const top = head.top();
  el('circle', { cx: 0, cy: 0, r: 0.24, class: 'c-glass' }, top);
  rect(top, -0.14, -0.04, 0.28, 0.08, 'c-ink nost');
  B.box(x + 0.42, y, z + 0.32, 0.18, 0.12, 0.12, 'ink');
}

// Pressure transmitter: diaphragm seal on a process flange, yellow head.
ART3D.otPressure = scaled(1.4, (B) => {
  B.pedestal(1.75, 1.75);
  B.box(0, 0, PED, 0.7, 0.7, 0.16, 'steel');
  B.cyl(0, 0, PED + 0.16, 0.26, 0.14, 'steel');
  B.cyl(0, 0, PED + 0.3, 0.1, 0.34, 'steel');
  txHead(B, 0, 0, PED + 0.64, 'yellow');
});

// Flow meter: a flanged spool piece in the pipe with the transmitter on top.
ART3D.otFlow = scaled(1.4, (B) => {
  B.pedestal(2.3, 1.6);
  const pz = PED + 0.12, ps = 0.32;
  B.box(-0.85, 0, pz, 0.5, ps, ps, 'steel');
  B.box(-0.55, 0, pz - 0.08, 0.1, 0.48, 0.48, 'steel');
  B.box(0, 0, pz - 0.04, 1.0, 0.44, 0.42, 'blue');
  B.box(0.55, 0, pz - 0.08, 0.1, 0.48, 0.48, 'steel');
  B.box(0.85, 0, pz, 0.5, ps, ps, 'steel');
  txHead(B, 0, 0, PED + 0.5, 'blue');
});

// Temperature transmitter: a long thermowell probe going down into the process.
ART3D.otTemp = scaled(1.4, (B) => {
  B.pedestal(1.75, 1.75);
  B.box(0, 0, PED, 0.62, 0.62, 0.1, 'steel');
  B.cyl(0, 0, PED + 0.1, 0.07, 0.62, 'steel');
  B.box(0, 0, PED + 0.72, 0.3, 0.3, 0.12, 'steel');
  txHead(B, 0, 0, PED + 0.84, 'red');
});

// Level switch: a float switch body with an on/off indicator lamp.
ART3D.otSwitch = scaled(1.4, (B) => {
  B.pedestal(1.75, 1.75);
  B.box(0, 0, PED, 0.5, 0.5, 0.12, 'steel');
  B.cyl(0, 0, PED + 0.12, 0.1, 0.36, 'steel');
  const body = B.box(0, 0, PED + 0.48, 0.66, 0.5, 0.52, 'orange');
  const face = body.left();
  rect(face, 0.08, 0.08, 0.5, 0.14, 'c-paper');
  dot(face, 0.33, 0.36, 0.08, 'c-green');
  B.cyl(0.1, 0, PED + 1.0, 0.07, 0.16, 'red');
});

// Handheld configurator / calibrator: a rugged handset with screen, keypad and clip leads.
ART3D.otHandheld = scaled(1.4, (B) => {
  B.pedestal(1.75, 1.75);
  B.box(0, 0.1, PED, 0.9, 0.62, 0.1, 'ink');
  const set = B.box(0, -0.05, PED + 0.1, 0.72, 0.16, 1.15, 'yellow');
  const face = set.left();
  rect(face, 0.08, 0.08, 0.56, 0.42, 'c-glass');
  rect(face, 0.14, 0.18, 0.3, 0.05, 'c-ink nost');
  rect(face, 0.14, 0.28, 0.4, 0.05, 'c-ink nost');
  for (let k = 0; k < 9; k++) dot(face, 0.2 + (k % 3) * 0.16, 0.62 + Math.floor(k / 3) * 0.15, 0.04, 'c-ink');
  B.line3([0.25, 0.25, PED + 0.1], [0.62, 0.55, PED + 0.02], 'ln-del');
  B.line3([0.05, 0.3, PED + 0.1], [0.42, 0.66, PED + 0.02], 'ln-box');
});

// Variable-frequency drive: a cabinet with a keypad display and vents.
ART3D.otVFD = scaled(1.4, (B) => {
  B.pedestal(1.9, 1.75);
  const cab = B.box(0, 0, PED, 0.95, 0.7, 1.45, 'steel');
  const face = cab.left();
  rect(face, 0.12, 0.12, 0.7, 0.32, 'c-ink nost');
  rect(face, 0.18, 0.18, 0.58, 0.2, 'c-glass');
  dot(face, 0.25, 0.56, 0.06, 'c-green');
  dot(face, 0.45, 0.56, 0.06, 'c-amber');
  dot(face, 0.65, 0.56, 0.06, 'c-red');
  for (let k = 0; k < 5; k++) rect(face, 0.14, 0.8 + k * 0.11, 0.66, 0.04, 'c-row nost');
  const side = cab.right();
  for (let k = 0; k < 4; k++) rect(side, 0.12, 0.3 + k * 0.18, 0.46, 0.05, 'c-row nost');
});

// Pump and motor on a skid: finned motor, coupling guard and a pump casing with nozzles.
ART3D.otMotor = scaled(1.3, (B) => {
  B.pedestal(2.6, 1.7);
  B.box(0, 0, PED, 2.0, 0.8, 0.12, 'steel');
  const motor = B.box(-0.45, 0, PED + 0.12, 0.95, 0.62, 0.62, 'blue');
  const top = motor.top();
  for (let k = 0; k < 6; k++) rect(top, 0.08 + k * 0.14, 0.06, 0.05, 0.5, 'c-row nost');
  B.box(-0.55, 0, PED + 0.74, 0.3, 0.3, 0.18, 'blue');
  B.box(0.18, 0, PED + 0.2, 0.3, 0.4, 0.4, 'yellow');
  B.cyl(0.65, 0, PED + 0.12, 0.34, 0.6, 'steel');
  B.cyl(0.65, 0, PED + 0.72, 0.12, 0.3, 'steel');
  B.box(0.65, 0.42, PED + 0.3, 0.22, 0.3, 0.22, 'steel');
});

// Face content below is written in 0–1 face coordinates; nf() maps it onto the face's real size
// (left face: width w × height h; right face: d × h; top face: w × d).
function nf(box, side) {
  const g = box[side]();
  const W = side === 'right' ? box.d : box.w, H = side === 'top' ? box.d : box.h;
  return {
    rect: (x, y, w, h, cls) => rect(g, x * W, y * H, w * W, h * H, cls),
    dot: (x, y, r, cls) => dot(g, x * W, y * H, r * Math.min(W, H), cls),
    poly: (pts, cls) => el('polyline', { points: pts.map(([x, y]) => `${r2(x * W)},${r2(y * H)}`).join(' '), class: cls }, g),
  };
}

// RTU: an outdoor stainless enclosure with a radio antenna and a small solar panel.
ART3D.otRTU = scaled(1.35, (B) => {
  B.pedestal(2.1, 1.8);
  const cab = B.box(-0.1, 0, PED, 1.05, 0.7, 1.25, 'steel');
  const face = nf(cab, 'left');
  face.rect(0.1, 0.1, 0.8, 0.22, 'c-ink nost');
  face.dot(0.22, 0.21, 0.05, 'c-green');
  face.dot(0.4, 0.21, 0.05, 'c-amber');
  for (let k = 0; k < 4; k++) face.rect(0.12, 0.45 + k * 0.12, 0.76, 0.05, 'c-row nost');
  B.cyl(0.32, 0.18, PED + 1.25, 0.03, 0.9, 'ink');
  B.cyl(0.32, 0.18, PED + 2.0, 0.07, 0.1, 'red');
  const sp = B.box(0.72, -0.1, PED + 0.9, 0.08, 0.7, 0.5, 'blue');
  for (let k = 1; k < 3; k++) nf(sp, 'right').rect(0.05, k * 0.33, 0.9, 0.03, 'c-row nost');
});

// IED: a protection relay mounted on a panel, with display, LEDs and keypad.
ART3D.otIED = scaled(1.4, (B) => {
  B.pedestal(1.9, 1.7);
  B.box(0, 0.18, PED, 1.0, 0.14, 1.4, 'paper');
  const relay = B.box(0, -0.02, PED + 0.3, 0.8, 0.3, 0.85, 'ink');
  const face = nf(relay, 'left');
  face.rect(0.1, 0.08, 0.8, 0.3, 'c-glass');
  for (let k = 0; k < 4; k++) face.dot(0.15, 0.48 + k * 0.12, 0.04, k ? 'c-green' : 'c-red');
  for (let k = 0; k < 6; k++) face.dot(0.45 + (k % 3) * 0.17, 0.55 + Math.floor(k / 3) * 0.17, 0.05, 'c-paper');
});

// Circuit breaker: a switchgear cubicle with an open/closed indicator and a handle.
ART3D.otBreaker = scaled(1.35, (B) => {
  B.pedestal(1.9, 1.8);
  const cub = B.box(0, 0, PED, 0.95, 0.8, 1.45, 'orange');
  const face = nf(cub, 'left');
  face.rect(0.15, 0.1, 0.7, 0.22, 'c-paper');
  face.rect(0.3, 0.42, 0.4, 0.14, 'c-green');
  face.rect(0.45, 0.65, 0.1, 0.25, 'c-ink nost');
  for (let k = 0; k < 3; k++) B.cyl(-0.25 + k * 0.25, 0.1, PED + 1.45, 0.06, 0.32, 'steel');
});

// Operator console: a desk with two angled screens showing a process mimic.
ART3D.otConsole = scaled(1.3, (B) => {
  B.pedestal(2.4, 1.8);
  B.box(0, 0.15, PED, 1.9, 0.9, 0.55, 'steel');
  for (const x of [-0.48, 0.48]) {
    const s = B.box(x, 0.3, PED + 0.55, 0.88, 0.1, 0.62, 'ink');
    const f = nf(s, 'left');
    f.rect(0.06, 0.08, 0.88, 0.84, 'c-glass');
    f.rect(0.14, 0.5, 0.25, 0.3, 'c-paper');
    f.rect(0.5, 0.25, 0.08, 0.55, 'c-green');
    f.dot(0.78, 0.25, 0.06, x < 0 ? 'c-red' : 'c-amber');
  }
});

// Server rack: SCADA master / historian servers stacked in a cabinet.
ART3D.otRack = scaled(1.3, (B) => {
  B.pedestal(1.8, 1.8);
  const rack = B.box(0, 0, PED, 0.85, 0.85, 1.75, 'ink');
  const face = nf(rack, 'left');
  for (let k = 0; k < 6; k++) {
    face.rect(0.08, 0.06 + k * 0.15, 0.84, 0.11, 'c-row nost');
    face.dot(0.82, 0.115 + k * 0.15, 0.03, k === 2 ? 'c-amber' : 'c-green');
  }
});

// ---- IT / Level-3 equipment, so no device falls back to a flat tile ----

// Engineering workstation: desk, tower PC and a monitor showing code.
ART3D.otEWS = scaled(1.3, (B) => {
  B.pedestal(2.3, 1.8);
  B.box(0, 0.1, PED, 1.9, 0.95, 0.5, 'paper');
  const mon = B.box(-0.15, 0.3, PED + 0.5, 1.05, 0.1, 0.72, 'ink');
  const f = nf(mon, 'left');
  f.rect(0.05, 0.07, 0.9, 0.86, 'c-glass');
  for (let k = 0; k < 4; k++) f.rect(0.12 + (k % 2) * 0.1, 0.18 + k * 0.17, 0.4 + (k % 3) * 0.12, 0.08, k === 2 ? 'c-red' : 'c-ink nost');
  B.box(-0.15, 0.3, PED + 0.5, 0.15, 0.15, 0.05, 'ink');
  B.box(-0.2, -0.28, PED + 0.5, 0.8, 0.28, 0.04, 'steel');
  const tower = B.box(0.68, 0.05, PED + 0.5, 0.3, 0.7, 0.85, 'steel');
  nf(tower, 'left').dot(0.5, 0.15, 0.08, 'c-green');
  for (let k = 0; k < 3; k++) nf(tower, 'left').rect(0.2, 0.35 + k * 0.15, 0.6, 0.05, 'c-row nost');
});

// Server: a light 2-unit stack of rack servers with drive bays.
ART3D.otServer = scaled(1.3, (B) => {
  B.pedestal(1.9, 1.8);
  for (let k = 0; k < 3; k++) {
    const u = B.box(0, 0, PED + k * 0.42, 1.0, 0.85, 0.4, 'steel');
    const f = nf(u, 'left');
    for (let d = 0; d < 4; d++) f.rect(0.06 + d * 0.16, 0.25, 0.12, 0.5, 'c-row nost');
    f.dot(0.82, 0.5, 0.06, k === 1 ? 'c-amber' : 'c-green');
  }
});

// Historian: a server with a stack of database disks beside it.
ART3D.otHistorian = scaled(1.3, (B) => {
  B.pedestal(2.1, 1.8);
  const s = B.box(-0.38, 0, PED, 0.75, 0.8, 1.25, 'steel');
  for (let k = 0; k < 5; k++) nf(s, 'left').rect(0.1, 0.08 + k * 0.18, 0.8, 0.1, 'c-row nost');
  for (let k = 0; k < 3; k++) B.cyl(0.55, 0, PED + k * 0.36, 0.38, 0.3, 'blue');
  B.cyl(0.55, 0, PED + 1.08, 0.38, 0.06, 'paper');
});

// Domain controller: a server with a large key emblem (identity).
ART3D.otDomain = scaled(1.3, (B) => {
  B.pedestal(1.9, 1.8);
  const s = B.box(0, 0, PED, 0.95, 0.85, 1.3, 'red');
  const f = nf(s, 'left');
  f.rect(0.1, 0.08, 0.8, 0.12, 'c-paper');
  f.dot(0.38, 0.5, 0.13, 'c-amber');
  f.dot(0.38, 0.5, 0.05, 'c-ink');
  f.rect(0.48, 0.47, 0.36, 0.07, 'c-amber');
  f.rect(0.72, 0.53, 0.05, 0.1, 'c-amber');
  f.rect(0.8, 0.53, 0.05, 0.08, 'c-amber');
  for (let k = 0; k < 2; k++) f.rect(0.1, 0.75 + k * 0.1, 0.8, 0.05, 'c-row nost');
});

// File server / NAS: a box with a row of hot-swap drives.
ART3D.otNAS = scaled(1.3, (B) => {
  B.pedestal(1.9, 1.8);
  const s = B.box(0, 0, PED, 1.05, 0.85, 0.95, 'yellow');
  const f = nf(s, 'left');
  for (let d = 0; d < 4; d++) {
    f.rect(0.07 + d * 0.22, 0.12, 0.18, 0.62, 'c-ink nost');
    f.dot(0.16 + d * 0.22, 0.85, 0.045, d === 3 ? 'c-amber' : 'c-green');
  }
  B.box(0, 0, PED + 0.95, 0.7, 0.55, 0.12, 'paper');
});

// Gateway / router / jump host: a flat appliance with antennas and ports.
ART3D.otGateway = scaled(1.35, (B) => {
  B.pedestal(1.9, 1.7);
  const s = B.box(0, 0, PED, 1.2, 0.8, 0.42, 'orange');
  const f = nf(s, 'left');
  for (let p = 0; p < 5; p++) f.rect(0.08 + p * 0.17, 0.35, 0.12, 0.35, 'c-ink nost');
  for (const x of [-0.4, 0.4]) {
    B.cyl(x, 0.25, PED + 0.42, 0.04, 0.6, 'ink');
    B.cyl(x, 0.25, PED + 1.0, 0.07, 0.08, 'ink');
  }
});

// Firewall: an appliance with a brick-wall face.
ART3D.otFirewall = scaled(1.35, (B) => {
  B.pedestal(1.9, 1.7);
  const s = B.box(0, 0, PED, 1.2, 0.7, 0.95, 'red');
  const f = nf(s, 'left');
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) f.rect(0.05 + c * 0.31 + (r % 2) * 0.15 - (r % 2 && c === 2 ? 0.15 : 0), 0.06 + r * 0.23, r % 2 && c === 2 ? 0.14 : 0.27, 0.19, 'c-paper');
  const t = nf(s, 'top');
  for (let p = 0; p < 4; p++) t.rect(0.12 + p * 0.2, 0.4, 0.1, 0.2, 'c-ink nost');
});

// OT network monitor (IDS): a sensor appliance with a live waveform screen.
ART3D.otIDS = scaled(1.35, (B) => {
  B.pedestal(1.9, 1.7);
  const s = B.box(0, 0, PED, 1.1, 0.75, 0.7, 'green');
  const f = nf(s, 'left');
  f.rect(0.08, 0.12, 0.6, 0.6, 'c-ink nost');
  f.poly([[0.12, 0.42], [0.24, 0.42], [0.3, 0.22], [0.38, 0.62], [0.46, 0.32], [0.52, 0.42], [0.64, 0.42]], 'ot-ids-wave nost');
  f.dot(0.82, 0.3, 0.06, 'c-green');
  f.dot(0.82, 0.55, 0.06, 'c-amber');
  B.line3([0.3, -0.38, PED + 0.2], [0.75, -0.75, PED + 0.02], 'ln-box');
});

// Log server / SIEM: a server with a dashboard screen of stacked log lines and a bar chart.
ART3D.otSIEM = scaled(1.3, (B) => {
  B.pedestal(2.1, 1.8);
  const s = B.box(0.45, 0, PED, 0.6, 0.75, 1.1, 'steel');
  for (let k = 0; k < 4; k++) nf(s, 'left').rect(0.12, 0.1 + k * 0.22, 0.76, 0.12, 'c-row nost');
  const m = B.box(-0.45, 0.2, PED, 0.95, 0.12, 1.0, 'ink');
  const f = nf(m, 'left');
  f.rect(0.06, 0.06, 0.88, 0.88, 'c-glass');
  for (let k = 0; k < 4; k++) f.rect(0.12, 0.14 + k * 0.12, 0.5 - (k % 2) * 0.15, 0.06, k === 1 ? 'c-red' : 'c-ink nost');
  for (let k = 0; k < 4; k++) f.rect(0.14 + k * 0.18, 0.86 - (0.12 + k * 0.06), 0.12, 0.12 + k * 0.06, 'c-green');
});

// Project file: a binder with labelled pages.
ART3D.otFile = scaled(1.35, (B) => {
  B.pedestal(1.75, 1.6);
  B.box(0.05, 0.05, PED, 0.9, 0.65, 0.12, 'paper');
  B.box(0, 0, PED + 0.12, 0.9, 0.65, 0.12, 'paper');
  const bind = B.box(-0.05, -0.05, PED + 0.24, 0.9, 0.65, 0.16, 'blue');
  const t = nf(bind, 'top');
  t.rect(0.15, 0.2, 0.7, 0.2, 'c-paper');
  t.rect(0.15, 0.55, 0.5, 0.1, 'c-paper');
});

// USB stick: a small drive with a metal plug.
ART3D.otUSB = scaled(1.4, (B) => {
  B.pedestal(1.6, 1.5);
  const body = B.box(0.1, 0, PED, 0.95, 0.4, 0.22, 'red');
  nf(body, 'top').rect(0.15, 0.3, 0.4, 0.4, 'c-paper');
  B.box(-0.55, 0, PED + 0.04, 0.35, 0.28, 0.14, 'steel');
});

// Firmware: a chip with pins.
ART3D.otChip = scaled(1.35, (B) => {
  B.pedestal(1.7, 1.7);
  const c = B.box(0, 0, PED + 0.05, 0.95, 0.95, 0.18, 'ink');
  nf(c, 'top').rect(0.3, 0.3, 0.4, 0.4, 'c-amber');
  for (let k = 0; k < 4; k++) {
    B.box(-0.55, -0.33 + k * 0.22, PED, 0.15, 0.08, 0.1, 'steel');
    B.box(0.55, -0.33 + k * 0.22, PED, 0.15, 0.08, 0.1, 'steel');
    B.box(-0.33 + k * 0.22, -0.55, PED, 0.08, 0.15, 0.1, 'steel');
  }
});

// Cloud platform: rounded cloud puffs on a server base.
ART3D.otCloud = scaled(1.3, (B) => {
  B.pedestal(2.0, 1.8);
  B.box(0, 0, PED, 1.2, 0.8, 0.3, 'steel');
  B.cyl(-0.35, 0, PED + 0.3, 0.38, 0.45, 'paper');
  B.cyl(0.35, 0, PED + 0.3, 0.38, 0.4, 'paper');
  B.cyl(0, 0.05, PED + 0.45, 0.45, 0.5, 'paper');
});

// Network switch: a rack switch with a row of ports and link LEDs.
ART3D.otNetSwitch = scaled(1.35, (B) => {
  B.pedestal(1.9, 1.7);
  const s = B.box(0, 0, PED, 1.3, 0.75, 0.3, 'blue');
  const f = nf(s, 'left');
  for (let p = 0; p < 8; p++) {
    f.rect(0.05 + p * 0.115, 0.3, 0.09, 0.45, 'c-ink nost');
  }
  const t = nf(s, 'top');
  for (let p = 0; p < 8; p++) t.dot(0.1 + p * 0.11, 0.2, 0.025, p % 3 ? 'c-green' : 'c-amber');
});

// Person (vendor, contractor, engineer): a simple standing figure with a badge.
ART3D.otPerson = scaled(1.35, (B) => {
  B.pedestal(1.6, 1.6);
  B.cyl(0, 0, PED, 0.3, 0.75, 'blue');
  B.cyl(0, 0, PED + 0.75, 0.2, 0.32, 'paper');
  B.cyl(0, 0, PED + 1.05, 0.14, 0.04, 'ink');
});

// ---- Industrial networks & media ----

// Radio mast: a thin lattice tower with a yagi antenna and a radio box at its foot.
ART3D.otMast = scaled(1.3, (B) => {
  B.pedestal(1.9, 1.8);
  const rb = B.box(0.45, 0.3, PED, 0.5, 0.4, 0.45, 'steel');
  nf(rb, 'left').dot(0.3, 0.35, 0.1, 'c-green');
  for (const [x, y] of [[-0.25, -0.2], [0.05, -0.2], [-0.1, 0.05]]) B.line3([x, y, PED], [-0.1, -0.12, PED + 1.9], 'ln-strong');
  for (const z of [0.4, 0.8, 1.2, 1.6]) B.line3([-0.25 + z * 0.08, -0.2, PED + z], [0.05 - z * 0.08, -0.2, PED + z], 'ln');
  B.box(-0.1, -0.12, PED + 1.55, 0.06, 0.6, 0.05, 'ink');
  for (const y of [-0.35, -0.2, -0.05, 0.1]) B.line3([-0.25, y, PED + 1.58], [0.05, y, PED + 1.58], 'ln-strong');
});

// Satellite terminal: a dish on a short post with a modem box.
ART3D.otDish = scaled(1.3, (B) => {
  B.pedestal(1.9, 1.8);
  const m = B.box(0.45, 0.3, PED, 0.5, 0.45, 0.35, 'steel');
  nf(m, 'left').dot(0.3, 0.4, 0.1, 'c-amber');
  B.cyl(-0.15, -0.05, PED, 0.06, 0.75, 'ink');
  B.cyl(-0.15, -0.05, PED + 0.75, 0.55, 0.1, 'paper');
  B.cyl(-0.15, -0.05, PED + 0.85, 0.3, 0.05, 'steel');
  B.line3([-0.15, -0.05, PED + 0.9], [-0.15, -0.05, PED + 1.35], 'ln-strong');
  B.cyl(-0.15, -0.05, PED + 1.35, 0.07, 0.08, 'ink');
});

// Wireless instrument: a field transmitter with a stub antenna.
ART3D.otWInst = scaled(1.35, (B) => {
  B.pedestal(1.7, 1.6);
  B.cyl(0, 0.1, PED, 0.1, 0.35, 'steel');
  const h = B.box(0, 0, PED + 0.35, 0.65, 0.5, 0.5, 'yellow');
  const f = nf(h, 'left');
  f.rect(0.15, 0.2, 0.7, 0.45, 'c-glass');
  f.rect(0.25, 0.35, 0.4, 0.12, 'c-ink nost');
  B.cyl(0.2, -0.1, PED + 0.85, 0.05, 0.5, 'ink');
  B.cyl(0.2, -0.1, PED + 1.35, 0.08, 0.06, 'ink');
});

// Wireless gateway / access point: a DIN box with two tall antennas.
ART3D.otWGate = scaled(1.35, (B) => {
  B.pedestal(1.8, 1.7);
  const s = B.box(0, 0, PED, 0.9, 0.6, 0.7, 'paper');
  const f = nf(s, 'left');
  f.rect(0.1, 0.15, 0.5, 0.25, 'c-ink nost');
  for (let k = 0; k < 3; k++) f.dot(0.72, 0.2 + k * 0.22, 0.06, k ? 'c-green' : 'c-amber');
  for (const x of [-0.3, 0.3]) {
    B.cyl(x, 0.15, PED + 0.7, 0.04, 0.75, 'ink');
    B.cyl(x, 0.15, PED + 1.45, 0.07, 0.07, 'ink');
  }
});

// Serial device server: a small DIN-rail box with screw terminals and one RJ45.
ART3D.otSerial = scaled(1.35, (B) => {
  B.pedestal(1.7, 1.6);
  B.box(0, 0.3, PED, 1.2, 0.1, 0.08, 'steel');
  const s = B.box(0, 0, PED + 0.05, 0.7, 0.55, 0.75, 'steel');
  const f = nf(s, 'left');
  for (let k = 0; k < 4; k++) f.rect(0.1 + k * 0.2, 0.08, 0.15, 0.15, 'c-paper');
  f.rect(0.25, 0.45, 0.5, 0.18, 'c-ink nost');
  f.dot(0.2, 0.82, 0.06, 'c-green');
  f.dot(0.4, 0.82, 0.06, 'c-amber');
  nf(s, 'right').rect(0.2, 0.55, 0.5, 0.25, 'c-ink nost');
});

// Fibre patch panel / media converter: a shallow tray with SC ports and a fibre spool.
ART3D.otFibre = scaled(1.35, (B) => {
  B.pedestal(1.9, 1.7);
  const s = B.box(0, 0.1, PED, 1.3, 0.6, 0.3, 'steel');
  const f = nf(s, 'left');
  for (let p = 0; p < 6; p++) f.rect(0.06 + p * 0.155, 0.25, 0.1, 0.5, p % 2 ? 'c-amber' : 'c-green');
  B.cyl(0.2, -0.25, PED + 0.3, 0.32, 0.12, 'orange');
  B.cyl(0.2, -0.25, PED + 0.42, 0.14, 0.02, 'paper');
});

// Network drawing: an unrolled sheet showing a little topology.
ART3D.otDrawing = scaled(1.35, (B) => {
  B.pedestal(1.9, 1.7);
  const p = B.box(0, 0, PED + 0.02, 1.35, 0.95, 0.04, 'paper');
  const t = nf(p, 'top');
  t.rect(0.08, 0.1, 0.2, 0.18, 'c-row nost');
  t.rect(0.4, 0.1, 0.2, 0.18, 'c-row nost');
  t.rect(0.72, 0.1, 0.2, 0.18, 'c-red');
  t.poly([[0.18, 0.28], [0.18, 0.5], [0.82, 0.5], [0.82, 0.28]], 'ot-ids-wave nost');
  t.poly([[0.5, 0.28], [0.5, 0.72]], 'ot-ids-wave nost');
  t.rect(0.4, 0.72, 0.2, 0.16, 'c-amber');
  t.rect(0.72, 0.78, 0.22, 0.14, 'c-ink nost');
  B.cyl(-0.7, -0.15, PED + 0.02, 0.09, 0.95, 'blue');
});

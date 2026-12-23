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

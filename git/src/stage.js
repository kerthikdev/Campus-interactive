// The diagram stage: an isometric SVG scene that a lesson step describes as data.
//
// World coordinates (x, y) sit on the ground plane; z goes up. iso() projects them to
// screen space. Each step says which nodes are visible, which edges connect them,
// which packets ("flows") travel along which paths, plus per-node stats and badges.
// The camera tweens its viewBox to fit whatever is visible.
import { PATHS } from './icons.js';
import { ART3D, drawArt3D, drawArtCargo } from './art3d.js';

const NS = 'http://www.w3.org/2000/svg';
const U = 34; // pixels per world unit
const C30 = Math.cos(Math.PI / 6);
const CHAR_W = 8.2; // JetBrains Mono at 13.5px — monospace makes pill widths predictable

export const iso = (x, y, z = 0) => [(x - y) * C30 * U, (x + y) * 0.5 * U - z * U];

// Default look of each node kind: icon, footprint size and height (world units).
// Parts are local to an isometric ground point. Each silhouette is drawn in SVG.
export const GIT_ART = {
  authGate:['GitHub entrance','server',[['side','M-72-58 58-88v81L-72 23Z'],['paper','M-54-46 39-67v59L-54 13Z'],['line','M-7-57V2m-18-22 11-3m14-4 11-3']]],
  authRing:['Connection keyring','cache',[['paper','M-60-64a30 23 0 1 1 60 0 30 23 0 1 1-60 0Z'],['top','M-39-45-16-53 19-13 8 1-2-7-11 2Z'],['line','M-49-64a18 12 0 1 1 36 0 18 12 0 1 1-36 0Z']]],
  authWallet:['Credential wallet','lb',[['side','M-66-67 54-87v61L-66 0Z'],['paper','M-58-60 63-81v53L-58-3Z'],['top','M10-48 68-62v24L10-24Z'],['line','M29-39l12-3']]],
  authPass:['Scoped identity pass','lb',[['side','M-65-59 61-89v61L-65 5Z'],['paper','M-59-53 53-80v45L-59-11Z'],['line','M-43-41l53-12m-53 25 70-16m10-22v14']]],
  authDesk:['HTTPS reception','dns',[['side','M-75-36 61-64v46L-75 12Z'],['top','M-75-36-21-66 84-79 61-64Z'],['line','M-54-23 40-43v19L-54-5Z']]],
  authPair:['Public and private files','server',[['paper','M-66-46v-46l56-13v46Z M12-36v-46l55-13v46Z'],['top','M-49-63v-15l21-5v15Z'],['line','M24-66l24-5m-10 2v13m-71 2 11-3']]],
  authBadge:['Host identity badge','dns',[['side','M-48-64 47-86v70L-48 6Z'],['paper','M-36-54 35-71v43L-36-11Z'],['line','M-23-44l43-10m-43 21 33-8m-28-32 39-9']]],
  authGuide:['CLI concierge','cache',[['paper','M-52-27a52 45 0 0 1 104 0Z M-28-79a28 23 0 1 1 56 0 28 23 0 1 1-56 0Z'],['top','M-60-22 54-46v28L-60 6Z'],['line','M-28-23-11-27l-9 10m17-2 24-5']]],
  authAddress:['Remote address sign','lb',[['side','M-75-67 69-94v51L-75-14Z'],['top','M-67-59 61-85v35L-67-23Z'],['line','M-43-42l75-15m-13-3 13 3-11 9M-30-23V8m66-43v27']]],

  githubRooms: ['Cloud repository rooms','server',[['paper','M-79-18a26 22 0 0 1 15-40 33 26 0 0 1 58-14 34 27 0 0 1 55 7 27 25 0 1 1 19 47Z'],['side','M-48-48 25-68l30 17v55L-18 24-48 7Z'],['top','M-48-48 25-68l30 17-73 20Z'],['line','M-9-22l25-7v19l-25 7Zm33-9 25-7v19l-25 7Z']]],
  githubWindow: ['Simplified GitHub view','dns',[['side','M-75-55 68-84V1L-75 26Z'],['paper','M-75-62 68-91V-6L-75 19Z'],['top','M-75-62 68-91v17L-75-45Z'],['line','M-62-32 53-56m-115 40 82-17m-82 34 94-20']]],
  githubStarter: ['Starter file kit','lb',[['side','M-65-31 0-3l62-27v27L0 23-65-4Z'],['paper','M-57-42v-41l34 11v44ZM-19-48v-46l35 13v42ZM21-61v-47l35 8v44Z'],['line','M-50-68l20 6m17-9 22 7m19-22 21 5']]],
  githubLock: ['Private repository lock','cache',[['paper','M-33-49v-25a33 28 0 0 1 66 0v25h-13v-25a20 16 0 0 0-40 0v25Z'],['top','M-50-55 48-75v74L-50 19Z'],['line','M0-43v27m-8-24a8 7 0 1 1 16 0 8 7 0 1 1-16 0Z']]],
  githubHotspot: ['Tour spotlight','lb',[['side','M-50-13 2-35 54-12 2 12Z'],['paper','M-45-66a45 29 0 1 1 90 0 45 29 0 1 1-90 0Z'],['line','M0-87v42m-25-21h50M0-37v23']]],

  undoMap: ['Undo map','server',[['paper','M-75-67 72-95v81L-75 14Z'],['line','M-54-36l39-8 30-28m-30 28 35 13m-35-13 36 3'],['top','M-58-44l17-3v16l-17 3ZM25-81l22-4v15l-22 4Zm4 44 23-4v15l-23 4Z']]],
  undoEraser: ['Eraser','lb',[['side','M-65-49 25-81 65-51v24L-24 8-65-24Z'],['top','M-65-49 25-81 65-51-24-17Z'],['paper','M-28-62 3-73 43-42 12-31Z'],['line','M-24-17v25']]],
  undoGauge: ['Risk gauge','lb',[['side','M-57 3v-35a57 46 0 0 1 114 0v35Z'],['paper','M-44-18a44 38 0 1 1 88 0Z'],['line','M0-25l25-30m-53 13 6-6m22-12v-8m29 26-6-6']]],
  undoHand: ['Lift an edit','dns',[['paper','M-56-29-74-49l14-17 22 14 1-42 13-7 8 40 10-49 13 3v42l11-29 12 4-2 34 13-21 12 6-11 40-40 24Z'],['side','M-56-29 2-7 42-31v17L2 10-56-11Z'],['line','M-36-54l16 18 17 4']]],
  undoDial: ['Rewind dial','server',[['side','M-58-44a58 30 0 1 1 116 0v25a58 30 0 1 1-116 0Z'],['top','M-58-49a58 31 0 1 1 116 0 58 31 0 1 1-116 0Z'],['line','M-41-52l10 3m30-23v9m40 12-9 4M0-43l0-19']]],
  undoMirror: ['Mirror photo','dns',[['paper','M-65-72-4-88v75L-65 1ZM7-88 68-72V1L7-13Z'],['top','M-59-64-10-77v48L-59-16ZM13-77 62-64v48L13-29Z'],['line','M-45-44l21-5m-11-6v16m62-10 21 5']]],
  undoTrail: ['Reflog footprints','cache',[['side','M-74-28 36-70 76-43-34 2Z'],['paper','M-51-44a13 8 0 1 0 26 0 13 8 0 1 0-26 0ZM-18-29a13 8 0 1 0 26 0 13 8 0 1 0-26 0ZM15-53a13 8 0 1 0 26 0 13 8 0 1 0-26 0Z'],['line','M-51-36l6 6m27 9 6 6m27-30 6 6']]],
  undoShared: ['Sam with a copy','cache',[['paper','M-63-48a22 20 0 0 1 44 0l5 41h-56Z M-64-75a21 20 0 1 1 42 0 21 20 0 1 1-42 0Z'],['top','M-12-65 58-84v61L-12-4Z'],['line','M1-51l43-11v28L1-22Z']]],

  historyRail: ['History rail','server', [['side','M-68-20 48-43 70-28-47-3Z'],['line','M-55-20 56-42M-22-24Q4-72 57-48'],['paper','M-47-23v-37l30-6v37ZM4-35v-37l30-6v37Z']]],
  historyFunnel: ['Filter funnel','lb', [['side','M-56-72 54-72 14-36v19L-9-10v-25Z'],['top','M-56-72 0-96 54-72 0-48Z'],['line','M-37-72 0-86 36-72 0-58Z']]],
  openPhoto: ['Opened photo','server', [['side','M-75-69 0-55 73-91v73L0 13-75-4Z'],['paper','M-75-75 0-59v66L-75-9ZM0-59 73-97v74L0 7Z'],['line','M-62-57l47 10m-47 8 43 9M15-55l43-21m-43 38 36-17m-36 34 40-19']]],
  lightTable: ['Light table','dns', [['side','M-92-41 9-86 92-46v16L-10 16-92-25Z'],['top','M-92-41 9-86 92-46-10 0Z'],['paper','M-70-42-18-65 9-51-43-27ZM-17-23 35-48 65-33 11-9Z'],['line','M-21-53-6-46m21 14 19 9']]],
  nameStickers: ['Line attribution','lb', [['paper','M-56-73 58-99v82L-56 9Z'],['line','M-34-54 46-72M-34-33 46-51M-34-12 46-30'],['top','M-52-62l33-7v12l-33 7Zm0 22 33-7v12l-33 7Zm0 22 33-7v12l-33 7Z']]],
  caseBoard: ['Case board','cache', [['side','M-69-77 66-107v78L-69 3Z'],['paper','M-61-70 58-97v60L-61-9Z'],['top','M-49-56l25-6v30l-25 6Zm37-9 25-6v30l-25 6Zm37-9 25-6v30l-25 6Z']]],

  lamp: ['Status lamp', 'dns', [['side','M-37-8 0-25 38-7 0 10Z'], ['line','M0-17V-65l22-24'], ['top','M4-66 17-97 47-78 62-54Z'], ['paper','M-15 2 20-48 65-48 48 2Z']]],
  scissors: ['Staging scissors', 'lb', [['side','M-17-38 53-85 15-38 53-22-7-25Z'], ['paper','M-17-38a15 11 0 1 0 0 22 15 11 0 1 0 0-22Z'], ['paper','M-28-62a15 11 0 1 0 0 22 15 11 0 1 0 0-22Z']]],
  sheet: ['Patch sheet', 'server', [['paper','M-48-78 46-99v81L-48 3Z'], ['top','M-40-57 36-74v12L-40-45Z'], ['line','m-38-58 56-13m-56 30 43-10m-43 28 58-14']]],
  glasses: ['Comparison glasses', 'server', [['line','M-57-50-74-73M-8-61 12-65M57-76 70-94'], ['top','M-61-64-11-76l-4 31-44 10Z'], ['top','M10-78 60-89l-4 31-44 10Z'], ['line','m-46-52 17-4m-9-5v12m64-12 16-4']]],
  caption: ['Commit caption card', 'lb', [['side','M-58-60 56-85v53L-58-6Z'], ['paper','M-58-65 56-90v53L-58-11Z'], ['line','m-44-52 61-13m-61 31 81-17'], ['top','M37-70 44-79l27 33-8 8Z']]],
  ignore: ['Do-not-pack clipboard', 'dns', [['side','M-47-76 46-96v81L-47 5Z'], ['paper','M-43-70 41-88v67L-43-3Z'], ['top','M-22-86 18-95v15L-22-71Z'], ['line','m-33-50 60-13m-60 28 45-10m-45 25 55-12']]],
  junk: ['Generated files', 'lb', [['side','M-47-55 5-30 53-54v45L5 15-47-10Z'], ['top','M-47-55 1-80 53-54 5-30Z'], ['paper','M-51-71 4-96 54-74-1-49Z'], ['line','M-46-35 5-10 53-34m-99 12L5 3l48-24']]],
  desk: ['Workbench', 'dns', [
    ['side','M-60-32v47l7 4v-43 M56-31v46l7-4v-50 M-17-4v34l7 4V-3'],
    ['side','M-64-34L-13-7 65-46v9L-13 2-64-25Z'],
    ['top','M-64-34 14-73 65-46-13-7Z'],
    ['paper','M-31-37 8-57 30-46-10-26Z'], ['line','m-15-39 25-13m-17 17 25-13'],
  ]],
  tray: ['Open staging tray', 'server', [
    ['side','M-58-53-17-26 60-64v36L-17 11-58-16Z'],
    ['top','M-58-53 18-91 60-64-17-26Z'],
    ['deep','M-43-53 18-83 46-65-17-34Z'],
    ['paper','M-27-49 12-68 32-55-8-36Z'],
    ['side','M-58-53-17-26 60-64v15L-17-10-58-36Z'],
  ]],
  vault: ['History filing cabinet', 'cache', [
    ['top','M-44-85 10-112 52-91-2-64Z'],
    ['deep','M-44-85-2-64v78L-44-7Z'],
    ['side','M-2-64 52-91v78L-2 14Z'],
    ['line','m2-37 46-23M2-13l46-23m-31-8 15-8m-15 32 15-8m-15 32 15-8'],
  ]],
  album: ['Photo album', 'cache', [
    ['deep','M-61-43-9-11 64-42v13L-9 4-61-29Z'],
    ['top','M-61-43-9-11 64-42 14-74Z'],
    ['paper','M-56-46-9-17 59-46 14-74Z'],
    ['side','M-9-17V-55L14-74 59-46Z'],
    ['paper','M-43-46-22-55-4-44-25-35Z M10-55 30-64 49-53 28-44Z'],
    ['line','m-9-17 0 9'],
  ]],
  camera: ['Camera', 'lb', [
    ['top','M-52-70-10-92 55-70 12-48Z'],
    ['side','M-52-70 12-48v54L-52-16Z'],
    ['deep','M12-48 55-70v54L12 6Z'],
    ['paper','M-34-66-24-70-12-66-23-61Z'],
    ['lens','M-26-49C-48-54-42-23-25-17S-7-43-26-49Z'],
    ['top','M-26-42C-37-45-37-28-25-24S-15-38-26-42Z'],
  ]],
  photo: ['Save point photo', 'cache', [
    ['side','M-38-72 37-89v76L-38 4Z'],
    ['paper','M-38-77 37-94v76L-38-1Z'],
    ['top','M-30-71 29-84v43L-30-28Z'],
    ['paper','M-22-64-4-68v24l-18 4Zm25-5 18-4v24l-18 4Z'],
    ['line','m-25-15 44-10'],
  ]],
  timeline: ['History rail', 'cache', [
    ['side','M-103-24-87-13 105-13v9H-87l-16-11Z'], ['top','M-103-24H89l16 11H-87Z'],
    ['line','M-73-24v11m48-11v11m48-11v11m48-11v11'],
  ]],
  doc: ['Paper file', 'server', [
    ['side','M-38-65 15-77 40-60v48L-38 4Z'],
    ['paper','M-38-70 15-82 40-65v48L-38-1Z'],
    ['top','M15-82v24l25-7Z'], ['line','m-25-53 29-6m-29 16 47-10m-47 20 40-9'],
  ]],
  person: ['Teammate', 'lb', [
    ['side','M-22-56Q0-73 22-56l9 34L0-9-31-22Z'],
    ['paper','M-19-83Q-18-103 2-102 24-100 21-78 14-60-2-63-19-65-19-83Z'],
    ['deep','M-19-84q-9-19 15-21 25-4 27 17L4-93Q-6-81-19-84Z'],
    ['line','M-7-79h1m14-2h1m-11 9q5 3 9-2m-15 33 17-6'],
  ]],
  cloud: ['Hosted Git repository', 'server', [
    ['side','M-52-14Q-72-23-62-44L-45-61Q-47-91-15-94L1-102Q29-107 39-77 66-78 66-54L50-27Z'],
    ['top','M-56-17Q-77-25-65-46-58-61-42-56-46-86-18-92 6-97 20-71 52-83 57-55 71-37 47-26L-38-10Z'],
    ['line','M-27-31v-24l23 6v22m0-12 24-7m2-14v32m-41-18 10 2'],
  ]],
  folder: ['Project folder', 'dns', [
    ['deep','M-49-67l30-15 19 8 47-24v61L-49 12Z'],
    ['paper','M-38-68 34-101v59L-38-6Z'],
    ['top','M-50-43 48-92 39-29-51 15Z'],
    ['side','M-51 15v7l90-45v-6Z'],
  ]],
  idcard: ['Identity card', 'lb', [
    ['side','M-67-68 62-94v61L-67-6Z'],
    ['paper','M-67-73 62-99v61L-67-11Z'],
    ['top','M-57-63-25-70v37l-32 7Z'],
    ['line','m-14-67 57-12m-57 24 46-10m-46 23 36-8m-67-4q8-13 22-6'],
  ]],
  installer: ['Installer package', 'dns', [
    ['top','M-48-67 3-93 50-69-1-43Z'],
    ['side','M-48-67-1-43v46L-48-21Z'],
    ['deep','M-1-43 50-69v46L-1 3Z'],
    ['paper','M-20-81 27-57v10L-20-71Z'],
    ['line','m20-51 0 23m-9-6 9 6 9-16'],
  ]],
};

function drawGitArt(parent, kind, n) {
  const [name, , parts] = GIT_ART[kind];
  const [x, y] = iso(n.x, n.y);
  const g = el('g', { class: 'git-art', transform: `translate(${x} ${y})`, role: 'img' }, parent);
  el('title', {}, g).textContent = n.description ?? (n.label ? name + ': ' + n.label : name);
  el('ellipse', { cx: 6, cy: 4, rx: kind === 'timeline' ? 102 : 48, ry: 12, class: 'node__shadow' }, g);
  for (const [style, d] of parts) el('path', { d, class: 'git-art__' + style }, g);
}

export const KINDS = {
  ...Object.fromEntries(Object.entries(GIT_ART).map(([shape, [, tone]]) => [
    shape, { shape, tone, s: shape === 'timeline' ? 7.5 : 4.8, h: 2.0 },
  ])),
  ...Object.fromEntries(Object.keys(ART3D).filter(shape=>!Object.hasOwn(GIT_ART,shape)).map(shape=>[shape,{shape,tone:'server',s:4.8,h:2}])),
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
    this.view = null; // current viewBox [x, y, w, h]
    this.target = null;
    this.layers = {};
    this.flows = [];
    this.revealTimers = [];
    this.lastTs = 0;
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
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
    this.edgeMask = el('mask', { id: `${this.uid}-edge-clearance`, maskUnits: 'userSpaceOnUse',
      x: -8192, y: -8192, width: 16384, height: 16384 }, defs);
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
    if (kind.shape === 'crowd') {
      const deco = el('g', { class: 'node__deco' }, g);
      const ne = { g, body, deco, n, h, crowd: null, users: true, client: true };
      this.drawUsers(ne, n.crowd ?? 3, n.label);
      ne.hud = el('g', { class: 'node__hud' }, g);
      return ne;
    }
    if (ART3D[kind.shape] || GIT_ART[kind.shape]) {
      const [cx, y] = iso(n.x, n.y);
      // Real 3D isometric models where one exists; the older flat drawing otherwise.
      const ext = ART3D[kind.shape]
        ? drawArt3D(body, kind.shape, n, cx, y, n.description ?? (GIT_ART[kind.shape]?.[0] ? GIT_ART[kind.shape][0]+(n.label?': '+n.label:'') : n.label ?? kind.shape))
        : (drawGitArt(body, kind.shape, n), null);
      const labelY = ext ? y + ext.maxY + 19 : y + (n.labelOffset ?? (kind.shape === 'desk' ? 48 : 31));
      const labelEl = el('text', { x: cx, y: labelY, 'text-anchor': 'middle', class: 'node__label' }, g);
      setLabel(labelEl, n.label ?? id);
      const bottomY = labelY + 5 + (labelEl.childNodes.length > 1 ? 16 : 0);
      if (n.sub) el('text', { x: cx, y: bottomY + 14, 'text-anchor': 'middle', class: 'node__sub' }, g).textContent = n.sub;
      const top = ext ? y + ext.minY : y - 90;
      const half = Math.max(70, ...(ext ? [-ext.minX, ext.maxX] : [105]));
      return { g, body, n, cx, s, h, labelEl, labelText: n.label, top, bottomY,
        hud: el('g', { class: 'node__hud' }, g), fa: 1.5, fb: 1.5,
        artBounds: ext && {left:cx+ext.minX,top:y+ext.minY,right:cx+ext.maxX,bottom:y+ext.maxY},
        bounds: { minX: cx - half, maxX: cx + half, minY: ext ? top - 8 : y - 120, maxY: bottomY + 20 } };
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
    const x = el('g', { class: 'node__x', transform: `translate(${cx},${cy})` }, g);
    el('circle', { r: 13 }, x);
    el('path', { d: 'M-5,-5 L5,5 M5,-5 L-5,5' }, x);

    const hud = el('g', { class: 'node__hud' }, g); // stats + badges, rebuilt per step
    const bounds = { minX: iso(n.x - s / 2, n.y + s / 2)[0], maxX: iso(n.x + s / 2, n.y - s / 2)[0], minY: topY, maxY: bottomY };
    return {
      g, body, hud, n, s, h, top: topY, cx, bottomY, bounds,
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
    if (ne) return { x: ne.n.x, y: ne.n.y, artBounds: ne.artBounds, fa: ne.fa, fb: ne.fb, h: ne.users ? 0.6 : ne.client ? 1.2 : ne.h };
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

  clearReveals() {
    this.revealTimers.forEach((timer) => clearTimeout(timer));
    this.revealTimers = [];
    this.readoutPlayback = null;
  }

  // Apply a resolved step (see resolveStep in course.js). A step may opt into a
  // short staged reveal: this is useful for a first-time overview, where showing
  // every layer at once hides the relationship learners should notice.
  show(step, { instant = false } = {}) {
    this.clearReveals();
    this.currentStep = step;
    const { reveal = [], ...initial } = step;
    if (initial.beatLabel) {
      const still = initial.illustrated && matchMedia('(prefers-reduced-motion: reduce)').matches;
      const opening = still ? { ...initial, ...reveal.at(-1), still } : initial;
      this.readoutPlayback = still ? null : { initial, frames: reveal, elapsed: 0, next: 0 };
      this.apply({ ...opening, panels: opening.panels?.filter(panel => !panel.term) }, { instant: instant || still });
      // The player mounts its terminal and metric rows after calling show().
      queueMicrotask(() => {
        if (this.currentStep === step && !this.dead) this.updateReadout(opening);
      });
      return;
    }
    this.apply(initial, { instant });
    for (const frame of reveal) {
      const after = Math.max(0, Number(frame.after) || 0);
      this.revealTimers.push(setTimeout(() => this.apply({ ...initial, ...frame }, { instant: false, reveal: true }), after / (this.speed ?? 1)));
    }
  }

  updateReadout(frame) {
    const stage = this.svg.closest('.stage');
    const terminal = stage?.querySelector('.term-card__body');
    const caption = stage?.querySelector('.term-card__bar span');
    const transcript = frame.panels?.find(panel => panel.term);
    const dock=stage?.querySelector('.dock');
    if(dock) {
      dock.querySelector('.auth-watch-browser')?.remove();
      if(frame.authPreview) {
        const preview=document.createElement('div');
        preview.className='auth-watch-browser';
        const title=document.createElement('strong');
        title.textContent='Simplified GitHub view · '+frame.authPreview.title;
        const rows=document.createElement('ul');
        for(const value of frame.authPreview.fields) {
          const row=document.createElement('li');
          row.textContent=value;
          rows.append(row);
        }
        preview.append(title,rows);
        dock.prepend(preview);
      }
    }

    if (caption) {
      caption.setAttribute('aria-live', 'polite');
      caption.style.color = '#e8e1d4';
      caption.textContent = `${frame.beatLabel} · ${frame.caption}`;
    }
    if (terminal && transcript) {
      terminal.replaceChildren(...transcript.lines.map(line => {
        const row = document.createElement('span');
        row.style.display = 'block';
        row.className = line.startsWith('$ ') ? 'tp' : line.startsWith('! ') ? 'te' : '';
        row.textContent = line.startsWith('! ') ? line.slice(2) : line || '\u00a0';
        return row;
      }));
      terminal.style.whiteSpace = 'pre-wrap';
      terminal.style.overflowWrap = 'anywhere';
      terminal.scrollTop = 0;
    }
    this.metricTweens = [];
    stage?.querySelectorAll('.metric').forEach((row, index) => {
      const raw = frame.metrics?.[this.lesson.metrics[index]?.id];
      const value = row.querySelector('.metric__value');
      if (!value) return;
      const target = typeof raw === 'object' ? raw.v : raw ?? '—';
      const from = Number(value.textContent);
      const to = Number(target);
      if (frame.counter?.includes(this.lesson.metrics[index]?.id) && !frame.still && Number.isFinite(from) && Number.isFinite(to) && from !== to) {
        this.metricTweens.push({ value, from, to });
      } else value.textContent = target;
      for (const tone of ['bad', 'warn', 'good']) row.classList.toggle('metric--' + tone, raw?.tone === tone);
    });
  }

  apply(step, { instant = false } = {}) {
    const visible = new Set(step.show || []);
    const labels = step.labels || {};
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
      ne.g.classList.toggle('is-ghost', !!step.ghost?.includes(id));
      ne.body.style.transform = '';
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
    if (step.illustrated) {
      // Leave legible gaps where a connector passes underneath an object's caption.
      const mask = this.edgeMask;
      mask.replaceChildren();
      el('rect', { x: -8192, y: -8192, width: 16384, height: 16384, fill: 'white' }, mask);
      for (const id of visible) {
        for (const label of this.nodeEls[id]?.g.querySelectorAll('.node__label, .node__sub') ?? []) {
          const { x, y, width, height } = label.getBBox();
          if (width && height) el('rect', { x: x - 4, y: y - 2, width: width + 8, height: height + 4, fill: 'black' }, mask);
        }
      }
      E.setAttribute('mask', `url(#${this.uid}-edge-clearance)`);
    } else E.removeAttribute('mask');
    this.routeChoice = new Map();
    this.layers.labels.innerHTML = '';
    for (const raw of step.edges || []) {
      const e = Array.isArray(raw) ? { from: raw[0], to: raw[1], style: raw[2], label: raw[3], tone: raw[4] } : raw;
      const a = this.endpoint(e.from), b = this.endpoint(e.to);
      if (!a || !b) continue;
      const P = step.illustrated ? this.gitConnector(a, b, e.route) : this.routed(a, b, e.route);
      const style = e.style || 'base';
      const line = el('polyline', { points: pts(P), class: `edge edge--${style}` }, E);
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
        pill(this.layers.labels, e.label, p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k - 20, `pill--flow pill--${e.tone || 'plain'}`);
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
    this.flows = (step.still ? [] : step.flows || []).map((f) => this.buildFlow(f)).filter(Boolean);
    this.time = 0;

    // info panels floating in the scene
    const P = this.layers.panels;
    P.innerHTML = '';
    for (const p of step.panels || []) extra.push(drawPanel(P, p));

    this.drawGitMotion(P, step, extra);
    this.fit(visible, instant, extra, step.syncLayout);
  }

  gitConnector(a, b, mode) {
    if(a.artBounds && b.artBounds) {
      const center = box => [(box.left+box.right)/2,(box.top+box.bottom)/2];
      const start = center(a.artBounds), end = center(b.artBounds);
      const dx=end[0]-start[0], dy=end[1]-start[1];
      const ratio = box => Math.min(
        dx ? (box.right-box.left)/2/Math.abs(dx) : Infinity,
        dy ? (box.bottom-box.top)/2/Math.abs(dy) : Infinity,
      );
      const from=ratio(a.artBounds), to=ratio(b.artBounds);
      if(from+to<0.94) return [
        [start[0]+dx*from,start[1]+dy*from],
        [end[0]-dx*to,end[1]-dy*to],
      ];
    }
    // Flat/custom Git artwork has no tight artBounds. Use the same footprint
    // routing as its animated packets; a fixed pixel trim can leave visible
    // gaps or make connectors stop short of the object at different scales.
    return this.routed(a, b, mode);
  }

  drawGitMotion(layer, step, extra) {
    this.gitItems = [];
    this.gitStamps = [];
    if (!step.illustrated) return;
    for (const bubble of step.say ?? []) {
      const node = this.nodeEls[bubble.node];
      const y = node.top - 32;
      pill(layer, bubble.text, node.cx, y, `pill--flow pill--${TONES[bubble.tone] ?? 'plain'}`);
      el('path', { d: `M${node.cx - 5} ${y + 12}l5 7 5-7`, class: 'git-motion__tail' }, layer);
      const half = bubble.text.length * 4.5 + 20;
      extra.push({ minX: node.cx - half, maxX: node.cx + half, minY: y - 18, maxY: y + 20 });
    }
    if (step.still) return;
    for (const item of step.items ?? []) {
      const from = this.nodeEls[item.from].n, to = this.nodeEls[item.to].n;
      const g = el('g', { class: 'git-motion', opacity: 0, 'data-item': item.id }, layer);
      el('title', {}, g).textContent = item.label;
      drawArtCargo(g, item.look);
      this.gitItems.push({ ...item, g, start: iso(from.x, from.y), end: iso(to.x, to.y) });
    }
    for (const stamp of step.stamp ?? []) {
      const node = this.nodeEls[stamp.node];
      const [x, y] = iso(node.n.x, node.n.y);
      let mark;
      if (stamp.effect === 'flash' || stamp.effect === 'seal') {
        mark = el('g', { transform: `translate(${x} ${node.top - 12})`, opacity: 0 }, layer);
        drawArtCargo(mark, stamp.effect);
      }
      this.gitStamps.push({ ...stamp, node, mark });
    }
  }

  animateGitMotion() {
    for (const item of this.gitItems ?? []) {
      const elapsed = this.time % (item.period ?? 3200) - (item.at ?? 0);
      const t = Math.min(1, Math.max(0, elapsed / item.dur));
      const x = item.start[0] + (item.end[0] - item.start[0]) * t;
      const y = item.start[1] + (item.end[1] - item.start[1]) * t - 85 * Math.sin(Math.PI * t) - 45;
      item.g.setAttribute('opacity', elapsed >= 0 && t < 1 ? 1 : 0);
      item.g.setAttribute('transform', `translate(${x} ${y}) rotate(${(t - .5) * 14})`);
    }
    for (const { node, effect, mark, at = 0 } of this.gitStamps ?? []) {
      const t = Math.min(1, Math.max(0, (this.time - at) / 560));
      if (mark) mark.setAttribute('opacity', Math.sin(Math.PI * t));
      else if (effect === 'shake') node.body.style.transform = `translateX(${Math.sin(t * 28) * (1 - t) * 8}px)`;
      else {
        node.body.style.transformBox = 'fill-box';
        node.body.style.transformOrigin = 'center';
        node.body.style.transform = effect === 'flip' ? `scaleX(${.12 + .88 * t})`
          : effect === 'pop' ? `scale(${.8 + .2 * t + .1 * Math.sin(Math.PI * t)})` : `scale(${1 - .35 * t}) rotate(${t * 13}deg)`;
      }
    }
    for (const { value, from, to } of this.metricTweens ?? []) {
      value.textContent = Math.round(from + (to - from) * Math.min(1, this.time / 600));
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
      const k = f.labelAt ?? 0.5;
      pill(this.layers.labels, f.label, s.a[0] + (s.b[0] - s.a[0]) * k, s.a[1] + (s.b[1] - s.a[1]) * k - 22, `pill--flow pill--${f.labelTone || 'plain'}`);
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

  fit(visible, instant, extra = [], compact = false) {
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
      minY = Math.min(minY, ne.top - (compact ? 51 : 84));
      maxY = Math.max(maxY, ne.bottomY + (ne.client ? 52 : 26));
      // Badges and tags can extend past the model, especially when stacked.
      const hud = ne.hud.getBBox();
      if (hud.width && hud.height) {
        minX = Math.min(minX, hud.x - 12);
        maxX = Math.max(maxX, hud.x + hud.width + 12);
        minY = Math.min(minY, hud.y - 22);
        maxY = Math.max(maxY, hud.y + hud.height + 12);
      }
    }
    if (!isFinite(minX)) [minX, minY, maxX, maxY] = [-200, -150, 200, 150];
    let w = maxX - minX, h = maxY - minY;
    const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    // never zoom in so far that a single node fills the stage
    const viewport = this.svg.getBoundingClientRect();
    w = Math.max(w, 470, viewport.width / 1.35);
    h = Math.max(h, 300, compact ? 0 : viewport.height / 1.35);
    this.target = [cx - w / 2, cy - h / 2, w, h];
    if (instant || !this.view) {
      this.view = [...this.target];
      this.svg.setAttribute('viewBox', this.view.map(value => value.toFixed(1)).join(' '));
    }
    this.camFrom = [...this.view];
    this.camStart = performance.now();
  }

  replay() {
    if (this.currentStep) this.show(this.currentStep, { instant: true });
    else this.time = 0;
  }

  setPaused(p) {
    this.paused = p;
    this.svg.classList.toggle('stage-motion-paused', p);
  }

  destroy() {
    this.dead = true;
    this.clearReveals();
  }

  static count = 0;

  loop(ts) {
    if (this.dead) return;
    const dt = this.lastTs ? Math.min(64, ts - this.lastTs) : 16;
    this.lastTs = ts;
    if (!this.paused) {
      this.time += dt * (this.speed ?? 1);
      const playback = this.readoutPlayback;
      if (playback) {
        playback.elapsed += dt;
        const frame = playback.frames[playback.next];
        if (frame && playback.elapsed >= frame.after) {
          playback.next++;
          const resolved = { ...playback.initial, ...frame };
          this.apply({ ...resolved, panels: resolved.panels?.filter(panel => !panel.term) });
          this.updateReadout(resolved);
        }
      }
    }
    if (this.target && this.view) {
      const k = Math.min(1, (ts - this.camStart) / 750);
      const e = 1 - Math.pow(1 - k, 3);
      this.view = this.camFrom.map((v, i) => v + (this.target[i] - v) * e);
      this.svg.setAttribute('viewBox', this.view.map((v) => v.toFixed(1)).join(' '));
    }
    if (this.flows.length) this.drawPackets();
    if (this.currentStep?.illustrated && !this.paused) this.animateGitMotion();
    requestAnimationFrame(this.loop);
  }
}

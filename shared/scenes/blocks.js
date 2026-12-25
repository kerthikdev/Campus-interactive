// Shared 3D shapes for the part animations: blocks, trucks, people and gears.
/** Index of the current phase: the last start time that has passed. */
export const phase = (t, ...starts) => { let i = 0; starts.forEach((s, n) => { if (t >= s) i = n + 1; }); return i; };

/** A solid 3D block. Text sits on the front face: centred, or left with a note on the right. */
export function slab(k, { x = 0, y = 0, w = 200, h = 38, tone: color = 'mute', text = '', note = '', sub = '', d = 16, cls = '', parent } = {}) {
  const b = k.group(x, y, parent), L = -w / 2, T = -h / 2, r = d * 0.55;
  const faces = [k.path(`M${L} ${T}l${d} ${-r}h${w}l${-d} ${r}z`, '', b.g), k.path(`M${-L} ${T}l${d} ${-r}v${h}l${-d} ${r}z`, '', b.g), k.path(`M${L} ${T}h${w}v${h}h${-w}z`, '', b.g)];
  k.path(`M${L} ${T}l${d} ${-r}h${w}l${-d} ${r}z`, 'sc-lite', b.g); k.path(`M${-L} ${T}l${d} ${-r}v${h}l${-d} ${r}z`, 'sc-shade', b.g);
  b.tone = (c) => { if (b.color !== c) { b.color = c; for (const f of faces) f.setAttribute('class', `sc-fill--${c} sc-edge`); } };
  b.tone(color);
  b.text = k.text(note ? L + 14 : 0, sub ? -3 : 4.5, text, cls, b.g, note ? 'start' : 'middle');
  if (note) b.note = k.text(-L - 14, 4.5, note, 'sc-t--sm', b.g, 'end');
  if (sub) b.sub = k.text(0, 14, sub, 'sc-t--sm', b.g);
  return Object.assign(b, { w, h });
}
/** A delivery truck facing right. `load` is the group its cargo goes in. */
export function truck(k, color) {
  const g = k.group(), wheels = [];
  k.rect(-92, 6, 184, 12, 'sc-fill--mute sc-edge', g.g, 3);
  g.load = k.group(-26, -18, g.g);
  k.path('M46 6V-42H72L92-14V6Z', `sc-fill--${color} sc-edge`, g.g); k.path('M56-34H69L82-15H56Z', 'sc-paper', g.g);
  for (const x of [-64, -30, 66]) { const w = k.group(x, 20, g.g); k.el('circle', { r: 13, class: 'sc-hub' }, w.g); k.path('M-7 0H7M0-7V7', 'sc-spoke', w.g); wheels.push([w, x]); }
  g.drive = (x, y) => { g.move(x, y); for (const [w, wx] of wheels) w.move(wx, 20, 1, x * 4); };
  return g;
}
/** A small person. walk(t) swings the legs. */
export function person(k, color = 'blue') {
  const p = k.group(), legs = [k.path('', 'sc-limb', p.g), k.path('', 'sc-limb', p.g)];
  k.rect(-11, -28, 22, 32, `sc-fill--${color} sc-edge`, p.g, 8); k.el('circle', { cy: -40, r: 11, class: 'sc-skin sc-edge' }, p.g);
  p.walk = (a) => legs.forEach((l, i) => l.setAttribute('d', `M${i ? 5 : -5} 4L${((i ? 5 : -5) + Math.sin(a + i * Math.PI) * 7).toFixed(1)} 26`));
  p.walk(0);
  return p;
}
/** Text that types itself. */
export const typed = (s, t, from, ms = 28) => s.slice(0, Math.max(0, Math.floor((t - from) / ms)));

/** Outline of a gear with n teeth, centred on 0,0. */
export const gear = (r, n, depth = 10) => Array.from({ length: n * 2 }, (_, i) => { const q = (a) => `${((i % 2 ? r - depth : r) * Math.cos(a)).toFixed(1)} ${((i % 2 ? r - depth : r) * Math.sin(a)).toFixed(1)}`, a = (i * Math.PI) / n, w = (Math.PI / n) * 0.34; return `${i ? 'L' : 'M'}${q(a - w)}L${q(a + w)}`; }).join('') + 'Z';
/** Give a shape one of the scene colours. */
export const paint = (node, tone) => { const c = `sc-fill--${tone} sc-edge`; if (node.getAttribute('class') !== c) node.setAttribute('class', c); };
/** One bit (or any short value) in a small box. set(value, tone). */
export function cell(k, x, y, w, h, cls = 'sc-t--head', parent) {
  const g = k.group(x, y, parent), box = k.rect(-w / 2, -h / 2, w, h, '', g.g, 3), text = k.text(0, 5, '', cls, g.g);
  g.set = (value, tone = 'mute') => { text.set(String(value)); paint(box, tone); };
  return g;
}
/** A house standing on y = base. */
export function house(k, x, base, w, h, tone = 'bad', parent) {
  const g = k.group(x, base, parent);
  k.rect(-w / 2, -h, w, h, 'sc-paper', g.g, 3); k.path(`M${-w / 2 - 14} ${-h}L0 ${-h - w * 0.36}L${w / 2 + 14} ${-h}Z`, `sc-fill--${tone} sc-edge`, g.g);
  return g;
}
/** A headline at the top or middle of a scene. On phones it stays in view while the camera moves. */
export function headline(k, y, cls = 'sc-t--huge') {
  const g = k.group(0, y), text = k.text(0, 0, '', cls, g.g);
  k.centred.push({ cap: g, y });
  return Object.assign(g, { set: text.set });
}
/** A small car, facing right. */
export const car = (k, tone, parent) => { const g = k.group(0, 0, parent); k.path('M-34 6V-10H-20L-10-26H14L24-10H36V6Z', `sc-fill--${tone} sc-edge`, g.g); k.path('M-14-11L-7-21H11L18-11Z', 'sc-paper', g.g); for (const x of [-19, 20]) k.el('circle', { cx: x, cy: 7, r: 8, class: 'sc-steel sc-edge' }, g.g); return g; };
/** A speech bubble with a tail. Its bottom centre points at (x, y). */
export function bubble(k, x, y, w, text, tone = 'mute', sub = '', parent) {
  const g = k.group(x, y, parent), h = sub ? 62 : 44, b = -20, L = -w / 2;
  k.path(`M${L + 10} ${b - h}H${-L - 10}Q${-L} ${b - h} ${-L} ${b - h + 10}V${b - 10}Q${-L} ${b} ${-L - 10} ${b}H14L0 0L-10 ${b}H${L + 10}Q${L} ${b} ${L} ${b - 10}V${b - h + 10}Q${L} ${b - h} ${L + 10} ${b - h}Z`, `sc-fill--${tone} sc-edge`, g.g);
  g.text = k.text(0, b - h + (sub ? 25 : 27), text, 'sc-t--lg', g.g);
  if (sub) g.sub = k.text(0, b - h + 47, sub, 'sc-t--head', g.g);
  return g;
}

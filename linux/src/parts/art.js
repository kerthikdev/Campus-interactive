// Shapes used by the Linux scenes, on top of shared/scenes/blocks.js.
export * from '../../../shared/scenes/kit.js';
export * from '../../../shared/scenes/blocks.js';

/** Change a caption over time: tell(cap, t, [[startMs, text, tone], …]). */
export const tell = (cap, t, lines) => { let now = lines[0]; for (const line of lines) if (t >= line[0]) now = line; cap.set(now[1], now[2] ?? 'plain'); };
/** Light a small lamp: 'ok', 'amber', 'bad' or off. */
export const lamp = (node, state) => { node.style.fill = { ok: '#69c95f', amber: '#ffb13d', bad: '#e8756a' }[state] ?? ''; };

/** A friendly penguin standing on y = 0. */
export function penguin(k, x, y, s = 1, parent) {
  const outer = k.group(x, y, parent), p = k.group(0, 0, outer.g);
  k.path('M-18 0Q-34 6-30-4Q-20-10-8-4ZM18 0Q34 6 30-4Q20-10 8-4Z', 'sc-gold', p.g);
  const wings = [-1, 1].map((d) => { const w = k.group(d * 25, -62, p.g); k.path(`M0 0Q${d * 20} 18 ${d * 12} 40Q${d * 2} 30 0 0Z`, 'sc-hole', w.g); return w; });
  k.path('M0-104Q24-104 25-80Q42-44 26-8Q0 6-26-8Q-42-44-25-80Q-24-104 0-104Z', 'sc-hole', p.g);
  k.path('M0-66Q26-62 20-14Q0-2-20-14Q-26-62 0-66Z', 'sc-paper', p.g);
  for (const e of [-9, 9]) { k.el('circle', { cx: e, cy: -86, r: 6.5, class: 'sc-paper' }, p.g); k.el('circle', { cx: e * 0.8, cy: -85, r: 2.6, class: 'sc-hub' }, p.g); }
  k.path('M-10-76Q0-83 10-76Q0-64-10-76Z', 'sc-gold', p.g);
  outer.move(x, y, s);
  outer.wave = (a) => { wings[0].move(-25, -62, 1, a); wings[1].move(25, -62, 1, -a); };
  return outer;
}
/** A folder icon centred on 0,0 (about 72 × 54). */
export const folder = (k, x, y, parent, s = 1) => { const f = k.group(x, y, parent); k.path('M-36-20Q-36-27-29-27H-10L-3-19H30Q36-19 36-13V21Q36 27 30 27H-30Q-36 27-36 21Z', 'sc-folder', f.g); f.move(x, y, s); return f; };
/** A sheet of paper with lines, centred on 0,0. */
export const sheet = (k, w = 56, h = 70, parent) => { const g = k.group(0, 0, parent); k.path(`M${-w / 2} ${-h / 2}H${w / 2 - 14}L${w / 2} ${-h / 2 + 14}V${h / 2}H${-w / 2}Z`, 'sc-paper', g.g); k.path(`M${w / 2 - 14} ${-h / 2}V${-h / 2 + 14}H${w / 2}`, 'sc-ink', g.g); return g; };
export const lines = (k, g, w, rows, y0 = -12, gap = 11) => { for (let i = 0; i < rows; i++) k.rect(-w / 2, y0 + i * gap, w * [1, 0.8, 0.92, 0.6][i % 4], 4, 'sc-textline', g.g, 2); };

// Full-colour worlds for part scenes: a framed backdrop, shaded shapes, a terminal and a robot.
import { gradient, glow, space } from './iso.js';

/** Light and dark end of every shaded colour. */
const TONES = {
  red: ['#ffa89c', '#d2493a'], blue: ['#9ccaff', '#2f6fc2'], green: ['#a9ea98', '#3b9444'], amber: ['#ffe08a', '#e59a24'], violet: ['#d2bcff', '#7d5bc9'], teal: ['#a8f0e4', '#2f9486'],
  pink: ['#ffcadc', '#d56a94'], steel: ['#e6ebf1', '#8793a3'], wood: ['#dfad72', '#8d5c2e'], dark: ['#5a5651', '#211f1c'], white: ['#ffffff', '#e9e2d4'], orange: ['#ffc097', '#dd6b2d'], skin: ['#f8d9bb', '#e2ab7f'], navy: ['#4a6aa5', '#1d2f57'],
};
let ids = 0;

export function draw(k) {
  const cache = {}, D = {};
  const paint = (node, tone) => { node.style.fill = TONES[tone] ? (cache[tone] ??= gradient(k, [[0, TONES[tone][0]], [1, TONES[tone][1]]])) : tone; return node; };
  D.paint = paint;
  /** The picture frame: everything inside is cut at its rounded border. Bottom edge y = 184. */
  D.world = (top, bottom, ground, y = 100) => {
    const id = `lx-w${++ids}`, clip = k.el('clipPath', { id }, k.under); k.rect(-334, -226, 668, 410, '', clip, 18);
    const g = k.el('g', { 'clip-path': `url(#${id})` }, k.over);
    k.rect(-334, -226, 668, 410, '', g, 0).style.fill = gradient(k, [[0, top], [1, bottom]]);
    if (ground) k.rect(-334, y, 668, 190 - y, '', g, 0).style.fill = gradient(k, [[0, ground[0]], [1, ground[1]]]);
    return g;
  };
  D.g = (p, x = 0, y = 0) => k.group(x, y, p);
  D.R = (p, x, y, w, h, tone, rx = 4) => paint(k.rect(x, y, w, h, 'sc-edge', p, rx), tone);
  D.P = (p, d, tone) => paint(k.path(d, 'sc-edge', p), tone);
  D.O = (p, x, y, r, tone, ry = r) => paint(k.el('ellipse', { cx: x, cy: y, rx: r, ry, class: 'sc-edge' }, p), tone);
  /** A shape without outline: shadows, light and reflections. */
  D.F = (p, d, colour) => { const n = k.path(d, '', p); n.style.fill = colour; return n; };
  D.L = (p, d, colour = '#2b2722', width = 3, dash = '') => { const n = k.path(d, '', p); n.setAttribute('style', `fill:none;stroke:${colour};stroke-width:${width};stroke-linecap:round;stroke-linejoin:round;${dash ? `stroke-dasharray:${dash}` : ''}`); return n; };
  /** Text in a fixed colour. size: sm, head, lg, xl, big, huge. */
  D.X = (p, x, y, s, size = 'lg', colour = '#fffaf0', anchor = 'middle') => { const t = k.text(x, y, s, `sc-t--${size}`, p, anchor); t.colour = (c) => { t.g.style.fill = c; }; t.colour(colour); return t; };
  D.glow = (p, r, colour) => glow(k, p, r, colour);
  /** A ball with a light spot. */
  D.ball = (p, r, tone) => { const g = k.group(0, 0, p); D.O(g.g, 0, 0, r, tone); const s = k.el('ellipse', { cx: -r * 0.32, cy: -r * 0.38, rx: r * 0.3, ry: r * 0.2 }, g.g); s.style.fill = '#ffffffa0'; return g; };
  /** A terminal. set(row, text, colour) writes a row. */
  D.term = (p, x, y, w, rows, title = '') => {
    const h = rows * 23 + (title ? 38 : 16), g = k.group(x, y, p); D.F(g.g, `M8 ${h + 5}H${w - 4}Q${w + 5} ${h + 5} ${w + 5} ${h - 4}V10L0 10Z`, '#0004'); D.R(g.g, 0, 0, w, h, '#1f1c19', 9);
    if (title) { ['#f0786a', '#f3c766', '#7ccf72'].forEach((c, i) => { k.el('circle', { cx: 14 + i * 13, cy: 12, r: 4 }, g.g).style.fill = c; }); D.X(g.g, w / 2 + 16, 17, title, 'head', '#b9ae9d'); }
    const T = Array.from({ length: rows }, (_, i) => D.X(g.g, 14, (title ? 45 : 24) + i * 23, '', 'lg', '#f3ece0', 'start')); g.h = h;
    g.set = (row, text, colour) => { T[row].set(text); T[row].colour(colour ?? (text.startsWith('$') ? '#a5e59b' : '#f3ece0')); };
    return g;
  };
  /** A sheet of paper, centred, with a folded corner. */
  D.paper = (p, w = 56, h = 70, tone = 'white', rows = 0) => { const g = k.group(0, 0, p), a = w / 2, b = h / 2; D.F(g.g, `M${-a + 4} ${-b + 5}H${a + 4}V${b + 5}H${-a + 4}Z`, '#0003'); D.P(g.g, `M${-a} ${-b}H${a - 13}L${a} ${-b + 13}V${b}H${-a}Z`, tone); D.P(g.g, `M${a - 13} ${-b}V${-b + 13}H${a}Z`, '#cfc6b6'); for (let i = 0; i < rows; i++) k.rect(-a + 8, -b + 20 + i * 10, (w - 18) * [1, 0.8, 0.92, 0.6][i % 4], 3.6, '', g.g, 2).style.fill = '#9b9283'; return g; };
  D.folder = (p, tone = 'amber') => { const g = k.group(0, 0, p); D.P(g.g, 'M-36-24Q-36-30-30-30H-10L-3-21H30Q36-21 36-15V24H-36Z', '#c98a1f'); D.P(g.g, 'M-36-10H36L33 25Q33 29 28 29H-29Q-34 29-34 24Z', tone); return g; };
  /** The helper robot, standing on y = 0, about 84 high. */
  D.bot = (p, tone = 'teal') => {
    const g = k.group(0, 0, p), s = k.el('ellipse', { rx: 26, ry: 6, cy: 1 }, g.g), legs = [D.L(g.g, '', '#3a3733', 7), D.L(g.g, '', '#3a3733', 7)], arms = [-1, 1].map((d) => { const a = k.group(d * 22, -38, g.g); D.L(a.g, `M0 0L${d * 6} 20`, '#3a3733', 6); D.O(a.g, d * 6, 22, 5, 'steel'); return a; }); s.style.fill = '#0003';
    D.R(g.g, -21, -48, 42, 36, tone, 10); D.O(g.g, 0, -30, 6, 'amber'); D.L(g.g, 'M0-82V-92', '#3a3733', 3); D.O(g.g, 0, -94, 4, 'red'); D.R(g.g, -25, -83, 50, 34, tone, 13); D.R(g.g, -19, -76, 38, 19, '#1f1c19', 8); const eyes = [-9, 9].map((x) => { const e = k.el('ellipse', { cx: x, cy: -66.5, rx: 4, ry: 5 }, g.g); e.style.fill = '#8ff57c'; return e; });
    g.walk = (a) => legs.forEach((l, i) => { const x = i ? 9 : -9; l.setAttribute('d', `M${x}-12L${(x + Math.sin(a + i * Math.PI) * 8).toFixed(1)}-1`); }); g.walk(0);
    g.arms = (l, r = l) => { arms[0].move(-22, -38, 1, l); arms[1].move(22, -38, 1, -r); };
    g.mood = (colour) => eyes.forEach((e) => { e.style.fill = colour; });
    return g;
  };
  /** A person, standing on y = 0, about 92 high. */
  D.human = (p, tone = 'violet', hair = '#5a3a22') => {
    const g = k.group(0, 0, p), s = k.el('ellipse', { rx: 22, ry: 5, cy: 1 }, g.g), legs = [D.L(g.g, '', '#33405c', 9), D.L(g.g, '', '#33405c', 9)]; s.style.fill = '#0003';
    const back = k.group(-13, -56, g.g); D.L(back.g, 'M0 0L-5 25', '#2b2722', 8); D.R(g.g, -15, -62, 30, 38, tone, 11); const arm = k.group(13, -56, g.g); D.L(arm.g, 'M0 0L5 25', '#2b2722', 8); D.O(arm.g, 5, 27, 5, 'skin'); D.O(g.g, 0, -76, 14, 'skin'); D.P(g.g, 'M-15-78Q-14-93 1-92Q15-91 15-78Q8-85-3-84Q-10-84-15-78Z', hair); k.el('circle', { cx: 5, cy: -75, r: 1.8 }, g.g); k.el('circle', { cx: -4, cy: -75, r: 1.8 }, g.g);
    g.walk = (a) => legs.forEach((l, i) => { const x = i ? 6 : -6; l.setAttribute('d', `M${x}-26L${(x + Math.sin(a + i * Math.PI) * 9).toFixed(1)}-4`); }); g.walk(0);
    g.arm = (a, b = 0) => { arm.move(13, -56, 1, a); back.move(-13, -56, 1, b); }; return g;
  };
  /** A rounded label, centred on (x, y); its width follows the text. set(text) changes it. */
  D.pill = (p, x, y, text, { size = 'lg', tone = '#1f1c19', colour = '#a5e59b' } = {}) => {
    const g = k.group(x, y, p), cw = { sm: 6.9, head: 7.85, lg: 9, xl: 11.4, big: 13.2, huge: 20.4 }[size], h = { sm: 22, head: 24, lg: 28, xl: 34, big: 38, huge: 52 }[size], r = D.R(g.g, 0, -h / 2, 10, h, tone, Math.min(12, h / 2)), t = D.X(g.g, 0, h * 0.18, '', size, colour);
    g.r = r; g.t = t; g.set = (v) => { t.set(v); const w = v.length * cw + 24; r.setAttribute('x', -w / 2); r.setAttribute('width', w); return g; }; return g.set(text);
  };
  D.iso = (x, y) => space(k, x, y);
  D.cap = () => k.cap(0, 210, '');
  return D;
}
/** Progress of step i when steps of `each` ms follow each other: [index, time inside the step]. */
export const beat = (t, each, count) => { const i = Math.min(count - 1, Math.floor(t / each)); return [i, t - i * each]; };

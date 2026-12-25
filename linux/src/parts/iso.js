// Depth for the Linux scenes: isometric boxes with shaded sides, gradients, glow and a 3D Tux.
const C = 0.866;
let ids = 0;

/** A colour name of the kit ('blue', 'ok', …) or any CSS colour, made darker or lighter. */
const colour = (tone, dark = 0, light = 0) => {
  const base = /^[a-z]+$/.test(tone) ? `var(--sc-${tone})` : tone;
  return dark ? `color-mix(in srgb, ${base}, #000 ${dark}%)` : light ? `color-mix(in srgb, ${base}, #fff ${light}%)` : base;
};
const poly = (points) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;

/** Isometric space with its origin at (ox, oy): x goes right and down, y goes left and down, z goes up. */
export function space(k, ox, oy) {
  const p = (x, y, z = 0) => [ox + (x - y) * C, oy + (x + y) * 0.5 - z];
  return {
    p,
    line: (points, cls, parent) => k.path(`M${points.map((q) => p(...q).map((v) => v.toFixed(1)).join(' ')).join('L')}`, cls, parent),
    /** A box. x, y = its centre, z = its bottom; w along x, d along y, h = height. */
    box(parent, tone, size) {
      const g = k.group(0, 0, parent), [left, right, top] = [16, 32, 0].map((dark, i) => { const n = k.path('', 'sc-edge', g.g); n.style.fill = i === 2 ? colour(tone, 0, 14) : colour(tone, dark); return n; });
      g.set = (x, y, z, w, d, h) => {
        const [a, b, c, e] = [x - w / 2, x + w / 2, y - d / 2, y + d / 2];
        left.setAttribute('d', poly([p(a, e, z), p(b, e, z), p(b, e, z + h), p(a, e, z + h)]));
        right.setAttribute('d', poly([p(b, e, z), p(b, c, z), p(b, c, z + h), p(b, e, z + h)]));
        top.setAttribute('d', poly([p(a, c, z + h), p(b, c, z + h), p(b, e, z + h), p(a, e, z + h)]));
        return g;
      };
      return size ? g.set(...size) : g;
    },
    /** A drawing area on a side of a box ('left' or 'right') or on the ground ('top'); starts at its upper left corner. */
    face(parent, side, x, y, z) {
      const g = k.el('g', {}, parent), [px, py] = p(x, y, z), m = { left: `${C},.5,0,1`, right: `${C},-.5,0,1`, top: `${C},.5,-${C},.5` }[side];
      g.setAttribute('transform', `matrix(${m},${px.toFixed(1)},${py.toFixed(1)})`);
      return g;
    },
  };
}

/** A gradient; returns the value for style.fill. */
export function gradient(k, stops, radial) {
  const id = `lx-g${++ids}`, g = k.el(radial ? 'radialGradient' : 'linearGradient', radial ? { id, cx: '36%', cy: '28%', r: '78%' } : { id, x1: 0, y1: 0, x2: 0, y2: 1 }, k.under);
  stops.forEach(([offset, value, opacity = 1]) => k.el('stop', { offset, 'stop-color': value, 'stop-opacity': opacity }, g));
  return `url(#${id})`;
}
export const fill = (node, value) => { node.style.fill = value; return node; };
/** A soft light behind an object. */
export const glow = (k, parent, r, tone = '#ffd75e') => { const g = k.group(0, 0, parent), id = `lx-g${++ids}`, d = k.el('radialGradient', { id }, k.under); k.el('stop', { offset: 0, 'stop-color': tone, 'stop-opacity': 0.85 }, d); k.el('stop', { offset: 1, 'stop-color': tone, 'stop-opacity': 0 }, d); fill(k.el('circle', { r }, g.g), `url(#${id})`); return g; };

/** Tux with light and shade, standing on y = 0. */
export function tux(k, x, y, s = 1, parent) {
  const outer = k.group(x, y, parent), g = outer.g, black = gradient(k, [[0, '#6d6a66'], [0.45, '#2d2b29'], [1, '#141312']], true), white = gradient(k, [[0, '#ffffff'], [0.7, '#f4efe6'], [1, '#cfc6b6']], true), gold = gradient(k, [[0, '#ffd45c'], [1, '#e08f1c']]);
  fill(k.el('ellipse', { cy: 4, rx: 42, ry: 11 }, g), '#0003');
  for (const d of [-1, 1]) fill(k.path(`M${d * 6}-2Q${d * 4}-14 ${d * 18}-13Q${d * 42}-6 ${d * 38} 3Q${d * 24} 9 ${d * 8} 5Z`, 'sc-edge', g), gold);
  const wings = [-1, 1].map((d) => { const w = k.group(d * 25, -66, g); fill(k.path(`M${d * -5}-4Q${d * 21} 10 ${d * 15} 45Q${d * 3} 40 ${d * -5} 14Z`, 'sc-edge', w.g), black); return w; });
  fill(k.path('M0-124C22-124 27-106 26-86C27-74 37-56 35-32C33-8 18-3 0-3C-18-3-33-8-35-32C-37-56-27-74-26-86C-27-106-22-124 0-124Z', 'sc-edge', g), black);
  fill(k.path('M0-76C17-78 27-55 25-32C23-13 12-8 0-8C-12-8-23-13-25-32C-27-55-17-78 0-76Z', '', g), white);
  const eyes = [-9, 9].map((e) => { const n = k.group(e, -101, g); fill(k.el('ellipse', { rx: 8, ry: 10 }, n.g), white); fill(k.el('circle', { cx: -e * 0.2, cy: 2, r: 4 }, n.g), '#171615'); fill(k.el('circle', { cx: -e * 0.2 - 1.3, cy: 0.4, r: 1.4 }, n.g), '#fff'); return n; });
  fill(k.path('M-13-90Q0-98 13-90Q8-80 0-78Q-8-80-13-90Z', 'sc-edge', g), gold);
  k.path('M-11-89Q0-84 11-89', 'sc-ink', g);
  fill(k.path('M-15-112Q-7-121 5-119Q-7-115-12-106Z', '', g), '#ffffff40');
  outer.move(x, y, s);
  outer.life = (t, wave = 0) => {
    const blink = t % 2600 > 2480 ? 0.12 : 1;
    eyes.forEach((n, i) => n.g.setAttribute('transform', `translate(${i ? 9 : -9} -101) scale(1 ${blink})`));
    wings[0].move(-25, -66, 1, 4 + 3 * Math.sin(t / 300)); wings[1].move(25, -66, 1, -4 - wave);
  };
  return outer;
}

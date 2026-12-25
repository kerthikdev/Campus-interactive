// Drawing kit for "part" animations: every part of a topic has its own scene.
//
// A scene is a function (k) => [duration, draw, still?]. It builds its shapes once with the kit
// and returns draw(t), called every frame with t in 0..duration (ms). Because everything follows
// the stage clock, pause, replay and the speed control work for every scene without extra code.
// `still` is the moment shown when the learner prefers reduced motion.
//
// Coordinates are stage pixels. Scenes are composed inside FRAME, so the zoom never jumps.
const NS = 'http://www.w3.org/2000/svg';
export const FRAME = { minX: -340, maxX: 340, minY: -235, maxY: 235 };

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (x) => x * x * (3 - 2 * x);
/** Eased 0→1 while t goes from a to b. */
export const ramp = (t, a, b) => smooth(clamp((t - a) / (b - a)));
/** Linear 0→1 while t goes from a to b. */
export const line01 = (t, a, b) => clamp((t - a) / (b - a));
/** 1 between a and b, with short fades on both sides. */
export const during = (t, a, b, f = 250) => Math.min(ramp(t, a, a + f), 1 - ramp(t, b - f, b));
export const lerp = (a, b, p) => a + (b - a) * p;

const GLYPHS = {
  check: 'M-7 0l5 5 9-10', cross: 'M-6-6l12 12M6-6l-12 12', bang: 'M0-8v9M0 6v.6',
  wifi: 'M-9-3q9-8 18 0M-5 1.500q5-4 10 0M0 6v.5', ear: 'M-4 8c0-4-4-5-4-10a7 7 0 0 1 14 0c0 5-5 4-5 8a3 3 0 0 1-5 2',
  clock: 'M0-6v6l4 3', bolt: 'M2-9l-8 10h6l-2 8 8-10h-6z', lock: 'M-6-1h12v8h-12zM-3-1v-3a3 3 0 0 1 6 0v3',
  down: 'M0-7v13M-5 1l5 5 5-5', loop: 'M6-4a7 7 0 1 0 1 6M7-8v5h-5', eye: 'M-9 0q9-9 18 0q-9 9-18 0zM0-1v2', user: 'M0-8a3.500 3.500 0 1 0 .1 0M-7 8a7 6 0 0 1 14 0',
};

export function createKit(stage) {
  const el = (tag, attrs = {}, parent) => {
    const node = document.createElementNS(NS, tag);
    for (const [key, value] of Object.entries(attrs)) if (value !== undefined) node.setAttribute(key, value);
    parent?.appendChild(node);
    return node;
  };
  const under = el('g', { class: 'scene scene--under' });
  stage.layers.nodes.before(under);
  const over = el('g', { class: 'scene scene--over' }, stage.svg);
  const k = { el, under, over, look: null, centred: [] };

  /** Position of a device in this scene (or the point itself). */
  k.pos = (id) => {
    if (Array.isArray(id)) return id;
    const at = stage.lesson.nodes[id].at;
    return [at[0], at[1]];
  };
  /** Fade any shape or helper object. */
  k.vis = (item, o) => { const { style } = item.g ?? item; style.opacity = clamp(o); style.pointerEvents = o < 0.05 ? 'none' : ''; }; // an invisible shape must not block a popup
  k.node = (id) => stage.nodeEls[id].g;
  /** Explanation shown in the popup when the learner hovers, taps or focuses the shape. */
  k.info = (item, title, what) => {
    const node = item.g ?? item;
    node.dataset.tipTitle = title;
    node.dataset.tipWhat = what;
    node.setAttribute('tabindex', '0');
    node.setAttribute('role', 'button');
    node.setAttribute('aria-label', `${title}. ${what}`);
    return item;
  };

  k.group = (x = 0, y = 0, parent = over) => {
    const g = el('g', { transform: `translate(${x} ${y})` }, parent);
    return { g, x, y, move(nx, ny, s = 1, r = 0) { g.setAttribute('transform', `translate(${nx.toFixed(1)} ${ny.toFixed(1)}) rotate(${r}) scale(${s.toFixed(3)})`); } };
  };
  k.path = (d, cls, parent = over) => el('path', { d, class: cls }, parent);
  k.rect = (x, y, w, h, cls, parent = over, rx = 6) => el('rect', { x, y, width: w, height: h, rx, class: cls }, parent);
  k.dot = (r, cls, parent = over) => {
    const c = el('circle', { r, class: cls }, parent);
    return { g: c, move(x, y) { c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1)); } };
  };
  k.text = (x, y, content, cls = '', parent = over, anchor = 'middle') => {
    const t = el('text', { x, y, class: `sc-t ${cls}`, 'text-anchor': anchor }, parent);
    t.textContent = content;
    return { g: t, set(value) { if (t.textContent !== value) t.textContent = value; } };
  };
  /** A caption pill. Its width follows the text (monospace font). */
  k.cap = (x, y, content, tone = 'plain', parent = over) => {
    const g = el('g', { class: `sc-cap sc-cap--${tone}`, transform: `translate(${x} ${y})` }, parent);
    const bg = el('rect', { y: -14, height: 28, rx: 14 }, g);
    const t = el('text', { y: 4.5, 'text-anchor': 'middle', class: 'sc-t' }, g);
    let now, toneNow = tone;
    const cap = {
      g,
      set(value, nextTone = toneNow) {
        if (value !== now) {
          now = value; t.textContent = value;
          const w = value.length * 7.85 + 24;
          bg.setAttribute('x', -w / 2); bg.setAttribute('width', w);
        }
        if (nextTone !== toneNow) { g.setAttribute('class', `sc-cap sc-cap--${nextTone}`); toneNow = nextTone; }
      },
      move(nx, ny) { g.setAttribute('transform', `translate(${nx.toFixed(1)} ${ny.toFixed(1)})`); },
    };
    cap.set(content);
    if (x === 0 && parent === over) k.centred.push({ cap, y }); // stays in view when a phone camera pans
    return cap;
  };
  /** Round badge with an icon. */
  k.badge = (x, y, glyph, tone = 'ok') => {
    const g = el('g', { class: `sc-badge sc-badge--${tone}`, transform: `translate(${x} ${y})` }, over);
    el('circle', { r: 17 }, g);
    el('path', { d: GLYPHS[glyph] }, g);
    return { g, pop(p) { const s = p <= 0 ? 0 : p < 1 ? 1 + Math.sin(p * Math.PI) * 0.35 : 1; g.setAttribute('transform', `translate(${x} ${y}) scale(${(s * Math.min(1, p * 3)).toFixed(3)})`); } };
  };
  /** A sheet of paper with a title: tables, notes and terminals. */
  k.card = (x, y, w, h, title, cls = '') => {
    const card = k.group(x, y);
    card.g.setAttribute('class', `sc-card ${cls}`);
    k.rect(-w / 2 + 3, -h / 2 + 4, w, h, 'sc-card__drop', card.g, 10);
    k.rect(-w / 2, -h / 2, w, h, 'sc-card__bg', card.g, 10);
    if (title) {
      k.text(-w / 2 + 14, -h / 2 + 21, title, 'sc-t--head', card.g, 'start');
      k.path(`M${-w / 2} ${-h / 2 + 32}h${w}`, 'sc-rule', card.g);
    }
    card.w = w; card.h = h;
    card.line = (row, content, clsLine = '') => k.text(-w / 2 + 14, -h / 2 + 52 + row * 23, content, clsLine, card.g, 'start');
    card.row = (row) => k.rect(-w / 2 + 6, -h / 2 + 36 + row * 23, w - 12, 23, 'sc-rowhit', card.g, 5);
    return card;
  };

  /** A path through devices or points. at(p) is the position after fraction p of its length. */
  k.route = (stops, lift = 0) => {
    const pts = stops.map((s) => { const [x, y] = k.pos(s); return [x, y - lift]; });
    const lens = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
    const total = lens.reduce((a, b) => a + b, 0);
    return {
      pts, total,
      at(p) {
        let d = clamp(p) * total;
        for (let i = 0; i < lens.length; i++) {
          if (d <= lens[i] || i === lens.length - 1) { const f = lens[i] ? d / lens[i] : 0; return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; }
          d -= lens[i];
        }
      },
      /** Fraction at which stop i is reached. */
      stop: (i) => lens.slice(0, i).reduce((a, b) => a + b, 0) / total,
    };
  };
  /** A cable with an outline, so it reads as a solid object. draw(p) reveals it from its start. */
  k.cable = (stops, tone = 'plain', { width = 5, curve = 0, dash } = {}) => {
    const r = k.route(stops);
    let d = `M${r.pts.map((p) => p.join(' ')).join('L')}`;
    if (curve) {
      const [[ax, ay], [bx, by]] = r.pts, mx = (ax + bx) / 2, my = (ay + by) / 2, L = Math.hypot(bx - ax, by - ay) || 1;
      const cx = mx - ((by - ay) / L) * curve, cy = my + ((bx - ax) / L) * curve;
      d = `M${ax} ${ay}Q${cx} ${cy} ${bx} ${by}`;
      r.at = (p) => { const q = 1 - p; return [q * q * ax + 2 * q * p * cx + p * p * bx, q * q * ay + 2 * q * p * cy + p * p * by]; };
    }
    const g = el('g', { class: `sc-cable sc-cable--${tone}` }, under);
    const outer = el('path', { d, class: 'sc-cable__out', 'stroke-width': width + 4 }, g);
    const inner = el('path', { d, class: 'sc-cable__in', 'stroke-width': width, 'stroke-dasharray': dash }, g);
    if (dash) outer.style.opacity = 0;
    const total = outer.getTotalLength();
    return Object.assign(r, {
      g,
      draw(p) { if (dash) { g.style.opacity = p > 0.02 ? 1 : 0; return; } for (const e of [outer, inner]) { e.style.strokeDasharray = `${total * p} ${total + 9}`; } g.style.opacity = p > 0.005 ? 1 : 0; },
      tone(name) { const c = `sc-cable sc-cable--${name}`; if (g.getAttribute('class') !== c) g.setAttribute('class', c); },
    });
  };
  /** An envelope with an optional label. follow(route, p) places it and hides it outside 0..1. */
  k.packet = (label = '', tone = 'req') => {
    const g = el('g', { class: `sc-packet sc-packet--${tone}` }, over);
    const box = el('g', { transform: 'scale(1.35)' }, g);
    el('polygon', { points: '-15,-3 0,-12 16,-4 16,3 0,13 -15,4', class: 'sc-packet__body' }, box);
    el('path', { d: 'M-15-3L0 3 16-4M0 3v10', class: 'sc-packet__fold' }, box);
    const cap = label ? k.cap(0, -34, label, 'plain', g) : null;
    let first = !k.lead; if (first) k.lead = true;
    const packet = {
      g, cap,
      move(x, y, o = 1) {
        g.setAttribute('transform', `translate(${x.toFixed(1)} ${(y - 8).toFixed(1)})`);
        g.style.opacity = o; g.style.pointerEvents = o < 0.1 ? 'none' : '';
        if (first && o > 0.3) k.look = x;
      },
      follow(route, p, stay = false) {
        const [x, y] = route.at(clamp(p));
        packet.move(x, y, p <= 0 || (p >= 1 && !stay) ? 0 : 1);
      },
      tone(name) { const c = `sc-packet sc-packet--${name}`; if (g.getAttribute('class') !== c) g.setAttribute('class', c); },
    };
    packet.move(0, 0, 0);
    return packet;
  };
  /** The lesson's photo, drawn as a small framed picture. */
  k.photo = (w = 60, h = 44, parent = over) => {
    const p = k.group(0, 0, parent);
    p.g.setAttribute('class', 'sc-photo');
    k.rect(-w / 2, -h / 2, w, h, 'sc-photo__sky', p.g, 4);
    el('circle', { cx: w * 0.24, cy: -h * 0.18, r: h * 0.13, class: 'sc-photo__sun' }, p.g);
    k.path(`M${-w / 2 + 2} ${h / 2 - 2}l${w * 0.3} ${-h * 0.52} ${w * 0.22} ${h * 0.3} ${w * 0.13} ${-h * 0.16} ${w * 0.27} ${h * 0.38}z`, 'sc-photo__hill', p.g);
    k.rect(-w / 2, -h / 2, w, h, 'sc-photo__edge', p.g, 4);
    return p;
  };
  /** Horizontal meter. set(0..1). */
  k.meter = (x, y, w, tone = 'ok', h = 16) => {
    const m = k.group(x, y);
    k.rect(0, -h / 2, w, h, 'sc-meter', m.g, h / 2);
    const fill = k.rect(0, -h / 2, 0, h, `sc-meter__fill sc-fill--${tone}`, m.g, h / 2);
    m.set = (v) => { const f = clamp(v) * w; fill.setAttribute('width', f.toFixed(1)); fill.style.opacity = f < h * 0.6 ? 0 : 1; };
    return m;
  };
  /** Expanding ring (radio wave, ping, sound). */
  k.ring = (x, y, tone = 'blue', flat = 1) => {
    const e = el('ellipse', { cx: x, cy: y, class: `sc-ring sc-stroke--${tone}` }, under);
    return { g: e, set(p, max) { e.setAttribute('rx', (p * max).toFixed(1)); e.setAttribute('ry', (p * max * flat).toFixed(1)); e.style.opacity = p <= 0 || p >= 1 ? 0 : Math.min(1, (1 - p) * 1.6); } };
  };
  /** A red cross that marks a cut cable. */
  k.cut = (x, y) => {
    const g = el('g', { class: 'sc-cut', transform: `translate(${x} ${y})` }, over);
    el('circle', { r: 15 }, g); el('path', { d: 'M-6-6l12 12M6-6l-12 12' }, g);
    return { g };
  };
  k.destroy = () => { under.remove(); over.remove(); };
  return k;
}

/** What each device is. Shown in the popup for every device in a scene. */
const DEVICES = {
  browser: ['Laptop', 'An end device. It creates data to send and reads the data it receives.'],
  phone: ['Phone', 'An end device that usually joins the network by radio: Wi-Fi, mobile data or Bluetooth.'],
  earbuds: ['Earbuds', 'A small end device linked to one phone or laptop over Bluetooth.'],
  printer: ['Network printer', 'A shared device. Anyone on the network with permission can send it a print job.'],
  server: ['Server', 'A computer running programs that wait for requests and answer them.'],
  switch: ['Switch', 'Connects devices inside one local network. It forwards each frame by MAC address.'],
  router: ['Router', 'Connects different networks. It picks the next hop for each packet by IP address.'],
  isp: ['Internet service provider', 'The company that carries your traffic between your network and the rest of the internet.'],
  nic: ['Network card (NIC)', 'The part of a device that connects it to a cable or to Wi-Fi. It owns the MAC address.'],
  repeater: ['Repeater', 'Receives a weak signal and sends a fresh copy, so the link can be longer.'],
  hub: ['Hub', 'An old device. It copies every signal to all other ports.'],
  bridge: ['Bridge', 'Joins two parts of a network and passes on only the frames that need to cross.'],
  l3switch: ['Layer 3 switch', 'A switch that can also route between VLANs, at high speed.'],
  modem: ['Modem', 'Changes your network signal into the signal used on the provider’s line, and back.'],
  ap: ['Access point', 'Connects Wi-Fi devices to the wired network.'],
  wlc: ['Wireless LAN controller', 'Sets up and watches many access points from one place.'],
  firewall: ['Firewall', 'Checks traffic against a list of rules and allows or blocks it.'],
  lb: ['Load balancer', 'Shares requests between several servers and skips servers that are down.'],
  proxy: ['Proxy', 'Makes the connection for someone else and stands in the middle.'],
  ids: ['IDS', 'Watches a copy of the traffic and raises an alert.'],
  ips: ['IPS', 'Stands in the traffic path and can block an attack.'],
  gateway: ['Gateway', 'Translates between two systems that speak different protocols.'],
  sensor: ['Sensor', 'A small device that measures something, such as temperature, and sends the value.'],
  cloud: ['Internet', 'Many separate networks joined together. The cloud hides the routers inside them.'],
};

/** One popup for the whole stage. Hover, tap or focus any shape that carries an explanation. */
export function mountTips(svg) {
  const host = svg.parentElement;
  const pop = document.createElement('div');
  pop.className = 'sc-tip'; pop.setAttribute('role', 'tooltip'); pop.hidden = true;
  host.append(pop);
  let pinned = null;
  const target = (event) => event.target.closest?.('[data-tip-title]');
  const show = (node) => {
    pop.replaceChildren(Object.assign(document.createElement('b'), { textContent: node.dataset.tipTitle }), Object.assign(document.createElement('p'), { textContent: node.dataset.tipWhat }));
    pop.hidden = false;
    const r = node.getBoundingClientRect(), h = host.getBoundingClientRect();
    const x = r.left - h.left + r.width / 2 - pop.offsetWidth / 2;
    let y = r.top - h.top - pop.offsetHeight - 10;
    if (y < 6) y = Math.min(r.bottom - h.top + 10, h.height - pop.offsetHeight - 6);
    pop.style.left = `${clamp(x, 6, Math.max(6, h.width - pop.offsetWidth - 6))}px`;
    pop.style.top = `${y}px`;
  };
  const hide = () => { pinned = null; pop.hidden = true; };
  svg.addEventListener('pointerover', (e) => { const n = target(e); if (n && !pinned) show(n); });
  svg.addEventListener('pointerout', () => { if (!pinned) pop.hidden = true; });
  svg.addEventListener('focusin', (e) => { const n = target(e); if (n?.matches(':focus-visible')) show(n); });
  svg.addEventListener('focusout', hide);
  svg.addEventListener('click', (e) => { const n = target(e); if (!n || n === pinned) return hide(); pinned = n; show(n); });
  svg.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
  return { hide };
}

/** Draw one part on the stage. Returns a function that removes it. */
export function openScene(stage, lesson, part, scenes, { still = false } = {}) {
  stage.onFrame = null;
  const nodes = Object.fromEntries(Object.entries(part.cast ?? {}).map(([id, [kind, label, x, y, size = 0.82, extra]]) => [id, {
    kind, label, at: [x, y], art: true, scale: size, labelSize: Math.round(12.5 / size),
    x: (x / 29.445 + y / 17) / 2, y: (y / 17 - x / 29.445) / 2, ...extra,
  }]));
  stage.frame = FRAME;
  stage.load({ ...lesson, nodes });
  stage.show({ show: Object.keys(nodes), edges: [], flows: [] }, { instant: true });
  const kit = createKit(stage);
  for (const [id, node] of Object.entries(nodes)) {
    const [title, what] = DEVICES[node.kind] ?? [node.label, ''];
    kit.info(stage.nodeEls[id].g, title === node.label ? title : `${node.label} · ${title}`, node.tip ?? what);
  }
  const [duration, draw, stillAt = duration * 0.8] = scenes[part.scene](kit);
  const frame = () => {
    draw(still ? stillAt : stage.time % duration);
    // Narrow screens cannot show the whole scene at a readable size, so the camera follows the action.
    const { clientWidth: w, clientHeight: h } = stage.svg;
    if (!w || !h) return;
    const full = FRAME.maxX - FRAME.minX, tall = FRAME.maxY - FRAME.minY;
    const fit = Math.min(w / full, h / tall);
    const zoom = still ? fit : Math.max(fit, Math.min(0.72, h / tall));
    const vw = w / zoom, vh = h / zoom, room = Math.max(0, (full - vw) / 2);
    const want = room ? clamp(kit.look ?? Math.sin(stage.time / 2600) * room, -room, room) : 0;
    stage.panX = stage.panX === undefined || !room ? want : stage.panX + (want - stage.panX) * 0.05;
    if (room || stage.panned) { stage.panned = room; for (const { cap, y } of kit.centred) cap.move(stage.panX, y); }
    stage.view = [stage.panX - vw / 2, -vh / 2, vw, vh];
    stage.svg.setAttribute('viewBox', stage.view.map((v) => v.toFixed(1)).join(' '));
  };
  /** Jump to a fraction of the scene (used by scripts/check-parts.mjs). */
  stage.seek = (fraction) => { stage.time = duration * fraction; stage.panX = undefined; };
  frame();
  stage.onFrame = frame;
  return () => { stage.onFrame = null; stage.frame = null; stage.panX = undefined; kit.destroy(); };
}

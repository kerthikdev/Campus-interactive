// Animations for the OSI Model section: one scene per part. See kit.js for the drawing helpers.
// Every layer keeps one colour in all scenes, so learners can recognise it at a glance.
import { ramp, line01, during, lerp, clamp } from './kit.js';
import { phase, slab, truck, person, typed } from './blocks.js';

const TAU = Math.PI * 2;
export const LAYERS = [null,
  ['Physical', 'mute', 'sends bits as signals', 'Cables, connectors, light and radio. It moves bits and does not understand them.'],
  ['Data Link', 'violet', 'delivers on one link', 'Ethernet and Wi-Fi. It moves frames between neighbours using MAC addresses.'],
  ['Network', 'blue', 'routes between networks', 'IP. It moves packets from network to network using IP addresses.'],
  ['Transport', 'amber', 'reaches the right program', 'TCP and UDP. They use port numbers to reach the right program.'],
  ['Session', 'teal', 'manages conversations', 'Opens, keeps and closes a conversation. Today apps, TLS and TCP share this job.'],
  ['Presentation', 'pink', 'formats the data', 'Text encoding, compression and encryption, so both sides read the same data.'],
  ['Application', 'ok', 'speaks for the app', 'HTTP, DNS, SSH and SMTP: the messages that programs exchange.'],
];
const name = (n) => LAYERS[n][0], tone = (n) => LAYERS[n][1];
/** The block for layer n, with its explanation in the popup. */
const layer = (k, n, opts = {}) => k.info(slab(k, { tone: tone(n), text: `${n}  ${name(n)}`, ...opts }), `Layer ${n}: ${name(n)}`, LAYERS[n][3]);

export const SCENES = {
  // ============================================================ 2.0 Overview
  tower(k) {
    const cap = k.cap(0, -207, 'Seven jobs, one on top of another');
    const all = [1, 2, 3, 4, 5, 6, 7].map((n) => layer(k, n, { w: 430, h: 40, note: LAYERS[n][2] }));
    return [11000, (t) => {
      let top = 0; k.look = -8;
      all.forEach((s, i) => { const p = ramp(t, 500 + i * 1100, 1100 + i * 1100); s.move(-8, lerp(-30, 0, p) + 182 - i * 52); k.vis(s, p); if (p > 0.5) top = i + 1; });
      cap.set(top ? `Layer ${top} ${LAYERS[top][2]}` : 'Seven jobs, one on top of another', top ? tone(top) : 'plain');
    }, 9800];
  },
  downAndUp(k) {
    k.cable([[-210, 140], [-210, 192], [210, 192], [210, 140]], 'plain', { width: 7 });
    const sides = [-210, 210].map((x) => [1, 2, 3, 4, 5, 6, 7].map((n) => ({ x, y: 146 - (n - 1) * 35, s: layer(k, n, { w: 178, h: 29, d: 12 }) })));
    const path = k.route([[-88, -64], [-88, 192], [88, 192], [88, -64]]), ball = k.dot(13, 'sc-fill--req sc-edge'), cap = k.cap(0, 217, '');
    return [11000, (t) => {
      const p = line01(t, 700, 9300), [x, y] = path.at(p); ball.move(x, y); k.look = x * 2;
      sides.forEach((side, i) => side.forEach(({ x: sx, y: sy, s }) => s.move(sx + (Math.abs(y - sy) < 18 && (i ? x > 80 : x < -80) ? (i ? -9 : 9) : 0), sy)));
      cap.set(p >= 1 ? 'Message delivered' : x < -80 ? 'Down: each layer adds' : x > 80 ? 'Up: each layer removes' : 'Across, as signals', p >= 1 ? 'ok' : 'plain');
    }, 9800];
  },
  tickets(k) {
    const cap = k.cap(0, -207, 'Every report says: “The internet is down”');
    const jobs = [['No light on the port', 1, 'Cabling team', -232], ['No route to branch', 3, 'Network team', -10], ['Error 500 on login', 7, 'App team', 212]];
    const notes = jobs.map(([what, n]) => { const g = k.group(); k.rect(-94, -30, 188, 60, 'sc-paper', g.g, 5); k.path('M94-30l-16 0l16 16z', 'sc-steel sc-edge', g.g); k.text(0, -5, what, 'sc-t--sm', g.g); const tag = k.text(0, 17, `Layer ${n}`, 'sc-t--head', g.g); return { g, tag }; });
    jobs.forEach(([, n, team, x]) => { k.info(slab(k, { x, y: 150, w: 180, h: 56, d: 26, tone: tone(n), text: team, cls: 'sc-t--lg' }), team, `Fixes problems at layer ${n}. Naming the layer sends the ticket straight to the right people.`); });
    return [10500, (t) => {
      let done = 0;
      notes.forEach(({ g, tag }, i) => { const a = 500 + i * 2900, p = ramp(t, a + 1300, a + 2400); g.move(lerp(0, jobs[i][3], p), lerp(-110, 78, p) - Math.sin(p * Math.PI) * 24); k.vis(g, ramp(t, a, a + 300)); k.vis(tag, ramp(t, a + 700, a + 1000)); if (p >= 1) done++; if (t > a) k.look = lerp(0, jobs[i][3], p); });
      cap.set(done === 3 ? 'Three different faults, three different teams' : 'Every report says: “The internet is down”', done === 3 ? 'ok' : 'plain');
    }, 9800];
  },
  // ============================================================ 2.1 Why Layered Models
  parcel(k) {
    const at = [-262, -92, 78, 248], spot = [-262, -92, 78, 214], jobs = [['Write', 'the app’s message'], ['Pack', 'a safe box'], ['Address', 'where it goes'], ['Drive', 'one road at a time']], tones = ['ok', 'amber', 'blue', 'violet'];
    k.rect(-335, 112, 670, 22, 'sc-belt', k.over, 11); const rolls = Array.from({ length: 16 }, (_, i) => { const r = k.group(-315 + i * 42, 123); k.path('M-6 0H6M0-6V6', 'sc-ink', r.g); return r; });
    const arms = at.map((x, i) => { const a = k.rect(x - 6, -110, 12, 40, 'sc-steel sc-edge', k.over, 3); slab(k, { x, y: -135, w: 142, h: 48, tone: tones[i], text: jobs[i][0], sub: jobs[i][1], cls: 'sc-t--head' }); return a; });
    const tr = truck(k, 'violet'), box = k.group(), letter = k.group(); k.rect(-26, -34, 52, 68, 'sc-paper', letter.g, 4); k.path('M-16-20H16M-16-8H16M-16 4H6', 'sc-ink', letter.g);
    slab(k, { w: 74, h: 54, d: 18, tone: 'amber', parent: box.g }); k.path('M-6-27V27M6-27V27', 'sc-ink', box.g); const label = k.rect(-31, -13, 62, 28, 'sc-paper', box.g, 3), lines = k.path('M-24-4H22M-24 5H10', 'sc-ink', box.g), cap = k.cap(0, 200, '');
    return [10500, (t) => {
      const i = phase(t, 2300, 4600, 6900), x = lerp(spot[Math.max(0, i - 1)], spot[i], i ? ramp(t, i * 2300, i * 2300 + 900) : 1), off = ramp(t, 8500, 10200) * 330; k.look = x;
      rolls.forEach((r, n) => r.move(-315 + n * 42, 123, 1, i && t % 2300 < 900 ? t / 3 : 0));
      arms.forEach((a, n) => a.setAttribute('height', (40 + 48 * during(t, n * 2300 + 900, n * 2300 + 2100)).toFixed(1)));
      letter.move(x, 74, 1 - ramp(t, 3300, 3600) * 0.5); k.vis(letter, ramp(t, 200, 600) * (1 - ramp(t, 3300, 3600)));
      box.move(x + off, t > 7800 ? 58 : 84); k.vis(box, ramp(t, 3300, 3600)); const l = ramp(t, 5700, 5900); k.vis(label, l); k.vis(lines, l);
      tr.drive(240 + off, 92); k.vis(tr, ramp(t, 7500, 7800));
      cap.set(['1. Write the letter', '2. Pack it in a box', '3. Add the address', '4. Hand it to the driver'][i]);
    }, 6400];
  },
  swapLink(k) {
    const wire = k.cable(['laptop', 'router'], 'violet'), radio = k.cable(['laptop', 'router'], 'radio', { dash: '2 11' });
    const web = slab(k, { y: -150, w: 330, h: 42, tone: 'ok', text: 'Web page (HTTP)', cls: 'sc-t--lg' }), ip = slab(k, { y: -98, w: 330, h: 42, tone: 'blue', text: 'TCP and IP', cls: 'sc-t--lg' }), a = slab(k, { w: 330, h: 42, tone: 'violet', text: 'Ethernet cable', cls: 'sc-t--lg' }), b = slab(k, { w: 330, h: 42, tone: 'pink', text: 'Wi-Fi radio', cls: 'sc-t--lg' });
    k.info(web, 'Unchanged', 'The page and its HTTP messages are the same on any link.'); k.info(ip, 'Unchanged', 'TCP and IP keep doing the same work.'); k.info(a, 'Layers 1 and 2', 'The link technology. This is the only part that is replaced.');
    const pk = k.packet('', 'ok'), r = k.route(['laptop', 'router']), cap = k.cap(0, 207, '');
    return [9500, (t) => {
      const p = ramp(t, 3400, 4600), q = ramp(t, 4300, 5500); a.move(lerp(0, -300, p), -46); k.vis(a, 1 - p); b.move(lerp(300, 0, q), -46); k.vis(b, q);
      k.vis(wire, 1 - p); k.vis(radio, q); const c = t < 3400 ? (t % 1600) / 1500 : t > 5700 ? ((t - 5700) % 1600) / 1500 : -1; pk.follow(r, c);
      cap.set(t < 3400 ? 'The page travels over a cable' : t < 5500 ? 'Swap only the link' : 'Same page, now over Wi-Fi', t > 5500 ? 'ok' : 'plain');
    }, 7200];
  },
  floors(k) {
    const rows = [[-70, 'Application', 'writes the request', 7], [58, 'Transport', 'adds the port', 4], [186, 'Network', 'adds the address', 3]];
    const people = rows.map(([y, a, b, n]) => { slab(k, { x: -10, y, w: 600, h: 20, d: 26, tone: tone(n) }); k.text(80, y - 62, a, 'sc-t--lg', k.over, 'start'); k.text(80, y - 40, b, 'sc-t--mute', k.over, 'start'); const p = person(k, tone(n)); p.move(-190, y - 38); return p; });
    const lift = k.rect(-60, -170, 84, 346, 'sc-empty'), doc = k.group(); k.info(lift, 'The service hatch', 'A layer only talks to the layer directly above and below it.'); k.rect(-24, -30, 48, 60, 'sc-paper', doc.g, 4); const marks = ['ok', 'amber', 'blue'].map((c, i) => k.rect(-17, -22 + i * 16, 34, 11, `sc-fill--${c} sc-edge`, doc.g, 2)), cap = k.cap(0, -207, '');
    return [9000, (t) => {
      const i = phase(t, 2800, 5600), y = lerp(rows[Math.max(0, i - 1)][0], rows[i][0], i ? ramp(t, i * 2800, i * 2800 + 1100) : 1) - 44; doc.move(-18, y);
      marks.forEach((m, n) => k.vis(m, ramp(t, n * 2800 + (n ? 1300 : 500), n * 2800 + (n ? 1700 : 900)))); people.forEach((p, n) => p.move(-190 + (n === i ? 62 * during(t, n * 2800 + 900, n * 2800 + 2600, 400) : 0), rows[n][0] - 38));
      cap.set(['The top floor passes work down', 'The middle floor adds its part', 'The next floor adds its own'][i]);
    }, 8000];
  },
  // ============================================================ 2.2 The Seven Layers at a Glance
  mnemonic(k) {
    const words = [null, 'Please', 'Do', 'Not', 'Throw', 'Sausage', 'Pizza', 'Away'];
    const rows = [1, 2, 3, 4, 5, 6, 7].map((n) => { const y = 190 - (n - 1) * 60, a = k.group(0, y); slab(k, { x: -270, w: 48, h: 40, tone: tone(n), text: words[n][0], cls: 'sc-t--xl', parent: a.g }); k.text(-210, 6, words[n], 'sc-t--xl', a.g, 'start'); const line = k.path(`M-100 ${y}H14`, 'sc-dash'), b = layer(k, n, { w: 250, h: 40, cls: 'sc-t--lg' }); return { a, b, y, line }; });
    return [12000, (t) => rows.forEach(({ a, b, y, line }, i) => { const p = ramp(t, 300 + i * 650, 800 + i * 650), q = ramp(t, 5400 + i * 650, 6000 + i * 650); a.move(lerp(-40, 0, p), y); k.vis(a, p); b.move(lerp(230, 170, q), y); k.vis(b, q); k.vis(line, q); }), 11000];
  },
  threeGroups(k) {
    const info = { 7: ['The app’s layers', 'Handled by the browser or app'], 4: ['The bridge', 'Handled by the operating system'], 3: ['The network’s layers', 'Handled by routers and switches'] };
    const all = [1, 2, 3, 4, 5, 6, 7].map((n) => layer(k, n, { w: 240, h: 38 })), gap = (n) => (n > 4 ? 2 : n > 3 ? 1 : 0);
    const notes = [[7, 6, 3], [4, 4, 1], [3, 2, 3]].map(([n, mid, count]) => { const y = 180 - (mid - 1) * 47 - gap(mid) * 28, h = count * 23 - 6, g = k.group(); k.path(`M-34 ${y - h}h14v${h * 2}h-14M-20 ${y}h16`, 'sc-ink', g.g); k.text(10, y - 4, info[n][0], 'sc-t--lg', g.g, 'start'); k.text(10, y + 17, info[n][1], 'sc-t--sm sc-t--mute', g.g, 'start'); return g; });
    return [8500, (t) => { const s = ramp(t, 900, 2000); all.forEach((b, i) => b.move(-190, 180 - i * 47 - gap(i + 1) * 28 * s)); notes.forEach((g, i) => { const p = ramp(t, 2200 + (2 - i) * 1300, 2700 + (2 - i) * 1300); g.move(lerp(30, 0, p), 0); k.vis(g, p); }); }, 7500];
  },
  readDepth(k) {
    const rows = [['switch', 1, 'reads MAC'], ['router', 2, 'reads IP'], ['firewall', 3, 'reads port'], ['web', 4, 'reads it all']], names = ['MAC', 'IP', 'Port', 'Web request'], cols = ['violet', 'blue', 'amber', 'ok'], ws = [78, 78, 78, 146];
    const list = rows.map(([id, deep, what]) => { const y = k.pos(id)[1] + 4; let x = -150; const parts = ws.map((w, i) => { const s = slab(k, { x: x + w / 2, y, w, h: 48, d: 14, tone: cols[i], text: names[i] }); x += w + 3; return s; }); const scan = k.rect(-154, y - 38, 6, 74, 'sc-scan', k.over, 3), note = k.text(0, 0, '', '', k.over); k.vis(note, 0); return { y, deep, parts, scan, what, end: -150 + ws.slice(0, deep).reduce((a, w) => a + w + 3, 0) }; });
    return [10500, (t) => list.forEach((r, i) => { const p = ramp(t, 500 + i * 2200, 1900 + i * 2200), on = t > 500 + i * 2200, x = lerp(-150, r.end, p); r.scan.setAttribute('x', (x - 3).toFixed(1)); k.vis(r.scan, on ? 1 : 0); r.parts.forEach((s, n) => k.vis(s, n < r.deep && on && p > (n + 0.2) / r.deep ? 1 : 0.38)); if (on && p < 1) k.look = x; }), 9800];
  },
  osiToTcp(k) {
    k.text(-185, -196, 'OSI: 7 layers', 'sc-t--lg'); k.text(185, -196, 'TCP/IP: 4 layers', 'sc-t--lg');
    const y = (n) => 190 - (n - 1) * 56, joins = [[1, 2, 'Link', 'violet', 'Ethernet, Wi-Fi'], [3, 3, 'Internet', 'blue', ''], [4, 4, 'Transport', 'amber', ''], [5, 7, 'Application', 'ok', 'HTTP, DNS, SSH']];
    const left = [1, 2, 3, 4, 5, 6, 7].map((n) => layer(k, n, { x: -190, y: y(n), w: 240, h: 42 }));
    const right = joins.map(([a, b, s, c, sub]) => { const lines = k.path(Array.from({ length: b - a + 1 }, (_, i) => `M-48 ${y(a + i)}L48 ${(y(a) + y(b)) / 2}`).join(''), 'sc-ink'); return { a, b, lines, s: slab(k, { w: 240, h: (b - a) * 56 + 42, tone: c, text: s, sub, cls: 'sc-t--lg' }), y: (y(a) + y(b)) / 2 }; });
    return [9000, (t) => right.forEach((r, i) => { const p = ramp(t, 800 + i * 1700, 1600 + i * 1700); r.s.move(lerp(60, 180, p), r.y, lerp(0.7, 1, p)); k.vis(r.s, p); k.vis(r.lines, p); left.forEach((s, n) => { if (n + 1 >= r.a && n + 1 <= r.b) s.move(-190 + 16 * during(t, 700 + i * 1700, 1900 + i * 1700), y(n + 1)); }); }), 8300];
  },
  // ============================================================ 2.3 Layer 1: Physical
  scope(k) {
    const bits = [0, 1, 0, 0, 1, 0, 0, 0]; k.rect(-300, 10, 600, 168, 'sc-screen', k.over, 14); let grid = ''; for (let x = -260; x <= 260; x += 65) grid += `M${x} 26V162`; for (let y = 34; y <= 154; y += 30) grid += `M-284 ${y}H284`; k.path(grid, 'sc-grid');
    const trace = k.path('', 'sc-trace'), tiles = bits.map((b) => slab(k, { w: 46, h: 42, d: 12, tone: b ? 'ok' : 'mute', text: String(b), cls: 'sc-t--xl' }));
    k.info(slab(k, { y: -62, w: 300, h: 46, d: 22, tone: 'amber', text: 'Network interface', cls: 'sc-t--lg' }), 'Network interface', 'The chip and port that turn bits into signals, and signals back into bits.'); const cap = k.cap(0, 208, '');
    const X = (i) => -260 + i * 65, Y = (b) => (b ? 52 : 136);
    return [10000, (t) => {
      const p = clamp((t - 1000) / 850, 0, 8); tiles.forEach((s, i) => { const q = ramp(p, i, i + 0.55); s.move(lerp(-245 + i * 70, 0, q), lerp(-160, -78, q), 1 - q * 0.5); k.vis(s, 1 - ramp(q, 0.8, 1)); });
      let d = ''; for (let i = 0; i < 8 && p > i + 0.5; i++) { const e = X(i) + 65 * clamp((p - i - 0.5) * 2); d += `${i ? 'V' : `M${X(0)} `}${Y(bits[i])}H${e.toFixed(1)}`; } trace.setAttribute('d', d); k.look = lerp(-200, 200, p / 8);
      const now = Math.min(7, Math.floor(p)); cap.set(p >= 8 ? '8 bits sent: the letter H' : bits[now] ? 'Bit 1: high voltage' : 'Bit 0: low voltage', p >= 8 ? 'ok' : 'plain');
    }, 9000];
  },
  rj45(k) {
    const wires = [['white/orange', '#e8862e', 1, 0], ['orange', '#e8862e', 0, 0], ['white/green', '#4d9b4a', 1, 1], ['blue', '#4479c4', 0, 2], ['white/blue', '#4479c4', 1, 2], ['green', '#4d9b4a', 0, 1], ['white/brown', '#8a5a34', 1, 3], ['brown', '#8a5a34', 0, 3]], mid = [-105, -35, 35, 105], Y = (i) => -115 + i * 33;
    k.path('M-345-140H-222Q-206-140-206-124V124Q-206 140-222 140H-345Z', 'sc-jacket');
    const paths = wires.map(([label, color, striped, pair], i) => {
      let d = ''; for (let x = -210; x <= -70; x += 5) d += `${d ? 'L' : 'M'}${x} ${(mid[pair] + Math.sin((x + 210) / 11.2) * (striped ? 13 : -13)).toFixed(1)}`; d += `C-20 ${mid[pair]} -30 ${Y(i)} 40 ${Y(i)}H150`;
      const edge = k.path(d, 'sc-wire__edge'), base = k.path(d, 'sc-wire'), len = base.getTotalLength(); base.style.stroke = striped ? '#fffaf0' : color; const stripe = striped ? k.path(d, 'sc-wire') : null; if (stripe) { stripe.style.stroke = color; stripe.style.strokeDasharray = '9 9'; }
      const pin = k.rect(150, Y(i) - 5, 42, 10, 'sc-gold', k.over, 2), text = k.text(214, Y(i) + 4, `${i + 1} ${label}`, 'sc-t--sm', k.over, 'start');
      return { draw(p) { for (const e of [edge, base]) e.style.strokeDasharray = `${len * p} ${len + 9}`; if (stripe) stripe.style.opacity = ramp(p, 0.9, 1); k.vis(pin, ramp(p, 0.8, 1)); k.vis(text, ramp(p, 0.8, 1)); } };
    });
    k.info(k.rect(96, -140, 108, 286, 'sc-clear', k.over, 8), 'RJ45 plug', 'The clear plug on the end of an Ethernet cable. Eight gold pins touch the eight wires.'); const cap = k.cap(0, 200, '');
    return [9000, (t) => { let n = 0; paths.forEach((w, i) => { const p = ramp(t, 400 + i * 800, 1400 + i * 800); w.draw(p); if (p >= 1) n = i + 1; }); cap.set(n === 8 ? 'T568B order: use it on both ends' : 'Four twisted pairs, eight wires', n === 8 ? 'ok' : 'plain'); }, 8200];
  },
  hubFlood(k) {
    const cables = ['a', 'b', 'c', 'd'].map((id) => k.cable([id, 'hub'])), a = k.route(['a', 'hub']), outs = ['b', 'c', 'd'].map((id) => k.route(['hub', id])), dots = [0, 1, 2].map(() => k.dot(12, 'sc-fill--req sc-edge')), marks = ['b', 'c', 'd'].map((id) => { const [x, y] = k.pos(id); return k.badge(x + (id === 'c' ? -66 : 66), y - 34, id === 'd' ? 'check' : 'cross', id === 'd' ? 'ok' : 'bad'); }), cap = k.cap(0, 212, '');
    return [7500, (t) => {
      const p = line01(t, 500, 2000), q = line01(t, 2300, 3900); dots.forEach((d, i) => { if (q > 0) d.move(...outs[i].at(q)); else d.move(...a.at(p)); k.vis(d, p > 0 && q < 1 ? 1 : 0); });
      cables.forEach((c, i) => c.tone(i === 0 ? (p > 0 ? 'req' : 'plain') : q > 0 ? 'req' : 'plain')); marks.forEach((m, i) => m.pop(line01(t, 4100 + i * 250, 4500 + i * 250)));
      cap.set(t < 2300 ? 'Asha sends to John' : t < 4100 ? 'The hub copies it to everyone' : 'Only John needed it', t > 4100 ? 'amber' : 'plain');
    }, 6200];
  },
  linkLight(k) {
    const c = k.card(0, 128, 640, 122, '$ ip link show eth0', 'sc-card--term'), l1 = c.line(0, ''), l2 = c.line(1, ''); const cap = k.cap(0, -207, '');
    slab(k, { x: 165, y: -70, w: 200, h: 180, d: 34, tone: 'mute' }); k.rect(95, -100, 118, 92, 'sc-hole', k.over, 6); const led = [k.rect(82, -148, 44, 20, 'sc-led', k.over, 5), k.rect(204, -148, 44, 20, 'sc-led', k.over, 5)];
    k.info(led[0], 'Link light', 'On when the port detects a signal from the other side.'); k.info(led[1], 'Activity light', 'Blinks while data is moving.');
    const plug = k.group(); k.rect(-250, -13, 190, 26, 'sc-jacket', plug.g, 6); k.rect(-62, -38, 116, 76, 'sc-clear', plug.g, 8); k.path('M-30-22H50M-30-8H50M-30 6H50M-30 20H50', 'sc-goldline', plug.g); k.rect(-34, -52, 60, 14, 'sc-clear', plug.g, 4);
    return [9000, (t) => {
      const p = ramp(t, 3000, 4000), up = t > 4400; plug.move(lerp(-90, 104, p), -54); led[0].style.fill = up ? '#69c95f' : ''; led[1].style.fill = up && Math.floor(t / 180) % 3 ? '#f0b63c' : ''; k.look = p > 0 && t < 5600 ? 60 : -130;
      l1.set(up ? '2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500' : '2: eth0: <NO-CARRIER,BROADCAST,MULTICAST,UP> mtu 1500'); l2.set(up ? '   state UP' : '   state DOWN'); l2.g.setAttribute('class', `sc-t ${up ? 'sc-t--good' : 'sc-t--req'}`);
      cap.set(t < 3000 ? 'NO-CARRIER: no signal on the port' : up ? 'Light on: layer 1 works' : 'Push the plug in until it clicks', up ? 'ok' : t < 3000 ? 'bad' : 'plain');
    }, 7000];
  },
  // ============================================================ 2.4 Layer 2: Data Link
  frameTrain(k) {
    k.path('M-340 138H340M-340 150H340', 'sc-ink'); k.path(Array.from({ length: 34 }, (_, i) => `M${-335 + i * 20} 132V156`).join(''), 'sc-ink');
    const f = [['To MAC', '6 bytes', 104, 'violet', 'Destination MAC address', 'The device on this link that should take the frame.'], ['From MAC', '6 bytes', 104, 'violet', 'Source MAC address', 'The sender on this link. Switches learn from it.'], ['Type', '2 bytes', 72, 'pink', 'Type', 'What is inside: 0x0800 is IPv4, 0x86DD is IPv6, 0x0806 is ARP.'], ['IP packet', '46–1,500 bytes', 164, 'blue', 'Cargo', 'The IP packet. Short data is padded to 46 bytes.'], ['Check', '4 bytes', 72, 'teal', 'Frame check (FCS)', 'A number that lets the receiver detect damage.']];
    const train = k.group(), wheels = []; train.g.dataset.enters = ''; let x = -248; const engine = k.group(-292, 0, train.g); k.path('M-34 30V-6L-14-34H30V30Z', 'sc-fill--req sc-edge', engine.g); k.path('M-20-8L-8-24H12V-8Z', 'sc-paper', engine.g);
    const cars = f.map(([a, b, w, c, title, what]) => { const s = k.info(slab(k, { x: x + w / 2, y: 0, w, h: 58, d: 14, tone: c, text: a, sub: b, cls: 'sc-t--head', parent: train.g }), title, what); s.cx = x + w / 2; for (const o of [-w / 2 + 18, w / 2 - 18]) wheels.push([k.group(0, 0, train.g), s.cx + o]); x += w + 8; return s; });
    for (const o of [-312, -276]) wheels.push([k.group(0, 0, train.g), o]); for (const [w] of wheels) { k.el('circle', { r: 11, class: 'sc-hub' }, w.g); k.path('M-6 0H6M0-6V6', 'sc-spoke', w.g); }
    const card = k.card(0, -130, 560, 92, ' '), h = card.line(-1.35, '', 'sc-t--head'), line = card.line(0.1, '');
    return [12500, (t) => {
      const p = ramp(t, 200, 2300), dx = lerp(700, 0, p); train.move(dx, 90); k.vis(train, ramp(t, 200, 700)); wheels.forEach(([w, wx]) => w.move(wx, 36, 1, -dx * 4));
      const i = Math.min(4, Math.floor((t - 2500) / 1900)); cars.forEach((c, n) => c.move(c.cx, n === i ? -8 : 0)); if (i >= 0) k.look = cars[i].cx; k.vis(card, ramp(t, 2300, 2700)); if (i >= 0) { h.set(f[i][4]); line.set(f[i][5]); }
    }, 5000];
  },
  macPlate(k) {
    slab(k, { x: -12, y: -62, w: 610, h: 170, d: 30, tone: 'ok' }); k.path('M-290-128H-200V-108M290-128H180V-108M-290 6H-230M290 6H190', 'sc-track');
    const hex = ['00', '00', '5e', '00', '53', '10'], tiles = hex.map((h, i) => slab(k, { w: 74, h: 66, d: 14, tone: i < 3 ? 'violet' : 'blue', text: h, cls: 'sc-t--xl' }));
    const left = k.group(), right = k.group(); for (const [g, x, a, b] of [[left, -160, 'Maker’s code', 'which company'], [right, 160, 'Device code', 'which card']]) { k.path(`M${x - 122} 44v12h244v-12`, 'sc-ink', g.g); k.text(x, 80, a, 'sc-t--lg', g.g); k.text(x, 101, b, 'sc-t--mute', g.g); }
    const bits = [...'01010011'].map((b, i) => { const s = slab(k, { x: -129 + i * 37, y: 150, w: 32, h: 34, d: 9, tone: b === '1' ? 'blue' : 'mute', text: b, cls: 'sc-t--head' }); return s; }), cap = k.cap(0, 207, '');
    return [10000, (t) => {
      const gap = ramp(t, 3000, 3900) * 14; tiles.forEach((s, i) => { const p = ramp(t, 300 + i * 350, 800 + i * 350); s.move(-232 + i * 90 + (i < 3 ? -gap : gap), lerp(-120, -58, p)); k.vis(s, p); });
      const n = ramp(t, 3700, 4300); k.vis(left, n); k.vis(right, ramp(t, 4600, 5200)); bits.forEach((s, i) => k.vis(s, ramp(t, 6300 + i * 130, 6600 + i * 130)));
      cap.set(t < 3000 ? 'Six pairs, printed on the network card' : t < 6300 ? 'Two halves: maker and device' : '53 is 8 bits. Six pairs make 48 bits');
    }, 9000];
  },
  arp(k) {
    const ends = ['phone', 'router', 'printer']; k.cable(['laptop', 'switch']); ends.forEach((id) => k.cable(['switch', id])); const outs = ends.map((id) => k.route(['laptop', 'switch', id])), asks = ends.map(() => k.packet('', 'req')), reply = k.packet('It’s me', 'ok'), back = k.route(['router', 'switch', 'laptop']);
    const no = ['phone', 'printer'].map((id) => { const [x, y] = k.pos(id); return k.badge(x + 62, y - 30, 'cross', 'bad'); }), cap = k.cap(-140, -190, ''), card = k.card(-165, 165, 330, 76, 'Laptop’s neighbour table'), row = card.line(0, '');
    return [9500, (t) => {
      const p = line01(t, 900, 3300); asks.forEach((a, i) => a.follow(outs[i], p)); no.forEach((b) => b.pop(line01(t, 3400, 3800) * (t < 8800 ? 1 : 0))); const q = line01(t, 4300, 6500); reply.follow(back, q); if (q > 0) k.look = back.at(q)[0];
      row.set(q >= 1 ? '192.168.1.1  00:00:5e:00:53:01' : '192.168.1.1  unknown'); cap.set(q >= 1 ? 'Saved for the next frames' : t < 3400 ? 'Who has 192.168.1.1?' : 'Only the owner answers', q >= 1 ? 'ok' : 'plain');
    }, 7400];
  },
  frameCheck(k) {
    k.cable(['laptop', 'server']); const make = () => { const g = k.group(), s = slab(k, { w: 136, h: 44, d: 14, tone: 'violet', text: '1 0 1 1', cls: 'sc-t--lg', parent: g.g }); return { g, s }; }, bad = make(), good = make(), bolt = k.path('M10-60L-22 4H0L-12 56L28-14H4L20-60Z', 'sc-gear');
    const card = k.card(0, 160, 440, 100, 'The server checks the frame'), a = card.line(0, 'Check number in the frame:  A7'), b = card.line(1, ''), cap = k.cap(0, -207, ''), no = k.badge(300, -75, 'cross', 'bad'), yes = k.badge(300, -75, 'check'); k.info(bolt, 'Electrical noise', 'A motor, a bad connector or a bent cable can flip bits on the way.');
    return [11000, (t) => {
      const run = (f, s, from) => { const p = line01(t, from, from + 2600); f.g.move(lerp(-165, 165, p), -62); k.vis(f.g, p > 0 && p < 1 ? 1 : 0); if (p > 0 && p < 1) k.look = lerp(-165, 165, p); return p; };
      const p = run(bad, 0, 500), q = run(good, 0, 6000), hit = t > 1800 && t < 5600; bad.s.text.set(hit ? '1 0 0 1' : '1 0 1 1'); bad.s.tone(hit ? 'bad' : 'violet'); bolt.setAttribute('transform', 'translate(0 -128) scale(.8)'); k.vis(bolt, during(t, 1300, 2300, 150));
      b.set(p >= 1 && t < 6000 ? 'Check number computed:      3C' : q >= 1 ? 'Check number computed:      A7' : ''); b.g.setAttribute('class', `sc-t ${q >= 1 ? 'sc-t--good' : 'sc-t--bad'}`); no.pop(t < 5800 ? line01(t, 3300, 3700) : 0); yes.pop(line01(t, 8800, 9200));
      cap.set(t < 1500 ? 'A frame leaves the laptop' : t < 3100 ? 'Noise flips one bit' : t < 5900 ? 'Numbers differ: drop the frame' : q < 1 ? 'A clean copy is sent again' : 'Numbers match: accept', q >= 1 ? 'ok' : hit && t > 3100 ? 'bad' : 'plain');
    }, 9900];
  },
  // ============================================================ 2.5 Layer 3: Network
  signpost(k) {
    k.cable([[-338, 62], 'router']); const to = ['peer', 'branch', 'internet'], cb = to.map((id) => k.cable(['router', id])), card = k.card(-160, -150, 344, 128, 'Routing table'), hits = to.map((_, i) => card.row(i));
    ['192.168.1.0/24   office network', '10.20.0.0/16     branch link', '0.0.0.0/0        provider'].forEach((s, i) => card.line(i, s)); const pk = to.map((_, i) => k.packet(['192.168.1.20', '10.20.0.5', '203.0.113.10'][i], ['ok', 'violet', 'req'][i])), cap = k.cap(-150, 188, '');
    return [12000, (t) => {
      const i = Math.min(2, Math.floor(t / 4000)), u = t - i * 4000; to.forEach((id, n) => { const on = n === i, p = line01(u, 200, 1300), q = line01(u, 2200, 3700); if (on && q > 0) pk[n].follow(k.route(['router', id]), q); else if (on) { const [x, y] = k.route([[-300, 62], 'router']).at(p); pk[n].move(x, y, p > 0 ? 1 : 0); } else pk[n].move(0, 0, 0); if (on) k.look = q > 0 ? 200 : -140; k.vis(hits[n], on && u > 1400 ? 0.8 : 0); cb[n].tone(on && u > 2200 ? 'ok' : 'plain'); });
      cap.set(u < 1400 ? 'Read the destination IP' : u < 2200 ? 'Find the best row' : ['Same office: send it there', 'Branch: use the branch link', 'No other match: use default'][i], u > 2200 ? 'ok' : 'plain');
    }, 6900];
  },
  trucks(k) {
    k.rect(-340, 134, 680, 34, 'sc-roadbed', k.over, 0); k.path('M-335 151H335', 'sc-lane'); const a = truck(k, 'violet'), b = truck(k, 'amber'), box = slab(k, { w: 122, h: 42, d: 14, tone: 'blue', text: 'IP packet', sub: 'to 203.0.113.10' }); k.info(box, 'The IP packet', 'The source and destination IP addresses stay the same for the whole trip, unless NAT changes them.');
    k.info(a, 'First frame', 'Carries the packet across the office link only.'); k.info(b, 'Second frame', 'A new frame with new MAC addresses for the next link.'); const la = k.text(0, 0, 'Frame 1: to the router', ''), lb = k.text(0, 0, 'Frame 2: to the provider', ''), cap = k.cap(0, -190, '');
    return [9500, (t) => {
      const p = ramp(t, 300, 2700), l = ramp(t, 3200, 4500), q = ramp(t, 5200, 7900), ax = lerp(-240, -112, p), bx = lerp(100, 235, q); a.drive(ax, 116); b.drive(bx, 116); box.move(l < 1 ? lerp(ax - 26, 74, l) : bx - 26, 101 - Math.sin(l * Math.PI) * 46); const gone = ramp(t, 4700, 5300); k.vis(a, 1 - gone * 0.75); k.vis(la, 1 - gone); k.vis(b, ramp(t, 2900, 3300)); k.vis(lb, ramp(t, 4700, 5300)); k.look = l < 1 ? ax : bx;
      la.g.setAttribute('x', Math.max(ax, -240).toFixed(1)); la.g.setAttribute('y', 194); lb.g.setAttribute('x', Math.min(bx, 235).toFixed(1)); lb.g.setAttribute('y', 194);
      cap.set(t < 2900 ? 'Frame 1 carries the packet to the router' : t < 4700 ? 'The router takes the packet out' : 'New frame, same packet', t > 4700 ? 'ok' : 'plain');
    }, 6800];
  },
  ttlLoop(k) {
    const ids = ['r1', 'r2', 'r3', 'r1']; k.cable(ids); const loop = k.route(ids), pk = k.packet('', 'req'), dial = k.group(0, -22); k.el('circle', { r: 46, class: 'sc-watch' }, dial.g); const n = k.text(0, 14, '5', 'sc-t--xl', dial.g); k.text(0, -10, 'TTL', 'sc-t--mute', dial.g); k.info(dial, 'Time to live (TTL)', 'A hop counter in the IP header. Real systems start at 64, 128 or 255.'); const stop = k.badge(...k.pos('r3'), 'cross', 'bad'), cap = k.cap(0, 217, '');
    return [10500, (t) => {
      const hop = Math.min(5, Math.max(0, (t - 600) / 1400)), whole = Math.floor(hop), left = 5 - whole; const [x, y] = loop.at([0, loop.stop(1), loop.stop(2), 1][whole % 3] + ramp(hop - whole, 0.15, 1) * ([loop.stop(1), loop.stop(2), 1][whole % 3] - [0, loop.stop(1), loop.stop(2)][whole % 3]));
      pk.move(x, y, hop < 5 ? 1 : 0); n.set(String(left)); stop.pop(line01(t, 7650, 8050)); cap.set(left ? 'Two wrong routes make a loop' : 'TTL is 0: drop it and tell the sender', left ? 'plain' : 'bad');
    }, 9200];
  },
  sameNetwork(k) {
    const g = [-60, 20]; const c0 = k.cable(['laptop', g]), yes = k.cable([g, 'printer']), no = k.cable([g, 'router']); void c0; k.path('M-60-52L36 20L-60 92L-156 20Z', 'sc-fill--amber sc-edge'); k.text(-60, 17, 'Same', 'sc-t--head'); k.text(-60, 35, 'network?', 'sc-t--head');
    const a = k.packet('.1.20', 'ok'), b = k.packet('.113.10', 'req'), top = k.card(-150, -160, 370, 100, 'My address: 192.168.1.10 /24'), l1 = top.line(0, ''), l2 = top.line(1, ''), y = k.cap(150, -190, 'Yes: send direct', 'ok'), n = k.cap(64, 132, 'No: use the gateway', 'amber');
    return [10500, (t) => {
      const i = t < 5200 ? 0 : 1, u = t - i * 5200; [a, b].forEach((pk, m) => { if (m !== i) return pk.move(0, 0, 0); const p = line01(u, 400, 1500), q = line01(u, 3000, 4600); if (q > 0) pk.follow(k.route([g, m ? 'router' : 'printer']), q); else { const [x, yy] = k.route(['laptop', [-146, 20]]).at(p); pk.move(x, yy, p > 0 ? 1 : 0); } k.look = q > 0 ? 160 : -170; });
      l1.set(i ? 'Destination: 203.0.113.10' : 'Destination: 192.168.1.20'); l2.set(u > 1700 ? (i ? '203.0.113 is not 192.168.1' : '192.168.1 = 192.168.1') : ''); yes.tone(!i && u > 2900 ? 'ok' : 'plain'); no.tone(i && u > 2900 ? 'req' : 'plain'); k.vis(y, !i && u > 2400 ? 1 : 0.35); k.vis(n, i && u > 2400 ? 1 : 0.35);
    }, 8900];
  },
  // ============================================================ 2.6 Layer 4: Transport
  doors(k) {
    k.cable(['laptop', [10, 80]]); slab(k, { x: 146, y: 16, w: 330, h: 260, d: 24, tone: 'mute' }); k.text(146, -84, 'Server 203.0.113.10', 'sc-t--lg');
    const doors = [['22', 'SSH', 44], ['80', 'HTTP', 146], ['443', 'HTTPS', 248]].map(([n, app, x]) => { k.text(x, -46, app, 'sc-t--head'); k.rect(x - 34, -30, 68, 116, 'sc-hole', k.over, 4); const d = k.group(x - 34, -30); k.rect(0, 0, 68, 116, 'sc-fill--amber sc-edge', d.g, 4); k.el('circle', { cx: 57, cy: 62, r: 4, class: 'sc-hub' }, d.g); k.text(31, 40, n, 'sc-t--xl', d.g); k.info(d, `Port ${n}`, `The ${app} program listens here. The port number in the segment chooses this door.`); return { d, x }; });
    const pk = [2, 1, 0].map((i) => k.packet(`:${['22', '80', '443'][i]}`, ['violet', 'blue', 'ok'][i])), order = [2, 1, 0], cap = k.cap(0, 200, '');
    return [10500, (t) => { const i = Math.min(2, Math.floor(t / 3500)), u = t - i * 3500, open = during(u, 1200, 3300, 350); doors.forEach(({ d, x }, n) => d.g.setAttribute('transform', `translate(${x - 34} -30) scale(${(n === order[i] ? 1 - open * 0.8 : 1).toFixed(3)} 1)`)); pk.forEach((p, n) => p.follow(k.route(['laptop', [0, 112], [doors[order[n]].x, 112], [doors[order[n]].x, 50]]), n === i ? line01(u, 200, 2900) : 0)); cap.set(['Port 443 opens the HTTPS door', 'Port 80 opens the HTTP door', 'Port 22 opens the SSH door'][i]); }, 2100];
  },
  bridge(k) {
    const cliffs = [-242, 238].map((x) => slab(k, { x, y: 128, w: 152, h: 128, d: 24, tone: 'ok', text: '', cls: 'sc-t--head' })), pieces = [['SYN', -106, -1, 'req'], ['SYN-ACK', 0, 1, 'blue'], ['ACK', 106, -1, 'req']].map(([s, x, from, c]) => ({ x, from, s: slab(k, { w: 104, h: 34, d: 20, tone: c, text: s, cls: 'sc-t--head' }) }));
    [['SYN', '“Can we talk? My numbers start here.”'], ['SYN-ACK', '“Yes. I got yours, and mine start here.”'], ['ACK', '“I got yours too.” The connection is open.']].forEach(([a, b], i) => k.info(pieces[i].s, a, b)); const data = k.packet('GET /', 'ok'), cap = k.cap(0, -190, '');
    return [10500, (t) => {
      const n = phase(t, 700, 2900, 5100, 7100); pieces.forEach(({ x, from, s }, i) => { const p = ramp(t, 700 + i * 2200, 2300 + i * 2200); s.move(lerp(from * 112, x, p), lerp(6, 86, p)); k.vis(s, ramp(p, 0, 0.15)); });
      cliffs[0].text.set(t < 700 ? 'CLOSED' : t < 4500 ? 'SYN-SENT' : 'ESTABLISHED'); cliffs[1].text.set(t < 2300 ? 'LISTEN' : t < 6700 ? 'SYN-RECEIVED' : 'ESTABLISHED'); data.follow(k.route([[-160, 60], [160, 60]]), line01(t, 7300, 9300));
      cap.set(['No connection yet', 'Step 1: may we talk?', 'Step 2: yes, I hear you', 'Step 3: I hear you too', 'Bridge complete: send data'][n], n === 4 ? 'ok' : 'plain');
    }, 8300];
  },
  tcpUdp(k) {
    const lanes = [['TCP: check every piece', -92, 'amber'], ['UDP: keep moving', 92, 'teal']].map(([s, y, c]) => { k.text(-325, y - 48, s, 'sc-t--lg', k.over, 'start'); k.rect(-325, y - 26, 425, 52, `sc-tube sc-tube--${c === 'amber' ? 'amber' : 'blue'}`, k.over, 26); for (let i = 0; i < 5; i++) k.rect(122 + i * 42, y - 19, 38, 38, 'sc-slot'); const chips = [1, 2, 3, 4, 5].map((n) => slab(k, { w: 32, h: 32, d: 7, tone: c, text: String(n), cls: 'sc-t--head' })); return { y, chips }; });
    const lost = lanes.map(({ y }) => k.badge(-60, y, 'cross', 'bad')), nack = k.cap(20, -142, 'Piece 3 is missing', 'bad'), end = [k.text(225, -46, 'complete, a little later', 'sc-t--sm'), k.text(225, 138, 'on time, one gap', 'sc-t--sm')], cap = k.cap(0, 207, '');
    return [11000, (t) => {
      lanes.forEach(({ y, chips }, l) => chips.forEach((c, i) => { const a = 400 + i * 700, p = line01(t, a, a + 2200), slot = 141 + i * 42; let x = lerp(-300, 80, p), o = p > 0 ? 1 : 0; if (i === 2 && p > 0.63) { if (l || t < 6200) o = 0; else { const q = line01(t, 6200, 8300); x = lerp(-300, 80, q); if (q >= 1) x = slot; o = 1; } } else if (p >= 1) x = slot; c.move(x, y); k.vis(c, o); }));
      lost.forEach((b) => b.pop(line01(t, 3150, 3500) * (t < 5200 ? 1 : 0))); k.vis(nack, during(t, 5300, 8300)); k.vis(end[1], ramp(t, 5600, 6000)); k.vis(end[0], ramp(t, 8400, 8800)); if (t > 6200 && t < 8300) k.look = lerp(-200, 200, line01(t, 6200, 8300)); else k.look = t < 4000 ? -100 : 200;
      cap.set(t < 3100 ? 'The same five pieces' : t < 5300 ? 'Piece 3 is lost on both' : t < 8400 ? 'TCP sends piece 3 again' : 'Files use TCP. Live calls often use UDP', t > 8400 ? 'ok' : 'plain');
    }, 9800];
  },
  tank(k) {
    k.cable(['laptop', [90, -8]], 'blue', { width: 16 }); const water = k.rect(92, 130, 176, 0, 'sc-water', k.over, 0); k.path('M90-98V132H270V-98', 'sc-tank'); k.info(k.rect(90, -98, 180, 230, 'sc-ghost', k.over, 0), 'Receive buffer', 'Memory where arriving data waits until the program reads it.'); k.path('M150 134V176H210V134', 'sc-tank'); const drops = [0, 1, 2, 3, 4].map(() => k.dot(7, 'sc-paper')), out = [0, 1].map(() => k.dot(7, 'sc-fill--blue sc-edge'));
    k.text(180, -118, 'Server’s buffer', 'sc-t--lg'); const free = k.text(180, 26, '', 'sc-t--lg'), cap = k.cap(-60, -190, ''), r = k.route([[-190, -8], [98, -8]]);
    return [10000, (t) => {
      const full = t < 3600 ? ramp(t, 300, 3600) : t < 6200 ? 1 - ramp(t, 4000, 6200) * 0.55 : 0.45 + Math.sin((t - 6200) / 500) * 0.04 * ramp(t, 6200, 7000), send = t < 3600 || t > 4500, kb = Math.max(0, Math.round((1 - full) * 64)); water.setAttribute('height', (228 * full).toFixed(1)); water.setAttribute('y', (131 - 228 * full).toFixed(1));
      drops.forEach((d, i) => { const p = ((t / (t < 3600 ? 900 : 1500)) + i / 5) % 1; d.move(...r.at(p)); k.vis(d, send ? 1 : 0); }); out.forEach((d, i) => { const p = (t / 700 + i / 2) % 1; d.move(180, 150 + p * 48); k.vis(d, t > 3900 ? 1 - p : 0); }); free.set(`${kb} KB free`);
      cap.set(t < 3560 ? 'Data arrives faster than it is read' : t < 4300 ? 'Window 0: please wait' : 'Room again: keep a steady pace', t < 3560 ? 'plain' : t < 4300 ? 'bad' : 'ok');
    }, 8200];
  },
  // ============================================================ 2.7 Layer 5: Session
  keycard(k) {
    k.cable(['laptop', 'server']); const card = k.group(); slab(k, { w: 128, h: 76, d: 10, tone: 'teal', parent: card.g }); k.rect(-52, -22, 26, 20, 'sc-gold', card.g, 4); k.text(0, 24, 'Session 7f3a', 'sc-t--sm', card.g); k.info(card, 'Session ID', 'A long random value. Real ones are far longer, so nobody can guess them.'); const list = k.card(196, -148, 270, 92, 'Server: open sessions'), row = list.line(0, ''), cap = k.cap(0, 200, '');
    const msgs = [['Log in', 'req', 1, 400], ['My orders?', 'blue', 1, 4500], ['Log out', 'req', 1, 7600], ['My orders?', 'bad', 1, 10000]].map(([s, c, d, a]) => ({ a, p: k.packet(s, c) })), r = k.route(['laptop', 'server']), ok = k.badge(120, -40, 'check'), no = k.badge(120, -40, 'cross', 'bad');
    return [13000, (t) => {
      msgs.forEach(({ a, p }) => { const q = line01(t, a, a + 1500); p.follow(r, q); if (q > 0 && q < 1) k.look = r.at(q)[0]; }); const g = ramp(t, 2200, 3700), gone = ramp(t, 9100, 9500); card.move(lerp(200, -225, g), lerp(-20, -110, g)); k.vis(card, ramp(t, 2000, 2300) * (1 - gone * 0.75)); row.set(t > 2000 && t < 9100 ? '7f3a  Asha  active' : 'none');
      ok.pop(line01(t, 6000, 6400) * (t < 7400 ? 1 : 0)); no.pop(line01(t, 11500, 11900)); cap.set(t < 2000 ? 'Log in once' : t < 4400 ? 'The server hands out a key card' : t < 7500 ? 'Each request shows the card' : t < 9900 ? 'Log out: the card stops working' : 'Old card: please log in again', t < 9900 ? 'plain' : 'bad');
    }, 6900];
  },
  checkpoints(k) {
    const W = 580, X = -290, rows = [['No checkpoints', -78, 0, 'req'], ['With checkpoints', 104, 0.5, 'teal']].map(([s, y, back, c]) => { k.text(X, y - 90, s, 'sc-t--lg', k.over, 'start'); k.rect(X, y, W, 24, 'sc-tube', k.over, 12); const bar = k.rect(X, y, 0, 24, `sc-fill--${c} sc-edge`, k.over, 12); if (back) for (const f of [0.25, 0.5, 0.75]) { k.path(`M${X + W * f} ${y + 24}V${y - 26}`, 'sc-ink'); k.path(`M${X + W * f} ${y - 26}l24 8l-24 8z`, 'sc-fill--ok sc-edge'); } const p = person(k, c), pct = k.text(X + W, y - 90, '0%', 'sc-t--lg', k.over, 'end'); return { y, back, bar, p, pct }; }), cut = k.cap(0, -212, ''), cap = k.cap(0, 200, '');
    return [11000, (t) => { rows.forEach(({ y, back, bar, p, pct }) => { const v = t < 3800 ? 0.6 * line01(t, 300, 3800) : t < 5000 ? 0.6 : t < 5600 ? lerp(0.6, back, ramp(t, 5000, 5600)) : Math.min(1, back + (t - 5600) / 5833), x = X + W * v; bar.setAttribute('width', Math.max(0.1, W * v).toFixed(1)); p.move(x, y - 27); p.walk(t < 3800 || (t > 5600 && v < 1) ? t / 90 : 0); pct.set(`${Math.round(v * 100)}%`); if (back) k.look = x; }); cut.set(t < 3800 ? 'Two copies of one 10 GB backup' : t < 5000 ? 'The connection drops at 60%' : 'Reconnected', t < 3800 ? 'plain' : t < 5000 ? 'bad' : 'ok'); cap.set(t < 5600 ? 'Flags mark saved progress' : t < 8600 ? 'One restarts at 0, one at 50%' : 'Checkpoints finish first', t < 8600 ? 'plain' : 'ok'); }, 8700];
  },
  sessionSplit(k) {
    const jobs = [['TCP', 'keeps the connection', 'open or closed', 'amber', 'Layer 4'], ['TLS', 'keeps the secure keys', 'for faster returns', 'pink', 'Layer 6'], ['Your app', 'keeps you logged in', 'with a cookie', 'ok', 'Layer 7']]; const whole = layer(k, 5, { y: -140, w: 330, h: 60, d: 26, cls: 'sc-t--xl' });
    const parts = jobs.map(([a, b, c, col, l], i) => { const x = -222 + i * 222, link = k.path(`M0-108C0-50 ${x}-60 ${x} -6`, 'sc-dash'), slot = k.rect(x - 102, -4, 204, 156, 'sc-empty', k.over, 10), card = k.card(x, 74, 204, 156, `${a} · ${l}`), chip = slab(k, { w: 110, h: 30, d: 14, tone: 'teal', text: 'session' }); k.rect(-102, 66, 204, 12, `sc-fill--${col} sc-edge`, card.g, 5); k.text(0, -18, b, 'sc-t--sm', card.g); k.text(0, 2, c, 'sc-t--sm', card.g); return { x, link, card, chip, slot }; }), cap = k.cap(0, 200, '');
    return [8500, (t) => { let n = 0; parts.forEach(({ x, link, card, chip, slot }, i) => { const p = ramp(t, 1100 + i * 1700, 2300 + i * 1700); chip.move(lerp(0, x, p), lerp(-135, 114, p)); k.vis(chip, p > 0.03 ? 1 : 0); k.vis(card, ramp(p, 0.86, 1)); k.vis(slot, 1 - ramp(p, 0.86, 1)); k.vis(link, p); if (p > 0 && p < 1) k.look = lerp(0, x, p); if (p >= 1) n++; }); k.vis(whole, 1 - n * 0.2); cap.set(n === 3 ? 'No single session program: three share the job' : 'Who does layer 5 work today?', n === 3 ? 'ok' : 'plain'); }, 7000];
  },
  // ============================================================ 2.8 Layer 6: Presentation
  encodeText(k) {
    const chars = [['H', ['48'], -232], ['é', ['C3', 'A9'], -104], ['l', ['6C'], 24], ['l', ['6C'], 124], ['o', ['6F'], 224]], items = chars.map(([c, bytes, x]) => ({ x, top: slab(k, { x, y: -130, w: 78, h: 74, tone: 'pink', text: c, cls: 'sc-t--xl' }), lines: k.path(bytes.map((_, i) => `M${x}-86L${x + (bytes.length > 1 ? -36 + i * 72 : 0)} 30`).join(''), 'sc-ink'), low: bytes.map((b, i) => slab(k, { x: x + (bytes.length > 1 ? -36 + i * 72 : 0), y: 62, w: 62, h: 56, tone: bytes.length > 1 ? 'amber' : 'mute', text: b, cls: 'sc-t--lg' })) }));
    k.rect(-290, -44, 580, 34, 'sc-paper', k.over, 17); k.text(0, -22, 'The UTF-8 table', 'sc-t--head'); k.text(0, 124, 'bytes, written in hex', 'sc-t--mute'); const cap = k.cap(0, 190, '');
    return [9000, (t) => { items.forEach(({ x, top, lines, low }, i) => { const p = ramp(t, 400 + i * 1300, 900 + i * 1300), q = ramp(t, 900 + i * 1300, 1500 + i * 1300); k.vis(top, 0.4 + p * 0.6); k.vis(lines, q); low.forEach((s) => k.vis(s, q)); if (p > 0 && q < 1) k.look = x; }); cap.set(t < 1700 ? 'Each letter becomes a number' : t < 3300 ? 'é needs two bytes' : t < 7200 ? 'Plain letters need one' : '5 letters, 6 bytes', t < 7200 ? 'plain' : 'ok'); }, 8000];
  },
  press(k) {
    k.rect(-232, -196, 18, 330, 'sc-steel sc-edge', k.over, 4); k.rect(74, -196, 18, 330, 'sc-steel sc-edge', k.over, 4); slab(k, { x: -70, y: 142, w: 360, h: 26, d: 26, tone: 'mute' }); const paper = k.group(); k.rect(-90, -150, 180, 150, 'sc-paper', paper.g, 3); for (let i = 0; i < 9; i++) k.rect(-74, -138 + i * 15.5, i % 3 === 2 ? 96 : 146, 7, i % 3 === 1 ? 'sc-fill--pink' : 'sc-textline', paper.g, 2); const rod = k.rect(-80, -200, 20, 40, 'sc-steel sc-edge', k.over, 2), head = slab(k, { x: -70, w: 280, h: 34, d: 24, tone: 'pink', text: 'gzip', cls: 'sc-t--lg' });
    k.info(head, 'Compression', 'Finds repeated text and stores it once. gzip and Brotli are common on the web.'); const size = k.text(222, -40, '', 'sc-t--xl'), what = k.text(222, -14, '', 'sc-t--mute'), m = k.meter(140, 24, 170, 'pink', 20), cap = k.cap(0, 200, '');
    return [9500, (t) => { const c = t < 5600 ? ramp(t, 1500, 3000) : 1 - ramp(t, 6000, 7300), s = lerp(1, 0.25, c); paper.g.setAttribute('transform', `translate(-70 128) scale(1 ${s.toFixed(3)})`); const lift = t < 6000 ? 1 - ramp(t, 700, 1500) : 0, y = 128 - 150 * s - 18 - lift * 30; head.move(-70, y); rod.setAttribute('height', Math.max(1, y + 175).toFixed(1)); size.set(`${Math.round(100 * s)} KB`); what.set(c > 0.98 ? 'sent on the link' : 'web page text'); m.set(s); cap.set(t < 1500 ? 'Text repeats itself a lot' : t < 5600 ? 'Squeeze it before sending' : t < 7400 ? 'The browser opens it up' : 'Exactly the same text again', t < 7400 ? 'plain' : 'ok'); }, 4200];
  },
  padlock(k) {
    k.cable(['laptop', 'server']); const lock = (x) => { const g = k.group(x, -120), sh = k.path('', 'sc-shackle', g.g); k.rect(-32, -6, 64, 52, 'sc-fill--amber sc-edge', g.g, 8); k.path('M0 14V26', 'sc-w9 sc-ink', g.g); return { g, set(p) { sh.setAttribute('d', `M-20-6V${-24 - (1 - p) * 14}A20 20 0 0 1 20 ${-24 - (1 - p) * 14}V${-6 - (1 - p) * 14}`); } }; }, a = lock(-150), b = lock(150); k.info(a.g, 'Encrypt', 'Scrambles the data with a secret key.'); k.info(b.g, 'Decrypt', 'Only the right key turns it back.');
    const note = slab(k, { w: 178, h: 44, tone: 'ok', text: 'pay 40 to Ravi', cls: 'sc-t--head' }), spy = person(k, 'bad'); spy.move(0, 170); const eye = k.path('M0 110V30', 'sc-dash'), sees = k.cap(0, 215, 'Someone listening sees only noise', 'bad'), cap = k.cap(0, -205, '');
    return [9000, (t) => { const p = ramp(t, 1200, 2400), q = ramp(t, 3000, 5400), r = ramp(t, 6200, 7400), x = lerp(lerp(-215, -150, p), lerp(150, 215, r), q); note.move(x, -30); k.look = x; const locked = t > 2400 && t < 6300; note.text.set(locked ? 'Q9#x!7Lm@z2&vT' : 'pay 40 to Ravi'); note.tone(locked ? 'mute' : 'ok'); a.set(ramp(t, 1900, 2400)); b.set(1 - ramp(t, 5900, 6400)); const e = during(t, 3300, 5300); k.vis(eye, e); k.vis(sees, e); cap.set(t < 2400 ? 'Readable data' : locked ? 'Locked while it travels' : 'Readable again at the other end', locked ? 'plain' : 'ok'); }, 4200];
  },
  wrongTable(k) {
    const bytes = ['48', 'C3', 'A9', '6C', '6C', '6F'].map((b, i) => slab(k, { x: -165 + i * 66, y: -168, w: 56, h: 46, tone: i === 1 || i === 2 ? 'amber' : 'mute', text: b, cls: 'sc-t--lg' })); void bytes;
    const screens = [[-170, 'Reads as UTF-8', 'Héllo', 'ok'], [170, 'Reads as Latin-1', 'HÃ©llo', 'bad']].map(([x, how, word, c]) => { const wire = k.path(`M0-138C0-110 ${x}-118 ${x}-84`, 'sc-dash'); k.path(`M${x - 26} 112h52l10 28h-72z`, 'sc-steel sc-edge'); k.rect(x - 142, -84, 284, 198, 'sc-steel sc-edge', k.over, 12); k.rect(x - 130, -72, 260, 174, 'sc-paper', k.over, 6); k.text(x, -44, how, 'sc-t--mute'); const text = k.text(x, 30, '', 'sc-t--huge'), b = k.badge(x + 108, 78, c === 'ok' ? 'check' : 'cross', c); return { x, word, text, b, wire }; }), cap = k.cap(0, 190, '');
    return [8500, (t) => { screens.forEach(({ word, text, b, wire, x }, i) => { const a = 900 + i * 3000; text.set(typed(word, t, a + 400, 260)); k.vis(wire, ramp(t, a, a + 400)); b.pop(line01(t, a + 2100, a + 2500)); if (t > a && t < a + 2900) k.look = x; }); cap.set(t < 3900 ? 'The same six bytes' : t < 6800 ? 'Now with the wrong table' : 'Broken text means a wrong encoding', t < 6800 ? 'plain' : 'amber'); }, 7600];
  },
  // ============================================================ 2.9 Layer 7: Application
  plugs(k) {
    const rows = [['Browser', 'HTTP, HTTPS', '80, 443', 'M-22-16H22V16H-22ZM-22-7H22', 'ok'], ['Mail app', 'SMTP', '25, 587', 'M-22-15H22V15H-22ZM-22-15L0 4L22-15', 'blue'], ['Terminal', 'SSH', '22', 'M-22-16H22V16H-22ZM-14-6l7 6l-7 6M0 7H12', 'violet'], ['Every app', 'DNS', '53', 'M0-17a17 17 0 1 0 .1 0M-17 0H17M0-17q-13 17 0 34q13-17 0-34', 'amber']].map(([a, p, port, icon, c], i) => { const y = -150 + i * 100, plug = k.group(), g = k.group(-250, y); slab(k, { w: 156, h: 66, d: 18, tone: 'mute', parent: g.g }); const ic = k.path(icon, 'sc-icon', g.g); ic.setAttribute('transform', 'translate(-46 0)'); k.text(22, 5, a, 'sc-t--head', g.g); k.path('M-200 0H-34', 'sc-lead', plug.g); k.rect(-34, -15, 44, 30, 'sc-plug', plug.g, 5); k.path('M10-7H26M10 7H26', 'sc-pins', plug.g); const s = slab(k, { x: 196, y, w: 236, h: 66, d: 18, tone: c, text: p, sub: `port ${port}`, cls: 'sc-t--lg' }); return { y, plug, s }; });
    return [9000, (t) => rows.forEach(({ y, plug, s }, i) => { const p = ramp(t, 500 + i * 1700, 1500 + i * 1700); plug.move(lerp(0, 52, p), y); k.vis(s, 0.4 + 0.6 * ramp(p, 0.8, 1)); if (p > 0 && p < 1) k.look = 90; }), 8000];
  },
  statusBoard(k) {
    k.rect(-330, -205, 660, 400, 'sc-screen', k.over, 14); k.text(-306, -172, 'CODE', 'sc-t--board', k.over, 'start'); k.text(-226, -172, 'MEANING', 'sc-t--board', k.over, 'start'); k.text(36, -172, 'WHAT TO DO', 'sc-t--board', k.over, 'start');
    const rows = [['200', 'OK', 'nothing: it worked', 'ok'], ['301', 'Moved Permanently', 'follow the new address', 'blue'], ['404', 'Not Found', 'check the path', 'amber'], ['500', 'Internal Server Error', 'read the app’s logs', 'bad'], ['502', 'Bad Gateway', 'check the app behind the proxy', 'bad']].map(([c, m, w, col], i) => { const y = -122 + i * 66, hit = k.rect(-318, y - 28, 636, 56, 'sc-flap', k.over, 6), tag = k.rect(-310, y - 20, 58, 40, `sc-fill--${col} sc-edge`, k.over, 5); void hit; return { full: [c, m, w], tag, cells: [k.text(-281, y + 6, '', 'sc-t--lg'), k.text(-226, y + 5, '', 'sc-t--flap', k.over, 'start'), k.text(36, y + 5, '', 'sc-t--flap', k.over, 'start')] }; }), glyph = 'KXTRAENOS7381';
    return [9500, (t) => rows.forEach((r, i) => { const a = 300 + i * 1300; k.vis(r.tag, ramp(t, a, a + 200)); r.cells.forEach((cell, n) => { const done = Math.floor((t - a) / 40), s = r.full[n]; cell.set(t < a ? '' : [...s].map((ch, j) => (j < done - 6 || ch === ' ' ? ch : n ? glyph[(Math.floor(t / 60) + j * 5) % glyph.length] : ch)).join('')); }); }), 8300];
  },
  urlRouter(k) {
    k.cable(['laptop', 'lb']); const ids = ['images', 'web', 'api'], cb = ids.map((id) => k.cable(['lb', id])), reqs = [['/logo.png', 0, 'blue'], ['/', 1, 'ok'], ['/api/cart', 2, 'violet']].map(([s, to, c]) => ({ to, s, a: k.packet(s, c), p1: k.route(['laptop', 'lb']), p2: k.route(['lb', ids[to]]) })), glass = k.group(); k.el('circle', { r: 30, class: 'sc-lens' }, glass.g); k.path('M21 21L44 44', 'sc-lens__stick', glass.g); const cap = k.cap(-150, -178, ''), low = k.cap(-150, 178, '');
    return [11400, (t) => { const i = Math.min(2, Math.floor(t / 3800)), u = t - i * 3800; reqs.forEach(({ a, p1, p2, to }, n) => { if (n !== i) return a.move(0, 0, 0); const q = line01(u, 2000, 3500); if (q > 0) a.follow(p2, q); else { const p = line01(u, 100, 1200), [x, y] = p1.at(p); a.move(x, y, p > 0 ? 1 : 0); } k.look = q > 0 ? 150 : -140; cb.forEach((c, m) => c.tone(m === to && q > 0 ? 'ok' : 'plain')); }); glass.move(-74, 4); k.vis(glass, during(u, 1200, 2100, 200)); cap.set('Layer 4 sees only: port 443', 'amber'); low.set(u < 1300 ? 'Layer 7 opens the request' : `Layer 7 sees: ${reqs[i].s}`, 'ok'); }, 6200];
  },
  // ============================================================ 2.10 Encapsulation
  wrapDown(k) {
    const Y = [-165, -65, 35, 135], who = [['Application', 'data', 7], ['Transport', 'segment', 4], ['Network', 'packet', 3], ['Data Link', 'frame', 2]], parts = [['Data', 118, 160, 'ok', 0], ['TCP', 62, 67, 'amber', 1], ['IP', 62, 2, 'blue', 2], ['Ethernet', 84, -74, 'violet', 3], ['Check', 68, 262, 'violet', 3]];
    who.forEach(([a, b], i) => { k.text(-332, Y[i] - 2, a, 'sc-t--lg', k.over, 'start'); k.text(-332, Y[i] + 18, `makes a ${b}`.replace('a data', 'data'), 'sc-t--mute', k.over, 'start'); if (i) k.path(`M-332 ${Y[i] - 50}H332`, 'sc-rule'); });
    const all = Y.flatMap((y, r) => parts.filter((p) => p[4] <= r).sort((a, b) => b[2] - a[2]).map(([s, w, x, c, from]) => ({ r, y, x, from, s: slab(k, { w, h: 48, d: 14, tone: c, text: s, cls: 'sc-t--head' }) }))), cap = k.cap(0, 207, '');
    return [10500, (t) => { all.forEach(({ r, y, x, from, s }) => { const a = r * 2300 + 300, isNew = from === r, p = isNew ? ramp(t, a + (r ? 900 : 0), a + (r ? 1700 : 700)) : ramp(t, a, a + 800); s.move(x + (isNew && r ? lerp(x > 200 ? 70 : -70, 0, p) : 0), isNew ? y : lerp(y - 100, y, p)); k.vis(s, p); }); const i = phase(t, 2600, 4900, 7200); cap.set(t > 9200 ? 'The frame leaves as bits' : ['Start with the data', 'Add ports in front', 'Add IP addresses in front', 'Add MAC addresses and a check'][i], t > 9200 ? 'ok' : 'plain'); k.look = 90; }, 9600];
  },
  loads(k) {
    for (const y of [-26, 156]) { k.rect(-340, y, 680, 26, 'sc-roadbed', k.over, 0); k.path(`M-335 ${y + 13}H335`, 'sc-lane'); }
    const rows = [['One full packet', '1,460 of 1,518 bytes is your data', 0.96, -40, 'ok'], ['One key press', '1 of 64 bytes is your data', 0.03, 142, 'amber']].map(([a, b, share, y, c]) => { k.text(-325, y - 120, a, 'sc-t--lg', k.over, 'start'); k.text(-325, y - 98, b, '', k.over, 'start'); const tr = truck(k, 'violet'), W = 122; k.rect(-87, -44, W, 48, 'sc-slot', tr.g, 3); const d = k.rect(-87, -44, W * share, 48, `sc-fill--${c} sc-edge`, tr.g, 3); const h = k.rect(-87 + W * share, -44, W * (1 - share), 48, 'sc-fill--mute sc-edge', tr.g, 3); void d; k.info(tr, a, share > 0.5 ? '14 Ethernet + 20 IP + 20 TCP + 4 check = 58 bytes of wrapping.' : 'Ethernet needs at least 64 bytes, so the rest is wrapping and padding.'); void h; const pc = k.cap(270, y - 106, share > 0.5 ? '96%' : 'under 2%', c); return { tr, y, pc }; });
    return [8000, (t) => rows.forEach(({ tr, y, pc }, i) => { const p = ramp(t, 300 + i * 2400, 2500 + i * 2400); tr.g.setAttribute('transform', ''); tr.drive(lerp(-430, 40, p), y - 8); tr.g.setAttribute('transform', `translate(${lerp(-430, 40, p).toFixed(1)} ${y - 16}) scale(1.25)`); k.vis(pc, ramp(t, 2500 + i * 2400, 2900 + i * 2400)); }), 6500];
  },
  capture(k) {
    const hex = '00005e00530100005e00531008004500004d1c464000400620a8c0a8010acb00710ac93a00500000100000002000501801f66dc40000474554202f20485454502f312e310d0a486f73743a206578616d706c652e636f6d0d0a0d0a', by = hex.match(/../g), spans = [[0, 14, 'violet', 'Ethernet', 'from 00:00:5e:00:53:10 to 00:00:5e:00:53:01'], [14, 34, 'blue', 'IP', 'from 192.168.1.10 to 203.0.113.10'], [34, 54, 'amber', 'TCP', 'from port 51514 to port 80'], [54, by.length, 'ok', 'HTTP', 'GET / HTTP/1.1']]; const c = k.card(0, -4, 664, 440, 'One captured frame, 91 bytes');
    const rows = spans.map(([, , col, a, b], i) => { const y = -172 + i * 34 + 14, hit = k.rect(-322, y - 15, 644, 30, `sc-fill--${col}`, k.over, 5); k.text(-308, y + 5, a, 'sc-t--head', k.over, 'start'); k.text(-210, y + 5, b, '', k.over, 'start'); return hit; }); k.path('M-332-14H332', 'sc-rule'); void c;
    const cells = by.map((b, i) => { const x = -240 + (i % 16) * 28 + (i % 16 > 7 ? 10 : 0), y = 16 + Math.floor(i / 16) * 32, n = spans.findIndex(([a, z]) => i >= a && i < z), hit = k.rect(x - 13, y - 13, 26, 26, `sc-fill--${spans[n][2]}`, k.over, 3); k.text(x, y + 5, b, 'sc-t--sm'); return { n, hit, x }; }); for (let r = 0; r < 6; r++) k.text(-282, 21 + r * 32, (r * 16).toString(16).padStart(4, '0'), 'sc-t--sm sc-t--mute');
    return [10000, (t) => { const i = Math.min(3, Math.floor(t / 2500)), u = t - i * 2500; rows.forEach((h, n) => k.vis(h, n === i ? 0.95 : 0.12)); cells.forEach((q, m) => k.vis(q.hit, q.n === i ? ramp(u, (m - spans[i][0]) * 25, (m - spans[i][0]) * 25 + 150) : 0.12)); }, 1900];
  },
  // ============================================================ 2.11 Decapsulation
  gates(k) {
    k.rect(-335, 92, 670, 18, 'sc-belt', k.over, 9); const gx = [120, -10, -140], gs = [['My MAC?', 'violet', 'Layer 2 check', 'If the MAC address is not mine, stop.'], ['My IP?', 'blue', 'Layer 3 check', 'If the IP address is not mine, stop.'], ['Open port?', 'amber', 'Layer 4 check', 'If no program uses this port, refuse.']].map(([s, c, a, b], i) => { k.path(`M${gx[i] - 34} 92V-60Q${gx[i]}-104 ${gx[i] + 34}-60V92`, `sc-gate sc-stroke--${c}`); k.info(slab(k, { x: gx[i], y: -124, w: 112, h: 40, d: 12, tone: c, text: s, cls: 'sc-t--head' }), a, b); const lamp = k.el('circle', { cx: gx[i], cy: -170, r: 13, class: 'sc-lamp' }, k.over); return lamp; });
    const pieces = [['Data', 74, 'ok'], ['TCP', 46, 'amber'], ['IP', 40, 'blue'], ['MAC', 46, 'violet']], cars = pieces.map(([s, w, c]) => ({ w, s: slab(k, { w, h: 52, d: 10, tone: c, text: s, cls: 'sc-t--head' }) })), cap = k.cap(0, 200, '');
    for (const { s: car } of cars) car.g.dataset.enters = '';
    return [10500, (t) => {
      // `lead` is the front edge; the outer wrapper drops off at its gate
      const gone = phase(t, 2100, 4600, 7100), leads = [150, 28, -100, -170], p = [ramp(t, 200, 1300), ramp(t, 2700, 3900), ramp(t, 5200, 6400), ramp(t, 7700, 9000)]; let lead = lerp(170, leads[0], p[0]); lead = lerp(lead, leads[1], p[1]); lead = lerp(lead, leads[2], p[2]); lead = lerp(lead, leads[3], p[3]); let x = lead;
      for (let i = 3; i >= 0; i--) { const drop = 3 - i < gone ? ramp(t, [2100, 4600, 7100][3 - i], [2100, 4600, 7100][3 - i] + 600) : 0, hold = 3 - i < gone; if (hold) { cars[i].s.move(gx[3 - i] + 8, 62 + drop * 82); k.vis(cars[i].s, 1 - drop); } else { cars[i].s.move(x + cars[i].w / 2, 62); k.vis(cars[i].s, ramp(t, 100, 500)); x += cars[i].w + 4; } }
      gs.forEach((l, i) => { l.style.fill = gone > i ? '#69c95f' : ''; }); k.look = lead; cap.set(['Is this frame for me?', 'MAC matches: remove the frame', 'IP matches: remove the packet', t < 9000 ? 'Port 80 is open: pass the data' : 'The web server reads the request'][gone], gone === 3 ? 'ok' : 'plain');
    }, 9500];
  },
  nicFilter(k) {
    const nic = slab(k, { y: 6, w: 320, h: 44, d: 30, tone: 'violet', text: 'Network card  00:00:5e:00:53:10', cls: '' }); k.info(nic, 'Network card', 'Checks the destination MAC of every frame. A packet-capture tool can switch this filter off (promiscuous mode).'); k.path('M178 176h120l-14-70h-92z', 'sc-steel sc-edge'); k.text(238, 198, 'Ignored', 'sc-t--mute');
    const list = [['to …53:10', 'violet', true, 'My address: accept'], ['to …53:22', 'mute', false, 'Not mine: ignore'], ['to ff:ff:ff:ff:ff:ff', 'ok', true, 'Broadcast: accept']].map(([s, c, ok, note]) => ({ ok, note, s: slab(k, { w: s.length * 8 + 30, h: 40, d: 12, tone: c, text: s }) })), cap = k.cap(-210, 110, '');
    return [10500, (t) => { const i = Math.min(2, Math.floor(t / 3500)), u = t - i * 3500; list.forEach(({ s, ok }, n) => { if (n !== i) return k.vis(s, 0); const p = ramp(u, 100, 1300), q = ramp(u, 1900, 2900); if (ok) { s.move(0, lerp(lerp(-185, -48, p), 76, q)); k.vis(s, ramp(u, 100, 300) * (1 - ramp(u, 2350, 2650)) * (u > 2000 && u < 2350 ? 0.35 : 1)); } else { s.move(lerp(0, 238, q), lerp(-185, -48, p) + (q > 0 ? lerp(0, 140, q * q) - Math.sin(q * Math.PI) * 40 : 0), 1 - q * 0.35); k.vis(s, ramp(u, 100, 300) * (1 - ramp(u, 2750, 2950))); } }); cap.set(u < 1300 ? 'A frame arrives' : list[i].note, u < 1300 ? 'plain' : list[i].ok ? 'ok' : 'bad'); }, 5000];
  },
  sorter(k) {
    const box = k.group().g, at = { frame: [0, -178], arp: [-215, -70], ip4: [0, -70], ip6: [215, -70], icmp: [-190, 48], tcp: [0, 48], udp: [190, 48], ssh: [-190, 166], http: [0, 166], tls: [190, 166] }, link = (a, b) => k.cable([at[a], at[b]], 'plain', { width: 9 }); for (const [a, b] of [['frame', 'arp'], ['frame', 'ip4'], ['frame', 'ip6'], ['ip4', 'icmp'], ['ip4', 'tcp'], ['ip4', 'udp'], ['tcp', 'ssh'], ['tcp', 'http'], ['tcp', 'tls']]) link(a, b);
    const boxes = Object.fromEntries([['frame', 'Frame arrives', 'violet'], ['arp', 'ARP  0x0806', 'mute'], ['ip4', 'IPv4  0x0800', 'blue'], ['ip6', 'IPv6  0x86DD', 'mute'], ['icmp', 'ICMP  1', 'mute'], ['tcp', 'TCP  6', 'amber'], ['udp', 'UDP  17', 'mute'], ['ssh', 'SSH  22', 'mute'], ['http', 'HTTP  80', 'ok'], ['tls', 'HTTPS  443', 'mute']].map(([id, s, c]) => [id, slab(k, { x: at[id][0], y: at[id][1], w: 132, h: 40, d: 14, tone: c, text: s, parent: box })])); k.text(-332, -124, 'Type?', 'sc-t--head', k.over, 'start'); k.text(-332, -6, 'Protocol?', 'sc-t--head', k.over, 'start'); k.text(-332, 112, 'Port?', 'sc-t--head', k.over, 'start');
    const ball = k.dot(13, 'sc-fill--req sc-edge'), runs = [['frame', 'ip4', 'tcp', 'http'], ['frame', 'ip4', 'udp'], ['frame', 'arp']], tones = { frame: 'violet', arp: 'teal', ip4: 'blue', tcp: 'amber', udp: 'pink', http: 'ok' }, from = [0, 5000, 8800];
    return [11500, (t) => { const i = phase(t, 5000, 8800), run = runs[i], u = Math.max(0, (t - from[i] - 300) / 1300), leg = Math.min(run.length - 1, Math.floor(u)), f = leg < run.length - 1 ? ramp(u - leg, 0.25, 1) : 0, a = at[run[leg]], b = at[run[Math.min(leg + 1, run.length - 1)]]; ball.move(lerp(a[0], b[0], f), lerp(a[1], b[1], f) - (f === 0 ? 0 : 0)); k.vis(ball, f > 0.12 && f < 0.88 ? 1 : 0); k.look = lerp(a[0], b[0], f); for (const [id, s] of Object.entries(boxes)) s.tone(run.slice(0, leg + (f > 0.85 ? 2 : 1)).includes(id) ? tones[id] : 'mute'); }, 4900];
  },
  // ============================================================ 2.12 PDUs at Each Layer
  pduCards(k) {
    const draw = [(g) => { k.rect(-24, -34, 48, 68, 'sc-paper', g, 4); k.path('M-14-20H14M-14-8H14M-14 4H14M-14 16H4', 'sc-ink', g); }, (g) => { k.path('M-34-24H-8A9 9 0 1 1 8-24H34V24H8A9 9 0 1 0-8 24H-34Z', 'sc-fill--amber sc-edge', g); }, (g) => { k.path('M-38-24H38V26H-38Z', 'sc-fill--blue sc-edge', g); k.path('M-38-24L0 6L38-24', 'sc-ink', g); }, (g) => { slab(k, { w: 68, h: 40, d: 12, tone: 'violet', parent: g }); for (const x of [-20, 20]) k.el('circle', { cx: x, cy: 26, r: 9, class: 'sc-hub' }, g); }, (g) => k.path('M-38 16V-16H-20V16H0V-16H10V16H22V-16H38V16', 'sc-signal sc-stroke--amber', g)];
    const cards = [['Data', 'Layers 5–7', 'message', 'ok'], ['Segment', 'Layer 4', 'port', 'amber'], ['Packet', 'Layer 3', 'IP address', 'blue'], ['Frame', 'Layer 2', 'MAC address', 'violet'], ['Bits', 'Layer 1', 'signal', 'mute']].map(([a, b, c, col], i) => { const x = -266 + i * 133, g = k.group(); k.rect(-57, -112, 120, 230, 'sc-card__drop', g.g, 10); k.rect(-60, -115, 120, 230, 'sc-paper', g.g, 10); k.rect(-60, -115, 120, 34, `sc-fill--${col} sc-edge`, g.g, 8); k.text(0, -93, b, 'sc-t--sm', g.g); draw[i](k.group(0, -22, g.g).g); k.text(0, 60, a, 'sc-t--xl', g.g); k.text(0, 88, c, 'sc-t--sm sc-t--mute', g.g); return { x, g }; }), cap = k.cap(0, 190, ''), say = ['The app calls it data', 'With ports, it is a segment', 'With IP addresses, a packet', 'With MAC addresses, a frame', 'On the cable, only bits'];
    return [9500, (t) => { const i = Math.min(4, Math.floor(t / 1900)); cards.forEach(({ x, g }, n) => { const on = n === i ? during(t, n * 1900, n * 1900 + 1900, 300) : 0; g.move(x, -on * 26); k.vis(g, n <= i ? 1 : 0.4); }); k.look = cards[i].x; cap.set(say[i]); }, 9000];
  },
  sevenPieces(k) {
    const Y = [-170, -82, 6, 94], names = [['10,000 bytes', 'of data'], ['7 segments', 'TCP added'], ['7 packets', 'IP added'], ['7 frames', 'Ethernet added']], heads = [[], ['amber'], ['blue', 'amber'], ['violet', 'blue', 'amber']]; names.forEach(([a, b], i) => { k.text(-334, Y[i] - 2, a, 'sc-t--head', k.over, 'start'); k.text(-334, Y[i] + 17, b, 'sc-t--sm sc-t--mute', k.over, 'start'); });
    const whole = slab(k, { x: 68, y: Y[0], w: 490, h: 46, tone: 'ok', text: '10,000 bytes', cls: 'sc-t--lg' }); void whole; const rows = [1, 2, 3].map((r) => Array.from({ length: 7 }, (_, i) => { const w = i < 6 ? 64 : 54, g = k.group(); slab(k, { w, h: 46, d: 8, tone: 'ok', parent: g.g }); heads[r].forEach((c, n) => k.rect(-w / 2 + n * 11, -23, 11, 46, `sc-fill--${c} sc-edge`, g.g, 0)); if (r === 1) k.text(6, 5, i < 6 ? '1460' : '1240', 'sc-t--sm', g.g); return { r, i, g, x: -145 + i * 71 }; })).flat(), bits = k.path('', 'sc-signal sc-stroke--amber'), cap = k.cap(0, 210, '');
    return [10500, (t) => { rows.forEach(({ r, i, g, x }) => { const a = 600 + (r - 1) * 2300 + i * 170, p = ramp(t, a, a + 700); g.move(x, lerp(Y[r - 1], Y[r], p)); k.vis(g, p); }); const p = line01(t, 7600, 9600); let d = 'M-178 168', x = -178; for (let i = 0; x < -178 + 496 * p; i++) { x += [9, 18, 9, 9, 18][i % 5]; d += `V${i % 2 ? 168 : 146}H${x}`; } bits.setAttribute('d', p > 0 ? d : ''); cap.set(t < 2900 ? 'Cut into pieces of 1,460 bytes' : t < 5200 ? 'Each piece gets IP addresses' : t < 7600 ? 'Each packet gets its own frame' : '83,248 bits on the cable', t < 7600 ? 'plain' : 'ok'); k.look = 60; }, 9900];
  },
  flashcards(k) {
    const quiz = [['A switch port counts damaged …', 'frames', 'Layer 2: the frame check failed', 'violet'], ['A router chose a path for the …', 'packet', 'Layer 3: routing uses IP addresses', 'blue'], ['TCP sent the lost … again', 'segment', 'Layer 4: TCP tracks every byte', 'amber']], back = k.rect(-262, -98, 530, 210, 'sc-card__drop', k.over, 16), g = k.group(), face = k.rect(-265, -105, 530, 210, 'sc-paper', g.g, 16), band = k.rect(-265, -105, 530, 40, 'sc-fill--mute sc-edge', g.g, 14), top = k.text(0, -79, '', 'sc-t--head', g.g), main = k.text(0, 10, '', 'sc-t--xl', g.g), sub = k.text(0, 58, '', '', g.g), dots = quiz.map((_, i) => k.el('circle', { cx: -34 + i * 34, cy: 160, r: 9, class: 'sc-lamp' }, k.over)); void face;
    return [12000, (t) => { const i = Math.min(2, Math.floor(t / 4000)), u = t - i * 4000, flip = u < 1900 ? 0 : line01(u, 1900, 2500), s = Math.abs(Math.cos(flip * Math.PI)) || 0.01, shown = flip > 0.5; g.g.setAttribute('transform', `translate(0 ${(-10 - Math.sin(flip * Math.PI) * 18).toFixed(1)}) scale(${Math.max(0.02, s).toFixed(3)} 1)`); back.style.opacity = s > 0.9 ? 0.9 : 0; band.setAttribute('class', `sc-fill--${shown ? quiz[i][3] : 'mute'} sc-edge`); top.set(shown ? 'Answer' : `Question ${i + 1} of 3`); main.set(shown ? quiz[i][1] : quiz[i][0]); sub.set(shown ? quiz[i][2] : 'Say the word before the card turns'); dots.forEach((d, n) => { d.style.fill = n <= i ? '#69c95f' : ''; }); }, 3300];
  },
  // ============================================================ 2.13 Troubleshooting by Layer
  climb(k) {
    const Y = (n) => 186 - (n - 1) * 54, tests = ['link light on', 'ip neigh', 'ping', 'nc -zv', 'wait', 'wait', 'wait'], all = tests.map((s, i) => layer(k, i + 1, { x: 90, y: Y(i + 1), w: 340, h: 42, note: s })), marks = tests.slice(0, 4).map((_, i) => k.badge(306, Y(i + 1), i < 3 ? 'check' : 'cross', i < 3 ? 'ok' : 'bad')); k.path('M-236-190V212M-186-190V212' + Array.from({ length: 14 }, (_, i) => `M-236 ${-172 + i * 29}H-186`).join(''), 'sc-ladder'); const p = person(k, 'req'), cap = k.cap(0, -210, '');
    return [10500, (t) => { const u = clamp((t - 400) / 2100, 0, 3), i = Math.floor(u), f = ramp(u - i, 0.55, 1), y = lerp(Y(i + 1), Y(Math.min(4, i + 2)), f); p.move(-211, y); p.walk(f > 0 && f < 1 ? t / 80 : 0); k.look = f > 0 && f < 1 ? -60 : 130; marks.forEach((b, n) => b.pop(line01(t, 700 + n * 2100, 1100 + n * 2100))); all.forEach((s, n) => k.vis(s, n > 3 ? 0.35 : t > 400 + n * 2100 ? 1 : 0.6)); const n = Math.min(3, Math.floor((t - 400) / 2100)); cap.set(n < 0 ? 'Start at the bottom' : ['The cable is fine', 'The gateway answers locally', 'The server is reachable', 'Port 80 refuses: stop here'][n], n === 3 ? 'bad' : 'plain'); }, 9000];
  },
  halve(k) {
    const X = (n) => -273 + (n - 1) * 90, bars = [1, 2, 3, 4, 5, 6, 7].map((n) => k.info(slab(k, { x: X(n), y: 24, w: 72, h: 190, d: 16, tone: tone(n), text: String(n), cls: 'sc-t--huge' }), `Layer ${n}: ${name(n)}`, LAYERS[n][3])), br = k.path('', 'sc-byte'), probe = k.group(); k.path('M0 0L-15-26H15Z', 'sc-fill--req sc-edge', probe.g); const what = k.cap(0, -172, ''), cap = k.cap(0, 200, ''), ticks = bars.map((_, i) => k.badge(X(i + 1), 78, i === 6 ? 'cross' : 'check', i === 6 ? 'bad' : 'ok')), steps = [[3, 'ping works', 3], [4, 'the port is open', 4], [7, 'curl shows 502', 6]];
    return [10500, (t) => { const i = Math.min(2, Math.floor(t / 3300)), u = t - i * 3300, prev = i ? steps[i - 1][0] : 3, x = lerp(X(i ? prev : 1), X(steps[i][0]), ramp(u, 200, 1100)); probe.move(x, -98); k.look = x; what.move(clamp(x, -230, 230), -146); what.set(u < 1200 ? ['Test in the middle: ping', 'Next: test the port', 'Last: ask for the page'][i] : steps[i][1], u < 1200 ? 'plain' : i === 2 ? 'bad' : 'ok'); const good = u > 1300 ? steps[i][2] : i ? steps[i - 1][2] : 0; bars.forEach((b, n) => k.vis(b, n < good ? 0.4 : 1)); ticks.forEach((b, n) => b.pop(n < good || (n === 6 && i === 2 && u > 1300) ? 1 : 0)); br.setAttribute('d', `M${X(good + 1) - 40} 132v16H${X(7) + 42}v-16`); cap.set(i === 2 && u > 1300 ? 'Three tests found it: layer 7' : `The fault is in ${good + 1} to 7`, i === 2 && u > 1300 ? 'ok' : 'plain'); }, 9500];
  },
  symptoms(k) {
    const left = [['Connection refused', 4], ['NO-CARRIER', 1], ['502 Bad Gateway', 7], ['Network is unreachable', 3], ['certificate has expired', 6], ['gateway FAILED in ip neigh', 2]], right = [7, 6, 4, 3, 2, 1], Y = (i) => -180 + i * 70; const slabs = Object.fromEntries(right.map((n, i) => [n, layer(k, n, { x: 232, y: Y(i), w: 176, h: 44 })]));
    const rows = left.map(([s, n], i) => { k.rect(-334, Y(i) - 23, 262, 46, 'sc-term', k.over, 8); k.text(-320, Y(i) + 5, s, 'sc-t--flap', k.over, 'start'); const y2 = Y(right.indexOf(n)), d = `M-72 ${Y(i)}C20 ${Y(i)} 40 ${y2} 144 ${y2}`, out = k.path(d, 'sc-wire__edge'), w = k.path(d, 'sc-wire'); w.style.stroke = `var(--sc-${tone(n)})`; const len = w.getTotalLength(); return { n, draw(p) { for (const e of [out, w]) { e.style.strokeDasharray = `${len * p} ${len + 9}`; e.style.opacity = p > 0.01 ? 1 : 0; } } }; });
    return [10500, (t) => rows.forEach((r, i) => { const p = ramp(t, 500 + i * 1450, 1500 + i * 1450); r.draw(p); slabs[r.n].move(232 + 8 * during(t, 1400 + i * 1450, 2000 + i * 1450, 150), Y(right.indexOf(r.n))); k.vis(slabs[r.n], 0.45 + 0.55 * ramp(p, 0.8, 1)); if (p > 0 && p < 1) k.look = lerp(-120, 160, p); }), 9600];
  },
  repair(k) {
    const c = k.card(0, 88, 660, 246, 'On the server', 'sc-card--term'); void c; const text = [['$ sudo ss -tln | grep :80', ''], ['   (no output: nothing is listening)', 'sc-t--req'], ['$ sudo systemctl start nginx', ''], ['$ sudo ss -tln | grep :80', ''], ['LISTEN  0  511  0.0.0.0:80  0.0.0.0:*', 'sc-t--good'], ['$ curl -I http://example.com', ''], ['HTTP/1.1 200 OK', 'sc-t--good']], at = [300, 1500, 2700, 4300, 5400, 6300, 7500], ls = text.map(([, cls], i) => c.line(i, '', cls)), gear = k.path(Array.from({ length: 16 }, (_, i) => { const r = i % 2 ? 17 : 25, q = (a) => `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`; return `${i ? 'L' : 'M'}${q((i * TAU) / 16 - 0.13)}L${q((i * TAU) / 16 + 0.13)}`; }).join('') + 'Z', 'sc-gear'), cap = k.cap(205, -150, ''), bad = k.badge(-70, -150, 'cross', 'bad'), ok = k.badge(-70, -150, 'check'); k.info(gear, 'nginx', 'The web server program. It must be running and listening on port 80.');
    return [10000, (t) => { ls.forEach((l, i) => l.set(text[i][1] ? (t > at[i] ? text[i][0] : '') : typed(text[i][0], t, at[i]))); const on = t > 4000; k.look = -130; gear.setAttribute('transform', `translate(70 -150) rotate(${on ? (t - 4000) / 8 : 0})`); k.vis(gear, on ? 1 : 0.35); bad.pop(on ? 0 : line01(t, 1500, 1900)); ok.pop(line01(t, 7500, 7900)); cap.set(t < 2700 ? 'Nothing on port 80' : t < 4300 ? 'Start the program' : t < 7500 ? 'Now it listens' : 'Fixed and checked', t < 2700 ? 'bad' : t < 7500 ? 'plain' : 'ok'); }, 8800];
  },
  // ============================================================ 2.14 Recap
  skyline(k) {
    const xs = [-258, -86, 86, 258], tall = [7, 2, 3, 7], Y = (n) => 82 - (n - 1) * 37; xs.forEach((x, i) => { for (let n = 1; n <= tall[i]; n++) layer(k, n, { x, y: Y(n), w: 136, h: 31, d: 10, cls: 'sc-t--sm' }); });
    const top = (i) => Y(tall[i]) - 28, pts = [[-172, top(0)], [-172, 112], [-163, 112], [-163, Y(2) - 32], [-4, Y(2) - 32], [-4, 112], [8, 112], [8, Y(3) - 32], [168, Y(3) - 32], [168, 112], [178, 112], [178, top(3)]], r = k.route(pts); const trail = k.path('', 'sc-trail'), ball = k.dot(11, 'sc-fill--req sc-edge'), cap = k.cap(0, -200, ''); k.path(`M${pts.map((p) => p.join(' ')).join('L')}`, 'sc-dash');
    return [11500, (t) => { const p = line01(t, 500, 9800); let d = `M${pts[0].join(' ')}`; for (let q = 0; q <= p; q += 0.004) d += `L${r.at(q).map((v) => v.toFixed(1)).join(' ')}`; trail.setAttribute('d', d); const [x, y] = r.at(p); ball.move(x, y); k.look = x; cap.set(p >= 1 ? 'Request delivered' : x < -160 ? 'Laptop: down all 7 layers' : x < 2 ? 'Switch: up to layer 2' : x < 172 ? 'Router: up to layer 3' : 'Server: up all 7 layers', p >= 1 ? 'ok' : 'plain'); }, 10500];
  },
  replyLabel(k) {
    slab(k, { y: 10, w: 560, h: 290, d: 30, tone: 'amber' }); k.rect(-262, -118, 524, 256, 'sc-paper'); k.path('M-262-118L0-20L262-118', 'sc-rule'); const stamp = k.group(212, -66); k.rect(-32, -36, 64, 72, 'sc-fill--ok sc-edge', stamp.g, 3); const st = k.text(0, 5, '', 'sc-t--lg', stamp.g); k.text(-236, 30, 'FROM', 'sc-t--mute', k.over, 'start'); k.text(-236, 98, 'TO', 'sc-t--mute', k.over, 'start');
    const a = k.group(), b = k.group(); for (const [g, who, s, c] of [[a, 'Asha’s laptop', '192.168.1.10 : 51514', 'blue'], [b, 'Web server', '203.0.113.10 : 80', 'violet']]) { slab(k, { x: 28, w: 380, h: 50, d: 10, tone: c, parent: g.g }); k.text(-150, 5, who, 'sc-t--head', g.g, 'start'); k.text(206, 5, s, '', g.g, 'end'); } const cap = k.cap(0, 200, '');
    return [8000, (t) => { const p = ramp(t, 3000, 4600), bow = Math.sin(p * Math.PI) * 26; a.move(-bow, lerp(26, 94, p)); b.move(bow, lerp(94, 26, p)); k.vis(b, 1); st.set(t < 3800 ? 'GET' : '200'); cap.set(t < 3000 ? 'The request' : t < 4600 ? 'The server swaps the two addresses' : 'The reply finds its way back', t > 4600 ? 'ok' : 'plain'); }, 6200];
  },
  xray(k) {
    const f = [['MAC', '…53:01', 96, 'violet'], ['IP', '203.0.113.10', 138, 'blue'], ['Port', '443', 80, 'amber'], ['Web request', '', 296, 'ok']]; let x = -314; const cars = f.map(([a, b, w, c]) => { const s = slab(k, { x: x + w / 2, y: 10, w, h: 96, d: 20, tone: c }); k.text(0, -14, a, 'sc-t--head', s.g); const v = k.text(0, 14, b, 'sc-t--sm', s.g); s.x0 = x; s.v = v; x += w + 4; return s; }), glass = k.group(); k.el('circle', { r: 58, class: 'sc-lens' }, glass.g); k.path('M41 41L78 78', 'sc-lens__stick', glass.g); k.info(glass, 'Someone on the same Wi-Fi', 'They can capture frames that pass through the air near them.');
    const lock = k.badge(286, -62, 'lock', 'amber'), cap = k.cap(0, -185, ''), low = k.cap(0, 190, '');
    return [11000, (t) => { const i = t < 5200 ? 0 : 1, u = t - i * 5200, p = ramp(u, 700, 4200), gx = lerp(-266, 170, p); glass.move(gx, 16); k.look = gx; cars[2].v.set(i ? '443' : '80'); cars[3].v.set(i ? 'x8#Qp!e7$Lz2@vR9&kW' : 'GET /account  user=asha'); cars[3].tone(i ? 'mute' : 'ok'); lock.pop(i ? line01(u, 100, 500) : 0); cap.set(i ? 'With HTTPS' : 'With plain HTTP', i ? 'ok' : 'bad'); low.set(p < 0.75 ? 'Addresses must stay readable to be delivered' : i ? 'The content is locked' : 'The content is readable too', p < 0.75 ? 'plain' : i ? 'ok' : 'bad'); }, 9600];
  },
  summary(k) {
    const facts = [null, ['bits', 'cables, light, radio'], ['frame', 'MAC, switch'], ['packet', 'IP, router'], ['segment', 'port, TCP, UDP'], ['data', 'logins, checkpoints'], ['data', 'UTF-8, gzip, TLS'], ['data', 'HTTP, DNS, SSH']], rows = [7, 6, 5, 4, 3, 2, 1].map((n, i) => { const y = -166 + i * 58, g = k.group(); k.info(slab(k, { w: 640, h: 44, d: 16, tone: tone(n), parent: g.g }), `Layer ${n}: ${name(n)}`, LAYERS[n][3]); k.text(-304, 6, `${n}  ${name(n)}`, 'sc-t--lg', g.g, 'start'); const a = k.text(-56, 5, facts[n][0], 'sc-t--head', g.g), b = k.text(304, 5, facts[n][1], '', g.g, 'end'); return { g, y, a, b }; }); k.text(-310, -206, 'Layer', 'sc-t--mute', k.over, 'start'); k.text(-62, -206, 'Unit', 'sc-t--mute'); k.text(298, -206, 'Think of', 'sc-t--mute', k.over, 'end');
    return [10500, (t) => rows.forEach(({ g, y, a, b }, i) => { const p = ramp(t, 200 + i * 350, 800 + i * 350); g.move(lerp(i % 2 ? 40 : -40, -6, p), y); k.vis(g, p); k.vis(a, ramp(t, 3400 + i * 300, 3700 + i * 300)); k.vis(b, ramp(t, 6200 + i * 300, 6500 + i * 300)); }), 9500];
  },
};

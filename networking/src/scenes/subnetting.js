// Animations for the Subnetting section, topics 5.0 to 5.6. Topics 5.7 to 5.13 are in subnetting-2.js.
// One function per part, see kit.js. Network part = blue, host part = amber.
import { ramp, line01, during, lerp, clamp } from './kit.js';
import { slab, person, typed, paint, cell, phase, headline } from './blocks.js';
import { SCENES as SECOND_HALF } from './subnetting-2.js';

/** Bits of 192.168.10.77, the address used in most examples. */
const BITS = '11000000101010000000101001001101';

export const SCENES = {
  // ============================================================ 5.0 Overview
  chocolate(k) {
    const P = ['blue', 'ok', 'violet', 'amber'].map((tone, i) => {
      const g = k.group(); k.rect(-68, -96, 136, 192, `sc-fill--${tone} sc-edge`, g.g, 6);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { k.rect(-60 + c * 62, -87 + r * 60, 58, 54, 'sc-lite', g.g, 5); k.rect(-60 + c * 62, -87 + r * 60, 58, 54, 'sc-ink', g.g, 5); }
      const name = k.text(0, 128, `.${i * 64}/26`, 'sc-t--xl', g.g), size = k.text(0, 150, '64 addresses', 'sc-t--sm', g.g); return { g, name, size };
    });
    const top = k.cap(0, -164, '192.168.10.0/24 · 256 addresses', 'blue'), cap = k.cap(0, 206, '');
    return [7500, (t) => {
      const mid = ramp(t, 1600, 2100), side = ramp(t, 2900, 3400);
      P.forEach(({ g, name, size }, i) => { const x = (i - 1.5) * 136 + (i < 2 ? -1 : 1) * 18 * mid + (i % 2 ? 1 : -1) * 9 * side; g.move(x, -22 + 6 * Math.sin(during(t, 1500, 2100, 200) * Math.PI)); k.vis(name, ramp(t, 3600 + i * 350, 3900 + i * 350)); k.vis(size, ramp(t, 3600 + i * 350, 3900 + i * 350)); });
      k.vis(top, 1); k.look = t < 3400 ? 0 : lerp(-120, 120, line01(t, 3600, 6000));
      cap.set(t < 1600 ? 'One big network' : t < 3600 ? 'Break it into equal pieces' : 'Each piece is a subnet', t < 3600 ? 'plain' : 'ok');
    }, 6600];
  },
  stepStones(k) {
    k.rect(-340, -20, 680, 150, 'sc-sea', k.under, 0);
    const waves = [0, 1, 2].map((i) => k.path(`M-330 ${8 + i * 46}q20-10 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0`, 'sc-wave', k.under));
    const S = [['Prefix', '/26'], ['Block size', '64'], ['Network', '.64'], ['Range', '.65 – .126']].map(([s, v], i) => { const x = -237 + i * 158; k.el('ellipse', { cx: x, cy: 78, rx: 64, ry: 26, class: 'sc-steel sc-edge' }, k.over); k.text(x, 122, `${i + 1} ${s}`, 'sc-t--lg'); return { x, cap: k.cap(x, -86, v, ['blue', 'violet', 'blue', 'ok'][i]) }; });
    const p = person(k, 'req'), cap = k.cap(0, 188, ''); k.cap(0, -172, '192.168.10.77/26', 'plain');
    return [9000, (t) => {
      const i = clamp(Math.floor((t - 400) / 1800), 0, 3), u = t - 400 - i * 1800, h = ramp(u, 0, 700), from = i ? S[i - 1].x : -330, x = lerp(from, S[i].x, h);
      p.move(x, 38 - Math.sin(h * Math.PI) * 60, 1.5); p.walk(h < 1 ? 1.2 : 0); S.forEach(({ cap: c }, n) => k.vis(c, n < i ? 1 : n === i ? ramp(u, 700, 1000) : 0));
      waves.forEach((w, n) => w.setAttribute('transform', `translate(${(8 * Math.sin(t / 700 + n)).toFixed(1)} 0)`)); k.look = clamp(x, -140, 140);
      cap.set(['How many network bits?', 'How far apart are the subnets?', 'Where does this subnet start?', 'Which addresses can devices use?'][i], i === 3 ? 'ok' : 'plain');
    }, 7600];
  },
  vpcMap(k) {
    k.rect(-186, -160, 516, 330, 'sc-zone2 sc-fill--mute', k.under, 14); k.info(k.rect(-166, -110, 232, 252, 'sc-zone2 sc-fill--ok', k.under, 10), 'Public subnet', 'Has a route to the internet gateway. Put only what users must reach here.'); k.info(k.rect(82, -110, 232, 252, 'sc-zone2 sc-fill--violet', k.under, 10), 'Private subnet', 'Has no direct route from the internet. Databases and internal servers go here.');
    k.text(72, -132, 'Cloud network 10.0.0.0/16', 'sc-t--lg'); k.text(-50, -84, 'Public 10.0.1.0/24', 'sc-t--head'); k.text(198, -84, 'Private 10.0.2.0/24', 'sc-t--head');
    k.cable(['net', 'web']); k.cable(['web', 'db']);
    const a = k.packet('', 'ok'), b = k.packet('', 'bad'), ra = k.route(['net', 'web', 'db']), rb = k.route([k.pos('net'), [-120, 112], [84, 112]]), no = k.badge(82, 104, 'cross', 'bad'), yes = k.badge(262, -20, 'check', 'ok'), cap = k.cap(0, 208, '');
    return [9000, (t) => {
      const p = line01(t, 500, 3400), q = line01(t, 4900, 6900); a.follow(ra, q > 0 ? 0 : p); b.follow(rb, q); yes.pop(t < 4800 ? line01(t, 3400, 3700) : 0); no.pop(line01(t, 6900, 7200));
      k.look = q > 0 ? rb.at(q)[0] : ra.at(p)[0]; cap.set(t < 2000 ? 'Users reach the web server' : t < 4800 ? 'Only the web server talks to the database' : q < 1 ? 'Someone tries the database directly' : 'No way in from the internet', t < 4800 ? 'plain' : q < 1 ? 'amber' : 'ok');
    }, 8200];
  },
  // ============================================================ 5.1 Why Subnet
  openOffice(k) {
    k.rect(-314, -172, 628, 332, 'sc-paper', k.under, 6);
    const clip = k.el('clipPath', { id: 'sn-office' }, k.under), area = k.el('rect', { x: -314, y: -172, width: 628, height: 332 }, clip), waves = k.el('g', { 'clip-path': 'url(#sn-office)' }, k.under), R = [0, 1, 2].map(() => k.el('ellipse', { cx: -210, cy: -126, class: 'sc-ring sc-stroke--req' }, waves));
    const walls = k.path('M0-172V160M-314-6H314', 'sc-floorplan'), names = [['Sales', -157, -14], ['HR', 157, -14], ['Servers', -157, 152], ['Guests', 157, 152]].map(([s, x, y]) => k.text(x, y, s, 'sc-t--head'));
    const H = [-262, -157, -52, 52, 157, 262].flatMap((x) => [-118, -56, 46, 108].map((y) => { const g = k.group(x, y), body = k.rect(-17, -2, 34, 24, '', g.g, 10); k.el('circle', { cy: -8, r: 12, class: 'sc-skin sc-edge' }, g.g); return { g, body, x, y, near: Math.hypot(x + 262, y + 118) }; }));
    const cap = k.cap(0, 204, '');
    return [9000, (t) => {
      const two = t > 4300, u = two ? t - 5200 : t - 500, reach = clamp(u / 2200) * 720; walls.setAttribute('stroke-dasharray', `${(ramp(t, 4300, 5100) * 700).toFixed(0)} 999`); k.vis(walls, two ? 1 : 0); names.forEach((n) => k.vis(n, ramp(t, 4700, 5100)));
      area.setAttribute('width', two ? 314 : 628); area.setAttribute('height', two ? 166 : 332);
      R.forEach((r, i) => { const q = u > 0 ? ((u / 1500 + i / 3) % 1) : 0; r.setAttribute('cx', -262); r.setAttribute('cy', -118); r.setAttribute('rx', (q * 620).toFixed(1)); r.setAttribute('ry', (q * 620).toFixed(1)); r.style.opacity = u > 0 && u < 3000 ? 1 - q : 0; });
      let n = 0; H.forEach(({ body, x, y, near }) => { const hears = u > 0 && near < reach && (!two || (x < 0 && y < 0)); if (hears) n += 1; paint(body, near === 0 ? 'req' : hears ? 'amber' : 'mute'); });
      k.look = two ? -140 : lerp(-140, 140, line01(t, 700, 2900)); cap.set(two ? 'With subnets: only one team hears it' : `One network: ${Math.max(0, n - 1)} others must listen`, two ? 'ok' : 'amber');
    }, 7600];
  },
  bulkheads(k) {
    k.rect(-340, 60, 680, 130, 'sc-sea', k.under, 0); const s = k.group(), hull = 'M-306-60H306L246 124H-246Z', clip = k.el('clipPath', { id: 'sn-hull' }, k.over); k.path(hull, '', clip);
    k.path(hull, 'sc-paper', s.g); const inside = k.el('g', { 'clip-path': 'url(#sn-hull)' }, s.g), W = [0, 1, 2, 3].map((i) => k.rect(-306 + i * 153, 124, 153, 0, 'sc-fill--bad', inside, 0)), walls = [-153, 0, 153].map((x) => k.rect(x - 5, -60, 10, 184, 'sc-steel sc-edge', s.g, 0)); k.path(hull, 'sc-tank', s.g);
    ['Guest', 'Sales', 'HR', 'Servers'].forEach((n, i) => k.text(-222 + i * 149, -14, n, 'sc-t--xl', s.g)); k.path('M-70-62V-128H70V-62ZM-24-128V-164H18V-128Z', 'sc-fill--req sc-edge', s.g); const hole = k.badge(-262, 78, 'bolt', 'bad'), cap = k.cap(0, 212, '');
    return [9500, (t) => {
      const two = t > 4700, u = two ? t - 4700 : t, f = ramp(u, 900, 3300) * 130; s.move(0, two ? 0 : ramp(u, 1200, 3600) * 34); W.forEach((w, i) => { const h = two ? (i ? 0 : f) : f; w.setAttribute('y', (124 - h).toFixed(1)); w.setAttribute('height', h.toFixed(1)); });
      walls.forEach((w) => k.vis(w, two ? ramp(u, 0, 400) : 0)); hole.pop(line01(u, 500, 800)); k.look = u < 1800 ? -140 : 120;
      cap.set(!two ? (u < 1500 ? 'An attacker gets into the guest area' : 'One flat network: everything is reached') : u < 1500 ? 'The same attack, now with subnets' : 'It stays in one compartment', two ? (u < 1500 ? 'plain' : 'ok') : 'bad');
    }, 8600];
  },
  drawers(k) {
    slab(k, { x: -166, y: -10, w: 270, h: 372, d: 30, tone: 'mute' }); const T = [['Sales', '.0/26', '.1 – .62', 'blue'], ['HR', '.64/26', '.65 – .126', 'violet'], ['Servers', '.128/26', '.129 – .190', 'ok'], ['Guests', '.192/26', '.193 – .254', 'amber']];
    const D = T.map(([s, , , tone], i) => { const y = -144 + i * 89; k.rect(-290, y - 38, 248, 78, 'sc-hole', k.over, 5); const g = slab(k, { x: -166, y, w: 246, h: 76, d: 4, tone }); k.text(0, -6, s, 'sc-t--xl', g.g); k.rect(-34, 12, 68, 12, 'sc-steel sc-edge', g.g, 6); return { g, y }; });
    const c = k.card(168, -10, 312, 210, 'Everything has a place'), a = k.text(-140, -14, '', 'sc-t--xl', c.g, 'start'), b = k.text(-140, 24, '', 'sc-t--lg', c.g, 'start'), d = k.text(-140, 60, '', 'sc-t--lg', c.g, 'start'), cap = k.cap(0, 212, '');
    return [9600, (t) => { const i = Math.min(3, Math.floor(t / 2400)), u = t - i * 2400; D.forEach(({ g, y }, n) => { const o = n === i ? Math.min(ramp(u, 100, 600), 1 - ramp(u, 2000, 2400)) : 0; g.move(-166 - o * 22, y + o * 14, 1 + o * 0.06); }); if (D.top !== i) { D.top = i; D[i].g.g.parentNode.insertBefore(D[i].g.g, c.g); } const [s, net, r] = T[i]; a.set(s); b.set(`192.168.10${net}`); d.set(`Devices ${r}`); k.look = u < 900 ? -150 : 140; cap.set('See an address, know the team', 'ok'); }, 6200];
  },
  // ============================================================ 5.2 CIDR Notation
  brickWall(k) {
    const B = [...BITS].map((b, i) => { const c = cell(k, -196 + (i % 8) * 46, -112 + Math.floor(i / 8) * 62, 44, 56, 'sc-t--xl'); c.b = b; return c; }); ['192', '168', '10', '77'].forEach((s, i) => k.text(-248, -106 + i * 62, s, 'sc-t--xl', k.over, 'end'));
    const num = k.text(254, -34, '', 'sc-t--huge'); k.text(254, 0, 'network bits', 'sc-t--head'); const host = k.text(254, 38, '', 'sc-t--lg'), r = k.group(); k.rect(-24, -15, 48, 30, 'sc-fill--req sc-edge', r.g, 8); k.path('M24 0H38V38H14V58', 'sc-limb2', r.g); k.rect(6, 56, 16, 40, 'sc-gold', r.g, 5); const cap = k.cap(0, 200, '');
    return [9500, (t) => {
      const n = Math.min(26, Math.max(0, Math.floor((t - 500) / 200))), i = Math.min(25, n); B.forEach((c, j) => c.set(c.b, j < n ? 'blue' : 'amber')); const row = Math.floor(i / 8); r.move(-196 + (i % 8) * 46, -112 + row * 62); k.vis(r, t < 6000 ? 1 : 1 - ramp(t, 6000, 6300));
      num.set(`/${n}`); host.set(`${32 - n} host bits`); k.look = t < 5700 ? -90 : 140; cap.set(t < 5900 ? 'Count the network bits from the left' : '192.168.10.77/26', t < 5900 ? 'plain' : 'ok');
    }, 7800];
  },
  dolls(k) {
    k.path('M-335 142H335', 'sc-ink'); const D = [['/16', '65,536', 'req'], ['/20', '4,096', 'violet'], ['/24', '256', 'ok'], ['/28', '16', 'amber']].map(([p, n, tone], i) => {
      const s = [1.5, 1.12, 0.84, 0.62][i], x = [-220, -10, 148, 268][i], g = k.group(x, 142); k.path('M-56 0Q-74-62-44-104Q-46-160 0-162Q46-160 44-104Q74-62 56 0Z', `sc-fill--${tone} sc-edge`, g.g); k.el('circle', { cy: -122, r: 25, class: 'sc-skin sc-edge' }, g.g); k.path('M-9-126h.1M9-126h.1', 'sc-limb', g.g); k.path('M-9-112q9 8 18 0', 'sc-ink', g.g); k.path('M-61-52H61', 'sc-ink', g.g); return { g, s, x, label: k.text(x, 170, p, 'sc-t--xl'), n: k.text(x, 192, n, 'sc-t--head') };
    }), cap = k.cap(0, -196, '');
    return [8500, (t) => { D.forEach(({ g, s, x, label, n }, i) => { const p = i ? ramp(t, i * 1700, i * 1700 + 900) : 1, from = i ? D[i - 1].x : x; g.move(lerp(from, x, p), 142 - Math.sin(p * Math.PI) * 70, s * lerp(0.7, 1, p)); k.vis(g, i ? ramp(t, i * 1700, i * 1700 + 200) : 1); k.vis(label, p); k.vis(n, p); }); k.look = lerp(-140, 140, line01(t, 1500, 6000)); cap.set(t < 6200 ? 'A small network fits inside a bigger one' : 'Bigger number, smaller network', t < 6200 ? 'plain' : 'ok'); }, 7600];
  },
  foldPaper(k) {
    const W = [480, 240, 120, 60], N = [['/24', '256'], ['/25', '128'], ['/26', '64'], ['/27', '32']], sheet = k.rect(0, -80, 10, 140, 'sc-paper', k.over, 2), flap = k.path('', 'sc-fill--blue sc-edge'), num = headline(k, -138), R = N.map(([a, b], i) => { const s = slab(k, { x: -228 + i * 152, y: 126, w: 132, h: 44, d: 10, tone: 'amber', text: `${a} = ${b}`, cls: 'sc-t--lg' }); return s; }), cap = k.cap(0, 192, '');
    return [9200, (t) => {
      const i = Math.min(3, Math.floor(t / 2100)), p = i < 3 ? ramp(t - i * 2100, 900, 1900) : 0, w = W[i], left = -w / 2 + (w / 4) * p; sheet.setAttribute('x', left.toFixed(1)); sheet.setAttribute('width', (p > 0 ? w / 2 : w).toFixed(1));
      const m = left + w / 2, c = Math.cos(p * Math.PI) * (w / 2), lift = Math.sin(p * Math.PI) * 26; flap.setAttribute('d', p > 0 ? `M${m.toFixed(1)}-80L${(m + c).toFixed(1)} ${(-80 - lift).toFixed(1)}V${(60 - lift).toFixed(1)}L${m.toFixed(1)} 60Z` : 'M0 0'); k.vis(flap, p > 0 ? 1 : 0);
      num.set(`${N[i][0]} · ${N[i][1]}`); R.forEach((r, n) => k.vis(r, n <= i ? 1 : 0.2)); k.look = lerp(-120, 120, line01(t, 1500, 7000)); cap.set(i < 3 ? 'One more network bit: fold it in half' : 'Each step halves the addresses', i < 3 ? 'plain' : 'ok');
    }, 8200];
  },
  // ============================================================ 5.3 Mask to Prefix and Back
  abacus(k) {
    k.rect(-312, -112, 624, 222, 'sc-gold', k.over, 12); k.rect(-296, -96, 592, 190, 'sc-paper', k.over, 6); k.path('M-296 22H296', 'sc-ink'); const V = [128, 64, 32, 16, 8, 4, 2, 1], B = V.map((v, i) => { const x = -259 + i * 74, g = k.group(); k.path(`M${x}-96V22`, 'sc-limb2'); k.path('M-28 0L-12-15H12L28 0L12 15H-12Z', 'sc-fill--blue sc-edge', g.g); k.text(x, 52, String(v), 'sc-t--lg'); return { x, g, d: k.text(x, 82, '0', 'sc-t--xl') }; }), num = headline(k, -148), cap = k.cap(0, 158, ''); k.text(0, 206, '0  128  192  224  240  248  252  254  255', 'sc-t--lg');
    return [9500, (t) => { let sum = 0; B.forEach(({ x, g, d }, i) => { const p = ramp(t, 700 + i * 900, 1100 + i * 900); g.move(x, lerp(4, -78, p)); d.set(p > 0.5 ? '1' : '0'); if (p > 0.5) sum += V[i]; }); num.set(String(sum)); k.look = lerp(-140, 140, line01(t, 900, 7200)); cap.set(t < 7600 ? 'Add ones from the left only' : 'A mask number can only be one of these', t < 7600 ? 'plain' : 'ok'); }, 2700];
  },
  coinStacks(k) {
    const N = [8, 8, 8, 2], M = ['255', '255', '255', '192'], C = []; N.forEach((n, s) => { const x = -237 + s * 158; slab(k, { x, y: 132, w: 130, h: 36, d: 14, tone: 'mute', text: M[s], cls: 'sc-t--xl' }); for (let i = 0; i < n; i++) { const g = k.group(), y = 88 - i * 21; k.path('M-42 0V12A42 13 0 0 0 42 12V0Z', 'sc-gold sc-edge', g.g); k.el('ellipse', { rx: 42, ry: 13, class: 'sc-fill--amber sc-edge' }, g.g); k.text(0, 5, '1', 'sc-t--head', g.g); C.push({ g, x, y, s }); } });
    const sum = N.map((n, s) => k.text(-237 + s * 158, 180, `${n} ones`, 'sc-t--lg')), num = headline(k, -152), cap = k.cap(0, 214, '');
    return [9500, (t) => { let n = 0; C.forEach(({ g, x, y }, i) => { const p = line01(t, 400 + i * 230, 780 + i * 230); g.move(x, lerp(y - 160, y, p * p)); k.vis(g, p > 0 ? ramp(p, 0, 0.3) : 0); if (p >= 1) n += 1; }); num.set(`/${n}`); [8, 16, 24, 26].forEach((e, s) => k.vis(sum[s], ramp(t, 800 + e * 230, 1000 + e * 230))); k.look = lerp(-140, 140, line01(t, 600, 6400)); cap.set(t < 6700 ? 'Count the ones in every number' : '8 + 8 + 8 + 2 = 26, so /26', t < 6700 ? 'plain' : 'ok'); }, 8000];
  },
  fillJars(k) {
    const N = [8, 8, 8, 2], V = [0, 128, 192, 224, 240, 248, 252, 254, 255], J = N.map((n, i) => { const x = -237 + i * 158, w = k.rect(x - 48, 100, 96, 0, 'sc-water', k.over, 0); k.path(`M${x - 50}-76V100H${x + 50}V-76`, 'sc-tank'); for (let m = 1; m < 8; m++) k.path(`M${x + 34} ${100 - m * 20}H${x + 50}`, 'sc-ink'); return { n, x, w, d: k.text(x, 136, '0', 'sc-t--xl') }; }), tap = k.group(), drop = k.path('M0 0Q-9 14 0 18Q9 14 0 0Z', 'sc-water sc-edge'); k.path('M-60-34H18V-6H-4V-16H-60Z', 'sc-steel sc-edge', tap.g); k.rect(-8, -48, 26, 12, 'sc-fill--bad sc-edge', tap.g, 4); const left = k.cap(0, -192, '', 'blue'), cap = k.cap(0, 194, '');
    return [9800, (t) => { const n = clamp((t - 600) / 270, 0, 26), at = n >= 26 ? 3 : Math.min(3, Math.floor(n / 8)); J.forEach(({ n: max, w, d }, i) => { const f = clamp(n - i * 8, 0, max); w.setAttribute('y', (100 - f * 20).toFixed(1)); w.setAttribute('height', (f * 20).toFixed(1)); d.set(String(V[Math.floor(f + 0.001)])); }); const x = J[at].x; tap.move(x, -112); drop.setAttribute('transform', `translate(${x + 4} ${(-112 + ((t % 270) / 270) * 90).toFixed(1)})`); k.vis(drop, n > 0 && n < 26 ? 1 : 0); left.set(`${26 - Math.floor(n + 0.001)} ones left to pour`); k.look = clamp(x, -140, 140); cap.set(n < 26 ? 'Fill each number with up to 8 ones' : '/26 = 255.255.255.192', n < 26 ? 'plain' : 'ok'); }, 8600];
  },
  // ============================================================ 5.4 Block Size
  frogJump(k) {
    k.rect(-340, 20, 680, 110, 'sc-sea', k.under, 0); const X = (n) => -290 + n * 2.26, P = [0, 64, 128, 192, 256].map((n) => { k.el('ellipse', { cx: X(n), cy: 74, rx: 46, ry: 18, class: n < 256 ? 'sc-fill--ok sc-edge' : 'sc-fill--mute sc-edge' }, k.over); return k.text(X(n), 156, n < 256 ? `.${n}` : 'end', 'sc-t--xl'); }), f = k.group(); k.path('M-26 0Q-32-30 0-32Q32-30 26 0Q0 10-26 0Z', 'sc-fill--teal sc-edge', f.g); for (const x of [-13, 13]) { k.el('circle', { cx: x, cy: -34, r: 9, class: 'sc-fill--teal sc-edge' }, f.g); k.el('circle', { cx: x, cy: -35, r: 3.5, class: 'sc-hub' }, f.g); } k.path('M-10-16Q0-9 10-16M-24-2L-36 8M24-2L36 8', 'sc-limb2', f.g); const arc = [0, 1, 2, 3].map((i) => ({ p: k.path(`M${X(i * 64)} 30Q${X(i * 64 + 32)}-130 ${X(i * 64 + 64)} 30`, 'sc-dash'), t: k.text(X(i * 64 + 32), -66, '+64', 'sc-t--xl') })), cap = k.cap(0, 202, ''); k.cap(0, -176, '/26 · block size 64', 'blue'); void P;
    return [8800, (t) => { const i = clamp(Math.floor((t - 700) / 1700), 0, 3), h = ramp(t - 700 - i * 1700, 0, 900), x = lerp(X(i * 64), X(i * 64 + 64), h); f.move(x, 66 - Math.sin(h * Math.PI) * 106); arc.forEach(({ p, t: s }, n) => { const o = n < i ? 1 : n === i ? h : 0; k.vis(p, o); k.vis(s, o); }); k.look = clamp(x, -140, 140); cap.set(t < 6000 ? 'Every subnet starts one jump later' : '4 subnets: .0, .64, .128, .192', t < 6000 ? 'plain' : 'ok'); }, 7600];
  },
  sawPlank(k) {
    const X = -300 + 192 * 2.34, a = slab(k, { x: (X - 300) / 2, y: 10, w: X + 300, h: 84, d: 18, tone: 'blue' }); k.text(0, 8, '192', 'sc-t--huge', a.g); const b = k.group(); slab(k, { x: 0, y: 0, w: 150, h: 84, d: 18, tone: 'amber', parent: b.g }); const left = k.text(0, 12, '64', 'sc-t--huge', b.g); k.path('M-300 76V94H299V76', 'sc-ink'); k.text(0, 116, '256 in total', 'sc-t--lg'); const saw = k.group(); k.path(`M-7-70H7V70${Array.from({ length: 10 }, (_, i) => `L${i % 2 ? 7 : 16} ${63 - i * 14}`).join('')}Z`, 'sc-steel sc-edge', saw.g); k.path('M-16-124H20V-70H-16Z', 'sc-fill--bad sc-edge', saw.g); const sum = headline(k, -160, 'sc-t--xl'), cap = k.cap(0, 196, '');
    return [7500, (t) => { const c = ramp(t, 900, 3200), p = ramp(t, 3500, 4300); saw.move(X, lerp(-70, 24, c) + (t > 900 && t < 3200 ? 12 * Math.sin(t / 70) : 0)); k.vis(saw, 1 - ramp(t, 3400, 3700)); b.move(X + 75 + p * 12, 10 + p * 8, 1, p * 2.5); k.vis(left, p); sum.set(typed('256 − 192 = 64', t, 3500, 70)); k.look = t < 3400 ? 110 : 80; cap.set(t < 3500 ? 'Cut the mask number off 256' : 'What is left is the block size', t < 3500 ? 'plain' : 'ok'); }, 6400];
  },
  elevator(k) {
    k.rect(-316, -190, 300, 372, 'sc-paper', k.under, 6); const F = ['10.0.0.0', '10.0.16.0', '10.0.32.0', '10.0.48.0'].map((s, i) => { const y = 136 - i * 93; k.path(`M-316 ${y + 46}H-16`, 'sc-ink'); return { y, lamp: k.dot(8, 'sc-led'), t: k.text(-196, y + 6, s, 'sc-t--xl', k.over, 'start') }; }); F.forEach(({ lamp, y }) => lamp.move(-38, y)); k.rect(-300, -190, 84, 372, 'sc-hole', k.under, 0); const c = k.group(); k.path('M-8-400V-40M8-400V-40', 'sc-ink', c.g); k.rect(-36, -40, 72, 80, 'sc-fill--violet sc-edge', c.g, 5); k.rect(-26, -30, 24, 62, 'sc-paper', c.g, 2); k.rect(2, -30, 24, 62, 'sc-paper', c.g, 2); const clip = k.el('clipPath', { id: 'sn-lift' }, k.over); k.rect(-316, -190, 300, 372, '', clip); c.g.remove(); k.el('g', { 'clip-path': 'url(#sn-lift)' }, k.over).append(c.g);
    const card = k.card(166, -10, 312, 260, 'Prefix /20'); [['Mask', '255.255.240.0', -58], ['Changes in', 'number 3', -14], ['Block size', '256 − 240 = 16', 30]].forEach(([a, b, y]) => { k.text(-140, y, a, 'sc-t--head', card.g, 'start'); k.text(140, y, b, 'sc-t--lg', card.g, 'end'); }); const now = k.text(0, 92, '', 'sc-t--lg', card.g), cap = k.cap(0, 212, '');
    return [9500, (t) => { const i = Math.min(3, phase(t, 1800, 3700, 5600)), from = Math.max(0, i - 1), p = i ? ramp(t, [0, 1800, 3700, 5600][i], [0, 1800, 3700, 5600][i] + 1100) : 1; c.move(-258, lerp(F[from].y, F[i].y, p)); F.forEach(({ lamp }, n) => { lamp.g.style.fill = n === i && p > 0.9 ? '#69c95f' : ''; }); now.set(['10.0.0.0 – 10.0.15.255', '10.0.16.0 – 10.0.31.255', '10.0.32.0 – 10.0.47.255', '10.0.48.0 – 10.0.63.255'][p > 0.5 ? i : from]); k.look = t < 1700 ? 150 : t < 7400 ? -160 : 150; cap.set(t < 1700 ? 'Find the number that is not 255 or 0' : 'The third number goes up by 16', t < 1700 ? 'plain' : 'ok'); }, 6900];
  },
  // ============================================================ 5.5 Hosts per Subnet
  doubling(k) {
    const B = Array.from({ length: 6 }, (_, i) => cell(k, -278 + i * 46, -70, 42, 54, 'sc-t--xl')); k.text(-163, -116, 'host bits', 'sc-t--lg'); const num = k.text(-163, 36, '', 'sc-t--huge'), pow = k.text(-163, 74, '', 'sc-t--xl'), D = Array.from({ length: 64 }, (_, i) => { const d = k.dot(15, 'sc-fill--amber sc-edge'); d.move(48 + (i % 8) * 38, -150 + Math.floor(i / 8) * 41); return d; }), cap = k.cap(0, 204, '');
    return [9500, (t) => { const n = clamp(Math.floor((t - 200) / 1250), 0, 6), u = (t - 200 - n * 1250), had = n ? 2 ** (n - 1) : 0, now = 2 ** n; B.forEach((c, i) => c.set(i < n ? '?' : '', i < n ? 'amber' : 'mute')); D.forEach((d, i) => k.vis(d, i < had ? 1 : i < now ? ramp(u, ((i - had) / now) * 400, ((i - had) / now) * 400 + 250) : 0)); num.set(String(now)); pow.set(`2^${n}`); k.look = u < 450 && n < 6 ? -150 : 140; cap.set(n < 6 ? 'One more host bit doubles the addresses' : '6 host bits: 64 addresses', n < 6 ? 'plain' : 'ok'); }, 8600];
  },
  cinema(k) {
    k.rect(-190, -206, 380, 34, 'sc-screenblue', k.over, 4); k.text(0, -184, '/27 · 32 seats', 'sc-t--head'); const S = Array.from({ length: 32 }, (_, i) => { const x = -273 + (i % 8) * 78, y = -118 + Math.floor(i / 8) * 78, end = i === 0 || i === 31; k.rect(x - 28, y - 26, 56, 52, `sc-fill--${end ? (i ? 'req' : 'blue') : 'bad'} sc-edge`, k.over, 9); k.rect(x - 32, y + 10, 64, 20, `sc-fill--${end ? (i ? 'req' : 'blue') : 'bad'} sc-edge`, k.over, 7); const h = k.group(x, y); if (end) k.text(0, 0, i ? 'all' : 'net', 'sc-t--head', h.g); else { k.el('circle', { cy: -10, r: 13, class: 'sc-skin sc-edge' }, h.g); k.rect(-17, 4, 34, 20, `sc-fill--${['teal', 'violet', 'ok', 'amber'][i % 4]} sc-edge`, h.g, 8); } return { h, end }; }), cap = k.cap(0, 202, '');
    return [8500, (t) => { let n = 0; S.forEach(({ h, end }, i) => { const a = end ? (i ? 1000 : 400) : 1900 + i * 130, p = ramp(t, a, a + 220); k.vis(h, p); if (!end && p > 0.5) n += 1; }); k.look = t < 1800 ? (t < 900 ? -130 : 130) : 130 * Math.sin((t - 1900) / 700); cap.set(t < 1800 ? 'Two are reserved: first and last' : n < 30 ? `${n} devices seated` : '32 − 2 = 30 usable', n < 30 ? 'plain' : 'ok'); }, 7400];
  },
  eggTray(k) {
    slab(k, { x: -176, y: -6, w: 296, h: 330, d: 24, tone: 'mute' }); const TAKEN = [0, 1, 2, 3, 15], E = Array.from({ length: 16 }, (_, i) => { const x = -284 + (i % 4) * 72, y = -126 + Math.floor(i / 4) * 80; k.el('ellipse', { cx: x, cy: y + 12, rx: 30, ry: 24, class: 'sc-hole' }, k.over); const g = k.group(x, y), shell = k.path('M0-30C20-30 27-2 27 8A27 24 0 0 1-27 8C-27-2-20-30 0-30Z', 'sc-paper', g.g); k.text(0, 9, `.${i}`, 'sc-t--head', g.g); const why = { 0: ['Network address', 'Names the subnet itself.'], 1: ['VPC router', 'The gateway that AWS runs for this subnet.'], 2: ['DNS', 'Kept by AWS for its DNS service.'], 3: ['Future use', 'AWS keeps this one for later.'], 15: ['Broadcast address', 'AWS does not support broadcast, but the address is still reserved.'] }[i] ?? ['Free address', 'You can give this one to a server.']; k.info(g, `.${i} · ${why[0]}`, why[1]); return { shell, bad: TAKEN.indexOf(i) }; }), c = k.card(172, -6, 312, 318, 'AWS keeps five'), L = ['.0   network', '.1   VPC router', '.2   DNS', '.3   future use', '.15  broadcast'].map((s, i) => k.text(-138, -90 + i * 36, s, 'sc-t--lg', c.g, 'start')), sum = k.text(0, 122, '', 'sc-t--xl', c.g), cap = k.cap(0, 206, '');
    return [8500, (t) => { E.forEach(({ shell, bad }) => { const cl = bad >= 0 && t > 900 + bad * 900 ? 'sc-fill--bad sc-edge' : 'sc-paper'; if (shell.getAttribute('class') !== cl) shell.setAttribute('class', cl); }); L.forEach((l, i) => k.vis(l, ramp(t, 900 + i * 900, 1200 + i * 900))); sum.set(typed('16 − 5 = 11', t, 5700, 60)); k.look = t < 900 ? -160 : t < 5400 ? (Math.floor((t - 900) / 450) % 4 < 2 ? -160 : 160) : 160; cap.set(t < 5600 ? 'A /28 subnet in AWS' : '11 addresses for you, not 14', t < 5600 ? 'plain' : 'ok'); }, 7600];
  },
  // ============================================================ 5.6 Subnets from a Prefix
  magnet(k) {
    slab(k, { x: -228, y: 40, w: 190, h: 66, d: 16, tone: 'blue', text: '192.168.10', cls: 'sc-t--xl' }); const B = Array.from({ length: 8 }, (_, i) => cell(k, 0, 0, 44, 66, 'sc-t--xl')), m = k.group(); k.path('M-52 30V-14A52 52 0 0 1 52-14V30H20V-12A20 20 0 0 0-20-12V30Z', 'sc-fill--bad sc-edge', m.g); k.path('M-52 30V10H-20V30ZM20 30V10H52V30Z', 'sc-steel sc-edge', m.g); k.info(m, 'Borrowing bits', 'Making the prefix longer. Each bit moves from the host part to the network part.'); B.forEach((c, i) => k.info(c, i < 2 ? 'Subnet bit (s)' : 'Host bit (h)', i < 2 ? 'Taken from the host part. It helps to number the subnets.' : 'Numbers the devices inside one subnet.')); const a = k.cap(-228, 116, '', 'blue'), b = k.cap(142, 116, '', 'amber'), pre = headline(k, -176), cap = k.cap(0, 196, '');
    return [8000, (t) => { const p = ramp(t, 1900, 3000), near = ramp(t, 500, 1700); m.move(lerp(3, -53, p), lerp(-190, -58, near) - ramp(t, 3300, 4100) * 130); k.vis(m, 1 - ramp(t, 3400, 4000)); B.forEach((c, i) => { const x = (i < 2 ? lerp(-20, -76, p) : -20) + i * 46; c.move(x, 40 - (i < 2 ? Math.sin(p * Math.PI) * 16 : 0)); c.set(i < 2 && p > 0.5 ? 's' : 'h', i < 2 && p > 0.5 ? 'blue' : 'amber'); }); const n = p > 0.5 ? 2 : 0; pre.set(n ? '/26' : '/24'); a.set(n ? '24 + 2 network bits' : '24 network bits'); b.set(`${8 - n} host bits`); k.look = t < 3400 ? 60 : -20; cap.set(t < 1900 ? 'Take two bits from the host part' : 'They now number the subnets', t < 1900 ? 'plain' : 'ok'); }, 6200];
  },
  binaryTree(k) {
    const R = [0, -148], M = [[-158, -40], [158, -40]], L = [[-248, 78], [-84, 78], [84, 78], [248, 78]]; const pipe = (a, b) => k.path(`M${a.join(' ')}L${b.join(' ')}`, 'sc-chute', k.under); M.forEach((m) => pipe(R, m)); L.forEach((l, i) => pipe(M[i >> 1], l)); [[-100, -112, '0'], [100, -112, '1'], [-230, 18, '0'], [-92, 18, '1'], [92, 18, '0'], [230, 18, '1']].forEach(([x, y, s]) => k.text(x, y, s, 'sc-t--xl')); [R, ...M].forEach(([x, y]) => k.el('circle', { cx: x, cy: y, r: 17, class: 'sc-steel sc-edge' }, k.under));
    const S = L.map(([x], i) => k.info(slab(k, { x, y: 124, w: 136, h: 62, d: 14, tone: ['blue', 'ok', 'violet', 'amber'][i], text: `.${i * 64}/26`, sub: i.toString(2).padStart(2, '0'), cls: 'sc-t--xl' }), `192.168.10.${i * 64}/26`, `Borrowed bits ${i.toString(2).padStart(2, '0')}. Addresses .${i * 64} to .${i * 64 + 63}.`)), ball = k.dot(14, 'sc-fill--req sc-edge'), RT = L.map((l, i) => k.route([R, M[i >> 1], l])), code = k.cap(0, -204, '', 'plain'), cap = k.cap(0, 206, '');
    return [9600, (t) => { const i = Math.min(3, Math.floor(t / 2200)), u = t - i * 2200, p = line01(u, 200, 1500), [x, y] = RT[i].at(p); ball.move(x, y); k.vis(ball, p > 0 && p < 1 ? 1 : 0); S.forEach((s, n) => k.vis(s, n < i || (n === i && u > 1450) ? 1 : 0.35)); code.set(`borrowed bits: ${i.toString(2).padStart(2, '0')}`); k.look = clamp(x, -140, 140); cap.set(t < 8200 ? 'Two bits, two choices each' : '2 × 2 = 4 subnets', t < 8200 ? 'plain' : 'ok'); }, 9000];
  },
  loaf(k) {
    k.rect(-336, 78, 672, 18, 'sc-gold', k.over, 6); const S = Array.from({ length: 8 }, () => { const g = k.group(); k.path('M-33 74V-58Q-40-92 0-94Q40-92 33-58V74Z', 'sc-fill--req sc-edge', g.g); k.path('M-23 64V-52Q-28-78 0-80Q28-78 23-52V64Z', 'sc-paper', g.g); return g; }), T = [1, 2, 4, 8].map((n) => Array.from({ length: n }, (_, i) => k.text(-270 + (i * 8 / n + 4 / n - 0.5) * 77, 128, n === 8 ? '32' : `${256 / n}${n < 4 ? ' addresses' : ''}`, 'sc-t--lg'))), head = headline(k, -150, 'sc-t--xl'), P = [['/24', 'One subnet, 254 devices'], ['/25', '2 subnets, 126 devices each'], ['/26', '4 subnets, 62 devices each'], ['/27', '8 subnets, 30 devices each']], cap = k.cap(0, 186, '');
    return [9600, (t) => { const i = Math.min(3, Math.floor(t / 2400)), p = ramp(t - i * 2400, 100, 800), at = (n, s) => (s - 3.5) * 66 + (Math.floor(s / (8 / n)) - (n - 1) / 2) * (n === 1 ? 0 : 80 / (n - 1) + 4), n = 2 ** i; S.forEach((g, s) => g.move(lerp(at(i ? n / 2 : 1, s), at(n, s), p), 4)); T.forEach((row, r) => row.forEach((x, j) => { const size = 8 / 2 ** r, mid = (at(2 ** r, j * size) + at(2 ** r, j * size + size - 1)) / 2; x.g.setAttribute('x', mid.toFixed(1)); k.vis(x, r === i ? p : 0); })); head.set(`192.168.10.0 cut into ${P[i][0]}`); cap.set(P[i][1], i ? 'ok' : 'plain'); k.look = lerp(-110, 110, line01(t, 2000, 8800)); }, 6800];
  },
  ...SECOND_HALF,
};

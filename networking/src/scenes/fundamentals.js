// Animations for Networking Fundamentals: one scene per part, each built for the idea it teaches.
// See kit.js for the drawing helpers. Times are milliseconds on the stage clock.
import { ramp, line01, during, lerp, clamp } from './kit.js';

const TAU = Math.PI * 2;
/** Repeat a 0..1 sweep of length `len` every `every` ms, starting at `from`. -1 while waiting. */
const beat = (t, from, len, every = len) => (t < from ? -1 : ((t - from) % every) / len);

export const SCENES = {
  // ============================================================ 1.0 Overview
  problem(k) {
    const gap = k.path('M-120 40H120', 'sc-dash');
    const q = k.cap(0, 8, 'No path between them', 'bad');
    const cable = k.cable(['laptop', 'server'], 'ok');
    const photo = k.photo(64, 46);
    const ok = k.badge(210, -92, 'check');
    const step = k.cap(0, -175, 'Goal: get this photo to the server');
    return [8000, (t) => {
      const link = ramp(t, 2600, 3600), go = ramp(t, 4100, 6100);
      k.vis(gap, 1 - link); k.vis(q, during(t, 500, 2600));
      cable.draw(link);
      photo.move(lerp(-210, 210, go), -75 - Math.sin(go * Math.PI) * 45 + Math.sin(t / 400) * 2);
      k.look = lerp(-210, 210, go);
      ok.pop(line01(t, 6200, 6700));
      step.set(t < 2600 ? 'Goal: get this photo to the server' : t < 4100 ? 'A network gives the devices a path' : t < 6200 ? 'The photo crosses the network' : 'Delivered', t < 6200 ? 'plain' : 'ok');
    }, 7200];
  },
  officeBuild(k) {
    const ends = ['laptop', 'server', 'printer', 'phone'];
    const lines = ends.map((id) => k.cable([id, 'switch'], id === 'phone' ? 'radio' : 'ok', id === 'phone' ? { dash: '2 11', width: 5 } : {}));
    const sparks = ends.map(() => k.dot(7, 'sc-fill--req sc-edge'));
    const count = k.cap(0, -205, '0 devices connected');
    return [9000, (t) => {
      let n = 0;
      lines.forEach((c, i) => {
        const a = 500 + i * 1500, p = ramp(t, a, a + 900);
        c.draw(p); if (p >= 1) n = i + 1;
        const s = p > 0 && p < 1 ? p : beat(t, 6600 + i * 150, 1100, 9000);
        const on = s > 0 && s < 1; k.vis(sparks[i], on ? 1 : 0);
        if (on) sparks[i].move(...c.at(s));
      });
      count.set(`${n} device${n === 1 ? '' : 's'} connected`, n === 4 ? 'ok' : 'plain');
    }, 6400];
  },
  wholeTrip(k) {
    const stops = ['laptop', 'switch', 'router', 'isp', 'internet', 'web'];
    k.cable(stops, 'plain'); const lit = k.cable(stops, 'req');
    const r = k.route(stops, 0), pk = k.packet('Request', 'req');
    const names = ['Your laptop', 'Office switch', 'Office router', 'Internet provider', 'Many networks', 'Web server'];
    const cap = k.cap(0, 0, names[0]);
    return [11000, (t) => {
      // stop briefly at every device so its job can be read
      const leg = Math.min(4.999, t / 1900), i = Math.floor(leg), f = ramp(leg - i, 0.3, 1);
      const p = t >= 9500 ? 1 : lerp(r.stop(i), r.stop(i + 1), f);
      lit.draw(p); pk.follow(r, Math.max(0.001, p), true);
      const at = t >= 9500 ? 5 : f > 0.6 ? i + 1 : i;
      cap.set(`Hop ${at}: ${names[at]}`, at === 5 ? 'ok' : 'plain');
    }, 9800];
  },

  // ============================================================ 1.1 What is a network
  plugIn(k) {
    const left = k.group(), right = k.group();
    for (const [s, dir] of [[left, 1], [right, -1]]) {
      k.path(`M${-240 * dir} 0H0`, 'sc-cable__out sc-w9', s.g); k.path(`M${-240 * dir} 0H0`, 'sc-cable__in sc-w5 sc-stroke--blue', s.g);
    }
    k.rect(-4, -13, 34, 26, 'sc-plug', left.g, 4); k.path('M30-7h8M30 0h8M30 7h8', 'sc-pins', left.g);
    k.rect(-36, -16, 40, 32, 'sc-socket', right.g, 4);
    const sparks = [0, 1, 2, 3, 4, 5].map((i) => k.path(`M0-20v-16`, 'sc-spark')); sparks.forEach((s, i) => s.setAttribute('transform', `translate(0 40) rotate(${i * 60 + 30})`));
    const status = k.cap(0, 100, 'Link down', 'bad');
    const pk = k.packet('Hello', 'req'), r = k.route([[-190, 40], [190, 40]]);
    const back = k.packet('Hi!', 'ok'), r2 = k.route([[190, 40], [-190, 40]]);
    return [9000, (t) => {
      const j = ramp(t, 700, 2100);
      left.move(lerp(-75, -14, j), 40); right.move(lerp(75, 22, j), 40);
      const s = line01(t, 2050, 2500); sparks.forEach((x) => { x.style.opacity = s > 0 && s < 1 ? 1 - s : 0; });
      status.set(t < 2100 ? 'Link down' : 'Link up', t < 2100 ? 'bad' : 'ok');
      pk.follow(r, line01(t, 3000, 5200)); back.follow(r2, line01(t, 5700, 7900));
    }, 4200];
  },
  radio(k) {
    const [rx, ry] = k.pos('router');
    const waves = [0, 1, 2, 3].map(() => k.ring(rx, ry - 20, 'blue', 0.62));
    const [px, py] = k.pos('phone');
    const own = [0, 1].map(() => k.ring(px, py - 20, 'req', 0.62));
    const pk = k.packet('Hello', 'req'), a = k.route(['phone', 'router']), b = k.route(['router', 'laptop']);
    k.cable(['router', 'laptop'], 'radio', { dash: '2 11' }); k.cable(['phone', 'router'], 'radio', { dash: '2 11' });
    const cap = k.cap(0, 195, 'The phone sends by radio');
    return [8000, (t) => {
      waves.forEach((w, i) => w.set(((t + i * 900) % 3600) / 3600, 250));
      own.forEach((w, i) => w.set(t < 2600 ? ((t + i * 650) % 1300) / 1300 : 0, 85));
      const p = line01(t, 700, 2900), q = line01(t, 3900, 6100);
      if (t < 3400) pk.follow(a, p); else pk.follow(b, q);
      cap.set(t < 2900 ? 'The phone sends by radio' : t < 3900 ? 'The Wi-Fi router receives it' : t < 6100 ? 'The router passes it on' : 'Delivered with no cable', t < 6100 ? 'plain' : 'ok');
    }, 1800];
  },
  sameRules(k) {
    const L = k.card(-165, -120, 230, 84, 'Laptop A speaks'), R = k.card(165, -120, 230, 84, 'Laptop B speaks');
    const lt = L.line(0, ''), rt = R.line(0, '');
    const cable = k.cable(['laptop', 'peer'], 'plain'), r = k.route(['laptop', 'peer']);
    const pk = k.packet('Hello', 'req'), no = k.badge(0, -120, 'cross', 'bad'), yes = k.badge(0, -120, 'check', 'ok');
    const cap = k.cap(0, 170, '');
    return [10000, (t) => {
      const good = t > 5000, u = t % 5000;
      lt.set('Ethernet + IP'); rt.set(good ? 'Ethernet + IP' : 'its own private rules');
      cable.tone(good ? 'ok' : 'bad');
      const p = line01(u, 600, 2700); pk.follow(r, p);
      pk.tone(good ? 'req' : p > 0.85 ? 'bad' : 'req');
      no.pop(good ? 0 : line01(u, 2700, 3200)); yes.pop(good ? line01(u, 2700, 3200) : 0);
      cap.set(good ? (u < 2700 ? 'Same rules on both sides' : 'Laptop B understands the message') : u < 2700 ? 'Connected, but different rules' : 'Laptop B cannot read the message', good ? 'ok' : 'bad');
    }, 8800];
  },

  // ============================================================ 1.2 Why networks exist
  sneakernet(k) {
    k.path('M-190 95Q0 150 190 95', 'sc-dash', k.under);
    const person = k.group();
    const legA = k.path('M0 0L-8 24', 'sc-limb', person.g), legB = k.path('M0 0L8 24', 'sc-limb', person.g);
    k.rect(-11, -34, 22, 38, 'sc-body sc-edge', person.g, 10); k.el('circle', { cy: -46, r: 11, class: 'sc-skin sc-edge' }, person.g);
    k.rect(12, -22, 26, 13, 'sc-usb sc-edge', person.g, 3); k.path('M38-19h7v7h-7z', 'sc-usb__tip sc-edge', person.g);
    k.info(person, 'Carrying files by hand', 'Without a network, people copied files to a disk or USB stick and walked it to the next computer.');
    const cable = k.cable(['laptop', 'peer'], 'ok'), pk = k.packet('photo.jpg', 'req'), r = k.route(['laptop', 'peer']);
    const clock = k.cap(0, -150, '0:00'), what = k.cap(0, -190, 'Without a network');
    return [11000, (t) => {
      const walk = line01(t, 400, 5600), net = t > 6200;
      const x = lerp(-150, 150, walk), y = 92 + Math.sin(walk * Math.PI) * 22;
      person.move(x, y); k.vis(person, net ? 0 : 1);
      const s = Math.sin(t / 110) * 9; legA.setAttribute('d', `M0 0L${s} 24`); legB.setAttribute('d', `M0 0L${-s} 24`);
      cable.draw(ramp(t, 6200, 7000)); pk.follow(r, line01(t, 7200, 8300));
      if (!net) k.look = x;
      const sec = Math.round(walk * 180);
      what.set(net ? 'With a network' : 'Without a network', net ? 'ok' : 'bad');
      clock.set(net ? (t < 8300 ? 'sending…' : 'under 1 second') : `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')} minutes`, net ? 'ok' : 'plain');
    }, 3200];
  },
  printQueue(k) {
    for (const id of ['laptop', 'peer']) k.cable([id, 'switch']); k.cable(['switch', 'printer']);
    const jobs = [['Asha', 'req', 'laptop', 300], ['Ravi', 'blue', 'peer', 1300]].map(([who, tone, from, at]) => ({ who, tone, at, r: k.route([from, 'switch', 'printer']), pk: k.packet(`${who}’s job`, tone) }));
    const q = k.card(205, -140, 220, 106, 'Print queue'), rows = [q.line(0, ''), q.line(1, '')];
    const [px, py] = k.pos('printer');
    const sheets = jobs.map(() => { const s = k.group(); k.rect(-19, -13, 38, 26, 'sc-paper', s.g, 2); k.path('M-13-5H13M-13 1H13M-13 7H4', 'sc-ink', s.g); return s; });
    return [10500, (t) => {
      jobs.forEach((j, i) => {
        j.pk.follow(j.r, line01(t, j.at, j.at + 2600));
        const inQ = t > j.at + 2600, start = 4300 + i * 2300, done = t > start + 1700;
        rows[i].set(!inQ ? '—' : done ? `${i + 1}. ${j.who}   printed ✓` : t > start ? `${i + 1}. ${j.who}   printing` : `${i + 1}. ${j.who}   waiting`);
        const p = ramp(t, start, start + 1700);
        sheets[i].move(px - 12 - p * 42, py + 8 + p * 26 + i * 9, 1, 0); k.vis(sheets[i], p > 0.05 ? 1 : 0);
      });
      if (t > 4000) k.look = px;
    }, 8400];
  },
  sharedFolder(k) {
    const ids = ['laptop', 'phone', 'peer'];
    const lines = ids.map((id) => k.cable(['server', id]));
    const f = k.group(0, -192); k.path('M-34-20h24l8 9h36v36h-68z', 'sc-folder', f.g); k.text(0, 14, 'photos', '', f.g);
    k.info(f, 'Shared folder', 'One copy lives on the server. Everyone with permission opens the same file, so nobody works on an old version.');
    const copies = ids.map(() => k.photo(38, 28)), oks = ids.map((id) => { const [x, y] = k.pos(id); return k.badge(x + 62, y - 58, 'check'); });
    const cap = k.cap(-215, -150, '1 file stored');
    return [7000, (t) => {
      const p = ramp(t, 1000, 3300);
      copies.forEach((c, i) => { c.move(...lines[i].at(p)); k.vis(c, during(t, 900, 3500)); oks[i].pop(line01(t, 3400 + i * 250, 3900 + i * 250)); });
      cap.set(t < 3500 ? '1 file stored' : '3 people reading', t < 3500 ? 'plain' : 'ok');
    }, 2500];
  },
  sharedUplink(k) {
    const src = [['laptop', 'req'], ['phone', 'blue'], ['peer', 'violet']];
    src.forEach(([id]) => k.cable([id, 'router'])); k.cable(['router', 'internet'], 'amber', { width: 15 });
    const dots = src.flatMap(([id, tone], i) => [0, 1, 2].map((n) => ({ r: k.route([id, 'router', 'internet']), d: k.dot(8, `sc-fill--${tone} sc-edge`), at: i * 340 + n * 1020 })));
    k.cap(115, -112, 'One shared connection', 'amber');
    k.cap(115, 128, 'Data from all three, mixed');
    return [3060, (t) => dots.forEach((d) => { const p = ((t + d.at) % 3060) / 3060; d.d.move(...d.r.at(p)); k.vis(d.d, Math.min(1, p * 12, (1 - p) * 12)); }), 900];
  },

  // ============================================================ 1.3 Nodes and links
  endNodes(k) {
    const ends = [['laptop', 'Laptop: creates the photo'], ['server', 'Server: stores the photo'], ['phone', 'Phone: opens the photo'], ['printer', 'Printer: prints the photo']];
    ends.forEach(([id]) => k.cable([id, 'switch']));
    const halo = k.el('ellipse', { rx: 92, ry: 58, class: 'sc-halo' }, k.under);
    const cap = k.cap(0, -210, '');
    return [10000, (t) => {
      const i = Math.floor(t / 2500), [x, y] = k.pos(ends[i][0]), prev = k.pos(ends[(i + 3) % 4][0]), p = ramp(t % 2500, 0, 500);
      const hx = lerp(prev[0], x, p), s = 1 + Math.sin(t / 260) * 0.05;
      halo.setAttribute('transform', `translate(${hx} ${lerp(prev[1], y, p)}) scale(${s})`); k.look = hx;
      cap.set(ends[i][1]);
    }, 1500];
  },
  macTable(k) {
    k.cable(['laptop', 'switch']); k.cable(['switch', 'server']);
    const card = k.card(0, 95, 430, 128, 'Switch table: which device is on which port');
    const rows = ['Port 1   02:00:5e:10:00:0a   laptop', 'Port 2   02:00:5e:10:00:14   server', 'Port 3   02:00:5e:10:00:1f   printer'];
    const hit = rows.map((r, i) => card.row(i)); rows.forEach((r, i) => card.line(i, r));
    k.info(card, 'MAC address table', 'The switch notes the source address of every frame it receives. It then knows which port leads to each device.');
    const pk = k.packet('to …00:14', 'req'), a = k.route(['laptop', 'switch']), b = k.route(['switch', 'server']);
    const cap = k.cap(0, 192, '');
    return [8500, (t) => {
      if (t < 3900) pk.follow(a, line01(t, 300, 2300), true); else pk.follow(b, line01(t, 5000, 7000), true);
      if (t >= 3900 && t < 5000) pk.move(...b.at(0));
      const scan = t < 2500 ? -1 : t < 3000 ? 0 : t < 7600 ? 1 : -1;
      hit.forEach((h, i) => k.vis(h, i === scan ? 1 : 0));
      cap.set(t < 2400 ? 'A frame arrives at the switch' : t < 5000 ? 'Look up the destination address' : 'Send it out of port 2 only', t < 5000 ? 'plain' : 'ok');
    }, 4200];
  },
  media(k) {
    const rows = [['Copper cable', 'electrical signals', 'up to 100 m', 'amber'], ['Fibre cable', 'pulses of light', 'many kilometres', 'blue'], ['Wi-Fi', 'radio waves', 'tens of metres', 'violet']];
    const parts = rows.map(([name, how, reach, tone], i) => {
      const y = -145 + i * 145;
      k.text(-315, y - 8, name, 'sc-t--lg', k.over, 'start'); k.text(-315, y + 14, how, 'sc-t--mute', k.over, 'start');
      k.text(315, y + 4, reach, '', k.over, 'end');
      if (i < 2) k.rect(-130, y - 27, 290, 54, `sc-tube sc-tube--${tone}`, k.over, 27);
      return { y, tone };
    });
    const copper = k.path('', 'sc-signal sc-stroke--amber');
    const fibre = k.path('M-120 -14L-60 14L0 -14L60 14L120 -14L150 0', 'sc-fibre');
    const light = [0, 1, 2].map(() => k.dot(9, 'sc-light'));
    const zig = k.route([[-120, -14], [-60, 14], [0, -14], [60, 14], [120, -14], [150, 0]]);
    const arcs = [0, 1, 2, 3, 4].map(() => k.path('', 'sc-signal sc-stroke--violet'));
    k.info(copper, 'Copper', 'Bits travel as changes in voltage on twisted pairs of wire.');
    return [3000, (t) => {
      let d = ''; const bits = [1, 0, 1, 1, 0, 0, 1, 0, 1, 0]; const off = (t / 3000) * bits.length;
      for (let i = 0; i <= 28; i++) { const x = -118 + i * 9.5, bit = bits[(i / 3 - off * 1 + 40 * bits.length | 0) % bits.length], y = parts[0].y + (bit ? -13 : 13); d += d ? `H${x}V${y}` : `M${x} ${y}`; }
      copper.setAttribute('d', d);
      light.forEach((l, i) => l.move(...zig.at((t / 3000 + i / 3) % 1)));
      arcs.forEach((a, i) => { const p = (t / 3000 + i / 5) % 1, x = -125 + p * 270, h = 10 + p * 30; a.setAttribute('d', `M${x} ${parts[2].y - h}Q${x + 16 + p * 10} ${parts[2].y} ${x} ${parts[2].y + h}`); a.style.opacity = Math.min(1, p * 6, (1 - p) * 4); });
    }, 1200];
  },

  // ============================================================ 1.4 Clients and servers
  listening(k) {
    k.cable(['laptop', 'server']);
    const [sx, sy] = k.pos('server');
    const waves = [0, 1].map(() => k.ring(sx, sy - 10, 'ok', 0.6));
    const card = k.card(125, -135, 400, 128, 'Programs listening on the server');
    const hits = [0, 1].map((i) => card.row(i)); card.line(0, 'Port 443    web server     waiting'); card.line(1, 'Port 22     remote login   waiting');
    const last = card.line(2, 'Port 8080   nothing here', 'sc-t--mute'); k.vis(last, 0.75);
    const a = k.route(['laptop', 'server']), b = k.route(['server', 'laptop']);
    const p1 = k.packet('to port 443', 'req'), p2 = k.packet('to port 8080', 'req'), no = k.packet('refused', 'bad'), yes = k.packet('connected', 'ok');
    const cap = k.cap(0, 200, '');
    return [13000, (t) => {
      waves.forEach((w, i) => w.set(((t + i * 900) % 1800) / 1800, 125));
      p1.follow(a, line01(t, 400, 2600)); yes.follow(b, line01(t, 3600, 5800));
      p2.follow(a, line01(t, 6900, 9100)); no.follow(b, line01(t, 9900, 12100));
      k.vis(hits[0], during(t, 2600, 5800)); k.vis(hits[1], 0);
      last.g.setAttribute('class', `sc-t ${t > 9100 ? 'sc-t--bad' : 'sc-t--mute'}`);
      cap.set(t < 2600 ? 'Ask for port 443' : t < 6700 ? 'A program is listening, so it answers' : t < 9100 ? 'Ask for port 8080' : 'Nothing is listening: connection refused', t < 2600 || (t > 6700 && t < 9100) ? 'plain' : t < 6700 ? 'ok' : 'bad');
    }, 3300];
  },
  askAnswer(k) {
    k.cable(['laptop', 'server']);
    const a = k.route(['laptop', 'server']), b = k.route(['server', 'laptop']);
    const ask = k.packet('GET photo.jpg', 'req'), ans = k.photo(54, 40);
    const [sx, sy] = k.pos('server');
    const gear = k.path(Array.from({ length: 16 }, (_, i) => { const r = i % 2 ? 13 : 19, g = (q) => `${(r * Math.cos(q)).toFixed(1)} ${(r * Math.sin(q)).toFixed(1)}`; return `${i ? 'L' : 'M'}${g((i * TAU) / 16 - 0.13)}L${g((i * TAU) / 16 + 0.13)}`; }).join('') + 'Z', 'sc-gear');
    const row = k.group().g, steps = ['1 Ask', '2 Work', '3 Answer'].map((s, i) => k.cap(-130 + i * 130, -185, s, 'plain', row));
    k.path('M-86-185H-48M44-185H72', 'sc-ink');
    const ok = k.badge(k.pos('laptop')[0] + 6, -80, 'check');
    return [9000, (t) => {
      ask.follow(a, line01(t, 400, 2700));
      gear.setAttribute('transform', `translate(${sx} ${sy - 105}) rotate(${t / 9})`); k.vis(gear, during(t, 2700, 4700));
      const p = line01(t, 4700, 7000), [x, y] = b.at(p); ans.move(x, y - 14); k.vis(ans, p > 0 && p < 1 ? 1 : 0); if (p > 0) k.look = x;
      ok.pop(line01(t, 7000, 7500));
      const now = t < 2700 ? 0 : t < 4700 ? 1 : 2; steps.forEach((s, i) => s.set(['1 Ask', '2 Work', '3 Answer'][i], i === now ? 'ok' : 'plain'));
    }, 5900];
  },
  manyClients(k) {
    const src = [['laptop', 'req'], ['phone', 'blue'], ['peer', 'violet']]; const cables = src.map(([id]) => k.cable([id, 'server']));
    const [sx, sy] = k.pos('server');
    const shelf = k.rect(sx - 52, sy - 138, 104, 34, 'sc-slot', k.over, 17); k.cap(sx, sy - 160, 'Waiting line');
    const dots = src.map(([, tone]) => k.dot(10, `sc-fill--${tone} sc-edge`));
    const done = k.cap(sx, sy + 118, 'Served: 0'); k.info({ g: shelf }, 'Request queue', 'Requests that arrive together wait here until the server is free. A long queue makes a service feel slow.');
    return [9000, (t) => {
      let served = 0;
      dots.forEach((d, i) => {
        const arrive = line01(t, 200, 1700), start = 2500 + i * 1500, back = line01(t, start + 700, start + 2200);
        if (arrive < 1) d.move(...cables[i].at(arrive));
        else if (t < start) { const place = i - clamp(Math.floor((t - 1000) / 1500), 0, 2); d.move(sx + 32 - Math.max(0, place) * 30, sy - 121); }
        else if (back <= 0) d.move(sx, sy - 45 + Math.sin(t / 60) * 3);
        else d.move(...cables[i].at(1 - back));
        if (back >= 1) served++;
        k.vis(d, 1);
      });
      done.set(`Served: ${served}`, served === 3 ? 'ok' : 'plain');
    }, 3300];
  },
  roleSwap(k) {
    k.cable(['laptop', 'web']); k.cable(['web', 'db']);
    const tags = ['laptop', 'web', 'db'].map((id) => { const [x, y] = k.pos(id); return k.cap(x, y - 108, 'client'); });
    const legs = [['laptop', 'web', 'Show my photos', 'req'], ['web', 'db', 'Find the photos', 'blue'], ['db', 'web', '12 rows', 'ok'], ['web', 'laptop', 'Web page', 'ok']].map(([a, b, label, tone]) => ({ r: k.route([a, b]), pk: k.packet(label, tone) }));
    const cap = k.cap(0, 165, '');
    const words = ['The web server answers the laptop', 'Now the web server asks the database', 'The database answers', 'The web server answers the laptop'];
    return [10400, (t) => {
      legs.forEach((l, i) => l.pk.follow(l.r, line01(t, 300 + i * 2500, 2500 + i * 2500)));
      const i = Math.min(3, Math.floor(t / 2500)), asking = i === 1 || i === 2;
      if (t % 2500 > 250) k.look = legs[i].r.at(clamp((t - 300 - i * 2500) / 2200))[0];
      tags[0].set('client', 'req'); tags[1].set(asking ? 'client' : 'server', asking ? 'req' : 'ok'); tags[2].set('server', 'ok');
      cap.set(words[i]);
    }, 3900];
  },

  // ============================================================ 1.5 Peer to peer
  swapFiles(k) {
    const up = k.cable(['laptop', 'peer'], 'req', { curve: -170 }), down = k.cable(['peer', 'laptop'], 'blue', { curve: -170 });
    const A = k.packet('notes.pdf', 'req'), B = k.packet('song.mp3', 'blue');
    for (const id of ['laptop', 'peer']) { const [x, y] = k.pos(id); k.cap(x, y - 112, 'client + server', 'violet'); }
    k.cap(0, 32, 'No central server');
    return [6500, (t) => { A.follow(up, line01(t, 500, 4300)); B.follow(down, line01(t, 1100, 4900)); }, 2100];
  },
  swarm(k) {
    const ids = ['a', 'b', 'c', 'd'], tones = ['req', 'blue', 'violet', 'ok'];
    [[0, 1], [2, 3], [0, 2], [1, 3], [0, 3], [1, 2]].forEach(([i, j]) => k.cable([ids[i], ids[j]], 'plain', { width: 3 }));
    // rounds of swaps: [from, to, piece, start]
    const moves = [[0, 1, 0, 800], [1, 0, 1, 800], [2, 3, 2, 800], [3, 2, 3, 800], [0, 2, 0, 3300], [2, 0, 2, 3300], [1, 3, 1, 3300], [3, 1, 3, 3300], [0, 3, 0, 5800], [3, 0, 3, 5800], [1, 2, 1, 5800], [2, 1, 2, 5800]];
    const cells = ids.map((id) => { const [x, y] = k.pos(id); return tones.map((tone, p) => { k.rect(x - 58 + p * 30, y - 104, 26, 18, 'sc-slot', k.over, 4); return k.rect(x - 58 + p * 30, y - 104, 26, 18, `sc-fill--${tone} sc-edge`, k.over, 4); }); });
    const chips = moves.map(([, , p]) => { const g = k.group(); k.rect(-13, -10, 26, 20, `sc-fill--${tones[p]} sc-edge`, g.g, 4); k.text(0, 5, String(p + 1), '', g.g); return g; });
    const cap = k.cap(0, 0, 'Each peer starts with one piece');
    return [10000, (t) => {
      cells.forEach((row, i) => row.forEach((c, p) => { const m = moves.find((x) => x[1] === i && x[2] === p); k.vis(c, i === p || (m && t > m[3] + 1700) ? 1 : 0); }));
      chips.forEach((g, i) => { const [a, b, , at] = moves[i], p = ramp(t, at, at + 1700), A = k.pos(ids[a]), B = k.pos(ids[b]); const n = a < b ? -9 : 9; g.move(lerp(A[0], B[0], p) + (Math.abs(A[0] - B[0]) < 9 ? n * 6.4 : 0), lerp(A[1], B[1], p) + n); k.vis(g, p > 0.24 && p < 0.76 ? 1 : 0); });
      cap.set(t < 800 ? 'Each peer starts with one piece' : t < 7500 ? 'Peers trade the pieces they miss' : 'Everyone has the whole file', t < 7500 ? 'plain' : 'ok');
    }, 4100];
  },
  peerLeaves(k) {
    const one = k.cable(['peer', 'laptop'], 'ok'), two = k.cable(['third', 'laptop'], 'plain');
    const cut = k.cut(...one.at(0.5));
    const bits = [0, 1, 2, 3, 4].map(() => k.dot(8, 'sc-fill--ok sc-edge'));
    const [lx, ly] = k.pos('laptop'); const m = k.meter(lx - 65, ly - 122, 130); const pct = k.cap(lx, ly - 154, '0%');
    const cap = k.cap(-60, 200, '');
    return [10000, (t) => {
      const off = t > 3200 && t < 9300, second = t > 5000;
      const v = t < 3200 ? line01(t, 300, 3200) * 0.45 : t < 5000 ? 0.45 : lerp(0.45, 1, line01(t, 5000, 8600));
      m.set(v); pct.set(v >= 1 ? 'Complete' : `${Math.round(v * 100)}%`, v >= 1 ? 'ok' : 'plain');
      k.node('peer').style.opacity = off ? 0.3 : 1; k.vis(cut, off ? 1 : 0); one.tone(off ? 'bad' : 'ok'); two.tone(second ? 'ok' : 'plain');
      const flow = !off ? one : second ? two : null;
      bits.forEach((b, i) => { const p = (t / 1500 + i / 5) % 1; if (flow) b.move(...flow.at(p)); k.vis(b, flow && v < 1 ? 1 : 0); });
      cap.set(t < 3200 ? 'Downloading from Ravi' : t < 5000 ? 'Ravi’s laptop goes offline' : v < 1 ? 'Meera has a copy, so it continues' : 'Finished from another peer', t < 3200 ? 'plain' : t < 5000 ? 'bad' : 'ok');
    }, 6600];
  },

  // ============================================================ 1.6 LAN, WAN, MAN, PAN
  pan(k) {
    const [x, y] = k.pos('phone');
    k.el('ellipse', { cx: x, cy: y, rx: 325, ry: 190, class: 'sc-zone sc-zone--violet' }, k.under);
    const rings = [0, 1, 2].map(() => k.ring(x, y - 10, 'violet', 0.58));
    const notes = [0, 1, 2].map((i) => { const g = k.group(); k.path('M0 0v-20l14-4v20', 'sc-note', g.g); k.el('circle', { cx: -4, cy: 1, r: 5, class: 'sc-note__h' }, g.g); k.el('circle', { cx: 10, cy: -3, r: 5, class: 'sc-note__h' }, g.g); return g; });
    const r = k.route(['phone', 'earbuds']), r2 = k.route(['watch', 'phone']); k.cable(['phone', 'earbuds'], 'radio', { dash: '2 11' }); k.cable(['watch', 'phone'], 'radio', { dash: '2 11' });
    const beatDot = k.packet('Files', 'blue');
    k.cap(0, -205, 'Around one person: about 10 metres', 'violet');
    return [6000, (t) => {
      rings.forEach((w, i) => w.set(((t + i * 1000) % 3000) / 3000, 260));
      notes.forEach((n, i) => { const p = ((t + i * 700) % 2100) / 2100, [nx, ny] = r.at(p); n.move(nx, ny - 16 - Math.sin(p * 9) * 8); k.vis(n, Math.min(1, p * 5, (1 - p) * 5)); });
      beatDot.follow(r2, line01(t, 2000, 4200));
    }, 3000];
  },
  lan(k) {
    k.path('M0-222L332-30L0 162L-332-30Z', 'sc-floor', k.under); k.path('M-332-30v26L0 188V162ZM332-30v26L0 188V162Z', 'sc-floor__side', k.under);
    k.path('M-166-126L166 66', 'sc-floor__wall', k.under);
    const ids = ['laptop', 'printer', 'server']; ids.forEach((id) => k.cable([id, 'switch'], 'ok'));
    const pk = k.packet('File', 'req'), r = k.route(['laptop', 'switch', 'server']), r2 = k.route(['server', 'switch', 'printer']), p2 = k.packet('Page', 'blue');
    k.cap(0, 215, 'One building, one owner', 'ok');
    return [7000, (t) => { pk.follow(r, line01(t, 300, 3000)); p2.follow(r2, line01(t, 3400, 6200)); }, 1200];
  },
  man(k) {
    const sky = [[-330, 60], [-290, 95], [-245, 70], [-200, 120], [-150, 85], [-105, 140], [-60, 100], [-15, 160], [35, 110], [80, 145], [130, 90], [175, 125], [225, 75], [270, 105]];
    sky.forEach(([x, h], i) => { k.rect(x, -40 - h, 40, h, 'sc-sky', k.under, 2); for (let w = 0; w < Math.floor(h / 26); w++) for (let c = 0; c < 2; c++) k.rect(x + 8 + c * 15, -30 - h + w * 24 + 4, 8, 10, `sc-sky__win${(i + w + c) % 3 ? '' : ' is-lit'}`, k.under, 1); });
    k.el('ellipse', { cx: 0, cy: 65, rx: 235, ry: 92, class: 'sc-ringroad' }, k.under); k.el('ellipse', { cx: 0, cy: 65, rx: 235, ry: 92, class: 'sc-ringroad__in' }, k.under);
    const dots = [0, 1, 2, 3, 4, 5].map((i) => k.dot(8, `${i % 2 ? 'sc-fill--blue' : 'sc-fill--req'} sc-edge`));
    k.cap(0, 219, 'Sites across one city, joined by a fibre ring', 'amber');
    return [9000, (t) => dots.forEach((d, i) => { const a = (i % 2 ? -1 : 1) * (t / 9000) * TAU + (i * TAU) / 6; d.move(Math.cos(a) * 235, 65 + Math.sin(a) * 92); }), 700];
  },
  wan(k) {
    const R = 150, cy = -10; k.el('circle', { cy, r: R, class: 'sc-globe' }, k.under);
    for (const y of [-90, -45, 0, 45, 90]) { const w = Math.sqrt(R * R - y * y); k.path(`M${-w} ${cy + y}A${w} ${w * 0.16} 0 0 0 ${w} ${cy + y}`, 'sc-globe__line', k.under); }
    const mer = [0, 1, 2, 3, 4, 5].map(() => k.path('', 'sc-globe__line', k.under));
    const arc = k.cable(['office', 'web'], 'req', { curve: -210 });
    const pk = k.packet('', 'req'); const cap = k.cap(0, 215, ''); k.cap(0, -210, '8,200 km of fibre: about 41 ms one way', 'blue');
    return [7000, (t) => {
      mer.forEach((m, i) => { const a = ((t / 9000 + i / 6) % 1) * Math.PI, w = Math.cos(a) * R; m.setAttribute('d', `M0 ${cy - R}A${Math.abs(w).toFixed(1)} ${R} 0 0 ${w > 0 ? 1 : 0} 0 ${cy + R}`); });
      const p = t < 3500 ? line01(t, 400, 3000) : 1 - line01(t, 3900, 6500); pk.follow(arc, p, false);
      const away = t < 3000 ? Math.round(p * 41) : t < 3900 ? 41 : 41 + Math.round((1 - p) * 41);
      cap.set(`Travel time so far: ${away} ms`, away >= 82 ? 'ok' : 'plain');
    }, 1700];
  },

  // ============================================================ 1.7 The internet
  tiers(k) {
    const homes = ['h1', 'h2', 'h3']; homes.forEach((h) => k.cable([h, 'isp'])); k.cable(['isp', 'internet'], 'amber', { width: 13 });
    const up = homes.map((h, i) => ({ r: k.route([h, 'isp', 'internet']), d: k.dot(8, `sc-fill--${['req', 'blue', 'violet'][i]} sc-edge`) }));
    k.cap(-215, -10, 'Your ISP', 'amber'); k.cap(-215, -150, 'Other networks', 'blue'); k.cap(215, 40, 'Last mile');
    const down = k.packet('', 'ok'), r = k.route(['internet', 'isp', 'h2']);
    return [7000, (t) => { up.forEach((u, i) => { const p = line01(t, 300 + i * 500, 3300 + i * 500); u.d.move(...u.r.at(p)); k.vis(u.d, p > 0 && p < 1 ? 1 : 0); }); down.follow(r, line01(t, 4500, 6700)); }, 1900];
  },
  netOfNets(k) {
    const nets = [['Your ISP', -150, -70, 'amber'], ['Network A', 10, -130, 'blue'], ['Network B', 0, 75, 'violet'], ['Hosting', 160, -10, 'ok']];
    const link = (i, j) => k.cable([[nets[i][1], nets[i][2]], [nets[j][1], nets[j][2]]], 'plain', { width: 7 });
    [[0, 1], [0, 2], [1, 3], [2, 3], [1, 2]].forEach(([i, j]) => link(i, j));
    k.cable(['laptop', nets[0].slice(1, 3)]); k.cable([nets[3].slice(1, 3), 'web']);
    const clouds = nets.map(([name, x, y, tone]) => { const g = k.group(x, y); k.path('M-52 24Q-78 18-66-4Q-62-24-40-22Q-30-46 0-42Q28-44 38-22Q64-24 66-2Q74 20 50 24Z', `sc-blob sc-blob--${tone}`, g.g); k.text(0, 5, name, '', g.g); k.info(g, name, 'An independent network with its own owner, equipment and rules. Networks agree to exchange traffic with each other.'); return g; });
    const stops = ['laptop', nets[0].slice(1, 3), nets[1].slice(1, 3), nets[3].slice(1, 3), 'web'], r = k.route(stops), pk = k.packet('', 'req'); const lit = k.cable(stops, 'req');
    const cap = k.cap(0, 190, '');
    return [9000, (t) => {
      const p = line01(t, 400, 7200); lit.draw(p); pk.follow(r, p, true);
      const n = [1, 2, 3].filter((i) => p >= r.stop(i) - 0.02).length;
      clouds.forEach((c, i) => c.move(nets[i][1], nets[i][2], [0, 1, 3].slice(0, n).at(-1) === i ? 1.08 : 1));
      cap.set(p >= 1 ? 'Three separate networks carried it' : `Networks crossed: ${n}`, p >= 1 ? 'ok' : 'plain');
    }, 4300];
  },
  reroute(k) {
    const top = ['laptop', 'r1', 'r2', 'server'], low = ['laptop', 'r3', 'r4', 'server'];
    const E = [['laptop', 'r1'], ['r1', 'r2'], ['r2', 'server'], ['laptop', 'r3'], ['r3', 'r4'], ['r4', 'server'], ['r1', 'r4']].map(([a, b]) => k.cable([a, b]));
    const cut = k.cut(...E[1].at(0.5)); const a = k.route(top), c = k.route(['laptop', 'r1', 'r4', 'server']);
    const packs = [0, 1, 2, 3].map(() => k.packet('', 'req')), cap = k.cap(0, 215, '');
    return [10000, (t) => {
      const broken = t > 3600; k.vis(cut, broken ? 1 : 0); E[1].tone(broken ? 'bad' : 'plain');
      packs.forEach((p, i) => { if (i < 2) { const f = line01(t, 200 + i * 900, 3000 + i * 900); p.follow(a, i === 1 && f > 0.42 && broken ? 0 : Math.min(f, 0.999)); if (i === 1 && broken) p.move(0, 0, 0); } else p.follow(c, line01(t, 5200 + (i - 2) * 900, 8200 + (i - 2) * 900)); });
      [E[0], E[6], E[5]].forEach((e) => e.tone(t > 5000 ? 'ok' : 'plain'));
      cap.set(t < 3600 ? 'Packets take the upper path' : t < 5000 ? 'That link fails' : 'Routers agree on another path', t < 3600 ? 'plain' : t < 5000 ? 'bad' : 'ok');
    }, 6900];
  },

  // ============================================================ 1.8 Bandwidth and throughput
  pipes(k) {
    const rows = [[-95, 14, '10 Mb/s link', 80, 1], [85, 62, '100 Mb/s link', 8, 7]];
    const made = rows.map(([y, h, name, secs, lanes]) => {
      k.text(-315, y - h / 2 - 18, name, 'sc-t--lg', k.over, 'start'); k.rect(-315, y - h / 2, 400, h, 'sc-tube sc-tube--blue', k.over, Math.min(12, h / 2));
      const dots = Array.from({ length: lanes * 5 }, (_, i) => ({ d: k.dot(4.500, 'sc-fill--req'), lane: i % lanes, at: Math.floor(i / lanes) / 5 + (i % lanes) * 0.07 }));
      const m = k.meter(115, y - 6, 200), time = k.text(215, y + 28, ''); return { y, h, secs, lanes, dots, m, time };
    });
    k.cap(0, -205, 'The same 100 MB file on two links');
    const note = k.cap(0, 190, '');
    return [10000, (t) => {
      const clock = Math.min(9, t / 1000); // seconds of the example
      made.forEach((r) => {
        r.dots.forEach((d) => { const p = (t / 2600 + d.at) % 1; d.d.move(-305 + p * 380, r.lanes === 1 ? r.y : r.y - r.h / 2 + 8 + (d.lane * (r.h - 16)) / (r.lanes - 1)); k.vis(d.d, clock >= r.secs ? 0 : 1); });
        r.m.set(clock / r.secs); r.time.set(clock >= r.secs ? `done in ${r.secs} s` : `${Math.floor((clock / r.secs) * 100)}% after ${Math.floor(clock)} s`);
      });
      note.set(clock >= 8 ? 'The slower link still needs 71 more seconds' : 'More bandwidth moves more bits each second', clock >= 8 ? 'ok' : 'plain');
    }, 5200];
  },
  speedometer(k) {
    const cx = 0, cy = 30, R = 135, ang = (v) => Math.PI * (1 - v);
    const arc = (a, b, cls) => { const p = (v) => `${cx + Math.cos(ang(v)) * R} ${cy - Math.sin(ang(v)) * R}`; k.path(`M${p(a)}A${R} ${R} 0 0 1 ${p(b)}`, cls); };
    arc(0, 1, 'sc-dial__edge'); arc(0, 0.75, 'sc-dial sc-stroke--ok'); arc(0.75, 1, 'sc-dial sc-stroke--amber');
    for (const v of [0, 25, 50, 75, 100]) { const a = ang(v / 100); k.text(cx + Math.cos(a) * (R + 34), cy - Math.sin(a) * (R + 26) + 5, String(v)); }
    const needle = k.path(`M0 9L${R - 26} 0L0-9Z`, 'sc-needle'); k.el('circle', { cx, cy, r: 13, class: 'sc-hub' }, k.over);
    const num = k.text(0, 78, '', 'sc-t--xl');
    const parts = [['delivered 75', 0.75, 'ok'], ['headers', 0.06, 'blue'], ['waiting and resends', 0.19, 'amber']]; let x = -300;
    const bars = parts.map(([name, w, tone]) => { const b = { x, w: w * 600, tone }; k.rect(x, 118, b.w, 28, 'sc-slot', k.over, 3); b.r = k.rect(x, 118, 0, 28, `sc-fill--${tone} sc-edge`, k.over, 3); b.name = name; x += b.w; return b; });
    k.text(-300, 172, 'your data: 75', '', k.over, 'start'); k.text(300, 172, 'the rest: 25', '', k.over, 'end'); k.text(0, 207, 'Headers, shared traffic and resends use the rest', 'sc-t--mute');
    return [8000, (t) => {
      const v = 0.75 * ramp(t, 400, 2600) + (t > 2600 ? Math.sin(t / 170) * 0.006 : 0);
      needle.setAttribute('transform', `translate(${cx} ${cy}) rotate(${-180 + v * 180})`); num.set(`${Math.round(v * 100)} of 100 Mb/s`);
      bars.forEach((b, i) => b.r.setAttribute('width', (b.w * ramp(t, 2800 + i * 900, 3700 + i * 900)).toFixed(1))); k.look = 0;
    }, 6500];
  },
  bottleneck(k) {
    k.path('M-315-52H-85L-55-13H55L85-52H315V52H85L55 13H-55L-85 52H-315Z', 'sc-tube sc-tube--blue');
    const queue = Array.from({ length: 24 }, (_, i) => ({ d: k.dot(7, 'sc-fill--req sc-edge'), i }));
    for (const [x, a, b] of [[-200, '1,000 Mb/s', 'office link'], [0, '100 Mb/s', 'slowest link'], [200, '1,000 Mb/s', 'server link']]) { k.text(x, -92, a, 'sc-t--lg'); k.text(x, -70, b, 'sc-t--mute'); }
    k.cap(-200, 88, 'Packets wait here', 'amber'); k.cap(200, 88, 'Mostly idle'); const cap = k.cap(0, 165, 'End to end you get 100 Mb/s', 'bad'); k.info(cap, 'Bottleneck', 'The slowest link on a path limits the whole path. Making the other links faster does not help.');
    return [6000, (t) => queue.forEach(({ d, i }) => {
      const p = ((t / 6000) + i / 24) % 1; let x, y; const lane = ((i * 7) % 5) - 2;
      if (p < 0.62) { const f = p / 0.62; x = -300 + 225 * (1 - (1 - f) ** 1.9); y = lane * 17 * (1 - f ** 7); }
      else if (p < 0.8) { x = lerp(-75, 70, (p - 0.62) / 0.18); y = 0; } else { const f = (p - 0.8) / 0.2; x = lerp(70, 305, f); y = lane * 14 * Math.min(1, f * 3); }
      d.move(x, y); k.vis(d, Math.min(1, p * 14, (1 - p) * 14));
    }), 0];
  },
  bitsBytes(k) {
    const bits = '01001000'.split('').map((b, i) => { const g = k.group(); k.rect(-21, -24, 42, 48, `${b === '1' ? 'sc-fill--ok' : 'sc-paper'} sc-edge`, g.g, 6); k.text(0, 7, b, 'sc-t--lg', g.g); return { g, i }; });
    const box = k.rect(-182, -165, 364, 76, 'sc-byte', k.over, 12), name = k.cap(0, -195, '8 separate bits');
    const card = k.card(0, 85, 450, 160, 'Read a speed test and a download the same way'); const l = [card.line(0, 'Speed test:     100 Mb/s   (megabits)'), card.line(1, 'Divide by 8:    100 ÷ 8'), card.line(2, 'Download shows: 12.5 MB/s  (megabytes)', 'sc-t--good'), card.line(3, 'Both numbers describe the same speed.', 'sc-t--mute')];
    return [8500, (t) => {
      const j = ramp(t, 700, 2100); bits.forEach(({ g, i }) => g.move(lerp(-294 + i * 84, -154 + i * 44, j), -127)); k.vis(box, ramp(t, 1900, 2400)); k.look = 0; name.set(j < 1 ? '8 separate bits' : '1 byte: the letter H', j < 1 ? 'plain' : 'ok');
      l.forEach((x, i) => k.vis(x, ramp(t, 2700 + i * 1000, 3200 + i * 1000)));
    }, 7600];
  },

  // ============================================================ 1.9 Latency and jitter
  stopwatch(k) {
    k.cable(['laptop', 'server']); const [cx, cy] = [0, -95]; const g = k.group(cx, cy);
    k.rect(-8, -88, 16, 16, 'sc-steel sc-edge', g.g, 3); k.el('circle', { r: 72, class: 'sc-watch' }, g.g);
    for (let i = 0; i < 12; i++) k.path('M0-62v8', 'sc-ink', g.g).setAttribute('transform', `rotate(${i * 30})`);
    const slice = k.path('', 'sc-watch__slice', g.g), hand = k.path('M0 10V-50', 'sc-watch__hand', g.g); k.el('circle', { r: 6, class: 'sc-hub' }, g.g); const num = k.cap(130, -95, '0.0 ms');
    k.info(g, 'Round-trip time', 'The stopwatch starts when the probe leaves and stops when the reply is back. That is what ping reports.');
    const out = k.packet('ping', 'req'), back = k.packet('reply', 'ok'), a = k.route(['laptop', 'server']), b = k.route(['server', 'laptop']), cap = k.cap(0, 175, '');
    return [8500, (t) => {
      const p = line01(t, 500, 3200), q = line01(t, 3400, 6100), v = (p + q) / 2 * 18.2; out.follow(a, p); back.follow(b, q);
      const an = (v / 24) * TAU; hand.setAttribute('transform', `rotate(${(an * 360) / TAU})`); slice.setAttribute('d', `M0 0V-50A50 50 0 ${an > Math.PI ? 1 : 0} 1 ${Math.sin(an) * 50} ${-Math.cos(an) * 50}Z`); num.set(`${v.toFixed(1)} ms`);
      cap.set(q >= 1 ? 'Round-trip time: 18.2 ms' : p < 1 ? 'The probe travels out' : 'The reply travels back', q >= 1 ? 'ok' : 'plain');
    }, 5000];
  },
  delayParts(k) {
    k.cable(['r1', 'r2']); const [ax, ay] = k.pos('r1');
    const slot = k.rect(-108, ay - 118, 116, 34, 'sc-slot', k.over, 17); k.cap(-50, ay - 142, 'Waiting line'); const wait = [0, 1].map(() => k.dot(10, 'sc-fill--mute sc-edge')), mine = k.dot(10, 'sc-fill--req sc-edge');
    k.info({ g: slot }, 'Output queue', 'Packets wait here while the link is busy sending earlier packets.');
    const names = [['Processing', 'read the address', 'blue', 0.12], ['Queueing', 'wait for a turn', 'amber', 0.3], ['Transmission', 'push bits onto the link', 'violet', 0.18], ['Propagation', 'signal crosses the distance', 'ok', 0.4]];
    let x = -300; const bars = names.map(([, , tone, w]) => { k.rect(x, 158, w * 600, 24, 'sc-slot', k.over, 3); const b = { x, w: w * 600, r: k.rect(x, 158, 0, 24, `sc-fill--${tone} sc-edge`, k.over, 3) }; x += b.w; return b; });
    const cap = k.cap(0, 128, ''); k.text(0, 208, 'Total delay on one link', 'sc-t--mute'); const stretch = k.path('', 'sc-bits');
    return [10000, (t) => {
      const s = [0, 1800, 4300, 6100, 8800], i = t < s[1] ? 0 : t < s[2] ? 1 : t < s[3] ? 2 : 3; const f = (n) => line01(t, s[n], s[n + 1]);
      bars.forEach((b, n) => b.r.setAttribute('width', (b.w * f(n)).toFixed(1))); cap.set(`${names[i][0]}: ${names[i][1]}`);
      wait.forEach((w, n) => { const go = line01(t, 1900 + n * 900, 2900 + n * 900); if (go > 0) w.move(lerp(ax + 40, 300, go), ay); else w.move(-12 - n * 28, ay - 101); k.vis(w, go > 0.6 ? 0 : 1); });
      if (i === 0) mine.move(ax, ay - 40 - Math.sin(f(0) * Math.PI) * 14); else if (i === 1) mine.move(-68 + clamp(Math.floor((t - 1900) / 900), 0, 2) * 28, ay - 101); k.vis(mine, i < 2 ? 1 : 0);
      const from = i === 3 ? lerp(-110, 95, f(3)) : -110, to = i === 2 ? lerp(-110, -20, f(2)) : lerp(-20, 185, f(3)); stretch.setAttribute('d', `M${from} ${ay}H${to}`); k.vis(stretch, i > 1 && t < 8800 ? 1 : 0); k.look = i < 2 ? -80 : from;
    }, 7500];
  },
  jitter(k) {
    const ms = [18.2, 24.8, 19.1, 31.5], base = 110, scale = 6.6; k.path(`M-280 ${base}H280`, 'sc-ink'); k.text(-280, -190, 'Round-trip time of four pings', 'sc-t--head', k.over, 'start');
    const bars = ms.map((v, i) => { const x = -210 + i * 140; const r = k.rect(x - 34, base, 68, 0, `sc-fill--${v > 25 ? 'amber' : 'blue'} sc-edge`, k.over, 4); return { v, x, r, t: k.text(x, base - v * scale - 12, '', 'sc-t--lg'), n: k.text(x, base + 26, `ping ${i + 1}`, 'sc-t--mute') }; });
    const avg = k.path(`M-280 ${base - 23.4 * scale}H280`, 'sc-dash'), diffs = [6.6, 5.7, 12.4].map((d, i) => k.cap(-140 + i * 140, base - 40, String(d), 'violet')), cap = k.cap(0, 185, '');
    return [9000, (t) => {
      bars.forEach((b, i) => { const p = ramp(t, 400 + i * 800, 1100 + i * 800), h = b.v * scale * p; b.r.setAttribute('height', h.toFixed(1)); b.r.setAttribute('y', (base - h).toFixed(1)); b.t.set(p >= 1 ? String(b.v) : ''); });
      k.vis(avg, ramp(t, 3900, 4400)); diffs.forEach((d, i) => k.vis(d, ramp(t, 4600 + i * 600, 5000 + i * 600)));
      cap.set(t < 3900 ? 'Milliseconds, one bar per ping' : t < 6500 ? 'Average latency: 23.4 ms' : 'Average change between pings: 8.2 ms of jitter', t < 6500 ? 'plain' : 'violet');
    }, 7800];
  },
  satellite(k) {
    const sat = [0, -175]; const g = k.group(...sat); k.rect(-64, -13, 44, 26, 'sc-panelblue sc-edge', g.g, 2); k.rect(20, -13, 44, 26, 'sc-panelblue sc-edge', g.g, 2); k.path('M-20 0H20M-50-13v26M-36-13v26M34-13v26M48-13v26', 'sc-ink', g.g); k.rect(-17, -19, 34, 38, 'sc-steel sc-edge', g.g, 5);
    k.info(g, 'Satellite in high orbit', 'A geostationary satellite sits 35,786 km above the equator. The signal must climb up and come back down.');
    const up = k.cable(['laptop', sat, 'server'], 'radio', { dash: '2 11' }), fib = k.cable(['laptop', 'server'], 'ok');
    const a = k.route(['laptop', sat, 'server']), slow = k.dot(11, 'sc-fill--req sc-edge'), fast = k.dot(11, 'sc-fill--ok sc-edge');
    const c1 = k.cap(-215, -120, ''), c2 = k.cap(0, 188, '');
    return [9000, (t) => {
      const tri = (x) => (x % 2 < 1 ? x % 2 : 2 - (x % 2)); // out and back
      const s = Math.min(2, t / 3600), n = t / 260; slow.move(...a.at(tri(Math.min(1.9999, s)))); fast.move(...fib.at(tri(n)));
      c1.set(s >= 2 ? 'Satellite: 600 ms' : `Satellite: ${Math.round(s * 300)} ms`, s >= 2 ? 'bad' : 'req'); c2.set(`Fibre: 20 ms per trip, ${Math.min(30, Math.floor(n / 2 * (30 / 13.846)))} trips done`, 'ok'); k.vis(up, 1); k.look = 0;
    }, 5200];
  },

  // ============================================================ 1.10 Packets
  slice(k) {
    const W = 260, H = 180, tiles = [0, 1, 2, 3].map((i) => { const g = k.group(); const id = `slice-${i}`; const clip = k.el('clipPath', { id }, g.g); k.el('rect', { x: -W / 4, y: -H / 4, width: W / 2, height: H / 2 }, clip); const inner = k.el('g', { 'clip-path': `url(#${id})` }, g.g); k.photo(W, H, inner).move(i % 2 ? -W / 4 : W / 4, i > 1 ? -H / 4 : H / 4); k.rect(-W / 4, -H / 4, W / 2, H / 2, 'sc-photo__edge', g.g, 2); return g; });
    const heads = tiles.map((_, i) => { const g = k.group(); k.rect(-65, -14, 130, 28, 'sc-fill--req sc-edge', g.g, 4); k.text(0, 5, `Piece ${i + 1} of 4`, '', g.g); return g; });
    const knife = k.path('M0-125V125M-165 0H165', 'sc-knife'), cap = k.cap(0, 200, '');
    return [9000, (t) => {
      const s = ramp(t, 1700, 2900), l = ramp(t, 3000, 4600), h = ramp(t, 4700, 5600);
      tiles.forEach((g, i) => { const x0 = (i % 2 ? 1 : -1) * W / 4, y0 = (i > 1 ? 1 : -1) * H / 4; g.move(lerp(x0 * (1 + s * 0.35), -240 + i * 160, l), lerp(y0 * (1 + s * 0.35), 30, l)); heads[i].move(-240 + i * 160, lerp(-190, -30, h)); k.vis(heads[i], h); });
      k.vis(knife, during(t, 1000, 2300)); cap.set(t < 1700 ? 'One photo: 5,840 bytes' : t < 4700 ? 'Cut into 4 pieces of 1,460 bytes' : 'Each piece gets a header, like a label', t < 4700 ? 'plain' : 'ok');
    }, 6800];
  },
  headerView(k) {
    const f = [['Ethernet', '14 bytes', 'violet', 104], ['IP', '20 bytes', 'blue', 104], ['TCP', '20 bytes', 'amber', 104], ['Data', 'up to 1,460 bytes', 'ok', 214], ['Check', '4 bytes', 'violet', 84]];
    const why = [['Ethernet header', 'MAC addresses for the next link'], ['IP header', 'From 192.168.1.10 to 192.168.1.20'], ['TCP header', 'Port numbers and piece number'], ['Payload', 'Part 2 of the photo'], ['Frame check', 'Finds damaged frames']];
    let x = -305; const boxes = f.map(([name, size, tone, w]) => { const b = { x: x + w / 2, w }; x += w; b.g = k.group(b.x, -70); b.r = k.rect(-w / 2, -36, w, 72, `sc-fill--${tone} sc-edge`, b.g.g, 5); k.text(0, -3, name, 'sc-t--lg', b.g.g); k.text(0, 19, size, 'sc-t--sm', b.g.g); return b; });
    boxes.forEach((b, i) => k.info(b.g, ...why[i])); const card = k.card(0, 95, 420, 92, ' '); const head = k.text(-196, 70, '', 'sc-t--head', k.over, 'start'), body = card.line(0, '');
    const mtu = k.path('M-201-128v-14H221v14', 'sc-ink'), mt = k.cap(10, -160, 'MTU: at most 1,500 bytes', 'plain');
    return [11500, (t) => {
      boxes.forEach((b, i) => { const p = ramp(t, i * 260, 700 + i * 260); const on = Math.floor((t - 2200) / 1800) === i; b.g.move(b.x, lerp(-260, -70, p) - (on ? 7 : 0)); k.vis(b.g, p); b.r.classList.toggle('is-on', on); if (on) k.look = b.x; });
      const i = clamp(Math.floor((t - 2200) / 1800), 0, 4); head.set(why[i][0]); body.set(why[i][1]); k.vis(mtu, ramp(t, 1800, 2200)); k.vis(mt, ramp(t, 1800, 2200));
    }, 4800];
  },
  reorder(k) {
    k.cable(['laptop', 'server']); const order = [3, 1, 2, 4], tones = { 1: 'req', 2: 'blue', 3: 'violet', 4: 'ok' }; const r = k.route(['laptop', 'server']);
    [0, 1, 2, 3].forEach((i) => { k.rect(-108 + i * 56, 98, 48, 44, 'sc-slot', k.over, 6); k.text(-84 + i * 56, 162, String(i + 1), 'sc-t--mute'); }); const cap = k.cap(0, 205, '');
    const chips = order.map((n) => { const g = k.group(); k.rect(-22, -20, 44, 40, `sc-fill--${tones[n]} sc-edge`, g.g, 6); k.text(0, 6, String(n), 'sc-t--lg', g.g); return { g, n }; });
    const photo = k.photo(120, 84); photo.move(0, -160); const [sx, sy] = k.pos('server');
    return [10000, (t) => {
      chips.forEach(({ g, n }, i) => { const p = line01(t, 300 + i * 900, 2600 + i * 900), d = ramp(t, 2600 + i * 900, 3400 + i * 900), [x, y] = r.at(p); g.move(lerp(x, -84 + (n - 1) * 56, d), lerp(y - 8, 120, d)); k.vis(g, p > 0 ? 1 : 0); });
      const done = ramp(t, 6500, 7200); k.vis(photo, done); if (t > 3300) k.look = 0;
      cap.set(t < 2600 ? 'Pieces travel on their own' : t < 6200 ? 'They arrive as 3, 1, 2, 4' : 'TCP puts them in order: photo rebuilt', t < 6200 ? 'plain' : 'ok');
    }, 4700];
  },
  retransmit(k) {
    k.cable(['laptop', 'server']); const r = k.route(['laptop', 'server']), b = k.route(['server', 'laptop']); const ps = [1, 2, 3, 4].map((n) => k.packet(String(n), n === 3 ? 'violet' : 'req')), again = k.packet('3 again', 'violet');
    const a1 = k.packet('Still need 3', 'blue'), a2 = k.packet('Got all 4', 'ok'), boom = k.badge(0, 40, 'cross', 'bad');
    const got = [0, 1, 2, 3].map((i) => { k.rect(148 + i * 42, -122, 36, 30, 'sc-slot', k.over, 5); const g = k.group(166 + i * 42, -107); k.rect(-18, -15, 36, 30, `${i === 2 ? 'sc-fill--violet' : 'sc-fill--req'} sc-edge`, g.g, 5); k.text(0, 5, String(i + 1), '', g.g); return g; }); k.text(230, -136, 'Received', 'sc-t--mute'); const cap = k.cap(0, 185, '');
    return [13500, (t) => {
      ps.forEach((p, i) => { const f = line01(t, 200 + i * 800, 2400 + i * 800); p.follow(r, i === 2 && f > 0.5 ? 1 : f); k.vis(got[i], (i === 2 ? t > 9900 : t > 2400 + i * 800) ? 1 : 0); });
      boom.pop(t > 2900 && t < 4600 ? line01(t, 2900, 3300) : 0); a1.follow(b, line01(t, 5100, 7100)); again.follow(r, line01(t, 7700, 9900)); a2.follow(b, line01(t, 10400, 12400));
      cap.set(t < 2900 ? 'Four pieces are sent' : t < 5100 ? 'Piece 3 is lost on the way' : t < 7600 ? 'The server says what is missing' : t < 9900 ? 'Only piece 3 is sent again' : 'Nothing is missing now', t < 2900 ? 'plain' : t < 5100 ? 'bad' : t < 9900 ? 'violet' : 'ok');
    }, 6100];
  },

  // ============================================================ 1.11 Switching
  circuit(k) {
    const stops = ['phone', 's1', 's2', 'phone2']; const c = k.cable(stops, 'violet', { width: 20 }); const r = k.route(stops);
    const talk = Array.from({ length: 12 }, () => k.dot(7, 'sc-fill--req sc-edge')); const cap = k.cap(0, 130, ''), hold = k.cap(0, -115, 'Path reserved for this call', 'violet'), busy = k.cap(0, 185, 'A second caller hears a busy tone', 'bad');
    return [10000, (t) => {
      c.draw(ramp(t, 200, 1800)); k.vis(hold, ramp(t, 1700, 2100)); const speaking = (x) => x > 0 && (x % 4000) < 2000;
      talk.forEach((d, i) => { const p = (t / 2400 + i / 12) % 1, born = t - p * 2400; d.move(...r.at(p)); k.vis(d, born > 2000 && speaking(born - 2000) ? 1 : 0); });
      const on = t > 2000 && speaking(t - 2000); cap.set(t < 2000 ? 'Setting up the call' : on ? 'Someone speaks: the path is used' : 'Silence: the path is still reserved', t < 2000 ? 'plain' : on ? 'ok' : 'amber'); k.vis(busy, during(t, 6800, 9800));
    }, 8000];
  },
  slots(k) {
    const own = [['req', [1, 0, 0, 1, 0, 0, 0, 1]], ['blue', [0, 1, 0, 0, 0, 1, 0, 0]], ['violet', [1, 0, 0, 0, 1, 0, 0, 0]]]; const N = 24, W = 52;
    const belt = (y, title) => { k.text(-315, y - 44, title, 'sc-t--lg', k.over, 'start'); k.rect(-320, y - 27, 640, 54, 'sc-belt', k.over, 10); const id = `belt${y < 0 ? 'a' : 'b'}`; const clip = k.el('clipPath', { id }, k.over); k.el('rect', { x: -316, y: y - 25, width: 632, height: 50, rx: 8 }, clip); return k.el('g', { 'clip-path': `url(#${id})` }, k.over); };
    const A = belt(-95, 'Circuit: everyone owns fixed turns'), B = belt(75, 'Packets: whoever has data goes next');
    const cells = Array.from({ length: N }, (_, i) => { const [tone, on] = own[i % 3], full = on[Math.floor(i / 3) % 8]; const g = k.group(0, 0, A); k.rect(-22, -18, 44, 36, full ? `sc-fill--${tone} sc-edge` : 'sc-empty', g.g, 5); return { g, i }; });
    const flow = ['req', 'violet', 'blue', 'req', 'violet', 'blue', 'req', 'req'], cells2 = Array.from({ length: N }, (_, i) => { const g = k.group(0, 0, B); k.rect(-22, -18, 44, 36, `sc-fill--${flow[i % 8]} sc-edge`, g.g, 5); return { g, i }; });
    k.text(0, -44, 'Most turns are empty and wasted', 'sc-t--mute'); k.text(0, 128, 'The same link carries about 3 times more here', 'sc-t--mute');
    const lg = [['Asha', 'req'], ['Ravi', 'blue'], ['Meera', 'violet']]; lg.forEach(([n, tone], i) => { k.rect(-150 + i * 110, 176, 20, 20, `sc-fill--${tone} sc-edge`, k.over, 4); k.text(-122 + i * 110, 191, n, '', k.over, 'start'); });
    return [N * 500, (t) => { const off = (t / 500) * W; for (const { g, i } of cells) g.move(((i * W + off) % (N * W)) - 380, -95); for (const { g, i } of cells2) g.move(((i * W + off) % (N * W)) - 380, 75); }, 1000];
  },
  twoPaths(k) {
    const up = ['laptop', 'r1', 'server'], low = ['laptop', 'r2', 'server']; k.cable(up, 'ok'); k.cable(low, 'amber'); const a = k.route(up), b = k.route(low); const [, y1] = k.pos('r1'), [, y2] = k.pos('r2');
    k.cap(-150, y1 - 25, 'faster path', 'ok'); k.cap(-150, y2 + 38, 'busier path', 'amber'); const ps = [[1, a, 300, 2600], [2, b, 800, 5200], [3, a, 1500, 3800], [4, a, 2600, 4900]].map(([n, r, s, e]) => ({ n, r, s, e, p: k.packet(String(n), r === a ? 'req' : 'blue') }));
    const cap = k.cap(0, 0, 'Sent: 1, 2, 3, 4');
    return [8000, (t) => { ps.forEach(({ r, s, e, p }) => p.follow(r, line01(t, s, e))); const got = ps.filter((x) => t >= x.e).sort((x, y) => x.e - y.e).map((x) => x.n); cap.set(got.length ? `Arrived: ${got.join(', ')}` : 'Sent: 1, 2, 3, 4', got.length === 4 ? 'ok' : 'plain'); }, 3000];
  },

  // ============================================================ 1.12 Topologies
  bus(k) {
    const ids = ['a', 'b', 'c', 'd'], X = ids.map((id) => k.pos(id)[0]); k.cable([[-300, 0], [300, 0]], 'amber', { width: 12 }); ids.forEach((id, i) => k.cable([id, [X[i], 0]], 'plain', { width: 4 }));
    for (const x of [-300, 300]) k.rect(x - 9, -20, 18, 40, 'sc-steel sc-edge', k.over, 4); const L = k.dot(12, 'sc-fill--req sc-edge'), R = k.dot(12, 'sc-fill--req sc-edge'), cut = k.cut(75, 0), cap = k.cap(0, 215, '');
    return [10000, (t) => {
      const broken = t > 5000, u = t % 2500, from = X[1]; const p = u / 1900; k.vis(cut, broken ? 1 : 0);
      if (!broken) { L.move(Math.max(-290, from - p * 340), 0); R.move(Math.min(290, from + p * 420), 0); k.vis(L, from - p * 340 > -290 ? 1 : 0); k.vis(R, p <= 1 && from + p * 420 < 290 ? 1 : 0); }
      else { const x = from + p * 420, back = x > 60; R.move(back ? 60 - (x - 60) : x, 0); k.vis(R, p <= 1 ? 1 : 0); L.move(Math.max(-290, from - p * 340), 0); k.vis(L, from - p * 340 > -290 ? 1 : 0); }
      ids.forEach((id) => { k.node(id).style.opacity = broken ? 0.35 : 1; }); k.look = 0; cap.set(broken ? 'One break: signals bounce back, everyone is down' : 'Every device hears every signal', broken ? 'bad' : 'plain');
    }, 1300];
  },
  star(k) {
    const ids = ['a', 'b', 'c', 'd'], lines = ids.map((id) => k.cable([id, 'hub'], 'ok')); const cut = k.cut(...lines[3].at(0.45)); const r = k.route(['a', 'hub', 'b']), r2 = k.route(['c', 'hub', 'b']), p = k.packet('', 'req'), q = k.packet('', 'blue'), cap = k.cap(0, 212, '');
    return [9000, (t) => { const broken = t > 4000; k.vis(cut, broken ? 1 : 0); lines[3].tone(broken ? 'bad' : 'ok'); k.node('d').style.opacity = broken ? 0.35 : 1; p.follow(r, line01(t, 300, 3200)); q.follow(r2, line01(t, 5000, 8000)); cap.set(broken ? 'One cable breaks: only that device is offline' : 'Every device has its own cable to the switch', broken ? 'ok' : 'plain'); }, 6500];
  },
  ring(k) {
    const ids = ['a', 'b', 'c', 'd'], loop = [...ids, 'a'], C = ids.map((id, i) => k.cable([id, ids[(i + 1) % 4]], 'blue', { width: 8 })); const cut = k.cut(...C[1].at(0.5)), tok = k.packet('', 'req'), r = k.route(loop), back = k.route(['b', 'a', 'd', 'c']), cap = k.cap(0, 0, '');
    return [11000, (t) => { const broken = t > 5200; k.vis(cut, broken ? 1 : 0); C[1].tone(broken ? 'bad' : 'blue'); if (!broken) tok.follow(r, Math.min(0.999, line01(t, 200, 5000)) || 0.001, true); else { tok.follow(back, line01(t, 6200, 10200) || 0.001, true); } cap.set(broken ? 'Broken link: turn around' : 'Data moves around the loop', broken ? 'ok' : 'plain'); }, 8200];
  },
  mesh(k) {
    const ids = ['a', 'b', 'c', 'd'], C = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3]].map(([i, j]) => k.cable([ids[i], ids[j]], 'plain')); const cut = k.cut(...C[0].at(0.5)), direct = k.route(['a', 'b']), way = k.route(['a', 'd', 'b']), p = k.packet('', 'req'), q = k.packet('', 'req'), cap = k.cap(0, 212, '');
    return [9500, (t) => { const n = Math.min(6, Math.floor(t / 300) + 1); C.forEach((c, i) => c.draw(i < n ? ramp(t, i * 300, i * 300 + 300) : 0)); const broken = t > 4600; k.vis(cut, broken ? 1 : 0); C[0].tone(broken ? 'bad' : 'plain'); C[3].tone(broken ? 'ok' : 'plain'); C[5].tone(broken ? 'ok' : 'plain'); p.follow(direct, line01(t, 2300, 4300)); q.follow(way, line01(t, 5400, 8400)); cap.set(t < 2200 ? `4 devices need ${n} link${n > 1 ? 's' : ''}` : broken ? 'One link fails: another path still works' : 'Every pair has its own link', broken ? 'ok' : 'plain'); }, 6700];
  },
  hybrid(k) {
    const L = ['a', 'b'].map((id) => k.cable([id, 's1'], 'ok')), R = ['c', 'd'].map((id) => k.cable([id, 's2'], 'ok')); const x1 = k.cable(['s1', 's2'], 'violet', { curve: -45, width: 8 }), x2 = k.cable(['s1', 's2'], 'violet', { curve: 45, width: 8 }); const cut = k.cut(...x1.at(0.5));
    for (const cx of [-205, 205]) { k.el('ellipse', { cx, cy: 0, rx: 130, ry: 215, class: 'sc-zone sc-zone--ok' }, k.under); k.under.prepend(k.under.lastChild); }
    const p = k.packet('', 'req'), cap = k.cap(0, -110, 'Two stars'), cap2 = k.cap(0, 112, '', 'plain'); const go = (t, s, mid) => { const f = line01(t, s, s + 3200); if (f <= 0 || f >= 1) return false; const q = f * 3, i = Math.floor(q), e = q - i; const [x, y] = i === 0 ? L[0].at(e) : i === 1 ? mid.at(e) : R[1].at(1 - e); p.move(x, y); return true; };
    return [9500, (t) => { const broken = t > 4300; k.vis(cut, broken ? 1 : 0); x1.tone(broken ? 'bad' : 'violet'); if (!go(t, 300, x1) && !go(t, 5000, x2)) p.move(0, 0, 0); cap.set('Two stars, two links'); cap2.set(broken ? 'Spare link takes over' : 'Main link in use', broken ? 'ok' : 'plain'); }, 6500];
  },

  // ============================================================ 1.13 Protocols
  ladder(k) {
    const y0 = -65, ys = [-30, 30, 90, 150]; for (const id of ['laptop', 'server']) { const [x] = k.pos(id); k.path(`M${x} ${y0}V195`, 'sc-life', k.under); }
    const m = [['HELLO', 1, 'req'], ['READY', -1, 'ok'], ['DATA: photo', 1, 'req'], ['RECEIVED', -1, 'ok']].map(([label, dir, tone], i) => ({ dir, y: ys[i], line: k.path('', `sc-msg sc-stroke--${tone}`), head: k.path(dir > 0 ? 'M0-8L14 0L0 8Z' : 'M0-8L-14 0L0 8Z', `sc-fill--${tone} sc-edge`), cap: k.cap(0, ys[i] - 21, label, tone), at: 500 + i * 1700 }));
    const rule = k.cap(0, -205, '');
    return [9500, (t) => { m.forEach((x) => { const p = ramp(t, x.at, x.at + 1300), a = -205 * x.dir, b = 193 * x.dir; const now = lerp(a, b, p); x.line.setAttribute('d', `M${a} ${x.y}H${now}`); x.head.setAttribute('transform', `translate(${now} ${x.y})`); for (const e of [x.line, x.head, x.cap]) k.vis(e, p > 0.01 ? 1 : 0); }); rule.set(t < 3900 ? 'Order: greet first' : t < 5600 ? 'Format: say what the data is' : 'Errors: confirm it arrived', 'violet'); }, 8200];
  },
  nesting(k) {
    const L = [['HTTP', 'what to ask for: GET /photo.jpg', 'ok', 250, 58], ['TCP', 'which program, and in what order', 'amber', 370, 138], ['IP', 'which device in the world', 'blue', 490, 218], ['Ethernet', 'which device on this cable', 'violet', 620, 300]];
    const boxes = [...L].reverse().map(([name, job, tone, w, h]) => { const g = k.group(0, 0, k.over); k.rect(-w / 2, -h / 2, w, h, `sc-nest sc-nest--${tone}`, g.g, 14); k.text(0, name === 'HTTP' ? -4 : -h / 2 + 18, name, 'sc-t--lg', g.g); if (name === 'HTTP') k.text(0, 17, 'your request', 'sc-t--sm', g.g); k.info(g, name, `Its job: ${job}.`); return g; }).reverse();
    const cap = k.cap(0, 200, '');
    return [10000, (t) => { const n = Math.min(3, Math.floor(t / 1900)); boxes.forEach((g, i) => { const p = ramp(t, i * 1900, i * 1900 + 700); g.move(0, 0, lerp(1.25, 1, p)); k.vis(g, p); }); cap.set(`${L[n][0]}: ${L[n][1]}`); k.look = 0; }, 8200];
  },
  standards(k) {
    const orgs = [['IETF', ['RFC 791: IP', 'RFC 9293: TCP', 'RFC 9110: HTTP'], 'ok'], ['IEEE', ['802.3: Ethernet', '802.11: Wi-Fi', '802.1Q: VLANs'], 'blue'], ['Bluetooth SIG', ['Bluetooth Core', 'device profiles'], 'violet'], ['ITU and ISO', ['G.652: fibre', '7498-1: OSI model'], 'amber']];
    const cs = orgs.map(([name, lines, tone], i) => { const x = i % 2 ? 165 : -165, y = i > 1 ? 118 : -108, c = k.card(x, y, 300, 176, name); const ls = lines.map((l, n) => c.line(n, l)); const s = k.group(x + 100, y + 55); k.el('circle', { r: 26, class: `sc-stamp sc-stroke--${tone}` }, s.g); k.path('M-10 0l7 8 14-16', `sc-stamp sc-stroke--${tone}`, s.g); return { ls, s, x: x + 100, y: y + 55, cx: x }; });
    return [10000, (t) => cs.forEach((c, i) => { const a = i * 2100; c.ls.forEach((l, n) => k.vis(l, ramp(t, a + 200 + n * 350, a + 500 + n * 350))); const p = line01(t, a + 1400, a + 1750); c.s.move(c.x, c.y, p < 1 ? lerp(2.4, 1, p) : 1, -14); k.vis(c.s, p > 0 ? 1 : 0); if (t >= a && t < a + 2100) k.look = c.cx; }), 9000];
  },
  httpTalk(k) {
    const c = k.card(0, 0, 640, 290, 'A web request, as the two programs write it', 'sc-card--term'); const rows = [['Browser sends', 'sc-t--req'], ['GET / HTTP/1.1', ''], ['Host: example.com', ''], ['', ''], ['Server answers', 'sc-t--good'], ['HTTP/1.1 200 OK', ''], ['Content-Type: text/html', ''], ['', ''], ['<h1>Example Domain</h1>', '']]; const lines = rows.map(([, cls], i) => c.line(i, '', cls));
    const note = [[1, 'method, path, version'], [2, 'which website'], [5, '200 means success'], [6, 'what kind of data'], [8, 'the page itself']].map(([row, s]) => ({ row, cap: k.text(306, -145 + 52 + row * 23, `← ${s}`, 'sc-t--note', k.over, 'end') })); let start = 300; const at = rows.map(([s]) => { const a = start; start += s ? 260 + s.length * 32 : 200; return a; });
    return [11000, (t) => { rows.forEach(([s], i) => lines[i].set(s.slice(0, Math.max(0, Math.floor((t - at[i]) / 32))))); note.forEach((n) => k.vis(n.cap, ramp(t, at[n.row] + 500, at[n.row] + 900))); }, 9500];
  },

  // ============================================================ 1.14 Recap
  rewrite(k) {
    k.cable(['laptop', 'switch', 'router']); k.cable(['router', 'isp']); const r = k.route(['laptop', 'switch', 'router', 'isp']), pk = k.packet('', 'req'); const c = k.card(0, 115, 470, 128, 'The labels on the packet right now'); const hit = c.row(0), mac = c.line(0, ''); c.line(1, 'To, in the end: 203.0.113.10 (web server)'); const ttl = c.line(2, ''); const cap = k.cap(0, 205, '');
    return [9500, (t) => { const p = lerp(0, r.stop(2), line01(t, 400, 4200)) + (1 - r.stop(2)) * line01(t, 5700, 8200); pk.follow(r, Math.max(p, 0.001), true); const done = t > 5000; mac.set(done ? 'To, on this link: provider’s router' : 'To, on this link: office router'); ttl.set(`Hops left (TTL): ${done ? 63 : 64}`); k.vis(hit, during(t, 4300, 6600)); cap.set(t < 4200 ? 'The switch passes the frame to the router' : t < 5700 ? 'The router writes a new link address' : 'The final address never changed', t < 5700 ? 'plain' : 'ok'); }, 5400];
  },
  acrossInternet(k) {
    const stops = ['router', 'isp', 'internet', 'web']; k.cable(stops, 'plain', { width: 7 }); const lit = k.cable(stops, 'req', { width: 7 }), r = k.route(stops), pk = k.packet('GET /', 'req'); const m = k.meter(-250, -170, 500, 'ok', 20), ms = k.cap(0, -200, ''), cap = k.cap(0, 170, ''); const say = ['Leaves the office', 'Provider forwards it', 'Crosses other networks', 'Web server receives it'];
    return [9500, (t) => { const p = line01(t, 400, 7800); lit.draw(p); pk.follow(r, Math.max(p, 0.001), true); m.set(p); ms.set(`${(p * 9.1).toFixed(1)} ms since the click`); const i = p >= 1 ? 3 : p > r.stop(2) - 0.05 ? 2 : p > r.stop(1) - 0.05 ? 1 : 0; cap.set(say[i], i === 3 ? 'ok' : 'plain'); }, 4900];
  },
  traceroute(k) {
    const ids = ['laptop', 'router', 'isp', 'web']; k.cable(ids); const out = [1, 2, 3].map((n) => k.packet(`TTL ${n}`, 'req')), back = [1, 2, 3].map((n) => k.packet(n < 3 ? 'expired' : 'arrived', n < 3 ? 'bad' : 'ok')); const c = k.card(0, 115, 460, 128, '$ traceroute example.com', 'sc-card--term'); const text = ['1  192.168.1.1     0.8 ms   office router', '2  198.51.100.1    8.0 ms   provider', '3  203.0.113.10   17.9 ms   example.com'], ls = text.map((s, i) => c.line(i, s));
    const st = [0, 2800, 6600], gone = [1000, 1700, 2400]; return [12800, (t) => { [0, 1, 2].forEach((i) => { const a = k.route(ids.slice(0, i + 2)), b = k.route(ids.slice(0, i + 2).reverse()), s = st[i] + 200, d = gone[i]; out[i].follow(a, line01(t, s, s + d)); back[i].follow(b, line01(t, s + d + 200, s + 2 * d + 200)); k.vis(ls[i], t > s + 2 * d + 200 ? 1 : 0); }); }, 11900];
  },
  pageLoads(k) {
    const W = 470, H = 300, c = k.group(0, -20); k.rect(-W / 2 + 4, -H / 2 + 5, W, H, 'sc-card__drop', c.g, 12); k.rect(-W / 2, -H / 2, W, H, 'sc-card__bg', c.g, 12); k.path(`M${-W / 2} ${-H / 2 + 38}H${W / 2}`, 'sc-rule', c.g); for (let i = 0; i < 3; i++) k.el('circle', { cx: -W / 2 + 20 + i * 17, cy: -H / 2 + 19, r: 5.500, class: `sc-fill--${['bad', 'amber', 'ok'][i]}` }, c.g);
    k.rect(-150, -H / 2 + 7, 300, 24, 'sc-slot', c.g, 12); k.text(0, -H / 2 + 24, 'example.com', '', c.g); const bar = k.rect(-W / 2, -H / 2 + 36, 0, 5, 'sc-fill--ok', c.g, 2); const h = k.text(-205, -65, 'Example Domain', 'sc-t--xl', c.g, 'start'); const tx = [0, 1, 2].map((i) => k.rect(-205, -38 + i * 22, i === 2 ? 130 : 220, 11, 'sc-textline', c.g, 5)); const ph = k.photo(150, 108, c.g); ph.move(130, -10); const btn = k.rect(-205, 42, 120, 34, 'sc-fill--ok sc-edge', c.g, 8), bt = k.text(-145, 64, 'More info', '', c.g); const cap = k.cap(0, 185, ''), tick = [k.packet('', 'ok'), k.packet('', 'ok'), k.packet('', 'ok')], r = k.route([[330, -200], [180, -60]]);
    return [8500, (t) => { tick.forEach((p, i) => p.follow(r, line01(t, 300 + i * 1500, 1500 + i * 1500))); bar.setAttribute('width', (W * ramp(t, 500, 5200)).toFixed(1)); k.vis(bar, t > 5600 ? 0 : 1); k.vis(h, ramp(t, 1500, 1900)); tx.forEach((x, i) => k.vis(x, ramp(t, 2900 + i * 200, 3300 + i * 200))); k.vis(btn, ramp(t, 3500, 3900)); k.vis(bt, ramp(t, 3500, 3900)); k.vis(ph, ramp(t, 4500, 5300)); k.look = 0; cap.set(t < 1500 ? 'Reply packets arrive' : t < 5300 ? 'The browser builds the page' : 'The page is complete', t < 5300 ? 'plain' : 'ok'); }, 7000];
  },
};

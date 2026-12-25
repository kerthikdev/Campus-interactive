// Topic 1, "Linux at a glance": an island city, an exploded computer, a globe and a dive to the kernel.
import { ramp, line01, during, lerp, clamp, typed, gear, tell } from './art.js';
import { space, gradient, fill, glow, tux } from './iso.js';

const TAU = Math.PI * 2, RAD = Math.PI / 180;
const light = (text, value = '#f3f8ff') => { text.g.style.fill = value; return text; };

// Land of the world in rows of 6 degrees, from 75° north to 51° south: pairs of longitudes [from, to].
const LAND = [
  [75, -120, -72, -56, -20, 90, 114], [69, -164, -76, -54, -24, 14, 180], [63, -164, -92, -78, -66, -50, -44, 8, 180], [57, -160, -154, -134, -92, -76, -62, -6, -2, 10, 14, 24, 142, 158, 162],
  [51, -128, -56, -8, 0, 4, 142], [45, -124, -64, 0, 12, 18, 38, 44, 140], [39, -122, -76, -8, -2, 14, 16, 22, 122, 138, 140], [33, -116, -80, -8, 10, 36, 118, 130, 134], [27, -112, -98, -82, -80, -12, 50, 54, 58, 68, 120],
  [21, -104, -88, -16, 40, 44, 58, 72, 88, 94, 108], [15, -96, -84, -16, 48, 74, 80, 98, 108, 120, 122], [9, -84, -62, -12, 50, 76, 80, 100, 106, 122, 126], [3, -78, -50, 10, 46, 98, 104, 110, 118], [-3, -80, -40, 10, 40, 102, 106, 112, 116, 120, 122, 132, 146],
  [-9, -78, -36, 14, 40, 142, 150], [-15, -76, -40, 12, 40, 46, 50, 126, 144], [-21, -68, -42, 14, 34, 44, 48, 116, 148], [-27, -70, -50, 16, 32, 114, 152], [-33, -72, -54, 18, 28, 116, 120, 136, 150], [-39, -72, -62, 144, 148, 174, 178], [-45, -74, -66, 168, 172], [-51, -74, -68],
].flatMap(([lat, ...pairs]) => { const dots = [], step = 6 / Math.cos(lat * RAD); for (let i = 0; i < pairs.length; i += 2) for (let lon = pairs[i]; lon <= pairs[i + 1]; lon += step) dots.push([lat * RAD, lon * RAD]); return dots; });

export const OVERVIEW = {
  // ------------------------------------------------------------ Where it runs
  everyScreen(k) {
    const S = space(k, 0, -13), { p } = S, ground = k.group(0, 0, k.under).g;
    S.box(ground, '#b98f62', [0, 0, -26, 374, 374, 14]); S.box(ground, '#8fca7c', [0, 0, -12, 374, 374, 12]);
    const top = S.face(ground, 'top', 0, 0, 0);
    fill(k.rect(-96, -96, 192, 192, '', top, 26), '#5f5a55'); k.rect(-80, -80, 160, 160, 'sc-lane', top, 18); fill(k.rect(-64, -64, 128, 128, '', top, 12), '#a9d897');
    // cables in the ground: from Tux to every place
    const ENDS = [[-150, 40], [40, -150], [-10, 158], [158, -10]], wires = ENDS.map(([x, y]) => { const q = [[0, 0], [x * 0.5, y * 0.5], [x, y]]; const base = S.line(q, '', ground), flow = S.line(q, '', ground); base.setAttribute('style', 'fill:none;stroke:#3f3a35;stroke-width:9;stroke-linecap:round'); flow.setAttribute('style', 'fill:none;stroke:#ffd84d;stroke-width:4.5;stroke-linecap:round;stroke-dasharray:9 13;filter:drop-shadow(0 0 4px #ffc62b)'); return flow; });
    const halo = ENDS.map(([x, y]) => { const h = glow(k, ground, 92); h.move(...p(x, y)); return h; });
    const tree = (x, y, s = 1) => { const [a, b] = p(x, y), g = k.group(a, b); fill(k.el('ellipse', { cy: 2, rx: 13, ry: 5 }, g.g), '#0002'); k.rect(-3, -12, 6, 14, 'sc-gold', g.g, 1); fill(k.path('M0-52L17-8Q0 0-17-8Z', 'sc-edge', g.g), '#4f9a57'); fill(k.path('M0-52L17-8Q9-4 3-4Z', '', g.g), '#0002'); g.move(a, b, s); };
    tree(-160, -90); tree(-128, -134, 0.85); tree(-60, -166); tree(-168, -20, 0.8); tree(-10, -168, 0.8);
    const carBack = k.group().g, lamps = [], screens = [];
    // web servers
    const web = k.group(); [[-168, 24], [-140, 66]].forEach(([x, y]) => { S.box(web.g, '#7f9dc4', [x, y, 0, 36, 38, 84]); const f = S.face(web.g, 'right', x + 18, y + 19, 84); for (let i = 0; i < 5; i++) { k.rect(4, 7 + i * 15, 30, 11, 'sc-hole', f, 2); lamps.push([0, k.el('circle', { cx: 28, cy: 12.5 + i * 15, r: 2.8 }, f), i]); fill(k.rect(8, 11 + i * 15, 12, 3, '', f, 1), '#8d867b'); } });
    // supercomputer
    const big = k.group(); [0, 1, 2, 3].forEach((i) => { const x = 4 + i * 25; S.box(big.g, '#8a6fc7', [x, -150, 0, 24, 46, 66]); const f = S.face(big.g, 'left', x - 12, -127, 66); k.rect(3, 6, 18, 52, 'sc-hole', f, 2); for (let r = 0; r < 4; r++) lamps.push([1, k.rect(6, 11 + r * 12, 12, 5, '', f, 1), i + r * 3]); });
    const stand = k.group(...p(0, 0)); S.box(k.over, '#d9cfbf', [0, 0, 0, 78, 78, 14]); stand.g.remove();
    const T = tux(k, 0, p(0, 0, 14)[1] + 8, 1.36), carFront = k.group().g;
    // phone
    const phone = k.group(); S.box(phone.g, '#4a4742', [-10, 154, 0, 9, 58, 92]); { const f = S.face(phone.g, 'right', -5.5, 183, 92); screens.push([2, k.rect(4, 5, 50, 81, '', f, 5)]); ['#e8756a', '#ffb13d', '#69c95f', '#5b9be6', '#a98ae6', '#f0a8c4'].forEach((c, i) => screens.push([2, fill(k.rect(12 + (i % 2) * 20, 18 + Math.floor(i / 2) * 21, 15, 15, '', f, 4), c), true])); }
    // television
    const tv = k.group(); S.box(tv.g, '#a77a4d', [158, -10, 0, 92, 30, 16]); S.box(tv.g, '#4a4742', [158, -10, 16, 98, 8, 60]); { const f = S.face(tv.g, 'left', 109, -6, 76); screens.push([3, k.rect(4, 4, 90, 50, '', f, 2)]); screens.push([3, fill(k.path('M4 54V40L26 24L44 40L62 18L94 42V54Z', '', f), '#5fae62'), true], [3, fill(k.el('circle', { cx: 76, cy: 15, r: 7 }, f), '#ffd84d'), true]); }
    k.info(web, 'Web servers', 'Most websites and cloud machines run Linux.'); k.info(big, 'Supercomputers', 'All of the 500 fastest computers in the world run Linux.'); k.info(phone, 'Android', 'Every Android phone runs the Linux kernel.'); k.info(tv, 'Smart TVs', 'Many TVs, routers and cameras run Linux inside.'); k.info(T, 'Tux', 'The penguin is the mascot of Linux.');
    const car = k.group(), wheels = [0, 1].map(() => k.el('ellipse', { rx: 4.5, ry: 5.5, class: 'sc-hub' }, car.g)), parts = [S.box(car.g, '#e8756a'), S.box(car.g, '#cfe4f7')]; car.g.append(...wheels); k.info(car, 'Cars', 'The screen in many new cars runs Linux.');
    const tags = [['Web servers', -196, -200], ['Supercomputers', 206, -190], ['Android phones', -176, 122], ['Smart TVs', 186, 122]].map(([s, x, y]) => k.cap(x, y, s, 'plain')), cap = k.cap(0, 218, '');
    return [9000, (t) => {
      T.life(t, 34 + 16 * Math.sin(t / 150));
      const on = ENDS.map((_, i) => ramp(t, 900 + i * 1300, 1500 + i * 1300));
      wires.forEach((w, i) => { w.setAttribute('stroke-dashoffset', (-t / 22).toFixed(1)); w.style.strokeDashoffset = (-t / 22).toFixed(1); k.vis(w, ramp(t, 500 + i * 1300, 900 + i * 1300)); k.vis(halo[i], on[i] * (0.7 + 0.2 * Math.sin(t / 260 + i))); tags[i].set(['Web servers', 'Supercomputers', 'Android phones', 'Smart TVs'][i], on[i] > 0.5 ? 'ok' : 'plain'); });
      lamps.forEach(([i, n, j]) => { n.style.fill = on[i] > 0.5 ? (Math.sin(t / 130 + j * 2.1) > -0.4 ? '#7df06b' : '#2f7d31') : '#6b655c'; });
      screens.forEach(([i, n, detail]) => { if (detail) k.vis(n, on[i]); else n.style.fill = on[i] > 0.5 ? (i === 3 ? '#a9d8f7' : '#f7fbff') : '#1b1917'; });
      const u = ((t / 9000) * 2) % 1 * 4, side = Math.floor(u), f = (u - side) * 160 - 80, [x, y] = [[f, 80], [80, -f], [-f, -80], [-80, f]][side], along = side % 2 === 0;
      parts[0].set(x, y, 3, along ? 34 : 18, along ? 18 : 34, 9); parts[1].set(x, y, 12, along ? 18 : 15, along ? 15 : 18, 8);
      wheels.forEach((w, i) => { const s = i ? 10 : -10, [cx, cy] = along ? p(x + s, y + 9, 3) : p(x + 9, y + s, 3); w.setAttribute('cx', cx.toFixed(1)); w.setAttribute('cy', cy.toFixed(1)); });
      const layer = x + y > 0 ? carFront : carBack; if (car.g.parentNode !== layer) layer.append(car.g);
      k.look = t < 500 || t > 6200 ? 0 : [-150, 150, -150, 150][clamp(Math.floor((t - 500) / 1300), 0, 3)];
      tell(cap, t, [[0, 'One small system, called Linux'], [900, 'It runs the websites you open'], [2200, 'The fastest computers on earth'], [3500, 'The phone in your pocket'], [4800, 'TVs, routers and cars'], [6200, 'Learn it once, use it everywhere', 'ok']]);
    }, 7400];
  },

  // ------------------------------------------------------------ The layers
  cakeTiers(k) {
    const X = -158, L = [['Hardware', 'CPU, memory, disk', '#4d9a6a', 112], ['Kernel', 'controls the hardware', '#f0b445', 34], ['Shell and tools', 'bash, ls, cp', '#6fa6e6', -44], ['Apps', 'nginx, git, databases', '#b79cf0', -122]].map(([name, sub, tone, y], i) => {
      const g = k.group(), S = space(k, 0, 0), h = glow(k, g.g, 150, tone); h.move(0, 6); S.box(g.g, tone, [0, 0, -12, 164, 164, 12]);
      const label = k.group(26, y), lead = k.path('M-42 0H-6', 'sc-limb2', label.g); k.el('circle', { cx: -42, r: 5, class: 'sc-hub' }, label.g); k.text(4, -3, name, 'sc-t--xl', label.g, 'start'); k.text(4, 17, sub, 'sc-t--head', label.g, 'start'); void lead;
      return { g, S, y, label, h };
    }), [hw, kernel, shell, apps] = L;
    // hardware: a circuit board
    { const f = hw.S.face(hw.g.g, 'top', 0, 0, 0); k.path('M-70 40H-20V10M-70 60H10V20M70-60H40V-20M20 70V30M50 70V44H34M-60-60V-20H-30', '', f).setAttribute('style', 'fill:none;stroke:#bfe8c6;stroke-width:3'); }
    hw.S.box(hw.g.g, '#3a3733', [-50, 40, 0, 34, 50, 10]); [0, 1, 2].forEach((i) => hw.S.box(hw.g.g, '#7fc79a', [22 + i * 15, -4, 0, 6, 74, 22]));
    hw.S.box(hw.g.g, '#d9cfbf', [14, 52, 0, 46, 40, 6]); hw.S.box(hw.g.g, '#8a857c', [14, 52, 6, 32, 28, 8]); const cpu = glow(k, hw.g.g, 34, '#ffb13d'); cpu.move(...hw.S.p(14, 52, 14));
    // kernel: two gears that turn on the plate
    const wheels = [[26, 26, 44, 14], [-46, 60, 22, 8]].map(([x, y, r, n], i) => { const parts = [0, 9].map((z) => { const f = kernel.S.face(kernel.g.g, 'top', x, y, z), w = k.group(0, 0, f); fill(k.path(gear(r, r * 0.2, n), 'sc-edge', w.g), z ? '#fff0c4' : '#a8741a'); if (z) fill(k.el('circle', { r: r * 0.42, class: 'sc-edge' }, w.g), '#d99525'); return w; }); return (a) => parts.forEach((w) => w.move(0, 0, 1, i ? -a * 1.75 : a)); });
    // shell: a terminal and a tool box
    shell.S.box(shell.g.g, '#3a3733', [34, 62, 0, 76, 10, 42]); const f1 = shell.S.face(shell.g.g, 'left', -4, 67, 42); k.rect(4, 4, 68, 33, 'sc-screen', f1, 2); const prompt = light(k.text(10, 25, '', 'sc-t--lg', f1, 'start'), '#a5e59b'); shell.S.box(shell.g.g, '#e8756a', [66, 2, 0, 22, 36, 16]);
    // apps: three programs
    const cubes = [['#58b368', 48, 48], ['#f0935c', -34, 52], ['#5b9be6', 48, -34]].map(([tone, x, y], i) => { const g = k.group(0, 0, apps.g.g); apps.S.box(g.g, tone, [x, y, 0, 38, 38, 34]); const f = apps.S.face(g.g, 'left', x - 19, y + 19, 34); light(k.text(19, 25, ['N', 'G', 'D'][i], 'sc-t--big', f), '#fff'); return g; });
    ['The physical parts of the computer.', 'The core of Linux. It shares the hardware between all programs.', 'The programs you use to control the system.', 'The programs you install for real work: a web server, git, a database.'].forEach((s, i) => k.info(L[i].g, ['Hardware', 'Kernel', 'Shell and tools', 'Apps'][i], s));
    // light that climbs from layer to layer
    const pulses = [0, 1, 2].map(() => k.dot(6, 'sc-light')), shellBox = k.path('', 'sc-limb2'), distro = k.cap(284, -42, 'distro', 'ok'), cap = k.cap(0, 212, '');
    shellBox.setAttribute('d', 'M238-150H254V66H238'); k.info(distro, 'Distribution', 'Ubuntu, Debian and Red Hat are distributions: kernel, tools and apps in one package.');
    return [9500, (t) => {
      L.forEach(({ g, y, label, h }, i) => { const q = ramp(t, 200 + i * 1300, 1000 + i * 1300); g.move(X, lerp(-420, y, q) + (t > 5400 ? 3 * Math.sin(t / 420 + i * 0.8) : 0)); k.vis(g, q > 0.02 ? 1 : 0); k.vis(label, ramp(t, 900 + i * 1300, 1300 + i * 1300)); label.move(lerp(60, 26, ramp(t, 900 + i * 1300, 1300 + i * 1300)), y); k.vis(h, during(t, 700 + i * 1300, 2100 + i * 1300) * 0.9); });
      wheels.forEach((turn) => turn(t * 0.05)); k.vis(cpu, 0.6 + 0.4 * Math.sin(t / 180)); prompt.set(typed('$ ls', t % 3200, 300, 260) + (t % 700 < 350 ? '_' : '')); cubes.forEach((c, i) => c.move(0, -7 * Math.abs(Math.sin(t / 420 + i * 0.9))));
      pulses.forEach((d, i) => { const u = (t / 1500 + i / 3) % 1; d.move(X - 142 * (i === 1 ? -1 : 1), lerp(112, -122, u)); k.vis(d, t > 5400 && i < 2 ? Math.sin(u * Math.PI) : 0); });
      const q = ramp(t, 6400, 6900); k.vis(shellBox, q); k.vis(distro, q); k.look = t < 6300 ? -70 : 140;
      tell(cap, t, [[0, 'The hardware does the work'], [1900, 'The kernel controls the hardware'], [3200, 'With the shell, you give commands'], [4500, 'Apps do the real jobs'], [6400, 'Kernel + tools + apps = a distribution', 'ok']]);
    }, 7800];
  },

  // ------------------------------------------------------------ Open source
  sharedCode(k) {
    const X = -142, Y = -14, R = 168, air = glow(k, k.under, R * 1.42, '#7fb6f2'); air.move(X, Y);
    const globe = k.group(X, Y); fill(k.el('circle', { r: R, class: 'sc-edge' }, globe.g), gradient(k, [[0, '#7cc0f5'], [0.55, '#2f74bd'], [1, '#143a6b']], true)); const land = k.path('', '', globe.g); land.setAttribute('style', 'fill:none;stroke:#b6f0a0;stroke-width:9.5;stroke-linecap:round');
    fill(k.el('ellipse', { cx: -58, cy: -86, rx: 62, ry: 34, transform: 'rotate(-34 -58 -86)' }, globe.g), '#ffffff24'); k.info(globe, 'One project, the whole world', 'People in many countries work on the same code over the internet.');
    const PEOPLE = [['req', 60, 25, 0], ['blue', 38, -100, 1], ['ok', 20, 78, 1], ['violet', 36, 138, 2], ['amber', -15, -50, 2], ['pink', 2, 34, 2], ['teal', -27, 134, 3], ['blue', 48, 8, 3], ['ok', 33, 112, 3]].map(([tone, lat, lon, from]) => { const g = k.group(), arc = k.path('', '', k.over); arc.setAttribute('style', 'fill:none;stroke:#ffd84d;stroke-width:2.6;stroke-dasharray:5 6;filter:drop-shadow(0 0 3px #ffc62b)'); fill(k.path('M0 0C-5-9-17-15-17-28A17 17 0 0 1 17-28C17-15 5-9 0 0Z', 'sc-edge', g.g), `var(--sc-${tone})`); fill(k.el('circle', { cy: -33, r: 5.5 }, g.g), '#f1c9a5'); fill(k.path('M-9-18Q-9-26 0-26Q9-26 9-18Z', '', g.g), '#2b2722'); return { g, arc, lat: lat * RAD, lon: lon * RAD, from, spark: k.dot(6, 'sc-light') }; });
    const card = k.card(204, 54, 252, 218, 'linux.git', 'sc-card--term'), LOG = [['new driver', 'blue'], ['faster disk', 'ok'], ['bug removed', 'violet'], ['safer login', 'amber'], ['new Wi-Fi chip', 'pink'], ['less memory', 'teal'], ['typo fixed', 'req'], ['new CPU', 'blue'], ['bug removed', 'ok'], ['faster start', 'violet'], ['safer network', 'amber'], ['new disk type', 'pink']];
    const clip = k.el('clipPath', { id: 'lx-log' }, k.under); k.rect(80, -20, 250, 180, '', clip); const hold = k.el('g', { 'clip-path': 'url(#lx-log)' }, k.over), rail = k.path('M106-20V160', '', hold); rail.setAttribute('style', 'stroke:#6b655c;stroke-width:3'); const rows = LOG.map(([s, tone]) => { const g = k.group(106, 0, hold); g.g.dataset.enters = '1'; fill(k.el('circle', { r: 8, class: 'sc-edge' }, g.g), `var(--sc-${tone})`); light(k.text(22, 5.5, s, 'sc-t--lg', g.g, 'start'), '#f3ece0'); return g; });
    k.info(card, 'Commits', 'Every change is saved with a name and a reason. Everyone can read it.');
    const E = [['1991', '10 thousand lines'], ['1994', '176 thousand lines'], ['2011', '15 million lines'], ['Today', '40 million lines']], year = k.text(204, -142, '', 'sc-t--huge'), size = k.text(204, -112, '', 'sc-t--xl'), track = k.meter(94, -94, 220, 'ok', 18), cap = k.cap(0, 210, '');
    return [10000, (t) => {
      const era = t < 2000 ? 0 : t < 4200 ? 1 : t < 6400 ? 2 : 3, turn = (lerp(25, -72, ramp(t, 1500, 4000)) + 165 * ramp(t, 4300, 9000)) * RAD, tilt = 16 * RAD;
      const at = (lat, lon) => { const l = lon - turn, x = Math.cos(lat) * Math.sin(l), y0 = Math.sin(lat), z0 = Math.cos(lat) * Math.cos(l); return [x * R, -(y0 * Math.cos(tilt) - z0 * Math.sin(tilt)) * R, y0 * Math.sin(tilt) + z0 * Math.cos(tilt)]; };
      let d = ''; for (const [lat, lon] of LAND) { const [x, y, z] = at(lat, lon); if (z > 0.12) d += `M${x.toFixed(1)} ${y.toFixed(1)}h.1`; } land.setAttribute('d', d);
      PEOPLE.forEach(({ g, arc, lat, lon, from, spark }, i) => {
        const [x, y, z] = at(lat, lon), show = clamp((z - 0.16) * 5) * (era >= from ? 1 : 0), sx = X + x, sy = Y + y; g.move(sx, sy, 0.55 + 0.5 * clamp(z)); k.vis(g, show);
        const u = ((t + i * 370) % 1500) / 1500, cx = (sx + 78) / 2 + 30, cy = Math.min(sy, 0) - 70, ex = 82, ey = -6; arc.setAttribute('d', `M${sx.toFixed(1)} ${(sy - 26).toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex} ${ey}`); k.vis(arc, show * 0.75);
        spark.move((1 - u) ** 2 * sx + 2 * u * (1 - u) * cx + u * u * ex, (1 - u) ** 2 * (sy - 26) + 2 * u * (1 - u) * cy + u * u * ey); k.vis(spark, show * Math.sin(u * Math.PI));
      });
      const scroll = t / 1250; rows.forEach((g, i) => { const y = 4 + (((scroll - i) % 12) + 12) % 12 * 30; g.move(106, y - 10); k.vis(g, scroll + 0.9 > i ? clamp((158 - y) / 18) : 0); });
      year.set(E[era][0]); size.set(E[era][1]); track.set([0.02, 0.05, 0.38, 1][era] * ramp(t, 0, 500)); k.look = t < 1600 ? -130 : t < 3000 ? 140 : t < 5200 ? -130 : t < 8000 ? 140 : -60;
      tell(cap, t, [[0, 'One student in Helsinki starts it'], [2000, 'Others read the code and help'], [4200, 'People and companies send changes'], [6400, 'Everybody may read, change and share it', 'ok']]);
    }, 8600];
  },

  // ------------------------------------------------------------ One command
  liftRide(k) {
    const id = 'lx-sea', clip = k.el('clipPath', { id }, k.under); k.rect(-334, -224, 668, 410, '', clip, 18); const sea = k.el('g', { 'clip-path': `url(#${id})` }, k.over);
    fill(k.rect(-334, -224, 668, 80, '', sea, 0), gradient(k, [[0, '#bfe3fb'], [1, '#ffe9c2']])); fill(k.el('circle', { cx: 236, cy: -186, r: 20 }, sea), '#ffd25e'); fill(k.rect(-334, -150, 668, 340, '', sea, 0), gradient(k, [[0, '#4bb3dd'], [0.42, '#1f6fae'], [0.78, '#143f78'], [1, '#0a2147']]));
    const rays = [-250, -120, 40, 190].map((x) => fill(k.path(`M${x}-150H${x + 46}L${x + 128} 60H${x - 18}Z`, '', sea), gradient(k, [[0, '#ffffff', 0.28], [1, '#ffffff', 0]])));
    fill(k.path('M-334 150Q-240 122-140 146T60 140T220 148T334 134V190H-334Z', '', sea), '#4a3d33'); fill(k.path('M-334 162Q-220 144-90 160T140 156T334 154V190H-334Z', '', sea), '#2f2722');
    const weed = [-318, -300, 176, 196, 306].map((x) => { const n = k.path('', '', sea); n.setAttribute('style', 'fill:none;stroke:#3f9a68;stroke-width:6;stroke-linecap:round'); return [n, x]; });
    const wave = k.path('', '', sea); wave.setAttribute('style', 'fill:none;stroke:#e9f7ff;stroke-width:4');
    // fish and bubbles
    const fish = [[-73, 80, '#ffb13d', 0.8], [-73, 80, '#f08a7e', 0.7], [116, 130, '#a98ae6', 0.9]].map(([y, speed, tone, s]) => { const g = k.group(0, 0, sea); g.g.dataset.enters = '1'; fill(k.path('M-18 0Q0-15 18 0Q0 15-18 0ZM-14 0L-28-10V10Z', 'sc-edge', g.g), tone); fill(k.el('circle', { cx: 9, cy: -2, r: 2.4 }, g.g), '#171615'); return { g, y, speed, s }; });
    const bubbles = Array.from({ length: 16 }, (_, i) => { const n = k.el('circle', { r: 2.5 + (i % 4) * 1.4 }, sea); n.setAttribute('style', 'fill:#ffffff30;stroke:#e9f7ff;stroke-width:1.4'); return [n, i]; });
    // the border between user space and kernel space
    const border = k.path('M-334 42H334', '', sea); border.setAttribute('style', 'stroke:#ffd98a;stroke-width:2.6;stroke-dasharray:10 9'); light(k.text(318, 30, 'user space', 'sc-t--lg', sea, 'end'), '#cfeaff'); light(k.text(318, 64, 'kernel space', 'sc-t--lg', sea, 'end'), '#ffd98a');
    const Z = [['Shell', 'starts the program', -92], ['Program', 'asks the kernel', -6], ['Kernel', 'knows the answer', 92]].map(([s, sub, y]) => { const g = k.group(0, 0, sea); light(k.text(-22, y - 4, s, 'sc-t--big', g.g, 'start')); light(k.text(-22, y + 17, sub, 'sc-t--lg', g.g, 'start'), '#cfeaff'); return { g, y }; });
    const halo = Z.map(({ y }, i) => { const h = glow(k, sea, 84, ['#ffd0e0', '#9df0e0', '#ffd75e'][i]); h.move(-244, y); return h; });
    // the shell: it opens for the command
    const shell = k.group(-244, -78, sea), fan = 'M0 0C-54-8-52-54-30-56Q-20-70-8-60Q0-72 8-60Q20-70 30-56C52-54 54-8 0 0Z', low = k.group(0, 0, shell.g), up = k.group(0, 0, shell.g); fill(k.path('M-46-8Q0 24 46-8Q30 10 0 12Q-30 10-46-8Z', 'sc-edge', low.g), '#d87a9b'); const pearl = fill(k.el('circle', { cy: -10, r: 9, class: 'sc-edge' }, low.g), '#fffdf8'); fill(k.path(fan, 'sc-edge', up.g), gradient(k, [[0, '#ffd3e0'], [1, '#e88fae']])); k.path('M0-2V-60M-4-3L-26-52M4-3L26-52M-8-5L-40-34M8-5L40-34', 'sc-ink', up.g); void pearl; k.info(shell, 'Shell', 'It reads the line you typed and starts the program uname.');
    // the program: a small robot
    const bot = k.group(-244, -6, sea); fill(k.rect(-34, -24, 68, 46, 'sc-edge', bot.g, 12), gradient(k, [[0, '#a6ece0'], [1, '#3f9f92']])); k.rect(-24, -15, 48, 24, 'sc-screen', bot.g, 6); const eyes = [-10, 10].map((x) => fill(k.el('circle', { cx: x, cy: -3, r: 4.5 }, bot.g), '#7df06b')); k.path('M0-24V-36', 'sc-limb2', bot.g); const tip = fill(k.el('circle', { cy: -38, r: 5, class: 'sc-edge' }, bot.g), '#ffb13d'); const fins = [-1, 1].map((d) => { const g = k.group(d * 34, 4, bot.g); fill(k.path(`M0-8L${d * 18}-14V14L0 8Z`, 'sc-edge', g.g), '#e2b13c'); return g; }); k.info(bot, 'uname', 'A small program. It asks the kernel for its name and version.');
    // the kernel: a lit station on the sea floor
    const base = k.group(-244, 128, sea); const cog = k.group(0, -26, base.g); fill(k.path('M-56 0A56 56 0 0 1 56 0Z', 'sc-edge', base.g), '#ffe9a838'); base.g.insertBefore(cog.g, base.g.firstChild); fill(k.path(gear(24, 6, 10), 'sc-edge', cog.g), gradient(k, [[0, '#ffe08a'], [1, '#e59a24']])); fill(k.el('circle', { r: 8, class: 'sc-edge' }, cog.g), '#7a4d12'); fill(k.rect(-66, 0, 132, 14, 'sc-edge', base.g, 5), '#8a857c'); fill(k.path('M-40-26A44 44 0 0 1-14-47', '', base.g), 'none').setAttribute('style', 'fill:none;stroke:#fff9;stroke-width:4;stroke-linecap:round'); k.info(base, 'Kernel', 'It knows its own version, 6.8.0-45-generic, and gives it to the program.');
    // you, in a boat with a laptop
    const boat = k.group(-110, -150, sea); fill(k.rect(-11, -44, 22, 32, 'sc-edge', boat.g, 9), '#c4aef0'); fill(k.el('circle', { cy: -54, r: 11, class: 'sc-edge' }, boat.g), '#f1c9a5'); fill(k.path('M-12-57Q0-74 12-57Z', 'sc-edge', boat.g), '#e8756a'); fill(k.path('M-66-14H66Q54 14 40 14H-40Q-54 14-66-14Z', 'sc-edge', boat.g), gradient(k, [[0, '#d99a5b'], [1, '#8a5a2c']])); fill(k.path('M18-14L30-34H52L42-14Z', 'sc-edge', boat.g), '#3a3733'); k.info(boat, 'You', 'You type uname -r and press Enter.');
    const board = k.group(0.1, 0, sea); k.rect(-18, -214, 216, 48, 'sc-screen', board.g, 8); const said = light(k.text(-6, -195, '', 'sc-t--lg', board.g, 'start'), '#a5e59b'), got = light(k.text(-6, -174, '', 'sc-t--lg', board.g, 'start'), '#f3ece0');
    // the submarine carries the question down, a bubble carries the answer up
    const sub = k.group(0, 0, sea); fill(k.path('M-30 6L-190 40V-34Z', '', sub.g), gradient(k, [[0, '#fff3b0', 0.4], [1, '#fff3b0', 0.08]])); const prop = k.group(54, 2, sub.g); k.path('M0-13V13', 'sc-limb2', prop.g); fill(k.path('M-10-22V-40H10V-22Z', 'sc-edge', sub.g), '#f3c766'); fill(k.path('M-48 0Q-48-24-18-24H26Q50-24 50 2Q50 24 26 24H-18Q-48 24-48 0Z', 'sc-edge', sub.g), gradient(k, [[0, '#ffe08a'], [1, '#e8a126']])); [-28, -4, 20].forEach((x) => fill(k.el('circle', { cx: x, r: 8.5, class: 'sc-edge' }, sub.g), '#cfeaff')); k.info(sub, 'The request', 'Your command goes down one layer at a time.');
    const answer = k.group(0, 0, sea); fill(k.el('circle', { r: 40 }, answer.g), gradient(k, [[0, '#ffffff', 0.75], [0.6, '#aef0a0', 0.5], [1, '#57c46a', 0.8]], true)).setAttribute('stroke', '#e9ffe4'); light(k.text(0, 6, '6.8.0', 'sc-t--xl', answer.g), '#12361a');
    const cap = k.cap(0, 210, '');
    return [10500, (t) => {
      const stops = [[1500, -112], [2300, -84], [3300, -84], [4100, -6], [5100, -6], [6000, 92]]; let y = -112; for (let i = 1; i < stops.length; i++) if (t >= stops[i - 1][0]) y = lerp(stops[i - 1][1], stops[i][1], ramp(t, stops[i - 1][0], stops[i][0]));
      const rise = ramp(t, 6900, 8900), bob = 3 * Math.sin(t / 260), now = t < 1500 ? -1 : t < 3400 ? 0 : t < 5200 ? 1 : t < 7300 ? 2 : -1;
      sub.move(-104, y + bob, 0.86, y > -110 && y < 90 && !(Math.abs(y + 84) < 1 || Math.abs(y + 6) < 1) ? -7 : 0); k.vis(sub, ramp(t, 1300, 1600)); prop.g.setAttribute('transform', `translate(54 2) scale(1 ${Math.cos(t / 40).toFixed(2)})`);
      answer.move(-104, lerp(64, -176, rise) + bob, t > 6700 ? 0.75 + 0.15 * Math.sin(t / 200) * (1 - rise) : 0.01); k.vis(answer, ramp(t, 6700, 7000) * (1 - ramp(t, 8700, 8950)));
      Z.forEach(({ g }, i) => { k.vis(g, now === i || t > 8900 ? 1 : 0.78); k.vis(halo[i], now === i ? 0.9 : 0.15); });
      up.move(0, -4, 1, now === 0 && t > 2100 ? -26 * during(t, 2100, 3400, 300) : 0); bot.move(-244, -6 + 4 * Math.sin(t / 330)); eyes.forEach((e) => { e.style.fill = now === 1 ? '#7df06b' : '#4d7f52'; }); tip.style.fill = now === 1 && t % 300 < 150 ? '#fff3b0' : '#ffb13d'; fins.forEach((f, i) => f.move(i ? 34 : -34, 4, 1, 12 * Math.sin(t / 140) * (i ? 1 : -1))); cog.move(0, -26, 1, t * (now === 2 ? 0.16 : 0.03));
      boat.move(-110, -150 + 2.5 * Math.sin(t / 420), 1, 2 * Math.sin(t / 520)); said.set(typed('$ uname -r', t, 200, 95)); got.set(t > 8900 ? '6.8.0-45-generic' : '');
      let d = 'M-340-150'; for (let x = -340; x < 340; x += 40) d += `q10 ${(-6 * Math.sin(t / 300 + x)).toFixed(1)} 20 0t20 0`; wave.setAttribute('d', d);
      rays.forEach((r, i) => k.vis(r, 0.7 + 0.3 * Math.sin(t / 700 + i * 1.7))); weed.forEach(([n, x], i) => { const s = 8 * Math.sin(t / 500 + i); n.setAttribute('d', `M${x} 160Q${x + 10} 140 ${x + s * 0.5} 122T${x + s} ${92 + (i % 3) * 8}`); });
      fish.forEach(({ g, y: fy, speed, s }, i) => g.move(((t / 1000) * speed * 0.9 + i * 210) % 760 - 380, fy + 24 + 3 * Math.sin(t / 300 + i), s)); bubbles.forEach(([n, i]) => { const u = (t / (3600 + (i % 5) * 500) + i * 0.37) % 1; n.setAttribute('cx', ([-316, -286, -200, -176, -150, -60, -44, 160, 184, 208][i % 10] + (i > 9 ? 9 : 0) + 6 * Math.sin(t / 250 + i)).toFixed(1)); n.setAttribute('cy', lerp(150, -140, u).toFixed(1)); k.vis(n, Math.sin(u * Math.PI)); });
      k.look = t < 1300 ? 0 : -100;
      tell(cap, t, [[0, 'You type a command'], [1500, 'The shell starts the program'], [3400, 'The program asks the kernel'], [5200, 'The kernel knows the answer'], [6900, 'The answer comes back to you', 'ok']]);
    }, 9600];
  },
};

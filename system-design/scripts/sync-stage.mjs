// Copies the shared diagram engine (src/stage.js) into the Linux and Networking apps,
// re-applying their additions: Linux node kinds, the terminal-style info card and a
// tighter minimum zoom (their diagram shares space with a terminal). Run after editing
// src/stage.js:  node scripts/sync-stage.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let s = fs.readFileSync(path.join(root, 'src/stage.js'), 'utf8');
const must = (a, b) => {
  if (!s.includes(a)) throw new Error('sync-stage: anchor not found: ' + a.slice(0, 60));
  s = s.replace(a, b);
};

must("  client: { shape: 'client',", `  // Linux building blocks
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
  client: { shape: 'client',`);

must("  const g = el('g', { class: 'panel', transform: `translate(${x.toFixed(1)},${y.toFixed(1)})` }, parent);\n  el('rect', { x: 2, y: 3, width: w, height: h, rx: 10, class: 'panel__drop' }, g);\n  el('rect', { x: 0, y: 0, width: w, height: h, rx: 10, class: 'panel__bg' }, g);",
`  const g = el('g', { class: \`panel \${p.term ? 'panel--term' : ''}\`, transform: \`translate(\${x.toFixed(1)},\${y.toFixed(1)})\` }, parent);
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
  }`);

must('    w = Math.max(w, 500);\n    h = Math.max(h, 360);', '    w = Math.max(w, 470);\n    h = Math.max(h, 300);');

for (const app of ['linux', 'networking']) {
  fs.writeFileSync(path.join(root, app, 'src/stage.js'), s);
  console.log('synced', app);
}

// the diagram part of the stylesheet too: copy src/styles.css up to the app-specific
// section marker each app appended ("Linux edition" / "Networking edition")
const shared = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
for (const [app, marker] of [['linux', '/* ============================================================ Linux edition */'], ['networking', '/* ============================================================ Linux edition */']]) {
  const file = path.join(root, app, 'src/styles.css');
  const cur = fs.readFileSync(file, 'utf8');
  const i = cur.indexOf(marker);
  if (i < 0) { console.log('no marker in', app, '— styles left as is'); continue; }
  // keep the app's terminal-panel rules (they sit before the marker in the copy) by re-appending them
  const term = cur.match(/\.panel--term[\s\S]*?\.term__error[^\n]*\n/);
  fs.writeFileSync(file, shared + '\n' + (term ? term[0] : '') + '\n' + cur.slice(i));
  console.log('styles synced', app);
}

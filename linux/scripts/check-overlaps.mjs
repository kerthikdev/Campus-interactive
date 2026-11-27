// Walk every step and beat of one lesson in the built site and report text that
// collides: pills (tags, badges, link/flow labels) on each other, text behind node
// boxes, text under the caption/metric overlays, and text clipped by the stage.
//
// Usage (from learnhub/):
//   npx vite build --config interactive/linux/vite.config.js   (or: cd interactive/linux && npx vite build)
//   python3 -m http.server 4199 --directory site &
//   node interactive/linux/scripts/check-overlaps.mjs <lessonId> [width] [height]
// Exit code 1 when anything overlaps, so it can gate a change.
import { chromium } from 'playwright';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expandLesson } from '../src/lessons/_expanded.js';

const [id = 'basics', W = '1440', H = '900', scope] = process.argv.slice(2);
const base = process.env.LINUX_OVERLAP_BASE ?? 'http://localhost:4199/linux/';
const dir = fileURLToPath(new URL('../src/lessons/', import.meta.url));
let lesson;
for (const f of readdirSync(dir).filter((f) => /^ch.*\.js$/.test(f))) {
  const mod = (await import(dir + f)).default;
  if (mod[id]) lesson = mod[id];
}
if (!lesson) { console.error(`no lesson "${id}"`); process.exit(2); }
lesson = expandLesson(id, lesson);

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +W, height: +H }, reducedMotion: 'reduce' });
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
let total = 0;
for (let i = 0; i < lesson.steps.length; i++) {
  if (scope === '--new' && !lesson.steps[i].subtopic) continue;
  const times = [0, ...(lesson.steps[i].reveal || []).map((r) => r.after)];
  await p.goto(base + '#/' + id + '/' + (i + 1));
  await p.locator('#lesson-title').waitFor();
  const t0 = Date.now();
  for (const [k, t] of times.entries()) {
    const button = p.locator(`#beat-controls [data-beat="${k}"]`);
    if (await button.isVisible()) {
      await button.click();
      await p.waitForTimeout(160);
    } else {
      await p.waitForTimeout(Math.max(0, t + 1300 - (Date.now() - t0)));
    }
    const hits = await p.evaluate(checkNodes => {
      const svg = document.querySelector('#stage-svg');
      const vis = (e) => { for (let n = e; n && n !== svg; n = n.parentElement) { const cs = getComputedStyle(n); if (n.classList?.contains('is-hidden') || cs.display === 'none' || +cs.opacity < 0.3) return false; } return true; };
      const items = [];
      const add = (e, kind) => { if (!vis(e)) return; const r = (e.querySelector?.('.pill__bg') || e).getBoundingClientRect(); if (r.width < 2) return; items.push({ kind, txt: (e.textContent || '').trim().slice(0, 28), node: e.closest('.node')?.dataset.id || '', r }); };
      svg.querySelectorAll('.pill').forEach((e) => add(e, e.classList.contains('pill--tag') ? 'tag' : e.classList.contains('pill--badge') ? 'badge' : e.classList.contains('pill--flow') ? 'link label' : 'label'));
      svg.querySelectorAll('.node__label, .node__sub').forEach((e) => add(e, e.classList.contains('node__sub') ? 'sub' : 'name'));
      svg.querySelectorAll('.zone__label').forEach((e) => add(e, 'zone label'));
      svg.querySelectorAll('.node.is-down .node__x').forEach((e) => add(e, 'x-mark'));
      const ov = (A, B) => [Math.min(A.right, B.right) - Math.max(A.left, B.left), Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top)];
      const name = (it) => `${it.kind} "${it.txt}"${it.node ? ' @' + it.node : ''}`;
      const out = [];
      for (let a = 0; a < items.length; a++) for (let c = a + 1; c < items.length; c++) {
        const A = items[a], B = items[c];
        if (A.node && A.node === B.node && ['name', 'sub'].includes(A.kind) && ['name', 'sub'].includes(B.kind)) continue;
        const [ox, oy] = ov(A.r, B.r);
        if (ox > 2 && oy > 2) out.push(`${name(A)}  ×  ${name(B)}  (${ox.toFixed(0)}×${oy.toFixed(0)}px)`);
      }
      svg.querySelectorAll('.node:not(.is-hidden) .node__body').forEach((body) => {
        const id = body.closest('.node').dataset.id, R = body.getBoundingClientRect();
        const inner = { left: R.left + R.width * 0.22, right: R.right - R.width * 0.22, top: R.top + R.height * 0.12, bottom: R.bottom - R.height * 0.2 };
        for (const it of items) { if (it.node === id) continue; const [ox, oy] = ov(inner, it.r); if (ox > 3 && oy > 3) out.push(`${name(it)}  behind/over node box @${id}`); }
      });
      document.querySelectorAll('#beat:not([hidden]), .stage .metric, .stage button').forEach((o) => {
        const R = o.getBoundingClientRect();
        for (const it of items) { const [ox, oy] = ov(R, it.r); if (ox > 2 && oy > 2) out.push(`COVERED ${name(it)} by ${o.id || o.className}`); }
      });
      const sr = svg.getBoundingClientRect();
      for (const it of items) if (it.r.left < sr.left - 1 || it.r.right > sr.right + 1 || it.r.top < sr.top - 1) out.push(`CLIPPED ${name(it)}`);
      if (checkNodes) {
        for (const node of svg.querySelectorAll('.node:not(.is-hidden) .node__body')) {
          const rect = node.getBoundingClientRect();
          if (rect.left < sr.left - 1 || rect.right > sr.right + 1) out.push('CLIPPED node ' + node.closest('.node').dataset.id);
        }
      }
      return out;
    }, Boolean(lesson.steps[i].subtopic));
    if (hits.length) { console.log(`step ${i + 1} (${lesson.steps[i].short}) beat ${k}:`); hits.forEach((h) => console.log('   ' + h)); total += hits.length; }
  }
}
console.log(`\n${id}: ${total} overlaps at ${W}×${H}${errs.length ? `, page errors: ${[...new Set(errs)].join(' | ')}` : ''}`);
await b.close();
process.exit(total || errs.length ? 1 : 0);

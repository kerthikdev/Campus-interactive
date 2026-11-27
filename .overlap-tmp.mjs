// Walk every beat of Linux Basics and list text items whose screen boxes overlap.
import { chromium } from 'playwright';
const lesson = (await import('./interactive/linux/src/lessons/ch01-foundations.js')).default.basics;
const W = +(process.argv[2] || 1440), H = +(process.argv[3] || 900);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: W, height: H } });
let total = 0;
for (let i = 0; i < lesson.steps.length; i++) {
  const times = [0, ...(lesson.steps[i].reveal || []).map((r) => r.after)];
  await p.goto('about:blank'); await p.goto(`http://localhost:4199/linux/#/basics/${i + 1}`);
  const t0 = Date.now();
  for (const [k, t] of times.entries()) {
    await p.waitForTimeout(Math.max(0, t + 1300 - (Date.now() - t0)));
    const hits = await p.evaluate(() => {
      const svg = document.querySelector('#stage-svg');
      const vis = (e) => { for (let n = e; n && n !== svg; n = n.parentElement) { const cs = getComputedStyle(n); if (n.classList?.contains('is-hidden') || cs.display === 'none' || +cs.opacity < 0.3) return false; } return true; };
      const items = [];
      const add = (e, kind) => { if (!vis(e)) return; const r = (e.querySelector?.('.pill__bg') || e).getBoundingClientRect(); if (r.width < 2) return; const txt = (e.textContent || '').trim().slice(0, 28); items.push({ kind, txt, node: e.closest('.node')?.dataset.id || '', r }); };
      svg.querySelectorAll('.pill').forEach((e) => add(e, e.classList.contains('pill--tag') ? 'tag' : e.classList.contains('pill--badge') ? 'badge' : e.classList.contains('pill--flow') ? 'edge/flow label' : 'label'));
      svg.querySelectorAll('.node__label, .node__sub').forEach((e) => add(e, e.classList.contains('node__sub') ? 'sub' : 'name'));
      svg.querySelectorAll('.zone__label').forEach((e) => add(e, 'zone label'));
      svg.querySelectorAll('.node__x').forEach((e) => { if (e.closest('.node')?.classList.contains('is-down')) add(e, 'x-mark'); });
      const out = [];
      // text partly hidden behind another node's box (inner diamond area, so corners don't count)
      svg.querySelectorAll('.node:not(.is-hidden) .node__body').forEach((body) => {
        const id = body.closest('.node').dataset.id, R = body.getBoundingClientRect();
        const inner = { left: R.left + R.width * 0.22, right: R.right - R.width * 0.22, top: R.top + R.height * 0.12, bottom: R.bottom - R.height * 0.2 };
        for (const it of items) {
          if (it.node === id) continue;
          const ox = Math.min(inner.right, it.r.right) - Math.max(inner.left, it.r.left), oy = Math.min(inner.bottom, it.r.bottom) - Math.max(inner.top, it.r.top);
          if (ox > 3 && oy > 3) out.push(`${it.kind} "${it.txt}"${it.node ? ' @' + it.node : ''}  behind/over node box @${id}  (${ox.toFixed(0)}×${oy.toFixed(0)}px)`);
        }
      });
      // text covered by the HTML overlays (caption, metric cards, buttons)
      document.querySelectorAll('#beat:not([hidden]), .stage .metric, .stage button').forEach((o) => {
        const R = o.getBoundingClientRect();
        for (const it of items) {
          const ox = Math.min(R.right, it.r.right) - Math.max(R.left, it.r.left), oy = Math.min(R.bottom, it.r.bottom) - Math.max(R.top, it.r.top);
          if (ox > 2 && oy > 2) out.push(`COVERED ${it.kind} "${it.txt}" by ${o.id || o.className}`);
        }
      });
      for (let a = 0; a < items.length; a++) for (let c = a + 1; c < items.length; c++) {
        const A = items[a], B = items[c];
        if (A.node && A.node === B.node && ['name', 'sub'].includes(A.kind) && ['name', 'sub'].includes(B.kind)) continue;
        const ox = Math.min(A.r.right, B.r.right) - Math.max(A.r.left, B.r.left), oy = Math.min(A.r.bottom, B.r.bottom) - Math.max(A.r.top, B.r.top);
        if (ox > 2 && oy > 2) out.push(`${A.kind} "${A.txt}"${A.node ? ' @' + A.node : ''}  ×  ${B.kind} "${B.txt}"${B.node ? ' @' + B.node : ''}  (${ox.toFixed(0)}×${oy.toFixed(0)}px)`);
      }
      // text clipped by the stage edges
      const sr = svg.getBoundingClientRect();
      for (const it of items) if (it.r.left < sr.left - 1 || it.r.right > sr.right + 1 || it.r.top < sr.top - 1) out.push(`CLIPPED ${it.kind} "${it.txt}"`);
      return out;
    });
    if (hits.length) { console.log(`step ${i + 1} (${lesson.steps[i].short}) beat ${k}:`); hits.forEach((h) => console.log('   ' + h)); total += hits.length; }
  }
}
console.log(`\n${total} overlaps at ${W}×${H}`);
await b.close();

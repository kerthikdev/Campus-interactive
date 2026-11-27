import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { filesystems } from '../../interactive/linux/src/lessons/_filesystem-management.js';
import allLabs from '../../interactive/linux/src/practice-data/filesystems.json' with { type: 'json' };

const home = 'http://localhost:4170/linux/';
const labs = allLabs.filter(({ id }) => id.startsWith('learn-filesystems-'));
const browser = await chromium.launch();
async function verifyLesson(width, height) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  const chapter = page.locator('#tree .chapter.is-here');
  const activeLink = chapter.locator('.lesson-link.is-active');
  await page.goto(home + '#/filesystems/0');
  assert.equal(await activeLink.getAttribute('href'), '#/filesystems/1');
  let seen = 0;
  for (const [i, step] of filesystems.steps.entries()) {
    await page.goto(home + '#/filesystems/' + (i + 1));
    await page.locator('#beat-controls [data-beat]').first().waitFor();
    assert.match(await chapter.locator('.chapter__name').textContent(), /File System Management/);
    if (i < 11) assert.equal(await activeLink.getAttribute('href'), '#/filesystems/' + (i + 1));
    assert.equal(await page.locator(`[data-step="${i}"]`).getAttribute('aria-current'), 'step');
    assert.equal(await page.locator('#beat-controls [data-beat]').count(), step.beatLabels.length);
    assert.deepEqual(await page.locator('#metrics [data-metric]').evaluateAll((items) => items.map((item) => item.dataset.metric)),
      step.metricDefinitions.map(({ id }) => id));
    const next = page.locator(width > 750 ? '#next-btn' : '#m-next');
    assert.equal(await next.evaluate((el) => {
      const container = el.closest('.guide__card, .mobile-nav').getBoundingClientRect();
      return el.getBoundingClientRect().right <= container.right - 7;
    }), true);
    for (const [j, beat] of [step, ...step.reveal].entries()) {
      const button = page.locator(`#beat-controls [data-beat="${j}"]`);
      await button.click();
      assert.equal(await button.getAttribute('aria-current'), 'step');
      assert.equal(await page.locator('#beat-text').innerHTML(), beat.caption);
      assert.deepEqual(await page.locator('#term-transcript .term-line').allTextContents(),
        beat.panels[0].lines.map((line) => line.replace(/^! /, '')));
      for (const metric of step.metricDefinitions) {
        const value = beat.metrics[metric.id]?.v ?? beat.metrics[metric.id];
        assert.equal(await page.locator(`[data-metric="${metric.id}"] .metric__value`).textContent(), value);
      }
      for (const [id, tag] of Object.entries(beat.tags ?? {})) {
        const highlight = page.locator(`.node[data-id=${JSON.stringify(id)}]:not(.is-hidden)`);
        assert.match(await highlight.textContent(), new RegExp(tag.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
      }
      assert.equal(await page.locator('#beat').evaluate((el) => {
        const container = el.closest('#stage-card').getBoundingClientRect();
        const box = el.getBoundingClientRect();
        const text = el.querySelector('#beat-text').getBoundingClientRect();
        const legend = container.bottom;
        return box.right <= container.right && box.bottom <= legend && text.bottom <= box.bottom + 1;
      }), true, beat.caption);
      const overlaps = await page.evaluate(() => {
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
      return out;
    });
      assert.deepEqual(overlaps, [], step.short + " beat " + (j + 1));
      if (j === 0 || j === step.reveal.length ||
        (i === 4 && [1, 3].includes(j)) || (i === 6 && j === 2) || (i === 9 && j === 1)) {
        await page.screenshot({ path: `tmp/filesystem-qa/${width}-s${i + 1}-b${j + 1}.png` });
      }
      seen++;
    }
  }
  await page.goto(home + '#/filesystems/5');
  const table = page.locator('.filesystem-table');
  assert.equal(await table.getByRole('row').count(), 7);
  await table.scrollIntoViewIfNeeded();
  assert.equal(await table.evaluate((el) => {
    const holder = el.parentElement;
    return holder.scrollWidth <= holder.clientWidth + 1;
  }), true, 'table fits at ' + width);
  await table.screenshot({ path: 'tmp/filesystem-qa/table-' + width + '.png' });
  await page.goto(home + '#/filesystems/1');
  assert.equal(await page.locator('#learn-theory').getAttribute('href'), '#/practice/theory/m06');
  assert.equal(await page.locator('#learn-practice').getAttribute('href'), '#/practice/filesystems');
  assert.deepEqual(errors, []);
  console.log(`${width}×${height}: ${seen} beats, transcript/caption/metrics, highlights, navigation and overlap verified`);
  await page.close();
}
async function verifyLabs() {
  const page = await browser.newPage({viewport: {width: 1440, height: 900}});
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const lab of labs) {
    await page.goto(home + '#/practice/filesystems/' + lab.id);
    const input = page.getByRole('textbox', { name: 'Lab shell input' });
    await input.waitFor();
    const goals = page.locator('#lab-hint-goal');
    const hint = page.locator('#lab-hint');
    const answer = page.locator('#lab-hint-text');
    for (const [i, levels] of lab.hints.entries()) {
      await goals.selectOption(String(i));
      await hint.evaluate((button) => { for (let j = 0; j < 3; j++) button.click(); });
      const full = await answer.textContent();
      assert.equal(full, levels[2]);
      for (const command of full.split('\n')) {
        await input.fill(command);
        await page.locator('.lab-run').evaluate((button) => button.click());
      }
    }
    const status = page.locator('#lab-status');
    assert.match(await status.textContent(), /^Lab complete/, lab.id);
    assert.equal(await page.getByRole('link', { name: 'Review the lesson' }).getAttribute('href'), lab.learnLink);
    await page.reload();
    await status.waitFor();
    assert.match(await status.textContent(), /^Lab complete/, lab.id);
    console.log(lab.id + ': hints completed all goals and progress survived reload');
  }
  assert.deepEqual(errors, []);
  await page.close();
}
try {
  const results = await Promise.allSettled([verifyLesson(1440, 900), verifyLesson(1280, 720), verifyLesson(400, 860), verifyLabs()]);
  results.forEach((result, index) => {
    if (result.status === 'rejected') {
      console.error('Browser run ' + index, result.reason);
      process.exitCode = 1;
    }
  });
} finally { await browser.close(); }

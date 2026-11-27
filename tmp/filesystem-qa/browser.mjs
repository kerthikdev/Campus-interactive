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
      if (j === 0 || j === step.reveal.length ||
        (i === 4 && [1, 3].includes(j)) || (i === 6 && j === 2) || (i === 9 && j === 1)) {
        await page.screenshot({ path: `tmp/filesystem-qa/${width}-s${i + 1}-b${j + 1}.png` });
      }
      seen++;
    }
  }
  await page.goto(home + '#/filesystems/1');
  assert.equal(await page.locator('#learn-theory').getAttribute('href'), '#/practice/theory/m06');
  assert.equal(await page.locator('#learn-practice').getAttribute('href'), '#/practice/filesystems');
  assert.deepEqual(errors, []);
  console.log(`${width}×${height}: ${seen} beats, transcript/caption/metrics, highlights and navigation verified`);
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
  const results = await Promise.allSettled([verifyLesson(1440, 900), verifyLesson(400, 860), verifyLabs()]);
  results.forEach((result, index) => {
    if (result.status === 'rejected') {
      console.error('Browser run ' + index, result.reason);
      process.exitCode = 1;
    }
  });
} finally { await browser.close(); }

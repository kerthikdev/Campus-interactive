import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { SECTIONS } from '../../interactive/linux/src/sections.js';
import ch01 from '../../interactive/linux/src/lessons/ch01-foundations.js';
import ch02 from '../../interactive/linux/src/lessons/ch02-users.js';
import ch03 from '../../interactive/linux/src/lessons/ch03-processes.js';
import ch04 from '../../interactive/linux/src/lessons/ch04-storage.js';
import { withAuditNotes } from '../../interactive/linux/src/lessons/_audit-content.js';

const home = 'http://localhost:4170/linux/';
const course = SECTIONS.slice(0, 11);
const data = { ...ch01, ...ch02, ...ch03, ...ch04 };
const browser = await chromium.launch();
function observe(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (e) => { if (e.type() === 'error') errors.push(e.text()); });
  return errors;
}
async function lessons(width, height) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
  const errors = observe(page);
  const cropped = [];
  let stepsSeen = 0, beatsSeen = 0;
  for (const [id, , items] of course) {
    const lesson = withAuditNotes(id, data[id]);
    await page.goto(home + '#/' + id + '/0');
    assert.equal(await page.locator('[data-step="0"]').getAttribute('aria-current'), 'step', id);
    for (const [index, step] of lesson.steps.entries()) {
      await page.goto(home + '#/' + id + '/' + (index + 1));
      const progress = page.locator('[data-step="' + index + '"]');
      assert.equal(await progress.getAttribute('aria-current'), 'step', id + ' step ' + (index + 1));
      if (index === 0 || items.some(([, i]) => i === index)) {
        const active = page.locator('#tree .chapter.is-here .lesson-link.is-active');
        assert.equal(await active.getAttribute('href'), '#/' + id + '/' + (index + 1), id);
      }
      assert.equal(await page.locator('#learn-practice').getAttribute('href'), '#/practice/' + id);
      if (step.beatLabels) {
        for (const [beatIndex, frame] of [step, ...step.reveal].entries()) {
          await page.locator('#beat-controls [data-beat="' + beatIndex + '"]').click();
          assert.equal(await page.locator('#beat-text').innerHTML(), frame.caption, id);
          const panel = frame.panels?.find(({ term }) => term);
          if (panel) {
            assert.deepEqual(await page.locator('#term-transcript .term-line').allTextContents(),
              panel.lines.map((line) => line.replace(/^! /, '')), id);
          }
          const tooWide = await page.locator('#stage-card').evaluate((e) => {
            const width = document.documentElement.clientWidth;
            return e.getBoundingClientRect().right > width + 1;
          });
          if (tooWide) cropped.push(id + '/' + (index + 1) + ' beat ' + (beatIndex + 1));
          beatsSeen++;
        }
      }
      if ([0, 3].includes(index) && (width === 1440 || width === 400)) {
        await page.locator('#stage-card').screenshot({ path: 'tmp/audit/' + id + '-' + width + '-' + index + '.png' });
      }
      stepsSeen++;
    }
  }
  assert.deepEqual(errors, []);
  assert.deepEqual(cropped, []);
  console.log(width + '×' + height + ': ' + stepsSeen + ' lesson routes, ' + beatsSeen + ' selectable beats, sidebar links, captions and transcripts');
  await page.close();
}
async function links() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = observe(page);
  let auditLabs = 0, references = 0;
  for (const [id] of course) {
    const labs = JSON.parse(readFileSync('interactive/linux/src/practice-data/' + id + '.json'));
    const newLabs = labs.filter(({ id: lab }) => lab.startsWith('audit-'));
    for (const lab of newLabs) {
      await page.goto(home + '#/practice/' + id + '/' + lab.id);
      const status = page.locator('#lab-status');
      await status.waitFor();
      const review = page.getByRole('link', { name: 'Review the lesson' });
      assert.equal(await review.getAttribute('href'), lab.learnLink, lab.id);
      const input = page.getByRole('textbox', { name: 'Lab shell input' });
      for (const command of lab.solution) {
        await input.fill(command);
        await page.locator('.lab-run').click();
      }
      assert.match(await status.textContent(), /^Lab complete/, lab.id);
      await review.click();
      const step = Number(lab.learnLink.split('/').at(-1)) - 1;
      assert.equal(await page.locator('[data-step="' + step + '"]').getAttribute('aria-current'), 'step', lab.id);
      auditLabs++;
    }
    for (const lab of labs) {
      const match = lab.learnLink?.match(/^#\/([^/]+)\/(\d+)$/);
      assert.ok(match && data[match[1]]?.steps[Number(match[2]) - 1], lab.id);
      references++;
    }
  }
  assert.deepEqual(errors, []);
  console.log(references + ' valid lab review destinations, ' + auditLabs + ' new labs completed and opened their review pages');
  await page.close();
}
try {
  const results = await Promise.allSettled([lessons(1440, 900), lessons(1280, 720), lessons(400, 860), links()]);
  for (const result of results) if (result.status === 'rejected') { console.error(result.reason); process.exitCode = 1; }
} finally { await browser.close(); }

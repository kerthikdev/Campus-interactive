import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { topicOrder, topicRoute, topicTheoryRoute } from '../../interactive/linux/src/lesson-order.js';
import topics from '../../interactive/linux/src/lessons/_subtopics-data.json' with { type: 'json' };

const home = 'http://localhost:4170/linux/';
const browser = await chromium.launch();
const errorLog = [];
function shortCaption(value) { return value.trim().replace(/\s+/g, ' '); }
async function verify(width, height) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
  page.on('pageerror', error => errorLog.push(error.message));
  const open = hash => page.goto(home + hash);
  let visited = 0;
  for (const [section, steps] of Object.entries(topicOrder)) {
    for (const [, id, title] of steps) {
      const hash = topicRoute(section, id);
      await open(hash);
      await page.locator('#lesson-title').filter({ hasText: title }).waitFor();
      assert.equal(await page.locator('#tree .lesson-link.is-active').textContent().then(shortCaption), title);
      assert.equal(await page.locator('#learn-theory').getAttribute('href'), '#/practice/theory/' + topicTheoryRoute(section, id));
      for (const [i, frame] of topics[id].frames.entries()) {
        await page.locator('#beat-controls [data-beat="' + i + '"]').click();
        assert.match(await page.locator('#beat-text').textContent(), new RegExp('^' + (i + 1) + ' · '));
        assert.ok((await page.locator('#beat-text').textContent()).includes(frame.caption), id + ' caption');
        assert.deepEqual(await page.locator('#term-transcript .term-line').allTextContents(),
          frame.lines.map(line => line.startsWith('! ') ? line.slice(2) : line), id + ' terminal');
      }
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
      assert.equal(overflow, false, id + ' viewport overflow');
      if (['pipes','acls','edit-unit','resize'].includes(id)) await page.locator('#lesson-scene').screenshot({ path: 'tmp/subtopics/' + id + '-' + width + '.png' });
      const readTheory = await page.locator('#learn-theory').getAttribute('href');
      await open(readTheory);
      await page.getByRole('heading', { name: title, exact: true }).waitFor();
      await page.getByRole('link', { name: 'Open the animated lesson and practice' }).click();
      await page.locator('#lesson-title').filter({ hasText: title }).waitFor();
      const linkToLabs = await page.locator('#learn-practice').getAttribute('href');
      await open(linkToLabs);
      const card = page.locator('.lab-main a[href="#/practice/' + section + '/topic-' + section + '-' + id + '-guided"]');
      await card.click();
      await page.getByRole('link', { name: 'Review the lesson' }).click();
      await page.locator('#lesson-title').filter({ hasText: title }).waitFor();
      assert.ok(page.url().endsWith(hash));
      visited++;
    }
  }
  assert.deepEqual(errorLog, []);
  await page.close();
  console.log(width + '×' + height + ' · ' + visited + ' topics, all four beats, theory and practice round trips passed');
}

try {
  await Promise.all([verify(1440, 900), verify(400, 860)]);
} finally { await browser.close(); }

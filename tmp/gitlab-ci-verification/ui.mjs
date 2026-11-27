import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { lessonById } from '../../interactive/cicd/src/course.js';

const id = process.argv[2];
const base = 'http://127.0.0.1:' + (process.env.CICD_TEST_PORT || 4192) + '/cicd/';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: {width:1280,height:720}, reducedMotion:'reduce' });
try {
  let lowestBar = 0;
  for (let step = 1; step <= (process.env.OVERVIEW_ONLY ? 1 : lessonById(id).steps.length); step++) {
    await page.goto(base + '#/' + id + '/' + step);
    await page.locator('.stage--interactive #stage-svg[viewBox]').waitFor();
    await page.evaluate(() => document.fonts.ready);
    for (const beat of [0,5]) {
      await page.locator('.beat-chip').nth(beat).click();
      const floor = await page.evaluate(() => {
        const pane = document.querySelector('#learn-view');
        pane.scrollTop = 0;
        return Math.round(document.querySelector('#stage-transport').getBoundingClientRect().bottom);
      });
      lowestBar = Math.max(floor,lowestBar);
      assert.equal(await page.locator('#diagram-progress').getAttribute('value'),String(beat+1));
    }
  }
  await page.goto(base + '#/' + id + '/1');
  await page.reload();
  await page.locator('.beat-chip[aria-current]').waitFor();
  await page.keyboard.press('Space');
  assert.equal(await page.locator('#pause-btn').getAttribute('aria-pressed'), 'true');
  await page.keyboard.press('.');
  assert.equal(await page.locator('#diagram-progress').getAttribute('value'), '2');
  await page.keyboard.press(',');
  assert.equal(await page.locator('#diagram-progress').getAttribute('value'), '1');
  await page.keyboard.press('.');
  assert.equal(await page.locator('#diagram-progress').getAttribute('value'), '2');
  for (let i = 0; i < 90 && !(await page.locator('.node:focus').count()); i++) await page.keyboard.press('Tab');
  assert.equal(await page.locator('.node:focus').count(),1);
  await page.keyboard.press('Enter');
  const card = page.locator('#diagram-node-card');
  assert.ok(await card.isVisible());
  assert.ok((await card.locator('#diagram-node-note').textContent()).trim().length > 35);
  assert.ok((await card.locator('#diagram-node-command').textContent()).trim().length > 0);
  await page.screenshot({path:'tmp/github-actions-verification/node-card.png'});
  await page.keyboard.press('Escape');
  assert.ok(await card.isHidden());
  assert.equal(await page.locator('.node:focus').count(),1);
  const svg = page.locator('#stage-svg');
  const fitted = await svg.getAttribute('viewBox');
  await page.keyboard.press('+');
  const zoomed = await svg.getAttribute('viewBox');
  assert.notEqual(zoomed,fitted);
  await page.keyboard.press('.');
  assert.equal(await page.locator('#diagram-progress').getAttribute('value'),'3');
  assert.equal(await svg.getAttribute('viewBox'),zoomed);
  await page.keyboard.press('0');
  assert.notEqual(await svg.getAttribute('viewBox'),zoomed);
  assert.equal(await page.locator('.packet').count(),0);
  console.log(id,'keyboard, playback and Fit verified; lowest playback-bar edge at 1280×720:',lowestBar);
  assert.ok(lowestBar <= 708, 'playback bar below the visible pane');
} finally {
  await browser.close();
}

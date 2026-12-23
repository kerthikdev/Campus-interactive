import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';

const origin = process.env.LINUX_QA_ORIGIN ?? 'http://127.0.0.1:4191';
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL });
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const menu = page.locator('#menu-btn');
  async function check(width, pinned) {
    await page.locator('#learn-view .stage').waitFor();
    const { x, width: lesson } = await page.locator('#learn-view').boundingBox();
    const stage = await page.locator('#learn-view .stage').boundingBox();
    const sidebar = await page.locator('#sidebar').boundingBox();
    console.log({ width, pinned, x, lesson, stage: stage.width });
    assert.equal(await menu.getAttribute('aria-expanded'), String(pinned));
    assert.ok(Math.abs(x - (pinned ? sidebar.width : 0)) < 2);
    assert.ok(Math.abs(x + lesson - width) < 2);
    assert.ok(stage.width > lesson / 2 && stage.height > 100);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  for (const width of [1900, 1440, 1200, 1199, 1024, 390]) {
    await page.setViewportSize({width, height: width === 390 ? 844 : 1000});
    await page.goto(origin + '/linux/#/processes/7');
    await check(width, width >= 1200);
    if (width < 1200) continue;
    await menu.click();
    await check(width, false);
    await page.reload();
    await check(width, false);
    await page.goto(origin + '/linux/#/basics/1');
    await page.locator('#learn-view h1').filter({hasText: /Linux at a glance/i}).waitFor();
    await check(width, false);
    await menu.click();
    await check(width, true);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}

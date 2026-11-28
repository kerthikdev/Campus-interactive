import assert from 'node:assert/strict';
import { chromium } from '../../../learnhub/node_modules/playwright/index.mjs';

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const origin = process.env.LINUX_QA_ORIGIN ?? 'http://127.0.0.1:4187';
  await page.goto(`${origin}/linux/?theme=light#/basics/1`);
  const pause = page.locator('#pause-btn');
  await pause.focus();
  await page.keyboard.press('Space');
  assert.equal(await pause.innerText(), 'Play');

  await page.locator('#theme-btn').focus();
  await page.keyboard.press('Space');
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  assert.equal(await pause.innerText(), 'Play');

  await page.locator('body').click({ position: { x: 1, y: 1 } });
  await page.keyboard.press('Space');
  assert.equal(await pause.innerText(), 'Pause');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${origin}/linux/#/basics/4`);
  await page.locator('#beat-controls [data-beat="2"]').click();
  const command = page.locator('[data-metric="cmd"] .metric__value');
  assert.match(await command.innerText(), /strace/);
  assert.match(await page.locator('#term-shell').innerText(), /Example output/);
  assert.ok(await command.evaluate(node =>
    node.scrollWidth <= node.clientWidth + 1 && node.getBoundingClientRect().height > 16),
  'Long commands should wrap and fit in the Basics mobile metric');

} finally {
  await browser.close();
}

import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch();
try {
  const fixture = await browser.newPage();
  let substituted = false;
  await fixture.route(/\/cicd\/src\/course\.js(?:\?|$)/, async (route) => {
    const response = await route.fetch();
    substituted = true;
    await route.fulfill({ response, body: (await response.text()) + '\nLESSONS[0].steps[0].reveal = [];\n' });
  });
  await fixture.goto('http://127.0.0.1:4197/cicd/#/concepts/1');
  await fixture.waitForSelector('#g-title:text-is("From commit to production")');
  assert.ok(substituted);
  assert.ok(await fixture.locator('#stage-caption').isHidden());
  assert.ok(await fixture.locator('#beat-controls').isHidden());
  assert.ok(await fixture.locator('#term-card').isVisible());
  await fixture.locator('#next-btn').click();
  await fixture.waitForSelector('#stage-caption:not([hidden])');
  assert.equal(await fixture.locator('.beat-chip').count(), 5);
  console.log('PASS — Static step hides captions and chips, and next animated step restores them.');

  for (const port of [4170, 4173]) {
    const page = await browser.newPage();
    await page.goto('http://localhost:' + port + '/#/devops');
    const card = page.locator('article.course').filter({
      has: page.getByRole('heading', { name: 'CI/CD', exact: true }),
    });
    await card.waitFor({ timeout: 6000 });
    const text = await card.innerText();
    assert.match(text, /10 topics · 64 steps/i);
    assert.match(text, /10 topics · 44 subtopics/i);
    await card.getByRole('link', { name: 'Open', exact: true }).click();
    await page.waitForSelector('#stage-caption:not([hidden])');
    await page.locator('#full-btn').click();
    await page.waitForFunction(() => document.fullscreenElement?.id === 'stage-card');
    await page.locator('#full-btn').click();
    await page.waitForFunction(() => !document.fullscreenElement);
    assert.ok(await page.locator('#learn-list li').count());
    assert.ok(JSON.parse(await page.evaluate(() => localStorage.getItem('cicd:progress'))).concepts >= 0);
    console.log('PASS — Dashboard ' + port + ' shows 10 topics, 44 subtopics and 64 steps; Open, Full screen and progress work.');
    await page.close();
  }

  const reduced = await browser.newPage({ reducedMotion: 'reduce' });
  await reduced.goto('http://localhost:4173/cicd/#/concepts/2');
  await reduced.waitForSelector('[data-beat="4"][aria-current="step"]');
  await reduced.locator('#replay-btn').click();
  await reduced.waitForSelector('[data-beat="0"][aria-current="step"]');
  await reduced.waitForSelector('[data-beat="1"][aria-current="step"]');
  console.log('PASS — Reduced motion starts with the completed scene and Replay still advances captions.');
} finally {
  await browser.close();
}

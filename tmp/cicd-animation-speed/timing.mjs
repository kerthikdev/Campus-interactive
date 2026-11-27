import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(process.env.CICD_URL ?? 'http://127.0.0.1:4211/cicd/#/software-delivery/2');
  await page.locator('.beat-chip').nth(3).waitFor();
  const runs = [];
  for (const speed of ['1', '0.5', '1.5']) {
    await page.locator('#diagram-speed').selectOption(speed);
    await page.locator('.beat-chip').nth(2).click();
    const timing = await page.evaluate(async () => {
      document.querySelectorAll('.beat-chip')[3].click();
      const link = document.querySelector('.edge[data-from="design"][data-to="develop"]');
      const arrow = parseFloat(getComputedStyle(link).animationDuration) * 1000;
      document.querySelector('#pause-btn').click();
      let start;
      const positions = [];
      const packet = document.querySelector('.packet');
      await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => reject(new Error('Packet timed out')), 6000);
        function sample(now) {
          const position = packet.getAttribute('transform');
          if (position && packet.style.display !== 'none') {
            start ??= now;
            positions.push(position);
          } else if (start !== undefined) {
            clearTimeout(timeout);
            resolve();
            return;
          }
          requestAnimationFrame(sample);
        }
        requestAnimationFrame(sample);
      });
      return { arrow, travel: performance.now() - start, positions: new Set(positions).size };
    });
    runs.push({ speed: Number(speed), ...timing });
  }
  console.log(JSON.stringify(runs, null, 2));
  if (process.env.VERIFY) {
    for (const { speed, arrow, travel, positions } of runs) {
      assert.ok(Math.abs(arrow * speed - 240) < 5, 'Arrow timing did not follow playback speed');
      assert.ok(Math.abs(travel * speed - 600) < 160, 'Packet travel exceeded the expected normal speed');
      assert.ok(positions > 5, 'Packet did not move across the connector');
    }
    await page.locator('#diagram-speed').selectOption('1');
    await page.locator('.beat-chip').nth(3).click();
    const packet = page.locator('.packet');
    await page.waitForFunction(() => document.querySelector('.packet')?.hasAttribute('transform'));
    const frozen = await packet.getAttribute('transform');
    await page.waitForTimeout(260);
    assert.equal(await packet.getAttribute('transform'), frozen);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.locator('.beat-chip').nth(3).click();
    assert.equal(await page.locator('.packet').count(), 0);
    assert.deepEqual(errors, []);
  }
} finally {
  await browser.close();
}

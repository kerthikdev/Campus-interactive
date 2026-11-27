import assert from 'node:assert/strict';
import { chromium, firefox, webkit } from 'playwright';
const engines = { Chromium: chromium, Firefox: firefox, WebKit: webkit };
for (const [engine, driver] of Object.entries(engines)) {
  const browser = await driver.launch(engine === 'Chromium' ? { ignoreDefaultArgs: ['--hide-scrollbars'] } : {});
  try {
    const page = await browser.newPage({ viewport: { width: 1710, height: 895 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const theme of ['light', 'dark']) {
      await page.goto('http://localhost:4170/linux/?theme=' + theme + '#/practice/theory/m03/p3/s1');
      await page.locator('#theory-topic-title').waitFor();
      const details = await page.evaluate(() => {
        const article = document.querySelector('#theory-reading');
        const panes = [...document.querySelectorAll('.theory-layout--workspace > .theory-desktop-contents, #theory-reading, .theory-rail')];
        return { theme: document.documentElement.dataset.theme,
          outer: document.querySelector('#other-view').scrollHeight - document.querySelector('#other-view').clientHeight,
          panes: panes.map(pane => ({
            colors: getComputedStyle(pane).scrollbarColor,
            reserved: pane.offsetWidth - pane.clientWidth,
            width: getComputedStyle(pane, '::-webkit-scrollbar').width,
            scrolls: pane.scrollHeight > pane.clientHeight,
          })),
          notes: !!document.querySelector('.theory-rail [data-key-notes]'),
          active: document.activeElement?.id,
          indicators: document.querySelectorAll('.theory-scroll-indicator:not([hidden])').length,
        };
      });
      assert.equal(details.theme, theme);
      assert.equal(details.outer, 0);
      assert.deepEqual(details.panes.slice(0, 2).map(pane => pane.scrolls), [true, true]);
      assert.ok(details.panes.every(pane => pane.width === '10px' || pane.colors !== 'auto'));
      if (engine === 'Firefox' && details.panes[1].reserved <= 2) assert.ok(details.indicators >= 2);
      assert.equal(details.notes, true);
      assert.equal(details.active, 'theory-topic-title');
      await page.locator('#theory-reading').evaluate(el => { el.scrollTop = 150; });
      await page.waitForFunction(() => document.querySelector('.theory-reading-progress')?.value > 0);
      const jump = page.locator('.theory-rail [data-heading]').last();
      await jump.click();
      await page.waitForFunction(id => document.activeElement?.id === id, await jump.getAttribute('data-heading'));
      await page.screenshot({ path: 'tmp/theory-reader/' + engine.toLowerCase() + '-1710-' + theme + '.png' });
      console.log(engine, theme, 'scrollbars:', JSON.stringify(details.panes));
    }
    await page.setViewportSize({ width: 390, height: 895 });
    await page.reload();
    await page.locator('#theory-topic-title').waitFor();
    await page.getByRole('button', { name: 'Contents', exact: true }).click();
    await page.locator('.theory-drawer a[aria-current="page"]').waitFor();
    await page.locator('.theory-drawer').getByRole('button', { name: 'Close' }).click();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
    assert.deepEqual(errors, []);
    console.log(engine, '390px drawer and page width passed');
  } finally {
    await browser.close();
  }
}

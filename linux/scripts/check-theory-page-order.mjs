import assert from 'node:assert/strict';
import { chromium } from '../../../learnhub/node_modules/playwright/index.mjs';

const origin = process.env.LINUX_QA_ORIGIN ?? 'http://localhost:4170';
const base = new URL('/linux/', origin).href;
const browser = await chromium.launch();
try {
  const index = await browser.newPage();
  await index.goto(base + '#/practice/theory/basics', { waitUntil: 'domcontentloaded' });
  const sections = index.locator('.theory-desktop-contents [data-theory-section]');
  await sections.first().waitFor({ state: 'attached' });
  const ids = await sections.evaluateAll(items => items.map(item => item.dataset.theorySection));
  await index.close();
  assert.equal(ids.length, 32);

  const counts = await Promise.all(Array.from({ length: 4 }, async (_, worker) => {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    let total = 0;
    try {
      for (const id of ids.filter((_, i) => i % 4 === worker)) {
        await page.goto(base + '#/practice/theory/' + id, { waitUntil: 'domcontentloaded' });
        const list = page.locator(`.theory-desktop-contents [data-theory-section="${id}"] [data-theory-topics] a`);
        await list.first().waitFor({ state: 'attached' });
        const order = await list.evaluateAll(rows => rows.map(row => row.getAttribute('href')));
        assert.equal(new Set(order).size, order.length, id);
        for (const [i, route] of order.entries()) {
          await page.evaluate(hash => { location.hash = hash; }, route);
          const selected = page.locator(`.theory-desktop-contents a[aria-current="page"][href="${route}"]`);
          await selected.waitFor({ state: 'attached' });
          const pager = page.getByRole('navigation', { name: 'Next and previous theory topics' });
          for (const [offset, name] of [[-1, /Previous/], [1, /Next/]]) {
            const link = pager.getByRole('link', { name });
            const target = order[i + offset];
            if (target) assert.equal(await link.getAttribute('href'), target, route);
            else assert.equal(await link.count(), 0, route);
          }
        }
        total += order.length;
        console.log(`${id}: ${order.length} pages`);
      }
      assert.deepEqual(errors, []);
      return total;
    } finally {
      await page.close();
    }
  }));
  assert.equal(counts.reduce((sum, count) => sum + count, 0), 1370);
  console.log('Previous and Next match the sidebar on all 1,370 pages.');
} finally {
  await browser.close();
}

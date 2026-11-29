import assert from 'node:assert/strict';
import { chromium } from '../../../learnhub/node_modules/playwright/index.mjs';

const origin = process.env.LINUX_QA_ORIGIN ?? 'http://127.0.0.1:4191';
const browser = await chromium.launch();
try {
  for (const [width, height] of [[1440, 900], [1280, 720], [390, 844], [320, 740]]) {
    const context = await browser.newContext({
      viewport: { width, height }, permissions: ['clipboard-read', 'clipboard-write'],
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(origin + '/linux/#/practice/lab/theory-guided-basics?topic=basics');
    const terminal = page.locator('.lab-terminal');
    await terminal.waitFor();
    const bounds = () => terminal.evaluate(element => {
      const terminalRect = element.getBoundingClientRect();
      const workspaceRect = element.closest('.lab-workspace').getBoundingClientRect();
      return [terminalRect.x - workspaceRect.x, terminalRect.y - workspaceRect.y, terminalRect.width, terminalRect.height];
    });
    const original = await bounds();
    const guide = page.getByRole('region', { name: 'Lab guide' });
    const tab = name => guide.getByRole('tab', { name, exact: true });

    await tab('Goals').focus();
    await page.keyboard.press('ArrowRight');
    assert.equal(await tab('Hints').getAttribute('aria-selected'), 'true');
    await guide.getByRole('button', { name: 'Show a nudge' }).click();
    assert.deepEqual(await bounds(), original);

    await tab('Verify').click();
    assert.equal(await guide.getByRole('heading', { name: 'Expected result' }).isVisible(), true);
    assert.deepEqual(await bounds(), original);

    await tab('Solution').click();
    assert.equal(await guide.getByRole('button', { name: 'Copy' }).count(), 0);
    await guide.getByText('Reveal solution').click();
    assert.equal(await guide.getByRole('button', { name: 'Copy' }).count(), 3);
    await guide.getByRole('button', { name: 'Copy' }).first().click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'uname -r');
    assert.deepEqual(await bounds(), original);

    const input = page.getByRole('textbox', { name: 'Lab shell input' });
    for (const command of ['uname -r', 'cat /etc/os-release', 'id -u']) {
      await input.fill(command);
      await page.getByRole('button', { name: 'Run', exact: true }).click();
    }
    await page.getByRole('button', { name: 'Check', exact: true }).click();
    assert.equal(await guide.getByRole('heading', { name: 'Why it works' }).isVisible(), true);
    assert.deepEqual(await bounds(), original);

    const jump = page.getByRole('button', { name: 'Lab guide ↓' });
    if (await jump.isVisible()) {
      await jump.click();
      assert.ok(await tab('Verify').evaluate(element => element === document.activeElement));
      await guide.getByRole('button', { name: 'Terminal ↑' }).click();
      assert.ok(await input.evaluate(element => element === document.activeElement));
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.reload();
    await page.waitForFunction(() => document.querySelector('#lab-status')?.textContent.startsWith('Lab complete'));
    await tab('Solution').click();
    await guide.getByText('Reveal solution').click();
    await page.getByText('More actions', { exact: true }).click();
    await page.locator('#lab-reset').click();
    await page.getByRole('dialog').getByRole('button', { name: 'Reset lab' }).click();
    await page.waitForFunction(() => document.querySelector('#lab-status')?.textContent.startsWith('0/'));
    assert.equal(await tab('Goals').getAttribute('aria-selected'), 'true');
    assert.equal(await page.locator('#lab-solution').evaluate(element => element.open), false);
    assert.deepEqual(errors, []);
    await context.close();
    console.log(`${width}×${height} passed`);
  }
} finally {
  await browser.close();
}

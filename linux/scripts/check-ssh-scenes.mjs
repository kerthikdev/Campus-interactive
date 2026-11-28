import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from '../../../learnhub/node_modules/playwright/index.mjs';

const base = process.env.SSH_SCENE_URL ?? 'http://127.0.0.1:4183/linux/';
const captures = process.env.SSH_SCENE_CAPTURES;
const select = (page, beat) => page.locator('#beat-controls button').nth(beat).evaluate(button => button.click());
const paint = page => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
const browser = await chromium.launch();
const failures = [], errors = [];
let views = 0;

async function open(viewport, reducedMotion = 'reduce') {
  const page = await browser.newPage({ viewport, reducedMotion });
  await page.route('https://fonts.**', route => route.fulfill({ status: 200, body: '' }));
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  return page;
}

try {
  if (captures) await mkdir(captures, { recursive: true });
  for (const [width, height] of [[1440, 900], [1280, 720], [390, 844]]) {
    for (const theme of ['light', 'dark']) {
      const page = await open({ width, height });
      for (let step = 1; step <= 7; step++) {
        await page.goto(`${base}?theme=${theme}&verify=${step}#/ssh/${step}`);
        const diagram = page.locator('.ssh-scene');
        await diagram.waitFor({ state: 'attached' });
        assert.equal(await page.locator('#stepper [aria-current=step]').getAttribute('data-step'), String(step - 1));
        const beats = await page.locator('#beat-controls button').count();
        assert.equal(await diagram.getAttribute('data-phase'), String(beats - 1));
        for (let beat = 0; beat < beats; beat++) {
          await select(page, beat);
          await paint(page);
          assert.equal(await diagram.getAttribute('data-phase'), String(beat));
          const issues = await diagram.evaluate(scene => {
            const problems = [], svg = scene.ownerSVGElement;
            const { x, y, width, height } = svg.viewBox.baseVal;
            const frame = new DOMRect(x, y, width, height);
            const scale = Math.abs(svg.getScreenCTM().a);
            const labels = [...scene.querySelectorAll('text')];
            const items = [...labels, ...scene.querySelectorAll('.ssh-object__art,.ssh-payload')].map(element => {
              const box = element.getBBox();
              const matrix = svg.getScreenCTM().inverse().multiply(element.getScreenCTM());
              const start = new DOMPoint(box.x, box.y).matrixTransform(matrix);
              const end = new DOMPoint(box.x + box.width, box.y + box.height).matrixTransform(matrix);
              return { element, a: new DOMRect(start.x, start.y, end.x - start.x, end.y - start.y) };
            });
            const name = element => element.textContent || element.closest('[data-object]')?.dataset.object || 'payload';
            for (const [index, { element, a }] of items.entries()) {
              if (a.left < frame.left || a.top < frame.top || a.right > frame.right || a.bottom > frame.bottom)
                problems.push('clipped ' + name(element));
              if (element.matches('text') && parseFloat(getComputedStyle(element).fontSize) * scale < 10)
                problems.push('small ' + name(element));
              for (const { element: other, a: b } of items.slice(index + 1)) {
                if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 &&
                    Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2)
                  problems.push(name(element) + ' overlaps ' + name(other));
              }
            }
            if (!labels.length || !scene.querySelector('.ssh-object__art')) problems.push('missing scene objects');
            if (scene.getAnimations({ subtree: true }).length) problems.push('reduced motion animated');
            if (svg.querySelector('.lvm-tile')) problems.push('text cards still rendered');
            return problems;
          });
          failures.push(...issues.map(issue => `${width} ${theme} step ${step} beat ${beat + 1} ${issue}`));
          if (captures) await page.locator('#stage-card').screenshot({
            path: join(captures, `${width}-${theme}-${step}-${beat + 1}.png`),
          });
          views++;
        }
      }
      await page.close();
    }
  }
  const page = await open({ width: 1440, height: 900 }, 'no-preference');
  await page.goto(`${base}#/ssh/4`);
  await select(page, 1);
  const cargo = page.locator('.ssh-payload');
  const position = () => cargo.evaluate(item => item.getBoundingClientRect().x);
  await page.waitForFunction(() => document.querySelector('.ssh-payload')?.getAnimations()[0]?.currentTime > 70);
  const early = await position();
  if (captures) await page.locator('#stage-card').screenshot({ path: join(captures, 'motion-early.png') });
  await page.waitForTimeout(410);
  const late = await position();
  assert.ok(late > early + 20, 'Upload must move toward the server.');
  if (captures) await page.locator('#stage-card').screenshot({ path: join(captures, 'motion-late.png') });
  await select(page, 3);
  await page.locator('#pause-btn').evaluate(button => button.click());
  await paint(page);
  const paused = await position();
  await page.waitForTimeout(140);
  assert.equal(await position(), paused);
  await select(page, 1);
  await page.evaluate(() => { document.querySelector('#stage-card').style.transform = 'translateY(2000px)'; });
  await page.waitForFunction(() => document.querySelector('#stage-svg').classList.contains('is-suspended'));
  assert.equal(await cargo.evaluate(el => el.getAnimations()[0]?.playState), 'paused');
  await page.evaluate(() => { document.querySelector('#stage-card').style.transform = ''; });
  await page.locator('#replay-btn').evaluate(button => button.click());
  assert.equal(await page.locator('.ssh-scene').getAttribute('data-phase'), '0');
  const first = page.locator('.ssh-object').first();
  await first.focus();
  assert.ok(await first.evaluate(el => document.activeElement === el && el.getAttribute('aria-label')));
  console.log(JSON.stringify({ views, errors, failures }, null, 2));
  assert.deepEqual(errors, []);
  assert.deepEqual(failures, []);
} finally {
  await browser.close();
}

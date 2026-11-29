import { mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { createServer } from 'vite';

const require = createRequire(import.meta.url);
const { chromium } = require('../../../learnhub/node_modules/playwright');
const out = resolve(process.env.QA_OUTPUT ?? '/tmp/linux-theory-image-qa');
const preview = process.env.QA_PREVIEW ?? 'http://127.0.0.1:4191/linux/';
const sectionIds = process.argv.slice(2);
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
let routes;
try {
  const { data, legacy } = await vite.ssrLoadModule('/src/practice/data.js');
  const guides = await legacy.loadTheoryGuides();
  routes = data.theory.flatMap(module => [
    ...guides.partsFor(module.id).flatMap(part => part.topics),
    ...module.topics.map(topic => ({ ...topic, route: module.id + '/' + topic.id })),
  ]);
} finally {
  await vite.close();
}
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const results = [];
const seen = new Map();
try {
  const scopedRoutes = routes.filter(({ route }) => !sectionIds.length || sectionIds.includes(route.split('/')[0]));
  const profiles = [[1440, 900, 'light'], [1024, 768, 'light'], [1024, 768, 'dark'],
    [390, 844, 'light'], [390, 844, 'dark']];
  for (const [width, height, theme] of profiles) {
    const page = await browser.newPage({ viewport: { width, height } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('requestfailed', request => {
      if (request.failure()?.errorText !== 'net::ERR_ABORTED') errors.push(request.url());
    });
    page.on('response', response => { if (response.status() >= 400) errors.push(response.url()); });
    const home = new URL(preview);
    home.searchParams.set('theme', theme);
    await page.goto(home.href + '#/practice/theory/' + scopedRoutes[0].route, { waitUntil: 'domcontentloaded' });
    for (const { route, title } of scopedRoutes) {
      errors.length = 0;
      const start = Date.now();
      const result = { route, title, width, theme, failures: [] };
      results.push(result);
      await page.evaluate(value => { location.hash = '#/practice/theory/' + value; }, route);
      const figure = page.locator(`figure[data-theory-route="${route}"]`);
      const svg = figure.locator(':scope > svg[role="img"]');
      try {
        await svg.waitFor({ timeout: 1800 });
      } catch {
        result.failures.push('Missing figure or route did not resolve');
        continue;
      }
      const state = await figure.evaluate(el => {
        const img = el.querySelector(':scope > svg');
        const viewport = img.getBoundingClientRect();
        const labels = [...img.querySelectorAll('.node__label,.node__sub,.pill--flow text')]
          .filter(node => node.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && node.getBoundingClientRect().width);
        const small = labels.filter(node => parseFloat(getComputedStyle(node).fontSize) *
          Math.hypot(node.getScreenCTM().a, node.getScreenCTM().b) < 11).map(node => node.textContent);
        const clipped = labels.filter(node => {
          const rect = node.getBoundingClientRect();
          return rect.left < viewport.left - 1 || rect.right > viewport.right + 1 ||
            rect.top < viewport.top - 1 || rect.bottom > viewport.bottom + 1;
        }).map(node => node.textContent);
        const bounds = labels.map(node => node.getBoundingClientRect());
        const overlaps = labels.flatMap((label, i) => bounds.slice(i + 1).flatMap((other, j) => {
          const rect = bounds[i];
          const width = Math.min(rect.right, other.right) - Math.max(rect.left, other.left);
          const height = Math.min(rect.bottom, other.bottom) - Math.max(rect.top, other.top);
          return width > 2 && height > 2 ? [label.textContent + ' / ' + labels[i + j + 1].textContent] : [];
        }));
        const arrows = img.querySelectorAll('.edges [marker-end]').length;
        return {
          small, clipped, overlaps, arrows, expected: Number(el.dataset.expectedArrows),
          name: img.getAttribute('aria-label'), caption: el.querySelector('figcaption span')?.textContent,
          title: el.querySelector('figcaption strong')?.textContent,
          mainText: [...el.closest('.theory-prose').querySelectorAll(':scope > p')]
            .slice(0, 2).map(node => node.textContent).join('\n'),
          drawing: [...img.querySelectorAll('.node__label,[marker-end]')]
            .filter(node => node.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && node.getBoundingClientRect().width)
            .map(node => [node.textContent, node.getAttribute('points')]),
          overflow: document.documentElement.scrollWidth > innerWidth,
        };
      });
      if (!state.name || !state.caption || !state.title) result.failures.push('Missing descriptive text');
      if (state.drawing.length < 2) result.failures.push('Empty or tiny drawing');
      if (state.small.length) result.failures.push('Labels below 11px: ' + state.small.join(', '));
      if (state.clipped.length) result.failures.push('Clipped labels: ' + state.clipped.join(', '));
      if (state.overlaps.length) result.failures.push('Overlapping labels: ' + state.overlaps.join(', '));
      if (state.arrows < state.expected) result.failures.push('Expected connecting arrows missing');
      if (state.overflow) result.failures.push('Horizontal page overflow');
      if (width === 1440) {
        const key = createHash('sha256').update(JSON.stringify(state.drawing)).digest('hex');
        if (seen.has(key)) result.failures.push('Duplicate drawing candidate: ' + seen.get(key));
        else seen.set(key, route);
        result.mainText = state.mainText;
        result.screenshot = resolve(out, route.replaceAll('/', '--') + '.png');
        await figure.screenshot({ path: result.screenshot });
        const enlarge = figure.getByRole('button', { name: 'Enlarge' });
        await enlarge.press('Enter');
        const dialog = figure.getByRole('dialog');
        if (!await dialog.isVisible()) result.failures.push('Enlarge did not open');
        await page.keyboard.press('Escape');
        if (await dialog.isVisible() || !await enlarge.evaluate(button => button === document.activeElement)) {
          result.failures.push('Escape or focus return failed');
        }
      }
      result.ms = Date.now() - start;
      if (result.ms > 5000) result.failures.push('Slow route or interaction');
      result.failures.push(...errors);
    }
    await page.close();
  }
} finally {
  await browser.close();
}
await writeFile(resolve(out, 'results.json'), JSON.stringify(results, null, 2));
const failures = results.filter(result => result.failures.length).length;
console.log(`${results.length} route/profile checks, ${failures} with findings`);
if (failures) process.exitCode = 1;

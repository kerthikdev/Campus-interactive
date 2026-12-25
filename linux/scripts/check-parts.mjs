// Layout check for part animations: looks for text that overlaps other text, or leaves the stage,
// at several moments of every part. Start the dashboard server, build linux, then run:
//   node scripts/check-parts.mjs [baseUrl] [width] [light|dark] [basics|commands] [workers]
import { chromium } from 'playwright';

const [, , base = 'http://127.0.0.1:4170/linux', width = '1440', theme = 'light', id = 'basics', workers = '4'] = process.argv;
const { default: lesson } = await import(`../src/parts/${id}.js`);
const moments = [0.04, 0.15, 0.27, 0.39, 0.51, 0.63, 0.76, 0.88, 0.97];
const browser = await chromium.launch();
const jobs = lesson.steps.map((step, i) => [step, i + 1]);
const problems = new Set();
let looked = 0;

const measure = () => {
  const svg = document.querySelector('#part-svg'), frame = svg.getBoundingClientRect();
  const visible = (node) => { for (let n = node; n && n !== svg; n = n.parentElement) if (+getComputedStyle(n).opacity < 0.35) return false; return true; };
  const items = [...svg.querySelectorAll('.sc-cap, .node:not(.is-hidden) .net-name, .sc-t, .sc-badge')]
    .filter((node) => !(node.matches('.sc-t') && node.closest('.sc-cap')) && node.textContent.trim() + (node.matches('.sc-badge') ? 'x' : '') && visible(node))
    .map((node) => ({ name: node.textContent.trim() || 'badge', moving: Boolean(node.closest('.sc-packet')), enters: Boolean(node.closest('[data-enters]')), r: node.getBoundingClientRect() })).filter((i) => i.r.width);
  const out = [];
  items.forEach((a, i) => {
    if (!a.moving && !a.enters && innerWidth > 1000 && (a.r.left < frame.left - 1 || a.r.right > frame.right + 1 || a.r.top < frame.top - 1 || a.r.bottom > frame.bottom + 1)) out.push(`"${a.name}" leaves the stage`);
    items.slice(i + 1).forEach((b) => {
      if (a.moving || b.moving) return; // a packet may pass a label
      const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (w > 1 && h > 2) out.push(`"${a.name}" overlaps "${b.name}"`);
    });
  });
  const side = document.querySelector('#g-body');
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push('page scrolls sideways');
  if (side.scrollWidth > side.clientWidth + 1) out.push('explanation is cut off');
  return out;
};

await Promise.all(Array.from({ length: +workers }, async () => {
  for (let job; (job = jobs.shift());) {
    const [step, n] = job, page = await browser.newPage({ viewport: { width: +width, height: 900 } });
    page.on('pageerror', (error) => problems.add(`step ${n}: ${error.message}`));
    await page.goto(`${base}/${id}/${n}`);
    await page.waitForSelector('.part-chip');
    await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
    for (let i = 0; i < step.parts.length; i++) {
      if (i) await page.locator('.part-chip').nth(i).click();
      await page.locator('#pause-btn').click();
      for (const moment of moments) {
        await page.evaluate((m) => new Promise((done) => { window.__scene(m); requestAnimationFrame(() => requestAnimationFrame(done)); }), moment);
        for (const issue of await page.evaluate(measure)) problems.add(`${n - 1}/${i + 1} ${step.parts[i].label}: ${issue}`);
        looked++;
      }
      await page.locator('#pause-btn').click();
    }
    await page.close();
  }
}));
await browser.close();
console.log([...problems].join('\n') || 'no problems');
console.log(`${looked} moments checked of ${id} at ${width}px, ${theme}`);
process.exitCode = problems.size ? 1 : 0;

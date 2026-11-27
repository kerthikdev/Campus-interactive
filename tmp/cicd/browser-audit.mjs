import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import ch1 from '../../interactive/cicd/src/lessons/ch01-foundations.js';
import ch2 from '../../interactive/cicd/src/lessons/ch02-tools.js';
import ch3 from '../../interactive/cicd/src/lessons/ch03-delivery.js';

const all = { ...ch1, ...ch2, ...ch3 };
const browser = await chromium.launch();
const base = 'http://localhost:4173/cicd/';
const findings = [];
const output = new URL('./screens/', import.meta.url);
await mkdir(output, { recursive: true });

async function navigate(page, topic, step) {
  await page.evaluate(([topic, step]) => location.hash = '#/' + topic + '/' + step, [topic, step]);
  await page.waitForFunction(([topic, step]) =>
    !!document.querySelector('.lesson-link[href="#/' + topic + '/' + step + '"].is-active') ||
    (location.hash === '#/' + topic + '/' + step && document.querySelector('#g-step')?.textContent.startsWith('Step ' + step + ' /')),
  [topic, step]);
  await page.waitForFunction((title) => document.querySelector('#g-title')?.textContent === title, all[topic].steps[step - 1].title);
}

async function geometry(page) {
  return page.evaluate(() => {
    const svg = document.querySelector('#stage-svg');
    const viewport = svg.getBoundingClientRect();
    const visible = (element) => !element.closest('.is-hidden');
    const labelElements = [...svg.querySelectorAll('.node text, .labels text')].filter(visible);
    const labels = labelElements.map((el) => ({ txt: el.textContent, r: el.getBoundingClientRect() }));
    const nodes = [...svg.querySelectorAll('.node:not(.is-hidden)')];
    const intersects = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
      Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
    const overlaps = labels.flatMap(({ txt, r }, i) => labels.slice(i + 1).filter(({ r: other }) => intersects(r, other)).map((o) => [txt, o.txt]));
    const clipped = [...nodes, ...labelElements].filter(el => {
      const r = el.getBoundingClientRect();
      return r.top < viewport.top - 1 || r.left < viewport.left - 1 ||
        r.right > viewport.right + 1 || r.bottom > viewport.bottom + 1;
    }).map(el => el.dataset.id ?? el.textContent);
    const terminal = document.querySelector('.term-card__body');
    const terminalOverflow = terminal.scrollWidth - terminal.clientWidth;
    const terminalVerticalOverflow = terminal.scrollHeight - terminal.clientHeight;
    const layout = document.querySelector('.layout');
    const main = document.querySelector('#learn-view');
    return { overlaps, clipped, terminalOverflow, terminalVerticalOverflow, pageOverflow: layout.scrollWidth - layout.clientWidth,
      mainOverflow: main.scrollHeight - main.clientHeight, svgWidth: viewport.width, svgHeight: viewport.height,
      minText: Math.round(Math.min(...labels.map(({ r }) => r.height)) * 10) / 10 };
  });
}

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', error => { errors.push(error.message); console.error(error); });
  page.setDefaultTimeout(7000);
  await page.goto(base + '#/concepts/2');
  await page.waitForSelector('#stage-caption:not([hidden])');
  await page.evaluate(() => document.fonts.ready);
  const current = () => page.locator('.beat-chip[aria-current]').getAttribute('data-beat');
  assert.equal(await current(), '0');
  await page.waitForFunction(() => document.querySelector('.beat-chip[aria-current]')?.dataset.beat === '1', { }, { timeout: 6000 });
  await page.locator('#pause-btn').click();
  const frozen = await current();
  await page.waitForTimeout(3400);
  assert.equal(await current(), frozen, 'Pause freezes reveal clock');
  await page.locator('[data-beat="3"]').focus();
  await page.keyboard.press('Space');
  assert.equal(await current(), '3', 'A focused chip accepts Space');
  assert.match(await page.locator('#stage-caption').innerText(), /Red check/);
  assert.match(await page.locator('[data-metric="status"]').innerText(), /failed/);
  assert.match(await page.locator('#term-card').innerText(), /1 failed/);
  assert.equal(await page.locator('#pause-btn').getAttribute('aria-pressed'), 'true');
  await page.locator('#replay-btn').click();
  assert.equal(await current(), '0');
  assert.equal(await page.locator('#pause-btn').getAttribute('aria-pressed'), 'false');
  await page.keyboard.press('ArrowRight');
  await page.waitForURL('**/#/concepts/3');
  await page.waitForFunction(() => document.querySelector('#g-title').textContent === 'Continuous delivery');
  await page.keyboard.press('ArrowLeft');
  await page.waitForURL('**/#/concepts/2');

  assert.equal(await page.getByRole('link', { name: 'Theory', exact: true }).getAttribute('href'), '../devops-theory/#/cicd');
  await page.keyboard.press('Control+k');
  await page.getByPlaceholder('Search topics…').fill('jenkins');
  assert.match(await page.locator('#search-results').innerText(), /Jenkins/i);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Cheatsheets' }).click();
  await page.waitForURL('**/#/cheats');
  await page.waitForSelector('#other-view .cheat');
  assert.match(await page.locator('#other-view').innerText(), /Jenkins/i);
  await page.goBack();
  await page.waitForSelector('#stage-caption:not([hidden])');
  await page.locator('#pause-btn').click();
  await page.addStyleTag({ content: '.node, .face { transition: none !important; }' });

  for (const [mode, width, height] of [['desktop-light',1440,900], ['mobile-dark',390,844]]) {
    await page.setViewportSize({ width, height });
    if (mode === 'mobile-dark') await page.locator('#theme-btn').click();
    assert.equal(await page.locator('html').getAttribute('data-theme'), mode.split('-')[1]);
    for (const [topic, lesson] of Object.entries(all)) {
      const indexes = process.env.CICD_ALL === '1' ? lesson.steps.map((_, i) => i) :
        [0, Math.floor(lesson.steps.length / 2), lesson.steps.length - 1];
      for (const i of indexes) {
        await navigate(page, topic, i + 1);
        const step = lesson.steps[i], frames = [step, ...step.reveal];
        const prefix = mode + '-' + topic + '-' + (i + 1);
        let camera;
        for (const [j, frame] of frames.entries()) {
          await page.locator('[data-beat="' + j + '"]').evaluate(chip => chip.click());
          assert.equal(await current(), String(j));
          assert.equal(await page.locator('#stage-caption').innerHTML(), frame.caption);
          const transcript = (await page.locator('.term-card__body').textContent()).split('\n');
          assert.deepEqual(transcript, frame.panels[0].lines.map(line => line.replace(/^! /, '')));
          assert.deepEqual(await page.locator('.nodes > .node:not(.is-hidden)').evaluateAll(els => els.map(el => el.dataset.id).sort()), [...frame.show].sort());
          const box = await page.locator('#stage-svg').getAttribute('viewBox');
          if (j === 0) camera = box;
          else assert.equal(box, camera, 'Camera holds its framing');
          const check = await geometry(page);
          findings.push({ mode, topic, step: i + 1, beat: j + 1, ...check });
        }
        if ([0, Math.floor(lesson.steps.length / 2), lesson.steps.length - 1].includes(i)) {
          await page.locator('#stage-card').screenshot({ style: '.mobile-nav { visibility: hidden; }', path: new URL(prefix + '.png', output).pathname });
        }
      }
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await writeFile(new URL('./browser-results.json', import.meta.url), JSON.stringify(findings, null, 2));
  await browser.close();
}

for (const key of ['overlaps', 'clipped']) {
  const issues = findings.filter(f => f[key].length);
  console.log(key, issues.length);
  for (const f of issues.slice(0, 20)) console.log(f.mode, f.topic, f.step, f.beat, JSON.stringify(f[key]));
}
for (const key of ['terminalOverflow','terminalVerticalOverflow','pageOverflow','mainOverflow','minText']) {
  const sample = findings.map(f => f[key]);
  console.log(key, Math.min(...sample), Math.max(...sample));
}
console.log(findings.length, 'beat views checked');

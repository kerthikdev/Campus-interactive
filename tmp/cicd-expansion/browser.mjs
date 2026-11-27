import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { AUTHORED } from '../../interactive/cicd/src/lessons/catalog.js';
import { SECTIONS } from '../../interactive/cicd/src/sections.js';
import { lessonById } from '../../interactive/cicd/src/course.js';

const all = Object.fromEntries(SECTIONS.map(([id]) => [id, AUTHORED[id]]));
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
    const markerOverlaps = nodes.filter(node => node.classList.contains('is-down')).flatMap(node => {
      const marker = node.querySelector('.node__x')?.getBoundingClientRect();
      return marker ? labels.filter(({r}) => intersects(r, marker)).map(({txt}) => txt) : [];
    });
    const clipped = [...nodes, ...labelElements].filter(el => {
      const r = el.getBoundingClientRect();
      return r.top < viewport.top - 1 || r.left < viewport.left - 1 ||
        r.right > viewport.right + 1 || r.bottom > viewport.bottom + 1;
    }).map(el => el.dataset.id ?? el.textContent);
    const caption = document.querySelector('#stage-caption');
    const captionStyle = getComputedStyle(caption);
    const captionLines = Math.round((caption.clientHeight - parseFloat(captionStyle.paddingBlockStart) -
      parseFloat(captionStyle.paddingBlockEnd)) / parseFloat(captionStyle.lineHeight));
    const terminal = document.querySelector('.term-card__body');
    const terminalOverflow = terminal.scrollWidth - terminal.clientWidth;
    const terminalVerticalOverflow = terminal.scrollHeight - terminal.clientHeight;
    const layout = document.querySelector('.layout');
    const main = document.querySelector('#learn-view');
    return { overlaps, markerOverlaps, clipped, captionLines, terminalOverflow, terminalVerticalOverflow, pageOverflow: layout.scrollWidth - layout.clientWidth,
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
  assert.equal(await page.locator('.course-part').count(), 6);
  await page.evaluate(() => localStorage.setItem('cicd:progress', JSON.stringify({ 'quality-gates': 5, 'concepts': 2 })));
  await page.goto(base + '#/quality-gates/3');
  await page.waitForFunction(title => document.querySelector('#g-title')?.textContent === title, lessonById('quality-gates').steps[2].title);
  assert.match(await page.locator('#learn-view').innerText(), /Archived lesson/i);
  await page.goto(base + '#/quality-gates/6');
  await page.locator('#next-btn').click();
  await page.waitForURL('**/#/testing-in-ci/1');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('cicd:progress')));
  assert.equal(saved['quality-gates'], 5);
  assert.equal(saved.concepts, 2);
  await page.getByRole('button', { name: 'Practice', exact: true }).click();
  await page.waitForURL('**/#/practice/theory');
  await page.waitForSelector('#other-view');
  assert.match(await page.locator('#other-view').innerText(), /Testing and Quality Gates/);
  assert.doesNotMatch(await page.locator('#other-view').innerText(), /Software Delivery Basics/);
  await page.getByRole('button', { name: 'Playground', exact: true }).click();
  await page.waitForURL('**/#/play');
  await page.getByRole('button', { name: 'Cheatsheets', exact: true }).click();
  await page.waitForURL('**/#/cheats');
  await page.waitForSelector('#other-view .cheat');
  assert.match(await page.locator('#other-view').innerText(), /Jenkins/i);
  await page.goto(base + '#/software-delivery/1');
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
  await page.goto(base + '#/capstone/2');
  await page.locator('#stage-node-list summary').focus();
  await page.keyboard.press('Space');
  assert.equal(await page.locator('#stage-node-list').getAttribute('open'), '');
  await page.locator('[data-beat="4"]').click();
  assert.equal(await page.locator('#stage-node-names li').count(), 10);
  assert.match(await page.locator('#stage-node-names').innerText(), /Rollback/);
  await page.locator('#stage-node-list summary').click();
  await page.locator('#theme-btn').click();
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');
  assert.equal((await geometry(page)).clipped.length, 0);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator('#theme-btn').click();
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  assert.equal((await geometry(page)).clipped.length, 0);
  for (const port of [4170, 4173]) {
    await page.goto('http://localhost:' + port + '/#/devops');
    const card = page.locator('article.course').filter({ has: page.getByRole('heading', { name: 'CI/CD', exact: true }) });
    await card.waitFor();
    assert.match(await card.innerText(), /26 topics · 166 steps/);
    assert.match(await card.innerText(), /26 topics · 114 subtopics/i);
    await card.getByRole('link', { name: 'Open', exact: true }).click();
    await page.waitForURL('http://localhost:' + port + '/cicd/');
    await page.locator('#lesson-title').waitFor();
    assert.equal(await page.locator('.course-part').count(), 6);
  }
  assert.deepEqual(errors, []);
} finally {
  await writeFile(new URL('./browser-results.json', import.meta.url), JSON.stringify(findings, null, 2));
  await browser.close();
}

for (const key of ['overlaps', 'markerOverlaps', 'clipped']) {
  const issues = findings.filter(f => f[key].length);
  console.log(key, issues.length);
  for (const f of issues.slice(0, 20)) console.log(f.mode, f.topic, f.step, f.beat, JSON.stringify(f[key]));
}
for (const key of ['terminalOverflow','terminalVerticalOverflow','pageOverflow','mainOverflow','minText','captionLines']) {
  const sample = findings.map(f => f[key]);
  console.log(key, Math.min(...sample), Math.max(...sample));
}
console.log(findings.length, 'beat views checked');
assert.equal(findings.filter(row => row.overlaps.length || row.markerOverlaps.length || row.clipped.length ||
  row.terminalOverflow || row.terminalVerticalOverflow || row.pageOverflow).length, 0);
assert.equal(await import('node:fs').then(({readdirSync}) => readdirSync(output).length), 156);

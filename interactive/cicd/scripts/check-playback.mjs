import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { LESSONS, lessonById, resolveStep } from '../src/course.js';
import { ARCHIVED_SECTION } from '../src/sections.js';

const base = process.env.CICD_BASE ?? 'http://127.0.0.1:4170/cicd/';
const dimensions = [[1440, 900], [390, 844]];
const archived = lessonById(ARCHIVED_SECTION[0]);
const path = (lesson, step) => '#/' + lesson.id + '/' + (step + 1);
const browser = await chromium.launch();

async function newPage(width, height, reducedMotion = 'no-preference') {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', entry => { if (entry.type() === 'error') errors.push(entry.text()); });
  await page.addInitScript(() => {
    // Control the stage clock while leaving viewport observers and browser events real.
    let now = performance.now();
    let callbacks = [];
    window.requestAnimationFrame = callback => callbacks.push(callback);
    window.tickDiagram = (ms, interval = 32) => {
      for (let elapsed = 0; elapsed < ms;) {
        const delta = Math.min(interval, ms - elapsed);
        now += delta;
        elapsed += delta;
        const pending = callbacks;
        callbacks = [];
        for (const callback of pending) callback(now);
      }
    };
  });
  return { page, errors };
}

function expectedFrames(lesson, index) {
  const { reveal = [], ...initial } = resolveStep(lesson, index);
  return [initial, ...reveal.map(frame => ({ ...initial, ...frame }))];
}

async function waitForStep(page, lesson, index) {
  await page.waitForFunction(({ hash, title }) =>
    location.hash === hash && document.querySelector('#g-title')?.textContent === title,
  { hash: path(lesson, index), title: lesson.steps[index].title }, { timeout: 5000, polling: 25 });
}

async function waitEligible(page, eligible) {
  await page.waitForFunction(value => {
    const svg = document.querySelector('#stage-svg');
    return svg && !svg.classList.contains('is-playback-suspended') === value;
  }, eligible, { timeout: 5000, polling: 25 });
}

async function focusDiagram(page) {
  await page.locator('#stage-svg').evaluate(svg => svg.scrollIntoView({ block: 'center' }));
  await waitEligible(page, true);
}

const tick = (page, ms, interval) => page.evaluate(([duration, gap]) => window.tickDiagram(duration, gap), [ms, interval]);
const click = (page, selector) => page.locator(selector).first().evaluate(el => el.click());
const control = page => page.locator('#pause-btn span').textContent();
const scrollMode = page => page.locator('#stage-svg').getAttribute('viewBox');

async function auditStep(page, lesson, index) {
  const frames = expectedFrames(lesson, index);
  const metrics = lesson.metrics.map(({ id }) => id);
  const nodeIds = Object.keys(lesson.nodes);
  const issues = await page.evaluate(({ frames, metrics, nodeIds, interactive }) => {
    const $ = selector => document.querySelector(selector);
    const all = selector => [...document.querySelectorAll(selector)];
    const issues = [];
    const sort = list => list.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
    const compare = (beat, field, actual, expected) => {
      if (JSON.stringify(actual) !== JSON.stringify(expected)) issues.push({ beat, field, actual, expected });
    };
    const captionText = document.createElement('div');
    const validNodes = new Set(frames.flatMap(frame => (frame.show ?? []).filter(id => nodeIds.includes(id))));
    const standardStates = ['dim', 'hot', 'down', 'ok', 'omitted'];
    compare(1, 'arrival playback', $('#pause-btn span').textContent, 'Pause');
    window.tickDiagram(frames[1].after - 40);
    if (interactive) compare(1, 'opening beat hold', Number($('#diagram-progress').value), 1);
    else {
      captionText.innerHTML = frames[0].caption ?? '';
      compare(1, 'opening beat hold', $('#stage-caption').textContent, captionText.textContent);
    }
    for (const [i, frame] of frames.entries()) {
      const beat = i + 1;
      if (i === 1) window.tickDiagram(100);
      else if (i > 1) window.tickDiagram(frame.after - frames[i - 1].after + 32);
      captionText.innerHTML = frame.caption ?? '';
      compare(beat, 'caption', $('#stage-caption').textContent, captionText.textContent);
      if (interactive) compare(beat, 'beat counter', Number($('#diagram-progress').value), beat);
      if (all('.beat-chip').length) compare(beat, 'beat chip', Number($('.beat-chip[aria-current]')?.dataset.beat) + 1, beat);
      compare(beat, 'metrics and status', all('[data-metric]').map(card => [
        card.dataset.metric, card.querySelector('.metric__value').textContent,
        [...card.classList].find(name => name.startsWith('metric--')) ?? '',
      ]), metrics.map(id => {
        const value = frame.metrics?.[id];
        return [id, String(value?.v ?? value ?? '—'), value?.tone ? 'metric--' + value.tone : ''];
      }));
      const panel = frame.panels?.find(item => item.term);
      compare(beat, 'transcript control', !$('#transcript-toggle').hidden, Boolean(panel));
      compare(beat, 'transcript', $('.term-card__body')?.textContent ?? null,
        panel ? panel.lines.map((line, j) => !panel.highlights?.includes(j) && line.startsWith('! ') ? line.slice(2) : line).join('\n') : null);
      compare(beat, 'transcript title', $('.term-card__bar span')?.textContent ?? null, panel ? panel.title || 'bash' : null);
      compare(beat, 'highlighted transcript lines', all('.term-card__highlight').map(mark => mark.textContent),
        panel ? panel.lines.filter((_, j) => panel.highlights?.includes(j)) : []);
      const nodes = all('.node:not(.is-hidden)');
      compare(beat, 'nodes', sort(nodes.map(node => node.dataset.id)), sort([...(frame.show ?? [])]));
      compare(beat, 'node focus', nodes.filter(node => node.classList.contains('is-focus')).map(node => node.dataset.id),
        frame.show?.includes(frame.selected) ? [frame.selected] : []);
      compare(beat, 'node states', sort(nodes.flatMap(node => standardStates.filter(s => node.classList.contains('is-' + s))
        .map(s => [node.dataset.id, s]))), sort(Object.entries(frame.states ?? {}).filter(([id, state]) =>
        frame.show?.includes(id) && standardStates.includes(state))));
      const signals = new Map();
      for (const flow of frame.flows ?? []) for (let leg = 1; leg < flow.path.length; leg++) {
        signals.set(flow.path[leg - 1] + '|' + flow.path[leg], flow.kind);
      }
      const endpoints = new Set([...validNodes, ...(frame.zones ?? []).filter(zone => zone.id).map(zone => zone.id)]);
      const arrows = (frame.edges ?? []).map(raw => Array.isArray(raw) ? { from: raw[0], to: raw[1], style: raw[2] } : raw);
      compare(beat, 'arrows', sort(all('.edge').map(edge => [
        edge.dataset.from, edge.dataset.to,
        [...edge.classList].find(name => !['edge', 'edge--revealing', 'edge--active'].includes(name)),
        edge.hasAttribute('marker-start'), edge.hasAttribute('marker-end'), edge.dataset.signal ?? '',
      ])), sort(arrows.filter(edge => endpoints.has(edge.from) && endpoints.has(edge.to)).map(edge => [
        edge.from, edge.to, 'edge--' + (edge.style || 'base'), edge.heads === 'both', edge.heads !== 'none',
        interactive ? signals.get(edge.from + '|' + edge.to) ?? '' : '',
      ])));
    }
    window.tickDiagram(frames[1].after + 64);
    compare(frames.length, 'finish playback', $('#pause-btn span').textContent, 'Replay');
    return issues;
  }, { frames, metrics, nodeIds, interactive: Boolean(lesson.interactiveDiagram) });
  return { count: frames.length, issues };
}

async function verifyNavigation(page, width, height) {
  const software = LESSONS[0];
  await page.goto(base + path(software, 0));
  await waitForStep(page, software, 0);
  await focusDiagram(page);
  const expectFirst = async index => {
    await waitForStep(page, software, index);
    assert.equal(await control(page), 'Pause');
    assert.equal(await page.locator('.beat-chip[aria-current]').getAttribute('data-beat'), '0');
  };
  const pauseOnSecond = async () => {
    await click(page, '#next-beat');
    assert.equal(await control(page), 'Play');
    assert.equal(await page.locator('.beat-chip[aria-current]').getAttribute('data-beat'), '1');
  };
  await expectFirst(0);
  await pauseOnSecond();
  await click(page, width < 560 ? '#m-next' : '#next-btn');
  await expectFirst(1);
  await pauseOnSecond();
  await click(page, width < 560 ? '#m-back' : '#back-btn');
  await expectFirst(0);
  await pauseOnSecond();
  await page.keyboard.press('ArrowRight');
  await expectFirst(1);
  await page.keyboard.press('ArrowLeft');
  await expectFirst(0);
  await pauseOnSecond();
  await click(page, '#stepper .is-current button');
  await expectFirst(0);
  await pauseOnSecond();
  if (width < 560) await click(page, '#menu-btn');
  await click(page, '#tree a[href="#/software-delivery/1"]');
  await expectFirst(0);
  await pauseOnSecond();
  await page.keyboard.press('Control+k');
  await page.locator('#search-input').fill('environments');
  await click(page, '#search-results [data-k]:has-text("Software Delivery Basics · step 3")');
  await expectFirst(2);
  await page.evaluate(() => history.back());
  await expectFirst(0);
  await page.evaluate(() => history.forward());
  await expectFirst(2);
  await page.reload();
  await expectFirst(2);
  for (const view of ['practice', 'cheats']) {
    await pauseOnSecond();
    await click(page, '[data-view="' + view + '"]');
    await page.locator('#other-view').waitFor({ state: 'visible' });
    await waitEligible(page, false);
    await click(page, '[data-view="learn"]');
    await expectFirst(2);
  }
  await focusDiagram(page);
  await click(page, '#replay-btn');
  await page.keyboard.press('Control+k');
  await waitEligible(page, false);
  await tick(page, 6000);
  assert.equal(await page.locator('.beat-chip[aria-current]').getAttribute('data-beat'), '0');
  await page.keyboard.press('Escape');
  await waitEligible(page, true);

  if (width < 560) {
    await click(page, '#menu-btn');
    await waitEligible(page, false);
    await tick(page, 6000);
    assert.equal(await page.locator('.beat-chip[aria-current]').getAttribute('data-beat'), '0');
    await click(page, '#scrim');
    await waitEligible(page, true);
  }
  const firstHold = expectedFrames(software, 2)[1].after;
  await tick(page, firstHold / 2);
  await page.evaluate(() => {
    const spacer = document.createElement('div');
    spacer.id = 'playback-test-spacer';
    spacer.style.cssText = 'height: 100vh; flex-shrink: 0';
    document.querySelector('#learn-view').append(spacer);
    spacer.scrollIntoView({ block: 'end' });
  });
  await waitEligible(page, false);
  await tick(page, 6000);
  assert.equal(await page.locator('.beat-chip[aria-current]').getAttribute('data-beat'), '0');
  await focusDiagram(page);
  await page.locator('#playback-test-spacer').evaluate(spacer => spacer.remove());
  await tick(page, firstHold / 2 + 100);
  assert.equal(await page.locator('.beat-chip[aria-current]').getAttribute('data-beat'), '1');

  await page.evaluate(() => {
    let hidden = false;
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
    window.hideDiagramTab = value => {
      hidden = value;
      document.dispatchEvent(new Event('visibilitychange'));
    };
  });
  const tabHidden = value => page.evaluate(hidden => window.hideDiagramTab(hidden), value);
  await tabHidden(true);
  await waitEligible(page, false);
  await tick(page, 6000);
  await tabHidden(false);
  await expectFirst(2);
  await pauseOnSecond();
  await tabHidden(true);
  await tabHidden(false);
  assert.equal(await control(page), 'Play');
  assert.equal(await page.locator('.beat-chip[aria-current]').getAttribute('data-beat'), '1');

  await click(page, '#pause-btn');
  await waitEligible(page, true);
  await click(page, '#theme-btn');
  await page.setViewportSize({ width: width < 560 ? 1440 : 390, height });
  assert.equal(await page.locator('.beat-chip[aria-current]').getAttribute('data-beat'), '1');
  assert.equal(await control(page), 'Pause');
  await page.setViewportSize({ width, height });
  await click(page, '#next-beat');
  assert.equal(await page.locator('.beat-chip[aria-current]').getAttribute('data-beat'), '2');
  await page.setViewportSize({ width: width < 560 ? 1440 : 390, height });
  assert.equal(await page.locator('.beat-chip[aria-current]').getAttribute('data-beat'), '2');
  assert.equal(await control(page), 'Play');
  await page.setViewportSize({ width, height });

  await page.locator('#diagram-speed').selectOption('1.5');
  await click(page, '#stepper [data-step="2"]');
  await expectFirst(2);
  const fitted = await scrollMode(page);
  await click(page, '#zoom-in');
  assert.notEqual(await scrollMode(page), fitted);
  await click(page, '#stepper [data-step="2"]');
  await expectFirst(2);
  assert.equal(await scrollMode(page), fitted);
  assert.equal(await page.locator('#diagram-speed').inputValue(), '1.5');
  await click(page, '#stepper [data-step="1"]');
  await expectFirst(1);
  assert.equal(await page.locator('#diagram-speed').inputValue(), '1.5');

  await page.goto(base + '#/github-actions/1');
  await waitForStep(page, lessonById('github-actions'), 0);
  await page.locator('#diagram-seek').evaluate(input => {
    input.value = '3';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  assert.equal(await control(page), 'Play');
  await click(page, width < 560 ? '#m-next' : '#next-btn');
  await waitForStep(page, lessonById('github-actions'), 1);
  assert.equal(await control(page), 'Pause');
  await page.locator('.node[tabindex="0"]').first().press('Enter');
  assert.equal(await control(page), 'Play');
  assert.equal(await page.locator('#diagram-node-card').getAttribute('hidden'), null);
  await click(page, width < 560 ? '#m-next' : '#next-btn');
  await waitForStep(page, lessonById('github-actions'), 2);
  assert.equal(await control(page), 'Pause');
  assert.notEqual(await page.locator('#diagram-node-card').getAttribute('hidden'), null);
  await page.locator('#full-btn').click();
  await page.waitForFunction(() => document.fullscreenElement?.id === 'stage-card', null, { timeout: 5000, polling: 25 });
  assert.equal(await page.locator('.beat-chip[aria-current]').getAttribute('data-beat'), '0');
  assert.equal(await control(page), 'Pause');
  await page.evaluate(() => document.exitFullscreen());
}

async function verifyReducedMotion(width, height) {
  const { page, errors } = await newPage(width, height, 'reduce');
  try {
    const lesson = LESSONS.find(item => !item.interactiveDiagram);
    await page.goto(base + path(lesson, 0));
    await waitForStep(page, lesson, 0);
    await focusDiagram(page);
    assert.equal(await page.locator('.beat-chip[aria-current]').getAttribute('data-beat'), '0');
    assert.equal(await control(page), 'Pause');
    assert.equal(await page.locator('.packets > *').count(), 0);
    await tick(page, expectedFrames(lesson, 0)[1].after + 64);
    assert.equal(await page.locator('.beat-chip[aria-current]').getAttribute('data-beat'), '1');
    await click(page, '.beat-chip');
    await tick(page, 8000);
    assert.equal(await page.locator('.beat-chip[aria-current]').getAttribute('data-beat'), '0');
    assert.equal(await control(page), 'Play');
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}

async function verifyNavigationAt(width, height) {
  const { page, errors } = await newPage(width, height);
  try {
    await verifyNavigation(page, width, height);
    await verifyReducedMotion(width, height);
    assert.deepEqual(errors, []);
    console.log(width + '×' + height + ' navigation and reduced motion passed');
  } finally {
    await page.close();
  }
}

async function verifyViewport(width, height, issues) {
  const { page, errors } = await newPage(width, height);
  try {
    let steps = 0, beats = 0;
    const targets = [...LESSONS, archived];
    const last = LESSONS.at(-1);
    // Seed the first arrival with a finished step too.
    await page.goto(base + path(last, last.steps.length - 1));
    await waitForStep(page, last, last.steps.length - 1);
    await focusDiagram(page);
    const seed = expectedFrames(last, last.steps.length - 1);
    await tick(page, seed.at(-1).after + seed[1].after + 300);
    assert.equal(await control(page), 'Replay');
    for (const [topic, lesson] of targets.entries()) for (const index of lesson.steps.keys()) {
      if (topic === 0 && index === 0 || lesson.archived && index === 0) {
        await page.evaluate(hash => { location.hash = hash; }, path(lesson, index));
      } else {
        await click(page, width < 560 ? '#m-next' : '#next-btn');
      }
      await waitForStep(page, lesson, index);
      await focusDiagram(page);
      const result = await auditStep(page, lesson, index);
      steps++;
      beats += result.count;
      for (const issue of result.issues) issues.push({ width, topic: lesson.id, step: index + 1, ...issue });
      if (index === lesson.steps.length - 1) console.log(width + 'px ' + lesson.id + ' complete');
    }
    assert.deepEqual(errors, []);
    console.log(width + '×' + height + ' audited ' + steps + ' steps and ' + beats + ' beats');
  } finally {
    await page.close();
  }
}

const issues = [];
try {
  for (const [width, height] of dimensions.filter(([w]) => !process.env.CICD_WIDTH || w === +process.env.CICD_WIDTH)) {
    if (!process.env.CICD_AUDIT_ONLY) await verifyNavigationAt(width, height);
    if (!process.env.CICD_NAV_ONLY) await verifyViewport(width, height, issues);
  }
} finally {
  await browser.close();
  for (const issue of issues) console.log(JSON.stringify(issue));
}
assert.equal(issues.length, 0, issues.length + ' playback or content mismatches');

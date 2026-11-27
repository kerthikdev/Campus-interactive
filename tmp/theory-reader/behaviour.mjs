import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';

const base = 'http://localhost:4170/linux/';
const sample = 'm03/p3/s1';
const directory = 'interactive/linux/src/theory-data/';
const read = name => JSON.parse(readFileSync(directory + name + '.json', 'utf8'));
const long = 'm01/p5/s1';
const maxOutline = read('index').modules.flatMap(({ id }) => Object.entries(read(id).pages))
  .sort((a, b) => b[1].headings.length - a[1].headings.length)[0][0];

const browser = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
try {
  const context = await browser.newContext({ viewport: { width: 1710, height: 895 }, reducedMotion: 'reduce',
    permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const reader = page.locator('#theory-reading');
  const title = page.locator('#theory-topic-title');
  let mode = 'light';
  const open = async route => {
    await page.goto(base + '?theme=' + mode + '#/practice/theory/' + route);
    const [id, part, step] = route.split('/');
    const label = read('index').modules.find(module => module.id === id).parts.find(entry => entry.id === part)
      .topics.find(topic => topic.route.endsWith('/' + step)).title;
    await page.getByRole('heading', { name: label, exact: true, level: 2 }).waitFor();
  };
  const scroll = (pane) => page.locator(pane).evaluate(el => ({ top: el.scrollTop, max: el.scrollHeight - el.clientHeight,
    scrollbar: getComputedStyle(el, '::-webkit-scrollbar').width }));
  const pos = async () => (await scroll('#theory-reading')).top;
  const waitValue = condition => page.waitForFunction(predicate => {
    const [min,max] = predicate;
    const value=document.querySelector('.theory-reading-progress')?.value ?? -1;
    return value >= min && value <= max;
  }, condition);
  for (const theme of ['light','dark']) {
    mode = theme;
    await open(sample);
    assert.equal(await page.locator('html').getAttribute('data-theme'), theme);
    assert.equal(await title.evaluate(el => document.activeElement === el), true);
    await waitValue([0,0]);
    for(const pane of ['.theory-desktop-contents','#theory-reading','.theory-rail']) {
      assert.equal((await scroll(pane)).scrollbar, '10px');
    }
    const lights = await page.evaluate(() => {
      const color = text => (text.match(/\d+/g) ?? []).slice(0,3).map(Number);
      const luminance = rgb => rgb.map(value => value / 255).map(value => value <= .04045 ?
        value / 12.92 : ((value + .055) / 1.055) ** 2.4).reduce((total,value,i) => total + value * [.2126,.7152,.0722][i], 0);
      return ['.theory-rail .theory-note', '.theory-rail .theory-takeaway', '#theory-reading']
        .map(selector => getComputedStyle(document.querySelector(selector)))
        .map(style => [luminance(color(style.color)), luminance(color(style.backgroundColor))])
        .map(values => (Math.max(...values) + .05) / (Math.min(...values) + .05));
    });
    assert.ok(lights.every(ratio => ratio >= 4.5), 'contrast ' + theme + ': ' + lights);
    const beforeRail = (await scroll('.theory-rail')).top;
    const beforeTree = (await scroll('.theory-desktop-contents')).top;
    await reader.evaluate(el => el.scrollTop = 150);
    await waitValue([1,99]);
    assert.equal(await pos(),150);
    assert.equal((await scroll('.theory-rail')).top,beforeRail);
    assert.equal((await scroll('.theory-desktop-contents')).top,beforeTree);
    await title.focus();
    await page.keyboard.press('j');
    await page.waitForURL('**/m03/p3/s2');
    await title.waitFor();
    assert.equal(await pos(),0);
    await page.keyboard.press('k');
    await page.waitForURL('**/m03/p3/s1');
    await page.waitForFunction(() => document.querySelector('#theory-reading')?.scrollTop === 150);
    const target = page.locator('.theory-rail [data-heading]').last();
    const targetID = await target.getAttribute('data-heading');
    await target.click();
    assert.equal(await page.evaluate(() => document.activeElement?.id),targetID);
    await target.getAttribute('aria-current').then(value => assert.equal(value,'location'));
    await page.locator('.theory-rail .theory-remember button').click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()),'chmod 640 file');
    await reader.evaluate(el => el.scrollTop = el.scrollHeight);
    await waitValue([100,100]);
    await page.getByRole('status').filter({ hasText: '✓ Read' }).waitFor({ timeout: 4500 });
    await title.focus();
    await page.keyboard.press('/');
    assert.equal(await page.locator('#theory-search').evaluate(el => document.activeElement === el),true);
    await page.locator('#theory-search').fill('chmod');
    await page.locator('.theory-results a').first().waitFor();
    await page.keyboard.press('Control+k');
    await page.locator('#search-input').waitFor();
    await page.keyboard.press('Escape');
    await open(long);
    assert.equal(await page.locator('.theory-desktop-contents a[aria-current="page"]').evaluate(el => {
      const a=el.getBoundingClientRect(), pane=el.closest('.theory-desktop-contents').getBoundingClientRect();
      return a.top >= pane.top - 1 && a.bottom <= pane.bottom + 1;
    }),true);
    await open(sample);
    await reader.evaluate(el => el.scrollTop = 0);
    await waitValue([0,0]);
    await open(long);
    console.log(theme + ' · article progress, restoration, focus, scroll-spy, copy and shortcuts passed. Contrast ' + lights.map(x=>x.toFixed(2)).join('/'));
  }
  await page.setViewportSize({ width: 1440, height: 450 });
  await open(maxOutline);
  const panes=['.theory-desktop-contents','#theory-reading','.theory-rail'];
  await page.waitForFunction(selectors => selectors.every(selector => {
    const el=document.querySelector(selector);return el && el.scrollHeight > el.clientHeight;
  }), panes);
  await page.locator(panes[1]).evaluate(el=>el.scrollTop=0);
  await page.locator(panes[2]).evaluate(el=>el.scrollTop=0);
  await page.locator(panes[0]).evaluate(el=>el.scrollTop=60);
  assert.ok((await scroll(panes[0])).top > 0);
  assert.equal((await scroll(panes[1])).top,0);
  assert.equal((await scroll(panes[2])).top,0);
  await page.locator(panes[2]).evaluate(el=>el.scrollTop=80);
  assert.ok((await scroll(panes[2])).top > 0);
  assert.equal((await scroll(panes[1])).top,0);
  console.log('All three panes independently scroll on ' + maxOutline + ' at 1440×450.');
  for (const width of [1024,768,390]) {
    await page.setViewportSize({width,height:895});
    await open(sample);
    assert.equal(await page.locator('.theory-desktop-contents').isVisible(),false);
    await page.getByRole('button',{name:'Contents',exact:true}).click();
    const current = page.locator('.theory-drawer a[aria-current="page"]');
    await current.waitFor();
    assert.ok(await current.evaluate(el => {
      const a=el.getBoundingClientRect(), pane=el.closest('.theory-drawer').getBoundingClientRect();
      return a.top >= pane.top - 1 && a.bottom <= pane.bottom + 1;
    }));
    await page.locator('.theory-drawer').getByRole('button',{name:'Close'}).click();
    if(width===768) {
      const notes=page.locator('.theory-compact__notes');
      assert.equal(await notes.getAttribute('open'),'');
      await notes.locator('summary').click();
      assert.equal(await notes.getAttribute('open'),null);
      await notes.locator('summary').click();
      await page.locator('.theory-compact .theory-outline--dropdown summary').click();
      await page.locator('.theory-compact [data-heading]').last().click();
    }
    if(width===390) {
      assert.ok(await page.evaluate(() => {
        const notes=document.querySelector('.theory-layout--workspace > .theory-phone [data-key-notes]');
        const take=document.querySelector('.theory-reading .theory-phone [data-takeaway]');
        const pager=document.querySelector('.theory-pager');
        return notes.getBoundingClientRect().bottom < document.querySelector('#theory-reading').getBoundingClientRect().top &&
          take.getBoundingClientRect().bottom < pager.getBoundingClientRect().top &&
          document.querySelector('#theory-search').getBoundingClientRect().width >= 115;
      }));
    }
    console.log(width + 'px · drawer reveals the selected link, responsive notes placement passed');
  }
  assert.deepEqual(errors,[]);
} finally {await browser.close();}

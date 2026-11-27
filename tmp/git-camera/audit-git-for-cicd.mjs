import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import lesson from '../../interactive/cicd/src/lessons/git-for-cicd.js';
const root = 'http://localhost:4170/cicd/';
const browser = await chromium.launch();
const results = [];
const errors = [];
await mkdir('tmp/git-camera/git-for-cicd/beats', { recursive: true });
const current = (page) => page.locator('.beat-chip[aria-current]').getAttribute('data-beat');
async function geometry(page) {
  return page.evaluate(() => {
    const svg = document.querySelector('#stage-svg');
    const canvas = svg.getBoundingClientRect();
    const nodes = [...svg.querySelectorAll('.node:not(.is-hidden)')];
    const texts = [...svg.querySelectorAll('.node:not(.is-hidden) text, .labels text')];
    const boxes = nodes.map(n => (n.querySelector('.node__outline') ?? n.querySelector('.node__body')).getBoundingClientRect());
    const pills = [...svg.querySelectorAll('.node:not(.is-hidden) .node__hud .pill, .labels .pill')];
    const markers = nodes.filter(n => n.classList.contains('is-down')).map(n => n.querySelector('.node__x')).filter(Boolean);
    const rect = (n) => n.getBoundingClientRect();
    const overlap = (a,b) => Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
    const name = (el) => el.textContent || el.closest('.node')?.dataset.id || 'marker';
    const problems = [];
    for (const [i, el] of texts.entries()) {
      for (const other of texts.slice(i+1)) if(overlap(rect(el),rect(other))) problems.push(['text/text',name(el),name(other)]);
      for (const marker of markers) if(overlap(rect(el),rect(marker))) problems.push(['text/marker',name(el),name(marker)]);
    }
    for (const [i, el] of pills.entries()) {
      for (const other of pills.slice(i+1)) if(overlap(rect(el),rect(other))) problems.push(['pill/pill',name(el),name(other)]);
      for (const [nodeIndex, b] of boxes.entries()) if(overlap(rect(el),b)) problems.push(['pill/node',name(el),nodes[nodeIndex].dataset.id]);
    }
    for (const el of [...nodes,...texts,...pills]) {
      const r = rect(el);
      if(r.top<canvas.top-1 || r.left<canvas.left-1 || r.right>canvas.right+1 || r.bottom>canvas.bottom+1) problems.push(['clipped',name(el)]);
    }
    for (const line of document.querySelectorAll('.term-card__body')) {
      const overflow = Math.max(line.scrollWidth-line.clientWidth,line.scrollHeight-line.clientHeight);
      if(overflow>1) problems.push(['terminal overflow', overflow]);
    }
    if(document.documentElement.scrollWidth>innerWidth+1) problems.push(['page overflow']);
    const labels = [...svg.querySelectorAll('.labels text')].map(name);
    const [, , viewWidth, viewHeight] = svg.getAttribute('viewBox').split(' ').map(Number);
    const scale = Math.min(canvas.width / viewWidth, canvas.height / viewHeight);
    const metrics = document.querySelector('.stage__top').getBoundingClientRect();
    const caption = document.querySelector('#stage-caption').getBoundingClientRect();
    if (canvas.top < metrics.bottom - 1 || canvas.bottom > caption.top + 1) problems.push(['canvas overlaps controls']);
    return { problems, labels, viewWidth, viewHeight, scale };
  });
}
try {
  const playback = await browser.newPage({viewport:{width:1500,height:900}});
  playback.on('pageerror', error => errors.push(error.message));
  playback.on('console', message => {if(message.type()==='error') errors.push(message.text());});
  await playback.goto(root+'#/git-for-cicd/1');
  await playback.locator('#stage-caption:not([hidden])').waitFor();
  assert.equal(await current(playback),'0');
  await playback.waitForFunction(() => document.querySelector('.beat-chip[aria-current]')?.dataset.beat==='1');
  assert.equal(await playback.locator('.node[data-id="ben"]').evaluate(node => getComputedStyle(node).display), 'none');
  await playback.locator('#pause-btn').click();
  await playback.waitForTimeout(2800);
  assert.equal(await current(playback),'1');
  await playback.locator('.beat-chip[data-beat="3"]').focus();
  await playback.keyboard.press('Space');
  assert.equal(await current(playback),'3');
  await playback.locator('#replay-btn').click();
  assert.equal(await current(playback),'0');
  assert.equal(await playback.locator('#pause-btn').getAttribute('aria-pressed'),'false');
  await playback.goto(root+'#/git-for-cicd/2');
  await playback.waitForFunction(() => document.querySelector('#g-title')?.textContent === 'Choose how work reaches main');
  await playback.locator('#pause-btn[aria-pressed="false"]').click();
  await playback.locator('[data-beat="4"]').click();
  await playback.locator('[data-beat="5"]').click();
  assert.equal(await playback.locator('.node[data-id="shipped"]').evaluate(node => getComputedStyle(node).display), 'none');
  await playback.close();
  for (const [width,height] of [[1500,900],[1280,800],[390,844]]) {
    const page = await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
    page.setDefaultTimeout(8000);
    page.on('pageerror', e=>errors.push(e.message));
    page.on('console', m=>{if(m.type()==='error') errors.push(m.text());});
    for (const theme of ['light','dark']) {
      for (const [stepIndex,step] of lesson.steps.entries()) {
        const stepNo = stepIndex + 1;
        await page.goto(root+'?theme='+theme+'#/git-for-cicd/'+stepNo);
        await page.waitForFunction(title => document.querySelector('#g-title')?.textContent===title,step.title);
        await page.evaluate(()=>document.fonts.ready);
        if ((await page.locator('#pause-btn').getAttribute('aria-pressed')) !== 'true') await page.locator('#pause-btn').click();
        assert.equal((await page.locator('html').getAttribute('data-theme')) ?? 'light',theme);
        const active = page.locator('#tree .lesson-link.is-active');
        assert.equal(await active.getAttribute('href'),'#/git-for-cicd/'+stepNo);
        assert.equal((await active.textContent()).trim(),step.short);
        assert.deepEqual(await page.locator('.command-guide dt').allTextContents(),Object.keys(step.commandGuide));
        assert.equal(await page.locator('#g-body > p').count(),2);
        let initialCamera;
        for (const [i,frame] of [step,...step.reveal].entries()) {
          await page.locator('.beat-chip[data-beat="'+i+'"]').click();
          assert.equal(await current(page),String(i));
          assert.equal(await page.locator('#stage-caption').innerHTML(),frame.caption);
          assert.equal(await page.locator('[data-metric="status"] .metric__value').textContent(),frame.metrics.status.v);
          assert.deepEqual((await page.locator('.term-card__body').textContent()).split('\n'),frame.panels[0].lines.map(l=>l.replace(/^! /,'')));
          const camera = await page.locator('#stage-svg').getAttribute('viewBox');
          initialCamera ??= camera;
          assert.equal(camera,initialCamera);
          assert.deepEqual(await page.locator('.node:not(.is-hidden)').evaluateAll(nodes=>nodes.map(n=>n.dataset.id).sort()), [...frame.show].sort());
          const info = await geometry(page);
          const omittedLabels = frame.edges.filter(({label}) => label && !info.labels.includes(label)).map(({label}) => label);
          results.push({width,theme,stepNo,beat:i+1,...info,omittedLabels});
          if ((width===1500 && theme==='light') || (width===390 && theme==='dark')) {
            await page.locator('#stage-svg').screenshot({path:`tmp/git-camera/git-for-cicd/beats/${width}-${stepNo}-${i+1}.png`,
              animations:'disabled', style:'#app .topbar, .mobile-nav { visibility: hidden; }'});
          }
        }
      }
    }
    if(width!==390) {
      await page.locator('#next-btn').click();
      await page.waitForURL(/#\/concepts\/1$/);
      await page.waitForFunction(() => document.querySelector('#g-title')?.textContent === 'From commit to production');
      assert.equal(await page.locator('.command-guide').count(),0);
    }
    await page.close();
  }
  assert.deepEqual(errors,[]);
} finally {
  await writeFile('tmp/git-camera/git-for-cicd/browser-results.json',JSON.stringify(results,null,2));
  await browser.close();
}
for(const row of results.filter(row => row.problems.length)) console.log(row.width,row.theme,row.stepNo,row.beat,row.problems);
console.log(results.length,'beat views;',results.filter(row=>row.problems.length).length,'with layout problems;',errors.length,'console errors');
assert.equal(results.filter(row=>row.problems.length).length,0);

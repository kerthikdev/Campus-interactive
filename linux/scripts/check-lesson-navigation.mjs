import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { SECTIONS } from '../src/sections.js';

const browser = await chromium.launch({channel: process.env.CHROME_CHANNEL});
try {
  const page = await browser.newPage();
  const failures = [];
  page.on('pageerror', error => failures.push(error.message));
  await page.goto((process.env.LINUX_QA_ORIGIN ?? 'http://127.0.0.1:4191') + '/linux/#/permissions/1');
  await page.waitForSelector('#next-btn');
  await page.evaluate(() => document.fonts.ready);
  for (const [width,height] of [[1440,900],[1280,720],[1024,768],[390,844]]) {
    await page.setViewportSize({width,height});
    let count = 0;
    for (const [id] of SECTIONS) {
      let total = 1;
      for (let step = 1; step <= total; step++) {
        const route = '#/' + id + '/' + step;
        const result = await page.evaluate(async hash => {
          if (location.hash !== hash) {
            const changed = new Promise(resolve => window.addEventListener('hashchange', resolve, {once:true}));
            location.hash = hash;
            await changed;
          }
          const el = s => document.querySelector(s);
          const rect = s => el(s).getBoundingClientRect();
          const issues = [];
          for (const selector of ['.guide__nav','.mobile-nav','#next-btn','#m-next','#beat-controls','#stepper','.lesson-side','.lesson-scene']) {
            const node = el(selector);
            if (node.clientWidth && node.scrollWidth > node.clientWidth + 1) issues.push(selector);
          }
          if (rect('#stage-svg').height < 150 || rect('.stage__caption').bottom > rect('.stage').bottom + 1 ||
              (rect('.term-card').height && rect('.stage').bottom > rect('.term-card').top)) issues.push('stage');
          if (rect('.term-card').height && el('.term-card').scrollHeight > el('.term-card').clientHeight + 1) issues.push('terminal');
          if (document.documentElement.scrollWidth > innerWidth) issues.push('page');
          return {total:el('#stepper').children.length, id:el('#stage-card').dataset.lesson, issues};
        }, route);
        assert.equal(result.id,id);
        total = result.total;
        count++;
        if (result.issues.length) failures.push([width,route,result.issues]);
        if (process.env.QA_SHOTS && id === 'permissions' && step === 1) await page.screenshot({path:process.env.QA_SHOTS + width + '.png'});
      }
    }
    console.log({width,count,failures:failures.length}, failures.slice(-3));
  }
  assert.deepEqual(failures, []);
} finally { await browser.close(); }

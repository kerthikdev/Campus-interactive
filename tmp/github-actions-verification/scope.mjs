import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { isDeepStrictEqual } from 'node:util';
import { LESSONS } from '../../interactive/cicd/src/course.js';
import { pathToFileURL } from 'node:url';
import { readFile } from 'node:fs/promises';

const backup = (await readFile(new URL('./backup.txt',import.meta.url),'utf8')).trim();
const before = (await import(pathToFileURL(backup + '/cicd/src/course.js'))).LESSONS;
assert.equal(LESSONS.length,before.length);
for (const lesson of before.filter(l => l.id !== 'github-actions')) {
  assert.ok(isDeepStrictEqual(lesson,LESSONS.find(l=>l.id===lesson.id)),lesson.id);
}
console.log('All 25 other course topic definitions match the backup.');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport:{width:1440,height:900}, reducedMotion:'reduce' });
const root = port => 'http://127.0.0.1:'+port+'/cicd/';
const artifact = name => new URL(name, import.meta.url).pathname;
try {
  for (const theme of ['light','dark']) {
    const snapshots = [];
    const metrics = [];
    for (const [stage,port] of [['before',4196],['after',4197]]) {
      await page.goto(root(port)+'?theme='+theme+'#/jenkins/7');
      await page.locator('.beat-chip').last().click();
      await page.evaluate(()=>document.fonts.ready);
      await page.mouse.move(1,1);
      await page.waitForTimeout(360);
      metrics.push(await page.locator('#metrics').innerText());
      snapshots.push(await page.locator('#stage-svg').screenshot());
      await page.locator('#stage-card').screenshot({
        path:artifact('jenkins-'+stage+'-'+theme+'.png'), animations:'disabled',
      });
    }
    assert.equal(snapshots[0].equals(snapshots[1]),true,theme);
    assert.deepEqual(metrics[0],metrics[1],theme);
    console.log('Jenkins Recap before and after SVG screenshot is byte-identical and metrics match in '+theme+'.');

    await page.goto(root(4197)+'?theme='+theme+'#/github-actions/2');
    await page.reload();
    await page.locator('#transcript-toggle').waitFor();
    assert.equal(await page.locator('#transcript-toggle').getAttribute('aria-expanded'),'false');
    assert.equal(await page.locator('#pause-btn').getAttribute('aria-pressed'),'false');
    const seek = page.locator('#diagram-seek');
    await seek.scrollIntoViewIfNeeded();
    const width = (await seek.boundingBox()).width;
    await seek.click({position:{x:width-2,y:5}});
    assert.equal(await page.locator('#pause-btn').getAttribute('aria-pressed'),'true');
    assert.equal(await seek.inputValue(),'6');
    await page.locator('#transcript-toggle').click();
    await seek.focus();
    const mark = page.locator('#term-card mark');
    await mark.waitFor();
    assert.match(await mark.textContent(),/needs: test/);
    await page.locator('#term-card').screenshot({
      path:artifact('yaml-needs-'+theme+'.png'), animations:'disabled',
    });
    await page.keyboard.press('Home');
    assert.equal(await seek.inputValue(),'1');
    assert.doesNotMatch(await mark.textContent(),/needs: test/);
    await page.locator('#transcript-toggle').click();
  }
  console.log('Clicking progress seeks and pauses, keyboard Home seeks, and YAML highlight follows the current beat.');
} finally {
  await browser.close();
}

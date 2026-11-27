import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { isDeepStrictEqual } from 'node:util';
import { LESSONS } from '../../interactive/cicd/src/course.js';
import { pathToFileURL } from 'node:url';
import { readFile } from 'node:fs/promises';

const backup = (await readFile(new URL('./backup.txt',import.meta.url),'utf8')).trim();
const before = (await import(pathToFileURL(backup + '/cicd/src/course.js'))).LESSONS;
assert.equal(LESSONS.length,before.length);
for (const lesson of before.filter(l => l.id !== 'gitlab-ci')) {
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
    const scenes = [];
    for (const [stage,port] of [['before',4198],['after',4201]]) {
      await page.goto(root(port)+'?theme='+theme+'#/github-actions/7');
      await page.locator('.beat-chip').last().click();
      await page.evaluate(()=>document.fonts.ready);
      await page.mouse.move(1,1);
      await page.waitForTimeout(360);
      metrics.push(await page.locator('#metrics').innerText());
      scenes.push(await page.locator('#stage-svg').evaluate(svg => ({
        viewBox: svg.getAttribute('viewBox'), width: svg.clientWidth, height: svg.clientHeight,
        nodes: [...svg.querySelectorAll('.node:not(.is-hidden)')].map(n => [n.getAttribute('class'), n.getAttribute('transform'), n.getAttribute('aria-label')]),
        edges: [...svg.querySelectorAll('.edge')].map(e => [e.getAttribute('d'), e.getAttribute('class')]),
        labels: [...svg.querySelectorAll('.labels text')].map(n => n.textContent),
      })));
      snapshots.push(await page.locator('#stage-svg').screenshot({path:artifact('github-actions-diagram-'+stage+'-'+theme+'.png')}));
      await page.locator('#stage-card').screenshot({
        path:artifact('github-actions-'+stage+'-'+theme+'.png'), animations:'disabled',
      });
    }
    assert.deepEqual(scenes[0],scenes[1],theme);
    assert.deepEqual(metrics[0],metrics[1],theme);
    console.log('GitHub Actions Recap diagram geometry, labels, states and metrics match in '+theme+' (pixel-exact: '+snapshots[0].equals(snapshots[1])+').');

    await page.goto(root(4201)+'?theme='+theme+'#/gitlab-ci/2');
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
    assert.match(await mark.textContent(),/needs: \[build, unit, lint\]/);
    await page.locator('#term-card').screenshot({
      path:artifact('yaml-needs-'+theme+'.png'), animations:'disabled',
    });
    await page.keyboard.press('Home');
    assert.equal(await seek.inputValue(),'1');
    assert.equal(await mark.count(),0);
    await page.locator('#transcript-toggle').click();
    await page.goto(root(4201)+'?theme='+theme+'#/gitlab-ci/4');
    await page.locator('.beat-chip').nth(4).click();
    const omitted = page.locator(".node[aria-label='deploy omitted']");
    assert.match(await omitted.getAttribute('class'),/is-omitted/);
    assert.doesNotMatch(await omitted.getAttribute('class'),/is-down/);
    assert.ok(Number(await omitted.evaluate(n => getComputedStyle(n).opacity)) < 1);
    assert.notEqual(await omitted.locator('.node__outline').evaluate(n => getComputedStyle(n).strokeDasharray),'none');
    await page.mouse.move(1,1);
    await page.locator('#stage-svg').screenshot({path:artifact('omitted-'+theme+'.png')});
    await page.locator('.beat-chip').nth(5).click();
    assert.match(await page.locator(".node[aria-label='main deploy']").getAttribute('class'),/is-ok/);
    await page.locator('.beat-chip').nth(0).click();
    assert.doesNotMatch(await omitted.getAttribute('class'),/is-omitted/);
  }
  console.log('Clicking progress seeks and pauses, keyboard Home seeks, YAML highlight follows the current beat, and omitted jobs are visually distinct in both themes.');
} finally {
  await browser.close();
}

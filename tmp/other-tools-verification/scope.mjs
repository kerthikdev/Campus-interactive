import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { LESSONS } from '../../interactive/cicd/src/course.js';
import { pathToFileURL } from 'node:url';
import { readFile } from 'node:fs/promises';

const artifact = name => new URL(name, import.meta.url).pathname;
const path = (await readFile(artifact('backup.txt'),'utf8')).trim();
const before = (await import(pathToFileURL(path+'/cicd/src/course.js'))).LESSONS;
assert.equal(LESSONS.length,before.length);
for (const lesson of before.filter(l => l.id !== 'other-ci-tools')) {
  assert.deepEqual(lesson,LESSONS.find(l=>l.id===lesson.id),lesson.id);
}
console.log('All 25 other course topic definitions match the backup.');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport:{width:1440,height:900}, reducedMotion:'reduce' });
const root = port => 'http://127.0.0.1:'+port+'/cicd/';
try {
  for (const theme of ['light','dark']) {
    const snapshots = [];
    const scenes = [];
    for (const [phase,port] of [['before',4203],['after',4202]]) {
      await page.goto(root(port)+'?theme='+theme+'#/gitlab-ci/6');
      await page.locator('.beat-chip').last().click();
      await page.evaluate(()=>document.fonts.ready);
      await page.mouse.move(1,1);
      const svg = page.locator('#stage-svg');
      scenes.push(await svg.evaluate(svg=>({
        viewBox: svg.getAttribute('viewBox'), width: svg.clientWidth, height: svg.clientHeight,
        nodes: [...svg.querySelectorAll('.node:not(.is-hidden)')].map(n=>[n.getAttribute('class'),n.getAttribute('aria-label')]),
        edges: [...svg.querySelectorAll('.edge')].map(e=>[e.getAttribute('d'),e.getAttribute('class')]),
        labels: [...svg.querySelectorAll('.labels text')].map(n=>n.textContent),
        metrics: document.querySelector('#metrics').textContent,
      })));
      snapshots.push(await svg.screenshot({path:artifact(`gitlab-diagram-${phase}-${theme}.png`)}));
    }
    assert.deepEqual(scenes[0],scenes[1],theme);
    console.log('GitLab CI Recap geometry, labels, states and metrics match in '+theme+' (pixel-exact: '+snapshots[0].equals(snapshots[1])+').');
    await page.goto(root(4202)+'?theme='+theme+'#/other-ci-tools/2');
    assert.equal(await page.locator('#transcript-toggle').getAttribute('aria-expanded'),'false');
    const seek = page.locator('#diagram-seek');
    await seek.scrollIntoViewIfNeeded();
    const width = (await seek.boundingBox()).width;
    await seek.click({position:{x:width-2,y:5}});
    assert.equal(await seek.inputValue(),'6');
    assert.equal(await page.locator('#pause-btn').getAttribute('aria-pressed'),'true');
    await page.locator('#transcript-toggle').click();
    assert.match(await page.locator('#term-card .term-card__bar').innerText(),/\.circleci\/config\.yml/);
    const marks = page.locator('#term-card mark');
    assert.equal(await marks.count(),2);
    assert.match(await marks.first().innerText(),/requires: \[test\]/);
    assert.match(await marks.last().innerText(),/attach_workspace/);
    await page.locator('#term-card').screenshot({path:artifact('circleci-yaml-'+theme+'.png')});
    await seek.focus();
    await page.keyboard.press('Home');
    assert.equal(await seek.inputValue(),'1');
    assert.equal(await marks.count(),0);
    await page.goto(root(4202)+'?theme='+theme+'#/other-ci-tools/5');
    await page.locator('.beat-chip').nth(2).click();
    assert.match(await page.locator('#term-card .term-card__bar').innerText(),/pipelinerun\.yaml/);
    await page.locator('.beat-chip').last().click();
    assert.match(await page.locator('#term-card .term-card__bar').innerText(),/workflow\.yaml/);
    await page.locator('#transcript-toggle').click();
    const edges = await page.locator('.edge').evaluateAll(edges=>edges.map(e=>[e.dataset.from.at(-1),e.dataset.to.at(-1)]));
    assert.deepEqual(edges,[['A','B'],['B','C'],['F','E'],['E','D']]);
    await page.mouse.move(1,1);
    await page.locator('#stage-svg').screenshot({path:artifact('kubernetes-lanes-'+theme+'.png')});
  }
  console.log('Seek pauses, keyboard Home works, and the config filename and highlights follow the beat in both themes.');
  const phone = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  for (const theme of ['light','dark']) {
    await phone.goto(root(4202)+'?theme='+theme+'#/other-ci-tools/6');
    const comparison = phone.getByRole('region',{name:'Tool comparison'});
    assert.equal(await comparison.evaluate(e=>e.scrollWidth===e.clientWidth),true);
    const rows = comparison.locator('tbody tr');
    assert.equal(await rows.count(),5);
    assert.ok(await comparison.getByRole('rowheader',{name:'Tekton',exact:true}).isVisible());
    assert.ok(await comparison.getByText('Hosting',{exact:true}).last().isVisible());
    await comparison.evaluate(section => section.scrollIntoView({block:'start'}));
    await phone.screenshot({path:artifact('comparison-phone-'+theme+'.png')});
  }
  console.log('The comparison retains table headers and fits the phone width in both themes.');
} finally {
  await browser.close();
}

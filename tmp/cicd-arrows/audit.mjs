import { writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { LESSONS, lessonById, resolveStep } from '../../interactive/cicd/src/course.js';
import { ARCHIVED_SECTION } from '../../interactive/cicd/src/sections.js';

const port = process.env.CICD_PORT ?? 4211;
const phase = process.env.PHASE ?? 'before';
const dimensions = [[1920,1080],[1440,900],[1280,720],[390,844]];
const targets = [...LESSONS, lessonById(ARCHIVED_SECTION[0])].filter(lesson => process.argv.length === 2 || process.argv.includes(lesson.id));
const browser = await chromium.launch();
const rows = [], errors = [];
try {
  for (const [width,height] of dimensions.filter(([w]) => !process.env.WIDTH || w === Number(process.env.WIDTH))) {
    const page = await browser.newPage({viewport:{width,height}, reducedMotion:'reduce'});
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', entry => { if (entry.type()==='error') errors.push(entry.text()); });
    for (const lesson of targets) for (const [i] of lesson.steps.entries()) {
      const step = resolveStep(lesson,i);
      await page.goto(`http://127.0.0.1:${port}/cicd/?theme=${process.env.THEME || 'light'}#/${lesson.id}/${i+1}`);
      await page.waitForFunction(title => document.querySelector('#g-title')?.textContent === title, step.title);
      await page.evaluate(() => document.fonts.ready);
      const frames = await page.evaluate(expected => {
        const svg = document.querySelector('#stage-svg');
        const shapeById = new Map([...svg.querySelectorAll('.node')].map(n => [n.dataset.id, [...n.querySelectorAll('.node__outline')]]));
        const results = [];
        if (document.querySelector('#pause-btn').textContent.trim() === 'Pause') document.querySelector('#pause-btn').click();
        const buttons = [...document.querySelectorAll('.beat-chip')];
        for (const [index, edges] of expected.entries()) {
          buttons[index]?.click();
          const scale = svg.getScreenCTM().a;
          const pills = [...svg.querySelectorAll('.pill__bg')].filter(p => !p.closest('.is-hidden')).map(p => {
            const box = p.getBBox(), offset = p.parentElement.transform.baseVal.getItem(0).matrix;
            return { left: box.x + offset.e, top: box.y + offset.f, right: box.x + offset.e + box.width,
              bottom: box.y + offset.f + box.height, text: p.parentElement.textContent };
          });
          const connections = [...svg.querySelectorAll('.edge')].map((line,j) => {
            const id = line.dataset.from ? [line.dataset.from,line.dataset.to] : edges[j];
            const length = line.getTotalLength();
            const shapes = [...shapeById.entries()].filter(([id, shapes]) => shapes.length && !shapes[0].closest('.is-hidden'));
            let clear = 0, longest = 0, obscured = [];
            const slices = Math.max(1, Math.ceil(length / 2));
            for (let k = 0; k < slices; k++) {
              const p = line.getPointAtLength((k+0.5)*length/slices);
              const blocker = shapes.find(([, outlines]) => outlines.some(outline => outline.isPointInFill(p)));
              const badge = pills.find(box => p.x >= box.left && p.x <= box.right && p.y >= box.top && p.y <= box.bottom);
              if (blocker || badge) {
                longest = Math.max(clear,longest);
                clear = 0;
                const label = blocker?.[0] ?? badge.text;
                if (!obscured.includes(label)) obscured.push(label);
              } else clear += length/slices;
            }
            return {id, px:Math.round(length*scale*10)/10, world:Math.round(length*10)/10,
              visible:Math.round(Math.max(clear,longest)*scale*10)/10, obscured};
          });
          results.push(connections);
        }
        return results;
      },[step,...(step.reveal??[])].map(f=>(f.edges??step.edges??[]).map(e=>Array.isArray(e)?e.slice(0,2):[e.from,e.to])));
      rows.push(...frames.map((connections,b)=>({width,height,topic:lesson.id,step:i+1,beat:b+1,connections})));
      if (lesson.id==='software-delivery' && i===0 && width===1440) {
        for (const beat of [1,6]){
          await page.locator('.beat-chip').nth(beat).click();
          await page.locator('#stage-svg').screenshot({path:`tmp/cicd-arrows/${phase}-overview-${beat+1}.png`});
        }
      }
    }
    await page.close();
  }
}finally{
  await browser.close();
  await writeFile(`tmp/cicd-arrows/${phase}.json`, JSON.stringify({rows,errors}));
}
const total = rows.flatMap(row=>row.connections);
const short = rows.flatMap(({connections,...row})=>connections.filter(c=>c.visible<(row.width===390?18:24)).map(c=>({...row,...c})));
console.log(JSON.stringify({beats:rows.length,arrows:total.length,short:short.length,browserErrors:errors.length,
  customer:rows.find(r=>r.topic==='software-delivery'&&r.step===1&&r.beat===7&&r.width===1440)?.connections.find(c=>c.id?.join()==='customer,ticket'), examples:short.slice(0,18)},null,2));
if (errors.length || (process.env.STRICT && short.length)) process.exitCode = 1;

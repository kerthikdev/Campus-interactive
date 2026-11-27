import { chromium } from 'playwright';
import { writeFile } from 'node:fs/promises';
import { LESSONS } from '../../interactive/cicd/src/course.js';
import { iso } from '../../interactive/cicd/src/stage.js';
const browser = await chromium.launch();
const page = await browser.newPage({viewport:{width:1500,height:900},reducedMotion:'reduce'});
const results = [];
try {
  for (const lesson of LESSONS.slice(0,2)) {
    for (const [index,step] of lesson.steps.entries()) {
      const hash = '#/'+lesson.id+'/'+(index+1);
      await page.goto('http://localhost:4170/cicd/'+hash);
      await page.waitForFunction(([title, slug]) => location.hash===slug&&document.querySelector('#g-title')?.textContent===title,[step.title,hash]);
      const measurement=await page.evaluate(()=>{
        const svg = document.querySelector('#stage-svg');
        const [, , width,height] = svg.getAttribute('viewBox').split(' ').map(Number);
        const rect=svg.getBoundingClientRect();
        return {width,height,scale:Math.min(rect.width/width,rect.height/height), referenceScale:Math.min(870/width,285/height)};
      });
      const ids = new Set([step,...step.reveal].flatMap(frame=>frame.show));
      const projected = [...ids].map(id=>iso(lesson.nodes[id].x,lesson.nodes[id].y));
      const span = axis => Math.max(...projected.map(p=>p[axis]))-Math.min(...projected.map(p=>p[axis]));
      results.push({lesson:lesson.id,step:index+1,title:step.short,spanX:span(0),spanY:span(1),...measurement});
    }
  }
} finally {
  await browser.close();
  await writeFile('tmp/git-camera/'+(process.argv[2]??'before')+'.json',JSON.stringify(results,null,2));
}
const later = results.filter(r=>r.lesson!=='software-delivery');
for(const lesson of LESSONS.slice(1)){
 const rows=later.filter(r=>r.lesson===lesson.id);
 const small=rows.filter(r=>r.referenceScale<.50).map(r=>r.step);
 if(small.length) console.log(lesson.id,'<0.50 at 870×285:',small.join(', '));
}
console.log(later.length,'other steps screened;',later.filter(r=>r.referenceScale<.50).length,'below 0.50 at 870×285.');

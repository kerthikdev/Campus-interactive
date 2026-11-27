import { writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const destination = process.argv[2] ?? 'before';
const dev = 'http://127.0.0.1:4189/cicd/';
const actual = 'http://localhost:4170/cicd/';
const browser = await chromium.launch();
const page = await browser.newPage({viewport:{width:1500,height:900},reducedMotion:'reduce'});
page.setDefaultTimeout(9000);
await page.route('**/src/stage.js', async route => {
  const response = await route.fetch();
  let source = await response.text();
  source = source.replace('const extra = []; // screen rects the camera must also fit',
    'const extra = []; const cameraElements = [];');
  source = source.replace('extra.push(g.getBBox());','extra.push(g.getBBox()); cameraElements.push(g);');
  source = source.replace('if (layer.childElementCount) extra.push(layer.getBBox());',
    'if (layer.childElementCount) { extra.push(layer.getBBox()); cameraElements.push(layer); }');
  source = source.replace('    return extra;\n  }', `    if (this.svg.classList.contains('is-measuring')) {
      const box = (el) => { const {x,y,width,height} = el.getBBox(); return {x,y,right:x+width,bottom:y+height,width,height}; };
      (window.cameraSamples ??= []).push({
        beat: step.metrics.stage,
        rects: extra.map((r,i) => ({source: cameraElements[i]?.dataset.id || cameraElements[i]?.getAttribute("class"), x:r.x, y:r.y, right:r.x+r.width,bottom:r.y+r.height})),
        children: cameraElements.flatMap(el=>Array.from(el.children).filter(child=>child.getBBox&&getComputedStyle(child).display!=='none').map(child=>({node:el.dataset.id||el.getAttribute('class'), kind:child.getAttribute('class'), text:child.textContent,...box(child)}))),
      });
    }
    return extra;
  }`);
  await route.fulfill({response,body:source});
});
const total = [];
for (const [base,topic,count] of [[dev,'software-delivery',6],[actual,'software-delivery',6],[actual,'git-for-cicd',7]]) {
  for (let step=1; step<=count; step++) {
    await page.goto(base+'#/'+topic+'/'+step);
    await page.waitForFunction(n=>document.querySelector('#g-step')?.textContent.includes('Step '+n+' /'),step);
    if (base===dev) await page.waitForFunction(()=>window.cameraSamples?.length);
    const result = await page.evaluate(() => {
      const svg=document.querySelector('#stage-svg');
      const {width,height}=svg.getBoundingClientRect();
      const [, , w,h]=svg.getAttribute('viewBox').split(' ').map(Number);
      return {width,height,w,h,scale:Math.min(width/w,height/h),frames:window.cameraSamples?.splice(0)};
    });
    const rects = result.frames?.flatMap(f=>f.rects.map(r=>({...r,beat:f.beat}))) ?? [];
    const extremes = rects.length ? ['x','y','right','bottom'].map((k,i) => rects.reduce((best,r) => (i<2 ? r[k]<best[k] : r[k]>best[k]) ? r : best)) : null;
    total.push({base,topic,step,...result});
    console.log(base,topic,step,`${result.w} × ${result.h}; scale ${result.scale.toFixed(3)}, stage ${result.width} × ${result.height}`,extremes?.map(r=>r.source+':'+r.beat));
  }
}
await writeFile(`tmp/delivery-camera/${destination}.json`,JSON.stringify(total,null,2));
await browser.close();

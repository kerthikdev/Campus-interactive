import { writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage({viewport:{width:1500,height:900},reducedMotion:'reduce'});
await page.addInitScript(() => {
  const getBBox = SVGGraphicsElement.prototype.getBBox;
  SVGGraphicsElement.prototype.getBBox = function (...args) {
    const box = getBBox.apply(this,args);
    if (this.ownerSVGElement?.classList.contains('is-measuring') && this.matches('.node, .edges, .labels, .queues')) {
      const {x,y,width,height}=box;
      (window.cameraRects??=[]).push({id:this.dataset.id||this.getAttribute('class'),x,y,right:x+width,bottom:y+height,width,height,
        detail: [...this.children].filter(el=>el.matches('.node__body, .node__hud, .pill')).map(el=>{
          const r=getBBox.call(el);
          return {className:el.getAttribute('class'), text:el.textContent, x:r.x,y:r.y,width:r.width,height:r.height};
        })});
    }
    return box;
  };
});
const report = [];
for (let step=1;step<=6;step++) {
  await page.goto('http://localhost:4170/cicd/#/software-delivery/'+step);
  await page.waitForFunction(n=>document.querySelector('#g-step')?.textContent.includes('Step '+n+' /'),step);
  const rects=await page.evaluate(()=>window.cameraRects.splice(0));
  const extrema=['x','y','right','bottom'].map((key,i)=>rects.reduce((best,r)=>(i<2?r[key]<best[key]:r[key]>best[key])?r:best));
  report.push({step,rects,extrema});
  console.log(step,...extrema.map((r,i)=>[r.id, Math.round(r[['x','y','right','bottom'][i]])]));
  if(step===4||step===5)console.log(JSON.stringify(extrema.map(r=>r.detail)));
}
await writeFile('tmp/delivery-camera/built-bounds-before.json',JSON.stringify(report,null,2));
await browser.close();

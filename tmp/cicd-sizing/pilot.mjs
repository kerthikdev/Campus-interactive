import {chromium} from 'playwright';
import {writeFile} from 'node:fs/promises';

const phase=process.argv[2];
const browser=await chromium.launch();
const rows=[];
const topics=['before','reference'].includes(phase)?['basics','commands','software-delivery','jenkins','github-actions']:['software-delivery','jenkins','github-actions'];
try{
  for (const [width,height] of [[1440,900],[1280,720],[1920,1080],[390,844]]) {
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
    for (const topic of topics) {
      const linux=['basics','commands'].includes(topic);
      if (phase==='reference' && !linux) continue;
      const port=linux?4210:4211;
      const area=linux?'linux':'cicd';
      await page.goto(`http://127.0.0.1:${port}/${area}/?theme=light#/${topic}/1`);
      const svg=page.locator('#stage-svg[viewBox]');
      await svg.waitFor();
      await page.waitForFunction(topic=>location.hash === '#/'+topic+'/1' && document.querySelector('#lesson-title')?.textContent?.trim() && document.querySelector('#stage-svg')?.getAttribute('viewBox'),topic);
      await page.evaluate(()=>document.fonts.ready);
      const chips=page.locator('.beat-chip');
      const count=await chips.count();
      for (const beat of count?[0,count-1]:[0]){
        if(count)await chips.nth(beat).evaluate(e=>e.click());
        await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
        const result=await svg.evaluate(svg=>{
          const box=svg.getBoundingClientRect();
          const nodes=[...svg.querySelectorAll('.node:not(.is-hidden)')].filter(n=>n.getBoundingClientRect().width>0);
          const widths=nodes.map(n=>(n.querySelector('.node__outline')??n.querySelector('.node__body')??n).getBoundingClientRect().width);
          const texts=[...svg.querySelectorAll('.node:not(.is-hidden) text,.labels text')].filter(n=>n.getBoundingClientRect().width>0);
          const size=n=>parseFloat(getComputedStyle(n).fontSize)*Math.hypot(n.getScreenCTM().a,n.getScreenCTM().b);
          const labels=texts.filter(n=>n.matches('.node__label'));
          const transport=document.querySelector('#stage-transport');
          const clipped=texts.filter(t=>{const r=t.getBoundingClientRect();return r.x<box.x-1||r.right>box.right+1||r.y<box.y-1||r.bottom>box.bottom+1});
          return {height:box.height, widths, main:labels.map(size), smallest:Math.min(...texts.map(size)), clipped:clipped.map(x=>x.textContent), barBottom:transport?.getBoundingClientRect().bottom};
        });
        rows.push({topic,width,viewportHeight:height,beat:beat+1,...result});
        if(beat===Math.max(0,count-1)&&[1440,1280].includes(width)){
          await page.locator('#stage-card').screenshot({path:`tmp/cicd-sizing/${phase}-${topic}-${width}.png`,animations:'disabled',style:'.topbar,.mobile-nav {visibility:hidden}'});
        }
      }
    }
    await page.close();
  }
}finally{await browser.close();await writeFile(`tmp/cicd-sizing/${phase}.json`,JSON.stringify(rows,null,2));}

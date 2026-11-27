import { chromium } from 'playwright';
import { lessonById } from '../../interactive/cicd/src/course.js';

const browser=await chromium.launch();
const cases=[
  {id:'basics', name:'Linux Basics', area:'linux', port:4210},
  {id:'commands', name:'Linux Commands', area:'linux', port:4210},
  {id:'software-delivery', name:'Software Delivery', area:'cicd', port:4212},
  {id:'jenkins', name:'Jenkins', area:'cicd', port:4212},
  {id:'github-actions', name:'GitHub Actions', area:'cicd', port:4212},
];
try {
  for(const [width,height] of [[1440,900],[1280,720]]){
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
    for(const theme of ['light','dark']){
      for(const {id,area,port} of cases){
        if(theme==='dark' && area==='linux') continue;
        await page.goto(`http://127.0.0.1:${port}/${area}/?theme=${theme}#/${id}/1`);
        await page.reload();
        await page.locator('#stage-svg[viewBox]').waitFor();
        if(area==='cicd') {
          await page.waitForFunction(title=>document.querySelector('#g-title')?.textContent===title,lessonById(id).steps[0].title);
          await page.locator('.beat-chip').last().evaluate(button=>button.click());
        }
        await page.evaluate(()=>document.fonts.ready);
        await page.waitForTimeout(120);
        const path=`tmp/cicd-sizing/${theme}-${id}-${width}`;
        await page.locator('#stage-card').screenshot({path:path+'.png', animations:'disabled',style:'.topbar,.mobile-nav {visibility:hidden}'});
        if(area==='cicd'&&theme==='light'){
          await page.evaluate(()=>{document.querySelector('#learn-view').scrollTop=0});
          await page.screenshot({path:path+'-viewport.png'});
        }
      }
    }
    await page.close();
  }
}finally{await browser.close();}

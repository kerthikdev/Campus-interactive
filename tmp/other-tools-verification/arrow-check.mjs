import { chromium } from 'playwright';
const browser = await chromium.launch();
for (const [width,height] of [[1440,900],[1280,720],[390,844]]) {
  const page = await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
  for (let step=1;step<=7;step++){
    await page.goto('http://127.0.0.1:4202/cicd/#/other-ci-tools/'+step);
    for(let beat=0;beat<6;beat++){
      await page.locator('.beat-chip').nth(beat).click();
      const crossings=await page.locator('#stage-svg').evaluate(svg=>{
        const huds=[...svg.querySelectorAll('.node:not(.is-hidden) .node__hud .pill__bg')];
        return [...svg.querySelectorAll('.edge')].flatMap(edge=>{
          const length=edge.getTotalLength();
          const matrix=edge.getScreenCTM();
          return huds.filter(hud=>{
            const box=hud.getBoundingClientRect();
            for(let offset=0;offset<length;offset+=3){
              const p=edge.getPointAtLength(offset).matrixTransform(matrix);
              if(p.x>box.left+1 && p.x<box.right-1 && p.y>box.top+1 && p.y<box.bottom-1)return true;
            }
            return false;
          }).map(hud=>[edge.dataset.from,edge.dataset.to,hud.parentNode.textContent]);
        });
      });
      if(crossings.length) console.log(width,step,beat+1,crossings);
    }
  }
  await page.close();
}
await browser.close();

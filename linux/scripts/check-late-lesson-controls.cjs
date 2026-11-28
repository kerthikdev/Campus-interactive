const assert=require('node:assert/strict');
const {chromium}=require('../../../learnhub/node_modules/playwright');
(async()=>{const b=await chromium.launch();try{
 const p=await b.newPage();
 for(const [id,step,hidden] of [['automation',1,true],['scripting',2,true],['scripting',1,false],['basics',1,false]]){
  await p.goto('http://127.0.0.1:4187/linux/#/'+id+'/'+step);
  await p.locator('#learn-checklist').evaluate(e=>e.open=true);
  await p.locator('#learn-practice').waitFor({ state: hidden ? 'hidden' : 'visible' });
 }
 await p.goto('http://127.0.0.1:4187/linux/#/scripting/1');
 await p.locator('#beat-controls [data-beat="0"]').click();
 await p.locator('#pause-btn').click();
 assert.equal(await p.locator('#term-transcript .has-caret').evaluate(e=>getComputedStyle(e,'::after').animationPlayState),'paused');
 await p.locator('#pause-btn').click();
 assert.equal(await p.locator('#term-transcript .has-caret').evaluate(e=>getComputedStyle(e,'::after').animationPlayState),'running');
 console.log('Practice availability, pause and resume passed.');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});

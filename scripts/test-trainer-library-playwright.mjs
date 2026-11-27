import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';

const baseURL=process.env.LEARNHUB_URL||'http://localhost:5173';
const batchId='8a0437d8-69f9-4eaf-bb03-d9ae9fd68f18';
const route='/trainer/library/c1?batch='+batchId;
const user={id:'trainer-library-ui',name:'Aajera Trainer',email:'trainer@example.test',role:'trainer',managementRole:null,onboardingRequired:false};
const batch={id:batchId,name:'DevOps-102',code:'102',status:'in_progress',courseId:'c1',courseTitle:'Linux',timezone:'Asia/Kolkata',startsAt:'2026-10-01T00:00:00Z',endsAt:'2027-03-01T00:00:00Z',permissions:['batch.read','lesson.prepare','session.schedule','work.create','work.review']};

async function fixture(request){
 const path=new URL(request.request().url()).pathname;
 const body=path==='/api/auth/me'?user:path==='/api/trainer/context'?{organizations:[{id:'org-ui',name:'Orivian Academy',timezone:'Asia/Kolkata'}]}:path==='/api/trainer/batches'?[batch]:path==='/api/notifications/summary'?{unread:0}:{};
 await request.fulfill({status:200,contentType:'application/json',body:JSON.stringify(body)});
}

async function inspect(page,name,viewport){
 await page.setViewportSize(viewport);
 await page.goto(baseURL+route,{waitUntil:'networkidle'});
 await page.getByRole('heading',{level:1}).waitFor();
 const metrics=await page.evaluate(()=>{
  const rect=selector=>document.querySelector(selector)?.getBoundingClientRect().toJSON();
  const modules=[...document.querySelectorAll('.teaching-course-tree > details')].map(node=>{const box=node.getBoundingClientRect();const summary=node.querySelector(':scope > summary')?.getBoundingClientRect();return {open:node.hasAttribute('open'),x:box.x,width:box.width,summaryHeight:summary?.height||0};});
  return {bodyWidth:document.body.scrollWidth,viewportWidth:document.documentElement.clientWidth,intro:rect('.course-intro'),layout:rect('.course-curriculum-layout'),tree:rect('.teaching-course-tree'),rail:rect('.course-curriculum-layout > aside'),modules};
 });
 await page.screenshot({path:`tmp/trainer-library-${name}.png`,fullPage:true});
 return metrics;
}

await mkdir('tmp',{recursive:true});
const browser=await chromium.launch({headless:true});
const context=await browser.newContext();
await context.addInitScript(()=>localStorage.setItem('learnhub_token','trainer-library-fixture'));
const page=await context.newPage();
const consoleErrors=[];
page.on('console',message=>{if(message.type()==='error'||message.type()==='warning'&&!message.text().includes('React Router Future Flag Warning'))consoleErrors.push(message.type()+': '+message.text());});
page.on('pageerror',error=>consoleErrors.push(error.message));
await page.route('**/api/**',fixture);
const desktop=await inspect(page,'desktop',{width:1440,height:1000});
const tablet=await inspect(page,'tablet',{width:900,height:900});
const mobile=await inspect(page,'mobile',{width:390,height:844});
for(const [name,result] of Object.entries({desktop,tablet,mobile}))assert.ok(result.bodyWidth<=result.viewportWidth+1,`${name} horizontal overflow: ${result.bodyWidth} > ${result.viewportWidth}`);
assert.deepEqual(consoleErrors,[],consoleErrors.join('\n'));
await browser.close();
console.log(JSON.stringify({desktop,tablet,mobile,screenshots:['tmp/trainer-library-desktop.png','tmp/trainer-library-tablet.png','tmp/trainer-library-mobile.png']},null,2));

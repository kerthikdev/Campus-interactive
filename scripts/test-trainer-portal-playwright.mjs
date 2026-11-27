import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';

const baseURL=process.env.LEARNHUB_URL||'http://localhost:5173';
const shot=process.env.TRAINER_UI_SHOT||'trainer-ui';
const output='tmp/'+shot;
const hour=60*60*1000;
const now=Date.now();
const iso=offset=>new Date(now+offset*hour).toISOString();
const curriculum={id:'linux',title:'Linux',modules:[{id:'logs',title:'Log Management',lessons:[{id:'journald',title:'Systemd journal investigation'},{id:'rotation',title:'Log rotation and retention'}]}]};
const batch={id:'batch-ui',name:'DevOps-102',code:'102',status:'in_progress',courseId:'linux',courseTitle:'Linux + Networking + Git & GitHub + Shell Scripting + Python + CI/CD + Docker + Kubernetes + Cloud + Terraform + Ansible + Monitoring + Security + SRE Concepts',curriculum,students:24,timezone:'Asia/Kolkata',startsAt:iso(-24*30),endsAt:iso(24*90),permissions:['batch.read','students.read','session.schedule','work.create','work.review','lesson.prepare','leaves.review','followups.write']};
const user={id:'trainer-ui',name:'Aajera Trainer',email:'trainer@example.test',role:'trainer',managementRole:null,onboardingRequired:false,created_at:iso(-24*180)};
const workspace={asOf:iso(0),students:Array.from({length:24},(_,index)=>({id:'student-'+index,name:'Learner '+(index+1),email:`learner${index+1}@example.test`,batchId:batch.id,batchName:batch.name,enrollmentStatus:'enrolled',needsFollowup:index<2,progress:{done:8,total:20},attendance:{percentage:90,recorded:8,missing:index===0?1:0}})),sessions:[
 {id:'class-next',batchId:batch.id,batchName:batch.name,topic:'Linux log management',trainerName:user.name,startsAt:iso(24),endsAt:iso(25),timezone:batch.timezone,status:'scheduled',missingAttendance:0},
 {id:'class-later',batchId:batch.id,batchName:batch.name,topic:'Systemd journal investigation',trainerName:user.name,startsAt:iso(72),endsAt:iso(73),timezone:batch.timezone,status:'scheduled',missingAttendance:0},
 {id:'class-held',batchId:batch.id,batchName:batch.name,topic:'Linux permissions lab',trainerName:user.name,startsAt:iso(-48),endsAt:iso(-47),timezone:batch.timezone,status:'completed',missingAttendance:3}
]};
const work={items:[{id:'work-1',batchIds:[batch.id],title:'Investigate authentication logs'}],assignments:[],attempts:[
 {id:'attempt-1',assignmentId:'work-1',studentName:'Learner 1',workTitle:'Investigate authentication logs',batchId:batch.id,batchName:batch.name,status:'received',receivedAt:iso(-4),reviewOverdue:false},
 {id:'attempt-2',assignmentId:'work-2',studentName:'Learner 2',workTitle:'Build a log rotation policy',batchId:batch.id,batchName:batch.name,status:'under_review',receivedAt:iso(-30),reviewOverdue:true}
]};
const batchDetail={...batch,courses:[{id:'linux',title:'Linux'}],students:Array.from({length:24},(_,index)=>({id:'student-'+index,name:'Learner '+(index+1),email:`learner${index+1}@example.test`,enrollmentStatus:'enrolled'})),sessions:workspace.sessions.map(session=>({...session,lessonId:session.id==='class-next'?'journald':'rotation'})),records:[]};
const syllabus={rows:[{courseId:'linux',courseTitle:'Linux',moduleId:'logs',moduleTitle:'Log Management',lessonId:'journald',lessonTitle:'Systemd journal investigation',classes:[batchDetail.sessions[0]],work:[{id:'work-1',type:'assignment',title:'Investigate authentication logs',state:'published',dueAt:iso(72)}]},{courseId:'linux',courseTitle:'Linux',moduleId:'logs',moduleTitle:'Log Management',lessonId:'rotation',lessonTitle:'Log rotation and retention',classes:[batchDetail.sessions[1]],work:[]}]};

async function fixture(route){
 const url=new URL(route.request().url());
 const path=url.pathname;
 let body={};
 if(path==='/api/auth/me')body=user;
 else if(path==='/api/trainer/context')body={organizations:[{id:'org-ui',name:'Orivian Academy',timezone:'Asia/Kolkata',directoryEnabled:true}]};
 else if(path==='/api/trainer/batches')body=[batch];
 else if(path==='/api/trainer/batches/'+batch.id+'/syllabus')body=syllabus;
 else if(path==='/api/trainer/batches/'+batch.id)body=batchDetail;
 else if(path==='/api/trainer/workspace')body=workspace;
 else if(path==='/api/work-v6/workspace')body=work;
 else if(path==='/api/work-v6/meta')body={batches:[{...batchDetail,canCreate:true}],teams:[]};
 else if(path==='/api/work-v6/templates')body=[];
 else if(path==='/api/notifications/summary')body={unread:3};
 else body={};
 await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(body)});
}

async function inspect(page,name,viewport){
 await page.setViewportSize(viewport);
 await page.goto(baseURL+'/trainer/dashboard?batch='+batch.id,{waitUntil:'networkidle'});
 await page.getByRole('heading',{name:/Welcome back/}).waitFor();
 const layout=await page.evaluate(()=>({body:document.body.scrollWidth,viewport:document.documentElement.clientWidth,headings:[...document.querySelectorAll('h1,h2,h3')].map(node=>({tag:node.tagName,text:node.textContent?.trim()})),main:document.querySelector('main')?.getBoundingClientRect().toJSON(),palette:{hero:getComputedStyle(document.querySelector('.td-heading')).backgroundColor,primary:getComputedStyle(document.querySelector('.td-button-primary')).backgroundColor}}));
 assert.ok(layout.body<=layout.viewport+1,`${name} has horizontal overflow: ${layout.body}px > ${layout.viewport}px`);
 assert.equal(layout.headings.filter(row=>row.tag==='H1').length,1,`${name} must have one h1`);
 await page.screenshot({path:`${output}-${name}.png`,fullPage:true});
 return layout;
}

await mkdir('tmp',{recursive:true});
const browser=await chromium.launch({headless:true});
const context=await browser.newContext();
await context.addInitScript(()=>localStorage.setItem('learnhub_token','playwright-ui-fixture'));
const page=await context.newPage();
const consoleErrors=[];
page.on('console',message=>{if(message.type()==='error')consoleErrors.push(message.text());});
page.on('pageerror',error=>consoleErrors.push(error.message));
await page.route('**/api/**',fixture);
const desktop=await inspect(page,'desktop',{width:1440,height:1000});
const mobile=await inspect(page,'mobile',{width:390,height:844});
assert.equal(desktop.palette.hero,'rgb(18, 48, 74)','desktop hero must use the trainer navy token');
assert.equal(desktop.palette.primary,'rgb(8, 127, 120)','primary trainer actions must use teaching teal');
await page.getByRole('button',{name:'Open trainer navigation'}).click();
await page.getByRole('navigation',{name:'Trainer navigation'}).waitFor({state:'visible'});
assert.equal(await page.getByRole('link',{name:'Teaching overview'}).getAttribute('aria-current'),'page');
await page.screenshot({path:`${output}-mobile-nav.png`,fullPage:false});
await page.keyboard.press('Escape');
assert.equal(await page.locator('.mp-sidebar').isVisible(),false,'Escape must close the mobile trainer navigation');
await page.setViewportSize({width:1440,height:1000});
await page.goto(baseURL+'/trainer/batches/'+batch.id+'?tab=curriculum',{waitUntil:'networkidle'});
await page.getByRole('heading',{name:'Content delivery workspace'}).waitFor();
assert.equal(await page.getByRole('link',{name:'Create assignment'}).count(),1,'selected content must own one assignment action');
assert.equal(await page.getByRole('link',{name:'Create task'}).count(),1,'selected content must own one task action');
assert.equal(await page.getByRole('link',{name:'Create project'}).count(),0,'projects must not compete in the content work sidebar');
assert.ok((await page.getByRole('navigation',{name:'Content in selected module'}).getByRole('button').count())===2,'content sidebar must expose both lessons without leaving the page');
await page.screenshot({path:`${output}-content-workspace.png`,fullPage:true});
await page.getByRole('link',{name:'Create assignment'}).click();
await page.getByText('Activity builder',{exact:true}).waitFor();
assert.equal(new URL(page.url()).searchParams.get('tab'),'curriculum','inline builder must stay in the curriculum page');
assert.match(page.url(),/lesson=journald/,'inline builder must retain the selected lesson');
await page.screenshot({path:`${output}-content-builder.png`,fullPage:true});
assert.deepEqual(consoleErrors,[],`Browser console errors:\n${consoleErrors.join('\n')}`);
await browser.close();
console.log(JSON.stringify({desktop,mobile,screenshots:[`${output}-desktop.png`,`${output}-mobile.png`,`${output}-mobile-nav.png`,`${output}-content-workspace.png`,`${output}-content-builder.png`]},null,2));

// Course-wide UI QA: run from linux/ against the local dashboard server.
// node scripts/qa-course.mjs [base] [width] [theme] [output.json]
// This checks only browser-rendered training simulations; no host commands.
import { chromium } from 'playwright';
import { SECTIONS } from '../src/sections.js';
import { PART_LESSONS } from '../src/parts/index.js';
import { terminalSteps } from '../src/parts/terminal.js';
import { writeFileSync, readFileSync } from 'node:fs';
import { EXTENDED_LABS } from '../src/parts/extended-topics.js';
import assert from 'node:assert/strict';
const [, ,base='http://127.0.0.1:4170/linux',width='1440',theme='light',out] = process.argv;
const moments=[0.04,0.17,0.34,0.51,0.68,0.85,0.97];
const requested=(process.env.QA_SECTIONS??'').split(',').filter(Boolean);
const sections=SECTIONS.filter(([id])=>!requested.length||requested.includes(id));
const testNames={users:'user',groups:'group',permissions:'permission',processes:'process',services:'service',packages:'package'};
function routesFromTests(id){
 const file=testNames[id]; if(!file)return null;
 const text=readFileSync(new URL('../tests/'+file+'-lab.test.mjs',import.meta.url),'utf8');
 const match=text.match(/const\s+(?:routes|paths|solutions)\s*=\s*\[([^\]]+)\]/);
 return match?[...match[1].matchAll(/['"]([0-9]+)['"]/g)].map(m=>Array.from(m[1],Number)):null;
}
const browser=await chromium.launch();
const page=await browser.newPage({viewport:{width:+width,height:900}});
const errors=[], issues=[], lessons=[], counts={routes:0,parts:0,moments:0,commands:0,choices:0,explored:0,labs:0,labCommands:0,resets:0};
page.on('pageerror',error=>errors.push(String(error.message)));

const measure=()=>{
 const svg=document.querySelector('#part-svg'), frame=svg.getBoundingClientRect();
 const visible=node=>{for(let n=node;n&&n!==svg;n=n.parentElement)if(+getComputedStyle(n).opacity<.35)return false;return true};
 const items=[...svg.querySelectorAll('.sc-cap, .node:not(.is-hidden) .net-name, .sc-t, .sc-badge')]
   .filter(n=>!(n.matches('.sc-t')&&n.closest('.sc-cap'))&&(n.textContent.trim()||n.matches('.sc-badge'))&&visible(n))
   .map(n=>({name:n.textContent.trim()||'badge',node:n,moving:!!n.closest('.sc-packet'),enters:!!n.closest('[data-enters]'),r:n.getBoundingClientRect()})).filter(x=>x.r.width);
 const corners=node=>{const b=node.getBBox(),m=node.getScreenCTM();return [[b.x,b.y],[b.x+b.width,b.y],[b.x+b.width,b.y+b.height],[b.x,b.y+b.height]].map(([x,y])=>[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f])};
 const touch=(p,q)=>[p,q].every(s=>s.every((_,i)=>{const[x1,y1]=s[i],[x2,y2]=s[(i+1)%4],l=Math.hypot(x2-x1,y2-y1)||1,n=[(y2-y1)/l,(x1-x2)/l],range=r=>r.map(([x,y])=>x*n[0]+y*n[1]),a=range(p),b=range(q);return Math.min(Math.max(...a),Math.max(...b))-Math.max(Math.min(...a),Math.min(...b))>1.5}));
 const result=[];
 for(const [i,a] of items.entries()){
   if(!a.moving&&!a.enters&&innerWidth>1000&&(a.r.left<frame.left-1||a.r.right>frame.right+1||a.r.top<frame.top-1||a.r.bottom>frame.bottom+1))result.push('Label outside stage: '+a.name);
   for(const b of items.slice(i+1)){
     if(a.moving||b.moving)continue;
     const w=Math.min(a.r.right,b.r.right)-Math.max(a.r.left,b.r.left),h=Math.min(a.r.bottom,b.r.bottom)-Math.max(a.r.top,b.r.top);
     if(w>1&&h>2&&touch(corners(a.node),corners(b.node)))result.push('Overlap: '+a.name+' / '+b.name);
   }
 }
 if(document.documentElement.scrollWidth>innerWidth+1)result.push('Horizontal page overflow');
 const side=document.querySelector('#g-body');
 if(side.scrollWidth>side.clientWidth+1)result.push('Explanation overflow');
 return result;
};
async function navigate(id,n,parts){
 if(!counts.routes)await page.goto(base+'/'+id+'/'+n);
 else await page.evaluate(async ({id,n})=>{window.__route.go('#/'+id+'/'+n);await new Promise(r=>setTimeout(r,40))},{id,n});
 await page.locator('.part-chip').first().waitFor();
 await page.waitForFunction(({label,len})=>{const c=document.querySelectorAll('.part-chip');return c.length===len&&c[0]?.textContent.includes(label)},{label:parts[0].label,len:parts.length});
 await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
 counts.routes++;
}
try{
 for(const [id] of sections){
   const topic=PART_LESSONS[id];
   for(const [i,{parts,title}] of topic.steps.entries()){
     const before={...counts},issueStart=issues.length,errorStart=errors.length;
     await navigate(id,i+1,parts);
     for(const [j,part] of parts.entries()){
       const where=id+'/'+(i+1)+' part '+(j+1)+' '+part.label;
       await page.locator('.part-chip').nth(j).evaluate(el=>el.click());
       // Scene is paused during measurement to avoid animation timing races.
       if(await page.locator('#pause-btn span').textContent()==='Pause')await page.locator('#pause-btn').evaluate(el=>el.click());
       const unique=new Set();
       for(const m of moments){
         await page.evaluate(m=>new Promise(resolve=>{window.__scene(m);requestAnimationFrame(()=>requestAnimationFrame(resolve))}),m);
         for(const issue of await page.evaluate(measure))unique.add(issue);
         counts.moments++;
       }
       for(const issue of unique)issues.push({where,issue});
       // Exercise the live guided control on topics where it is available.
       if(await page.locator('.operation-bar').isVisible()){
         for(const t of terminalSteps(part.term)){
           const run=page.locator('.operation-bar button').first();
           assert.ok((await run.textContent()).includes(t.command),where+' expected '+t.command);
           await run.evaluate(el=>el.click());
           assert.ok((await page.locator('#term-transcript').textContent()).includes(t.command),where+' transcript');
           counts.commands++;
         }
       } else if(terminalSteps(part.term).length) {
         await page.locator('.part-tools [data-mode]').evaluate(el=>el.click());
         for(const t of terminalSteps(part.term)){
           await page.locator('.part-input input').fill(t.command);
           await page.locator('.part-input').evaluate(form=>form.requestSubmit());
           counts.commands++;
         }
         assert.equal(await page.locator('#term-shell').textContent(),'Complete',where+' guided replay');
       }
       if(part.practice){
         for(const c of part.practice.choices){
           const button=page.locator('.part-task').getByRole('button',{name:c.label,exact:true});
           await button.evaluate(el=>el.click());
           assert.ok((await page.locator('.part-task [role=status]').textContent()).includes(c.feedback),where+' decision');
           counts.choices++;
         }
       }
       if(await page.locator('.scene-explorer').isVisible()){
         const control=page.locator('.scene-explorer-steps button');
         assert.equal(await control.count(),3,where);
         await control.nth(1).evaluate(el=>el.click());
         assert.equal(await control.nth(1).getAttribute('aria-pressed'),'true',where+' checkpoint');
         if(process.env.QA_STRICT_PHASES==='1'){
           for(const phase of [0,1,2]){
             const node=page.locator('#part-svg [data-explore-phase="'+phase+'"]').first();
             assert.equal(await node.count(),1,where+' missing diagram phase '+phase);
             await node.evaluate(el=>el.dispatchEvent(new MouseEvent('click',{bubbles:true})));
             assert.equal(await control.nth(phase).getAttribute('aria-pressed'),'true',where+' direct phase '+phase);
           }
           const first=page.locator('#part-svg [data-explore-phase="0"]').first();
           await first.evaluate(el=>el.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true})));
           assert.equal(await control.nth(0).getAttribute('aria-pressed'),'true',where+' keyboard diagram interaction');
         }else{
           const node=page.locator('#part-svg [data-explore-phase="2"]').first();
           if(await node.count()){
             await node.evaluate(el=>el.dispatchEvent(new MouseEvent('click',{bubbles:true})));
             assert.equal(await control.nth(2).getAttribute('aria-pressed'),'true',where+' direct object');
           }
         }
         counts.explored++;
       }
       counts.parts++;
     }
     if(await page.getByText('Open sandbox',{exact:true}).isVisible()){
       await page.getByText('Open sandbox',{exact:true}).evaluate(el=>el.click());
       const lab=page.locator('.operation-lab'),initial=await lab.locator('.lab-state').textContent();
       const actions=lab.locator('.lab-actions button'), route=routesFromTests(id)?.[i]??Array.from({length:await actions.count()},(_,n)=>n);
       for(const index of route){await actions.nth(index).evaluate(el=>el.click());counts.labCommands++;}
       assert.match(await lab.locator('output').textContent(),/Goal reached/,id+'/'+(i+1)+' sandbox');
       counts.labs++;
       await lab.locator('header button').evaluate(el=>el.click());
       assert.equal(await lab.locator('.lab-state').textContent(),initial,id+'/'+(i+1)+' reset');
       counts.resets++;
       await page.getByText('Back to animation',{exact:true}).evaluate(el=>el.click());
     }
     lessons.push({id,lesson:i+1,title:title??parts[0].title,counts:Object.fromEntries(Object.entries(counts).map(([k,v])=>[k,v-before[k]])),issues:issues.slice(issueStart),errors:errors.slice(errorStart)});
   }
   console.log(id, 'verified', counts.routes,'routes;', counts.parts,'parts;',issues.length,'geometry findings');
 }
 const report={width:+width,theme,counts,issues,errors,lessons};
 if(out)writeFileSync(out,JSON.stringify(report,null,2));
 console.log(JSON.stringify({width:+width,theme,counts,issues,errors}));
 if(errors.length||issues.length)process.exitCode=1;
}finally{await browser.close()}

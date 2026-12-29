// Verify beginner content and its reading order throughout the local lesson UI.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { SECTIONS } from '../src/sections.js';
import { PART_LESSONS } from '../src/parts/index.js';
import { BEGINNER_CONTENT } from '../src/parts/beginner-data.js';
import { writeFileSync } from 'node:fs';
const [,,base='http://127.0.0.1:4170/linux',width='1440',theme='light',out] = process.argv;
const browser=await chromium.launch(),page=await browser.newPage({viewport:{width:+width,height:900}});
const errors=[],issues=[], counts={sections:0,lessons:0,parts:0,intros:0,technical:0,quizzes:0};
page.on('pageerror',e=>errors.push(e.message));
try {
  for(const [id] of SECTIONS){
    counts.sections++;
    for(const [i,s] of PART_LESSONS[id].steps.entries()){
      const where=id+'/'+(i+1);
      const guide=BEGINNER_CONTENT[id][i];
      if (!counts.lessons) await page.goto(base+'/'+where);
      else await page.evaluate(({id,i})=>window.__route.go('#/'+id+'/'+(i+1)),{id,i});
      await page.waitForFunction(({first,total})=>{const nodes=document.querySelectorAll('.part-chip');return nodes.length===total&&nodes[0]?.textContent.includes(first)&&document.querySelector('.beginner-explanation')},{first:s.parts[0].label,total:s.parts.length});
      await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);
      const result=await page.evaluate(({guide,parts,where})=>{
        const row={parts:0,intros:0,technical:0,quizzes:0,issues:[]};
        const norm=s=>s?.replace(/\s+/g,' ').trim();
        const fail=(j,msg)=>row.issues.push({where:where+'/'+(j+1),issue:msg});
        for(const [j,part] of parts.entries()){
          document.querySelectorAll('.part-chip')[j].click();
          const body=document.querySelector('#g-body'),simple=body.querySelector('.beginner-explanation'),details=body.querySelector('.beginner-technical'),quiz=body.querySelector('.part-task');
          const text=simple?.querySelector('p'),notice=simple?.querySelector('.beginner-watch p'),intro=body.querySelector('.beginner-situation p');
          if(norm(text?.textContent)!==norm(guide.parts[j][0]))fail(j,'Missing or mismatched plain text');
          if(norm(notice?.textContent)!==norm(guide.parts[j][1]))fail(j,'Missing or mismatched observation');
          if(j===0){if(norm(intro?.textContent)!==norm(guide.intro))fail(j,'Missing scenario');else row.intros++;}
          else if(intro)fail(j,'Unnecessary repeated scenario');
          if(!details||details.open)fail(j,'Technical notes not collapsed by default');
          else {
            details.querySelector('summary').click();
            if(!details.open)fail(j,'Technical notes cannot be expanded');
            else {
              const box=document.createElement('div');box.innerHTML=part.key;
              if(!norm(details.textContent).includes(norm(box.textContent)))fail(j,'Original key idea unavailable');
              else row.technical++;
              for(const original of part.body){box.innerHTML=original;if(!norm(details.textContent).includes(norm(box.textContent)))fail(j,'Original explanation unavailable');}
            }
            details.querySelector('summary').click();
          }
          if(part.practice){
            if(!quiz||!(simple.compareDocumentPosition(quiz)&Node.DOCUMENT_POSITION_FOLLOWING))fail(j,'Quiz must follow teaching');
            else row.quizzes++;
          }
          if(body.scrollWidth>body.clientWidth+1||document.documentElement.scrollWidth>innerWidth+1)fail(j,'Guide or page horizontal overflow');
          row.parts++;
        }
        return row;
      },{guide,parts:s.parts,where});
      counts.lessons++;for(const k of ['parts','intros','technical','quizzes'])counts[k]+=result[k];issues.push(...result.issues);
    }
    console.log(id, counts.lessons,'lessons',counts.parts,'parts',issues.length,'issues');
  }
  const report={width:+width,theme,counts,issues,errors};
  if(out)writeFileSync(out,JSON.stringify(report,null,2));
  console.log(JSON.stringify(report));
  assert.equal(counts.lessons,263);assert.equal(counts.parts,683);
  assert.equal(counts.intros,263);assert.equal(counts.technical,683);
  if(issues.length||errors.length)process.exitCode=1;
}finally{await browser.close();}

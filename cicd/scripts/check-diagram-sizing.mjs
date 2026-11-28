import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { LESSONS, lessonById, resolveStep } from '../src/course.js';
import { ARCHIVED_SECTION } from '../src/sections.js';

const limits = [
  { width: 1920, height: 1080, diagram: [460, 540], cube: [130, 165], label: [15, 18], text: 13 },
  { width: 1440, height: 900, diagram: [390, 440], cube: [115, 150], label: [14, 16], text: 12 },
  { width: 1280, height: 720, diagram: [300, 340], cube: [100, 130], label: [12.5, 14.5], text: 11 },
  { width: 390, height: 844, diagram: [340, 420], cube: [85, 120], label: [12, 14], text: 10 },
];
const base = process.env.CICD_BASE ?? 'http://127.0.0.1:4170/cicd/';
const all = [...LESSONS, lessonById(ARCHIVED_SECTION[0])];
const topics = process.argv.length > 2 ? process.argv.slice(2).map(id => {
  const lesson = lessonById(id);
  assert.ok(lesson, 'Unknown topic ' + id);
  return lesson;
}) : all;
const results = [];
const errors = [];
const failures = [];
const browser = await chromium.launch();

function diagramMeasurements() {
  const svg = document.querySelector('#stage-svg');
  const svgRect = svg.getBoundingClientRect();
  const asMatrix = ({a,b,c,d,e,f}) => new DOMMatrix([a,b,c,d,e,f]);
  const screen = asMatrix(svg.getScreenCTM());
  const nodes = [...svg.querySelectorAll('.node:not(.is-hidden)')];
  const matrixFor = element => {
    let relative = new DOMMatrix();
    for (let cursor = element; cursor !== svg; cursor = cursor.parentElement) {
      const list = cursor.transform?.baseVal;
      if (!list?.numberOfItems) continue;
      let local = new DOMMatrix();
      for (let i = 0; i < list.numberOfItems; i++) local = local.multiply(asMatrix(list.getItem(i).matrix));
      relative = local.multiply(relative);
    }
    return screen.multiply(relative);
  };
  const coords = element => {
    const { x, y, width, height } = element.getBBox();
    const matrix = matrixFor(element);
    const start = new DOMPoint(x,y).matrixTransform(matrix);
    const end = new DOMPoint(x+width,y+height).matrixTransform(matrix);
    return { left:start.x, top:start.y, right:end.x, bottom:end.y, width:end.x-start.x, height:end.y-start.y };
  };
  const bodies = nodes.map(node => ({
    id: node.dataset.id,
    shape: node.querySelector('.node__outline') ?? node.querySelector('.node__body'),
  }));
  const text = [...svg.querySelectorAll('text')].filter(t => !t.closest('.is-hidden') && t.textContent.trim());
  const size = item => {
    const matrix = matrixFor(item);
    return Math.hypot(matrix.a, matrix.b) * parseFloat(getComputedStyle(item).fontSize);
  };
  const clipped = (b, frame=svgRect) =>
    b.left < frame.left - 1 || b.right > frame.right + 1 || b.top < frame.top - 1 || b.bottom > frame.bottom + 1;
  const overlap = (a,b,epsilon=1) =>
    Math.min(a.right,b.right)-Math.max(a.left,b.left)>epsilon && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>epsilon;
  const problems = text.filter(t=>clipped(coords(t))).map(t=>'Clipped text '+t.textContent);
  const labels = text.map(element=>({element,rect:coords(element)}));
  for (const [i, a] of labels.entries()) {
    for (const b of labels.slice(i+1)) {
      if (overlap(a.rect,b.rect)) problems.push('Overlapping text '+a.element.textContent+' / '+b.element.textContent);
    }
  }
  for (const [i, a] of bodies.entries()) {
    const rect = coords(a.shape);
    if (clipped(rect)) problems.push('Clipped node '+a.id);
    for (const b of bodies.slice(i+1)) {
      const other = coords(b.shape);
      if (!overlap(rect,other,4)) continue;
      // Rounded isometric silhouettes can share an empty corner in their bounding boxes.
      const from = Math.max(rect.left,other.left), to = Math.min(rect.right,other.right);
      const top = Math.max(rect.top,other.top), bottom = Math.min(rect.bottom,other.bottom);
      const testShape = (shape,x,y) => {
        const p = new DOMPoint(x,y).matrixTransform(matrixFor(shape).inverse());
        return shape.isPointInFill?.(p) ?? true;
      };
      let hit = false;
      for(let x=from+2;x<to-1&&!hit;x+=4) for(let y=top+2;y<bottom-1;y+=4) {
        if(testShape(a.shape,x,y) && testShape(b.shape,x,y)){hit=true;break;}
      }
      if(hit) problems.push('Overlapping nodes '+a.id+' / '+b.id);
    }
  }
  const pills = [...svg.querySelectorAll('.pill__bg')].filter(p=>!p.closest('.is-hidden')).map(p=>({element:p,rect:coords(p)}));
  for (const [i,a] of pills.entries()) {
    if (clipped(a.rect)) problems.push('Clipped pill '+a.element.parentNode.textContent);
    for (const b of pills.slice(i+1)) {
      if(overlap(a.rect,b.rect,2)) problems.push('Overlapping pills '+a.element.parentNode.textContent+' / '+b.element.parentNode.textContent);
    }
  }
  const interactive = svg.classList.contains('has-interactive-diagram');
  const controls = document.querySelector(interactive ? '#stage-transport' : '.stage__controls');
  const caption = document.querySelector('#stage-caption');
  const metrics = document.querySelector('#metrics');
  const drawer = document.querySelector('#term-card');
  const pane = document.querySelector('#learn-view').getBoundingClientRect();
  const controlsBottom = Math.max(controls.getBoundingClientRect().bottom, caption.hidden ? 0 : caption.getBoundingClientRect().bottom);
  return {
    diagram: svgRect.height,
    cubes: Object.fromEntries(bodies.map(({id,shape})=>[id,coords(shape).width])),
    major: text.filter(t=>t.matches('.node__label, .pill--label .pill__text')).map(size),
    smallest: text.length ? Math.min(...text.map(size)) : null,
    view: svg.getAttribute('viewBox'),
    scale: Math.hypot(screen.a,screen.b),
    problems,
    horizontalOverflow: document.documentElement.scrollWidth > innerWidth + 1,
    controlsFit: controlsBottom <= Math.min(pane.bottom,innerHeight)+1 && metrics.getBoundingClientRect().top>=pane.top-1,
    transcriptClosed: drawer.hidden,
  };
}

try {
  for (const {width,height,...profile} of limits) {
    if (process.env.CICD_WIDTH && +process.env.CICD_WIDTH !== width) continue;
    const page = await browser.newPage({ viewport:{width,height}, reducedMotion:'reduce' });
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error') errors.push(m.text());});
    for (const lesson of topics) for(let index=0;index<lesson.steps.length;index++){
      const step = resolveStep(lesson,index);
      const route = `#/${lesson.id}/${index+1}`;
      await page.goto(base+'?theme='+(process.env.CICD_THEME??'light')+route);
      await page.waitForFunction(title=>document.querySelector('#g-title')?.textContent===title, step.title);
      await page.evaluate(()=>document.fonts.ready);
      const pause=page.locator('#pause-btn');
      if((await pause.innerText())==='Pause') await pause.evaluate(button=>button.click());
      const chips=page.locator('.beat-chip');
      const total=await chips.count();
      let first;
      for (const beat of total>1?[0,total-1]:[0]){
        if(total) await chips.nth(beat).evaluate(button=>button.click());
        await page.evaluate(()=>new Promise(resolve=>{
          document.querySelector('#learn-view').scrollTop=0;
          document.querySelector('#layout').scrollTop=0;
          requestAnimationFrame(()=>requestAnimationFrame(resolve));
        }));
        await page.waitForTimeout(70);
        const row=await page.evaluate(diagramMeasurements);
        const name=`${width}×${height} ${lesson.id}/${index+1} beat ${beat+1}`;
        results.push({lesson:lesson.id,step:index+1,beat:beat+1,width,height,...row});
        const range=(val,[min,max])=>typeof val==='number' && val>=min && val<=max;
        const fail=message=>failures.push(name+' '+message);
        if(!range(row.diagram,profile.diagram)) fail('diagram '+row.diagram.toFixed(2));
        for(const [id,value] of Object.entries(row.cubes)) if(!range(value,profile.cube))fail('cube '+id+' '+value.toFixed(2));
        for(const value of row.major) if(!range(value,profile.label))fail('main label '+value.toFixed(2));
        if(row.smallest!==null&&row.smallest<profile.text)fail('smallest '+row.smallest.toFixed(2));
        if(row.horizontalOverflow)fail('horizontal page overflow');
        if(width>=1280 && !row.controlsFit)fail('playback/caption or metrics outside view');
        if(!row.transcriptClosed)fail('transcript open');
        for(const issue of row.problems)fail(issue);
        if (!first) first = row;
        else {
          if(Math.abs(row.scale/first.scale-1)>0.05)fail('camera resized between beats');
          for(const [id,value] of Object.entries(row.cubes)){
            if(first.cubes[id] && Math.abs(value / first.cubes[id] -1)>0.05)fail('cube '+id+' resized between beats');
          }
        }
      }
    }
    await page.close();
  }
} finally {
  await browser.close();
  if(process.env.CICD_RESULTS)await writeFile(process.env.CICD_RESULTS,JSON.stringify({results,failures,errors},null,2));
}
for(const error of [...errors,...failures].slice(0,110)) console.error(error);
console.log(`${results.length} views, ${new Set(results.map(row=>row.lesson)).size} topics, ${failures.length} sizing/layout failures, ${errors.length} browser errors`);
if (failures.length || errors.length) process.exitCode=1;

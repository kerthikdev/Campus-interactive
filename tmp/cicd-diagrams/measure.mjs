import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { LESSONS } from '../../interactive/cicd/src/course.js';

const [phase = 'after', only] = process.argv.slice(2);
const folder = new URL(phase + '/', import.meta.url);
await mkdir(folder, { recursive: true });
const errors = [];
const rows = [];
const browser = await chromium.launch();

function geometry() {
  const svg = document.querySelector('#stage-svg');
  const rect = (element) => element.getBoundingClientRect();
  const box = rect(svg);
  const nodes = [...svg.querySelectorAll('.node:not(.is-hidden)')];
  const solid = nodes.map(n => n.querySelector('.node__outline') ?? n.querySelector('.node__body')).map(rect);
  const labels = [...svg.querySelectorAll('.node:not(.is-hidden) text, .labels text')];
  const pills = [...svg.querySelectorAll('.node:not(.is-hidden) .pill__bg, .labels .pill__bg')];
  const allText = labels.map(n => parseFloat(getComputedStyle(n).fontSize) * n.getScreenCTM().a).sort((a,b) => a-b);
  const widths = solid.map(b => b.width).sort((a,b) => a-b);
  const [left, right] = [Math.min(...solid.map(b => b.left)), Math.max(...solid.map(b => b.right))];
  const problems = [];
  const intersects = (a,b) => Math.min(a.right,b.right)-Math.max(a.left,b.left)>1.5 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1.5;
  for (const [i,a] of labels.entries()) for (const b of labels.slice(i+1)) {
    if (intersects(rect(a),rect(b))) problems.push('text overlap '+a.textContent+' / '+b.textContent);
  }
  for (const [i,a] of pills.entries()) {
    for (const b of pills.slice(i+1)) if (intersects(rect(a),rect(b))) problems.push('pill overlap '+a.parentElement.textContent+' / '+b.parentElement.textContent);
    for (const b of solid) if (intersects(rect(a),b)) problems.push('pill over node '+a.parentElement.textContent);
  }
  for (const label of [...labels, ...pills]) {
    const b = rect(label);
    if (b.x<box.x-1 || b.y<box.y-1 || b.right>box.right+1 || b.bottom>box.bottom+1) problems.push('label clipped '+(label.textContent||label.parentElement.textContent));
  }
  if (svg.classList.contains('has-interactive-diagram')) {
    for (const node of svg.querySelectorAll('.node.is-hidden')) {
      const style = getComputedStyle(node);
      if (style.visibility !== 'hidden' && +style.opacity > 0) problems.push('inactive node visible ' + node.dataset.id);
    }
    for (const edge of svg.querySelectorAll('.edge')) {
      const length = edge.getTotalLength();
      for (const node of nodes) {
        if ([edge.dataset.from, edge.dataset.to].includes(node.dataset.id)) continue;
        const outline = node.querySelector('.node__outline');
        if (!outline) continue;
        for (let offset = 3; offset < length - 3; offset += 4) {
          if (outline.isPointInFill(edge.getPointAtLength(offset))) {
            problems.push('arrow through ' + node.dataset.id + ' (' + edge.dataset.from + '/' + edge.dataset.to + ')');
            break;
          }
        }
      }
    }
  }
  const transport = document.querySelector('#stage-transport').getBoundingClientRect();
  const [, , vw,vh] = svg.getAttribute('viewBox').split(/\s+/).map(Number);
  return {
    boxWidth: box.width, boxHeight: box.height, scale: Math.min(box.width/vw,box.height/vh),
    minText: allText[0], medianText: allText[Math.floor(allText.length/2)],
    typicalNodeWidth: widths[Math.floor(widths.length/2)],
    centreOffset: (left+right)/2 - (box.left+box.width/2),
    nodeFill: (right-left)/box.width, pageOverflow: document.documentElement.scrollWidth>innerWidth+1,
    problems, transportBottom: transport.bottom,
  };
}

try {
  if (phase === 'before' && !only && process.env.CAPTURE_REFERENCE) {
    const reference = await browser.newPage({ viewport:{width:1440,height:900}, ignoreHTTPSErrors: true });
    try {
      await reference.goto('https://designed-to-scale.vercel.app/#/request-lifecycle/3',{timeout:20000});
      await reference.locator('svg text').first().waitFor({timeout:6000});
      await reference.screenshot({ path: new URL('reference.png', folder).pathname });
      console.log('Captured rendered reference',await reference.title());
    } catch (error) { console.log('Reference capture',error.message); }
    await reference.close();
  }

  for (const [width,height] of [[1440,900],[1280,720],[390,844]]) {
    const page = await browser.newPage({ viewport: { width,height }, reducedMotion:'reduce' });
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type()==='error') errors.push(message.text()); });
    for (const theme of ['light','dark']) {
      for (const lesson of only === 'legacy' ? LESSONS.slice(5,6) : LESSONS.slice(0,5).filter(l => !only || l.id === only)) {
        for (const [index, step] of lesson.steps.entries()) {
          const port = phase === 'before' ? 4193 : process.env.CICD_TEST_PORT || 4192;
          await page.goto('http://127.0.0.1:'+port+'/cicd/?theme='+theme+'#/'+lesson.id+'/'+(index+1));
          await page.waitForFunction(title => document.querySelector('#g-title')?.textContent===title,step.title);
          await page.evaluate(() => document.fonts.ready);
          if ((await page.locator('#pause-btn').getAttribute('aria-pressed')) === 'false') await page.locator('#pause-btn').click();
          const last = step.reveal?.length ?? 0;
          const indexes = last && await page.locator('.beat-chip').count() ? (process.env.ALL_BEATS ? Array.from({length:last+1},(_,i)=>i) : [0,last]) : [0];
          for (const beat of indexes) {
            if (last && await page.locator('.beat-chip').count()) await page.locator('.beat-chip[data-beat="'+beat+'"]').click();
            await page.waitForTimeout(85);
            const result = await page.evaluate(geometry);
            const expected = (beat ? step.reveal[beat-1] : step).edges?.filter(e => e.label).map(e => e.label) ?? [];
            const rendered = await page.locator('#stage-svg .labels text').allTextContents();
            result.omittedLabels = expected.filter(label => !rendered.includes(label));
            rows.push({ lesson:lesson.id, step:index+1, beat:beat+1, width,height,theme,...result });
            if (process.env.SCREENSHOTS !== '0' && ((theme === 'light' && width === 1440 && (beat===0||beat===last)) ||
                (theme === 'light' && width === 1280 && !index && beat===0) ||
                (theme === 'dark' && width === 390 && index === 2 && (beat===0||beat===last)) ||
                (only==='legacy' && index===0 && beat===0 && width===1440))) {
              const screenshot = new URL(lesson.id+'-'+(index+1)+'-'+(beat+1)+'-'+width+'-'+theme+'.png',folder);
              await page.locator(width === 390 ? '#stage-svg' : '#stage-card').screenshot({
                path:screenshot.pathname, animations:'disabled',
                style: width === 390 ? '.topbar, .mobile-nav { visibility: hidden; }' : '',
              });
            }
          }
        }
      }
    }
    await page.close();
  }
} finally {
  await browser.close();
  await writeFile(new URL((only??'all') + (process.env.ALL_BEATS ? '-extended' : '') + '.json', folder), JSON.stringify({ rows, errors },null,2));
}
assert.deepEqual(errors,[]);
console.log('Port', process.env.CICD_TEST_PORT || 4192, rows.length,'measured views','examples:', rows.filter(row=>row.problems.length||row.pageOverflow).slice(0,5));

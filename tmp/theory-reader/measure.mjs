import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { readFileSync, writeFileSync } from 'node:fs';
const phase = process.argv[2] ?? 'before';
const root='interactive/linux/src/theory-data/';
const read=id=>JSON.parse(readFileSync(root+id+'.json'));
const all=read('index').modules.flatMap(m=>Object.entries(read(m.id).pages));
const code=[...all].sort((a,b)=>(b[1].html.match(/theory-code"/g)||[]).length-(a[1].html.match(/theory-code"/g)||[]).length)[0][0];
const table=[...all].sort((a,b)=>Math.max(...[...(b[1].html.matchAll(/<tr>([\s\S]*?)<\/tr>/g))].map(x=>(x[1].match(/<th>/g)||[]).length),0)-Math.max(...[...(a[1].html.matchAll(/<tr>([\s\S]*?)<\/tr>/g))].map(x=>(x[1].match(/<th>/g)||[]).length),0))[0][0];
const pages=['m03/p3/s1','m01/overview/s1',code,table,'m03/p13/s1'];
const sizes=[1920,1710,1440,1280,1024,768,390];
const data=[];
const browser=await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] });
try {
 await Promise.all(['light','dark'].map(async theme=>{
  const page=await browser.newPage({reducedMotion:'reduce'});
  await page.addInitScript(value=>localStorage.setItem('lx:theme', JSON.stringify(value)), theme);
  for(const width of sizes) {
   await page.setViewportSize({width,height:895});
   for(const route of pages) {
    await page.goto('http://localhost:4170/linux/?theme='+theme+'#/practice/theory/'+route);
    await page.waitForFunction(expected => document.title === expected + ' — Linux Theory',
      read('index').modules.flatMap(m=>m.parts.flatMap(p=>p.topics)).find(t=>t.route===route).title);
    await page.locator('#theory-topic-title').waitFor();
    await page.evaluate(()=>document.fonts.ready);
    const measured=await page.evaluate(() => {
      const el=s=>document.querySelector(s), width=s=>Math.round(el(s)?.getBoundingClientRect().width ?? 0);
      const dims=s=> { const node=el(s); if(!node||!node.getBoundingClientRect().width)return null; const style=getComputedStyle(node);return {width:width(s),height:node.clientHeight,scrollHeight:node.scrollHeight,overflowY:style.overflowY,overscroll:style.overscrollBehaviorY,scrollbar:style.scrollbarColor,webkitWidth:getComputedStyle(node,'::-webkit-scrollbar').width};};
      const prose=el('.theory-prose'), article=el('.theory-reading');
      const color = text => (text.match(/\d+/g) ?? []).slice(0,3).map(Number);
      const luminance = rgb => rgb.map(value => value / 255).map(value => value <= .04045 ?
        value / 12.92 : ((value + .055) / 1.055) ** 2.4).reduce((total,value,i) => total + value * [.2126,.7152,.0722][i], 0);
      const contrast = (selector, backgroundSelector = selector) => {
        const foreground = el(selector), background = el(backgroundSelector);
        if (!foreground || !background) return null;
        const a = luminance(color(getComputedStyle(foreground).color)), b = luminance(color(getComputedStyle(background).backgroundColor));
        return Number(((Math.max(a,b)+.05)/(Math.min(a,b)+.05)).toFixed(2));
      };
      const overflow = [...prose.querySelectorAll('.theory-table, pre')].map(node => ({
        kind:node.matches('pre')?'code':'table',client:node.clientWidth,scroll:node.scrollWidth,
        style:getComputedStyle(node).overflowX,focus:node.tabIndex,
      })).filter(entry=>entry.scroll>entry.client+1);
      const line=prose.querySelector('p,h2,h3,ul,ol') ?? prose;
      return {
        theme:document.documentElement.dataset.theme,layout:width('.theory-layout'), article:width('.theory-reading'),
        prose:width('.theory-prose'), line:Math.round(line.getBoundingClientRect().width), minTop:Math.round(article.getBoundingClientRect().top),
        gutterLeft:Math.round(line.getBoundingClientRect().left-article.getBoundingClientRect().left),
        gutterRight:Math.round(article.getBoundingClientRect().right-line.getBoundingClientRect().right),
        tree:dims('.theory-desktop-contents'), reading:dims('.theory-reading'), rail:dims('.theory-rail')??dims('.theory-outline'),
        notes:[...document.querySelectorAll('[data-key-notes]')].some(x=>x.getBoundingClientRect().width),
        takeaway:[...document.querySelectorAll('[data-takeaway]')].some(x=>x.getBoundingClientRect().width),
        documentScroll:[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight],
        outerScroll:Math.max(0,el('#other-view').scrollHeight-el('#other-view').clientHeight),
        layoutScroll:Math.max(0,el('#layout').scrollHeight-el('#layout').clientHeight),
        activeFocus:document.activeElement?.id,
        search:width('#theory-search'),
        workspaceRight:Math.round(el('.theory-layout').getBoundingClientRect().right),
        contrast:{notes:contrast('.theory-rail .theory-note'),takeaway:contrast('.theory-rail .theory-takeaway'),
          prose:contrast('.theory-prose','.theory-reading'),status:contrast('#theory-status','.theory-reading')},
        themeBackground:getComputedStyle(document.body).backgroundColor,
        overflow,
      };
    });
    assert.equal(measured.theme,theme,route+' theme');
    if (phase==='after') {
      assert.ok(measured.notes && measured.takeaway,route+' notes');
      assert.deepEqual(measured.documentScroll,[0,0],route+' document scroll '+width);
      assert.ok(measured.workspaceRight <= width,route+' layout overflow '+width);
      assert.equal(measured.activeFocus,'theory-topic-title',route+' heading focus');
      assert.ok(measured.search >= 116,route+' search width '+width);
      assert.ok(measured.overflow.every(entry=>['auto','scroll'].includes(entry.style)&&entry.focus===0),
        route+' horizontal scroll containers '+width);
      if (width>=1024) {
        assert.equal(measured.outerScroll,0,route+' outer scroll '+width);
        assert.equal(measured.layoutScroll,0,route+' layout scroll '+width);
        for (const pane of [measured.tree,measured.reading,measured.rail].filter(Boolean)){
          assert.equal(pane.overflowY,'auto');
          assert.equal(pane.overscroll,'contain');
          assert.equal(pane.webkitWidth,'10px');
          assert.ok(pane.height<=895-measured.minTop);
        }
      }
      if (width>=1440) assert.ok(Math.max(measured.gutterLeft,measured.gutterRight)<=48,route+' gutters '+width);
    }
    data.push({route,width,height:895,...measured});
    if(route===pages[0] && [1710,390].includes(width)) await page.screenshot({path:'tmp/theory-reader/'+phase+'-'+width+'-'+theme+'.png'});
   }
  }
  await page.close();
 }));
} finally {await browser.close();}
writeFileSync('tmp/theory-reader/'+phase+'.json',JSON.stringify(data,null,2));
console.log(phase,data.length,pages);

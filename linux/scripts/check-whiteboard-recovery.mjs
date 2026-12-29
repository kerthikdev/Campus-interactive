// Test a simulated editor remount in a temporary browser profile.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { resolve } from 'node:path';

const server = await createServer({configFile:false, root:resolve('..'), server:{host:'127.0.0.1',port:0}});
await server.listen();
const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || undefined});
try {
  const page = await browser.newPage();
  await page.goto(server.resolvedUrls.local[0]+'shared/classroom/storage.js');
  const original = await page.evaluate(async () => {
    const { newBoard, addBoards } = await import('/shared/classroom/storage.js');
    const b = newBoard('Before deployment', {elements:[{id:'drawing',type:'rectangle'}],files:{},appState:{}});
    await addBoards([b]);
    return b;
  });
  const mount = () => page.evaluate(async id => {
    const { mountClassroom } = await import('/shared/classroom/classroom.js');
    const { getBoard } = await import('/shared/classroom/storage.js');
    window.readBoard = () => getBoard(id);
    window.dispose = mountClassroom(document.body,{id,loadEditor:async()=> (box,scene,change)=>{
      window.draw = elements => change(elements,{}, {});
      window.draw([]);
    }});
  },original.id);
  await page.reload();
  await mount();
  const accept = page.getByRole('button',{name:'Save empty board'});
  await accept.waitFor({timeout:5000});
  await page.evaluate(()=>window.dispose());
  assert.deepEqual(await page.evaluate(()=>window.readBoard()),original);
  await mount();
  await accept.waitFor();
  await page.evaluate(()=>window.draw([{id:'next',type:'rectangle'}]));
  await page.getByText("Saved in this browser",{exact:true}).waitFor({timeout:4000});
  assert.equal((await page.evaluate(()=>window.readBoard())).revision,1);
  await page.evaluate(()=>window.draw([{id:'next',isDeleted:true}]));
  page.once('dialog',d=>d.dismiss());
  await accept.click();
  assert.equal(await page.evaluate(async()=> (await window.readBoard()).scene.elements[0].id),'next');
  page.once('dialog',d=>d.accept());
  await accept.click();
  await page.getByText("Saved in this browser",{exact:true}).waitFor({timeout:4000});
  assert.equal((await page.evaluate(()=>window.readBoard())).revision,2);
  assert.equal(await page.evaluate(async()=> (await window.readBoard()).scene.elements[0].isDeleted),true);
  console.log('Passed reload, blank mount, edit, cancelled clear and intentional clear');
} finally {
  await browser.close();
  await server.close();
}

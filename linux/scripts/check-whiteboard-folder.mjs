import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { resolve } from 'node:path';

const server = await createServer({ configFile: false, root: resolve('..'), server: { host: '127.0.0.1', port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || undefined });
try {
  const page = await browser.newPage();
  await page.goto(server.resolvedUrls.local[0] + 'shared/classroom/storage.js');
  const mount = () => page.evaluate(async () => {
    // Use Chromium's isolated test directory in place of the native folder picker.
    window.showDirectoryPicker = () => navigator.storage.getDirectory();
    const { mountClassroom } = await import('/shared/classroom/classroom.js');
    window.store = await import('/shared/classroom/storage.js');
    mountClassroom(document.body, {});
  });
  await page.evaluate(async () => {
    const store = await import('/shared/classroom/storage.js');
    await store.addBoards([store.newBoard('Existing lesson', {
      elements: [{id:'box',type:'rectangle',x:1,y:2,width:10,height:15}], files:{}, appState:{}
    })]);
  });
  await mount();
  const saved = () => page.getByText('Folder up to date', { exact: true }).waitFor({timeout:4000});
  await page.getByText('Backup & restore').click();
  await page.getByText('Connect folder', {exact:true}).click({timeout:3000});
  await saved();
  await page.getByLabel('Actions for Existing lesson').click();
  await page.getByText('Favorite', {exact:true}).click();
  await page.locator('.classroom-board-detail small').filter({hasText:'Favorite'}).waitFor({timeout:4000});
  await saved();
  await page.evaluate(async () => {
    const [board] = await window.store.listBoards();
    await window.store.changeBoard(board.id, board.revision, null);
  });
  await page.reload();
  await mount();
  await saved();
  const boards = await page.evaluate(() => window.store.listBoards());
  assert.equal(boards.length, 1);
  assert.equal(boards[0].favorite, true);
  assert.equal(boards[0].scene.elements[0].id, 'box');
  await page.evaluate(() => {
    FileSystemDirectoryHandle.prototype.queryPermission = async () => 'denied';
  });
  await mount();
  await page.getByText(/Reconnect your folder/).waitFor({timeout:4000});
  await page.evaluate(async () => {
    const directory = await navigator.storage.getDirectory();
    const file = await directory.getFileHandle('campus-whiteboards-linux.json');
    const snapshot = JSON.parse(await (await file.getFile()).text());
    snapshot.boards[0].revision++;
    snapshot.boards[0].title = 'Newer version';
    snapshot.stamp = crypto.randomUUID();
    const writer = await file.createWritable();
    await writer.write(JSON.stringify(snapshot));
    await writer.close();
  });
  await page.reload();
  await mount();
  await page.getByText(/Both copies kept/).waitFor({timeout:4000});
  assert.deepEqual(await page.evaluate(() => window.store.listBoards()), boards);
  assert.equal(await page.evaluate(async () => {
    const directory = await navigator.storage.getDirectory();
    const file = await directory.getFileHandle('campus-whiteboards-linux.json');
    return JSON.parse(await (await file.getFile()).text()).boards[0].title;
  }), 'Newer version');
  console.log('Existing board, edits, local loss, denied access and conflicting edits passed');
} finally {
  await browser.close();
  await server.close();
}

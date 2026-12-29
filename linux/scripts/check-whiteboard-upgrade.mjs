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
  const original = await page.evaluate(async () => {
    const board = { id: crypto.randomUUID(), title: 'Original', favorite: true, revision: 7,
      updated: Date.now(), scene: { elements: [{ id:'line', type:'line' }], files:{}, appState:{} } };
    await new Promise((resolve, reject) => {
      const req = indexedDB.open('linux-classroom', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('boards', { keyPath:'id' }).add(board);
      req.onsuccess = () => { req.result.close(); resolve(); };
      req.onerror = () => reject(req.error);
    });
    return board;
  });
  const load = async version => {
    await page.reload();
    return page.evaluate(async version => {
      const {createBoardStorage} = await import('/shared/classroom/storage.js?v=' + version);
      window.store = createBoardStorage('linux');
      if ((await createBoardStorage('networking').listBoards()).length) throw Error('Courses mixed');
      return window.store.listBoards();
    }, version);
  };
  assert.deepEqual(await load(2), [original]);
  const edited = await page.evaluate(id => window.store.changeBoard(id, 7, { title: 'Latest' }), original.id);
  assert.deepEqual(await load(3), [edited]);
  await page.reload();
  await page.evaluate(() => new Promise((resolve, reject) => {
    const req = indexedDB.deleteDatabase('linux-classroom');
    req.onsuccess = resolve;
    req.onerror = reject;
  }));
  assert.deepEqual(await load(4), [edited]);
  await page.evaluate(id => window.store.changeBoard(id, 8, null), original.id);
  assert.deepEqual(await load(5), []);
  console.log('Legacy data, version changes, course isolation, recovery and intentional deletion passed');
} finally {
  await browser.close();
  await server.close();
}

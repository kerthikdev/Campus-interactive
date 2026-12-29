export function newBoard(title = 'Untitled board', scene = { elements: [], files: {}, appState: {} }, favorite = false) {
  return { id: crypto.randomUUID(), title, scene, favorite, revision: 0, updated: Date.now() };
}
function boardDatabase(name) {
  let database;
  function open() {
    database ??= new Promise((resolve, reject) => {
      const request = indexedDB.open(name, 1);
      request.onupgradeneeded = () => request.result.createObjectStore('boards', { keyPath: 'id' });
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => { db.close(); database = undefined; };
        resolve(db);
      };
      request.onerror = () => reject(request.error);
    }).catch(error => { database = undefined; throw error; });
    return database;
  }
  async function transact(mode, run) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('boards', mode);
      let value;
      let failure;
      tx.oncomplete = () => resolve(value);
      tx.onabort = () => reject(failure ?? tx.error ?? new Error('Storage transaction failed.'));
      run(tx.objectStore('boards'), result => { value = result; }, error => {
        failure = error;
        tx.abort();
      });
    });
  }
  function listBoards() {
    return transact('readonly', (store, done) => {
      const request = store.getAll();
      request.onsuccess = () => done(request.result);
    });
  }
  function getBoard(id) {
    return transact('readonly', (store, done) => {
      const request = store.get(id);
      request.onsuccess = () => done(request.result);
    });
  }
  function addBoards(boards) {
    return transact('readwrite', store => boards.forEach(board => store.add(board)));
  }
  function changeBoard(id, revision, patch) {
    return transact('readwrite', (store, done, fail) => {
      const request = store.get(id);
      request.onsuccess = () => {
        const current = request.result;
        if (!current || current.revision !== revision) {
          const error = new Error('This board changed or was removed in another tab.');
          error.name = 'BoardConflict';
          fail(error);
          return;
        }
        if (patch === null) store.delete(id);
        else {
          const next = { ...current, ...patch, revision: revision + 1, updated: Date.now() };
          store.put(next);
          done(next);
        }
      };
    });
  }
  function remember(boards) {
    return transact('readwrite', store => boards.forEach(board => store.put(board)));
  }
  function forget(id) {
    return transact('readwrite', store => store.delete(id));
  }
  return { listBoards, getBoard, addBoards, changeBoard, remember, forget };
}

// Preserve the original database name and schema across releases and rollbacks.
// A separate local copy can repopulate missing records without replacing live edits.
export function createBoardStorage(courseId = 'linux', onWarning = console.warn) {
  const primary = boardDatabase(courseId + '-classroom');
  const recovery = boardDatabase('campus-recovery-' + courseId);
  const exclusive = task => globalThis.navigator?.locks
    ? navigator.locks.request('campus-board-storage-' + courseId, task) : task();
  async function protect(task) {
    try { await task(); }
    catch {
      onWarning('Local recovery copy unavailable. Check available browser storage.');
    }
  }
  let ready;
  function initialize() {
    if (!ready) {
      // Chrome can grant persistence silently. Other browsers may prompt.
      if (globalThis.navigator?.storage?.persist && 'showDirectoryPicker' in globalThis)
        navigator.storage.persist().catch(() => {});
      ready = exclusive(() => protect(async () => {
        const [live, saved] = await Promise.all([primary.listBoards(), recovery.listBoards()]);
        const current = new Set(live.map(board => board.id));
        const missing = saved.filter(board => !current.has(board.id));
        if (missing.length) await primary.addBoards(missing);
        const prior = new Map(saved.map(board => [board.id, board]));
        const changed = live.filter(board => {
          const old = prior.get(board.id);
          return !old || old.revision < board.revision;
        });
        if (changed.length) await recovery.remember(changed);
      }));
    }
    return ready;
  }
  return {
    async listBoards() { await initialize(); return primary.listBoards(); },
    async getBoard(id) { await initialize(); return primary.getBoard(id); },
    async addBoards(boards) {
      await initialize();
      return exclusive(async () => {
        await primary.addBoards(boards);
        await protect(() => recovery.remember(boards));
      });
    },
    async changeBoard(id, revision, patch) {
      await initialize();
      return exclusive(async () => {
        const next = await primary.changeBoard(id, revision, patch);
        await protect(() => patch === null ? recovery.forget(id) : recovery.remember([next]));
        return next;
      });
    },
  };
}

export const { listBoards, getBoard, addBoards, changeBoard } = createBoardStorage();

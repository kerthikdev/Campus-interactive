export function newBoard(title = 'Untitled board', scene = { elements: [], files: {}, appState: {} }, favorite = false) {
  return { id: crypto.randomUUID(), title, scene, favorite, revision: 0, updated: Date.now() };
}
export function createBoardStorage(courseId = 'linux') {
  let database;
  function open() {
    database ??= new Promise((resolve, reject) => {
      const request = indexedDB.open(courseId + '-classroom', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('boards', { keyPath: 'id' });
      request.onsuccess = () => resolve(request.result);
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
  return { listBoards, getBoard, addBoards, changeBoard };
}

export const { listBoards, getBoard, addBoards, changeBoard } = createBoardStorage();

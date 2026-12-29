import { backupLimit, parseBackup } from './backup.js';

// Keep handles separate from the original v1 boards database and its backups.
let database;
async function connection(course, value) {
  database ??= new Promise((resolve, reject) => {
    const request = indexedDB.open('campus-whiteboard-folders', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('courses');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  const db = await database;
  return new Promise((resolve, reject) => {
    const tx = db.transaction('courses', value === undefined ? 'readonly' : 'readwrite');
    const store = tx.objectStore('courses');
    const request = value === undefined ? store.get(course)
      : value === null ? store.delete(course) : store.put(value, course);
    tx.oncomplete = () => resolve(request.result);
    tx.onabort = () => reject(tx.error);
  });
}

async function readSnapshot(folder, name, course) {
  let file;
  try {
    file = await (await folder.getFileHandle(name)).getFile();
  } catch (error) {
    if (error.name === 'NotFoundError') return null;
    throw error;
  }
  if (file.size > backupLimit) throw new Error('Folder file exceeds 32 MB.');
  const text = await file.text();
  const { boards, stamp } = JSON.parse(text);
  const clean = parseBackup(text, course);
  if (typeof stamp !== 'string' || !stamp || !clean.length || new Set(boards.map(b => b.id)).size !== boards.length)
    throw new Error('Unexpected folder file. Choose another folder.');
  clean.forEach((board, i) => {
    const { id, revision, updated } = boards[i];
    if (typeof id !== 'string' || !/^[a-f0-9-]{36}$/i.test(id) || !Number.isSafeInteger(revision) || revision < 0 ||
        !Number.isSafeInteger(updated) || !Number.isFinite(new Date(updated).getTime())) throw new Error('Invalid board metadata.');
    Object.assign(board, { id, revision, updated });
  });
  return { boards: clean, stamp };
}

export function folderSync(course, store, status) {
  const lock = 'campus-whiteboards-' + course;
  const name = lock + '.json';
  const run = task => navigator.locks.request(lock, task);
  async function sync({ folder, removed } = {}) {
    return run(async () => {
      const saved = await connection(course);
      const directory = folder || saved?.directory;
      if (!directory) return false;
      status.textContent = 'Saving to folder…';
      if (directory.queryPermission &&
          await directory.queryPermission({ mode: 'readwrite' }) !== 'granted')
        throw new Error('Reconnect your folder to resume saving.');
      const disk = await readSnapshot(directory, name, course);
      const local = await store.listBoards();
      const byId = new Map(local.map(board => [board.id, board]));
      const missing = [];
      for (const board of disk?.boards || []) {
        const current = byId.get(board.id);
        if (!current) {
          if (board.id !== removed || disk.stamp !== saved?.stamp) missing.push(board);
        } else if (current.revision < board.revision ||
          (current.revision === board.revision && current.updated !== board.updated) ||
          (disk.stamp !== saved?.stamp && current.revision !== board.revision)) {
          throw new Error('Folder contains different edits. Both copies kept. Choose a new folder.');
        }
      }
      if (missing.length) await store.addBoards(missing);
      const boards = [...local, ...missing];
      const unchanged = boards.length === disk?.boards.length && disk.boards.every(b =>
        !byId.has(b.id) || (byId.get(b.id).revision === b.revision && byId.get(b.id).updated === b.updated));
      let stamp = disk?.stamp;
      if (!boards.length && disk && removed) {
        await directory.removeEntry(name);
        stamp = undefined;
      } else if (boards.length && !unchanged) {
        stamp = crypto.randomUUID();
        const text = JSON.stringify({ type: course + '-classroom', version: 1, stamp, boards });
        // Never replace a readable file with a snapshot the importer cannot open.
        parseBackup(text, course);
        const file = await directory.getFileHandle(name, { create: true });
        const writer = await file.createWritable();
        try {
          await writer.write(text);
          await writer.close();
        } catch (error) {
          await writer.abort().catch(() => {});
          throw error;
        }
      }
      if (folder || stamp !== saved?.stamp) await connection(course, { directory, stamp });
      status.textContent = 'Folder up to date';
      return missing.length > 0;
    }).catch(error => {
      status.textContent = 'Folder sync paused. ' + error.message;
      return false;
    });
  }
  return {
    sync,
    async connect() {
      try {
        const folder = await window.showDirectoryPicker({ mode: 'readwrite', id: 'campus-whiteboards' });
        navigator.storage?.persist?.().catch(() => {});
        await sync({ folder });
      } catch (error) {
        if (error.name !== 'AbortError') status.textContent = error.message;
      }
    },
    async disconnect() {
      await run(() => connection(course, null));
      status.textContent = 'Disconnected. Existing files kept.';
    },
  };
}

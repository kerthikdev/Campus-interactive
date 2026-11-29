import test from 'node:test';
import assert from 'node:assert/strict';
import { parseBackup } from '../../shared/classroom/backup.js';

const backup = board => JSON.stringify({ type: 'linux-classroom', version: 1, boards: [board] });
const scene = { elements: [], files: {}, appState: { viewBackgroundColor: '#fff' } };

test('Classroom restore makes independent copies and preserves supported data', () => {
  const [board] = parseBackup(backup({ id: 'existing', title: 'Boot flow', favorite: true, scene }));
  assert.notEqual(board.id, 'existing');
  assert.equal(board.revision, 0);
  assert.equal(board.favorite, true);
  assert.deepEqual(board.scene, scene);
});

test('Classroom restore rejects invalid envelopes, embeds, and remote assets', () => {
  assert.throws(() => parseBackup('{"version":2}'), /Unrecognized/);
  assert.throws(() => parseBackup(backup({ title: 'Board', scene: {
    ...scene, elements: [{ type: 'embeddable', id: '1', x: 0, y: 0, width: 1, height: 1 }],
  } })), /unsupported/);
  assert.throws(() => parseBackup(backup({ title: 'Board', scene: {
    ...scene, files: { x: { id: 'x', dataURL: 'https://example.com/asset.png' } },
  } })), /embedded/);
});

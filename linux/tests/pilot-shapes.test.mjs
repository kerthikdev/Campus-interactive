import assert from 'node:assert/strict';
import test from 'node:test';
import { readdirSync } from 'node:fs';
import { nodeShape, shapeFocus } from '../src/stage.js';

test('only Basics, Commands and Files opt into the preview', async () => {
  const dir = new URL('../src/lessons/', import.meta.url);
  const modules = await Promise.all(readdirSync(dir).filter(file => /^ch.*\.js$/.test(file))
    .map(file => import(new URL(file, dir))));
  const optedIn = modules.flatMap(({ default: lessons }) =>
    Object.entries(lessons).filter(([, lesson]) => lesson.shapes).map(([id]) => id));
  assert.deepEqual(optedIn.sort(), ['basics', 'commands', 'files']);
  for (const kind of ['proc', 'file', 'dir']) {
    assert.equal(nodeShape({ kind }, true), kind);
    assert.equal(nodeShape({ kind }, false), undefined);
  }
  assert.equal(nodeShape({ kind: 'file', shape: 'box' }, true), undefined);
  assert.equal(nodeShape({ kind: 'file', shape: 'dir' }, true), 'dir');
  assert.equal(nodeShape({ kind: 'client' }, true), undefined);
  assert.equal(nodeShape({ kind: 'db' }, true), undefined);
});

test('only one visible node supplies the working pose for a beat', () => {
  const scene = { show: ['shell', 'pwd', 'home'], flows: [{ path: ['shell', 'pwd', 'home', 'shell'] }] };
  const nodes = { shell: {}, pwd: { shape: 'proc' }, home: { shape: 'dir' } };
  assert.equal(shapeFocus(scene, nodes), 'home');
  assert.equal(shapeFocus({ ...scene, states: { pwd: 'hot' } }, nodes), 'pwd');
  assert.equal(shapeFocus({ ...scene, selected: 'pwd' }, nodes), 'pwd');
  assert.equal(shapeFocus({ ...scene, show: ['shell', 'pwd'] }, nodes), 'pwd');
  assert.equal(shapeFocus({ ...scene, states: { pwd: 'down', home: 'hidden' } }, nodes), undefined);
  assert.equal(shapeFocus({ show: scene.show }, nodes), undefined);
});

test('the extended artwork covers sections 4–10 and leaves later sections on their current renderer', async () => {
  const { expandLesson } = await import('../src/lessons/_expanded.js');
  const dir = new URL('../src/lessons/', import.meta.url);
  const modules = await Promise.all(readdirSync(dir).filter(file => /^ch.*\.js$/.test(file))
    .map(file => import(new URL(file, dir))));
  const enabled = modules.flatMap(({ default: lessons }) => Object.entries(lessons)
    .filter(([id, lesson]) => expandLesson(id, lesson).extendedShapes).map(([id]) => id));
  assert.deepEqual(enabled.sort(), ['disks', 'groups', 'packages', 'permissions', 'processes', 'services', 'users']);
  for (const kind of ['shell', 'user', 'group', 'service', 'pkg', 'disk', 'kernel', 'log', 'server']) {
    assert.equal(nodeShape({ kind }, true, true), kind);
    assert.equal(nodeShape({ kind }, true, false), undefined);
  }
  assert.equal(nodeShape({ kind: 'file', shape: 'disk' }, true, true), 'disk');
});

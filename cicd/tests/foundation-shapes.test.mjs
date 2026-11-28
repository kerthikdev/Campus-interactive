import assert from 'node:assert/strict';
import test from 'node:test';
import { LESSONS } from '../src/course.js';
import { KINDS, Stage, nodeShape } from '../src/stage.js';

test('only Foundations lessons opt in to the three preview shapes', () => {
  assert.deepEqual(LESSONS.filter(lesson => lesson.shapes).map(lesson => lesson.id), [
    'software-delivery', 'git-for-cicd', 'concepts', 'pipelines', 'build-systems',
  ]);
  for (const shape of ['file', 'worker', 'gateway']) {
    assert.equal(nodeShape({ kind: shape }, true), shape);
    assert.equal(nodeShape({ kind: shape }, false), undefined);
  }
  assert.equal(nodeShape({ kind: 'worker', shape: 'file' }, true), 'file');
  assert.equal(nodeShape({ kind: 'worker', shape: 'unknown' }, true), 'worker');
  assert.equal(nodeShape({ kind: 'server' }, true), undefined);
  assert.equal(KINDS.db.shape, 'cylinder');
  assert.equal(KINDS.client.shape, 'client');
});

test('shape motion uses time within the current beat and has a static reduced-motion pose', () => {
  for (const [paused, reducedMotion, active] of [
    [false, false, true], [true, false, false], [false, true, false],
  ]) {
    const calls = [];
    const stage = {
      paused, motion: { matches: reducedMotion }, beat: 1, beatClock: 3280,
      frames: [{}, { after: 3200 }],
      shapeMotion: { animate: (...args) => calls.push(args), state: 'ok' },
    };
    Stage.prototype.updateShapeMotion.call(stage);
    assert.deepEqual(calls, [[80, active, 'ok']]);
  }
});

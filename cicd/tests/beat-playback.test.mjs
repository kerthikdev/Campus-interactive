import assert from 'node:assert/strict';
import test from 'node:test';
import { Stage } from '../src/stage.js';

const stageWithoutSvg = () => Object.assign(Object.create(Stage.prototype), {
  motion: { matches: false },
  flows: [],
  time: 0,
  lastTs: 0,
  paused: false,
  prepareStep() {},
  apply(frame) { this.drawn = frame; },
});

test('horizontal connectors preserve their length after world-coordinate rounding', () => {
  const stage = stageWithoutSvg();
  const a = { x: 0, y: 0, fa: 1.5, fb: 1.5, h: 1.6 };
  const end = (y) => stage.trimmed(a, { ...a, x: 5, y })[1][0];
  assert.ok(Math.abs(end(-5.01) - end(-5)) < 1);
  assert.ok(Math.abs(end(-4.99) - end(-5)) < 1);
});

test('seeking and replay keep the caption and transcript in sync with the scene', () => {
  const stage = stageWithoutSvg();
  const beats = [];
  stage.onBeat = (index, total, frame) => {
    assert.equal(frame, stage.drawn);
    beats.push([index, total, frame.caption, frame.panels]);
  };
  const firstPanel = ['first'];
  const secondPanel = ['second'];
  stage.show({ caption: 'start', panels: firstPanel, reveal: [
    { after: 3200, caption: 'finish', panels: secondPanel },
  ] });
  stage.seek(1);
  stage.replay();
  stage.show({ show: ['static'], panels: secondPanel });
  assert.deepEqual(beats, [
    [0, 2, 'start', firstPanel], [1, 2, 'finish', secondPanel],
    [0, 2, 'start', firstPanel], [0, 1, undefined, secondPanel],
  ]);
});

test('pausing freezes the beat clock until playback resumes', (t) => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'requestAnimationFrame');
  Object.defineProperty(globalThis, 'requestAnimationFrame', { configurable: true, value: () => {} });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'requestAnimationFrame', original);
    else delete globalThis.requestAnimationFrame;
  });

  const stage = stageWithoutSvg();
  stage.show({ reveal: [{ after: 3200 }] });
  for (let ts = 16; ts <= 1600; ts += 16) stage.loop(ts);
  stage.setPaused(true);
  for (let ts = 1616; ts <= 4800; ts += 16) stage.loop(ts);
  assert.equal(stage.beat, 0);
  assert.equal(stage.beatClock, 1600);
  stage.setPaused(false);
  for (let ts = 4816; ts <= 6400; ts += 16) stage.loop(ts);
  assert.equal(stage.beat, 1);
  assert.equal(stage.beatClock, 3200);
});

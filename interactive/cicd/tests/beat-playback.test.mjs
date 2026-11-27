import assert from 'node:assert/strict';
import test from 'node:test';
import { Stage } from '../src/stage.js';

const stageWithoutSvg = () => Object.assign(Object.create(Stage.prototype), {
  motion: { matches: false },
  flows: [],
  time: 0,
  playback: 'playing',
  playbackVisible: true,
  tabVisible: true,
  speed: 1,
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

test('a shallow connector reaches the far node outline with a readable shaft', () => {
  const stage = stageWithoutSvg();
  const rectangle = (x, y) => ({
    center: [x, y],
    radius: 100,
    contains: ([px, py]) => Math.abs(px - x) <= 76 && Math.abs(py - y) <= 58,
  });
  const customer = rectangle(0, 0);
  const ticket = rectangle(250, 10);
  const geometry = new Map([['customer', customer], ['ticket', ticket]]);
  const route = stage.visibleConnector('customer', 'ticket', [[82, 0], [99, 1]], geometry, 'straight');
  assert.equal(route.length, 2);
  assert.ok(route[1][0] - route[0][0] >= 80);
  assert.ok(!customer.contains(route[0]));
  assert.ok(!ticket.contains(route[1]));
  assert.ok(route[1][0] >= 167, 'Arrowhead sits near the ticket outline');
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
  for (let ts = 16; ts <= 1616; ts += 16) stage.loop(ts);
  stage.setPaused(true);
  for (let ts = 1632; ts <= 4800; ts += 16) stage.loop(ts);
  assert.equal(stage.beat, 0);
  assert.equal(stage.beatClock, 1600);
  stage.setPaused(false);
  for (let ts = 4816; ts <= 6416; ts += 16) stage.loop(ts);
  assert.equal(stage.beat, 1);
  assert.equal(stage.beatClock, 3200);
});

const story = { caption: 'First', reveal: [
  { after: 200, caption: 'Second' },
  { after: 450, caption: 'Third' },
] };

function playbackHarness(t) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'requestAnimationFrame');
  Object.defineProperty(globalThis, 'requestAnimationFrame', { configurable: true, value: () => {} });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'requestAnimationFrame', original);
    else delete globalThis.requestAnimationFrame;
  });
  const stage = stageWithoutSvg();
  stage.setPlaybackVisible(true);
  let now = 0;
  return {
    stage,
    tick(ms, interval = 10) {
      for (let i = 0; i < ms / interval; i++) stage.loop(now += interval);
    },
  };
}

for (const action of ['finish', 'pause', 'seek']) {
  test(`a new step plays from the beginning after ${action}`, (t) => {
    const { stage, tick } = playbackHarness(t);
    stage.show(story);
    if (action === 'finish') {
      tick(700);
      assert.ok(stage.finished);
    } else if (action === 'pause') stage.setPaused(true);
    else stage.seek(1);
    stage.setSpeed(1.5);
    stage.manualView = true;
    stage.show({ ...story, caption: 'New step' });
    assert.equal(stage.drawn.caption, 'New step');
    assert.equal(stage.beat, 0);
    assert.equal(stage.beatClock, 0);
    assert.equal(stage.paused, false);
    assert.equal(stage.finished, false);
    assert.equal(stage.manualView, false);
    assert.equal(stage.speed, 1.5);
    tick(160);
    assert.equal(stage.beat, 1);
  });
}

test('restarting the current step clears a manual seek and plays the full first beat', (t) => {
  const { stage, tick } = playbackHarness(t);
  stage.show(story);
  stage.seek(2);
  assert.ok(stage.paused);
  stage.replay();
  tick(200);
  assert.equal(stage.beat, 0);
  tick(10);
  assert.equal(stage.beat, 1);
});

test('a returning tab restarts active playback and preserves explicit stops', (t) => {
  const { stage, tick } = playbackHarness(t);
  stage.show(story);
  tick(250);
  assert.equal(stage.beat, 1);
  stage.setTabVisible(false);
  tick(1000);
  assert.equal(stage.beat, 1);
  stage.setTabVisible(true);
  assert.equal(stage.beat, 0);
  stage.seek(1);
  stage.setTabVisible(false);
  stage.setTabVisible(true);
  assert.equal(stage.beat, 1);
  assert.ok(stage.paused);
  stage.setPaused(false);
  tick(700);
  stage.setTabVisible(false);
  stage.setTabVisible(true);
  assert.equal(stage.beat, 2);
  assert.ok(stage.finished);
});

test('visibility gates the first beat and scrolling preserves the current timing', (t) => {
  const { stage, tick } = playbackHarness(t);
  stage.setPlaybackVisible(false);
  stage.show(story);
  tick(800);
  assert.equal(stage.beatClock, 0);
  stage.setPlaybackVisible(true);
  tick(150);
  assert.equal(stage.beatClock, 140);
  stage.setPlaybackVisible(false);
  tick(900);
  assert.equal(stage.beatClock, 140);
  stage.setPlaybackVisible(true);
  tick(70);
  assert.equal(stage.beat, 1);
});

test('reduced motion starts a legacy diagram on the initial beat and still advances', (t) => {
  const { stage, tick } = playbackHarness(t);
  stage.motion.matches = true;
  stage.show(story);
  assert.equal(stage.beat, 0);
  tick(700);
  assert.equal(stage.beat, 2);
  assert.equal(stage.time, 0);
  assert.ok(stage.finished);
});

test('a long frame gap and speed change never jump past the next beat', (t) => {
  const { stage, tick } = playbackHarness(t);
  const beats = [];
  stage.onBeat = index => beats.push(index);
  stage.show(story);
  tick(150);
  stage.setSpeed(1.5);
  tick(4000, 4000);
  assert.deepEqual(beats, [0, 1]);
  tick(180);
  assert.deepEqual(beats, [0, 1, 2]);
});

test('a resize preserves the in-flight clock and a paused beat', (t) => {
  const { stage, tick } = playbackHarness(t);
  Object.assign(stage, {
    svg: { clientWidth: 700, clientHeight: 440 },
    portrait: false,
    measureStep() { this.measured = true; },
    layoutStep() { this.rebuilt = true; },
  });
  stage.show(story);
  stage.fixedBounds = [0, 0, 1, 1];
  tick(100);
  stage.refreshLayout(true);
  assert.ok(stage.measured && stage.rebuilt);
  assert.equal(stage.beatClock, 90);
  assert.equal(stage.time, 90);
  tick(110);
  assert.equal(stage.beat, 1);
  stage.setPaused(true);
  stage.refreshLayout(false);
  assert.equal(stage.beat, 1);
  assert.ok(stage.paused);
});

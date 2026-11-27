import test from 'node:test';
import assert from 'node:assert/strict';
import { Stage } from '../src/stage.js';
import { LESSONS, lessonById } from '../src/course.js';
import { relatedCommand } from '../src/diagram-interaction.js';
import { frameView, zoomView } from '../src/diagram-camera.js';

function stageForTest() {
  const stage = Object.create(Stage.prototype);
  Object.assign(stage, {
    interactive: true, frames: [{}, { after: 2600 }, { after: 5200 }],
    beat: 0, beatClock: 0, paused: false, finished: false,
    motion: { matches: false }, apply() {}, updateView() {},
  });
  return stage;
}

test('beat seek restarts its clock and previous or next pauses at valid boundaries', () => {
  const stage = stageForTest();
  const beats = [];
  stage.onBeat = (index, total) => beats.push([index, total]);
  stage.seek(1);
  assert.equal(stage.beatClock, 2600);
  stage.moveBeat(-1);
  stage.moveBeat(-1);
  stage.moveBeat(1);
  stage.moveBeat(1);
  stage.moveBeat(1);
  assert.deepEqual(beats, [[1, 3], [0, 3], [1, 3], [2, 3]]);
  assert.equal(stage.beatClock, 5200);
  assert.equal(stage.paused, true);
});

test('speed scales the playback clock and autoplay stops once after the final beat', () => {
  const stage = stageForTest();
  const oldFrame = globalThis.requestAnimationFrame;
  globalThis.requestAnimationFrame = () => {};
  try {
    Object.assign(stage, { lastTs: 100, time: 0, flows: [], beatClock: 2560 });
    stage.setSpeed(0.5);
    stage.loop(128);
    assert.equal(stage.beat, 0);
    assert.equal(stage.beatClock, 2574);
    stage.setSpeed(1.5);
    stage.loop(148);
    assert.equal(stage.beat, 1);
    assert.equal(stage.beatClock, 2600);
    stage.setSpeed(3);
    assert.equal(stage.speed, 1.5);
    stage.seek(2);
    stage.beatClock = 7780;
    let finishes = 0;
    stage.onFinish = () => { finishes += 1; };
    stage.loop(188);
    stage.loop(208);
    assert.equal(finishes, 1);
    assert.equal(stage.paused, true);
    assert.equal(stage.finished, true);
    stage.replay();
    assert.equal(stage.beat, 0);
    assert.equal(stage.finished, false);
  } finally {
    globalThis.requestAnimationFrame = oldFrame;
  }
});

test('zoom keeps the pointer anchor, limits the zoom level, and Fit restores follow', () => {
  const fitted = frameView([0, 0, 220, 180], false);
  const stage = stageForTest();
  stage.motion.matches = true;
  stage.fittedView = stage.view = fitted;
  const anchor = [20, 30];
  const before = (anchor[0] - fitted[0]) / fitted[2];
  stage.zoom(1.5, anchor);
  const [x, , width] = stage.view;
  assert.equal((anchor[0] - x) / width, before);
  assert.equal(stage.manualView, true);
  assert.equal(zoomView(stage.view, fitted, 100, anchor)[2], fitted[2] / 3.5);
  stage.pan(12, -7);
  assert.equal(stage.view[0], x + 12);
  stage.fitScene();
  assert.deepEqual(stage.view, fitted);
  assert.equal(stage.manualView, false);
});

test('enhanced diagrams are limited to the authored interactive lessons and each visible node has teaching context', () => {
  const enhanced = LESSONS.filter(lesson => lesson.interactiveDiagram);
  assert.deepEqual(enhanced.map(lesson => lesson.id), [
    'software-delivery', 'git-for-cicd', 'concepts', 'pipelines', 'build-systems',
    'jenkins',
    'github-actions',
    'gitlab-ci',
    'other-ci-tools',
    'pipeline-as-code',
  ]);
  assert.ok(!lessonById('quality-gates').interactiveDiagram);
  for (const lesson of enhanced) {
    assert.deepEqual(Object.keys(lesson.nodeNotes).sort(), Object.keys(lesson.nodes).sort());
    for (const step of lesson.steps) {
      const frames = [step, ...step.reveal];
      for (const [index, frame] of frames.entries()) {
        for (const id of frame.show) {
          assert.ok(lesson.nodeNotes[id].length > 35, `${lesson.id}/${id}`);
          assert.ok(relatedCommand(frames, index, id, step.commandGuide), `${lesson.id}/${id}`);
        }
      }
    }
  }
});

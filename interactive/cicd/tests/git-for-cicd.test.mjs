import assert from 'node:assert/strict';
import test from 'node:test';
import { lessonById, nextLessonAfter } from '../src/course.js';

const lesson = lessonById('git-for-cicd');
const frames = (step) => [step, ...step.reveal];

test('Git for CI/CD keeps its seven step URLs and leads into CI/CD Concepts', () => {
  assert.deepEqual(lesson.steps.map(({ short }) => short), [
    'Overview', 'Branching strategies', 'Pull requests and protection', 'Conventional commits',
    'Webhooks', 'Monorepo vs polyrepo', 'Recap',
  ]);
  assert.equal(lesson.steps[0].title, 'Every pipeline starts in Git');
  assert.deepEqual(lesson.chapter.items.map(([, index]) => index + 1), [2, 3, 4, 5, 6]);
  assert.equal(nextLessonAfter(lesson).id, 'concepts');
});

for (const step of lesson.steps) {
  test(`Git for CI/CD / ${step.short}: failure-first beats and a guide for every prompt`, () => {
    assert.ok(frames(step).length >= 6 && frames(step).length <= 7);
    assert.equal(step.fixedCamera, true);
    assert.equal(step.route, 'straight');
    assert.equal(step.beatLabels[0], 'Error');
    assert.deepEqual(step.changes.map(({ op }) => op).sort(), ['+', '-', '~']);
    assert.equal(step.metrics.status.tone, 'bad');
    assert.ok(Object.entries(step.badges).some(([id, badge]) => badge.text && step.states[id] === 'down'));
    assert.ok(step.panels[0].lines.some((line) => line.startsWith('! ')));
    assert.equal(frames(step).at(-1).metrics.status.tone, 'good');

    const commands = new Set();
    for (const [index, frame] of frames(step).entries()) {
      assert.equal(frame.after ?? 0, index * 2600);
      assert.ok(frame.flows.length <= 1);
      for (const { path } of frame.flows) {
        for (const [i, from] of path.slice(0, -1).entries()) {
          assert.ok(frame.edges.some((edge) => edge.from === from && edge.to === path[i + 1]), `${from} → ${path[i + 1]}`);
        }
      }
      const lines = frame.panels[0].lines;
      assert.ok(lines.length <= 8);
      const prompts = lines.filter((line) => line.startsWith('$ '));
      assert.equal(prompts.length, 1);
      commands.add(prompts[0].slice(2));
    }
    assert.deepEqual(Object.keys(step.commandGuide), [...commands]);
    assert.ok(Object.values(step.commandGuide).every((description) => description.length > 30));
  });
}

test('only a ready PR merges and repeated webhook deliveries keep a single queued job', () => {
  const [, , pr, , webhook, , recap] = lesson.steps;
  const blocked = frames(pr).find((frame) => frame.metrics.stage === 'Block');
  assert.equal(blocked.states.mergeGate, 'down');
  assert.ok(!blocked.show.includes('protectedMain'));
  assert.equal(frames(pr).at(-1).states.protectedMain, 'ok');
  const duplicate = frames(webhook).find((frame) => frame.metrics.stage === 'Redeliver');
  assert.deepEqual(duplicate.flows[0].path, ['hookSender', 'receiver']);
  assert.match(duplicate.panels[0].lines.join('\n'), /already queued/);
  assert.ok(frames(recap).at(-1).show.every((id) => frames(recap).at(-1).states[id] === 'ok'));
});

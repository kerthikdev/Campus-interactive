import test from 'node:test';
import assert from 'node:assert/strict';
import { lessonById, nextLessonAfter } from '../src/course.js';

const lesson = lessonById('software-delivery');
const framesOf = (step) => [step, ...step.reveal];

test('Software Delivery Basics keeps its six numbered steps and opens Git for CI/CD next', () => {
  assert.deepEqual(lesson.steps.map(({ short }) => short), [
    'Overview', 'SDLC and release flow', 'Environments', 'Manual vs automated releases', 'DevOps and shift-left', 'Recap',
  ]);
  assert.deepEqual(lesson.chapter.items.map(([, index]) => index + 1), [2, 3, 4, 5]);
  assert.equal(nextLessonAfter(lesson).id, 'git-for-cicd');
  assert.match(lesson.steps[0].title, /From a bug report to working software/);
});

for (const step of lesson.steps) {
  test(`Software Delivery Basics / ${step.short}: failure, recovery, and command walkthrough`, () => {
    const frames = framesOf(step);
    assert.ok(frames.length >= 6 && frames.length <= 7);
    assert.equal(step.fixedCamera, true);
    assert.equal(step.route, 'straight');
    assert.equal(step.beatLabels[0], 'Error');
    assert.deepEqual(step.changes.map(({ op }) => op).sort(), ['+', '-', '~']);
    assert.equal(step.metrics.status.tone, 'bad');
    assert.ok(Object.entries(step.states).some(([id, state]) => state === 'down' && step.badges[id]?.text));
    assert.ok(step.panels[0].lines.some((line) => line.startsWith('! ')));
    assert.equal(frames.at(-1).metrics.status.tone, 'good');

    const commands = new Set();
    for (const [i, frame] of frames.entries()) {
      assert.equal(frame.after ?? 0, i * 2600);
      assert.ok(frame.flows.length <= 1);
      const lines = frame.panels[0].lines;
      assert.ok(lines.length <= 8);
      const prompts = lines.filter((line) => line.startsWith('$ '));
      assert.equal(prompts.length, 1);
      const command = prompts[0].slice(2);
      commands.add(command);
      assert.ok(step.commandGuide[command]?.length > 30, command);
    }
    assert.deepEqual(Object.keys(step.commandGuide), [...commands]);
  });
}

test('the SDLC closes its feedback loop and a failing pipeline never visits deployment', () => {
  const cycle = framesOf(lesson.steps[1]).at(-1);
  assert.ok(cycle.flows.some(({ path }) => path.join(',') === 'operate,plan'));
  const blocked = framesOf(lesson.steps[3]).find((frame) => frame.metrics.stage === 'Block');
  assert.equal(blocked.metrics.status.tone, 'bad');
  assert.equal(blocked.states.pipelineChecks, 'down');
  assert.ok(!blocked.show.includes('releaseApproval') && !blocked.show.includes('productionSmoke'));
  const smoke = framesOf(lesson.steps[3]).at(-1);
  assert.deepEqual(smoke.flows[0].path, ['releaseApproval', 'productionSmoke']);
  const monitoring = framesOf(lesson.steps[4]).at(-1);
  assert.deepEqual(monitoring.flows[0].path, ['releaseCheck', 'observe', 'opsTeam', 'devTeam']);
  assert.ok(monitoring.edges.some(({ from, to, label }) => from === 'opsTeam' && to === 'devTeam' && label === 'feedback'));
  const recap = framesOf(lesson.steps.at(-1)).at(-1);
  assert.deepEqual(recap.show, ['customer', 'ticket', 'developer', 'build', 'test', 'prod']);
  assert.ok(recap.show.every((id) => recap.states[id] === 'ok'));
});

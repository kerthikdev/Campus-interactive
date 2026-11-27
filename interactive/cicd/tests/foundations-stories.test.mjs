import test from 'node:test';
import assert from 'node:assert/strict';
import { lessonById, nextLessonAfter } from '../src/course.js';
import { iso } from '../src/stage.js';

const stories = [
  ['concepts', 'pipelines', ['Overview', 'CI', 'Delivery', 'Deployment', 'Benefits', 'Recap']],
  ['pipelines', 'build-systems', ['Overview', 'Triggers', 'Stages · jobs', 'Runners', 'Artifacts', 'Caching', 'Recap']],
  ['build-systems', 'jenkins', ['Overview', 'Build tools', 'Lockfiles and reproducibility', 'Caching and mirrors', 'Build once, run anywhere', 'Recap']],
];

for (const [id, next, labels] of stories) {
  const lesson = lessonById(id);
  test(`${id} keeps its numbered steps, sidebar labels and successor`, () => {
    assert.deepEqual(lesson.steps.map(({ short }) => short), labels);
    assert.deepEqual(lesson.chapter.items, labels.slice(1, -1).map((short, i) => [short, i + 1]));
    assert.equal(nextLessonAfter(lesson).id, next);
  });

  for (const step of lesson.steps) {
    test(`${id}/${step.short}: compact failure-first scenes and documented commands`, () => {
      const frames = [step, ...step.reveal];
      assert.ok(frames.length >= 6 && frames.length <= 7);
      assert.equal(step.fixedCamera, true);
      assert.equal(step.route, 'straight');
      assert.equal(step.beatLabels[0], 'Error');
      assert.equal(new Set(step.beatLabels).size, frames.length);
      assert.equal(step.metrics.status.tone, 'bad');
      assert.ok(Object.entries(step.badges).some(([id, badge]) => badge.text && step.states[id] === 'down'));
      assert.ok(step.panels[0].lines.some((line) => line.startsWith('! ')));
      assert.equal(step.body.length, 2);
      assert.ok(step.callout.text);
      assert.deepEqual(step.changes.map(({ op }) => op).sort(), ['+', '-', '~']);

      const labels = [];
      const prompts = new Set();
      for (const [index, frame] of frames.entries()) {
        assert.equal(frame.after ?? 0, index * 2600);
        assert.ok(frame.caption.startsWith(`<b>${index + 1} · ${step.beatLabels[index]}</b> — `));
        assert.ok(frame.flows.length <= 1);
        for (const { path, dur, period } of frame.flows) {
          assert.ok(dur >= 600 && dur <= 1000, 'Packet travel fits within a beat without crawling');
          assert.equal(period, 1300, 'Two packet passes leave time to read each beat');
          for (const [i, from] of path.slice(0, -1).entries()) {
            assert.ok(frame.edges.some((edge) => edge.from === from && edge.to === path[i + 1]), `${from} → ${path[i + 1]}`);
          }
        }

        const lines = frame.panels[0].lines;
        assert.ok(lines.length <= 8);
        const commands = lines.filter((line) => line.startsWith('$ '));
        assert.equal(commands.length, 1);
        prompts.add(commands[0].slice(2));
        labels.push(frame.metrics.status.v);
      }
      assert.equal(new Set(labels).size, frames.length);
      assert.deepEqual(Object.keys(step.commandGuide), [...prompts]);
      assert.ok(Object.values(step.commandGuide).every((text) => text.length > 30));

      if (step.short !== 'Recap') {
        assert.ok(frames.some((frame) => frame.show.length >= 5), 'At least five nodes visible together');
        const positions = frames.flatMap(({ show }) => show.map((id) => {
          const { x, y } = lesson.nodes[id];
          return iso(x, y);
        }));
        const rows = [...new Set(positions.map(([, y]) => Math.round(y)))].sort((a, b) => a - b);
        // Enhanced diagrams use the tighter authored grid; other stories retain theirs.
        assert.deepEqual(rows, lesson.interactiveDiagram ? [-108, 108] : [-145, 145]);
      }
    });
  }
}

test('Delivery waits for approval and Deployment restores a revision after an unhealthy rollout', () => {
  const [, , delivery, deployment] = lessonById('concepts').steps;
  const approvals = delivery.reveal.find((frame) => frame.metrics.stage === 'Approve');
  assert.equal(approvals.states.s3Approval, 'hot');
  assert.ok(!approvals.show.includes('s3Prod'));
  assert.ok(deployment.reveal.some((frame) => frame.metrics.stage === 'Restore' &&
    frame.panels[0].lines[0] === '$ kubectl rollout undo deployment/checkout'));
});

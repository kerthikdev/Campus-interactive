import assert from 'node:assert/strict';
import test from 'node:test';
import foundations from '../src/lessons/ch01-foundations.js';
import users from '../src/lessons/ch02-users.js';
import { expandLesson } from '../src/lessons/_expanded.js';
import { withConceptOpening } from '../src/practice/learn-opening.js';

const lessons = { ...foundations, ...users };

for (const id of ['commands', 'files', 'groups', 'permissions']) {
  test(`${id} opening builds the concept in steps before the common mistake`, () => {
    const lesson = lessons[id];
    const step = expandLesson(id, lesson).steps[0];
    const view = withConceptOpening(step, id, 0);
    const frames = [view.openingPreview, ...view.reveal];
    const mistake = frames.findIndex(frame => /Common mistake/.test(frame.caption));
    assert.ok(mistake >= 3, 'at least two build stages and the full example come first');
    assert.equal(view.beatLabels.length, frames.length);
    assert.equal(view.beatLabels[mistake], 'Common mistake');
    // Each concept frame adds to the picture; none starts with the whole diagram.
    const full = frames[mistake - 1].show;
    assert.ok(frames[0].show.length < full.length);
    for (let i = 1; i < mistake; i++) {
      assert.ok(frames[i].show.length > frames[i - 1].show.length, `${id} frame ${i} adds nodes`);
      for (const node of frames[i - 1].show) assert.ok(frames[i].show.includes(node), `${id} keeps ${node}`);
    }
    for (const frame of frames.slice(0, mistake)) {
      for (const node of frame.show) assert.ok(lesson.nodes[node], `${id} node ${node} exists`);
      for (const edge of frame.edges || []) {
        assert.ok(frame.show.includes(edge.from) && frame.show.includes(edge.to), `${id} edge ${edge.from}->${edge.to} joins visible nodes`);
      }
    }
    for (let i = 1; i < view.reveal.length; i++) assert.ok(view.reveal[i].after > view.reveal[i - 1].after);
  });
}

test('Basics uses its authored opening without a preview overlay', () => {
  const step = expandLesson('basics', foundations.basics).steps[0];
  assert.equal(withConceptOpening(step, 'basics', 0), step);
  assert.deepEqual(step.show, ['ovHw']);
  assert.equal(step.beatLabels.at(-1), 'Common mistake');
});

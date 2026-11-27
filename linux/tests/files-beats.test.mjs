import test from 'node:test';
import assert from 'node:assert/strict';
import foundations from '../src/lessons/ch01-foundations.js';

const { files, basics } = foundations;

test('File and Directory Management keeps its terminal positions and sidebar order', () => {
  assert.deepEqual(files.steps.map(step => step.short), ['Overview', 'mkdir', 'touch', 'cp', 'mv', 'rm', 'find', 'Recap']);
  assert.deepEqual(files.learn.map(({ at }) => at), files.steps.map((_, index) => index));
  assert.equal(files.diagram, 'landscape');
  assert.equal(files.gridFade, true);
  for (const id of ['you', 'shell']) assert.deepEqual(files.nodes[id], basics.nodes[id]);
});

test('Every file-management beat has a caption, valid scene, metrics and a six-line transcript', () => {
  for (const step of files.steps) {
    assert.equal(step.route, 'straight', step.short);
    assert.equal(step.fixedCamera, true, step.short);
    assert.ok(step.callout && step.body.length >= 2 && step.body.length <= 3, step.short);
    assert.ok(step.metrics.cwd && step.metrics.cmd && step.metrics.exit, step.short);
    assert.ok(step.reveal?.length >= 4, step.short);
    let previous = 0;
    for (const [index, frame] of [step, ...step.reveal].entries()) {
      assert.ok(frame.show?.length && frame.caption, step.short);
      assert.ok(frame.show.every(id => Object.hasOwn(files.nodes, id)), frame.caption);
      assert.match(frame.metrics.exit.v, /^\d+$/, frame.caption);
      assert.equal(frame.metrics.exit.tone, frame.metrics.exit.v === '0' ? 'good' : 'bad', frame.caption);
      assert.ok(frame.edges.every(({from, to}) => frame.show.includes(from) && frame.show.includes(to)), frame.caption);
      for (const id of frame.show) {
        const tag = frame.tags?.[id];
        assert.ok((Array.isArray(tag) ? tag.length : Number(Boolean(tag))) + Number(Boolean(frame.badges?.[id])) <= 1, frame.caption);
      }
      for (const { path } of frame.flows ?? []) {
        assert.ok(path.every(id => frame.show.includes(id)), frame.caption);
      }
      const term = frame.panels?.find(panel => panel.term);
      assert.ok(term && term.lines.length <= 6, frame.caption);
      if (index === 0) continue;
      assert.ok(frame.caption.startsWith(`<b>${index} · `) && frame.caption.includes('</b> — '));
      assert.ok(frame.after - previous >= 2600 && frame.after - previous <= 3800, frame.caption);
      assert.ok(frame.metrics.cmd && frame.metrics.exit, frame.caption);
      previous = frame.after;
    }
  }
});

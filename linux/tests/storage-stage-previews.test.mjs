import assert from 'node:assert/strict';
import test from 'node:test';
import { filesystems } from '../src/lessons/_filesystem-management.js';
import { lvm } from '../src/lessons/_lvm.js';

for (const [name, source] of Object.entries({ filesystems, lvm })) {
  test(name + ' step 2 has five valid shared-stage beats', () => {
    const step = source.steps[1];
    assert.equal(step, source.steps[1]);
    assert.equal(step.shapes, true);
    assert.equal(step.extendedShapes, true);
    for (const beat of [step, ...step.reveal]) {
      const frame = beat.stageFrame;
      assert.ok(frame.show.every(id => step.sceneNodes[id]?.description));
      assert.ok(frame.edges.every(({ from, to }) => frame.show.includes(from) && frame.show.includes(to)));
      assert.ok(frame.flows.every(({ path, cargo }) => cargo && path.every(id => frame.show.includes(id))));
    }
    assert.equal(step.reveal.length, 4);
  });
}

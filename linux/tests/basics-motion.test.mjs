import assert from 'node:assert/strict';
import test from 'node:test';
import lessons from '../src/lessons/ch01-foundations.js';
import { expandLesson } from '../src/lessons/_expanded.js';

const { steps } = expandLesson('basics', lessons.basics);

test('only Kernel and Syscalls enable device art and all their packets name their cargo', () => {
  assert.deepEqual(steps.filter(step => step.basicsVisuals).map(step => step.short), ['Kernel', 'Syscalls']);
  for (const step of [steps[1], steps[3]]) {
    for (const frame of [step, ...step.reveal]) {
      for (const flow of frame.flows) assert.ok(['command', 'return', 'text', 'data', 'error'].includes(flow.cargo));
    }
  }
  assert.equal(steps[1].reveal[2].deviceFocus, 'cpu');
  assert.equal(steps[1].reveal[3].deviceFocus, 'ram');
  assert.equal(steps[1].reveal[5].flows[0].cargo, 'error');
  assert.deepEqual(steps[1].reveal[5].flows[1].path, ['backup', 'kernel', 'nic']);
});

test('the three calls show the boundary and retain their authored return values', () => {
  for (const [beat, result] of steps[3].reveal.slice(1, 4).map((beat, i) =>
    [beat, ['Opened fd 3', '81 entries', '701 bytes'][i]])) {
    assert.deepEqual(beat.zones.map(zone => zone.id), ['b-user', 'b-kernel']);
    assert.deepEqual(beat.flows[0].path, ['programLs', 'kernel', 'programLs']);
    assert.equal(beat.metrics.result.v, result);
  }
});

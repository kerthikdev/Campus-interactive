import assert from 'node:assert/strict';
import test from 'node:test';
import { OUTLINES } from '../src/outlines.js';
import { SECTIONS } from '../src/sections.js';
import chapter from '../src/lessons/ch05-lvm.js';
import practice from '../src/practice-data/lvm.json' with { type: 'json' };

const { steps } = chapter.lvm;
const frames = step => [step, ...step.reveal];

test('LVM preserves the outline and sidebar indexes and uses the shared stage for all seven steps', () => {
  assert.deepEqual(Object.keys(chapter), ['lvm']);
  assert.deepEqual(steps.map(step => [step.short, step.title]), OUTLINES.lvm.map(row => row.slice(0, 2)));
  const [, , links] = SECTIONS.find(([id]) => id === 'lvm');
  assert.deepEqual(links.map(([, i]) => steps[i].short), ['PV', 'VG', 'LV', 'Extend', 'Snapshots']);
  assert.equal(steps.length, 7);
  for (const step of steps) {
    assert.equal(step.scene, undefined, 'Flat scene renderers must stay disabled for LVM');
    assert.ok(step.sceneNodes?.you && step.sceneNodes?.shell);
    assert.ok(step.shapes && step.extendedShapes);
    assert.equal(new Set(frames(step).map(frame => JSON.stringify(frame.stageFrame))).size, 5);
    for (const { stageFrame } of frames(step)) {
      assert.ok(stageFrame.show.every(id => step.sceneNodes[id]?.description));
      assert.ok(stageFrame.edges.every(({ from, to }) => stageFrame.show.includes(from) && stageFrame.show.includes(to)));
      assert.ok(stageFrame.flows.every(({ path }) => path.every(id => stageFrame.show.includes(id))));
    }
  }
});

test('all beats have visual phases, status, and source-labeled transcripts', () => {
  const expectedOutput = new Set(practice.flatMap(item => [item.expectedOutput, ...item.steps?.map(step => step.output) ?? []]));
  for (const step of steps) {
    assert.equal(step.body.length, 2);
    assert.ok(step.callout.text);
    assert.deepEqual(frames(step).map(frame => frame.phase), [0, 1, 2, 3, 4]);
    assert.deepEqual(step.reveal.map(frame => frame.after), [3900, 7800, 11700, 15600]);
    assert.equal(step.beatLabels.length, frames(step).length);
    for (const frame of frames(step)) {
      assert.ok(frame.caption && frame.metrics.status);
      const lines = frame.panels[0].lines;
      for (const line of lines.filter(line => line.startsWith('$ '))) assert.ok(step.commandGuide[line.slice(2)]);
      const outputIndex = lines.indexOf('# Practice fixture output');
      if (outputIndex !== -1) assert.ok(expectedOutput.has(lines.slice(outputIndex + 1).join('\n')));
      else assert.ok(lines.every(line => line.startsWith('$ ')));
    }
  }
});

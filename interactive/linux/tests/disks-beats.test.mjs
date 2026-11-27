import test from 'node:test';
import assert from 'node:assert/strict';
import foundations from '../src/lessons/ch01-foundations.js';
import chapter from '../src/lessons/ch04-storage.js';
import diskLabs from '../src/practice-data/disks.json' with { type: 'json' };
import { LEGACY_SECTIONS as SECTIONS } from '../src/sections.js';
import { migrateLearnLink } from '../src/lesson-order.js';
import { validateFoundationLesson } from '../scripts/validate-foundations.mjs';

const { disks } = chapter;

test('Disk Management has six steps and preserves the four subtopic routes', () => {
  const [, , items] = SECTIONS.find(([id]) => id === 'disks');
  assert.equal(items.length, 4);
  assert.equal(disks.steps.length, 6);
  assert.deepEqual(disks.learn.map(({ at }) => at), [0, 1, 2, 3, 4, 5]);
  for (const [label, index] of items) assert.equal(disks.steps[index].short, label);
  assert.equal(disks.diagram, 'landscape');
  assert.equal(disks.gridFade, true);
  assert.deepEqual(disks.nodes.you, foundations.basics.nodes.you);
  assert.deepEqual(disks.nodes.shell, foundations.basics.nodes.shell);
  validateFoundationLesson('disks', disks);
});

test('each disk beat updates a valid scene, caption, metrics and terminal transcript', () => {
  for (const step of disks.steps) {
    const frames = [step, ...step.reveal];
    assert.ok(step.reveal.length >= 3 && step.reveal.length <= 6);
    assert.equal(step.beatLabels.length, frames.length);
    assert.equal(new Set(step.beatLabels).size, frames.length);
    assert.ok(step.beatLabels.every((label) => label.trim()));
    assert.deepEqual(step.beatLabels.slice(1), step.reveal.map(({ beatLabel }) => beatLabel));
    let last = 0;
    for (const [index, frame] of frames.entries()) {
      assert.ok(frame.show.includes('you') && frame.show.includes('shell'), frame.caption);
      assert.ok(frame.show.every((id) => disks.nodes[id]), frame.caption);
      assert.ok(frame.edges.every(({ from, to }) => frame.show.includes(from) && frame.show.includes(to)), frame.caption);
      assert.ok(frame.flows.every(({ path }) => path.every((id) => frame.show.includes(id))), frame.caption);
      assert.ok(disks.metrics.every(({ id }) => frame.metrics[id]), frame.caption);
      const { lines } = frame.panels.find(({ term }) => term);
      assert.ok(lines[0].startsWith('$ ') && lines.length <= 6, frame.caption);
      assert.ok(lines.includes('$ ' + frame.metrics.cmd), frame.caption);
      assert.match(frame.caption, new RegExp(`^<b>${index + 1} · .+</b> — `));
      if (index) {
        assert.ok(frame.after - last >= 2600 && frame.after - last <= 3800, frame.caption);
        last = frame.after;
      }
    }
  }
});

test('the recap records a new partition with no filesystem signature', () => {
  const [inspect, create, tree, probe] = disks.steps.at(-1).reveal;
  assert.equal(inspect.metrics.device, '/dev/sdb');
  assert.equal(create.metrics.device, '/dev/sdb1');
  assert.equal(create.metrics.size, '20G');
  assert.match(tree.panels[0].lines.join('\n'), /└─sdb1/);
  assert.match(probe.panels[0].lines.at(-1), /PARTUUID="/);
  assert.doesNotMatch(probe.panels[0].lines.at(-1), /\bTYPE=|\bUUID=/);
});

test('disk scenarios have graded commands, three-level hints, and stored virtual state checks', () => {
  const labs = diskLabs.filter(({ id }) => id.startsWith('learn-disks-'));
  assert.deepEqual(labs.map(({ id }) => id), labs.map((_, i) => 'learn-disks-' + (i + 1)));
  for (const step of [2, 3, 4, 5, 6]) {
    const count = labs.filter(({ learnLink }) => learnLink === migrateLearnLink('#/disks/' + step)).length;
    assert.ok(count >= (step === 6 ? 1 : 2));
  }
  assert.ok(labs.every(({ hints, checks, verify, commonMistake }) =>
    commonMistake && verify.length && hints.length === checks.length && hints.every((levels) => levels.length === 3)));
  for (const lab of labs.filter(({ id }) => ['learn-disks-5', 'learn-disks-6', 'learn-disks-7', 'learn-disks-10'].includes(id))) {
    assert.ok(lab.checks.some(({ checks }) => checks.some(({ kind, path }) =>
      kind === 'state' && path.join('/') === 'blockDisks/sdb')));
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import foundations from '../src/lessons/ch01-foundations.js';
import chapter from '../src/lessons/ch03-processes.js';
import packageLabs from '../src/practice-data/packages.json' with { type: 'json' };
import { LEGACY_SECTIONS as SECTIONS } from '../src/sections.js';
import { migrateLearnLink } from '../src/lesson-order.js';
import { validateFoundationLesson } from '../scripts/validate-foundations.mjs';

const { packages } = chapter;

test('Package Management has six steps and retains its four existing sidebar destinations', () => {
  const [, , items] = SECTIONS.find(([id]) => id === 'packages');
  assert.equal(items.length, 4);
  assert.equal(packages.steps.length, 6);
  assert.deepEqual(packages.learn.map(({ at }) => at), [0, 1, 2, 3, 4, 5]);
  for (const [label, index] of items) assert.equal(packages.steps[index].short, label);
  assert.equal(packages.diagram, 'landscape');
  assert.equal(packages.gridFade, true);
  assert.deepEqual(packages.nodes.you, foundations.basics.nodes.you);
  assert.deepEqual(packages.nodes.shell, foundations.basics.nodes.shell);
  validateFoundationLesson('packages', packages);
});

test('every package beat displays a shared-style scene, caption, metrics and transcript', () => {
  for (const step of packages.steps) {
    const frames = [step, ...step.reveal];
    assert.ok(step.reveal.length >= 3 && step.reveal.length <= 6);
    assert.equal(step.beatLabels.length, frames.length);
    assert.equal(new Set(step.beatLabels).size, frames.length);
    assert.ok(step.beatLabels.every((label) => label.trim()));
    assert.deepEqual(step.beatLabels.slice(1), step.reveal.map((beat) => beat.beatLabel));
    let last = 0;
    for (const [index, frame] of frames.entries()) {
      assert.ok(frame.show.includes('you') && frame.show.includes('shell'), frame.caption);
      assert.ok(frame.show.every((id) => packages.nodes[id]), frame.caption);
      assert.ok(frame.edges.every(({ from, to }) => frame.show.includes(from) && frame.show.includes(to)), frame.caption);
      assert.ok(frame.flows.every(({ path }) => path.every((id) => frame.show.includes(id))), frame.caption);
      assert.ok(packages.metrics.every(({ id }) => frame.metrics[id]), frame.caption);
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

test('the displayed recap starts nginx, shows its version, and removes the package record', () => {
  const { metrics, reveal } = packages.steps.at(-1);
  assert.equal(metrics.installed, '2');
  const verify = reveal[2];
  assert.equal(verify.metrics.installed, '4');
  assert.ok(verify.panels[0].lines.some((line) => line.includes('nginx version:')));
  assert.ok(verify.panels[0].lines.some((line) => line.includes('active (running)')));
  assert.equal(reveal.at(-1).metrics.installed, '2');
  assert.equal(reveal.at(-1).metrics.exit.v, '1');
  assert.match(reveal.at(-1).panels[0].lines.at(-1), /no packages found matching nginx/);
});

test('Package Management has verified scenario recipes and the correct lesson links', () => {
  const labs = packageLabs.filter(({ id }) => id.startsWith('learn-packages-'));
  assert.deepEqual(labs.map(({ id }) => id), labs.map((_, i) => 'learn-packages-' + (i + 1)));
  for (const step of [2, 3, 4, 5, 6]) {
    const count = labs.filter(({ learnLink }) => learnLink === migrateLearnLink('#/packages/' + step)).length;
    assert.ok(count >= (step === 6 ? 1 : 2));
  }
  assert.ok(labs.every(({ hints, checks, verify, commonMistake }) =>
    commonMistake && verify.length && hints.length === checks.length && hints.every((levels) => levels.length === 3)));
});

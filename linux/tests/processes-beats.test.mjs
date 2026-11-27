import test from 'node:test';
import assert from 'node:assert/strict';
import foundations from '../src/lessons/ch01-foundations.js';
import chapters from '../src/lessons/ch03-processes.js';
import { validateFoundationLesson } from '../scripts/validate-foundations.mjs';
import { LEGACY_SECTIONS as SECTIONS } from '../src/sections.js';
import { migrateLearnLink } from '../src/lesson-order.js';
import processLabs from '../src/practice-data/processes.json' with { type: 'json' };
import { processPractice } from '../src/lessons/_process-management.js';

const { processes } = chapters;

test('Process Management shares the Commands style and preserves its sidebar steps', () => {
  assert.equal(processes.diagram, 'landscape');
  assert.equal(processes.gridFade, true);
  assert.deepEqual(processes.nodes.you, foundations.basics.nodes.you);
  assert.deepEqual(processes.nodes.shell, foundations.basics.nodes.shell);
  assert.equal(processes.steps.length, 7);
  assert.deepEqual(processes.learn.map(({ at }) => at), [0, 1, 2, 3, 4, 5, 6]);
  const [, , items] = SECTIONS.find(([id]) => id === 'processes');
  for (const [label, index] of items) assert.equal(processes.steps[index].short, label);
  validateFoundationLesson('processes', processes);
});

test('every process beat updates the diagram, terminal and metrics at the course cadence', () => {
  for (const step of processes.steps) {
    const frames = [step, ...step.reveal];
    assert.ok(step.reveal.length >= 3 && step.reveal.length <= 6, step.short);
    assert.equal(step.beatLabels.length, frames.length);
    assert.equal(new Set(step.beatLabels).size, frames.length);
    assert.ok(step.beatLabels.every((label) => label.trim()));
    let last = 0;
    for (const frame of frames) {
      assert.ok(frame.show.includes('you') && frame.show.includes('shell'));
      assert.ok(frame.show.every((id) => processes.nodes[id]), frame.caption);
      assert.ok(frame.flows.every(({ path }) => path.every((id) => frame.show.includes(id))), frame.caption);
      assert.ok(frame.metrics.cmd && frame.metrics.cpu && frame.metrics.pid && frame.metrics.exit);
      const lines = frame.panels.find(({ term }) => term).lines;
      assert.ok(lines[0].startsWith('$ ') && lines.length <= 6, frame.caption);
      if (frame.after) {
        assert.match(frame.caption, /^<b>\d+ · .+<\/b> — /);
        assert.ok(frame.after - last >= 2600 && frame.after - last <= 3800);
        last = frame.after;
      }
    }
  }
});

test('only the missing-PID checks and suspended foreground job have nonzero exit status', () => {
  const status = processes.steps.flatMap((step) => [step, ...step.reveal]
    .map((frame) => [step.short, frame.metrics.cmd, frame.metrics.exit.v])
    .filter(([, , code]) => code !== '0'));
  assert.deepEqual(status, [
    ['kill & signals', 'ps -p 3120', '1'],
    ['kill & signals', 'ps -p 3301', '1'],
    ['kill & signals', 'ps -p 2321', '1'],
    ['Jobs: fg & bg', 'fg %1', '148'],
    ['Recap', 'ps -p 3120', '1'],
  ]);
});

test('Practice provides all seven lesson labs in order with commands from their corresponding beats', () => {
  const labs = processLabs.filter(({ id }) => id.startsWith('learn-processes-'));
  assert.equal(labs.length, processes.steps.length);
  for (const [i, lab] of labs.entries()) {
    assert.equal(lab.id, 'learn-processes-' + (i + 1));
    assert.equal(lab.learnLink, migrateLearnLink('#/processes/' + (i + 1)));
    assert.deepEqual(lab.solution, processPractice[i].steps.flat().map(({ command }) => command));
    assert.equal(lab.goals.length, processes.steps[i].reveal.length);
  }
  assert.ok(processLabs.every(({ scenario }) => !/^Use the echo example/.test(scenario)));
});

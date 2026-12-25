import assert from 'node:assert/strict';
import test from 'node:test';
import lessons from '../src/lessons/ch01-foundations.js';
import { expandLesson } from '../src/lessons/_expanded.js';

const { steps } = expandLesson('basics', lessons.basics);

test('Basics overview and recap expose every beat for direct selection', () => {
  const overview = steps[0];
  assert.deepEqual(overview.beatLabels, ['Hardware', 'Kernel', 'Programs & shell', 'Distribution', 'Run a command', 'System call', 'Answer', 'Common mistake']);
  assert.equal(overview.beatLabels.length, overview.reveal.length + 1);
  const recap = steps.find(step => step.short === 'Recap');
  assert.deepEqual(recap.beatLabels, ['Hardware', 'Kernel', 'User space', 'Distribution']);
  assert.equal(recap.beatLabels.length, recap.reveal.length + 1);
});

test('Basics shell distinguishes the missing command from the pipeline status', () => {
  const shell = steps.find(step => step.short === 'Shell');
  assert.match(shell.caption, /pipeline still exits 0/);
  assert.match(shell.commandGuide['lss -l /etc | head -2'], /pipefail/);
});

test('Basics file examples show the actual device, command output and configuration file', () => {
  const step = steps.find(step => step.subtopic === 'everything-files');
  const frames = [step, ...step.reveal];
  assert.deepEqual(frames.map(frame => frame.show.includes('nullDevice')), [true, true, true, false]);
  assert.deepEqual(frames[1].flows.map(flow => flow.path.at(-1)), ['nullDevice', 'you']);
  assert.equal(frames[3].flows[0].path[0], 'hostnameFile');
});

test('Basics privilege examples preserve shell UID and show command-local elevation', () => {
  const step = steps.find(step => step.subtopic === 'privileges');
  const frames = [step, ...step.reveal];
  assert.ok(frames.every(frame => frame.badges.you.text === 'UID 1000'));
  assert.equal(frames[0].badges.maintenanceFile.text, 'Permission denied');
  assert.deepEqual(frames.slice(2).map(frame => Object.values(frame.badges).at(-1).text),
    ['Runs as UID 0', 'Runs as UID 0']);
});

test('Basics kernel protection identifies the backup scene as a separate illustration', () => {
  const step = steps.find(step => step.short === 'Kernel');
  const frame = step.reveal.at(-1);
  assert.equal(frame.metrics.cmd, 'No shell command');
  assert.match(frame.panels[0].lines.at(-1), /Separate illustration: backup traffic/);
});

test('the learner sees a successful kernel example before the existing mistake', async () => {
  const { withConceptOpening } = await import('../src/practice/learn-opening.js');
  const overview = steps[0];
  const view = withConceptOpening(overview, 'basics', 0);
  assert.equal(view, overview);
  assert.deepEqual(view.show, ['ovHw']);
  assert.equal(view.reveal.at(-2).metrics.result.tone, 'good');
  assert.equal(view.reveal.at(-1).metrics.result.tone, 'bad');
  for (let i = 1; i < view.reveal.length; i++) assert.ok(view.reveal[i].after > view.reveal[i - 1].after);
  assert.equal(view.beatLabels.length, view.reveal.length + 1);
  assert.equal(withConceptOpening(steps[1], 'basics', 1), steps[1]);
});

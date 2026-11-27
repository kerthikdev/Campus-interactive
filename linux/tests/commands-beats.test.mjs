import test from 'node:test';
import assert from 'node:assert/strict';
import foundations from '../src/lessons/ch01-foundations.js';

test('Linux Commands has captioned beats, a transcript and a learning goal at every step', () => {
  const { steps, nodes, learn } = foundations.commands;
  assert.equal(steps.length, 7);
  assert.deepEqual(learn.map(({ at }) => at), steps.map((_, i) => i));

  for (const step of steps) {
    assert.ok(step.body.length >= 2 && step.body.length <= 3, step.title);
    assert.ok(step.reveal?.length >= 3 && step.reveal.length <= (step.short === 'History' ? 6 : 5), step.title);
    assert.ok(step.metrics.cwd && step.metrics.cmd && step.metrics.exit, step.title);
    let previous = 0;
    for (const frame of [step, ...step.reveal]) {
      assert.ok(frame.show?.length, step.title);
      assert.ok(frame.caption, step.title);
      const transcript = frame.panels?.find(({ term }) => term);
      assert.ok(transcript && transcript.lines.length <= 6, step.title);
      if (step.fixedCamera && transcript.lines.length) assert.ok(transcript.lines[0].startsWith('$ '), step.title);
      assert.ok(frame.show.every(id => nodes[id]), step.title);
      for (const { path } of frame.flows ?? []) {
        assert.ok(path.every(id => frame.show.includes(id)), step.title);
      }
      if (frame.after !== undefined) {
        assert.match(frame.caption, /^<b>\d+ · .+<\/b> — /);
        assert.ok(frame.after - previous >= 2600 && frame.after - previous <= 3800, step.title);
        assert.ok(frame.metrics.cmd && frame.metrics.exit, step.title);
        previous = frame.after;
      }
    }
  }
});

test('each command step has a name for every selectable beat', () => {
  for (const { title, beatLabels, reveal } of foundations.commands.steps) {
    assert.equal(beatLabels?.length, reveal.length + 1, title);
    assert.ok(beatLabels.every(label => typeof label === 'string' && label.trim()), title);
    assert.equal(new Set(beatLabels).size, beatLabels.length, title);
    assert.deepEqual(beatLabels.slice(1), reveal.map(beat => beat.beatLabel), title);
  }
});

test('Commands shares the Basics terminal and shell geometry and keeps notes.txt visible', () => {
  const { commands, basics } = foundations;
  assert.deepEqual(commands.nodes.you, basics.nodes.you);
  assert.deepEqual(commands.nodes.shell, basics.nodes.shell);
  assert.equal(commands.gridFade, true);
  const step = commands.steps[3];
  for (const frame of [step, ...step.reveal]) {
    assert.ok(frame.show.includes('editFile'), frame.caption);
  }
});

test('Bash history reveals consecutive records left to right, one per beat', () => {
  const { nodes, steps } = foundations.commands;
  const step = steps[5];
  for (const [i, frame] of [step, ...step.reveal].entries()) {
    assert.ok(frame.show.includes('hist'), frame.caption);
    const records = frame.show.filter(id => /^history\d+$/.test(id));
    assert.deepEqual(records.map(id => Number(nodes[id].label)), Array.from({ length: i + 2 }, (_, index) => 101 + index));
    const columns = records.map(id => nodes[id].x - nodes[id].y);
    assert.ok(columns.every((column, index) => !index || column > columns[index - 1]), frame.caption);
  }
  assert.equal(step.reveal.at(-2).metrics.exit.v, '0');
  assert.equal(step.reveal.at(-1).metrics.exit.v, '1');
});

test('each Commands node has at most one annotation per beat', () => {
  for (const step of foundations.commands.steps.slice(0, 6)) {
    for (const frame of [step, ...step.reveal]) {
      for (const id of frame.show) {
        const tag = frame.tags?.[id];
        const count = Array.isArray(tag) ? tag.length : Number(Boolean(tag));
        assert.ok(count + Number(Boolean(frame.badges?.[id])) <= 1, frame.caption);
      }
    }
  }
});

test('the command error examples keep their camera fixed and recover to a success', () => {
  const steps = foundations.commands.steps;
  assert.ok(steps.slice(0, 6).every(step => step.fixedCamera));
  for (const index of [0, 2, 3]) {
    assert.equal(steps[index].metrics.exit.tone, 'bad');
    assert.equal(steps[index].reveal.at(-1).metrics.exit.v, '0');
  }
  assert.equal(steps[2].metrics.cwd, '/etc');
  assert.ok(steps[2].tags.etc.text.startsWith('You are here'));
  assert.ok(steps[2].reveal.every(frame => Object.keys(frame.badges).length === 0));
});

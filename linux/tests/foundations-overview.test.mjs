import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import foundations from '../src/lessons/ch01-foundations.js';
import { iso } from '../src/stage.js';

test('Linux Basics starts with an animated whole-system overview', () => {
  const lesson = foundations.basics;
  const overview = lesson.steps[0];
  assert.equal(overview.title, 'Linux at a glance');
  assert.deepEqual(overview.show, ['you']);
  assert.equal(overview.reveal.length, 3);
  assert.deepEqual(overview.reveal.map((frame) => frame.show), [
    ['you', 'shell'], ['you', 'shell', 'kernel'], ['you', 'shell', 'kernel', 'hw'],
  ]);
  assert.deepEqual(overview.reveal.at(-1).edges.map((edge) => [edge.from, edge.to]), [
    ['you', 'shell'], ['shell', 'kernel'], ['kernel', 'hw'],
  ]);
  assert.deepEqual(overview.reveal.at(-1).flows[0].path, ['kernel', 'shell', 'you']);
  assert.equal(overview.reveal.at(-1).flows[0].kind, 'response');
  assert.equal(lesson.learn[0].at, 0);
  assert.equal(lesson.learn.at(-1).at, 5);
});

test('Linux overview reserves the computer illustration for the first step only', async () => {
  const source = await readFile(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.match(source, /id="overview-illustration"/);
  assert.match(source, /l\.id==='basics'&&i===0/);
  const asset = await readFile(new URL('../public/illustrations/linux-terminal-overview.png', import.meta.url));
  assert.ok(asset.byteLength > 100_000);
});

test('each Linux overview reveal labels the connection from the laptop only once', () => {
  for (const frame of foundations.basics.steps[0].reveal) {
    const labels = frame.edges.filter(({ from, to, label }) => from === 'you' && to === 'shell' && label);
    assert.equal(labels.length, 1);
    assert.ok(frame.flows.every(({ label }) => !label));
  }
});

test('the overview leaves room for the command between neighboring nodes', () => {
  const { nodes, steps } = foundations.basics;
  const trail = steps[0].reveal.at(-1).show;
  const positions = trail.map(id => iso(nodes[id].x, nodes[id].y));
  for (let i = 1; i < positions.length; i++) {
    const [left, height] = positions[i - 1];
    const [right, nextHeight] = positions[i];
    assert.ok(right - left >= 165, `${trail[i - 1]} → ${trail[i]} should leave room for an arrow`);
    assert.ok(Math.abs(nextHeight - height) >= 32, `${trail[i]} should be vertically staggered`);
  }
});

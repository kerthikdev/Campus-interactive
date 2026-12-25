import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import foundations from '../src/lessons/ch01-foundations.js';
import { expandLesson } from '../src/lessons/_expanded.js';
import { iso } from '../src/stage.js';

test('Linux Basics starts with an animated whole-system overview', () => {
  const lesson = foundations.basics;
  const overview = lesson.steps[0];
  assert.equal(overview.title, 'Linux at a glance');
  assert.deepEqual(overview.show, ['ovHw']);
  assert.equal(overview.reveal.length, 7);
  assert.equal(overview.reveal.at(-1).badges.ovUname.tone, 'bad');
  assert.equal(overview.overviewMap.length, 8);
  assert.equal(lesson.learn[0].at, 0);
  assert.equal(lesson.learn.at(-1).at, 5);
});

test('the overview animation matches its key idea: shell starts a program, the program asks the kernel', () => {
  const [launch, syscall, release] = foundations.basics.steps[0].reveal.slice(3);
  assert.deepEqual(launch.flows[0].path, ['you', 'shell', 'ovUname']);
  // Only the program talks to the kernel; the shell never does in this step.
  for (const frame of [foundations.basics.steps[0], launch, syscall, release]) {
    assert.ok(!frame.edges.some(({ from, to }) => from === 'shell' && to === 'ovKernel'), 'shell must not call the kernel directly');
  }
  assert.deepEqual(syscall.flows[0].path, ['ovUname', 'ovKernel']);
  assert.match(syscall.caption, /system call/);
  // The program writes its output to the terminal; the shell is not on the response path.
  assert.deepEqual(release.flows[0].path, ['ovKernel', 'ovUname', 'you']);
  assert.equal(release.flows[0].kind, 'response');
  assert.ok(!foundations.basics.steps[0].reveal.at(-1).edges.some(({ to }) => to === 'ovKernel'));
});

test('the overview terminal only shows commands the animation actually runs', () => {
  const overview = foundations.basics.steps[0];
  for (const frame of [overview, ...overview.reveal]) {
    const commands = frame.panels[0].lines.filter(line => line.startsWith('$ ')).map(line => line.slice(2));
    assert.deepEqual(commands, frame.metrics.cmd === '—' ? [] : [frame.metrics.cmd]);
  }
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
    assert.equal(labels.length, /starts the uname|Wrong option/.test(frame.caption) ? 1 : 0);
    assert.ok(frame.flows.every(({ label }) => !label));
  }
});

test('the overview leaves room for the command between neighboring nodes', () => {
  const { nodes } = foundations.basics;
  const trail = ['you', 'shell', 'ovUname', 'ovKernel'];
  const positions = trail.map(id => iso(nodes[id].x, nodes[id].y));
  for (let i = 1; i < positions.length; i++) {
    const [left, height] = positions[i - 1];
    const [right, nextHeight] = positions[i];
    assert.ok(right - left >= 165, `${trail[i - 1]} → ${trail[i]} should leave room for an arrow`);
    assert.ok(Math.abs(nextHeight - height) >= 32, `${trail[i]} should be vertically staggered`);
  }
  // Hardware sits below the kernel, never further right than it, so its label is not clipped.
  const [kernelX, kernelY] = iso(nodes.ovKernel.x, nodes.ovKernel.y);
  const [hardwareX, hardwareY] = iso(nodes.ovHw.x, nodes.ovHw.y);
  assert.ok(hardwareX <= kernelX + 1 && hardwareY - kernelY >= 90);
});

test('concept frames grow and captions and status follow the authored sequence', () => {
  const step = foundations.basics.steps[0];
  const frames = [step, ...step.reveal];
  assert.deepEqual(frames.map(frame => frame.metrics.result.tone), ['warn','warn','warn','warn','warn','warn','good','bad']);
  for (const [index, frame] of frames.entries()) {
    if (index && index < 7) assert.ok(frames[index-1].show.every(id => frame.show.includes(id)));
    for (const {from,to} of frame.edges) assert.ok(frame.show.includes(from) && frame.show.includes(to));
    assert.ok(frame.caption.split(/\s+/).length <= 20);
  }
});

test('body and callout introduce terms in short sentences', () => {
  const { body, callout } = foundations.basics.steps[0];
  for (const block of [...body, callout.text]) {
    const plain = block.replace(/<[^>]+>/g, '');
    assert.ok(plain.split(/\s+/).length <= 70);
    for (const sentence of plain.split(/(?<=[.!?])\s+/)) assert.ok(sentence.split(/\s+/).length <= 15, sentence);
  }
});


test('the overview map follows all eight displayed Basics titles', async () => {
  const lesson = expandLesson('basics', foundations.basics);
  assert.deepEqual(lesson.steps.map(step => step.title), [
    'Linux at a glance', 'The kernel runs the hardware', 'The shell is your interpreter',
    'Programs ask through system calls', 'Same kernel, many distributions',
    'Everything is a file', 'Users & privileges', 'The whole stack',
  ]);
  assert.equal(lesson.steps.length, lesson.steps[0].overviewMap.length);
  assert.equal(lesson.steps[0].body.length, 2);
  const source = await readFile(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.ok(source.includes('${esc(step.title)}</a> · ${esc(s.overviewMap[index])}'));
});

test('every overview frame shows the objects named in its caption', () => {
  const overview = foundations.basics.steps[0];
  const captionObjects = [
    ['ovHw'], ['ovKernel', 'ovHw'], ['shell', 'ovHw'],
    ['ovKernel', 'ovTools'], ['you', 'shell', 'ovUname'],
    ['ovUname', 'ovKernel'], ['ovUname', 'shell', 'you'], ['ovUname'],
  ];
  for (const [index, frame] of [overview, ...overview.reveal].entries()) {
    assert.ok(captionObjects[index].every(id => frame.show.includes(id)), frame.caption);
  }
});

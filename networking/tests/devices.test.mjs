import assert from 'node:assert/strict';
import test from 'node:test';
import lesson, { buildSlots, egress, matchRule, routeTo, rules } from '../src/lessons/devices.js';
import { SCENES } from '../src/scenes/devices.js';
import { SCENES as FUNDAMENTALS } from '../src/scenes/fundamentals.js';
import { SCENES as OSI } from '../src/scenes/osi.js';
import { SCENES as TCPIP } from '../src/scenes/tcpip.js';
import { SCENES as IP } from '../src/scenes/ip-addressing.js';
import { SCENES as SUBNETS } from '../src/scenes/subnetting.js';
import { FRAME } from '../src/scenes/kit.js';
import { SECTIONS } from '../src/sections.js';
import { CHAPTERS } from '../src/course.js';
import { NETWORK_ART } from '../src/art3d.js';

const parts = lesson.steps.flatMap((step, i) => step.parts.map((part) => ({ ...part, at: `6.${i} ${part.label}` })));
const plain = (html) => html.replace(/<[^>]*>/g, '').trim();
const words = (html) => plain(html).split(/\s+/).length;

test('Network Devices keeps every topic, in order', () => {
  const topics = SECTIONS.find(([id]) => id === 'devices')[6].map(([title]) => title);
  assert.equal(lesson.steps.length, 17);
  assert.deepEqual(lesson.steps.slice(1).map((step) => step.title), topics);
  assert.deepEqual(lesson.learn.map((item) => item.text), topics);
});

test('every Network Devices part has its own animation, none reused from earlier sections', () => {
  const used = parts.map((part) => part.scene);
  assert.equal(new Set(used).size, used.length);
  assert.deepEqual([...used].sort(), Object.keys(SCENES).sort());
  assert.deepEqual(used.filter((scene) => FUNDAMENTALS[scene] || OSI[scene] || TCPIP[scene] || IP[scene] || SUBNETS[scene]), []);
});

test('Network Devices text is complete and readable', () => {
  for (const step of lesson.steps) {
    assert.ok(step.parts.length >= 3 && step.parts.length <= 5, step.title);
    assert.equal(new Set(step.parts.map((part) => part.label)).size, step.parts.length);
  }
  for (const part of parts) {
    assert.ok(part.label.length <= 19 && part.title && part.key && part.example, part.at);
    assert.ok(words(part.key) <= 15, `${part.at}: ${part.key}`);
    for (const sentence of part.body.flatMap((body) => plain(body).split(/(?<=[.!?])\s+/))) assert.ok(words(sentence) <= 30, `${part.at}: ${sentence}`);
    for (const [id, [kind, label, x, y]] of Object.entries(part.cast)) assert.ok(NETWORK_ART.includes(kind) && label && x > FRAME.minX + 40 && x < FRAME.maxX - 40 && y > FRAME.minY + 60 && y < FRAME.maxY - 45, `${part.at}: ${id}`);
  }
});

test('hub, switch, router and firewall decide correctly', () => {
  assert.deepEqual([egress(1, null), egress(1, 3)], [[2, 3, 4], [3]]);
  assert.deepEqual([230, 195, 135, 9].map(routeTo), ['Servers', 'HR', 'Sales', 'WAN']);
  assert.deepEqual([['192.168.10.230', 443], ['192.168.10.230', 23], ['192.168.10.231', 25]].map(([host, port]) => rules[matchRule(host, port)].action), ['Allow', 'Deny', 'Allow']);
});

test('every device topic has practice, and every answer can be chosen', () => {
  lesson.steps.forEach((step, i) => {
    assert.equal(step.buildDevices, i === 16);
    assert.equal(Boolean(step.deviceQuestions), i > 0 && i < 16, step.title);
    for (const q of step.deviceQuestions ?? []) assert.ok(q.why && q.options.includes(q.answer) && new Set(q.options).size === q.options.length, q.prompt);
  });
  const answers = (i) => lesson.steps[i].deviceQuestions.map((q) => q.answer);
  assert.deepEqual(answers(5), ['Ports 2, 3 and 4', 'Port 3', 'Ports 2, 3 and 4']);
  assert.deepEqual(answers(6), ['Servers', 'HR', 'Sales']);
  assert.deepEqual(answers(11), ['Allow', 'Deny', 'Deny']);
  assert.equal(new Set(buildSlots.map(([, , device]) => device)).size, 6);
});

test('Network Devices refers to the right section', () => {
  assert.equal(CHAPTERS.find((chapter) => chapter.id === 'ethernet').number, '07');
});

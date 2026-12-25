import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import lesson, { presets } from '../src/lessons/ip-addressing.js';
import { SCENES } from '../src/scenes/ip-addressing.js';
import { SCENES as FUNDAMENTALS } from '../src/scenes/fundamentals.js';
import { SCENES as OSI } from '../src/scenes/osi.js';
import { SCENES as TCPIP } from '../src/scenes/tcpip.js';
import { FRAME } from '../src/scenes/kit.js';
import { SECTIONS } from '../src/sections.js';
import { CHAPTERS } from '../src/course.js';
import { addressInfo, networkAddress, prefixToMask, usableHosts, compressIPv6, toBinary } from '../src/ip-strip.js';

const parts = lesson.steps.flatMap((step, i) => step.parts.map((part) => ({ ...part, at: `4.${i} ${part.label}` })));
const plain = (html) => html.replace(/<[^>]*>/g, '').trim();
const words = (html) => plain(html).split(/\s+/).length;
const source = ['', '-2'].map((n) => readFileSync(new URL(`../src/scenes/ip-addressing${n}.js`, import.meta.url), 'utf8')).join('');

test('IP Addressing keeps every topic, in order', () => {
  const topics = SECTIONS.find(([id]) => id === 'ip-addressing')[6].map(([title]) => title);
  assert.equal(lesson.steps.length, 19);
  assert.deepEqual(lesson.steps.slice(1).map((step) => step.title), topics);
  assert.deepEqual(lesson.learn.map((item) => item.text), topics);
});

test('every IP Addressing part has its own animation, none reused from earlier sections', () => {
  const used = parts.map((part) => part.scene);
  assert.equal(new Set(used).size, used.length);
  assert.deepEqual([...used].sort(), Object.keys(SCENES).sort());
  assert.deepEqual(used.filter((scene) => FUNDAMENTALS[scene] || OSI[scene] || TCPIP[scene]), []);
});

test('IP Addressing text is complete and readable', () => {
  for (const step of lesson.steps) {
    assert.ok(step.parts.length >= 3 && step.parts.length <= 5, step.title);
    assert.equal(new Set(step.parts.map((part) => part.label)).size, step.parts.length);
  }
  for (const part of parts) {
    assert.ok(part.label.length <= 19 && part.title && part.key && part.example, part.at);
    assert.ok(words(part.key) <= 15, `${part.at}: ${part.key}`);
    for (const sentence of part.body.flatMap((body) => plain(body).split(/(?<=[.!?])\s+/))) assert.ok(words(sentence) <= 30, `${part.at}: ${sentence}`);
    for (const [id, [, label, x, y]] of Object.entries(part.cast)) assert.ok(label && x > FRAME.minX + 40 && x < FRAME.maxX - 40 && y > FRAME.minY + 60 && y < FRAME.maxY - 45, `${part.at}: ${id}`);
  }
});

test('the numbers taught are correct', () => {
  assert.equal(toBinary('192.168.1.10'), '11000000.10101000.00000001.00001010');
  assert.equal(128 + 32 + 8, 168); assert.equal(2 ** 32, 4294967296);
  assert.equal(networkAddress('192.168.1.10', 24), '192.168.1.0');
  assert.deepEqual([8, 16, 24].map(prefixToMask), ['255.0.0.0', '255.255.0.0', '255.255.255.0']);
  assert.deepEqual([16, 23, 24, 25, 26, 30].map(usableHosts), [65534, 510, 254, 126, 62, 2]);
  assert.equal(compressIPv6('2001:0db8:0001:0000:0000:0000:0000:0010'), '2001:db8:1::10');
  assert.equal(2n ** 64n / 10n ** 18n, 18n); assert.equal(2n ** 96n / 10n ** 27n, 79n); assert.equal(2n ** 128n / 10n ** 36n, 340n);
});

test('address types in the recap and the address checker are correct', () => {
  const type = (address) => addressInfo(address).type;
  assert.deepEqual(['127.0.0.1', '172.20.0.5', '169.254.37.5', '224.0.0.251', '172.15.0.5', '172.32.0.5'].map(type), ['loopback', 'private', 'link-local', 'multicast', 'public', 'public']);
  assert.deepEqual(['fe80::1', 'ff02::1', 'fd12:3456:789a::1', '2001:db8:1::10'].map(type), ['link-local', 'multicast', 'unique-local', 'documentation']);
  presets.forEach(type);
  assert.deepEqual(lesson.steps.map((step) => Boolean(step.classifier)), [...Array(18).fill(false), true]);
});

test('IP Addressing refers to the right sections', () => {
  const number = (id) => CHAPTERS.find((chapter) => chapter.id === id).number;
  assert.deepEqual(['subnetting', 'dhcp', 'nat'].map(number), ['05', '15', '19']);
  assert.ok(source.includes('192.168.1.10'));
});

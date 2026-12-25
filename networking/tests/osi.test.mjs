import assert from 'node:assert/strict';
import test from 'node:test';
import osi, { layers } from '../src/lessons/osi.js';
import { SCENES, LAYERS } from '../src/scenes/osi.js';
import { SCENES as EARLIER } from '../src/scenes/fundamentals.js';
import { FRAME } from '../src/scenes/kit.js';
import { SECTIONS } from '../src/sections.js';
import { CHAPTERS } from '../src/course.js';
import { readFileSync } from 'node:fs';

const parts = osi.steps.flatMap((step, i) => step.parts.map((part) => ({ ...part, at: `2.${i} ${part.label}` })));
const plain = (html) => html.replace(/<[^>]*>/g, '').trim();
const words = (html) => plain(html).split(/\s+/).length;
const find = (label) => parts.find((part) => part.label === label);
const source = readFileSync(new URL('../src/scenes/osi.js', import.meta.url), 'utf8');

test('OSI keeps every topic, in order', () => {
  const topics = SECTIONS.find(([id]) => id === 'osi')[6].map(([title]) => title);
  assert.equal(osi.steps.length, 15);
  assert.deepEqual(osi.steps.slice(1).map((step) => step.title), topics);
  assert.deepEqual(osi.learn.map((item) => item.text), topics);
});

test('every OSI part has its own animation, none reused from Fundamentals', () => {
  const used = parts.map((part) => part.scene);
  assert.equal(new Set(used).size, used.length);
  assert.deepEqual([...used].sort(), Object.keys(SCENES).sort());
  assert.deepEqual(used.filter((scene) => EARLIER[scene]), []);
});

test('OSI text is complete and readable', () => {
  for (const step of osi.steps) {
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

test('layer names, colours and facts are correct', () => {
  assert.deepEqual(layers, ['Physical', 'Data Link', 'Network', 'Transport', 'Session', 'Presentation', 'Application']);
  assert.deepEqual(LAYERS.slice(1).map(([name]) => name), layers);
  assert.equal(new Set(LAYERS.slice(1).map(([, tone]) => tone)).size, 7);
  assert.match(plain(find('Remember them').body[0]), /Please Do Not Throw Sausage Pizza Away/);
  assert.equal(String.fromCharCode(0b01001000), 'H');
  assert.deepEqual([...new TextEncoder().encode('Héllo')], [0x48, 0xc3, 0xa9, 0x6c, 0x6c, 0x6f]);
  assert.equal(new TextDecoder('latin1').decode(new Uint8Array([0xc3, 0xa9])), 'Ã©');
  assert.equal((0x53).toString(2).padStart(8, '0'), '01010011');
  assert.equal(14 + 20 + 20 + 4, 58);
  assert.equal(Math.round((1460 / 1518) * 100), 96); assert.ok(1 / 64 < 0.02);
  assert.equal(Math.ceil(10000 / 1460), 7); assert.equal(10000 - 6 * 1460, 1240); assert.equal((10000 + 7 * 58) * 8, 83248);
});

test('the captured frame is a valid frame that matches its labels', () => {
  const bytes = source.match(/const hex = '([0-9a-f]+)'/)[1].match(/../g).map((b) => parseInt(b, 16));
  const sum = (list) => { let s = 0; for (let i = 0; i < list.length; i += 2) s += list[i] * 256 + (list[i + 1] ?? 0); while (s >> 16) s = (s & 0xffff) + (s >> 16); return s; };
  const ip = bytes.slice(14, 34), segment = bytes.slice(34);
  assert.equal(bytes.length, 91);
  assert.equal(sum(ip), 0xffff);
  assert.equal(sum([...ip.slice(12, 20), 0, 6, 0, segment.length, ...segment]), 0xffff);
  assert.equal(ip[2] * 256 + ip[3], bytes.length - 14);
  assert.equal(ip.slice(12, 16).join('.'), '192.168.1.10'); assert.equal(ip.slice(16).join('.'), '203.0.113.10');
  assert.equal(segment[0] * 256 + segment[1], 51514); assert.equal(segment[2] * 256 + segment[3], 80);
  assert.equal(String.fromCharCode(...segment.slice(20)), 'GET / HTTP/1.1\r\nHost: example.com\r\n\r\n');
});

test('OSI uses example addresses and correct section numbers', () => {
  for (const address of (JSON.stringify(osi) + source).match(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g)) assert.match(address, /^(?:192\.168\.|10\.|203\.0\.113\.|0\.0\.0\.0)/, address);
  const number = (id) => CHAPTERS.find((chapter) => chapter.id === id).number;
  assert.equal(number('tcpip'), '03'); assert.equal(number('load-balancing'), '22');
});

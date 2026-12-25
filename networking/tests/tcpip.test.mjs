import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import tcpip from '../src/lessons/tcpip.js';
import { SCENES, STACK } from '../src/scenes/tcpip.js';
import { SCENES as FUNDAMENTALS } from '../src/scenes/fundamentals.js';
import { SCENES as OSI } from '../src/scenes/osi.js';
import { FRAME } from '../src/scenes/kit.js';
import { SECTIONS } from '../src/sections.js';
import { CHAPTERS } from '../src/course.js';

const parts = tcpip.steps.flatMap((step, i) => step.parts.map((part) => ({ ...part, at: `3.${i} ${part.label}` })));
const plain = (html) => html.replace(/<[^>]*>/g, '').trim();
const words = (html) => plain(html).split(/\s+/).length;
const source = readFileSync(new URL('../src/scenes/tcpip.js', import.meta.url), 'utf8');

test('TCP/IP keeps every topic, in order', () => {
  const topics = SECTIONS.find(([id]) => id === 'tcpip')[6].map(([title]) => title);
  assert.equal(tcpip.steps.length, 10);
  assert.deepEqual(tcpip.steps.slice(1).map((step) => step.title), topics);
  assert.deepEqual(tcpip.learn.map((item) => item.text), topics);
});

test('every TCP/IP part has its own animation, none reused from sections 01 and 02', () => {
  const used = parts.map((part) => part.scene);
  assert.equal(new Set(used).size, used.length);
  assert.deepEqual([...used].sort(), Object.keys(SCENES).sort());
  assert.deepEqual(used.filter((scene) => FUNDAMENTALS[scene] || OSI[scene]), []);
});

test('TCP/IP text is complete and readable', () => {
  for (const step of tcpip.steps) {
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

test('layer names, sizes and byte counts are correct', () => {
  assert.deepEqual(STACK.map(([name]) => name), ['Link', 'Internet', 'Transport', 'Application']);
  assert.equal(new Set(STACK.map(([, tone]) => tone)).size, 4);
  assert.equal(1500 - 40, 1460); assert.equal(1400 - 40, 1360);
  assert.deepEqual([1, 2, 3, 4].map((n) => n * 1460 + 1), source.match(/const segs = [\s\S]*?acks = \[([\d, ]+)\]/)[1].split(',').map(Number));
  // The IPv4 header drawing fills five rows of 32 bits.
  const cells = [...source.match(/ipHeader\(k\)[\s\S]*?\]\.map/)[0].matchAll(/\[(\d), (\d+), (\d+), '/g)].map((m) => m.slice(1).map(Number));
  for (let row = 0; row < 5; row++) {
    let at = 0;
    for (const [, start, width] of cells.filter(([r]) => r === row)) { assert.equal(start, at); at += width; }
    assert.equal(at, 32, `row ${row}`);
  }
});

test('TCP/IP uses example addresses and correct section numbers', () => {
  for (const address of (JSON.stringify(tcpip) + source).match(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g)) assert.match(address, /^(?:192\.168\.|203\.0\.113\.)/, address);
  const number = (id) => CHAPTERS.find((chapter) => chapter.id === id).number;
  assert.deepEqual(['ip-addressing', 'ports-protocols', 'arp-icmp', 'nat'].map(number), ['04', '13', '16', '19']);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import lesson from '../src/lessons/fundamentals.js';
import { SCENES } from '../src/scenes/fundamentals.js';
import { FRAME } from '../src/scenes/kit.js';
import { SECTIONS } from '../src/sections.js';
import { CHAPTERS, LESSONS, lessonById } from '../src/course.js';
import { CHEATS } from '../src/cheatsheets.js';

const parts = lesson.steps.flatMap((step, i) => step.parts.map((part) => ({ ...part, at: `1.${i} ${part.label}` })));
const plain = (html) => html.replace(/<[^>]*>/g, '').trim();
const words = (html) => plain(html).split(/\s+/).length;

test('Fundamentals keeps every topic, in order', () => {
  const names = SECTIONS.find(([id]) => id === lesson.id)[6].map(([name]) => name);
  assert.deepEqual(lesson.steps.slice(1).map((step) => step.title), names);
  assert.deepEqual(lesson.learn.map((item) => item.text), names);
  assert.equal(LESSONS[0], lessonById('fundamentals'));
  assert.ok(LESSONS.slice(6).every((section) => section.outline));
});

test('every part has its own animation, and every animation is used', () => {
  const used = parts.map((part) => part.scene);
  assert.equal(new Set(used).size, used.length, 'an animation is repeated');
  assert.deepEqual([...used].sort(), Object.keys(SCENES).sort());
});

test('every topic has 3 to 5 parts with complete, readable text', () => {
  for (const step of lesson.steps) {
    assert.ok(step.parts.length >= 3 && step.parts.length <= 5, step.title);
    assert.equal(new Set(step.parts.map((part) => part.label)).size, step.parts.length);
  }
  for (const part of parts) {
    assert.ok(part.label.length <= 18 && part.title && part.key && part.example, part.at);
    assert.ok(words(part.key) <= 15, `${part.at}: ${part.key}`);
    for (const sentence of part.body.flatMap((body) => plain(body).split(/(?<=[.!?])\s+/))) assert.ok(words(sentence) <= 30, `${part.at}: ${sentence}`);
  }
});

test('devices are placed inside the frame', () => {
  for (const part of parts) for (const [id, [, label, x, y]] of Object.entries(part.cast)) {
    assert.ok(label && x > FRAME.minX + 40 && x < FRAME.maxX - 40 && y > FRAME.minY + 60 && y < FRAME.maxY - 45, `${part.at}: ${id}`);
  }
});

test('the numbers taught are correct', () => {
  const find = (label) => parts.find((part) => part.label === label);
  assert.equal((100 * 8) / 10, 80); assert.match(find('Bandwidth').example, /80 s.*8 s/);
  assert.equal(100 / 8, 12.5); assert.match(find('Bits and bytes').example, /12\.5 MB\/s/);
  assert.equal(8200 / 200000 * 1000, 41); assert.match(find('WAN').example, /41 ms/);
  assert.equal(1500 - 20 - 20, 1460); assert.match(find('Inside a packet').example, /1,460/);
  assert.equal(5840 / 1460, 4); assert.match(find('Cut into pieces').example, /4 packets/);
  assert.ok(Math.abs((1500 * 8) / 100e6 * 1000 - 0.12) < 1e-9); assert.match(find('Four causes').example, /0\.12 ms/);
  const pings = [18.2, 24.8, 19.1, 31.5], changes = pings.slice(1).map((ms, i) => Math.abs(ms - pings[i]));
  assert.deepEqual(changes.map((c) => c.toFixed(1)), ['6.6', '5.7', '12.4']);
  assert.equal((changes.reduce((a, b) => a + b) / 3).toFixed(1), '8.2'); assert.match(find('Jitter').example, /8\.2 ms/);
  assert.deepEqual([4, 10].map((n) => (n * (n - 1)) / 2), [6, 45]); assert.match(find('Mesh').example, /6 links.*45/);
});

test('sections are numbered 01 to 30 and text points at the right section', () => {
  assert.deepEqual(CHAPTERS.map((chapter) => chapter.number), Array.from({ length: 30 }, (_, i) => String(i + 1).padStart(2, '0')));
  const number = (id) => Number(CHAPTERS.find((chapter) => chapter.id === id).number);
  const text = JSON.stringify(parts);
  assert.match(text, new RegExp(`Section ${number('load-balancing')} covers it`));
  assert.match(text, new RegExp(`NAT, covered in section ${number('nat')}`));
});

test('cheat sheets are about networking and link to real sections', () => {
  for (const [title, id, rows] of CHEATS) {
    assert.ok(lessonById(id), `${title} links to ${id}`);
    assert.ok(rows.length >= 5 && rows.every((row) => row.length === 2 && row[0] && row[1]), title);
  }
  assert.doesNotMatch(JSON.stringify(CHEATS), /chmod|crontab|apt install|useradd/);
});

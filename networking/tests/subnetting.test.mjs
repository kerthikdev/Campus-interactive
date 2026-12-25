import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import lesson, { plan } from '../src/lessons/subnetting.js';
import { SCENES } from '../src/scenes/subnetting.js';
import { SCENES as FUNDAMENTALS } from '../src/scenes/fundamentals.js';
import { SCENES as OSI } from '../src/scenes/osi.js';
import { SCENES as TCPIP } from '../src/scenes/tcpip.js';
import { SCENES as IP } from '../src/scenes/ip-addressing.js';
import { FRAME } from '../src/scenes/kit.js';
import { SECTIONS } from '../src/sections.js';
import { CHAPTERS } from '../src/course.js';
import { blockSize, hostRange, hostsPerSubnet, prefixToMask, sameSubnet, splitSubnets, summarize, totalAddresses } from '../src/ip-strip.js';

const parts = lesson.steps.flatMap((step, i) => step.parts.map((part) => ({ ...part, at: `5.${i} ${part.label}` })));
const plain = (html) => html.replace(/<[^>]*>/g, '').trim();
const words = (html) => plain(html).split(/\s+/).length;
const source = ['', '-2'].map((n) => readFileSync(new URL(`../src/scenes/subnetting${n}.js`, import.meta.url), 'utf8')).join('');
const short = (address) => address.replace('192.168.10', '');

test('Subnetting keeps every topic, in order', () => {
  const topics = SECTIONS.find(([id]) => id === 'subnetting')[6].map(([title]) => title);
  assert.equal(lesson.steps.length, 14);
  assert.deepEqual(lesson.steps.slice(1).map((step) => step.title), topics);
  assert.deepEqual(lesson.learn.map((item) => item.text), topics);
});

test('every Subnetting part has its own animation, none reused from earlier sections', () => {
  const used = parts.map((part) => part.scene);
  assert.equal(new Set(used).size, used.length);
  assert.deepEqual([...used].sort(), Object.keys(SCENES).sort());
  assert.deepEqual(used.filter((scene) => FUNDAMENTALS[scene] || OSI[scene] || TCPIP[scene] || IP[scene]), []);
});

test('Subnetting text is complete and readable', () => {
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

test('the subnets shown in the animations and text are correct', () => {
  const range = (cidr) => { const r = hostRange(cidr); return [r.network, r.broadcast, r.first, r.last].map(short); };
  assert.deepEqual(range('192.168.10.77/26'), ['.64', '.127', '.65', '.126']);
  assert.deepEqual(range('192.168.10.77/27'), ['.64', '.95', '.65', '.94']);
  assert.deepEqual(range('172.16.5.200/26'), ['172.16.5.192', '172.16.5.255', '172.16.5.193', '172.16.5.254']);
  assert.deepEqual(splitSubnets('192.168.10.0/24', 26).map((s) => short(s.network)), ['.0', '.64', '.128', '.192']);
  assert.deepEqual([16, 20, 22, 24, 25, 26, 27, 28].map(totalAddresses), [65536, 4096, 1024, 256, 128, 64, 32, 16]);
  assert.deepEqual([24, 25, 26, 27].map(hostsPerSubnet), [254, 126, 62, 30]);
  assert.deepEqual([26, 28].map((n) => blockSize(n).size), [64, 16]);
  assert.deepEqual([blockSize(20), prefixToMask(20)], [{ size: 16, octet: 2 }, '255.255.240.0']);
  assert.equal(hostRange('10.0.48.0/20').broadcast, '10.0.63.255');
  assert.equal(sameSubnet('192.168.10.70', '192.168.10.90', 27).same, true);
  assert.deepEqual(sameSubnet('192.168.10.70', '192.168.10.100', 27), { same: false, netA: '192.168.10.64', netB: '192.168.10.96' });
});

test('the office plan drawn in 5.10 and the recap matches the planner', () => {
  const drawn = [...source.matchAll(/\['([A-Za-z ]+)', (\d+), (\d+), (\d+), (\d+), '\w+'\]/g)].map(([, name, need, prefix, from, size]) => [name, +need, `192.168.10.${from}/${prefix}`, +size]);
  assert.deepEqual(drawn, plan.allocations.map((a) => [a.name, a.requested, a.cidr, a.size]));
  assert.equal(plan.free, 12);
  const of = (name) => plan.allocations.find((a) => a.name === name).first;
  assert.deepEqual([of('Sales'), of('Servers')], ['192.168.10.129', '192.168.10.225']); // the two gateways in 5.13
});

test('summaries are exact when the lesson says so', () => {
  const nets = (...n) => n.map((x) => `192.168.${x}.0/24`);
  assert.deepEqual([summarize(nets(0, 1, 2, 3)).cidr, summarize(nets(0, 1, 2, 3)).exact], ['192.168.0.0/22', true]);
  assert.deepEqual([summarize(nets(1, 2, 3)).cidr, summarize(nets(1, 2, 3)).exact], ['192.168.0.0/22', false]);
  assert.deepEqual([summarize(nets(2, 3)).cidr, summarize(nets(2, 3)).exact], ['192.168.2.0/23', true]);
});

test('practice answers are correct and the planner stays on the recap', () => {
  const answers = {
    2: ['16', '8', '6'], 3: ['24', '255.255.255.192', '22'], 4: ['32', '16', '8'], 5: ['126', '14', '2'], 6: ['8', '16', '4'],
    7: ['192.168.10.64', '192.168.10.127', '192.168.10.128'], 8: ['192.168.10.65', '192.168.10.94', '192.168.10.190'],
    9: ['same', 'different', 'same'], 10: ['25', '26', '28'], 11: ['192.168.0.0/23', '192.168.0.0/22', '192.168.2.0/23'], 12: ['2', '1', '2'],
  };
  lesson.steps.forEach((step, i) => {
    assert.deepEqual(step.questions?.map((q) => q.answer), answers[i], step.title);
    assert.ok(!step.questions || step.questions.every((q) => q.working), step.title);
    assert.equal(step.planner, i === 13);
  });
});

test('Subnetting refers to the right section', () => {
  assert.equal(CHAPTERS.find((chapter) => chapter.id === 'devices').number, '06');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import lesson from '../src/lessons/https.js';
import { PROTOCOLS } from '../src/protocols.js';

const frames = step => [step, ...step.reveal];
test('HTTPS conforms to the sidebar and every staged link has visible endpoints', () => {
  assert.equal(lesson.steps.length, 9);
  assert.deepEqual(lesson.steps.slice(1).map(step => step.title), PROTOCOLS[1][6].map(([title]) => title));
  for (const step of lesson.steps) {
    for (const block of [...step.body,step.callout.text]) {
      const plain = block.replace(/<[^>]*>/g, '');
      assert.ok(plain.split(/\s+/).length <= 70);
      for (const sentence of plain.split(/(?<=[.!?])\s+/)) assert.ok(sentence.split(/\s+/).length <= 15, sentence);
    }
    let after = -1;
    for (const beat of frames(step)) {
      assert.ok((beat.after ?? 0) > after);
      after = beat.after ?? 0;
      assert.ok(beat.caption.split(/\s+/).length <= 20);
      assert.ok(beat.show.every(id => lesson.nodes[id]));
      assert.ok(beat.edges.every(({from,to}) => beat.show.includes(from) && beat.show.includes(to)));
      assert.ok(beat.flows.every(({path}) => path.every(id => beat.show.includes(id))));
    }
  }
});

test('HTTPS follows the full TLS handshake and protects application text from the observer', () => {
  const exchange = lesson.steps.slice(4,8).flatMap(frames);
  const messages = exchange.flatMap(beat => beat.panels[0].lines).join('\n');
  assert.match(messages, /ClientHello[\s\S]*SNI: example\.com[\s\S]*ServerHello[\s\S]*CertificateVerify[\s\S]*Server Finished[\s\S]*Client Finished[\s\S]*GET \/login/);
  assert.match(JSON.stringify(lesson), /:443/);
  const ips = JSON.stringify(lesson).match(/\b\d+\.\d+\.\d+\.\d+\b/g);
  assert.ok(ips.length && ips.every(ip=>ip==='203.0.113.10'||ip==='192.168.1.10'));
  for (const index of [0,2,4,7]) assert.ok(frames(lesson.steps[index]).some(beat => beat.show.includes('eve')));
  for (const beat of frames(lesson.steps[7])) {
    assert.doesNotMatch(beat.paper?.lines.join('\n') ?? '', /GET|Host:/);
  }
  const error = lesson.steps.at(-1).reveal.at(-1);
  assert.equal(error.metrics.result.tone, 'bad');
  assert.deepEqual(error.flows, []);
});

test('HTTPS covers the reference packet order and uses original prose', async (t) => {
  const { readFile } = await import('node:fs/promises');
  const reference = await readFile(new URL('../tmp/ref_outline_https.json', import.meta.url), 'utf8').catch(error => {
    if (error.code !== 'ENOENT') throw error;
    return null;
  });
  if (!reference) return t.skip('Reference outline is available only in local QA.');
  const { packets, steps } = JSON.parse(reference);
  const checkpoints = [
    [2, /^DNS query$/], [2, /^DNS reply$/], [3, /^SYN$/], [3, /^SYN-ACK$/], [3, /^ACK$/],
    [4, /^ClientHello$/], [5, /^ServerHello$/], [6, /^Client Finished$/],
    [7, /^Encrypted request$/], [7, /^Session tickets$/], [7, /^Encrypted response$/],
  ];
  assert.deepEqual(packets.map(row => Number(row.trim().split(/\s+/)[0])).filter(Boolean), checkpoints.map((_, index) => index + 1));
  const actual = lesson.steps.flatMap((step, index) => frames(step).map(beat => [index, beat]));
  let position = -1;
  for (const [step, label] of checkpoints) {
    position = actual.findIndex(([index, beat], offset) => offset > position && index === step && label.test(beat.label) && beat.flows.length > 0);
    assert.ok(position >= 0, String(label));
  }

  const sentences = value => value.toLowerCase().replace(/<[^>]*>/g, '').split(/(?<=[.!?])\s+|\n+/)
    .map(sentence => sentence.trim().replace(/[.!?]+$/, '')).filter(sentence => sentence.split(/\s+/).length >= 8);
  const source = new Set(sentences(steps.map(step => step.sequence).join('\n')));
  for (const step of lesson.steps) {
    const prose = [...step.body, step.callout.text, ...frames(step).map(beat => beat.caption)];
    for (const sentence of sentences(prose.join('\n'))) assert.ok(!source.has(sentence), sentence);
  }
});

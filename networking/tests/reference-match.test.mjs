import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';

const root = new URL('../tmp/reference/', import.meta.url);
const lessons = new URL('../src/lessons/', import.meta.url);
const normalize = value => value.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim();
const words = text => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
const count = text => text.trim().split(/\s+/).length;
const spans = text => words(text).flatMap((_, i, all) => i + 8 <= all.length ? [all.slice(i, i + 8).join(' ')] : []);

for (const file of await readdir(lessons)) {
  if (!file.endsWith('.js')) continue;
  const id = file.slice(0, -3);
  test(`${id} matches its local reference capture`, async t => {
    const raw = await readFile(new URL(id + '.json', root), 'utf8').catch(error => {
      if (error.code !== 'ENOENT') throw error;
      return null;
    });
    if (!raw) return t.skip('Run scripts/extract-reference.mjs to obtain the local outline.');
    const { default: lesson } = await import(new URL(file, lessons));
    const reference = JSON.parse(raw);
    const steps = lesson.steps.slice(1);
    const normalizePairs = rows => rows.map(row => row.map(normalize));
    assert.equal(lesson.title, reference.title);
    assert.equal(lesson.fullName, reference.fullName);
    assert.deepEqual(normalizePairs(lesson.overview.facts), normalizePairs(reference.facts));
    assert.deepEqual(steps.map(step => step.title.toUpperCase()), reference.steps.map(step => step.title));
    assert.deepEqual(steps.map(step => normalizePairs(step.details)), reference.steps.map(step => normalizePairs(step.details)));
    assert.deepEqual(lesson.capture.map(({ no, t, src, dst, proto, info, size }) =>
      [String(no), t, src, dst, proto, info, size]), reference.capture);
    assert.equal(lesson.footnote, reference.footnote);
    assert.deepEqual(lesson.sequence.map(host => lesson.hosts[host].name), reference.sequence);
    for (const { name, ip } of Object.values(lesson.hosts)) {
      assert.ok(reference.hosts.some(host => host.name === name && host.ip === ip), `${name} ${ip}`);
    }
    assert.deepEqual(lesson.capture.map(packet => packet.label.toUpperCase()), reference.packetLabels.map(label => label.toUpperCase()));
    for (const step of reference.steps) {
      if (!step.packetCard) continue;
      const [label, direction, ...fields] = step.packetCard;
      const packet = lesson.capture.find(item => item.label === label);
      assert.ok(packet, label);
      const name = ip => Object.values(lesson.hosts).find(host => host.ip === ip).name.toUpperCase();
      assert.equal(direction, `${name(packet.src)} → ${name(packet.dst)}`);
      assert.deepEqual(fields, [...packet.payload, `PACKET ${packet.no} OF ${lesson.capture.length} · ${packet.proto} · ${packet.size}`]);
    }
    assert.deepEqual(lesson.legend.map(({ label }) => label), reference.legend);
    const prose = JSON.parse(await readFile(new URL(id + '.prose.json', root), 'utf8'));
    const source = new Set(prose.flatMap(spans));
    const copy = [lesson.overview.intro, ...steps.map(step => step.body)];
    for (const [i, body] of copy.entries()) {
      const text = body.join(' ');
      const expected = i ? reference.steps[i - 1].proseWords : reference.introWords;
      assert.ok(Math.abs(count(text) - expected) <= expected * .4, text);
      for (const span of spans(text)) assert.ok(!source.has(span), span);
    }
  });
}

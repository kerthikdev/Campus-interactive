import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const data = new URL('../src/theory-data/', import.meta.url);
const read = (key) => JSON.parse(readFileSync(new URL(key + '.json', data), 'utf8'));

test('all 16 theory modules reconstruct complete source Markdown and have unique topic routes', () => {
  const { modules } = read('index');
  const parity = read('parity');
  const supplements = read('supplements');
  const search = read('search');
  const routes = new Set();
  assert.equal(modules.length, 16);
  for (const [i, module] of modules.entries()) {
    const original = read(module.id);
    const content = { ...original, pages: { ...original.pages, ...supplements[module.id] } };
    const report = parity[i];
    assert.deepEqual(report.source, report.output);
    assert.equal(module.number, i + 1);
    for (const [j, source] of content.sources.entries()) {
      const markdown = source.routes.map((route) => content.pages[route].markdown).join('\n');
      assert.equal(createHash('sha256').update(markdown).digest('hex'), report.hashes[j]);
      assert.equal(markdown.length, source.characters);
    }
    for (const part of [...module.parts, ...(module.supplementary ?? [])]) for (const topic of part.topics) {
      assert.ok(!routes.has(topic.route), topic.route);
      routes.add(topic.route);
      assert.ok(content.pages[topic.route]);
      const { html, markdown, headings } = content.pages[topic.route];
      assert.equal(new Set(headings.map(({ id }) => id)).size, headings.length, topic.route);
      assert.ok(markdown.length);
      assert.doesNotMatch(html, /<script\b|<[^>]*\son\w+=|\b(?:href|src)="javascript:/i);
    }
  }
  assert.deepEqual(new Set(search.map(({ route }) => route)), routes);
  assert.ok(search.some(({ body }) => body.includes('usermod -aG')));
});

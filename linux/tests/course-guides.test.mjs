import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { theoryRouteFor } from '../src/theory-map.js';
import { SECTIONS } from '../src/sections.js';
import { courseGuideSelection } from '../src/practice/course-guide-selection.js';

const read = name => JSON.parse(readFileSync(new URL('../src/theory-data/' + name + '.json', import.meta.url)));
const { modules } = read('index');
const foundations = read('foundations');

test('LearnHub guide selections cover Linux sections 1–15 in course order', () => {
  assert.deepEqual(Object.keys(courseGuideSelection), SECTIONS.slice(0, 15).map(([id]) => id));
  const routes = new Set();
  const index = new Map(modules.map(module => [module.id, module]));
  index.set('foundations', foundations);
  for (const [section, sources] of Object.entries(courseGuideSelection)) {
    for (const [source, ...requested] of sources) {
      const guide = index.get(source);
      assert.ok(guide, source);
      const { pages } = source === 'foundations' ? foundations : read(source);
      for (const id of requested) assert.ok(guide.parts.some(part => part.id === id), source + '/' + id);
      const parts = guide.parts.filter(part => !requested.length || requested.includes(part.id));
      assert.ok(parts.length > 0);
      for (const part of parts) for (const topic of part.topics) {
        const key = section + '/' + source + '/' + topic.route;
        assert.ok(!routes.has(key), key);
        routes.add(key);
        assert.ok(pages[topic.route]?.markdown.trim(), key);
        assert.ok(pages[topic.route]?.html.trim(), key);
      }
    }
  }
  assert.ok(routes.size > 300);
});

test('Topic 01 and Why Linux retain their original learning structure', () => {
  assert.deepEqual(foundations.parts.map(part => part.id),
    ['subtopic-1', 'subtopic-2', 'subtopic-3', 'subtopic-4', 'subtopic-5', 'subtopic-6', 'why-linux']);
  for (const part of foundations.parts.slice(0, 6)) {
    assert.match(foundations.pages[part.topics[0].route].markdown, /Learning objectives/);
    assert.match(foundations.pages[part.topics.at(-1).route].markdown, /Common mistakes[\s\S]+Knowledge check/);
  }
  const why = foundations.parts.at(-1);
  assert.ok(why.topics.length >= 13);
  assert.ok(why.topics.some(topic => foundations.pages[topic.route].html.includes('class="theory-table"')));
});

test('Read theory for Linux Basics and Commands leads to the integrated guide', () => {
  for (const section of ['basics', 'commands']) {
    assert.equal(theoryRouteFor(section, {}), '#/practice/theory/' + section);
  }
});

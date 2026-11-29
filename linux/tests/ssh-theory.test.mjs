import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { theoryRouteFor } from '../src/theory-map.js';

const data = JSON.parse(readFileSync(new URL('../src/theory-data/ssh.json', import.meta.url)));

test('SSH pilot preserves the introductory topics and publishes the masterclass', () => {
  assert.deepEqual(data.parts.map(part => part.id), ['ssh-overview', 'ssh-ssh', 'ssh-ssh-keys', 'ssh-masterclass']);
  const routes = data.parts.flatMap(part => part.topics.map(topic => topic.route));
  assert.equal(new Set(routes).size, routes.length);
  assert.deepEqual(Object.keys(data.pages), routes);
  data.parts.slice(0, 3).forEach((part, index) => {
    assert.equal(theoryRouteFor('ssh', {}, index), '#/practice/theory/' + part.topics[0].route);
    assert.ok(part.topics.length >= 4);
    assert.ok(data.pages[part.topics.at(-1).route].markdown.includes('Summary and review'));
  });
  for (const route of routes) {
    assert.ok(data.pages[route].markdown.trim());
    assert.ok(data.pages[route].headings.length);
  }
  assert.ok(Object.values(data.pages).some(page => page.html.includes('class="theory-table"')));
  assert.ok(Object.values(data.pages).some(page => page.html.includes('class="theory-alert theory-alert--warning"')));
});

test('all seven SSH lesson links resolve and all 18 masterclass chapters are present', () => {
  for (let step = 0; step < 7; step++) {
    const route = theoryRouteFor('ssh', {}, step).replace('#/practice/theory/', '');
    assert.ok(data.pages[route], route);
  }
  assert.equal(data.parts.at(-1).topics.length, 20);
  for (let chapter = 1; chapter <= 18; chapter++) {
    assert.ok(data.pages['ssh/masterclass/chapter-' + chapter]);
  }
});

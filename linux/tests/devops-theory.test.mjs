import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const data = new URL('../../dashboard/devops-theory/data/', import.meta.url);
const read = (name) => JSON.parse(readFileSync(new URL(name + '.json', data), 'utf8'));
const linux = JSON.parse(readFileSync(new URL('../src/theory-data/index.json', import.meta.url), 'utf8'));

test('DevOps Theory covers the roadmap in order with stable course routes', () => {
  const { courses } = read('index');
  assert.deepEqual(courses.map(({ id }) => id), [
    'linux', 'networking', 'git', 'shell-scripting', 'python', 'cicd', 'docker', 'docker-compose',
    'kubernetes', 'helm', 'aws', 'terraform', 'ansible', 'monitoring', 'logging-tracing',
    'security-secrets', 'performance-testing', 'gitops', 'service-mesh', 'sre-concepts',
  ]);
  assert.equal(courses[0].topics, linux.modules.reduce((sum, module) => sum + module.topics, 0));
  for (const course of courses.slice(1)) {
    const { modules, pages, search } = read(course.id);
    const topics = modules.flatMap((module) => module.parts.flatMap((part) => part.topics));
    const routes = topics.map(({ route }) => route);
    assert.equal(course.topics, topics.length);
    assert.equal(new Set(routes).size, routes.length);
    assert.deepEqual(Object.keys(pages), routes);
    assert.deepEqual(search.map(({ route }) => route), routes);
    for (const route of routes) {
      const page = pages[route];
      assert.equal(createHash('sha256').update(page.markdown).digest('hex'), page.sourceHash);
      assert.doesNotMatch(page.html, /<script\b|<[^>]*\son\w+=|\b(?:href|src)="javascript:/i);
    }
  }
});

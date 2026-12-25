import test from 'node:test';
import assert from 'node:assert/strict';
import http from '../src/lessons/http.js';
import { LESSONS } from '../src/course.js';
import { PROTOCOLS } from '../src/protocols.js';

test('HTTP uses one overview and five ordered lesson steps', () => {
  assert.equal(http.steps.length, 6);
  const titles = http.steps.slice(1).map(step => step.title);
  assert.deepEqual(titles, PROTOCOLS[0][6].map(([name]) => name));
  assert.deepEqual(http.learn.map(item => item.text), titles);
  // HTTP is a deep dive under "Ports and Protocols", not a sidebar section of its own.
  assert.ok(!LESSONS.some(lesson => lesson.id === 'http'));
});

test('HTTP assigns every packet to one step and shows both endpoints', () => {
  assert.deepEqual(http.steps.flatMap(step => step.packets), http.capture.map(({ no }) => no));
  for (const step of http.steps) {
    assert.ok(step.show.every(id => http.hosts[id]));
    for (const no of step.packets) {
      const { src, dst } = http.capture[no - 1];
      const visible = step.show.map(id => http.hosts[id].ip);
      assert.ok(visible.includes(src) && visible.includes(dst));
    }
  }
  assert.equal(http.hosts.resolver.real, true);
  assert.deepEqual(http.steps.slice(1).map(step => step.packets), [[], [1, 2], [3, 4, 5], [6, 7], []]);
});

import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { theoryRouteFor } from '../src/theory-map.js';

const { parts, pages } = JSON.parse(readFileSync(new URL('../src/theory-data/scheduling.json', import.meta.url)));

test('Job Scheduling publishes every masterclass chapter and resolves all lesson links', () => {
  const root = 'scheduling/masterclass/';
  assert.deepEqual(parts[0].topics.map(({ route }) => route), [
    root + 'overview', root + 'objectives',
    ...Array.from({ length: 17 }, (_, index) => root + 'chapter-' + (index + 1)),
  ]);
  for (const { route } of parts[0].topics) assert.ok(pages[route]?.html.trim(), route);
  for (let step = 0; step < 6; step++) {
    assert.ok(pages[theoryRouteFor('scheduling', {}, step).replace('#/practice/theory/', '')]);
  }
});

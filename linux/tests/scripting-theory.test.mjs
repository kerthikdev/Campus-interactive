import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { theoryRouteFor } from '../src/theory-map.js';

const { parts, pages } = JSON.parse(readFileSync(new URL('../src/theory-data/scripting.json', import.meta.url)));

test('the Shell Scripting masterclass contains every chapter and all lesson links resolve', () => {
  assert.deepEqual(parts[0].topics.map(({ route }) => route), [
    'scripting/masterclass/overview', 'scripting/masterclass/objectives',
    ...Array.from({ length: 22 }, (_, index) => 'scripting/masterclass/chapter-' + (index + 1)),
  ]);
  for (const { route } of parts[0].topics) {
    assert.ok(pages[route]?.markdown.trim(), route);
    assert.ok(pages[route]?.html.trim(), route);
  }
  for (let step = 0; step < 7; step++) {
    assert.ok(pages[theoryRouteFor('scripting', {}, step).replace('#/practice/theory/', '')]);
  }
});

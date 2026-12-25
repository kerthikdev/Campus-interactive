// Regression tests for the Learn-section QA fixes (December 2026).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SECTIONS, SECTION_LEVELS, sectionLevel } from '../src/sections.js';
import { optionOrder } from '../src/practice/option-order.js';

test('every Learn section has exactly one difficulty level', () => {
  const ids = SECTIONS.map(([id]) => id);
  const assigned = Object.values(SECTION_LEVELS).flat();
  assert.equal(new Set(assigned).size, assigned.length, 'a section is listed under two levels');
  assert.deepEqual([...assigned].sort(), [...ids].sort());
  for (const id of ['namespaces', 'cgroups', 'containers', 'kernel']) assert.equal(sectionLevel(id), 'Advanced', id);
  assert.equal(sectionLevel('basics'), 'Beginner');
});

test('previous-quiz option order is a stable permutation', () => {
  for (const id of ['q0', 'q1', 'q57']) {
    const order = optionOrder(id, 4);
    assert.deepEqual([...order].sort(), [0, 1, 2, 3], id);
    assert.deepEqual(optionOrder(id, 4), order, 'order must not change between renders');
  }
});

test('previous-quiz answers are no longer predictable by on-screen position', () => {
  // Same tuple shape as src/practice.js: [chapter, lesson, question, options, answer, why].
  const source = readFileSync(new URL('../src/practice.js', import.meta.url), 'utf8');
  const answers = [...source.matchAll(/\],\s*(\d+),\s*['"`]/g)].map(([, answer]) => Number(answer));
  assert.ok(answers.length > 40, 'parsed the legacy question bank');
  const positions = answers.map((answer, i) => optionOrder('q' + i, 4).indexOf(answer));
  const counts = [0, 1, 2, 3].map(position => positions.filter(p => p === position).length);
  // Stored keys put about 74% of answers on B; on screen no position may hold more than half.
  assert.ok(Math.max(...counts) <= answers.length / 2, 'displayed answer positions: ' + counts.join(','));
});

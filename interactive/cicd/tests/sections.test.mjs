// Compare the checked-in syllabus against its course definition.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ARCHIVED_SECTION, PARTS, SECTIONS } from '../src/sections.js';
import { OUTLINES } from '../src/outlines.js';
import { CHEATS } from '../src/cheats.js';
import track, { CICD_ARCHIVE, CICD_PARTS } from '../../../scripts/courses/devops-track.mjs';

test('26 unique topics across six ordered parts', () => {
  assert.equal(SECTIONS.length, 26);
  assert.deepEqual(PARTS.flatMap(([, ids]) => ids), SECTIONS.map(([id]) => id));
  assert.equal(new Set(SECTIONS.map(([id]) => id)).size, SECTIONS.length);
});
for (const [id, title, items] of SECTIONS) {
  test(`${title}: each sub-topic is one real step, overview and recap excluded`, () => {
    const steps = OUTLINES[id];
    assert.ok(steps, 'outline missing');
    assert.deepEqual(items.map(([, st]) => st), steps.slice(1, -1).map((_, i) => i + 1));
    assert.deepEqual(items.map(([l]) => l), steps.slice(1, -1).map(([s]) => s));
    assert.equal(steps.at(-1)[0], 'Recap');
  });
}
test('cheatsheets link to real topics', () => {
  for (const [, lesson] of CHEATS) assert.ok(OUTLINES[lesson], lesson);
});
test('the generated CI/CD outlines and cheats agree with the course definition', () => {
  const { topics, cheats } = track.find(({ slug }) => slug === 'cicd');
  assert.deepEqual(SECTIONS.map(([id, title]) => [id, title]), topics.map(([id, title]) => [id, title]));
  assert.deepEqual(Object.entries(OUTLINES), topics.map(([id, , steps]) => [id, steps]));
  assert.deepEqual(PARTS, CICD_PARTS);
  const [id, title, steps] = CICD_ARCHIVE;
  assert.deepEqual(ARCHIVED_SECTION, [id, title, steps.slice(1, -1).map(([label], i) => [label, i + 1])]);
  assert.deepEqual(CHEATS, cheats);
});

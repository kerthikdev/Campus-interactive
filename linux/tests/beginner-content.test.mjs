import assert from 'node:assert/strict';
import test from 'node:test';
import { SECTIONS } from '../src/sections.js';
import { PART_LESSONS } from '../src/parts/index.js';
import { BEGINNER_CONTENT, beginnerPart } from '../src/parts/beginner-data.js';

test('each Linux section, lesson and animated part has a complete beginner explanation', () => {
  assert.deepEqual(Object.keys(BEGINNER_CONTENT).sort(), SECTIONS.map(([id]) => id).sort());
  let lessons = 0, parts = 0;
  const contexts = new Set();
  const plainText = (value, context) => {
    assert.equal(typeof value, 'string', context);
    assert.ok(value.trim().length >= 12 && value.length <= 300, context);
    assert.doesNotMatch(value, /<\/?[A-Za-z][^>]*>|\b(?:TODO|TBD|placeholder)\b/i, context);
  };
  for (const [topic] of SECTIONS) {
    const guide = BEGINNER_CONTENT[topic], steps = PART_LESSONS[topic].steps;
    assert.equal(guide.length, steps.length, topic);
    for (const [i, step] of steps.entries()) {
      const entry = guide[i], context = topic + '/' + (i+1);
      plainText(entry.intro, context);
      assert.ok(!contexts.has(entry.intro), context + ' duplicate scenario');
      contexts.add(entry.intro);
      assert.equal(entry.parts.length, step.parts.length, context);
      lessons++;
      for (const [j, row] of entry.parts.entries()) {
        assert.equal(row.length, 2, context + ' part ' + (j+1));
        row.forEach((value, k) => plainText(value, context + '/' + (j+1) + ':' + k));
        assert.notEqual(row[0], row[1], context);
        assert.deepEqual(beginnerPart(topic,i,j), {intro:entry.intro,plain:row[0],notice:row[1]});
        parts++;
      }
    }
  }
  assert.equal(lessons,263);
  assert.equal(parts,683);
  assert.equal(beginnerPart('not-a-topic',0,0),null);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import foundations from '../src/lessons/ch01-foundations.js';
import { expandLesson } from '../src/lessons/_expanded.js';
import { PART_LESSONS, PART_SCENES, withParts } from '../src/parts/index.js';

const plain = (html) => html.replace(/<[^>]+>/g, '').replace(/&gt;/g, '>');

test('parts keep the steps of the lesson, so progress and links stay valid', () => {
  for (const id of Object.keys(PART_LESSONS)) {
    const before = expandLesson(id, foundations[id]), after = withParts(id, before);
    assert.equal(PART_LESSONS[id].steps.length, before.steps.length);
    assert.deepEqual(after.steps.map((step) => [step.short, step.subtopic]), before.steps.map((step) => [step.short, step.subtopic]));
  }
  const other = expandLesson('files', foundations.files);
  assert.equal(withParts('files', other), other);
});

for (const [id, lesson] of Object.entries(PART_LESSONS)) {
  const all = lesson.steps.flatMap((step) => step.parts);

  test(`${id}: every part has its own animation`, () => {
    assert.equal(new Set(all.map((part) => part.scene)).size, all.length);
    assert.deepEqual(all.map((part) => part.scene).sort(), Object.keys(PART_SCENES[id]).sort());
  });

  test(`${id}: the text is short and complete`, () => {
    for (const part of all) {
      assert.ok(part.label.length <= 19 && part.title && part.example && part.term.length, part.label);
      assert.ok(part.key.split(/\s+/).length <= 15, part.key);
      for (const text of [...part.body, part.example, part.key]) {
        for (const sentence of plain(text).split(/(?<=[.?!])\s/)) assert.ok(sentence.split(/\s+/).length <= 27, sentence);
      }
      for (const line of part.term) assert.ok(line.length <= 72, line);
    }
  });

  test(`${id}: every topic has questions, and every answer can be chosen`, () => {
    for (const { questions } of lesson.steps) {
      assert.ok(questions.length >= 2);
      for (const q of questions) assert.ok(q.why && q.options.includes(q.answer) && new Set(q.options).size === q.options.length, q.prompt);
    }
  });
}

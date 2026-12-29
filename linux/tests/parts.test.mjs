import assert from 'node:assert/strict';
import test from 'node:test';
import { readdirSync } from 'node:fs';
import { SECTIONS } from '../src/sections.js';
import { expandLesson } from '../src/lessons/_expanded.js';
import { PART_LESSONS, PART_SCENES, withParts } from '../src/parts/index.js';
import { EXTENDED_LABS } from '../src/parts/extended-topics.js';
import { terminalSteps as guidedCommands } from '../src/parts/terminal.js';

const chapterDir = new URL('../src/lessons/', import.meta.url);
const chapterNames = readdirSync(chapterDir).filter(name=>/^ch\d+-.+\.js$/.test(name));
const authored = Object.assign({},...(await Promise.all(chapterNames.map(name=>import(new URL(name,chapterDir))))).map(module=>module.default));
const plain = (html) => html.replace(/<[^>]+>/g, '').replace(/&gt;/g, '>');

test('parts keep the steps of the lesson, so progress and links stay valid', () => {
  for (const id of Object.keys(PART_LESSONS)) {
    const before = expandLesson(id, authored[id]), after = withParts(id, before);
    assert.equal(PART_LESSONS[id].steps.length, before.steps.length);
    assert.deepEqual(after.steps.map((step) => [step.short, step.subtopic]), before.steps.map((step) => [step.short, step.subtopic]));
  }
  const other = { steps: [] };
  assert.equal(withParts('unknown-topic', other), other);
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

for (const [id, count] of [['users', 33], ['groups', 36], ['permissions', 32], ['processes', 36], ['services', 33], ['packages', 30]]) {
  test(`${id}: each part has a distinct decision and feedback for each choice`, () => {
    const parts = PART_LESSONS[id].steps.flatMap(step => step.parts);
    assert.equal(parts.length, count);
    assert.equal(new Set(parts.map(part => part.practice.prompt)).size, parts.length);
    for (const { practice, scene } of parts) {
      assert.equal(practice.choices.length, 2, scene);
      assert.equal(practice.choices.filter(c => c.label === practice.answer).length, 1, scene);
      assert.ok(practice.choices.every(c => c.label && c.feedback), scene);
    }
  });
}

for (const id of ['services', 'packages']) {
  test(id + ': every diagram has a matching guided terminal', async () => {
    const { terminalSteps } = await import('../src/parts/terminal.js');
    for (const { parts } of PART_LESSONS[id].steps) {
      for (const { scene, visual, term } of parts) {
        const [type, a, b, c, flag] = visual;
        assert.ok(['state', 'route', 'list', 'tree', 'switch'].includes(type), scene);
        assert.ok(a && b && c, scene);
        if (flag) assert.ok(type === 'route' && flag === 'blocked', scene);
        if (type === 'list') for (const row of [a, b, c]) assert.match(row, /^[^|]+\|[^|]+$/, scene);
        const commands = terminalSteps(term).map(step => step.command);
        assert.ok(commands.length, scene);
        if (type === 'switch') {
          assert.match(b, /^[01]{2}$/);
          assert.match(c, /^[01]{2}$/);
          assert.ok(commands.includes('sudo systemctl ' + a + ' nginx'), scene);
        }
      }
    }
  });
}

// Keep every syllabus topic fully registered, without changing persisted progress routes.
test('all 32 syllabus topics have animated parts and every new section has a resettable lab', () => {
  const ids = SECTIONS.map(([id])=>id);
  assert.equal(ids.length,32);
  assert.deepEqual(Object.keys(PART_LESSONS).sort(),[...ids].sort());
  assert.deepEqual(Object.keys(PART_SCENES).sort(),[...ids].sort());
  assert.deepEqual(Object.keys(EXTENDED_LABS).sort(),ids.slice(9).sort());
  for (const id of ids.slice(9)) {
    for (const [i,step] of PART_LESSONS[id].steps.entries()) {
      assert.ok(step.parts.length>=2,id+' '+(i+1));
      assert.ok(step.parts.every(p=>guidedCommands(p.term).length>0),id+' '+(i+1));
      const lab=EXTENDED_LABS[id](i+1);
      const initial=lab.status();
      let result;
      for (const command of lab.commands) result=lab.run(command);
      assert.equal(result?.solved,true,id+' '+(i+1));
      assert.deepEqual(EXTENDED_LABS[id](i+1).status(),initial,id+' reset '+(i+1));
    }
  }
});

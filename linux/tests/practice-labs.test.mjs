import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SECTIONS } from '../src/sections.js';
import { gradeLab, openLab } from '../src/shell/checks.js';

const data = new URL('../src/practice-data/', import.meta.url);
const read = (name) => JSON.parse(readFileSync(new URL(name + '.json', data), 'utf8'));
const index = read('index');
const labs = new Map();

test('practice catalog uses Learn section order and resolves project stages', () => {
  assert.deepEqual(index.sections.map(({ id, title }) => [id, title]), SECTIONS.map(([id, title]) => [id, title]));
  assert.equal(index.projects.length, 12);
  for (const project of index.projects) {
    for (const stage of project.stages) assert.equal(labs.get(stage.id)?.section, stage.section);
  }
});

for (const section of index.sections) {
  const entries = read(section.id);
  assert.equal(section.count, entries.filter(({ mode }) => mode !== 'brief').length);
  for (const lab of entries) {
    assert.ok(!labs.has(lab.id), 'duplicate lab ID: ' + lab.id);
    labs.set(lab.id, lab);
    if (lab.mode === 'brief') continue;
    test(lab.id + ' · ' + lab.title, () => {
      const shell = openLab(lab);
      assert.equal(lab.checks.length, lab.goals.length);
      assert.equal(lab.hints.length, lab.goals.length);
      assert.ok(lab.solution.length);
      assert.ok(lab.goals.length);
      assert.ok(lab.learnLink.startsWith('#/' + lab.section + '/'));
      assert.deepEqual(gradeLab(lab, shell), lab.goals.map(() => false));
      shell.run('does-not-exist');
      assert.deepEqual(gradeLab(lab, shell), lab.goals.map(() => false));
      for (const command of lab.solution) shell.run(command);
      assert.deepEqual(gradeLab(lab, shell), lab.goals.map(() => true));
    });
  }
}

test('each source activity and requirement is visible as a checked goal or a course brief', () => {
  const work = [...labs.values()].filter(({ source }) => source === 'c1-task' || source === 'c1-assignment');
  assert.equal(work.filter(({ source }) => source === 'c1-task').length, 64);
  assert.equal(work.filter(({ source }) => source === 'c1-assignment').length, 48);
  for (const item of work) {
    assert.ok(item.requirements.length);
    assert.deepEqual(
      item.requirements.flatMap(({ text, checked }) => checked ? [text] : []), item.goals,
      item.id,
    );
    assert.deepEqual(
      item.requirements.flatMap(({ text, checked }) => checked ? [] : [text]), item.manual,
      item.id,
    );
  }
});

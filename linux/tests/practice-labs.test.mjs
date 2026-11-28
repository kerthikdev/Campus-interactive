import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SECTIONS } from '../src/sections.js';
import { expandLesson } from '../src/lessons/_expanded.js';
import { checkpointProgress, gradeLab, openLab } from '../src/shell/checks.js';
import foundations from '../src/lessons/ch01-foundations.js';
import accounts from '../src/lessons/ch02-users.js';
import processes from '../src/lessons/ch03-processes.js';
import storage from '../src/lessons/ch04-storage.js';

const data = new URL('../src/practice-data/', import.meta.url);
const read = (name) => JSON.parse(readFileSync(new URL(name + '.json', data), 'utf8'));
const index = read('index');
const labs = new Map();
const authored = { ...foundations, ...accounts, ...processes, ...storage };

test('practice catalog uses Learn section order and resolves project stages', () => {
  assert.deepEqual(index.sections.map(({ id, title }) => [id, title]), SECTIONS.filter(([id]) => id !== 'namespaces' && id !== 'cgroups').map(([id, title]) => [id, title]));
  assert.equal(index.projects.filter(({ kind }) => kind !== 'capstone').length, 12);
  for (const project of index.projects) {
    for (const stage of project.stages) assert.equal(labs.get(stage.id)?.section, stage.section);
  }
});

for (const section of index.sections) {
  const entries = read(section.id);
  assert.equal(section.count, entries.filter(({ mode }) => mode !== 'brief').length);
  if (authored[section.id]) {
    const routes = new Set(expandLesson(section.id, authored[section.id]).steps.map((step, i) => '#/' + section.id + '/' + (i + 1)));
    test(section.id + ' lab data matches the lesson and catalog schema', () => {
      for (const lab of entries) {
        assert.equal(lab.section, section.id);
        assert.ok(routes.has(lab.learnLink), lab.id + ': ' + lab.learnLink);
        for (const key of ['id', 'section', 'title', 'level', 'scenario', 'learnLink']) assert.equal(typeof lab[key], 'string');
        if (lab.mode === 'brief') continue;
        assert.ok(lab.steps.every(({ goal, exitCode, output }) => Number.isInteger(goal) && goal >= 0 &&
          goal < lab.goals.length && Number.isInteger(exitCode) && typeof output === 'string'), lab.id);
        assert.ok(lab.hints.every((levels) => levels.length >= 3 && levels.every((level) => level.trim())), lab.id);
        assert.equal(typeof lab.fixtures, 'object');
        assert.ok(Array.isArray(lab.verify), lab.id);
        if (lab.kind) assert.ok(lab.commonMistake?.command && lab.whyItWorks && !/run the example and check|use the echo example/i.test(lab.scenario));
      }
      for (const [kind, value] of Object.entries(section.kinds ?? {})) {
        assert.equal(entries.filter((lab) => lab.kind === kind).length, value, section.id + ':' + kind);
      }
      for (const [source, value] of Object.entries(section.counts)) {
        assert.equal(entries.filter((lab) => lab.mode !== 'brief' && lab.source === source).length, value, section.id + ':' + source);
      }
    });
  }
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
      const wrong = openLab(lab);
      wrong.run('does-not-exist');
      assert.deepEqual(gradeLab(lab, wrong), lab.goals.map(() => false));
      let milestones = [];
      for (const command of lab.solution) {
        shell.run(command);
        if (lab.kind === 'capstone') milestones = checkpointProgress(lab, shell, milestones);
      }
      assert.deepEqual(lab.kind === 'capstone' ? milestones : gradeLab(lab, shell), lab.goals.map(() => true));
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

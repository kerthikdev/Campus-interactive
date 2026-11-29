import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SECTIONS as COURSE_SECTIONS } from '../src/sections.js';
import { validatePracticeData } from '../../shared/practice/validate.mjs';
import { coursePracticeData, labAddress } from '../../shared/practice/model.js';
import { createShell } from '../src/shell/engine.js';

const read = (name) => JSON.parse(readFileSync(new URL('../src/practice/' + name + '.json', import.meta.url), 'utf8'));
const data = Object.fromEntries(['theory', 'labs', 'projects', 'quiz'].map((name) => [name, read(name)]));
const SECTIONS = COURSE_SECTIONS.filter(([id]) => id !== 'namespaces' && id !== 'cgroups');


test('Linux Practice JSON follows the schema and covers the syllabus', () => {
  validatePracticeData(data, SECTIONS);
  assert.deepEqual(data.theory.map(({ id }) => id), SECTIONS.map(([id]) => id));
  assert.equal(data.quiz.length, SECTIONS.length);
  assert.ok(data.projects.length >= 6);
});

test('Linux legacy lab entries keep their IDs and canonical bookmarks', () => {
  const legacy = read('legacy-labs');
  const ids = new Set([...legacy, ...data.labs].map(({ id }) => id));
  assert.equal(ids.size, legacy.length + data.labs.length);
  for (const [topic] of SECTIONS) {
    const original = JSON.parse(readFileSync(new URL('../src/practice-data/' + topic + '.json', import.meta.url), 'utf8'));
    assert.deepEqual(legacy.filter((item) => item.topic === topic).map((item) => item.id), original.map((item) => item.id));
    assert.ok([...data.labs, ...legacy.filter(({ brief }) => !brief)].some((lab) => lab.topic === topic));
  }
  assert.equal(labAddress('c1-lab-groups', { topic: 'groups', goal: 2 }), '#/practice/lab/c1-lab-groups?topic=groups&goal=2');
});

test('the text processing lab runs in the Linux simulator and verifies the sample tally', () => {
  const shell = createShell();
  const lab = data.labs.find(({ simulated }) => simulated);
  for (const step of lab.steps) {
    const result = shell.run(step.cmd);
    assert.equal(result.code, 0, step.cmd);
    assert.equal(result.out, step.expect);
  }
  assert.equal(shell.run(lab.checks[0]).out, '3');
});

test('courses without Practice content have four empty datasets', () => {
  const empty = coursePracticeData({});
  assert.deepEqual(empty, { theory: [], labs: [], projects: [], quiz: [] });
  validatePracticeData(empty, []);
});

test('every Linux section has a long-form Theory summary', () => {
  const summaries = read('theory-summaries');
  assert.deepEqual(Object.keys(summaries), COURSE_SECTIONS.map(([id]) => id));
  for (const [id, paragraphs] of Object.entries(summaries)) {
    assert.equal(paragraphs.length, 3, id);
    assert.ok(paragraphs.join(' ').split(/\s+/).length >= 75, id);
  }
});

test('reviewed Linux questions keep IDs and answer indices and use balanced option lengths', async () => {
  const { reviewQuizBanks } = await import('../src/practice/quiz-review.js');
  const { isolationQuiz } = await import('../src/practice/isolation-quiz.js');
  const original = data.quiz.flatMap(bank => bank.questions);
  const reviewed = reviewQuizBanks(data.quiz).flatMap(bank => bank.questions);
  assert.deepEqual(reviewed.map(({ id, answer }) => [id, answer]), original.map(({ id, answer }) => [id, answer]));
  assert.ok(reviewed.every(question => new Set(question.options).size === question.options.length));
  assert.ok(reviewed.every(question => !Number.isInteger(question.answer) ||
    question.options[question.answer].length <= Math.max(...question.options.filter((_, index) => index !== question.answer).map(option => option.length))));
  assert.deepEqual(isolationQuiz.map(bank => bank.topic), ['namespaces', 'cgroups']);
  for (const bank of isolationQuiz) {
    assert.deepEqual([...new Set(bank.questions.map(question => question.level))], ['basics', 'core', 'advanced']);
  }
});

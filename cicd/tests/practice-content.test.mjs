import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ARCHIVED_SECTION, SECTIONS } from '../src/sections.js';
import { validatePracticeData } from '../../shared/practice/validate.mjs';

const read = (name) => JSON.parse(readFileSync(new URL('../src/practice/' + name + '.json', import.meta.url), 'utf8'));
const data = Object.fromEntries(['theory', 'labs', 'projects', 'quiz'].map((name) => [name, read(name)]));

// Practice keeps the published ten-topic edition while Learn adds its new syllabus.
const practiceIds = [
  'concepts', 'pipelines', 'jenkins', 'github-actions', 'gitlab-ci', 'quality-gates',
  'containers-ci', 'artifacts', 'pipeline-security', 'deployment-strategies',
];
const practiceSyllabus = practiceIds.map((id) => [...SECTIONS, ARCHIVED_SECTION].find(([topic]) => topic === id));

test('CI/CD Practice JSON matches all ten topics and has two labs for every topic', () => {
  validatePracticeData(data, practiceSyllabus);
  assert.deepEqual(data.theory.map(({ id }) => id), practiceIds);
  assert.equal(data.theory.reduce((total, module) => total + module.topics.length, 0), 64);
  assert.equal(data.quiz.length, practiceSyllabus.length);
  assert.equal(data.projects.length, 6);
  for (const [topic] of practiceSyllabus) assert.ok(data.labs.filter((lab) => lab.topic === topic).length >= 2);
});

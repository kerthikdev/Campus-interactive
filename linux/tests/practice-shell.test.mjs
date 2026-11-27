import test from 'node:test';
import assert from 'node:assert/strict';
import { practiceRoute, practiceHome, practiceProgress, selectQuestions, scoreQuiz, gradeQuestion } from '../../shared/practice/model.js';
import { questionMarkup } from '../../shared/practice/quiz.js';

test('Practice routes resolve canonical links and keep Linux bookmarks readable', () => {
  const options = { legacyTopics: new Set(['files']) };
  assert.equal(practiceRoute('#/commands/1', options), null);
  for (const hash of ['#/practice', '#/practice/theory', '#/practice/unknown/thing']) {
    assert.equal(practiceRoute(hash, options).section, 'theory');
  }
  for (const section of ['lab', 'projects', 'quiz']) {
    assert.equal(practiceRoute('#/practice/' + section, options).section, section);
    assert.equal(practiceRoute('#/practice/' + section + '/example', options).parts[0], 'example');
  }
  const route = practiceRoute('#/practice/files/create?step=2&goal=1', options);
  assert.equal(route.section, 'lab');
  assert.deepEqual(route.parts, ['create']);
  assert.equal(route.query.get('topic'), 'files');
  assert.equal(route.query.get('step'), '2');
  assert.equal(route.query.get('goal'), '1');
});

test('shared progress preserves legacy Linux records, including previously answered quizzes', () => {
  const records = new Map([
    ['lab-progress', { legacy: { completed: true, goals: [true] } }],
    ['theory-read', ['m01/overview/s1']], ['quiz', { q0: 2 }],
  ]);
  const store = { get: (key, fallback) => records.has(key) ? records.get(key) : fallback,
    set: (key, value) => records.set(key, value) };
  const progress = practiceProgress(store);
  progress.completeLab('new', 'files');
  progress.setProject('capstone', 'done');
  progress.saveQuiz('files', { correct: 6, total: 8 });
  progress.saveQuiz('files', { correct: 4, total: 8 });
  progress.markRead('files/s1');
  store.set('practice-section', 'projects');
  assert.equal(practiceHome(store), '#/practice/projects');
  const reopened = practiceProgress(store);
  assert.equal(reopened.labs().legacy.goals[0], true);
  assert.equal(reopened.quiz().files.correct, 6);
  assert.deepEqual(reopened.summary(), { labsDone: 2, projectsDone: 1, quizzesPassed: 1, theoryRead: 2 });
  assert.deepEqual(records.get('quiz'), { q0: 2 });
});

test('quiz scores require 70% and wrong-only retry preserves prior correct answers', () => {
  const questions = Array.from({ length: 10 }, (_, i) => ({ id: 'q' + i, answer: i % 2 ? [0, 2] : 1 }));
  const original = selectQuestions([{ questions }]);
  assert.deepEqual(new Set(original), new Set(questions));
  assert.equal(gradeQuestion(questions[1], [2, 0]), true);
  assert.equal(gradeQuestion(questions[1], [2]), false);
  const results = new Map(questions.map(({ id }, i) => [id, i < 6]));
  assert.equal(scoreQuiz(original, results).passed, false);
  const retry = original.filter(({ id }) => !results.get(id));
  assert.equal(retry.length, 4);
  results.set(retry[0].id, true);
  assert.deepEqual(scoreQuiz(original, results), { correct: 7, total: 10, percent: 70, passed: true });
});

test('unsubmitted markup gives no correct option or explanation away', () => {
  const form = questionMarkup({ type: 'multi-select', q: 'Pick two', options: ['A', 'B', 'C'], answer: [0, 2], why: 'Private explanation' }, [2, 0, 1]);
  assert.match(form, /type="checkbox"/);
  assert.doesNotMatch(form, /Private explanation|data-answer|is-correct|checked/);
  assert.match(form, /value="0"[^>]*>.*C/s);
});

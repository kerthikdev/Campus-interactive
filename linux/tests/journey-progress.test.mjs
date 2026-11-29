import test from 'node:test';
import assert from 'node:assert/strict';
import { sectionJourney, activityLabel } from '../src/practice/journey-progress.js';

function journey(values = {}, reached = -1, available = true) {
  const lesson = { id: 'basics', title: 'Linux Basics', steps: Array.from({ length: 8 }, () => ({ title: 'Step' })) };
  const data = {
    theory: [{ id: 'basics', topics: [{ id: 'overview' }], guidedLab: 'a' }],
    labs: [
      { topic: 'basics', id: 'a', title: 'Inventory', step: 1 },
      { topic: 'basics', id: 'b', title: 'inventory', step: 1 },
      { topic: 'basics', id: 'c', title: 'Inventory', step: 2 },
      { topic: 'basics', id: 'brief', title: 'Brief', brief: true },
    ],
    quiz: [{ topic: 'basics', questions: Array.from({ length: 8 }) }],
    projects: available ? [{ id: 'project', sections: ['basics'], requirements: ['First', 'Second'] }] : [],
  };
  return sectionJourney(lesson, {
    store: { get: (key, fallback) => values[key] ?? fallback }, data, legacy: { labs: [] },
    learnProgress: { reached: () => reached }, labDetails: new Map([['basics', []]]),
    guides: { partsFor: () => [{ topics: [{ route: 'basics/guide/one' }, { route: 'basics/guide/two' }] }] },
  });
}
const statuses = section => section.activities.map(item => item.status);

test('journey labels preserve mode keys and account for unavailable activities', () => {
  assert.deepEqual(journey().activities.map(item => activityLabel(item.title)), ['Lesson', 'Theory', 'Labs', 'Quiz', 'Project']);
  assert.deepEqual(statuses(journey()), Array(5).fill('Not started'));
  const missing = journey({}, -1, false);
  assert.equal(missing.available, 4);
  assert.equal(missing.done, 0);
  assert.equal(statuses(missing).at(-1), 'Not available');
});

test('journey uses exact resume position, displayed routes, merged labs, attempt and checked milestones', () => {
  const state = journey({
    'learn-position:basics': 2,
    'theory-read': ['basics/guide/one', 'basics/retired', 'basics/guide/one'],
    'lab-progress': { b: { completed: true }, brief: { completed: true } },
    'quiz-attempt:basics': { cursor: 3, queue: Array.from({ length: 8 }) },
    'project-checks': { project: [0, 0, 999] },
  }, 5);
  assert.deepEqual(statuses(state), ['Step 3 of 8', '1 of 3 pages', '1 of 2 labs', 'Question 4 of 8', '1 of 2 milestones']);
  assert.equal(state.done, 0);
  assert.match(state.activities[2].href, /\/c\?/);
});

test('journey distinguishes opening a lab and failing a quiz', () => {
  const state = journey({ 'journey-lab:basics': 'a', 'quiz-best': { basics: { correct: 4, total: 8 } } });
  assert.equal(statuses(state)[2], 'Started');
  assert.equal(statuses(state)[3], 'Retry · Best 50%');
  assert.equal(journey({ 'quiz-best': { basics: { correct: 139, total: 200 } } }).activities[3].done, false);
});

test('journey completes only on last lesson step, all pages and merged labs, passing quiz and project completion', () => {
  const state = journey({
    'theory-read': ['basics/overview', 'basics/guide/one', 'basics/guide/two'],
    'lab-progress': { a: { completed: true }, c: { completed: true } },
    'quiz-best': { basics: { correct: 6, total: 8 } },
    'project-checks': { project: [0, 1] },
  }, 7);
  assert.deepEqual(statuses(state), ['✓ Completed', '✓ Completed', '✓ Completed', '✓ Passed · 75%', '✓ Completed']);
  assert.equal(state.done, 5);
  assert.equal(journey({ 'project-progress': { project: 'done' } }).activities.at(-1).status, '✓ Completed');
  assert.equal(journey({ 'quiz-best': { basics: { correct: 7, total: 10 } } }).activities[3].done, true);
});

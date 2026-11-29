import test from 'node:test';
import assert from 'node:assert/strict';
import { activeStudyTime, readStudy, studyStatus } from '../src/theory-study.js';

test('study labels respect time, completion, old read and persisted milestones', () => {
  assert.equal(studyStatus({ ms: 9999 }, 1, false), 'New');
  assert.equal(studyStatus({ ms: 10000 }, 1, false), 'Quick look');
  assert.equal(studyStatus({ ms: 30000 }, 1, false), 'Quick look');
  assert.equal(studyStatus({ ms: 30000, end: true }, 1, false), 'Studied');
  assert.equal(studyStatus({ ms: 19999, end: true }, 0, false), 'Quick look');
  assert.equal(studyStatus({ ms: 300000, end: true }, 90, false), 'Studied');
  assert.equal(studyStatus({ studied: true }, 90, false), 'Studied');
  assert.equal(studyStatus(null, 1, true), 'Read');
});

test('active-time sampling stops for hidden or idle intervals', () => {
  assert.equal(activeStudyTime(1000, 3000, 0, false), 0);
  assert.equal(activeStudyTime(59000, 61000, 0, true), 1000);
  assert.equal(activeStudyTime(61000, 63000, 0, true), 0);
  assert.equal(activeStudyTime(1000, 3000, 2000, true), 2000);
});

test('malformed study storage is safely ignored', () => {
  assert.deepEqual(readStudy({ get: () => ['broken'] }), {});
  assert.equal(studyStatus({ ms: 'broken', end: true }, 1, false), 'New');
});

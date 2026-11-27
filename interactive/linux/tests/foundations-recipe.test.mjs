import test from 'node:test';
import foundations from '../src/lessons/ch01-foundations.js';
import { validateFoundationLesson } from '../scripts/validate-foundations.mjs';

for (const [id, lesson] of Object.entries(foundations)) {
  test(`${id} follows the lesson recipe`, () => validateFoundationLesson(id, lesson));
}

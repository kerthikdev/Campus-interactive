import * as SD from '../../system-design/src/course.js';
import * as LX from '../../linux/src/course.js';
import * as NW from '../../networking/src/course.js';
import { GENERATED } from '../src/courses.generated.js';

const courses = [
  { id: 'sd', prefix: 'sd:', data: SD },
  { id: 'lx', prefix: 'lx:', data: LX },
  { id: 'nw', prefix: 'nw:', data: NW },
  ...GENERATED.map(({ id, prefix, data }) => ({ id, prefix, data })),
];

function readProgress(prefix) {
  try {
    const value = JSON.parse(localStorage.getItem(`${prefix}progress`) || '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch { return {}; }
}

/** Uses the same lesson-step completion rule as the course dashboard. */
export function courseProgressSnapshot(id) {
  const course = courses.find((entry) => entry.id === id);
  if (!course) return { done: 0, total: 0, complete: false };
  const progress = readProgress(course.prefix);
  const lessons = course.data.LESSONS || [];
  const done = lessons.filter((lesson) => (progress[lesson.id] ?? -1) >= lesson.steps.length - 1).length;
  return { done, total: lessons.length, complete: lessons.length > 0 && done === lessons.length };
}

export function completedCourseIds(ids) {
  return ids.filter((id) => courseProgressSnapshot(id).complete);
}

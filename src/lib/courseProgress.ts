import type { Course } from '../types';
import { getUserEnrolled, saveUserEnrolled, getUserEnrolledCourseIds, saveUserEnrolledCourseIds } from './userProgress';
export function courseProgress(course: Course, completed: Set<string>) {
  const lessons = course.modules.flatMap(module => module.lessons);
  const done = lessons.filter(lesson => completed.has(lesson.id)).length;
  return { completed: done, total: lessons.length, percentage: lessons.length ? Math.round(done / lessons.length * 100) : 0 };
}
const enrollmentKey = (userId: string, courseId: string) => `orivian_course_enrolled_${userId}_${courseId}`;
export function isCourseEnrolled(userId: string, courseId: string) {
  if(getUserEnrolledCourseIds(userId).includes(courseId))return true;
  if (courseId === 'c1') return getUserEnrolled(userId);
  try { return localStorage.getItem(enrollmentKey(userId, courseId)) === 'true'; }
  catch { return false; }
}
export function enrollInCourse(userId: string, courseId: string) {
  saveUserEnrolledCourseIds(userId,[...getUserEnrolledCourseIds(userId),courseId]);
  if (courseId === 'c1') { saveUserEnrolled(userId, true); return; }
  localStorage.setItem(enrollmentKey(userId, courseId), 'true');
}

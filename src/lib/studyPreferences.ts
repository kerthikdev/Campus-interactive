const key = (kind: string, userId: string) => `oriviancampus_${kind}_${userId}`;
export const DEFAULT_STUDY_GOAL = 180;
export function isValidStudyGoal(minutes: number) {
  return Number.isInteger(minutes) && minutes >= 15 && minutes <= 480 && minutes % 15 === 0;
}
export function getStudyGoal(userId: string): number {
  try {
    const value = Number(localStorage.getItem(key('study_goal', userId)));
    return isValidStudyGoal(value) ? value : DEFAULT_STUDY_GOAL;
  } catch { return DEFAULT_STUDY_GOAL; }
}
export function saveStudyGoal(userId: string, minutes: number) {
  if (!isValidStudyGoal(minutes)) throw new RangeError('Choose a goal from 15 to 480 minutes, in 15-minute steps.');
  localStorage.setItem(key('study_goal', userId), String(minutes));
}
export function getSavedCourseIds(userId: string): Set<string> {
  try {
    const values: unknown = JSON.parse(localStorage.getItem(key('saved_courses', userId)) || '[]');
    return new Set(Array.isArray(values) ? values.filter((id): id is string => typeof id === 'string') : []);
  } catch { return new Set(); }
}
export function saveCourseForLater(userId: string, courseId: string, saved: boolean): Set<string> {
  const ids = getSavedCourseIds(userId);
  saved ? ids.add(courseId) : ids.delete(courseId);
  localStorage.setItem(key('saved_courses', userId), JSON.stringify([...ids]));
  return ids;
}

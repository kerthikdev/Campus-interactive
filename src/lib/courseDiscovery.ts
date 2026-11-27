import type { Course } from '../types';
export function filterCourses(courses: Course[], options: { query?: string; category?: string; level?: string; enrolledOnly?: boolean; enrolledIds?: Set<string>; publishedOnly?: boolean } = {}) {
  const words = (options.query || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  return courses.filter(course => {
    const text = [course.title, course.description, course.category, ...course.tags].join(' ').toLowerCase();
    return (!options.publishedOnly || course.isPublished) &&
      (!options.category || course.category === options.category) &&
      (!options.level || course.level === options.level) &&
      (!options.enrolledOnly || options.enrolledIds?.has(course.id)) &&
      words.every(word => text.includes(word));
  });
}

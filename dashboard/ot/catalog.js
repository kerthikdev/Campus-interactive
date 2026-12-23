// Dashboard catalog for the OT program: each OT course in the shape the dashboard expects
// ({ LESSONS, CHAPTERS, lessonById }). A section is one "lesson" whose steps are its
// sub-sections, so the cards read "N sections · M steps" just like Networking.
import { SECTIONS, OT_COURSES } from './sections.js';

const TINTS = [
  ['#7fc278', 'var(--cache-1)'], ['#2f86ce', 'var(--server-1)'], ['#e8834d', 'var(--lb-1)'],
  ['#d5b07a', 'var(--dns-1)'], ['#7c63d0', 'var(--db-1)'], ['#2f9e8f', 'var(--cdn-1)'],
];

const byId = new Map(SECTIONS.map((row) => [row[0], row]));

export const OT_CATALOG = OT_COURSES.map((course, ci) => {
  const LESSONS = course.sections.map((sid) => {
    const [id, title, tagline, group, label, , topics] = byId.get(sid);
    return { id, title, tagline, group, label, outline: true, steps: topics.map(([t, d]) => ({ title: t, body: d })) };
  });
  const CHAPTERS = LESSONS.map((l, i) => ({ number: i + 1, title: l.title, color: TINTS[ci % TINTS.length][0], items: l.steps, lessonObjs: [l] }));
  const [accent, tint] = TINTS[ci % TINTS.length];
  return {
    id: `ot-${course.key}`, group: 'ot', prefix: `ot-${course.key}:`, path: './ot/',
    name: course.name, icon: course.icon, accent, tint, blurb: course.blurb, unit: 'sections',
    extras: [course.level],
    data: { LESSONS, CHAPTERS, lessonById: (id) => LESSONS.find((l) => l.id === id) },
  };
});

// The OT syllabus as used by the OT pages, derived from sections.js (the single source of truth).
// Lessons in course.js attach to a sub-section by id: `${sectionId}-${n}` (e.g. ot-plc-3).
import { SECTIONS, SECTION_GROUPS } from './sections.js';

const BLURBS = {
  basics: 'From zero to understanding how a plant is controlled, networked and secured.',
  intermediate: 'The day-to-day skills of an OT security analyst.',
  advanced: 'Attack techniques, detection, response, assessment and the path to the job.',
};

export const LEVELS = SECTION_GROUPS.map(([id, title]) => ({ id, title, blurb: BLURBS[id] }));

export const DOMAINS = SECTIONS.map(([id, title, tagline, group, label, cast, topics]) => ({
  id, title, goal: tagline, label, cast,
  level: SECTION_GROUPS.find(([g]) => g === group)[1],
  topics: topics.map(([topicTitle, summary], i) => ({ id: `${id}-${i + 1}`, title: topicTitle, summary, subtopics: [] })),
}));

export const TOPICS = DOMAINS.flatMap((domain, di) => domain.topics.map((topic, ti) => ({ ...topic, domain, di, ti })));

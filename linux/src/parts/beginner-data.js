// Beginner-first companion notes, indexed by section and its existing lesson/part order.
// Keep the original authored explanation, transcripts, quizzes and virtual lab logic unchanged.
import foundations from './beginner-foundations.js';
import access from './beginner-access.js';
import operations from './beginner-operations.js';
import infra from './beginner-infra.js';
import admin from './beginner-admin.js';
import devops from './beginner-devops.js';
const CONTENT = {...foundations,...access,...operations,...infra,...admin,...devops};

export function beginnerPart(topic, lessonIndex, partIndex) {
  const lesson = CONTENT[topic]?.[lessonIndex];
  const entry = lesson?.parts[partIndex];
  return entry ? {intro:lesson.intro,plain:entry[0],notice:entry[1]} : null;
}

export { CONTENT as BEGINNER_CONTENT };

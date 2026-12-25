// Lessons whose topics are split into parts. Each part has its own explanation and animation.
// Everything else in the course keeps the classic step view.
import basics from './basics.js';
import { SCENES as basicsScenes } from './basics-scenes.js';
import commands from './commands.js';
import { SCENES as commandsScenes } from './commands-scenes.js';

export const PART_LESSONS = { basics, commands };
export const PART_SCENES = { basics: basicsScenes, commands: commandsScenes };

/** Put the parts on the steps of an expanded lesson. Step count and order never change. */
export function withParts(id, lesson) {
  const extra = PART_LESSONS[id];
  if (!extra) return lesson;
  return {
    ...lesson, subtitle: extra.subtitle, minutes: extra.minutes, learn: extra.learn,
    steps: lesson.steps.map((step, i) => {
      const { parts, title, questions } = extra.steps[i];
      return { ...step, title: title ?? step.title, parts, questions, body: parts.flatMap((part) => part.body) };
    }),
  };
}

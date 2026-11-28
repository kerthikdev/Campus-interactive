import { adminLesson } from './_admin-stage.js';
import { basicsBand } from './ch01-foundations.js';

export const object = (id, kind, label, x, y, description, shape, sub) =>
  [id, kind, label, sub, x, y, shape, description];

export const boundary = (id, label, columns, tone = 'user') =>
  basicsBand(id, label, tone, columns, [-2.8, 4.0]);

export function isolationLesson(id, subtitle, steps) {
  const lesson = adminLesson(id, subtitle, steps.map(({ body, takeaway, objects, beats, zones }) =>
    [body, takeaway, objects, beats.map(([label, caption, path, cargo, command, options = {}]) =>
      [label, caption, options.status ?? label, options.show ?? path, path.includes(' ') ? path : null,
        cargo, command, options.kind, options.selected, options.badge, { zones, ...options.scene }, options.output])]));
  return { ...lesson, steps: lesson.steps.map((step, index) => ({
    ...step, ...(steps[index].theory && { theory: steps[index].theory }),
  })) };
}

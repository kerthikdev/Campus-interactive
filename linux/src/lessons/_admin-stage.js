import { operationsLesson } from './_operations-lesson.js';
import { stageObject, stageBeat } from './_shared-stage.js';

export function adminLesson(id, subtitle, steps) {
  return operationsLesson(id, subtitle, steps.map(([body, takeaway, objects, beats]) => {
    const nodes = Object.fromEntries(objects.map(([key, kind, label, sub, x, y, shape, description, fill]) =>
      [key, { ...stageObject(kind, label, x, y, sub, shape, description), fill }]));
    return {
      body, takeaway, nodes,
      beats: beats.map(([label, caption, status, visible, path, cargo, command, kind, selected, badge, cues, output]) =>
        [label, caption, status, stageBeat(visible, path ? [[path, cargo, kind]] : [],
          { selected, ...cues, ...(badge && { badges: { [selected]: { text: badge, tone: kind === 'fail' ? 'bad' : 'plain' } } }) }), command, output]),
    };
  }));
}

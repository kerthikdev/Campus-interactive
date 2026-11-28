import { OUTLINES } from '../outlines.js';
import { term } from './_kit.js';
import { stageStep } from './_shared-stage.js';

export function operationsLesson(id, subtitle, entries) {
  const outline = OUTLINES[id];
  return {
    subtitle, minutes: entries.length * 2, level: 'Beginner', diagram: 'landscape', gridFade: true, nodes: {},
    legend: [{ kind: 'request', label: 'request / data' }, { kind: 'response', label: 'result' }, { kind: 'fail', label: 'skipped / blocked' }],
    metrics: [{ id: 'action', label: 'Beat', icon: 'layers' }, { id: 'status', label: 'Status', icon: 'check' }],
    learn: outline.slice(1, -1).map(([, text], i) => ({ text, at: i + 1 })),
    steps: entries.map(({ body, takeaway, nodes, beats }, index) => {
      const [short, title, summary] = outline[index];
      const commandGuide = {};
      const frames = beats.map(([label, caption, status, scene, command, output], phase) => {
        if (command) commandGuide[command] = caption;
        return {
          phase, caption, metrics: { action: label, status },
          panels: [term(command ? [...command.split('\n').map(line => '$ ' + line), ...(output ? ['# Example output', ...output.split('\n')] : [])] : [])],
        };
      });
      return stageStep({
        short, title, body: [summary, body], commandGuide,
        callout: { type: 'key', text: takeaway },
        tag: index === 0 ? 'setup' : index === entries.length - 1 ? 'recap' : 'technique',
        beatLabels: beats.map(([label]) => label), ...frames[0],
        reveal: frames.slice(1).map((frame, i) => ({ ...frame, after: (i + 1) * 3900 })),
      }, nodes, beats.map(([, , , scene]) => scene));
    }),
  };
}

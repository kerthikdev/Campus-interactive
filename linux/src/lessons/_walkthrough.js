import { OUTLINES } from '../outlines.js';
import { term } from './_kit.js';

export function walkthrough(section, subtitle, lessons) {
  const outline = OUTLINES[section];
  return {
    subtitle, minutes: lessons.length * 2, level: 'Beginner', diagram: 'landscape', nodes: {}, legend: [],
    metrics: [{ id: 'action', label: 'Action', icon: 'layers' }, { id: 'status', label: 'Status', icon: 'list' }],
    learn: outline.slice(1, -1).map(([, title], index) => ({ text: title, at: index + 1 })),
    steps: lessons.map(([layout, explanation, takeaway, beats], index) => {
      const [short, title, summary] = outline[index];
      const commandGuide = {};
      const frames = beats.map(([label, caption, cards, command, output, motion], phase) => {
        if (command) commandGuide[command] = caption;
        return {
          phase, caption, cards, motion, metrics: { action: label, status: cards.at(-1)[0] },
          panels: [term(command ? [...command.split('\n').map(line => line.startsWith('sftp> ') ? line : '$ ' + line),
            ...(output ? ['# Example output', ...output.split('\n')] : [])] : [])],
        };
      });
      return {
        short, title, scene: 'walkthrough-' + layout, body: [summary, explanation],
        tag: index === 0 ? 'setup' : index === lessons.length - 1 ? 'recap' : 'technique',
        callout: { type: 'key', text: takeaway }, commandGuide,
        beatLabels: beats.map(([label]) => label), ...frames[0],
        reveal: frames.slice(1).map((frame, i) => ({ ...frame, after: (i + 1) * 3900 })),
      };
    }),
  };
}

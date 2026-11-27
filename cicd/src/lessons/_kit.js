// Shared building blocks for the CI/CD lessons (hand-built; lessons/ is never overwritten by create-course.mjs).
//
// Every step follows one recipe, like the Git and Linux courses: a problem you can feel (with numbers or an
// error), the one idea that fixes it, the exact commands / config with real output, and a Status row whose
// values change as the idea lands. Elements appear in causal order through `beats`.
export { rt, go, bad, warn, good } from './_helpers.js';

// A terminal card: "$ " lines are commands, "# " comments, "! " errors, anything else output.
export const term = (lines, o = {}) => ({ term: true, at: [0, 0], dx: -450, dy: -280, title: 'bash', lines, ...o });

export const LEGEND = [
  { kind: 'request', label: 'trigger / request' },
  { kind: 'response', label: 'result' },
  { kind: 'fail', label: 'failed / blocked' },
  { kind: 'handshake', label: 'artifact / handoff' },
  { kind: 'passed', label: 'passed' },
  { kind: 'running', label: 'running / waiting' },
  { kind: 'failed', label: 'failed' },
  { kind: 'skipped', label: 'skipped' },
];

// The Status row under the diagram, shared by every lesson in the course.
export const METRICS = [
  { id: 'event', label: 'Trigger', icon: 'zap' },
  { id: 'stage', label: 'Stage', icon: 'layers' },
  { id: 'status', label: 'Status', icon: 'check' },
  { id: 'time', label: 'Duration', icon: 'timer' },
];

// Place a node by where it should appear on screen (px from the centre), not by world x/y.
export const at = (sx, sy) => ({ x: +((sx / 29.44 + sy / 17) / 2).toFixed(2), y: +((sy / 17 - sx / 29.44) / 2).toFixed(2) });

// n('worker', 'build', -230, 0, 'job')  →  a positioned node.
export const n = (kind, label, sx, sy, sub, extra = {}) => ({ kind, ...at(sx, sy), label, ...(sub ? { sub } : {}), ...extra });

// An edge between two nodes, optionally labelled: e('a', 'b', 'git push').
export const e = (from, to, label, extra = {}) => ({ from, to, ...(label ? { label } : {}), ...extra });

// A timeline entry is [label, caption sentence, status, transcript, duration, options].
// Transcript entries can reference a reusable transcript line by zero-based index.
// Options can reuse an authored scene and restrict it to the visible subset for that beat.
export function step({ short, tag, title, body, note, changes = [], beats, timeline, lines, event, duration: finalDuration, beatInterval = 3200 }) {
  const frames = timeline.map(([label, description, status, transcript, duration, options = {}], index) => {
    const scene = beats[options.scene ?? index];
    const show = options.show ?? scene.show;
    const pick = (entries = {}) => Object.fromEntries(Object.entries(entries).filter(([id]) => show.includes(id)));
    const last = index === timeline.length - 1;
    return {
      ...scene, show,
      edges: (scene.edges ?? []).filter(({ from, to }) => show.includes(from) && show.includes(to)),
      flows: (scene.flows ?? []).filter(({ path }) => path.every((id) => show.includes(id))),
      states: pick(scene.states), badges: pick(scene.badges), tags: pick(scene.tags),
      caption: `<b>${index + 1} · ${label}</b> — ${description}`,
      panels: [term(transcript.map((line) => typeof line === 'number' ? lines[line] : line), { title: 'Example transcript' })],
      metrics: { event: options.event ?? event, stage: label, status, time: duration ?? (last ? finalDuration : '—') },
    };
  });
  const [first, ...rest] = frames;
  return {
    short, tag, title, body,
    callout: { type: note[0], text: note[1] },
    changes: (changes.length ? changes : [['~', timeline.at(-1)[1]]]).map(([op, text]) => ({ op, text })),
    ...first,
    beatLabels: timeline.map(([label]) => label),
    reveal: rest.map((beat, index) => ({ ...beat, after: (index + 1) * beatInterval })),
    fixedCamera: true,
    route: 'straight',
  };
}

export const lesson = (o) => ({
  minutes: 10, level: 'Beginner', metrics: METRICS, legend: LEGEND,
  diagram: 'landscape', gridFade: true, ...o,
});

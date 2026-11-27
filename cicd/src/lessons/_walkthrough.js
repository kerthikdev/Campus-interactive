import { bad, e, go, good, lesson, n, step, warn } from './_kit.js';

const states = {
  ready: { appearance: undefined, tone: (text) => text, flow: 'request' },
  running: { appearance: 'hot', tone: warn, flow: 'request' },
  passed: { appearance: 'ok', tone: good, flow: 'response' },
  failed: { appearance: 'down', tone: bad, flow: 'fail' },
  skipped: { appearance: 'dim', tone: warn, flow: 'request' },
};

// Each beat introduces a labeled node. The scene keeps earlier nodes and their outcomes
// visible so readers can follow the chain. Coordinates are stable across the entire step.
export function walkthrough({ subtitle, minutes, level, steps }) {
  const nodes = {};
  const rendered = steps.map(({ short, title = short, body, takeaway, beats }, stepIndex) => {
    const ids = beats.map((_, index) => `step${stepIndex + 1}-${index + 1}`);
    const status = {};
    const scenes = beats.map(({ kind, node, state, from }, index) => {
      const id = ids[index];
      nodes[id] = n(kind, node, (index - (ids.length - 1) / 2) * 238, 0);
      const outcomes = states[state];
      if (outcomes.appearance) status[id] = outcomes.appearance;

      const visible = ids.slice(0, index + 1);
      const links = visible.flatMap((target, depth) => {
        if (!depth || beats[depth].from === false) return [];
        const source = ids[beats[depth].from ?? depth - 1];
        return [e(source, target, undefined, beats[depth].state === 'skipped' ? { style: 'off' } : {})];
      });
      const source = index && from !== false ? ids[from ?? index - 1] : null;
      return {
        show: visible, edges: links, states: { ...status },
        flows: source && state !== 'skipped' ? [go([source, id], outcomes.flow)] : [],
      };
    });
    return step({
      short, title, body, beats: scenes,
      tag: stepIndex === 0 ? 'setup' : stepIndex === steps.length - 1 ? 'recap' : 'technique',
      event: beats[0].node, note: ['key', takeaway],
      timeline: beats.map(({ label, caption, status: result, state, transcript, duration }) =>
        [label, caption, states[state].tone(result), transcript, duration ?? '—']),
      changes: [['~', beats.at(-1).caption]],
    });
  });
  return lesson({
    subtitle, minutes, level, nodes, steps: rendered,
    learn: rendered.map(({ title }, at) => ({ text: title, at })),
  });
}

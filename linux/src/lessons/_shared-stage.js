import { go } from './_kit.js';

export function stageObject(kind, label, sx, sy, sub, shape, description) {
  const a = sx / (68 * Math.cos(Math.PI / 6)), b = sy / 34;
  return {
    kind, shape, label, sub, x: a + b, y: b - a, s: 1.65, h: kind === 'client' ? .35 : 1,
    description: description ?? [label, sub].filter(Boolean).join('. '),
  };
}

// The same authored links serve as the packet routes and the static picture.
export function stageBeat(show, transfers = [], options = {}) {
  const flows = transfers.map(([route, cargoText, kind = 'request', delay = 0]) =>
    go(route.split(' '), kind, { cargoText, delay, hopMs: 620,
      cargo: kind === 'fail' ? 'error' : kind === 'response' ? 'text' : 'data' }));
  const links = new Map();
  for (const { path, kind } of flows) {
    path.slice(1).forEach((to, i) => {
      const from = path[i];
      const reverse = links.get(to + ' ' + from);
      if (reverse) reverse.heads = 'both';
      else links.set(from + ' ' + to, { from, to, ...(kind === 'fail' && { style: 'dead' }) });
    });
  }
  const { edges = [], ...rest } = options;
  return { show: show.split(' '), edges: [...links.values(), ...edges], flows, ...rest };
}

export function stageStep(step, sceneNodes, frames) {
  const { scene, ...content } = step;
  if (frames.length !== step.reveal.length + 1) throw new Error('Stage beats do not match ' + step.title);
  return {
    ...content, sceneNodes, nodeDetails: true, shapes: true, extendedShapes: true, routeBelowLabels: true, fixedCamera: true,
    stageFrame: frames[0], reveal: step.reveal.map((frame, i) => ({ ...frame, stageFrame: frames[i + 1] })),
  };
}

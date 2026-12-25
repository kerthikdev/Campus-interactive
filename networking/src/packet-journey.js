// Slow enough to read the label and the info card on every hop.
export const travelMs = 2400;
export const dwellMs = 1600;
export const arrivalMs = 1600;
export const gapMs = 1500;
export const hopTime = hop => hop ? hop * travelMs + (hop - 1) * dwellMs : 0;
export const journeyTime = links => hopTime(links) + arrivalMs;

export function packetJourney(links, elapsed) {
  const t = Math.max(0, elapsed);
  const arrival = hopTime(links);
  if (t >= arrival) return { hop: links, progress: 1, stopped: true, arrived: true };
  const index = Math.floor(t / (travelMs + dwellMs));
  const fraction = Math.min(1, (t - index * (travelMs + dwellMs)) / travelMs);
  return { hop: index + (fraction === 1 ? 1 : 0), leg: index, progress: fraction ** 2 * (3 - 2 * fraction), stopped: fraction === 1 };
}

const notes = {
  switch: 'Reads destination MAC and forwards',
  router: 'Forwards toward the next network',
  isp: 'Forwards through the provider network',
  internet: 'Crosses interconnected networks',
  provider: 'Forwards toward the web server',
};
export function describeJourney(flow, nodes, options = {}) {
  const { path, cargo } = flow;
  const what = Array.isArray(cargo) ? 'Photo pieces' : cargo;
  return {
    ...flow,
    info: { what, from: nodes[path[0]].label, to: nodes[path.at(-1)].label,
      ...((what === 'Web request' || what === 'GET /') ? { carries: 'GET / (HTTP)' } : {}),
      ...options.info },
    hops: Object.fromEntries(path.slice(1,-1).map(id => [id, options.hops?.[id] ?? notes[id] ?? 'Passes the data onward'])),
    layers: options.layers,
  };
}

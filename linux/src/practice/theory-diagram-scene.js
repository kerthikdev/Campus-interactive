// Authored links describe relationships in the page. Unreviewed scenes have no links.
export function authoredScene(diagram) {
  const paths = diagram.paths ?? [];
  const positions = new Map();
  for (const [row, path] of paths.entries()) {
    for (const [column, index] of path.entries()) {
      positions.set(index, [column * 8 + row * 5, -column * 4 + row * 5]);
    }
  }
  const nodes = Object.fromEntries(diagram.nodes.map((entry, i) => {
    const [kind, label, sub] = entry.split('|');
    const [x, y] = diagram.positions?.[i] ?? positions.get(i) ?? [i * 5, 0];
    return ['node' + i, { kind, label, sub, x, y }];
  }));
  const sequence = paths.flatMap(path => path.slice(1).map((to, i) => ({
    from: path[i], to, label: String(i + 1), tone: 'theory-step',
  })));
  const edges = [...sequence, ...(diagram.links ?? [])].map(({ from, to, ...edge }) => ({
    ...edge, from: 'node' + from, to: 'node' + to,
  }));
  return [{ nodes, diagram: 'landscape', shapes: true, extendedShapes: true }, {
    title: diagram.title, show: Object.keys(nodes), edges,
  }];
}

// Line comparisons for the simulator's small teaching files.
const lines = text => text ? text.replace(/\n$/, '').split('\n') : [];

export function hunks(before, after) {
  const a = lines(before), b = lines(after);
  const sizes = a.map(() => new Uint32Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) {
    sizes[i][j] = a[i] === b[j] ? 1 + (sizes[i + 1]?.[j + 1] ?? 0) : Math.max(sizes[i + 1]?.[j] ?? 0, sizes[i][j + 1]);
  }
  const changes = [];
  let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { i++; j++; continue; }
    const hunk = { start: i, addedAt: j, removed: [], added: [] };
    while (i < a.length || j < b.length) {
      if (i < a.length && j < b.length && a[i] === b[j]) break;
      if (j === b.length || (i < a.length && (sizes[i + 1]?.[j] ?? 0) >= sizes[i][j + 1])) hunk.removed.push(a[i++]);
      else hunk.added.push(b[j++]);
    }
    changes.push(hunk);
  }
  return changes;
}

export function patchLines(hunk) {
  const range = (start, length) => (start + (length ? 1 : 0)) + (length === 1 ? '' : ',' + length);
  return [`@@ -${range(hunk.start, hunk.removed.length)} +${range(hunk.addedAt, hunk.added.length)} @@`,
    ...hunk.removed.map(line => '-' + line), ...hunk.added.map(line => '+' + line)];
}

export function applyHunks(before, changes) {
  const parts = lines(before);
  for (const hunk of [...changes].reverse()) parts.splice(hunk.start, hunk.removed.length, ...hunk.added);
  return parts.length ? parts.join('\n') + '\n' : '';
}

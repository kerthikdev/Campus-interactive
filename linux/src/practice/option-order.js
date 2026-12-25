// Most answers here are stored as option B, so showing options in stored order makes the
// quiz guessable. Each question gets a fixed, id-seeded order (stable across re-renders and
// reloads). Buttons keep the original option index in data-i, so saved answers still score.
export function optionOrder(id, count) {
  let seed = 2166136261;
  for (const ch of id) seed = Math.imul(seed ^ ch.charCodeAt(0), 16777619) >>> 0;
  const order = [...Array(count).keys()];
  for (let i = count - 1; i > 0; i--) {
    seed = Math.imul(seed ^ (seed >>> 15), 2246822507) >>> 0;
    const j = seed % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

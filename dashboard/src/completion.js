// Keep small starts visible and reserve 100% for actual completion.
export function completion(done, total) {
  if (!total || done <= 0) return 0;
  if (done >= total) return 100;
  const percent = 100 * done / total;
  if (percent < 1) return Math.max(0.01, Number(percent.toFixed(2)));
  return Math.min(99.9, Number(percent.toFixed(1)));
}

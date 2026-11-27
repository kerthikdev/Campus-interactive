// Shorthands for writing flows.
// rt(['a', 'b', 'c']) → a request travelling a→b→c and the response coming back c→b→a.
export const rt = (path, extra = {}) => {
  const n = path.length - 1;
  return {
    path: [...path, ...path.slice(0, -1).reverse()],
    kinds: [...Array(n).fill('request'), ...Array(n).fill('response')],
    ...extra,
  };
};

// go(['a', 'b'], 'fail') → packets one way only.
export const go = (path, kind = 'request', extra = {}) => ({ path, kind, ...extra });

// bad('2.4 s') → a metric value shown in red; warn/good likewise.
export const bad = (v) => ({ v, tone: 'bad' });
export const warn = (v) => ({ v, tone: 'warn' });
export const good = (v) => ({ v, tone: 'good' });

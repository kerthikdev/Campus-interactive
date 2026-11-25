// Lesson: two questions about speed — and why busy servers slow down before they're full.
import { rt, go, bad, warn, good } from './_helpers.js';

// numbers get units; strings and {v, tone} objects pass through untouched
const M = (p50, p99, tput, util) => ({
  p50: typeof p50 === 'number' ? `${p50} ms` : p50,
  p99: typeof p99 === 'number' ? `${p99} ms` : p99,
  tput: typeof tput === 'number' ? `${tput.toLocaleString()} req/s` : tput,
  util: typeof util === 'number' ? `${util}%` : util,
});
// users ⇄ server round trips; `rate` ≈ how busy the link looks
const traffic = (to, rate, extra = {}) => rt(['users', to], { count: Math.max(1, Math.round(rate * 1.3)), dur: 1700, period: 2000, ...extra });
const link = (to, extra = {}) => ({ from: 'users', to, heads: 'both', ...extra });
const hockey = (marker) => ({ at: [10, 0], dx: 95, dy: -265, title: 'Latency vs. how busy', icon: 'activity', chart: 'hockey', marker, w: 240 });
const IX = [-12.5, -7.5, -2.5, 2.5, 7.5, 12.5];

export default {
  subtitle: 'Two questions about speed — and why busy servers slow down before they’re full.',
  minutes: 11,
  level: 'Beginner',
  metrics: [
    { id: 'p50', label: 'p50 latency', icon: 'timer' },
    { id: 'p99', label: 'p99 latency', icon: 'alert' },
    { id: 'tput', label: 'Throughput', icon: 'activity' },
    { id: 'util', label: 'Utilization', icon: 'gauge' },
  ],
  legend: [
    { kind: 'request', label: 'request' },
    { kind: 'response', label: 'response' },
    { kind: 'slow', label: 'slow request' },
    { kind: 'queue', label: 'waiting in queue' },
  ],
  nodes: {
    users: { kind: 'users', x: 0, y: 0, label: '1,000 users', crowd: 5 },
    srv: { kind: 'server', x: 10, y: 0, label: 'App', sub: 'server' },
    big: { kind: 'server', x: 10, y: 0, s: 3.4, h: 1.9, label: 'App', sub: 'server · 8 cores' },
    london: { kind: 'server', x: 21, y: 3, s: 3.4, h: 1.9, label: 'App', sub: 'server · 8 cores' },
    search: { kind: 'server', x: 10, y: 0, s: 3.4, h: 1.9, label: 'Search', sub: 'fan-out', icon: 'search' },
    ...Object.fromEntries(IX.map((y, i) => [`ix${i}`, { kind: 'server', x: 18, y, s: 2.2, h: 1.0, label: '' }])),
    writer: { kind: 'server', x: 10, y: 0, s: 3.4, h: 1.9, label: 'Event', sub: 'writer', icon: 'layers' },
    db: { kind: 'db', x: 17, y: 2, label: 'Database' },
  },
  learn: [
    { text: 'Tell latency and throughput apart', at: 0 },
    { text: 'Why latency explodes near 100% busy', at: 2 },
    { text: 'Read p50 vs p99 latency', at: 3 },
    { text: 'Why distance sets a latency floor', at: 5 },
    { text: 'Little’s Law, fan-out tails and batching', at: 7 },
  ],
  steps: [
    {
      short: 'Two numbers', tag: 'setup', title: 'Two different questions',
      body: [
        '<b>Latency</b> asks: how long does <i>one</i> request take from start to finish? <b>Throughput</b> asks: how many requests does the system finish <i>per second</i>?',
        'Right now 1,000 users send about 50 requests a second. Each takes ~120 ms, and the server is 10% busy — barely awake.',
      ],
      callout: { type: 'key', text: 'Think of a coffee shop: latency is how long you wait for your cup, throughput is cups served per hour. Improving one doesn’t automatically improve the other.' },
      show: ['users', 'srv'], edges: [link('srv', { label: '≈ 120 ms round trip', labelAt: 0.6 })],
      flows: [traffic('srv', 1.1)],
      stats: { srv: { cpu: 10 } }, queues: {}, panels: [],
      metrics: M(120, 180, 50, 10),
    },
    {
      short: 'Busier', tag: 'problem', title: 'More users, same server',
      body: [
        'A campaign brings 7× the users. Throughput rises with them to 350 req/s and the server is now 70% busy.',
        'But look at p99: it climbs to 600 ms. Requests sometimes arrive while the server is mid-way through others, so a short <b>queue</b> forms in front of it.',
      ],
      callout: { type: 'tip', text: 'Requests don’t arrive evenly — they bunch up. Even below 100%, bunches have to wait their turn.' },
      changes: [{ op: '~', text: 'Users 1,000 → 7,000' }, { op: '~', text: 'Throughput 50 → 350 req/s' }, { op: '+', text: 'A short queue forms' }],
      labels: { users: '7,000 users' }, crowds: { users: 11 }, edges: [link('srv')],
      flows: [traffic('srv', 3.4)],
      stats: { srv: { cpu: 70 } }, queues: { srv: { n: 2, from: 'users' } }, panels: [hockey(0.7)],
      metrics: M(160, warn(`600 ms`), 350, warn('70%')),
    },
    {
      short: 'Hockey stick', tag: 'problem', title: 'The hockey stick',
      body: [
        'Users grow to 9,600 and the server reaches <b>96%</b> busy. Throughput only creeps up to 480 req/s — but the queue grows to 6 and p99 shoots to <b>4.2 seconds</b>.',
        'Near full utilisation every tiny burst lands on a queue that never drains. Latency doesn’t grow in a straight line; it bends sharply upward like a hockey stick. Some requests time out.',
      ],
      callout: { type: 'warn', text: 'Don’t plan to run servers near 100%. Somewhere around 70–80% the wait starts to explode.' },
      changes: [{ op: '~', text: 'Users 7,000 → 9,600' }, { op: '~', text: 'Utilization 70% → 96%' }, { op: '~', text: 'Queue 2 → 6 waiting' }, { op: '~', text: 'p99 latency 600 ms → 4.2 s' }, { op: '~', text: 'Throughput 350 → 480 req/s' }],
      labels: { users: '9,600 users' }, crowds: { users: 15 },
      flows: [traffic('srv', 5.2), go(['srv', 'users'], 'fail', { period: 2600, delay: 900 })],
      states: { srv: 'hot' }, stats: { srv: { cpu: 96 } }, queues: { srv: { n: 6, from: 'users' } }, panels: [hockey(0.96)],
      metrics: M(warn('900 ms'), bad(`4.2 s`), 480, bad('96%')),
    },
    {
      short: 'Averages lie', tag: 'insight', title: 'Averages hide the pain',
      body: [
        'Back at 7,000 users, the average latency is 180 ms — looks healthy. But averages blend the fast majority with the unlucky few.',
        'Percentiles show the spread: <b>p50</b> is the middle request, <b>p99</b> is the one slower than 99 of every 100. One request in a hundred taking 600 ms is what users remember.',
      ],
      callout: { type: 'warn', text: 'A page that makes 20 calls hits a p99 request much more often than 1% of the time. Track and alert on p99, not the average.' },
      changes: [{ op: '~', text: 'Back to 7,000 users' }, { op: '+', text: 'Occasional slow requests (amber)' }, { op: '~', text: 'p99 latency 4.2 s → 600 ms' }],
      labels: { users: '7,000 users' }, crowds: { users: 11 },
      flows: [traffic('srv', 3.4), { path: ['users', 'srv', 'users'], kind: 'slow', dur: 3000, period: 3400, delay: 700 }],
      states: {}, stats: { srv: { cpu: 70 } }, queues: { srv: { n: 2, from: 'users' } },
      panels: [{ at: [10, 0], dx: 95, dy: -230, title: 'Percentiles', icon: 'activity', lines: ['avg   180 ms   looks fine', 'p50   160 ms   half are faster', '! p99   600 ms   1 in 100 is slower', '# the average hides the slow 1%'] }],
      metrics: M(160, warn('600 ms'), 350, warn('70%')),
    },
    {
      short: 'Add capacity', tag: 'solution', title: 'Add capacity, buy back latency',
      body: [
        'Give the server 8 cores instead of 4. Same traffic, but now it’s only <b>35%</b> busy — and back on the flat part of the curve.',
        'The queue disappears and p99 drops from 600 ms to 190 ms. Throughput didn’t change; what we bought was <b>headroom</b>.',
      ],
      callout: { type: 'tip', text: 'Spare capacity is what keeps latency low. It also gives you room for traffic spikes and for losing a machine.' },
      changes: [{ op: '~', text: 'Server 4 → 8 cores' }, { op: '~', text: 'Utilization 70% → 35%' }, { op: '-', text: 'Queue gone' }, { op: '~', text: 'p99 latency 600 → 190 ms' }],
      show: ['users', 'big'], edges: [link('big')],
      flows: [traffic('big', 3.4)],
      stats: { big: { cpu: 35 } }, queues: {}, panels: [{ ...hockey(0.35), dy: -285 }],
      metrics: M(good('120 ms'), good('190 ms'), 350, good('35%')),
    },
    {
      short: 'Distance', tag: 'insight', title: 'Distance is latency too',
      body: [
        'Now move that same fast server from New York to London while the users stay in New York. Every round trip gains about <b>75 ms</b> of travel across the Atlantic.',
        'No amount of CPU fixes this: p50 goes from 120 to 195 ms. Distance sets a <b>floor</b> under latency.',
      ],
      callout: { type: 'key', text: 'Light in fibre covers about 200 km per millisecond. To get faster, move servers or content closer to users.' },
      changes: [{ op: '~', text: 'Server moved: New York → London' }, { op: '+', text: '~75 ms per round trip' }, { op: '~', text: 'p50 latency 120 → 195 ms' }],
      show: ['users', 'london'], labels: { users: 'users in New York' },
      tags: { london: { text: 'London', icon: 'globe' } },
      edges: [link('london', { label: '+ 75 ms each round trip', tone: 'warn', style: 'long' })],
      flows: [traffic('london', 3.4, { dur: 2800, period: 3100 })],
      stats: { london: { cpu: 35 } }, panels: [],
      metrics: M(warn('195 ms'), '265 ms', 350, '35%'),
    },
    {
      short: 'In flight', tag: 'insight', title: 'Little’s Law: how much is in flight',
      body: [
        'Back in New York. How many requests are inside the server at any moment? <b>Little’s Law</b> answers it: in flight = throughput × latency.',
        '350 req/s × 0.12 s ≈ <b>42</b> requests in flight. That number decides how many threads, connections and memory you need.',
      ],
      callout: { type: 'tip', text: 'If latency jumps to 1 s, in-flight requests jump to 350 — and connection pools or thread limits run out. Slowness spreads.' },
      changes: [{ op: '+', text: 'In flight ≈ 42 requests' }],
      show: ['users', 'big'], labels: { users: '7,000 users' }, tags: { big: { text: '≈ 42 in flight', icon: 'layers' } },
      edges: [link('big')],
      flows: [traffic('big', 3.4)],
      stats: { big: { cpu: 35 } },
      panels: [{ at: [10, 0], dx: 95, dy: -250, title: 'Little’s Law', icon: 'layers', lines: ['in flight = throughput × latency', '350 req/s × 0.12 s ≈ 42', '! latency 1 s → 350 in flight'] }],
      metrics: M(120, 190, 350, '35%'),
    },
    {
      short: 'Fan-out', tag: 'problem', title: 'One request, many servers',
      body: [
        'A search request is split across <b>100</b> index servers (6 shown) and must wait for all of them before answering.',
        'Each index server is slow only 1% of the time — but with 100 of them, some server is slow on most requests. The page is as slow as its <b>slowest</b> part, so one server’s p99 becomes the typical page.',
      ],
      callout: { type: 'tip', text: 'Fixes: send a backup request when one is late (hedging), return partial results, and keep each server’s p99 tight.' },
      changes: [{ op: '+', text: '100 index servers (6 shown)' }, { op: '~', text: 'Page waits for the slowest' }, { op: '~', text: 'p99 of one server → typical page' }],
      show: ['users', 'search', ...IX.map((_, i) => `ix${i}`)], labels: { users: '7,000 searches' }, tags: {},
      badges: { ix4: { text: 'slow this time', tone: 'amber', icon: 'timer' } }, states: { ix4: 'hot' },
      edges: [link('search'), ...IX.map((_, i) => ({ from: 'search', to: `ix${i}`, heads: 'both' }))],
      flows: [
        traffic('search', 1.6, { dur: 4000, period: 4400 }),
        ...IX.map((_, i) => (i === 4
          ? rt(['search', `ix${i}`], { kind: 'slow', kinds: null, dur: 2800, period: 4400, delay: 700 })
          : rt(['search', `ix${i}`], { dur: 1200, period: 4400, delay: 700 }))),
      ],
      stats: { search: { cpu: 40 } },
      panels: [{ at: [0, 0], dx: -400, dy: -240, title: 'Waiting for the slowest', icon: 'activity', lines: ['each server slow 1% of the time', '1 server:   1% of pages slow', '! 100 servers: 1 − 0.99¹⁰⁰ ≈ 63%'] }],
      metrics: M(warn('380 ms'), bad('900 ms'), 350, '40%'),
    },
    {
      short: 'Batching', tag: 'tradeoff', title: 'Batching: more throughput, a bit more latency',
      body: [
        'An event writer saves app events to the database. One <code>INSERT</code> per event tops out around 2,000 rows/s — each insert pays a full round trip and commit.',
        'Collect events for up to 50 ms and write 100 rows at once: <b>50,000 rows/s</b>. The price is that each event may wait up to 50 ms before it’s saved.',
      ],
      callout: { type: 'key', text: 'Batching trades a little latency for a lot of throughput. It suits logs, analytics and bulk imports — not someone waiting on a button.' },
      changes: [{ op: '+', text: 'Events batched: 100 rows / 50 ms' }, { op: '~', text: '2,000 → 50,000 rows/s' }, { op: '~', text: 'Each event waits ≤ 50 ms' }],
      show: ['users', 'writer', 'db'], labels: { users: 'events from apps' }, badges: {}, states: {},
      tags: { writer: { text: 'batch: 100 rows / 50 ms', icon: 'layers' } },
      edges: [link('writer'), { from: 'writer', to: 'db', label: 'INSERT 100 rows' }],
      flows: [traffic('writer', 3.4), go(['writer', 'db'], 'heavy', { period: 1500 })],
      stats: { writer: { cpu: 35 } },
      panels: [{ at: [10, 0], dx: 130, dy: -330, title: 'Rows per second', icon: 'layers', lines: ['1 row per INSERT       2,000 / s', '= 100 rows per INSERT  50,000 / s', '! each row waits ≤ 50 ms'] }],
      metrics: M(140, 210, good('50,000'), '35%'),
    },
    {
      short: 'Recap', tag: 'recap', title: 'Recap',
      body: [
        '<b>Latency</b> is time per request; <b>throughput</b> is requests per second. As utilisation nears 100%, queues form and latency bends sharply upward.',
        'Watch <b>p99</b>, not the average. Keep headroom. Distance puts a floor under latency, fan-out makes tails common, and batching buys throughput with a little latency.',
      ],
      callout: { type: 'key', text: 'Next up: Napkin Math — estimating these numbers before you build anything.' },
      show: ['users', 'big'], labels: { users: '7,000 users' }, tags: {},
      edges: [link('big')],
      flows: [traffic('big', 3.4)],
      stats: { big: { cpu: 35 } }, panels: [{ ...hockey(0.35), dy: -285 }],
      metrics: M(good('120 ms'), good('190 ms'), 350, good('35%')),
    },
  ],
};

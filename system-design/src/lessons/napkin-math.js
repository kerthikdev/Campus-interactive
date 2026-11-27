// Lesson: turn a product idea into servers and terabytes with math that fits on a napkin.
import { go, rt, bad, warn, good } from './_helpers.js';

const WEB = Array.from({ length: 10 }, (_, i) => ({ id: `w${i}`, x: i < 5 ? 7.5 : 10.5, y: -4.4 + (i % 5) * 2.2 }));
const DBS = [[16.5, -1.6], [16.5, 1.6], [19.5, -1.6], [19.5, 1.6]];
const WEB_ZONE = { id: 'web', x0: 5.8, x1: 12.2, y0: -6, y1: 6, label: 'WEB TIER · 10 SERVERS' };
const STORE_ZONE = { id: 'store', x0: 15, x1: 21, y0: -3.4, y1: 3.4, label: 'STORAGE' };
const card = (title, icon, lines) => ({ at: [0, 0], dx: -420, dy: -250, title, icon, lines });
const M = (avg, peak, servers, storage) => ({ dau: '10M', avg: avg ?? '?', peak: peak ?? '?', servers: servers ?? '?', storage: storage ?? '?' });

const TIER = ['users', ...WEB.map((w) => w.id)];
const TIER_STORE = [...TIER, ...DBS.map((_, i) => `d${i}`)];
const E_UW = { from: 'users', to: 'web' };
const E_WS = { from: 'web', to: 'store' };
const E_CDN = [{ from: 'store', to: 'cdn', style: 'off', label: 'cache fill', labelAt: 0.4 }, { from: 'cdn', to: 'users', label: 'images · ~16 Gbit/s' }];
const E_CACHE = { from: 'web', to: 'cache', heads: 'both' };
const F_UW = go(['users', 'web'], 'request', { count: 6, period: 1700 });
const F_WS = go(['web', 'store'], 'request', { count: 2, period: 2200 });

export default {
  subtitle: 'Turn a product idea into servers and terabytes with math that fits on a napkin.',
  minutes: 10,
  level: 'Beginner',
  metrics: [
    { id: 'dau', label: 'Daily users', icon: 'users' },
    { id: 'avg', label: 'Avg req / s', icon: 'activity' },
    { id: 'peak', label: 'Peak req / s', icon: 'gauge' },
    { id: 'servers', label: 'Servers', icon: 'server' },
    { id: 'storage', label: 'Storage / yr', icon: 'database' },
  ],
  legend: [
    { kind: 'request', label: 'request' },
    { kind: 'fail', label: 'failed request' },
  ],
  nodes: {
    users: { kind: 'users', x: 0, y: 0, label: '10M daily users', crowd: 15 },
    one: { kind: 'server', x: 8, y: 0, label: 'One', sub: 'server?' },
    ...Object.fromEntries(WEB.map((w) => [w.id, { kind: 'server', x: w.x, y: w.y, s: 1.6, h: 0.9, label: '' }])),
    ...Object.fromEntries(DBS.map(([x, y], i) => [`d${i}`, { kind: 'db', x, y, s: 1.8, h: 1.1, label: '' }])),
    cdn: { kind: 'cdn', x: 5, y: -12, label: 'CDN' },
    cache: { kind: 'cache', x: 9, y: 11, label: 'Cache', sub: '~21 GB' },
  },
  learn: [
    { text: 'Daily users → requests per second', at: 1 },
    { text: 'Size for the peak, not the average', at: 2 },
    { text: 'Estimate servers and storage', at: 4 },
    { text: 'Bandwidth and memory estimates', at: 6 },
    { text: 'A few numbers worth memorising', at: 7 },
  ],
  steps: [
    {
      short: 'The question', tag: 'problem', title: 'Will one server do?',
      body: [
        'You’re designing <b>PhotoShare</b>. Before picking any technology you need a feel for scale: is this one server, or a hundred?',
        'Exact numbers don’t matter yet — only the right <b>order of magnitude</b>. Napkin math gets you there in a few minutes.',
      ],
      callout: { type: 'key', text: 'Architects and interviewers both start here: rough numbers first, then a design that fits them.' },
      show: ['users', 'one'], edges: [{ from: 'users', to: 'one' }],
      flows: [go(['users', 'one'], 'request', { count: 2, period: 1800 })],
      tags: { one: { text: 'enough?', icon: 'alert' } }, zones: [],
      panels: [card('The brief', 'target', ['PhotoShare: **10M** daily active users', 'each makes **~20** requests a day', 'they upload **1M** photos a day, 2 MB each', '# Will one server cope? How much storage?'])],
      metrics: M(),
    },
    {
      short: 'Requests / s', tag: 'technique', title: 'Daily users → requests per second',
      body: [
        'Begin with what you know: users and how often they do things. 10M users × 20 requests = <b>200M requests a day</b>.',
        'A day is 86,400 seconds — call it <b>100,000</b>. Napkin math values speed over precision.',
      ],
      callout: { type: 'tip', text: 'Useful shortcut: 1M requests a day is roughly 12 requests per second.' },
      changes: [{ op: '+', text: 'Average load ≈ 2,300 req/s' }],
      tags: {}, stats: { one: { cpu: 80 } },
      flows: [go(['users', 'one'], 'request', { count: 3, period: 1600 })],
      panels: [card('Requests per second', 'activity', ['10M users × 20 = **200M** requests/day', '1 day = 86,400 s  (≈ 100k)', '= 200M ÷ 86,400 ≈ 2,300 req/s'])],
      metrics: M('2,300'),
    },
    {
      short: 'Peak', tag: 'insight', title: 'Plan for the peak, not the average',
      body: [
        'Traffic isn’t flat. Evenings, weekends and launches run about <b>3×</b> the daily average: 2,300 × 3 ≈ <b>7,000 req/s</b>.',
        'A system sized for the average falls over every evening at the busiest time.',
      ],
      callout: { type: 'warn', text: 'Average load tells you what you pay for; peak load tells you what you must survive.' },
      changes: [{ op: '+', text: 'Peak ≈ 3 × average ≈ 7,000 req/s' }, { op: '~', text: 'One server: overloaded' }],
      states: { one: 'hot' }, stats: { one: { cpu: 100 } },
      flows: [go(['users', 'one'], 'request', { count: 6, period: 1400 }), go(['one', 'users'], 'fail', { count: 2, period: 1800, delay: 500 })],
      panels: [card('Peak traffic', 'gauge', ['evenings run ~3× the average', '= 2,300 × 3 ≈ 7,000 req/s'])],
      metrics: M('2,300', bad('7,000')),
    },
    {
      short: 'Servers', tag: 'solution', title: 'How many servers?',
      body: [
        'Load-test one server: say it handles about <b>1,000 req/s</b>. Peak 7,000 ÷ 1,000 = 7 servers.',
        'Add ~30% headroom for spikes and for machines that fail or restart: <b>10 servers</b>, each around 70% busy at peak.',
      ],
      callout: { type: 'tip', text: 'Measure per-server capacity with a load test rather than guessing — it varies 100× between apps.' },
      changes: [{ op: '+', text: 'Web tier: 10 servers' }, { op: '~', text: 'Each runs ~70% busy at peak' }],
      show: TIER, states: {}, stats: {}, zones: [WEB_ZONE],
      edges: [E_UW], flows: [F_UW],
      panels: [card('Servers', 'server', ['1 server ≈ 1,000 req/s (load test)', '7,000 ÷ 1,000 = 7 servers', '+ ~30% headroom for spikes & failures', '= 10 servers'])],
      metrics: M('2,300', good('7,000'), good('10')),
    },
    {
      short: 'Storage', tag: 'technique', title: 'How much storage?',
      body: [
        'Photos are the heavy part: 1M uploads × 2 MB = <b>2 TB a day</b>. Over a year that’s about <b>730 TB</b>.',
        'Storage systems keep ~3 copies for safety, so plan for roughly <b>2 PB</b> in the first year. That rules out “a big disk on the web server” — it needs a dedicated storage tier.',
      ],
      callout: { type: 'key', text: 'Napkin math shows you which part is hard. Here it isn’t requests — it’s storing and serving the bytes.' },
      changes: [{ op: '+', text: 'Storage tier' }, { op: '+', text: '2 TB/day → ~730 TB/year' }, { op: '~', text: '×3 copies → ~2 PB' }],
      show: TIER_STORE, zones: [WEB_ZONE, STORE_ZONE],
      edges: [E_UW, E_WS], flows: [F_UW, F_WS],
      panels: [card('Storage', 'database', ['1M photos × 2 MB = **2 TB** per day', '× 365 days ≈ **730 TB** per year', '× 3 copies ≈ 2.2 PB', '= plan for ~2 PB in year one'])],
      metrics: M('2,300', '7,000', '10', warn('730 TB')),
    },
    {
      short: 'Bandwidth', tag: 'technique', title: 'How much network?',
      body: [
        'Uploads in: 2 TB a day ÷ 100k seconds ≈ 20 MB/s — modest. Downloads out are the real load: 10M users each viewing ~100 photos of 200 KB is <b>200 TB a day</b>.',
        'That’s about 2 GB/s, or <b>~16 Gbit/s</b> on average. Serve images from a <b>CDN</b> that fills itself from storage, rather than from your own servers.',
      ],
      callout: { type: 'key', text: 'Reads usually dwarf writes. Estimate both directions separately.' },
      changes: [{ op: '+', text: 'CDN serves the images' }, { op: '+', text: 'Egress ≈ 16 Gbit/s average' }],
      show: [...TIER_STORE, 'cdn'],
      edges: [E_UW, E_WS, ...E_CDN],
      flows: [F_UW, F_WS, go(['store', 'cdn', 'users'], 'response', { count: 3, dur: 2600, period: 2400 })],
      panels: [card('Bytes per second', 'activity', ['in:  2 TB/day ÷ 100k s ≈ 20 MB/s', 'out: 10M × 100 views × 200 KB', '     = 200 TB/day ≈ 2 GB/s', '= ~16 Gbit/s → serve from a CDN'])],
      metrics: M('2,300', '7,000', '10', '730 TB'),
    },
    {
      short: 'Cache size', tag: 'technique', title: 'Will it fit in memory?',
      body: [
        'What do reads need most often? User profiles: 10M × 2 KB = 20 GB. Metadata for today’s new photos: 1M × 1 KB = 1 GB.',
        'About <b>21 GB</b> of hot data — it fits in RAM on a single 64 GB cache server, so most reads never touch the database.',
      ],
      callout: { type: 'tip', text: 'Cache the hot set, not everything. A small fraction of data serves most reads.' },
      changes: [{ op: '+', text: 'Cache: ~21 GB hot data' }],
      show: [...TIER_STORE, 'cdn', 'cache'],
      edges: [E_UW, E_WS, ...E_CDN, E_CACHE],
      flows: [F_UW, F_WS, go(['store', 'cdn', 'users'], 'response', { count: 3, dur: 2600, period: 2400 }), rt(['web', 'cache'], { count: 2, period: 1800 })],
      panels: [card('Hot data in RAM', 'zap', ['profiles: 10M × 2 KB  = 20 GB', 'new photos: 1M × 1 KB = 1 GB', '= ~21 GB → one 64 GB cache server'])],
    },
    {
      short: 'Numbers', tag: 'insight', title: 'Numbers worth memorising',
      body: [
        'A handful of conversions make all of this quick: a day is about <b>100,000 seconds</b>; <b>1M requests a day ≈ 12 per second</b>.',
        'Sizes scale neatly too: 1 KB × 1M = <b>1 GB</b>, and 1 MB × 1M = <b>1 TB</b>.',
      ],
      flows: [F_UW, F_WS],
      panels: [card('Handy numbers', 'bulb', ['1 day ≈ 100,000 s', '1M req/day ≈ 12 req/s', '1 KB × 1M = 1 GB', '1 MB × 1M = 1 TB'])],
    },
    {
      short: 'Recap', tag: 'recap', title: 'Recap',
      body: [
        'Users × actions ÷ 100k seconds gives the <b>average</b> rate; multiply by ~3 for the <b>peak</b>. Peak ÷ per-server capacity, plus headroom, gives the <b>server count</b>.',
        'Items × size × days × copies gives <b>storage</b>; views × size gives <b>bandwidth</b>; the hot set decides <b>cache</b> size.',
      ],
      callout: { type: 'key', text: 'Next up: Vertical vs Horizontal Scaling — what to do when one server isn’t enough.' },
      panels: [card('The estimate', 'list', ['average  ≈ 2,300 req/s', 'peak     ≈ 7,000 req/s', 'servers  = 10', 'storage  ≈ 730 TB / year (×3)'])],
      metrics: M('2,300', '7,000', '10', '730 TB'),
    },
  ],
};

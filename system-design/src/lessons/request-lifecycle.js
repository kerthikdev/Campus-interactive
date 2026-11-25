// Lesson: follow one page load hop by hop.
import { rt, bad, good } from './_helpers.js';

const SHOP = { text: 'https://shop.example', icon: 'globe' };
const ms = (n) => (n == null ? null : `${n} ms`);
const M = (dns, connect, request, download, total) => ({ dns: ms(dns), connect: ms(connect), server: ms(request), download: ms(download), total: ms(total) });

// links reused across steps
const DNS_Q = { from: 'you', to: 'dns', heads: 'both', label: 'where is shop.example?' };
const DNS_CACHED = { from: 'you', to: 'dns', heads: 'both', style: 'off', label: 'cached · 5 min' };
const WEB = (label, tone) => ({ from: 'you', to: 'server', heads: 'both', label, tone });
const DB = (label = 'SELECT … FROM products', tone) => ({ from: 'server', to: 'db', heads: 'both', label, tone });
const PATH = rt(['you', 'server', 'db'], { dur: 2600, period: 3100 });

export default {
  subtitle: 'Follow one page load hop by hop — and find out where the time really goes.',
  minutes: 10,
  level: 'Beginner',
  metrics: [
    { id: 'dns', label: 'DNS lookup', icon: 'globe' },
    { id: 'connect', label: 'Connect', icon: 'network' },
    { id: 'server', label: 'Request + server', icon: 'server' },
    { id: 'download', label: 'Download', icon: 'activity' },
    { id: 'total', label: 'Total', icon: 'clock' },
  ],
  legend: [
    { kind: 'request', label: 'request' },
    { kind: 'response', label: 'response' },
    { kind: 'handshake', label: 'handshake' },
  ],
  nodes: {
    you: { kind: 'client', x: 0, y: 0, label: 'you' },
    dns: { kind: 'dns', x: 1, y: -8, label: 'DNS', sub: 'resolver' },
    server: { kind: 'server', x: 8, y: 0, label: 'Web', sub: 'server' },
    db: { kind: 'db', x: 16, y: 5, label: 'Database' },
    far: { kind: 'client', x: -8, y: 7, label: 'you · Sydney' },
  },
  learn: [
    { text: 'What DNS does and why it is cached', at: 1 },
    { text: 'Why a connection costs round trips', at: 2 },
    { text: 'The path: browser → server → database → back', at: 4 },
    { text: 'Where page-load time actually goes', at: 6 },
    { text: 'Cases: a slow query and a distant user', at: 8 },
  ],
  steps: [
    {
      short: 'Hit Enter', tag: 'problem', title: 'Users say the shop feels slow',
      body: [
        'You can’t speed something up until you know where its time is spent. So let’s trace one single page load from start to finish.',
        'You type <code>shop.example</code> and hit Enter. Roughly a sixth of a second later the page is on screen — and a surprising amount happens in that gap.',
      ],
      callout: { type: 'key', text: 'Loading a page is a conversation between several machines. Every exchange takes time, and those times add up.' },
      show: ['you'], tags: { you: SHOP }, edges: [], flows: [],
      metrics: M(null, null, null, null, null),
    },
    {
      short: 'Find address', tag: 'technique', title: 'Find the address (DNS)',
      body: [
        'The internet routes traffic by numeric IP address, not by name. So the browser first asks a <b>DNS</b> resolver: <i>which address is shop.example?</i>',
        'About 20 ms later the reply arrives: <code>203.0.113.7</code>.',
      ],
      callout: { type: 'tip', text: 'Each answer carries a time-to-live (TTL) and gets cached. While it’s fresh, return visits skip this step completely.' },
      changes: [{ op: '+', text: 'DNS resolver' }, { op: '+', text: 'Lookup: 20 ms' }],
      show: ['you', 'dns'], tags: { you: SHOP, dns: { text: '→ 203.0.113.7', tone: 'amber' } },
      edges: [DNS_Q],
      flows: [rt(['you', 'dns'], { period: 2200 })],
      metrics: M(20, null, null, null, 20),
    },
    {
      short: 'Connect', tag: 'technique', title: 'Open a connection',
      body: [
        'With the address known, the browser connects to <code>203.0.113.7</code>. First a TCP handshake agrees to talk, then a TLS handshake sets up encryption. Each one is a full <b>round trip</b>: there and back.',
        'One round trip here is 30 ms, so the connection alone costs 60 ms — before the page has even been asked for.',
      ],
      callout: { type: 'key', text: 'Round-trip time (RTT) depends on distance and the network path, not on how powerful your server is.' },
      changes: [{ op: '+', text: 'Web server' }, { op: '~', text: 'DNS answer cached' }, { op: '+', text: 'Handshake: 2 round trips = 60 ms' }],
      show: ['you', 'dns', 'server'], tags: { you: SHOP },
      edges: [DNS_CACHED, WEB('TCP + TLS handshake')],
      flows: [rt(['you', 'server'], { kind: 'handshake', kinds: null, count: 2, period: 1900 })],
      metrics: M(20, 60, null, null, 80),
    },
    {
      short: 'Request', tag: 'technique', title: 'Send the request',
      body: [
        'Over that open connection the browser sends <code>GET /products</code>. The server reads it, looks up the session and runs your application code.',
        'Cost: one more round trip plus about 10 ms of work on the server.',
      ],
      changes: [{ op: '+', text: 'Request: 1 round trip + 10 ms server time' }],
      edges: [DNS_CACHED, WEB('GET /products')],
      flows: [rt(['you', 'server'], { period: 2000 })],
      stats: { server: { cpu: 30 } },
      metrics: M(20, 60, 40, null, 120),
    },
    {
      short: 'Fetch data', tag: 'technique', title: 'The server asks the database',
      body: [
        'The product list isn’t stored on the web server — it lives in a <b>database</b>. The server sends a query and waits for the rows.',
        'Follow one request all the way in, and its answer all the way back out.',
      ],
      callout: { type: 'tip', text: 'Keeping data in a database and the web server stateless is exactly what lets us run many servers later on (see Scaling).' },
      changes: [{ op: '+', text: 'Database' }, { op: '+', text: 'Query: 15 ms' }],
      show: ['you', 'dns', 'server', 'db'],
      edges: [DNS_CACHED, WEB('GET /products'), DB()],
      flows: [PATH],
      metrics: M(20, 60, 55, null, 135),
    },
    {
      short: 'Response', tag: 'solution', title: 'The response comes home',
      body: [
        'The server turns the rows into HTML and sends it back; downloading it takes another 20 ms. The browser draws the page <b>155 ms</b> after you pressed Enter.',
        'Then it spots images and stylesheets in that HTML and asks for them too — over the connection it already has, so no new handshakes.',
      ],
      changes: [{ op: '+', text: 'Download: 20 ms' }, { op: '~', text: 'Page ready after 155 ms' }],
      tags: { you: { text: 'page ready · 155 ms', tone: 'green', icon: 'check' } },
      edges: [DNS_CACHED, WEB('HTML · 120 KB'), DB()],
      flows: [{ ...PATH, period: 2700 }],
      metrics: M(20, 60, 55, 20, 155),
    },
    {
      short: 'More files', tag: 'technique', title: 'One page, forty more requests',
      body: [
        'The HTML is just the beginning. It points to images, stylesheets, scripts and fonts — around <b>40 more files</b> — and the browser fetches every one.',
        'Under HTTP/1.1 a connection carried one request at a time, so browsers opened about six and queued the rest. <b>HTTP/2</b> multiplexes them all over the single connection we already have.',
      ],
      callout: { type: 'tip', text: 'Fewer, smaller files still pay off: bundle scripts, compress text (gzip/brotli), use modern image formats and lazy-load anything below the fold.' },
      changes: [{ op: '+', text: '40 more requests: images, CSS, JS, fonts' }, { op: '~', text: 'All multiplexed over one HTTP/2 connection' }, { op: '~', text: 'Fully loaded after 275 ms' }],
      tags: { you: { text: '40 files · 1 connection', tone: 'violet', icon: 'layers' } },
      edges: [DNS_CACHED, WEB('HTTP/2 · many requests at once'), DB()],
      flows: [rt(['you', 'server'], { count: 6, dur: 1500, period: 1700 })],
      stats: { server: { cpu: 35 } },
      metrics: M(20, 60, 55, 140, 275),
    },
    {
      short: 'Slow query', tag: 'problem', title: 'Case: one slow query',
      body: [
        'A new “recommended for you” box goes live. On every page view its query sorts the whole product table by a score, and the database now needs <b>400 ms</b> to reply.',
        'The network and handshakes haven’t changed — yet the page jumps from 155 ms to more than half a second. Watch requests pile up at the database.',
      ],
      callout: { type: 'key', text: 'Measure before you optimise. The network is fine here; the fix belongs in the database (see the Indexes lesson).' },
      changes: [{ op: '+', text: '“Recommended” query on every page' }, { op: '~', text: 'Database time 15 → 400 ms' }, { op: '~', text: 'Total 155 → 540 ms' }],
      tags: { you: SHOP },
      states: { db: 'hot' }, badges: { db: { text: '400 ms · scanning', tone: 'red', icon: 'timer' } },
      edges: [DNS_CACHED, WEB('GET /products'), DB('ORDER BY score · 400 ms', 'bad')],
      flows: [rt(['you', 'server', 'db'], { dur: 4200, period: 4600 })],
      stats: { server: { cpu: 30 } },
      metrics: { ...M(20, 60, 440, 20, 540), server: bad('440 ms'), total: bad('540 ms') },
    },
    {
      short: 'Far away', tag: 'problem', title: 'Case: a user in Sydney',
      body: [
        'The query is fast again. But now the page is opened in Sydney while the server sits in Virginia: each round trip takes about <b>200 ms</b> instead of 30.',
        'Two handshake round trips plus the request round trip burn 600 ms before the page even starts downloading. Same server, same code — more than 4× slower.',
      ],
      callout: { type: 'tip', text: 'Remove round trips (TLS 1.3, HTTP/3, keeping connections open) and bring content closer to users (CDNs and extra regions — Module 02).' },
      changes: [{ op: '~', text: 'User in Sydney · 200 ms per round trip' }, { op: '~', text: 'Connect 60 → 400 ms' }, { op: '~', text: 'Total 155 → 705 ms' }],
      show: ['far', 'dns', 'server', 'db'], states: {}, badges: {},
      tags: { far: SHOP, server: { text: 'Virginia', icon: 'globe' } },
      edges: [{ from: 'far', to: 'server', heads: 'both', label: '≈ 200 ms per round trip', tone: 'warn' }, DB()],
      flows: [rt(['far', 'server', 'db'], { dur: 4600, period: 5000 })],
      metrics: { ...M(20, 400, 225, 60, 705), connect: bad('400 ms'), total: bad('705 ms') },
    },
    {
      short: 'Recap', tag: 'recap', title: 'Where the time went',
      body: [
        'Out of 155 ms, the server and database were actually busy for only about 25 ms. The remaining <b>~130 ms</b> was messages travelling across the network.',
        '<b>DNS</b> turns names into addresses, and answers are cached. Connections cost <b>round trips</b>, so reuse them. Server code is often the smallest slice of latency — unless a <b>slow query</b> slips in. And <b>distance</b> multiplies every round trip.',
      ],
      callout: { type: 'key', text: 'Next up: Latency & Throughput — what happens to those 155 ms when thousands of users arrive at the same time.' },
      show: ['you', 'dns', 'server', 'db'],
      tags: { you: { text: 'page ready · 155 ms', tone: 'green', icon: 'check' } },
      edges: [{ ...DNS_CACHED, label: '20 ms' }, WEB('60 + 55 + 20 ms'), DB('15 ms')],
      flows: [PATH],
      panels: [{
        at: [0, 0], dx: -400, dy: -300, title: 'Where the time went', icon: 'timer',
        lines: ['DNS lookup           20 ms', 'TCP + TLS handshake  60 ms', 'request + server     55 ms', 'download             20 ms', '= total             155 ms', '# 130 ms of it is network waiting'],
      }],
      metrics: { ...M(20, 60, 55, 20, 155), total: good('155 ms') },
    },
  ],
};

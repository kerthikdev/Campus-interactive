import { rt, go, bad, warn, good } from './_helpers.js';

export default {
  stateless: {
    subtitle: 'Why any server should be able to handle any request — and where the state goes instead.',
    minutes: 8, level: 'Beginner',
    metrics: [
      { id: 'servers', label: 'Servers', icon: 'server' },
      { id: 'logouts', label: 'Surprise logouts', icon: 'alert' },
      { id: 'balance', label: 'Load spread', icon: 'split' },
    ],
    legend: [{ kind: 'request', label: 'request' }, { kind: 'response', label: 'response' }, { kind: 'fail', label: 'rejected' }],
    nodes: {
      users: { kind: 'users', x: 0, y: 0, label: 'users', crowd: 6 },
      lb: { kind: 'lb', x: 6, y: 0, label: 'LB' },
      a: { kind: 'server', x: 12, y: -4, label: 'Server A' },
      b: { kind: 'server', x: 12, y: 3, label: 'Server B' },
      store: { kind: 'cache', x: 18, y: 0, label: 'Session', sub: 'store' },
    },
    learn: [
      { text: 'How in-memory sessions break load balancing', at: 0 },
      { text: 'Why sticky sessions are a fragile fix', at: 2 },
      { text: 'Shared session stores and signed tokens', at: 4 },
    ],
    steps: [
      {
        short: 'Logged out', tag: 'problem', title: 'Logged in… then logged out',
        body: [
          'You log in. Server A remembers your session <b>in its own memory</b>. Your next click goes to Server B — which has never heard of you.',
          'From the user’s view: random logouts, empty carts, lost form data.',
        ],
        show: ['users', 'lb', 'a', 'b'], edges: [['users', 'lb'], ['lb', 'a'], ['lb', 'b']],
        flows: [rt(['users', 'lb', 'a'], { period: 3600 }), go(['users', 'lb', 'b'], 'fail', { delay: 1800, period: 3600, label: 'who are you?', labelSeg: 1, labelTone: 'bad' })],
        badges: { a: { text: 'session: alice', tone: 'ok' } },
        metrics: { servers: '2', logouts: bad('frequent'), balance: '50 / 50' },
      },
      {
        short: 'Sticky', tag: 'tradeoff', title: 'Sticky sessions',
        body: [
          'Quick fix: tell the load balancer to always send the same user to the same server (via a cookie or IP hash).',
          'It works — but load gets lumpy. Heavy users pile up on one server, and you can’t move them.',
        ],
        flows: [rt(['users', 'lb', 'a'], { count: 4, period: 2400 })],
        states: { a: 'hot' }, stats: { a: { cpu: 88 }, b: { cpu: 21 } },
        metrics: { logouts: '0', balance: warn('80 / 20') },
      },
      {
        short: 'Restart', tag: 'problem', title: 'A restarts — everyone’s logged out',
        body: [
          'Deploy day. Server A restarts and every session in its memory vanishes. Thousands of users are kicked out at once.',
          'Sticky sessions also make autoscaling awkward: you can’t remove a server without dropping its users.',
        ],
        states: { a: 'down' }, badges: { a: 'sessions lost' }, stats: { b: { cpu: 60 } },
        flows: [go(['users', 'lb', 'a'], 'fail', { count: 3, period: 2000 })],
        metrics: { logouts: bad('12,000'), balance: '0 / 100' },
      },
      {
        short: 'Shared store', tag: 'solution', title: 'Move the state out',
        body: [
          'Keep sessions in a shared, fast store like <b>Redis</b>. Each server looks up the session by ID on every request.',
          'Servers become <b>stateless</b>: interchangeable, restartable, and easy to add or remove.',
        ],
        callout: { type: 'key', text: 'Stateless servers + external state is the pattern that makes horizontal scaling work.' },
        changes: [{ op: '+', text: 'Session store' }, { op: '~', text: 'Servers hold no user state' }],
        show: ['users', 'lb', 'a', 'b', 'store'], edges: [['users', 'lb'], ['lb', 'a'], ['lb', 'b'], ['a', 'store'], ['b', 'store']],
        states: {}, badges: {},
        flows: [rt(['users', 'lb', 'a', 'store'], { period: 3600 }), rt(['users', 'lb', 'b', 'store'], { period: 3600, delay: 1800 })],
        stats: { a: { cpu: 45 }, b: { cpu: 46 } },
        metrics: { logouts: good('0'), balance: good('50 / 50') },
      },
      {
        short: 'Tokens', tag: 'technique', title: 'Or carry the state in a token',
        body: [
          'Another option: put the session data in a <b>signed token</b> (e.g. a JWT) that the browser sends on each request. Servers verify the signature — no lookup needed.',
          'Trade-off: tokens are hard to revoke before they expire, so keep them short-lived.',
        ],
        show: ['users', 'lb', 'a', 'b'], edges: [['users', 'lb'], ['lb', 'a'], ['lb', 'b']],
        flows: [rt(['users', 'lb', 'a'], { period: 2400, label: 'Authorization: Bearer eyJ…' }), rt(['users', 'lb', 'b'], { period: 2400, delay: 1200 })],
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          'Don’t keep user state in a server’s memory. Put it in a shared store (Redis, the database) or a signed token.',
          'Then any server can handle any request: load spreads evenly, deploys don’t log people out, and autoscaling just works.',
        ],
        callout: { type: 'key', text: 'Next: Caching — keeping hot data close.' },
        show: ['users', 'lb', 'a', 'b', 'store'], edges: [['users', 'lb'], ['lb', 'a'], ['lb', 'b'], ['a', 'store'], ['b', 'store']],
        flows: [rt(['users', 'lb', 'a', 'store']), rt(['users', 'lb', 'b', 'store'], { delay: 1400 })],
      },
    ],
  },

  cdn: {
    subtitle: 'Serve files from a server near each user instead of one far-away origin.',
    minutes: 9, level: 'Beginner',
    metrics: [
      { id: 'latency', label: 'Image latency', icon: 'timer' },
      { id: 'hit', label: 'Edge hit rate', icon: 'target' },
      { id: 'origin', label: 'Origin load', icon: 'server' },
    ],
    legend: [{ kind: 'request', label: 'request' }, { kind: 'response', label: 'response' }, { kind: 'fail', label: 'stale' }],
    nodes: {
      syd: { kind: 'client', x: 0, y: 0, label: 'you · Sydney' },
      edgeSyd: { kind: 'cdn', x: 6, y: 0, label: 'Edge', sub: 'Sydney' },
      origin: { kind: 'server', x: 15, y: -4, label: 'Origin', sub: 'Virginia' },
      lon: { kind: 'client', x: 9, y: -14, label: 'you · London' },
      edgeLon: { kind: 'cdn', x: 12, y: -10, label: 'Edge', sub: 'London' },
    },
    learn: [
      { text: 'Why distance dominates static file latency', at: 0 },
      { text: 'How edge caches serve hits and fill misses', at: 2 },
      { text: 'Invalidation with versioned file names', at: 4 },
      { text: 'CDNs as a shield for your origin', at: 5 },
    ],
    steps: [
      {
        short: 'Far away', tag: 'problem', title: 'Every image crosses the planet',
        body: [
          'Your servers are in Virginia. A user in Sydney loads a page with 40 images, each a ~250 ms round trip away.',
          'Even with parallel requests, the page feels sluggish — and every byte costs you origin bandwidth.',
        ],
        show: ['syd', 'origin'], edges: [['syd', 'origin', 'long']],
        flows: [rt(['syd', 'origin'], { count: 2, dur: 3200, period: 3600, label: '≈ 250 ms each', labelTone: 'warn' })],
        stats: { origin: { cpu: 70 } },
        metrics: { latency: bad('250 ms'), hit: '—', origin: warn('100%') },
      },
      {
        short: 'Edge', tag: 'solution', title: 'Add an edge server nearby',
        body: [
          'A <b>CDN</b> (content delivery network) runs cache servers in hundreds of cities. Your user’s request goes to the closest one.',
          'First time, the edge doesn’t have the file: a <b>miss</b>. It fetches from the origin once and keeps a copy.',
        ],
        changes: [{ op: '+', text: 'Sydney edge' }],
        show: ['syd', 'edgeSyd', 'origin'], edges: [['syd', 'edgeSyd'], ['edgeSyd', 'origin', 'long']],
        flows: [rt(['syd', 'edgeSyd', 'origin'], { dur: 3600, period: 4200, label: 'miss → fetch once', labelSeg: 1 })],
        metrics: { latency: '270 ms', hit: '0%' },
      },
      {
        short: 'Hit', tag: 'technique', title: 'Every later request is a hit',
        body: [
          'Now the Sydney edge has the image. The next million Sydney visitors get it from a few kilometres away in <b>~20 ms</b>.',
          'The origin doesn’t even see those requests.',
        ],
        callout: { type: 'key', text: 'A CDN is a cache — positioned by geography instead of by memory speed.' },
        flows: [rt(['syd', 'edgeSyd'], { count: 4, period: 1600, label: 'hit · 20 ms' })],
        stats: { origin: { cpu: 8 } },
        metrics: { latency: good('20 ms'), hit: good('96%'), origin: good('4%') },
      },
      {
        short: 'Worldwide', tag: 'technique', title: 'Edges everywhere',
        body: [
          'A London user is served by the London edge, a Tokyo user by Tokyo. Each edge fills itself from the origin on demand.',
          'Users everywhere get local speed; you still run one origin.',
        ],
        show: ['syd', 'edgeSyd', 'origin', 'lon', 'edgeLon'], edges: [['syd', 'edgeSyd'], ['edgeSyd', 'origin', 'long'], ['lon', 'edgeLon'], ['edgeLon', 'origin']],
        flows: [rt(['syd', 'edgeSyd'], { count: 2, period: 1800 }), rt(['lon', 'edgeLon'], { count: 2, period: 1800, delay: 400 })],
      },
      {
        short: 'Stale', tag: 'tradeoff', title: 'Updating cached files',
        body: [
          'You ship a new <code>app.js</code>, but edges keep serving the old one until their cache expires. Users get a broken mix.',
          'Fix: put a content hash in the file name — <code>app.3f9a1c.js</code>. A new version is a new URL, so it can be cached forever.',
        ],
        callout: { type: 'tip', text: 'Long TTL + versioned names for assets; short TTL (or no CDN) for HTML that points to them.' },
        flows: [rt(['syd', 'edgeSyd'], { kinds: ['request', 'fail'], count: 2, period: 1800, label: 'app.js (old!)', labelTone: 'bad' })],
        badges: { edgeSyd: { text: 'TTL 7 days', tone: 'warn' } },
      },
      {
        short: 'Shield', tag: 'insight', title: 'A shield for your origin',
        body: [
          'Because edges absorb most traffic, a viral spike — or a DDoS attack — mostly hits the CDN’s huge network, not your servers.',
          'Many CDNs also terminate TLS and filter bad traffic at the edge.',
        ],
        badges: {},
        flows: [go(['syd', 'edgeSyd'], 'request', { count: 6, period: 1400 }), go(['lon', 'edgeLon'], 'request', { count: 6, period: 1400, delay: 300 })],
        stats: { origin: { cpu: 6 } },
        metrics: { origin: good('3%') },
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          'CDNs cache content in edge locations close to users: lower latency, less origin load, protection from spikes.',
          'Cache static assets with long TTLs and versioned file names; fetch dynamic content from the origin.',
        ],
        callout: { type: 'key', text: 'Next chapter: Data & Storage.' },
        flows: [rt(['syd', 'edgeSyd']), rt(['lon', 'edgeLon'], { delay: 700 }), rt(['edgeLon', 'origin'], { period: 6000 })],
      },
    ],
  },
};

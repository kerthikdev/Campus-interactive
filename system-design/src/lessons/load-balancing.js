// Lesson: one front door for many servers.
export default {
  subtitle: 'One front door for many servers — and the rules that decide who gets which request.',
  minutes: 11,
  level: 'Beginner',
  metrics: [
    { id: 'rps', label: 'Requests / s', icon: 'activity' },
    { id: 'latency', label: 'p95 latency', icon: 'timer' },
    { id: 'errors', label: 'Errors', icon: 'alert' },
    { id: 'healthy', label: 'Healthy servers', icon: 'heart' },
  ],
  legend: [
    { kind: 'request', label: 'request' },
    { kind: 'heavy', label: 'heavy request' },
    { kind: 'handshake', label: 'health check' },
    { kind: 'fail', label: 'failed request' },
  ],
  nodes: {
    users: { kind: 'users', x: 0, y: 0, label: '200,000 users', crowd: 14 },
    lb: { kind: 'lb', x: 1.5, y: -9, label: 'Load Balancer' },
    a: { kind: 'server', x: -4.5, y: -16, label: 'Server A' },
    b: { kind: 'server', x: 1.5, y: -16, label: 'Server B' },
    c: { kind: 'server', x: 7.5, y: -16, label: 'Server C' },
  },
  learn: [
    { text: 'Why a pool of servers needs one front door', at: 1 },
    { text: 'Round robin vs least connections', at: 4 },
    { text: 'Health checks that route around failure', at: 6 },
    { text: 'Keeping the balancer itself from being a SPOF', at: 7 },
  ],
  steps: [
    {
      short: 'Hot spot', tag: 'problem', title: 'Three servers, one doing all the work',
      body: [
        'You added servers, but clients still connect to whichever address they remember. Server A is drowning while B and C sit idle.',
        'More servers don’t help unless traffic is actually <b>spread</b> across them.',
      ],
      show: ['users', 'a', 'b', 'c'], edges: [['users', 'a']],
      flows: [{ path: ['users', 'a'], kind: 'request', count: 6, period: 1400 }],
      states: { a: 'hot' }, stats: { a: { cpu: 97 }, b: { cpu: 3 }, c: { cpu: 2 } }, badges: { a: '64 queued' },
      metrics: { rps: '3,000', latency: { v: '1.4 s', tone: 'bad' }, errors: { v: '4%', tone: 'warn' }, healthy: '3 / 3' },
    },
    {
      short: 'Add LB', tag: 'solution', title: 'Add a load balancer',
      body: [
        'Put a <b>load balancer</b> in front. Clients only ever talk to its one address; it forwards each request to a server behind it.',
        'Servers can now come and go without clients ever knowing.',
      ],
      changes: [{ op: '+', text: 'Load balancer' }],
      show: ['users', 'lb', 'a', 'b', 'c'], states: {}, badges: {},
      edges: [['users', 'lb'], ['lb', 'a'], ['lb', 'b'], ['lb', 'c']],
      flows: [{ path: ['users', 'lb'], kind: 'request', count: 4, period: 1600 }],
      stats: { a: { cpu: 34 }, b: { cpu: 33 }, c: { cpu: 35 } },
      metrics: { latency: { v: '90 ms', tone: 'good' }, errors: '0%' },
    },
    {
      short: 'Round robin', tag: 'technique', title: 'Round robin: take turns',
      body: [
        'The simplest rule: A, then B, then C, then A again. No state, no measurement, perfectly even <i>counts</i>.',
        'If every request costs the same, this works beautifully.',
      ],
      flows: [
        { path: ['users', 'lb', 'a'], kind: 'request', period: 2100 },
        { path: ['users', 'lb', 'b'], kind: 'request', period: 2100, delay: 700 },
        { path: ['users', 'lb', 'c'], kind: 'request', period: 2100, delay: 1400 },
      ],
    },
    {
      short: 'Heavy work', tag: 'problem', title: 'When requests aren’t equal',
      body: [
        'Real traffic is lumpy. A page view takes 5 ms; a report export takes 5 seconds. Round robin counts <i>requests</i>, not <i>work</i>.',
        'Here every third request is heavy, and by bad luck they all land on Server B.',
      ],
      callout: { type: 'warn', text: 'Round robin has no idea how busy a server actually is.' },
      changes: [{ op: '+', text: 'Heavy requests' }, { op: '~', text: 'Server B CPU 33% → 97%' }],
      flows: [
        { path: ['users', 'lb', 'a'], kind: 'request', period: 2100 },
        { path: ['users', 'lb', 'b'], kind: 'heavy', period: 2100, delay: 700 },
        { path: ['users', 'lb', 'c'], kind: 'request', period: 2100, delay: 1400 },
      ],
      states: { b: 'hot' }, badges: { b: '23 queued' },
      stats: { a: { cpu: 24 }, b: { cpu: 97 }, c: { cpu: 25 } },
      metrics: { latency: { v: '1.2 s', tone: 'bad' }, errors: { v: '3%', tone: 'warn' } },
    },
    {
      short: 'Least conns', tag: 'solution', title: 'Least connections',
      body: [
        'Smarter rule: send each request to the server with the <b>fewest requests in flight</b>. Busy servers naturally get fewer new ones.',
        'Heavy jobs now spread out instead of piling up.',
      ],
      changes: [{ op: '~', text: 'Server B CPU 97% → 58%' }],
      flows: [
        { path: ['users', 'lb', 'a'], kind: 'heavy', period: 2100 },
        { path: ['users', 'lb', 'b'], kind: 'request', period: 2100, delay: 700 },
        { path: ['users', 'lb', 'c'], kind: 'request', period: 2100, delay: 1400 },
        { path: ['users', 'lb', 'c'], kind: 'heavy', period: 4200, delay: 2800 },
      ],
      states: {}, badges: {},
      stats: { a: { cpu: 55 }, b: { cpu: 58 }, c: { cpu: 52 } },
      metrics: { latency: { v: '110 ms', tone: 'good' }, errors: '0%' },
    },
    {
      short: 'Health checks', tag: 'technique', title: 'Health checks',
      body: [
        'Every few seconds the balancer pings each server: <code>GET /health</code>. Servers that answer stay in the pool.',
        'Servers that stop answering get taken out — automatically.',
      ],
      flows: [
        { path: ['lb', 'a', 'lb'], kind: 'handshake', period: 2400 },
        { path: ['lb', 'b', 'lb'], kind: 'handshake', period: 2400, delay: 300 },
        { path: ['lb', 'c', 'lb'], kind: 'handshake', period: 2400, delay: 600 },
        { path: ['users', 'lb'], kind: 'request', count: 3, period: 1800 },
      ],
    },
    {
      short: 'Failover', tag: 'solution', title: 'A server dies — nobody notices',
      body: [
        'Server C crashes. Its health check fails twice in a row, so the balancer stops sending it traffic.',
        'A and B absorb the load. Users see, at most, one retried request.',
      ],
      callout: { type: 'tip', text: 'Keep enough headroom that the pool survives losing one server (often called N+1).' },
      changes: [{ op: '-', text: 'Server C' }, { op: '~', text: 'Healthy 3 → 2' }],
      edges: [['users', 'lb'], ['lb', 'a'], ['lb', 'b'], ['lb', 'c', 'dead']],
      flows: [
        { path: ['users', 'lb', 'a'], kind: 'request', period: 1800 },
        { path: ['users', 'lb', 'b'], kind: 'request', period: 1800, delay: 900 },
        { path: ['lb', 'c'], kind: 'fail', period: 2600 },
      ],
      states: { c: 'down' }, badges: { c: 'health check failed' },
      stats: { a: { cpu: 72 }, b: { cpu: 70 } },
      metrics: { healthy: { v: '2 / 3', tone: 'warn' }, latency: '130 ms' },
    },
    {
      short: 'Recap', tag: 'recap', title: 'Recap',
      body: [
        'A load balancer gives many servers <b>one address</b>, spreads work with a rule (round robin, least connections…), and uses <b>health checks</b> to route around failures.',
        'Don’t forget the balancer itself: run a standby pair (or a managed cloud LB) so the front door isn’t the new single point of failure.',
      ],
      callout: { type: 'key', text: 'Next: Stateless Services — why any server must be able to handle any request.' },
      edges: [['users', 'lb'], ['lb', 'a'], ['lb', 'b'], ['lb', 'c']],
      flows: [
        { path: ['users', 'lb', 'a'], kind: 'request', period: 2100 },
        { path: ['users', 'lb', 'b'], kind: 'request', period: 2100, delay: 700 },
        { path: ['users', 'lb', 'c'], kind: 'request', period: 2100, delay: 1400 },
      ],
      states: {}, badges: {},
      stats: { a: { cpu: 40 }, b: { cpu: 42 }, c: { cpu: 39 } },
      metrics: { healthy: '3 / 3', latency: { v: '90 ms', tone: 'good' } },
    },
  ],
};

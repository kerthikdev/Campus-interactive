import { rt, go, bad, warn, good } from './_helpers.js';

export default {
  // ------------------------------------------------------------------ Redundancy
  redundancy: {
    subtitle: 'Remove single points of failure so one broken part never takes everything down.',
    minutes: 10, level: 'Intermediate',
    metrics: [
      { id: 'avail', label: 'Availability', icon: 'heart' },
      { id: 'down', label: 'Downtime / yr', icon: 'timer' },
      { id: 'spof', label: 'SPOFs', icon: 'alert' },
    ],
    legend: [{ kind: 'request', label: 'request' }, { kind: 'heavy', label: 'replication' }, { kind: 'fail', label: 'failed' }],
    nodes: {
      users: { kind: 'users', x: 0, y: 0, label: 'users' },
      lb: { kind: 'lb', x: 6, y: 0, label: 'LB' },
      a: { kind: 'server', x: 12, y: -4, label: 'App A', sub: 'zone 1' },
      b: { kind: 'server', x: 12, y: 4, label: 'App B', sub: 'zone 2' },
      db: { kind: 'db', x: 18, y: -4, label: 'Primary', sub: 'zone 1' },
      db2: { kind: 'db', x: 18, y: 4, label: 'Standby', sub: 'zone 2' },
    },
    learn: [
      { text: 'Finding single points of failure', at: 0 },
      { text: 'Redundant app servers and databases', at: 2 },
      { text: 'Automatic failover', at: 3 },
      { text: 'Availability math and zones', at: 5 },
    ],
    steps: [
      {
        short: 'SPOFs', tag: 'problem', title: 'Count the single points of failure',
        body: [
          'One app server, one database. If either fails — hardware, a bad deploy, a full disk — the site is down.',
          'A <b>single point of failure</b> (SPOF) is any component with no backup.',
        ],
        show: ['users', 'a', 'db'], edges: [['users', 'a'], ['a', 'db']],
        flows: [rt(['users', 'a', 'db'])],
        badges: { a: { text: 'SPOF', tone: 'warn' }, db: { text: 'SPOF', tone: 'warn' } },
        metrics: { avail: warn('99%'), down: warn('3.6 days'), spof: bad('2') },
      },
      {
        short: 'App dies', tag: 'problem', title: 'A server dies',
        body: [
          'App A’s host loses power. Every request fails until someone notices, provisions a replacement and deploys to it.',
          'With one server, your availability is that server’s availability.',
        ],
        states: { a: 'down' }, badges: { a: 'offline', db: { text: 'SPOF', tone: 'warn' } },
        flows: [go(['users', 'a'], 'fail', { count: 3, period: 1800 })],
        metrics: { avail: bad('down') },
      },
      {
        short: 'Redundant', tag: 'solution', title: 'Redundant app servers',
        body: [
          'Run two (or more) app servers behind a load balancer, in different <b>availability zones</b> — separate data centres with their own power and network.',
          'If one dies, health checks pull it out and the other carries on.',
        ],
        changes: [{ op: '+', text: 'LB + App B in zone 2' }],
        show: ['users', 'lb', 'a', 'b', 'db'], edges: [['users', 'lb'], ['lb', 'a'], ['lb', 'b'], ['a', 'db'], ['b', 'db']],
        states: { a: 'down' }, badges: { a: 'offline', db: { text: 'SPOF', tone: 'warn' } },
        flows: [rt(['users', 'lb', 'b', 'db'], { count: 2, period: 3200 })],
        stats: { b: { cpu: 60 } },
        metrics: { avail: '99.9%', down: '8.8 hours', spof: warn('1') },
      },
      {
        short: 'Standby', tag: 'technique', title: 'A standby database',
        body: [
          'The database is the last SPOF. Add a <b>standby</b> in the other zone, receiving every change from the primary through replication.',
          'It sits ready to take over.',
        ],
        show: ['users', 'lb', 'a', 'b', 'db', 'db2'], edges: [['users', 'lb'], ['lb', 'a'], ['lb', 'b'], ['a', 'db'], ['b', 'db'], ['db', 'db2']],
        states: {}, badges: {}, stats: { a: { cpu: 35 }, b: { cpu: 34 } },
        flows: [rt(['users', 'lb', 'a', 'db'], { period: 3600 }), rt(['users', 'lb', 'b', 'db'], { period: 3600, delay: 1800 }), go(['db', 'db2'], 'heavy', { period: 1800 })],
        metrics: { spof: good('0') },
      },
      {
        short: 'Failover', tag: 'solution', title: 'Zone 1 goes dark',
        body: [
          'A whole zone fails, taking App A and the primary with it. The load balancer routes to App B; the standby is <b>promoted</b> to primary within seconds.',
          'Users might see one slow or retried request. That’s it.',
        ],
        states: { a: 'down', db: 'down' }, badges: { db2: { text: 'promoted', tone: 'ok' } },
        edges: [['users', 'lb'], ['lb', 'b'], ['b', 'db2']],
        flows: [rt(['users', 'lb', 'b', 'db2'], { count: 2, period: 3200 })],
        stats: { b: { cpu: 65 }, db2: { cpu: 50 } },
        metrics: { avail: good('99.99%'), down: good('53 min') },
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap: active-passive vs active-active',
        body: [
          'Our database is <b>active-passive</b>: the standby waits idle. App servers are <b>active-active</b>: all serve traffic. Active-active uses capacity better but needs every node to handle conflicts or shared state.',
          'Each extra “nine” costs more. 99.9% = 8.8 h/yr down, 99.99% = 53 min, 99.999% = 5 min. Pick what the business needs.',
        ],
        callout: { type: 'key', text: 'Next: Rate Limiting.' },
        states: {}, badges: {}, stats: {},
        edges: [['users', 'lb'], ['lb', 'a'], ['lb', 'b'], ['a', 'db'], ['b', 'db'], ['db', 'db2']],
        flows: [rt(['users', 'lb', 'a', 'db'], { period: 3600 }), rt(['users', 'lb', 'b', 'db'], { period: 3600, delay: 1800 }), go(['db', 'db2'], 'heavy', { period: 1800 })],
      },
    ],
  },

  // ------------------------------------------------------------------ Rate limiting
  'rate-limiting': {
    subtitle: 'Cap how fast any one client can call you — protecting the service for everyone else.',
    minutes: 9, level: 'Intermediate',
    metrics: [
      { id: 'incoming', label: 'Incoming', icon: 'activity' },
      { id: 'allowed', label: 'Allowed', icon: 'check' },
      { id: 'cpu', label: 'API CPU', icon: 'gauge' },
    ],
    legend: [{ kind: 'request', label: 'request' }, { kind: 'response', label: 'response' }, { kind: 'fail', label: '429 rejected' }],
    nodes: {
      users: { kind: 'users', x: 0, y: 3, label: 'users' },
      bot: { kind: 'client', x: 0, y: -5, label: 'scraper bot' },
      limiter: { kind: 'gateway', x: 6, y: 0, label: 'Limiter' },
      api: { kind: 'server', x: 12, y: 0, label: 'API' },
      redis: { kind: 'cache', x: 8, y: -7, label: 'Counters', sub: 'Redis' },
    },
    learn: [
      { text: 'Why one client can hurt everyone', at: 0 },
      { text: 'The token bucket algorithm', at: 2 },
      { text: 'Window-based counters', at: 3 },
      { text: 'Rate limiting across many servers', at: 4 },
    ],
    steps: [
      {
        short: 'Flood', tag: 'problem', title: 'One client floods the API',
        body: [
          'A buggy script — or a scraper — sends 10,000 requests per second. The API maxes out and real users get timeouts.',
          'One misbehaving client shouldn’t be able to take down the service.',
        ],
        show: ['users', 'bot', 'api'], edges: [['users', 'api'], ['bot', 'api', 'hot']],
        flows: [go(['bot', 'api'], 'request', { count: 10, period: 1400 }), go(['users', 'api'], 'fail', { period: 2000 })],
        states: { api: 'hot' }, stats: { api: { cpu: 99 } },
        metrics: { incoming: bad('10,200 /s'), allowed: '100%', cpu: bad('99%') },
      },
      {
        short: 'Limiter', tag: 'solution', title: 'Add a rate limiter',
        body: [
          'Put a limiter in front (often in the API gateway). Each client — by API key, user or IP — gets a budget, e.g. 100 requests per minute.',
          'Over budget? Respond <code>429 Too Many Requests</code> with a <code>Retry-After</code> header. Cheap to reject, so the API stays healthy.',
        ],
        changes: [{ op: '+', text: 'Rate limiter' }],
        show: ['users', 'bot', 'limiter', 'api'], edges: [['users', 'limiter'], ['bot', 'limiter'], ['limiter', 'api']],
        flows: [rt(['bot', 'limiter'], { kinds: ['request', 'fail'], count: 8, period: 1400 }), rt(['users', 'limiter', 'api'], { count: 2, period: 2400 })],
        states: {}, stats: { api: { cpu: 30 } },
        metrics: { incoming: warn('10,200 /s'), allowed: good('2%'), cpu: good('30%') },
      },
      {
        short: 'Token bucket', tag: 'technique', title: 'Token bucket',
        body: [
          'Each client has a bucket holding up to N tokens, refilled at a steady rate (say 10 per second). Each request takes a token; an empty bucket means 429.',
          'It allows short <b>bursts</b> (up to N at once) while enforcing the average rate. Most APIs use this.',
        ],
        badges: { limiter: { text: 'bucket: 7 / 20 tokens', tone: 'ok' } },
        flows: [rt(['users', 'limiter', 'api'], { count: 3, period: 2000 })],
      },
      {
        short: 'Windows', tag: 'technique', title: 'Fixed and sliding windows',
        body: [
          '<b>Fixed window</b>: count requests per calendar minute. Simple, but a client can send 2× the limit across a minute boundary.',
          '<b>Sliding window</b>: weight the previous window’s count by how much of it overlaps the last 60 s. Smoother, still cheap.',
        ],
        badges: { limiter: { text: 'sliding window 60 s', tone: 'ok' } },
        flows: [rt(['bot', 'limiter'], { kinds: ['request', 'fail'], count: 4, period: 1800 }), rt(['users', 'limiter', 'api'], { period: 2400 })],
      },
      {
        short: 'Distributed', tag: 'technique', title: 'Limits across many servers',
        body: [
          'With 10 limiter instances, each keeping its own count, a client gets 10× the limit. Store counters in a shared, fast store like <b>Redis</b> with atomic increments.',
          'To avoid an extra hop per request, some systems sync local counts periodically and accept slight overshoot.',
        ],
        show: ['users', 'bot', 'limiter', 'api', 'redis'], edges: [['users', 'limiter'], ['bot', 'limiter'], ['limiter', 'api'], ['limiter', 'redis']],
        badges: {},
        flows: [rt(['limiter', 'redis'], { count: 3, period: 1800, label: 'INCR key:bot' }), rt(['users', 'limiter', 'api'], { period: 2400 })],
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          'Rate limiting protects shared capacity and enforces fair use. Key it by API key, user or IP; return 429 with Retry-After.',
          'Token bucket for burst-friendly limits; shared counters for consistency across servers. Clients should back off when limited.',
        ],
        callout: { type: 'key', text: 'Next: Timeouts & Retries.' },
        flows: [rt(['bot', 'limiter'], { kinds: ['request', 'fail'], count: 4, period: 1800 }), rt(['users', 'limiter', 'api'], { count: 2, period: 2400 }), rt(['limiter', 'redis'], { period: 1800 })],
      },
    ],
  },

  // ------------------------------------------------------------------ Timeouts & retries
  'timeouts-retries': {
    subtitle: 'Fail fast, retry carefully, and stop calling a service that’s already on fire.',
    minutes: 10, level: 'Intermediate',
    metrics: [
      { id: 'threads', label: 'Busy threads', icon: 'server' },
      { id: 'load', label: 'Load on Payments', icon: 'activity' },
      { id: 'breaker', label: 'Circuit', icon: 'zap' },
    ],
    legend: [{ kind: 'request', label: 'call' }, { kind: 'response', label: 'response' }, { kind: 'fail', label: 'timeout / error' }],
    nodes: {
      users: { kind: 'users', x: 0, y: 0, label: 'users' },
      api: { kind: 'server', x: 6, y: 0, label: 'Checkout' },
      pay: { kind: 'server', x: 12, y: 0, label: 'Payments', tone: 'queue' },
    },
    learn: [
      { text: 'Why missing timeouts cause cascading failures', at: 0 },
      { text: 'Exponential backoff with jitter', at: 2 },
      { text: 'Circuit breakers', at: 4 },
      { text: 'Idempotency keys for safe retries', at: 5 },
    ],
    steps: [
      {
        short: 'Hang', tag: 'problem', title: 'A slow dependency drags you down',
        body: [
          'Payments starts taking 60 seconds to respond. Checkout has no timeout, so every request sits waiting, holding a thread.',
          'Soon all of Checkout’s threads are stuck — and even pages that don’t need Payments stop working. A <b>cascading failure</b>.',
        ],
        show: ['users', 'api', 'pay'], edges: [['users', 'api'], ['api', 'pay', 'hot']],
        flows: [go(['users', 'api', 'pay'], 'request', { count: 6, dur: 3000, period: 1800 })],
        states: { pay: 'hot', api: 'hot' }, badges: { api: '200 / 200 threads stuck' },
        metrics: { threads: bad('100%'), load: '1×', breaker: '—' },
      },
      {
        short: 'Timeouts', tag: 'solution', title: 'Always set a timeout',
        body: [
          'Give every network call a deadline — say 2 seconds for Payments. After that, give up, free the thread and return an error (or a fallback).',
          'Checkout stays responsive for everything else.',
        ],
        callout: { type: 'warn', text: 'Many HTTP clients default to no timeout, or minutes. Set them explicitly.' },
        states: { pay: 'hot' }, badges: { api: { text: 'timeout 2 s', tone: 'ok' } },
        flows: [rt(['api', 'pay'], { kinds: ['request', 'fail'], count: 3, period: 2000, label: 'gave up after 2 s', labelTone: 'warn' }), rt(['users', 'api'], { period: 2000 })],
        metrics: { threads: good('20%') },
      },
      {
        short: 'Backoff', tag: 'technique', title: 'Retry with backoff and jitter',
        body: [
          'Many failures are brief blips, so retrying helps. But wait between attempts, doubling each time: 100 ms, 200 ms, 400 ms… (<b>exponential backoff</b>).',
          'Add random <b>jitter</b> so a thousand clients don’t retry at the exact same instant. Cap the number of attempts.',
        ],
        states: {}, badges: {},
        flows: [rt(['api', 'pay'], { kinds: ['request', 'fail'], period: 4000 }), rt(['api', 'pay'], { period: 4000, delay: 1600, label: 'retry after 200 ms ± jitter' })],
      },
      {
        short: 'Storm', tag: 'problem', title: 'Retry storms',
        body: [
          'Payments is overloaded. Every caller retries 3 times, so Payments now gets <b>4× the traffic</b> — exactly when it can least handle it. It never recovers.',
          'Retries on top of retries (each layer retrying) multiply this further.',
        ],
        states: { pay: 'hot' }, stats: { pay: { cpu: 100 } },
        flows: [go(['api', 'pay'], 'request', { count: 10, period: 1400 }), go(['pay', 'api'], 'fail', { count: 4, period: 1400, delay: 500 })],
        metrics: { load: bad('4×') },
      },
      {
        short: 'Breaker', tag: 'solution', title: 'Circuit breaker',
        body: [
          'A <b>circuit breaker</b> counts failures. Past a threshold it <b>opens</b>: calls fail instantly without touching Payments, giving it room to recover.',
          'After a cooldown it lets a few test calls through (<b>half-open</b>). If they succeed, it closes again.',
        ],
        badges: { api: { text: 'circuit OPEN', tone: 'bad' } }, stats: { pay: { cpu: 30 } }, states: {},
        edges: [['users', 'api'], ['api', 'pay', 'dead']],
        flows: [rt(['users', 'api'], { count: 2, period: 1800, label: '“payments busy, try soon”' })],
        metrics: { load: good('0×'), breaker: warn('open') },
      },
      {
        short: 'Idempotency', tag: 'technique', title: 'Safe retries with idempotency keys',
        body: [
          'Did a timed-out charge actually go through? Retrying might charge the customer twice.',
          'Send an <b>idempotency key</b> (a unique ID per checkout) with each attempt. Payments stores the result per key and returns the same result for repeats instead of charging again.',
        ],
        badges: { pay: { text: 'key ck_91f… seen → same result', tone: 'ok' } },
        edges: [['users', 'api'], ['api', 'pay']],
        flows: [rt(['api', 'pay'], { period: 3000, label: 'Idempotency-Key: ck_91f…' })],
        metrics: { breaker: good('closed'), load: '1×' },
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          'Every remote call gets a <b>timeout</b>. Retry only transient errors, with <b>exponential backoff and jitter</b> and a cap.',
          'Use <b>circuit breakers</b> to stop hammering failing services, and <b>idempotency keys</b> so retries can’t duplicate side effects.',
        ],
        callout: { type: 'key', text: 'Next: Observability — knowing when any of this is happening.' },
        badges: {},
        flows: [rt(['users', 'api', 'pay'])],
      },
    ],
  },

  // ------------------------------------------------------------------ Observability
  observability: {
    subtitle: 'Metrics, logs and traces: being able to answer “what’s wrong?” in minutes, not hours.',
    minutes: 9, level: 'Intermediate',
    metrics: [
      { id: 'rate', label: 'Rate', icon: 'activity' },
      { id: 'errors', label: 'Errors', icon: 'alert' },
      { id: 'duration', label: 'p99 duration', icon: 'timer' },
    ],
    legend: [{ kind: 'request', label: 'request' }, { kind: 'response', label: 'response' }, { kind: 'heavy', label: 'telemetry' }],
    nodes: {
      users: { kind: 'users', x: 0, y: 0, label: 'users' },
      api: { kind: 'server', x: 6, y: 0, label: 'API' },
      orders: { kind: 'server', x: 12, y: 0, label: 'Orders' },
      db: { kind: 'db', x: 18, y: 0, label: 'Database' },
      mon: { kind: 'monitor', x: 12, y: -8, label: 'Monitoring' },
    },
    learn: [
      { text: 'The three pillars: metrics, logs, traces', at: 3 },
      { text: 'RED metrics for every service', at: 1 },
      { text: 'Structured logs', at: 2 },
      { text: 'Alerting on SLOs', at: 4 },
    ],
    steps: [
      {
        short: 'Blind', tag: 'problem', title: '“The site is slow”',
        body: [
          'A customer complains. Is it the API? Orders? The database? The network? Without data you’re guessing, SSH-ing into boxes and tailing files.',
          'Observability means the system tells you what’s wrong.',
        ],
        show: ['users', 'api', 'orders', 'db'], edges: [['users', 'api'], ['api', 'orders'], ['orders', 'db']],
        flows: [rt(['users', 'api', 'orders', 'db'], { dur: 4400, period: 4800 })],
        badges: { api: { text: '?', tone: 'warn' }, orders: { text: '?', tone: 'warn' }, db: { text: '?', tone: 'warn' } },
        metrics: { rate: '?', errors: '?', duration: '?' },
      },
      {
        short: 'Metrics', tag: 'technique', title: 'Metrics: numbers over time',
        body: [
          'Every service exports counters and histograms to a monitoring system. Start with <b>RED</b>: <b>R</b>ate (requests/s), <b>E</b>rrors, <b>D</b>uration (latency percentiles).',
          'Dashboards instantly show which service changed, and when.',
        ],
        show: ['users', 'api', 'orders', 'db', 'mon'], edges: [['users', 'api'], ['api', 'orders'], ['orders', 'db'], ['api', 'mon'], ['orders', 'mon'], ['db', 'mon']],
        badges: { orders: { text: 'p99 2.4 s ↑', tone: 'bad' } },
        flows: [rt(['users', 'api', 'orders', 'db'], { dur: 3600, period: 4000 }), go(['api', 'mon'], 'heavy', { period: 2000 }), go(['orders', 'mon'], 'heavy', { period: 2000, delay: 500 }), go(['db', 'mon'], 'heavy', { period: 2000, delay: 1000 })],
        metrics: { rate: '1,200 /s', errors: '0.4%', duration: bad('2.4 s') },
      },
      {
        short: 'Logs', tag: 'technique', title: 'Logs: what happened, in detail',
        body: [
          'Metrics say <i>that</i> Orders is slow; logs say <i>why</i>. Write <b>structured</b> logs (JSON with fields like <code>request_id</code>, <code>user_id</code>, <code>duration_ms</code>) and ship them to a central store.',
          'Now you can search “all slow requests for user 42 in the last hour”.',
        ],
        badges: { orders: { text: 'WARN slow query 2.3 s', tone: 'warn' } },
        flows: [go(['orders', 'mon'], 'heavy', { count: 3, period: 1800, label: '{"level":"warn","ms":2300}' })],
      },
      {
        short: 'Traces', tag: 'technique', title: 'Traces: follow one request',
        body: [
          'A <b>trace</b> follows one request across every service, with a timed <b>span</b> per hop, linked by a trace ID passed in headers.',
          'The waterfall shows it at a glance: 2.3 of the 2.4 seconds are one database query in Orders.',
        ],
        badges: { api: { text: 'span 2.4 s', tone: 'warn' }, orders: { text: 'span 2.35 s', tone: 'warn' }, db: { text: 'span 2.3 s', tone: 'bad' } },
        states: { db: 'hot' },
        flows: [rt(['users', 'api', 'orders', 'db'], { dur: 3600, period: 4000, label: 'trace-id: 7f3a…' })],
      },
      {
        short: 'Alerts', tag: 'solution', title: 'Alert on what users feel',
        body: [
          'Define <b>SLOs</b> (service level objectives), e.g. “99.9% of requests succeed in under 300 ms over 30 days”. Alert when you’re burning through that error budget too fast.',
          'Alert on symptoms (errors, latency), not every CPU spike — or people learn to ignore alerts.',
        ],
        states: {}, badges: { mon: { text: '🔔 SLO burn rate high', tone: 'bad' } },
        flows: [go(['api', 'mon'], 'heavy', { period: 2000 }), go(['orders', 'mon'], 'heavy', { period: 2000, delay: 700 })],
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          '<b>Metrics</b> tell you something is wrong, <b>traces</b> tell you where, <b>logs</b> tell you why. Propagate a request ID through all three.',
          'Alert on SLOs that reflect user experience. Tools: Prometheus/Grafana, OpenTelemetry, Datadog, Honeycomb.',
        ],
        callout: { type: 'key', text: 'Next chapter: Architecture.' },
        badges: {},
        flows: [rt(['users', 'api', 'orders', 'db']), go(['api', 'mon'], 'heavy', { period: 2000 }), go(['orders', 'mon'], 'heavy', { period: 2000, delay: 500 }), go(['db', 'mon'], 'heavy', { period: 2000, delay: 1000 })],
        metrics: { rate: '1,200 /s', errors: good('0.1%'), duration: good('180 ms') },
      },
    ],
  },
};

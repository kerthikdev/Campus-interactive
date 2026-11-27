import { rt, go, bad, warn, good } from './_helpers.js';

export default {
  // ------------------------------------------------------------------ Microservices
  microservices: {
    subtitle: 'One deployable or many small services? What you gain, and what you pay.',
    minutes: 10, level: 'Intermediate',
    metrics: [
      { id: 'deploys', label: 'Deploys / day', icon: 'download' },
      { id: 'blast', label: 'Blast radius', icon: 'alert' },
      { id: 'complexity', label: 'Ops complexity', icon: 'layers' },
    ],
    legend: [{ kind: 'request', label: 'request' }, { kind: 'response', label: 'response' }, { kind: 'fail', label: 'failure' }],
    nodes: {
      users: { kind: 'users', x: 0, y: 0, label: 'users' },
      mono: { kind: 'server', x: 8, y: 0, s: 3.4, h: 1.8, label: 'Monolith', sub: 'users·orders·pay' },
      gw: { kind: 'gateway', x: 6, y: 0, label: 'Gateway' },
      su: { kind: 'server', x: 12, y: -6, label: 'Users' },
      so: { kind: 'server', x: 12, y: 0, label: 'Orders' },
      sp: { kind: 'server', x: 12, y: 6, label: 'Payments', tone: 'queue' },
    },
    learn: [
      { text: 'Why monoliths are a fine starting point', at: 0 },
      { text: 'When a monolith starts to hurt', at: 1 },
      { text: 'Splitting by business capability + gateway', at: 3 },
      { text: 'The costs of distribution', at: 4 },
    ],
    steps: [
      {
        short: 'Monolith', tag: 'setup', title: 'The monolith',
        body: [
          'All features live in one codebase and deploy as one unit. Function calls instead of network calls, one database, one thing to monitor.',
          'For a small team, this is usually the <b>fastest</b> way to build.',
        ],
        show: ['users', 'mono'], edges: [['users', 'mono']],
        flows: [rt(['users', 'mono'], { count: 2, period: 2000 })],
        stats: { mono: { cpu: 30 } },
        metrics: { deploys: '3', blast: 'everything', complexity: good('low') },
      },
      {
        short: 'Growing pains', tag: 'problem', title: 'Fifty engineers, one deployable',
        body: [
          'The team grows. Every change waits for a shared release train; a bug in reporting crashes checkout; the payments code can’t scale separately from everything else.',
          'Teams step on each other constantly.',
        ],
        states: { mono: 'hot' }, badges: { mono: 'memory leak in reports → all down' },
        flows: [go(['users', 'mono'], 'fail', { count: 3, period: 1800 })],
        metrics: { deploys: bad('1 / week'), blast: bad('everything') },
      },
      {
        short: 'Split', tag: 'solution', title: 'Split by business capability',
        body: [
          'Carve out services along business lines — Users, Orders, Payments — each owned by one team, with <b>its own data</b>, deployed on its own schedule.',
          'Services talk over the network through well-defined APIs or events.',
        ],
        changes: [{ op: '-', text: 'Monolith' }, { op: '+', text: '3 services' }],
        show: ['users', 'su', 'so', 'sp'], edges: [['users', 'su'], ['users', 'so'], ['users', 'sp']],
        states: {}, badges: {},
        flows: [rt(['users', 'su']), rt(['users', 'so'], { delay: 600 }), rt(['users', 'sp'], { delay: 1200 })],
        stats: {},
        metrics: { deploys: good('40'), blast: good('one service'), complexity: warn('higher') },
      },
      {
        short: 'Gateway', tag: 'technique', title: 'An API gateway in front',
        body: [
          'Clients shouldn’t need to know about every service. An <b>API gateway</b> gives one entry point and handles routing, auth, rate limits and TLS in one place.',
          'Internally, services can evolve without breaking clients.',
        ],
        show: ['users', 'gw', 'su', 'so', 'sp'], edges: [['users', 'gw'], ['gw', 'su'], ['gw', 'so'], ['gw', 'sp']],
        flows: [rt(['users', 'gw', 'su']), rt(['users', 'gw', 'so'], { delay: 600 }), rt(['users', 'gw', 'sp'], { delay: 1200 })],
      },
      {
        short: 'Costs', tag: 'tradeoff', title: 'The price of distribution',
        body: [
          'Function calls became network calls that can be slow or fail. A checkout now spans three services — no simple database transaction, harder debugging, more to deploy and monitor.',
          'You need tracing, service discovery, retries and good CI/CD before this pays off.',
        ],
        callout: { type: 'warn', text: 'A “distributed monolith” — services that must deploy together — has all the costs and none of the benefits.' },
        edges: [['users', 'gw'], ['gw', 'so'], ['so', 'su'], ['so', 'sp', 'hot']],
        flows: [rt(['users', 'gw', 'so']), rt(['so', 'su'], { delay: 700 }), rt(['so', 'sp'], { kinds: ['request', 'fail'], delay: 1400 })],
        states: { sp: 'hot' },
        metrics: { complexity: bad('high') },
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          'Start with a well-structured <b>monolith</b> (clear modules). Split out services when team size, deploy speed or independent scaling actually demand it.',
          'Split by business capability, give each service its own data, and invest in observability and automation first.',
        ],
        callout: { type: 'key', text: 'Next: Service Discovery.' },
        metrics: { complexity: warn('managed') },
        states: {}, edges: [['users', 'gw'], ['gw', 'su'], ['gw', 'so'], ['gw', 'sp']],
        flows: [rt(['users', 'gw', 'su']), rt(['users', 'gw', 'so'], { delay: 600 }), rt(['users', 'gw', 'sp'], { delay: 1200 })],
      },
    ],
  },

  // ------------------------------------------------------------------ Service discovery
  'service-discovery': {
    subtitle: 'How services find each other when instances come and go every few minutes.',
    minutes: 8, level: 'Intermediate',
    metrics: [
      { id: 'instances', label: 'Healthy instances', icon: 'server' },
      { id: 'errors', label: 'Errors', icon: 'alert' },
    ],
    legend: [{ kind: 'request', label: 'call' }, { kind: 'response', label: 'response' }, { kind: 'handshake', label: 'heartbeat / lookup' }, { kind: 'fail', label: 'failed' }],
    nodes: {
      orders: { kind: 'server', x: 0, y: 0, label: 'Orders' },
      reg: { kind: 'monitor', x: 6, y: -7, label: 'Registry', icon: 'list' },
      p1: { kind: 'server', x: 12, y: -4, label: 'Payments', sub: '10.0.1.7', tone: 'queue' },
      p2: { kind: 'server', x: 12, y: 3, label: 'Payments', sub: '10.0.2.4', tone: 'queue' },
      lb: { kind: 'lb', x: 6, y: 0, label: 'Service', sub: 'VIP' },
    },
    learn: [
      { text: 'Why hard-coded addresses break', at: 0 },
      { text: 'Registration and heartbeats', at: 1 },
      { text: 'Client-side vs server-side discovery', at: 4 },
    ],
    steps: [
      {
        short: 'Moving IPs', tag: 'problem', title: 'Addresses keep changing',
        body: [
          'Payments runs on containers that autoscale, restart and move between machines. Their IP addresses change constantly.',
          'Orders has <code>10.0.1.5</code> hard-coded in config. That instance was replaced an hour ago.',
        ],
        show: ['orders', 'p1', 'p2'], edges: [['orders', 'p1', 'dead']],
        flows: [go(['orders', 'p1'], 'fail', { period: 1800, label: '10.0.1.5 → no route', labelTone: 'bad' })],
        metrics: { instances: '2', errors: bad('100%') },
      },
      {
        short: 'Register', tag: 'technique', title: 'Instances register themselves',
        body: [
          'A <b>service registry</b> (Consul, etcd, Eureka, or Kubernetes itself) keeps the live list. Each instance registers on startup — “Payments at 10.0.1.7” — and sends regular <b>heartbeats</b>.',
          'No heartbeat for a while → removed from the list.',
        ],
        show: ['orders', 'reg', 'p1', 'p2'], edges: [['p1', 'reg'], ['p2', 'reg']],
        flows: [go(['p1', 'reg'], 'handshake', { period: 2000 }), go(['p2', 'reg'], 'handshake', { period: 2000, delay: 1000 })],
        badges: { reg: { text: 'payments: 2 instances', tone: 'ok' } },
        metrics: { errors: '—' },
      },
      {
        short: 'Lookup', tag: 'technique', title: 'Look up, then call',
        body: [
          'Before calling, Orders asks the registry for Payments’ current instances (and caches the answer briefly), then picks one.',
          'This is <b>client-side discovery</b>: the caller chooses and load-balances itself.',
        ],
        edges: [['orders', 'reg'], ['orders', 'p1'], ['orders', 'p2'], ['p1', 'reg'], ['p2', 'reg']],
        flows: [rt(['orders', 'reg'], { kind: 'handshake', kinds: null, period: 4000, label: 'where is payments?' }), rt(['orders', 'p1'], { period: 4000, delay: 1600 }), rt(['orders', 'p2'], { period: 4000, delay: 2600 })],
        metrics: { errors: good('0%') },
      },
      {
        short: 'Failure', tag: 'solution', title: 'An instance dies',
        body: [
          'Instance 10.0.1.7 crashes. Its heartbeats stop, the registry drops it, and Orders’ next lookup only returns 10.0.2.4.',
          'Retries cover the few seconds in between.',
        ],
        states: { p1: 'down' }, badges: { reg: { text: 'payments: 1 instance', tone: 'warn' } },
        edges: [['orders', 'reg'], ['orders', 'p2'], ['p2', 'reg']],
        flows: [rt(['orders', 'p2'], { count: 2, period: 2400 }), go(['p2', 'reg'], 'handshake', { period: 2000 })],
        metrics: { instances: warn('1'), errors: good('0.1%') },
      },
      {
        short: 'Server-side', tag: 'technique', title: 'Server-side discovery',
        body: [
          'Alternatively, callers use one stable name — <code>payments.internal</code> — that resolves to a load balancer or virtual IP which tracks healthy instances for them.',
          'This is how Kubernetes Services and cloud load balancers work. Callers stay simple; a service mesh can add retries and mTLS too.',
        ],
        show: ['orders', 'lb', 'p1', 'p2', 'reg'], states: {}, badges: {},
        edges: [['orders', 'lb'], ['lb', 'p1'], ['lb', 'p2'], ['lb', 'reg']],
        flows: [rt(['orders', 'lb', 'p1'], { label: 'payments.internal' }), rt(['orders', 'lb', 'p2'], { delay: 1300 })],
        metrics: { instances: '2' },
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          'Never hard-code instance addresses. Instances register and heartbeat; callers look them up (client-side) or call a stable name that routes for them (server-side).',
          'On Kubernetes you mostly get this for free via Services and DNS.',
        ],
        callout: { type: 'key', text: 'Next: Sagas & Distributed Transactions.' },
        flows: [rt(['orders', 'lb', 'p1']), rt(['orders', 'lb', 'p2'], { delay: 1300 })],
      },
    ],
  },

  // ------------------------------------------------------------------ Sagas
  sagas: {
    subtitle: 'Keep data consistent across services without a single database transaction.',
    minutes: 11, level: 'Advanced',
    metrics: [
      { id: 'order', label: 'Order state', icon: 'list' },
      { id: 'money', label: 'Customer charged', icon: 'coins' },
      { id: 'stock', label: 'Stock reserved', icon: 'inbox' },
    ],
    legend: [{ kind: 'request', label: 'command' }, { kind: 'response', label: 'success' }, { kind: 'fail', label: 'failure / compensation' }],
    nodes: {
      saga: { kind: 'worker', x: 0, y: 0, label: 'Order saga', icon: 'list' },
      pay: { kind: 'server', x: 7, y: -6, label: 'Payments', tone: 'queue' },
      inv: { kind: 'server', x: 7, y: 0, label: 'Inventory' },
      ship: { kind: 'server', x: 7, y: 6, label: 'Shipping', tone: 'cdn' },
    },
    learn: [
      { text: 'Why cross-service transactions are hard', at: 0 },
      { text: 'Sagas as chains of local transactions', at: 1 },
      { text: 'Compensating actions', at: 3 },
      { text: 'Orchestration vs choreography', at: 4 },
    ],
    steps: [
      {
        short: 'No tx', tag: 'problem', title: 'No transaction spans services',
        body: [
          'Placing an order must charge the card, reserve stock and book shipping. Each lives in a different service with its own database.',
          'There’s no <code>BEGIN … COMMIT</code> across them. Two-phase commit exists but is slow, fragile and poorly supported. So what if step 3 fails after step 1 succeeded?',
        ],
        show: ['saga', 'pay', 'inv', 'ship'], edges: [['saga', 'pay'], ['saga', 'inv'], ['saga', 'ship']],
        flows: [rt(['saga', 'pay'], { period: 3000 }), rt(['saga', 'inv'], { period: 3000, delay: 400 }), rt(['saga', 'ship'], { period: 3000, delay: 800 })],
        badges: { pay: { text: 'own DB', tone: 'warn' }, inv: { text: 'own DB', tone: 'warn' }, ship: { text: 'own DB', tone: 'warn' } },
        metrics: { order: 'new', money: 'no', stock: 'no' },
      },
      {
        short: 'Saga', tag: 'solution', title: 'A saga: a chain of local steps',
        body: [
          'A <b>saga</b> breaks the work into steps, each a normal local transaction in one service. Each step has a matching <b>compensating</b> action that undoes it.',
          'Charge ↔ refund. Reserve ↔ release. Book ↔ cancel.',
        ],
        badges: { pay: { text: 'charge / refund', tone: 'ok' }, inv: { text: 'reserve / release', tone: 'ok' }, ship: { text: 'book / cancel', tone: 'ok' } },
        flows: [rt(['saga', 'pay'], { dur: 1400, period: 5400 }), rt(['saga', 'inv'], { dur: 1400, period: 5400, delay: 1600 }), rt(['saga', 'ship'], { dur: 1400, period: 5400, delay: 3200 })],
      },
      {
        short: 'Steps', tag: 'technique', title: 'Run the steps — one fails',
        body: [
          'The saga charges the card ✓, reserves stock ✓, then asks Shipping to book a courier. Shipping says no: the address is undeliverable.',
          'We now have money taken and stock held for an order that can’t ship.',
        ],
        badges: {},
        flows: [rt(['saga', 'pay'], { dur: 1400, period: 5400 }), rt(['saga', 'inv'], { dur: 1400, period: 5400, delay: 1600 }), rt(['saga', 'ship'], { kinds: ['request', 'fail'], dur: 1400, period: 5400, delay: 3200 })],
        states: { ship: 'hot' },
        metrics: { order: warn('failing'), money: bad('yes'), stock: bad('yes') },
      },
      {
        short: 'Compensate', tag: 'solution', title: 'Compensate in reverse',
        body: [
          'The saga runs compensations backwards: release the stock, refund the card, mark the order failed and tell the customer.',
          'Data is consistent again — <b>eventually</b>. For a moment, the charge was visible; sagas trade isolation for availability.',
        ],
        flows: [go(['saga', 'inv'], 'fail', { period: 3200, label: 'release stock' }), go(['saga', 'pay'], 'fail', { period: 3200, delay: 1600, label: 'refund' })],
        states: {},
        metrics: { order: 'cancelled', money: good('refunded'), stock: good('released') },
      },
      {
        short: 'Two styles', tag: 'technique', title: 'Orchestration vs choreography',
        body: [
          '<b>Orchestration</b> (shown here): a central saga coordinator tells each service what to do and tracks state. Easy to follow and change.',
          '<b>Choreography</b>: no coordinator — each service reacts to events (“payment.succeeded” → Inventory reserves). Looser coupling, but the overall flow is harder to see.',
        ],
        edges: [['saga', 'pay'], ['pay', 'inv'], ['inv', 'ship']],
        flows: [go(['saga', 'pay', 'inv', 'ship'], 'request', { dur: 3000, period: 3600, label: 'events, no conductor' })],
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          'Sagas replace distributed transactions with a sequence of local transactions plus compensations. Make every step and compensation <b>idempotent</b> and retryable.',
          'Persist saga state so it survives crashes. Tools: Temporal, AWS Step Functions, or a state table plus a message queue.',
        ],
        callout: { type: 'key', text: 'Next: Batch & Stream Processing.' },
        edges: [['saga', 'pay'], ['saga', 'inv'], ['saga', 'ship']],
        flows: [rt(['saga', 'pay'], { dur: 1400, period: 5400 }), rt(['saga', 'inv'], { dur: 1400, period: 5400, delay: 1600 }), rt(['saga', 'ship'], { dur: 1400, period: 5400, delay: 3200 })],
        metrics: { order: good('confirmed'), money: 'yes', stock: 'yes' },
      },
    ],
  },

  // ------------------------------------------------------------------ Batch & stream
  'batch-stream': {
    subtitle: 'Process data in big scheduled chunks, or continuously as each event arrives.',
    minutes: 10, level: 'Intermediate',
    metrics: [
      { id: 'fresh', label: 'Data freshness', icon: 'timer' },
      { id: 'volume', label: 'Events / day', icon: 'activity' },
      { id: 'mode', label: 'Mode', icon: 'layers' },
    ],
    legend: [{ kind: 'request', label: 'event' }, { kind: 'heavy', label: 'bulk data' }, { kind: 'response', label: 'result' }],
    nodes: {
      src: { kind: 'users', x: 0, y: 0, label: 'clicks' },
      log: { kind: 'queue', x: 6, y: 0, label: 'Event log' },
      stream: { kind: 'worker', x: 12, y: -5, label: 'Stream', sub: 'processor' },
      batch: { kind: 'worker', x: 12, y: 5, label: 'Batch job', sub: 'nightly', tone: 'dns' },
      lake: { kind: 'storage', x: 6, y: 8, label: 'Data lake' },
      wh: { kind: 'db', x: 18, y: 2, label: 'Warehouse' },
      dash: { kind: 'monitor', x: 18, y: -7, label: 'Live', sub: 'dashboard' },
    },
    learn: [
      { text: 'Batch processing', at: 1 },
      { text: 'Stream processing', at: 2 },
      { text: 'Windows and late events', at: 4 },
      { text: 'Combining both', at: 5 },
    ],
    steps: [
      {
        short: 'Firehose', tag: 'setup', title: 'A firehose of events',
        body: [
          'Every click, view and purchase becomes an event: 500 million a day. The business wants daily revenue reports and a live view of what’s trending.',
          'First, land all events in a durable <b>log</b> (e.g. Kafka).',
        ],
        show: ['src', 'log'], edges: [['src', 'log']],
        flows: [go(['src', 'log'], 'request', { count: 6, period: 1600 })],
        metrics: { volume: '500M', fresh: '—', mode: '—' },
      },
      {
        short: 'Batch', tag: 'technique', title: 'Batch: process yesterday, all at once',
        body: [
          'Events are archived to a <b>data lake</b> (cheap object storage). Every night a <b>batch job</b> (Spark, SQL in the warehouse) crunches the whole day and writes reports.',
          'Huge throughput, simple to reason about, easy to re-run. But results are hours old.',
        ],
        show: ['src', 'log', 'lake', 'batch', 'wh'], edges: [['src', 'log'], ['log', 'lake'], ['lake', 'batch'], ['batch', 'wh']],
        flows: [go(['src', 'log', 'lake'], 'request', { count: 3, period: 2000 }), go(['lake', 'batch', 'wh'], 'heavy', { period: 4000, label: 'run at 02:00' })],
        metrics: { fresh: warn('~24 h'), mode: 'batch' },
      },
      {
        short: 'Stream', tag: 'technique', title: 'Stream: process each event as it arrives',
        body: [
          'A <b>stream processor</b> (Flink, Kafka Streams) reads the log continuously, updating counts the moment events arrive.',
          'The trending dashboard is seconds behind reality, not a day.',
        ],
        show: ['src', 'log', 'stream', 'dash'], edges: [['src', 'log'], ['log', 'stream'], ['stream', 'dash']],
        flows: [go(['src', 'log', 'stream', 'dash'], 'request', { count: 4, dur: 2400, period: 1800 })],
        stats: { stream: { cpu: 55 } },
        metrics: { fresh: good('~2 s'), mode: 'stream' },
      },
      {
        short: 'Windows', tag: 'technique', title: 'Windows',
        body: [
          'Streams never end, so aggregates are computed over <b>windows</b>: “views per product per minute” (tumbling) or “in the last 5 minutes, updated every 10 s” (sliding).',
          'State for each window is kept in the processor and checkpointed so it survives restarts.',
        ],
        badges: { stream: { text: 'window 12:01–12:02', tone: 'ok' } },
      },
      {
        short: 'Late events', tag: 'tradeoff', title: 'Late and duplicate events',
        body: [
          'A phone offline in a tunnel sends its 12:01 clicks at 12:09. Was that window already published? <b>Watermarks</b> decide how long to wait for stragglers.',
          'Exactly-once results need careful checkpointing and idempotent sinks. Streaming is powerful, but harder to operate than batch.',
        ],
        badges: { stream: { text: 'late event from 12:01', tone: 'warn' } },
        flows: [go(['src', 'log', 'stream'], 'request', { count: 2, period: 2400, label: 'event_time 12:01, arrived 12:09', labelSeg: 1, labelTone: 'warn' })],
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap: use both',
        body: [
          'Many systems run both from the same event log: <b>streaming</b> for fresh, approximate views and <b>batch</b> for complete, corrected history.',
          'Choose batch when hours of delay are fine; stream when decisions need seconds.',
        ],
        callout: { type: 'key', text: 'Next chapter: Security.' },
        show: ['src', 'log', 'stream', 'dash', 'lake', 'batch', 'wh'], badges: {},
        edges: [['src', 'log'], ['log', 'stream'], ['stream', 'dash'], ['log', 'lake'], ['lake', 'batch'], ['batch', 'wh']],
        flows: [go(['src', 'log', 'stream', 'dash'], 'request', { count: 3, dur: 2400, period: 2000 }), go(['log', 'lake', 'batch', 'wh'], 'heavy', { dur: 3000, period: 5000 })],
        metrics: { fresh: 'seconds + daily', mode: 'both' },
      },
    ],
  },
};

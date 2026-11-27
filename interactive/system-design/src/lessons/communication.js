import { rt, go, bad, warn, good } from './_helpers.js';

const L2 = [{ kind: 'request', label: 'request' }, { kind: 'response', label: 'response' }];

export default {
  // ------------------------------------------------------------------ APIs
  apis: {
    subtitle: 'Three styles for services to talk: resources, queries and procedure calls.',
    minutes: 9, level: 'Beginner',
    metrics: [
      { id: 'style', label: 'Style', icon: 'link' },
      { id: 'calls', label: 'Round trips', icon: 'activity' },
      { id: 'payload', label: 'Payload', icon: 'download' },
    ],
    legend: L2,
    nodes: {
      client: { kind: 'client', x: 0, y: 0, label: 'mobile app' },
      api: { kind: 'gateway', x: 7, y: 0, label: 'API', icon: 'link' },
      orders: { kind: 'server', x: 13, y: -5, label: 'Orders' },
      users: { kind: 'server', x: 13, y: 4, label: 'Users' },
    },
    learn: [
      { text: 'REST: resources and HTTP verbs', at: 1 },
      { text: 'Over- and under-fetching', at: 2 },
      { text: 'GraphQL and gRPC', at: 4 },
    ],
    steps: [
      {
        short: 'Contracts', tag: 'setup', title: 'An API is a contract',
        body: [
          'Clients and services agree on how to ask for things and what comes back. Get it right and teams can work independently.',
          'Three popular styles: <b>REST</b>, <b>GraphQL</b> and <b>RPC</b> (like gRPC).',
        ],
        show: ['client', 'api'], edges: [['client', 'api']], flows: [rt(['client', 'api'])],
      },
      {
        short: 'REST', tag: 'technique', title: 'REST: resources + HTTP verbs',
        body: [
          'Everything is a <b>resource</b> with a URL. Verbs say what to do: <code>GET /orders/42</code>, <code>POST /orders</code>, <code>DELETE /orders/42</code>.',
          'It uses plain HTTP, so caching, status codes and tooling all work out of the box.',
        ],
        show: ['client', 'api', 'orders'], edges: [['client', 'api'], ['api', 'orders']],
        flows: [rt(['client', 'api', 'orders'], { label: 'GET /orders/42' })],
        metrics: { style: 'REST', calls: '1', payload: 'JSON' },
      },
      {
        short: 'Fetching', tag: 'problem', title: 'Too much, too little',
        body: [
          'The order screen needs the order, its items and the buyer’s name. REST gives you <code>/orders/42</code>, then <code>/users/7</code>, then <code>/orders/42/items</code> — three round trips on a slow phone network (<b>under-fetching</b>).',
          'And each response includes dozens of fields the screen ignores (<b>over-fetching</b>).',
        ],
        show: ['client', 'api', 'orders', 'users'], edges: [['client', 'api'], ['api', 'orders'], ['api', 'users']],
        flows: [rt(['client', 'api', 'orders'], { dur: 2400, period: 7200 }), rt(['client', 'api', 'users'], { dur: 2400, period: 7200, delay: 2400 }), rt(['client', 'api', 'orders'], { dur: 2400, period: 7200, delay: 4800 })],
        metrics: { calls: bad('3'), payload: warn('48 KB') },
      },
      {
        short: 'GraphQL', tag: 'solution', title: 'GraphQL: ask for exactly what you need',
        body: [
          'The client sends one query describing the shape it wants: <code>{ order(id: 42) { total items { name } buyer { name } } }</code>. The server fetches from each service and returns exactly that.',
          'Great for varied clients. Costs: harder HTTP caching, and expensive queries need limits.',
        ],
        flows: [go(['client', 'api'], 'request', { period: 3200, label: 'one query' }), rt(['api', 'orders'], { period: 3200, delay: 800, dur: 1400 }), rt(['api', 'users'], { period: 3200, delay: 800, dur: 1400 }), go(['api', 'client'], 'response', { period: 3200, delay: 2300 })],
        metrics: { style: 'GraphQL', calls: good('1'), payload: good('3 KB') },
      },
      {
        short: 'gRPC', tag: 'technique', title: 'RPC: call a function on another machine',
        body: [
          'Inside your backend, services often use <b>gRPC</b>: a typed function call (<code>GetUser(id)</code>) defined in a schema, sent as compact binary over HTTP/2.',
          'Fast, strongly typed, supports streaming — but not browser-friendly and harder to poke at with curl.',
        ],
        edges: [['client', 'api'], ['api', 'orders'], ['orders', 'users']],
        flows: [rt(['orders', 'users'], { count: 3, period: 1600, label: 'GetUser(7) · protobuf' })],
        metrics: { style: 'gRPC', calls: '1', payload: good('binary') },
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          '<b>REST</b> for public APIs: simple, cacheable, universal. <b>GraphQL</b> when many clients need different shapes of data. <b>gRPC</b> for fast, typed service-to-service calls.',
          'Version your API and never break existing clients.',
        ],
        callout: { type: 'key', text: 'Next: Message Queues — talking without waiting.' },
        edges: [['client', 'api'], ['api', 'orders'], ['api', 'users'], ['orders', 'users']],
        flows: [rt(['client', 'api', 'orders']), rt(['orders', 'users'], { delay: 1200 })],
        metrics: { style: '—', calls: '—', payload: '—' },
      },
    ],
  },

  // ------------------------------------------------------------------ Queues
  queues: {
    subtitle: 'Hand slow work to a queue, answer the user immediately, and let workers catch up.',
    minutes: 10, level: 'Beginner',
    metrics: [
      { id: 'latency', label: 'Signup latency', icon: 'timer' },
      { id: 'depth', label: 'Queue depth', icon: 'inbox' },
      { id: 'failed', label: 'Lost jobs', icon: 'alert' },
    ],
    legend: [{ kind: 'request', label: 'request / job' }, { kind: 'response', label: 'response' }, { kind: 'fail', label: 'failed' }],
    nodes: {
      users: { kind: 'users', x: 0, y: 0, label: 'users' },
      api: { kind: 'server', x: 6, y: 0, label: 'API' },
      email: { kind: 'server', x: 12, y: 0, label: 'Email', sub: 'provider', tone: 'dns' },
      queue: { kind: 'queue', x: 12, y: -6, label: 'Queue' },
      w1: { kind: 'worker', x: 18, y: -9, label: 'Worker 1' },
      w2: { kind: 'worker', x: 18, y: -3, label: 'Worker 2' },
      dlq: { kind: 'queue', x: 24, y: -6, label: 'Dead', sub: 'letters' },
    },
    learn: [
      { text: 'Why slow work shouldn’t block a request', at: 0 },
      { text: 'Producers, queues and workers', at: 2 },
      { text: 'Absorbing spikes', at: 3 },
      { text: 'Retries, dead letters and idempotency', at: 5 },
    ],
    steps: [
      {
        short: 'Slow', tag: 'problem', title: 'Signup waits for an email',
        body: [
          'On signup the API sends a welcome email before responding. The email provider takes 2 seconds — sometimes 30 — so signup takes just as long.',
          'If the provider is down, signups fail entirely.',
        ],
        show: ['users', 'api', 'email'], edges: [['users', 'api'], ['api', 'email', 'hot']],
        flows: [rt(['users', 'api', 'email'], { dur: 4000, period: 4400, label: 'send email… 2 s', labelSeg: 1, labelTone: 'warn' })],
        metrics: { latency: bad('2.2 s'), depth: '—', failed: '—' },
      },
      {
        short: 'Enqueue', tag: 'solution', title: 'Put a job on a queue',
        body: [
          'Instead, the API writes a small message — “send welcome email to user 42” — to a <b>queue</b> and responds immediately.',
          'The queue stores it durably until someone processes it.',
        ],
        changes: [{ op: '+', text: 'Queue' }, { op: '~', text: 'API no longer waits' }],
        show: ['users', 'api', 'queue'], edges: [['users', 'api'], ['api', 'queue']],
        flows: [rt(['users', 'api'], { count: 2, period: 1600 }), go(['api', 'queue'], 'request', { count: 2, period: 1600, delay: 400 })],
        metrics: { latency: good('80 ms'), depth: '3' },
      },
      {
        short: 'Workers', tag: 'technique', title: 'Workers process at their own pace',
        body: [
          '<b>Workers</b> pull messages from the queue, do the slow work, and acknowledge each message when done. Unacknowledged messages go back for another try.',
          'Producer and consumer are now <b>decoupled</b>: either can be down, slow or scaled independently.',
        ],
        show: ['users', 'api', 'queue', 'w1', 'w2', 'email'], edges: [['users', 'api'], ['api', 'queue'], ['queue', 'w1'], ['queue', 'w2'], ['w1', 'email'], ['w2', 'email']],
        flows: [go(['api', 'queue'], 'request', { count: 2, period: 1600 }), go(['queue', 'w1', 'email'], 'request', { period: 3200 }), go(['queue', 'w2', 'email'], 'request', { period: 3200, delay: 1600 })],
        stats: { w1: { cpu: 40 }, w2: { cpu: 42 } },
      },
      {
        short: 'Spike', tag: 'technique', title: 'Spikes become a longer queue',
        body: [
          'A marketing push brings 50× the signups for ten minutes. The API keeps answering fast; the queue just grows, and workers drain it over the next half hour.',
          'Need it faster? Add workers. The queue is a <b>buffer</b> between bursty input and steady processing.',
        ],
        flows: [go(['users', 'api', 'queue'], 'request', { count: 8, period: 1600 }), go(['queue', 'w1'], 'request', { period: 1600 }), go(['queue', 'w2'], 'request', { period: 1600, delay: 800 })],
        badges: { queue: { text: '12,400 waiting', tone: 'warn' } },
        stats: { w1: { cpu: 90 }, w2: { cpu: 88 } },
        metrics: { latency: good('85 ms'), depth: warn('12,400') },
      },
      {
        short: 'Retries', tag: 'technique', title: 'Retries and the dead-letter queue',
        body: [
          'A job fails (bad address, provider error). It’s retried with backoff. After, say, 5 attempts it moves to a <b>dead-letter queue</b> for a human to inspect.',
          'One poison message can’t block everything else.',
        ],
        show: ['users', 'api', 'queue', 'w1', 'w2', 'email', 'dlq'], edges: [['users', 'api'], ['api', 'queue'], ['queue', 'w1'], ['queue', 'w2'], ['w1', 'email'], ['w2', 'email'], ['queue', 'dlq']],
        flows: [go(['queue', 'w2', 'email'], 'request', { period: 2600 }), go(['queue', 'dlq'], 'fail', { period: 2600, delay: 1300, label: 'failed 5× → DLQ' })],
        badges: {}, stats: { w1: { cpu: 30 }, w2: { cpu: 32 } },
        metrics: { depth: '40', failed: good('0 (parked)') },
      },
      {
        short: 'Idempotent', tag: 'tradeoff', title: 'At-least-once means duplicates',
        body: [
          'If a worker sends the email but crashes before acknowledging, the message is redelivered — and the user gets two emails. Most queues guarantee <b>at-least-once</b> delivery.',
          'Make handlers <b>idempotent</b>: record processed message IDs, and skip ones you’ve already done.',
        ],
        callout: { type: 'warn', text: '“Exactly once” is very hard in distributed systems. Design for duplicates instead.' },
        flows: [go(['queue', 'w1'], 'request', { period: 2400 }), go(['queue', 'w1'], 'request', { period: 2400, delay: 900, label: 'redelivered msg #881', labelTone: 'warn' })],
        badges: { w1: { text: 'already sent #881 → skip', tone: 'ok' } },
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          'Queues let you respond fast, absorb spikes, survive downstream outages and scale workers independently.',
          'Plan for retries, dead letters and duplicate deliveries. Popular choices: SQS, RabbitMQ, Redis streams.',
        ],
        callout: { type: 'key', text: 'Next: Pub/Sub — one event, many listeners.' },
        badges: {},
        flows: [rt(['users', 'api']), go(['api', 'queue'], 'request', { delay: 600 }), go(['queue', 'w1', 'email'], 'request', { delay: 1200, period: 3200 }), go(['queue', 'w2', 'email'], 'request', { delay: 2800, period: 3200 })],
      },
    ],
  },

  // ------------------------------------------------------------------ Pub/Sub
  pubsub: {
    subtitle: 'Publish an event once; every interested service gets its own copy.',
    minutes: 9, level: 'Intermediate',
    metrics: [
      { id: 'coupling', label: 'Coupling', icon: 'link' },
      { id: 'latency', label: 'Order latency', icon: 'timer' },
      { id: 'subs', label: 'Subscribers', icon: 'users' },
    ],
    legend: [{ kind: 'request', label: 'call / event' }, { kind: 'response', label: 'response' }, { kind: 'fail', label: 'failure' }],
    nodes: {
      orders: { kind: 'server', x: 0, y: 0, label: 'Orders' },
      topic: { kind: 'queue', x: 6, y: 0, label: 'Topic', sub: 'order.placed' },
      email: { kind: 'worker', x: 12, y: -6, label: 'Email' },
      stock: { kind: 'worker', x: 12, y: 0, label: 'Inventory' },
      stats: { kind: 'worker', x: 12, y: 6, label: 'Analytics' },
      fraud: { kind: 'worker', x: 7, y: -8, label: 'Fraud', tone: 'queue' },
    },
    learn: [
      { text: 'The problem with direct calls to every service', at: 0 },
      { text: 'Topics and subscribers', at: 1 },
      { text: 'Event logs and replay', at: 3 },
      { text: 'Ordering and partitions', at: 4 },
    ],
    steps: [
      {
        short: 'Coupled', tag: 'problem', title: 'Orders calls everyone',
        body: [
          'When an order is placed, the Orders service calls Email, Inventory and Analytics one by one. It must know about each, wait for each, and fails if any is down.',
          'Every new feature means changing Orders.',
        ],
        show: ['orders', 'email', 'stock', 'stats'], edges: [['orders', 'email'], ['orders', 'stock'], ['orders', 'stats', 'hot']],
        flows: [rt(['orders', 'email'], { dur: 1400, period: 4800 }), rt(['orders', 'stock'], { dur: 1400, period: 4800, delay: 1500 }), rt(['orders', 'stats'], { kinds: ['request', 'fail'], dur: 1400, period: 4800, delay: 3000 })],
        states: { stats: 'down' },
        metrics: { coupling: bad('tight'), latency: bad('900 ms'), subs: '3 (hard-coded)' },
      },
      {
        short: 'Publish', tag: 'solution', title: 'Publish an event instead',
        body: [
          'Orders publishes one event — <code>order.placed {id: 42, total: 59}</code> — to a <b>topic</b>, and moves on.',
          'Each interested service <b>subscribes</b> and receives its own copy, processing it independently.',
        ],
        changes: [{ op: '+', text: 'Topic' }, { op: '~', text: 'Orders knows no subscribers' }],
        show: ['orders', 'topic', 'email', 'stock', 'stats'], edges: [['orders', 'topic'], ['topic', 'email'], ['topic', 'stock'], ['topic', 'stats']],
        states: {},
        flows: [go(['orders', 'topic'], 'request', { period: 2400 }), go(['topic', 'email'], 'request', { period: 2400, delay: 900 }), go(['topic', 'stock'], 'request', { period: 2400, delay: 900 }), go(['topic', 'stats'], 'request', { period: 2400, delay: 900 })],
        metrics: { coupling: good('loose'), latency: good('40 ms'), subs: '3' },
      },
      {
        short: 'New sub', tag: 'technique', title: 'Add a subscriber, touch nothing',
        body: [
          'The fraud team wants every order. They subscribe to <code>order.placed</code>. Orders isn’t changed, redeployed or even told.',
          'If Analytics is down for an hour, it catches up from where it left off.',
        ],
        changes: [{ op: '+', text: 'Fraud subscriber' }],
        show: ['orders', 'topic', 'email', 'stock', 'stats', 'fraud'], edges: [['orders', 'topic'], ['topic', 'email'], ['topic', 'stock'], ['topic', 'stats'], ['topic', 'fraud']],
        flows: [go(['orders', 'topic'], 'request', { period: 2400 }), go(['topic', 'email'], 'request', { period: 2400, delay: 900 }), go(['topic', 'stock'], 'request', { period: 2400, delay: 900 }), go(['topic', 'stats'], 'request', { period: 2400, delay: 900 }), go(['topic', 'fraud'], 'request', { period: 2400, delay: 900 })],
        metrics: { subs: '4' },
      },
      {
        short: 'Event log', tag: 'technique', title: 'Keep the events: replay',
        body: [
          'Log-based brokers like <b>Kafka</b> keep events for days or forever. Each subscriber tracks its own position (offset) in the log.',
          'A brand-new service can replay history from the start to build its own view of the data.',
        ],
        badges: { topic: { text: 'retained 7 days', tone: 'ok' }, stats: { text: 'replaying from offset 0', tone: 'warn' } },
        flows: [go(['topic', 'stats'], 'request', { count: 6, period: 1600 })],
      },
      {
        short: 'Ordering', tag: 'tradeoff', title: 'Ordering and duplicates',
        body: [
          'For throughput, a topic is split into <b>partitions</b>. Order is guaranteed only within a partition — so use the order ID as the key to keep one order’s events in sequence.',
          'Like queues, delivery is usually at-least-once: subscribers must be idempotent.',
        ],
        badges: { topic: { text: 'key = order_id', tone: 'ok' } },
        flows: [go(['orders', 'topic', 'stock'], 'request', { period: 2000, label: 'placed → paid → shipped' })],
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          'Pub/sub decouples producers from consumers: publish once, any number of subscribers react independently.',
          'Mind partition keys for ordering, design for duplicates, and document your event schemas — they’re an API too.',
        ],
        callout: { type: 'key', text: 'Next: Real-time Updates.' },
        badges: {},
        flows: [go(['orders', 'topic'], 'request', { period: 2400 }), go(['topic', 'email'], 'request', { period: 2400, delay: 900 }), go(['topic', 'stock'], 'request', { period: 2400, delay: 900 }), go(['topic', 'stats'], 'request', { period: 2400, delay: 900 }), go(['topic', 'fraud'], 'request', { period: 2400, delay: 900 })],
      },
    ],
  },

  // ------------------------------------------------------------------ Real-time
  realtime: {
    subtitle: 'Polling, long polling, server-sent events and WebSockets — pushing updates to users.',
    minutes: 10, level: 'Intermediate',
    metrics: [
      { id: 'delay', label: 'Update delay', icon: 'timer' },
      { id: 'wasted', label: 'Empty requests', icon: 'activity' },
      { id: 'tech', label: 'Technique', icon: 'link' },
    ],
    legend: [{ kind: 'request', label: 'request' }, { kind: 'response', label: 'data' }, { kind: 'handshake', label: 'empty / keep-alive' }],
    nodes: {
      client: { kind: 'client', x: 0, y: 0, label: 'you' },
      server: { kind: 'server', x: 7, y: 0, label: 'Server 1' },
      friend: { kind: 'client', x: 0, y: -9, label: 'friend' },
      server2: { kind: 'server', x: 7, y: -9, label: 'Server 2' },
      broker: { kind: 'queue', x: 13, y: -4, label: 'Pub/Sub' },
    },
    learn: [
      { text: 'Polling and why it wastes work', at: 1 },
      { text: 'Long polling and server-sent events', at: 3 },
      { text: 'WebSockets', at: 4 },
      { text: 'Scaling many open connections', at: 5 },
    ],
    steps: [
      {
        short: 'Need push', tag: 'problem', title: 'HTTP only answers when asked',
        body: [
          'A chat message arrives for you. The server knows — but plain HTTP can only respond to requests. It can’t start a conversation.',
          'How do we get the message to your screen instantly?',
        ],
        show: ['client', 'server'], edges: [['client', 'server']],
        flows: [rt(['client', 'server'], { period: 4000, label: 'GET /chat (page loaded)' })],
        badges: { server: { text: '1 new message', tone: 'warn' } },
      },
      {
        short: 'Polling', tag: 'technique', title: 'Short polling',
        body: [
          'The client asks “anything new?” every 2 seconds. Simple and works everywhere.',
          'But almost every answer is “no”, and messages still wait up to 2 s. A million users = 500,000 mostly empty requests per second.',
        ],
        flows: [rt(['client', 'server'], { kinds: ['request', 'handshake'], count: 3, period: 2000, label: 'anything new? no.' })],
        badges: {},
        metrics: { delay: warn('≤ 2 s'), wasted: bad('~95%'), tech: 'polling' },
      },
      {
        short: 'Long poll', tag: 'technique', title: 'Long polling',
        body: [
          'The client asks, and the server <b>holds the request open</b> until there’s news (or a timeout), then responds. The client immediately asks again.',
          'Near-instant delivery with fewer empty responses — but each waiting client ties up a connection.',
        ],
        flows: [rt(['client', 'server'], { dur: 4000, period: 4400, label: 'wait… here’s your message' })],
        metrics: { delay: good('~instant'), wasted: '~30%', tech: 'long polling' },
      },
      {
        short: 'SSE', tag: 'technique', title: 'Server-sent events',
        body: [
          '<b>SSE</b> opens one long-lived HTTP response that the server keeps writing events into: <code>data: {…}</code>. The browser reconnects automatically.',
          'One-way (server → client), simple, works through most proxies. Great for notifications, live scores, AI token streaming.',
        ],
        flows: [go(['server', 'client'], 'response', { count: 4, period: 2400, label: 'event stream' })],
        metrics: { wasted: good('0'), tech: 'SSE' },
      },
      {
        short: 'WebSocket', tag: 'solution', title: 'WebSockets',
        body: [
          'A <b>WebSocket</b> upgrades an HTTP connection into a persistent, two-way channel. Either side can send a message at any time with tiny overhead.',
          'Ideal for chat, multiplayer games and collaborative editing.',
        ],
        flows: [go(['server', 'client'], 'response', { count: 2, period: 2000 }), go(['client', 'server'], 'request', { count: 2, period: 2000, delay: 500 })],
        edges: [['client', 'server', 'hot']],
        metrics: { delay: good('~instant'), tech: 'WebSocket' },
      },
      {
        short: 'Scale', tag: 'tradeoff', title: 'Scaling persistent connections',
        body: [
          'You’re connected to Server 1, your friend to Server 2. When they send you a message, Server 2 must get it to Server 1 — through a shared <b>pub/sub</b> channel (e.g. Redis).',
          'Also plan for many open connections per server, heartbeats, and clients reconnecting after deploys.',
        ],
        show: ['client', 'server', 'friend', 'server2', 'broker'], edges: [['client', 'server'], ['friend', 'server2'], ['server2', 'broker'], ['broker', 'server']],
        flows: [go(['friend', 'server2', 'broker', 'server', 'client'], 'request', { dur: 3200, period: 3600, label: 'hi!' })],
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          '<b>Polling</b>: simplest, wasteful. <b>Long polling</b>: fallback that works everywhere. <b>SSE</b>: easy one-way streams. <b>WebSockets</b>: full two-way real time.',
          'Across many servers, route messages through pub/sub to whichever server holds the recipient’s connection.',
        ],
        callout: { type: 'key', text: 'Next chapter: Reliability.' },
        flows: [go(['friend', 'server2', 'broker', 'server', 'client'], 'request', { dur: 3200, period: 3600 }), go(['client', 'server', 'broker', 'server2', 'friend'], 'response', { dur: 3200, period: 3600, delay: 1800 })],
      },
    ],
  },
};

import { rt, go, bad, warn, good } from './_helpers.js';

export default {
  // ------------------------------------------------------------------ HLD & LLD
  'hld-lld': {
    subtitle: 'Two zoom levels of design: boxes and arrows, then classes, APIs and schemas.',
    minutes: 9, level: 'Intermediate',
    metrics: [
      { id: 'zoom', label: 'Zoom level', icon: 'layers' },
      { id: 'focus', label: 'Focus', icon: 'target' },
    ],
    legend: [{ kind: 'request', label: 'request' }, { kind: 'response', label: 'response' }],
    nodes: {
      users: { kind: 'users', x: 0, y: 0, label: 'users' },
      lb: { kind: 'lb', x: 6, y: 0, label: 'LB' },
      app: { kind: 'server', x: 12, y: 0, label: 'Booking', sub: 'service' },
      cache: { kind: 'cache', x: 18, y: -5, label: 'Cache' },
      db: { kind: 'db', x: 18, y: 4, label: 'Database' },
      queue: { kind: 'queue', x: 12, y: 8, label: 'Queue' },
    },
    learn: [
      { text: 'Starting from requirements and estimates', at: 1 },
      { text: 'High-level design: components and data flow', at: 2 },
      { text: 'Low-level design: APIs, schemas, classes', at: 3 },
      { text: 'A repeatable interview structure', at: 5 },
    ],
    steps: [
      {
        short: 'Two levels', tag: 'setup', title: 'Design happens at two zoom levels',
        body: [
          '<b>High-level design (HLD)</b>: which components exist, how data flows between them, where it’s stored and how it scales.',
          '<b>Low-level design (LLD)</b>: inside one component — the API endpoints, database schema, classes and algorithms.',
        ],
        show: ['users', 'app'], edges: [['users', 'app']], flows: [rt(['users', 'app'])],
        metrics: { zoom: '—', focus: '—' },
      },
      {
        short: 'Requirements', tag: 'technique', title: 'Start with requirements, not boxes',
        body: [
          'Example: a hotel booking system. <b>Functional</b>: search rooms, book, cancel. <b>Non-functional</b>: never double-book, search under 200 ms, 99.9% available.',
          'Then napkin math: 1M searches/day, 20k bookings/day → read-heavy, writes must be strongly consistent.',
        ],
        badges: { app: { text: 'reads 50 : 1 writes', tone: 'ok' } },
        metrics: { zoom: 'requirements', focus: 'what & how much' },
      },
      {
        short: 'HLD', tag: 'technique', title: 'High-level design',
        body: [
          'Sketch the path: load balancer → stateless booking service → database for bookings (SQL, transactions) → cache for search results → queue for confirmation emails.',
          'For each box, say <i>why</i> it’s there and how it scales.',
        ],
        show: ['users', 'lb', 'app', 'cache', 'db', 'queue'], edges: [['users', 'lb'], ['lb', 'app'], ['app', 'cache'], ['app', 'db'], ['app', 'queue']],
        badges: {},
        flows: [rt(['users', 'lb', 'app', 'cache']), rt(['users', 'lb', 'app', 'db'], { delay: 1500 }), go(['app', 'queue'], 'request', { delay: 2500, period: 3600 })],
        metrics: { zoom: 'HLD', focus: 'components & flow' },
      },
      {
        short: 'LLD', tag: 'technique', title: 'Low-level design',
        body: [
          'Zoom into Booking. API: <code>POST /bookings {room_id, dates}</code>. Schema: <code>bookings(id, room_id, user_id, check_in, check_out)</code> with a unique constraint preventing overlaps.',
          'Classes: <code>BookingService</code>, <code>AvailabilityChecker</code>, <code>PaymentGateway</code> interface. This is where correctness lives.',
        ],
        states: { users: 'dim', lb: 'dim', cache: 'dim', queue: 'dim' },
        badges: { app: { text: 'POST /bookings', tone: 'ok' }, db: { text: 'UNIQUE(room, night)', tone: 'ok' } },
        flows: [rt(['app', 'db'], { label: 'BEGIN; check; INSERT; COMMIT' })],
        metrics: { zoom: 'LLD', focus: 'APIs, schema, classes' },
      },
      {
        short: 'Deep dive', tag: 'insight', title: 'Deep-dive the hard part',
        body: [
          'Every system has one or two genuinely hard problems. Here: two people booking the last room at once. Solve it explicitly — a transaction with a row lock, or a unique constraint per room-night.',
          'Then revisit: bottlenecks, failure modes, monitoring.',
        ],
        states: { users: 'dim', lb: 'dim', cache: 'dim', queue: 'dim', db: 'hot' },
        badges: { db: 'two bookings, one room' },
        flows: [rt(['app', 'db'], { period: 2400 }), rt(['app', 'db'], { kinds: ['request', 'fail'], period: 2400, delay: 300 })],
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap: a repeatable structure',
        body: [
          '1) Clarify requirements. 2) Estimate scale. 3) API + data model. 4) High-level design. 5) Deep-dive the hardest parts. 6) Bottlenecks, failures, trade-offs.',
          'The next three lessons apply this to classic systems.',
        ],
        callout: { type: 'key', text: 'Next: Design a URL Shortener.' },
        states: {}, badges: {},
        flows: [rt(['users', 'lb', 'app', 'cache']), rt(['users', 'lb', 'app', 'db'], { delay: 1500 }), go(['app', 'queue'], 'request', { delay: 2500, period: 3600 })],
        metrics: { zoom: 'both', focus: 'trade-offs' },
      },
    ],
  },

  // ------------------------------------------------------------------ URL shortener
  'design-url-shortener': {
    subtitle: 'Turn long links into short codes — 100 million new ones a month, read 100× more.',
    minutes: 12, level: 'Intermediate',
    metrics: [
      { id: 'writes', label: 'New URLs / s', icon: 'plus' },
      { id: 'reads', label: 'Redirects / s', icon: 'activity' },
      { id: 'latency', label: 'Redirect p99', icon: 'timer' },
      { id: 'storage', label: 'Storage / 5 yr', icon: 'database' },
    ],
    legend: [{ kind: 'request', label: 'request' }, { kind: 'response', label: 'response / redirect' }, { kind: 'heavy', label: 'analytics event' }],
    nodes: {
      users: { kind: 'users', x: 0, y: 0, label: 'users' },
      lb: { kind: 'lb', x: 5, y: 0, label: 'LB' },
      app: { kind: 'server', x: 11, y: 0, label: 'App', sub: 'stateless' },
      app2: { kind: 'server', x: 11, y: 6, label: 'App 2', sub: 'stateless' },
      ids: { kind: 'worker', x: 11, y: -7, label: 'ID ranges', icon: 'hash' },
      cache: { kind: 'cache', x: 17, y: -4, label: 'Cache', sub: 'hot codes' },
      db: { kind: 'db', x: 17, y: 3, label: 'URL store', sub: 'code → url' },
      queue: { kind: 'queue', x: 17, y: 10, label: 'Click', sub: 'events' },
    },
    learn: [
      { text: 'Requirements and estimates', at: 0 },
      { text: 'Generating short, unique codes', at: 2 },
      { text: 'Making redirects fast with caching', at: 3 },
      { text: 'Scaling and analytics', at: 5 },
    ],
    steps: [
      {
        short: 'Requirements', tag: 'setup', title: 'Requirements and napkin math',
        body: [
          'Shorten a URL; redirect a short code to the original; optional custom aliases and expiry. Redirects must be fast and highly available.',
          '100M new URLs/month ≈ <b>40 writes/s</b>. Reads 100× → <b>4,000 redirects/s</b> (peak ~12k). 5 years × 100M × 500 bytes ≈ <b>3 TB</b>.',
        ],
        show: ['users', 'app'], edges: [['users', 'app']],
        flows: [rt(['users', 'app'], { count: 3, period: 1800 })],
        metrics: { writes: '40', reads: '4,000', latency: '—', storage: '3 TB' },
      },
      {
        short: 'API', tag: 'technique', title: 'API and data model',
        body: [
          '<code>POST /urls {long_url}</code> → <code>{code: "aZ3kP9q"}</code>. <code>GET /aZ3kP9q</code> → <code>302 Location: long_url</code> (302 so every click reaches us for analytics; 301 lets browsers cache it).',
          'Data: one table, <code>code (PK) → long_url, owner, created_at, expires_at</code>. Simple key lookups — a key-value store or SQL both work.',
        ],
        show: ['users', 'app', 'db'], edges: [['users', 'app'], ['app', 'db']],
        flows: [rt(['users', 'app', 'db'], { label: 'GET /aZ3kP9q → 302' })],
      },
      {
        short: 'Codes', tag: 'technique', title: 'Generating short codes',
        body: [
          'Encode a unique number in <b>base62</b> (a–z, A–Z, 0–9). 7 characters = 62⁷ ≈ <b>3.5 trillion</b> codes — plenty.',
          'Where do unique numbers come from? Each app server grabs a block of IDs (say 1,000 at a time) from a counter service and hands them out locally. No collisions, no per-write coordination. (Hashing the URL instead needs collision handling.)',
        ],
        show: ['users', 'app', 'db', 'ids'], edges: [['users', 'app'], ['app', 'db'], ['app', 'ids']],
        flows: [rt(['app', 'ids'], { period: 5000, label: 'give me 1,000 IDs' }), go(['app', 'db'], 'request', { count: 2, period: 2500, delay: 1200, label: '125,000,001 → "8M0kX"' })],
        badges: { ids: { text: 'next block: 125,001,000', tone: 'ok' } },
      },
      {
        short: 'Cache', tag: 'solution', title: 'Make redirects fast: cache',
        body: [
          'Reads dominate, and popularity is skewed — a few links get most clicks. Put a cache (Redis) in front of the store: check cache, fall back to DB, fill cache.',
          'With a 90%+ hit rate, most redirects take ~1 ms of server time.',
        ],
        show: ['users', 'lb', 'app', 'cache', 'db', 'ids'], edges: [['users', 'lb'], ['lb', 'app'], ['app', 'cache'], ['app', 'db'], ['app', 'ids']],
        badges: {},
        flows: [rt(['users', 'lb', 'app', 'cache'], { count: 3, period: 2600 }), rt(['app', 'db'], { period: 5200, delay: 1300 })],
        metrics: { latency: good('8 ms') },
      },
      {
        short: 'Scale', tag: 'technique', title: 'Scale out',
        body: [
          'App servers are stateless — add more behind the load balancer. Replicate the cache. At 3 TB the store can be sharded by code (hash-based, so load stays even).',
          'Put a CDN or edge workers in front for the very hottest links if needed.',
        ],
        show: ['users', 'lb', 'app', 'app2', 'cache', 'db', 'ids'], edges: [['users', 'lb'], ['lb', 'app'], ['lb', 'app2'], ['app', 'cache'], ['app2', 'cache'], ['app', 'db'], ['app2', 'db'], ['app', 'ids'], ['app2', 'ids']],
        flows: [rt(['users', 'lb', 'app', 'cache'], { count: 2, period: 2600 }), rt(['users', 'lb', 'app2', 'cache'], { count: 2, period: 2600, delay: 650 })],
        stats: { app: { cpu: 45 }, app2: { cpu: 44 } },
        metrics: { reads: good('12,000 peak') },
      },
      {
        short: 'Analytics', tag: 'technique', title: 'Click analytics without slowing redirects',
        body: [
          'Owners want click counts by country and referrer. Don’t write to the DB on every redirect — publish a click event to a queue and respond immediately.',
          'A separate pipeline aggregates events into a warehouse.',
        ],
        show: ['users', 'lb', 'app', 'app2', 'cache', 'db', 'ids', 'queue'], edges: [['users', 'lb'], ['lb', 'app'], ['lb', 'app2'], ['app', 'cache'], ['app2', 'cache'], ['app', 'db'], ['app2', 'db'], ['app2', 'queue']],
        flows: [rt(['users', 'lb', 'app2', 'cache'], { count: 2, period: 2600 }), go(['app2', 'queue'], 'heavy', { count: 2, period: 2600, delay: 900 })],
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          'Stateless app servers behind a LB; base62 codes from pre-allocated ID blocks; a key-value URL store sharded by code; a cache for hot redirects; async click events for analytics.',
          'Extras to discuss: custom aliases (check uniqueness), expiry (TTL + cleanup job), abuse (rate limits, malware link scanning).',
        ],
        callout: { type: 'key', text: 'Next: Design a News Feed.' },
        flows: [rt(['users', 'lb', 'app', 'cache']), rt(['users', 'lb', 'app2', 'cache'], { delay: 800 }), go(['app2', 'queue'], 'heavy', { delay: 1600, period: 3600 })],
      },
    ],
  },

  // ------------------------------------------------------------------ News feed
  'design-news-feed': {
    subtitle: 'Show each user the latest posts from everyone they follow — in under 200 ms.',
    minutes: 13, level: 'Advanced',
    metrics: [
      { id: 'read', label: 'Feed load', icon: 'timer' },
      { id: 'write', label: 'Post fan-out', icon: 'activity' },
      { id: 'approach', label: 'Approach', icon: 'split' },
    ],
    legend: [{ kind: 'request', label: 'request' }, { kind: 'response', label: 'response' }, { kind: 'heavy', label: 'fan-out' }],
    nodes: {
      author: { kind: 'client', x: 0, y: -6, label: 'author' },
      reader: { kind: 'client', x: 0, y: 5, label: 'reader' },
      api: { kind: 'server', x: 7, y: 0, label: 'Feed API' },
      posts: { kind: 'db', x: 13, y: -6, label: 'Posts' },
      graph: { kind: 'db', x: 13, y: 0, label: 'Follows', tone: 'cdn' },
      fanout: { kind: 'worker', x: 13, y: 7, label: 'Fan-out', sub: 'workers' },
      feeds: { kind: 'cache', x: 19, y: 3, label: 'Feed cache', sub: 'per user' },
    },
    learn: [
      { text: 'Fan-out on read and why it’s slow', at: 1 },
      { text: 'Fan-out on write into per-user feeds', at: 2 },
      { text: 'The celebrity problem and hybrid approach', at: 4 },
      { text: 'Ranking and pagination', at: 5 },
    ],
    steps: [
      {
        short: 'Requirements', tag: 'setup', title: 'Requirements',
        body: [
          'Users post; users follow others; each user sees a feed of recent posts from people they follow. 300M daily users, each loading the feed ~10×/day: <b>~35k feed reads/s</b>, ~5k posts/s.',
          'Feed loads must feel instant. A few seconds’ delay before a post appears is fine.',
        ],
        show: ['author', 'reader', 'api'], edges: [['author', 'api'], ['reader', 'api']],
        flows: [go(['author', 'api'], 'request', { period: 3000 }), rt(['reader', 'api'], { count: 2, period: 3000, delay: 700 })],
        metrics: { read: '—', write: '—', approach: '—' },
      },
      {
        short: 'Pull', tag: 'problem', title: 'Fan-out on read (pull)',
        body: [
          'Simplest: when a reader opens the app, look up the 500 people they follow, fetch each one’s recent posts, merge and sort.',
          'Writes are cheap, but every feed load is a huge scatter-gather query — 35,000 times a second. Too slow.',
        ],
        show: ['author', 'reader', 'api', 'posts', 'graph'], edges: [['reader', 'api'], ['api', 'graph'], ['api', 'posts', 'hot']],
        flows: [rt(['reader', 'api'], { dur: 4200, period: 4600 }), rt(['api', 'graph'], { period: 4600, delay: 900, dur: 1000 }), rt(['api', 'posts'], { count: 3, period: 4600, delay: 1900, dur: 1000, label: '500 users × recent posts' })],
        states: { posts: 'hot' },
        metrics: { read: bad('1.8 s'), write: good('1 write'), approach: 'pull' },
      },
      {
        short: 'Push', tag: 'solution', title: 'Fan-out on write (push)',
        body: [
          'Flip it: when someone posts, workers push the post ID into a precomputed feed list for <b>each follower</b> (in Redis). Reading a feed is then one fast list read.',
          'Work moves from read time (frequent) to write time (rarer) — a great trade for read-heavy systems.',
        ],
        show: ['author', 'reader', 'api', 'posts', 'graph', 'fanout', 'feeds'], states: {},
        edges: [['author', 'api'], ['api', 'posts'], ['api', 'fanout'], ['fanout', 'graph'], ['fanout', 'feeds'], ['reader', 'api'], ['api', 'feeds']],
        flows: [go(['author', 'api', 'fanout', 'feeds'], 'request', { dur: 3000, period: 4000 }), go(['fanout', 'feeds'], 'heavy', { count: 3, period: 4000, delay: 2000 }), rt(['reader', 'api', 'feeds'], { period: 2000, delay: 500 })],
        metrics: { read: good('40 ms'), write: warn('1 per follower'), approach: 'push' },
      },
      {
        short: 'Celebrity', tag: 'problem', title: 'The celebrity problem',
        body: [
          'A celebrity with <b>50 million</b> followers posts. Push means 50 million feed writes for one post — minutes of work, and most of those followers won’t even log in today.',
        ],
        badges: { author: '50M followers', fanout: '50,000,000 writes queued' },
        states: { fanout: 'hot' },
        flows: [go(['fanout', 'feeds'], 'heavy', { count: 10, period: 1400 })],
        stats: { fanout: { cpu: 100 } },
        metrics: { write: bad('50M per post') },
      },
      {
        short: 'Hybrid', tag: 'solution', title: 'Hybrid: push for most, pull for celebrities',
        body: [
          'Push posts from normal accounts into followers’ feeds. For the few accounts with huge followings, <b>don’t</b> fan out — at read time, merge their recent posts into the precomputed feed.',
          'Readers follow a handful of celebrities at most, so the extra pull is small.',
        ],
        states: {}, badges: { feeds: { text: 'pushed + celeb posts merged', tone: 'ok' } }, stats: { fanout: { cpu: 40 } },
        edges: [['author', 'api'], ['api', 'posts'], ['api', 'fanout'], ['fanout', 'feeds'], ['reader', 'api'], ['api', 'feeds'], ['api', 'graph']],
        flows: [rt(['reader', 'api', 'feeds'], { period: 2600 }), rt(['api', 'posts'], { period: 2600, delay: 1000, dur: 900, label: 'celebrity posts' })],
        metrics: { read: good('60 ms'), write: good('bounded'), approach: 'hybrid' },
      },
      {
        short: 'Ranking', tag: 'technique', title: 'Ranking and pagination',
        body: [
          'The feed list holds post IDs; hydrate them with post content from a cache. Rank by recency or a relevance model, and page with a <b>cursor</b> (“posts older than ID X”) rather than offsets.',
          'Store only the latest ~800 IDs per feed; older history falls back to pull.',
        ],
        badges: { feeds: { text: 'cursor: before post 99812', tone: 'ok' } },
        flows: [rt(['reader', 'api', 'feeds'], { count: 2, period: 2400 })],
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          'Precompute feeds with <b>fan-out on write</b> for fast reads; avoid it for celebrities and merge their posts at read time (<b>hybrid</b>). Cache post content; paginate with cursors.',
          'Posts, follows and feeds scale independently: shard posts by author, feeds by reader.',
        ],
        callout: { type: 'key', text: 'Next: Design a Chat System.' },
        badges: {},
        flows: [go(['author', 'api', 'fanout', 'feeds'], 'request', { dur: 3000, period: 4000 }), rt(['reader', 'api', 'feeds'], { period: 2000, delay: 500 })],
      },
    ],
  },

  // ------------------------------------------------------------------ Chat
  'design-chat': {
    subtitle: 'Deliver messages instantly, in order, to people connected to different servers — or offline.',
    minutes: 13, level: 'Advanced',
    metrics: [
      { id: 'delivery', label: 'Delivery time', icon: 'timer' },
      { id: 'conns', label: 'Open connections', icon: 'link' },
      { id: 'status', label: 'Message status', icon: 'check' },
    ],
    legend: [{ kind: 'request', label: 'message' }, { kind: 'response', label: 'ack / receipt' }, { kind: 'heavy', label: 'stored' }, { kind: 'handshake', label: 'presence' }],
    nodes: {
      alice: { kind: 'client', x: 0, y: -6, label: 'Alice' },
      bob: { kind: 'client', x: 0, y: 6, label: 'Bob' },
      ws1: { kind: 'server', x: 7, y: -6, label: 'Chat 1', sub: 'WebSocket' },
      ws2: { kind: 'server', x: 7, y: 6, label: 'Chat 2', sub: 'WebSocket' },
      bus: { kind: 'queue', x: 13, y: 0, label: 'Pub/Sub' },
      db: { kind: 'db', x: 19, y: 0, label: 'Messages', sub: 'by conversation' },
      push: { kind: 'auth', x: 13, y: 9, label: 'Push', sub: 'APNs / FCM', icon: 'bell' },
    },
    learn: [
      { text: 'Persistent connections with WebSockets', at: 1 },
      { text: 'Routing between chat servers', at: 2 },
      { text: 'Storing history and ordering messages', at: 3 },
      { text: 'Offline delivery, receipts and presence', at: 5 },
    ],
    steps: [
      {
        short: 'Requirements', tag: 'setup', title: 'Requirements',
        body: [
          '1:1 and group chat, delivered in real time, with history on every device, read receipts and online status. 50M daily users, ~40B messages/day → <b>~500k messages/s</b> at peak.',
          'Messages must never be lost and must appear in order within a conversation.',
        ],
        show: ['alice', 'bob'], edges: [['alice', 'bob', 'long']],
        flows: [go(['alice', 'bob'], 'request', { period: 3000, label: 'how does “hi” get to Bob?' })],
        metrics: { delivery: '—', conns: '—', status: '—' },
      },
      {
        short: 'Connections', tag: 'technique', title: 'Keep a WebSocket open',
        body: [
          'Each client holds a persistent <b>WebSocket</b> to a chat server, so the server can push messages the instant they arrive.',
          'One chat server can hold hundreds of thousands of mostly idle connections.',
        ],
        show: ['alice', 'bob', 'ws1', 'ws2'], edges: [['alice', 'ws1'], ['bob', 'ws2']],
        flows: [go(['alice', 'ws1'], 'handshake', { period: 2400 }), go(['bob', 'ws2'], 'handshake', { period: 2400, delay: 1200 })],
        metrics: { conns: '2 (of 50M)' },
      },
      {
        short: 'Routing', tag: 'technique', title: 'Different servers: route via pub/sub',
        body: [
          'Alice is on Chat 1, Bob on Chat 2. Chat 1 publishes the message to Bob’s channel on a <b>pub/sub</b> bus; Chat 2 subscribes to channels for its connected users and pushes it down Bob’s socket.',
          'A presence map (user → server) in Redis lets servers route directly.',
        ],
        show: ['alice', 'bob', 'ws1', 'ws2', 'bus'], edges: [['alice', 'ws1'], ['bob', 'ws2'], ['ws1', 'bus'], ['bus', 'ws2']],
        flows: [go(['alice', 'ws1', 'bus', 'ws2', 'bob'], 'request', { dur: 3200, period: 3600, label: '“dinner at 8?”' })],
        metrics: { delivery: good('~100 ms') },
      },
      {
        short: 'Storage', tag: 'technique', title: 'Store every message first',
        body: [
          'Before delivering, persist the message in a store partitioned by <code>conversation_id</code> and sorted by message ID (Cassandra / ScyllaDB fit well: huge write volume, fetch latest N per conversation).',
          'Per-conversation sequence numbers keep order; clients use them to sync history and spot gaps.',
        ],
        show: ['alice', 'bob', 'ws1', 'ws2', 'bus', 'db'], edges: [['alice', 'ws1'], ['bob', 'ws2'], ['ws1', 'bus'], ['bus', 'ws2'], ['ws1', 'db']],
        flows: [go(['alice', 'ws1', 'db'], 'heavy', { dur: 1800, period: 3600, label: 'seq 1042', labelSeg: 1 }), go(['ws1', 'bus', 'ws2', 'bob'], 'request', { dur: 2200, period: 3600, delay: 1400 })],
        badges: { db: { text: 'conv_77 · seq 1042', tone: 'ok' } },
        metrics: { status: 'sent ✓' },
      },
      {
        short: 'Offline', tag: 'problem', title: 'Bob is offline',
        body: [
          'Bob’s phone is in his pocket with the app closed — no socket. The message is already stored, so nothing is lost: send a <b>push notification</b> via Apple/Google.',
          'When Bob opens the app, it reconnects and fetches everything after its last seen sequence number.',
        ],
        show: ['alice', 'bob', 'ws1', 'ws2', 'bus', 'db', 'push'], edges: [['alice', 'ws1'], ['ws1', 'db'], ['ws1', 'push'], ['push', 'bob']],
        states: { bob: 'dim', ws2: 'dim' }, badges: { db: { text: 'stored', tone: 'ok' } },
        flows: [go(['alice', 'ws1', 'db'], 'heavy', { dur: 1800, period: 3600 }), go(['ws1', 'push', 'bob'], 'request', { dur: 1800, period: 3600, delay: 1400, label: 'notification' })],
        metrics: { status: 'delivered later' },
      },
      {
        short: 'Receipts', tag: 'technique', title: 'Receipts and presence',
        body: [
          'Bob’s client acks each message: <b>delivered</b> ✓✓, then <b>read</b> when displayed. Acks flow back to Alice like tiny messages.',
          'Presence (“online”) comes from heartbeats on the socket, published only to friends who are looking — at this scale, presence is a fan-out problem of its own.',
        ],
        states: {}, badges: {},
        edges: [['alice', 'ws1'], ['bob', 'ws2'], ['ws1', 'bus'], ['bus', 'ws2'], ['ws1', 'db']],
        flows: [go(['bob', 'ws2', 'bus', 'ws1', 'alice'], 'response', { dur: 3200, period: 3600, label: 'read ✓✓' }), go(['bob', 'ws2'], 'handshake', { period: 2000 })],
        metrics: { status: good('read ✓✓') },
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          'Clients hold WebSockets to stateless-ish chat servers; a pub/sub bus and presence map route messages between servers; every message is persisted first, partitioned by conversation with sequence numbers.',
          'Offline users get push notifications and sync on reconnect. Extras: end-to-end encryption, media via object storage + CDN, group fan-out limits.',
        ],
        callout: { type: 'key', text: '🎉 You’ve finished the course! Try the Practice quizzes and the Design Lab.' },
        edges: [['alice', 'ws1'], ['bob', 'ws2'], ['ws1', 'bus'], ['bus', 'ws2'], ['ws1', 'db'], ['ws2', 'db']],
        flows: [go(['alice', 'ws1', 'bus', 'ws2', 'bob'], 'request', { dur: 3200, period: 3600 }), go(['ws1', 'db'], 'heavy', { period: 3600, delay: 600 }), go(['bob', 'ws2', 'bus', 'ws1', 'alice'], 'response', { dur: 3200, period: 3600, delay: 1800 })],
        metrics: { delivery: good('~100 ms'), conns: '50M', status: 'read ✓✓' },
      },
    ],
  },
};

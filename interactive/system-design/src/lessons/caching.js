// Lesson: keep hot data close.
import { rt, go, bad, warn, good } from './_helpers.js';

export default {
  subtitle: 'Keep the answers you need most in fast memory — and learn when they go stale.',
  minutes: 11,
  level: 'Intermediate',
  metrics: [
    { id: 'hit', label: 'Hit rate', icon: 'target' },
    { id: 'latency', label: 'Avg latency', icon: 'timer' },
    { id: 'dbload', label: 'DB queries / s', icon: 'database' },
  ],
  legend: [
    { kind: 'request', label: 'request' },
    { kind: 'response', label: 'data' },
    { kind: 'handshake', label: 'cache miss' },
    { kind: 'fail', label: 'stale data' },
  ],
  nodes: {
    users: { kind: 'users', x: -6, y: 0, label: 'shoppers', crowd: 8 },
    server: { kind: 'server', x: 0, y: 0, label: 'App', sub: 'server' },
    cache: { kind: 'cache', x: 7, y: -6, label: 'Cache', sub: 'Redis' },
    db: { kind: 'db', x: 12, y: 5, label: 'Database' },
  },
  learn: [
    { text: 'Why repeated reads overload the database', at: 0 },
    { text: 'Cache hits, misses and cache-aside', at: 3 },
    { text: 'Stale data, TTLs and invalidation', at: 5 },
    { text: 'Eviction and the thundering herd', at: 7 },
  ],
  steps: [
    {
      short: 'Slow reads', tag: 'problem', title: 'The same question, thousands of times',
      body: [
        'The home page shows the top 20 products. Every visit runs the <i>same</i> query, and the database answers it from disk again and again — 9,000 times a second.',
        'It’s at 91% CPU doing identical work, and every page waits ~45 ms for it.',
      ],
      show: ['users', 'server', 'db'], edges: [['users', 'server'], ['server', 'db', 'hot']],
      flows: [
        go(['users', 'server'], 'request', { count: 3, period: 1800 }),
        rt(['server', 'db'], { count: 4, period: 2000, label: 'SELECT top 20 products' }),
      ],
      states: { db: 'hot' }, stats: { db: { cpu: 91 } },
      metrics: { hit: '—', latency: warn('45 ms'), dbload: bad('9,000') },
    },
    {
      short: 'Add cache', tag: 'solution', title: 'Put a cache in front',
      body: [
        'Add a <b>cache</b> — Redis or Memcached — that keeps results in RAM. Reading memory takes about a millisecond instead of tens of them.',
        'It starts empty, so at first most lookups still fall through to the database. As answers are stored, more and more requests stop there.',
      ],
      callout: { type: 'tip', text: 'A brand-new cache is “cold”. Watch the hit rate climb as it warms up.' },
      changes: [{ op: '+', text: 'Redis cache' }, { op: '~', text: 'DB load 9,000 → 4,500 (warming up)' }],
      show: ['users', 'server', 'cache', 'db'], edges: [['users', 'server'], ['server', 'cache'], ['server', 'db']],
      flows: [
        go(['users', 'server'], 'request', { count: 3, period: 1800 }),
        rt(['server', 'cache'], { count: 2, period: 2400, label: 'check cache first' }),
        rt(['server', 'db'], { count: 2, period: 2400, delay: 1200 }),
      ],
      states: {}, stats: { db: { cpu: 50 } },
      metrics: { hit: warn('50% · warming'), latency: '24 ms', dbload: warn('4,500') },
    },
    {
      short: 'Hit', tag: 'technique', title: 'Cache hit',
      body: [
        'The key <code>top-products</code> is now in the cache: a <b>hit</b>. The answer comes back in ~1 ms and the database never hears about it.',
        'Once warm, 95 of every 100 reads are hits.',
      ],
      callout: { type: 'key', text: 'A 95% hit rate means the database handles only 1 in 20 reads: 9,000 → 450 queries/s.' },
      changes: [{ op: '~', text: 'Hit rate 50% → 95%' }, { op: '~', text: 'DB CPU 50% → 12%' }],
      flows: [
        go(['users', 'server'], 'request', { count: 3, period: 1800 }),
        rt(['server', 'cache'], { count: 4, period: 1600, label: 'GET top-products → hit' }),
      ],
      states: { cache: 'ok' }, stats: { db: { cpu: 12 } },
      metrics: { hit: good('95%'), latency: good('3 ms'), dbload: good('450') },
    },
    {
      short: 'Miss', tag: 'technique', title: 'Cache miss → read → fill',
      body: [
        'The other 5% are <b>misses</b>: say, a product nobody has viewed recently. The cache comes back empty, so the app reads the database, then <b>writes the answer into the cache</b> for next time.',
        'This pattern — the app checks the cache and fills it itself — is called <b>cache-aside</b> (or lazy loading).',
      ],
      callout: { type: 'tip', text: 'The overall hit rate stays at 95%: this request is one of the 5% that miss.' },
      flows: [
        {
          path: ['server', 'cache', 'server', 'db', 'server', 'cache'],
          kinds: ['request', 'handshake', 'request', 'response', 'response'],
          dur: 4200, period: 4800, label: '1 miss · 2 read DB · 3 fill cache',
        },
      ],
      states: {},
    },
    {
      short: 'Stale', tag: 'problem', title: 'Stale data',
      body: [
        'An admin changes a price from $19 to $24. The database is updated — but the cache still holds the old answer, so shoppers keep seeing <b>$19</b>.',
        'Every entry has a <b>TTL</b> (time to live), here 5 minutes. Until it expires, the cache keeps serving the stale value.',
      ],
      callout: { type: 'warn', text: 'There are only two hard things in computer science: cache invalidation and naming things.' },
      changes: [{ op: '~', text: 'DB price $19 → $24' }, { op: '!', text: 'Cache still says $19' }],
      flows: [
        go(['server', 'db'], 'request', { period: 3600, label: 'UPDATE price = $24' }),
        rt(['server', 'cache'], { kinds: ['request', 'fail'], count: 2, period: 1800, delay: 900 }),
      ],
      badges: { db: { text: 'price: $24', tone: 'ok' }, cache: { text: 'price: $19 · TTL 5 min', tone: 'bad' } },
    },
    {
      short: 'Invalidate', tag: 'solution', title: 'Invalidate on write',
      body: [
        'Fix: whenever you change the data, also <b>delete</b> (or update) its cache key. The next read misses and refills with the fresh value.',
        'Keep the TTL too, as a safety net for any write path that forgets.',
      ],
      changes: [{ op: '-', text: 'DEL price:42 after every update' }],
      flows: [
        go(['server', 'db'], 'request', { period: 3600, label: 'UPDATE price = $24' }),
        go(['server', 'cache'], 'request', { period: 3600, delay: 900, label: 'DEL price:42' }),
        { path: ['server', 'cache', 'server', 'db', 'server', 'cache'], kinds: ['request', 'handshake', 'request', 'response', 'response'], dur: 3000, period: 3600, delay: 1800 },
      ],
      badges: { db: { text: 'price: $24', tone: 'ok' }, cache: { text: 'price: $24', tone: 'ok' } },
    },
    {
      short: 'Eviction', tag: 'technique', title: 'When memory fills up',
      body: [
        'RAM is limited. When the cache is full it must <b>evict</b> something — usually the least recently used key (<b>LRU</b>).',
        'Popular items stay; rarely used ones fall out and get refetched on demand, so the hit rate dips slightly.',
      ],
      changes: [{ op: '~', text: 'Hit rate 95% → 92%' }, { op: '~', text: 'DB load 450 → 720' }],
      badges: { cache: { text: 'LRU · 8 GB full', tone: 'warn' } },
      flows: [
        rt(['server', 'cache'], { count: 3, period: 1600 }),
        rt(['server', 'db'], { period: 3200, delay: 800 }),
      ],
      stats: { db: { cpu: 18 } },
      metrics: { hit: good('92%'), latency: good('4 ms'), dbload: '720' },
    },
    {
      short: 'Herd', tag: 'problem', title: 'The thundering herd',
      body: [
        'The <code>top-products</code> key — read 8,000 times a second — expires. In that instant thousands of requests miss at once, and <b>all</b> of them hit the database.',
        'Fixes: let only <b>one</b> request refill the key while the others wait for it, or refresh popular keys just <i>before</i> they expire.',
      ],
      changes: [{ op: '-', text: 'Hot key expired' }, { op: '~', text: 'DB load 720 → 8,000' }],
      states: { db: 'hot' }, badges: { cache: { text: 'top-products expired', tone: 'bad' }, db: '3,000 concurrent' },
      flows: [
        go(['server', 'cache', 'server'], 'handshake', { count: 2, period: 1600 }),
        go(['server', 'db'], 'request', { count: 8, period: 1300 }),
      ],
      stats: { db: { cpu: 99 } },
      metrics: { hit: bad('8% (hot key gone)'), latency: bad('900 ms'), dbload: bad('8,000') },
    },
    {
      short: 'Recap', tag: 'recap', title: 'Recap',
      body: [
        'Caches trade <b>freshness</b> for <b>speed</b>. Read the cache first, fill it on a miss (cache-aside), expire entries with a TTL, and delete keys when the data changes.',
        'Watch the hit rate, size memory for your hot set, and protect the database from stampedes when hot keys expire.',
      ],
      callout: { type: 'key', text: 'Next: Content Delivery — caching, but spread around the planet.' },
      states: {}, badges: { cache: { text: 'hit 96%', tone: 'ok' } },
      flows: [
        go(['users', 'server'], 'request', { count: 3, period: 1800 }),
        rt(['server', 'cache'], { count: 4, period: 1600 }),
        rt(['server', 'db'], { period: 4000 }),
      ],
      stats: { db: { cpu: 10 } },
      metrics: { hit: good('96%'), latency: good('3 ms'), dbload: good('360') },
    },
  ],
};

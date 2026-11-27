import { rt, go, bad, warn, good } from './_helpers.js';

const L2 = [{ kind: 'request', label: 'request' }, { kind: 'response', label: 'response' }];
const L3 = [...L2, { kind: 'fail', label: 'failed / stale' }];

export default {
  // ------------------------------------------------------------------ SQL vs NoSQL
  'sql-nosql': {
    subtitle: 'Tables with joins, or documents and keys? Choose by how your data is read and written.',
    minutes: 10, level: 'Beginner',
    metrics: [
      { id: 'model', label: 'Model', icon: 'layers' },
      { id: 'query', label: 'Query', icon: 'search' },
      { id: 'scale', label: 'Scales by', icon: 'gauge' },
    ],
    legend: L2,
    nodes: {
      app: { kind: 'server', x: 0, y: 0, label: 'App' },
      sql: { kind: 'db', x: 7, y: -4, label: 'SQL', sub: 'Postgres' },
      nosql: { kind: 'cache', x: 7, y: 4, label: 'NoSQL', sub: 'DynamoDB', icon: 'layers' },
      n2: { kind: 'cache', x: 13, y: 1, label: 'Partition 2', icon: 'layers' },
      n3: { kind: 'cache', x: 13, y: 8, label: 'Partition 3', icon: 'layers' },
    },
    learn: [
      { text: 'What relational databases are good at', at: 2 },
      { text: 'Document and key-value stores', at: 3 },
      { text: 'How each family scales', at: 4 },
      { text: 'Choosing by access pattern', at: 5 },
    ],
    steps: [
      {
        short: 'Two families', tag: 'setup', title: 'Two families of databases',
        body: [
          '<b>SQL</b> (relational) databases store rows in tables with a fixed schema and let you join them in any way you like.',
          '<b>NoSQL</b> is a loose family: key-value, document, wide-column and graph stores. They usually trade query flexibility for scale and simplicity.',
        ],
        show: ['app', 'sql', 'nosql'], edges: [['app', 'sql'], ['app', 'nosql']],
        flows: [rt(['app', 'sql'], { period: 2800 }), rt(['app', 'nosql'], { period: 2800, delay: 1400 })],
      },
      {
        short: 'Joins', tag: 'technique', title: 'Relational: tables and joins',
        body: [
          'Users, orders and products live in separate tables, linked by IDs. One query can ask “total spend per country last month” — even if nobody planned for it.',
          'Data is stored once (<b>normalised</b>), so updates happen in one place.',
        ],
        show: ['app', 'sql'], states: { nosql: 'dim' }, edges: [['app', 'sql']],
        flows: [rt(['app', 'sql'], { label: 'SELECT … JOIN orders JOIN users' })],
        metrics: { model: 'tables', query: 'any (SQL)', scale: 'bigger box' },
      },
      {
        short: 'Transactions', tag: 'technique', title: 'Strong transactions',
        body: [
          'Moving $50 between accounts must debit one and credit the other — both or neither. Relational databases give you <b>ACID</b> transactions for exactly this.',
          'That’s why money, inventory and bookings usually live in SQL.',
        ],
        flows: [rt(['app', 'sql'], { label: 'BEGIN; UPDATE…; UPDATE…; COMMIT' })],
        badges: { sql: { text: 'ACID', tone: 'ok' } },
      },
      {
        short: 'Documents', tag: 'technique', title: 'Documents and keys',
        body: [
          'A document store keeps a whole object — a user with their settings and addresses — as one JSON blob, fetched by key in a single read.',
          'No joins, flexible schema. Perfect when you always read the object as a whole.',
        ],
        show: ['app', 'sql', 'nosql'], states: { sql: 'dim' }, badges: {}, edges: [['app', 'nosql']],
        flows: [rt(['app', 'nosql'], { count: 3, period: 1800, label: 'GET user#42' })],
        metrics: { model: 'documents / keys', query: 'by key', scale: 'more boxes' },
      },
      {
        short: 'Scale out', tag: 'tradeoff', title: 'Scaling out',
        body: [
          'Most NoSQL stores were built to <b>partition</b> data across many machines automatically: add nodes, get capacity.',
          'Relational databases can do this too (sharding, distributed SQL), but it’s harder. In exchange, NoSQL often limits you to queries by key.',
        ],
        show: ['app', 'nosql', 'n2', 'n3'], states: {}, edges: [['app', 'nosql'], ['app', 'n2'], ['app', 'n3']],
        flows: [rt(['app', 'nosql']), rt(['app', 'n2'], { delay: 600 }), rt(['app', 'n3'], { delay: 1200 })],
      },
      {
        short: 'Recap', tag: 'recap', title: 'Pick by access pattern',
        body: [
          'Default to <b>SQL</b> when data is relational, you need transactions, or you don’t yet know your queries.',
          'Reach for <b>NoSQL</b> for huge scale with simple key-based access: sessions, carts, feeds, event logs. Many systems use both.',
        ],
        callout: { type: 'key', text: 'Next: Indexes — how either kind finds a row quickly.' },
        show: ['app', 'sql', 'nosql', 'n2', 'n3'], edges: [['app', 'sql'], ['app', 'nosql'], ['app', 'n2'], ['app', 'n3']],
        flows: [rt(['app', 'sql']), rt(['app', 'nosql'], { delay: 800 })],
        metrics: { model: 'both', query: '—', scale: '—' },
      },
    ],
  },

  // ------------------------------------------------------------------ Indexes
  indexes: {
    subtitle: 'How a database finds one row among millions without reading them all.',
    minutes: 8, level: 'Beginner',
    metrics: [
      { id: 'time', label: 'Query time', icon: 'timer' },
      { id: 'rows', label: 'Rows read', icon: 'list' },
      { id: 'write', label: 'Insert cost', icon: 'database' },
    ],
    legend: L2,
    nodes: {
      app: { kind: 'server', x: 0, y: 0, label: 'App' },
      db: { kind: 'db', x: 7, y: 0, label: 'orders', sub: '10M rows' },
    },
    learn: [
      { text: 'Why unindexed queries scan everything', at: 0 },
      { text: 'How a B-tree index works', at: 1 },
      { text: 'Composite and covering indexes', at: 4 },
      { text: 'The write cost of indexes', at: 3 },
    ],
    steps: [
      {
        short: 'Full scan', tag: 'problem', title: 'Reading every row',
        body: [
          '<code>SELECT * FROM orders WHERE user_id = 42</code>. Without an index, the database has no idea where user 42’s rows are, so it reads all <b>10 million</b>.',
          'Fine with 1,000 rows. Painful with millions.',
        ],
        show: ['app', 'db'], edges: [['app', 'db', 'hot']],
        flows: [rt(['app', 'db'], { dur: 3200, period: 3600, label: 'WHERE user_id = 42', labelTone: 'bad' })],
        states: { db: 'hot' }, stats: { db: { cpu: 92 } }, badges: { db: 'full table scan' },
        metrics: { time: bad('2.1 s'), rows: bad('10,000,000'), write: '1×' },
      },
      {
        short: 'B-tree', tag: 'solution', title: 'An index is a sorted lookup',
        body: [
          'An index on <code>user_id</code> keeps the values <b>sorted</b> in a tree (a B-tree), each pointing to its rows. Like the index at the back of a book.',
          'Finding 42 takes a few hops down the tree — about log₂(10M) ≈ 23 comparisons, not 10 million.',
        ],
        changes: [{ op: '+', text: 'CREATE INDEX ON orders(user_id)' }],
        flows: [rt(['app', 'db'], { count: 3, period: 1600, label: 'index seek' })],
        states: { db: 'ok' }, stats: { db: { cpu: 6 } }, badges: { db: { text: 'idx_user_id', tone: 'ok' } },
        metrics: { time: good('2 ms'), rows: good('14'), write: '2×' },
      },
      {
        short: 'Composite', tag: 'technique', title: 'Composite indexes',
        body: [
          'For “user 42’s orders, newest first”, index both columns: <code>(user_id, created_at)</code>. Rows are sorted by user, then by date inside each user.',
          'Order matters: this index helps queries on <code>user_id</code> alone, but not on <code>created_at</code> alone.',
        ],
        flows: [rt(['app', 'db'], { count: 2, period: 1800, label: 'WHERE user_id=42 ORDER BY created_at' })],
        badges: { db: { text: '(user_id, created_at)', tone: 'ok' } },
      },
      {
        short: 'Write cost', tag: 'tradeoff', title: 'Writes pay for every index',
        body: [
          'Each index is a separate structure that must be updated on every insert, update and delete. Five indexes ≈ six writes per row.',
          'Indexes also take disk and memory. Add the ones your queries need — not one per column.',
        ],
        callout: { type: 'warn', text: 'Unused indexes are pure cost. Most databases can tell you which ones are never read.' },
        flows: [go(['app', 'db'], 'heavy', { count: 3, period: 1800, label: 'INSERT → 6 writes' })],
        states: {}, badges: { db: { text: '5 indexes', tone: 'warn' } }, stats: { db: { cpu: 55 } },
        metrics: { write: warn('6×') },
      },
      {
        short: 'Covering', tag: 'insight', title: 'Covering indexes',
        body: [
          'If the index already contains every column the query needs, the database never touches the table at all — an <b>index-only</b> read.',
          'Useful for hot queries like listing order IDs and totals.',
        ],
        flows: [rt(['app', 'db'], { count: 3, period: 1600, label: 'index-only scan' })],
        states: { db: 'ok' }, badges: { db: { text: 'covering', tone: 'ok' } }, stats: { db: { cpu: 4 } },
        metrics: { time: good('0.6 ms'), write: '3×' },
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          'Index the columns you filter, join and sort on. Put the most selective, equality-matched column first in composite indexes.',
          'Use <code>EXPLAIN</code> to see whether a query scans or seeks, and drop indexes nothing uses.',
        ],
        callout: { type: 'key', text: 'Next: Storage Engines — what’s under the index.' },
        states: {}, badges: {},
        flows: [rt(['app', 'db'], { count: 2, period: 2000 })],
      },
    ],
  },

  // ------------------------------------------------------------------ Storage engines
  'storage-engines': {
    subtitle: 'B-trees vs LSM-trees: how a database actually lays bytes on disk.',
    minutes: 11, level: 'Intermediate',
    metrics: [
      { id: 'writes', label: 'Write speed', icon: 'download' },
      { id: 'reads', label: 'Read speed', icon: 'search' },
      { id: 'engine', label: 'Engine', icon: 'layers' },
    ],
    legend: [{ kind: 'request', label: 'write' }, { kind: 'response', label: 'read result' }, { kind: 'heavy', label: 'flush / compact' }],
    nodes: {
      app: { kind: 'server', x: 0, y: 0, label: 'App' },
      btree: { kind: 'db', x: 7, y: -6, label: 'B-tree', sub: 'pages' },
      wal: { kind: 'storage', x: 7, y: 2, label: 'WAL', sub: 'append-only' },
      mem: { kind: 'cache', x: 7, y: 8, label: 'Memtable' },
      sst: { kind: 'storage', x: 14, y: 6, label: 'SSTables', sub: 'sorted files' },
    },
    learn: [
      { text: 'How B-trees update pages in place', at: 1 },
      { text: 'How LSM-trees turn writes into appends', at: 3 },
      { text: 'Flushing, compaction and bloom filters', at: 5 },
      { text: 'Which engine suits which workload', at: 6 },
    ],
    steps: [
      {
        short: 'Writes', tag: 'setup', title: 'What happens on a write?',
        body: [
          'Under every database is a <b>storage engine</b> deciding how rows are laid out on disk. Two designs dominate: <b>B-trees</b> and <b>LSM-trees</b>.',
          'They make opposite trade-offs between read and write speed.',
        ],
        show: ['app', 'btree', 'wal', 'mem'], edges: [['app', 'btree'], ['app', 'wal'], ['app', 'mem']],
        flows: [go(['app', 'btree'], 'request', { period: 2400, label: 'INSERT row' }), go(['app', 'wal'], 'request', { period: 2400, delay: 800 }), go(['app', 'mem'], 'request', { period: 2400, delay: 1600 })],
      },
      {
        short: 'B-tree', tag: 'technique', title: 'B-tree: update in place',
        body: [
          'A B-tree stores data in fixed-size <b>pages</b> (e.g. 8 KB) arranged as a sorted tree. A write finds the right page and overwrites it.',
          'Reads are fast and predictable: walk down 3–4 levels. Postgres, MySQL and SQL Server work this way.',
        ],
        show: ['app', 'btree'], edges: [['app', 'btree']],
        flows: [rt(['app', 'btree'], { count: 2, period: 2000, label: 'find page → overwrite' })],
        metrics: { engine: 'B-tree', reads: good('fast'), writes: 'ok' },
      },
      {
        short: 'Random IO', tag: 'tradeoff', title: 'Lots of random writes',
        body: [
          'Every small write rewrites a whole page somewhere random on disk, plus a log entry for crash safety. Under heavy write load, that random I/O becomes the bottleneck.',
          'Pages also split as they fill, leaving space wasted.',
        ],
        flows: [go(['app', 'btree'], 'request', { count: 8, period: 1400 })],
        states: { btree: 'hot' }, stats: { btree: { cpu: 90 } }, badges: { btree: 'random I/O' },
        metrics: { writes: bad('slow at scale') },
      },
      {
        short: 'LSM', tag: 'technique', title: 'LSM-tree: append now, sort later',
        body: [
          'An LSM-tree never overwrites. A write is appended to a <b>write-ahead log</b> (for durability) and inserted into an in-memory sorted table, the <b>memtable</b>.',
          'Both are fast: a sequential append and a memory insert.',
        ],
        show: ['app', 'btree', 'wal', 'mem'], states: { btree: 'dim' }, badges: {}, stats: {},
        edges: [['app', 'wal'], ['app', 'mem']],
        flows: [go(['app', 'wal'], 'request', { count: 4, period: 1500 }), go(['app', 'mem'], 'request', { count: 4, period: 1500, delay: 100 })],
        metrics: { engine: 'LSM', writes: good('very fast') },
      },
      {
        short: 'Flush', tag: 'technique', title: 'Flush and compact',
        body: [
          'When the memtable fills, it’s written to disk in one go as an immutable sorted file: an <b>SSTable</b>.',
          'In the background, <b>compaction</b> merges SSTables, dropping overwritten and deleted values.',
        ],
        show: ['app', 'wal', 'mem', 'sst'], states: {}, edges: [['app', 'wal'], ['app', 'mem'], ['mem', 'sst']],
        flows: [go(['app', 'mem'], 'request', { count: 3, period: 1500 }), go(['mem', 'sst'], 'heavy', { period: 3000, label: 'flush' })],
      },
      {
        short: 'Reads', tag: 'tradeoff', title: 'Reads may check several files',
        body: [
          'A read checks the memtable, then SSTables newest to oldest. That’s more work than one B-tree walk.',
          '<b>Bloom filters</b> answer “definitely not in this file” cheaply, so most files are skipped.',
        ],
        flows: [rt(['app', 'mem', 'sst'], { label: 'memtable → bloom → SSTable' })],
        badges: { sst: { text: 'bloom filters', tone: 'ok' } },
        metrics: { reads: warn('ok, more variable') },
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          '<b>B-trees</b> (Postgres, MySQL): predictable, fast reads; good all-rounders.',
          '<b>LSM-trees</b> (Cassandra, RocksDB, ScyllaDB): very high write throughput; reads lean on bloom filters and compaction.',
        ],
        callout: { type: 'key', text: 'Next: Replication — keeping copies of data on more than one machine.' },
        show: ['app', 'btree', 'wal', 'mem', 'sst'], badges: {},
        edges: [['app', 'btree'], ['app', 'wal'], ['app', 'mem'], ['mem', 'sst']],
        flows: [rt(['app', 'btree']), go(['app', 'mem'], 'request', { delay: 700 })],
        metrics: { engine: 'both', reads: '—', writes: '—' },
      },
    ],
  },

  // ------------------------------------------------------------------ Replication
  replication: {
    subtitle: 'Copies of your data on several machines — for read scale and for surviving failures.',
    minutes: 10, level: 'Intermediate',
    metrics: [
      { id: 'reads', label: 'Read capacity', icon: 'activity' },
      { id: 'lag', label: 'Replica lag', icon: 'timer' },
      { id: 'avail', label: 'If primary dies', icon: 'heart' },
    ],
    legend: [{ kind: 'request', label: 'write / read' }, { kind: 'response', label: 'response' }, { kind: 'heavy', label: 'replication' }, { kind: 'fail', label: 'stale / failed' }],
    nodes: {
      app: { kind: 'server', x: 0, y: 0, label: 'App' },
      primary: { kind: 'db', x: 7, y: 0, label: 'Primary' },
      r1: { kind: 'db', x: 13, y: -5, label: 'Replica 1' },
      r2: { kind: 'db', x: 13, y: 5, label: 'Replica 2' },
    },
    learn: [
      { text: 'Primary–replica replication', at: 1 },
      { text: 'Scaling reads with replicas', at: 2 },
      { text: 'Replication lag and read-your-writes', at: 3 },
      { text: 'Sync vs async and failover', at: 5 },
    ],
    steps: [
      {
        short: 'One DB', tag: 'problem', title: 'One database, two problems',
        body: [
          'All reads and writes hit one database. Reads outnumber writes 10 to 1 and the machine is maxed out.',
          'Worse, if it dies, so does the whole product.',
        ],
        show: ['app', 'primary'], edges: [['app', 'primary']],
        flows: [rt(['app', 'primary'], { count: 6, period: 1800 })],
        states: { primary: 'hot' }, stats: { primary: { cpu: 94 } },
        metrics: { reads: bad('maxed out'), lag: '—', avail: bad('outage') },
      },
      {
        short: 'Replicas', tag: 'solution', title: 'Primary and replicas',
        body: [
          'Add <b>replicas</b>: copies that receive every change from the <b>primary</b> through its change log.',
          'All writes still go to the primary, which streams them to the replicas.',
        ],
        changes: [{ op: '+', text: '2 replicas' }],
        show: ['app', 'primary', 'r1', 'r2'], edges: [['app', 'primary'], ['primary', 'r1'], ['primary', 'r2']],
        flows: [go(['app', 'primary'], 'request', { period: 2000, label: 'write' }), go(['primary', 'r1'], 'heavy', { period: 2000, delay: 900 }), go(['primary', 'r2'], 'heavy', { period: 2000, delay: 900 })],
        states: {}, stats: { primary: { cpu: 80 } },
        metrics: { reads: warn('1× (reads still on primary)'), lag: '~50 ms', avail: warn('replicas on standby') },
      },
      {
        short: 'Read scale', tag: 'technique', title: 'Send reads to replicas',
        body: [
          'Route reads to the replicas and writes to the primary. With 2 replicas you roughly triple read capacity.',
          'Need more? Add replicas.',
        ],
        edges: [['app', 'primary'], ['primary', 'r1'], ['primary', 'r2'], ['app', 'r1'], ['app', 'r2']],
        flows: [go(['app', 'primary'], 'request', { period: 2400 }), rt(['app', 'r1'], { count: 2, period: 2000 }), rt(['app', 'r2'], { count: 2, period: 2000, delay: 500 })],
        stats: { primary: { cpu: 30 }, r1: { cpu: 40 }, r2: { cpu: 41 } },
        metrics: { reads: good('3×') },
      },
      {
        short: 'Lag', tag: 'tradeoff', title: 'Replication lag',
        body: [
          'Replicas apply changes a little later — usually milliseconds, sometimes seconds under load. You update your profile, refresh, and the read hits a replica that hasn’t caught up: your change “vanished”.',
          'Fix for <b>read-your-writes</b>: read from the primary for a short time after a user writes.',
        ],
        callout: { type: 'warn', text: 'With async replicas, any read might be slightly stale. Design for it.' },
        flows: [go(['app', 'primary'], 'request', { period: 2600, label: 'UPDATE name' }), rt(['app', 'r1'], { kinds: ['request', 'fail'], period: 2600, delay: 600, label: 'old name!', labelTone: 'bad' })],
        badges: { r1: { text: 'lag 2 s', tone: 'warn' } },
        metrics: { lag: warn('2 s') },
      },
      {
        short: 'Sync/async', tag: 'technique', title: 'Synchronous vs asynchronous',
        body: [
          '<b>Synchronous</b>: the primary waits for a replica to confirm before acknowledging a write. No data loss on failover, but every write is slower.',
          '<b>Asynchronous</b>: acknowledge immediately. Fast, but the last few writes may be lost if the primary dies. Many setups use one sync replica and the rest async.',
        ],
        badges: { r1: { text: 'sync', tone: 'ok' }, r2: { text: 'async', tone: 'warn' } },
        flows: [go(['app', 'primary'], 'request', { period: 2400 }), rt(['primary', 'r1'], { period: 2400, delay: 700 }), go(['primary', 'r2'], 'heavy', { period: 2400, delay: 700 })],
        metrics: { lag: '0 ms / 80 ms' },
      },
      {
        short: 'Failover', tag: 'solution', title: 'Failover',
        body: [
          'The primary crashes. The system detects it and <b>promotes</b> the most up-to-date replica to primary. Writes resume within seconds.',
          'Watch out for <b>split brain</b>: the old primary must not come back still thinking it’s in charge.',
        ],
        edges: [['app', 'r1'], ['r1', 'r2'], ['primary', 'r1', 'dead']],
        states: { primary: 'down' }, badges: { primary: 'crashed', r1: { text: 'promoted → primary', tone: 'ok' } },
        flows: [rt(['app', 'r1'], { count: 2, period: 2000 }), go(['r1', 'r2'], 'heavy', { period: 2000, delay: 900 })],
        stats: { r1: { cpu: 55 }, r2: { cpu: 40 } },
        metrics: { avail: good('~10 s blip') },
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          'Replication copies data from a primary to replicas. It scales <b>reads</b> and provides <b>failover</b> — it does not scale writes.',
          'Mind replication lag, choose sync vs async deliberately, and automate failover carefully.',
        ],
        callout: { type: 'key', text: 'Next: Sharding — when writes or data size outgrow one machine.' },
        states: {}, badges: {},
        edges: [['app', 'primary'], ['primary', 'r1'], ['primary', 'r2'], ['app', 'r1'], ['app', 'r2']],
        flows: [go(['app', 'primary'], 'request', { period: 2400 }), rt(['app', 'r1'], { period: 2400, delay: 500 }), rt(['app', 'r2'], { period: 2400, delay: 1100 })],
      },
    ],
  },

  // ------------------------------------------------------------------ Sharding
  sharding: {
    subtitle: 'Split one huge database into many smaller ones — and choose the split carefully.',
    minutes: 11, level: 'Intermediate',
    metrics: [
      { id: 'size', label: 'Data per node', icon: 'database' },
      { id: 'writes', label: 'Write capacity', icon: 'activity' },
      { id: 'skew', label: 'Hottest shard', icon: 'gauge' },
    ],
    legend: L3,
    nodes: {
      app: { kind: 'server', x: 0, y: 0, label: 'App' },
      router: { kind: 'lb', x: 6, y: 0, label: 'Router', icon: 'hash' },
      big: { kind: 'db', x: 12, y: 0, label: 'Database', sub: '5 TB' },
      s1: { kind: 'db', x: 12, y: -6, label: 'Shard 1' },
      s2: { kind: 'db', x: 12, y: 0, label: 'Shard 2' },
      s3: { kind: 'db', x: 12, y: 6, label: 'Shard 3' },
    },
    learn: [
      { text: 'When one database is too small', at: 0 },
      { text: 'Partitioning by a shard key', at: 2 },
      { text: 'Hot shards and cross-shard queries', at: 4 },
      { text: 'Why resharding is hard', at: 5 },
    ],
    steps: [
      {
        short: 'Too big', tag: 'problem', title: 'Outgrowing one machine',
        body: [
          '5 TB of data and 20,000 writes per second. Replicas don’t help — every write still lands on the single primary — and the disk is nearly full.',
          'You need to split the data itself.',
        ],
        show: ['app', 'big'], edges: [['app', 'big', 'hot']],
        flows: [go(['app', 'big'], 'request', { count: 8, period: 1400 })],
        states: { big: 'hot' }, stats: { big: { cpu: 97 } }, badges: { big: 'disk 92%' },
        metrics: { size: bad('5 TB'), writes: bad('maxed'), skew: '—' },
      },
      {
        short: 'Split', tag: 'solution', title: 'Split the data into shards',
        body: [
          '<b>Sharding</b> (horizontal partitioning) splits rows across several databases. Each shard holds a slice and handles only that slice’s reads and writes.',
          'Three shards ≈ three times the capacity and a third of the data each.',
        ],
        changes: [{ op: '+', text: 'Router + 3 shards' }],
        show: ['app', 'router', 's1', 's2', 's3'], edges: [['app', 'router'], ['router', 's1'], ['router', 's2'], ['router', 's3']],
        states: {}, badges: {},
        flows: [go(['app', 'router', 's1']), go(['app', 'router', 's2'], 'request', { delay: 600 }), go(['app', 'router', 's3'], 'request', { delay: 1200 })],
        stats: { s1: { cpu: 34 }, s2: { cpu: 33 }, s3: { cpu: 35 } },
        metrics: { size: good('1.7 TB'), writes: good('3×'), skew: '35%' },
      },
      {
        short: 'Shard key', tag: 'technique', title: 'Choose a shard key',
        body: [
          'Each row’s <b>shard key</b> decides where it lives. With <code>hash(user_id) % 3</code>, user 42’s data always lands on the same shard.',
          'Pick a key that most queries include, so each query touches just one shard.',
        ],
        flows: [rt(['app', 'router', 's2'], { label: 'hash(42) % 3 = 1', labelSeg: 1 })],
        badges: { s1: { text: 'users 0, 3, 6…', tone: 'ok' }, s2: { text: 'users 1, 4, 7…', tone: 'ok' }, s3: { text: 'users 2, 5, 8…', tone: 'ok' } },
      },
      {
        short: 'Hot shard', tag: 'problem', title: 'The hot shard',
        body: [
          'A celebrity with 50 million followers lives on Shard 1. Every like and comment on their posts hits that one shard.',
          'Same risk if you shard by range (A–H, I–P…) or by date — today’s shard takes all the writes.',
        ],
        callout: { type: 'warn', text: 'A good shard key spreads load evenly — not just data.' },
        badges: { s1: '@celebrity' },
        states: { s1: 'hot' }, stats: { s1: { cpu: 96 }, s2: { cpu: 22 }, s3: { cpu: 20 } },
        flows: [go(['app', 'router', 's1'], 'request', { count: 6, period: 1500 })],
        metrics: { skew: bad('96%') },
      },
      {
        short: 'Cross-shard', tag: 'tradeoff', title: 'Queries across shards',
        body: [
          '“Top 10 posts across everyone” needs every shard: the router asks all of them and merges results (<b>scatter-gather</b>). Slower, and as slow as the slowest shard.',
          'Joins and transactions across shards are harder still.',
        ],
        states: {}, badges: {}, stats: { s1: { cpu: 40 }, s2: { cpu: 38 }, s3: { cpu: 39 } },
        flows: [rt(['router', 's1']), rt(['router', 's2']), rt(['router', 's3'])],
        metrics: { skew: '40%' },
      },
      {
        short: 'Resharding', tag: 'tradeoff', title: 'Adding a shard moves almost everything',
        body: [
          'With <code>hash % 3</code>, going to 4 shards changes the answer for most keys — so most data must move. Painful at terabyte scale.',
          'That’s the problem consistent hashing solves.',
        ],
        flows: [go(['s1', 's2'], 'heavy', { period: 2000 }), go(['s2', 's3'], 'heavy', { period: 2000, delay: 700 }), go(['s3', 's1'], 'heavy', { period: 2000, delay: 1400 })],
        edges: [['app', 'router'], ['router', 's1'], ['router', 's2'], ['router', 's3'], ['s1', 's2', 'long'], ['s2', 's3', 'long']],
        badges: { s2: { text: 'moving 75% of keys', tone: 'warn' } },
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          'Sharding scales <b>writes and storage</b> by splitting data across databases. Choose a shard key that matches your queries and spreads load evenly.',
          'Expect cost: cross-shard queries, harder transactions, and resharding. Shard only when you must.',
        ],
        callout: { type: 'key', text: 'Next: Consistent Hashing.' },
        edges: [['app', 'router'], ['router', 's1'], ['router', 's2'], ['router', 's3']], badges: {},
        flows: [go(['app', 'router', 's1']), go(['app', 'router', 's2'], 'request', { delay: 600 }), go(['app', 'router', 's3'], 'request', { delay: 1200 })],
      },
    ],
  },

  // ------------------------------------------------------------------ Consistent hashing
  'consistent-hashing': {
    subtitle: 'Place keys and servers on a ring so adding a server moves only a sliver of data.',
    minutes: 9, level: 'Intermediate',
    metrics: [
      { id: 'nodes', label: 'Nodes', icon: 'server' },
      { id: 'moved', label: 'Keys moved', icon: 'download' },
      { id: 'balance', label: 'Balance', icon: 'split' },
    ],
    legend: [{ kind: 'request', label: 'key lookup' }, { kind: 'heavy', label: 'keys moving' }],
    nodes: {
      app: { kind: 'server', x: -7, y: 0, label: 'App' },
      ring: { kind: 'lb', x: 0, y: 0, label: 'Ring', icon: 'hash' },
      a: { kind: 'cache', x: 0, y: -7, label: 'Node A' },
      b: { kind: 'cache', x: 7, y: 0, label: 'Node B' },
      c: { kind: 'cache', x: 0, y: 7, label: 'Node C' },
      d: { kind: 'cache', x: 6, y: -6, label: 'Node D', tone: 'dns' },
    },
    learn: [
      { text: 'Why modulo hashing reshuffles everything', at: 0 },
      { text: 'Mapping keys and nodes onto a ring', at: 1 },
      { text: 'Adding and removing nodes cheaply', at: 2 },
      { text: 'Virtual nodes for even load', at: 3 },
    ],
    steps: [
      {
        short: 'Modulo', tag: 'problem', title: 'hash % N breaks when N changes',
        body: [
          'A cache cluster with 3 nodes puts key <i>k</i> on node <code>hash(k) % 3</code>. Add a 4th node and <code>% 4</code> gives a different answer for ~75% of keys.',
          'Suddenly most lookups miss, and the database behind the cache gets flattened.',
        ],
        show: ['app', 'ring', 'a', 'b', 'c'], edges: [['app', 'ring'], ['ring', 'a'], ['ring', 'b'], ['ring', 'c']],
        flows: [go(['a', 'b'], 'heavy', { period: 1800 }), go(['b', 'c'], 'heavy', { period: 1800, delay: 600 }), go(['c', 'a'], 'heavy', { period: 1800, delay: 1200 })],
        metrics: { nodes: '3 → 4', moved: bad('75%'), balance: 'even' },
      },
      {
        short: 'Ring', tag: 'solution', title: 'Put everything on a ring',
        body: [
          'Hash both <b>nodes</b> and <b>keys</b> onto the same circle of numbers (0 to 2³²). A key belongs to the first node you meet walking <b>clockwise</b> from it.',
          'Each node owns the arc of the ring just before it.',
        ],
        flows: [go(['app', 'ring', 'a'], 'request', { label: 'key “cart:7” → A', labelSeg: 1 }), go(['app', 'ring', 'b'], 'request', { delay: 700 }), go(['app', 'ring', 'c'], 'request', { delay: 1400 })],
        metrics: { nodes: '3', moved: '—' },
      },
      {
        short: 'Add node', tag: 'technique', title: 'Adding a node',
        body: [
          'Node D lands on the ring between A and B. It takes over only the keys in its new arc — keys that used to go to B.',
          'Every other key stays put. On average just <b>1/N</b> of keys move.',
        ],
        changes: [{ op: '+', text: 'Node D' }, { op: '~', text: 'Only B’s arc is split' }],
        show: ['app', 'ring', 'a', 'b', 'c', 'd'], edges: [['app', 'ring'], ['ring', 'a'], ['ring', 'b'], ['ring', 'c'], ['ring', 'd']],
        flows: [go(['b', 'd'], 'heavy', { period: 2200, label: '≈ 25% of keys' })],
        metrics: { nodes: '4', moved: good('25%') },
      },
      {
        short: 'Virtual nodes', tag: 'problem', title: 'Uneven arcs → virtual nodes',
        body: [
          'With few nodes, random positions leave some arcs huge and others tiny — uneven load.',
          'Fix: give each physical node many positions (<b>virtual nodes</b>, e.g. 100 each). Arcs average out, and a bigger machine can get more vnodes.',
        ],
        states: { b: 'hot' }, stats: { b: { cpu: 82 }, a: { cpu: 30 }, c: { cpu: 25 }, d: { cpu: 20 } },
        flows: [go(['app', 'ring', 'b'], 'request', { count: 4, period: 1600 })],
        metrics: { balance: warn('uneven') },
      },
      {
        short: 'Remove', tag: 'solution', title: 'Removing a node',
        body: [
          'Node C fails. Its keys simply fall to the next node clockwise. Everyone else is unaffected.',
          'With virtual nodes, C’s load is spread across all survivors rather than dumped on one neighbour.',
        ],
        states: { c: 'down' }, badges: { c: 'removed' }, stats: { a: { cpu: 45 }, b: { cpu: 44 }, d: { cpu: 46 } },
        flows: [go(['app', 'ring', 'a']), go(['app', 'ring', 'b'], 'request', { delay: 600 }), go(['app', 'ring', 'd'], 'request', { delay: 1200 })],
        metrics: { nodes: '3', moved: good('~25%'), balance: good('even (vnodes)') },
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          'Consistent hashing maps keys and nodes to a ring; each key goes to the next node clockwise. Adding or removing a node moves only ~1/N of keys.',
          'Virtual nodes keep load even. Used by DynamoDB, Cassandra, memcached clients and many load balancers.',
        ],
        callout: { type: 'key', text: 'Next: Unique IDs at Scale.' },
        states: {}, badges: {}, stats: {},
        flows: [go(['app', 'ring', 'a']), go(['app', 'ring', 'b'], 'request', { delay: 500 }), go(['app', 'ring', 'c'], 'request', { delay: 1000 }), go(['app', 'ring', 'd'], 'request', { delay: 1500 })],
      },
    ],
  },

  // ------------------------------------------------------------------ Unique IDs
  'unique-ids': {
    subtitle: 'Generate IDs that never collide, across many machines, without a central bottleneck.',
    minutes: 8, level: 'Intermediate',
    metrics: [
      { id: 'scheme', label: 'Scheme', icon: 'hash' },
      { id: 'size', label: 'Size', icon: 'database' },
      { id: 'sortable', label: 'Time-sortable', icon: 'list' },
    ],
    legend: L3,
    nodes: {
      a: { kind: 'server', x: 0, y: -5, label: 'Server A' },
      b: { kind: 'server', x: 0, y: 5, label: 'Server B' },
      db: { kind: 'db', x: 7, y: 0, label: 'Database', sub: 'AUTO_INCREMENT' },
    },
    learn: [
      { text: 'Why auto-increment stops working', at: 1 },
      { text: 'UUIDs and their costs', at: 2 },
      { text: 'Snowflake-style time-ordered IDs', at: 3 },
    ],
    steps: [
      {
        short: 'Need IDs', tag: 'setup', title: 'Every row needs an ID',
        body: [
          'With one database, <code>AUTO_INCREMENT</code> hands out 1, 2, 3… Simple, compact and in creation order.',
          'Every server asks the database for the next number.',
        ],
        show: ['a', 'b', 'db'], edges: [['a', 'db'], ['b', 'db']],
        flows: [rt(['a', 'db'], { period: 2400, label: 'next id → 1042' }), rt(['b', 'db'], { period: 2400, delay: 1200 })],
        metrics: { scheme: 'auto-increment', size: '8 bytes', sortable: 'yes' },
      },
      {
        short: 'Bottleneck', tag: 'problem', title: 'One counter, many writers',
        body: [
          'Now data is sharded across databases, each with its own counter — two shards both hand out ID 1042. Collision.',
          'A single central counter avoids that, but becomes a bottleneck and a single point of failure.',
        ],
        states: { db: 'hot' }, badges: { db: 'id 1042 issued twice' },
        flows: [rt(['a', 'db'], { kinds: ['request', 'fail'], period: 2000 }), rt(['b', 'db'], { kinds: ['request', 'fail'], period: 2000, delay: 300 })],
      },
      {
        short: 'UUID', tag: 'technique', title: 'UUIDs: no coordination at all',
        body: [
          'Each server generates a random 128-bit <b>UUID</b> locally, like <code>f47ac10b-58cc-…</code>. Collisions are astronomically unlikely.',
          'Costs: 16 bytes instead of 8, ugly in URLs, and random v4 UUIDs aren’t ordered, which makes B-tree inserts scattered and slow.',
        ],
        edges: [['a', 'db'], ['b', 'db']], states: {}, badges: { a: { text: 'f47ac10b-…', tone: 'ok' }, b: { text: '9c1e44d2-…', tone: 'ok' }, db: { text: 'no counter needed', tone: 'ok' } },
        flows: [go(['a', 'db'], 'request', { period: 2400, label: 'INSERT id = f47ac10b-58cc-…' }), go(['b', 'db'], 'request', { period: 2400, delay: 1200 })],
        metrics: { scheme: 'UUID v4', size: warn('16 bytes'), sortable: bad('no') },
      },
      {
        short: 'Snowflake', tag: 'solution', title: 'Snowflake IDs',
        body: [
          'Pack a 64-bit number from parts: <b>41 bits</b> of millisecond timestamp, <b>10 bits</b> of machine ID, <b>12 bits</b> of per-millisecond sequence.',
          'Each machine generates up to 4,096 IDs per ms on its own, and IDs sort by creation time. (UUID v7 and ULID use the same idea.)',
        ],
        badges: { a: { text: 'ts | m=01 | seq', tone: 'ok' }, b: { text: 'ts | m=02 | seq', tone: 'ok' }, db: { text: 'ids arrive in time order', tone: 'ok' } },
        flows: [go(['a', 'db'], 'request', { period: 2400, label: 'INSERT id = 1798…01 0001' }), go(['b', 'db'], 'request', { period: 2400, delay: 1200 })],
        metrics: { scheme: 'Snowflake', size: good('8 bytes'), sortable: good('yes') },
      },
      {
        short: 'Clocks', tag: 'tradeoff', title: 'Watch the clock',
        body: [
          'Snowflake IDs depend on each machine’s clock. If a clock jumps backwards, the generator could reissue IDs.',
          'Generators detect this and wait until time catches up. Machine IDs must also be unique — assign them from config or a coordination service.',
        ],
        badges: { a: { text: 'clock −5 ms → wait', tone: 'warn' }, b: { text: 'ts | m=02 | seq', tone: 'ok' } },
        flows: [go(['b', 'db'], 'request', { count: 2, period: 2400 })],
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          'Auto-increment is perfect for one database. UUIDs need no coordination but are big and unordered.',
          'Time-ordered IDs (Snowflake, UUID v7, ULID) give you compact, sortable, locally generated IDs — the common choice at scale.',
        ],
        callout: { type: 'key', text: 'Next: CAP & Consistency.' },
        badges: {},
      },
    ],
  },

  // ------------------------------------------------------------------ CAP
  cap: {
    subtitle: 'When the network splits, you must choose: stay consistent, or stay available.',
    minutes: 10, level: 'Intermediate',
    metrics: [
      { id: 'mode', label: 'Mode', icon: 'split' },
      { id: 'errors', label: 'Errors', icon: 'alert' },
      { id: 'stale', label: 'Stale reads', icon: 'timer' },
    ],
    legend: [{ kind: 'request', label: 'request' }, { kind: 'heavy', label: 'replication' }, { kind: 'fail', label: 'rejected / conflict' }],
    nodes: {
      us: { kind: 'users', x: 0, y: -5, label: 'US users' },
      eu: { kind: 'users', x: 0, y: 6, label: 'EU users' },
      n1: { kind: 'db', x: 7, y: -5, label: 'Node 1', sub: 'US' },
      n2: { kind: 'db', x: 7, y: 6, label: 'Node 2', sub: 'EU' },
    },
    learn: [
      { text: 'What a network partition is', at: 1 },
      { text: 'Choosing consistency (CP) or availability (AP)', at: 3 },
      { text: 'Quorums and eventual consistency', at: 4 },
      { text: 'PACELC: latency vs consistency', at: 5 },
    ],
    steps: [
      {
        short: 'Two sites', tag: 'setup', title: 'Data in two places',
        body: [
          'Your database runs in the US and the EU, replicating to each other. Users write to their nearest node.',
          'Normally every write reaches both sides within milliseconds.',
        ],
        show: ['us', 'eu', 'n1', 'n2'], edges: [['us', 'n1'], ['eu', 'n2'], ['n1', 'n2']],
        flows: [go(['us', 'n1']), go(['eu', 'n2'], 'request', { delay: 800 }), go(['n1', 'n2'], 'heavy', { period: 1800 }), go(['n2', 'n1'], 'heavy', { period: 1800, delay: 900 })],
        metrics: { mode: 'normal', errors: '0', stale: '0' },
      },
      {
        short: 'Partition', tag: 'problem', title: 'The link breaks',
        body: [
          'An undersea cable fails. Both nodes are alive, but they can’t talk to each other: a <b>network partition</b>.',
          'A US user and an EU user now both try to buy the last concert ticket.',
        ],
        edges: [['us', 'n1'], ['eu', 'n2'], ['n1', 'n2', 'dead']],
        flows: [go(['us', 'n1'], 'request', { label: 'buy last ticket' }), go(['eu', 'n2'], 'request', { delay: 300, label: 'buy last ticket' })],
        metrics: { mode: bad('partitioned') },
      },
      {
        short: 'Choose C', tag: 'tradeoff', title: 'Option 1: stay consistent (CP)',
        body: [
          'The EU node can’t confirm with the US node, so it <b>refuses</b> the write. No double-sold ticket, but EU users get errors until the link is back.',
          'Banks, inventory and locks usually choose this.',
        ],
        flows: [go(['us', 'n1']), go(['eu', 'n2'], 'fail', { delay: 300, label: '503 — try later', labelTone: 'bad' })],
        states: { n2: 'dim' },
        metrics: { mode: 'CP', errors: bad('EU: 100%'), stale: '0' },
      },
      {
        short: 'Choose A', tag: 'tradeoff', title: 'Option 2: stay available (AP)',
        body: [
          'Both nodes accept writes. Everyone gets an answer — but now the ticket is sold twice, and the conflict must be resolved when the link heals.',
          'Shopping carts, likes and social feeds often choose this.',
        ],
        callout: { type: 'key', text: 'CAP: during a Partition you can have Consistency or Availability, not both.' },
        flows: [go(['us', 'n1']), go(['eu', 'n2'], 'request', { delay: 300 })],
        states: {}, badges: { n1: { text: 'ticket → Ann', tone: 'warn' }, n2: { text: 'ticket → Ben', tone: 'warn' } },
        metrics: { mode: 'AP', errors: '0', stale: warn('conflicts') },
      },
      {
        short: 'Quorums', tag: 'technique', title: 'Tunable consistency with quorums',
        body: [
          'Systems like Cassandra keep <b>N</b> copies and let you choose how many must confirm a write (<b>W</b>) and answer a read (<b>R</b>).',
          'If <code>R + W &gt; N</code> (e.g. N=3, W=2, R=2), every read overlaps the latest write. Lower values are faster but may read stale data — <b>eventual consistency</b>.',
        ],
        edges: [['us', 'n1'], ['eu', 'n2'], ['n1', 'n2']], badges: {},
        flows: [go(['us', 'n1']), go(['n1', 'n2'], 'heavy', { period: 1800, label: 'W=2 of N=3' })],
        metrics: { mode: 'quorum', errors: '0', stale: '0' },
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap: CAP and PACELC',
        body: [
          'Partitions will happen. Decide per feature whether to reject requests (consistency) or accept and reconcile later (availability).',
          '<b>PACELC</b> adds: <i>Else</i>, with no partition, you still trade <b>Latency</b> against <b>Consistency</b> — waiting for remote confirmation costs time.',
        ],
        callout: { type: 'key', text: 'Next: Consensus & Leaders — how nodes agree at all.' },
        flows: [go(['us', 'n1']), go(['eu', 'n2'], 'request', { delay: 800 }), go(['n1', 'n2'], 'heavy', { period: 1800 })],
      },
    ],
  },

  // ------------------------------------------------------------------ Consensus
  consensus: {
    subtitle: 'How a group of machines agrees on one leader and one order of events — even when some fail.',
    minutes: 12, level: 'Advanced',
    metrics: [
      { id: 'leader', label: 'Leader', icon: 'target' },
      { id: 'term', label: 'Term', icon: 'hash' },
      { id: 'committed', label: 'Committed', icon: 'check' },
    ],
    legend: [{ kind: 'request', label: 'client write' }, { kind: 'heavy', label: 'log entry' }, { kind: 'handshake', label: 'vote / heartbeat' }, { kind: 'response', label: 'ack' }],
    nodes: {
      client: { kind: 'client', x: -8, y: 0, label: 'client' },
      a: { kind: 'server', x: 0, y: 0, label: 'Node A' },
      b: { kind: 'server', x: 7, y: -6, label: 'Node B' },
      c: { kind: 'server', x: 7, y: 6, label: 'Node C' },
    },
    learn: [
      { text: 'Why replicas need consensus', at: 0 },
      { text: 'Leader election with majority votes', at: 1 },
      { text: 'Log replication and commit', at: 2 },
      { text: 'Surviving leader failure without split brain', at: 5 },
    ],
    steps: [
      {
        short: 'Agreement', tag: 'problem', title: 'Who decides the order?',
        body: [
          'Three replicas must apply writes in the same order, or they diverge. If each accepts writes on its own, “set x=1” and “set x=2” may land in different orders.',
          'We need one source of truth that survives failures. That’s <b>consensus</b>.',
        ],
        show: ['client', 'a', 'b', 'c'], edges: [['client', 'a'], ['client', 'b'], ['a', 'b'], ['a', 'c'], ['b', 'c']],
        flows: [go(['client', 'a'], 'request', { period: 3000, label: 'SET x = 1' }), go(['client', 'b'], 'request', { period: 3000, delay: 300, label: 'SET x = 2' })],
        badges: { a: { text: 'x = 1', tone: 'warn' }, b: { text: 'x = 2', tone: 'warn' } },
        metrics: { leader: 'none', term: '0', committed: '0' },
      },
      {
        short: 'Election', tag: 'technique', title: 'Elect a leader',
        body: [
          'In <b>Raft</b>, a node that hears nothing for a random timeout becomes a candidate and asks for votes. With a <b>majority</b> (2 of 3), it becomes leader for that <b>term</b>.',
          'The leader sends regular heartbeats so others don’t start new elections.',
        ],
        flows: [rt(['a', 'b'], { kind: 'handshake', kinds: null, label: 'vote for me?' }), rt(['a', 'c'], { kind: 'handshake', kinds: null })],
        badges: { a: { text: 'leader · term 1', tone: 'ok' } }, edges: [['a', 'b'], ['a', 'c'], ['b', 'c']],
        metrics: { leader: 'A', term: '1' },
      },
      {
        short: 'Replicate', tag: 'technique', title: 'Replicate the log',
        body: [
          'Clients send writes to the leader. It appends the write to its log and sends the entry to the followers.',
          'Once a <b>majority</b> has stored it, the entry is <b>committed</b>: applied, and acknowledged to the client.',
        ],
        edges: [['client', 'a'], ['a', 'b'], ['a', 'c'], ['b', 'c']],
        flows: [rt(['client', 'a'], { dur: 3000, period: 3400, label: 'SET x = 5' }), rt(['a', 'b'], { kinds: ['heavy', 'response'], dur: 1400, period: 3400, delay: 700 }), rt(['a', 'c'], { kinds: ['heavy', 'response'], dur: 1400, period: 3400, delay: 700 })],
        metrics: { committed: good('#41') },
      },
      {
        short: 'Leader dies', tag: 'problem', title: 'The leader crashes',
        body: [
          'Node A dies. Heartbeats stop. Writes can’t be committed until there’s a new leader.',
          'Entries that reached a majority are safe — at least one survivor has them.',
        ],
        states: { a: 'down' }, badges: { a: 'crashed' },
        edges: [['client', 'a', 'dead'], ['b', 'c']],
        flows: [go(['client', 'a'], 'fail', { period: 2000 })],
        metrics: { leader: bad('none') },
      },
      {
        short: 'New leader', tag: 'solution', title: 'A new election',
        body: [
          'B times out first, starts <b>term 2</b> and asks C for its vote. B plus C is 2 of 3 — a majority. B leads.',
          'A candidate only wins if its log is at least as up to date as the voter’s, so committed entries are never lost.',
        ],
        edges: [['client', 'b'], ['b', 'c']],
        flows: [rt(['b', 'c'], { kind: 'handshake', kinds: null, label: 'term 2: vote?' }), rt(['client', 'b'], { delay: 1800, period: 3600 })],
        badges: { a: 'crashed', b: { text: 'leader · term 2', tone: 'ok' } },
        metrics: { leader: 'B', term: '2' },
      },
      {
        short: 'Majority', tag: 'tradeoff', title: 'Why majorities prevent split brain',
        body: [
          'If A comes back still thinking it’s leader, it can’t commit anything: it can’t reach a majority in term 1 any more, and it steps down on seeing term 2.',
          'Majorities mean odd cluster sizes: 3 tolerate 1 failure, 5 tolerate 2. Each write needs a majority round trip, so consensus costs latency.',
        ],
        states: { a: 'dim' }, badges: { a: 'term 1 → steps down', b: { text: 'leader · term 2', tone: 'ok' } },
        edges: [['client', 'b'], ['a', 'b'], ['b', 'c']],
        flows: [go(['b', 'a'], 'handshake', { period: 2000 }), go(['b', 'c'], 'handshake', { period: 2000, delay: 300 })],
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          'Consensus (Raft, Paxos) lets a cluster agree on a leader and an ordered log as long as a majority is alive.',
          'You rarely build it yourself: use etcd, ZooKeeper or Consul for leader election, locks and config — or a database built on Raft.',
        ],
        callout: { type: 'key', text: 'Next: Transactions & Isolation.' },
        states: {}, badges: { b: { text: 'leader', tone: 'ok' } },
        edges: [['client', 'b'], ['a', 'b'], ['b', 'c']],
        flows: [rt(['client', 'b']), go(['b', 'a'], 'heavy', { delay: 800 }), go(['b', 'c'], 'heavy', { delay: 800 })],
      },
    ],
  },

  // ------------------------------------------------------------------ Transactions
  transactions: {
    subtitle: 'What happens when two requests change the same data at the same moment.',
    minutes: 11, level: 'Intermediate',
    metrics: [
      { id: 'balance', label: 'Balance', icon: 'coins' },
      { id: 'level', label: 'Isolation', icon: 'shield' },
      { id: 'anomaly', label: 'Anomaly', icon: 'alert' },
    ],
    legend: L3,
    nodes: {
      alice: { kind: 'server', x: 0, y: -5, label: 'Request 1', sub: 'withdraw $70' },
      bob: { kind: 'server', x: 0, y: 5, label: 'Request 2', sub: 'withdraw $70' },
      db: { kind: 'db', x: 7, y: 0, label: 'accounts' },
    },
    learn: [
      { text: 'What ACID promises', at: 0 },
      { text: 'The lost-update problem', at: 1 },
      { text: 'Isolation levels', at: 2 },
      { text: 'Pessimistic vs optimistic locking', at: 4 },
    ],
    steps: [
      {
        short: 'ACID', tag: 'setup', title: 'What a transaction promises',
        body: [
          '<b>A</b>tomic: all or nothing. <b>C</b>onsistent: rules (like balance ≥ 0) hold. <b>I</b>solated: concurrent transactions don’t trip over each other. <b>D</b>urable: committed means saved.',
          'Isolation is the tricky one.',
        ],
        show: ['alice', 'bob', 'db'], edges: [['alice', 'db'], ['bob', 'db']],
        flows: [rt(['alice', 'db'], { period: 3000, label: 'BEGIN … COMMIT' }), rt(['bob', 'db'], { period: 3000, delay: 1500 })],
        metrics: { balance: '$100', level: '—', anomaly: '—' },
      },
      {
        short: 'Lost update', tag: 'problem', title: 'Two withdrawals, $100 balance',
        body: [
          'Both requests read the balance: $100. Both check “100 ≥ 70”, both write <code>100 − 70 = 30</code>.',
          'The account paid out $140 and shows $30. One update was silently lost.',
        ],
        flows: [rt(['alice', 'db'], { period: 2800, label: 'read 100 → write 30' }), rt(['bob', 'db'], { period: 2800, delay: 200 })],
        states: { db: 'hot' }, badges: { db: '$140 paid, $30 left' },
        metrics: { balance: bad('$30 (should fail)'), anomaly: bad('lost update') },
      },
      {
        short: 'Levels', tag: 'technique', title: 'Isolation levels',
        body: [
          '<b>Read committed</b> (a common default): you never see uncommitted data, but values can change between your reads.',
          '<b>Repeatable read / snapshot</b>: you see a consistent snapshot. <b>Serializable</b>: the result is as if transactions ran one at a time — safest, slowest.',
        ],
        callout: { type: 'warn', text: 'Check your database’s default. It’s rarely serializable.' },
        states: {}, badges: { db: { text: 'READ COMMITTED', tone: 'warn' } },
        flows: [rt(['alice', 'db'], { period: 2800 }), rt(['bob', 'db'], { period: 2800, delay: 400 })],
        metrics: { level: 'read committed' },
      },
      {
        short: 'Lock', tag: 'solution', title: 'Pessimistic: lock the row',
        body: [
          '<code>SELECT … FOR UPDATE</code> locks the row. Request 2 waits until request 1 commits, then reads the new balance of $30 and correctly refuses.',
          'Correct, but waiting requests hold connections — and two transactions locking rows in opposite orders can <b>deadlock</b>.',
        ],
        flows: [rt(['alice', 'db'], { period: 3000, label: 'FOR UPDATE' }), rt(['bob', 'db'], { kinds: ['request', 'fail'], period: 3000, delay: 1500, label: 'waits… insufficient funds', labelTone: 'warn' })],
        badges: { db: { text: 'row locked', tone: 'warn' } },
        metrics: { balance: good('$30'), anomaly: good('none') },
      },
      {
        short: 'Optimistic', tag: 'technique', title: 'Optimistic: check a version',
        body: [
          'Keep a <code>version</code> column. Update only if it hasn’t changed: <code>UPDATE … SET balance=30, version=8 WHERE id=1 AND version=7</code>.',
          'If 0 rows changed, someone got there first — re-read and retry. No locks held; great when conflicts are rare.',
        ],
        flows: [rt(['alice', 'db'], { period: 2800, label: 'WHERE version = 7 ✓' }), rt(['bob', 'db'], { kinds: ['request', 'fail'], period: 2800, delay: 400, label: '0 rows → retry', labelTone: 'warn' })],
        badges: { db: { text: 'version 8', tone: 'ok' } },
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          'Transactions group changes atomically, but default isolation levels allow anomalies like lost updates.',
          'Prevent them with row locks (pessimistic), version checks (optimistic), atomic updates (<code>SET balance = balance − 70 WHERE balance ≥ 70</code>), or serializable isolation.',
        ],
        callout: { type: 'key', text: 'Next: Files & Media.' },
        badges: {},
        flows: [rt(['alice', 'db'], { period: 2800 }), rt(['bob', 'db'], { period: 2800, delay: 1400 })],
      },
    ],
  },

  // ------------------------------------------------------------------ Files & media
  files: {
    subtitle: 'Store big files in object storage, upload them directly, and process them in the background.',
    minutes: 9, level: 'Intermediate',
    metrics: [
      { id: 'appload', label: 'App server load', icon: 'server' },
      { id: 'upload', label: 'Upload path', icon: 'download' },
      { id: 'serve', label: 'Serve latency', icon: 'timer' },
    ],
    legend: [{ kind: 'request', label: 'request' }, { kind: 'response', label: 'response' }, { kind: 'heavy', label: 'file bytes' }],
    nodes: {
      user: { kind: 'client', x: 0, y: 0, label: 'you' },
      api: { kind: 'server', x: 7, y: 0, label: 'API' },
      store: { kind: 'storage', x: 13, y: -6, label: 'Object', sub: 'storage' },
      db: { kind: 'db', x: 13, y: 4, label: 'Database' },
      queue: { kind: 'queue', x: 19, y: -2, label: 'Queue' },
      worker: { kind: 'worker', x: 19, y: -9, label: 'Worker', sub: 'thumbnails' },
      cdn: { kind: 'cdn', x: 6, y: -8, label: 'CDN' },
    },
    learn: [
      { text: 'Why file bytes shouldn’t flow through app servers', at: 0 },
      { text: 'Presigned direct uploads', at: 1 },
      { text: 'Metadata vs bytes', at: 2 },
      { text: 'Background processing and CDN delivery', at: 4 },
    ],
    steps: [
      {
        short: 'Big uploads', tag: 'problem', title: 'Videos clogging the API',
        body: [
          'Users upload 200 MB videos through your API servers. Each upload ties up a server for minutes, and a few dozen at once starve normal requests.',
          'Storing files on the server’s own disk is worse: they vanish when it’s replaced.',
        ],
        show: ['user', 'api'], edges: [['user', 'api', 'hot']],
        flows: [go(['user', 'api'], 'heavy', { count: 4, period: 2400, label: 'POST /upload · 200 MB' })],
        states: { api: 'hot' }, stats: { api: { cpu: 95 } },
        metrics: { appload: bad('95%'), upload: 'through API', serve: '—' },
      },
      {
        short: 'Presigned', tag: 'solution', title: 'Upload straight to object storage',
        body: [
          'The client asks the API for a <b>presigned URL</b> — a short-lived, signed permission to upload one file. Then it sends the bytes directly to object storage (S3, GCS, R2).',
          'The API handles a tiny request; storage handles the heavy lifting.',
        ],
        changes: [{ op: '+', text: 'Object storage' }, { op: '~', text: 'Bytes bypass the API' }],
        show: ['user', 'api', 'store'], edges: [['user', 'api'], ['user', 'store']],
        flows: [rt(['user', 'api'], { period: 3600, label: 'get upload URL' }), go(['user', 'store'], 'heavy', { period: 3600, delay: 1400, label: 'PUT bytes' })],
        states: {}, stats: { api: { cpu: 12 } },
        metrics: { appload: good('12%'), upload: good('direct') },
      },
      {
        short: 'Metadata', tag: 'technique', title: 'Metadata in the DB, bytes in storage',
        body: [
          'The database stores small facts: owner, file key, size, status. Object storage holds the bytes, cheaply and durably (11 nines), at any scale.',
          'Never put large blobs in your relational database.',
        ],
        show: ['user', 'api', 'store', 'db'], edges: [['user', 'api'], ['user', 'store'], ['api', 'db']],
        flows: [rt(['api', 'db'], { label: 'INSERT {key, owner, size}' })],
        badges: { store: { text: 'videos/8f2a.mp4', tone: 'ok' } },
      },
      {
        short: 'Process', tag: 'technique', title: 'Process in the background',
        body: [
          'A new file triggers a job on a <b>queue</b>. Workers transcode the video and make thumbnails at their own pace, then mark the record ready.',
          'The user isn’t kept waiting, and spikes just make the queue longer.',
        ],
        show: ['user', 'api', 'store', 'db', 'queue', 'worker'], badges: {},
        edges: [['user', 'store'], ['api', 'db'], ['store', 'queue'], ['queue', 'worker'], ['worker', 'store']],
        flows: [go(['store', 'queue'], 'request', { period: 2600, label: 'new file' }), go(['queue', 'worker'], 'request', { period: 2600, delay: 900 }), go(['worker', 'store'], 'heavy', { period: 2600, delay: 1800 })],
        stats: { worker: { cpu: 70 } },
      },
      {
        short: 'Serve', tag: 'solution', title: 'Serve through a CDN',
        body: [
          'Files are read far more than written. Put a CDN in front of the storage bucket so playback comes from a nearby edge.',
          'Use signed CDN URLs for private files.',
        ],
        show: ['user', 'api', 'store', 'db', 'cdn'], edges: [['user', 'cdn'], ['cdn', 'store'], ['user', 'api'], ['api', 'db']],
        flows: [rt(['user', 'cdn'], { count: 3, period: 1800 }), rt(['cdn', 'store'], { period: 5400 })],
        stats: {},
        metrics: { serve: good('25 ms') },
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          'Bytes go to <b>object storage</b> via presigned uploads; metadata goes to the <b>database</b>; heavy processing goes to <b>workers</b> via a queue; delivery goes through a <b>CDN</b>.',
          'Your API servers only ever handle small, fast requests.',
        ],
        callout: { type: 'key', text: 'Next chapter: Communication.' },
        show: ['user', 'api', 'store', 'db', 'queue', 'worker', 'cdn'],
        edges: [['user', 'api'], ['user', 'store'], ['api', 'db'], ['store', 'queue'], ['queue', 'worker'], ['user', 'cdn'], ['cdn', 'store']],
        flows: [rt(['user', 'api']), go(['user', 'store'], 'heavy', { delay: 900 }), go(['store', 'queue', 'worker'], 'request', { delay: 1800, period: 3600 })],
      },
    ],
  },
};

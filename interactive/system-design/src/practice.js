// Practice: scenario quizzes per chapter. Answers are remembered per question.
import { icon } from './icons.js';
import { store } from './store.js';
import { CHAPTERS, lessonById } from './course.js';

// [chapterId, lessonId, question, options, correctIndex, explanation]
const Q = [
  ['foundations', 'request-lifecycle', 'A user in Australia complains your US-hosted site is slow, but servers show 10% CPU. What’s the most likely cause?', ['The database needs an index', 'Network round trips over a long distance', 'The servers need more RAM', 'DNS is misconfigured'], 1, 'Low CPU means the servers aren’t the bottleneck. Each round trip to the far side of the world costs ~200 ms, and a page load needs many of them. Move content closer (CDN, another region).'],
  ['foundations', 'latency-throughput', 'Your server runs at 95% CPU. Throughput is fine but p99 latency is 4 seconds. Why?', ['Requests are queueing — wait time explodes near full utilisation', 'The network is congested', 'Throughput and latency are unrelated', 'The p99 metric is broken'], 0, 'Near 100% utilisation, requests arrive faster than they finish and queue up. Run servers at 60–70% so there’s headroom.'],
  ['foundations', 'latency-throughput', 'Why set latency targets on p99 rather than the average?', ['Averages are harder to compute', 'p99 is always lower', 'The slowest requests are what many users actually experience, especially on pages with many calls', 'Monitoring tools only support p99'], 2, 'A page making 50 backend calls almost always hits at least one slow one. The average hides that tail.'],
  ['foundations', 'napkin-math', '5 million daily users each make 20 requests per day. Roughly what’s the average request rate?', ['~100 req/s', '~1,000 req/s', '~10,000 req/s', '~100,000 req/s'], 1, '5M × 20 = 100M requests/day. A day is ~100,000 seconds, so ≈ 1,000 req/s average (plan for ~3× at peak).'],

  ['scaling', 'vertical-horizontal', 'What’s the main risk of only ever scaling up (bigger machines)?', ['It requires code changes', 'There’s a hard ceiling and it remains a single point of failure', 'It’s always more expensive at small scale', 'Load balancers stop working'], 1, 'Scaling up is simple, but there’s a largest machine you can buy, prices climb steeply, and one box failing takes everything down.'],
  ['scaling', 'load-balancing', 'Some requests take 5 s while most take 5 ms. Which load-balancing algorithm handles this better?', ['Round robin', 'Random', 'Least connections', 'IP hash'], 2, 'Round robin spreads request counts, not work. Least connections sends new work to the server with the fewest requests in flight.'],
  ['scaling', 'stateless', 'Users get randomly logged out after you add a second server. What’s the fix?', ['Use bigger servers', 'Store sessions in a shared store (or signed tokens) instead of server memory', 'Disable the load balancer', 'Increase the session timeout'], 1, 'Sessions in one server’s memory don’t exist on the others. Move state out so any server can handle any request.'],
  ['scaling', 'caching', 'A popular cache key expires and the database suddenly gets 3,000 identical queries. What is this called?', ['Cache stampede / thundering herd', 'Cache poisoning', 'Write-through', 'Eviction'], 0, 'Many concurrent misses hit the database at once. Fix with a single refill (lock / request coalescing) or refreshing hot keys before expiry.'],
  ['scaling', 'cdn', 'You deploy a new app.js but users behind the CDN still get the old one. Best long-term fix?', ['Disable the CDN', 'Set TTL to 1 second', 'Put a content hash in the file name (app.3f9a.js)', 'Ask users to clear their cache'], 2, 'Versioned file names make each release a new URL, so you can cache forever without ever serving stale files.'],

  ['data', 'sql-nosql', 'Which workload is the strongest fit for a relational (SQL) database?', ['Storing user sessions by ID', 'Bank transfers that must update two accounts atomically', 'Logging billions of click events', 'Caching rendered pages'], 1, 'Multi-row ACID transactions and flexible joins are where relational databases shine.'],
  ['data', 'indexes', 'You add five indexes to a table. What gets worse?', ['Read queries', 'Insert/update speed and storage', 'Nothing', 'Backups stop working'], 1, 'Every index must be updated on each write and takes disk and memory. Index what your queries need.'],
  ['data', 'indexes', 'You have an index on (user_id, created_at). Which query can NOT use it efficiently?', ['WHERE user_id = 7', 'WHERE user_id = 7 ORDER BY created_at', 'WHERE created_at > yesterday', 'WHERE user_id = 7 AND created_at > yesterday'], 2, 'Composite indexes are sorted by the first column first. Filtering only on the second column can’t seek into the index.'],
  ['data', 'storage-engines', 'Your workload is extremely write-heavy (sensor data). Which storage engine design suits it best?', ['B-tree', 'LSM-tree', 'Hash map in memory only', 'Spreadsheet'], 1, 'LSM-trees turn writes into sequential appends plus memtable inserts, giving very high write throughput.'],
  ['data', 'replication', 'A user updates their profile, refreshes, and sees the old value. You use async read replicas. What happened?', ['A bug in the cache', 'Replication lag — the read hit a replica that hadn’t caught up', 'The write failed', 'The primary crashed'], 1, 'Async replicas apply changes slightly later. Read from the primary for a short time after a user writes (read-your-writes).'],
  ['data', 'replication', 'What does adding read replicas NOT help with?', ['Read throughput', 'Surviving a primary failure', 'Write throughput', 'Running analytics queries away from the primary'], 2, 'All writes still go to the single primary. To scale writes you need sharding.'],
  ['data', 'sharding', 'You shard users alphabetically by surname (A–F, G–L…). What’s the main risk?', ['Too many shards', 'Uneven load — some letter ranges are far more common', 'Joins become faster', 'IDs collide'], 1, 'Range keys on skewed data create hot shards. Hashing the key spreads load evenly.'],
  ['data', 'consistent-hashing', 'With hash(key) % N, adding one node moves most keys. With consistent hashing, roughly what fraction moves?', ['All keys', 'About half', 'About 1/N', 'None'], 2, 'Only keys in the new node’s arc of the ring move — about 1/N on average.'],
  ['data', 'unique-ids', 'Why are Snowflake-style IDs popular over random UUIDs?', ['They’re cryptographically secure', '64-bit, generated locally, and sortable by time', 'They never depend on clocks', 'They’re human-readable'], 1, 'Timestamp + machine + sequence gives compact, coordination-free, time-ordered IDs.'],
  ['data', 'cap', 'During a network partition, a banking system refuses writes on one side. Which CAP choice is that?', ['AP — availability', 'CP — consistency', 'CA', 'None — CAP doesn’t apply'], 1, 'It sacrifices availability to avoid inconsistent balances — a CP choice.'],
  ['data', 'consensus', 'Why do Raft clusters usually have 3 or 5 nodes rather than 4?', ['Even numbers crash', 'A majority is needed; 4 nodes tolerate no more failures than 3', 'Licensing', 'It’s faster to elect leaders'], 1, '3 nodes need 2 for a majority (1 can fail). 4 need 3 (still only 1 can fail). Odd sizes maximise fault tolerance per node.'],
  ['data', 'transactions', 'Two requests read a balance of 100 and both write 30 after withdrawing 70. Which fix prevents this?', ['A bigger database', 'SELECT … FOR UPDATE, a version check, or an atomic conditional UPDATE', 'Adding an index', 'Read replicas'], 1, 'This is a lost update. Lock the row, use optimistic versioning, or do the check and write in one atomic statement.'],
  ['data', 'files', 'What’s the best way to accept large video uploads?', ['Stream them through your API servers into the database', 'Have clients upload directly to object storage with a presigned URL', 'Email them', 'Store them on the app server’s disk'], 1, 'Presigned uploads keep heavy bytes off your app servers; store only metadata in the database.'],

  ['communication', 'apis', 'A mobile screen needs data from three REST endpoints, causing three slow round trips. What helps most?', ['gRPC from the browser', 'A GraphQL query (or a tailored endpoint) returning exactly what the screen needs', 'Longer timeouts', 'A bigger server'], 1, 'GraphQL (or a backend-for-frontend endpoint) fixes under-fetching with one request shaped for the screen.'],
  ['communication', 'queues', 'Most message queues guarantee at-least-once delivery. What must consumers do?', ['Nothing', 'Be idempotent so processing a message twice is harmless', 'Process messages in parallel', 'Delete the queue after reading'], 1, 'Redeliveries happen after crashes or timeouts. Track processed IDs or make operations naturally repeatable.'],
  ['communication', 'queues', 'Why put welcome emails on a queue instead of sending them during signup?', ['Emails are smaller that way', 'Signup responds fast and survives email-provider slowness or outages', 'Queues are cheaper than servers', 'It encrypts the emails'], 1, 'The queue decouples the user-facing request from slow, unreliable work.'],
  ['communication', 'pubsub', 'What’s the key benefit of publishing an “order.placed” event instead of calling each service?', ['Lower storage costs', 'New consumers can subscribe without changing the publisher', 'Guaranteed exactly-once delivery', 'No need for monitoring'], 1, 'Pub/sub decouples producers from consumers; the publisher doesn’t know or care who listens.'],
  ['communication', 'realtime', 'Which technique gives full two-way, low-latency communication for a chat app?', ['Short polling', 'Server-sent events', 'WebSockets', 'Email'], 2, 'WebSockets keep a persistent bidirectional channel. SSE is server→client only.'],

  ['reliability', 'redundancy', 'Two app servers sit behind one load balancer, using one database. What are the remaining SPOFs?', ['None', 'The load balancer and the database', 'Only the app servers', 'Only DNS'], 1, 'Anything without a backup is a SPOF. Use a managed/redundant LB and a standby database.'],
  ['reliability', 'rate-limiting', 'Which algorithm allows short bursts while enforcing an average rate?', ['Fixed window', 'Token bucket', 'Round robin', 'Consistent hashing'], 1, 'Tokens refill at a steady rate; a full bucket permits a burst up to its size.'],
  ['reliability', 'timeouts-retries', 'A failing service gets 4× its normal traffic because every caller retries 3 times. What stops this?', ['Retrying faster', 'Exponential backoff with jitter and a circuit breaker', 'Removing timeouts', 'Adding more retries'], 1, 'Backoff spreads retries out; a circuit breaker stops calls entirely while the service recovers.'],
  ['reliability', 'timeouts-retries', 'A payment request times out. How do you retry safely without double-charging?', ['Never retry payments', 'Send an idempotency key so the server returns the original result for repeats', 'Retry twice as fast', 'Use GET instead of POST'], 1, 'Idempotency keys let the server recognise a retry and return the stored outcome.'],
  ['reliability', 'observability', 'Metrics show checkout p99 jumped to 2 s. Which tool best shows WHICH service and call is slow?', ['Logs only', 'Distributed tracing', 'CPU graphs', 'Uptime checks'], 1, 'Traces show each hop of one request with timings, pinpointing the slow span.'],

  ['architecture', 'microservices', 'A 5-person startup is starting a new product. What’s usually the best architecture?', ['20 microservices', 'A well-structured monolith', 'Serverless functions per line of code', 'A service mesh first'], 1, 'Microservices pay off with large teams and independent scaling needs; early on, a modular monolith is faster.'],
  ['architecture', 'service-discovery', 'Container instances change IP constantly. How should callers find them?', ['Hard-code IPs in config', 'Service discovery: a registry or a stable service name/VIP', 'Ask users', 'Restart the caller'], 1, 'Instances register and heartbeat; callers look them up or call a stable name that routes for them.'],
  ['architecture', 'sagas', 'In a saga, shipping fails after payment and inventory succeeded. What happens?', ['A distributed rollback restores everything instantly', 'Compensating actions run: release stock, refund payment', 'The order is shipped anyway', 'Nothing — it stays inconsistent'], 1, 'Sagas undo completed steps with explicit compensations, reaching consistency eventually.'],
  ['architecture', 'batch-stream', 'Marketing wants a dashboard updating within seconds of user activity. Which approach?', ['Nightly batch job', 'Stream processing', 'Weekly CSV export', 'Manual SQL queries'], 1, 'Stream processors update aggregates as events arrive; batch runs hours behind.'],

  ['security', 'authentication', 'How should passwords be stored?', ['Plain text in a secure database', 'Encrypted with AES', 'Hashed with a slow algorithm like Argon2 or bcrypt, with a salt', 'Hashed with SHA-256'], 2, 'Slow salted hashes make brute force expensive. Fast hashes and reversible encryption are unsafe.'],
  ['security', 'authorization', 'Changing /invoices/1001 to /invoices/1002 shows another customer’s invoice. What’s missing?', ['TLS', 'An object-level ownership check on the server', 'A CAPTCHA', 'Rate limiting'], 1, 'This is IDOR / broken object-level authorization. Check (or scope queries by) ownership on every request.'],
  ['security', 'encryption', 'Where should a database password live?', ['In the source code', 'In a secrets manager, fetched at runtime', 'In a README', 'In the frontend bundle'], 1, 'Secrets managers keep secrets out of code and history, with access control, audit logs and rotation.'],

  ['shipping', 'testing', 'Which test type should you have the MOST of?', ['End-to-end UI tests', 'Manual tests', 'Unit tests', 'Load tests'], 2, 'The testing pyramid: many fast unit tests, fewer integration tests, very few slow E2E tests.'],
  ['shipping', 'cicd', 'What is a canary deployment?', ['Deploying to all servers at once', 'Sending a new version to a small slice of traffic first and comparing health', 'Deploying only on Fridays', 'Rolling back automatically every hour'], 1, 'Canaries limit the blast radius: if the new version misbehaves, only a small percentage of users are affected.'],

  ['design', 'design-url-shortener', 'How many unique codes do 7 base62 characters give?', ['~62 million', '~3.5 billion', '~3.5 trillion', '~62 trillion'], 2, '62⁷ ≈ 3.52 × 10¹² — far more than needed for 100M URLs per month for decades.'],
  ['design', 'design-news-feed', 'Why not fan out a celebrity’s posts to all 50M followers on write?', ['It’s illegal', 'It creates enormous write amplification for one post — merge their posts at read time instead', 'Followers would see duplicates', 'Caches can’t store post IDs'], 1, 'The hybrid model pushes for normal accounts and pulls celebrity posts at read time.'],
  ['design', 'design-chat', 'Alice and Bob are connected to different chat servers. How does Alice’s message reach Bob?', ['Bob polls every server', 'Through a pub/sub bus or presence lookup that routes to Bob’s server', 'Via email', 'Chat 1 opens a direct socket to Bob’s phone'], 1, 'Servers publish to the recipient’s channel; the server holding Bob’s WebSocket pushes it down.'],
  ['design', 'hld-lld', 'What should you do FIRST in a system design interview?', ['Draw the database schema', 'Clarify requirements and estimate scale', 'Pick Kubernetes', 'Write code'], 1, 'Requirements and scale drive every later decision.'],
];

const QUESTIONS = Q.map(([chapter, lesson, q, options, answer, why], i) => ({ id: `q${i}`, chapter, lesson, q, options, answer, why }));

let filter = 'all';

export function renderPractice(box) {
  const answers = store.get('quiz', {});
  const list = QUESTIONS.filter((x) => filter === 'all' || x.chapter === filter);
  const answered = QUESTIONS.filter((x) => answers[x.id] != null);
  const correct = answered.filter((x) => answers[x.id] === x.answer).length;
  const pct = answered.length ? Math.round((correct / answered.length) * 100) : 0;

  box.innerHTML = `
    <section class="lesson-head">
      <div class="lesson-head__text">
        <h1>Practice</h1>
        <p class="subtitle">${QUESTIONS.length} scenario questions across the course. Pick an answer to see why it’s right — or wrong.</p>
      </div>
      <div class="badges">
        <span class="badge badge--green">${icon('check', 13)} ${correct} / ${answered.length} correct</span>
        <span class="badge badge--violet">${icon('target', 13)} ${answered.length} / ${QUESTIONS.length} answered</span>
      </div>
    </section>
    <div class="quiz-bar">
      <div class="progress-track"><i style="width:${(answered.length / QUESTIONS.length) * 100}%"></i></div>
      <span class="small muted">${pct}% accuracy</span>
      <button class="btn btn--sm" id="quiz-reset">${icon('replay', 13)}<span>Reset</span></button>
    </div>
    <div class="chips" id="quiz-chips">
      <button class="chip ${filter === 'all' ? 'is-active' : ''}" data-f="all">All</button>
      ${CHAPTERS.map((c) => {
        const n = QUESTIONS.filter((x) => x.chapter === c.id);
        const done = n.filter((x) => answers[x.id] != null).length;
        return `<button class="chip ${filter === c.id ? 'is-active' : ''}" data-f="${c.id}"><i style="background:${c.color}"></i>${c.title} <span class="muted">${done}/${n.length}</span></button>`;
      }).join('')}
    </div>
    <div class="quiz">
      ${list.map((x, k) => {
        const a = answers[x.id];
        const done = a != null;
        const lesson = lessonById(x.lesson);
        return `
        <section class="card question ${done ? (a === x.answer ? 'is-right' : 'is-wrong') : ''}" data-q="${x.id}">
          <div class="question__top"><span class="eyebrow">Question ${k + 1}</span><a class="question__lesson" href="#/${x.lesson}/1">${icon('book', 12)} ${lesson.title}</a></div>
          <h3>${x.q}</h3>
          <div class="options">
            ${x.options.map((o, i) => `
              <button class="option ${done && i === x.answer ? 'is-correct' : ''} ${done && i === a && a !== x.answer ? 'is-picked-wrong' : ''}" data-i="${i}" ${done ? 'disabled' : ''}>
                <span class="option__key">${'ABCD'[i]}</span><span>${o}</span>
                ${done && i === x.answer ? icon('check', 15) : ''}${done && i === a && a !== x.answer ? icon('x', 15) : ''}
              </button>`).join('')}
          </div>
          ${done ? `<div class="callout callout--${a === x.answer ? 'tip' : 'warn'}"><span class="callout__icon">${icon(a === x.answer ? 'check' : 'bulb', 15)}</span><div><span class="eyebrow">${a === x.answer ? 'Correct' : 'Not quite'}</span><p>${x.why}</p></div></div>` : ''}
        </section>`;
      }).join('')}
    </div>`;

  box.querySelector('#quiz-chips').onclick = (e) => {
    const c = e.target.closest('[data-f]');
    if (!c) return;
    filter = c.dataset.f;
    renderPractice(box);
  };
  box.querySelector('#quiz-reset').onclick = () => {
    store.set('quiz', {});
    renderPractice(box);
  };
  box.querySelectorAll('.question').forEach((card) => {
    card.addEventListener('click', (e) => {
      const opt = e.target.closest('.option');
      if (!opt || opt.disabled) return;
      const all = store.get('quiz', {});
      all[card.dataset.q] = +opt.dataset.i;
      store.set('quiz', all);
      const y = box.scrollTop;
      renderPractice(box);
      box.scrollTop = y;
    });
  });
}

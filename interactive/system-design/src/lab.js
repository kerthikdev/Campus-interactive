// Design Lab: assemble an architecture from components, then dial up traffic and watch
// the same isometric stage react — CPU, queues, errors, latency, cost and design warnings.
import { icon } from './icons.js';
import { store } from './store.js';
import { Stage } from './stage.js';

// Each component kind: which column it sits in, its capacity, and monthly cost.
const PARTS = {
  users: { label: 'Users', icon: 'users', col: 0, max: 1, cost: 0, hint: 'Traffic source' },
  cdn: { label: 'CDN', icon: 'globe', col: 4, max: 1, cost: 50, hint: 'Serves static files near users' },
  lb: { label: 'Load balancer', icon: 'split', col: 6, max: 1, cost: 25, hint: 'Spreads traffic across servers' },
  server: { label: 'App server', icon: 'server', col: 12, max: 8, cost: 120, cap: 1200, hint: '≈1,200 req/s each' },
  cache: { label: 'Cache', icon: 'zap', col: 18, max: 1, cost: 90, hint: '~90% of reads skip the DB' },
  db: { label: 'Database', icon: 'database', col: 18, max: 4, cost: 350, cap: 3000, hint: 'First is primary, rest are read replicas' },
  queue: { label: 'Queue', icon: 'inbox', col: 18, max: 1, cost: 40, hint: 'Moves slow jobs off the request path' },
  worker: { label: 'Worker', icon: 'cog', col: 24, max: 6, cost: 80, cap: 150, hint: '≈150 background jobs/s each' },
};
const KIND = { users: 'users', cdn: 'cdn', lb: 'lb', server: 'server', cache: 'cache', db: 'db', queue: 'queue', worker: 'worker' };
const SLOTS = [0, -7, 7, -14, 14, -21, 21, -28];

const PRESETS = {
  single: { label: 'Single server', parts: ['users', 'server', 'db'], rps: 800 },
  scaled: { label: 'Scaled out', parts: ['users', 'lb', 'server', 'server', 'server', 'db'], rps: 2400 },
  prod: { label: 'Production', parts: ['users', 'cdn', 'lb', 'server', 'server', 'server', 'cache', 'db', 'db', 'queue', 'worker', 'worker'], rps: 3500 },
};

let state = store.get('lab', null) || { parts: [...PRESETS.single.parts], rps: 800 };
let selected = null;
let stage = null;

const save = () => store.set('lab', state);
const count = (k) => state.parts.filter((p) => p === k).length;
const fmt = (n) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : `${Math.round(n)}`);

// ------------------------------------------------------------------ build the scene

function buildScene() {
  const nodes = {};
  const perKind = {};
  const perCol = {};
  const ids = { server: [], db: [], worker: [] };
  state.parts.forEach((k) => {
    perKind[k] = (perKind[k] || 0) + 1;
    const p = PARTS[k];
    const slot = (perCol[p.col] = (perCol[p.col] ?? -1) + 1);
    const id = `${k}${perKind[k]}`;
    let label = p.label;
    if (k === 'server') label = `Server ${perKind[k]}`;
    if (k === 'worker') label = `Worker ${perKind[k]}`;
    if (k === 'db') label = perKind[k] === 1 ? 'Primary' : `Replica ${perKind[k] - 1}`;
    if (k === 'lb') label = 'LB';
    const y = k === 'cdn' ? -9 : SLOTS[slot % SLOTS.length];
    nodes[id] = { kind: KIND[k], x: p.col, y, label, sub: k === 'db' && perKind[k] === 1 ? 'database' : undefined };
    if (ids[k]) ids[k].push(id);
  });
  return { nodes, ids };
}

// ------------------------------------------------------------------ the model

function simulate(ids) {
  const R = state.rps;
  const has = (k) => count(k) > 0;
  const n = count('server');
  const out = { stats: {}, states: {}, badges: {}, flows: [], edges: [], warnings: [], tips: [] };

  // traffic entering the app tier
  const appIn = has('users') ? R * (has('cdn') ? 0.6 : 1) : 0;
  let served = 0, dropped = 0, uApp = 0;
  const loads = ids.server.map((_, i) => (n === 0 ? 0 : has('lb') ? appIn / n : i === 0 ? appIn : 0));
  ids.server.forEach((id, i) => {
    const cap = PARTS.server.cap;
    const u = loads[i] / cap;
    uApp = Math.max(uApp, u);
    served += Math.min(loads[i], cap);
    dropped += Math.max(0, loads[i] - cap);
    out.stats[id] = { cpu: Math.min(100, Math.round(u * 100)) };
    if (u >= 1) { out.states[id] = 'hot'; out.badges[id] = `${fmt(loads[i] - cap)}/s dropped`; }
    else if (u >= 0.85) out.states[id] = 'hot';
    else if (loads[i] === 0 && appIn > 0) out.states[id] = 'dim';
  });
  if (n === 0) dropped = appIn;

  // database
  const nDb = count('db');
  const readFrac = 0.8;
  const reads = served * readFrac * (has('cache') ? 0.1 : 1);
  const writes = served * (1 - readFrac);
  let uDb = 0;
  ids.db.forEach((id, i) => {
    const load = (i === 0 ? writes : 0) + reads / nDb;
    const u = load / PARTS.db.cap;
    uDb = Math.max(uDb, u);
    out.stats[id] = { cpu: Math.min(100, Math.round(u * 100)) };
    if (u >= 0.85) out.states[id] = 'hot';
    if (u >= 1) out.badges[id] = 'overloaded';
  });
  if (has('cache')) out.badges.cache1 = { text: `hit 90% · ${fmt(served * readFrac * 0.9)}/s`, tone: 'ok' };

  // background jobs (emails, thumbnails…) ≈ 10% of requests
  const jobs = served * 0.1;
  let backlog = 0;
  if (has('queue')) {
    const wCap = count('worker') * PARTS.worker.cap;
    backlog = Math.max(0, jobs - wCap);
    ids.worker.forEach((id) => {
      const u = jobs / Math.max(wCap, 1);
      out.stats[id] = { cpu: Math.min(100, Math.round(u * 100)) };
      if (u >= 0.85) out.states[id] = 'hot';
    });
    out.badges.queue1 = backlog > 0 ? { text: `backlog +${fmt(backlog)}/s`, tone: 'bad' } : { text: 'draining', tone: 'ok' };
  }

  // latency model: each tier slows down sharply as it saturates
  const slow = (u) => 1 / (1 - Math.min(u, 0.95));
  let p99 = 40 + 35 * slow(uApp) + (nDb ? (has('cache') ? 4 + 4 * slow(uDb) : 20 * slow(uDb)) : 0);
  if (!has('queue') && served > 0) p99 += 180; // slow jobs done inline
  if (!has('cdn')) p99 += 60; // static files from origin
  const errors = R ? (dropped + (uDb >= 1 ? served * (1 - 1 / uDb) : 0)) / R : 0;
  const cost = state.parts.reduce((s, k) => s + PARTS[k].cost, 0);

  // design review
  if (!has('users')) out.warnings.push(['alert', 'Add Users to send traffic.']);
  if (n === 0) out.warnings.push(['alert', 'No app server — nothing can serve requests.']);
  if (n === 1) out.warnings.push(['alert', 'Single app server is a single point of failure.']);
  if (n > 1 && !has('lb')) out.warnings.push(['alert', 'Several servers but no load balancer: all traffic hits Server 1.']);
  if (nDb === 0 && n > 0) out.warnings.push(['alert', 'No database — where does the data live?']);
  if (nDb === 1) out.warnings.push(['alert', 'One database: no failover if it dies. Add a replica.']);
  if (has('queue') && count('worker') === 0) out.warnings.push(['alert', 'Queue with no workers — jobs pile up forever.']);
  if (count('worker') > 0 && !has('queue')) out.warnings.push(['alert', 'Workers need a queue to pull jobs from.']);

  if (uApp >= 0.85) out.tips.push(['server', `App tier at ${Math.round(uApp * 100)}% — add servers${has('lb') ? '' : ' and a load balancer'}.`]);
  if (uDb >= 0.85 && !has('cache')) out.tips.push(['zap', 'Database is hot — a cache would absorb ~90% of reads.']);
  else if (uDb >= 0.85) out.tips.push(['database', 'Database still hot — add read replicas (or shard writes).']);
  if (!has('queue') && served > 0) out.tips.push(['inbox', 'Slow jobs run inline (+180 ms). Add a queue and workers.']);
  if (backlog > 0) out.tips.push(['cog', 'Queue is growing — add workers.']);
  if (!has('cdn') && R >= 3000) out.tips.push(['globe', 'A CDN would offload ~40% of requests (static files).']);
  if (uApp < 0.3 && n > 2) out.tips.push(['coins', 'Servers are mostly idle — you could scale in to save cost.']);

  return { ...out, p99, errors, cost, served, uApp, uDb, backlog };
}

function wire(ids, sim) {
  const has = (k) => count(k) > 0;
  const E = sim.edges, F = sim.flows;
  const pk = (load) => Math.max(1, Math.min(4, Math.round(load / 800)));
  const entry = has('lb') ? 'lb1' : null;
  if (has('users')) {
    if (has('cdn')) { E.push(['users1', 'cdn1']); F.push({ path: ['users1', 'cdn1', 'users1'], kinds: ['request', 'response'], count: 2, period: 2200 }); }
    if (entry) {
      E.push(['users1', 'lb1']);
      ids.server.forEach((s, i) => {
        E.push(['lb1', s]);
        F.push({ path: ['users1', 'lb1', s], kind: 'request', count: pk(state.rps / ids.server.length), period: 2400, delay: i * 300 });
      });
    } else {
      ids.server.forEach((s) => E.push(['users1', s]));
      if (ids.server[0]) F.push({ path: ['users1', ids.server[0]], kind: 'request', count: pk(state.rps), period: 2000 });
    }
  }
  ids.server.forEach((s, i) => {
    if ((sim.stats[s]?.cpu ?? 0) >= 100) F.push({ path: [s, entry || 'users1'], kind: 'fail', period: 1800, delay: 400 + i * 200 });
    if (sim.stats[s]?.cpu === 0) return;
    if (has('cache')) { E.push([s, 'cache1']); F.push({ path: [s, 'cache1', s], kinds: ['request', 'response'], period: 2000, delay: i * 250 }); }
    ids.db.forEach((d, j) => {
      E.push([s, d]);
      if (j === 0 || i % ids.db.length === j) F.push({ path: [s, d, s], kinds: ['request', 'response'], period: has('cache') ? 4800 : 2400, delay: 600 + i * 200 });
    });
    if (has('queue')) { E.push([s, 'queue1']); F.push({ path: [s, 'queue1'], kind: 'request', period: 3000, delay: 900 + i * 300 }); }
  });
  ids.db.slice(1).forEach((d) => { E.push(['db1', d]); F.push({ path: ['db1', d], kind: 'heavy', period: 2600 }); });
  if (has('queue')) ids.worker.forEach((w, i) => { E.push(['queue1', w]); F.push({ path: ['queue1', w], kind: 'request', period: 2400, delay: i * 500 }); });
  // keep only edges/flows whose endpoints exist
  const ok = (id) => id && (id === 'users1' ? has('users') : true);
  sim.edges = E.filter((e) => ok(e[0]) && ok(e[1]));
  sim.flows = F.filter((f) => f.path.every(ok));
}

// ------------------------------------------------------------------ render

export function renderLab(box) {
  box.innerHTML = `
    <section class="lesson-head">
      <div class="lesson-head__text">
        <h1>Design Lab</h1>
        <p class="subtitle">Build an architecture, then crank up the traffic. Components wire themselves; click one to select or remove it.</p>
      </div>
      <div class="badges"><span class="badge badge--orange">${icon('activity', 13)} live simulation</span></div>
    </section>
    <div class="lab">
      <aside class="card lab__panel">
        <span class="eyebrow">Presets</span>
        <div class="lab__presets">${Object.entries(PRESETS).map(([k, p]) => `<button class="btn btn--sm" data-preset="${k}">${p.label}</button>`).join('')}</div>
        <span class="eyebrow">Add component</span>
        <div class="lab__parts" id="lab-parts"></div>
        <span class="eyebrow">Traffic</span>
        <div class="lab__traffic">
          <input type="range" id="lab-rps" min="0" max="100" step="1" />
          <div class="lab__rps"><b id="lab-rps-v"></b><span class="muted small">requests / second</span></div>
        </div>
        <div class="lab__selected" id="lab-selected"></div>
        <button class="btn btn--sm lab__clear" id="lab-clear">${icon('trash', 13)}<span>Clear all</span></button>
      </aside>
      <section class="card stage lab__stage">
        <div class="stage__top"><div class="metrics" id="lab-metrics"></div></div>
        <svg class="stage__svg lab__svg" id="lab-svg" role="img" aria-label="Your architecture"></svg>
        <div class="legend">
          <span class="legend__item"><i class="dot dot--request"></i>request</span>
          <span class="legend__item"><i class="dot dot--response"></i>response</span>
          <span class="legend__item"><i class="dot dot--heavy"></i>replication</span>
          <span class="legend__item"><i class="dot dot--fail"></i>dropped</span>
        </div>
      </section>
      <aside class="card lab__review">
        <span class="eyebrow">Design review</span>
        <ul class="review" id="lab-review"></ul>
        <span class="eyebrow">Monthly cost</span>
        <ul class="costs" id="lab-costs"></ul>
      </aside>
    </div>`;

  if (stage) stage.destroy();
  stage = new Stage(box.querySelector('#lab-svg'));
  let first = true;

  // slider is logarithmic: 0 → 100 req/s, 100 → 100k req/s
  const toRps = (v) => Math.round(100 * Math.pow(1000, v / 100) / 50) * 50 || 100;
  const fromRps = (r) => Math.round((Math.log(r / 100) / Math.log(1000)) * 100);
  const slider = box.querySelector('#lab-rps');
  slider.value = fromRps(Math.max(100, state.rps));

  function update(rebuild) {
    const { nodes, ids } = buildScene();
    const sim = simulate(ids);
    wire(ids, sim);
    if (selected && !nodes[selected]) selected = null;
    if (rebuild) stage.load({ nodes }, { keepView: !first });
    stage.show({ show: Object.keys(nodes), edges: sim.edges, flows: sim.flows, stats: sim.stats, states: sim.states, badges: sim.badges, selected, crowds: { users1: Math.min(30, 2 + Math.round(Math.log2(state.rps / 100) * 3)) } }, { instant: first });
    first = false;

    box.querySelector('#lab-rps-v').textContent = state.rps.toLocaleString();
    const tone = (v, w, b) => (v >= b ? 'bad' : v >= w ? 'warn' : 'good');
    const m = [
      ['activity', 'Traffic', `${state.rps.toLocaleString()} /s`, ''],
      ['timer', 'p99 latency', sim.errors > 0.2 ? 'timeouts' : `${Math.round(sim.p99)} ms`, sim.errors > 0.2 ? 'bad' : tone(sim.p99, 300, 800)],
      ['alert', 'Errors', `${(sim.errors * 100).toFixed(sim.errors > 0 && sim.errors < 0.01 ? 2 : 0)}%`, tone(sim.errors, 0.001, 0.02)],
      ['server', 'App CPU', `${Math.min(100, Math.round(sim.uApp * 100))}%`, tone(sim.uApp, 0.7, 0.9)],
      ['database', 'DB CPU', count('db') ? `${Math.min(100, Math.round(sim.uDb * 100))}%` : '—', count('db') ? tone(sim.uDb, 0.7, 0.9) : ''],
      ['coins', 'Cost / mo', `$${sim.cost.toLocaleString()}`, ''],
    ];
    box.querySelector('#lab-metrics').innerHTML = m.map(([ic, l, v, t]) => `<div class="metric ${t ? 'metric--' + t : ''}"><span class="metric__label">${icon(ic, 11)} ${l}</span><span class="metric__value">${v}</span></div>`).join('');

    box.querySelector('#lab-parts').innerHTML = Object.entries(PARTS).map(([k, p]) => {
      const c = count(k);
      return `<button class="part" data-add="${k}" ${c >= p.max ? 'disabled' : ''} title="${p.hint}">
        <span class="part__icon part--${KIND[k]}">${icon(p.icon, 15)}</span><span class="part__label">${p.label}</span>${c ? `<span class="part__count">${c}</span>` : `<span class="part__plus">${icon('plus', 13)}</span>`}
      </button>`;
    }).join('');

    const sel = box.querySelector('#lab-selected');
    if (selected) {
      const n = nodes[selected];
      sel.innerHTML = `<span class="small">Selected: <b>${n.label}</b></span><button class="btn btn--sm" id="lab-remove">${icon('trash', 13)}<span>Remove</span></button>`;
      sel.querySelector('#lab-remove').onclick = () => removeSelected(ids);
    } else {
      sel.innerHTML = `<span class="small muted">Click a component in the diagram to select it.</span>`;
    }

    const review = [...sim.warnings.map(([ic, t]) => ['warn', ic, t]), ...sim.tips.map(([ic, t]) => ['tip', ic, t])];
    box.querySelector('#lab-review').innerHTML = review.length
      ? review.map(([cls, ic, t]) => `<li class="review--${cls}">${icon(ic, 14)}<span>${t}</span></li>`).join('')
      : `<li class="review--ok">${icon('check', 14)}<span>Looks solid at this traffic level. Try pushing it harder!</span></li>`;

    const groups = Object.entries(PARTS).filter(([k, p]) => count(k) && p.cost);
    box.querySelector('#lab-costs').innerHTML = groups.map(([k, p]) => `<li><span>${count(k)} × ${p.label}</span><b>$${(count(k) * p.cost).toLocaleString()}</b></li>`).join('')
      + `<li class="costs__total"><span>Total</span><b>$${sim.cost.toLocaleString()}</b></li>`;
    save();
  }

  function removeSelected() {
    // ids look like "server2": remove the Nth part of that kind
    const [, kind, nth] = /^([a-z]+)(\d+)$/.exec(selected);
    let seen = 0;
    const idx = state.parts.findIndex((p) => p === kind && ++seen === +nth);
    if (idx >= 0) state.parts.splice(idx, 1);
    selected = null;
    update(true);
  }

  box.querySelector('#lab-parts').onclick = (e) => {
    const b = e.target.closest('[data-add]');
    if (!b || b.disabled) return;
    state.parts.push(b.dataset.add);
    selected = null;
    update(true);
  };
  box.querySelectorAll('[data-preset]').forEach((b) => (b.onclick = () => {
    const p = PRESETS[b.dataset.preset];
    state = { parts: [...p.parts], rps: p.rps };
    slider.value = fromRps(p.rps);
    selected = null;
    first = true;
    update(true);
  }));
  box.querySelector('#lab-clear').onclick = () => { state.parts = []; selected = null; update(true); };
  slider.oninput = () => { state.rps = toRps(+slider.value); update(false); };
  box.querySelector('#lab-svg').addEventListener('click', (e) => {
    const g = e.target.closest('.node');
    selected = g && g.dataset.id !== selected ? g.dataset.id : null;
    update(false);
  });

  update(true);
}

export function stopLab() {
  if (stage) { stage.destroy(); stage = null; }
}

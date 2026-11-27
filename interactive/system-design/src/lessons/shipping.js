import { rt, go, bad, warn, good } from './_helpers.js';

export default {
  // ------------------------------------------------------------------ Testing
  testing: {
    subtitle: 'Catch bugs before users do — with the right mix of fast and realistic tests.',
    minutes: 9, level: 'Beginner',
    metrics: [
      { id: 'speed', label: 'Suite time', icon: 'timer' },
      { id: 'confidence', label: 'Confidence', icon: 'shield' },
      { id: 'bugs', label: 'Bugs in prod', icon: 'alert' },
    ],
    legend: [{ kind: 'request', label: 'code change' }, { kind: 'response', label: 'pass' }, { kind: 'fail', label: 'fail / bug' }],
    nodes: {
      dev: { kind: 'client', x: 0, y: 0, label: 'you' },
      unit: { kind: 'worker', x: 7, y: -7, label: 'Unit', sub: '2,000 tests' },
      integ: { kind: 'worker', x: 7, y: 0, label: 'Integration', sub: '300 tests', tone: 'dns' },
      e2e: { kind: 'worker', x: 7, y: 7, label: 'End-to-end', sub: '20 tests', tone: 'queue' },
      staging: { kind: 'server', x: 14, y: 0, label: 'Staging', sub: 'load test' },
      prod: { kind: 'users', x: 20, y: 0, label: 'production' },
    },
    learn: [
      { text: 'The testing pyramid', at: 1 },
      { text: 'Integration and end-to-end tests', at: 3 },
      { text: 'Load testing before launch', at: 4 },
    ],
    steps: [
      {
        short: 'Bug in prod', tag: 'problem', title: 'Users find the bugs',
        body: [
          'You change the discount code logic and deploy. An hour later, support reports every checkout with a coupon is failing.',
          'Manual testing can’t keep up with a codebase that changes daily.',
        ],
        show: ['dev', 'prod'], edges: [['dev', 'prod']],
        flows: [go(['dev', 'prod'], 'request', { period: 2400 }), go(['prod', 'dev'], 'fail', { period: 2400, delay: 1200, label: 'coupon checkout 500s', labelTone: 'bad' })],
        metrics: { speed: '—', confidence: bad('low'), bugs: bad('weekly') },
      },
      {
        short: 'Unit', tag: 'technique', title: 'Unit tests: many and fast',
        body: [
          'A <b>unit test</b> checks one function or class in isolation: <code>applyDiscount(100, "SAVE10") == 90</code>. Thousands run in seconds.',
          'They pin down logic and make refactoring safe. They form the wide base of the <b>testing pyramid</b>.',
        ],
        show: ['dev', 'unit'], edges: [['dev', 'unit']],
        flows: [rt(['dev', 'unit'], { count: 3, period: 1600, label: '2,000 tests · 8 s' })],
        metrics: { speed: good('8 s'), confidence: warn('medium') },
      },
      {
        short: 'Integration', tag: 'technique', title: 'Integration tests: real parts together',
        body: [
          'Units can each be right while the whole is wrong — a SQL typo, a wrong column type, a misread API response. <b>Integration tests</b> run your code against a real database or service (often in a container).',
          'Slower, so fewer of them, focused on boundaries.',
        ],
        show: ['dev', 'unit', 'integ'], edges: [['dev', 'unit'], ['dev', 'integ']],
        flows: [rt(['dev', 'unit'], { count: 2, period: 2400 }), rt(['dev', 'integ'], { period: 2400, delay: 800, label: 'real Postgres' })],
        metrics: { speed: '2 min', confidence: 'good' },
      },
      {
        short: 'E2E', tag: 'technique', title: 'End-to-end tests: a few critical journeys',
        body: [
          '<b>E2E tests</b> drive the real app like a user: open the site, add to cart, apply a coupon, pay. They catch what nothing else does.',
          'But they’re slow and flaky, so keep them to the handful of journeys that must never break.',
        ],
        callout: { type: 'key', text: 'Pyramid: lots of unit tests, fewer integration tests, very few E2E tests.' },
        show: ['dev', 'unit', 'integ', 'e2e'], edges: [['dev', 'unit'], ['dev', 'integ'], ['dev', 'e2e']],
        flows: [rt(['dev', 'unit'], { count: 2, period: 3000 }), rt(['dev', 'integ'], { period: 3000, delay: 700 }), rt(['dev', 'e2e'], { period: 3000, delay: 1400, label: 'checkout with coupon' })],
        metrics: { speed: '9 min', confidence: good('high') },
      },
      {
        short: 'Load test', tag: 'technique', title: 'Load test before launch day',
        body: [
          'Correct isn’t the same as fast enough. Before a big launch, replay realistic traffic at 2–3× expected peak against staging and watch latency, errors and saturation.',
          'Find the bottleneck on a Tuesday afternoon, not during the launch.',
        ],
        show: ['dev', 'unit', 'integ', 'e2e', 'staging'], edges: [['dev', 'unit'], ['dev', 'integ'], ['dev', 'e2e'], ['integ', 'staging']],
        flows: [go(['integ', 'staging'], 'request', { count: 8, period: 1400, label: '3× peak traffic' })],
        stats: { staging: { cpu: 78 } }, badges: { staging: { text: 'p99 240 ms at 3×', tone: 'ok' } },
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          'Write many fast unit tests, some integration tests at the boundaries, and a few E2E tests for critical flows. Load test before big launches.',
          'Run them all automatically on every change — that’s CI, the next lesson.',
        ],
        callout: { type: 'key', text: 'Next: CI/CD & Deployments.' },
        show: ['dev', 'unit', 'integ', 'e2e', 'staging', 'prod'], badges: {}, stats: {},
        edges: [['dev', 'unit'], ['dev', 'integ'], ['dev', 'e2e'], ['integ', 'staging'], ['staging', 'prod']],
        flows: [rt(['dev', 'unit'], { period: 3600 }), rt(['dev', 'integ'], { period: 3600, delay: 600 }), go(['staging', 'prod'], 'request', { period: 3600, delay: 1800 })],
        metrics: { bugs: good('rare') },
      },
    ],
  },

  // ------------------------------------------------------------------ CI/CD
  cicd: {
    subtitle: 'Turn every commit into a tested, safely rolled-out release — automatically.',
    minutes: 10, level: 'Intermediate',
    metrics: [
      { id: 'freq', label: 'Deploys', icon: 'download' },
      { id: 'version', label: 'Live version', icon: 'git' },
      { id: 'impact', label: 'Users on new', icon: 'users' },
    ],
    legend: [{ kind: 'request', label: 'change / artifact' }, { kind: 'response', label: 'ok' }, { kind: 'fail', label: 'failure' }],
    nodes: {
      dev: { kind: 'client', x: 0, y: 0, label: 'you' },
      git: { kind: 'storage', x: 6, y: 0, label: 'Git', icon: 'git' },
      ci: { kind: 'worker', x: 12, y: 0, label: 'CI', sub: 'build + test' },
      p1: { kind: 'server', x: 18, y: -6, label: 'Server 1', sub: 'v1' },
      p2: { kind: 'server', x: 18, y: 0, label: 'Server 2', sub: 'v1' },
      p3: { kind: 'server', x: 18, y: 6, label: 'Server 3', sub: 'v1' },
    },
    learn: [
      { text: 'Continuous integration', at: 1 },
      { text: 'Continuous delivery of one artifact', at: 2 },
      { text: 'Rolling and canary deploys', at: 4 },
      { text: 'Rollbacks and feature flags', at: 5 },
    ],
    steps: [
      {
        short: 'Manual', tag: 'problem', title: 'Friday-night manual deploys',
        body: [
          'Someone SSHes into each server, pulls the code, runs a script, and hopes. Steps get skipped, servers drift apart, and deploys are so scary they happen monthly.',
          'Big, rare releases are the riskiest kind.',
        ],
        show: ['dev', 'p1', 'p2', 'p3'], edges: [['dev', 'p1'], ['dev', 'p2'], ['dev', 'p3']],
        flows: [go(['dev', 'p1'], 'request', { period: 3000 }), go(['dev', 'p2'], 'fail', { period: 3000, delay: 1000, label: 'forgot migration', labelTone: 'bad' })],
        states: { p2: 'hot' },
        metrics: { freq: bad('monthly'), version: warn('mixed'), impact: '—' },
      },
      {
        short: 'CI', tag: 'technique', title: 'Continuous integration',
        body: [
          'Every push to Git triggers <b>CI</b>: build the code, run linters and the full test suite, in a clean environment. Red builds block the merge.',
          'Everyone integrates small changes many times a day, so problems surface within minutes of being written.',
        ],
        show: ['dev', 'git', 'ci'], edges: [['dev', 'git'], ['git', 'ci']], states: {},
        flows: [go(['dev', 'git', 'ci'], 'request', { period: 3000 }), go(['ci', 'dev'], 'response', { period: 3000, delay: 2000, label: '✓ 2,320 tests passed' })],
        metrics: { freq: '—' },
      },
      {
        short: 'CD', tag: 'technique', title: 'Continuous delivery: one artifact, everywhere',
        body: [
          'CI produces one immutable <b>artifact</b> — a container image tagged <code>v2</code>. The exact same image goes to staging and then production; nothing is rebuilt.',
          'Deploys become a button (or fully automatic): small, frequent and boring.',
        ],
        show: ['dev', 'git', 'ci', 'p1', 'p2', 'p3'], edges: [['dev', 'git'], ['git', 'ci'], ['ci', 'p1'], ['ci', 'p2'], ['ci', 'p3']],
        badges: { ci: { text: 'image: app:v2', tone: 'ok' } },
        flows: [go(['dev', 'git', 'ci'], 'request', { period: 3600 })],
        metrics: { freq: good('20 / day'), version: 'v1' },
      },
      {
        short: 'Rolling', tag: 'technique', title: 'Rolling deploy',
        body: [
          'Replace servers one at a time: take Server 1 out of the load balancer, start v2, wait for health checks, put it back, move to the next.',
          'No downtime — but for a few minutes v1 and v2 run side by side, so changes must be backward-compatible (e.g. DB migrations in two steps).',
        ],
        badges: { p1: { text: 'v2 ✓', tone: 'ok' }, p2: { text: 'updating…', tone: 'warn' } },
        flows: [go(['ci', 'p2'], 'heavy', { period: 2400, label: 'deploy v2' })],
        metrics: { version: 'v1 + v2' },
      },
      {
        short: 'Canary', tag: 'solution', title: 'Canary: try it on 5% first',
        body: [
          'Safer: send v2 to a small slice of traffic — one server, or 5% of users — and compare its error rate and latency against v1.',
          'Healthy? Ramp to 25%, 50%, 100%. Worse? Stop, and only 5% of users ever noticed.',
        ],
        badges: { p1: { text: 'v2 canary · 5%', tone: 'warn' }, p2: { text: 'v1', tone: 'ok' }, p3: { text: 'v1', tone: 'ok' } },
        flows: [go(['ci', 'p1'], 'heavy', { period: 3000 })],
        metrics: { impact: '5%' },
      },
      {
        short: 'Rollback', tag: 'technique', title: 'Roll back fast, or flip a flag',
        body: [
          'The canary’s error rate jumps. Automation rolls back to the previous image in under a minute — because it’s just the old artifact.',
          '<b>Feature flags</b> go further: ship code dark and turn features on or off at runtime without deploying at all.',
        ],
        states: { p1: 'hot' }, badges: { p1: { text: 'errors 4% → rollback', tone: 'bad' }, p2: { text: 'v1', tone: 'ok' }, p3: { text: 'v1', tone: 'ok' } },
        flows: [go(['ci', 'p1'], 'fail', { period: 2400, label: 'restore app:v1', labelTone: 'warn' })],
        metrics: { version: 'v1', impact: '0%' },
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          '<b>CI</b> tests every change; <b>CD</b> ships one immutable artifact through environments. Deploy small and often with rolling or canary releases.',
          'Automate rollbacks, use feature flags, and make database changes backward-compatible.',
        ],
        callout: { type: 'key', text: 'Final chapter: Whole Systems.' },
        states: {}, badges: { p1: { text: 'v2', tone: 'ok' }, p2: { text: 'v2', tone: 'ok' }, p3: { text: 'v2', tone: 'ok' } },
        flows: [go(['dev', 'git', 'ci'], 'request', { period: 3600 }), go(['ci', 'p1'], 'heavy', { period: 3600, delay: 1800 }), go(['ci', 'p2'], 'heavy', { period: 3600, delay: 2200 }), go(['ci', 'p3'], 'heavy', { period: 3600, delay: 2600 })],
        metrics: { version: good('v2'), impact: '100%' },
      },
    ],
  },
};

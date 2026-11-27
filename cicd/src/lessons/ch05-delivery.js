// CI/CD syllabus | Delivery
import { go, bad, warn, good, lesson, n, e, step } from './_kit.js';

const badge = (text, tone = 'green', icon = 'check') => ({ text, tone, icon });
// five nodes in a row, for recaps
const row5 = (kind, labels) => Object.fromEntries(labels.map((l, i) => [`r${i + 1}`, n(kind[i] || 'worker', l, -460 + i * 230, 0)]));
const recap = (ids = ['r1', 'r2', 'r3', 'r4', 'r5']) => ({ show: ids, edges: ids.slice(1).map((id, i) => e(ids[i], id)),
  states: Object.fromEntries(ids.map((id) => [id, 'ok'])), flows: [go(ids, 'handshake', { count: 2, period: 3600 })] });

// Each serving slot changes version once its replacement is ready.
function rollingPods(updated, hasSurge = false) {
  const slots = ['p1', 'p2', 'p3', 'p4'];
  const show = ['us', 'lb', ...slots, ...(hasSurge ? ['surge'] : [])];
  const states = Object.fromEntries(slots.map((id) => [id, 'ok']));
  const badges = Object.fromEntries(slots.map((id, index) => [id, badge(index < updated ? 'v2 ready' : 'v1 ready')]));
  const edges = [e('us', 'lb'), ...slots.map((id) => e('lb', id))];
  if (hasSurge) {
    states.surge = 'hot';
    badges.surge = badge('v2 starting', 'amber', 'timer');
    edges.push(e('lb', 'surge', null, { style: 'off' }));
  }
  return { show, edges, states, badges, flows: [go(['us', 'lb', slots[Math.max(0, updated - 1)]], 'request')] };
}

import { walkthrough } from './_walkthrough.js';

export default {
  'deployment-strategies': lesson({
    subtitle: 'Ways to roll out a new version, from simple replacement to rolling, blue-green and canary, and how to undo one quickly.',
    minutes: 11,
    nodes: {
      us: n('users', 'users', -440, 0), lb: n('lb', 'Load balancer', -150, 0), v1: n('server', 'v1', 200, -105, 'running'), v2: n('server', 'v2', 200, 105, 'new'),
      p1: n('server', 'pod 1', 130, -130), p2: n('server', 'pod 2', 330, -130), p3: n('server', 'pod 3', 130, 130), p4: n('server', 'pod 4', 330, 130),
      surge: n('server', 'Surge pod', -75, 170, 'waiting for readiness'),
      bl: n('server', 'blue', 200, -105, 'v1 · live'), gr: n('server', 'green', 200, 105, 'v2 · ready'),
      sv: n('server', 'stable', 150, -105, 'v1'), cn: n('server', 'canary', 150, 105, 'v2'), mo: n('monitor', 'error rate', 440, 105, 'watch it'),
      bad: n('server', 'v2', 150, -105, 'errors 12%'), good: n('server', 'v1', 150, 105, 'known good'), fl: n('cache', 'flag: new-checkout', 440, 0, 'off'),
      ...row5(['server', 'server', 'server', 'monitor', 'worker'], ['rolling', 'blue-green', 'canary', 'watch', 'rollback']),
    },
    learn: [
      { text: 'Why not stop everything and replace it', at: 0 },
      { text: 'Rolling updates', at: 1 },
      { text: 'Blue-green switch', at: 2 },
      { text: 'Canary release', at: 3 },
      { text: 'Rollback and feature flags', at: 4 },
    ],
    steps: [
      step({
        short: 'Overview', tag: 'problem', title: 'Releasing without fear',
        timeline: [
          ['Healthy baseline', 'The old release is serving traffic before the deployment begins.', good('live'), ['$ systemctl is-active app', 'active']],
          ['Stop first', 'Stopping the only live process leaves the router without a healthy backend.', bad('outage'), ['$ sudo systemctl stop app', '# Example: requests return HTTP 502'], '20s', { scene: 1, show: ['us', 'lb', 'v1'] }],
          ['Wait for startup', 'Requests still fail until the replacement is ready.', warn('starting'), ['$ sudo systemctl start app', '# Example: 40 seconds before the replacement is ready'], '40s', { scene: 1 }],
        ],
        body: [
          'The simplest release stops the old version and starts the new one. It is easy, but users see an outage while it happens, and if the new version is broken, everyone finds out at once.',
          'A deployment <b>strategy</b> controls how traffic moves from the old version to the new: gradually, with an instant switch, or to a small group first. The right choice depends on how much risk and extra capacity you can afford.',
        ],
        note: ['key', 'Separate deploying from releasing: ship the code, then decide how many users get it and how fast.'],
        changes: [['-', 'Downtime during the swap'], ['+', 'A choice of rollout shapes']],
        beats: [
          { show: ['us', 'lb', 'v1'], edges: [e('us', 'lb'), e('lb', 'v1')], flows: [go(['us', 'lb', 'v1'], 'request', { count: 2, period: 2400 })], states: { v1: 'ok' } },
          { show: ['us', 'lb', 'v1', 'v2'], edges: [e('us', 'lb'), e('lb', 'v1', null, { style: 'dead' }), e('lb', 'v2')], states: { v1: 'down', v2: 'hot' }, badges: { v1: badge('stopped', 'red', 'alert'), v2: badge('starting… users get errors', 'amber', 'timer') },
            flows: [go(['lb', 'v2'], 'fail', { count: 2, period: 1800 })] },
        ],
        lines: ['$ systemctl stop app && deploy v2 && systemctl start app', '# 40 seconds of 502 errors for every user', '# and if v2 is broken: another outage while you restore v1'],
        event: 'deploy', duration: '40 s',
      }),
      step({
        short: 'Rolling', tag: 'technique', title: 'Rolling updates',
        timeline: [
          ['Starting set', 'Four ready pods serve the old image before the rolling update.', good('4 ready'), ['$ kubectl get deployment web', 'NAME   READY   UP-TO-DATE   AVAILABLE', 'web    4/4     4            4']],
          ['First replacement', 'With surge one, a new pod starts while the old ready pods keep serving.', warn('1 starting'), [1, '# maxSurge: 1 · maxUnavailable: 0'], '35s'],
          ['Second replacement', 'Once the first new pod is ready, the next replacement can progress.', warn('2 updating'), [2, '# Example: The next updated pod is starting'], '1m 05s'],
          ['Third replacement', 'Two replacements are ready and the third waits for its readiness check.', warn('3 updating'), [2, '# Example: The third updated pod is starting'], '1m 35s'],
          ['Fourth replacement', 'The last old pod stays ready while the final replacement starts.', warn('4 updating'), [2, '# Example: the fourth updated pod is starting'], '1m 50s'],
          ['All ready', 'All four pods have the new image and the rollout completes.', good('4 of 4 updated'), [2, 4], '2m 10s'],
        ],
        body: [
          'A <b>rolling update</b> replaces instances a few at a time. New pods start, pass their readiness check and join the load balancer; old ones drain and stop. Capacity never drops to zero.',
          'It is the default Deployment strategy in Kubernetes and uses the existing environment, with temporary capacity for surge pods. The trade-off is that for a while both versions serve traffic, so they must tolerate each other, for example database schema changes must be backward-compatible.',
        ],
        note: ['tip', 'Set <code>maxUnavailable: 0</code> and <code>maxSurge: 1</code> to keep full capacity while replacing one pod at a time. Add a readiness probe or traffic reaches pods that are not ready.'],
        changes: [['~', 'v1 and v2 run side by side during the roll'], ['+', 'No downtime']],
        beats: [
          rollingPods(0), rollingPods(0, true), rollingPods(1, true),
          rollingPods(2, true), rollingPods(3, true), rollingPods(4),
        ],
        lines: ['strategy: { type: RollingUpdate, rollingUpdate: { maxSurge: 1, maxUnavailable: 0 } }', '$ kubectl set image deploy/web web=ghcr.io/acme/web:1.5.0', '$ kubectl rollout status deploy/web', 'Waiting for deployment "web" rollout to finish: 2 of 4 updated replicas are available…', 'deployment "web" successfully rolled out'],
        event: 'deploy 1.5.0', duration: '2m 10s',
      }),
      step({
        short: 'Blue-green', tag: 'technique', title: 'Blue-green deployment',
        timeline: [
          ['Blue live', 'Blue serves the current release while the replacement is prepared.', good('blue live'), ['$ kubectl get service web -o jsonpath="{.spec.selector.color}"', 'blue']],
          ['Smoke test green', 'Green deploys separately and gets a smoke test before public traffic moves.', good('green ready'), [0, 1, 2], '4m 55s'],
          ['Flip the router', 'The service points at green and blue stays available for a quick switch back.', good('green live'), [3, 4], '1s switch'],
        ],
        body: [
          'Run two identical environments. <b>Blue</b> serves users on the current version. Deploy the new version to <b>green</b>, test it with real configuration while nobody uses it, then flip the router to green in one step.',
          'Blue stays untouched, so rollback is flipping the router back. The cost is double the capacity during the release, and care with shared databases.',
        ],
        note: ['warn', 'Both colours usually share one database. Make schema changes backward-compatible and migrate in separate steps, or the instant switch is not reversible.'],
        changes: [['+', 'Instant switch, instant rollback'], ['-', 'Needs double capacity during the release']],
        beats: [
          { show: ['us', 'lb', 'bl'], edges: [e('us', 'lb'), e('lb', 'bl')], flows: [go(['us', 'lb', 'bl'], 'request', { count: 2, period: 2400 })], states: { bl: 'ok' } },
          { show: ['us', 'lb', 'bl', 'gr'], edges: [e('us', 'lb'), e('lb', 'bl'), e('lb', 'gr', null, { style: 'long' })], states: { bl: 'ok', gr: 'hot' }, badges: { gr: badge('deployed + smoke tested, no traffic', 'amber', 'check') } },
          { show: ['us', 'lb', 'bl', 'gr'], edges: [e('us', 'lb'), e('lb', 'bl', null, { style: 'long' }), e('lb', 'gr')], states: { bl: 'dim', gr: 'ok' }, flows: [go(['us', 'lb', 'gr'], 'request', { count: 2, period: 2400 })], badges: { bl: badge('kept for rollback', 'amber', 'timer'), gr: badge('v2 · live') } },
        ],
        lines: ['$ kubectl apply -f web-green.yaml && kubectl rollout status deploy/web-green', '$ curl -s https://green.internal/health   # smoke test', '{"status":"ok","version":"1.5.0"}', '$ kubectl patch svc web -p \'{"spec":{"selector":{"app":"web","color":"green"}}}\'', 'service/web patched'],
        event: 'deploy 1.5.0', duration: '1 s',
      }),
      step({
        short: 'Canary', tag: 'technique', title: 'Canary releases',
        timeline: [
          ['Send 5%', 'The router sends a small share of traffic to the new release.', warn('5% canary'), ['# Example routing policy', 'stable: 95%', 'canary: 5%'], '0m'],
          ['Check metrics', 'Monitoring checks the canary error rate against the configured threshold.', good('healthy'), ['# Example rollout policy', 'canary HTTP 5xx: 0.2%', '# Abort above 1% for 5 minutes'], '5m'],
          ['Send 25%', 'A healthy first window lets the canary handle a quarter of requests.', good('25% canary'), ['# Example routing policy', 'stable: 75%', 'canary: 25%'], '10m'],
          ['Promote to 100%', 'A second healthy window lets the new release take all traffic.', good('100% new'), ['# Example routing policy', 'stable: 0%', 'new release: 100%'], '15m'],
          ['Abort on breach', 'If the canary breaches the threshold, automation restores all traffic to the stable release.', bad('aborted'), ['# Alternate outcome for a failing canary', '! HTTP 5xx: 1.5% for 5 minutes', 'stable: 100%'], '15m'],
        ],
        body: [
          'Send the new version to a <b>small slice of real users</b> first: 5%, then 25%, then 100%. Watch error rate and latency between each step; if the numbers drift, stop and send everyone back to stable.',
          'It catches problems that tests never do, with a small blast radius. Tools such as Argo Rollouts, Flagger or an ingress with weights automate the steps and the checks.',
        ],
        note: ['key', 'A canary only helps if something is watching. Define the rollback condition (for example error rate above 1%) before you start.'],
        changes: [['+', '5% of traffic to v2 first'], ['+', 'Automatic stop when metrics degrade']],
        beats: [
          { show: ['us', 'lb', 'sv', 'cn'], edges: [e('us', 'lb'), e('lb', 'sv', '95%'), e('lb', 'cn', '5%')], flows: [go(['lb', 'sv'], 'request', { count: 2, period: 2000 }), go(['lb', 'cn'], 'request', { count: 1, period: 2400 })], states: { sv: 'ok', cn: 'hot' } },
          { show: ['us', 'lb', 'sv', 'cn', 'mo'], edges: [e('us', 'lb'), e('lb', 'sv', '95%'), e('lb', 'cn', '5%'), e('cn', 'mo')], states: { sv: 'ok', cn: 'ok', mo: 'ok' }, flows: [go(['cn', 'mo'], 'response', { count: 2, period: 1800 })], badges: { mo: badge('0.2% errors · within limit') } },
          { show: ['us', 'lb', 'sv', 'cn', 'mo'], edges: [e('us', 'lb'), e('lb', 'sv', '75%'), e('lb', 'cn', '25%'), e('cn', 'mo')], states: { sv: 'ok', cn: 'ok', mo: 'ok' }, badges: { mo: badge('25% healthy') } },
          { show: ['us', 'lb', 'sv', 'cn', 'mo'],
            edges: [e('us', 'lb'), e('lb', 'sv', '0%', { style: 'off' }), e('lb', 'cn', '100%'), e('cn', 'mo')],
            states: { sv: 'dim', cn: 'ok', mo: 'ok' }, badges: { cn: badge('new release live') },
            flows: [go(['us', 'lb', 'cn'], 'request')] },
          { show: ['us', 'lb', 'sv', 'cn', 'mo'],
            edges: [e('us', 'lb'), e('lb', 'sv', '100%'), e('lb', 'cn', '0%', { style: 'dead' }), e('cn', 'mo', '5xx spike')],
            states: { sv: 'ok', cn: 'down', mo: 'down' }, badges: { mo: badge('canary aborted', 'red', 'alert') },
            flows: [go(['cn', 'mo'], 'fail'), go(['us', 'lb', 'sv'], 'request')] },
        ],
        lines: ['metadata.annotations:', '  nginx.ingress.kubernetes.io/canary: "true"', '  nginx.ingress.kubernetes.io/canary-weight: "5"', '# 5% → check metrics → 25% → 100%', '# abort if http 5xx rate > 1% for 5 minutes'],
        event: 'deploy 1.5.0', duration: '15 min',
      }),
      step({
        short: 'Rollback', tag: 'technique', title: 'Rollbacks and feature flags',
        timeline: [
          ['Alert', 'The live release crosses the error threshold and triggers an alert.', bad('errors 12%'), [0, 1, 2, 3]],
          ['Undo rollout', 'The rollback points the deployment at a prior revision and waits for it to recover.', good('v1 restored'), [4, 5, '$ kubectl rollout status deployment/web'], '20s'],
          ['Disable a flag', 'A feature flag also lets operators disable the feature independently of image rollout.', good('feature off'), ['# Example flag state after mitigation', 'checkout_v2 = false'], 'after alert'],
        ],
        body: [
          'Plan the undo before the release. With Kubernetes, <code>kubectl rollout undo</code> returns to the previous ReplicaSet; with blue-green, flip the router; with an artifact repository, redeploy the previous digest.',
          'A <b>feature flag</b> goes further: the new behaviour ships switched off and is turned on from a dashboard, then off again in seconds without any deployment. Deploy and release become two separate decisions.',
        ],
        note: ['tip', 'Practise rollback in staging. An untested rollback is a hope, not a plan. Also clean up old flags, or they pile up into hidden complexity.'],
        changes: [['+', 'Rollback in one command'], ['+', 'Feature switched off without a deploy']],
        beats: [
          { show: ['us', 'lb', 'bad', 'good'], edges: [e('us', 'lb'), e('lb', 'bad'), e('lb', 'good', null, { style: 'long' })], states: { bad: 'down', good: 'dim' }, badges: { bad: badge('errors 12%', 'red', 'alert') }, flows: [go(['lb', 'bad'], 'fail', { count: 2, period: 1800 })] },
          { show: ['us', 'lb', 'bad', 'good'], edges: [e('us', 'lb'), e('lb', 'bad', null, { style: 'dead' }), e('lb', 'good', 'rollout undo')], states: { bad: 'dim', good: 'ok' }, flows: [go(['us', 'lb', 'good'], 'request', { count: 2, period: 2400 })], badges: { good: badge('back on v1 in 20 s') } },
          { show: ['us', 'lb', 'bad', 'good', 'fl'], edges: [e('lb', 'good'), e('fl', 'good')], states: { good: 'ok', fl: 'ok' }, badges: { fl: badge('off · no deploy needed', 'green', 'check') } },
        ],
        lines: ['$ kubectl rollout history deploy/web', 'REVISION  CHANGE-CAUSE', '7         release 1.4.2', '8         release 1.5.0', '$ kubectl rollout undo deploy/web', 'deployment.apps/web rolled back'],
        event: 'alert fired', duration: '20 s',
      }),
      step({
        short: 'Recap', tag: 'recap', title: 'Recap',
        timeline: [
          ['Choose a rollout', 'Rolling and blue-green decide how capacity changes during deployment.', 'strategy selected', ['# Rolling: replace pods gradually', '# Blue-green: switch between environments'], '—', { scene: 0, show: ['r1', 'r2'] }],
          ['Watch the canary', 'A canary limits initial exposure and monitors the new release as it ramps up.', warn('observing'), ['# Canary: expose a small fraction', '# Check errors during each observation window'], '—', { scene: 0, show: ['r1', 'r2', 'r3', 'r4'] }],
          ['Keep a recovery path', 'The rollout retains a known-good version so the team can recover quickly.', good('ready to recover'), [0, 1], '12m', { scene: 0 }],
        ],
        body: [
          '<b>Rolling</b> replaces instances gradually; <b>blue-green</b> switches between two environments; <b>canary</b> exposes a small percentage first; <b>rollbacks</b> and <b>feature flags</b> let you undo fast.',
          'Together with tested, versioned, signed artifacts, this is a complete delivery pipeline: you can ship often because shipping is safe.',
        ],
        note: ['key', 'Gradual rollouts, watched metrics, instant rollback. That is what makes frequent releases safe.'],
        beats: [recap()],
        lines: ['rolling → blue-green → canary → watch → rollback', '# ship small, watch closely, undo fast'],
        event: 'merge to main', duration: '12 min',
      }),
    ],
  }),

  "environments-config": walkthrough({
    subtitle: "Release identical builds with isolated configuration, preview lifecycles, and compatible schema changes.",
    minutes: 15, level: "Beginner",
    steps: [
      {
        short: "Overview", title: "Keep runtime inputs separate from the image",
        body: [
          "A build becomes hard to promote when a production endpoint or key is compiled into it. The candidate should remain identifiable across all target environments.",
          "Inject environmental settings at runtime, validate required values, and keep secrets in scoped providers. Include migration and preview cleanup in the delivery plan.",
        ],
        takeaway: "A promoted artifact should retain its identity while environment inputs vary.",
        beats: [
          { label: "Identify", kind: "pkg", node: "Verified image", state: "ready", status: "selected",
            caption: "The candidate is selected by its immutable registry reference.",
            transcript: ["# Example: use the digest recorded by CI","# Query the registry for the real full digest"] },
          { label: "Inject", kind: "server", node: "Target settings", state: "running", status: "configured",
            caption: "The target supplies scoped settings and identities at run time.",
            transcript: ["# Example setting: LOG_LEVEL=info","# Database credential from a secret provider"] },
          { label: "Assert", kind: "gateway", node: "Startup check", state: "passed", status: "valid",
            caption: "A configuration check confirms required inputs before the candidate accepts traffic.",
            transcript: ["# Example validation: log level recognized","database connection ready"] },
        ],
      },
      {
        short: "Config vs secrets", title: "Identify which values need separate protection",
        body: [
          "Twelve-factor configuration keeps deploy-varying settings external to the application artifact. Credentials need tighter handling than ordinary settings such as log level.",
          "Supply regular settings through the deploy platform and retrieve sensitive values using a scoped identity or secret reference. Avoid printing secret values in CI or startup logs.",
        ],
        takeaway: "External configuration is a deployment contract; sensitive values also need access control.",
        beats: [
          { label: "Classify", kind: "file", node: "External config", state: "ready", status: "classified",
            caption: "The team separates normal deploy settings from credentials and keys.",
            transcript: ["# Example settings","LOG_LEVEL: info","credential: protected"] },
          { label: "Deliver", kind: "auth", node: "Secret reference", state: "running", status: "scoped",
            caption: "The runtime receives access to the needed secret rather than embedding it in the image.",
            transcript: ["# Kubernetes env field excerpt","valueFrom:","  secretKeyRef: {name: checkout-db, key: password}"] },
          { label: "Validate", kind: "worker", node: "Startup validator", state: "passed", status: "accepted",
            caption: "Startup confirms required values without exposing them in the logs.",
            transcript: ["# Example startup record","configuration: accepted","credential: present (redacted)"] },
        ],
      },
      {
        short: "Per-environment config", title: "Change behavior through reviewed target settings",
        body: [
          "Staging and production can use different endpoints or limits while running the same candidate. Unreviewed overrides make it hard to explain a deployment.",
          "Version the non-sensitive targets and inspect the final configuration per environment. Check required values and keep secrets scoped to the environment that uses them.",
        ],
        takeaway: "Review the rendered inputs for the intended environment before release.",
        beats: [
          { label: "Select", kind: "file", node: "Environment values", state: "ready", status: "selected",
            caption: "The rollout uses the values file for the intended target.",
            transcript: ["# Example: choose staging values for the first promotion"] },
          { label: "Render", kind: "worker", node: "Deployment render", state: "running", status: "building manifests",
            caption: "Rendering shows how the shared chart combines with the selected values.",
            transcript: ["$ helm template checkout ./chart -f values-staging.yaml","# Avoid sharing rendered secrets in logs"] },
          { label: "Match", kind: "gateway", node: "Target validation", state: "passed", status: "checked",
            caption: "The resulting settings are reviewed against environment rules and artifact identity.",
            transcript: ["# Example validation","namespace: staging","image identity: same tested candidate"] },
        ],
      },
      {
        short: "Ephemeral preview environments", title: "Build review environments with a cleanup path",
        body: [
          "A preview lets reviewers try a pull request before merging. It needs its own resource scope, sample data, and expiry so it does not accumulate resources indefinitely.",
          "Use a predictable preview identity, publish a scoped URL, and schedule cleanup on close and on a TTL backstop. Keep production credentials out of previews.",
        ],
        takeaway: "A preview lifecycle includes creation, verification, and cleanup.",
        beats: [
          { label: "Request", kind: "file", node: "Review request", state: "ready", status: "opened",
            caption: "The PR supplies the revision and a stable source for the preview name.",
            transcript: ["# Example pull request 42","preview namespace: preview-42"] },
          { label: "Isolate", kind: "server", node: "Preview namespace", state: "running", status: "verifying",
            caption: "The preview uses isolated resources and disposable data.",
            transcript: ["$ kubectl -n preview-42 get deployments,services","# Query the owned preview cluster"] },
          { label: "Retire", kind: "gateway", node: "Cleanup policy", state: "passed", status: "removed",
            caption: "The close event or expiry reclaims the preview after review.",
            transcript: ["# Example cleanup evidence","stopped: preview-42","quota released"] },
        ],
      },
      {
        short: "Database migrations", title: "Keep old and new versions compatible during rollout",
        body: [
          "The old and new application versions can run together during a rolling update. Removing a column too early breaks the old version while it still serves traffic.",
          "Add a compatible schema expansion first, backfill and verify, then remove obsolete fields only after older code and rollback dependencies have retired.",
        ],
        takeaway: "Treat schema compatibility and rollback as release requirements.",
        beats: [
          { label: "Expand", kind: "storage", node: "Compatible schema", state: "ready", status: "additive change",
            caption: "The migration adds a field that does not require the old application to change.",
            transcript: ["# PostgreSQL example migration","ALTER TABLE orders ADD COLUMN delivery_note text;"] },
          { label: "Backfill", kind: "worker", node: "Verified migration", state: "running", status: "measuring",
            caption: "Controlled backfill and compatibility tests verify both supported versions.",
            transcript: ["# Example: fill in batches in staging","# Observe lock duration and compare counts"] },
          { label: "Retire", kind: "gateway", node: "Contract gate", state: "passed", status: "old version retired",
            caption: "The breaking clean-up waits until the supported rollback window closes.",
            transcript: ["# Example release record","old readers retired","removal approved"] },
        ],
      },
      {
        short: "Recap", title: "Verify both the artifact and its environment",
        body: [
          "Configuration, protected values, and migration policy determine how the same release behaves across environments.",
          "Review the environment contract separately from the build identity, and verify it before opening traffic. The next lessons show rollout strategies for that transition.",
        ],
        takeaway: "Record the build, environment revision, and migration state with the outcome.",
        beats: [
          { label: "Identify", kind: "pkg", node: "Candidate digest", state: "ready", status: "known",
            caption: "The release record names the tested build.",
            transcript: ["# Use the real registry digest from CI"] },
          { label: "Configure", kind: "server", node: "Environment contract", state: "running", status: "checking",
            caption: "The target provides its reviewed settings and runs compatible migrations.",
            transcript: ["# Check scoped identities, configuration, and schema versions"] },
          { label: "Connect", kind: "monitor", node: "Verified deployment", state: "passed", status: "qualified",
            caption: "Verification proves that the build and target work together.",
            transcript: ["# Example smoke and migration checks passed"] },
        ],
      },
    ],
  }),

  "kubernetes-from-ci": walkthrough({
    subtitle: "Apply reviewed manifests from CI and check what the cluster and application actually report.",
    minutes: 16, level: "Intermediate",
    steps: [
      {
        short: "Overview", title: "Deliver with a scoped deployment identity",
        body: [
          "A successful CI job can still target the wrong cluster or namespace. Pin the destination and verify the credentials and release inputs before applying.",
          "Render a reviewed manifest, validate it at the API, then check the Deployment rollout and application response separately.",
        ],
        takeaway: "Pin the context, namespace, and tested image identity before changing a cluster.",
        beats: [
          { label: "Target", kind: "file", node: "Release inputs", state: "ready", status: "identified",
            caption: "CI reads the deployment configuration and declares the exact target.",
            transcript: ["$ kubectl config current-context","# Verify the intended test-cluster context"] },
          { label: "Admit", kind: "gateway", node: "API validation", state: "running", status: "checking",
            caption: "Server-side dry run lets the API validate the proposed manifest.",
            transcript: ["$ kubectl -n staging apply --dry-run=server -f manifests.yaml","# Use the approved test namespace"] },
          { label: "Verify", kind: "monitor", node: "Release evidence", state: "passed", status: "checked",
            caption: "Deployment and smoke evidence together qualify the release.",
            transcript: ["# Example: Deployment available","checkout smoke: passed"] },
        ],
      },
      {
        short: "kubectl apply from CI", title: "Review the configuration before it reaches the API",
        body: [
          "The pipeline can apply versioned Kubernetes manifests with a restricted identity. Validate the desired resources and identity in the intended cluster before writing.",
          "Use a server dry run and an inspected diff to catch unexpected changes. Apply only the same reviewed manifest and wait for the rollout.",
        ],
        takeaway: "Validate and apply the same rendered files under a scoped deployment identity.",
        beats: [
          { label: "Authorize", kind: "auth", node: "Scoped CI identity", state: "ready", status: "scoped",
            caption: "The job confirms permission to manage Deployments in the target namespace.",
            transcript: ["$ kubectl auth can-i patch deployments -n staging","# Run with the pipeline identity"] },
          { label: "Dry run", kind: "gateway", node: "API review", state: "running", status: "proposed",
            caption: "Kubernetes validates the proposed changes without persisting the object.",
            transcript: ["$ kubectl -n staging apply --dry-run=server -f deploy.yaml","$ kubectl -n staging diff -f deploy.yaml","# diff exit 1 means differences were found"] },
          { label: "Apply", kind: "server", node: "Staging Deployment", state: "passed", status: "applied",
            caption: "One authorized job applies the reviewed manifest to staging.",
            transcript: ["$ kubectl -n staging apply -f deploy.yaml","# Illustrative result","deployment.apps/checkout configured"] },
        ],
      },
      {
        short: "Helm in pipelines", title: "Render the same release values you upgrade",
        body: [
          "Charts turn templates and values into manifests. A passing rendering step does not prove that resources in the cluster become ready.",
          "Lint the chart, inspect its rendered output with the target values, and wait for the release on an approved target. Run an application check afterwards.",
        ],
        takeaway: "Keep the chart version and values inputs reviewable and verify the live workload.",
        beats: [
          { label: "Render", kind: "file", node: "Chart and values", state: "ready", status: "reviewed",
            caption: "The job validates the chart and renders it with staging values.",
            transcript: ["$ helm lint ./chart -f values-staging.yaml","$ helm template checkout ./chart -n staging -f values-staging.yaml"] },
          { label: "Upgrade", kind: "worker", node: "Helm release job", state: "running", status: "waiting",
            caption: "The upgrade creates or updates the release and waits for resource readiness.",
            transcript: ["$ helm upgrade --install checkout ./chart -n staging -f values-staging.yaml --wait --timeout 5m","# Example namespace already exists"] },
          { label: "Confirm", kind: "monitor", node: "Helm release status", state: "passed", status: "verified",
            caption: "The job reviews both the Helm status and the Application Deployment rollout.",
            transcript: ["$ helm status checkout -n staging","$ kubectl -n staging rollout status deployment/checkout --timeout=5m"] },
        ],
      },
      {
        short: "Kustomize overlays", title: "Share a base and review the environment patch",
        body: [
          "A shared base can define a Deployment, while overlays apply environment differences. Reviewing only the patch can miss how it combines with the base.",
          "Render the overlay and compare its output with the target. Keep unapproved runtime settings or secrets out of committed patches.",
        ],
        takeaway: "Review the final rendered resources for each overlay you intend to deploy.",
        beats: [
          { label: "Define", kind: "file", node: "Shared base", state: "ready", status: "reviewed",
            caption: "The base supplies the shared Deployment and Service.",
            transcript: ["# Example kustomization resources","resources:","- deployment.yaml","- service.yaml"] },
          { label: "Patch", kind: "file", node: "Staging overlay", state: "running", status: "rendering",
            caption: "The overlay references the base and applies its environment settings.",
            transcript: ["$ kubectl kustomize overlays/staging","# Inspect the rendered namespace, replicas and image"] },
          { label: "Review", kind: "gateway", node: "Validated overlay", state: "passed", status: "checked",
            caption: "The selected overlay passes the namespace’s API validation.",
            transcript: ["$ kubectl -n staging apply -k overlays/staging --dry-run=server","# Apply only after reviewing the result"] },
        ],
      },
      {
        short: "Rollout checks and verification", title: "Distinguish readiness from successful requests",
        body: [
          "Kubernetes rollout status observes Deployment progress. Even available replicas may serve incorrect behavior or depend on a failing downstream service.",
          "Use a bounded rollout wait, inspect the effective image, and make a representative request through the intended traffic path before declaring success.",
        ],
        takeaway: "Require both rollout progress and a successful application check.",
        beats: [
          { label: "Wait", kind: "worker", node: "Rollout watcher", state: "running", status: "checking rollout",
            caption: "The job waits for the Deployment to converge within a timeout.",
            transcript: ["$ kubectl -n staging rollout status deployment/checkout --timeout=5m","# Example: deployment \"checkout\" successfully rolled out"] },
          { label: "Inspect", kind: "server", node: "Effective workload", state: "passed", status: "expected build",
            caption: "The job checks which image the Deployment points to.",
            transcript: ["$ kubectl -n staging get deploy checkout -o jsonpath='{.spec.template.spec.containers[0].image}{\"\\n\"}'","# Compare with the recorded full image reference"] },
          { label: "Probe", kind: "monitor", node: "Application smoke", state: "passed", status: "healthy",
            caption: "A bounded request verifies the representative response on the approved endpoint.",
            transcript: ["$ curl --fail --silent --show-error --max-time 5 \"$SMOKE_URL\"","# Set SMOKE_URL to your own staging endpoint"] },
        ],
      },
      {
        short: "Recap", title: "Render, validate, apply, and observe",
        body: [
          "kubectl, Helm, and Kustomize provide different ways to prepare or apply resources. They all need explicit targeting, validation, and verification.",
          "Keep the final manifests, rollout result, and application check linked to the tested artifact. GitOps next changes who reconciles the deploy state.",
        ],
        takeaway: "Verify both the Kubernetes object state and the application outcome after deployment.",
        beats: [
          { label: "Render", kind: "file", node: "Reviewed manifests", state: "ready", status: "ready",
            caption: "The final environment resources are versioned or reproducibly rendered.",
            transcript: ["$ kubectl kustomize overlays/staging","# Inspect the rendered output before applying"] },
          { label: "Apply", kind: "server", node: "Intended cluster", state: "running", status: "reconciling",
            caption: "The deployment identity applies the reviewed resources to the intended namespace.",
            transcript: ["# Apply from the reviewed release job only"] },
          { label: "Observe", kind: "monitor", node: "Confirmed service", state: "passed", status: "verified",
            caption: "The outcome records both rollout convergence and a smoke result.",
            transcript: ["# Example check record","Deployment available","smoke succeeds"] },
        ],
      },
    ],
  }),

  "gitops": walkthrough({
    subtitle: "Use versioned desired state and reconciliation to manage and inspect deployments.",
    minutes: 17, level: "Intermediate",
    steps: [
      {
        short: "Overview", title: "Separate build publication from reconciliation",
        body: [
          "A pipeline that pushes changes directly needs deployment credentials. In GitOps, a controller pulls the reviewed desired state and compares it to the cluster.",
          "CI publishes and verifies an artifact, then proposes a repository change for its reference. The deployment controller owns convergence and reports drift.",
        ],
        takeaway: "Store the desired state declaratively and use the controller’s status to verify convergence.",
        beats: [
          { label: "Publish", kind: "pkg", node: "Tested artifact", state: "ready", status: "ready",
            caption: "CI qualifies and publishes a specific image.",
            transcript: ["# Record the tested registry digest"] },
          { label: "Declare", kind: "file", node: "Desired state", state: "running", status: "proposed",
            caption: "A reviewed deployment change updates the artifact reference.",
            transcript: ["$ git diff -- overlays/staging/","# Review the changed manifest"] },
          { label: "Reconcile", kind: "worker", node: "GitOps controller", state: "passed", status: "observed",
            caption: "The controller pulls the desired state and reports whether the cluster matches.",
            transcript: ["# Example: applied reviewed revision","health: checked separately"] },
        ],
      },
      {
        short: "GitOps principles", title: "Make desired state declarative, versioned, pulled, and reconciled",
        body: [
          "GitOps describes desired state declaratively and stores it in a versioned, traceable source. Controllers pull that state rather than requiring CI to push every change to the cluster.",
          "The controller continuously compares actual resources with that source. Review exceptions and use recorded state changes to recover or roll back.",
        ],
        takeaway: "Changes made directly to a managed resource can be overturned by reconciliation policy.",
        beats: [
          { label: "Describe", kind: "file", node: "Declarative source", state: "ready", status: "versioned",
            caption: "A reviewed commit declares the desired resources and version.",
            transcript: ["$ git log -1 --oneline","# Use your deployment repository"] },
          { label: "Pull", kind: "worker", node: "Pull and compare", state: "running", status: "observing",
            caption: "The reconciler retrieves the approved revision and calculates differences.",
            transcript: ["# Example: desired replica count 3","observed count 2"] },
          { label: "Converge", kind: "server", node: "Managed resources", state: "passed", status: "aligned",
            caption: "The controller applies allowed changes and records the observed result.",
            transcript: ["# Example: desired resources applied","health check tracked separately"] },
        ],
      },
      {
        short: "Argo CD", title: "Inspect sync status and workload health separately",
        body: [
          "An Argo CD Application defines a source and destination. Sync status tracks differences between desired and live objects; health reflects application resource state.",
          "Review the diff before a manual sync, or configure an approved automated sync policy. Observe the applied revision and verify the service health.",
        ],
        takeaway: "A synchronized application still needs health and smoke verification.",
        beats: [
          { label: "Define", kind: "file", node: "Argo Application", state: "ready", status: "scoped",
            caption: "A reviewed Application definition points at a source path and destination namespace.",
            transcript: ["# Application spec excerpt","source: {path: overlays/staging, targetRevision: main}","destination: {namespace: staging}"] },
          { label: "Compare", kind: "worker", node: "Application diff", state: "running", status: "reviewing drift",
            caption: "Argo CD displays differences for inspection before synchronization.",
            transcript: ["$ argocd app diff checkout","# Use the configured test Argo CD account"] },
          { label: "Observe", kind: "monitor", node: "Sync and health", state: "passed", status: "healthy",
            caption: "The team checks both synchronization and health in the reported Application state.",
            transcript: ["$ argocd app get checkout","# Example: Synced and Healthy"] },
        ],
      },
      {
        short: "Flux", title: "Follow a source artifact to a Kustomization",
        body: [
          "Flux source controllers fetch repository content as an artifact. A Kustomization references that source, applies a selected path, and reports readiness.",
          "Check source and apply status separately to locate failures. Reconcile again in a controlled environment after updating the desired state.",
        ],
        takeaway: "Inspect the source revision and the Kustomization readiness together.",
        beats: [
          { label: "Fetch", kind: "file", node: "GitRepository", state: "ready", status: "revision fetched",
            caption: "The source controller resolves the configured repository revision.",
            transcript: ["$ flux get sources git -n flux-system","# Check Ready and the reported revision"] },
          { label: "Build", kind: "worker", node: "Flux Kustomization", state: "running", status: "applying",
            caption: "The Kustomization consumes the source artifact and reconciles its manifest path.",
            transcript: ["$ flux get kustomizations -n flux-system","# Inspect the selected path and status"] },
          { label: "Confirm", kind: "monitor", node: "Reconciled revision", state: "passed", status: "ready",
            caption: "The readiness report confirms which revision was applied.",
            transcript: ["$ flux get kustomizations -n flux-system","# Example: checkout Ready=True"] },
        ],
      },
      {
        short: "Drift detection and self-healing", title: "Choose how declared state responds to live drift",
        body: [
          "An emergency live edit can create a difference between the cluster and declared state. The difference may be intentional, transient, or a configuration error.",
          "Configure self-healing deliberately for managed fields. When an emergency edit is required, document it and reconcile the reviewed desired configuration.",
        ],
        takeaway: "Sync and pruning policies are distinct decisions and should be reviewed separately.",
        beats: [
          { label: "Compare", kind: "file", node: "Declared state", state: "ready", status: "baseline",
            caption: "The desired manifest gives the controller a reference for drift detection.",
            transcript: ["# Example Git setting: replicas: 3"] },
          { label: "Detect", kind: "monitor", node: "Live difference", state: "failed", status: "out of sync",
            caption: "The controller compares the live override with the committed deployment configuration.",
            transcript: ["$ argocd app diff checkout","# Example: live replicas 4, desired 3"] },
          { label: "Heal", kind: "worker", node: "Reconciliation policy", state: "passed", status: "converged",
            caption: "A configured self-heal corrects managed drift where policy permits it.",
            transcript: ["# Argo CD example excerpt","syncPolicy:","  automated: {selfHeal: true}"] },
        ],
      },
      {
        short: "Image updaters", title: "Propose image changes through release policy",
        body: [
          "A registry often receives more tags than production should consume. An updater can watch image metadata and propose changes under a controlled policy.",
          "Choose eligible versions, verify provenance and approvals, and record the change in the deployment source. Let the reconciler apply the approved state.",
        ],
        takeaway: "Treat an image update like any other deployment change that needs evidence.",
        beats: [
          { label: "Discover", kind: "storage", node: "Image repository", state: "ready", status: "indexed",
            caption: "The image reflector observes registry metadata for eligible releases.",
            transcript: ["$ flux get image repository -n flux-system","# Use the configured image reflector"] },
          { label: "Select", kind: "gateway", node: "Image policy", state: "running", status: "evaluating",
            caption: "A scoped policy selects a version from that image metadata.",
            transcript: ["$ flux get image policy -n flux-system","# Review policy selection and release evidence"] },
          { label: "Record", kind: "file", node: "Desired version", state: "passed", status: "committed",
            caption: "Flux image automation can revise the recorded deployment configuration in Git.",
            transcript: ["# Example: update proposed on a reviewed branch","# Reconciler observes the approved merge"] },
        ],
      },
      {
        short: "Recap", title: "Use convergence and health as separate checks",
        body: [
          "GitOps separates versioned desired intent from cluster reconciliation. Controllers watch the intended state and show what is applied or drifting.",
          "Preserve reviews and release evidence as you update desired state. The next lesson applies similar planning and approval discipline to infrastructure changes.",
        ],
        takeaway: "Record both the reconciled revision and application health.",
        beats: [
          { label: "Approve", kind: "file", node: "Desired revision", state: "ready", status: "reviewed",
            caption: "The repository change captures the intended artifact and settings.",
            transcript: ["$ git diff -- overlays/staging/","# Identify the reviewed change"] },
          { label: "Observe", kind: "worker", node: "Reconcile loop", state: "running", status: "comparing",
            caption: "The reconciler evaluates the declared and observed state.",
            transcript: ["$ flux get kustomizations -n flux-system","# Examine the reported status"] },
          { label: "Verify", kind: "monitor", node: "Cluster and service", state: "passed", status: "confirmed",
            caption: "A readiness result and a service check verify the deployed intent.",
            transcript: ["# Example evidence","declared revision applied","service smoke passes"] },
        ],
      },
    ],
  }),

  "iac-pipelines": walkthrough({
    subtitle: "Review the proposed infrastructure difference, preserve state integrity, and apply with authorized controls.",
    minutes: 16, level: "Intermediate",
    steps: [
      {
        short: "Overview", title: "Make infrastructure changes inspectable",
        body: [
          "Infrastructure CI uses a plan to describe changes in configuration and existing resources. A plan can contain sensitive data or become outdated as state changes.",
          "Review the proposed difference, check policy, and apply the authorized plan from a trusted job using the correct backend and scope.",
        ],
        takeaway: "Treat the plan, state backend, and apply identity as distinct parts of a controlled release.",
        beats: [
          { label: "Describe", kind: "file", node: "Terraform change", state: "ready", status: "versioned",
            caption: "The pull request proposes resource configuration in Git.",
            transcript: ["$ git diff -- infra/","# Review the intended scope"] },
          { label: "Plan", kind: "worker", node: "Speculative plan", state: "running", status: "previewing",
            caption: "The plan previews changes against the selected targets and state.",
            transcript: ["$ terraform plan -no-color","# Run in the authorized planning environment"] },
          { label: "Decide", kind: "gateway", node: "Apply review", state: "passed", status: "qualified",
            caption: "Approval and policy authorize applying the correct plan using a scoped job.",
            transcript: ["# Example review","safe difference confirmed","apply authorized"] },
        ],
      },
      {
        short: "Terraform plan on PR", title: "Preview a proposed infrastructure difference",
        body: [
          "A speculative plan lets reviewers see what the change may create, update, or destroy. It may contact the configured state backend and provider APIs.",
          "Run validation and a preview under a planning identity appropriate to the trust boundary, and summarize the result without leaking secrets.",
        ],
        takeaway: "A PR plan is review evidence and may need a fresh plan after merge.",
        beats: [
          { label: "Validate", kind: "file", node: "Terraform module", state: "ready", status: "syntax valid",
            caption: "Terraform validates the module once its required providers and modules are initialized.",
            transcript: ["$ terraform init -backend=false","$ terraform validate"] },
          { label: "Preview", kind: "worker", node: "Plan job", state: "running", status: "calculating",
            caption: "An authorized planning job compares configuration with state and the provider view.",
            transcript: ["$ terraform plan -no-color","# Run in a separately initialized planning workspace"] },
          { label: "Review", kind: "gateway", node: "Proposed changes", state: "passed", status: "inspected",
            caption: "The review records planned actions without exposing sensitive plan contents.",
            transcript: ["# Illustrative plan: 1 to add, 0 to change, 0 to destroy"] },
        ],
      },
      {
        short: "Apply after approval", title: "Apply the approved plan from the intended revision",
        body: [
          "Terraform can save a non-speculative plan for later application. Its file may contain sensitive values and the specific planned actions.",
          "Generate that plan on a trusted revision and protect it as a short-lived artifact. After explicit approval, apply the same plan or regenerate and reapprove if state changed.",
        ],
        takeaway: "Applying a saved plan relies on the pipeline’s separate approval and artifact protections.",
        beats: [
          { label: "Save", kind: "pkg", node: "Protected plan", state: "ready", status: "plan saved",
            caption: "The job saves the planned changes for explicit review and later application.",
            transcript: ["$ terraform plan -out=reviewed.tfplan","# Store it with restricted access"] },
          { label: "Approve", kind: "gateway", node: "Environment approval", state: "running", status: "awaiting review",
            caption: "An authorized reviewer checks target, revision, and policy before any resource changes.",
            transcript: ["# Example approval record","target: staging","reviewed plan: current run"] },
          { label: "Apply", kind: "worker", node: "Trusted apply job", state: "passed", status: "applied",
            caption: "The approved job applies the saved plan and records the result.",
            transcript: ["$ terraform apply reviewed.tfplan","# Only after separate approval in the owned test environment"] },
        ],
      },
      {
        short: "State and locking", title: "Coordinate writes to the selected state",
        body: [
          "Terraform state maps configuration to actual resources. Remote state supports team coordination, and a backend with locking can prevent conflicting writes.",
          "Choose durable, access-controlled storage with locking enabled where supported. A busy lock calls for investigation or waiting, not disabling locking during normal operation.",
        ],
        takeaway: "Validate the backend and state identity before acting on a lock or applying changes.",
        beats: [
          { label: "Configure", kind: "storage", node: "Remote state", state: "ready", status: "protected",
            caption: "The backend stores the state at a scoped, versioned location.",
            transcript: ["# S3 backend excerpt","backend \"s3\" {","  bucket = \"example-state-bucket\"","  key = \"staging/terraform.tfstate\"","  use_lockfile = true","}"] },
          { label: "Serialize", kind: "gateway", node: "State lock", state: "running", status: "waiting",
            caption: "The job waits briefly for an active writer on the same state.",
            transcript: ["$ terraform plan -lock-timeout=2m","# Illustrative outcome: waiting for state lock"] },
          { label: "Confirm", kind: "monitor", node: "State coordination", state: "passed", status: "serialized",
            caption: "The release can proceed when no other writer is holding the relevant lock.",
            transcript: ["# Example observation","prior apply finished","lock acquired by approved job"] },
        ],
      },
      {
        short: "Policy checks", title: "Evaluate a planned change against approved rules",
        body: [
          "Infrastructure policy can catch a change that violates account, network, or ownership requirements before any resource is modified.",
          "Evaluate structured plan data locally in an authorized job and present findings in a reviewable form. Protect plan data and restrict exception authority.",
        ],
        takeaway: "A policy decision should explain the rule and affected resource without exposing plan secrets.",
        beats: [
          { label: "Export", kind: "file", node: "Structured plan", state: "ready", status: "ready to review",
            caption: "Terraform exposes the saved plan in a machine-readable form for policy.",
            transcript: ["$ terraform show -json reviewed.tfplan > plan.json","# Keep JSON in the restricted job"] },
          { label: "Evaluate", kind: "firewall", node: "Policy engine", state: "failed", status: "rule matched",
            caption: "An approved local ruleset identifies proposed changes that require remediation.",
            transcript: ["$ opa eval --fail-defined --data policy/ --input plan.json 'data.terraform.deny[_]'","! Example: required ownership label missing"] },
          { label: "Accept", kind: "gateway", node: "Policy recheck", state: "passed", status: "compliant",
            caption: "The corrected and reviewed plan passes the same policy before approval.",
            transcript: ["$ opa eval --fail-defined --data policy/ --input plan.json 'data.terraform.deny[_]'","# After regenerating the plan for the revised commit"] },
        ],
      },
      {
        short: "Recap", title: "Plan deliberately and write state under control",
        body: [
          "Infrastructure pipelines turn a proposed change into a preview, a policy result, and an approved state update. Each transition should identify its scope and owner.",
          "Recheck after new commits or state changes, retain the evidence safely, and record the applied result. Next, secure identities and artifact trust across the pipeline.",
        ],
        takeaway: "Use scoped identities and synchronized state for each authorized infrastructure change.",
        beats: [
          { label: "Preview", kind: "worker", node: "Reviewable plan", state: "ready", status: "recorded",
            caption: "The pipeline presents the intended actions and target to reviewers.",
            transcript: ["$ terraform plan -no-color","# Report only approved summary information"] },
          { label: "Approve", kind: "gateway", node: "Controlled gate", state: "running", status: "reviewed",
            caption: "Policy and a reviewer authorize a trusted apply job.",
            transcript: ["# Example: policy passed","target scope confirmed"] },
          { label: "Reconcile", kind: "storage", node: "Updated state", state: "passed", status: "recorded",
            caption: "One authorized apply updates the managed resources and state.",
            transcript: ["# Example audit record","applied plan revision recorded"] },
        ],
      },
    ],
  }),
};

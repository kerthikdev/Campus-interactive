// CI/CD syllabus | Secure, observe and operate
import { go, bad, warn, good, lesson, n, e, step } from './_kit.js';
import { walkthrough } from './_walkthrough.js';

const badge = (text, tone = 'green', icon = 'check') => ({ text, tone, icon });
// five nodes in a row, for recaps
const row5 = (kind, labels) => Object.fromEntries(labels.map((l, i) => [`r${i + 1}`, n(kind[i] || 'worker', l, -460 + i * 230, 0)]));
const recap = (ids = ['r1', 'r2', 'r3', 'r4', 'r5']) => ({ show: ids, edges: ids.slice(1).map((id, i) => e(ids[i], id)),
  states: Object.fromEntries(ids.map((id) => [id, 'ok'])), flows: [go(ids, 'handshake', { count: 2, period: 3600 })] });

function capstone({ steps: [overview, release, summary], ...metadata }) {
  const introduction = walkthrough({ ...metadata, steps: [overview, summary] });
  const stages = [
    ['commit', 'file', 'Commit'], ['build', 'worker', 'Build'],
    ['test', 'worker', 'Test'], ['scan', 'firewall', 'Scan'],
    ['image', 'container', 'Image'], ['staging', 'server', 'Staging'],
    ['approval', 'gateway', 'Approval'], ['production', 'server', 'Production'],
    ['monitor', 'monitor', 'Monitor'], ['rollback', 'server', 'Rollback'],
  ];
  const nodes = Object.fromEntries(stages.map(([id, kind, label], i) =>
    [id, n(kind, label, (i < 5 ? i - 2 : 7 - i) * 238, i < 5 ? -95 : 95)]));
  const ids = stages.map(([id]) => id);
  const beats = release.beats.map((_, index) => {
    const show = ids.slice(0, (index + 1) * 2);
    const states = Object.fromEntries(show.map((id) => [id, 'ok']));
    if (index === 0) states.build = 'hot';
    if (index === 4) states.monitor = 'down';
    return {
      show,
      edges: show.slice(1).map((id, i) => e(show[i], id)),
      states,
      flows: [go(show.slice(index === 0 ? -2 : -3), index === 4 ? 'fail' : 'request')],
    };
  });
  const pipeline = step({
    short: release.short, title: release.title, body: release.body, tag: 'technique',
    note: ['key', release.takeaway], event: 'Reviewed commit', beats,
    timeline: release.beats.map(({ label, caption, transcript, status }, i) =>
      [label, caption, i === 0 ? warn(status) : good(status), transcript]),
  });
  const steps = [introduction.steps[0], pipeline, introduction.steps[1]];
  return { ...introduction, nodes: { ...introduction.nodes, ...nodes }, steps,
    learn: steps.map(({ title }, at) => ({ text: title, at })) };
}

export default {
  'pipeline-security': lesson({
    subtitle: 'The pipeline can deploy to production, so it is a target. Protect secrets, limit permissions, check dependencies, and prove what you built.',
    minutes: 11,
    nodes: {
      sr: n('file', 'Source', -460, 0, 'leaked key'), sd: n('pkg', 'Dependencies', -230, 0, 'malicious package'), sp: n('worker', 'Pipeline', 0, 0, 'stolen token'), sg: n('storage', 'Registry', 230, 0, 'swapped image'), sv: n('server', 'Production', 460, 0),
      kb: n('file', '.env in Git', -440, -105, 'token committed'), kj: n('worker', 'CI job', -440, 80, 'asks for access'), ko: n('auth', 'OIDC token', -60, 80, 'valid 15 min'), kc: n('server', 'Cloud', 300, 80, 'trusts this repo'),
      lw: n('file', 'workflow', -440, 0), lt: n('auth', 'GITHUB_TOKEN', -60, -130, 'contents: read'), la: n('pkg', 'action@3f2a9c1', -60, 130, 'pinned by SHA'), lr: n('server', 'Repository', 330, 0, 'read-only'),
      da: n('file', 'package-lock.json', -440, 0), ds: n('firewall', 'audit · Dependabot', -150, 0, 'scan'), db: n('db', 'Advisory DB', 140, 0, 'known CVEs'), dp: n('monitor', 'Fix PR', 430, 0, 'auto-opened'),
      gi: n('container', 'image', -440, 0), gs: n('worker', 'syft', -150, 0, 'SBOM'), gc: n('auth', 'cosign sign', 140, 0, 'signature'), gv: n('gateway', 'verify', 430, 0, 'before deploy'),
      ...row5(['auth', 'auth', 'pkg', 'auth', 'gateway'], ['secrets', 'permissions', 'dependencies', 'signing', 'verify']),
    },
    learn: [
      { text: 'Where a pipeline can be attacked', at: 0 },
      { text: 'Secrets: short-lived, never in code', at: 1 },
      { text: 'Least privilege and pinned actions', at: 2 },
      { text: 'Dependencies and known vulnerabilities', at: 3 },
      { text: 'Sign artifacts and keep an SBOM', at: 4 },
    ],
    steps: [
      step({
        short: 'Overview', tag: 'problem', title: 'The pipeline is a target',
        timeline: [
          ['Review inputs', 'Source and dependencies are two inputs that need review and scanning.', warn('review inputs'), ['# Secret scanning protects source', '# Dependency audit checks the lockfile']],
          ['Scope jobs', 'The pipeline token can perform only the operations its job needs.', warn('scope credentials'), ['# Use read-only defaults', '# Grant write access only to the specific job that needs it']],
          ['Verify output', 'The registry and deployment gate link production to a verified artifact.', warn('verify artifact'), ['# Sign the image digest', '# Verify its identity and issuer before deployment']],
        ],
        body: [
          'A pipeline can read your source, hold cloud credentials and push to production. Whoever controls it controls all of that, so attackers go after it instead of the app.',
          'Each link is a way in: a key committed to the repo, a malicious dependency, a stolen CI token, a swapped image in the registry. This is called the <b>software supply chain</b>.',
        ],
        note: ['key', 'Treat CI like production. Secure each link: source, dependencies, the pipeline itself, the registry, the deploy.'],
        beats: [
          { show: ['sr', 'sd'], edges: [e('sr', 'sd')], badges: { sr: badge('key in the repo', 'red', 'alert'), sd: badge('typosquatted package', 'red', 'alert') } },
          { show: ['sr', 'sd', 'sp'], edges: [e('sr', 'sd'), e('sd', 'sp')], badges: { sr: badge('key in the repo', 'red', 'alert'), sd: badge('typosquatted package', 'red', 'alert'), sp: badge('over-broad token', 'red', 'alert') } },
          { show: ['sr', 'sd', 'sp', 'sg', 'sv'], edges: [e('sr', 'sd'), e('sd', 'sp'), e('sp', 'sg'), e('sg', 'sv')],
            badges: { sr: badge('key in the repo', 'red', 'alert'), sd: badge('typosquatted package', 'red', 'alert'), sp: badge('over-broad token', 'red', 'alert'), sg: badge('unsigned image', 'red', 'alert'), sv: badge('compromised', 'red', 'alert') },
            flows: [go(['sr', 'sd', 'sp', 'sg', 'sv'], 'fail', { count: 2, period: 3600 })] },
        ],
        lines: ['# five places a supply-chain attack lands', '1. secrets in source   2. bad dependency   3. over-privileged pipeline', '4. tampered artifact   5. unverified deploy'],
        event: '—', duration: '—',
      }),
      step({
        short: 'Secrets', tag: 'technique', title: 'Secrets: short-lived and never in code',
        timeline: [
          ['Remove static key', 'A leaked key needs rotation and removal from source.', bad('rotate key'), ['$ gitleaks git . --no-banner', '# Treat any committed credential as exposed']],
          ['Request identity', 'The deploy job requests a signed OIDC token for its run.', 'token requested', ['$ cat .github/workflows/release.yml', '# Example job permissions:', 0]],
          ['Exchange token', 'The provider checks the token claims and issues short-lived role credentials.', good('temporary'), ['$ cat .github/workflows/release.yml', '# Step excerpt, with illustrative account:', 1, 2], '2s'],
        ],
        body: [
          'Keep secrets in the platform’s secret store, never in the repository, and scan commits for them. Assume anything printed to a log is public.',
          'Better still, use <b>OIDC federation</b>: the job proves who it is with a short-lived token and the cloud exchanges it for temporary credentials. There is no long-lived key to steal.',
        ],
        note: ['warn', 'If a secret ever reaches Git, rotate it immediately. Removing the commit does not help: forks, caches and clones may already have it.'],
        changes: [['-', 'Static access key stored in CI'], ['+', 'Temporary credentials via OIDC, about 15 minutes']],
        beats: [
          { show: ['kb'], badges: { kb: badge('rotate it, then remove', 'red', 'alert') } },
          { show: ['kb', 'kj', 'ko'], edges: [e('kj', 'ko', 'request token')], flows: [go(['kj', 'ko'], 'handshake', { count: 2, period: 1800 })], badges: { kb: badge('rotate it, then remove', 'red', 'alert') } },
          { show: ['kb', 'kj', 'ko', 'kc'], edges: [e('kj', 'ko'), e('ko', 'kc', 'assume role')], states: { kc: 'ok' }, flows: [go(['ko', 'kc'], 'handshake', { count: 2, period: 1800 })], badges: { kc: badge('no stored key') } },
        ],
        lines: ['permissions: { id-token: write, contents: read }', '- uses: aws-actions/configure-aws-credentials@v4', '  with: { role-to-assume: arn:aws:iam::123456789012:role/ci-deploy, aws-region: eu-west-1 }', '$ gitleaks detect --source . --no-banner     # in CI, every push'],
        event: 'deploy', duration: '2 s',
      }),
      step({
        short: 'Least privilege', tag: 'technique', title: 'Least privilege and pinned actions',
        timeline: [
          ['Read default', 'The workflow starts with read-only repository access.', good('read-only'), ['$ cat .github/workflows/ci.yml', 0, 1]],
          ['Pin the action', 'A full verified commit SHA selects one immutable action revision.', good('pinned'), ['$ cat .github/workflows/ci.yml', '# Example step:', 6]],
          ['Scope the job', 'Only the release job receives the write permission it requires.', good('scoped'), ['$ cat .github/workflows/ci.yml', 0, 1, 2, 3, 4]],
        ],
        body: [
          'Give the pipeline only the access it needs. In GitHub Actions set <code>permissions: contents: read</code> at the top and grant more per job. In Jenkins and GitLab, scope credentials to the folders and protected branches that need them.',
          'Third-party actions and orbs run inside your job. Pin them to a full commit SHA, so a hijacked tag cannot change what runs, and let Dependabot propose updates you review.',
        ],
        note: ['warn', 'Never run untrusted pull-request code with secrets. Forks get a read-only token and no secrets on purpose; keep it that way.'],
        changes: [['~', 'Token is read-only by default'], ['+', 'Actions pinned by commit SHA']],
        beats: [
          { show: ['lw', 'lt'], edges: [e('lw', 'lt', 'permissions')], badges: { lt: badge('read-only by default') } },
          { show: ['lw', 'lt', 'la'], edges: [e('lw', 'lt'), e('lw', 'la', 'uses @3f2a9c1…')], flows: [go(['lw', 'la'], 'request', { count: 2, period: 1800 })], badges: { la: badge('cannot be re-pointed') } },
          { show: ['lw', 'lt', 'la', 'lr'], edges: [e('lt', 'lr', 'read only')], states: { lr: 'ok' }, flows: [go(['lt', 'lr'], 'response', { count: 2, period: 1800 })] },
        ],
        lines: ['permissions:', '  contents: read', 'jobs:', '  release:', '    permissions: { contents: write }   # only this job', '    steps:', '      - uses: actions/checkout@b4ffde65f46336ab88eb53be808477a3936bae11   # v4.1.1'],
        event: 'pull request', duration: '—',
      }),
      step({
        short: 'Dependencies', tag: 'technique', title: 'Dependencies and known vulnerabilities',
        timeline: [
          ['Install lockfile', 'The lockfile records the dependency versions installed by CI.', good('installed'), [0, 1]],
          ['Audit', 'The audit matches locked versions against known advisories.', warn('high advisory'), [2, 3], '40s'],
          ['Review update', 'A dependency update bot opens a version bump for review and testing.', good('PR opened'), ['# Illustrative Dependabot pull request', 4]],
        ],
        body: [
          'Most of your code is other people’s code. <b>Software composition analysis</b> compares your dependency list with databases of known vulnerabilities and tells you which libraries need an update.',
          'Commit the lock file, install with <code>npm ci</code> so the build uses exactly those versions, and turn on Dependabot or Renovate so updates arrive as small, tested pull requests.',
        ],
        note: ['tip', 'Small, frequent updates are easier and safer than one huge upgrade after two years. Let the pipeline test each one.'],
        changes: [['+', 'npm ci uses the exact lock file'], ['+', 'Updates arrive as pull requests']],
        beats: [
          { show: ['da', 'ds'], edges: [e('da', 'ds', 'scan')], flows: [go(['da', 'ds'], 'request', { count: 2, period: 1800 })] },
          { show: ['da', 'ds', 'db'], edges: [e('da', 'ds'), e('ds', 'db', 'match')], flows: [go(['ds', 'db'], 'request', { count: 2, period: 1800 })], badges: { db: badge('1 match: lodash') } },
          { show: ['da', 'ds', 'db', 'dp'], edges: [e('ds', 'db'), e('db', 'dp', 'patched version')], states: { dp: 'ok' }, flows: [go(['db', 'dp'], 'response', { count: 2, period: 1800 })], badges: { dp: badge('PR #218: bump lodash') } },
        ],
        lines: ['$ npm ci', 'added 812 packages from the lock file', '$ npm audit --audit-level=high', '1 high severity vulnerability — fix available via `npm audit fix`', '# Dependabot opened: "Bump lodash from 4.17.15 to 4.17.21"'],
        event: 'schedule', duration: '40 s',
      }),
      step({
        short: 'Signing & SBOM', tag: 'technique', title: 'Sign artifacts and keep an SBOM',
        timeline: [
          ['Inventory', 'Syft writes an SPDX inventory for the built image digest.', good('listed'), ['$ syft "$TESTED_IMAGE" -o spdx-json > sbom.json', '# TESTED_IMAGE contains the full digest']],
          ['Sign', 'The workflow signs that digest with its CI identity.', good('signed'), ['$ cosign sign --yes "$TESTED_IMAGE"', '# Keep the SBOM with the release or attach it as an attestation']],
          ['Verify', 'Deployment requires both a valid signature and the expected workflow identity.', good('verified'), ['$ cosign verify "$TESTED_IMAGE" \\', '  --certificate-identity "$EXPECTED_WORKFLOW" \\', '  --certificate-oidc-issuer https://token.actions.githubusercontent.com', '# EXPECTED_WORKFLOW is the trusted workflow identity'], '9s'],
        ],
        body: [
          'A <b>signature</b> proves an artifact was built by your pipeline and not altered since. Sigstore’s <code>cosign</code> can sign keylessly using the pipeline’s own identity. Deploy only images whose signature verifies.',
          'An <b>SBOM</b> (software bill of materials) lists every package inside the artifact. When a new vulnerability is announced you can answer “are we affected?” in seconds instead of days.',
        ],
        note: ['key', 'Build produces: artifact, signature, SBOM. Deploy verifies the signature before it runs anything.'],
        changes: [['+', 'Image signed with cosign'], ['+', 'SBOM stored with the release']],
        beats: [
          { show: ['gi', 'gs'], edges: [e('gi', 'gs', 'inventory')], flows: [go(['gi', 'gs'], 'request', { count: 2, period: 1800 })], badges: { gs: badge('312 packages listed') } },
          { show: ['gi', 'gs', 'gc'], edges: [e('gi', 'gs'), e('gs', 'gc', 'sign')], flows: [go(['gs', 'gc'], 'handshake', { count: 2, period: 1800 })], badges: { gc: badge('signed by the pipeline') } },
          { show: ['gi', 'gs', 'gc', 'gv'], edges: [e('gs', 'gc'), e('gc', 'gv', 'verify')], states: { gv: 'ok' }, flows: [go(['gc', 'gv'], 'response', { count: 2, period: 1800 })], badges: { gv: badge('unsigned images refused', 'green', 'lock') } },
        ],
        lines: ['$ syft ghcr.io/acme/web:1.4.2 -o spdx-json > sbom.json', '$ cosign sign --yes ghcr.io/acme/web@sha256:9f2c1b7e…', '$ cosign verify ghcr.io/acme/web@sha256:9f2c1b7e… \\', '    --certificate-identity-regexp "^https://github.com/acme/web/" \\', '    --certificate-oidc-issuer https://token.actions.githubusercontent.com', 'Verification for ghcr.io/acme/web@sha256:9f2c… — The cosign claims were validated'],
        event: 'release', duration: '9 s',
      }),
      step({
        short: 'Recap', tag: 'recap', title: 'Recap',
        timeline: [
          ['Constrain', 'Short-lived credentials and scoped tokens limit what each job can access.', good('scoped'), ['# Limit permissions per job', '# Issue credentials only when the job needs them'], '—', { scene: 0, show: ['r1', 'r2'] }],
          ['Protect inputs', 'Dependency review and signing link a checked build to its artifact.', good('signed'), ['# Audit locked dependencies', '# Sign the published digest'], '—', { scene: 0, show: ['r1', 'r2', 'r3', 'r4'] }],
          ['Verify release', 'The deployment gate verifies the expected signature before promoting the image.', good('hardened'), [0, 1], '—', { scene: 0 }],
        ],
        body: [
          'Keep <b>secrets</b> out of code and short-lived, give pipelines <b>least privilege</b> with pinned actions, scan <b>dependencies</b>, and <b>sign</b> what you build with an SBOM so deploys can verify it.',
          'Last topic: how to release the verified artifact without breaking users.',
        ],
        note: ['key', 'Every link in the chain from source to production should be protected and verifiable.'],
        beats: [recap()],
        lines: ['secrets → permissions → dependencies → signing → verify', '# the pipeline is part of production'],
        event: 'push', duration: '—',
      }),
    ],
  }),

  "observability-feedback": walkthrough({
    subtitle: "Link release events to pipeline measures, notifications, service checks, and reversible rollout decisions.",
    minutes: 16, level: "Beginner",
    steps: [
      {
        short: "Overview", title: "Make the release observable from commit to service",
        body: [
          "A green build is only one event in delivery. You still need to see the deployed version, observe its effect, and connect incidents with what changed.",
          "Record pipeline/run identifiers, artifact identity, deployment timing, and service outcomes. Put the information where the team can act on it.",
        ],
        takeaway: "Every release needs a usable trail from revision to production behavior.",
        beats: [
          { label: "Record", kind: "file", node: "Release identifiers", state: "ready", status: "traceable",
            caption: "The release record links the build to the intended artifact and environment.",
            transcript: ["$ git rev-parse HEAD","# Record the actual full revision and image reference"] },
          { label: "Observe", kind: "monitor", node: "Runtime signals", state: "running", status: "monitoring",
            caption: "The team compares errors, latency, and availability around the rollout.",
            transcript: ["# Example dashboard","release window highlighted","candidate errors compared with baseline"] },
          { label: "Act", kind: "gateway", node: "Release decision", state: "passed", status: "decided",
            caption: "The release proceeds or rolls back based on the approved health policy.",
            transcript: ["# Example: smoke passed and errors stable","decision: continue"] },
        ],
      },
      {
        short: "Pipeline metrics and DORA", title: "Keep CI timing and delivery outcomes distinct",
        body: [
          "Queue and build duration expose delays in the execution path. DORA’s service-level metrics describe throughput and instability of changes reaching production.",
          "Track change lead time, deployment frequency, failed deployment recovery time, change fail rate, and deployment rework rate over consistent windows for a service.",
        ],
        takeaway: "Measure a service over time using clearly defined events and denominators.",
        beats: [
          { label: "Measure CI", kind: "monitor", node: "Job timeline", state: "ready", status: "timing captured",
            caption: "The pipeline distinguishes queuing from job execution and its critical path.",
            transcript: ["# Example run: queue 20 s","execution 5 min"] },
          { label: "Measure delivery", kind: "monitor", node: "Delivery events", state: "running", status: "aggregating",
            caption: "Commit, deployment, and recovery events drive the five DORA measures.",
            transcript: ["# Example event fields","revision","deploy start and finish","intervention and recovery"] },
          { label: "Compare", kind: "gateway", node: "Service review", state: "passed", status: "trend reviewed",
            caption: "The team reviews its own trend to find where smaller changes or better tests could help.",
            transcript: ["# Example 30-day window","lead time improving","review rework next"] },
        ],
      },
      {
        short: "Notifications", title: "Send the right signal to its owner",
        body: [
          "Repeated notifications about every success can hide the failure that needs action. Every alert should identify its scope, likely owner, and supporting evidence.",
          "Route failures to the responsible team through configured Slack or email delivery. Deduplicate repetitive notices and keep credentials and sensitive logs out of the message.",
        ],
        takeaway: "A notification should explain who should act and where to investigate.",
        beats: [
          { label: "Select", kind: "monitor", node: "Actionable event", state: "ready", status: "scoped",
            caption: "The run turns a relevant failure into an actionable event.",
            transcript: ["# Example: staging smoke failed","owner: checkout delivery"] },
          { label: "Deliver", kind: "worker", node: "Slack or email", state: "running", status: "routed",
            caption: "The configured channel receives a concise summary and run link.",
            transcript: ["# Example payload excerpt","{\"text\":\"Staging smoke failed. Review the linked CI run.\"}"] },
          { label: "Follow", kind: "gateway", node: "Owner response", state: "passed", status: "acknowledged",
            caption: "The owner reviews the linked evidence and records a decision.",
            transcript: ["# Example: acknowledged by release owner","rollout paused"] },
        ],
      },
      {
        short: "Deployment markers", title: "Align changes with runtime telemetry",
        body: [
          "A spike on a graph is hard to interpret when it is detached from the deployment timeline. A deployment event can put the change into view.",
          "Record an environment, timestamp, outcome, revision, and artifact identity with the release event. Compare metrics before and after instead of assuming correlation proves cause.",
        ],
        takeaway: "Use a stable deployment identifier to correlate logs and metrics.",
        beats: [
          { label: "Capture", kind: "file", node: "Release event", state: "ready", status: "timestamped",
            caption: "The release records the actual deployment time and associated artifact.",
            transcript: ["$ date -u +%FT%TZ","# Attach the timestamp to the release event"] },
          { label: "Overlay", kind: "monitor", node: "Dashboard marker", state: "running", status: "annotated",
            caption: "A dashboard places the release event on the same time axis as the service signals.",
            transcript: ["# Example marker","checkout v1.3.0","environment: staging"] },
          { label: "Investigate", kind: "gateway", node: "Before and after", state: "passed", status: "compared",
            caption: "The team uses the marker to compare behavior and investigates competing causes.",
            transcript: ["# Example: compare 10 minutes before and after the rollout"] },
        ],
      },
      {
        short: "Post-deploy verification", title: "Confirm the service and the observed identity",
        body: [
          "A rollout can converge while an application responds differently from what users expect. Verification needs a bounded user-visible check and telemetry.",
          "Check the deployed image, run an approved smoke request, and observe the service error or latency policy before completing the rollout.",
        ],
        takeaway: "A successful rollout requires application evidence after deployment.",
        beats: [
          { label: "Identify", kind: "server", node: "Active release", state: "ready", status: "observed",
            caption: "The job verifies that the intended release is running in the target.",
            transcript: ["$ kubectl -n staging get deployment checkout -o jsonpath='{.spec.template.spec.containers[0].image}{\"\\n\"}'","# Compare the observed image with the approved reference"] },
          { label: "Probe", kind: "worker", node: "Smoke behavior", state: "running", status: "probing",
            caption: "The smoke command checks the running service through the expected path.",
            transcript: ["$ curl --fail --max-time 5 \"$SMOKE_URL\"","# Set SMOKE_URL to an owned staging endpoint"] },
          { label: "Compare", kind: "monitor", node: "Health window", state: "passed", status: "stable",
            caption: "The monitoring window makes sure relevant service health remains stable.",
            transcript: ["# Example policy result","smoke: passed","errors: within policy"] },
        ],
      },
      {
        short: "Automated rollback", title: "Revert only on a defined signal",
        body: [
          "Automated rollback needs a known-good target, a clear trigger, and a verification plan. Brief spikes or stale signals can otherwise create oscillating releases.",
          "Scope metrics to a rollout and observation window, then restore traffic or the previous revision on breach. Verify recovery and notify the owner.",
        ],
        takeaway: "Test the rollback decision and recovery check in a controlled environment.",
        beats: [
          { label: "Watch", kind: "monitor", node: "Candidate metrics", state: "running", status: "observing",
            caption: "The rollout tracks a candidate metric with a minimum observation window.",
            transcript: ["# Illustrative policy","candidate error rate above 1% for 5 min"] },
          { label: "Decide", kind: "gateway", node: "Rollback gate", state: "failed", status: "breach confirmed",
            caption: "A sustained error signal crosses the policy and stops promotion.",
            transcript: ["! Illustrative breach: 1.6% candidate errors for 5 min","action: rollback"] },
          { label: "Restore", kind: "server", node: "Known-good revision", state: "passed", status: "recovery verified",
            caption: "The demo rollout returns to its prior revision and verifies readiness.",
            transcript: ["$ kubectl -n staging rollout undo deployment/checkout","$ kubectl -n staging rollout status deployment/checkout --timeout=5m","# Re-run the prior smoke check"] },
        ],
      },
      {
        short: "Recap", title: "Complete the loop with a decision and evidence",
        body: [
          "The deployment record provides context and service telemetry shows whether the change behaved as expected.",
          "Route the result, record any rollback or follow-up, and reuse the evidence when improving the next pipeline.",
        ],
        takeaway: "Close each release with a measurable outcome and a named owner.",
        beats: [
          { label: "Record", kind: "file", node: "Release audit event", state: "ready", status: "linked",
            caption: "The release event identifies the change, run, artifact, and deployment.",
            transcript: ["# Example release event","approved digest and deployment time"] },
          { label: "Observe", kind: "monitor", node: "Runtime evidence", state: "running", status: "evaluating",
            caption: "The team compares service metrics and verification outcomes around the event.",
            transcript: ["# Example comparison","smoke passed","recovery check recorded"] },
          { label: "Respond", kind: "gateway", node: "Operational action", state: "passed", status: "closed",
            caption: "The owner records a continued rollout, rollback, or follow-up.",
            transcript: ["# Example decision: continue","follow-up: review slow test"] },
        ],
      },
    ],
  }),

  "pipeline-operations": walkthrough({
    subtitle: "Run reliable pipelines at scale and make policy, costs, and failure response reviewable.",
    minutes: 17, level: "Intermediate",
    steps: [
      {
        short: "Overview", title: "Operate CI as a service",
        body: [
          "Growing demand makes CI queues, flaky runners, and control gaps visible. Treat the pipeline platform like a production service with owners and measurable reliability.",
          "Observe queue and job behavior, set a cost and isolation policy, and record what changed when an operating incident occurs.",
        ],
        takeaway: "Give the pipeline a service owner and measurable reliability goals.",
        beats: [
          { label: "Baseline", kind: "monitor", node: "CI operating health", state: "ready", status: "measured",
            caption: "The team records queue, runtime, stability, and spend by workload.",
            transcript: ["# Example baseline","median queue 12 s","p95 queue 75 s"] },
          { label: "Govern", kind: "gateway", node: "Operating policy", state: "running", status: "configured",
            caption: "Reviewed policy controls runner trust, retention, and limits.",
            transcript: ["# Example policy","isolated runner group for trusted deployment"] },
          { label: "Review", kind: "file", node: "Ownership record", state: "passed", status: "assigned",
            caption: "The owner keeps dashboards, runbooks, and review evidence current.",
            transcript: ["# Example record","owner: delivery platform","incident playbook: documented"] },
        ],
      },
      {
        short: "Self-hosted runner scaling", title: "Add capacity within a defined trust boundary",
        body: [
          "Autoscaling adds or removes runners as demand changes. Persistent reuse can leave state behind, and scaling requires isolation, capacity limits, and network controls.",
          "Use a runner scale set or managed provisioning with a scoped runner group. Verify queue relief and cleanup with representative jobs.",
        ],
        takeaway: "Scale eligible workload access and capacity together.",
        beats: [
          { label: "Queue", kind: "monitor", node: "Pending jobs", state: "ready", status: "demand visible",
            caption: "Matching jobs wait until a suitable runner has capacity.",
            transcript: ["# Example: Linux job queued for group ci-linux"] },
          { label: "Provision", kind: "worker", node: "Runner scale set", state: "running", status: "scaling",
            caption: "A configured controller creates eligible runners as demand rises.",
            transcript: ["# Example: Actions Runner Controller scale set","max runners set from budget and capacity"] },
          { label: "Reclaim", kind: "gateway", node: "Ephemeral cleanup", state: "passed", status: "reclaimed",
            caption: "Job completion releases temporary runner resources under the configured policy.",
            transcript: ["# Example: ephemeral runner removed after its assigned job"] },
        ],
      },
      {
        short: "Cost control", title: "Reduce unnecessary work before shrinking coverage",
        body: [
          "Billing may reflect runner minutes, provisioned infrastructure, or artifact retention. An optimization is useful when it reduces spend while preserving trust in the result.",
          "Measure spend by workload, cancel obsolete runs carefully, and set appropriate artifact retention and runner sizes. Validate required checks still report.",
        ],
        takeaway: "Decide which work can be skipped using evidence and branch policy.",
        beats: [
          { label: "Attribute", kind: "monitor", node: "Cost breakdown", state: "ready", status: "measured",
            caption: "The team separates compute and storage costs and identifies contributors.",
            transcript: ["# Example breakdown","slow test matrix","large retained report files"] },
          { label: "Limit", kind: "worker", node: "Retention and work", state: "running", status: "tuning",
            caption: "The workflow sets a shorter retention period for diagnostic outputs.",
            transcript: ["# upload-artifact step inputs excerpt","name: test-report","path: reports/","retention-days: 7"] },
          { label: "Confirm", kind: "gateway", node: "Coverage parity", state: "passed", status: "optimized",
            caption: "The team verifies required checks while confirming the planned cost reduction.",
            transcript: ["# Illustrative result","required coverage retained","diagnostic storage reduced"] },
        ],
      },
      {
        short: "Audit and compliance", title: "Preserve evidence for authorized changes",
        body: [
          "An audit needs to reconstruct who approved a change, what was tested, and which artifact was deployed under which policy.",
          "Record events in a restricted log with consistent identifiers and retention. Protect sensitive data while making evidence retrievable by authorized reviewers.",
        ],
        takeaway: "Make every production change traceable to a reviewed decision and tested artifact.",
        beats: [
          { label: "Capture", kind: "file", node: "Release evidence", state: "ready", status: "identified",
            caption: "The release record names the revision, digest, pipeline, and environment.",
            transcript: ["# Example audit fields","revision","artifact reference","environment","run ID"] },
          { label: "Approve", kind: "gateway", node: "Approval record", state: "running", status: "reviewed",
            caption: "The release approval records the authorized actor, timestamp, and policy result.",
            transcript: ["# Example fields","change ticket","reviewer role","decision time"] },
          { label: "Retain", kind: "storage", node: "Restricted audit log", state: "passed", status: "retained",
            caption: "Evidence is retained and searchable under the team’s access policy.",
            transcript: ["# Example verification","access restricted","approved retention policy applied"] },
        ],
      },
      {
        short: "Reusable templates", title: "Standardize controls while versioning their changes",
        body: [
          "Copying the same release rule into many repositories leads to inconsistent fixes and policy drift. A template centralizes a controlled set of steps.",
          "Define supported inputs and results, version the template, and test upgrades in a pilot repo. Give teams a clear process for adopting a reviewed revision.",
        ],
        takeaway: "Keep templates versioned and validate the caller’s expected contract.",
        beats: [
          { label: "Publish", kind: "file", node: "Template revision", state: "ready", status: "versioned",
            caption: "Platform maintainers publish a reviewed workflow with documented inputs.",
            transcript: ["# Central GitHub reusable workflow excerpt","on:","  workflow_call:"] },
          { label: "Adopt", kind: "worker", node: "Pilot caller", state: "running", status: "validating",
            caption: "A caller selects a version and tests its permissions, inputs, and outputs.",
            transcript: ["# Job excerpt in the calling repo","uses: your-org/ci-templates/.github/workflows/verify.yml@v1"] },
          { label: "Roll out", kind: "gateway", node: "Template adoption", state: "passed", status: "qualified",
            caption: "Teams adopt the tested revision after reviewing the updated policy.",
            transcript: ["# Example rollout","pilot passed","adopt selected release ref"] },
        ],
      },
      {
        short: "Troubleshooting failures", title: "Start from the first useful failing signal",
        body: [
          "A green build that fails in deployment may be a credentials or environment problem. Separate queue, runner startup, build, and release symptoms before making changes.",
          "Read the first failing job and compare inputs with the last passing run. Reproduce a scoped command or configuration check, then confirm the corrective change.",
        ],
        takeaway: "Identify the failing boundary before retrying or changing shared infrastructure.",
        beats: [
          { label: "Inspect", kind: "monitor", node: "Failed run", state: "failed", status: "isolated",
            caption: "The job logs expose the failure closest to its cause.",
            transcript: ["$ gh run view --log-failed","# Choose the failed run in your test repository"] },
          { label: "Reproduce", kind: "worker", node: "Scoped check", state: "running", status: "diagnosing",
            caption: "The maintainer repeats the failing check under comparable inputs or validates its configuration.",
            transcript: ["$ git diff --name-only origin/main...HEAD","# Compare dependency and runner configuration changes"] },
          { label: "Verify", kind: "gateway", node: "Correction evidence", state: "passed", status: "recovered",
            caption: "A new run proves the fix and supplies an incident note for the owner.",
            transcript: ["# Example: eligible runner restored","failed job now completed"] },
        ],
      },
      {
        short: "Recap", title: "Build an operating practice around delivery",
        body: [
          "Healthy pipeline operations combine measured performance with clear access, change, and recovery policies.",
          "Use the capstone to practice these rules on one end-to-end example. Follow the evidence through both the release and its rollback.",
        ],
        takeaway: "Treat ownership, incident response, and auditability as release requirements.",
        beats: [
          { label: "Measure", kind: "monitor", node: "CI health signals", state: "ready", status: "visible",
            caption: "Queue, runtime, and failures are reported for the team’s pipeline.",
            transcript: ["# Example dashboard","queue time","failed job rate","runner spend"] },
          { label: "Control", kind: "gateway", node: "Operating guardrails", state: "running", status: "enforced",
            caption: "Scoped identity, approvals, retention, and templates make changes reviewable.",
            transcript: ["# Example policy checked","runner scope and release authority approved"] },
          { label: "Improve", kind: "file", node: "Incident learnings", state: "passed", status: "actionable",
            caption: "The team turns the observed issue and recovery into a specific follow-up.",
            transcript: ["# Example follow-up","add a capacity alert and review after the next release"] },
        ],
      },
    ],
  }),

  "capstone": capstone({
    subtitle: "Follow a checkout service release from commit through verification, approval, production, and a controlled rollback.",
    minutes: 18, level: "Intermediate",
    steps: [
      {
        short: "Overview", title: "Define the release and its recovery evidence",
        body: [
          "The checkout team is releasing a small cart change. The rollout must demonstrate traceability through source, test, scan, environment approval, and runtime verification.",
          "Define the passing evidence and the abort policy before starting. Record the real candidate digest in a live exercise and identify the prior known-good release.",
        ],
        takeaway: "Agree on the acceptable rollout and rollback signals before shipping.",
        beats: [
          { label: "Select", kind: "file", node: "Reviewed commit", state: "ready", status: "scoped",
            caption: "The team selects the reviewed checkout change and records the revision.",
            transcript: ["$ git rev-parse HEAD","# Record your local commit identifier"] },
          { label: "Plan", kind: "gateway", node: "Release policy", state: "running", status: "reviewing",
            caption: "The release document defines approval, smoke checks, and an error threshold.",
            transcript: ["# Illustrative release policy","approve after staging smoke passes","abort above 1% errors for 5 min"] },
          { label: "Prepare", kind: "pkg", node: "Recovery candidate", state: "passed", status: "ready",
            caption: "The prior known-good image and rollback procedure are recorded before rollout.",
            transcript: ["# Example recovery record","previous version: 1.2.0","expected smoke: checkout survives refresh"] },
        ],
      },
      {
        short: "End-to-end pipeline", title: "Release checkout, detect a regression, and recover",
        body: [
          "Run the reviewed commit through build, tests, and defensive image scanning. Publish its qualified image, verify staging, and wait for approval before production.",
          "Observe the production candidate against its abort policy. When a sustained error signal breaches the threshold, restore the previous revision and verify real behavior again.",
        ],
        takeaway: "The release is complete only when its production outcome and any recovery are verified.",
        beats: [
          { label: "Commit and build", kind: "worker", node: "Build job", state: "running", status: "building",
            caption: "The commit starts a repeatable build using the reviewed dependency lock.",
            transcript: ["$ git rev-parse HEAD","$ npm ci","$ npm run build"] },
          { label: "Test and scan", kind: "firewall", node: "Scan gate", state: "passed", status: "qualified",
            caption: "Tests and image-policy checks qualify the candidate built in this run.",
            transcript: ["$ npm test","$ docker build -t checkout:ci .","$ trivy image --scanners vuln --severity HIGH,CRITICAL --exit-code 1 checkout:ci","# Example: required tests and scan policy passed"] },
          { label: "Image and staging", kind: "server", node: "Staging", state: "passed", status: "staged",
            caption: "The registry supplies the recorded image to staging where smoke checks qualify it.",
            transcript: ["$ docker tag checkout:ci \"$IMAGE_TAG\"","$ docker push \"$IMAGE_TAG\"","$ docker buildx imagetools inspect \"$IMAGE_TAG\"","# Staging runs the recorded digest","$ curl --fail --max-time 5 \"$STAGING_SMOKE_URL\"","# Example: staging smoke passed"] },
          { label: "Approve and release", kind: "server", node: "Production", state: "passed", status: "deployed",
            caption: "Explicit approval sends the same tested image into a production rollout.",
            transcript: ["# Example approval: rollout owner verified staging","# IMAGE_DIGEST is the full image reference","$ kubectl -n checkout set image deploy/checkout checkout=\"$IMAGE_DIGEST\"","$ kubectl -n checkout rollout status deploy/checkout --timeout=5m"] },
          { label: "Monitor and restore", kind: "server", node: "Rollback", state: "passed", status: "recovered",
            caption: "A sustained error breach restores the previous revision and verifies service recovery.",
            transcript: ["! Illustrative breach: checkout errors 1.6% for 5 min","$ kubectl -n checkout rollout undo deployment/checkout","$ kubectl -n checkout rollout status deployment/checkout --timeout=5m","$ curl --fail --max-time 5 \"$PRODUCTION_SMOKE_URL\"","# Use an owned lab environment for this scenario"] },
        ],
      },
      {
        short: "Recap", title: "Keep an audit trail of both outcomes",
        body: [
          "The pipeline checked the original revision, qualified its exact output, and recorded an approved release. Monitoring then exposed a regression that only appeared after rollout.",
          "The verified rollback demonstrates why a known-good target, written policy, and health checks belong in one release plan. Retain the evidence to improve the next change.",
        ],
        takeaway: "Trace not just the rollout, but the decision and evidence that restored healthy service.",
        beats: [
          { label: "Reconstruct", kind: "file", node: "Release evidence", state: "ready", status: "linked",
            caption: "The record joins the source revision, checks, artifact, and approval.",
            transcript: ["# Example audit record","revision","results","artifact digest","approval"] },
          { label: "Explain", kind: "monitor", node: "Deployment outcome", state: "running", status: "analyzed",
            caption: "Monitoring shows when the candidate failed and why the rollback fired.",
            transcript: ["# Illustrative incident timeline","error threshold exceeded","rollback started"] },
          { label: "Verify", kind: "gateway", node: "Recovery verified", state: "passed", status: "closed",
            caption: "The service is healthy after rollback and the follow-up is documented.",
            transcript: ["# Example: previous release active","smoke passed","add regression test to CI"] },
        ],
      },
    ],
  }),
};

import { e, lesson, n } from './_kit.js';
import { story } from './_story.js';
import { DELIVERY_COMMANDS as commands } from './_delivery-guides.js';

const cart = 'curl -fsS https://checkout.example/cart';
const health = 'curl -fsS https://checkout.example/healthz';
const stagingHealth = 'curl -fsS https://staging.checkout.example/healthz';
const branch = 'git switch -c fix/cart-refresh';
const commit = 'git commit -m "Keep cart after refresh"';
const stageAndCommit = `git add src/cart.js test/cart-refresh.test.js && ${commit}`;
const push = 'git push origin fix/cart-refresh';
const tag = 'git tag -a v1.4.1 "$REVIEWED_COMMIT" -m "Checkout 1.4.1"';
const publish = 'git push origin v1.4.1';
const copy = 'scp checkout-1.4.1.zip deploy@checkout.example:/tmp/';
const remote = 'ssh deploy@checkout.example';
const restart = 'sudo systemctl restart checkout';
const failed = 'systemctl --failed';
const digest = 'digest: sha256:aaaa…1111 (example)';
const deliveryStory = (spec) => story({ commands, transcriptContext: 'Example: checkout 1.4.1', ...spec });

const nodes = {
  customer: n('client', 'Customer', -250, -125, undefined, { s: 2.65 }),
  ticket: n('file', 'Bug report', 0, -105),
  developer: n('user', 'Developer', 236, -105),
  build: n('worker', 'Build', 236, 105),
  test: n('pkg', 'Test and package', 0, 105),
  prod: n('server', 'Production', -236, 105),

  plan: n('file', 'Plan', -236, -109),
  design: n('file', 'Design', 0, -109),
  develop: n('worker', 'Develop', 236, -109),
  validate: n('worker', 'Test', 236, 109),
  release: n('pkg', 'Release', 0, 109),
  operate: n('monitor', 'Operate', -236, 109),

  package: n('pkg', 'Build output', -236, -109),
  devEnv: n('server', 'Development', 0, -109),
  testEnv: n('server', 'Test', 236, -109),
  staging: n('server', 'Staging', 236, 109),
  live: n('server', 'Production', 0, 109),
  rebuilt: n('worker', 'Local rebuild', -236, 109),

  zip: n('pkg', 'Local ZIP', -228, -105),
  transfer: n('shell', 'SCP and SSH', 0, -105),
  manual: n('server', 'Manual restart', 228, -105),
  pipelineChecks: n('worker', 'Pipeline tests', -228, 105),
  releaseApproval: n('gateway', 'Approve package', 0, 105),
  productionSmoke: n('server', 'Deploy and verify', 228, 105),

  devTeam: n('user', 'Development', -236, -105),
  pr: n('file', 'Pull request', 0, -105),
  earlyChecks: n('worker', 'Early checks', 236, -105),
  opsTeam: n('user', 'Operations', -236, 105),
  observe: n('monitor', 'Shared alerts', 0, 105),
  releaseCheck: n('gateway', 'Release gate', 236, 105),
};

const cycle = ['customer', 'ticket', 'developer', 'build', 'test', 'prod'];
const deliveryLinks = [
  e('customer', 'ticket', 'report'), e('ticket', 'developer', 'assigns'),
  e('developer', 'build', 'commit'), e('build', 'test', 'candidate'),
  e('test', 'prod', 'deploys'),
];
const verifyLink = e('prod', 'customer', 'verify');
const intro = deliveryStory({
  short: 'Overview', tag: 'problem', title: 'From a bug report to working software',
  body: [
    'A customer refreshes checkout and finds an empty cart. A developer copies a fix straight to the server. Checkout stops responding, and the team cannot tell which version is running.',
    'Record the report, commit a fix, build it and test it. Save the passing build as an <b>artifact</b>, a versioned package ready to deploy. Install checkout 1.4.1 and ask the customer to repeat the refresh.',
  ],
  note: ['key', 'A release is traceable when the running package links back to the change and its test results.'],
  changes: [['-', 'Removed an untracked server copy'], ['+', 'Added a regression test and a versioned artifact'], ['~', 'Customer confirms that checkout 1.4.1 keeps the cart']],
  event: 'Checkout incident', command: health, links: deliveryLinks,
  frames: [
    { label: 'Error', caption: 'A hand copy breaks checkout. The running version is unknown.', show: ['developer', 'prod'], path: ['developer', 'prod'],
      extraEdges: [e('developer', 'prod', 'hand copy', { style: 'dead' })], state: 'down', role: 'Unknown build', status: 'HTTP 503', time: 'Example · 2 h', output: ['! curl: (22) The requested URL returned error: 503'] },
    { label: 'Ticket', caption: 'The customer records how to reproduce the empty cart.', show: cycle.slice(0, 2), path: ['customer', 'ticket'], role: 'Refresh empties cart',
      status: 'Reproduced', time: 'Example · 5 min', event: 'Customer report', output: ['# Ticket: add item → reload → cart empties'] },
    { label: 'Commit', caption: 'The developer records the cart fix and its test in Git.', show: cycle.slice(0, 3), path: ['ticket', 'developer'], role: 'Reviewed revision',
      status: 'Recorded', time: 'Example · 20 min', event: 'Reviewed change', command: commit, output: ['# Commit records the staged fix and test'] },
    { label: 'Build', caption: 'The build packages the reviewed checkout revision.', show: cycle.slice(0, 4), path: ['developer', 'build'], role: 'Packaging checkout',
      state: 'hot', status: 'Building', time: 'Example · 45 s', event: 'Build queued', command: 'npm run build', output: ['build: checkout bundle created'] },
    { label: 'Test', caption: 'The refresh test passes. The team saves the release package.', show: cycle.slice(0, 5), path: ['build', 'test'], role: 'checkout 1.4.1',
      status: 'Test passed', time: 'Example · 18 s', event: 'Build ready', command: 'npm test', output: ['PASS cart survives refresh', 'artifact: checkout-1.4.1.zip'] },
    { label: 'Deploy', caption: 'Production installs checkout 1.4.1 and reports healthy.', show: cycle, path: ['test', 'prod'], role: 'Running 1.4.1',
      status: 'Service healthy', time: 'Example · 30 s', event: 'Release approved', command: health, output: ['{"status":"ok","version":"1.4.1"}'] },
    { label: 'Verify', caption: 'The customer refreshes again and finds the item still in the cart.', show: cycle, path: ['prod', 'customer'], extraEdges: [verifyLink], role: 'Cart preserved',
      status: 'Customer verified', time: 'Example · 1 min', event: 'Customer retest', command: cart, output: ['# Browser check: the item remains after refresh'] },
  ],
});

const phaseIds = ['plan', 'design', 'develop', 'validate', 'release', 'operate'];
const sdlc = deliveryStory({
  short: 'SDLC and release flow', tag: 'technique', title: 'Six phases, one loop',
  body: [
    'The <b>software development life cycle</b> (SDLC) is how an idea becomes software and improves after release. The first cart fix failed review after release because the team had never agreed on what counts as fixed.',
    'Plan the result, design the change, develop it, test it, release and deploy it, then operate and monitor it. Support and monitoring feed the next plan. Checkout 1.4.1 is one trip around that loop.',
  ],
  note: ['key', 'The acceptance criterion is observable: add an item, refresh checkout, and see the same item and quantity.'],
  changes: [['-', 'Removed the guess about what fixed means'], ['+', 'Added the refresh acceptance test and an annotated release tag'], ['~', 'Operational feedback becomes input to the next plan']],
  event: 'Cart acceptance check', command: 'npm test',
  links: [
    e('plan', 'design', 'criteria'), e('design', 'develop', 'spec'),
    e('develop', 'validate', 'review'), e('validate', 'release', 'passing'),
    e('release', 'operate', 'deploy'), e('operate', 'plan', 'feedback'),
  ],
  frames: [
    { label: 'Error', caption: 'The released cart still empties. The team had no acceptance test.', show: ['develop', 'release', 'operate'], focus: 'operate', path: ['release', 'operate'],
      state: 'down', role: 'Rejected release', status: 'Cart lost', time: 'Example · 2 h', output: ['! FAIL cart retains item on reload'] },
    { label: 'Plan', caption: 'The team agrees what the cart must retain after refresh.', show: ['plan'], focus: 'plan', role: 'Acceptance criteria', status: 'Result agreed',
      time: 'Example · 5 min', event: 'Support feedback', output: ['# Acceptance: same item and quantity after reload'] },
    { label: 'Design', caption: 'The team designs persistence and creates a branch for the work.', show: phaseIds.slice(0, 2), path: ['plan', 'design'], role: 'Persist cart',
      status: 'Design agreed', time: 'Example · 10 min', command: branch, output: ["Switched to a new branch 'fix/cart-refresh'"] },
    { label: 'Develop', caption: 'The developer stages the fix and records it as a commit.', show: phaseIds.slice(0, 3), path: ['design', 'develop'], role: 'Fix plus test',
      status: 'Commit created', time: 'Example · 20 min', command: stageAndCommit, output: ['2 files changed'] },
    { label: 'Test', caption: 'The branch is pushed. Required tests confirm the cart survives.', show: phaseIds.slice(0, 4), path: ['develop', 'validate'], role: 'Acceptance passed',
      status: 'Ready for review', time: 'Example · 40 s', event: 'Branch updated', command: push, output: ['# Required CI test: cart survives refresh'] },
    { label: 'Release', caption: 'The approved revision is annotated as v1.4.1 and marked for deployment.', show: phaseIds.slice(0, 5), path: ['validate', 'release'], role: 'Tagged v1.4.1',
      status: 'Approved release', time: 'Example · 2 min', event: 'Reviewed revision', command: tag, output: ['# Tag points to the reviewed commit'] },
    { label: 'Operate', caption: 'Support checks 1.4.1 and sends new observations back to Plan.', show: phaseIds, path: ['operate', 'plan'], role: 'Next iteration',
      status: 'Feedback recorded', time: 'Example · 10 min', event: 'Post-release review', command: health, output: ['{"status":"ok","version":"1.4.1"}', '# Support confirms the cart survives refresh'] },
  ],
});

const environments = ['package', 'devEnv', 'testEnv', 'staging', 'live'];
const promote = deliveryStory({
  short: 'Environments', tag: 'technique', title: 'Dev, test, staging, production',
  body: [
    'An <b>environment</b> is where a copy of the app runs with its own settings, data and access. A local rebuild of the cart fix goes straight to production, where a missing setting takes checkout down.',
    'Build once and promote the same artifact through development, test, staging and production. Compare its <b>digest</b>, a content fingerprint, at each handoff. Staging mirrors production with separate data and credentials. A <b>smoke test</b> quickly checks that the service responds.',
  ],
  note: ['key', 'Replace the configuration when promoting a release. Keep the tested bytes and their full digest.'],
  changes: [['-', 'Removed a direct production rebuild'], ['+', 'Added validation across four isolated environments'], ['~', 'Each promotion preserves the tested digest']],
  event: 'Unchecked update', command: health,
  links: [
    e('package', 'devEnv', 'same bytes'), e('devEnv', 'testEnv', 'promote'),
    e('testEnv', 'staging', 'promote'), e('staging', 'live', 'approve'),
  ],
  frames: [
    { label: 'Error', caption: 'An unchecked local rebuild reaches production. Checkout returns 503.', show: ['rebuilt', 'live'], path: ['rebuilt', 'live'],
      extraEdges: [e('rebuilt', 'live', 'bypass', { style: 'dead' })], state: 'down', role: 'Missing config', status: 'Production down', time: 'Example · 30 s',
      output: ['! curl: (22) The requested URL returned error: 503'] },
    { label: 'Package', caption: 'Build checkout 1.4.1 once and record its digest.', show: ['package'], focus: 'package', role: 'One build',
      status: 'Package recorded', time: 'Example · 44 s', event: 'Reviewed revision', command: 'npm run build', output: ['checkout-1.4.1.zip', digest] },
    { label: 'Dev', caption: 'Developers run the package with local settings and scratch data.', show: environments.slice(0, 2), path: ['package', 'devEnv'], role: 'Local settings',
      status: 'Dev verified', time: 'Example · 30 s', event: 'Package ready', output: ['dev: scratch data; ' + digest] },
    { label: 'Test', caption: 'The same package runs the cart test against seeded data.', show: environments.slice(0, 3), path: ['devEnv', 'testEnv'], role: 'Seeded data',
      status: 'Regression passed', time: 'Example · 18 s', event: 'Dev verified', command: 'npm test', output: ['test: PASS cart refresh; ' + digest] },
    { label: 'Staging', caption: 'Staging mirrors production with separate credentials and safe data.', show: environments.slice(0, 4), path: ['testEnv', 'staging'], role: 'Prod-like settings',
      status: 'Staging healthy', time: 'Example · 35 s', event: 'Tests passed', command: stagingHealth, output: ['staging: healthy; ' + digest] },
    { label: 'Prod', caption: 'Approval promotes the same digest with production-only access.', show: environments, path: ['staging', 'live'], role: 'Restricted access',
      status: '1.4.1 verified', time: 'Example · 30 s', event: 'Staging verified', command: health, output: ['prod: healthy; ' + digest] },
  ],
});

const manualLane = ['zip', 'transfer', 'manual'];
const automaticLane = ['pipelineChecks', 'releaseApproval', 'productionSmoke'];
const startedRelease = [...manualLane, 'pipelineChecks'];
const compare = deliveryStory({
  short: 'Manual vs automated releases', tag: 'tradeoff', title: 'Same release, two ways',
  body: [
    'The manual lane makes a ZIP, copies it with SCP, opens an SSH shell and restarts the service. The cart fix is in the ZIP, but the forgotten runtime setting brings checkout down. In this example, two hours pass and there is no release record.',
    'A <b>pipeline</b> is a repeatable series of automated jobs. A push starts checks, and a failure stops the release. After the tests pass, automation packages the revision and runs a <b>smoke test</b>, a quick check that the deployed service responds.',
  ],
  note: ['key', 'Keep human approval at the production handoff when someone needs to weigh release risk. The pipeline still runs and records the checks.'],
  changes: [['-', 'Removed direct production file copies'], ['+', 'Added a test gate and production smoke check'], ['~', 'Example release time falls from two hours to four minutes']],
  event: 'Manual release', command: restart,
  links: [
    e('zip', 'transfer', 'upload'), e('transfer', 'manual', 'restart', { style: 'dead' }),
    e('pipelineChecks', 'releaseApproval', 'pass only'),
    e('releaseApproval', 'productionSmoke', 'deploy'),
  ],
  frames: [
    { label: 'Error', caption: 'The hand-carried release forgets a setting. Checkout fails to restart.', show: manualLane, path: ['transfer', 'manual'],
      state: 'down', role: 'Config missing', status: 'Service failed', time: 'Example · 2 h', output: ['! Job for checkout.service failed.'] },
    { label: 'Copy', caption: 'Rewind the manual lane: SCP copies the ZIP and records no release.', show: startedRelease, path: ['zip', 'transfer'],
      role: 'ZIP uploaded', states: { manual: 'down', pipelineChecks: 'dim' }, status: 'No release record', time: 'Example · 3 min',
      command: copy, output: ['checkout-1.4.1.zip  100%'] },
    { label: 'Shell', caption: 'SSH opens a remote shell. The operator still has to supply the settings.', show: startedRelease, focus: 'transfer',
      role: 'Remote shell open', states: { manual: 'down', pipelineChecks: 'dim' }, status: 'Config still missing', time: 'Example · 2 h',
      command: remote, output: ['# Example session: remote shell opened'] },
    { label: 'Push', caption: 'In the lower lane a Git push starts the recorded pipeline.', show: startedRelease, focus: 'pipelineChecks',
      state: 'hot', role: 'Started by push', states: { manual: 'down' }, status: 'Checks queued', time: 'Example · 12 s',
      event: 'Branch updated', command: push, output: ['# CI records which revision triggered the run'] },
    { label: 'Block', caption: 'The cart test fails. Packaging and deployment stay blocked.', show: startedRelease, focus: 'pipelineChecks',
      state: 'down', role: 'Release blocked', states: { manual: 'down' }, status: 'No deploy', time: 'Example · 18 s',
      event: 'Required test', command: 'npm test', output: ['! FAIL cart refresh: expected 1 item, got 0'] },
    { label: 'Approve', caption: 'The corrected revision passes. A reviewer approves its recorded package for production.', show: [...startedRelease, 'releaseApproval'], path: ['pipelineChecks', 'releaseApproval'],
      role: 'Reviewer approved', states: { manual: 'down' }, status: 'Ready to promote', time: 'Example · 2 min',
      event: 'Corrected revision', output: ['PASS cart survives refresh', '# Reviewer approved checkout-1.4.1.zip'] },
    { label: 'Smoke', caption: 'Production installs the approved package and the smoke check passes.', show: [...manualLane, ...automaticLane], path: ['releaseApproval', 'productionSmoke'],
      role: 'Smoke passed', states: { manual: 'down' }, status: 'Release logged', time: 'Example · 4 min total',
      event: 'Production approved', command: health, output: ['{"status":"ok","version":"1.4.1"}', '# Deployment record: 1.4.1'] },
  ],
});

const earlyReview = ['devTeam', 'opsTeam', 'pr', 'earlyChecks'];
const shared = [...earlyReview, 'releaseCheck', 'observe'];
const shift = deliveryStory({
  short: 'DevOps and shift-left', tag: 'technique', title: 'Find problems earlier, own them together',
  body: [
    'Checkout’s cart bug reaches production because testing and security checks came at the end. <b>DevOps</b> means development and operations share responsibility for how changes are delivered and how the app behaves after release.',
    '<b>Shift-left</b> means running checks earlier, while the change is easy to fix. Run lint, unit tests, secret scanning and dependency scanning on commits or pull requests. Keep shared monitoring after release to catch issues early checks miss.',
  ],
  note: ['tip', 'The example costs are teaching values. Actual repair time depends on the bug, release process and customer impact.'],
  changes: [['-', 'Removed the late-only testing handoff'], ['+', 'Added commit and pull-request checks'], ['~', 'Development and operations share the release gate and alerts']],
  event: 'Production report', command: 'npm test',
  links: [
    e('devTeam', 'pr', 'submits'), e('pr', 'earlyChecks', 'run checks'),
    e('earlyChecks', 'releaseCheck', 'test gate'), e('releaseCheck', 'observe', 'telemetry'),
    e('observe', 'opsTeam', 'alerts'), e('opsTeam', 'devTeam', 'feedback'),
  ],
  frames: [
    { label: 'Error', caption: 'Checkout is already live when the refresh test finally fails.', show: ['releaseCheck', 'observe'], path: ['releaseCheck', 'observe'],
      state: 'down', role: 'Customer impact', status: 'Late discovery', time: 'Example · 2 h repair',
      output: ['! FAIL cart refresh: expected 1 item, got 0', '# Example repair cost in production: 2 h'] },
    { label: 'Own', caption: 'Development and operations agree to use one release gate and one alert channel.', show: ['devTeam', 'opsTeam', 'observe', 'releaseCheck'], path: ['opsTeam', 'devTeam'],
      role: 'Shared owners', status: 'Owners assigned', time: 'Example · 10 min',
      event: 'Incident review', output: ['# Both teams own the pipeline and production alerts'] },
    { label: 'Lint', caption: 'Lint runs on the change while the developer can fix it locally.', show: earlyReview, path: ['devTeam', 'pr', 'earlyChecks'],
      role: 'Local check', status: 'Lint passed', time: 'Example · 5 min repair',
      event: 'Commit checks', command: 'npm run lint', output: ['# Example repair cost before review: 5 min'] },
    { label: 'Unit test', caption: 'A required test verifies the cart fix before the pull request merges.', show: earlyReview, path: ['pr', 'earlyChecks'],
      role: 'Refresh tested', status: 'Unit tests passed', time: 'Example · 20 min repair',
      event: 'Pull request checks', command: 'npm test', output: ['PASS cart survives refresh', '# Example repair cost during review: 20 min'] },
    { label: 'Scan', caption: 'The pull request checks for exposed secrets and vulnerable packages.', show: earlyReview, path: ['pr', 'earlyChecks'],
      role: 'Secrets and deps', status: 'Policy passed', time: 'Example · 30 s',
      event: 'Security checks', command: 'npm audit --audit-level=high', output: ['# The separate secret scan found no committed credentials', 'found 0 vulnerabilities'] },
    { label: 'Gate', caption: 'The same release gate checks the staged service before approval.', show: shared, path: ['earlyChecks', 'releaseCheck'],
      role: 'Staging verified', status: 'Release eligible', time: 'Example · 45 min repair',
      event: 'Staging smoke check', command: stagingHealth, output: ['# Example repair cost in staging: 45 min'] },
    { label: 'Monitor', caption: 'Both teams watch 1.4.1 and bring future regressions into the next change.', show: shared, path: ['releaseCheck', 'observe', 'opsTeam', 'devTeam'],
      role: 'Feedback received', status: 'Shared monitoring', time: 'Example · 10 min window',
      event: 'Checkout 1.4.1 live', command: health, output: ['{"status":"ok","version":"1.4.1"}', '# Teams review cart failures and checkout response errors'] },
  ],
});

const recap = deliveryStory({
  short: 'Recap', tag: 'recap', title: 'Close the loop on checkout 1.4.1',
  body: [
    'A failed restart made the original hand copy hard to trace. The checkout team rebuilt the release around a bug report, an acceptance test and a package linked to a reviewed revision.',
    'One artifact moved through separate environments. The pipeline checked the change and the teams watched production together. The next section, <b>Git for CI/CD</b>, shows how a branch and review start that workflow.',
  ],
  note: ['key', 'The release is complete when the customer can verify the fix and the team can identify exactly what is running.'],
  changes: [['-', 'Removed a release with no source record'], ['+', 'Added a traceable path from ticket to production'], ['~', 'Customer verification closes the loop and informs the next plan']],
  event: 'Checkout release review', command: failed, links: deliveryLinks,
  frames: [
    { label: 'Error', caption: 'The old hand copy leaves the checkout service failed and its version unknown.', show: ['developer', 'prod'], path: ['developer', 'prod'],
      extraEdges: [e('developer', 'prod', 'hand copy', { style: 'dead' })], state: 'down', role: 'No release record', status: 'Restart failed',
      time: 'Example · 2 h', output: ['! checkout.service loaded failed failed Checkout'] },
    { label: 'Trace', caption: 'Start with a bug report and a revision that names the fix.', show: cycle.slice(0, 3), path: ['customer', 'ticket', 'developer'],
      role: 'Fix recorded', status: 'Change linked', time: 'Example · 20 min', event: 'Overview', command: commit, output: ['# Checkout fix linked to its ticket'] },
    { label: 'Plan', caption: 'The life cycle turns the acceptance criterion into a passing automated test.', show: cycle.slice(0, 5), path: ['developer', 'build', 'test'],
      role: 'Cart test passes', status: 'Criterion met', time: 'Example · 18 s', event: 'SDLC', command: 'npm test', output: ['PASS cart survives refresh'] },
    { label: 'Promote', caption: 'The approved environments receive the same build output by digest.', show: cycle, path: ['test', 'prod'],
      role: 'Same full digest', status: 'Package preserved', time: 'Example · 4 min', event: 'Environments', command: stagingHealth,
      output: [digest, '# Staging verified the same package'] },
    { label: 'Automate', caption: 'The release tag selects the recorded revision for the automated run.', show: cycle, path: ['developer', 'build', 'test'],
      role: 'Release recorded', status: 'Tagged release', time: 'Example · 12 s', event: 'Release automation', command: publish, output: ['# Release workflow selects tag v1.4.1'] },
    { label: 'Verify', caption: 'Early checks and shared monitoring restore confidence. Next, Git for CI/CD.', show: cycle, path: ['prod', 'customer'], extraEdges: [verifyLink],
      role: 'Cart verified', status: 'Checkout 1.4.1 healthy', time: 'Example · 1 min', event: 'DevOps feedback', command: health,
      output: ['{"status":"ok","version":"1.4.1"}', '# Customer confirms the cart survives refresh'] },
  ],
});

const nodeNotes = {
  customer: 'The shopper reproduces the missing cart and repeats the same refresh after the fix ships.',
  ticket: 'The report records the reproduction steps so the team can turn the failure into an acceptance test.',
  developer: 'The developer commits the cart change and regression test together so CI can find the exact revision.',
  build: 'The build job packages the reviewed revision so the result can be identified and handed to later jobs.',
  test: 'The regression test checks that items survive refresh before the workflow saves a release archive.',
  prod: 'Production serves the shopper and exposes health and version information for post-release checks.',
  plan: 'The team agrees that refreshing checkout must preserve both the item and its quantity.',
  design: 'The design identifies where cart state persists and how checkout reads it after refresh.',
  develop: 'Implementation changes the persistence behavior and adds a regression test in the same branch.',
  validate: 'Required checks apply the acceptance criterion to the exact checkout commit being considered for release.',
  release: 'An annotated tag ties the approved release back to the source revision that passed testing.',
  operate: 'Support and monitoring capture live outcomes and provide evidence for the next planning cycle.',
  package: 'The build produces one checkout archive with a recorded digest so each environment can verify the same bytes.',
  devEnv: 'Development is the first deployment environment where the team exercises the package with local configuration.',
  testEnv: 'The test environment runs repeatable checks against the packaged behavior and isolates test data.',
  staging: 'Staging exercises the verified package in a production-like environment before it is approved for live use.',
  live: 'Production uses its own restricted settings while keeping the binary that passed staging.',
  rebuilt: 'The hand-built package has untracked inputs, which makes it possible to release bytes that staging never tested.',
  zip: 'The local archive starts a manual release and can differ from the checkout build that CI recorded.',
  transfer: 'The operator copies the archive and opens an SSH session to enter the deployment commands.',
  manual: 'The manual restart can leave checkout unavailable, with a nonzero health check as the first clue.',
  pipelineChecks: 'The automated job tests the cart and blocks downstream deployment whenever a required test fails.',
  releaseApproval: 'The release waits here for a reviewer to approve the passing artifact and deployment window.',
  productionSmoke: 'The deploy job installs the approved package and checks the running service before it marks the release healthy.',
  devTeam: 'Developers add the regression test during review so checkout failures can surface before release.',
  pr: 'The pull request gives reviewers a shared record of the proposed code, tests, and check results.',
  earlyChecks: 'Lint, unit tests, and a scan give feedback before the change reaches the release gate.',
  opsTeam: 'Operations defines health and rollback expectations with developers and investigates shared alerts.',
  observe: 'Monitoring turns live checkout behavior into feedback the two teams can act on together.',
  releaseCheck: 'The gate evaluates required checks before the team promotes the checkout change.',
};

export default lesson({
  shapes: true,
  interactiveDiagram: true,
  nodeNotes,
  subtitle: 'Follow the checkout refresh bug from the first report to a verified release of checkout 1.4.1.',
  minutes: 16,
  nodes,
  steps: [intro, sdlc, promote, compare, shift, recap],
  learn: [intro, sdlc, promote, compare, shift, recap].map(({ title }, at) => ({ text: title, at })),
});

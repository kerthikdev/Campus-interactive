import { LEGEND, term } from './_kit.js';

const node = (kind, label, offset, depth = 40) => ({
  kind, label,
  x: (offset / 29.44 + depth / 17) / 2,
  y: (depth / 17 - offset / 29.44) / 2,
});

const nodes = {
  config: node('doc', 'ci.yml', 0),
  jobConfig: node('doc', 'ci.yml', -230),
  folder: node('folder', 'Workflows folder', 230),
  pr: node('requestEnvelope', 'Pull request', -230),
  push: node('branchFlag', 'Push event', -230),
  fork: node('forkHouse', 'Fork PR', -230),
  runner: node('desk', 'Hosted runner', 230),
  job: node('checkRobots', 'smoke job', 0),
  checkout: node('folder', 'Checkout', -230),
  test: node('checkRobots', 'README check', 230),
  report: node('reviewStamps', 'Check result', -230),
  gate: node('mergeGate', 'Merge rule', 0),
  main: node('historyRail', 'main', 230),
  vault: node('vault', 'Secret store', -230),
  forkVault: node('vault', 'Secret store', 0, 150),
  trusted: node('desk', 'Trusted job', 0),
  log: node('noticeBoard', 'Job log', 230),
  manifest: node('sheet', 'Dependencies', -230),
  alert: node('issueTicket', 'Security alert', 0),
  update: node('syncShelf', 'Update PR', 230),
  credential: node('authWallet', 'Exposed token', -230),
  rotate: node('authGate', 'Revoke and rotate', 230),
};

const link = (from, to, label) => ({ from, to, label, route: 'straight' });
const blocked = (from, to, label) => ({ ...link(from, to, label), style: 'off', heads: 'none' });
const carry = (from, to, label) => ({ id: from + '-' + to, from, to, label, look: 'photo', at: 130, dur: 1050 });
const badge = (text, tone = 'green') => ({ text, tone });

const checkoutStep = '      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2';
const workflow = [
  'name: CI',
  '"on":',
  '  push:',
  '    branches: [main]',
  '  pull_request:',
  '    branches: [main]',
  'permissions:',
  '  contents: read',
  'jobs:',
  '  smoke:',
  '    runs-on: ubuntu-latest',
  '    steps:',
  checkoutStep,
  '        with:',
  '          persist-credentials: false',
  '      - run: test -f README.md',
];

function beat(beatLabel, caption, show, context, state, lines, visual = {}) {
  return {
    beatLabel, caption, show, metrics: { context, state },
    illustrated: true, syncLayout: true, edges: [], items: [], badges: {}, states: {},
    panels: [term(lines, { title: 'GitHub Actions example · notes-app' })], ...visual,
  };
}

const rows = [
  ['Overview', 'GitHub Actions & Repo Security Basics overview', [
    'Ada adds a small CI workflow to notes-app. CI runs automated checks on changes.',
    'Follow the work from a repository event to a check result and a merge decision.',
  ], 'A workflow runs checks. A repository rule decides which results a merge requires.', [
    beat('An event starts a run', 'A pull request into main matches the workflow and starts a run.',
      ['pr', 'config', 'runner'], 'CI', 'Run queued', ['# Event: pull_request', '# Base branch: main', '# Workflow: CI'],
      { edges: [link('pr', 'config', 'Match event'), link('config', 'runner', 'Queue run')], items: [carry('pr', 'config', 'PR event')] }),
    beat('The job reports a result', 'The runner executes the smoke job. GitHub records its check result.',
      ['checkout', 'job', 'test'], 'smoke', 'Passed', ['$ test -f README.md', '# Example: exit 0, no output'],
      { edges: [link('checkout', 'job', 'Load files'), link('job', 'test', 'Run check')], badges: { test: badge('Passed') } }),
    beat('The rule evaluates the check', 'A passing smoke check satisfies this rule. The workflow does not merge the PR itself.',
      ['report', 'gate', 'main'], 'main', 'Check satisfied', ['# Required check: smoke · Success', '# Review and other rules can still apply'],
      { edges: [link('report', 'gate', 'Pass result'), link('gate', 'main', 'Gate satisfied')], badges: { gate: badge('Check satisfied') } }),
  ]],
  ['Workflow file', 'A GitHub Actions workflow file', [
    'GitHub reads workflow YAML from <code>.github/workflows/</code>.',
    'The file defines events, jobs, runner types, steps, and token permissions.',
  ], 'Indent steps under the job they belong to. The example checks that README.md exists.', [
    beat('Save the YAML', 'Ada puts ci.yml in the workflows directory. The filename alone does not start a run.',
      ['config', 'folder'], 'ci.yml', 'Workflow defined', ['# .github/workflows/ci.yml', ...workflow.slice(0, 6)],
      { edges: [link('config', 'folder', 'Save workflow')], items: [carry('config', 'folder', 'ci.yml')] }),
    beat('Declare the job and permissions', 'The smoke job requests an Ubuntu runner. Its token can read repository contents.',
      ['jobConfig', 'job', 'runner'], 'smoke', 'Read-only contents', workflow.slice(6, 12),
      { edges: [link('jobConfig', 'job', 'Define smoke'), link('job', 'runner', 'Run on Ubuntu')] }),
    beat('Add the two steps', 'A pinned checkout action retrieves the files. A shell step checks for the README.',
      ['checkout', 'job', 'test'], 'smoke', 'Two steps', workflow.slice(11),
      { edges: [link('checkout', 'job', 'Get files'), link('job', 'test', 'Check README')], items: [carry('checkout', 'job', 'Repository files')] }),
  ]],
  ['Triggers', 'Push and pull request events', [
    'The push filter checks the branch receiving the push.',
    'The pull request filter checks the PR’s target branch, also called its base.',
  ], 'The same change can cause separate runs through different events.', [
    beat('A push to main matches', 'A push that updates main matches the push branch filter and queues CI.',
      ['push', 'config', 'runner'], 'push · main', 'Queued', ['# Event: push', '# Updated branch: main', '# Filter: push.branches = [main]'],
      { edges: [link('push', 'config', 'Matches main'), link('config', 'runner', 'Queue CI')], items: [carry('push', 'config', 'Push event')] }),
    beat('A feature push does not match', 'A push to feature/search alone does not match the push filter for main.',
      ['push', 'config', 'runner'], 'push · feature/search', 'No run from this event', ['# Event: push', '# Updated branch: feature/search', '# This push does not match the workflow’s push filter'],
      { edges: [link('push', 'config', 'Compare branch'), blocked('config', 'runner', 'No match')], badges: { config: badge('Skipped event', 'amber') } }),
    beat('A PR into main matches', 'A PR from feature/search targets main. GitHub evaluates the base and queues the run.',
      ['pr', 'config', 'runner'], 'pull_request · main', 'Queued', ['# Head: feature/search', '# Base: main', '# Filter: pull_request.branches = [main]'],
      { edges: [link('pr', 'config', 'Check PR base'), link('config', 'runner', 'Queue CI')], items: [carry('pr', 'config', 'PR event')] }),
  ]],
  ['Jobs and steps', 'Jobs, steps and runners', [
    'A runner is the machine that executes one job. Steps run in order within that job.',
    'Separate jobs can run in parallel. Use <code>needs</code> to declare a dependency.',
  ], 'Steps in the same job share its workspace. Separate GitHub-hosted jobs get separate environments.', [
    beat('Assign the job', 'GitHub queues the smoke job and assigns it a GitHub-hosted runner.',
      ['jobConfig', 'job', 'runner'], 'smoke', 'Runner assigned', ['# jobs.smoke.runs-on: ubuntu-latest'],
      { edges: [link('jobConfig', 'job', 'Schedule job'), link('job', 'runner', 'Assign runner')], items: [carry('job', 'runner', 'smoke job')] }),
    beat('Checkout first', 'Checkout places the repository files in the job workspace before the shell step.',
      ['checkout', 'runner'], 'smoke', 'Files available', [checkoutStep, '# The next step can read the checked-out files'],
      { edges: [link('checkout', 'runner', 'Populate workspace')], items: [carry('checkout', 'runner', 'Repository files')] }),
    beat('Run the shell step', 'The shell runs the README check and reports a successful exit.',
      ['runner', 'report'], 'smoke', 'Success', ['$ test -f README.md', '# Example: exit 0, no output'],
      { edges: [link('runner', 'report', 'Report exit 0')], items: [carry('runner', 'report', 'Passed')], badges: { report: badge('Passed') } }),
  ]],
  ['Secrets', 'Workflow secrets', [
    'A secret stores a sensitive value outside the workflow file.',
    'Expose it only to the trusted step that needs it. This CI job uses no custom secret.',
  ], 'Never print or commit a secret. Masking can miss transformed values and does not replace careful handling.', [
    beat('Keep the value outside Git', 'A separate trusted release workflow can use a secret stored in repository settings.',
      ['vault', 'config'], 'Release example', 'Value stored in settings', ['# Settings → Secrets and variables → Actions', '# Secret name: RELEASE_TOKEN', '# This demo never supplies a real value'],
      { edges: [blocked('vault', 'config', 'No value in YAML')], badges: { vault: badge('Stored in GitHub') } }),
    beat('Scope it to a trusted step', 'The step refers to the secret by name. The run log should contain no credential.',
      ['vault', 'trusted', 'log'], 'Trusted release step', 'Secret scoped', ['# Example step environment in a separate trusted release workflow:', 'env:', '  RELEASE_TOKEN: ${{ secrets.RELEASE_TOKEN }}', '# Never print the value'],
      { edges: [link('vault', 'trusted', 'Step only'), blocked('trusted', 'log', 'Keep value out')], badges: { trusted: badge('Step scope') } }),
    beat('Keep fork checks secret-free', 'In the default fork PR setup, custom repository secrets are withheld from the PR run.',
      ['fork', 'forkVault', 'runner'], 'Fork pull request', 'No custom secret', ['# Default pull_request behavior for a fork', '# Keep CI checks independent of deployment credentials'],
      { edges: [link('fork', 'runner', 'Run CI'), blocked('forkVault', 'runner', 'Secret withheld')], badges: { forkVault: badge('Withheld', 'amber') } }),
  ]],
  ['Required checks', 'Require passing checks', [
    'Require the smoke check on main through a branch rule or ruleset.',
    'The rule evaluates the check on the commit GitHub is considering for merge.',
  ], 'Find the required check in the PR. Keep required workflows running for the PRs they protect.', [
    beat('Require smoke on main', 'An administrator configures main to require the smoke check.',
      ['report', 'gate', 'main'], 'main', 'Check required', ['# Rule for main: require status checks to pass', '# Required check: smoke'],
      { edges: [link('report', 'gate', 'Require smoke'), link('gate', 'main', 'Apply rule')] }),
    beat('A failure stops the merge', 'The README is missing. The smoke job fails and the rule blocks the merge.',
      ['report', 'gate', 'main'], 'smoke', 'Merge blocked', ['$ test -f README.md', '# Example: exit 1, no output', '# PR cannot merge under this rule'],
      { edges: [link('report', 'gate', 'Failed check'), blocked('gate', 'main', 'Merge blocked')], badges: { gate: badge('Blocked', 'red') } }),
    beat('A missing result also waits', 'A required workflow skipped by a path filter can leave the expected check pending.',
      ['report', 'gate', 'main'], 'smoke', 'Awaiting result', ['# Separate example: workflow skipped by a path filter', '# Required check remains pending'],
      { edges: [blocked('report', 'gate', 'Await result'), blocked('gate', 'main', 'Merge blocked')], badges: { gate: badge('Pending', 'amber') } }),
    beat('A fresh success clears the check', 'Ada adds README.md and pushes. The new run passes, satisfying the smoke requirement.',
      ['report', 'gate', 'main'], 'smoke', 'Check satisfied', ['$ test -f README.md', '# Example: exit 0, no output', '# Other merge requirements may still apply'],
      { edges: [link('report', 'gate', 'Passing result'), link('gate', 'main', 'Eligible check')], items: [carry('report', 'gate', 'Passed')], badges: { gate: badge('Check satisfied') } }),
  ]],
  ['Repository safety', 'Dependabot and secret scanning', [
    'Dependabot alerts identify known vulnerabilities in dependencies GitHub recognizes.',
    'Secret scanning can flag supported credential patterns when the feature is available.',
  ], 'Review and test dependency updates. Revoke exposed credentials promptly, then replace them securely.', [
    beat('A dependency advisory matches', 'Dependabot matches an affected dependency version to a known advisory and raises an alert.',
      ['manifest', 'alert'], 'Dependabot', 'Dependency alert', ['# Example: a detected dependency version matches an advisory'],
      { edges: [link('manifest', 'alert', 'Match advisory')], badges: { alert: badge('Dependency alert', 'amber') } }),
    beat('Review the fix', 'If security updates are enabled and a fix is available, Dependabot can open an update PR.',
      ['alert', 'update'], 'Dependabot', 'Update PR', ['# Review the version change and let CI run before merging'],
      { edges: [link('alert', 'update', 'Offer update')], items: [carry('alert', 'update', 'Dependency update')] }),
    beat('A credential alert takes a different path', 'If a real credential is exposed, revoke it and replace it securely.',
      ['credential', 'alert', 'rotate'], 'Secret scanning', 'Revoke and rotate', ['# Example alert: supported token pattern detected', '# Revoke the old credential at its provider', '# Store the replacement securely; inspect usage'],
      { edges: [link('credential', 'alert', 'Detect pattern'), link('alert', 'rotate', 'Respond')], badges: { alert: badge('Credential exposed', 'red') } }),
  ]],
  ['Recap', 'Recap', [
    'Match the event, run the job with limited permissions, and verify the required result.',
    'Keep fork checks independent of custom secrets and handle repository alerts by type.',
  ], 'A green CI check confirms what that job tested. Review coverage and other repository rules separately.', [
    beat('Start with the event', 'A PR into main triggers CI and queues the smoke job.',
      ['pr', 'config', 'runner'], 'pull_request', 'Queued', ['# PR base: main', '# CI runs smoke on a hosted runner'],
      { edges: [link('pr', 'config', 'Match PR'), link('config', 'runner', 'Queue job')], items: [carry('config', 'runner', 'smoke job')] }),
    beat('Keep the check minimal', 'Checkout reads repository content and the next step checks for README.md.',
      ['checkout', 'job', 'test'], 'smoke', 'Passed', ['# Token permission: contents: read', '$ test -f README.md', '# Example: exit 0'],
      { edges: [link('checkout', 'job', 'Read files'), link('job', 'test', 'Run smoke')], badges: { test: badge('Passed') } }),
    beat('Verify the merge gate', 'A passing result clears the required check. The team still follows its review rules.',
      ['report', 'gate', 'main'], 'main', 'Check satisfied', ['# Smoke: passed for the candidate change', '# Verify reviews and other required checks before merging'],
      { edges: [link('report', 'gate', 'Verify result'), link('gate', 'main', 'Check satisfied')], items: [carry('report', 'gate', 'Passed')] }),
  ]],
];

export default {
  'github-actions': {
    subtitle: 'Trace a CI run from a repository event to a merge decision, then handle repository alerts.',
    minutes: 30,
    nodes,
    legend: LEGEND,
    metrics: [{ id: 'context', label: 'Context', icon: 'folder' }, { id: 'state', label: 'State', icon: 'list' }],
    learn: rows.slice(1, -1).map(([text], index) => ({ text, at: index + 1 })),
    steps: rows.map(([short, title, body, text, frames], index) => ({
      short, title, body, callout: { type: 'key', text },
      tag: index === 0 ? 'setup' : index === rows.length - 1 ? 'recap' : 'technique',
      ...frames[0],
      reveal: frames.slice(1).map((frame, i) => ({ ...frame, after: (i + 1) * 2700 })),
    })),
  },
};

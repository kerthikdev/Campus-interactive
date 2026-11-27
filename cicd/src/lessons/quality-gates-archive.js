// CI/CD syllabus | Archived testing and quality gates
import { go, bad, warn, good, lesson, n, e, step } from './_kit.js';

const badge = (text, tone = 'green', icon = 'check') => ({ text, tone, icon });
// five nodes in a row, for recaps
const row5 = (kind, labels) => Object.fromEntries(labels.map((l, i) => [`r${i + 1}`, n(kind[i] || 'worker', l, -460 + i * 230, 0)]));
const recap = (ids = ['r1', 'r2', 'r3', 'r4', 'r5']) => ({ show: ids, edges: ids.slice(1).map((id, i) => e(ids[i], id)),
  states: Object.fromEntries(ids.map((id) => [id, 'ok'])), flows: [go(ids, 'handshake', { count: 2, period: 3600 })] });

export default {
  'quality-gates': lesson({
    subtitle: 'Automated checks that decide whether a change may move forward: tests, linting, static analysis and security scans.',
    minutes: 11,
    nodes: {
      ch: n('file', 'change', -460, 0, 'pull request'), gt: n('gateway', 'tests', -230, 0), gl: n('gateway', 'lint', 0, 0), gs: n('gateway', 'scans', 230, 0), gm: n('server', 'merge', 460, 0, 'allowed'),
      un: n('worker', 'unit', -300, 110, '1,200 tests · 40 s'), it: n('worker', 'integration', 0, 0, '150 tests · 3 min'), e2: n('worker', 'end-to-end', 300, -110, '20 tests · 8 min'),
      code: n('file', 'src/', -430, 0, 'your code'), es: n('worker', 'eslint', -90, -105, 'bugs + style'), pt: n('worker', 'prettier', -90, 105, 'formatting'), lg: n('gateway', 'Gate', 280, 0, 'fails on errors'),
      sc: n('file', 'code', -440, 0, 'new lines'), sn: n('worker', 'sonar-scanner', -150, 0, 'analyse'), sq: n('server', 'SonarQube', 140, 0, 'bugs · smells · coverage'), qg: n('gateway', 'Quality gate', 430, 0, 'pass / fail'),
      sd: n('file', 'code', -440, 0), sa: n('firewall', 'npm audit', -60, -159, 'dependencies'), sg: n('firewall', 'gitleaks', -60, 0, 'secrets'), si: n('firewall', 'trivy image', -60, 159, 'image CVEs'), sx: n('gateway', 'Gate', 330, 0, 'block on HIGH'),
      ...row5(['file', 'worker', 'worker', 'firewall', 'server'], ['commit', 'test', 'lint', 'scan', 'merge']),
    },
    learn: [
      { text: 'Why gates stop bad changes early', at: 0 },
      { text: 'The test pyramid in CI', at: 1 },
      { text: 'Lint and format automatically', at: 2 },
      { text: 'SonarQube quality gate', at: 3 },
      { text: 'Scan dependencies, secrets and images', at: 4 },
    ],
    steps: [
      step({
        short: 'Overview', tag: 'problem', title: 'Stop bad changes early',
        timeline: [
          ['Tests', 'The pull request runs its automated tests as a required check.', good('passed'), ['# Example pull request checks', 0], '1m 06s'],
          ['Lint failure', 'The lint check reports three problems.', bad('failed'), ['# Example pull request checks', '! lint: 3 problems'], '1m 30s'],
          ['Merge blocked', 'A required check failed, so the merge stays blocked.', bad('blocked'), [0, '! lint: 3 problems', 2, 3], '1m 30s'],
        ],
        body: [
          'A bug found while coding costs minutes. The same bug found in production costs an incident. A <b>quality gate</b> is an automated check that a change must pass before it may continue.',
          'Gates run on every pull request, in the order that fails fastest and cheapest first: quick tests, lint, scans. The merge button stays grey until all are green.',
        ],
        note: ['key', 'Shift left: catch problems at the earliest, cheapest point. A gate is only useful if it blocks; a warning nobody reads is noise.'],
        changes: [['+', 'Merge blocked until tests, lint and scans pass']],
        beats: [
          { show: ['ch', 'gt'], edges: [e('ch', 'gt')], flows: [go(['ch', 'gt'], 'request', { count: 2, period: 1800 })], states: { gt: 'ok' }, badges: { gt: badge('214 passed') } },
          { show: ['ch', 'gt', 'gl'], edges: [e('ch', 'gt'), e('gt', 'gl')], states: { gt: 'ok', gl: 'down' }, flows: [go(['gt', 'gl'], 'fail', { count: 2, period: 1800 })], badges: { gl: badge('3 problems', 'red', 'alert') } },
          { show: ['ch', 'gt', 'gl', 'gs', 'gm'], edges: [e('gt', 'gl'), e('gl', 'gs', null, { style: 'dead' }), e('gs', 'gm', null, { style: 'dead' })], states: { gt: 'ok', gl: 'down', gs: 'dim', gm: 'dim' },
            badges: { gl: badge('3 problems', 'red', 'alert'), gm: badge('merge blocked', 'amber', 'lock') } },
        ],
        lines: ['✔ tests   214 passed', '✘ lint    3 problems', '⊘ scans   skipped', '⊘ merge   blocked — required check "lint" failed'],
        event: 'pull request', duration: '1m 30s',
      }),
      step({
        short: 'Unit · integration', tag: 'technique', title: 'Unit and integration tests',
        timeline: [
          ['Unit', 'The widest layer runs many fast tests against isolated units.', good('passed'), [0, 1, 2], '43s'],
          ['Integration', 'The integration suite checks the app against a real database service.', good('passed'), [3, 4, '# Database runs in a service container'], '3m 02s'],
          ['End to end', 'A few slow end-to-end checks cover complete flows and a flaky result needs investigation.', warn('review flaky test'), ['$ npm run test:e2e', '# Example: investigate a test that fails intermittently'], '3m 45s'],
        ],
        body: [
          'Follow the <b>test pyramid</b>. Many fast <b>unit tests</b> check single functions. Fewer <b>integration tests</b> check that parts work together, for example your code and a real database. A handful of slow <b>end-to-end tests</b> click through the whole app.',
          'Order them fastest first so a broken change fails in seconds, not after a ten-minute browser run.',
        ],
        note: ['warn', 'Flaky tests, which fail at random, teach everyone to press “re-run”. Fix or quarantine them; a gate people do not trust stops being a gate.'],
        changes: [['+', 'Unit first, then integration, then end-to-end']],
        beats: [
          { show: ['un'], states: { un: 'ok' }, badges: { un: badge('cheap, run on every commit') } },
          { show: ['un', 'it'], edges: [e('un', 'it')], states: { un: 'ok', it: 'ok' }, flows: [go(['un', 'it'], 'request', { count: 2, period: 1800 })], badges: { it: badge('real database in a service container', 'amber', 'database') } },
          { show: ['un', 'it', 'e2'], edges: [e('un', 'it'), e('it', 'e2')], states: { un: 'ok', it: 'ok', e2: 'hot' }, flows: [go(['it', 'e2'], 'request', { count: 2, period: 1800 })], badges: { e2: badge('flaky · investigate', 'amber', 'timer') } },
        ],
        lines: ['$ npm test -- --coverage', 'Tests:   1,200 passed, 1,200 total', 'Coverage: 86.4 % statements', '$ npm run test:integration', 'Tests:   150 passed (3m 02s)'],
        event: 'pull request', duration: '3m 45s',
      }),
      step({
        short: 'Lint', tag: 'technique', title: 'Linting and formatting',
        timeline: [
          ['Lint rules', 'ESLint finds an unused variable in the source.', bad('lint failed'), [0, 1, 2, 3], '16s'],
          ['Format check', 'Prettier in check mode detects unformatted files without rewriting them.', bad('needs format'), [4, 5, '# Exit status: 1'], '8s'],
          ['Required gate', 'A nonzero exit code fails the required job.', bad('blocked'), [0, '# Exit status: 1', '# Required check failed; push the fixes to run it again'], '24s'],
        ],
        body: [
          'A <b>linter</b> (ESLint, Pylint, golangci-lint) reads your code without running it and flags likely bugs and risky patterns. A <b>formatter</b> (Prettier, Black, gofmt) fixes layout so reviews stop arguing about spaces.',
          'Run both in CI in <b>check mode</b>: they report a problem and exit non-zero instead of changing files. Developers fix issues locally, ideally through a pre-commit hook.',
        ],
        note: ['tip', 'Keep the rules in the repository (<code>.eslintrc</code>, <code>.prettierrc</code>) so CI and every laptop agree on what “clean” means.'],
        changes: [['+', 'Style and obvious bugs caught in seconds']],
        beats: [
          { show: ['code', 'es'], edges: [e('code', 'es', 'eslint .')], flows: [go(['code', 'es'], 'request', { count: 2, period: 1800 })], badges: { es: badge('unused variable', 'amber', 'alert') } },
          { show: ['code', 'es', 'pt'], edges: [e('code', 'es'), e('code', 'pt', 'prettier --check')], flows: [go(['code', 'pt'], 'request', { count: 2, period: 1800 })], badges: { pt: badge('2 files unformatted', 'amber', 'alert') } },
          { show: ['code', 'es', 'pt', 'lg'], edges: [e('es', 'lg'), e('pt', 'lg')], states: { lg: 'down' }, flows: [go(['es', 'lg'], 'fail', { count: 2, period: 1800 })], badges: { lg: badge('exit code 1', 'red', 'alert') } },
        ],
        lines: ['$ npx eslint . --max-warnings 0', 'src/auth.js', "  12:7  error  'token' is assigned a value but never used  no-unused-vars", '✖ 1 problem (1 error, 0 warnings)', '$ npx prettier --check .', '[warn] src/app.js'],
        event: 'pull request', duration: '24 s',
      }),
      step({
        short: 'SonarQube', tag: 'technique', title: 'Static analysis with SonarQube',
        timeline: [
          ['Analyze', 'The scanner collects static analysis data for the configured project.', warn('scanning'), [0, '# Coverage comes from a test report configured in the scanner']],
          ['Send report', 'SonarQube receives the analysis report and evaluates new code.', warn('evaluating'), [0, 1], '1m 40s'],
          ['New-code gate', 'The sample quality gate fails because new-code coverage is below 80%.', bad('gate failed'), [0, 2, 3, 4], '1m 55s'],
        ],
        body: [
          'SonarQube analyses code for bugs, vulnerabilities, code smells, duplication and <b>test coverage</b>, and keeps the history. CI runs <code>sonar-scanner</code>, uploads the result, then asks the server whether the <b>quality gate</b> passed.',
          'A gate is a set of conditions, typically on <b>new code</b> only: no new bugs, coverage of at least 80%, duplication under 3%. That way legacy problems do not block today’s work, but new debt does.',
        ],
        note: ['key', 'Gate on new code. “Clean as you code” stops the problem growing without demanding you fix ten years of history first.'],
        changes: [['+', 'Coverage on new code ≥ 80%'], ['+', 'Pull request fails when the gate fails']],
        beats: [
          { show: ['sc', 'sn'], edges: [e('sc', 'sn', 'scan')], flows: [go(['sc', 'sn'], 'request', { count: 2, period: 1800 })] },
          { show: ['sc', 'sn', 'sq'], edges: [e('sc', 'sn'), e('sn', 'sq', 'upload report')], flows: [go(['sn', 'sq'], 'handshake', { count: 2, period: 1800 })], badges: { sq: badge('0 bugs · 2 smells · 71% coverage', 'amber', 'alert') } },
          { show: ['sc', 'sn', 'sq', 'qg'], edges: [e('sn', 'sq'), e('sq', 'qg', 'verdict')], states: { qg: 'down' }, flows: [go(['sq', 'qg'], 'fail', { count: 2, period: 1800 })], badges: { qg: badge('FAILED · new-code coverage 71% < 80%', 'red', 'alert') } },
        ],
        lines: ['$ sonar-scanner -Dsonar.projectKey=web -Dsonar.host.url=https://sonar.acme.dev', 'INFO  ANALYSIS SUCCESSFUL', 'INFO  QUALITY GATE STATUS: FAILED', '  Coverage on New Code  71.0% (is less than 80%)', '# the pipeline step exits non-zero with -Dsonar.qualitygate.wait=true'],
        event: 'pull request', duration: '1m 55s',
      }),
      step({
        short: 'Security scans', tag: 'technique', title: 'Security scans in CI',
        timeline: [
          ['Dependencies', 'The audit matches a dependency against a known high-severity advisory.', bad('high finding'), [0, '! 1 high severity vulnerability'], '25s'],
          ['Secrets', 'The secret scan checks the repository and finds no leaks in this run.', good('no leaks'), ['$ gitleaks git . --no-banner', '# Example result: no leaks found'], '39s'],
          ['Image gate', 'Trivy finds two HIGH image vulnerabilities and exits 1, blocking promotion.', bad('blocked'), [4, 5, '# Image tag is illustrative'], '1m 12s'],
        ],
        body: [
          'Three scans cover the usual leaks. <b>Dependency scanning</b> (<code>npm audit</code>, Dependabot) finds known vulnerable libraries. <b>Secret scanning</b> (gitleaks) finds keys committed by mistake. <b>Image scanning</b> (Trivy) checks the container’s operating system packages.',
          'Make the gate explicit: fail the build on HIGH and CRITICAL findings, report lower ones, and keep a short, reviewed allow-list for accepted risks.',
        ],
        note: ['warn', 'A leaked secret is compromised the moment it is pushed. Rotate it first, then remove it from the code. Deleting the commit does not undo the exposure.'],
        changes: [['+', 'Build fails on HIGH or CRITICAL findings']],
        beats: [
          { show: ['sd', 'sa'], edges: [e('sd', 'sa')], flows: [go(['sd', 'sa'], 'request', { count: 2, period: 1800 })], badges: { sa: badge('1 high in lodash', 'red', 'alert') } },
          { show: ['sd', 'sa', 'sg'], edges: [e('sd', 'sa'), e('sd', 'sg')], flows: [go(['sd', 'sg'], 'request', { count: 2, period: 1800 })], badges: { sg: badge('no secrets found') } },
          { show: ['sd', 'sa', 'sg', 'si', 'sx'], edges: [e('sd', 'si'), e('sa', 'sx'), e('sg', 'sx'), e('si', 'sx')], states: { sx: 'down' }, flows: [go(['sa', 'sx'], 'fail', { count: 2, period: 1800 })], badges: { si: badge('2 HIGH, 0 CRITICAL', 'amber', 'alert'), sx: badge('blocked', 'red', 'lock') } },
        ],
        lines: ['$ npm audit --audit-level=high', '1 high severity vulnerability  — run `npm audit fix`', '$ gitleaks detect --source . --no-banner', 'no leaks found', '$ trivy image --severity HIGH,CRITICAL --exit-code 1 ghcr.io/acme/web:3f2a9c1', 'Total: 2 (HIGH: 2, CRITICAL: 0)   exit status 1'],
        event: 'pull request', duration: '1m 12s',
      }),
      step({
        short: 'Recap', tag: 'recap', title: 'Recap',
        timeline: [
          ['Test', 'Tests check behavior before the change reaches other gates.', good('tested'), ['# Commit → automated tests', '# Example: all tests passed'], '3m 02s', { scene: 0, show: ['r1', 'r2'] }],
          ['Lint and scan', 'Lint and security scans check source and dependencies.', good('checked'), ['# Required lint and scan checks passed', '# Each tool has a defined policy'], '4m 10s', { scene: 0, show: ['r1', 'r2', 'r3', 'r4'] }],
          ['Merge', 'When every required gate passes, the change is eligible to merge.', good('green'), [0, '# All required checks are green'], '4m 10s', { scene: 0 }],
        ],
        body: [
          'Run <b>tests</b> (fast first), <b>lint</b>, <b>static analysis</b> with a quality gate on new code, and <b>security scans</b>. Each one blocks the merge when it fails.',
          'Next: containers, the usual packaging step between “tests passed” and “deployable”.',
        ],
        note: ['key', 'Fail fast on tests, lint and scans. A green pipeline should mean a change is safe to merge.'],
        beats: [recap()],
        lines: ['commit → test → lint → scan → merge', '# every gate blocks; none is advisory'],
        event: 'pull request', duration: '4m 10s',
      }),
    ],
  }),
};

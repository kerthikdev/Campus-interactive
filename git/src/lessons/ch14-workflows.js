import { LEGEND, term } from './_kit.js';

const node = (kind, label, horizontal, vertical = 40) => ({
  kind, label,
  x: (horizontal / 29.44 + vertical / 17) / 2,
  y: (vertical / 17 - horizontal / 29.44) / 2,
});

const nodes = {
  main: node('historyRail', 'main', 230),
  branch: node('branchFlag', 'feature/search', -230),
  pr: node('requestEnvelope', 'Pull request', 0),
  reviewer: node('person', 'Sam', -230),
  trunk: node('historyRail', 'Trunk · main', 230),
  patchA: node('photo', 'Small change A', -230, -25),
  patchB: node('photo', 'Small change B', -135, 135),
  checks: node('checkRobots', 'CI checks', 0),
  flag: node('railSwitch', 'Feature flag', 0),
  feature: node('branchFlag', 'feature/search', -230, -35),
  develop: node('historyRail', 'develop', 0, -35),
  release: node('nameTag', 'release/1.4', -230, 105),
  production: node('historyRail', 'main · release', 230, 105),
  hotfix: node('branchFlag', 'hotfix/1.4.1', -230, 105),
  gate: node('mergeGate', 'Merge gate', 0),
  candidate: node('requestEnvelope', 'Pull request', -230),
  owners: node('person', 'Search team', 230),
  rules: node('doc', 'CODEOWNERS', 0),
  diff: node('sheet', 'src/search.js', -230),
  template: node('doc', 'PR template', -230),
  form: node('prDesk', 'PR description', 0),
};

const link = (from, to, label) => ({ from, to, label, route: 'straight' });
const blocked = (from, to, label) => ({ ...link(from, to, label), heads: 'none', style: 'off' });
const move = (from, to, label) => ({ id: from + '-' + to, from, to, label, look: 'photo', at: 140, dur: 950 });
const badge = (text, tone = 'green') => ({ text, tone });

function beat(beatLabel, caption, show, target, state, lines, visual = {}) {
  return {
    beatLabel, caption, show, metrics: { target, state },
    illustrated: true, syncLayout: true, edges: [], items: [], badges: {}, states: {},
    panels: [term(lines, { title: 'Workflow example · notes-app' })], ...visual,
  };
}

const rows = [
  ['Overview', 'Team Workflows overview', [
    'A team workflow decides where changes begin, how they get reviewed, and when they join.',
    'Follow Ada’s search feature through three ways of organizing branches.',
  ], 'Choose a workflow that fits how often your team integrates and releases.', [
    beat('One PR into main', 'GitHub flow sends a feature branch through a pull request into main.',
      ['branch', 'pr', 'main'], 'main', 'Review first', ['# GitHub flow: feature branch → pull request → main'],
      { edges: [link('branch', 'pr', 'Propose'), link('pr', 'main', 'Merge after review')] }),
    beat('Small changes often', 'Trunk-based development joins small changes frequently on one shared trunk.',
      ['patchA', 'patchB', 'trunk'], 'main', 'Integrate often', ['# Trunk-based: small batches reach main frequently'],
      { edges: [link('patchA', 'trunk', 'First'), link('patchB', 'trunk', 'Next')] }),
    beat('A separate release line', 'GitFlow stabilizes a release on its own branch while develop keeps moving.',
      ['develop', 'release', 'production'], 'release/1.4', 'Stabilize', ['# GitFlow: cut release/1.4 from develop'],
      { edges: [link('develop', 'release', 'Cut release'), link('release', 'production', 'Ship when ready')] }),
  ]],
  ['GitHub flow', 'GitHub flow', [
    'Start a focused branch from main. Push your commits and open a pull request.',
    'Review the change, address feedback, and merge when the rules pass.',
  ], 'For this PR, main is the base and feature/search is the branch with Ada’s changes.', [
    beat('Start from main', 'Ada creates feature/search at the current main commit. Main stays in place.',
      ['branch', 'main'], 'feature/search', 'Branch created', ['$ git switch main', '$ git switch -c feature/search'],
      { edges: [link('main', 'branch', 'Branch from main')], items: [move('main', 'branch', 'Starting point')] }),
    beat('Open the pull request', 'Ada pushes the feature branch and opens a PR with main as its base.',
      ['branch', 'pr', 'main'], 'main', 'PR open', ['$ git push -u origin feature/search', '# GitHub PR: feature/search → main'],
      { edges: [link('branch', 'pr', 'Propose change'), blocked('pr', 'main', 'Await review')], items: [move('branch', 'pr', 'Search changes')] }),
    beat('Review and revise', 'Sam asks for a test. Ada pushes another commit to update the same PR.',
      ['reviewer', 'pr', 'main'], 'main', 'Under review', ['# Sam requests a test for empty search', '# Ada pushes the test to feature/search'],
      { edges: [link('reviewer', 'pr', 'Request test'), blocked('pr', 'main', 'Await approval')], badges: { pr: badge('PR updated', 'amber') } }),
    beat('Merge and clean up', 'With reviews and checks satisfied, the PR merges. Ada can delete the remote feature branch.',
      ['pr', 'main'], 'main', 'Merged', ['# GitHub → Merge pull request', '# GitHub → Delete branch'],
      { edges: [link('pr', 'main', 'Merge PR')], items: [move('pr', 'main', 'Reviewed change')], badges: { main: badge('Search merged') } }),
  ]],
  ['Trunk-based', 'Trunk-based development', [
    'A trunk is the shared branch where the team integrates small changes frequently.',
    'Short-lived branches and continuous integration can coexist with pull requests.',
  ], 'A feature flag can hide unfinished behavior while its code is already on main.', [
    beat('Split the feature', 'Ada splits search into two changes that can be reviewed and tested independently.',
      ['patchA', 'patchB', 'trunk'], 'main', 'Two small changes', ['# A: Add search logic behind an off flag', '# B: Add the search interface behind the same flag'],
      { edges: [blocked('patchA', 'trunk', 'First review'), blocked('patchB', 'trunk', 'Next review')] }),
    beat('Integrate the first slice', 'CI runs for the first PR. After review and checks, the change joins main.',
      ['patchA', 'checks', 'trunk'], 'main', 'A integrated', ['# PR A → tests pass → merge into main'],
      { edges: [link('patchA', 'checks', 'Test A'), link('checks', 'trunk', 'Merge A')], items: [move('checks', 'trunk', 'Change A')] }),
    beat('Integrate the next slice', 'The next small change joins main soon after the first, keeping branches short-lived.',
      ['patchB', 'checks', 'trunk'], 'main', 'B integrated', ['# PR B → tests pass → merge into main'],
      { edges: [link('patchB', 'checks', 'Test B'), link('checks', 'trunk', 'Merge B')], items: [move('checks', 'trunk', 'Change B')] }),
    beat('Separate release from merge', 'The code is on main. With the flag off, users still cannot see search.',
      ['flag', 'trunk'], 'main', 'Flag off', ['# Example runtime configuration: search_enabled = false'],
      { edges: [link('trunk', 'flag', 'Code integrated')], badges: { flag: badge('Search off', 'amber') } }),
  ]],
  ['GitFlow', 'GitFlow', [
    'In GitFlow, feature branches start from develop and return there.',
    'A release branch stabilizes the next version. A hotfix starts from the production line.',
  ], 'A release or hotfix fix must reach the development line so it survives future releases.', [
    beat('Integrate into develop', 'Ada merges the finished feature into develop. Main still represents the shipped version.',
      ['feature', 'develop', 'production'], 'develop', 'Feature integrated', ['# Merge feature/search into develop'],
      { edges: [link('feature', 'develop', 'Merge feature')], items: [move('feature', 'develop', 'Search feature')] }),
    beat('Cut a release branch', 'The team branches release/1.4 from develop and stabilizes it separately.',
      ['develop', 'release', 'production'], 'release/1.4', 'Testing release', ['# From develop: git switch -c release/1.4'],
      { edges: [link('develop', 'release', 'Cut release')], badges: { release: badge('Stabilize', 'amber') } }),
    beat('Ship and back-merge', 'Release fixes reach main and develop. The shipped commit on main gets the version tag.',
      ['develop', 'release', 'production'], 'main + develop', 'v1.4.0', ['# Merge release/1.4 into main and develop', '# Tag the release commit on main: v1.4.0'],
      { edges: [link('release', 'production', 'Ship release'), link('release', 'develop', 'Carry fixes back')], items: [move('release', 'production', 'Release 1.4')], badges: { production: badge('v1.4.0') } }),
    beat('Start a hotfix', 'Ada branches from the shipped version on main to fix a production issue.',
      ['hotfix', 'production'], 'hotfix/1.4.1', 'Fix in progress', ['# From main: git switch -c hotfix/1.4.1'],
      { edges: [link('production', 'hotfix', 'Branch from main')], items: [move('production', 'hotfix', 'Shipped version')] }),
    beat('Ship the hotfix', 'The patch goes back to main and develop so the fix reaches production and future releases.',
      ['hotfix', 'production', 'develop'], 'main + develop', 'v1.4.1', ['# Merge the fix into main and develop', '# Tag the patched release on main: v1.4.1'],
      { edges: [link('hotfix', 'production', 'Ship patch'), link('hotfix', 'develop', 'Carry fix back')], items: [move('hotfix', 'production', 'Patch 1.4.1')], badges: { production: badge('v1.4.1') } }),
  ]],
  ['Branch protection', 'Protect the main branch', [
    'This repository requires a pull request, one approving review, and a passing test check.',
    'GitHub evaluates those requirements before allowing the PR to merge into main.',
  ], 'Check the exact rule and current PR status. Bypass permissions depend on repository settings.', [
    beat('The rule requires a PR', 'A direct push by Ada is blocked by this repository’s main branch rule.',
      ['branch', 'gate', 'main'], 'main', 'Direct push blocked', ['# Example GitHub policy: pull request required'],
      { edges: [link('branch', 'gate', 'Direct push'), blocked('gate', 'main', 'Blocked')], badges: { gate: badge('PR required', 'red') } }),
    beat('Approval is only one condition', 'The PR has an approval, but tests failed. The merge remains blocked.',
      ['candidate', 'gate', 'main'], 'main', 'Tests failed', ['# Review: approved', '# Required check: tests failed'],
      { edges: [link('candidate', 'gate', 'Approved PR'), blocked('gate', 'main', 'Check failed')], badges: { gate: badge('Blocked', 'red') } }),
    beat('All requirements pass', 'Checks pass and the required approval is current. The PR is eligible to merge.',
      ['candidate', 'gate', 'main'], 'main', 'Eligible to merge', ['# Required approval: current', '# Required check: tests passed', '# A permitted user can now merge'],
      { edges: [link('candidate', 'gate', 'Evaluate PR'), link('gate', 'main', 'Merge allowed')], badges: { gate: badge('Allowed') } }),
  ]],
  ['CODEOWNERS', 'CODEOWNERS and PR templates', [
    'CODEOWNERS maps file paths to people or teams. GitHub reads it from the PR’s base branch.',
    'A PR template pre-fills the description so authors remember what reviewers need.',
  ], 'Review requests are automatic for owned changes on ready PRs. Approval requires a separate rule.', [
    beat('Match a changed path', 'The rule in main matches src/search.js and identifies the Search team.',
      ['diff', 'rules', 'owners'], 'main', 'Owner matched', ['# .github/CODEOWNERS on main', '/src/search.js @example-org/search'],
      { edges: [link('diff', 'rules', 'Match path'), link('rules', 'owners', 'Find owner')], badges: { rules: badge('Base branch') } }),
    beat('Request the owner review', 'When the PR is ready, GitHub requests review from the owner of the changed file.',
      ['candidate', 'rules', 'owners'], 'main', 'Review requested', ['# Ready PR changes src/search.js', '# Search team requested for review', '# Example assumes an eligible team with write access'],
      { edges: [link('candidate', 'rules', 'Read base rules'), link('rules', 'owners', 'Request review')], items: [move('rules', 'owners', 'Review request')] }),
    beat('Fill in the PR context', 'The template gives Ada prompts for a summary and tests. Ada fills in the evidence.',
      ['template', 'form', 'owners'], 'PR description', 'Context supplied', ['# .github/pull_request_template.md', '## Summary', '## How tested', '# Ada adds the details before requesting review'],
      { edges: [link('template', 'form', 'Pre-fill prompts'), link('form', 'owners', 'Share context')], items: [move('template', 'form', 'Template prompts')] }),
  ]],
  ['Recap', 'Recap', [
    'GitHub flow centers on a branch and PR. Trunk-based work emphasizes frequent integration.',
    'GitFlow separates release stabilization. Repository rules can enforce review and tests.',
  ], 'Choose explicitly where changes merge, when they ship, and who must review them.', [
    beat('Choose the workflow', 'Use the integration and release cadence to pick a workflow for the team.',
      ['branch', 'pr', 'main'], 'main', 'Workflow chosen', ['# PR-based delivery: GitHub flow', '# Frequent small integrations: trunk-based', '# Separate stabilization: GitFlow'],
      { edges: [link('branch', 'pr', 'Propose'), link('pr', 'main', 'Review and merge')] }),
    beat('Route the review', 'The base branch’s ownership rule routes review for the changed file.',
      ['diff', 'rules', 'owners'], 'main', 'Owner requested', ['# Changed: src/search.js', '# Owner: @example-org/search'],
      { edges: [link('diff', 'rules', 'Match path'), link('rules', 'owners', 'Request review')], items: [move('rules', 'owners', 'Review request')] }),
    beat('Verify before merging', 'Once current approvals and checks satisfy the rule, the reviewer merges the change.',
      ['candidate', 'gate', 'main'], 'main', 'Merged', ['# Review and required checks pass', '# GitHub → Merge pull request'],
      { edges: [link('candidate', 'gate', 'Evaluate PR'), link('gate', 'main', 'Merge')], items: [move('gate', 'main', 'Approved change')], badges: { main: badge('Merged') } }),
  ]],
];

export default {
  workflows: {
    subtitle: 'Follow a team change from its first branch to review, integration, and release.',
    minutes: 27,
    nodes,
    legend: LEGEND,
    metrics: [{ id: 'target', label: 'Destination', icon: 'folder' }, { id: 'state', label: 'Workflow state', icon: 'list' }],
    learn: rows.slice(1, -1).map(([text], index) => ({ text, at: index + 1 })),
    steps: rows.map(([short, title, body, text, frames], index) => ({
      short, title, body, callout: { type: 'key', text },
      tag: index === 0 ? 'setup' : index === rows.length - 1 ? 'recap' : 'technique',
      ...frames[0],
      reveal: frames.slice(1).map((frame, i) => ({ ...frame, after: (i + 1) * 2700 })),
    })),
  },
};

export const githubActionsCommands = {
  checks: ['gh pr checks', 'List the checks attached to the pull request for the current branch.'],
  workflow: ['gh workflow view ci.yml', 'Show the registered workflow for ci.yml so you can confirm GitHub recognizes it.'],
  sharedWorkflow: ['gh workflow view node-ci.yml', 'Inspect the registered reusable workflow from the template repository.'],
  run: ['gh run view "$RUN_ID"', 'Read the jobs and results for the run identified by RUN_ID.'],
  failed: ['gh run view "$RUN_ID" --log-failed', 'Print logs for failed steps in the run identified by RUN_ID.'],
  test: ['npm ci && npm test', 'Install from the lockfile before running the checkout tests.'],
  secret: ['gh secret set DEPLOY_TOKEN --env production', 'Prompt for the secret value and store it in the production environment.'],
  health: ['curl -fsS "$APP_URL/health"', 'Check the deployed app’s health endpoint and fail on HTTP errors.'],
};

export const githubActionsYaml = {
  on: 'Select the repository events that create a workflow run.',
  pull_request: 'Start checkout checks for activity on a pull request.',
  jobs: 'Name the independent units of work in the workflow.',
  'runs-on': 'Choose a runner label or a supported hosted runner image for a job.',
  steps: 'Run a job’s actions and shell commands in the order they are listed.',
  needs: 'Wait for the named jobs to succeed before starting the dependent job.',
  'actions/checkout': 'Put the selected repository revision into the job workspace.',
  'actions/setup-node': 'Select the Node.js version and optionally reuse cached npm downloads.',
  'actions/upload-artifact': 'Save the selected output files for later jobs or inspection.',
  uses: 'Run a referenced action in a step or call a reusable workflow as a job.',
  permissions: 'Limit what the workflow or job can do with its GitHub token.',
  environment: 'Apply the named environment’s protection rules and secret scope to the job.',
  secrets: 'Pass only the secret values that the workflow or called job explicitly needs.',
  'id-token': 'Allow this job to request an OIDC token that an approved cloud trust policy can exchange.',
  matrix: 'Expand a job into separate runs for the listed input values.',
  'matrix.node': 'Read the Node.js version assigned to this matrix job.',
  'fail-fast': 'Decide whether a failed matrix job cancels other queued or running matrix jobs.',
  workflow_call: 'Allow another workflow to invoke this definition as a reusable job.',
  with: 'Supply the inputs declared by the action or reusable workflow.',
  'if': 'Run the job or step only when its condition evaluates to true.',
};

// Verified against the v6.0.0 tags in each action's official repository.
const checkout = 'actions/checkout@1af3b93b6815bc44a9784bd300feb67ff0d1eeb3';
const setupNode = 'actions/setup-node@2028fbc5c25fe9cf00d9f06a71cc4710d4507903';
const upload = 'actions/upload-artifact@b7c566a772e6b6bfb58ed0dc250532a479d7789f';
const workflow = [
  'on: [push]',
  'jobs:',
  '  test:',
  '    runs-on: ubuntu-latest',
  "    steps: [{run: 'npm test'}] # setup excerpted",
  "  deploy: {needs: test, runs-on: ubuntu-latest, steps: [{run: 'echo Deployment ready'}]}",
];
const testSteps = [
  'steps:',
  `  - uses: ${checkout} # v6.0.0`,
  `  - uses: ${setupNode} # v6.0.0`,
  "    with: {node-version: '24', cache: npm}",
  "  - run: npm ci && npm test",
];

export const githubActionsSnippets = {
  race: [[
    'jobs:',
    "  test: {runs-on: ubuntu-latest, steps: [{run: 'npm test'}]}",
    "  deploy: {runs-on: ubuntu-latest, steps: [{run: 'echo Deployment ready'}]}",
  ], [2]],
  trigger: [workflow, [0]],
  jobs: [workflow, [1, 2]],
  runner: [workflow, [3]],
  steps: [testSteps, [1, 4]],
  needs: [workflow, [5]],
  checkout: [testSteps, [1]],
  setupNode: [testSteps, [2, 3]],
  upload: [[
    'steps:',
    `  - uses: ${upload} # v6.0.0`,
    "    with: {name: checkout-1.4.1, path: 'dist/'}",
  ], [1, 2]],
  pins: [[
    'steps:',
    `  - uses: ${checkout} # v6.0.0`,
    `  - uses: ${setupNode} # v6.0.0`,
    "    with: {node-version: '24', cache: npm}",
    `  - uses: ${upload} # v6.0.0`,
    "    with: {name: checkout-1.4.1, path: 'dist/'}",
  ], [1, 2, 4]],
  prAccess: [['on: [pull_request]', 'permissions: {contents: read}'], [1]],
  secret: [["env: {DEPLOY_TOKEN: '${{ secrets.DEPLOY_TOKEN }}'}"], [0]],
  environment: [['environment: production'], [0]],
  oidc: [['environment: production', 'permissions: {contents: read, id-token: write}'], [1]],
  matrix: [[
    'strategy: {fail-fast: false, matrix: {node: [22, 24]}}',
    'steps:',
    `  - uses: ${setupNode} # v6.0.0`,
    "    with: {node-version: '${{ matrix.node }}'}",
  ], [0]],
  matrixVersion: [['with:', "  node-version: '${{ matrix.node }}'"], [1]],
  failFast: [['strategy:', '  fail-fast: false', '  matrix: {node: [22, 24]}'], [1]],
  workflowCall: [[
    'on:',
    '  workflow_call:',
    '    inputs: {node-version: {type: string, required: true}}',
    '    secrets: {registry_token: {required: false}}',
  ], [1, 2, 3]],
  caller: [[
    'jobs:',
    '  checkout:',
    '    uses: acme/ci-templates/.github/workflows/node-ci.yml@v1',
    "    with: {node-version: '24'}",
  ], [2, 3]],
};

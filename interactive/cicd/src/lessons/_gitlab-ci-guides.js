export const gitlabCommands = {
  status: ['glab ci status', 'Show the status of the pipeline and its jobs for the current branch.'],
  lint: ['glab ci lint', 'Send the local GitLab CI configuration to GitLab to check its validity.'],
  push: ['git push', 'Publish the committed branch update to its configured remote.'],
  trace: ['glab ci trace "$JOB_ID"', 'Read the log of the job identified by the numeric ID stored in JOB_ID.'],
  view: ['glab ci view', 'Open the terminal interface to inspect the pipeline and its jobs.'],
  register: ['gitlab-runner register --non-interactive --url "$GITLAB_URL" --token "$RUNNER_TOKEN" --executor docker --docker-image node:24', 'Register a host with the authentication token for a runner already created in GitLab and configure its Docker defaults.'],
  health: ['curl -fsS "$APP_URL/health"', 'Check the application health URL, showing errors and failing on HTTP error responses.'],
};

export const gitlabYaml = {
  'default:image': 'Set the default container image for jobs that do not choose their own image.',
  test: 'Define a job named test in the top-level configuration.',
  script: 'List the shell commands that the runner executes for the job.',
  stages: 'Define the default order in which groups of jobs run.',
  stage: 'Assign the job to one of the pipeline stages.',
  'artifacts:paths': 'List files or directories to archive from the job’s working directory.',
  needs: 'List the jobs that must finish before this job can run, allowing it to bypass ordinary stage ordering.',
  tags: 'Require an eligible runner to match all tags listed on the job.',
  image: 'Select the container image used to run this job.',
  CI_PIPELINE_SOURCE: 'Identify the event type that created the pipeline.',
  'workflow:rules': 'Decide whether GitLab creates a pipeline for the incoming event.',
  rules: 'Decide whether a job is created and set its behavior with the first matching rule.',
  environment: 'Associate a deployment job with a named target and its optional URL.',
  resource_group: 'Limit jobs sharing this resource group to one active job at a time within the project.',
  'when: manual': 'Wait for someone to start the job through GitLab.',
};

const testJob = ['test:', '  script: [npm ci, npm test]'];
const defaultBranchRule = "    - if: '$CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH'";
const mergeRequestRule = "    - if: '$CI_PIPELINE_SOURCE == \"merge_request_event\"'";
const defaultPushRule = "    - if: '$CI_PIPELINE_SOURCE == \"push\" && $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH'";

export const gitlabSnippets = {
  image: [['default:', '  image: node:24'], [1]],
  test: [testJob, [0]],
  script: [testJob, [1]],
  stages: [['stages: [build, test, deploy]'], [0]],
  build: [['build:', '  stage: build', '  script: [npm ci, npm run build]', '  artifacts:', '    paths: [dist/]'], [1, 3, 4]],
  parallel: [['unit:', '  stage: test', '  script: [npm ci, npm test]', 'lint:', '  stage: test', '  script: [npm ci, npm run lint]'], [1, 4]],
  unitNeeds: [['unit:', '  stage: test', '  needs: [build]', '  script: [npm ci, npm test]'], [2]],
  deployNeeds: [['deploy:', '  stage: deploy', '  needs: [build, unit, lint]', '  script: [./deploy.sh dist/]'], [2]],
  tags: [['tags: [docker, private]'], [0]],
  jobImage: [['test:', '  image: node:24', '  tags: [docker, private]', '  script: [npm ci, npm test]'], [1]],
  workflow: [['workflow:', '  rules:', mergeRequestRule, defaultPushRule], [0, 2, 3]],
  testRules: [[...testJob, '  rules:', mergeRequestRule, defaultBranchRule], [3, 4]],
  deployRules: [['deploy:', '  stage: deploy', '  script: [./deploy.sh]', '  rules:', defaultBranchRule], [4]],
  production: [['environment: { name: production, url: "https://shop.example" }'], [0]],
  lock: [['resource_group: production'], [0]],
  staging: [['deploy_staging:', '  stage: staging', '  script: [./deploy.sh staging]', '  environment: staging'], [3]],
  manual: [['rules:', defaultBranchRule.slice(2), '    when: manual'], [2]],
};

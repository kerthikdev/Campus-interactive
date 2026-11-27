import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const root = new URL('./', import.meta.url);
const read = name => JSON.parse(readFileSync(new URL(name, root),'utf8'));
const before = read('before/all.json');
const after = read('after/all-extended.json');
const topics = [
  ['jenkins', 'Jenkins', 7, 4],
  ['github-actions', 'GitHub Actions', 7, 5],
  ['gitlab-ci', 'GitLab CI', 6, 3],
  ['other-ci-tools', 'Other CI/CD Tools', 7, 5],
  ['pipeline-as-code', 'Pipeline as Code', 6, 2],
];
const widths = [1440,1280,390];
const limits = [12,11,10];
const min = rows => Math.min(...rows.map(row=>row.minText)).toFixed(2);
const median = values => values.sort((a,b)=>a-b)[Math.floor(values.length/2)];
const at = (d,w) => d.rows.filter(row=>row.width===w);
const issues = after.rows.filter(r=>r.problems.length||r.omittedLabels.length||r.pageOverflow);
assert.equal(before.rows.length,396);
assert.equal(after.rows.length,1188);
assert.deepEqual(after.errors,[]);
assert.equal(issues.length,0);
const samples = topics.map(([id,label,,step])=>{
  const oldBeat = Math.max(...before.rows.filter(r=>r.lesson===id&&r.step===step).map(r=>r.beat));
  return '| ' + label + ' /' + step + ' | [Before](before/' + id + '-' + step + '-' + oldBeat +
    '-1440-light.png) | [After](after/' + id + '-' + step + '-6-1440-light.png) |';
});
const report = [
  '# CI/CD Part 2 verification',
  '',
  'The five lessons were implemented and browser-checked in syllabus order. All 33 steps now use six beats with a visible failure, a repair, a verification step, a per-command guide, and explanatory node cards. The same checkout 1.4.1 scenario follows Asha and Ben across tools.',
  '',
  '## Diagram measurements',
  '',
  '| Viewport | Smallest text before | Smallest text after | Required |',
  '| --- | ---: | ---: | ---: |',
  ...widths.map((w,i) => {
    const old = at(before,w), current = at(after,w);
    assert.ok(+min(current)>=limits[i]);
    return '| ' + w + ' × ' + current[0].height + ' | ' + min(old) + ' px | ' + min(current) + ' px | ≥ ' + limits[i] + ' px |';
  }),
  '',
  'The text measurement uses each SVG font size multiplied by its screen transform. Baseline measurements cover first and last beats. Updated measurements include every beat.',
  'At 1440 × 900, the updated stage is 810 × 558 px. The typical node grew from ' +
    median(at(before,1440).map(row=>row.typicalNodeWidth)).toFixed(1) + ' px to ' +
    median(at(after,1440).map(row=>row.typicalNodeWidth)).toFixed(1) +
    ' px, exceeding the 140 px target. The playback bar remains visible at 1280 × 720 and ended at or above y = 692 px in all first- and last-beat checks.',
  '',
  '| Updated topic | Steps | Beat views | Minimum 1440 | Minimum 1280 | Minimum 390 |',
  '| --- | ---: | ---: | ---: | ---: | ---: |',
  ...topics.map(([id,label,steps])=>'| '+label+' | '+steps+' | '+steps*36+' | '+widths.map(w=>min(at(after,w).filter(r=>r.lesson===id))+' px').join(' | ')+' |'),
  '',
  '## Before and after screenshots',
  '',
  '| Scene | Original | Updated |',
  '| --- | --- | --- |',
  ...samples,
  '| Jenkins fullscreen | [Before](before/jenkins-fullscreen.png) | [After](after/jenkins-fullscreen.png) |',
  '',
  'At 1440 × 900, the Jenkins fullscreen diagram grew from 563 to 645 px tall. [Tool comparison in the guide](after/tool-comparison-1440.png) · [Original visual reference](../cicd-diagrams/before/reference.png)',
  '',
  '## Verification',
  '',
  '- Playwright inspected 1,188 updated beat views across 1440 × 900, 1280 × 720 and 390 × 844, in light and dark. The audit found zero overlaps, clipped labels, omitted connector labels, arrows through unrelated nodes, horizontal page overflow, or console errors.',
  '- Keyboard-only navigation, node details, beat seeking, zoom and Fit passed on each topic. The Jenkins interaction pass also covered eased camera follow, hover, click, modifier-wheel zoom, ordinary wheel scrolling, drag pan, touch pinch, speed, replay, saved transcript state, fullscreen and reduced motion.',
  '- The Software Delivery Basics, Testing in CI and archived Quality Gates canvas screenshots were pixel-identical to the baseline. Their lesson source files, the diagram engine and the generated catalog remained unchanged.',
  '- **227 tests passed.** The 660 × 300 envelope and existing distance checks stayed in place. Vite built to an external temporary directory and reported the Tailwind content and large entry-chunk warnings.',
  '- The browser run used Chromium and touch emulation. Physical devices, Safari and Firefox were outside this verification.',
  '',
  '## Practice comparison',
  '',
  '- Jenkins Theory still shows Node 20 in the Docker-agent and shared-library examples. The Jenkins project summary shows the branch condition without quotes and instructs readers to quote it, while its lab uses the quoted form.',
  '- GitHub Actions Theory still describes a Node 18/20/22 matrix. The matrix lab already uses 22/24. Its workflow and artifact lab examples use major version tags, while the new Actions lesson teaches verified full-SHA pinning.',
  '- GitLab CI Theory still shows a Node 20 image. The new Learn runner example sets tags when creating the runner in GitLab and uses only the authentication token and executor options at registration.',
  '- Other CI/CD Tools and Pipeline as Code have no topic-specific entries in the current Practice Theory, Labs or Quiz data. Practice data was reviewed as a separate surface.',
  '',
  '## Command and configuration sources',
  '',
  '- **Jenkins and Docker** · Remote JSON requests, agent routing, pipeline syntax, encrypted credential binding, tagged library imports, Docker flags, named volumes and restart. [Jenkins Remote Access API](https://www.jenkins.io/doc/book/using/remote-access-api/) · [Jenkins node API source](https://github.com/jenkinsci/jenkins/blob/master/core/src/main/java/hudson/model/ComputerSet.java) · [Jenkins Docker installation](https://www.jenkins.io/doc/book/installing/docker/) · [Docker run](https://docs.docker.com/reference/cli/docker/container/run/) · [Docker volume create](https://docs.docker.com/reference/cli/docker/volume/create/) · [Docker restart](https://docs.docker.com/reference/cli/docker/container/restart/) · [Jenkins log viewing](https://www.jenkins.io/doc/book/system-administration/viewing-logs/) · [Declarative Pipeline syntax](https://www.jenkins.io/doc/book/pipeline/syntax/) · [Multibranch Pipelines](https://www.jenkins.io/doc/book/pipeline/multibranch/) · [Docker Pipeline](https://www.jenkins.io/doc/book/pipeline/docker/) · [Credential binding](https://www.jenkins.io/doc/pipeline/steps/credentials-binding/) · [Shared libraries](https://www.jenkins.io/doc/book/pipeline/shared-libraries/)',
  '- **GitHub Actions** · Event and job syntax, dependencies, matrix behavior, required checks, full-SHA pins, fork secrets, environments, OIDC and reusable workflows. [Workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax) · [Required checks](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches) · [Secure use](https://docs.github.com/en/actions/reference/security/secure-use) · [Secret behavior](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets) · [Environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments) · [OIDC](https://docs.github.com/en/actions/concepts/security/openid-connect) · [Reusable workflows](https://docs.github.com/en/actions/how-tos/reuse-automations/reuse-workflows) · [checkout](https://github.com/actions/checkout) · [setup-node](https://github.com/actions/setup-node) · [upload-artifact](https://github.com/actions/upload-artifact) · [gh run list](https://cli.github.com/manual/gh_run_list) · [gh run view](https://cli.github.com/manual/gh_run_view) · [gh pr checks](https://cli.github.com/manual/gh_pr_checks) · [gh secret set](https://cli.github.com/manual/gh_secret_set)',
  '- **GitLab CI** · Stages, artifacts, needs, tags, current token registration, workflow and job rules, protected environments, serialization and rollback. [CI/CD YAML](https://docs.gitlab.com/ci/yaml/) · [Runner migration](https://docs.gitlab.com/ci/runners/new_creation_workflow/) · [Runner registration](https://docs.gitlab.com/runner/register/) · [Workflow rules](https://docs.gitlab.com/ci/yaml/workflow/) · [Job rules](https://docs.gitlab.com/ci/jobs/job_rules/) · [Predefined variables](https://docs.gitlab.com/ci/variables/predefined_variables/) · [Protected environments](https://docs.gitlab.com/ci/environments/protected_environments/) · [Resource groups](https://docs.gitlab.com/ci/resource_groups/) · [Deployments](https://docs.gitlab.com/ci/environments/deployments/) · [glab ci lint](https://docs.gitlab.com/cli/ci/lint/) · [glab ci status](https://docs.gitlab.com/cli/ci/status/) · [glab ci trace](https://docs.gitlab.com/cli/ci/trace/)',
  '- **CircleCI, Azure DevOps and Bitbucket** · Configuration, local validation, dependencies and workspaces, pool and task inputs, Azure Repos validation policy, service connections, PR start conditions, caches, artifacts and Premium merge enforcement. [CircleCI config reference](https://circleci.com/docs/reference/configuration-reference/) · [CircleCI CLI](https://circleci.com/docs/guides/toolkit/circleci-cli/) · [CircleCI workspaces](https://circleci.com/docs/guides/orchestrate/workspaces/) · [Azure pools](https://learn.microsoft.com/en-us/azure/devops/pipelines/yaml-schema/pool?view=azure-pipelines) · [UseNode](https://learn.microsoft.com/en-us/azure/devops/pipelines/tasks/reference/use-node-v1?view=azure-pipelines) · [PublishTestResults](https://learn.microsoft.com/en-us/azure/devops/pipelines/tasks/reference/publish-test-results-v2?view=azure-pipelines) · [Azure Repos Git policies](https://learn.microsoft.com/en-us/azure/devops/pipelines/repos/azure-repos-git?view=azure-devops) · [Azure service connections](https://learn.microsoft.com/en-us/azure/devops/pipelines/library/service-endpoints?view=azure-devops) · [Bitbucket pipeline conditions](https://support.atlassian.com/bitbucket-cloud/docs/pipeline-start-conditions/) · [Bitbucket caches](https://support.atlassian.com/bitbucket-cloud/docs/cache-dependencies) · [Bitbucket artifacts](https://support.atlassian.com/bitbucket-cloud/docs/use-bitbucket-artifacts-in-step/) · [Bitbucket Premium merge enforcement](https://support.atlassian.com/bitbucket-cloud/docs/configure-a-projects-branch-restrictions/) · [Bitbucket shared configurations](https://support.atlassian.com/bitbucket-cloud/docs/share-pipelines-configurations/)',
  '- **Tekton and Argo** · Workspace sharing, log flags, workflow DAGs and validation, submit watch behavior, and the distinction between Argo workflows and reconciliation. [Tekton workspaces](https://tekton.dev/docs/pipelines/workspaces/) · [Tekton CLI logs](https://github.com/tektoncd/cli/blob/main/docs/cmd/tkn_pipelinerun_logs.md) · [Argo Workflow DAGs](https://argo-workflows.readthedocs.io/en/latest/walk-through/dag/) · [argo lint](https://argo-workflows.readthedocs.io/en/latest/cli/argo_lint/) · [argo submit](https://argo-workflows.readthedocs.io/en/latest/cli/argo_submit/) · [Argo CD](https://argo-cd.readthedocs.io/en/stable/)',
  '- **Pipeline as code** · YAML typing, GitLab anchors and includes, GitHub anchor and merge-key support, static linting and local emulation. [YAML 1.2.2](https://yaml.org/spec/1.2.2/) · [Ruby Psych](https://docs.ruby-lang.org/en/master/Psych.html) · [GitLab YAML optimization](https://docs.gitlab.com/ci/yaml/yaml_optimization/) · [GitLab includes](https://docs.gitlab.com/ci/yaml/includes/) · [GitLab Pipeline Editor](https://docs.gitlab.com/ci/pipeline_editor/) · [GitHub workflow reuse and anchors](https://docs.github.com/en/actions/concepts/workflows-and-actions/reusing-workflow-configurations) · [GitHub runner discussion of merge keys](https://github.com/actions/runner/issues/1182?timeline_page=2) · [actionlint usage](https://github.com/rhysd/actionlint/blob/main/docs/usage.md) · [act event replay](https://nektosact.com/usage/) · [act runner differences](https://nektosact.com/usage/runners.html)',
  '- **Shared shell commands** · Git staging, renaming, reviewing, tagging and pushing along with curl, npm install and the project test script. [Git add](https://git-scm.com/docs/git-add) · [Git mv](https://git-scm.com/docs/git-mv) · [Git diff](https://git-scm.com/docs/git-diff) · [Git tag](https://git-scm.com/docs/git-tag) · [Git push](https://git-scm.com/docs/git-push) · [curl options](https://curl.se/docs/manpage.html) · [npm ci](https://docs.npmjs.com/cli/commands/npm-ci/) · [npm test](https://docs.npmjs.com/cli/commands/npm-test/)',
  '',
  'The bare and quoted YAML examples were executed locally with Ruby Psych and printed `3.1` and `"3.10"` respectively. The remaining transcripts are illustrative. The private checkout repository, the example publish script, service connections, example release refs and hosted or cluster runs cannot be verified in this workspace. Full-commit-SHA placeholders deliberately require the reader to choose a real reviewed revision.',
  '',
  '[Baseline measurements](before/all.json) · [Updated measurements](after/all-extended.json)',
  '',
  'Source backup: `'+readFileSync(new URL('backup.txt',root),'utf8').trim()+'/cicd`.',
  '',
];
writeFileSync(new URL('verification.md', root),report.join('\n'));

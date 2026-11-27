# Task: Part 2 “CI/CD tools” (topics 6–10): content plus bigger, interactive diagrams

Run this **after** `CODEX_DIAGRAM_PROMPT.md` is done and verified. Reuse what it built.

## Scope (33 steps)
| Topic | File | Steps |
|---|---|---|
| `jenkins` | `src/lessons/ch02-tools.js` | 7 |
| `github-actions` | same | 7 |
| `gitlab-ci` | same | 6 |
| `other-ci-tools` | same | 7 |
| `pipeline-as-code` | same | 6 |

## UI/UX conditions
Apply sections **A (size and layout), B (camera), C (interaction), D (animation)**, the
**Constraints** and **Verify before reporting** from `CODEX_DIAGRAM_PROMPT.md` to these five topics.
Same flag, same thresholds (text ≥ 12px at 1440×900, ≥ 11px at 1280×720, ≥ 10px at 390×844;
typical node ≥ 140px at 1440). Topics 1–5 and 11–26 must not change.
One exception: lesson wording in these five topics **may** change, as described below.
Step names and order stay as they are.

## Content format (match topics 1–5)
- Move every step to `story()` from `_story.js`, with command guides in a new `_tools-guides.js`
  (one plain-language explanation per command, used by the walkthrough and node cards).
- Six beats per step: beat 1 is a visible failure (`state: 'down'`), then fix, then verification.
- At most 6 visible nodes per step (8 in a recap), in a compact two-row layout that passes the
  envelope and node-distance tests.
- Each step: two body paragraphs (over 60 characters each), one takeaway, 1–3 “what changed” items,
  transcript of at most 8 lines per beat, a status that changes on every beat.
- Keep accurate existing body text and expand where thin. `other-ci-tools` and `pipeline-as-code`
  now show 3 beats and 3 nodes in a straight line; rebuild them fully.
- Keep one running example: checkout 1.4.1, Asha and Ben, Node.js 24.
- Label all output as example output. Verify each command and config key against current official
  documentation, and report any you could not verify.

## Storyboards
Format: **Failure** → beats 2–6 · `commands` · *takeaway*

### 6. Jenkins
1. **Overview.** Build overloads the controller → webhook → controller queues → label matches → agent runs → result reported. `curl -s "$JENKINS_URL/computer/api/json"` · *Controller schedules, agents execute.*
2. **Install.** Container recreated without a volume loses jobs → mount `jenkins_home` → start LTS → unlock → select plugins → restart and confirm jobs remain. `docker run -d --name jenkins -p 127.0.0.1:8080:8080 -v jenkins_home:/var/jenkins_home jenkins/jenkins:lts-jdk21`, `docker logs jenkins` · *State lives in `jenkins_home`; back it up.*
3. **Jenkinsfile.** Web-form job changed with no review → commit Jenkinsfile → multibranch scan → Build → Test → Deploy only on `main`, with `post` failure reporting. `git add Jenkinsfile`, `agent`, `stages`, `when { branch 'main' }`, `post` · *The pipeline is reviewed with the code.*
4. **Agents.** Job waits: no agent has the label → inspect queue → add labelled agent → Docker agent image → job runs → workspace discarded. `agent { label 'linux' }`, `agent { docker { image 'node:24' } }` (needs Docker Pipeline plugin) · *Labels route work; images pin the toolchain.*
5. **Credentials.** Token committed in Jenkinsfile → revoke and rotate → store credential → `withCredentials` binding → masked log → restrict who can edit credentialed jobs. `withCredentials([string(credentialsId: 'registry-token', variable: 'TOKEN')])`, single-quoted `sh` so Groovy does not interpolate · *Masking is not a security boundary.*
6. **Shared libraries.** Same fix missed in one of two copies → create `vars/buildApp.groovy` → tag release → both repos load it → test a candidate version → roll forward. `@Library('acme-pipeline@v2.1') _`, `buildApp()` · *Version shared code like a dependency.*
7. **Recap.** Failed change → Jenkinsfile review → labelled agent → scoped credential → library version → verified deploy.

### 7. GitHub Actions
1. **Overview.** Pull request merges with no checks → add workflow → event fires → hosted runner → job result → required check blocks bad merge. `gh run list`, `gh pr checks` · *Events start workflows; branch rules enforce them.*
2. **Workflow file.** Deploy starts before test because jobs run in parallel → `on` → `jobs` → `runs-on` and `steps` → add `needs: test` → confirm order. `gh run view <run-id>` · *Order jobs with `needs`.*
3. **Actions.** Moving tag changes behaviour → review action source → `checkout` → `setup-node` with npm cache → `upload-artifact` → pin a full commit SHA. `actions/checkout`, `actions/setup-node`, `actions/upload-artifact` · *A full SHA is the immutable pin.* Never invent a SHA; look it up or write `<full-commit-sha>`.
4. **Secrets.** Fork pull request receives no deploy secret and the deploy fails → keep PR checks secret-free → environment secret → required reviewer → approved deploy → masked log. `environment: production`, `gh secret set DEPLOY_TOKEN --env production`, least-privilege `permissions:`; prefer OIDC for cloud access · *Do not run untrusted code with secrets.*
5. **Matrix.** Passes on Node 24, breaks users on Node 22 → define `[22, 24]` → fan out → one fails, `fail-fast: false` keeps the other → fix → both pass. `matrix.node` · *Test the versions you support.*
6. **Reusable.** Two repositories drift → `on: workflow_call` → declare inputs and secrets → caller `uses: org/repo/.github/workflows/node-ci.yml@v1` → both run → release v2 deliberately. *Reusable workflows are jobs; composite actions are steps.*
7. **Recap.** Event → ordered jobs → pinned action → protected secret → matrix → shared workflow.

### 8. GitLab CI
1. **Overview.** Push creates no pipeline because the file is misnamed → rename to `.gitlab-ci.yml` → lint → push → jobs created → logs read. `glab ci lint`, `glab ci status` · *One file defines the pipeline.*
2. **Stages.** Deploy waits on a slow unrelated job → `stages` → build → parallel unit and lint → `needs` shortcut → deploy. `stage:`, `needs: [build]`, `artifacts:` · *Stages order work; `needs` shortens the path.*
3. **Runners.** Job stuck pending: no runner matches tags → read tags → create runner and set tags in GitLab → register → Docker executor starts → job passes. `gitlab-runner register --url … --token "$RUNNER_TOKEN" --executor docker --docker-image node:24`, `tags: [docker, private]`. Note: the existing text passes `--tag-list` at registration; with authentication tokens, tags are set in GitLab. Fix this. *Tags select, executors run.*
4. **Rules.** Feature branch tries to deploy → inspect predefined variables → add `rules` → test included everywhere → deploy omitted on feature → included on default branch. `if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH`; add `workflow:rules` to avoid duplicate pipelines · *Rules are evaluated at pipeline creation.*
5. **Environments.** Two deploys overlap → name environment and URL → `resource_group` → automatic staging → manual protected production → deployment history and rollback. `environment:`, `resource_group: production`, `when: manual` · *A manual button is not access control; protect the environment.*
6. **Recap.** Lint → stages → matching runner → rules → protected environment → history.

### 9. Other CI/CD tools (same checkout test job everywhere)
1. **Overview.** Config copied between tools fails → list requirements → trigger → compute → config → evidence. `npm ci && npm test` · *Port the intent, then the syntax.*
2. **CircleCI.** `deploy` runs without tests → `version: 2.1` → docker executor → jobs → workflow `requires` → workspace passes the build. `circleci config validate`, `persist_to_workspace` · *Workflows order jobs.*
3. **Azure DevOps.** No agent has the demanded capability → pool → `UseNode@1` → script → publish result → service connection for deploy. `azure-pipelines.yml`, `pool: { vmImage: ubuntu-latest }`. For Azure Repos Git, PR validation uses a branch policy, not YAML `pr:`. *Agents, tasks, stages.*
4. **Bitbucket Pipelines.** PR merges untested → `pull-requests` → image → `caches` → `artifacts` → merge check. `bitbucket-pipelines.yml`; state which merge checks need a paid plan · *Config is per repository.*
5. **Tekton and Argo Workflows.** Plain pod loses files between steps → Tekton Task → Pipeline → PipelineRun with workspace → Argo Workflow DAG → read logs. Show two clearly separated lanes. `tkn pipelinerun logs <name> -f -n ci`, `argo lint workflow.yaml`, `argo submit workflow.yaml -n ci --watch` · *Argo Workflows is not Argo CD.*
6. **Choosing a tool.** Popular choice cannot reach the private network → code host → runner location → access and compliance → operating cost → small proof run. Add a comparison table in the guide panel: config file, runner term, reuse mechanism, hosting. No rankings or invented prices.
7. **Recap.** Revision → trigger → eligible compute → check → artifact → attached result.

### 10. Pipeline as code
1. **Overview.** Release rule changed in a UI, nobody knows why → commit config → diff → review → lint → run. `git diff -- .github/workflows/ci.yml` · *Review automation like code.*
2. **YAML essentials.** Unquoted `3.10` becomes `3.1` → mappings → lists → block scalar `|` → quote versions → lint. Highlight the offending line · *Quote values that must stay strings.*
3. **Templates, includes and anchors.** Copies drift → anchor within one file → GitLab `extends` → `include` pinned to a ref → GitHub reusable workflow → inspect expanded config. Verify current anchor and merge-key support per tool before writing it · *Pick the smallest reuse boundary.*
4. **Linting.** Typo found only after queueing → `actionlint` → `glab ci lint` → `circleci config validate` → fix → add lint as a required check. *Valid config can still fail at runtime.*
5. **Running locally.** Passes locally, fails hosted → run the script → `act pull_request` → compare images → note missing secrets and services → confirm with a hosted run. *Local runs approximate the hosted runner.*
6. **Recap.** Commit → review → lint → local check → hosted run → versioned reuse.

## Extra verification
- Update tests only where the new format requires it, and add Part 2 coverage like the
  foundations story tests (failure, recovery, command walkthrough for all 33 steps).
- Check `src/practice/*.json` for these topics still agrees with changed content; report mismatches.
- Finish and verify one topic before starting the next, beginning with `jenkins`.

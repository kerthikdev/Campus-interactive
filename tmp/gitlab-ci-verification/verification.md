# GitLab CI lesson verification

[Open the local production preview](http://127.0.0.1:4201/cicd/#/gitlab-ci/1)

The Overview was built and checked first. Each of the six steps introduces one node per beat across a six-beat story, from a failure through to a verified result. The lesson uses the existing interactive camera, keyboard controls, playback, and YAML drawer. An omitted deploy job is drawn with a dashed outline and muted colors.

## Diagram measurements

The sizes are measured across every step and beat in both themes, in CSS pixels.

| Viewport | Drawing area | Smallest SVG text | Narrowest cube |
| --- | --- | --- | --- |
| 1440 × 900 | 810 × 558 px | 18.0 px | 188.4 px |
| 1280 × 720 | 650 × 460 px | 14.4 px | 151.2 px |
| 390 × 844 | 346 × 523 px | 12.0 px | 100.2 px |

The 216-view Chromium run found no label overlaps, clipping, missing labels, arrows crossing unrelated nodes, page overflow, or console errors. At 1280 × 720 the playback bar’s lowest measured bottom was 708 px. The compact header hides the breadcrumb and subtitle to fit the diagram and playback above the fold. Intermediate status badges that would cover connecting arrows were removed. The same information stays in the metric cards and captions.

## Screenshots

The 72 screenshots cover the first and last beat of each step in both themes at all three requested sizes. Selected pairs are linked below. [First and last beat measurements](after/gitlab-ci.json) · [All beat measurements](after/gitlab-ci-extended.json)

| Step | What it teaches | 1440 × 900 light | 390 × 844 dark |
| --- | --- | --- | --- |
| 1. Overview | Find the pipeline file, lint it, push it, and confirm the test log. | [First](after/gitlab-ci-1-1-1440-light.png) · [Last](after/gitlab-ci-1-6-1440-light.png) | [First](after/gitlab-ci-1-1-390-dark.png) · [Last](after/gitlab-ci-1-6-390-dark.png) |
| 2. Stages | Order jobs with stages, save build artifacts, and use needs to start unit tests early. | [First](after/gitlab-ci-2-1-1440-light.png) · [Last](after/gitlab-ci-2-6-1440-light.png) | [First](after/gitlab-ci-2-1-390-dark.png) · [Last](after/gitlab-ci-2-6-390-dark.png) |
| 3. Runners | Match all job tags to a runner registered with an authentication token and run the test in Docker. | [First](after/gitlab-ci-3-1-1440-light.png) · [Last](after/gitlab-ci-3-6-1440-light.png) | [First](after/gitlab-ci-3-1-390-dark.png) · [Last](after/gitlab-ci-3-6-390-dark.png) |
| 4. Rules | Filter pipeline events, compare a feature merge request with a default-branch push, and distinguish omitted jobs from failures. | [First](after/gitlab-ci-4-1-1440-light.png) · [Last](after/gitlab-ci-4-6-1440-light.png) | [First](after/gitlab-ci-4-1-390-dark.png) · [Last](after/gitlab-ci-4-6-390-dark.png) |
| 5. Environments | Track history, serialize releases, and start production through a protected manual job. | [First](after/gitlab-ci-5-1-1440-light.png) · [Last](after/gitlab-ci-5-6-1440-light.png) | [First](after/gitlab-ci-5-1-390-dark.png) · [Last](after/gitlab-ci-5-6-390-dark.png) |
| 6. Recap | Follow the fixed checkout 1.4.1 pipeline through to the deployment record and health check. | [First](after/gitlab-ci-6-1-1440-light.png) · [Last](after/gitlab-ci-6-6-1440-light.png) | [First](after/gitlab-ci-6-1-390-dark.png) · [Last](after/gitlab-ci-6-6-390-dark.png) |

- [Reference capture](reference.png) · [Keyboard node details](node-card.png) · [Fullscreen](fullscreen.png)
- [Omitted deployment in light](omitted-light.png) · [Omitted deployment in dark](omitted-dark.png) · [Highlighted deploy dependencies](yaml-needs-dark.png)
- GitHub Actions Recap before and after matched in diagram geometry, labels, states, and metrics in light and dark. All 25 other course topic definitions matched the backup. [Before](github-actions-before-light.png) · [After](github-actions-after-light.png) · [Comparison log](scope.log)

## Tests and verification limits

- All 230 tests passed, including six-beat recovery, YAML explanations, and omitted-job coverage. [Test log](tests.log)
- Vite built into a temporary directory and reported a bundle-size warning. [Build log](build.log)
- Keyboard and interaction checks covered playback, seeking, node cards, Zoom/Fit, camera follow, pan, wheel behavior, phone pinch emulation, fullscreen, and reduced motion. [Keyboard log](keyboard.log) · [Interaction log](interaction.log)
- Ruby Psych parsed 21 displayed YAML excerpts and five complete illustrative configurations. GitLab CI Lint was not run. The examples were not executed in a project, and no runner was registered. Physical devices and other browser engines were outside the browser test. [YAML check](yaml.log)

## Practice differences

- Theory says a pipeline runs on every push, while this lesson shows a configurable CI file path and workflow rules that filter events.
- Runner Theory uses a single tag and older example images. Learn requires both docker and private and runs Node.js 24. The runner eligibility quiz agrees with Learn.
- The production lab uses a manual job outside rules with an explicit allow_failure override. That example is blocking and does not exercise resource groups or protected environments. The project asks for protected variables and a rollback but does not specify the Premium or Ultimate access control shown in Learn.
- Theory’s rollback description omits the need for a runnable prior deployment script and its inputs. [GitLab deployment rollback](https://docs.gitlab.com/ci/environments/deployments/#deployment-rollback)

## Sources

- [GitLab configuration path](https://docs.gitlab.com/ci/pipelines/settings/#specify-a-custom-cicd-configuration-file) · [YAML syntax](https://docs.gitlab.com/ci/yaml/) · [Artifact dependencies](https://docs.gitlab.com/ci/yaml/#needsartifacts)
- [Runner tags](https://docs.gitlab.com/ci/runners/configure_runners/#how-the-runner-uses-tags) · [Runner registration migration](https://docs.gitlab.com/ci/runners/new_creation_workflow/) · [Registration command](https://docs.gitlab.com/runner/register/) · [Docker executor](https://docs.gitlab.com/runner/executors/docker/)
- [Workflow rules](https://docs.gitlab.com/ci/yaml/workflow/) · [Job rules](https://docs.gitlab.com/ci/jobs/job_rules/) · [Predefined variables](https://docs.gitlab.com/ci/variables/predefined_variables/) · [Masked and protected variables](https://docs.gitlab.com/ci/variables/)
- [Resource groups](https://docs.gitlab.com/ci/resource_groups/) · [Protected environments and tiers](https://docs.gitlab.com/ci/environments/protected_environments/) · [Manual job defaults](https://docs.gitlab.com/ci/jobs/job_control/#types-of-manual-jobs)
- [glab ci lint](https://docs.gitlab.com/cli/ci/lint/) · [glab ci status](https://docs.gitlab.com/cli/ci/status/) · [glab ci view](https://docs.gitlab.com/cli/ci/view/) · [glab ci trace](https://docs.gitlab.com/cli/ci/trace/) · [git push](https://git-scm.com/docs/git-push) · [curl](https://curl.se/docs/manpage.html)

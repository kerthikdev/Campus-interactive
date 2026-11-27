# Other CI/CD Tools verification

[Open the lesson](http://127.0.0.1:4202/cicd/#/other-ci-tools/1)

The Overview was built and verified before steps 2–7. The existing story engine now displays each step as six captioned beats from failure to verified result. The Tekton and Argo rows are independent and rotate into separate columns on phones. The comparison table stacks its fields on small screens.

## Diagram measurements

These are the smallest rendered values across all 42 beats in both themes, in CSS pixels.

| Viewport | Drawing area | Smallest SVG text | Narrowest cube |
| --- | --- | --- | --- |
| 1440 × 900 | 810 × 558 px | 18.1 px | 189.3 px |
| 1280 × 720 | 650 × 460 px | 14.5 px | 151.9 px |
| 390 × 844 | 346 × 523 px | 12.0 px | 100.2 px |

Playwright Chromium checked 252 views. It found no diagram text or badge overlaps, clipped labels, arrows crossing unrelated nodes, horizontal page overflow, or console errors. At 1280 × 720, the playback bar was fully visible with its lowest measured edge at 692 px. This view uses the compact header, which hides the breadcrumb and subtitle to preserve the diagram height.

## Screenshots

The full set contains 84 first- and last-beat screenshots across three viewports and two themes. [First and last beat data](after/other-ci-tools.json) · [Every beat measurement](after/other-ci-tools-extended.json)

| Step | What it teaches | 1440 × 900 light | 390 × 844 dark |
| --- | --- | --- | --- |
| 1. Overview | Translate the job’s requirements and verify the result against the tested revision. | [First](after/other-ci-tools-1-1-1440-light.png) · [Last](after/other-ci-tools-1-6-1440-light.png) | [First](after/other-ci-tools-1-1-390-dark.png) · [Last](after/other-ci-tools-1-6-390-dark.png) |
| 2. CircleCI | Run on the Node.js 24 executor, persist the workspace, and order deploy after tests. | [First](after/other-ci-tools-2-1-1440-light.png) · [Last](after/other-ci-tools-2-6-1440-light.png) | [First](after/other-ci-tools-2-1-390-dark.png) · [Last](after/other-ci-tools-2-6-390-dark.png) |
| 3. Azure DevOps | Match an agent, run the Node.js 24 test, publish an artifact, and configure branch build validation. | [First](after/other-ci-tools-3-1-1440-light.png) · [Last](after/other-ci-tools-3-6-1440-light.png) | [First](after/other-ci-tools-3-1-390-dark.png) · [Last](after/other-ci-tools-3-6-390-dark.png) |
| 4. Bitbucket Pipelines | Trigger pull request checks, keep caches and artifacts separate, and enforce a passing build on Premium. | [First](after/other-ci-tools-4-1-1440-light.png) · [Last](after/other-ci-tools-4-6-1440-light.png) | [First](after/other-ci-tools-4-1-390-dark.png) · [Last](after/other-ci-tools-4-6-390-dark.png) |
| 5. Tekton and Argo Workflows | Compare two independent engines, share storage explicitly, and read the status and logs. | [First](after/other-ci-tools-5-1-1440-light.png) · [Last](after/other-ci-tools-5-6-1440-light.png) | [First](after/other-ci-tools-5-1-390-dark.png) · [Last](after/other-ci-tools-5-6-390-dark.png) |
| 6. Choosing a tool | Compare configuration, compute, reuse and hosting, then verify the team’s constraints with a trial. | [First](after/other-ci-tools-6-1-1440-light.png) · [Last](after/other-ci-tools-6-6-1440-light.png) | [First](after/other-ci-tools-6-1-390-dark.png) · [Last](after/other-ci-tools-6-6-390-dark.png) |
| 7. Recap | Record the actual tested commit and attach passing evidence and build output. | [First](after/other-ci-tools-7-1-1440-light.png) · [Last](after/other-ci-tools-7-6-1440-light.png) | [First](after/other-ci-tools-7-1-390-dark.png) · [Last](after/other-ci-tools-7-6-390-dark.png) |

- [Reference](reference.png) · [Keyboard node details](node-card.png) · [Fullscreen](fullscreen.png)
- [CircleCI YAML and file name](circleci-yaml-dark.png) · [Tekton and Argo lanes](kubernetes-lanes-light.png) · [Phone comparison](comparison-phone-dark.png)
- The GitLab CI Recap screenshots matched pixel-for-pixel in both themes. All 25 other topic definitions matched the backup. [GitLab before](gitlab-diagram-before-dark.png) · [GitLab after](gitlab-diagram-after-dark.png) · [Comparison log](scope.log)

## Tests and validation

- All 231 tests passed. The added test covers story order, positions, named transcripts, YAML explanations and independent Kubernetes lanes. [Test log](tests.log)
- Vite built into a temporary directory and reported a bundle-size warning. [Build log](build.log)
- Keyboard playback, node cards, pan and zoom, Fit, speed, seeking, mobile pinch emulation, reduced motion and fullscreen passed in Chromium. Physical devices and other browser engines were outside this check. [Keyboard log](keyboard.log) · [Interaction log](interaction.log)
- Ruby Psych parsed all 20 displayed YAML snippets and seven illustrative configuration files. Atlassian’s online validator marked the complete synthetic Bitbucket configuration valid. CircleCI, Azure Pipelines, Tekton, and Argo examples were checked against vendor documentation and parsed locally. Their vendor validators and live execution were outside this check. [YAML check](yaml.log) · [Atlassian validator result](bitbucket-validator.png) · [Atlassian validator](https://bitbucket.org/product/pipelines/validator)

## Practice audit

The Practice Theory, Labs, Projects and Quiz files have no entries for this topic. There were no topic-specific examples to compare.

## Vendor references

- [CircleCI configuration](https://circleci.com/docs/reference/configuration-reference/) · [Workspaces](https://circleci.com/docs/guides/orchestrate/workspaces/) · [CircleCI CLI](https://circleci.com/docs/guides/toolkit/circleci-cli/) · [CircleCI Node image](https://circleci.com/developer/images/image/cimg/node) · [Published 24.0.0 tag](https://hub.docker.com/v2/repositories/cimg/node/tags/24.0.0/)
- [Azure hosted agents](https://learn.microsoft.com/en-us/azure/devops/pipelines/agents/hosted) · [Self-hosted demands](https://learn.microsoft.com/en-us/azure/devops/pipelines/yaml-schema/pool-demands) · [UseNode](https://learn.microsoft.com/en-us/azure/devops/pipelines/tasks/reference/use-node-v1) · [Publish step](https://learn.microsoft.com/en-us/azure/devops/pipelines/yaml-schema/steps-publish) · [PR validation](https://learn.microsoft.com/en-us/azure/devops/pipelines/yaml-schema/pr) · [Service connections](https://learn.microsoft.com/en-us/azure/devops/pipelines/library/service-endpoints)
- [Bitbucket pull request pipelines](https://support.atlassian.com/bitbucket-cloud/docs/deploy-with-pull-requests/) · [Caches](https://support.atlassian.com/bitbucket-cloud/docs/cache-dependencies/) · [Artifacts](https://support.atlassian.com/bitbucket-cloud/docs/use-bitbucket-artifacts-in-step/) · [YAML anchors](https://support.atlassian.com/bitbucket-cloud/docs/yaml-anchors/) · [Premium merge checks](https://support.atlassian.com/bitbucket-cloud/docs/check-build-status-in-a-pull-request/)
- [Tekton Pipeline](https://tekton.dev/docs/pipelines/pipelines/) · [PipelineRun](https://tekton.dev/docs/pipelines/pipelineruns/) · [Workspaces](https://tekton.dev/docs/pipelines/workspaces/) · [Tekton CLI logs](https://github.com/tektoncd/cli/blob/main/docs/cmd/tkn_pipelinerun_logs.md)
- [Argo DAG](https://argo-workflows.readthedocs.io/en/latest/walk-through/dag/) · [Argo volumes](https://argo-workflows.readthedocs.io/en/latest/walk-through/volumes/) · [Argo lint](https://argo-workflows.readthedocs.io/en/latest/cli/argo_lint/) · [Argo submit](https://argo-workflows.readthedocs.io/en/latest/cli/argo_submit/) · [Argo logs](https://argo-workflows.readthedocs.io/en/latest/cli/argo_logs/) · [Argo CD](https://argo-cd.readthedocs.io/en/stable/)
- [Official Node.js Docker image](https://github.com/nodejs/docker-node) · [Published Node 24 tag](https://hub.docker.com/v2/repositories/library/node/tags/24/) · [npm ci](https://docs.npmjs.com/cli/v11/commands/npm-ci) · [git rev-parse](https://git-scm.com/docs/git-rev-parse)

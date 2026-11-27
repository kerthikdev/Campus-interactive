# CI/CD Learn verification

The CI/CD Learn page uses one playback clock for the diagram, caption, active chip, terminal and status row. Each step has a fixed camera sized across its beats, a fading grid, and keyboard-accessible beat buttons. Single-scene steps hide the caption and beat controls.

## Course coverage

| Topic | Steps | Beats |
|---|---:|---:|
| CI/CD Concepts | 6 | 23 |
| Pipeline Anatomy | 7 | 21 |
| Jenkins | 7 | 24 |
| GitHub Actions | 7 | 24 |
| GitLab CI | 6 | 20 |
| Testing and Quality Gates | 6 | 18 |
| Containers in CI | 7 | 22 |
| Artifacts and Versioning | 6 | 18 |
| Pipeline Security | 6 | 18 |
| Deployment Strategies | 6 | 23 |
| **Total** | **64** | **211** |

The 64 steps include 44 subtopics and 20 overview and recap steps. Beats are spaced 3.2 seconds apart. The DORA example animates the four historical metrics with illustrative team targets and mentions deployment rework rate in the guide. [DORA metrics](https://dora.dev/guides/dora-metrics/)

## Test results

- CI/CD passed all 57 Node tests, covering timing, pause and resume, seek and replay, caption and chip alignment, per-beat transcripts and metrics, visible references, node spacing, and sidebar structure. [Test output](tests.log)
- CI/CD and dashboard Vite builds passed. The dashboard emitted a chunk-size warning and the CI/CD build emitted a Tailwind content warning. [CI/CD build](build.log) · [Dashboard build](dashboard-build.log)
- Both local dashboard ports showed 10 topics, 44 subtopics, and 64 steps. Chromium verified the course link, progress, full screen, and reduced-motion replay. A browser fixture with a single scene hid the caption and chips, then restored both when navigating to an animated step. [Smoke test output](smoke.log)
- Chromium checked all 211 beats at 1440×900 in light mode and 390×844 in dark mode. There were zero detected text overlaps, clipped diagram nodes or labels, and terminal overflows. Automatic caption advance, a keyboard-selected beat, pause, replay, arrow navigation, search, cheatsheets, and the theory link were checked separately. [Browser output](browser-audit.log) · [Per-beat measurements](browser-results.json)
- Captured 60 stage screenshots covering the first, middle and last steps of each topic in both profiles. Reviewed the galleries and representative screenshots at full size. Screenshots show paused beats with transitions disabled. Playback behavior was exercised separately with transitions enabled. [Desktop gallery 1](desktop-light-gallery-1.jpg) · [Desktop gallery 2](desktop-light-gallery-2.jpg) · [Mobile gallery 1](mobile-dark-gallery-1.jpg) · [Mobile gallery 2](mobile-dark-gallery-2.jpg)

Dense diagrams have small SVG labels at 390 px. The caption, controls and terminal maintain their own readable text sizes. Taller lessons can scroll vertically to their step list or notes. Terminal examples were verified in the UI as illustrative transcripts, with tool syntax checked against primary documentation. [Jenkins Docker guide](https://www.jenkins.io/doc/book/installing/docker/) · [Docker CI caching](https://docs.docker.com/build/cache/backends/gha/) · [GitHub Actions reusable workflows](https://docs.github.com/en/actions/how-tos/reuse-automations/reuse-workflows) · [GitLab CI YAML](https://docs.gitlab.com/ci/yaml/) · [Kubernetes Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)

# CI/CD Learn verification

The Learn tab uses fixed cameras and straight connectors. The authored steps use two rows 290 px apart and columns up to 620 px apart. The CI/CD Concepts, Pipeline Anatomy and Build Systems routes retain their existing sidebar labels and step numbers.

## Diagram measurements

All measurements below come from Chromium at 1500 × 900. Reference scale uses the requested `min(870 / width, 285 / height)` formula. Measured scale uses the actual SVG viewport. The camera stays fixed through every beat of each step.

| Section and step | SVG viewBox (W × H) | Reference scale | Measured scale | Beats |
| --- | ---: | ---: | ---: | ---: |
| Software Delivery Basics /2 · SDLC and release flow | 883.2 × 549.1 | 0.519 | 0.574 | — |
| CI/CD Concepts /1 · Overview | 890.3 × 544.0 | 0.524 | 0.579 | 6 |
| CI/CD Concepts /2 · CI | 861.7 × 555.4 | 0.513 | 0.567 | 6 |
| CI/CD Concepts /3 · Delivery | 883.2 × 559.1 | 0.510 | 0.563 | 6 |
| CI/CD Concepts /4 · Deployment | 890.3 × 543.8 | 0.524 | 0.579 | 7 |
| CI/CD Concepts /5 · Benefits | 890.3 × 559.3 | 0.510 | 0.563 | 6 |
| CI/CD Concepts /6 · Recap | 890.3 × 548.9 | 0.519 | 0.574 | 6 |
| Pipeline Anatomy /1 · Overview | 883.2 × 549.1 | 0.519 | 0.574 | 6 |
| Pipeline Anatomy /2 · Triggers | 883.2 × 545.5 | 0.522 | 0.577 | 6 |
| Pipeline Anatomy /3 · Stages · jobs | 883.2 × 549.1 | 0.519 | 0.574 | 6 |
| Pipeline Anatomy /4 · Runners | 890.3 × 559.3 | 0.510 | 0.563 | 6 |
| Pipeline Anatomy /5 · Artifacts | 890.3 × 559.3 | 0.510 | 0.563 | 6 |
| Pipeline Anatomy /6 · Caching | 861.7 × 550.8 | 0.517 | 0.572 | 7 |
| Pipeline Anatomy /7 · Recap | 883.2 × 555.6 | 0.513 | 0.567 | 6 |
| Build Systems and Dependencies /1 · Overview | 883.2 × 549.1 | 0.519 | 0.574 | 6 |
| Build Systems and Dependencies /2 · Build tools | 876.0 × 545.4 | 0.523 | 0.578 | 6 |
| Build Systems and Dependencies /3 · Lockfiles and reproducibility | 872.9 × 531.9 | 0.536 | 0.592 | 6 |
| Build Systems and Dependencies /4 · Caching and mirrors | 883.2 × 515.6 | 0.553 | 0.611 | 6 |
| Build Systems and Dependencies /5 · Build once, run anywhere | 883.2 × 559.3 | 0.510 | 0.563 | 6 |
| Build Systems and Dependencies /6 · Recap | 883.2 × 549.1 | 0.519 | 0.574 | 6 |

## Browser coverage

Playwright checked all 116 beats at 1500 × 900, 1280 × 800 and 390 × 844, in light and dark, for 696 beat views. The checks found zero overlaps, clipped elements, connectors through nodes, omitted connector labels, split status words or console errors. Checks also covered the selected sidebar step, caption, status, terminal transcript, command guide, replay, pause, keyboard beat selection and the link to the next topic.

- **CI/CD Concepts** · 37 beats, 222 browser views. [Desktop light](concepts-1500.jpg) · [Phone dark](concepts-390.jpg)
- **Pipeline Anatomy** · 43 beats, 258 browser views. [Desktop light](pipelines-1500.jpg) · [Phone dark](pipelines-390.jpg)
- **Build Systems and Dependencies** · 36 beats, 216 browser views. [Desktop light](build-systems-1500.jpg) · [Phone dark](build-systems-390.jpg)

The screenshot galleries cover every diagram beat on desktop light and phone dark. Full stage samples also show metrics, captions, beat controls and the terminal at 1280 × 800. [Manual approval](concepts-1280-light.png) · [Parallel checks](pipelines-1280-dark.png) · [Artifact promotion](build-systems-1280-light.png)

## Tests and scope

- `npm test` passed all 183 tests. The regression checks cover the shared node envelope, two-row layout, labelled paths, beat timing, failure states and command guides.
- `npx vite build` succeeded. Vite reported a Tailwind content configuration warning and a 570 kB minified entry chunk.
- Browser verification used Chromium emulation. Physical phones, Safari and Firefox were outside the verification. The commands and outputs are simulated lesson examples.

## Teaching references

- The DORA scenes show four measures with illustrative checkout values and introduce the newer deployment rework measure. [DORA metrics history](https://dora.dev/insights/dora-metrics-history/)
- The deployment scene models a workflow that calls rollback after its health rule fires. [Kubernetes rollout undo](https://kubernetes.io/docs/reference/kubectl/generated/kubectl_rollout/kubectl_rollout_undo/)
- Pipeline and build examples follow the documented job dependency, cache and lockfile semantics. [GitHub Actions workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax) · [npm ci](https://docs.npmjs.com/cli/commands/npm-ci/)

# CI/CD camera verification

The fixed camera fits the union of every rendered beat. The old Git scenes spread visible nodes over extra rows and distant columns. The measured extremes came from those visible nodes and their attached badges. The new scenes reuse the same two rows and three columns. The GitFlow release and hotfix diagrams use separate beats, the conventional-commit mapping shares a slot, and the repository comparison uses compact groups.

Software Delivery’s Overview and Recap fold the repository into the commit handoff and combine testing with packaging. All captions, example commands, and command explanations are preserved. Shared slots now hide the outgoing occupant immediately so a fade cannot briefly draw two labels in the same place.

## Software Delivery Basics

| Step | ViewBox before | ViewBox after | Scale at 870 × 285 before → after |
| --- | ---: | ---: | ---: |
| 1. Overview | 1267.3 × 560.0 | 890.3 × 549.8 | 0.509 → 0.518 |
| 2. SDLC and release flow | 883.2 × 549.1 | 883.2 × 549.1 | 0.519 → 0.519 |
| 3. Environments | 883.2 × 559.3 | 883.2 × 559.3 | 0.510 → 0.510 |
| 4. Manual vs automated releases | 863.1 × 549.1 | 863.1 × 549.1 | 0.519 → 0.519 |
| 5. DevOps and shift-left | 861.7 × 539.1 | 861.7 × 539.1 | 0.529 → 0.529 |
| 6. Recap | 1267.3 × 560.0 | 890.3 × 549.8 | 0.509 → 0.518 |

## Git for CI/CD

| Step | ViewBox before | ViewBox after | Scale at 870 × 285 before → after |
| --- | ---: | ---: | ---: |
| 1. Overview | 1290.2 × 825.7 | 897.4 × 545.7 | 0.345 → 0.522 |
| 2. Branching strategies | 1231.6 × 957.2 | 861.7 × 534.3 | 0.298 → 0.533 |
| 3. Pull requests and protection | 1292.0 × 522.3 | 883.2 × 522.1 | 0.546 → 0.546 |
| 4. Conventional commits | 1219.4 × 1067.3 | 854.6 × 532.0 | 0.267 → 0.536 |
| 5. Webhooks | 1275.2 × 759.2 | 883.2 × 549.3 | 0.375 → 0.519 |
| 6. Monorepo vs polyrepo | 1340.8 × 817.0 | 890.3 × 532.1 | 0.349 → 0.536 |
| 7. Recap | 1290.2 × 825.7 | 897.4 × 545.7 | 0.345 → 0.522 |

The measured desktop canvas at 1500 × 900 was 870 × 315. The scale column uses the requested 870 × 285 comparison size. The new node-center spans range from about 600 to 620 px wide and 280 to 290 px tall.

## Verification

- The shared 660 × 300 test failed on all seven original Git steps and the two wide Software Delivery steps. It now applies to both sections and any future authored step with a command guide. It also checks the visible-slot limit.
- All 160 tests passed after the changes. The Vite build succeeded with Tailwind content and chunk-size warnings.
- Chromium checked 88 beats across both themes at 1500 × 900, 1280 × 800, and 390 × 844. The checks cover 528 views, fixed framing, visible nodes, labels, clipping, console errors, playback, pause, replay, chip selection, and transitions between reused slots.
- An additional 446 beat views across the other CI/CD topics passed the overlap and clipping checks. Safari, Firefox, and physical phones were outside verification.

[Git desktop gallery](git-for-cicd-1500.jpg) · [Git phone gallery](git-for-cicd-390.jpg) · [Software Delivery desktop gallery](software-delivery-1500.jpg) · [Software Delivery phone gallery](software-delivery-390.jpg)

[Baseline measurements](before.json) · [Final measurements](after.json) · [Git browser audit](git-browser.log) · [Software Delivery browser audit](delivery-browser.log) · [Regression tests](tests.log)

## Files changed

- Lesson layouts and node paths in src/lessons/git-for-cicd.js and src/lessons/software-delivery.js.
- Slot replacement in src/stage.js and src/styles.css.
- Shared regression guard and updated scene assertions in tests/lessons.test.mjs and tests/software-delivery.test.mjs.

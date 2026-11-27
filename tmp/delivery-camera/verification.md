# Software Delivery Basics camera verification

The dashboard on port 4170 was serving an older build. Its step 4 camera stretched from the manual restart badge at y = −365 to the third-row Deploy node at y = 350. Step 5 stretched from the elevated Security checks badge at y = −555 to the bottom of Shared alerts at y = 220. The fixed camera correctly fitted the full set of beats. The development source already put those scenes on two rows, but their node centers were still 1,100 px and 690 px wide.

Both scenes now use two rows of three nodes. In [Manual vs automated releases](http://localhost:4170/cicd/#/software-delivery/4), the automated lane shows the failed test, reviewer approval, and the final smoke check in separate beats. In [DevOps and shift-left](http://localhost:4170/cicd/#/software-delivery/5), the Early checks node shows lint, unit tests, and scanning in sequence. The feedback arrow connects Operations to Development.

| Step | Served viewBox before | Served viewBox after | Scale before → after at 870 × 285 |
| --- | ---: | ---: | ---: |
| 1. Overview | 1267.3 × 560.0 | 1267.3 × 560.0 | 0.509 → 0.509 |
| 2. SDLC and release flow | 883.2 × 549.1 | 883.2 × 549.1 | 0.519 → 0.519 |
| 3. Environments | 883.2 × 559.3 | 883.2 × 559.3 | 0.510 → 0.510 |
| 4. Manual vs automated releases | 1186.4 × 759.3 | 863.1 × 549.1 | 0.375 → 0.519 |
| 5. DevOps and shift-left | 911.8 × 819.1 | 861.7 × 539.1 | 0.348 → 0.529 |
| 6. Recap | 1267.3 × 560.0 | 1267.3 × 560.0 | 0.509 → 0.509 |

Chromium measured the actual canvas at 870 × 315 in the 1500 × 900 viewport. At that size, steps 4 and 5 moved from 0.415 and 0.385 to 0.574 and 0.584. The table uses the requested 870 × 285 reference to compare directly with the reported measurements. Overview and Recap retain the room needed for the customer laptop and the labelled eight-node circuit, and both reach 0.509 at the reference size.

## Checks

- All 166 tests passed. The node-position limit is 660 × 300 across all beats, with a 1,000 px width allowance for the existing Overview and Recap circuit. The limit also applies to newly authored fixed-camera steps with command walkthroughs.
- Vite rebuilt the served CI/CD course. The build reports Tailwind content and chunk-size warnings.
- Chromium checked all 40 beats at 1500 × 900, 1280 × 800, and 390 × 844 in both themes. All 240 views passed the geometry and overflow checks with zero clipping, overlaps, or console errors. All connector labels remained present in steps 4 and 5. The runs also exercised play, pause, replay, and beat selection. Safari, Firefox, and physical phones were outside this verification.
- The camera-size screen covered the other 160 CI/CD steps. The existing Git for CI/CD steps 1, 2, 4, 5, 6, and 7 fell below 0.50 at the reference size. Every later topic met the scale threshold in this screen. The compact node-position limit and the rendered scale measure different things.

[Desktop comparison](desktop-scale-comparison.jpg) · [Step 4 on mobile](beats/390-4-7.png) · [Step 5 on mobile](beats/390-5-7.png)

[Camera measurements before](before.json) · [Camera measurements after](after.json) · [Per-beat browser results](browser-results.json) · [Later-step camera screen](course-audit.json) · [Tests](tests.log) · [Build](build.log)

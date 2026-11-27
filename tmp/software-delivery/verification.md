# Software Delivery Basics verification

[Open the lesson](http://localhost:4170/cicd/#/software-delivery/1)

| Step | Beats | What the scene teaches |
| --- | ---: | --- |
| 1. Overview | 7 | An untracked server copy fails. The checkout team traces the fix from report through build, test, deploy, and customer verification. |
| 2. SDLC and release flow | 7 | The six phases are linked in a loop. Operational feedback returns to planning after the verified release. |
| 3. Environments | 6 | One checkout package moves through development, test, staging, and production. Each handoff checks the same example digest. |
| 4. Manual vs automated releases | 7 | The two release paths stay visible together. A required test failure blocks the automatic release until a corrected revision passes and is approved. |
| 5. DevOps and shift-left | 7 | Development and operations share release and monitoring ownership. Lint, unit tests, and security checks run earlier, with illustrative repair times. |
| 6. Recap | 6 | The lesson follows checkout 1.4.1 around the full loop and links to Git for CI/CD. |

## Checks

- 150 CI/CD tests passed. Tests cover step URLs and labels, failure-first scenes, 2.6-second timing, command walkthrough completeness, transcript limits, edge and state references, spacing, the SDLC loop, and the blocked release.
- Vite built the CI/CD app. It reports Tailwind content and chunk-size warnings.
- Chromium checked all 40 beats in light and dark mode at 1440, 1280, and 390 px. The checks included stable camera bounds, label and badge collisions, clipping, matching status and terminal output, and no console errors. Playback, keyboard selection, pause, replay, and navigation into Git for CI/CD were exercised separately.
- Sampled the first, middle and final steps in each of the other 25 CI/CD topics on desktop and mobile. Those 464 beat views passed the geometry and overflow checks.
- Visually compared Linux Basics steps 1–5 with the rebuilt lesson. Reviewed the screenshot sheets for all 40 beats on desktop and mobile.
- The example commands were reviewed for syntax. They were presented as transcripts and were not executed against checkout servers. Safari and Firefox were outside this check. Diagram labels get small at 390 px when both lanes are visible. The Diagram stages list shows the same stage names as readable text.

[CI/CD tests](tests.log) · [Build](build.log) · [Chromium audit](browser.log) · [Other CI/CD sections](other-sections.log)

## Screenshots

- Desktop light mode: [Steps 1–3](1440-steps-1-3.jpg) · [Steps 4–6](1440-steps-4-6.jpg)
- Mobile dark mode: [Steps 1–3](390-steps-1-3.jpg) · [Steps 4–6](390-steps-4-6.jpg)
- [Blocked release](release-blocked.png) · [Command walkthrough](command-walkthrough.png) · [Reference comparison](reference.jpg)

The command examples use documented behavior for [Git branches](https://git-scm.com/docs/git-switch.html) and [curl HTTP failures](https://curl.se/docs/manpage.html).

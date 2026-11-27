# CI/CD interactive diagrams verification

Software Delivery Basics was resized and checked first. Beat-follow framing and controls were verified there before the other four lessons opted in. All 32 steps keep their original wording, routes, sidebar order and progress data.

## Before and after

| Measurement | Before | After | Target |
| --- | ---: | ---: | ---: |
| Smallest SVG text at 1440 × 900 | 7.04 px | 16.94 px | ≥ 12 px |
| Smallest SVG text at 1280 × 720 | 5.70 px | 11.39 px | ≥ 11 px |
| Smallest SVG text at 390 × 844 | 4.82 px | 11.65 px | ≥ 10 px |
| Diagram at 1440 × 900 | 810 × 315 px | 810 × 558 px | About 62% of viewport height |
| Diagram at 1280 × 720 | 650 × 255 px | 650 × 375 px | Playback controls fit |
| Typical node width at 1440 × 900 | 95.16 px | 185.97 px | ≥ 140 px |
| Fullscreen diagram height at 1440 × 900 | 487 px | 645 px | Available card height |
| Build Systems /3 first beat node width as a share of canvas | 33.9% | 70.2% | — |
| Build Systems /3 first beat centre offset | 92.7 px left | 28.0 px right | — |

SVG text is measured in CSS pixels using the transform from SVG coordinates to the viewport. Typical node width is the median of the per-frame node-outline medians. The reference was rendered in Chromium at 1440 × 900 and measured 804 × 536 px. [Reference screenshot](before/reference.png) · [Request Lifecycle reference](https://designed-to-scale.vercel.app/#/request-lifecycle/3)

## Screenshots

| Scene | Original | Updated |
| --- | --- | --- |
| Software Delivery Basics | [Before](before/software-delivery-2-7-1440-light.png) | [After](after/software-delivery-2-7-1440-light.png) |
| Git for CI/CD | [Before](before/git-for-cicd-2-7-1440-light.png) | [After](after/git-for-cicd-2-7-1440-light.png) |
| CI/CD Concepts | [Before](before/concepts-5-6-1440-light.png) | [After](after/concepts-5-6-1440-light.png) |
| Pipeline Anatomy | [Before](before/pipelines-3-6-1440-light.png) | [After](after/pipelines-3-6-1440-light.png) |
| Build Systems and Dependencies | [Before](before/build-systems-3-1-1440-light.png) | [After](after/build-systems-3-1-1440-light.png) |
| Build Systems on a 390 px phone | [Before](before/build-systems-3-1-390-dark.png) | [After](after/build-systems-3-1-390-dark.png) |
| Fullscreen at 1440 × 900 | [Before](before/fullscreen.png) | [After](after/fullscreen.png) |
| Jenkins scope check | [Before](before/jenkins-1-1-1440-light.png) | [After](after/jenkins-1-1-1440-light.png) |

[Keyboard-opened node card](after/node-card.png)

## Browser and build checks

- **First and last beat** · 384 views at all three sizes in light and dark, 0 with geometry issues, 0 with omitted connector labels, 0 with horizontal page overflow and 0 console errors.
- **Every beat** · 1224 views at all three sizes in light and dark, 0 with geometry issues, 0 with omitted connector labels, 0 with horizontal page overflow and 0 console errors.
- At 1280 × 720, the first- and last-beat playback bars end at or above y = 707 px with the page at the top.
- Keyboard-only navigation, card open and close, replay, seek, speed, animated camera follow, wheel scrolling, modifier-wheel zoom, drag, touch pinch, Fit, fullscreen, transcript persistence and reduced motion passed in Chromium.
- Jenkins /1 was checked against the original screenshot. The shared diagram changes are enabled only for sections 1–5.
- All 187 tests passed. The existing 660 × 300 envelope check stayed in place. The two-row test now checks the compact 216 px spacing for the enhanced lessons.
- Vite built to an external temporary directory. It reported warnings for Tailwind content configuration and an entry bundle over 500 kB.
- Browser verification used Chromium. Physical touch devices, Safari and Firefox were outside this run.

[Original measurements](before/all.json) · [Updated first and last beats](after/all.json) · [Updated all beats](after/all-extended.json)

Source backup lives at `/tmp/learnhub-cicd-before.xJ1uYO/cicd`.

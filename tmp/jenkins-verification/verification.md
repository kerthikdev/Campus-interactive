# Jenkins verification

The Overview passed its size and keyboard checks before the recap copy was updated. The existing seven steps were then checked together. The recap takeaway reads “Reviewed code, eligible agent, scoped secret, pinned library, checked result.”

| Viewport | Overview minimum text | All seven minimum text | Target |
| --- | ---: | ---: | ---: |
| 1440 × 900 | 17.75 px | 17.66 px | ≥ 12 px |
| 1280 × 720 | 12.68 px | 11.88 px | ≥ 11 px |
| 390 × 844 | 12.80 px | 12.39 px | ≥ 10 px |

At 1440 × 900, the median of the per-frame node-width medians was 206.00 px against the 140 px target. The canvas was 810 × 558 px, and the bottom of the playback bar was at or above y = 692 px at 1280 × 720.

Playwright checked the first and last beats of all seven steps at three viewports in light and dark for **84 views**. It found zero clipped or overlapping labels, missing connector labels, arrows passing through unrelated nodes, horizontal page overflow, or console errors.

A keyboard-only pass covered Space, previous and next beat, Tab focus, Enter to open a node card, Escape to close it and restore focus, zoom, and Fit. [Keyboard-opened node card](node-card.png)

## Screenshots

| Step | Desktop light | Desktop light | Phone dark | Phone dark |
| --- | --- | --- | --- | --- |
| 1. Overview | [First](after/jenkins-1-1-1440-light.png) | [Last](after/jenkins-1-6-1440-light.png) | [First](after/jenkins-1-1-390-dark.png) | [Last](after/jenkins-1-6-390-dark.png) |
| 2. Install | [First](after/jenkins-2-1-1440-light.png) | [Last](after/jenkins-2-6-1440-light.png) | [First](after/jenkins-2-1-390-dark.png) | [Last](after/jenkins-2-6-390-dark.png) |
| 3. Jenkinsfile | [First](after/jenkins-3-1-1440-light.png) | [Last](after/jenkins-3-6-1440-light.png) | [First](after/jenkins-3-1-390-dark.png) | [Last](after/jenkins-3-6-390-dark.png) |
| 4. Agents | [First](after/jenkins-4-1-1440-light.png) | [Last](after/jenkins-4-6-1440-light.png) | [First](after/jenkins-4-1-390-dark.png) | [Last](after/jenkins-4-6-390-dark.png) |
| 5. Credentials | [First](after/jenkins-5-1-1440-light.png) | [Last](after/jenkins-5-6-1440-light.png) | [First](after/jenkins-5-1-390-dark.png) | [Last](after/jenkins-5-6-390-dark.png) |
| 6. Shared libraries | [First](after/jenkins-6-1-1440-light.png) | [Last](after/jenkins-6-6-1440-light.png) | [First](after/jenkins-6-1-390-dark.png) | [Last](after/jenkins-6-6-390-dark.png) |
| 7. Recap | [First](after/jenkins-7-1-1440-light.png) | [Last](after/jenkins-7-6-1440-light.png) | [First](after/jenkins-7-1-390-dark.png) | [Last](after/jenkins-7-6-390-dark.png) |

[Recap with the five-point takeaway](recap-with-takeaway.png)

## Regression and build

- **228 tests passed.** The existing Jenkins tests cover the seven step labels, failure to recovery, and explanations for every command. The new recap test checks the takeaway and beat order.
- The GitHub Actions workflow-file diagram matched the prior build pixel for pixel in both themes. [Light before](github-actions-before-light.png) · [Light after](github-actions-after-light.png) · [Dark before](github-actions-before-dark.png) · [Dark after](github-actions-after-dark.png)
- Vite built with an external temporary output directory. Tailwind content configuration and the large entry chunk still produced warnings.
- Chromium and emulated phone dimensions were used. Physical devices, Safari, Firefox, and a live Jenkins controller were outside this verification.

[Overview measurements](overview/jenkins.json) · [All seven measurements](after/jenkins.json)

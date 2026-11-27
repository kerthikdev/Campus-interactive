# CI/CD diagram sizing verification

[Open the local production preview](http://127.0.0.1:4212/cicd/#/software-delivery/1)

The approved Software Delivery and Jenkins proportions now apply across 26 CI/CD topics and the archived Quality Gates lesson. The stage uses each step’s complete beat sequence to decide its scale. It centers the visible scene while keeping that scale during playback. Older diagrams fold long rows into a compact layout, and phones use portrait arrangements. Lesson content matches the backup.

## Measurements at default zoom

Measured in CSS pixels across the first and last beats of all 172 steps. The smallest text column shows the smallest SVG text found at each size.

| Viewport | Diagram height | Node width range | Main label range | Smallest text |
| --- | --- | --- | --- | --- |
| 1920 × 1080 | 512.0 px | 148.9–149.0 px | 17.0 px | 15.2 px |
| 1440 × 900 | 416.0 px | 127.1–133.8 px | 14.5–15.2 px | 13.0 px |
| 1280 × 720 | 320.0 px | 118.4–120.1 px | 13.5–13.7 px | 12.1 px |
| 390 × 844 | 412.0 px | 90.6–100.9 px | 12.1–13.4 px | 11.6 px |

Playwright Chromium checked 1,376 light-theme views in total. It detected no out-of-range values, clipping, node or label overlaps, horizontal page overflow, or console errors. All checked desktop views fit the metrics, caption, and playback controls. Node width stayed within the 5% beat-to-beat limit, and the transcript drawer was closed by default. The dark spot check covered 232 views of Software Delivery, Jenkins, GitHub Actions, Capstone, and the archive.

## Screenshots

- [1440 × 900 side-by-side comparison](comparison-1440-light.png)
- [1280 × 720 side-by-side comparison](comparison-1280-light.png)
- [1440 × 900 dark spot check](comparison-1440-dark.png) · [1280 × 720 dark spot check](comparison-1280-dark.png)
- [Fullscreen at 1440 × 900](fullscreen.png) · [Software Delivery viewport at 1280 × 720](light-software-delivery-1280-viewport.png) · [Jenkins viewport at 1440 × 900](light-jenkins-1440-viewport.png)

Linux ran separately in Chromium as the visual reference for Basics and Commands. The comparisons also include Software Delivery, Jenkins, and GitHub Actions.

## Checks and limits

- All 232 unit tests passed. The temporary Vite build succeeded with a bundle-size warning. [Tests](course-test.log) · [Build](build.log)
- Keyboard beat controls, node cards, zoom, drag to pan, Fit, viewport resize, and the archived transcript drawer passed the browser smoke test. Fullscreen measured 639.0 px tall with a 182.4 px maximum node in the sample. [Interaction results](interaction.log)
- The automated coverage was Playwright Chromium at the four requested viewport sizes. Safari, Firefox, physical phones, and every intermediate beat of every step were outside the full audit.
- [1920 measurements](final-1920.json) · [1440 measurements](final-1440.json) · [1280 measurements](final-1280.json) · [390 measurements](final-390.json) · [Dark measurements](dark.json)

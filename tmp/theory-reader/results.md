# Linux Theory reader verification

The live reader was measured on five topics at 1920, 1710, 1440, 1280, 1024, 768, and 390 pixels wide, at a height of 895 pixels. Each topic and viewport was checked in light and dark themes. Chromium produced the 70 before and 70 after measurements.

## Representative changes at 1710 × 895, Numeric mode

| Measure | Before | After |
| --- | ---: | ---: |
| Reading pane starts | 282 px | 109 px |
| Available reading content width | 661 px | 978 px |
| Left / right reading gutter | 275 / 275 px | 31 / 41 px |
| Left tree / right rail | 235 / 180 px | 248 / 340 px |
| Outer Practice scroll range | 658 px | 0 px |

## Before and after screenshots

| View | Before | After |
| --- | --- | --- |
| 1710 px · light | [Before](/Users/kerthik/Downloads/Playground/learnhub/tmp/theory-reader/before-1710-light.png) | [After](/Users/kerthik/Downloads/Playground/learnhub/tmp/theory-reader/after-1710-light.png) |
| 1710 px · dark | [Before](/Users/kerthik/Downloads/Playground/learnhub/tmp/theory-reader/before-1710-dark.png) | [After](/Users/kerthik/Downloads/Playground/learnhub/tmp/theory-reader/after-1710-dark.png) |
| 390 px · light | [Before](/Users/kerthik/Downloads/Playground/learnhub/tmp/theory-reader/before-390-light.png) | [After](/Users/kerthik/Downloads/Playground/learnhub/tmp/theory-reader/after-390-light.png) |
| 390 px · dark | [Before](/Users/kerthik/Downloads/Playground/learnhub/tmp/theory-reader/before-390-dark.png) | [After](/Users/kerthik/Downloads/Playground/learnhub/tmp/theory-reader/after-390-dark.png) |

## Browser coverage

- All 70 after cases showed both notes cards and fit horizontally. All 50 cases at 1024 px and wider kept scrolling inside the panes. At 1440 px and wider, measured reading gutters were 30–41 px per side.
- Chromium confirmed scroll progress, read completion, returning to a saved scroll position, automatic heading focus, scroll-spy, keyboard navigation, search, copying the takeaway command, and drawer selection. A short desktop viewport forced genuine overflow in all three panes and verified that scrolling each pane left the others in place.
- Chromium, Firefox, and WebKit passed the desktop smoke checks in both themes and the 390 px drawer test. The full five-page matrix used Chromium. Platform-level Safari application UI, physical touch devices, and screen-reader announcements were outside this verification.
- At 1710 px normal-text contrast on the reading, Key notes, and Takeaway surfaces measured at least 6.22:1 across both themes. The reading status measured at least 4.71:1. This was a sampled contrast check.
- Code and table overflow stayed within its own focusable wrapper. Short rails did not need vertical scrolling at the standard height, and Firefox’s overlay scroll position was verified on overflowing panes.

## Key notes coverage

| Module | Pages with notes / pages |
| --- | ---: |
| m01 | 68/68 |
| m02 | 61/61 |
| m03 | 52/52 |
| m04 | 75/75 |
| m05 | 85/85 |
| m06 | 83/83 |
| m07 | 101/101 |
| m08 | 67/67 |
| m09 | 76/76 |
| m10 | 4/4 |
| m11 | 5/5 |
| m12 | 4/4 |
| m13 | 4/4 |
| m14 | 4/4 |
| m15 | 4/4 |
| m16 | 4/4 |
| **Total** | **697 / 697** |

Counts include the 39 supplemental lesson routes. Notes were drafted from each source page and reviewed for short or misleading takeaways, sparse examples, repeated wording, and incomplete command snippets. The automated validator checks source grounding and coverage. It cannot verify the factual meaning of every summary.

## Changed files

- `src/labs.js` mounts the compact toolbar on Linux topic routes.
- `src/theory-reader.js` adds the rail, content progress, navigation and per-topic scroll restoration.
- `src/theory.css` defines the responsive reader, pane scrolling, and themed scrollbar presentation.
- `src/theory.js` lazily loads the module’s notes.
- `src/theory-data/keynotes/m01.json` through `m16.json` hold the new notes and takeaways.
- `scripts/validate-keynotes.mjs` and `tests/keynotes.test.mjs` enforce coverage and content constraints.
- `site/linux/` was refreshed by the normal Vite build.

## Final commands

- `npm test` · 942 passed, zero failures, including original theory reconstruction.
- `npm run build` · passed. Vite reported a chunk-size warning for the existing main bundle.
- `node scripts/validate-keynotes.mjs` · 697 pages across 16 modules.

## Viewport measurements

Widths are CSS pixels. Reading percentage is the reading pane width divided by the reader layout width. Reading content width is the measured first prose or heading box. Compact notes are in the reading flow at 768 px and 390 px, so those widths have no separate rail.

| Topic | Width | Theme | Layout | Tree / reading / rail | Reading % | Content before → after | Reading gutters before → after |
| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: |
| m01/overview/s1 | 1920 | dark | 1718 | 248 / 1106 / 340 | 64.4% | 661 → 1034 | 380 / 380 → 31 / 41 |
| m01/overview/s1 | 1920 | light | 1718 | 248 / 1106 / 340 | 64.4% | 661 → 1034 | 380 / 380 → 31 / 41 |
| m01/overview/s1 | 1710 | dark | 1662 | 248 / 1050 / 340 | 63.2% | 661 → 978 | 275 / 275 → 31 / 41 |
| m01/overview/s1 | 1710 | light | 1662 | 248 / 1050 / 340 | 63.2% | 661 → 978 | 275 / 275 → 31 / 41 |
| m01/overview/s1 | 1440 | dark | 1392 | 248 / 780 / 340 | 56.0% | 661 → 710 | 140 / 140 → 30 / 40 |
| m01/overview/s1 | 1440 | light | 1392 | 248 / 780 / 340 | 56.0% | 661 → 710 | 140 / 140 → 30 / 40 |
| m01/overview/s1 | 1280 | dark | 1232 | 248 / 653 / 307 | 53.0% | 661 → 590 | 60 / 60 → 27 / 37 |
| m01/overview/s1 | 1280 | light | 1232 | 248 / 653 / 307 | 53.0% | 661 → 590 | 60 / 60 → 27 / 37 |
| m01/overview/s1 | 1024 | dark | 978 | — / 706 / 260 | 72.2% | 661 → 653 | 35 / 35 → 21 / 31 |
| m01/overview/s1 | 1024 | light | 978 | — / 706 / 260 | 72.2% | 661 → 653 | 35 / 35 → 21 / 31 |
| m01/overview/s1 | 768 | dark | 726 | — / 726 / — | 100.0% | 439 → 684 | 24 / 24 → 21 / 21 |
| m01/overview/s1 | 768 | light | 726 | — / 726 / — | 100.0% | 439 → 684 | 24 / 24 → 21 / 21 |
| m01/overview/s1 | 390 | dark | 348 | — / 348 / — | 100.0% | 316 → 318 | 16 / 16 → 15 / 15 |
| m01/overview/s1 | 390 | light | 348 | — / 348 / — | 100.0% | 316 → 318 | 16 / 16 → 15 / 15 |
| m01/p5/s1 | 1920 | dark | 1718 | 248 / 1106 / 340 | 64.4% | 661 → 1034 | 380 / 380 → 31 / 41 |
| m01/p5/s1 | 1920 | light | 1718 | 248 / 1106 / 340 | 64.4% | 661 → 1034 | 380 / 380 → 31 / 41 |
| m01/p5/s1 | 1710 | dark | 1662 | 248 / 1050 / 340 | 63.2% | 661 → 978 | 275 / 275 → 31 / 41 |
| m01/p5/s1 | 1710 | light | 1662 | 248 / 1050 / 340 | 63.2% | 661 → 978 | 275 / 275 → 31 / 41 |
| m01/p5/s1 | 1440 | dark | 1392 | 248 / 780 / 340 | 56.0% | 661 → 710 | 140 / 140 → 30 / 40 |
| m01/p5/s1 | 1440 | light | 1392 | 248 / 780 / 340 | 56.0% | 661 → 710 | 140 / 140 → 30 / 40 |
| m01/p5/s1 | 1280 | dark | 1232 | 248 / 653 / 307 | 53.0% | 661 → 590 | 60 / 60 → 27 / 37 |
| m01/p5/s1 | 1280 | light | 1232 | 248 / 653 / 307 | 53.0% | 661 → 590 | 60 / 60 → 27 / 37 |
| m01/p5/s1 | 1024 | dark | 978 | — / 706 / 260 | 72.2% | 661 → 653 | 35 / 35 → 21 / 31 |
| m01/p5/s1 | 1024 | light | 978 | — / 706 / 260 | 72.2% | 661 → 653 | 35 / 35 → 21 / 31 |
| m01/p5/s1 | 768 | dark | 726 | — / 726 / — | 100.0% | 439 → 684 | 24 / 24 → 21 / 21 |
| m01/p5/s1 | 768 | light | 726 | — / 726 / — | 100.0% | 439 → 684 | 24 / 24 → 21 / 21 |
| m01/p5/s1 | 390 | dark | 348 | — / 348 / — | 100.0% | 316 → 318 | 16 / 16 → 15 / 15 |
| m01/p5/s1 | 390 | light | 348 | — / 348 / — | 100.0% | 316 → 318 | 16 / 16 → 15 / 15 |
| m03/p1/s3 | 1920 | dark | 1718 | 248 / 1106 / 340 | 64.4% | 661 → 1034 | 380 / 380 → 31 / 41 |
| m03/p1/s3 | 1920 | light | 1718 | 248 / 1106 / 340 | 64.4% | 661 → 1034 | 380 / 380 → 31 / 41 |
| m03/p1/s3 | 1710 | dark | 1662 | 248 / 1050 / 340 | 63.2% | 661 → 978 | 275 / 275 → 31 / 41 |
| m03/p1/s3 | 1710 | light | 1662 | 248 / 1050 / 340 | 63.2% | 661 → 978 | 275 / 275 → 31 / 41 |
| m03/p1/s3 | 1440 | dark | 1392 | 248 / 780 / 340 | 56.0% | 661 → 710 | 140 / 140 → 30 / 40 |
| m03/p1/s3 | 1440 | light | 1392 | 248 / 780 / 340 | 56.0% | 661 → 710 | 140 / 140 → 30 / 40 |
| m03/p1/s3 | 1280 | dark | 1232 | 248 / 653 / 307 | 53.0% | 661 → 590 | 60 / 60 → 27 / 37 |
| m03/p1/s3 | 1280 | light | 1232 | 248 / 653 / 307 | 53.0% | 661 → 590 | 60 / 60 → 27 / 37 |
| m03/p1/s3 | 1024 | dark | 978 | — / 706 / 260 | 72.2% | 661 → 653 | 35 / 35 → 21 / 31 |
| m03/p1/s3 | 1024 | light | 978 | — / 706 / 260 | 72.2% | 661 → 653 | 35 / 35 → 21 / 31 |
| m03/p1/s3 | 768 | dark | 726 | — / 726 / — | 100.0% | 439 → 684 | 24 / 24 → 21 / 21 |
| m03/p1/s3 | 768 | light | 726 | — / 726 / — | 100.0% | 439 → 684 | 24 / 24 → 21 / 21 |
| m03/p1/s3 | 390 | dark | 348 | — / 348 / — | 100.0% | 316 → 318 | 16 / 16 → 15 / 15 |
| m03/p1/s3 | 390 | light | 348 | — / 348 / — | 100.0% | 316 → 318 | 16 / 16 → 15 / 15 |
| m03/p13/s1 | 1920 | dark | 1718 | 248 / 1106 / 340 | 64.4% | 661 → 1034 | 380 / 380 → 31 / 41 |
| m03/p13/s1 | 1920 | light | 1718 | 248 / 1106 / 340 | 64.4% | 661 → 1034 | 380 / 380 → 31 / 41 |
| m03/p13/s1 | 1710 | dark | 1662 | 248 / 1050 / 340 | 63.2% | 661 → 978 | 275 / 275 → 31 / 41 |
| m03/p13/s1 | 1710 | light | 1662 | 248 / 1050 / 340 | 63.2% | 661 → 978 | 275 / 275 → 31 / 41 |
| m03/p13/s1 | 1440 | dark | 1392 | 248 / 780 / 340 | 56.0% | 661 → 710 | 140 / 140 → 30 / 40 |
| m03/p13/s1 | 1440 | light | 1392 | 248 / 780 / 340 | 56.0% | 661 → 710 | 140 / 140 → 30 / 40 |
| m03/p13/s1 | 1280 | dark | 1232 | 248 / 653 / 307 | 53.0% | 661 → 590 | 60 / 60 → 27 / 37 |
| m03/p13/s1 | 1280 | light | 1232 | 248 / 653 / 307 | 53.0% | 661 → 590 | 60 / 60 → 27 / 37 |
| m03/p13/s1 | 1024 | dark | 978 | — / 706 / 260 | 72.2% | 661 → 653 | 35 / 35 → 21 / 31 |
| m03/p13/s1 | 1024 | light | 978 | — / 706 / 260 | 72.2% | 661 → 653 | 35 / 35 → 21 / 31 |
| m03/p13/s1 | 768 | dark | 726 | — / 726 / — | 100.0% | 439 → 684 | 24 / 24 → 21 / 21 |
| m03/p13/s1 | 768 | light | 726 | — / 726 / — | 100.0% | 439 → 684 | 24 / 24 → 21 / 21 |
| m03/p13/s1 | 390 | dark | 348 | — / 348 / — | 100.0% | 316 → 318 | 16 / 16 → 15 / 15 |
| m03/p13/s1 | 390 | light | 348 | — / 348 / — | 100.0% | 316 → 318 | 16 / 16 → 15 / 15 |
| m03/p3/s1 | 1920 | dark | 1718 | 248 / 1106 / 340 | 64.4% | 661 → 1034 | 380 / 380 → 31 / 41 |
| m03/p3/s1 | 1920 | light | 1718 | 248 / 1106 / 340 | 64.4% | 661 → 1034 | 380 / 380 → 31 / 41 |
| m03/p3/s1 | 1710 | dark | 1662 | 248 / 1050 / 340 | 63.2% | 661 → 978 | 275 / 275 → 31 / 41 |
| m03/p3/s1 | 1710 | light | 1662 | 248 / 1050 / 340 | 63.2% | 661 → 978 | 275 / 275 → 31 / 41 |
| m03/p3/s1 | 1440 | dark | 1392 | 248 / 780 / 340 | 56.0% | 661 → 710 | 140 / 140 → 30 / 40 |
| m03/p3/s1 | 1440 | light | 1392 | 248 / 780 / 340 | 56.0% | 661 → 710 | 140 / 140 → 30 / 40 |
| m03/p3/s1 | 1280 | dark | 1232 | 248 / 653 / 307 | 53.0% | 661 → 590 | 60 / 60 → 27 / 37 |
| m03/p3/s1 | 1280 | light | 1232 | 248 / 653 / 307 | 53.0% | 661 → 590 | 60 / 60 → 27 / 37 |
| m03/p3/s1 | 1024 | dark | 976 | — / 704 / 260 | 72.1% | 661 → 651 | 35 / 35 → 21 / 31 |
| m03/p3/s1 | 1024 | light | 978 | — / 706 / 260 | 72.2% | 661 → 653 | 35 / 35 → 21 / 31 |
| m03/p3/s1 | 768 | dark | 726 | — / 726 / — | 100.0% | 439 → 684 | 24 / 24 → 21 / 21 |
| m03/p3/s1 | 768 | light | 726 | — / 726 / — | 100.0% | 439 → 684 | 24 / 24 → 21 / 21 |
| m03/p3/s1 | 390 | dark | 348 | — / 348 / — | 100.0% | 316 → 318 | 16 / 16 → 15 / 15 |
| m03/p3/s1 | 390 | light | 348 | — / 348 / — | 100.0% | 316 → 318 | 16 / 16 → 15 / 15 |

Raw measurements. [Before JSON](/Users/kerthik/Downloads/Playground/learnhub/tmp/theory-reader/before.json) · [After JSON](/Users/kerthik/Downloads/Playground/learnhub/tmp/theory-reader/after.json) · [Interaction checks](/Users/kerthik/Downloads/Playground/learnhub/tmp/theory-reader/behavior.log) · [Cross-engine checks](/Users/kerthik/Downloads/Playground/learnhub/tmp/theory-reader/engine-smoke.log)

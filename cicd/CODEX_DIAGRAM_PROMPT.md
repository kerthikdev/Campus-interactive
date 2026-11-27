# Task: bigger, interactive diagrams for CI/CD sections 1–5

## Where
`interactive/cicd/` (Vite, vanilla JS, SVG). Read `AGENTS.md` and
`.agents/skills/frontend-ui-engineering/SKILL.md` first.

Sections in scope (all steps):
1. `software-delivery` (6 steps) – `src/lessons/software-delivery.js`
2. `git-for-cicd` (7) – `src/lessons/git-for-cicd.js`
3. `concepts` (6) – `src/lessons/concepts.js`
4. `pipelines` (7) – `src/lessons/pipeline-anatomy.js`
5. `build-systems` (6) – `src/lessons/build-systems.js`

Shared code: `src/stage.js`, `src/main.js`, `src/styles.css`, `src/lessons/_kit.js`,
`src/lessons/_story.js`.

Visual reference: https://designed-to-scale.vercel.app/#/request-lifecycle/3
Open it in a real browser (it is client-rendered). Match its scale and clarity. Do not copy its code or content.

## Measured problem (headless Chromium, all 32 steps)

| | Reference | Ours, sections 1–5 |
|---|---|---|
| Diagram box at 1440×900 | 803×535 | 810×315 |
| SVG text on screen at 1440×900 | about 13–18.6px | smallest 7.0–7.6px, median 7.6–10.1px |
| Smallest text at 1280×720 | about 11.6px | 5.7–6.2px |
| Smallest text at 390×844 | about 5.2px (also poor) | 4.8–5.2px |
| Scene scale | – | 0.56–0.61 at 1440, 0.46–0.49 at 1280, 0.39 at 390 |

Causes seen in the code and screenshots:
- The SVG is only 315px tall (255px at 1280). Caption, beat chips and the transcript take the rest of the card, and the transcript falls below the fold.
- Nodes span ±310 × ±145 (`at()` in the lesson files). At this box shape, height limits the scale and the sides stay empty.
- `fixedCamera: true` frames the union of all beats. Early beats look tiny and off-centre: on `build-systems/3` beat 1 the nodes fill 36% of the width, 92px left of centre; on `pipelines/4` beat 1 they fill 34% × 31%.
- Landscape mode forces an instant camera (`fit(..., instant || this.landscape ...)`), so there is no camera motion.
- Nodes are not clickable or hoverable. There is no zoom or pan. Playback runs once, with only Replay, Pause and numbered beat chips.
- Full screen leaves the diagram 486px tall in a 900px viewport.

## Required changes

### A. Size and layout (do this first)
- Diagram height about `clamp(460px, 62vh, 720px)` on desktop. Fit 1280×720 without hiding the playback controls.
- Move the transcript into a collapsible "Transcript" drawer or tab under the controls. Keep it closed by default and remember the choice.
- Keep caption and playback bar directly under the diagram.
- Re-lay out nodes for sections 1–5 to be compact and centred (start around ±230 × ±105 and tune). No overlapping nodes, pills, badges or arrows.
- Full screen: the diagram takes all remaining height.

### B. Camera
- Follow the active beat: ease (about 600ms) to frame the visible nodes, focus slightly emphasised, never so tight that context is lost. No jumps when only one node is added.
- Honour `prefers-reduced-motion` (instant, no travelling packets).

### C. Interaction
- Zoom in, zoom out and **Fit** buttons; Ctrl/Cmd + wheel and pinch zoom; drag to pan. Plain wheel must still scroll the page. Manual zoom pauses camera follow until Fit or the next step.
- Nodes: hover and keyboard focus highlight the node and its connected edges, dimming the others. Click or Enter opens a small card with name, role in this step, and related command from `commandGuide`. Esc closes it. Write real text for each node; no placeholders.
- Playback bar: previous beat, play/pause, next beat, progress indicator, speed 0.5× / 1× / 1.5×, and Replay when finished. Seeking pauses playback.
- Keep existing keys (←/→ step, R replay, Space pause). Use `,` and `.` for beats, `+`, `-`, `0` for zoom and fit.

### D. Animation
- Draw each new edge along its path, pop new nodes in, send the packet along the active edge, and pulse the focus node on state change (fail = red shake once, success = green ring).
- Use SVG/CSS and the existing animation loop. No new dependencies.

## Constraints
- `stage.js` and `styles.css` also serve sections 6–26. Put new behaviour behind a per-lesson flag set only on the five lessons above; sections 6–26 and the archived lesson must look and behave as before.
- Do not change lesson wording, step order, routes, progress storage keys or `sections.js` / `outlines.js` / `cheats.js` (generated).
- `interactive/cicd/` is untracked in git. Copy it to a backup outside the repo before editing.
- Do not commit or deploy. `npm run build` writes to `site/cicd`; verify with `npx vite build --outDir <temp dir>` instead.

## Verify before reporting
1. `npm test` passes (183 tests pass now). If the 660×300 envelope test in `tests/lessons.test.mjs` needs a change, explain why; do not just loosen it.
2. Add tests for beat seek/previous/next, speed, and zoom/fit state.
3. Playwright, all 32 steps, first and last beat, at 1440×900, 1280×720 and 390×844, light and dark:
   - smallest visible SVG text ≥ 12px at 1440, ≥ 11px at 1280, ≥ 10px at 390 (use a portrait layout or follow-camera on phones);
   - typical node width ≥ 140px at 1440 (now about 90–125px);
   - no clipped or overlapping labels, no horizontal page scroll, no console errors.
4. Keyboard-only pass over playback, zoom and node cards.
5. Check one lesson from sections 6–26 against a before screenshot.
6. Report before/after screenshots and measurements, and state anything not verified.

Work one section at a time: finish A on `software-delivery`, verify it, then B–D, then roll out to the other four.

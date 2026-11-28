# Task: more varied animation for CI/CD Part 1 (Foundations)

## Where
`/Users/kerthik/Downloads/Playground/interactive/cicd/` (Vite, vanilla JS, SVG).
This folder has uncommitted layout work. Keep it. Do not reset, stash, revert, commit or deploy,
and do not edit the older copy in `Playground/learnhub/cicd`.

Read first: the applicable `AGENTS.md` and the `frontend-ui-engineering` skill
(`../../learnhub/.agents/skills/frontend-ui-engineering/SKILL.md`).

## Scope
| Topic id | File in `src/lessons/` |
|---|---|
| `software-delivery` | `software-delivery.js` |
| `git-for-cicd` | `git-for-cicd.js` |
| `concepts` | `concepts.js` |
| `pipelines` | `pipeline-anatomy.js` |
| `build-systems` | `build-systems.js` |

Shared code: `src/stage.js`, `src/styles.css`, `src/lessons/_story.js`, `src/lessons/_kit.js`.

## Problem (from reading the code and lesson data)
- Across the five topics, 200 of 203 node definitions draw as the same cube (`drawBox`).
  The exceptions are 2 `client` nodes and 1 `db`. Most used: file 50, worker 41, server 25,
  gateway 19, pkg 17, monitor 15, storage 13.
- Every packet is a circle (except the unused-here `heavy` square). Colour shows state,
  but nothing shows what is moving.
- Node state animation exists only for `is-ok` (ring) and `is-down` (shake).
  `is-hot`, the "work in progress" state, has a colour change and no motion.
- Git commits in "Branching strategies" are drawn as `file` cubes.

Check these in the running app before changing anything, and report anything that differs.

## Step 1: shapes
Add an optional `shape` on a node and a per-kind default shape, active only when the lesson
sets `shapes: true`. Set that flag on the five Part 1 lessons only.

| Kind | Shape | Motion while active (`is-hot`) |
|---|---|---|
| `file` | paper sheet with folded corner | text lines appear in order |
| `worker` | machine with a gear on top | gear rotates |
| `gateway` | gate with a barrier arm | arm raised when ok, lowered when down |
| `server` | tall rack | indicator lights blink |
| `pkg` | taped parcel | lid closes, tape draws |
| `storage` | shelf unit | a parcel drops onto a shelf |
| `monitor` | screen on a stand | graph line draws |
| `user` | person figure (reuse the crowd figure) | one small bounce |
| `shell` | terminal window | cursor blinks |
| `queue` | row of waiting job slots | slots advance |
| `cache` | open tray of blocks | block slides in or out |

Keep `client` and `db` as they are.

Node-level `shape` overrides (check each node's real use before assigning):
- `commit` (round commit marker with its letter) for the commit nodes in "Branching strategies"
  (`base`, `tip`, `land`, `feature`, `rebased`, `stale`, and the `gf*` / `hf*` nodes).
  PR, config and release-note nodes stay documents.
- `clock` for the schedule and poll-timer nodes.
- `gauge` for the four delivery metrics in "Benefits" and the health monitor in "Deployment".
  The needle may only show a direction the lesson text supports. Do not invent values.

## Step 2: packets show cargo
Add an optional `cargo` field on story frames, passed through `_story.js` to the flow:
`commit`, `source`, `package`, `result`, `event`. Draw a distinct small glyph for each,
about 16–20 px, with the existing state colour. `result` shows a tick for success and a cross
for failure, so state does not rely on colour alone. Without `cargo`, keep the circle.
Assign it only where the caption or transcript says what travels. Keep one flow per beat.

## Step 3: one signature moment per topic
Use the existing nodes, beats and wording.
- `software-delivery` / Environments: the same labelled parcel moves Dev → Test → Staging → Prod.
- `git-for-cicd` / Branching strategies: new commits and their connecting lines appear in order.
- `concepts` / Deployment: the gauge turns bad on "Breach" and recovers on "Restore" / "Verify".
- `pipelines` / Stages · jobs: the parallel jobs run together, then the gate opens after the join.
- `build-systems` / Caching and mirrors: a cache miss goes to the mirror; reuse stays local.

## Constraints
- Topics outside Part 1 must look and behave as before, including Part 2.
- Do not change lesson wording, step names, step order, beat count, beat timing or node ids.
- Keep each shape inside the current footprint and height, and return correct top and bottom
  bounds, so edges, labels, badges, the failure cross, hover, focus and click still work,
  including after `layoutStep` rebuilds nodes and in the phone layout.
- Labels and sub-labels stay readable and are never covered by moving parts.
- Use the existing colour tokens in light and dark themes. Same isometric angle everywhere.
- Plain SVG and CSS. No new dependencies or image files.
- Only the focused node loops. Pause must stop all motion (including CSS animations),
  speed 0.5× / 1.5× must apply to it, and seeking or replay must restart it cleanly.
- With `prefers-reduced-motion: reduce`, show a static final pose that still conveys the state.

## Order of work
1. Build `file`, `worker`, `gateway` only. Verify, screenshot, then stop and show the result.
2. After approval: remaining shapes, then packets, then signature moments.

## Verify before reporting
- Baseline `npm test` first: 203 of 204 passed on 27 Nov 2026. `tests/sections.test.mjs` fails
  because it cannot find `../../../scripts/courses/devops-track.mjs`. Do not "fix" it by
  weakening the test; report it. Introduce no new failures.
- Add tests: Part 1 lessons have the flag and others do not; every `shape` and `cargo` value
  is known; Pause and reduced motion behave as above.
- `npm run build`.
- In a real browser, go through every Part 1 step at 1440×900, 1280×720 and 390×844, in both
  themes. Check overlaps, clipped nodes, text size, console errors, Pause, seek and replay.
- Report what changed, before/after screenshots, and anything you could not verify.

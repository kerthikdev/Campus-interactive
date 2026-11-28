# Task: more varied animation for Linux sections 1–10

## Where
`/Users/kerthik/Downloads/Playground/interactive/linux/` (Vite, vanilla JS, SVG).
Do not edit the copy in `Playground/learnhub/linux`. Do not commit or deploy.
Do not run `create-course.mjs`: it copies this app's shared files into other courses.

Read first: the applicable `AGENTS.md` and the `frontend-ui-engineering` skill
(`../../learnhub/.agents/skills/frontend-ui-engineering/SKILL.md`).

## Scope
Sections: `basics`, `commands`, `files`, `users`, `groups`, `permissions`, `processes`,
`services`, `packages`, `disks` (103 steps, including the added subtopic steps).

Lesson files: `src/lessons/ch01-foundations.js` to `ch04-storage.js`, the `_*-management.js`
files and `_expanded.js`. Shared code: `src/stage.js`, `src/styles.css`.

## Problem (from the code and loaded lesson data)
- 331 of 342 node definitions draw as the same cube (`drawBox`). The rest are 10 `client`
  and 1 `db`. Counts: proc 159, file 93, dir 26, shell 11, log 11, pkg 10, user 9, hw 4,
  service 3, kernel 2, disk 2, server 1.
- 36 of the 103 steps are subtopic steps built by `makeStep` in `_expanded.js`. They share
  one scene: you → shell → command cubes → one file cube, in four beats.
- Packets are mostly circles, so they show state but rarely what is moving.
- `is-hot` changes colour but has no working motion.
- `expandLesson` takes the second word as the node label for `sudo` commands, so
  `sudo -u …` shows a node labelled `-u` ("How Linux checks access").

Check these in the running app first, and report anything that differs.

## Already there: keep and reuse
Node entrance animation, `nodeCues`, `movingNode` file transfers, `heavy` packets,
progressive camera, pause / suspend when off screen, and the failure cross.

## Step 1: shapes
Add per-kind default shapes and an optional node-level `shape`, active only when the lesson
sets `shapes: true`. Set it on the ten sections above only.

| Kind | Shape | Motion while active |
|---|---|---|
| `proc` | command card with a prompt mark and the command name | cursor blinks, then a progress line runs |
| `file` | paper sheet with folded corner | text lines appear in order |
| `dir` | folder with a tab | front flap opens |
| `shell` | terminal window | cursor blinks |
| `log` | scroll of log lines | newest line slides in |
| `pkg` | taped parcel | lid opens or closes |
| `user` | person figure (reuse the crowd figure) | one small bounce |
| `hw` | circuit board or device by label (CPU, RAM, network) | pins light up |
| `service` | machine with a status lamp | lamp pulses, gear turns while starting |
| `kernel` | processor chip | pins light in sequence |
| `disk` | drive with partition bands | read head or activity light moves |
| `server` | tall rack | indicator lights blink |

Keep `client` and `db`. Some nodes use a kind for another meaning (groups drawn as `pkg`,
concept nodes drawn as `file`). Check each node's real use and override `shape` where the
default would mislead, for example `group` for `devs` and `sudoGroup`.

## Step 2: make subtopic steps differ
In `_expanded.js`, give each subtopic's concept node a shape that matches its subject, chosen
from a small set: pipe, filter, link/chain, archive box, key or lock, process tree, gauge,
timer, dependency graph, version shelf, partition table, plain document. List your mapping
for all 36 before building. Fix the `sudo -u` label so it shows the command that runs.

## Step 3: packets show cargo
Add an optional `cargo` field on flows: `command`, `output`, `file`, `signal`, `package`,
`error`. Draw a distinct 16–20 px glyph in the existing state colour. Success and failure
must not rely on colour alone. Without `cargo`, keep the current packet. Assign it only where
the caption or transcript says what travels.

## Step 4: one signature moment per section
Use existing nodes, beats and wording.
| Section | Moment |
|---|---|
| basics | a request passes shell → system call → kernel → hardware |
| commands | output flows through a pipe from one command to the next |
| files | `cp` makes a second sheet; `mv` moves the original |
| users | an account record appears in the account files as the user is created |
| groups | a user joins a group badge, then access changes |
| permissions | r, w, x locks open or close when `chmod` runs |
| processes | a signal reaches a process and its state changes |
| services | the status lamp goes stopped → starting → running, or failed |
| packages | a parcel and its dependency travel from mirror to system |
| disks | a drive splits into partitions, then gets a filesystem label |

Show only what the commands in that step really do.

## Constraints
- Sections 11 onward, Practice, Labs, Playground, Theory and the virtual shell must not change.
- Do not change lesson wording (except the `-u` label), step names, order, beat count, beat
  timing, node ids or routes. Saved progress and lab links depend on them.
- Keep each shape inside the current footprint and height, with correct top, bottom and
  bounds, so edges, labels, badges, the failure cross, camera framing and `movingNode`
  clones still work, including phone layout.
- Small nodes (`s` around 1.7) must stay readable; labels are never covered by moving parts.
- Same isometric angle and existing colour tokens, light and dark. Plain SVG and CSS only.
- Only the focused node loops. Pause, off-screen suspend, seek and replay must control the
  new CSS animations too (current suspend CSS targets `.node` only).
- With `prefers-reduced-motion: reduce`, show a static final pose that conveys the state.

## Order of work
1. Pilot: `proc`, `file`, `dir` shapes on `basics`, `commands` and `files` only.
   Verify, screenshot, then stop and show the result.
2. After approval: remaining shapes and sections, then subtopic shapes, packets, moments.
   Finish and verify one section before starting the next.

## Verify before reporting
- Baseline `npm test`: 950 of 950 passed on 27 Nov 2026. Keep all passing.
- Add tests: only the ten sections have the flag; every `shape` and `cargo` value is known;
  no node label starts with `-`; pause and reduced motion behave as above.
- `npm run build`.
- In a real browser, check the steps at 1440×900, 1280×720 and 390×844 in both themes:
  overlaps, clipping, text size, console errors, pause, seek and replay. Check frame rate
  on the busiest step (`permissions` / `chmod`, 19 nodes).
- Report changes, before/after screenshots, and anything you could not verify.

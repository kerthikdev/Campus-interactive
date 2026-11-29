# Linux course UX refresh

## Baseline

- 1,038 tests passed before edits.
- Captured 15 view and detail types at 1,440×900, 1,024×768 and 390×844 in light and dark. Screenshots and browser measurements are in `/tmp/linux-ux/before/`.
- The browser sweep recorded no page errors or top-level horizontal overflow. It sampled representative detail routes and did not visit every lesson, lab, theory chapter or project record.
- Direct entry to a non-Theory Practice tab can show the syllabus-note count. Loading Theory first replaces it with the combined count, which the same page session then reuses.

| Priority | Area | Finding | Design decision |
| --- | --- | --- | --- |
| High | Design system | Body used 13px monospace, metrics used 8.5px and section titles were truncated. | Keep the existing warm palette and use shared typography, focus and hit-area tokens. Preserve the diagram styling. |
| High | Navigation | Practice reopened the last tab and had no section journey or next-action view. | Add a section-aware Practice home and hub from existing progress. |
| High | Learn | The Basics example opened with a rejected option. | Put successful examples first where possible and explicitly identify common mistakes. |
| High | Theory | Count differed by entry route and collapsed sections still rendered their links. | Use a stable section count and mount only open module contents. Keep topic bookmarks. |
| High | Labs | Practical coverage is uneven and titles repeat across activities. | Surface a guided order and retain distinct fixtures, checks, routes and progress when grouping titles. |
| Medium | Projects | Guided projects were all Intermediate and the card clipped the scenario. | Make real project difficulty and evidence requirements visible, with milestone navigation. |
| High | Quiz | Namespaces and cgroups lacked banks. The supplied audit also found a recurring answer-length cue. | Add sourced banks, improve feedback and review distractors. |
| High | Search | The first result for “ssh key” was “Lock the password before deletion”. | Rank exact topic matches above incidental body mentions and index every Practice area. |
| Medium | Mobile | Theory navigation consumed a large part of the first viewport. | Consolidate reading tools and keep practice actions close to the relevant content. |
| Medium | Playground and cheatsheets | Reset was immediate and command reference cards had no discovery controls. | Add confirmation, explicit examples, search and filtering. |

## Implementation and checks

- The shared palette remains in use. The UI now uses a 15px sans-serif body and 12px interface labels, with separate monospace command styling. SVG label readability still depends on the diagram and viewport.
- Practice Home and section hubs are available for all 32 sections. They use existing saved progress. The five failing opening scenes now show a successful frame before the original failure. The other 27 openings already start with a concept, setup or successful action.
- Theory now displays a consistent 32-section badge and mounts the contents for the open section. Dedicated module entrances skip the overview and objectives on a fresh visit; existing links and reading history still work. Some older reference guides still have separate short overview pages.
- Added 61 labs that use prepared evidence, bringing the catalog to 877 non-brief labs. All sections now have at least six. There are 93 repeated normalized titles across 269 entries, and section counts range from six to 103. Matching titles within the same displayed lesson group can be expanded as versions. Their individual saved progress remains addressable.
- Added distinct Beginner and Advanced projects, a sticky milestone navigator and a desktop two-column project layout for guided projects.
- Added six questions each for Namespaces and cgroups. The reviewed legacy bank has zero correct options that are uniquely longest, down from 114 of 209. This statistic does not measure question quality or equivalent lengths in newly authored banks. [Namespaces manual](https://man7.org/linux/man-pages/man7/namespaces.7.html) · [Kernel cgroup v2 documentation](https://docs.kernel.org/admin-guide/cgroup-v2.html).
- A section sweep opened all 32 Learn entrances, section hubs and lab topic lists at desktop, tablet and mobile sizes. Playwright also exercised section hubs, lazy Theory navigation, both new quizzes, a saved project milestone, Playground reset cancellation, cheatsheet filtering and the “SSH keys” ranking. The CI/CD Practice tabs also opened successfully.

## Remaining verification

- Inspect every unique detail route, including individual theory topics, older labs and projects, and verify the complete keyboard and accessibility flows. Representative desktop, tablet and mobile images are in `/tmp/linux-ux/before/` and `/tmp/linux-ux/after/`.
- Review depth and difficulty metadata for older content where source data is limited. The new drills are evidence exercises, so they do not verify native Linux operations.
- Review consistency of the remaining older Theory overview and objectives pages and validate WCAG AA contrast on individual states.

## Compact navigation follow-up

- Baseline before the follow-up was 1,101 passing tests.
- Port 4170 measured 13px JetBrains Mono body text, 11.5px notes and 28px small controls. Port 4191 now matches those measurements. Comparison images are `/tmp/compact-{4170,4191}-{1440,390}.png`.
- Home uses direct activity links, filters and recent destinations. Legacy section hubs focus the matching Home row. Section navigation preserves mode and uses stored Learn, Theory, Lab and Quiz positions. A completed lab advances to the next unfinished lab. A project opens with access to its next unchecked milestone.
- The browser smoke test covered same-section mode switches, Learn and Quiz resume, browser Back, sidebar navigation, and CI/CD Practice. The production build remains isolated from port 4170.

### Resume point

Inspect every individual Learn step for note/scene agreement and SVG label clipping. Then review every legacy detail route and run a full mobile keyboard and screen-reader audit. Course-wide Home and section navigation are in place.

The compact follow-up verified 160 Home activity destinations per browser profile across all six size/theme combinations. All 1,101 tests and the isolated build passed. The browser lab layout regression passed at four widths.

# DevOps course theme rollout

Scope is the 19 named DevOps courses. Linux is the reference. AI, Cloud, SRE and System Design are outside the rollout. The working tree had untracked `.vercel/` and `site/` directories at inventory time. No course source was edited.

## Linux feature inventory

| Surface | Reference files | Shared design and course-specific inputs |
|---|---|---|
| Header and navigation | `linux/src/main.js`, `linux/src/styles.css`, `linux/src/icons.js` | Extract header structure, Dashboard and All courses destinations, tab styling, search trigger and theme control. Supply course name, brand accent, icons, route paths and enabled tabs through configuration. |
| Fonts, colors and spacing | `linux/index.html`, `linux/src/styles.css`, `shared/practice/shell.css` | Share JetBrains Mono typography, semantic color tokens, compact buttons, cards and responsive spacing. Keep stage artwork and course-specific layouts in each course. |
| Sections drawer | `linux/src/main.js`, `linux/src/practice/journey.js` | Share the overlay, mobile behavior, keyboard dismiss and focus return. The course supplies its ordered sections and routes. |
| Practice Home and section progress | `linux/src/practice/journey.js`, `journey.css`, `shared/practice/model.js` | Share layout and progress rendering. Each course supplies content, titles, links and its existing progress adapter. Omit actions for unavailable content. |
| Theory | `linux/src/theory-reader.js`, `theory.css`, `theory-study.js`, `practice/theory-diagram.js` | Share reader layout, level navigation, study labels and figure controls. Each course supplies its pages, reading estimates and figures. Linux guide mappings and authored diagrams stay with Linux. |
| Labs, Projects and Quiz | `shared/practice/shell.js`, `linux/src/practice/catalog.js`, `topic-labs.js`, `linux/src/labs.js` | Reuse opt-in lists, filters, responsive workspace and progress components. The lab shell, grading, datasets and grouped lesson links remain course-specific. |
| Classroom | `shared/classroom/`, `linux/src/practice/classroom-editor.js` | Reuse board library and lazy editor. Introduce course-specific database names and route adapters. Linux keeps its existing database, permissions and board URLs. Supply templates only when a course has its own. |
| Playground and Remote SSH | `linux/src/playground.js`, `linux/src/ssh/terminal.js`, `linux/scripts/ssh-bridge.mjs` | The Linux simulator, challenges and course-local SSH entry point stay in Linux. A course can opt in with its own usable Playground. No placeholder tab for courses without one. |

## Reference browser check

Chromium opened representative Linux routes for Learn, Practice Home, section overview, Theory library and reader contents, Lab catalog and topic list, a guided lab, Project catalog and detail, Quiz catalog and Basics Quiz, Classroom library and editor, Playground and its SSH dialog, and Cheatsheets. The board was created in an isolated browser profile. The initial page-type sweep recorded no uncaught page errors. This was a reference check of each screen type. Full route, viewport and interaction checks belong to the pilot and rollout.

## Existing course coverage

All 19 have a Learn player, course sidebar, search, theme controls, and a shared Practice shell entry point. Counts below are local dataset entries in the root course directories, except CI/CD uses the current build input. Dashboard-linked DevOps Theory is a separate resource and is not counted as a local Practice dataset. A zero means the dataset is empty. Verify each course's live route and lesson-linked features during its rollout.

| Course | Theory modules | Labs | Projects | Quizzes | Rollout |
|---|---:|---:|---:|---:|---|
| networking | 0 | 0 | 0 | 0 | Pilot after approval |
| git | 0 | 0 | 0 | 0 | Pending |
| shell-scripting | 0 | 0 | 0 | 0 | Pending |
| python | 0 | 0 | 0 | 0 | Pending |
| cicd | 10 | 20 | 6 | 10 | Source choice pending |
| docker | 0 | 0 | 0 | 0 | Pending |
| docker-compose | 0 | 0 | 0 | 0 | Pending |
| kubernetes | 0 | 0 | 0 | 0 | Pending |
| helm | 0 | 0 | 0 | 0 | Pending |
| aws | 0 | 0 | 0 | 0 | Pending |
| terraform | 0 | 0 | 0 | 0 | Pending |
| ansible | 0 | 0 | 0 | 0 | Pending |
| monitoring | 0 | 0 | 0 | 0 | Pending |
| logging-tracing | 0 | 0 | 0 | 0 | Pending |
| security-secrets | 0 | 0 | 0 | 0 | Pending |
| performance-testing | 0 | 0 | 0 | 0 | Pending |
| gitops | 0 | 0 | 0 | 0 | Pending |
| service-mesh | 0 | 0 | 0 | 0 | Pending |
| sre-concepts | 0 | 0 | 0 | 0 | Pending |

No course-specific Theory figures or Classroom templates were identified in this initial data inventory. Networking uses a Playground unavailable placeholder. Confirm other courses' Playground capabilities and any lesson-linked content before enabling features. No course migration or per-course acceptance testing has started.

## CI/CD source choice

- `build.mjs` currently builds `interactive/cicd/`. Its player includes diagram visibility handling, drawer focus and navigation differences, and minimum connector geometry. Its Vite configuration writes to `../../site/cicd`.
- The root `cicd/` copy includes the foundations shape pilot. Its renderer adds file, worker and gateway artwork, and five foundational lessons opt into the shape changes. It also has a foundation-shape test and authoring brief. Its Vite output is `../site/cicd`.
- Both copies differ in the story helper, player, Stage, styles, and playback and diagram tests. Preserve both until a canonical source is chosen. The recommended rollout target is `interactive/cicd/` because it matches the existing build, with the root animation differences reviewed separately.

## Rollout and verification

1. Approve this inventory and decide which CI/CD source to keep.
2. Extract the shared header, tokens, drawer and course configuration. Use existing shared Practice adapters and extract reusable Classroom integration while preserving Linux board storage and navigation. Compare Linux before and after each extraction.
3. Apply the opt-in to Networking only. Check desktop, tablet and mobile in light and dark. Exercise Dashboard, search, every available route and Classroom create/save/refresh. Show Linux and Networking screenshots for approval.
4. Apply the remaining opt-ins one course at a time. Record coverage gaps and test results per course. Keep Linux and excluded courses in regression checks. Verify Dashboard destinations in source development, aggregate builds and the configured hosting paths.
5. Run course tests and builds, Linux tests, and aggregate build and browser smoke checks. Use a temporary output directory or isolated build workspace for aggregate verification because `build.mjs` writes into `site/`.

## Resume

The next approved implementation step is shared extraction and the Networking pilot. CI/CD remains gated on the canonical source decision. No rollout changes have been published.

## Networking pilot checkpoint

The pilot shares the Dashboard link, Classroom editor and local font provisioning. Networking uses its own board database and backup format. Its Practice entry points to the existing Networking theory library because the local Theory, Labs, Projects and Quiz datasets are empty. The header omits the unsupported Playground. Existing lesson, cheatsheet and legacy Practice routes remain available.

Chromium verified board creation, title save, reload and page width at 1440, 1024 and 390 pixels. Networking has no npm test script. Its build and Linux’s 1,134 tests passed. Comparison screenshot: `/tmp/theme-linux-networking.png` (Linux left, Networking right). Full route, hosting and responsive interaction acceptance is pending.

Resume after the user reviews the Networking pilot. CI/CD source choice is still pending.

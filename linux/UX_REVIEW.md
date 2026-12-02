# Linux learning experience review

## Baseline

The baseline suite passed 1,154 tests. Playwright captured the main Linux route
types at 1440×900 and 390×844 in light mode. The ratings below are heuristic
scores from those screens, out of 100, with equal weight for navigation,
hierarchy, content access, mobile layout and consistency. They cover the
captured route types and sample content.

| Screen | Score | Reason |
| --- | ---: | --- |
| Practice Home | 81 | The resume bar and three activity cards give a clear order. The global header clips utility actions. |
| Learn | 72 | Next is easy to find. The lesson-specific navigation and dense stage controls use different patterns from Practice. |
| Theory library | 68 | The resume entry is useful. The lesson tree, Practice tabs and module catalog compete for space. |
| Theory article | 70 | Useful contents and outline. Separate toolbars and top-of-article actions delay the reading content on mobile. |
| Lab topics | 65 | Search and status filters exist. The lesson tree and Practice tabs crowd the catalog. |
| Topic lab list | — | The baseline capture landed while the route was loading. |
| Single lab | 72 | The mobile capture shows the terminal and checks. The desktop capture landed while loading. |
| Projects catalog | 64 | Metadata is visible, but the lesson tree and full card grid take attention away from choosing a project. |
| Single project | 75 | The milestones and progress are visible. The section header and project chrome use different styles. |
| Quiz catalog | 63 | The grid makes it difficult to pick out the next quiz, and the sidebar shows lesson topics. |
| Quiz with topic query | 63 | The sampled query opened the catalog. An active attempt needs a separate review. |
| DevOps Bible overview | 61 | The course links push the title and syllabus progress down. |
| DevOps Bible domain | 74 | The topic checklist is scannable. Domain and global navigation use different patterns. |
| Classroom boards | 73 | The workspace is largely clear. An empty board list does little to introduce templates. |
| Playground | 77 | The terminal is prominent. The clipped global utilities reduce navigation access. |
| Cheatsheets | 75 | Useful category list and search. The header clips utility actions and the reference has its own styling. |

## Plan

1. Fix the shared header and utility navigation. Use the grouped Practice Home
   section list for learning activities, retaining direct access to Learn steps.
2. Give section routes the same activity bar and keep the selected activity when
   switching sections. Preserve exact resume destinations on Practice Home.
3. Streamline the Theory tools and article header. Give the introduction priority
   and place links to practice after the explanation.
4. Stop for screenshot approval. The next pass covers the Labs, Projects and Quiz
   layouts, Bible course selection, Learn stage controls, Playground, Classroom
   and Cheatsheets. Audit their wider route and interaction coverage in that pass.

## First pass

Desktop tabs now use one primary row, with secondary links in More. The mobile
navigation exposes the same destinations in one disclosure. Section search and
grouping are shared, and Theory keeps its course drawer closed until requested.
The Theory article drops its duplicate heading and moves the practice actions
to the end. Practice Home keeps its three activity cards and resumes the last
recorded activity without catalog browsing overwriting a lab or project visit.

Before and after screenshots and browser measurements are in
`/tmp/linux-ux/{before,after}/` and `/tmp/linux-ux/{before,after}.json`.

### First-pass results

| Screen | Baseline | First pass | Remaining issue |
| --- | ---: | ---: | --- |
| Practice Home | 81 | 90 | Only the sampled display and resume flows were checked. |
| Learn navigation | 72 | 84 | Stage labels and controls still need the second pass. |
| Theory library | 68 | 81 | Library catalog still has its separate Practice navigation. |
| Theory article | 70 | 87 | Mobile controls and breadcrumbs still place the article title below the first 200px in the sampled topic. |

Playwright captured the four first-pass screens at 1440, 1280, 1024 and
390px in light and dark. The 32 captures had no clipped header controls,
document-level horizontal overflow or console errors. The sampled Theory
intro paragraph ends at y=295px at 1440×900, previously y=379px. At 390×844,
it ends at y=442px, previously y=570px.

Interaction checks covered the mobile menu, Escape and focus return, section
search, switching Theory sections, Back, exact Theory resume after reload,
remembered desktop sidebar visibility, and the desktop More menu.

The final test suite passed 1,154 tests. The production build succeeded in a
temporary output directory. Dashboard destination, active quiz, lab topic
list, board editor, and exhaustive link, content and contrast checks are still
pending. The second-pass page-specific changes await screenshot approval.

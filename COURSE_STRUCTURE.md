# OrivianCampus — five main courses

The main learning library at `/courses` now presents exactly five courses: DevOps, Cloud, System Design, SRE and AI. Each main course has a stable URL and its own course page.

| Main course | URL | Current curriculum |
| --- | --- | --- |
| DevOps | `/courses/devops` | All 20 existing tracks, 92 modules and 270 learning items |
| Cloud | `/courses/cloud` | Dedicated space and planned learning areas |
| System Design | `/courses/system-design` | Dedicated space and planned learning areas |
| SRE | `/courses/sre` | Dedicated space and planned learning areas |
| AI | `/courses/ai` | Dedicated space and planned learning areas |

The hierarchy is **main course → track → module → lesson/subpart**. Linux is a DevOps track. All existing tracks, including Cloud (AWS) and SRE Concepts, remain under DevOps. The dedicated Cloud and SRE main courses are separate curriculum spaces, ready for their future tracks; existing materials are not duplicated into them or counted twice.

## Preserving learner and teaching records

Track IDs `c1` through `c20`, all module IDs and lesson IDs, and the existing `/courses/c1` style URLs remain valid. No teaching content, completion flags, subpart checkpoints, saved tracks, enrollments, pinned batch requirements or assessment history was deleted or reassigned. Main-course progress counts the existing lesson IDs; it does not create a second completion record.

The DevOps page retains searching, subject/experience filters, bookmarks, My learning and pagination. Existing saved-collection links still open the saved DevOps tracks. Root-library search discovers main courses and nested tracks. Track readers offer breadcrumbs back to DevOps and the five-course library. The existing 20-step roadmap remains the DevOps roadmap, with links to the other four course outlines.

The batch curriculum picker starts with five main-course cards. Open DevOps to choose any of its 20 tracks; create and edit dialogs use the same hierarchy. Existing batch selections reopen their course automatically. Track search, select-all and clear apply within the open course while preserving selections in other courses. Cloud, System Design, SRE and AI show an explicit unpublished-track state until their tracks are added. Admin course operations identify the existing entries as DevOps tracks. Trainers retain all 20 tracks and direct lesson links. Unpublished course outlines cannot be assigned as empty batch curricula. These labels clarify the hierarchy while keeping the existing track-based batch API contract compatible.

## Shared source

`src/data/platformCourses.ts` owns the five main courses and track membership. `scripts/build-admin-catalog.mjs` generates `platform_courses.json` and the enriched `admin_catalog.json` for both API deployment copies. Track curriculum-version hashes still depend on their modules/lessons, so adding parent metadata does not create a new content version.

Authenticated `GET /api/course-catalog` returns `mainCourses` and `tracks`. The organization-scoped admin endpoint `/api/admin/course-catalog` provides the same hierarchy. Trainer curriculum includes main-course metadata and separate totals for main courses and tracks. Legacy `courses` fields remain track-level for compatibility.

The four new course spaces show clearly marked planned learning areas. They do not claim published lessons, enrollment completion or a working assessment before content is added.

## Validation

The production build, catalog tests and UI checks cover the five-course navigation, track membership, search, preserved lesson progress and honest empty-course states. Backend regression exercises the same hierarchy and existing teaching workflows against both deployment copies. Browser checks use a temporary database and verify the root library, DevOps → Linux navigation, the Cloud course outline, and light/dark presentation.

Validation passed: production build, 79 UI checks, 6 catalog checks, and 119 backend tests against each deployment copy. Run `npm run test:v6` for build, UI, catalog and both backend suites. Local application: `http://127.0.0.1:5173/courses`. Existing local data remains in `appsail/learnhub.db`; see `VERSION6.md` for the API restart command.

## Module 9 — Log Management (19 November 2026)

Linux Module 9 now uses `module9Guide` (`l_9_guide`) with the supplied complete masterclass, organized into 18 parts with navigable subparts. The eight lab groups contain all 40 supplied tasks. The pasted Python example was restored to valid multiline Python, rich-text spacing artifacts removed, and configuration/output snippets labeled separately from shell commands. Rotation/restart/cleanup commands are shown as copy-only examples.

Chapter 6 contains a functional journalctl query builder with allowlisted service, time and priority filters plus follow mode; it copies commands and never runs them. Prior `l_9_1` through `l_9_5` URLs resolve to the complete guide. Student checkpoints and trainer read-only preview use the same reader as Modules 1–8. The catalog build packages the new guide into both backend and AppSail teaching catalogs. Existing saved batch curriculum snapshots are not automatically rewritten.

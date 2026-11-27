# Trainer dashboard design

The dashboard helps a trainer decide what to teach next, which work needs review, and which learners need follow-up.

Use the existing Campus typography and muted accent, neutral surfaces, thin borders, and one clear primary action. Prioritize a compact overview, four honest metrics, the next class, the upcoming agenda, and a separate review/support rail. Batch links belong in a compact list, not another hero. Do not introduce fake trends, graphs, progress bars or sample student records.

Preserve live-class visibility, batch scope, creation permissions, organization timezone and actual review links. Loading must stay distinct from a loaded empty state; requests must retain their existing error and retry controls.

At desktop widths use a flexible main column and a narrower review rail. Stack below 1000px, with actions and metrics wrapping at phone widths. Use visible keyboard focus, descriptive links, semantic headings and reduced-motion support. Reference assumptions come from the existing Campus workflow; external visual references were unavailable for this pass.

## Verification

The populated component was reviewed in Chrome at desktop width and in a 320px embedded viewport, plus a dark-theme preview. Sample records were used only in a temporary static preview; no sample records were added to application data. The preview does not exercise authentication, network refresh, or the full trainer shell. Tests cover real destinations, permission-limited actions, live sessions, loading, failed schedule retrieval and completed batches. Build, TypeScript and startup bundle checks pass.

## Shared student and trainer dashboard revision

The active student route uses `StudentWorkspace`, not the older `StudentHome` component. Its dashboard content now lives in `StudentDashboardContent`, with a next-lesson card, actual shared-work deadlines and revisions, next class, course and batch completion, recorded study rhythm and announcements. No sample data is used by the product. Empty states do not invent a course, trainer, result or enrollment. Completed/submitted work is excluded from action-needed rows.

The trainer overview adds Teach, Assign, Review and Classroom destinations and uses a compact neutral next-class treatment. Both roles share the same spacing, border, typography and status conventions; the student learning card uses a restrained green accent. Existing batch/permission routing is preserved.

Validation: 167 UI tests passed, including assigned lesson continuation, batch progress, role permissions, shared-work filtering, loading, errors and completed batches. Populated student desktop and trainer previews were rendered from their actual components with explicitly labeled sample data. Browser capture failed before completing the current mobile/dark visual pass; those checks remain a limitation. Preview links do not verify authenticated app navigation or live network refresh.

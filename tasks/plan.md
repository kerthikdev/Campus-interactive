# V9 implementation plan

Source: VERSION9.md and the user's attached AI Teaching Assistant requirements (19 Nov 2026). The user explicitly requested implementation step by step, including the combined first build target.

Build order: existing manual services → validated plan drafts → deterministic schedule preview → atomic publication → trainer UI and regression checks. Keep the existing local Codex account connection. AI supplies learning content; server assigns authoritative IDs, times and recipients. No API-key input, new provider, deployment or replacement database.

1. Persist private owner-scoped plan drafts with revisions and saved context. Add context/preview/publication endpoints; reuse work and calendar validators. A single database transaction publishes the entire plan; retry replays stored results.
2. Add AI Planner route: selected batch, four actions plus project, one request/configuration area, editable plan, validation/student preview, right-side Codex. Apply validated structured responses, retain requests/drafts, and save/reopen plans.
3. Simplify daily navigation: one primary planner entry, calendar kept visible, lecture history and completion controls behind disclosure. Keep existing deep links and advanced work editor compatibility.
4. Test two classes + two tasks + assignment, atomic rollback, privacy, retry, conflicts, deadline bounds and existing student submission/review flow. Build and run UI/full backend checks; mirror hosted source. Report unavailable live-provider/browser verification.

Risks: nested commits break atomicity (extract internal non-committing helpers); AI IDs/time invention (strict draft schema and server resolution); private guide leakage (owner-only plan storage, no work-spec copy); stale context (pin source hashes and revalidate at publication); timeout retry (stored publication result and organization lock).

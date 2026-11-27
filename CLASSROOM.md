# OrivianCampus Classroom

Classroom embeds the official open-source Excalidraw 0.18.1 editor in the existing platform. Its React package is MIT licensed; the license is included at `public/excalidraw/LICENSE.txt`. Fonts are served locally. Drawing tools load only when a board is opened.

## Teaching workflow

1. Open **Trainer → Classroom → New teaching board**. Start on your private teaching desk even before a batch is assigned.
2. Optionally choose an active assigned batch, a syllabus lesson and a scheduled/held class occurrence. A class-linked lesson must match the syllabus. Classroom is also available from the syllabus planner and class schedule.
3. Draw, type, insert supported images, connect shapes, pan/zoom and use Excalidraw's drawing menu. Changes autosave to the campus API. Save now, focus mode and drawing export remain available.
4. **Present to batch** shares the board with authorized enrolled students. This fixes its audience and class links; a published board cannot silently move to another batch.
5. **Finish & save notes** finalizes the board. Students retain authorized class notes. Duplicate a finalized or shared board to create an independent private draft for another lesson.

Teachers manage their own boards. Other authorized participants can view shared boards and make their own private copy; live co-editing additionally requires an explicit grant by the board owner. Draft preparation stays private. Admin → Classroom provides a read-only view of shared boards within the operating organization.

## Native Classroom tools

These features run inside OrivianCampus using its own accounts and storage. They do not activate Excalidraw+ or require its subscription.

- **Folders and favorites:** organize accessible boards in personal folders, favorite boards, and mark reusable boards as templates. **Use template** creates a separate private copy. These personal preferences never grant another person access or change a board's batch audience.
- **Teaching diagrams:** insert editable Linux access, CI/CD, service request and incident review diagrams. Each diagram becomes a frame and adds to the existing drawing.
- **Shape library:** save up to 150 reusable shape collections per trainer and organization. Images remain on boards. Library saves use revisions; an unsaved library can be exported before reloading a conflict.
- **Named checkpoints:** an owner can save up to 100 snapshots per board. Restore is available in private drafts and saves the replaced scene as a recovery checkpoint. Shared/finalized notes must be duplicated before restoring. Students and other trainers cannot read private checkpoints.
- **Class discussion:** authorized learners and trainers can post questions and one-level replies. The owner can resolve/reopen questions. Discussion inherits the board's batch access; closed batches retain readable discussions and block new posts. Questions are shared with that board's audience.
- **Frame presentations:** use the Frame tool (`F`) or insert teaching diagrams, then choose **Present frames**. Previous/Next or arrow keys navigate; Escape exits. This local slide view is separate from **Present to batch**, which shares the saved drawing with enrolled students.
- **Exports:** download PNG, SVG, PDF, PowerPoint and editable `.excalidraw` drawings. PDF and PowerPoint render one image page/slide per frame (up to 60), or one overview when no frames exist. PowerPoint shapes are raster images; use the drawing file to edit individual shapes.

The expanded [Drawing Studio](CLASSROOM_STUDIO.md) adds private canvases for students and staff, permission-controlled co-editing and cursors, follow-trainer view, expiring public snapshots, editable Mermaid diagrams, optional AI generation and local screen/microphone recording. These campus-native tools use no Excalidraw+ account. The class meeting continues to supply voice/video calls.

## Student experience

Students open **Classroom** from their navigation or **My batches → batch → Classroom boards**. Live boards synchronize while visible. Students can pan, zoom and export the authorized scene. Editing is disabled by default; the owner can enable a live room and explicitly grant editing to eligible participants. Finalized notes remain read-only.

Ordinary presentation is read-only. An enabled collaboration room allows granted participants to co-edit; it does not provide voice/video conferencing. Use the class's existing meeting link for voice/video calls. A linked HTTPS meeting is available directly from the board. No Excalidraw Plus subscription, external room or external sharing URL is required.

## Access, saves and history

Boards belong to an organization and owner; shared boards also belong to one batch. Existing organization, current trainer assignments, student membership and enrollment-period checks apply. Withdrawn students cannot follow live updates or obtain notes finalized after their access ended. Class-linked boards respect the student's enrollment periods. Closed/canceled batches retain saved notes and stop editing/presentation.

Private drafts use compare-and-swap revisions to prevent two tabs from overwriting one another. Live room saves merge element versions and retain deletion tombstones; current access is checked on every write. Failed saves display the actual error and preserve a tab-local recovery copy where browser storage is available. A conflicting recovery is exported rather than silently replacing newer work. Presentation flushes pending saves first. Export is available before reloading a conflict. Finalized boards are immutable; duplicate to continue.

The API accepts up to 4,000 elements and an 8 MB scene, with embedded PNG/JPEG/WebP/GIF files. Web-page embeds, remote image payloads, credential-like text and malformed scenes are rejected. A private draft is never exposed to students. Batch deletion and curriculum changes protect linked classroom history.

`classroom_boards`, `classroom_checkpoints`, `classroom_comments` and `classroom_personal_spaces` store Classroom data. Existing identities, memberships, progress, grades, SSH credentials, work and classes are retained. Local and hosted Python modules are mirrored. `npm run dev` and `npm run build` prepare the Excalidraw fonts. Generated font copies are excluded from version control.

## REA and Codex

REA 6.9.0 is installed under `/Users/kerthik/.local/share/oriviancampus-tools/rea` with an isolated Node 24.22.3 runtime. The existing project's Node runtime is unchanged. The `rea` wrapper is in `/Users/kerthik/.local/bin`.

Official scoped setup registered the `rea` stdio server in `/Users/kerthik/.codex/config.toml`, preserved the existing Node REPL and Packet Tracer registrations, and backed up the configuration to `config.toml.rea.backup`. The bundled workflow is installed at `/Users/kerthik/.agents/skills/reverse-engineer-anything`.

A direct MCP initialize/tools-list check succeeded: REA 6.9.0 advertised 255 tools. `codex mcp get rea` reports enabled. The REA MCP namespace is now available in this Codex session. A direct `binary_session` call succeeded after installation, confirming the connected server responds; no restart is currently required. Optional native reverse-engineering providers were not installed; they are not needed for this Excalidraw integration. The board uses Excalidraw's public SDK directly.

## Earlier verification

The figures below describe the earlier release. Current Drawing Studio validation is recorded in [CLASSROOM_STUDIO.md](CLASSROOM_STUDIO.md).


The 190-test backend suite passed against each backend source tree, alongside the production build, 110 UI checks and 6 catalog checks. The focused 24-test Classroom suites cover privacy, presentation/finalization, copies, class/batch scope, enrollment boundaries, concurrent saves, personal libraries/preferences, checkpoint restoration and discussion permissions. Export checks inspect actual PDF page counts and PowerPoint slide/image contents.

An isolated Chrome canvas inserted two editable teaching frames, entered presentation mode and returned with 26 shapes saved. Browser checks caught and corrected a repeated frame-state update that could crash the canvas. The final browser download flow was not observed because the shared browser was in concurrent use; PDF/PowerPoint format checks exercise the document builders directly.

No test users or boards were added to the campus database. A private SQLite backup was taken before the latest restart. All 83 existing tables, including the user's existing Classroom board, matched that backup after startup. Only the three additional Classroom tool tables were created. The new API endpoints reject unauthenticated access.

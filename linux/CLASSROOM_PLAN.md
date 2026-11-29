# Linux Classroom plan

A personal whiteboard for preparing and presenting Linux lessons. Boards live in IndexedDB for this browser profile and origin. Use a downloaded backup to move them to another browser or recover them after clearing site data.

The feature inventory comes from LearnHub’s [Classroom guide](../../learnhub/CLASSROOM.md), [Studio guide](../../learnhub/CLASSROOM_STUDIO.md), and [Classroom source](../../learnhub/src/pages/classroom/). The reference was reviewed as source and documentation. The approved Linux visual style will come from the existing Practice UI.

## Feature comparison

| LearnHub Classroom feature | Decision | Linux plan |
|---|---|---|
| Personal drawing studio and private teaching drafts | Include | One board library at `#/practice/classroom` with boards at `#/practice/classroom/<id>`. |
| Drawing, text, freehand, images, shapes, connectors, frames, selection, styling, undo/redo, zoom, alignment, laser and editor shortcuts | Include | Use the public SDK of the MIT-licensed Excalidraw 0.18.1 editor. Keep supported native canvas controls. |
| Open drawing, command palette, canvas search, help, clear canvas, theme and background | Include | Use supported editor controls, local import validation and a confirmation for clearing a populated canvas. |
| Board discovery and personal organization | Include | Search, recent boards, favorites, rename, duplicate, confirmed deletion and an empty state. |
| Personal folders, saving boards as custom templates and persistent shape collections | Skip | Built-in Linux templates and board duplication cover the initial reuse workflow. |
| Editable teaching diagram frames | Include | Offer Boot flow, Permissions, Networking, LVM and SSH templates. Each use produces independent editable elements. |
| Local source-to-editable Mermaid conversion | Include | Lazy-load the converter for that action, enforce size and graph limits, reject links, remote assets and configuration directives, and reject image-only conversion. |
| Save now, autosave, failed-save recovery and revision checks | Include | Persist versioned boards and images locally. Expose save status, retry and draft recovery. |
| Named checkpoints and restore | Include | Save named snapshots. Restore atomically after a revision check and retain the replaced scene as a recovery checkpoint. |
| Local frame presentation | Include | Present in frame order with Previous, Next, arrows and Escape. Restore editing view and focus on exit. |
| Canvas focus, browser full screen and expandable tools | Include | Use a compact header and temporary tools. Full screen includes editor controls. |
| PNG, SVG, PDF and editable drawing exports | Include | Use Excalidraw’s export APIs. PDF uses one rendered page per frame or an overview when no frames exist. Lazy-load any PDF dependency. |
| PowerPoint export | Skip | The requested PDF and editable drawing cover slide viewing and source editing. |
| Local screen and optional microphone recording | Include | Browser source picker, optional microphone permission, visible recording state, pause/resume, stop, download and discard. Check browser support. Capture remains local. |
| Account-backed studios, organization roles and admin read-only Classroom | Needs a backend | Requires authenticated ownership and organization permissions. |
| Batch, syllabus and class occurrence links, trainer assignment, enrolled student access and private copies of class boards | Needs a backend | Add a local Theory-to-board shortcut for the current topic. Classroom scheduling and audience controls are outside this build. |
| Present to batch, finalize class notes and protect historical class records | Needs a backend | Audience, publication and immutable class history require server enforcement. |
| Live updates, collaborator grants, shared cursors and follow-trainer view | Needs a backend | Requires participant identity, live state and authorized writes. |
| Questions, replies, resolution and archived batch discussions | Needs a backend | Requires shared records and audience permissions. |
| Expiring and revocable snapshot links | Needs a backend | Requires hosted snapshot storage and access-token handling. |
| AI diagram and wireframe generation, API key settings and provider billing | Needs a backend | Requires protected provider credentials and explicit submission controls. |
| Linked class meetings and multi-person audio/video | Skip | The Linux module is a personal whiteboard. |

## Implementation checkpoints

1. **Plan approval.** Review this file before starting implementation.
2. **Boards, editor and saving.** Add the Linux-only opt-in and routes, the board library, editor, browser-local persistence, and backup and restore. Show desktop and phone screenshots in both themes. Wait for approval.
3. **Teaching tools.** Complete templates, Theory shortcuts, Mermaid, checkpoints, frame presentation, exports and recording. Run the remaining checks and report results.

Place reusable code in `../shared/classroom`. Linux supplies its navigation, theme and course context. Use a lightweight board list and import React and Excalidraw only on editor routes. Pin 0.18.1, serve its fonts from the course base path under `/linux/`, and include the upstream MIT license.

Use the existing Linux typography, colors and compact buttons. Keep the canvas full width with Back to boards, board title, save status, Full screen and the existing Sections drawer pattern. On phone widths, wrap controls into a small header or menu. Return keyboard focus after dismissing a dialog or presentation.

## Data and recovery

- Store board metadata, scene elements, local image files and checkpoints in a versioned IndexedDB schema. Use one read-write transaction to compare the expected revision and commit changes. A stale tab can reload the newer version or export/save its work as a new board. A stale save must never recreate a deleted board.
- Use a versioned backup format. Validate schema, sizes, scene elements and embedded raster images before writing any imports. Reject remote resources, website embeds and unsafe URLs. Restore valid boards as independent copies so imported IDs cannot overwrite existing boards.
- Preserve a dirty in-memory draft when saving fails and expose recovery export. Confirm deletion, use readable errors for quota and permission problems, and keep recordings out of board autosave and backups.
- Keep external sharing, account and AI controls out of the interface. Drawing titles and imported text are treated as data. Recording starts through a user gesture and browser picker, and capture tracks stop when the recording or module session ends.

## Acceptance checks

Record the pre-implementation `npm test` baseline. Add tests for save, reload, two-tab conflicts, delete, checkpoint restore, backup/restore and malformed imports. Run the production build and inspect network traffic to confirm that ordinary course pages load no React or Excalidraw assets for Classroom.

Use Playwright at 1440, 1280, 1024 and 390 widths in light and dark. Create and edit a board, refresh, test keyboard and full screen controls, open downloaded PNG/SVG/PDF/drawing files, run frame presentation and review console errors. Verify explicit recording source selection and media cleanup in a browser that supports capture. Record any capture, permission or platform behavior that could not be exercised.

Implementation and verification use the local Linux source preview. Updating the built site is a separate approval.

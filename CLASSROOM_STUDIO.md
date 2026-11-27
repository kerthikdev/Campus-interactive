# Classroom Drawing Studio

This release extends the official open-source Excalidraw editor inside OrivianCampus. It does not activate the separate paid Excalidraw+ service or claim feature parity with that service.

## Where to start

Open Classroom and choose **My drawing studio** for personal drawings, or **Class boards** for teaching. Students, trainers and organization admins can create private drawings within their enabled organization memberships. A personal drawing does not become a class board automatically. **Copy to my studio** makes an independent personal copy of an authorized class board.

The native canvas supports drawing, text, images, shapes, connectors, frames, freehand, selection, libraries, undo/redo, alignment and styling. The Drawing tools panel exposes common tools and shortcuts. Existing PNG/SVG, editable drawing, PDF and PowerPoint exports remain available; PDF/PowerPoint contain diagram images rather than editable PowerPoint shapes.

## Collaboration and sharing

On an owned, live class board, open **Collaboration & sharing**. Enable the room and grant editing to individual eligible batch participants. Everyone else retains read-only access. The server rechecks current organization membership, batch authority, enrollment periods, linked class status and board state. Ending a board or canceling its class stops editing. Shared board ownership and batch audience cannot be changed by collaborators.

Visible live rooms poll every 1.2 seconds. Presence is sent approximately every 2.4 seconds; cursors expire after 15 seconds without a heartbeat. Expect roughly 1–3 seconds of synchronization under normal local conditions. This is polling, not a WebSocket or end-to-end encrypted conferencing service. Simultaneous saves merge elements by ID/version, use deterministic nonce tie-breaking and retain deletion tombstones. Viewers can choose **Follow trainer’s view**; following temporarily disables their drawing tools.

Owners can publish an independent **Snapshot link** only after explicitly checking the publication consent box. Links expire after 1 hour, 1 day or 7 days and can be revoked. At most five active links are allowed per board. Only a SHA-256 token hash is stored; the bearer token travels in the viewer URL fragment and a POST body, not in the server request URL. The public viewer exposes the snapshot title and drawing, not student profiles or the original batch record. Anyone receiving a link can view, copy or export its content. Revocation cannot retract a copy someone already downloaded. Later edits are never silently published into an existing snapshot.

## Diagrams and optional AI

**Mermaid diagrams** converts supported local source to editable shapes without an API key. External resources, clickable links and Mermaid configuration directives are blocked. Imports that can only produce an SVG image are rejected with an explanation instead of being presented as editable diagrams.

**AI assistant** supports teaching diagrams and HTML/CSS wireframe source. Each account supplies its own OpenAI API key and a model available to that account which supports Responses structured outputs. Keys are encrypted on the server using the existing private encryption key; they are never returned to clients or stored in browser local storage. Saving settings does not contact the provider. Generation happens only when the user clicks Generate and uses the user's provider credits. Sending selected drawing text/layout for a wireframe is a separate opt-in. Generated diagrams require review and explicit insertion. Wireframe code is shown/downloaded as text and never executed inside the campus application.

Requests use the fixed official Responses endpoint with `store: false`, bounded input/output, a 60-second HTTP timeout and five requests per account per minute. No campus-wide shared key, bundled credits or unlimited AI is included. Keep the server's existing private encryption key in backups; replacing it makes saved provider keys unreadable.

## Local recording

**Record screen** opens explicit source selection. A microphone is optional. The browser must support getDisplayMedia and MediaRecorder; system/tab audio availability depends on browser and operating system. Recording remains in the current browser session, with pause/resume, Stop, Download and Discard controls. Controls persist when navigating inside the app. Capture stops and undownloaded recordings are discarded on account change. Limits are one hour or approximately 250 MB per clip; download before leaving or signing out. There is no recording upload, transcription service or native multi-party voice/video call. Use the existing class meeting link for calls.

## Storage and safeguards

Personal drawings reuse `classroom_boards` with owner-only personal state. Existing checkpoint and personal-space storage supports private folders, favorites, libraries and restoration. New tables are `classroom_collaboration_rooms`, `classroom_presence`, `classroom_ai_settings` and `classroom_public_snapshots`. No identities, passwords, batch records, grades or learning history are replaced. Local and hosted source modules are mirrored.

Existing scene limits remain 4,000 elements / 8 MB, up to 150 library collections and 100 checkpoints per board. Private saves/checkpoint restores use revision checks and keep recoverable replaced scenes. Live rooms use a separate authorized merge endpoint. The old teacher-only mutation endpoints remain restricted. Public snapshot links and provider generation are opt-in actions, never performed by a background page load.

## Validation

The production build, 144 UI checks, hosted-source packaging and initial JavaScript budget checks pass. Startup JavaScript is 252,949 bytes (79,402 gzip), below the configured 350 KB / 120 KB budgets. Large diagram-engine chunks remain lazy loaded when the drawing tools open.

The 11 new isolated API tests pass against both local and hosted sources. They cover private ownership, copies, checkpoint conflicts, real concurrent saves, retained deletion tombstones, editor grants/revocation, presence scope, public snapshot expiry/revocation, encrypted per-account AI settings, mocked structured output and rate limits. The previous 24 Classroom tests pass too. No real provider requests, live public links, real recordings or test accounts/drawings were created in the campus database. Browser access was unavailable, so screen/microphone capture and interactive visual behavior still need a browser acceptance check.

The complete regression suite passes: 261 tests against the local backend and 261 against the hosted backend, plus six catalog checks. A previously shadowed legacy calendar read was repaired so old personal-event clients and the scoped date-range calendar both work.

The local API was restarted using the approved recovered workspace. Health, readiness, Vite proxy and unauthenticated access checks pass. All 15 accounts and every row of all 89 existing tables matched the private pre-activation backup. Only the four new Drawing Studio tables were added. The three original database files are unchanged.

## Diagram workspace layout

The classroom tool row now sits inside the drawing frame above the Excalidraw canvas. Mermaid, AI assistant, drawing tools, teaching diagrams and the other available classroom panels open in a contained tool frame. Each panel offers Full screen, Exit full screen and Close; Escape exits the expanded view. Expansion keeps the panel mounted so text drafts and generated previews remain available. Keyboard focus stays within an expanded panel, and leaving it restores page scrolling. The existing board-focus control continues to expand the complete whiteboard workspace.

The Excalidraw canvas now includes a Diagram tools dropdown through its supported top-right toolbar extension. Its Generate section opens Text to diagram, Mermaid to Excalidraw and Wireframe to code; teaching templates, Frame and Laser shortcuts are grouped in the same menu. Existing native Excalidraw tools remain available in its own toolbar. Browser full screen requests the browser Fullscreen API for the entire board, including its tool panels; Escape leaves browser full screen. The separate Focus board action remains an in-page layout option. Wireframe to code opens the AI assistant directly in wireframe mode. AI generation still uses the existing personal provider settings and billing.

## Canvas-first board interface

Classroom boards now open in a full-window canvas layout. The native Excalidraw top toolbar and left main menu remain central; Campus's larger title/action/status bars are hidden until Board controls & exports is opened. The canvas menu includes Open, image export, Campus Save, permitted snapshot sharing and live collaboration, command palette, Find on canvas, Help, Reset, Generate actions, browser full screen, All classroom boards, theme switching and background colors. Generator panels float above the canvas and retain their individual full-screen action. Empty boards display a Campus welcome screen instead of unrelated third-party sign-up prompts.

This is the embedded open-source editor with Campus integrations, not an activated Excalidraw+ subscription. Excalidraw+ account storage, paid team services, vendor AI credits and hosted premium features are not included or unlocked. Existing Campus AI generation uses configured personal API credentials; Campus permissions continue to determine editing and sharing access.

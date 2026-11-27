# Codex in the third learning panel

The third panel now defaults to **Codex · local codebase**. It uses the official Codex App Server, like an editor client. Every student runs a companion on their own computer and signs in personally. Campus never launches a shared coding agent or shares the platform owner's Codex login. The learning panel offers Codex only, with a visible Log out button in its header.

After connection and sign-in, setup instructions collapse automatically. The right column becomes a dedicated editor-style chat pane, with a scrolling transcript and a composer fixed at the bottom. The gear opens account/model/permission settings; the plus button starts a new chat. Enter sends, and Shift+Enter inserts a new line. Messages are general-purpose by default: a greeting is sent as a greeting, without a hidden teaching prompt. Use **Add lesson context** only when you want to attach the current lesson titles. Replies render Markdown, including lists, tables and copyable code blocks; raw HTML is never executed. Start a new chat after switching from an earlier lesson-focused conversation.

## Local setup

1. Install the [Codex CLI](https://developers.openai.com/codex/cli) and confirm `codex --version` works. This installation was verified against `codex-cli 0.169.0-alpha.11.1`; protocol compatibility may require updating other CLI versions.
2. From this repository, run `npm run codex:companion`. Keep that terminal open. The companion binds only to `127.0.0.1:8766`.
3. Open a lesson, choose **Three panels**, then use **Open local pairing page** in the Codex panel. Copy its private pairing code into the panel and connect.
4. Choose **Sign in with ChatGPT**. Authorize the displayed device code on OpenAI's own site. Return to the panel; account verification updates automatically, or use **Check sign-in**. Sign-in may require device authorization to be enabled for the ChatGPT account. No API key is required for a supported Codex ChatGPT sign-in; account eligibility and plan limits still apply.
5. Verify the codebase path displayed in the panel, choose the Codex default or a listed model, and send a message. Responses and activity stream inside Campus. The model list is a catalog, not an entitlement or usage-credit check.

To work on another local codebase, set `CAMPUS_CODEX_WORKSPACE` before launching. For example on macOS/Linux:

```sh
CAMPUS_CODEX_WORKSPACE=/absolute/path/to/student-project npm run codex:companion
```

If launching the script from a different folder, use `node /absolute/path/to/learnhub/scripts/codex-companion.mjs`. Its current directory is the default codebase. `CAMPUS_CODEX_BIN` can name a non-default Codex executable.

## Permissions and local data

Read-only is the initial sandbox. **Allow edits within this codebase** starts a new thread in `workspace-write`; it does not allow unrestricted host writes. The client requests the `untrusted` approval policy. Codex can perform allowed operations under its sandbox, while commands/file changes requiring approval show **Allow once** or **Deny** with the command, folder, requested write root and available file diffs. No permanent approval rules are offered. Unsupported interactive tool requests are rejected, with a notice to continue in chat. Stop interrupts the active turn. Closing the terminal stops the companion. Changing model or permissions requires a new chat.

The selected codebase and its applicable instruction files are sent through the student's Codex session as required by their requests. Code-reading permissions are those of Codex on that student's computer; the workspace sandbox is not a multi-user operating-system boundary. Never run this companion on a shared Campus server. The separate Campus SSH terminal is not attached, and its credentials/output are not automatically included.

Credentials and Codex thread history persist in ignored `backend/runtime_private/codex-local/<hashed-campus-account>/` directories. The companion uses a separate `CODEX_HOME` and file credential storage, so it does not reuse the owner's existing IDE tokens. Protect that private folder with the same care as an IDE profile. **Sign out of local Codex** invokes Codex logout; it does not erase local thread history. Conversations created by the updated companion are saved automatically in `campus-conversations.json` inside the account profile. Saved conversations opens the local chat list and resumes the original Codex thread. The transcript includes messages and completed answers; approval requests are not replayed. This local history is not synchronized to other computers. Chats made before this history feature are not imported. New chat starts a separate thread. The composer model selector can change models between turns.

The pairing code changes when the companion restarts. It grants control of that local Codex instance; keep it private. The process binds to the first authenticated Campus account identifier using that code and refuses another account until restart. This identifier is a local pairing boundary, not an independently verified Campus login token. Each student's operating-system account and local pairing code remain the security boundary. Pairing secrets are retained only in the Campus tab's session storage. Private OpenAI tokens stay in the local Codex credential profile, not browser storage or the Campus API.

## Hosted Campus

Every student needs the local companion and CLI installed on their own computer. The hosted server does not need a Codex executable. Set `CAMPUS_CODEX_ORIGINS` to the exact trusted Campus origin (comma-separated for multiple origins) before starting the companion. Defaults allow only `http://localhost:5173` and `http://127.0.0.1:5173`. Host-header checks, strict origin checks and a random pairing secret protect the loopback HTTP API.

Browsers may require a local-network permission prompt. HTTPS-to-loopback HTTP access varies with browser/private-network policy; environments that block it need a locally trusted HTTPS transport or an installed desktop/browser integration before this connection can work. Do not solve that by exposing the companion on a public interface or disabling browser protections. This change has been activated locally, not deployed to hosted Campus.

## Verification

`npm run test:codex` tests protocol initialization, separate credentials, account pairing boundaries, sandbox choices, concurrent-turn rejection, stop, streaming, explicit approvals, unsupported requests, origin restrictions and pairing-secret validation without launching a model. UI checks and TypeScript/build checks cover the panel. A real installed-Codex smoke test completed initialization and `account/read` with a new unsigned profile. Live sign-in and inference require the student to authorize their own account; they were not performed automatically.

References: [Codex App Server](https://developers.openai.com/codex/app-server), including account login and device-code flows. Website identity-only sign-in and personal API keys are separate integrations.

## Editing messages

Choose **Edit** under your message, revise it, then **Save & send**. A new saved conversation branches from that point, with earlier messages supplied as text reference to a fresh Codex thread. The original conversation remains available. This does not undo codebase changes or tool actions. Stop any running turn before editing.

## Conversation continuity

The companion saves the active conversation pointer alongside local history and resumes that same Codex thread after restart. Refreshing or reopening the panel restores its transcript, including a currently streaming reply. Choosing New chat explicitly starts a separate conversation. Saved conversations can reopen another thread. Transcript display no longer drops older entries after 200 items. Interrupted reply text is saved on turn completion or graceful shutdown; a sudden crash can still lose unsaved streaming text. History stays on this computer, and Codex context limits still apply to very long conversations.

## Removing saved chats

Open Saved conversations, choose the trash icon beside a chat, then confirm Delete chat. Campus removes that chat's local transcript and archives the underlying Codex thread through App Server. Native Codex archived data and existing backups can remain; this is not a secure erase of provider/native history. Project files are unaffected. Deleting the currently open chat clears the panel. Stop the active turn before deleting any chat.

## General and syllabus-based chat

The composer offers General and Syllabus-based modes. General sends the user’s question without automatic lesson text. Syllabus-based lets the student select an accessible track, module and lesson and review the content before sending it. Up to 5,000 characters of the selected lesson are attached as reference with each question. Lesson titles alone are not treated as the complete syllabus. Switching mode does not clear earlier chat context; use New chat for an independent conversation.

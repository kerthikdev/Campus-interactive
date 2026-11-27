# LearnHub engineering guidance

## Engineering skills

The user requests the engineering skills from https://github.com/addyosmani/agent-skills for frontend and backend work. All 25 skills are installed project-locally under `.agents/skills/`; their shared checklists are in `.agents/references/`. The upstream MIT license is `.agents/AGENT_SKILLS_LICENSE`. Existing Catalyst skills remain in place.

Before implementing a change, select and read the relevant `SKILL.md` files. Apply task-relevant guidance rather than loading every skill into context.

- Frontend, UI and UX: `.agents/skills/frontend-ui-engineering/SKILL.md`.
- Backend, APIs and contracts: `.agents/skills/api-and-interface-design/SKILL.md`.
- Login, permissions and sensitive data: `.agents/skills/security-and-hardening/SKILL.md`, plus the applicable existing Catalyst skill when using Catalyst services.
- Bugs and recurring failures: `.agents/skills/debugging-and-error-recovery/SKILL.md`.
- Implementation: `.agents/skills/incremental-implementation/SKILL.md`.
- Verification and review: `.agents/skills/code-review-and-quality/SKILL.md`; use other installed testing, performance and accessibility skills when relevant.

User instructions and higher-priority environment/tool rules take precedence. Installing these skills does not authorize deployment, messages, new permissions, credentials access, commits, or delegation. Follow the user's existing scope and avoid unnecessary approval interruptions.

## Project constraints

- Preserve existing account, class, work and conversation data; never replace the configured database with an empty one to solve a startup problem.
- Use `npm run dev` for loopback development or `npm run dev:lan` when local-network exposure is requested. These start the configured FastAPI backend and frontend proxy together.
- Keep Codex companion traffic on loopback. Each user's own computer and account provide their local assistant connection.
- Mirror changes to hosted backend modules under `backend/` and `appsail/` where required by this repository's deployment layout.
- Run checks appropriate to the change. Report runtime or visual verification limits honestly.

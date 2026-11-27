# Frontend and backend audit — 18 November 2026

## Result

The automated validation gates pass. This is a scoped engineering audit, not a claim that every possible defect or security issue has been eliminated. Browser verification and dependency remediation remain open as described below. No production deployment, password reset, account deletion, database replacement, or bulk data migration was performed.

## Fixed findings

| Finding | Root cause and fix | Evidence |
| --- | --- | --- |
| Feature requests could show JSON parser errors during an upstream outage | Work, trainer planning, classroom studio and notifications parsed responses directly. Added shared `readApiResponse`, retaining HTTP status, readable validation errors and conflict messages while handling empty/HTML error bodies. | Regression tests for successful JSON, empty 200/503, HTML 502, validation 422 and revision 409. |
| Remote requests could receive the local MFA preview exception through a loopback proxy | The local exception checked the socket peer only. The frontend proxy now forwards client addresses; the backend requires the peer and every forwarded address to be loopback, rejecting malformed addresses. The exception remains disabled in production. | Regression test failed with HTTP 200 before the fix, then returned 403 for remote/mixed/invalid addresses and retained local access. |
| Terminal commands could falsely report successful execution | `/api/sandbox/exec` intercepted some commands and returned simulated Linux output before checking SSH configuration. Removed this interception and its unused simulation helper. Commands now use the existing real SSH path or report a connection/configuration error. | Regression test covers permissions, systemctl, journalctl and background-command examples without a configured host; all now return real-path errors rather than simulated success. No external SSH host was contacted. |
| Trainer AI could retain a field after it became sensitive or read-only | Added a shared field eligibility policy and revalidated at insertion. Sensitive names/IDs/autocomplete types are excluded, and changing route/query or focusing a sensitive field clears the captured context. | Eligibility tests cover title/objective fields, password/email/key/token fields, payment autocomplete, disabled/read-only fields and unsupported controls. |
| Codex panel state could survive a Campus account change | The conversation state now lives in an account-keyed component, so changing Campus identity remounts the panel instead of reusing the previous transcript, pairing state or callbacks. | Account boundary regression check and existing connected/disconnected panel rendering tests pass. Browser account-switch verification is still pending. |

Backend changes are mirrored under `appsail/`. Existing MFA enrollment, password verification, work publishing and user-owned SSH credentials remain subject to their existing authorization rules.

## Validation

- Production build and TypeScript: pass.
- Frontend startup budget: pass, 80,539 gzip bytes.
- UI checks: 163 passed.
- Codex companion checks: 9 passed.
- Course catalog checks: 6 passed.
- Backend integration suite: 284 passed against local backend sources.
- Hosted source parity suite: 284 passed against AppSail sources, using the local test interpreter/dependency environment (not an actual hosted deployment).
- Hosted source closure: 35 files verified; private runtime paths remain excluded.
- Python installed dependency consistency (`pip check`): pass. This checks compatibility, not vulnerability status.
- API route observation: 244 of 273 HTTP method/route combinations exercised; 231 had a successful response. This is route observation, not line coverage or proof of exhaustive authorization testing.

Evidence is under ignored `tmp/`: `audit-final-*.log`, `v6-validation/results.json`, `v6-validation/hosted-api-coverage.json`, and `v5-validation/backend-api-coverage.json`. Tests use isolated temporary databases.

## Open findings and limits

### Dependency vulnerabilities — not a clean security sign-off

The npm audit returned **15 affected package nodes: 13 high and 2 moderate**. Several nodes describe the same transitive advisory; these are not 15 independent vulnerabilities.

- The high findings flow through picomatch and related build/file-watching dependencies. The advisory affects picomatch through 4.0.7; 4.0.7 was also the newest published version returned by the registry during this audit. No unverified patch or forced Tailwind/Excalidraw downgrade was applied. These utilities are principally build/dev tooling; no application feature accepting user-controlled glob patterns was identified. This does not constitute proof that every transitive use is unreachable.
- React Router advisories remain. One concerns redirect handling and another SSR hydration. Production is a client-rendered SPA, but user-controlled navigation destinations still require review. The audit's suggested fix crosses to Router 7; it was not silently installed as a patch.
- The installed Python environment scan checked 49 packages and found advisory IDs for AnyIO, Starlette, dnspython, python-dotenv, python-multipart, python-jose, ecdsa, pytest, pip and setuptools. Details and compatible fix versions are recorded in `tmp/backend-advisory-details.json` and `tmp/backend-patch-compatibility.json`.
- Local Python is 3.9; AppSail is configured for Python 3.12 and has a separate older pinned requirements file. Current fixes checked for AnyIO/Starlette/python-dotenv/python-multipart require at least Python 3.10, and dnspython fixes require 3.11. Upgrade and test the runtime and both dependency environments together before production use. Source parity tests alone do not validate the pinned hosted dependency environment.
- JWT validation currently pins HS256; do not broaden accepted algorithms to work around the python-jose advisory. Some reported advisories have no specified upstream fix.

No `npm audit fix --force`, broad framework upgrade, or in-place Python environment replacement was performed. Review these findings before a release; recheck upstream patch availability by **25 November 2026**. Advisory details may change.

### Browser checks

The browser access host was unavailable. Real-browser interactions, responsive layouts, keyboard navigation, browser console output and actual AI response insertion were not verified during this audit. SSR/component tests do not replace these checks.

### External integrations

No live OpenAI/Codex generation, paid provider request, external SSH session or production AppSail deployment was used for verification. Integration tests use controlled responses where appropriate. Each trainer/student must still pair their own local companion and use an account with the required access.

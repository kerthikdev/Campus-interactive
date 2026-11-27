# Git for CI/CD verification

[Open Git for CI/CD](http://localhost:4170/cicd/#/git-for-cicd/1)

| Step | Beats | What the scene shows |
| --- | ---: | --- |
| 1. Overview | 7 | A direct push breaks checkout. Asha’s reviewed fix takes the branch-to-pipeline path for v1.4.1. |
| 2. Branching strategies | 7 | An old branch conflicts. Commit graphs show a short trunk branch, GitHub flow, and classic GitFlow with release and hotfix merges. |
| 3. Pull requests and protection | 7 | GitHub rejects the direct push, and a failing required check blocks PR #42 until the new revision passes, receives approval, and has its discussion resolved. |
| 4. Conventional commits | 7 | The commit-message check rejects an unstructured subject. A configured release tool previews a bug-fix changelog for v1.4.1. |
| 5. Webhooks | 7 | A signature mismatch returns 401. The corrected delivery is verified, accepted, queued once, and reported on the original commit. |
| 6. Monorepo vs polyrepo | 6 | Path filters scope a shared repository’s builds. A versioned library release feeds two separate repos and their CI pipelines. |
| 7. Recap | 7 | Review, merge policy, event identity, and scoped checks come together in one green scene. The next step opens CI/CD Concepts. |

## Checks

- All 159 CI/CD tests passed. Coverage includes the seven step URLs, failure-first scenes, active flow paths, command explanations, 2.6-second timing, transcript limits, visible-node references and spacing. Tests also cover a blocked merge and duplicate webhook delivery.
- The Vite build succeeded with Tailwind content and chunk-size warnings.
- Chromium checked all 48 beats, with 288 views across 1440 × 900, 1280 × 800, and 390 × 844 in both themes. Checks covered camera stability, label and badge collisions, clipping, terminal overflow, caption, status, visible nodes and console errors. Playback, pause, keyboard selection, replay, and navigation into CI/CD Concepts were exercised.
- Opened and compared Software Delivery Basics steps 1–6 and Linux Basics steps 1–5. Reviewed the rebuilt lesson’s desktop and phone captures.
- GitHub and GitLab accounts, webhook delivery, and semantic-release were represented by examples. Live provider runs, Safari, and Firefox were outside this check. The densest GitFlow graphs use small labels on phones, with the expandable Diagram stages list for readable stage names.

[CI/CD tests](tests.log) · [Vite build](build.log) · [Chromium audit](browser.log) · [Per-beat results](browser-results.json)

## Screenshots

- Desktop light mode. [Steps 1–3](1440-steps-1-3.jpg) · [Steps 4–7](1440-steps-4-7.jpg)
- Phone dark mode. [Steps 1–3](390-steps-1-3.jpg) · [Steps 4–7](390-steps-4-7.jpg)
- [Software Delivery and Linux reference scenes](references.jpg)

## Technical references

- The protected-branch and skipped-check examples use [GitHub branch protection](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches) and [required-check troubleshooting](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks).
- Commit classification follows the [Conventional Commits specification](https://www.conventionalcommits.org/en/v1.0.0/) and the configured [semantic-release workflow](https://semantic-release.gitbook.io/semantic-release).
- The delivery example uses [GitHub signature verification](https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries), [GitHub redelivery guidance](https://docs.github.com/en/webhooks/testing-and-troubleshooting-webhooks/redelivering-webhooks), and [GitLab’s webhook header reference](https://docs.gitlab.com/user/project/integrations/webhooks/).
- The repository example uses [GitHub Actions workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax).

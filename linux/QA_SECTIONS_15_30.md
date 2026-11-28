# Linux sections 15–30 QA

The baseline was 989 passing unit tests. The latest run passed 990. The production build passed
with the existing bundle-size warning. No lesson commands ran on the Mac.

| Section | Step | Beat | Problem | Expected result | Severity | Evidence | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Scripting and shared lesson UI | First script | Write | Terminal caret kept blinking after Pause | Terminal animations pause with the stage and resume on Play | Medium | [Write beat](../../learnhub/tmp/linux-qa-15-30/scripting/1440-light/1-1.png) | Fixed. Playwright checks the caret’s animation play state. |
| Scripting and sections 16–30 | Variables and other steps without a lab | All | Practice this step linked to a filtered catalog with no matching entry | Show the link only when practice data has the exact lesson route | Medium | [Variables stage](../../learnhub/tmp/linux-qa-15-30/scripting/1440-light/2-1.png) | Fixed. Browser regression checks Scripting 1 and 2, Automation 1, and the existing Basics 1 link. |
| Scripting | First script | Next line | The two arrows cross between Bash, the script lines and the terminal | Show the first output and next execution as visually separate paths | Medium | [Next line](../../learnhub/tmp/linux-qa-15-30/scripting/1440-light/1-4.png) | Fixed with a terminal position outside both paths. |

The pause rule applies to the shared lesson terminal, including sections 1–14.
The Practice link change is scoped to sections 15–30. No Practice, Labs,
Playground or Theory content changed.

## Resume

Resume the factual and interaction audit at **Scripting, step 1 (First script), beat 1 (Write)**. The crossing paths in beat 4 were fixed.
The 36 Scripting stage beats were viewed in the light desktop contact sheets.
The remaining sections still need visual and semantic review. Captures alone do
not mark a beat as passed.

The screenshot root is `../../learnhub/tmp/linux-qa-15-30/`. Captures use
`<section>/<width>-<theme>/<step>-<beat>.png`. The targeted regression is
`scripts/check-late-lesson-controls.cjs`.

| Section | Beats passed | Findings | Fixed | Open | Full verification pending |
| --- | ---: | ---: | ---: | ---: | ---: |
| Scripting | 0 | 3 | 3 | 0 | 36 |
| Scheduling | 0 | — | — | — | 29 |
| Logs | 0 | — | — | — | 29 |
| Monitoring | 0 | — | — | — | 34 |
| Security | 0 | — | — | — | 30 |
| Firewall | 0 | — | — | — | 29 |
| Boot | 0 | — | — | — | 33 |
| Kernel | 0 | — | — | — | 28 |
| Swap | 0 | — | — | — | 28 |
| Backup | 0 | — | — | — | 29 |
| Text | 0 | — | — | — | 38 |
| Environment | 0 | — | — | — | 33 |
| Troubleshooting | 0 | — | — | — | 35 |
| Web server | 0 | — | — | — | 29 |
| Containers | 0 | — | — | — | 33 |
| Automation | 0 | — | — | — | 28 |

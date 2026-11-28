# Linux sections 1–14 QA

Baseline on 2026-11-28 was 967 passing tests. The running app is at
http://127.0.0.1:4187/linux/#/basics/1. No lesson commands were run on the Mac.

Evidence is in [the QA screenshot folder](../../learnhub/tmp/linux-qa/). Viewport
folders contain stage screenshots by step and beat. A capture is evidence for
review and does not mark the beat as passed.

| Section | Step | Beat | Problem | Expected result | Severity | Screenshot | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Basics | Overview | 1–4 | Beat locations were indicated by dots with no direct seek control | All four beats have buttons | Medium | [Overview](../../learnhub/tmp/linux-qa/basics/1440-light/1-1.png) | Fixed |
| Basics | Recap | 1–4 | Beat locations were indicated by dots with no direct seek control | All four beats have buttons | Medium | [Recap](../../learnhub/tmp/linux-qa/basics/1440-light/8-1.png) | Fixed |
| Basics | Overview | Any | Space on the focused theme button toggled playback | Space activates the focused control, and Space on the page toggles playback | High | [Overview controls](../../learnhub/tmp/linux-qa/basics/1440-light/1-1.png) | Fixed and browser retested |
| Basics | Shell | 1 | Missing-command example left the overall status unclear | Distinguish failure of lss from success of the default pipeline | Medium | [Pipeline error](../../learnhub/tmp/linux-qa/basics/1440-light/3-1.png) | Fixed |
| Basics | Kernel | 7 | The backup diagram showed the preceding CPU/memory command as the current command | Identify backup traffic as a separate illustration | Medium | [Backup](../../learnhub/tmp/linux-qa/basics/1440-light/2-7.png) | Fixed, retake inspected |
| Basics | Everything is a file | 1–4 | Generic subject and round trip obscured EOF, discarded output and the hostname source | Show the null device, independent uname output, file type and configuration file | High | [Discard example](../../learnhub/tmp/linux-qa/basics/1440-light/6-2.png) | Fixed, representative retakes inspected |
| Basics | Users & privileges | 1–4 | Generic subject gave no indication of requested path, denial or effective identity | Show the denied read and distinguish shell UID 1000 from authorized command UID 0 | High | [Denied read](../../learnhub/tmp/linux-qa/basics/1440-light/7-1.png) | Fixed, representative retakes inspected |

| Basics | Syscalls and other command-heavy steps | Multiple | Mobile status tiles elided command and result values | Allow metric values to wrap on mobile | Medium | [Mobile syscall](../../learnhub/tmp/linux-qa/basics/390-dark/4-3.png) | Fixed and browser retested |
| Basics | Multiple | All | Transcript labels did not identify example-host output when the virtual shell could not reproduce it | Label the transcript as example output | Medium | [Terminal](../../learnhub/tmp/linux-qa/basics/notes/6.png) | Fixed and browser retested |
| Basics | Overview, Kernel, Shell, Syscalls, Distros, Recap | All | No step-specific theory destination is exposed | Link a matching existing theory item where one exists | Medium | [Overview notes](../../learnhub/tmp/linux-qa/basics/notes/1.png) | Open. Matching theory destinations still need review |
| Basics | Kernel, Syscalls, Distros, File interfaces, Privileges | Multiple | Some SVG node and edge labels are small at 390 px | Stage labels remain legible without zoom | Medium | [Compact Kernel](../../learnhub/tmp/linux-qa/basics/390-dark/2-5.png) | Open |

| Basics | All | Multiple | Stage objects in the original Basics renderer have no interactive explanation or keyboard focus | Expose an explanation through hover, click and keyboard | High | [Syscall scene](../../learnhub/tmp/linux-qa/basics/390-light/4-5.png) | Open |

## Content changes

- Shell error caption changed from “Bash cannot find lss, the misspelled program name” to “Bash cannot find lss. With Bash’s default settings, the pipeline still exits 0 because head succeeds.” The command guide now explicitly explains the pipefail exception. The error output is unchanged. [Bash reference, Pipelines](https://www.gnu.org/software/bash/manual/html_node/Pipelines.html)
- Kernel protection caption now starts “In a separate example,” and the command metric changes from the preceding nproc/free pipeline to “No shell command.” The original transcript remains with a note identifying the separate backup illustration.
- Null-device caption changed from “The command finishes and the repair goal is still open” to “Reading /dev/null reaches end-of-file immediately and prints nothing.” [Linux null(4)](https://man7.org/linux/man-pages/man4/null.4.html)
- Privilege caption changed from “The command exits before reaching the repair goal” to “The regular user is denied access to the protected file.” The terminal continues to show the original permission diagnostic. The updated animation keeps the invoking shell at UID 1000 and shows UID 0 on the sudo command. [sudoers(5)](https://www.sudo.ws/docs/man/1.9.14/sudoers.man.pdf)

## Runtime checks

- The virtual shell reproduced the example kernel release, hostname and empty output with exit 0 for the default missing-command pipeline. The real Linux form of the pipeline status is documented by Bash. GNU Coreutils documents the uname and nproc options used in the lesson. [GNU uname](https://www.gnu.org/software/coreutils/manual/html_node/uname-invocation.html) · [GNU nproc](https://www.gnu.org/software/coreutils/manual/html_node/nproc-invocation.html)
- Still unverified on native Linux in this audit are GNU uname's rejected option and OS label, nproc/free, the strace output, package-install examples, the host-specific long directory listing, null-device commands, the protected-file read, and effective UID output. The general virtual shell either lacked these behaviors or returned different sample values. The terminal now labels the recordings “Example output.”
- Browser interaction checked direct seek, pause with a stationary packet, resume, R, arrow navigation, Back, Next, numbered steps, browser history, refresh, the reader switch, search open and close, theme keyboard activation, the mobile drawer and bottom buttons, full-screen entry and exit, and the Shell practice link. Remaining checks include node explanations, progress, all other navigation links, in-beat CSS pause and full seek/playback equivalence.
- Latest completed unit suite has 972 passing tests, and the production build passed with a chunk-size warning. Playwright regression script is `scripts/check-lesson-keyboard.mjs`.

## Resume

Start by finishing Basics. All 44 stage beats were visually inspected in the
1440×900 light-theme pass. Final Playwright captures contain 264 stage images
with all 44 beats at every requested viewport/theme combination. The capture log
contains no page errors, console errors, failed requests or horizontal page
overflow. The revised topics and mobile metric layout were spot-checked at
full size. Complete the remaining visual variants, notes, terminal and
interaction checks. Example-host
output has not been verified against a native Linux run in this audit. No beat
has been marked fully passed. Then continue in course order with Commands.

| Section | Steps in scope | Beats in scope | Steps with stage screenshots reviewed | Beats with stage screenshots reviewed | Issues found | Fixes implemented | Open findings | Full verification pending (beats) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Basics | 8 | 44 | 8 | 44 | 12 | 9 | 3 | 44 |
| Commands | 11 | 57 | 0 | 0 | — | — | — | 57 |
| Files | 12 | 70 | 0 | 0 | — | — | — | 70 |
| Users | 11 | 76 | 0 | 0 | — | — | — | 76 |
| Groups | 9 | 78 | 0 | 0 | — | — | — | 78 |
| Permissions | 10 | 83 | 0 | 0 | — | — | — | 83 |
| Processes | 12 | 53 | 0 | 0 | — | — | — | 53 |
| Services | 11 | 55 | 0 | 0 | — | — | — | 55 |
| Packages | 10 | 50 | 0 | 0 | — | — | — | 50 |
| Disks | 9 | 45 | 0 | 0 | — | — | — | 45 |
| Filesystems | 15 | 85 | 0 | 0 | — | — | — | 85 |
| LVM | 7 | 35 | 0 | 0 | — | — | — | 35 |
| Networking | 8 | 41 | 0 | 0 | — | — | — | 41 |
| SSH | 7 | 35 | 0 | 0 | — | — | — | 35 |


## Course-wide browser sweep

A fresh run on the local dashboard opened all 244 lesson routes in all 30
sections, followed all 29 Next transitions across section boundaries, and
checked sidebar navigation, search, and completion progress. It reported no
placeholder text, text-card scenes or browser errors. This is route and
navigation coverage. The full per-beat audit remains open.

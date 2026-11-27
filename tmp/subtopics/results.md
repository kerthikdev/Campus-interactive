# Linux sections 1–11 sub-topic update

| Section | Sidebar sub-topics before | After | Labs added | Existing lab links migrated |
| --- | ---: | ---: | ---: | ---: |
| Linux Basics | 4 | 6 | 8 | 3 |
| Linux Commands | 5 | 9 | 14 | 11 |
| File and Directory Management | 6 | 10 | 13 | 53 |
| User Management | 5 | 9 | 14 | 47 |
| Group Management | 5 | 7 | 9 | 21 |
| File Permissions | 5 | 8 | 14 | 40 |
| Process Management | 5 | 10 | 16 | 45 |
| Service Management | 5 | 9 | 12 | 39 |
| Package Management | 4 | 8 | 13 | 38 |
| Disk Management | 4 | 7 | 10 | 25 |
| File System Management | 10 | 13 | 9 | 45 |
| Total | 58 | 96 | 132 | 367 |

The sidebar counts exclude Overview and Recap. All eleven sections now list Recap consistently. The 39 standalone lessons include the split of the original combined umask and special-bits step, giving a net increase of 38 lesson steps. Each standalone topic has four captioned beats, its own searchable theory notes, and one guided, independent and troubleshooting lab. Fifteen additional exercises bring previously under-covered destinations to at least three gradable labs.

Lesson IDs and project stage lab IDs continue to identify the same saved records. Saved lesson indices migrate through the original lesson order. Lab links follow the moved topics where a specific existing lab clearly exercises the promoted material. Theory links include links back to the corresponding animation. The 16 original theory modules retain their source pages and reconstruction checks.

## Sandbox additions

- Nano and Vim open a browser editor backed by the virtual filesystem. Saving a systemd drop-in through systemctl edit reloads unit definitions. The service model also reports targets, selected effective directives, and configured dependencies.
- The shell now reports additional file types through stat, recognizes scripts by content, handles combined gzip flags and records the compressed archive flag. printf accepts the escaped-string format used by the editor.
- APT reads exact-version preferences and previews security patches in the fixture. The sandbox models venv creation, pip package inspection, npm manifest queries and checks of installed project dependencies.
- The disk model reports the partition refresh and udev queue. The filesystem model grows virtual ext and mounted XFS filesystems and attaches temporary tmpfs volumes.

## Verification

- All 940 tests passed, including reference solutions, old routes, saved progress migration, the supplemental theory routes and eight dedicated shell regression tests. The foundations validator and Vite build passed. Vite reported a large-chunk warning. Build output is in site/linux.
- Playwright opened all 39 topics at 1440×900 and 400×860. It selected all four beats, compared captions and transcripts, confirmed the sidebar selection and checked lesson, theory and practice round trips. The Nano, Vim and unit-drop-in dialogs saved and passed grading, with reload verified for Nano and the unit drop-in.
- The overlap checker found zero text or horizontal node clipping issues across the new beats at both sizes. The full Linux Basics lesson also passed at 1440×900. Representative screenshots were inspected.

## Deferred and verification limits

LVM, RAID, networking and shell scripting stay in their later topics. The virtual shell covers the exercise operations. Full terminal-editor key emulation, live package repository transactions, automatic systemd restarts, and native distribution tests were outside this verification. All lesson and test commands that mutate state ran inside the virtual shell.

Platform references checked for service drop-ins, package trust, and filesystem growth. [systemctl manual](https://www.freedesktop.org/software/systemd/man/latest/systemctl.html) · [Ubuntu security updates](https://documentation.ubuntu.com/security/security-updates/) · [RHEL 9 filesystem management](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/htmlsingle/managing_file_systems/index)

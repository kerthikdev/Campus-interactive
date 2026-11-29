# Linux Practice audit

Phase 1 review only. All dispositions and catalog counts are proposals. No practice content, routes, progress or UI were edited.

## Scope and evidence

- Inventory includes 872 lab records, including 88 course briefs and five standalone labs, and 23 projects. The 867-entry legacy listing is a route index for the detailed records and is counted once.
- Ran 780 executable reference solutions in the in-process virtual shell, plus 2 additional fixture variants. 714 met the audit’s stored-output, exit-status and check assertions. 66 had discrepancies. These labs accounted for 77 command-level output discrepancies. A stored-output discrepancy can be stale formatting or simulator behavior and does not by itself prove native Linux behavior is wrong.
- Playwright opened a sample lab in each of the 30 sections with labs and all 23 projects at 1440×900 and 390×844. No page errors were recorded. Namespaces and Control Groups have no lab route to sample.
- 92 entries are manual or brief and have no runnable automatic solution. No previously successful command returned an unexpected command-not-found status. No tested documented wrong answer passed the full grader. This does not prove that all possible valid alternatives pass.
- 269 lab entries share a normalized title. The exact-duplicate comparison includes section, step, scenario, fixtures, command sequence, checks and goals. It found 0 safe automatic merge candidates.
- Baseline `npm test`: 999 passed. Isolated `npm run build` passed with the existing chunk size warning. Linux examples were evaluated only inside the course simulator. Native command output, cross-distribution behavior and exhaustive alternative-answer acceptance remain unverified.
- Sanity-check references for output and isolation include [uname(1)](https://man7.org/linux/man-pages/man1/uname.1.html), [fdisk(8)](https://man7.org/linux/man-pages/man8/fdisk.8.html), [namespaces(7)](https://man7.org/linux/man-pages/man7/namespaces.7.html) and the [Linux cgroup v2 manual](https://docs.kernel.org/admin-guide/cgroup-v2.html). A complete upstream fact check belongs with each proposed rewrite.

## Generator provenance

The interactive app loads `linux/src/practice-data` for the simulator and `linux/src/practice/{legacy-labs,labs,projects}.json` for its Practice routes. The two copies of `scripts/build-linux-practice.mjs` matched. Both target their repository’s nested `interactive/linux/src` by default. The interactive repository copy is missing `src/data/linuxPracticalTasksData.ts`. The follow-up isolated run supplied the missing Linux inputs from LearnHub. Standalone labs and projects are loaded separately by `linux/src/practice/data.js`.

Dry-run result: 25 changed practice-data paths in the temporary candidate. Do not use generator output in Phase 2 until its scope and content differences are reconciled.

## Coverage by section

| Section | Steps | Covered | Weak | Missing | Current simulator | Current standalone | Briefs | Proposed active |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Linux Basics | 8 | 7 | 1 | 0 | 27 | 0 | 0 | 15 |
| Linux Commands | 11 | 11 | 0 | 0 | 36 | 0 | 0 | 20 |
| File and Directory Management | 12 | 11 | 1 | 0 | 102 | 0 | 2 | 22 |
| User Management | 11 | 10 | 1 | 0 | 83 | 0 | 3 | 20 |
| Group Management | 9 | 8 | 1 | 0 | 35 | 0 | 0 | 16 |
| File Permissions | 10 | 8 | 2 | 0 | 63 | 0 | 6 | 18 |
| Process Management | 12 | 12 | 0 | 0 | 83 | 0 | 4 | 22 |
| Service Management | 11 | 11 | 0 | 0 | 75 | 0 | 5 | 20 |
| Package Management | 10 | 9 | 1 | 0 | 61 | 0 | 5 | 18 |
| Disk Management | 9 | 8 | 1 | 0 | 45 | 0 | 1 | 16 |
| File System Management | 15 | 15 | 0 | 0 | 68 | 0 | 4 | 25 |
| LVM Management | 7 | 1 | 1 | 5 | 4 | 0 | 2 | 13 |
| Networking | 8 | 1 | 1 | 6 | 23 | 0 | 5 | 15 |
| SSH and Remote Access | 7 | 1 | 0 | 6 | 1 | 0 | 2 | 13 |
| Shell Scripting | 7 | 1 | 0 | 6 | 2 | 0 | 7 | 13 |
| Job Scheduling | 6 | 2 | 2 | 2 | 5 | 0 | 5 | 12 |
| Log Management | 6 | 1 | 0 | 5 | 48 | 0 | 7 | 12 |
| System Monitoring | 7 | 1 | 2 | 4 | 6 | 0 | 5 | 13 |
| Security Management | 6 | 0 | 2 | 4 | 1 | 0 | 3 | 12 |
| Firewall Management | 6 | 1 | 1 | 4 | 2 | 0 | 2 | 12 |
| Boot Management | 7 | 0 | 3 | 4 | 2 | 0 | 5 | 13 |
| Kernel Management | 6 | 1 | 0 | 5 | 1 | 0 | 2 | 12 |
| Storage and Swap | 6 | 1 | 0 | 5 | 1 | 0 | 0 | 12 |
| Backup and Restore | 6 | 1 | 1 | 4 | 2 | 0 | 6 | 12 |
| Text Processing | 8 | 0 | 0 | 8 | 0 | 1 | 0 | 15 |
| Environment Variables | 7 | 1 | 0 | 6 | 3 | 0 | 7 | 13 |
| Linux Troubleshooting | 7 | 0 | 0 | 7 | 0 | 1 | 0 | 13 |
| Web Server Management | 6 | 0 | 0 | 6 | 0 | 1 | 0 | 12 |
| Linux Namespaces | 9 | 0 | 0 | 9 | 0 | 0 | 0 | 16 |
| Control Groups (cgroups) | 10 | 0 | 0 | 10 | 0 | 0 | 0 | 18 |
| Containers | 7 | 0 | 0 | 7 | 0 | 1 | 0 | 13 |
| Linux Automation | 6 | 0 | 0 | 6 | 0 | 1 | 0 | 12 |

Coverage means at least one beginner or guided lab with a passing reference solution and valid step link. Weak means a linked lab exists but it is manual, advanced, or has an audit discrepancy. Missing means no valid step link. Many weak and missing entries may be addressed by adapting existing labs. The proposed active list is intentionally smaller than the URL-compatible inventory.


### Linux Basics

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | Linux at a glance | Covered | learn-basics-1, audit-basics-identity, guided-basics-running-release, work-basics-shift-handoff |
| 2 | The kernel runs the hardware | Covered | learn-basics-2, independent-basics-cpu-memory, work-basics-kernel-flag |
| 3 | The shell is your interpreter | Covered | learn-basics-3, guided-basics-shell-pid, bridge-basics-shell-environment |
| 4 | Programs ask through system calls | Covered | audit-basics-trace, guided-basics-syscall-trace, bridge-basics-kernel-cpu |
| 5 | Same kernel, many distributions | Covered | learn-basics-5, audit-basics-files-and-licenses, independent-basics-os-report, work-basics-ticket-build-info, work-basics-case-mismatch |
| 6 | Everything is a file | Covered | topic-basics-everything-files-guided, topic-basics-everything-files-independent, topic-basics-everything-files-troubleshooting |
| 7 | Users & privileges | Covered | topic-basics-privileges-guided, topic-basics-privileges-independent, topic-basics-privileges-troubleshooting |
| 8 | The whole stack | Weak | learn-basics-6, checkpoint-basics, capstone-onboard-server |

Proposed active list

- 1. Linux at a glance — `learn-basics-1` (keep)
- 2. The kernel runs the hardware — `learn-basics-2` (keep)
- 3. The shell is your interpreter — `guided-basics-shell-pid` (keep)
- 4. Programs ask through system calls — `audit-basics-trace` (keep)
- 5. Same kernel, many distributions — `audit-basics-files-and-licenses` (keep)
- 6. Everything is a file — `topic-basics-everything-files-guided` (keep)
- 7. Users & privileges — `topic-basics-privileges-guided` (keep)
- 8. The whole stack — `checkpoint-basics` (adapt to a guided basic lab)
- Core — `independent-basics-cpu-memory` · Prepare a CPU and memory inventory
- Core — `independent-basics-os-report` · Save host and distro details in a report
- Core — `work-basics-shift-handoff` · Identify the training host
- Core — `work-basics-ticket-build-info` · Collect platform metadata
- Core — `topic-basics-everything-files-independent` · Identify the file type of the null device.
- Troubleshooting — `work-basics-kernel-flag` · Recover from a bad kernel lookup
- Troubleshooting — `work-basics-case-mismatch` · Resolve a case-sensitive filename

### Linux Commands

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | Reading the prompt | Covered | learn-commands-1, audit-commands-host-status |
| 2 | Find your location and files | Covered | learn-commands-2, guided-commands-hidden-files, independent-commands-two-log-names |
| 3 | cd: move around the directory tree | Covered | learn-commands-3, audit-commands-paths, work-commands-release-worktree |
| 4 | Read and print with cat and echo | Covered | learn-commands-4, audit-commands-streams, work-commands-retain-summary |
| 5 | Pipes & redirection | Covered | work-commands-missing-stderr, topic-commands-pipes-guided, topic-commands-pipes-independent, topic-commands-pipes-troubleshooting |
| 6 | Wildcards & quoting | Covered | audit-commands-wildcards, work-commands-quote-spaces, topic-commands-wildcards-guided, topic-commands-wildcards-independent, topic-commands-wildcards-troubleshooting |
| 7 | Viewing files | Covered | topic-commands-viewing-guided, topic-commands-viewing-independent, topic-commands-viewing-troubleshooting |
| 8 | Find help for a Linux command | Covered | audit-commands-help, guided-commands-manual-search, bridge-commands-manual-shape |
| 9 | Bash history and exit codes | Covered | learn-commands-6, audit-commands-status, guided-commands-last-status, independent-commands-conditional-report |
| 10 | Chaining & shortcuts | Covered | topic-commands-chaining-guided, topic-commands-chaining-independent, topic-commands-chaining-troubleshooting |
| 11 | Put the commands together | Covered | learn-commands-7, checkpoint-commands, bridge-commands-recap-handoff |

Proposed active list

- 1. Reading the prompt — `learn-commands-1` (keep)
- 2. Find your location and files — `guided-commands-hidden-files` (keep)
- 3. cd: move around the directory tree — `learn-commands-3` (keep)
- 4. Read and print with cat and echo — `learn-commands-4` (keep)
- 5. Pipes & redirection — `topic-commands-pipes-guided` (keep)
- 6. Wildcards & quoting — `audit-commands-wildcards` (keep)
- 7. Viewing files — `topic-commands-viewing-guided` (keep)
- 8. Find help for a Linux command — `guided-commands-manual-search` (keep)
- 9. Bash history and exit codes — `learn-commands-6` (keep)
- 10. Chaining & shortcuts — `topic-commands-chaining-guided` (keep)
- 11. Put the commands together — `learn-commands-7` (keep)
- Core — `independent-commands-two-log-names` · Extract just the single-letter log names
- Core — `independent-commands-conditional-report` · Record a release fallback
- Core — `work-commands-release-worktree` · Select the right release directory
- Core — `work-commands-retain-summary` · Extract a clean deployment summary
- Core — `checkpoint-commands` · Checkpoint · Prepare a release handoff
- Core — `topic-commands-pipes-independent` · Append a marker to the existing todo file.
- Troubleshooting — `work-commands-missing-stderr` · Capture the reason for a missing file
- Troubleshooting — `work-commands-quote-spaces` · Read a report whose name contains spaces
- Troubleshooting — `topic-commands-pipes-troubleshooting` · Capture only the missing-path diagnostic.

### File and Directory Management

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | Turn loose files into a project | Covered | l_2_guide-fixture-e7b449348ff1, l_2_guide-fixture-fac8d675cbee, l_2_guide-60ea81a61c5b, l_2_guide-3e7027e9c71a, l_2_guide-fixture-8beaa1b6389d, l_2_guide-0c3a829f4fb3, l_2_guide-d647a481f82a, l_2_guide-fixture-060fc98a3946, l_2_guide-fixture-6eed9c52036b, l_2_guide-fixture-1e1e2267ea27, l_2_guide-fixture-cf699ff609c3, l_2_guide-fixture-f9cc7af4bd17, l_2_guide-96c55db7563f, l_2_guide-fixture-28723a421ab9, l_2_guide-5ad358626136, l_2_guide-5ede1f15ba40, l_2_guide-fixture-d6bf696cd826, l_2_guide-fixture-8f15b099ef7a, l_2_guide-3c9c3a25f60d, l_2_guide-10a819147f23, l_2_guide-51a18ed34497, ptask_2_2, asgn_2_2 |
| 2 | Make directories with mkdir | Covered | c1-lab-lab1, l_2_guide-cb8c96427089, l_2_guide-b6cfc399a874, l_2_guide-08079145d9a6, ptask_2_1, asgn_2_1 |
| 3 | Create empty files with touch | Covered | c1-lab-lab2, l_2_guide-584e32c81c28, l_2_guide-a7617a0a0151, l_2_guide-dd712a9a3823, l_2_guide-d9e13ea42df9, l_2_guide-abd8f2ed8081, l_2_guide-076dbb4fc1b2, l_2_guide-4f2f2700c29d, audit-files-write-and-archive |
| 4 | Inspect: ls, stat & file | Covered | topic-files-inspect-guided, topic-files-inspect-independent, topic-files-inspect-troubleshooting |
| 5 | Editing: nano & Vim | Covered | topic-files-editing-guided, topic-files-editing-independent, topic-files-editing-troubleshooting |
| 6 | Copy files and directories | Covered | c1-lab-lab5, l_2_guide-fixture-0faa40f84a72, l_2_guide-fixture-3b7860d31e60, l_2_guide-fixture-97490b557b3b, l_2_guide-fixture-3d20583a8f45, l_2_guide-fixture-46fc8a49a472, l_2_guide-fixture-684112aaeeba, l_2_guide-fixture-dabf024f3c73, l_2_guide-9c8fe427b4e0, l_2_guide-fixture-b82e8cff438c, l_2_guide-15ba06052a1c, l_2_guide-b48877b2ae18, l_2_guide-fixture-f56e723a7f52, ptask_2_3, asgn_2_3, audit-files-copy-metadata, independent-files-preserve-target |
| 7 | Move and rename with mv | Covered | c1-lab-lab3, l_2_guide-fixture-3c475d68001e, l_2_guide-fixture-750a0063bd70, l_2_guide-fixture-cb955dce76aa, l_2_guide-fixture-a86c2b1f942a, guided-files-rename-document |
| 8 | Links: ln & ln -s | Covered | independent-files-discover-dangling, work-files-dangling-release, topic-files-links-guided, topic-files-links-independent, topic-files-links-troubleshooting |
| 9 | Remove files and directories safely | Covered | c1-lab-lab4, c1-lab-lab6, l_2_guide-fixture-29db916d5132, l_2_guide-fixture-0754942d6861, l_2_guide-fixture-7b2c04fdf408, l_2_guide-fixture-998babdbd668, l_2_guide-9f745eaf6fa9, l_2_guide-fixture-01cb3bdd1653, l_2_guide-fixture-78dba270856c, l_2_guide-fixture-ba353feebd72, l_2_guide-fixture-b3eb4fc73141, l_2_guide-fixture-315d9bd334de, l_2_guide-fixture-2a252e92aa3f, ptask_2_4, audit-files-confirm-removal, work-files-cleanup-log |
| 10 | Search a directory tree with find | Covered | l_2_guide-f54edfe06cd9, l_2_guide-0197cf552a99, l_2_guide-87e073d01dd0, l_2_guide-0b7386b694ad, l_2_guide-a15dcbc7e213, l_2_guide-fixture-192f571f2f6b, l_2_guide-7968a4464de2, l_2_guide-bb7e290fa47f, audit-files-indexed-search, work-files-scan-logs |
| 11 | Archive: tar & gzip | Covered | topic-files-archive-guided, topic-files-archive-independent, topic-files-archive-troubleshooting |
| 12 | Build and clean up a project tree | Weak | work-files-assemble-release, checkpoint-files, bridge-files-recap-snapshot |

Proposed active list

- 1. Turn loose files into a project — `l_2_guide-fixture-e7b449348ff1` (keep)
- 2. Make directories with mkdir — `l_2_guide-cb8c96427089` (keep)
- 3. Create empty files with touch — `c1-lab-lab2` (keep)
- 4. Inspect: ls, stat & file — `topic-files-inspect-guided` (keep)
- 5. Editing: nano & Vim — `topic-files-editing-guided` (keep)
- 6. Copy files and directories — `c1-lab-lab5` (keep)
- 7. Move and rename with mv — `c1-lab-lab3` (keep)
- 8. Links: ln & ln -s — `topic-files-links-guided` (keep)
- 9. Remove files and directories safely — `c1-lab-lab6` (keep)
- 10. Search a directory tree with find — `l_2_guide-f54edfe06cd9` (keep)
- 11. Archive: tar & gzip — `topic-files-archive-guided` (keep)
- 12. Build and clean up a project tree — `work-files-assemble-release` (adapt to a guided basic lab)
- Core — `independent-files-preserve-target` · Protect an existing destination while copying
- Core — `independent-files-discover-dangling` · Report a dangling deployment link
- Core — `work-files-scan-logs` · Build a live log inventory
- Core — `checkpoint-files` · Checkpoint · Stage and clean a release tree
- Core — `topic-files-inspect-independent` · Record directory listing and numeric permissions for owned.txt.
- Core — `topic-files-editing-independent` · Write the ready marker to a new file through Vim.
- Core — `topic-files-links-independent` · Create one more hard-link name for the original note.
- Troubleshooting — `work-files-dangling-release` · Restore a broken current release link
- Troubleshooting — `work-files-cleanup-log` · Remove only an obsolete artifact
- Troubleshooting — `topic-files-inspect-troubleshooting` · Set immutable on owned.txt and inspect its flags.

### User Management

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | Read a Linux user account | Covered | l_1_guide-fixture-dea7f1b88d71, l_1_guide-fixture-37ec57b89fe8, l_1_guide-9d723d0c2897, l_1_guide-fixture-6108fb3d44ce, l_1_guide-c5bac94b4cb4, l_1_guide-fixture-b69b276577e1, l_1_guide-1cca74282704, l_1_guide-fixture-24ad06af0fa7, l_1_guide-49b7c03abc17, l_1_guide-fixture-6a101dab7770, l_1_guide-c0f709dd29b3, l_1_guide-ec40ddb6fa1d, l_1_guide-97ebd2c2c8fc, l_1_guide-bc796137eb8e, l_1_guide-fixture-2b6c4f113bad, l_1_guide-fixture-820a39e0bf8a, l_1_guide-fixture-2d61130c964e, l_1_guide-fixture-1d797f86c4da, l_1_guide-fixture-febe08e3c445, l_1_guide-725f17da7a86, ptask_1_1, ptask_1_3, ptask_1_4, asgn_1_3, guided-users-lookup-account |
| 2 | Account files | Covered | topic-users-account-files-guided, topic-users-account-files-independent, topic-users-account-files-troubleshooting |
| 3 | Create Bob and set a password | Covered | c1-lab-users, l_1_guide-000673c1a926, l_1_guide-b589aec0dfc9, l_1_guide-6ea95d6edcca, l_1_guide-fixture-d8bfafedf22f, l_1_guide-fixture-a94d6d28f1da, l_1_guide-fixture-20ede1d1316a, l_1_guide-fixture-1af066b05209, l_1_guide-c6434e6f5b57, l_1_guide-fixture-a6662aae871c, l_1_guide-9c4938724580, l_1_guide-fixture-80242d7252f6, l_1_guide-81203ffbe342, l_1_guide-03aa990880a2, l_1_guide-00f5271102e1, asgn_1_1, work-users-onboard-priya |
| 4 | Switch identities with su and sudo | Covered | audit-users-logins-and-policy, guided-users-single-command-as, bridge-users-effective-mei |
| 5 | sudo & sudoers | Covered | topic-users-sudoers-guided, topic-users-sudoers-independent, topic-users-sudoers-troubleshooting |
| 6 | Change Bob’s account with usermod | Covered | l_1_guide-fixture-783b525351f9, l_1_guide-fixture-43b3cf0bdf0c, l_1_guide-fixture-2c0c18c7dc0e, l_1_guide-fixture-bf046cfad616, l_1_guide-fixture-0ecf13bc5dc1, l_1_guide-fixture-4029a9df5e91, l_1_guide-fixture-95fd2bb38dcb, independent-users-rename-account-home |
| 7 | Lock the password before deletion | Covered | c1-lab-passwords, l_1_guide-fixture-77bc30b4711d, l_1_guide-fixture-03fc83a6be0e, l_1_guide-fixture-c55ebc9a8352, l_1_guide-fixture-924736e38925, l_1_guide-fixture-e5b68d344f28, l_1_guide-fixture-f35ea5f14871, l_1_guide-fixture-bdbfa7d03b03, l_1_guide-fixture-bad44912c99e, ptask_1_2, asgn_1_2, work-users-restore-login |
| 8 | Password aging: chage | Covered | work-users-aging-policy, topic-users-aging-guided, topic-users-aging-independent, topic-users-aging-troubleshooting |
| 9 | Remove Bob’s account and files | Covered | l_1_guide-fixture-9fb76a9bcc7f, l_1_guide-fixture-069731373d41, l_1_guide-1487360391dc, work-users-offboard-priya |
| 10 | Service accounts & nologin | Covered | audit-users-home-skeleton, topic-users-service-accounts-guided, topic-users-service-accounts-independent, topic-users-service-accounts-troubleshooting |
| 11 | Follow a Linux account’s lifecycle | Weak | independent-users-expire-interactive-login, checkpoint-users, bridge-users-recap-account |

Proposed active list

- 1. Read a Linux user account — `l_1_guide-fixture-dea7f1b88d71` (keep)
- 2. Account files — `topic-users-account-files-guided` (keep)
- 3. Create Bob and set a password — `c1-lab-users` (keep)
- 4. Switch identities with su and sudo — `audit-users-logins-and-policy` (keep)
- 5. sudo & sudoers — `topic-users-sudoers-guided` (keep)
- 6. Change Bob’s account with usermod — `l_1_guide-fixture-783b525351f9` (keep)
- 7. Lock the password before deletion — `c1-lab-passwords` (keep)
- 8. Password aging: chage — `topic-users-aging-guided` (keep)
- 9. Remove Bob’s account and files — `l_1_guide-fixture-9fb76a9bcc7f` (keep)
- 10. Service accounts & nologin — `audit-users-home-skeleton` (keep)
- 11. Follow a Linux account’s lifecycle — `independent-users-expire-interactive-login` (adapt to a guided basic lab)
- Core — `independent-users-rename-account-home` · Reconcile a corrected login name
- Core — `work-users-onboard-priya` · Onboard Priya to the platform team
- Core — `work-users-aging-policy` · Apply password aging to an account
- Core — `checkpoint-users` · Checkpoint · Prepare access for a service and its owner
- Core — `topic-users-account-files-independent` · Read the permissions on the protected shadow database.
- Core — `topic-users-sudoers-independent` · Confirm the root account retains its numeric UID.
- Troubleshooting — `work-users-restore-login` · Unlock a valid login
- Troubleshooting — `work-users-offboard-priya` · Archive and remove a departing employee
- Troubleshooting — `topic-users-account-files-troubleshooting` · Find the owning identity and numeric GID for the dev group.

### Group Management

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | Share access with Linux groups | Covered | l_1_guide-fixture-4e784a373e4a, l_1_guide-fixture-9d5e61717ccf, l_1_guide-fixture-c4f5b893a7c8, l_1_guide-fixture-8fc0ee314e46, l_1_guide-3935fe2447ac |
| 2 | Group files, id & groups | Covered | topic-groups-group-files-guided, topic-groups-group-files-independent, topic-groups-group-files-troubleshooting |
| 3 | Create a group and check its GID | Covered | l_1_guide-d4895ca38304, l_1_guide-a4145c442407, work-groups-audit-team |
| 4 | Add members and keep existing access | Covered | l_1_guide-fixture-b515f7f27463, l_1_guide-fixture-02c5edb0863c, l_1_guide-fixture-72048d2247cd, l_1_guide-fixture-29b61c828e3f, l_1_guide-fixture-662ae00a43b8, l_1_guide-fixture-87e4eac96071, l_1_guide-ca5aa719e0c5, audit-groups-session-groups, work-groups-missing-membership |
| 5 | gpasswd & newgrp | Covered | topic-groups-newgrp-guided, topic-groups-newgrp-independent, topic-groups-newgrp-troubleshooting |
| 6 | Rename or renumber a group | Covered | l_1_guide-fixture-4a5454bebe8e, guided-groups-rename-group, bridge-groups-rename-ops |
| 7 | Build a shared project directory | Covered | c1-lab-groups, work-groups-team-workspace, work-groups-broken-shared-access |
| 8 | Delete a group and audit its files | Covered | l_1_guide-fixture-382998440659, independent-groups-retire-group, bridge-groups-retire-ops |
| 9 | Follow a Linux group’s lifecycle | Weak | checkpoint-groups, capstone-team-access, bridge-groups-recap-group |

Proposed active list

- 1. Share access with Linux groups — `l_1_guide-fixture-4e784a373e4a` (keep)
- 2. Group files, id & groups — `topic-groups-group-files-guided` (keep)
- 3. Create a group and check its GID — `l_1_guide-d4895ca38304` (keep)
- 4. Add members and keep existing access — `l_1_guide-fixture-b515f7f27463` (keep)
- 5. gpasswd & newgrp — `topic-groups-newgrp-guided` (keep)
- 6. Rename or renumber a group — `l_1_guide-fixture-4a5454bebe8e` (keep)
- 7. Build a shared project directory — `c1-lab-groups` (keep)
- 8. Delete a group and audit its files — `l_1_guide-fixture-382998440659` (keep)
- 9. Follow a Linux group’s lifecycle — `checkpoint-groups` (adapt to a guided basic lab)
- Core — `independent-groups-retire-group` · Remove an unused role group
- Core — `work-groups-team-workspace` · Create a group-owned collaboration space
- Core — `work-groups-audit-team` · Record who belongs to the dev group
- Core — `topic-groups-group-files-independent` · Identify Mei’s group membership by numeric ID and name.
- Core — `topic-groups-newgrp-independent` · Remove Mei from dev and leave the group itself in place.
- Troubleshooting — `work-groups-missing-membership` · Restore a missing supplementary group
- Troubleshooting — `work-groups-broken-shared-access` · Restore collaboration permissions

### File Permissions

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | Read the permissions on a file | Covered | l_3_guide-37db561369b3, l_3_guide-fixture-47ca41130a36, l_3_guide-fixture-b048e63d6860, l_3_guide-fixture-7dc3501d1f5e, l_3_guide-6c79deae4a4d, l_3_guide-e90b44860144, l_3_guide-fixture-168a890c79e2, l_3_guide-e0512edbadf8, ptask_3_1, ptask_3_2, ptask_3_3, ptask_3_4, asgn_3_2, asgn_3_3, guided-permissions-mode-readout |
| 2 | How Linux checks access | Covered | topic-permissions-access-checks-guided, topic-permissions-access-checks-independent, topic-permissions-access-checks-troubleshooting |
| 3 | Trace a permission denied error | Covered | l_3_guide-fixture-6ca877e1d745, l_3_guide-e19b02046495, l_3_guide-82b0e000143d, work-permissions-report-readable |
| 4 | Change file permissions with chmod | Covered | l_3_guide-fixture-7e9d0af1cd1e, l_3_guide-fixture-9c06f2d7e6f9, l_3_guide-fixture-51ce2c6d9ca7, l_3_guide-fixture-3f0061841dac, l_3_guide-fixture-dc1cfd3f3d9e, l_3_guide-fixture-85762b6971d8, l_3_guide-fixture-546baa1872df, l_3_guide-fixture-bfc67859c235, l_3_guide-fixture-1f8f9e0ce7d3, l_3_guide-fixture-a06e59a9e70f, l_3_guide-fixture-6aa2365d85a0, l_3_guide-fixture-dd0b7d538c4f, l_3_guide-73221c797aef, work-permissions-private-key |
| 5 | Run a script and diagnose failures | Weak | independent-permissions-interpreter-vs-exec, work-permissions-deploy-script, bridge-permissions-script-execute |
| 6 | Change the owner and group of a file | Covered | l_3_guide-fixture-390b9979b628, l_3_guide-fixture-80ae78a0e259, l_3_guide-fixture-af54017b01f7, l_3_guide-fixture-b744b3cce882, l_3_guide-fixture-6f07ac0d10f7, l_3_guide-fixture-49695ff64626, l_3_guide-fixture-4612a6a01f34, l_3_guide-fixture-3e62a8ec40d1, asgn_3_1, independent-permissions-handoff-ownership |
| 7 | umask | Covered | l_3_guide-ed82910a435e, l_3_guide-8549ef5c4a6e, l_3_guide-b54685672214, l_3_guide-cd079cda45ae, topic-permissions-umask-guided, topic-permissions-umask-independent, topic-permissions-umask-troubleshooting |
| 8 | Special bits: SUID, SGID, sticky | Covered | l_3_guide-f43c47e17fbc, audit-permissions-special-display, work-permissions-sticky-drop, topic-permissions-special-bits-guided, topic-permissions-special-bits-independent, topic-permissions-special-bits-troubleshooting |
| 9 | ACLs: setfacl & getfacl | Covered | audit-permissions-acl-mask, topic-permissions-acls-guided, topic-permissions-acls-independent, topic-permissions-acls-troubleshooting |
| 10 | Debug a permission error in three checks | Weak | work-permissions-access-audit, checkpoint-permissions, bridge-permissions-recap-read-access |

Proposed active list

- 1. Read the permissions on a file — `l_3_guide-37db561369b3` (keep)
- 2. How Linux checks access — `topic-permissions-access-checks-guided` (keep)
- 3. Trace a permission denied error — `l_3_guide-fixture-6ca877e1d745` (keep)
- 4. Change file permissions with chmod — `l_3_guide-fixture-7e9d0af1cd1e` (keep)
- 5. Run a script and diagnose failures — `independent-permissions-interpreter-vs-exec` (adapt to a guided basic lab)
- 6. Change the owner and group of a file — `l_3_guide-fixture-390b9979b628` (keep)
- 7. umask — `l_3_guide-ed82910a435e` (keep)
- 8. Special bits: SUID, SGID, sticky — `l_3_guide-f43c47e17fbc` (keep)
- 9. ACLs: setfacl & getfacl — `audit-permissions-acl-mask` (keep)
- 10. Debug a permission error in three checks — `work-permissions-access-audit` (adapt to a guided basic lab)
- Core — `independent-permissions-handoff-ownership` · Transfer a report to the approved team owner
- Core — `work-permissions-deploy-script` · Prepare a runnable deployment script
- Core — `work-permissions-sticky-drop` · Create a safe shared drop zone
- Core — `checkpoint-permissions` · Checkpoint · Repair a deployment’s permissions
- Core — `topic-permissions-access-checks-independent` · Grant the dev group traversal without listing names.
- Core — `topic-permissions-umask-independent` · Create a directory under mask 027 and verify mode 750.
- Troubleshooting — `work-permissions-private-key` · Repair exposed test key permissions
- Troubleshooting — `work-permissions-report-readable` · Restore access to a private report

### Process Management

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | What is a Linux process? | Covered | learn-processes-1, l_4_guide-be534e77eb43, l_4_guide-9b4f4002fc8f, l_4_guide-985e4a82da00, l_4_guide-33676fbcd417, l_4_guide-05d1ae66553c, l_4_guide-504b15ab4483, l_4_guide-eedc33abadc0, l_4_guide-62ba9ee8e608, l_4_guide-43362a01b6a3, l_4_guide-a4dfbcbb326f, l_4_guide-f7177e1dd47f, l_4_guide-7b4247436ec4, l_4_guide-5509620cb3bc, l_4_guide-9b1aab80daf7, l_4_guide-46c39d41f0bc, l_4_guide-524af229ce62, l_4_guide-947bf41240ad, l_4_guide-7a42fa3bfc66, l_4_guide-891dc8640f12, l_4_guide-262ce74908ce, l_4_guide-21b91b69066a, ptask_4_4, asgn_4_1, asgn_4_2, asgn_4_3 |
| 2 | Process states & the PID tree | Covered | topic-processes-pid-tree-guided, topic-processes-pid-tree-independent, topic-processes-pid-tree-troubleshooting |
| 3 | Read a process snapshot with ps | Covered | learn-processes-2, l_4_guide-588c8c949295, l_4_guide-749e3ea435c2, l_4_guide-11b09d9c4b0c, l_4_guide-39c8653902c6, l_4_guide-92c70cbe1ca8, l_4_guide-753ec0da56ff, l_4_guide-6e4f2f734899, l_4_guide-feceb7e59297, l_4_guide-f32719260376, l_4_guide-cb2b32e9de88, l_4_guide-1a7242968133, ptask_4_1, guided-processes-parent-column |
| 4 | Read the live view in top | Covered | learn-processes-3, l_4_guide-a088b862d0c1, l_4_guide-138ed6b1e9f9, l_4_guide-cfe6a020b922, guided-processes-top-sample |
| 5 | /proc & htop | Covered | topic-processes-proc-htop-guided, topic-processes-proc-htop-independent, topic-processes-proc-htop-troubleshooting |
| 6 | Stop a process with signals | Covered | learn-processes-4, l_4_guide-fixture-93ea5a3a15ac, l_4_guide-fixture-5c2213eb1e3a, l_4_guide-fixture-63461201a5b4, l_4_guide-fixture-2949f053ef83, l_4_guide-fixture-f54a51f63641, l_4_guide-fixture-18030f2e0dfe, l_4_guide-b21f6e9a980a, l_4_guide-a74edabaac82, audit-processes-stop-and-resume, work-processes-runaway-worker, work-processes-unresponsive-worker |
| 7 | pgrep & pkill | Covered | topic-processes-pids-signals-guided, topic-processes-pids-signals-independent, topic-processes-pids-signals-troubleshooting |
| 8 | Adjust scheduling weight with nice | Covered | learn-processes-5, l_4_guide-fixture-df0b53d4b440, ptask_4_3, work-processes-batch-weight |
| 9 | Control jobs in your Bash session | Covered | learn-processes-6, l_4_guide-ed9464808e92, l_4_guide-2f3f7dcdc273, l_4_guide-44414c602f04, ptask_4_2, independent-processes-foreground-roundtrip, work-processes-detach-report |
| 10 | nohup & disown | Covered | audit-processes-background-pid, topic-processes-detach-guided, topic-processes-detach-independent, topic-processes-detach-troubleshooting |
| 11 | Troubleshoot a runaway process | Covered | topic-processes-runaway-guided, topic-processes-runaway-independent, topic-processes-runaway-troubleshooting |
| 12 | Find, inspect, adjust, and stop | Covered | learn-processes-7, checkpoint-processes, bridge-processes-recap-pids |

Proposed active list

- 1. What is a Linux process? — `learn-processes-1` (keep)
- 2. Process states & the PID tree — `topic-processes-pid-tree-guided` (keep)
- 3. Read a process snapshot with ps — `learn-processes-2` (keep)
- 4. Read the live view in top — `l_4_guide-138ed6b1e9f9` (keep)
- 5. /proc & htop — `topic-processes-proc-htop-guided` (keep)
- 6. Stop a process with signals — `learn-processes-4` (keep)
- 7. pgrep & pkill — `topic-processes-pids-signals-guided` (keep)
- 8. Adjust scheduling weight with nice — `learn-processes-5` (keep)
- 9. Control jobs in your Bash session — `learn-processes-6` (keep)
- 10. nohup & disown — `audit-processes-background-pid` (keep)
- 11. Troubleshoot a runaway process — `topic-processes-runaway-guided` (keep)
- 12. Find, inspect, adjust, and stop — `learn-processes-7` (keep)
- Core — `independent-processes-foreground-roundtrip` · Resume a suspended job in the background
- Core — `work-processes-batch-weight` · Reduce a batch worker’s CPU priority
- Core — `work-processes-detach-report` · Keep a background report running
- Core — `checkpoint-processes` · Checkpoint · Handle process pressure
- Core — `topic-processes-pid-tree-independent` · Identify the known unreaped process in state Z.
- Core — `topic-processes-proc-htop-independent` · Inspect a snapshot of running processes with htop.
- Core — `topic-processes-pids-signals-independent` · Terminate only the lab sleep process by exact name.
- Troubleshooting — `work-processes-runaway-worker` · Stop a runaway worker gracefully
- Troubleshooting — `work-processes-unresponsive-worker` · Recover from a worker that ignores TERM
- Troubleshooting — `topic-processes-pid-tree-troubleshooting` · Find the zombie’s parent without signalling the child.

### Service Management

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | How systemd manages services | Covered | learn-services-1, l_8_guide-8f6dea7fe831, l_8_guide-deb7334407f8, l_8_guide-4f2918ef88d9, l_8_guide-d71ce0808972, l_8_guide-390df6165179, l_8_guide-3cc7714976e9, l_8_guide-482b440ad0ef, l_8_guide-0f9e09b1e853, l_8_guide-293b040ff657, l_8_guide-92315f8be0d5, l_8_guide-a2d64524cbc7, l_8_guide-e14eaa69e492, l_8_guide-f378d312f299, l_8_guide-e4be6749896a, l_8_guide-1eb4f4faeda6, ptask_8_2, ptask_8_3, ptask_8_4, asgn_8_2, asgn_8_3, guided-services-manager-pid |
| 2 | Read and stop a service | Covered | learn-services-2, learn-services-3, l_8_guide-85bea6219617, l_8_guide-7e5dbf115f0c, l_8_guide-fixture-072554d0b9fe, ptask_8_1, asgn_8_1 |
| 3 | List units & targets | Covered | topic-services-unit-targets-guided, topic-services-unit-targets-independent, topic-services-unit-targets-troubleshooting |
| 4 | Start, reload or restart nginx | Covered | learn-services-4, learn-services-5, l_8_guide-7f4d89f8ace5, l_8_guide-a788c3cbc125, independent-services-safe-reload |
| 5 | Separate running now from boot | Covered | learn-services-6, learn-services-7, l_8_guide-a6979db946b9, l_8_guide-9d1fd5d312f1, l_8_guide-73ae76b38314, l_8_guide-eb3aed83e1ec, audit-services-boot-target, work-services-enable-web |
| 6 | Find a service error in the journal | Covered | learn-services-8, learn-services-9, l_8_guide-58f90efc3da9, l_8_guide-26d987f7fcb7, l_8_guide-02ea0750fd35, l_8_guide-bc73d14fb6ef, l_8_guide-249e43c1818b, l_8_guide-eb51c08620cd, l_8_guide-927b949704f9, l_8_guide-8ef5bde94143, l_8_guide-35805e359cd4, l_8_guide-d69dfbedcb67, l_8_guide-60cb316ebe0b, l_8_guide-b30f0fb95752, l_8_guide-af9def2062f5, l_8_guide-51fb59b01d51, l_8_guide-367e84c20f45, work-services-on-call-journal |
| 7 | Install a local service unit | Covered | learn-services-10, learn-services-11, work-services-app-unit, work-services-least-privilege-app |
| 8 | Restart policies | Covered | topic-services-restart-policy-guided, topic-services-restart-policy-independent, topic-services-restart-policy-troubleshooting |
| 9 | Dependencies & ordering | Covered | topic-services-dependencies-guided, topic-services-dependencies-independent, topic-services-dependencies-troubleshooting |
| 10 | Edit a unit safely | Covered | topic-services-edit-unit-guided, topic-services-edit-unit-independent, topic-services-edit-unit-troubleshooting |
| 11 | Restore a failed web service | Covered | learn-services-12, work-services-port-in-use, checkpoint-services, capstone-web-server |

Proposed active list

- 1. How systemd manages services — `learn-services-1` (keep)
- 2. Read and stop a service — `learn-services-2` (keep)
- 3. List units & targets — `topic-services-unit-targets-guided` (keep)
- 4. Start, reload or restart nginx — `learn-services-4` (keep)
- 5. Separate running now from boot — `learn-services-6` (keep)
- 6. Find a service error in the journal — `learn-services-8` (keep)
- 7. Install a local service unit — `learn-services-10` (keep)
- 8. Restart policies — `topic-services-restart-policy-guided` (keep)
- 9. Dependencies & ordering — `topic-services-dependencies-guided` (keep)
- 10. Edit a unit safely — `topic-services-edit-unit-guided` (keep)
- 11. Restore a failed web service — `learn-services-12` (keep)
- Core — `independent-services-safe-reload` · Apply a verified nginx reload
- Core — `work-services-enable-web` · Make nginx start now and on boot
- Core — `work-services-app-unit` · Load a supervised application unit
- Core — `work-services-least-privilege-app` · Prepare an application under a noninteractive identity
- Core — `checkpoint-services` · Checkpoint · Recover and hand off nginx
- Core — `topic-services-unit-targets-independent` · Read the configured default target.
- Troubleshooting — `work-services-port-in-use` · Restore nginx after a port conflict
- Troubleshooting — `work-services-on-call-journal` · Triage a failed service in three commands
- Troubleshooting — `topic-services-unit-targets-troubleshooting` · List failed services only and identify the failed unit.

### Package Management

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | How packages reach your system | Covered | learn-packages-1, l_5_guide-45b32a87156f, l_5_guide-a908b1dadcfe, l_5_guide-e89618f81694, l_5_guide-d6fde8a4f4a4, l_5_guide-e108a587e500, l_5_guide-d83f97af7bc2, l_5_guide-14b05039afab, l_5_guide-9be9efb6d7a5, ptask_5_2, ptask_5_3, ptask_5_4, asgn_5_2, asgn_5_3, guided-packages-candidate-info |
| 2 | Repositories & trust | Covered | topic-packages-repo-trust-guided, topic-packages-repo-trust-independent, topic-packages-repo-trust-troubleshooting |
| 3 | Refresh the index, then upgrade | Covered | learn-packages-2, learn-packages-3, l_5_guide-e53b2dce56a0, l_5_guide-d0b988022503, l_5_guide-d69fb511a824, l_5_guide-84687e7ae58f, l_5_guide-bd7e47ff8bfa, l_5_guide-04ae530aba0b, asgn_5_1, audit-packages-active-lock, work-packages-patch-nginx |
| 4 | Find, inspect and install nginx | Covered | learn-packages-4, learn-packages-5, l_5_guide-26a133f87265, l_5_guide-a86f4d348260, l_5_guide-7438e98a6c5f, l_5_guide-5ad9c89f2b3f, l_5_guide-908b9610f612, l_5_guide-4d262103025b, l_5_guide-8c9b4cf22702, ptask_5_1, independent-packages-package-file-owner, work-packages-baseline-tools |
| 5 | Holds & version pinning | Covered | work-packages-held-upgrade, topic-packages-holds-guided, topic-packages-holds-independent, topic-packages-holds-troubleshooting |
| 6 | Remove packages and clear configuration | Covered | learn-packages-6, learn-packages-7, l_5_guide-8149dea5506e, l_5_guide-985dabbefe13, l_5_guide-599e2947fe3f, work-packages-config-left |
| 7 | Manage packages on Rocky Linux | Covered | learn-packages-8, learn-packages-9, learn-packages-10, l_5_guide-23ae41744e9e, audit-packages-rpm-inventory, work-packages-rpm-owner |
| 8 | Patch management | Covered | topic-packages-patching-guided, topic-packages-patching-independent, topic-packages-patching-troubleshooting |
| 9 | pip & npm | Covered | topic-packages-language-pkgs-guided, topic-packages-language-pkgs-independent, topic-packages-language-pkgs-troubleshooting |
| 10 | Set up and retire a web server | Weak | learn-packages-11, checkpoint-packages, bridge-packages-recap-package |

Proposed active list

- 1. How packages reach your system — `learn-packages-1` (keep)
- 2. Repositories & trust — `topic-packages-repo-trust-guided` (keep)
- 3. Refresh the index, then upgrade — `learn-packages-2` (keep)
- 4. Find, inspect and install nginx — `learn-packages-4` (keep)
- 5. Holds & version pinning — `topic-packages-holds-guided` (keep)
- 6. Remove packages and clear configuration — `learn-packages-6` (keep)
- 7. Manage packages on Rocky Linux — `learn-packages-8` (keep)
- 8. Patch management — `topic-packages-patching-guided` (keep)
- 9. pip & npm — `topic-packages-language-pkgs-guided` (keep)
- 10. Set up and retire a web server — `checkpoint-packages` (adapt to a guided basic lab)
- Core — `independent-packages-package-file-owner` · Report the package responsible for the nginx binary
- Core — `work-packages-baseline-tools` · Install a baseline toolchain
- Core — `work-packages-rpm-owner` · Identify the owner of an RPM-installed file
- Core — `work-packages-patch-nginx` · Apply patches and prove nginx stays up
- Core — `topic-packages-repo-trust-independent` · Confirm the repository suite and keyring in the source configuration.
- Core — `topic-packages-holds-independent` · Pin curl to the installed base version and verify the candidate.
- Troubleshooting — `work-packages-held-upgrade` · Hold a package during a maintenance window
- Troubleshooting — `work-packages-config-left` · Purge a retired nginx configuration

### Disk Management

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | Disks, partitions and filesystems | Covered | learn-disks-1, l_6_guide-2d570114e6c8, l_6_guide-9b07ab5d242c, l_6_guide-cf0c999e4f72, l_6_guide-254ada39cd34, l_6_guide-a07a70bf7599, l_6_guide-1900896e19f4, l_6_guide-7ae4d88e3b7e, l_6_guide-8975ba6eb747, ptask_6_4, guided-disks-root-parent |
| 2 | Disk basics & naming | Covered | topic-disks-device-names-guided, topic-disks-device-names-independent, topic-disks-device-names-troubleshooting |
| 3 | Read the block-device tree | Covered | learn-disks-2, learn-disks-3, l_6_guide-87b72aa2944f, l_6_guide-caf64368a15f, l_6_guide-aee9b96b2bb3, l_6_guide-e36aa4681aa0, l_6_guide-05329991b90a, l_6_guide-0e59f6f22692, l_6_guide-91afd1cf6fb1, audit-disks-disk-bytes, work-disks-capacity-inventory |
| 4 | MBR vs GPT | Covered | topic-disks-tables-guided, topic-disks-tables-independent, topic-disks-tables-troubleshooting |
| 5 | Preview and commit with fdisk | Weak | learn-disks-4, learn-disks-5, guided-disks-fdisk, independent-disks-partition-preview, work-disks-reject-system-disk |
| 6 | Partition a disk with parted | Covered | learn-disks-6, learn-disks-7, work-disks-gpt-data-slice |
| 7 | partprobe & udev | Covered | topic-disks-reread-guided, topic-disks-reread-independent, topic-disks-reread-troubleshooting |
| 8 | Identify filesystems and partitions | Covered | learn-disks-8, learn-disks-9, audit-disks-attach-evidence, work-disks-verify-signature |
| 9 | Prepare a newly attached disk | Covered | learn-disks-10, checkpoint-disks, bridge-disks-recap-device |

Proposed active list

- 1. Disks, partitions and filesystems — `learn-disks-1` (keep)
- 2. Disk basics & naming — `topic-disks-device-names-guided` (keep)
- 3. Read the block-device tree — `learn-disks-2` (keep)
- 4. MBR vs GPT — `topic-disks-tables-guided` (keep)
- 5. Preview and commit with fdisk — `guided-disks-fdisk` (adapt to a guided basic lab)
- 6. Partition a disk with parted — `learn-disks-6` (keep)
- 7. partprobe & udev — `topic-disks-reread-guided` (keep)
- 8. Identify filesystems and partitions — `learn-disks-8` (keep)
- 9. Prepare a newly attached disk — `learn-disks-10` (keep)
- Core — `independent-disks-partition-preview` · Save a disk geometry report before changes
- Core — `work-disks-capacity-inventory` · Capture exact spare-disk capacity
- Core — `work-disks-gpt-data-slice` · Create a GPT data partition
- Core — `checkpoint-disks` · Checkpoint · Prepare a verified data partition
- Core — `topic-disks-device-names-independent` · Distinguish the virtio disk from the SATA-style disk.
- Troubleshooting — `work-disks-reject-system-disk` · Catch a wrong-disk request
- Troubleshooting — `work-disks-verify-signature` · Find a missing filesystem signature

### File System Management

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | How Linux filesystems organize blocks | Covered | learn-filesystems-1, learn-filesystems-2, ptask_6_1, ptask_6_2, asgn_6_1, asgn_6_2 |
| 2 | Read the Linux root directory | Covered | learn-filesystems-3, learn-filesystems-4, guided-filesystems-root-listing |
| 3 | Find commands and shared libraries | Covered | learn-filesystems-5, learn-filesystems-6, work-filesystems-directory-tour |
| 4 | Locate settings and persistent data | Covered | learn-filesystems-7, learn-filesystems-8, guided-filesystems-configuration-vs-data |
| 5 | Read kernel and runtime paths | Covered | learn-filesystems-9, learn-filesystems-10, independent-filesystems-runtime-report |
| 6 | tmpfs & special filesystems | Covered | topic-filesystems-special-fs-guided, topic-filesystems-special-fs-independent, topic-filesystems-special-fs-troubleshooting |
| 7 | ext4 vs XFS & inodes | Covered | guided-filesystems-inode-report, topic-filesystems-inodes-xfs-guided, topic-filesystems-inodes-xfs-independent, topic-filesystems-inodes-xfs-troubleshooting |
| 8 | Format a virtual partition | Covered | learn-filesystems-11, learn-filesystems-12, learn-filesystems-13, independent-filesystems-confirm-volume-label |
| 9 | Measure filesystem capacity with df | Covered | learn-filesystems-14, learn-filesystems-15, learn-filesystems-16, l_6_guide-da00bc63c299, l_6_guide-21564350eb2d, l_6_guide-632d4df34096, l_6_guide-663f51e098ea, independent-filesystems-identify-data-mount |
| 10 | Find what is consuming disk space | Covered | learn-filesystems-17, learn-filesystems-18, learn-filesystems-19, l_6_guide-302b8ac02aed, l_6_guide-47cdd577820c, l_6_guide-3411bbfcbf90, independent-filesystems-du-report, work-filesystems-var-full, work-filesystems-three-command-disk-triage, capstone-incident-drill |
| 11 | Attach a filesystem and persist it | Covered | learn-filesystems-20, learn-filesystems-21, learn-filesystems-22, l_6_guide-3168ef967410, l_6_guide-c9ec00d09168, l_6_guide-a9ffaa54b870, l_6_guide-09f93fe8ae72, work-filesystems-persistent-data, work-filesystems-repair-fstab |
| 12 | Release a busy mount safely | Covered | learn-filesystems-23, learn-filesystems-24, learn-filesystems-25, independent-filesystems-busy-release |
| 13 | Check and repair an offline filesystem | Covered | learn-filesystems-26, learn-filesystems-27, learn-filesystems-28, audit-filesystems-ext-metadata, independent-filesystems-inspect-dirty-volume |
| 14 | Resize: resize2fs & xfs_growfs | Covered | topic-filesystems-resize-guided, topic-filesystems-resize-independent, topic-filesystems-resize-troubleshooting |
| 15 | Tour the tree then build a mount | Covered | learn-filesystems-29, learn-filesystems-30, checkpoint-filesystems, capstone-data-disk |

Proposed active list

- 1. How Linux filesystems organize blocks — `learn-filesystems-1` (keep)
- 2. Read the Linux root directory — `learn-filesystems-4` (keep)
- 3. Find commands and shared libraries — `learn-filesystems-5` (keep)
- 4. Locate settings and persistent data — `learn-filesystems-7` (keep)
- 5. Read kernel and runtime paths — `learn-filesystems-9` (keep)
- 6. tmpfs & special filesystems — `topic-filesystems-special-fs-guided` (keep)
- 7. ext4 vs XFS & inodes — `guided-filesystems-inode-report` (keep)
- 8. Format a virtual partition — `learn-filesystems-11` (keep)
- 9. Measure filesystem capacity with df — `learn-filesystems-15` (keep)
- 10. Find what is consuming disk space — `learn-filesystems-17` (keep)
- 11. Attach a filesystem and persist it — `learn-filesystems-20` (keep)
- 12. Release a busy mount safely — `learn-filesystems-23` (keep)
- 13. Check and repair an offline filesystem — `learn-filesystems-26` (keep)
- 14. Resize: resize2fs & xfs_growfs — `topic-filesystems-resize-guided` (keep)
- 15. Tour the tree then build a mount — `learn-filesystems-29` (keep)
- Core — `independent-filesystems-runtime-report` · Record current memory and virtual mount evidence
- Core — `independent-filesystems-busy-release` · Free a busy mount and confirm it is detached
- Core — `independent-filesystems-inspect-dirty-volume` · Check a dirty ext4 filesystem without repair
- Core — `independent-filesystems-confirm-volume-label` · Create and verify a labeled ext4 spare
- Core — `independent-filesystems-du-report` · Save a ranked disk-usage report
- Core — `independent-filesystems-identify-data-mount` · Identify the backing filesystem by path
- Core — `work-filesystems-directory-tour` · Collect directory ownership evidence
- Troubleshooting — `work-filesystems-var-full` · Free space occupied by a retired log
- Troubleshooting — `work-filesystems-repair-fstab` · Replace an invalid fstab entry
- Troubleshooting — `work-filesystems-three-command-disk-triage` · Locate a full filesystem in three commands

### LVM Management

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | Why LVM? | Covered | l_6_guide-1993c6b33865, l_6_guide-16da1b096a93, l_6_guide-8476281133bd, ptask_6_3, asgn_6_3 |
| 2 | Physical volumes | Weak | guided-lvm-vgdata |
| 3 | Volume groups | Missing | — |
| 4 | Logical volumes | Missing | — |
| 5 | Growing a volume | Missing | — |
| 6 | Snapshots | Missing | — |
| 7 | Recap | Missing | — |

Proposed active list

- 1. Why LVM? — `l_6_guide-1993c6b33865` (keep)
- 2. Physical volumes — `guided-lvm-vgdata` (adapt to a guided basic lab)
- 3. Volume groups — add guided lab
- 4. Logical volumes — add guided lab
- 5. Growing a volume — add guided lab
- 6. Snapshots — add guided lab
- 7. Recap — add guided lab
- Core — add an integrated verification task for Physical volumes
- Core — add an integrated verification task for Logical volumes
- Core — add an integrated verification task for Snapshots
- Core — add an integrated verification task for Why LVM?
- Troubleshooting — add an isolated diagnosis exercise for Physical volumes
- Troubleshooting — add an isolated diagnosis exercise for Logical volumes

### Networking

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | How a Linux host talks | Covered | l_7_guide-b8b888a3527d, l_7_guide-62f67c62edf9, l_7_guide-d533f97ab8dc, l_7_guide-24a03fcd8806, l_7_guide-3e1334d6816f, l_7_guide-dc7cf38a97b6, l_7_guide-1c00d312bffd, l_7_guide-23dd9e15d84c, l_7_guide-5a35a53add9d, l_7_guide-a48bfd1fbdd6, l_7_guide-b419872e7432, l_7_guide-be90f8d9ad67, l_7_guide-45d185bc3379, l_7_guide-89585927a8b5, l_7_guide-ae7b90cf0cc6, l_7_guide-2bc7871569e8, l_7_guide-de69819f1770, l_7_guide-a8cf84e35e2c, l_7_guide-fb8466a2b13a, l_7_guide-3f3444ae42fd, l_7_guide-7be43cdd3412, l_7_guide-d8fb126cdd3b, ptask_7_2, ptask_7_4, asgn_7_1, asgn_7_2, asgn_7_3 |
| 2 | ip: addresses and routes | Weak | ptask_7_1 |
| 3 | nmcli: persistent configuration | Missing | — |
| 4 | hostname and DNS | Missing | — |
| 5 | ping: is it reachable? | Missing | — |
| 6 | traceroute: the path | Missing | — |
| 7 | ss: sockets and ports | Missing | — |
| 8 | Recap | Missing | — |

Proposed active list

- 1. How a Linux host talks — `l_7_guide-b8b888a3527d` (keep)
- 2. ip: addresses and routes — `ptask_7_1` (adapt to a guided basic lab)
- 3. nmcli: persistent configuration — add guided lab
- 4. hostname and DNS — add guided lab
- 5. ping: is it reachable? — add guided lab
- 6. traceroute: the path — add guided lab
- 7. ss: sockets and ports — add guided lab
- 8. Recap — add guided lab
- Core — add an integrated verification task for ip: addresses and routes
- Core — add an integrated verification task for hostname and DNS
- Core — add an integrated verification task for traceroute: the path
- Core — add an integrated verification task for Recap
- Core — add an integrated verification task for ip: addresses and routes
- Troubleshooting — add an isolated diagnosis exercise for ip: addresses and routes
- Troubleshooting — add an isolated diagnosis exercise for hostname and DNS

### SSH and Remote Access

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | Secure remote login | Covered | l_11_1-d85b39adcb6b, ptask_11_1, asgn_11_1 |
| 2 | ssh: connect | Missing | — |
| 3 | SSH keys | Missing | — |
| 4 | scp: copy files | Missing | — |
| 5 | sftp: interactive transfers | Missing | — |
| 6 | Hardening and ~/.ssh/config | Missing | — |
| 7 | Recap | Missing | — |

Proposed active list

- 1. Secure remote login — `l_11_1-d85b39adcb6b` (keep)
- 2. ssh: connect — add guided lab
- 3. SSH keys — add guided lab
- 4. scp: copy files — add guided lab
- 5. sftp: interactive transfers — add guided lab
- 6. Hardening and ~/.ssh/config — add guided lab
- 7. Recap — add guided lab
- Core — add an integrated verification task for ssh: connect
- Core — add an integrated verification task for scp: copy files
- Core — add an integrated verification task for Hardening and ~/.ssh/config
- Core — add an integrated verification task for Secure remote login
- Troubleshooting — add an isolated diagnosis exercise for ssh: connect
- Troubleshooting — add an isolated diagnosis exercise for scp: copy files

### Shell Scripting

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | Your first bash script | Covered | l_16_1-67f4cfc4142d, l_16_3-8af25666c171, ptask_16_1, ptask_16_2, ptask_16_3, ptask_16_4, asgn_16_1, asgn_16_2, asgn_16_3 |
| 2 | Variables | Missing | — |
| 3 | Conditions | Missing | — |
| 4 | Loops | Missing | — |
| 5 | Functions and arguments | Missing | — |
| 6 | Safer scripts | Missing | — |
| 7 | Recap | Missing | — |

Proposed active list

- 1. Your first bash script — `l_16_1-67f4cfc4142d` (keep)
- 2. Variables — add guided lab
- 3. Conditions — add guided lab
- 4. Loops — add guided lab
- 5. Functions and arguments — add guided lab
- 6. Safer scripts — add guided lab
- 7. Recap — add guided lab
- Core — add an integrated verification task for Variables
- Core — add an integrated verification task for Loops
- Core — add an integrated verification task for Safer scripts
- Core — add an integrated verification task for Your first bash script
- Troubleshooting — add an isolated diagnosis exercise for Variables
- Troubleshooting — add an isolated diagnosis exercise for Loops

### Job Scheduling

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | Running jobs on a schedule | Covered | l_13_2-fbdba54f0e63, l_13_4-3573c6fe504a, ptask_13_3, ptask_13_4, asgn_13_1, asgn_13_2, asgn_13_3 |
| 2 | crontab: recurring jobs | Covered | c1-crontab-editor |
| 3 | Cron schedules | Weak | ptask_13_1 |
| 4 | at: run once later | Weak | ptask_13_2 |
| 5 | systemd timers | Missing | — |
| 6 | Recap | Missing | — |

Proposed active list

- 1. Running jobs on a schedule — `l_13_2-fbdba54f0e63` (keep)
- 2. crontab: recurring jobs — `c1-crontab-editor` (keep)
- 3. Cron schedules — `ptask_13_1` (adapt to a guided basic lab)
- 4. at: run once later — `ptask_13_2` (adapt to a guided basic lab)
- 5. systemd timers — add guided lab
- 6. Recap — add guided lab
- Core — add an integrated verification task for crontab: recurring jobs
- Core — add an integrated verification task for at: run once later
- Core — add an integrated verification task for Recap
- Core — add an integrated verification task for crontab: recurring jobs
- Troubleshooting — add an isolated diagnosis exercise for crontab: recurring jobs
- Troubleshooting — add an isolated diagnosis exercise for at: run once later

### Log Management

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | Where logs live | Covered | l_9_guide-7b6478861479, l_9_guide-f02419a97b79, l_9_guide-b82a7a569993, l_9_guide-fixture-164631391faa, l_9_guide-fixture-3e537c3b87bc, l_9_guide-c7e940619c79, l_9_guide-10a34354fe0f, l_9_guide-b5da847b2daf, l_9_guide-0104b4e78077, l_9_guide-94a340249df6, l_9_guide-479b0ffe8caf, l_9_guide-1373b849e6e6, l_9_guide-b3c2433aee55, l_9_guide-3e41e73a3031, l_9_guide-4cf016c1baec, l_9_guide-06f7387213f3, l_9_guide-d03fe29c7a42, l_9_guide-151a5206a838, l_9_guide-ecf189fe2ffb, l_9_guide-8c600a24c5d9, l_9_guide-fa3e44c4cf52, l_9_guide-ee3803452e29, l_9_guide-d58bbccfbf13, l_9_guide-b517ea751286, l_9_guide-22c0a1567f37, l_9_guide-094caf467bca, l_9_guide-51cf6613b2c9, l_9_guide-18e6c1b3df3e, l_9_guide-f3edd6e505c2, l_9_guide-b35bfed3afbc, l_9_guide-f8452db4f70d, l_9_guide-4c4f37f0a328, l_9_guide-56714f1020ed, l_9_guide-fixture-52af1f57ae1c, l_9_guide-2ec3e5852b5b, l_9_guide-dc642c33b7c8, l_9_guide-2af81cb9dbf8, l_9_guide-bf34779173e6, l_9_guide-818bf28fe919, l_9_guide-f97a2dafa1a8, l_9_guide-0aa3bde76882, l_9_guide-bf146a27c67b, l_9_guide-15231b7b29fa, l_9_guide-de562cb5d34e, l_9_guide-63465d26b9f5, l_9_guide-d7c724b9b399, l_9_guide-0a9393e0b179, l_9_guide-ff6e9db27d45, ptask_9_1, ptask_9_2, ptask_9_3, ptask_9_4, asgn_9_1, asgn_9_2, asgn_9_3 |
| 2 | /var/log files | Missing | — |
| 3 | journalctl | Missing | — |
| 4 | rsyslog | Missing | — |
| 5 | logrotate | Missing | — |
| 6 | Recap | Missing | — |

Proposed active list

- 1. Where logs live — `l_9_guide-7b6478861479` (keep)
- 2. /var/log files — add guided lab
- 3. journalctl — add guided lab
- 4. rsyslog — add guided lab
- 5. logrotate — add guided lab
- 6. Recap — add guided lab
- Core — add an integrated verification task for /var/log files
- Core — add an integrated verification task for rsyslog
- Core — add an integrated verification task for Recap
- Core — add an integrated verification task for /var/log files
- Troubleshooting — add an isolated diagnosis exercise for /var/log files
- Troubleshooting — add an isolated diagnosis exercise for rsyslog

### System Monitoring

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | Watching system health | Covered | l_14_1-98272eb7f9cc, l_14_2-058aa70fd317, l_14_3-cb5eb1313a9d, l_14_4-1bc5fbd7cba6, ptask_14_2, ptask_14_3, ptask_14_4, asgn_14_1, asgn_14_3 |
| 2 | uptime and load average | Weak | ptask_14_1 |
| 3 | free: memory and swap | Weak | asgn_14_2 |
| 4 | vmstat: CPU, memory, IO | Missing | — |
| 5 | iostat: disk performance | Missing | — |
| 6 | top and htop: who is using it | Missing | — |
| 7 | Recap | Missing | — |

Proposed active list

- 1. Watching system health — `l_14_1-98272eb7f9cc` (keep)
- 2. uptime and load average — `ptask_14_1` (adapt to a guided basic lab)
- 3. free: memory and swap — `asgn_14_2` (adapt to a guided basic lab)
- 4. vmstat: CPU, memory, IO — add guided lab
- 5. iostat: disk performance — add guided lab
- 6. top and htop: who is using it — add guided lab
- 7. Recap — add guided lab
- Core — add an integrated verification task for uptime and load average
- Core — add an integrated verification task for vmstat: CPU, memory, IO
- Core — add an integrated verification task for top and htop: who is using it
- Core — add an integrated verification task for Watching system health
- Troubleshooting — add an isolated diagnosis exercise for uptime and load average
- Troubleshooting — add an isolated diagnosis exercise for vmstat: CPU, memory, IO

### Security Management

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | Securing a Linux server | Weak | ptask_11_3, ptask_11_4, asgn_11_3 |
| 2 | sudo and sudoers | Missing | — |
| 3 | SELinux | Weak | guided-selinux |
| 4 | AppArmor | Missing | — |
| 5 | Hardening and fail2ban | Missing | — |
| 6 | Recap | Missing | — |

Proposed active list

- 1. Securing a Linux server — `ptask_11_3` (adapt to a guided basic lab)
- 2. sudo and sudoers — add guided lab
- 3. SELinux — `guided-selinux` (adapt to a guided basic lab)
- 4. AppArmor — add guided lab
- 5. Hardening and fail2ban — add guided lab
- 6. Recap — add guided lab
- Core — add an integrated verification task for sudo and sudoers
- Core — add an integrated verification task for AppArmor
- Core — add an integrated verification task for Recap
- Core — add an integrated verification task for sudo and sudoers
- Troubleshooting — add an isolated diagnosis exercise for sudo and sudoers
- Troubleshooting — add an isolated diagnosis exercise for AppArmor

### Firewall Management

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | How Linux filters traffic | Covered | l_11_3-46ea7939b21c, ptask_11_2, asgn_11_2 |
| 2 | firewalld | Missing | — |
| 3 | ufw | Weak | ptask_7_3 |
| 4 | nftables | Missing | — |
| 5 | Saving and testing rules | Missing | — |
| 6 | Recap | Missing | — |

Proposed active list

- 1. How Linux filters traffic — `l_11_3-46ea7939b21c` (keep)
- 2. firewalld — add guided lab
- 3. ufw — `ptask_7_3` (adapt to a guided basic lab)
- 4. nftables — add guided lab
- 5. Saving and testing rules — add guided lab
- 6. Recap — add guided lab
- Core — add an integrated verification task for firewalld
- Core — add an integrated verification task for nftables
- Core — add an integrated verification task for Recap
- Core — add an integrated verification task for firewalld
- Troubleshooting — add an isolated diagnosis exercise for firewalld
- Troubleshooting — add an isolated diagnosis exercise for nftables

### Boot Management

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | From power button to login | Weak | ptask_15_1, ptask_15_3, ptask_15_4, asgn_15_1, asgn_15_3 |
| 2 | BIOS and UEFI | Missing | — |
| 3 | GRUB | Weak | guided-grub |
| 4 | Kernel and initramfs | Weak | guided-initramfs |
| 5 | systemd boot targets | Missing | — |
| 6 | Rescue and emergency mode | Missing | — |
| 7 | Recap | Missing | — |

Proposed active list

- 1. From power button to login — `ptask_15_1` (adapt to a guided basic lab)
- 2. BIOS and UEFI — add guided lab
- 3. GRUB — `guided-grub` (adapt to a guided basic lab)
- 4. Kernel and initramfs — `guided-initramfs` (adapt to a guided basic lab)
- 5. systemd boot targets — add guided lab
- 6. Rescue and emergency mode — add guided lab
- 7. Recap — add guided lab
- Core — add an integrated verification task for BIOS and UEFI
- Core — add an integrated verification task for Kernel and initramfs
- Core — add an integrated verification task for Rescue and emergency mode
- Core — add an integrated verification task for From power button to login
- Troubleshooting — add an isolated diagnosis exercise for BIOS and UEFI
- Troubleshooting — add an isolated diagnosis exercise for Kernel and initramfs

### Kernel Management

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | Working with the kernel | Covered | l_15_2-02cb4afd14c3, ptask_15_2, asgn_15_2 |
| 2 | uname: which kernel? | Missing | — |
| 3 | lsmod: loaded modules | Missing | — |
| 4 | modprobe: load and unload | Missing | — |
| 5 | sysctl: tune parameters | Missing | — |
| 6 | Recap | Missing | — |

Proposed active list

- 1. Working with the kernel — `l_15_2-02cb4afd14c3` (keep)
- 2. uname: which kernel? — add guided lab
- 3. lsmod: loaded modules — add guided lab
- 4. modprobe: load and unload — add guided lab
- 5. sysctl: tune parameters — add guided lab
- 6. Recap — add guided lab
- Core — add an integrated verification task for uname: which kernel?
- Core — add an integrated verification task for modprobe: load and unload
- Core — add an integrated verification task for Recap
- Core — add an integrated verification task for uname: which kernel?
- Troubleshooting — add an isolated diagnosis exercise for uname: which kernel?
- Troubleshooting — add an isolated diagnosis exercise for modprobe: load and unload

### Storage and Swap

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | Memory, swap and storage | Missing | — |
| 2 | Swap partitions | Missing | — |
| 3 | Swap files | Missing | — |
| 4 | Tuning swappiness | Missing | — |
| 5 | Storage monitoring | Covered | c1-swap-usage |
| 6 | Recap | Missing | — |

Proposed active list

- 1. Memory, swap and storage — add guided lab
- 2. Swap partitions — add guided lab
- 3. Swap files — add guided lab
- 4. Tuning swappiness — add guided lab
- 5. Storage monitoring — `c1-swap-usage` (keep)
- 6. Recap — add guided lab
- Core — add an integrated verification task for Swap partitions
- Core — add an integrated verification task for Tuning swappiness
- Core — add an integrated verification task for Recap
- Core — add an integrated verification task for Swap partitions
- Troubleshooting — add an isolated diagnosis exercise for Swap partitions
- Troubleshooting — add an isolated diagnosis exercise for Tuning swappiness

### Backup and Restore

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | Backup strategies | Weak | ptask_10_1, ptask_10_2, ptask_10_3, ptask_10_4, asgn_10_2, asgn_10_3 |
| 2 | tar: archives | Covered | c1-backup-tar, asgn_10_1 |
| 3 | gzip: compression | Missing | — |
| 4 | rsync: efficient copies | Missing | — |
| 5 | Restoring | Missing | — |
| 6 | Recap | Missing | — |

Proposed active list

- 1. Backup strategies — `ptask_10_1` (adapt to a guided basic lab)
- 2. tar: archives — `c1-backup-tar` (keep)
- 3. gzip: compression — add guided lab
- 4. rsync: efficient copies — add guided lab
- 5. Restoring — add guided lab
- 6. Recap — add guided lab
- Core — add an integrated verification task for tar: archives
- Core — add an integrated verification task for rsync: efficient copies
- Core — add an integrated verification task for Recap
- Core — add an integrated verification task for tar: archives
- Troubleshooting — add an isolated diagnosis exercise for tar: archives
- Troubleshooting — add an isolated diagnosis exercise for rsync: efficient copies

### Text Processing

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | Pipes and text streams | Missing | — |
| 2 | head, tail and wc | Missing | — |
| 3 | grep: search | Missing | — |
| 4 | cut: pick fields | Missing | — |
| 5 | sort and uniq | Missing | — |
| 6 | awk: columns and logic | Missing | — |
| 7 | sed: edit streams | Missing | — |
| 8 | Recap | Missing | — |

Proposed active list

- 1. Pipes and text streams — add guided lab
- 2. head, tail and wc — add guided lab
- 3. grep: search — add guided lab
- 4. cut: pick fields — add guided lab
- 5. sort and uniq — add guided lab
- 6. awk: columns and logic — add guided lab
- 7. sed: edit streams — add guided lab
- 8. Recap — add guided lab
- Core — add an integrated verification task for head, tail and wc
- Core — add an integrated verification task for cut: pick fields
- Core — add an integrated verification task for awk: columns and logic
- Core — add an integrated verification task for Recap
- Core — add an integrated verification task for head, tail and wc
- Troubleshooting — add an isolated diagnosis exercise for head, tail and wc
- Troubleshooting — add an isolated diagnosis exercise for cut: pick fields

### Environment Variables

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | What environment variables are | Covered | l_12_1-4eed24962654, l_12_2-47a9af7e1b1c, l_12_4-0ede3d10a1fa, ptask_12_1, ptask_12_2, ptask_12_3, ptask_12_4, asgn_12_1, asgn_12_2, asgn_12_3 |
| 2 | env and printenv | Missing | — |
| 3 | PATH | Missing | — |
| 4 | export | Missing | — |
| 5 | .bashrc | Missing | — |
| 6 | .profile | Missing | — |
| 7 | Recap | Missing | — |

Proposed active list

- 1. What environment variables are — `l_12_1-4eed24962654` (keep)
- 2. env and printenv — add guided lab
- 3. PATH — add guided lab
- 4. export — add guided lab
- 5. .bashrc — add guided lab
- 6. .profile — add guided lab
- 7. Recap — add guided lab
- Core — add an integrated verification task for env and printenv
- Core — add an integrated verification task for export
- Core — add an integrated verification task for .profile
- Core — add an integrated verification task for What environment variables are
- Troubleshooting — add an isolated diagnosis exercise for env and printenv
- Troubleshooting — add an isolated diagnosis exercise for export

### Linux Troubleshooting

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | A troubleshooting method | Missing | — |
| 2 | CPU problems | Missing | — |
| 3 | Memory problems | Missing | — |
| 4 | Disk problems | Missing | — |
| 5 | Network problems | Missing | — |
| 6 | Service problems | Missing | — |
| 7 | Recap | Missing | — |

Proposed active list

- 1. A troubleshooting method — add guided lab
- 2. CPU problems — add guided lab
- 3. Memory problems — add guided lab
- 4. Disk problems — add guided lab
- 5. Network problems — add guided lab
- 6. Service problems — add guided lab
- 7. Recap — add guided lab
- Core — add an integrated verification task for CPU problems
- Core — add an integrated verification task for Disk problems
- Core — add an integrated verification task for Service problems
- Core — add an integrated verification task for A troubleshooting method
- Troubleshooting — add an isolated diagnosis exercise for CPU problems
- Troubleshooting — add an isolated diagnosis exercise for Disk problems

### Web Server Management

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | What a web server does | Missing | — |
| 2 | Nginx | Missing | — |
| 3 | Apache | Missing | — |
| 4 | Reverse proxy | Missing | — |
| 5 | HTTPS with TLS | Missing | — |
| 6 | Recap | Missing | — |

Proposed active list

- 1. What a web server does — add guided lab
- 2. Nginx — add guided lab
- 3. Apache — add guided lab
- 4. Reverse proxy — add guided lab
- 5. HTTPS with TLS — add guided lab
- 6. Recap — add guided lab
- Core — add an integrated verification task for Nginx
- Core — add an integrated verification task for Reverse proxy
- Core — add an integrated verification task for Recap
- Core — add an integrated verification task for Nginx
- Troubleshooting — add an isolated diagnosis exercise for Nginx
- Troubleshooting — add an isolated diagnosis exercise for Reverse proxy

### Linux Namespaces

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | Linux Namespaces | Missing | — |
| 2 | Inspect namespaces with lsns | Missing | — |
| 3 | PID namespaces | Missing | — |
| 4 | Mount namespaces | Missing | — |
| 5 | Network namespaces | Missing | — |
| 6 | UTS and IPC namespaces | Missing | — |
| 7 | User namespaces | Missing | — |
| 8 | Create and enter namespaces | Missing | — |
| 9 | Recap | Missing | — |

Proposed active list

- 1. Linux Namespaces — add guided lab
- 2. Inspect namespaces with lsns — add guided lab
- 3. PID namespaces — add guided lab
- 4. Mount namespaces — add guided lab
- 5. Network namespaces — add guided lab
- 6. UTS and IPC namespaces — add guided lab
- 7. User namespaces — add guided lab
- 8. Create and enter namespaces — add guided lab
- 9. Recap — add guided lab
- Core — add an integrated verification task for Inspect namespaces with lsns
- Core — add an integrated verification task for Mount namespaces
- Core — add an integrated verification task for UTS and IPC namespaces
- Core — add an integrated verification task for Create and enter namespaces
- Core — add an integrated verification task for Linux Namespaces
- Troubleshooting — add an isolated diagnosis exercise for Inspect namespaces with lsns
- Troubleshooting — add an isolated diagnosis exercise for Mount namespaces

### Control Groups (cgroups)

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | Control Groups (cgroups) | Missing | — |
| 2 | The cgroup hierarchy | Missing | — |
| 3 | Create and assign a group | Missing | — |
| 4 | CPU weight and quota | Missing | — |
| 5 | Memory limits and events | Missing | — |
| 6 | I/O limits and weights | Missing | — |
| 7 | Task limits | Missing | — |
| 8 | Slices, scopes and services | Missing | — |
| 9 | Monitor resource use | Missing | — |
| 10 | Recap | Missing | — |

Proposed active list

- 1. Control Groups (cgroups) — add guided lab
- 2. The cgroup hierarchy — add guided lab
- 3. Create and assign a group — add guided lab
- 4. CPU weight and quota — add guided lab
- 5. Memory limits and events — add guided lab
- 6. I/O limits and weights — add guided lab
- 7. Task limits — add guided lab
- 8. Slices, scopes and services — add guided lab
- 9. Monitor resource use — add guided lab
- 10. Recap — add guided lab
- Core — add an integrated verification task for The cgroup hierarchy
- Core — add an integrated verification task for CPU weight and quota
- Core — add an integrated verification task for I/O limits and weights
- Core — add an integrated verification task for Slices, scopes and services
- Core — add an integrated verification task for Recap
- Core — add an integrated verification task for The cgroup hierarchy
- Troubleshooting — add an isolated diagnosis exercise for The cgroup hierarchy
- Troubleshooting — add an isolated diagnosis exercise for CPU weight and quota

### Containers

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | Container basics | Missing | — |
| 2 | Docker | Missing | — |
| 3 | Images and Dockerfiles | Missing | — |
| 4 | Ports and volumes | Missing | — |
| 5 | Docker Compose | Missing | — |
| 6 | Podman | Missing | — |
| 7 | Recap | Missing | — |

Proposed active list

- 1. Container basics — add guided lab
- 2. Docker — add guided lab
- 3. Images and Dockerfiles — add guided lab
- 4. Ports and volumes — add guided lab
- 5. Docker Compose — add guided lab
- 6. Podman — add guided lab
- 7. Recap — add guided lab
- Core — add an integrated verification task for Docker
- Core — add an integrated verification task for Ports and volumes
- Core — add an integrated verification task for Podman
- Core — add an integrated verification task for Container basics
- Troubleshooting — add an isolated diagnosis exercise for Docker
- Troubleshooting — add an isolated diagnosis exercise for Ports and volumes

### Linux Automation

| Step | Lesson | Coverage | Current lab IDs |
| --- | --- | --- | --- |
| 1 | Why automate? | Missing | — |
| 2 | Bash automation | Missing | — |
| 3 | Ansible basics | Missing | — |
| 4 | Inventory and ad-hoc commands | Missing | — |
| 5 | Playbooks | Missing | — |
| 6 | Recap | Missing | — |

Proposed active list

- 1. Why automate? — add guided lab
- 2. Bash automation — add guided lab
- 3. Ansible basics — add guided lab
- 4. Inventory and ad-hoc commands — add guided lab
- 5. Playbooks — add guided lab
- 6. Recap — add guided lab
- Core — add an integrated verification task for Bash automation
- Core — add an integrated verification task for Inventory and ad-hoc commands
- Core — add an integrated verification task for Recap
- Core — add an integrated verification task for Bash automation
- Troubleshooting — add an isolated diagnosis exercise for Bash automation
- Troubleshooting — add an isolated diagnosis exercise for Inventory and ad-hoc commands

## Lab-by-lab dispositions

| Section | Lab ID | Title | Disposition | Simulator audit | Reason |
| --- | --- | --- | --- | --- | --- |
| backup | c1-backup-tar | tar, gzip, rsync | Keep | Pass | Reference solution checks passed |
| backup | ptask_10_1 | Task 1: Manual Backup | Keep | Manual | Manual checklist. Needs a disposable lab environment |
| backup | ptask_10_2 | Task 2: Automated Backup | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| backup | ptask_10_3 | Task 3: Remote Backup | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| backup | ptask_10_4 | Task 4: Recovery Simulation | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| backup | asgn_10_1 | Assignment 10.1 – Backup Creation | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| backup | asgn_10_2 | Assignment 10.2 – Backup Automation | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| backup | asgn_10_3 | Assignment 10.3 – Remote Backup | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| basics | learn-basics-1 | Linux at a glance | Keep | Pass | Reference solution checks passed |
| basics | learn-basics-2 | The kernel runs the hardware | Keep | Pass | Reference solution checks passed |
| basics | learn-basics-3 | The shell is your interpreter | Fix | Fail | Stored output differs for ls -l /etc \| head -2; Keep route and progress. Candidate for secondary reading or practice after comparison |
| basics | learn-basics-5 | Same kernel, many distributions | Fix | Fail | Stored output differs for sudo apt install nginx; Keep route and progress. Candidate for secondary reading or practice after comparison |
| basics | learn-basics-6 | The whole stack | Fix | Fail | Stored output differs for uname -smr; Keep route and progress. Candidate for secondary reading or practice after comparison |
| basics | audit-basics-identity | Identify the host and your effective user | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| basics | audit-basics-files-and-licenses | Identify Linux components and case-sensitive names | Keep | Pass | Reference solution checks passed |
| basics | audit-basics-trace | Trace a directory listing | Keep | Pass | Reference solution checks passed |
| basics | guided-basics-running-release | Read only the kernel release | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| basics | guided-basics-shell-pid | Identify the current shell process | Keep | Pass | Reference solution checks passed |
| basics | guided-basics-syscall-trace | Find directory reads in a syscall trace | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| basics | independent-basics-cpu-memory | Prepare a CPU and memory inventory | Keep | Pass | Reference solution checks passed |
| basics | independent-basics-os-report | Save host and distro details in a report | Keep | Pass | Reference solution checks passed |
| basics | work-basics-shift-handoff | Identify the training host | Keep | Pass | Reference solution checks passed |
| basics | work-basics-ticket-build-info | Collect platform metadata | Keep | Pass | Reference solution checks passed |
| basics | work-basics-kernel-flag | Recover from a bad kernel lookup | Keep | Pass | Reference solution checks passed |
| basics | work-basics-case-mismatch | Resolve a case-sensitive filename | Keep | Pass | Reference solution checks passed |
| basics | checkpoint-basics | Checkpoint · Document this Linux machine | Keep | Pass | Reference solution checks passed |
| basics | capstone-onboard-server | Onboard a new Linux server | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| basics | topic-basics-everything-files-guided | Discard the message and print the kernel name. | Keep | Pass | Reference solution checks passed |
| basics | topic-basics-everything-files-independent | Identify the file type of the null device. | Keep | Pass | Reference solution checks passed |
| basics | topic-basics-everything-files-troubleshooting | Recover the hostname from the configuration file. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| basics | topic-basics-privileges-guided | Confirm that your shell runs with UID 1000. | Keep | Pass | Reference solution checks passed |
| basics | topic-basics-privileges-independent | Verify a one-command elevation without switching the shell. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| basics | topic-basics-privileges-troubleshooting | Read a protected maintenance marker as root. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| basics | bridge-basics-shell-environment | Record the shell’s working environment | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| basics | bridge-basics-kernel-cpu | Read CPU availability through the kernel | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| boot | guided-grub | Regenerate GRUB configuration | Keep | Pass | Reference solution checks passed |
| boot | guided-initramfs | Update initramfs | Keep | Pass | Reference solution checks passed |
| boot | ptask_15_1 | Task 1: Linux Boot Investigation | Keep | Manual | Manual checklist. Needs a disposable lab environment |
| boot | ptask_15_3 | Task 3: Boot Recovery Practice | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| boot | ptask_15_4 | Task 4: Kernel Documentation | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| boot | asgn_15_1 | Assignment 15.1 – Linux Boot Process | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| boot | asgn_15_3 | Assignment 15.3 – Boot Troubleshooting | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| commands | learn-commands-1 | Reading the prompt | Keep | Pass | Reference solution checks passed |
| commands | learn-commands-2 | Find your location and files | Fix | Fail | Stored output differs for ls -lh; Keep route and progress. Candidate for secondary reading or practice after comparison |
| commands | learn-commands-3 | cd: move around the directory tree | Keep | Pass | Reference solution checks passed |
| commands | learn-commands-4 | cat and echo: read, print and redirect | Keep | Pass | Reference solution checks passed |
| commands | learn-commands-6 | Bash history and exit codes | Keep | Pass | Reference solution checks passed |
| commands | learn-commands-7 | Put the commands together | Keep | Pass | Reference solution checks passed |
| commands | audit-commands-wildcards | Preview a recursive tree and wildcard matches | Keep | Pass | Reference solution checks passed |
| commands | audit-commands-paths | Read the current directory and environment | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| commands | audit-commands-streams | Separate stdout, stderr and stdin | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| commands | audit-commands-help | Look up a command and resolve an alias | Fix | Fail | Stored output differs for man ls; Keep route and progress. Candidate for secondary reading or practice after comparison |
| commands | audit-commands-status | Use exit status, history and command substitution | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| commands | audit-commands-host-status | Collect a short host status report | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| commands | guided-commands-hidden-files | Include hidden entries | Keep | Pass | Reference solution checks passed |
| commands | guided-commands-manual-search | Find a manual by description | Keep | Pass | Reference solution checks passed |
| commands | guided-commands-last-status | Read the status of a failed command | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| commands | independent-commands-two-log-names | Extract just the single-letter log names | Keep | Pass | Reference solution checks passed |
| commands | independent-commands-conditional-report | Record a release fallback | Keep | Pass | Reference solution checks passed |
| commands | work-commands-release-worktree | Select the right release directory | Keep | Pass | Reference solution checks passed |
| commands | work-commands-retain-summary | Extract a clean deployment summary | Keep | Pass | Reference solution checks passed |
| commands | work-commands-missing-stderr | Capture the reason for a missing file | Keep | Pass | Reference solution checks passed |
| commands | work-commands-quote-spaces | Read a report whose name contains spaces | Keep | Pass | Reference solution checks passed |
| commands | checkpoint-commands | Checkpoint · Prepare a release handoff | Keep | Pass | Reference solution checks passed |
| commands | topic-commands-pipes-guided | Pipe the log into a filter and save both error lines. | Keep | Pass | Reference solution checks passed |
| commands | topic-commands-pipes-independent | Append a marker to the existing todo file. | Keep | Pass | Reference solution checks passed |
| commands | topic-commands-pipes-troubleshooting | Capture only the missing-path diagnostic. | Keep | Pass | Reference solution checks passed |
| commands | topic-commands-wildcards-guided | Expand the single-letter log names and read their contents. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| commands | topic-commands-wildcards-independent | Save the result of reading the one filename with spaces. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| commands | topic-commands-wildcards-troubleshooting | Recover the combined contents of just a.log and b.log. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| commands | topic-commands-viewing-guided | Display the first two lines of the log. | Keep | Pass | Reference solution checks passed |
| commands | topic-commands-viewing-independent | Save only the last two log lines to the handoff file. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| commands | topic-commands-viewing-troubleshooting | Open the whole log in the pager to locate both the first and last markers. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| commands | topic-commands-chaining-guided | Create the release directory, then record its location only after entering it. | Keep | Pass | Reference solution checks passed |
| commands | topic-commands-chaining-independent | Create a shortcut called summary that displays the end of the log. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| commands | topic-commands-chaining-troubleshooting | Keep the missing-file fallback notice in fallback.txt. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| commands | bridge-commands-manual-shape | Read the usage for ls | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| commands | bridge-commands-recap-handoff | Write a short Bash handoff report | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | learn-disks-1 | Recognize virtual block devices | Keep | Pass | Reference solution checks passed |
| disks | learn-disks-2 | Find the unpartitioned disk | Keep | Pass | Reference solution checks passed |
| disks | learn-disks-3 | Choose a useful lsblk view | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | learn-disks-4 | Discard an fdisk draft | Fix | Fail | Stored output differs for printf 'm\nq\n' \| sudo fdisk /dev/sdb; Stored output differs for printf 'g\nn\n1\n\n+10G\np\nq\n' \| sudo fdisk /dev/sdb; Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | learn-disks-5 | Commit a GPT draft with fdisk | Fix | Fail | Stored output differs for sudo fdisk -l /dev/sdb; Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | learn-disks-6 | Create and align a partition with parted | Keep | Pass | Reference solution checks passed |
| disks | learn-disks-7 | Replace two slices with one larger partition | Fix | Fail | Stored output differs for sudo parted /dev/sdb unit GiB print; Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | learn-disks-8 | Get and verify the root filesystem UUID | Keep | Pass | Reference solution checks passed |
| disks | learn-disks-9 | Identify the raw GPT partition | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | learn-disks-10 | Prepare and verify a newly attached disk | Keep | Pass | Reference solution checks passed |
| disks | l_6_guide-87b72aa2944f | lsblk | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | l_6_guide-caf64368a15f | lsblk | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | l_6_guide-2d570114e6c8 | findmnt | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | l_6_guide-9b07ab5d242c | findmnt | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | l_6_guide-aee9b96b2bb3 | Create a partition — disposable disk only | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | l_6_guide-e36aa4681aa0 | Partition management with parted | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | l_6_guide-cf0c999e4f72 | Safe configuration procedure | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | l_6_guide-254ada39cd34 | Safe configuration procedure | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | l_6_guide-a07a70bf7599 | Create RAID 1 — disposable disks only | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | l_6_guide-05329991b90a | lsblk | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | l_6_guide-1900896e19f4 | iostat | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | l_6_guide-7ae4d88e3b7e | Attach and discover a new EBS volume | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | l_6_guide-0e59f6f22692 | Expand an EBS volume | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | l_6_guide-91afd1cf6fb1 | Scenario 3 — Disk exists but application cannot access data | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | l_6_guide-8975ba6eb747 | Scenario 4 — High disk latency | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | guided-disks-fdisk | List partition tables with fdisk | Keep | Pass | Reference solution checks passed |
| disks | ptask_6_4 | Task 4: Storage Failure Simulation | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | audit-disks-disk-bytes | Compare human-readable size with bytes | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | audit-disks-attach-evidence | Check attachment and health visibility | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | guided-disks-root-parent | Find the block device that supplies root | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | independent-disks-partition-preview | Save a disk geometry report before changes | Keep | Pass | Reference solution checks passed |
| disks | work-disks-capacity-inventory | Capture exact spare-disk capacity | Keep | Pass | Reference solution checks passed |
| disks | work-disks-gpt-data-slice | Create a GPT data partition | Keep | Pass | Reference solution checks passed |
| disks | work-disks-reject-system-disk | Catch a wrong-disk request | Keep | Pass | Reference solution checks passed |
| disks | work-disks-verify-signature | Find a missing filesystem signature | Keep | Pass | Reference solution checks passed |
| disks | checkpoint-disks | Checkpoint · Prepare a verified data partition | Keep | Pass | Reference solution checks passed |
| disks | topic-disks-device-names-guided | List the NVMe namespace and its first partition. | Keep | Pass | Reference solution checks passed |
| disks | topic-disks-device-names-independent | Distinguish the virtio disk from the SATA-style disk. | Keep | Pass | Reference solution checks passed |
| disks | topic-disks-device-names-troubleshooting | Identify the real first NVMe partition using its separator. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | topic-disks-tables-guided | Identify the MBR-style table on vda. | Keep | Pass | Reference solution checks passed |
| disks | topic-disks-tables-independent | Compare the root and spare disk table types. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | topic-disks-tables-troubleshooting | Initialize only the empty lab spare with GPT. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | topic-disks-reread-guided | Ask the kernel to reread the spare disk’s partition table. | Keep | Pass | Reference solution checks passed |
| disks | topic-disks-reread-independent | Read udev’s partition properties for sdb1. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | topic-disks-reread-troubleshooting | Refresh sdb and wait for the queued udev event. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| disks | bridge-disks-recap-device | Give the isolated spare a GPT table | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| env | l_12_1-4eed24962654 | PATH | Keep | Pass | Reference solution checks passed |
| env | l_12_2-47a9af7e1b1c | bashrc, profile | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| env | l_12_4-0ede3d10a1fa | Exporting variables | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| env | ptask_12_1 | Task 1: Environment Variable Setup | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| env | ptask_12_2 | Task 2: User-Level Environment Configuration | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| env | ptask_12_3 | Task 3: Application Configuration | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| env | ptask_12_4 | Task 4: Environment Troubleshooting | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| env | asgn_12_1 | Assignment 12.1 – Environment Variables | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| env | asgn_12_2 | Assignment 12.2 – Environment Configuration | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| env | asgn_12_3 | Assignment 12.3 – Environment Troubleshooting | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | c1-lab-lab1 | Lab 1 · File and directory operations | Fix | Fail | Stored output differs for stat config.txt; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | c1-lab-lab2 | Lab 2 · Hard links and symbolic links | Keep | Pass | Reference solution checks passed |
| files | c1-lab-lab3 | Lab 3 · File attributes | Keep | Pass | Reference solution checks passed |
| files | c1-lab-lab4 | Lab 4 · FHS exploration | Fix | Fail | Stored output differs for ls -ld /etc /var /usr /opt; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | c1-lab-lab5 | Lab 5 · Production deployment structure | Keep | Pass | Reference solution checks passed |
| files | c1-lab-lab6 | Lab 6 · Troubleshooting | Keep | Pass | Reference solution checks passed |
| files | l_2_guide-fixture-e7b449348ff1 | What is an inode? | Keep | Pass | Repeated title. Review alongside other versions before merging |
| files | l_2_guide-fixture-fac8d675cbee | What is an inode? | Fix | Fail | Stored output differs for stat report.txt; Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-60ea81a61c5b | Absolute and relative paths | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-3e7027e9c71a | Absolute and relative paths | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-8beaa1b6389d | Production best practice | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-584e32c81c28 | Create an empty file | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-a7617a0a0151 | Create an empty file | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-dd712a9a3823 | Create an empty file | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-d9e13ea42df9 | Create an empty file | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-abd8f2ed8081 | Create files using a heredoc | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-cb8c96427089 | Create directories | Keep | Pass | Repeated title. Review alongside other versions before merging |
| files | l_2_guide-b6cfc399a874 | Create directories | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-08079145d9a6 | Create directories | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-0c3a829f4fb3 | Create directories | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-d647a481f82a | Understand hidden files | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-060fc98a3946 | Viewing and inspecting files | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-6eed9c52036b | Viewing and inspecting files | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-1e1e2267ea27 | Viewing and inspecting files | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-cf699ff609c3 | Viewing and inspecting files | Fix | Fail | Stored output differs for stat app.log; Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-f9cc7af4bd17 | Viewing and inspecting files | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-96c55db7563f | Viewing and inspecting files | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-28723a421ab9 | Understanding ls -l | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-0faa40f84a72 | Basic cp | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-3b7860d31e60 | Basic cp | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-97490b557b3b | Basic cp | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-3d20583a8f45 | Copy directories | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-46fc8a49a472 | Copy directories | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-684112aaeeba | Important cp options | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-dabf024f3c73 | cp vs rsync | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-3c475d68001e | Moving and renaming files | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-750a0063bd70 | Moving and renaming files | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-cb955dce76aa | Moving and renaming files | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-a86c2b1f942a | Moving and renaming files | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-29db916d5132 | Delete a file | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-0754942d6861 | Delete a file | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-7b2c04fdf408 | Delete an empty directory | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-998babdbd668 | Delete a directory recursively | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-9f745eaf6fa9 | Delete a directory recursively | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-f54edfe06cd9 | find | Keep | Pass | Repeated title. Review alongside other versions before merging |
| files | l_2_guide-0197cf552a99 | find | Fix | Fail | Stored output differs for find /srv -iname "*.log"; Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-87e073d01dd0 | find | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-0b7386b694ad | find | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-a15dcbc7e213 | find | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-192f571f2f6b | find with safe actions | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-5ad358626136 | which, type, and command -v | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-5ede1f15ba40 | which, type, and command -v | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-9c8fe427b4e0 | Hard links | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-b82e8cff438c | Hard links | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-15ba06052a1c | Symbolic links | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-b48877b2ae18 | Real-world DevOps example: release symlinks | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-01cb3bdd1653 | Inspect file attributes | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-78dba270856c | Immutable attribute (+i) | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-ba353feebd72 | Immutable attribute (+i) | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-b3eb4fc73141 | Immutable attribute (+i) | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-315d9bd334de | Append-only attribute (+a) | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-2a252e92aa3f | Append-only attribute (+a) | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-7968a4464de2 | Other attributes | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-bb7e290fa47f | Troubleshooting: Operation not permitted | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-d6bf696cd826 | File metadata and timestamps | Fix | Fail | Stored output differs for stat file.txt; Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-076dbb4fc1b2 | File metadata and timestamps | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-4f2f2700c29d | File metadata and timestamps | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-8f15b099ef7a | Scenario 1: Application fails because a directory is missing | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-3c9c3a25f60d | Scenario 4: Disk is full but du does not explain usage | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-10a819147f23 | Scenario 4: Disk is full but du does not explain usage | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-51a18ed34497 | Scenario 4: Disk is full but du does not explain usage | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | l_2_guide-fixture-f56e723a7f52 | Scenario 5: Copying files changes application permissions | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | ptask_2_1 | Task 1: Build a Software Company Directory | Fix | Fail | Stored output differs for tree /opt/company; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | ptask_2_2 | Task 2: File Organization Automation | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | ptask_2_3 | Task 3: File Link Management | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | ptask_2_4 | Task 4: File Protection | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | asgn_2_1 | Assignment 2.1 – Project Directory Creation | Fix | Fail | Stored output differs for tree company; Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | asgn_2_2 | Assignment 2.2 – Linux File System Exploration | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | asgn_2_3 | Assignment 2.3 – Links & File Attributes | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | audit-files-copy-metadata | Preserve metadata and compare copies | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | audit-files-confirm-removal | Preview and confirm removal of a scratch file | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | audit-files-indexed-search | Compare an index with live file discovery | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | audit-files-write-and-archive | Write input to a file and inspect an archive | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | guided-files-rename-document | Rename a draft in place | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | independent-files-preserve-target | Protect an existing destination while copying | Keep | Pass | Reference solution checks passed |
| files | independent-files-discover-dangling | Report a dangling deployment link | Keep | Pass | Reference solution checks passed |
| files | work-files-assemble-release | Stage a deployment tree | Keep | Pass | Reference solution checks passed |
| files | work-files-scan-logs | Build a live log inventory | Keep | Pass | Reference solution checks passed |
| files | work-files-dangling-release | Restore a broken current release link | Keep | Pass | Reference solution checks passed |
| files | work-files-cleanup-log | Remove only an obsolete artifact | Keep | Pass | Reference solution checks passed |
| files | checkpoint-files | Checkpoint · Stage and clean a release tree | Keep | Pass | Reference solution checks passed |
| files | topic-files-inspect-guided | Read the file type of run.txt despite its suffix. | Keep | Pass | Reference solution checks passed |
| files | topic-files-inspect-independent | Record directory listing and numeric permissions for owned.txt. | Keep | Pass | Reference solution checks passed |
| files | topic-files-inspect-troubleshooting | Set immutable on owned.txt and inspect its flags. | Keep | Pass | Reference solution checks passed |
| files | topic-files-editing-guided | Use Nano to save a review note. | Keep | Pass | Reference solution checks passed |
| files | topic-files-editing-independent | Write the ready marker to a new file through Vim. | Keep | Pass | Reference solution checks passed |
| files | topic-files-editing-troubleshooting | Replace the outdated setting and confirm the saved contents. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | topic-files-links-guided | Make a symbolic link to the release note. | Keep | Pass | Reference solution checks passed |
| files | topic-files-links-independent | Create one more hard-link name for the original note. | Keep | Pass | Reference solution checks passed |
| files | topic-files-links-troubleshooting | Repair the dangling current link and confirm it opens the note. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | topic-files-archive-guided | Create a compressed tar archive of the project tree. | Keep | Pass | Reference solution checks passed |
| files | topic-files-archive-independent | Compress notes.txt and keep the original. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | topic-files-archive-troubleshooting | Recover the notes from a compressed copy without deleting the copy. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| files | bridge-files-recap-snapshot | Build a clean project snapshot | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | learn-filesystems-1 | Recognize filesystem metadata | Keep | Pass | Reference solution checks passed |
| filesystems | learn-filesystems-2 | Distinguish a partition from a mount | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | learn-filesystems-3 | Inventory the root tree | Fix | Fail | Stored output differs for tree -L 1 /; Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | learn-filesystems-4 | Identify the device holding root | Keep | Pass | Reference solution checks passed |
| filesystems | learn-filesystems-5 | Trace a command through merged /usr | Keep | Pass | Reference solution checks passed |
| filesystems | learn-filesystems-6 | Locate admin tools, libraries and local scripts | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | learn-filesystems-7 | Find system settings and logs | Keep | Pass | Reference solution checks passed |
| filesystems | learn-filesystems-8 | Compare ordinary and administrative homes | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | learn-filesystems-9 | Read CPU and memory from virtual files | Keep | Pass | Reference solution checks passed |
| filesystems | learn-filesystems-10 | Identify special devices and shared directories | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | learn-filesystems-11 | Format a labeled ext4 partition | Keep | Pass | Reference solution checks passed |
| filesystems | learn-filesystems-12 | Validate an XFS overwrite decision | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | learn-filesystems-13 | Create FAT32 and test the format guard | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | learn-filesystems-14 | Identify the nearly full filesystem | Fix | Fail | Stored output differs for df -hT; Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | learn-filesystems-15 | Detect inode exhaustion | Keep | Pass | Reference solution checks passed |
| filesystems | learn-filesystems-16 | Compare temporary storage and totals | Fix | Fail | Stored output differs for df -hT; Stored output differs for df -hT -x tmpfs; Stored output differs for df -h --total; Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | learn-filesystems-17 | Find the largest log file | Keep | Pass | Reference solution checks passed |
| filesystems | learn-filesystems-18 | Measure a tree without crossing mounts | Fix | Fail | Stored output differs for sudo du -xh --max-depth=1 / \| sort -h; Stored output differs for du -sh *; Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | learn-filesystems-19 | Investigate an open unlinked log | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | learn-filesystems-20 | Mount read-only and verify the protection | Keep | Pass | Reference solution checks passed |
| filesystems | learn-filesystems-21 | Write and test a UUID fstab entry | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | learn-filesystems-22 | Recover from an invalid fstab entry | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | learn-filesystems-23 | Resolve a busy working directory | Keep | Pass | Reference solution checks passed |
| filesystems | learn-filesystems-24 | Release a process holding an open file | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | learn-filesystems-25 | Verify that unmount reveals underlying files | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | learn-filesystems-26 | Verify a clean filesystem offline | Keep | Pass | Reference solution checks passed |
| filesystems | learn-filesystems-27 | Repair a dirty ext filesystem | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | learn-filesystems-28 | Unmount before checking a mounted volume | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | learn-filesystems-29 | Build and verify a persistent data mount | Keep | Pass | Reference solution checks passed |
| filesystems | learn-filesystems-30 | Prove data persists across detach and reattach | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | l_6_guide-3168ef967410 | Create a mount point | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | l_6_guide-c9ec00d09168 | Mount a filesystem | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | l_6_guide-da00bc63c299 | df | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | l_6_guide-21564350eb2d | df | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | l_6_guide-302b8ac02aed | du | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | l_6_guide-47cdd577820c | du | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | l_6_guide-3411bbfcbf90 | du | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | l_6_guide-632d4df34096 | Scenario 1 — No space left on device | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | l_6_guide-a9ffaa54b870 | Scenario 2 — Filesystem becomes read-only | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | l_6_guide-09f93fe8ae72 | Scenario 2 — Filesystem becomes read-only | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | l_6_guide-663f51e098ea | Scenario 5 — EBS volume expanded but filesystem remains small | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | ptask_6_1 | Task 1: Disk Usage Investigation | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | ptask_6_2 | Task 2: Partition Management | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | asgn_6_1 | Assignment 6.1 – Disk Monitoring | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | asgn_6_2 | Assignment 6.2 – Partition & Filesystem Management | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | audit-filesystems-ext-metadata | Inspect ext4 metadata without changing it | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | guided-filesystems-root-listing | Inspect the top of the filesystem tree | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | guided-filesystems-inode-report | Identify the inode counter | Keep | Pass | Reference solution checks passed |
| filesystems | independent-filesystems-runtime-report | Record current memory and virtual mount evidence | Keep | Pass | Reference solution checks passed |
| filesystems | independent-filesystems-busy-release | Free a busy mount and confirm it is detached | Keep | Pass | Reference solution checks passed |
| filesystems | independent-filesystems-inspect-dirty-volume | Check a dirty ext4 filesystem without repair | Keep | Pass | Reference solution checks passed |
| filesystems | guided-filesystems-configuration-vs-data | Distinguish system settings from persistent logs | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | independent-filesystems-confirm-volume-label | Create and verify a labeled ext4 spare | Keep | Pass | Reference solution checks passed |
| filesystems | independent-filesystems-du-report | Save a ranked disk-usage report | Keep | Pass | Reference solution checks passed |
| filesystems | independent-filesystems-identify-data-mount | Identify the backing filesystem by path | Keep | Pass | Reference solution checks passed |
| filesystems | work-filesystems-directory-tour | Collect directory ownership evidence | Keep | Pass | Reference solution checks passed |
| filesystems | work-filesystems-persistent-data | Persist an ext4 data mount | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | work-filesystems-var-full | Free space occupied by a retired log | Keep | Pass | Reference solution checks passed |
| filesystems | work-filesystems-repair-fstab | Replace an invalid fstab entry | Keep | Pass | Reference solution checks passed |
| filesystems | work-filesystems-three-command-disk-triage | Locate a full filesystem in three commands | Keep | Pass | Reference solution checks passed |
| filesystems | checkpoint-filesystems | Checkpoint · Verify a persistent mount | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | capstone-data-disk | Add and manage a data disk | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | capstone-incident-drill | Production incident drill | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | topic-filesystems-special-fs-guided | Identify the mounted filesystem types for /proc and /sys. | Keep | Pass | Reference solution checks passed |
| filesystems | topic-filesystems-special-fs-independent | Mount a 16 MiB tmpfs at /mnt/scratch. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | topic-filesystems-special-fs-troubleshooting | Write temporary data and verify that unmounting discards it. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | topic-filesystems-inodes-xfs-guided | Confirm the root filesystem inode inventory. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | topic-filesystems-inodes-xfs-independent | Identify the spare partition as XFS. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | topic-filesystems-inodes-xfs-troubleshooting | Inspect metadata on the ext4 root using the ext tools. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | topic-filesystems-resize-guided | Grow the ext4 data partition’s filesystem to its device size. | Keep | Pass | Reference solution checks passed |
| filesystems | topic-filesystems-resize-independent | Mount the XFS data volume and grow it online. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| filesystems | topic-filesystems-resize-troubleshooting | Grow ext4 and confirm the mounted data volume is still available. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| firewall | l_11_3-46ea7939b21c | Firewall security rules | Keep | Pass | Reference solution checks passed |
| firewall | ptask_7_3 | Task 3: Firewall Configuration | Fix | Fail | Stored output differs for sudo apt install ufw |
| firewall | ptask_11_2 | Task 2: Firewall Security | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| firewall | asgn_11_2 | Assignment 11.2 – Linux Firewall Security | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| groups | c1-lab-groups | Lab 2 · Group-based collaboration | Keep | Pass | Reference solution checks passed |
| groups | l_1_guide-fixture-4e784a373e4a | Primary vs supplementary groups | Keep | Pass | Repeated title. Review alongside other versions before merging |
| groups | l_1_guide-fixture-9d5e61717ccf | Primary vs supplementary groups | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| groups | l_1_guide-fixture-c4f5b893a7c8 | Primary vs supplementary groups | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| groups | l_1_guide-fixture-8fc0ee314e46 | Primary vs supplementary groups | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| groups | l_1_guide-3935fe2447ac | Primary vs supplementary groups | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| groups | l_1_guide-d4895ca38304 | Create a group | Keep | Pass | Repeated title. Review alongside other versions before merging |
| groups | l_1_guide-a4145c442407 | Create a group | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| groups | l_1_guide-fixture-b515f7f27463 | Add users to groups | Keep | Pass | Repeated title. Review alongside other versions before merging |
| groups | l_1_guide-fixture-02c5edb0863c | Add users to groups | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| groups | l_1_guide-fixture-72048d2247cd | Add users to groups | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| groups | l_1_guide-fixture-29b61c828e3f | Remove a user from a group | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| groups | l_1_guide-fixture-662ae00a43b8 | Change a primary group | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| groups | l_1_guide-fixture-4a5454bebe8e | Rename or delete groups | Keep | Pass | Repeated title. Review alongside other versions before merging |
| groups | l_1_guide-fixture-382998440659 | Rename or delete groups | Keep | Pass | Repeated title. Review alongside other versions before merging |
| groups | l_1_guide-fixture-87e4eac96071 | Scenario 3: Group membership changed but access still fails | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| groups | l_1_guide-ca5aa719e0c5 | Scenario 3: Group membership changed but access still fails | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| groups | audit-groups-session-groups | Refresh supplementary groups safely | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| groups | guided-groups-rename-group | Rename a group while retaining its GID | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| groups | independent-groups-retire-group | Remove an unused role group | Keep | Pass | Reference solution checks passed |
| groups | work-groups-team-workspace | Create a group-owned collaboration space | Keep | Pass | Reference solution checks passed |
| groups | work-groups-audit-team | Record who belongs to the dev group | Keep | Pass | Reference solution checks passed |
| groups | work-groups-missing-membership | Restore a missing supplementary group | Keep | Pass | Reference solution checks passed |
| groups | work-groups-broken-shared-access | Restore collaboration permissions | Keep | Pass | Reference solution checks passed |
| groups | checkpoint-groups | Checkpoint · Provision a collaborative project | Keep | Pass | Reference solution checks passed |
| groups | capstone-team-access | Team workspace and access control | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| groups | topic-groups-group-files-guided | Read the dev group entry from the group database. | Keep | Pass | Reference solution checks passed |
| groups | topic-groups-group-files-independent | Identify Mei’s group membership by numeric ID and name. | Keep | Pass | Reference solution checks passed |
| groups | topic-groups-group-files-troubleshooting | Verify dev membership for Mei using the correct spelling. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| groups | topic-groups-newgrp-guided | Give Alex supplementary access to dev. | Keep | Pass | Reference solution checks passed |
| groups | topic-groups-newgrp-independent | Remove Mei from dev and leave the group itself in place. | Keep | Pass | Reference solution checks passed |
| groups | topic-groups-newgrp-troubleshooting | Give Alex dev access and enter a shell with dev as the current group. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| groups | bridge-groups-rename-ops | Rename the project group and keep its GID | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| groups | bridge-groups-retire-ops | Remove the unused project group | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| groups | bridge-groups-recap-group | Create group access and capture the member record | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| kernel | l_15_2-02cb4afd14c3 | Kernel modules (lsmod, modprobe) | Keep | Pass | Reference solution checks passed |
| kernel | ptask_15_2 | Task 2: Kernel Module Management | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| kernel | asgn_15_2 | Assignment 15.2 – Kernel Module Management | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-7b6478861479 | /var/log directory structure | Keep | Pass | Repeated title. Review alongside other versions before merging |
| logs | l_9_guide-f02419a97b79 | /var/log directory structure | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-b82a7a569993 | /var/log directory structure | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-fixture-164631391faa | Reading text logs | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-fixture-3e537c3b87bc | Reading text logs | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-c7e940619c79 | Configure persistent journaling | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-10a34354fe0f | Configure persistent journaling | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-b5da847b2daf | Configure persistent journaling | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-0104b4e78077 | Configure persistent journaling | Fix | Fail | Stored output differs for journalctl --disk-usage; Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-94a340249df6 | Show all available logs | Fix | Fail | Stored output differs for journalctl; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-479b0ffe8caf | Show recent logs | Fix | Fail | Stored output differs for journalctl -n 50; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-1373b849e6e6 | Follow logs in real time | Fix | Fail | Stored output differs for sudo journalctl -f; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-b3c2433aee55 | Filter by service | Fix | Fail | Stored output differs for sudo journalctl -u ssh.service; Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-3e41e73a3031 | Filter by service | Fix | Fail | Stored output differs for sudo journalctl -u sshd.service; Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-4cf016c1baec | Filter by service | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-06f7387213f3 | Filter by service | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-d03fe29c7a42 | Filter by boot | Fix | Fail | Stored output differs for journalctl -b; Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-151a5206a838 | Filter by boot | Fix | Fail | Stored output differs for journalctl -b -1; Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-ecf189fe2ffb | Filter by boot | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-8c600a24c5d9 | Filter by time | Fix | Fail | Stored output differs for journalctl --since "30 minutes ago"; Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-fa3e44c4cf52 | Filter by time | Fix | Fail | Stored output differs for journalctl --since "today"; Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-ee3803452e29 | Filter by time | Fix | Fail | Stored output differs for journalctl -u nginx --since "2026-11-13 09:00:00" --until "2026-11-13 10:00:00"; Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-d58bbccfbf13 | Filter by priority | Fix | Fail | Stored output differs for journalctl -p err -b; Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-b517ea751286 | Filter by priority | Fix | Fail | Stored output differs for journalctl -p warning -b; Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-22c0a1567f37 | Filter by PID | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-094caf467bca | Filter by executable | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-51cf6613b2c9 | Output formatting | Fix | Fail | Stored output differs for journalctl -o short-iso; Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-18e6c1b3df3e | Output formatting | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-f3edd6e505c2 | Output formatting | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-b35bfed3afbc | Output formatting | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-f8452db4f70d | Combine filters | Fix | Fail | Stored output differs for sudo journalctl -u nginx.service -p warning --since "1 hour ago" --no-pager; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-4c4f37f0a328 | Generate a test log with logger | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-56714f1020ed | Generate a test log with logger | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-fixture-52af1f57ae1c | Configuration locations | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-2ec3e5852b5b | Check journal disk usage | Fix | Fail | Stored output differs for journalctl --disk-usage; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-dc642c33b7c8 | Vacuum old archived journal files | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-2af81cb9dbf8 | Vacuum old archived journal files | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-bf34779173e6 | Vacuum old archived journal files | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-818bf28fe919 | Kernel logs using journalctl | Fix | Fail | Stored output differs for sudo journalctl -k; Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-f97a2dafa1a8 | Kernel logs using journalctl | Fix | Fail | Stored output differs for sudo journalctl -k -b; Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-0aa3bde76882 | Kernel logs using journalctl | Fix | Fail | Stored output differs for sudo journalctl -k -b -1; Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-bf146a27c67b | Scenario 1 — Application crashes repeatedly | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-15231b7b29fa | Scenario 2 — Disk full because of logs | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-de562cb5d34e | Scenario 4 — No logs appear for a service | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-63465d26b9f5 | Scenario 5 — Kernel reports OOM kills | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-d7c724b9b399 | Scenario 6 — Suspicious SSH login attempts | Fix | Fail | Stored output differs for sudo journalctl -u ssh --since "24 hours ago"; Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-0a9393e0b179 | Scenario 6 — Suspicious SSH login attempts | Fix | Fail | Stored output differs for sudo journalctl -u sshd --since "24 hours ago"; Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | l_9_guide-ff6e9db27d45 | Scenario 7 — Disk errors or filesystem corruption | Fix | Fail | Stored output differs for sudo journalctl -k -b -p warning; Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | ptask_9_1 | Task 1: Log Exploration | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | ptask_9_2 | Task 2: Log Analysis | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | ptask_9_3 | Task 3: Log Rotation | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | ptask_9_4 | Task 4: Log Monitoring Script | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | asgn_9_1 | Assignment 9.1 – Linux Log Exploration | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | asgn_9_2 | Assignment 9.2 – Journal Management | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| logs | asgn_9_3 | Assignment 9.3 – Log Troubleshooting | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| lvm | l_6_guide-1993c6b33865 | Inspect existing LVM storage | Keep | Pass | Reference solution checks passed |
| lvm | l_6_guide-16da1b096a93 | Create an LVM volume — disposable lab disk only | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| lvm | l_6_guide-8476281133bd | Create an LVM volume — disposable lab disk only | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| lvm | guided-lvm-vgdata | Create a physical volume, volume group and logical volume | Keep | Pass | Reference solution checks passed |
| lvm | ptask_6_3 | Task 3: LVM Storage Configuration | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| lvm | asgn_6_3 | Assignment 6.3 – Advanced Storage (LVM & RAID) | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| monitoring | l_14_1-98272eb7f9cc | CPU load (uptime, top, mpstat) | Keep | Pass | Reference solution checks passed |
| monitoring | l_14_2-058aa70fd317 | Memory usage (free, vmstat) | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| monitoring | l_14_3-cb5eb1313a9d | Disk I/O (iostat, dstat) | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| monitoring | l_14_4-1bc5fbd7cba6 | Network load (nload, iftop) | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| monitoring | ptask_14_1 | Task 1: System Performance Investigation | Fix | Fail | Stored output differs for top -b -n 1 |
| monitoring | ptask_14_2 | Task 2: CPU & Memory Stress Testing | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| monitoring | ptask_14_3 | Task 3: Disk & Network Performance | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| monitoring | ptask_14_4 | Task 4: Performance Monitoring Script | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| monitoring | asgn_14_1 | Assignment 14.1 – CPU Monitoring | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| monitoring | asgn_14_2 | Assignment 14.2 – Memory & Disk Performance | Keep | Pass | Reference solution checks passed |
| monitoring | asgn_14_3 | Assignment 14.3 – Performance Troubleshooting | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| networking | l_7_guide-b8b888a3527d | Inspect interfaces | Keep | Pass | Repeated title. Review alongside other versions before merging |
| networking | l_7_guide-62f67c62edf9 | Inspect interfaces | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| networking | l_7_guide-d533f97ab8dc | Inspect interfaces | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| networking | l_7_guide-24a03fcd8806 | Inspect interfaces | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| networking | l_7_guide-3e1334d6816f | Inspect interfaces | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| networking | l_7_guide-dc7cf38a97b6 | Loopback interface | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| networking | l_7_guide-1c00d312bffd | Temporary IP configuration using ip | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| networking | l_7_guide-23dd9e15d84c | Temporary IP configuration using ip | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| networking | l_7_guide-5a35a53add9d | Important ip subcommands | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| networking | l_7_guide-a48bfd1fbdd6 | Inspect routes | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| networking | l_7_guide-b419872e7432 | Advanced routing: policy routing | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| networking | l_7_guide-be90f8d9ad67 | Inspect listening ports with ss | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| networking | l_7_guide-45d185bc3379 | Inspect listening ports with ss | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| networking | l_7_guide-89585927a8b5 | Inspect UFW | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| networking | l_7_guide-ae7b90cf0cc6 | Enable UFW | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| networking | l_7_guide-2bc7871569e8 | Allow web traffic | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| networking | l_7_guide-de69819f1770 | Allow web traffic | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| networking | l_7_guide-a8cf84e35e2c | Deny traffic | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| networking | l_7_guide-fb8466a2b13a | Deny traffic | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| networking | l_7_guide-3f3444ae42fd | ss | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| networking | l_7_guide-7be43cdd3412 | Scenario 3 — Application runs but port is inaccessible | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| networking | l_7_guide-d8fb126cdd3b | Scenario 3 — Application runs but port is inaccessible | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| networking | ptask_7_1 | Task 1: Network Investigation | Keep | Pass | Reference solution checks passed |
| networking | ptask_7_2 | Task 2: Network Configuration | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| networking | ptask_7_4 | Task 4: Network Troubleshooting | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| networking | asgn_7_1 | Assignment 7.1 – Network Inspection | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| networking | asgn_7_2 | Assignment 7.2 – Network Configuration | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| networking | asgn_7_3 | Assignment 7.3 – Firewall & Network Troubleshooting | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | learn-packages-1 | Identify the package tools | Keep | Pass | Reference solution checks passed |
| packages | learn-packages-2 | Refresh an empty package index | Keep | Pass | Reference solution checks passed |
| packages | learn-packages-3 | Upgrade around a held package | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | learn-packages-4 | Install htop and check its version | Keep | Pass | Reference solution checks passed |
| packages | learn-packages-5 | Preview and pin an nginx version | Fix | Fail | Stored output differs for apt -s install nginx; Stored output differs for sudo apt install nginx=1.24.0-2ubuntu7; Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | learn-packages-6 | Remove nginx and preserve configuration | Keep | Pass | Reference solution checks passed |
| packages | learn-packages-7 | Purge configuration and clear downloads | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | learn-packages-8 | Find a provider and install it with DNF | Keep | Pass | Reference solution checks passed |
| packages | learn-packages-9 | Compare a local RPM with DNF | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | learn-packages-10 | Repair an unpacked Debian package | Fix | Fail | Stored output differs for sudo apt -f install; Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | learn-packages-11 | Install, verify, and retire a web server | Fix | Fail | Stored output differs for sudo apt install -y nginx; Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | l_5_guide-45b32a87156f | Identify your Linux distribution | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | l_5_guide-e53b2dce56a0 | Update package metadata | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | l_5_guide-26a133f87265 | Install packages | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | l_5_guide-a86f4d348260 | Install packages | Fix | Fail | Stored output differs for sudo apt install git curl wget; Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | l_5_guide-7438e98a6c5f | Install packages | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | l_5_guide-a908b1dadcfe | Search for packages | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | l_5_guide-e89618f81694 | Search for packages | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | l_5_guide-5ad9c89f2b3f | Search for packages | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | l_5_guide-908b9610f612 | Search for packages | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | l_5_guide-d0b988022503 | Upgrade packages | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | l_5_guide-d69fb511a824 | Upgrade packages | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | l_5_guide-8149dea5506e | Remove packages | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | l_5_guide-985dabbefe13 | Remove packages | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | l_5_guide-599e2947fe3f | Remove packages | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | l_5_guide-d6fde8a4f4a4 | Clean package caches | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | l_5_guide-e108a587e500 | Clean package caches | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | l_5_guide-84687e7ae58f | Check available upgrades | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | l_5_guide-23ae41744e9e | List installed packages | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | l_5_guide-4d262103025b | Repair incomplete package operations | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | l_5_guide-d83f97af7bc2 | Create a virtual environment | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | l_5_guide-14b05039afab | Initialize a project | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | l_5_guide-9be9efb6d7a5 | Scenario 1 — apt: command not found | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | l_5_guide-bd7e47ff8bfa | Scenario 2 — Package not found | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | l_5_guide-8c9b4cf22702 | Scenario 6 — Python package installation fails | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | l_5_guide-04ae530aba0b | Scenario 7 — Application fails after a package upgrade | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | ptask_5_1 | Task 1: Software Installation Environment | Fix | Fail | Stored output differs for sudo apt install nginx git python3 curl wget htop tree; Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | ptask_5_2 | Task 2: Package Maintenance | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | ptask_5_3 | Task 3: Application Dependency Management | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | ptask_5_4 | Task 4: Package Troubleshooting | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | asgn_5_1 | Assignment 5.1 – APT Package Management | Fix | Fail | Stored output differs for sudo apt install git curl wget htop; Stored output differs for dpkg -l; Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | asgn_5_2 | Assignment 5.2 – Multiple Package Managers | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | asgn_5_3 | Assignment 5.3 – Package Troubleshooting | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | audit-packages-active-lock | Identify an APT lock holder | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | audit-packages-rpm-inventory | Identify the RPM host and query its packages | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | guided-packages-candidate-info | Read which package version APT would select | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | independent-packages-package-file-owner | Report the package responsible for the nginx binary | Keep | Pass | Reference solution checks passed |
| packages | work-packages-baseline-tools | Install a baseline toolchain | Keep | Pass | Reference solution checks passed |
| packages | work-packages-rpm-owner | Identify the owner of an RPM-installed file | Keep | Pass | Reference solution checks passed |
| packages | work-packages-held-upgrade | Hold a package during a maintenance window | Keep | Pass | Reference solution checks passed |
| packages | work-packages-config-left | Purge a retired nginx configuration | Keep | Pass | Reference solution checks passed |
| packages | work-packages-patch-nginx | Apply patches and prove nginx stays up | Keep | Pass | Reference solution checks passed |
| packages | checkpoint-packages | Checkpoint · Install and patch a tool baseline | Keep | Pass | Reference solution checks passed |
| packages | topic-packages-repo-trust-guided | Read the keyring selected by the Ubuntu source. | Keep | Pass | Reference solution checks passed |
| packages | topic-packages-repo-trust-independent | Confirm the repository suite and keyring in the source configuration. | Keep | Pass | Reference solution checks passed |
| packages | topic-packages-repo-trust-troubleshooting | Record the trusted keyring path without changing the repository. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | topic-packages-holds-guided | Hold curl at the installed version. | Keep | Pass | Reference solution checks passed |
| packages | topic-packages-holds-independent | Pin curl to the installed base version and verify the candidate. | Keep | Pass | Reference solution checks passed |
| packages | topic-packages-holds-troubleshooting | Remove the temporary curl hold and verify it is cleared. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | topic-packages-patching-guided | Preview the security upgrade without installing packages. | Keep | Pass | Reference solution checks passed |
| packages | topic-packages-patching-independent | Record the pending upgrade inventory in a change ticket. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | topic-packages-patching-troubleshooting | Verify nginx stays active while previewing approved patches. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | topic-packages-language-pkgs-guided | Create an isolated Python environment in .venv. | Keep | Pass | Reference solution checks passed |
| packages | topic-packages-language-pkgs-independent | Identify the installed Python requests version. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | topic-packages-language-pkgs-troubleshooting | Check the Node project’s actual installed top-level version. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| packages | bridge-packages-recap-package | Install the tree tool and record its package status | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-37db561369b3 | Understanding ls -l | Keep | Pass | Repeated title. Review alongside other versions before merging |
| permissions | l_3_guide-fixture-7e9d0af1cd1e | Permission example: 750 | Keep | Pass | Reference solution checks passed |
| permissions | l_3_guide-fixture-9c06f2d7e6f9 | Numeric mode | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-fixture-51ce2c6d9ca7 | Numeric mode | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-fixture-3f0061841dac | Numeric mode | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-fixture-dc1cfd3f3d9e | Numeric mode | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-fixture-85762b6971d8 | Symbolic mode | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-fixture-546baa1872df | Symbolic mode | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-fixture-bfc67859c235 | Symbolic mode | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-fixture-1f8f9e0ce7d3 | Symbolic mode | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-fixture-a06e59a9e70f | Symbolic mode | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-fixture-6aa2365d85a0 | Symbolic mode | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-fixture-dd0b7d538c4f | Symbolic mode | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-73221c797aef | chmod and scripts | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-fixture-390b9979b628 | Basic syntax | Keep | Pass | Repeated title. Review alongside other versions before merging |
| permissions | l_3_guide-fixture-80ae78a0e259 | Basic syntax | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-fixture-af54017b01f7 | Basic syntax | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-fixture-b744b3cce882 | Recursive ownership | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-fixture-47ca41130a36 | Real-world deployment example | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-fixture-b048e63d6860 | Real-world deployment example | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-fixture-7dc3501d1f5e | Real-world deployment example | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-fixture-6f07ac0d10f7 | chgrp — change group ownership | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-fixture-49695ff64626 | chgrp — change group ownership | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-fixture-4612a6a01f34 | chgrp — change group ownership | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-fixture-3e62a8ec40d1 | chgrp — change group ownership | Fix | Fail | Stored output differs for stat project.txt; Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-ed82910a435e | Inspect umask | Keep | Pass | Repeated title. Review alongside other versions before merging |
| permissions | l_3_guide-8549ef5c4a6e | Inspect umask | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-b54685672214 | Hands-on umask test | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-6c79deae4a4d | Default ACLs for directories | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-e90b44860144 | SGID | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-f43c47e17fbc | Sticky bit | Keep | Pass | Reference solution checks passed |
| permissions | l_3_guide-fixture-6ca877e1d745 | Scenario 1: Permission denied while executing a script | Keep | Pass | Repeated title. Review alongside other versions before merging |
| permissions | l_3_guide-e19b02046495 | Scenario 1: Permission denied while executing a script | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-fixture-168a890c79e2 | Scenario 2: Cannot write to application directory | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-e0512edbadf8 | Scenario 2: Cannot write to application directory | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-82b0e000143d | Scenario 4: Permission denied even as root | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | l_3_guide-cd079cda45ae | Scenario 5: New files have unexpected permissions | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | ptask_3_1 | Task 1: Shared Project Directory | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | ptask_3_2 | Task 2: Permission Automation | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | ptask_3_3 | Task 3: ACL-Based Access Management | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | ptask_3_4 | Task 4: Permission Troubleshooting | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | asgn_3_1 | Assignment 3.1 – Permission Configuration | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | asgn_3_2 | Assignment 3.2 – Advanced Permissions | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | asgn_3_3 | Assignment 3.3 – Permission Troubleshooting | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | audit-permissions-acl-mask | Grant a named reader access with an ACL | Keep | Pass | Reference solution checks passed |
| permissions | audit-permissions-special-display | Read special bits and traverse a path | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | guided-permissions-mode-readout | Read the three file permission classes | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | independent-permissions-handoff-ownership | Transfer a report to the approved team owner | Keep | Pass | Reference solution checks passed |
| permissions | independent-permissions-interpreter-vs-exec | Run a readable script before making it executable | Keep | Pass | Reference solution checks passed |
| permissions | work-permissions-deploy-script | Prepare a runnable deployment script | Keep | Pass | Reference solution checks passed |
| permissions | work-permissions-sticky-drop | Create a safe shared drop zone | Keep | Pass | Reference solution checks passed |
| permissions | work-permissions-private-key | Repair exposed test key permissions | Keep | Pass | Reference solution checks passed |
| permissions | work-permissions-report-readable | Restore access to a private report | Keep | Pass | Reference solution checks passed |
| permissions | work-permissions-access-audit | Inventory accounts and unsafe permissions | Keep | Pass | Reference solution checks passed |
| permissions | checkpoint-permissions | Checkpoint · Repair a deployment’s permissions | Keep | Pass | Reference solution checks passed |
| permissions | topic-permissions-access-checks-guided | Inspect the permissions of each component of /srv/docs/readme. | Keep | Pass | Reference solution checks passed |
| permissions | topic-permissions-access-checks-independent | Grant the dev group traversal without listing names. | Keep | Pass | Reference solution checks passed |
| permissions | topic-permissions-access-checks-troubleshooting | Restore Mei’s read access to the protected path. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | topic-permissions-umask-guided | Set the current shell’s creation mask to 027. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | topic-permissions-umask-independent | Create a directory under mask 027 and verify mode 750. | Keep | Pass | Reference solution checks passed |
| permissions | topic-permissions-umask-troubleshooting | Make a fresh private profile file with mode 600 and retain mask 077. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | topic-permissions-special-bits-guided | Add setgid to the shared directory while restoring full group access. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | topic-permissions-special-bits-independent | Create a scratch directory whose mode includes the sticky bit. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | topic-permissions-special-bits-troubleshooting | Remove setuid from the inert demo fixture while retaining executable mode. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | topic-permissions-acls-guided | Grant Mei read-only ACL access to memo. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | topic-permissions-acls-independent | Grant read access to the dev group and inspect the ACL. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | topic-permissions-acls-troubleshooting | Remove the extra named ACL permission from memo. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | bridge-permissions-script-execute | Grant the owner permission to run the check script | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| permissions | bridge-permissions-recap-read-access | Prepare a private directory with a group-readable handoff | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | learn-processes-1 | What is a Linux process? | Keep | Pass | Reference solution checks passed |
| processes | learn-processes-2 | Read a process snapshot with ps | Keep | Pass | Reference solution checks passed |
| processes | learn-processes-3 | Read the live view in top | Fix | Fail | Stored output differs for top -b -n 1 -o %CPU; Stored output differs for top -b -n 1 -o %MEM; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | learn-processes-4 | Stop a process with signals | Keep | Pass | Reference solution checks passed |
| processes | learn-processes-5 | Adjust scheduling weight with nice | Keep | Pass | Reference solution checks passed |
| processes | learn-processes-6 | Control jobs in your Bash session | Keep | Pass | Reference solution checks passed |
| processes | learn-processes-7 | Find, inspect, adjust, and stop | Keep | Pass | Reference solution checks passed |
| processes | l_4_guide-588c8c949295 | PID, PPID, and process hierarchy | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-749e3ea435c2 | Process hierarchy | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-11b09d9c4b0c | Process hierarchy | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-39c8653902c6 | Linux process states | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-92c70cbe1ca8 | Linux process states | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-753ec0da56ff | Essential commands | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-6e4f2f734899 | Essential commands | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-feceb7e59297 | Essential commands | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-f32719260376 | Sort processes by CPU or memory | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-cb2b32e9de88 | Sort processes by CPU or memory | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-a088b862d0c1 | top — real-time process monitoring | Fix | Fail | Stored output differs for top; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-138ed6b1e9f9 | Interactive top shortcuts | Keep | Pass | Repeated title. Review alongside other versions before merging |
| processes | l_4_guide-cfe6a020b922 | Interactive top shortcuts | Fix | Fail | Stored output differs for top -b -n 1; Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-be534e77eb43 | htop — interactive process monitoring | Fix | Fail | Stored output differs for sudo apt update; Stored output differs for sudo apt install htop; Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-9b4f4002fc8f | htop — interactive process monitoring | Fix | Fail | Stored output differs for htop; Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-fixture-93ea5a3a15ac | kill examples | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-fixture-5c2213eb1e3a | kill examples | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-fixture-63461201a5b4 | kill examples | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-fixture-2949f053ef83 | kill examples | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-fixture-f54a51f63641 | kill examples | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-fixture-18030f2e0dfe | kill examples | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-b21f6e9a980a | kill examples | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-985e4a82da00 | Foreground process | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-ed9464808e92 | Start a background job | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-2f3f7dcdc273 | Start a background job | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-44414c602f04 | Suspend a foreground job | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-33676fbcd417 | disown | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-fixture-df0b53d4b440 | Change the priority of a running process | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-05d1ae66553c | start vs enable | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-504b15ab4483 | start vs enable | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-eedc33abadc0 | start vs enable | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-62ba9ee8e608 | Understanding service status | Fix | Fail | Stored output differs for systemctl status nginx; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-43362a01b6a3 | Step 2 — Create the application directory | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-a4dfbcbb326f | Step 4 — Create the systemd unit | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-f7177e1dd47f | Step 5 — Load and start | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-7b4247436ec4 | Step 5 — Load and start | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-5509620cb3bc | Step 5 — Load and start | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-9b1aab80daf7 | Step 7 — Test graceful shutdown | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-46c39d41f0bc | Step 9 — Cleanup | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-524af229ce62 | Edit a service safely | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-1a7242968133 | Scenario 1 — Application consumes 100% CPU | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-a74edabaac82 | Scenario 2 — Process is killed by the OOM killer | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-947bf41240ad | Scenario 3 — systemd service repeatedly restarts | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-7a42fa3bfc66 | Scenario 4 — Service is running but inaccessible | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-891dc8640f12 | Scenario 4 — Service is running but inaccessible | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-262ce74908ce | Scenario 4 — Service is running but inaccessible | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | l_4_guide-21b91b69066a | Scenario 5 — Process remains in D state | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | ptask_4_1 | Task 1: Process Investigation | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | ptask_4_2 | Task 2: Background Process Management | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | ptask_4_3 | Task 3: Process Priority Management | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | ptask_4_4 | Task 4: Process Monitoring Script | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | asgn_4_1 | Assignment 4.1 – Process Monitoring | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | asgn_4_2 | Assignment 4.2 – Process Control | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | asgn_4_3 | Assignment 4.3 – Process Troubleshooting | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | audit-processes-background-pid | Track a background PID after disown | Keep | Pass | Reference solution checks passed |
| processes | audit-processes-stop-and-resume | Stop and resume a disposable process | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | guided-processes-parent-column | Read a worker’s PID and parent | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | guided-processes-top-sample | Sample live CPU use without an interactive screen | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | independent-processes-foreground-roundtrip | Resume a suspended job in the background | Keep | Pass | Reference solution checks passed |
| processes | work-processes-batch-weight | Reduce a batch worker’s CPU priority | Keep | Pass | Reference solution checks passed |
| processes | work-processes-detach-report | Keep a background report running | Keep | Pass | Reference solution checks passed |
| processes | work-processes-runaway-worker | Stop a runaway worker gracefully | Keep | Pass | Reference solution checks passed |
| processes | work-processes-unresponsive-worker | Recover from a worker that ignores TERM | Keep | Pass | Reference solution checks passed |
| processes | checkpoint-processes | Checkpoint · Handle process pressure | Keep | Pass | Reference solution checks passed |
| processes | topic-processes-pid-tree-guided | Show the running worker’s PID, PPID and state. | Keep | Pass | Reference solution checks passed |
| processes | topic-processes-pid-tree-independent | Identify the known unreaped process in state Z. | Keep | Pass | Reference solution checks passed |
| processes | topic-processes-pid-tree-troubleshooting | Find the zombie’s parent without signalling the child. | Keep | Pass | Reference solution checks passed |
| processes | topic-processes-proc-htop-guided | Read the Python process’s status file. | Keep | Pass | Reference solution checks passed |
| processes | topic-processes-proc-htop-independent | Inspect a snapshot of running processes with htop. | Keep | Pass | Reference solution checks passed |
| processes | topic-processes-proc-htop-troubleshooting | Recover the live command name after trying a stale PID. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | topic-processes-pids-signals-guided | List the PID and command line for Python using an exact name match. | Keep | Pass | Reference solution checks passed |
| processes | topic-processes-pids-signals-independent | Terminate only the lab sleep process by exact name. | Keep | Pass | Reference solution checks passed |
| processes | topic-processes-pids-signals-troubleshooting | Find the intended backup by an argument in its full command line. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | topic-processes-detach-guided | Start a background worker with SIGHUP ignored. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | topic-processes-detach-independent | Disown the background job without stopping its process. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | topic-processes-detach-troubleshooting | Start the staged worker detached and verify nohup.out exists. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | topic-processes-runaway-guided | Identify the CPU-heavy Python job with a ranked process snapshot. | Keep | Pass | Reference solution checks passed |
| processes | topic-processes-runaway-independent | Lower the Python worker’s CPU priority without stopping it. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | topic-processes-runaway-troubleshooting | Confirm and gracefully stop the actual runaway job. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| processes | bridge-processes-recap-pids | Document a worker while reducing its CPU priority | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| scheduling | l_13_2-fbdba54f0e63 | At/batch jobs | Keep | Pass | Reference solution checks passed |
| scheduling | l_13_4-3573c6fe504a | Checking cron logs | Fix | Fail | Stored output differs for journalctl -u cron.service -n 50 --no-pager; Keep route and progress. Candidate for secondary reading or practice after comparison |
| scheduling | c1-crontab-editor | Schedule a health check with crontab | Keep | Pass | Reference solution checks passed |
| scheduling | ptask_13_1 | Task 1: Cron Scheduling | Keep | Pass | Reference solution checks passed |
| scheduling | ptask_13_2 | Task 2: One-Time Scheduling | Keep | Pass | Reference solution checks passed |
| scheduling | ptask_13_3 | Task 3: Automated Maintenance | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| scheduling | ptask_13_4 | Task 4: Cron Troubleshooting | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| scheduling | asgn_13_1 | Assignment 13.1 – Cron Scheduling | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| scheduling | asgn_13_2 | Assignment 13.2 – At & Batch Scheduling | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| scheduling | asgn_13_3 | Assignment 13.3 – Cron Troubleshooting | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| scripting | l_16_1-67f4cfc4142d | Bash scripting | Keep | Pass | Reference solution checks passed |
| scripting | l_16_3-8af25666c171 | Automation scripts | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| scripting | ptask_16_1 | Task 1: Bash Programming | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| scripting | ptask_16_2 | Task 2: Linux Automation Scripts | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| scripting | ptask_16_3 | Task 3: Advanced Bash Automation | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| scripting | ptask_16_4 | Task 4: Linux Administration Toolkit | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| scripting | asgn_16_1 | Assignment 16.1 – Bash Fundamentals | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| scripting | asgn_16_2 | Assignment 16.2 – Linux Automation Scripts | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| scripting | asgn_16_3 | Assignment 16.3 – Advanced Bash Scripting | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| security | guided-selinux | Read SELinux enforcement mode | Keep | Pass | Reference solution checks passed |
| security | ptask_11_3 | Task 3: Intrusion Protection | Keep | Manual | Manual checklist. Needs a disposable lab environment |
| security | ptask_11_4 | Task 4: Security Audit Script | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| security | asgn_11_3 | Assignment 11.3 – Advanced Security (Fail2ban & MAC) | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | learn-services-1 | Find the service manager | Keep | Pass | Reference solution checks passed |
| services | learn-services-2 | Check the SSH daemon | Keep | Pass | Reference solution checks passed |
| services | learn-services-3 | Stop and verify nginx | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | learn-services-4 | Reload nginx after a config check | Keep | Pass | Reference solution checks passed |
| services | learn-services-5 | Start and restart a stopped service | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | learn-services-6 | Enable nginx without starting it | Keep | Pass | Reference solution checks passed |
| services | learn-services-7 | Mask and recover a service | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | learn-services-8 | Find a recent nginx startup error | Keep | Pass | Reference solution checks passed |
| services | learn-services-9 | Compare current and previous boots | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | learn-services-10 | Create and load a Python service | Keep | Pass | Reference solution checks passed |
| services | learn-services-11 | Inspect the definition before starting | Fix | Fail | Stored output differs for systemctl cat myapp; Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | learn-services-12 | Restore an unavailable web service | Keep | Pass | Reference solution checks passed |
| services | l_8_guide-8f6dea7fe831 | How systemd works internally | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-7f4d89f8ace5 | Start a service | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-85bea6219617 | Start a service | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-7e5dbf115f0c | Stop a service | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-a788c3cbc125 | Restart a service | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-deb7334407f8 | Reload a service | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-a6979db946b9 | Enable a service | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-9d1fd5d312f1 | Disable a service | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-73ae76b38314 | Enable and start together | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-eb3aed83e1ec | Enable and start together | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-4f2918ef88d9 | Common service states | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-d71ce0808972 | Listing services | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-390df6165179 | Listing services | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-3cc7714976e9 | Listing services | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-482b440ad0ef | Listing services | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-58f90efc3da9 | View service logs | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-26d987f7fcb7 | View service logs | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-02ea0750fd35 | View service logs | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-bc73d14fb6ef | View logs for the current boot | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-249e43c1818b | View logs for the current boot | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-eb51c08620cd | Filter by time | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-927b949704f9 | Filter by time | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-8ef5bde94143 | Filter by priority | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-35805e359cd4 | Journal storage | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-0f9e09b1e853 | Step 1 — Install Python | Fix | Fail | Stored output differs for sudo apt update; Stored output differs for sudo apt install -y python3; Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-293b040ff657 | Step 2 — Create a dedicated service account | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-92315f8be0d5 | Step 3 — Create the application directory | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-a2d64524cbc7 | Step 7 — Reload systemd | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-e14eaa69e492 | Step 9 — Test the health endpoint | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-d69dfbedcb67 | Step 10 — Inspect logs | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-60cb316ebe0b | Step 10 — Inspect logs | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-b30f0fb95752 | Step 12 — Test restart recovery | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-f378d312f299 | Editing existing services safely | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-af9def2062f5 | Scenario 1 — Service fails immediately | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-fixture-072554d0b9fe | Scenario 2 — status=203/EXEC | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-51fb59b01d51 | Scenario 4 — Service starts manually but not at boot | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-e4be6749896a | Scenario 5 — Port already in use | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-1eb4f4faeda6 | Scenario 6 — Service is active but API returns errors | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | l_8_guide-367e84c20f45 | Scenario 7 — Service killed due to memory limits | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | ptask_8_1 | Task 1: Nginx Service Administration | Fix | Fail | Stored output differs for sudo apt install nginx; Stored output differs for systemctl status nginx; Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | ptask_8_2 | Task 2: Deploy a Custom Service | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | ptask_8_3 | Task 3: Service Dependency Management | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | ptask_8_4 | Task 4: Service Failure Simulation | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | asgn_8_1 | Assignment 8.1 – Service Administration | Fix | Fail | Stored output differs for sudo apt install nginx; Stored output differs for systemctl status nginx; Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | asgn_8_2 | Assignment 8.2 – Custom Systemd Service | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | asgn_8_3 | Assignment 8.3 – Service Troubleshooting | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | audit-services-boot-target | Inspect boot defaults and the timer queue | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | guided-services-manager-pid | Confirm which process manages units | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | independent-services-safe-reload | Apply a verified nginx reload | Keep | Pass | Reference solution checks passed |
| services | work-services-enable-web | Make nginx start now and on boot | Keep | Pass | Reference solution checks passed |
| services | work-services-app-unit | Load a supervised application unit | Keep | Pass | Reference solution checks passed |
| services | work-services-port-in-use | Restore nginx after a port conflict | Keep | Pass | Reference solution checks passed |
| services | work-services-on-call-journal | Triage a failed service in three commands | Keep | Pass | Reference solution checks passed |
| services | work-services-least-privilege-app | Prepare an application under a noninteractive identity | Keep | Pass | Reference solution checks passed |
| services | checkpoint-services | Checkpoint · Recover and hand off nginx | Keep | Pass | Reference solution checks passed |
| services | capstone-web-server | Stand up a web server end to end | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | topic-services-unit-targets-guided | List loaded targets and identify multi-user.target. | Keep | Pass | Reference solution checks passed |
| services | topic-services-unit-targets-independent | Read the configured default target. | Keep | Pass | Reference solution checks passed |
| services | topic-services-unit-targets-troubleshooting | List failed services only and identify the failed unit. | Keep | Pass | Reference solution checks passed |
| services | topic-services-restart-policy-guided | Set the application restart policy to on-failure and inspect the loaded value. | Keep | Pass | Reference solution checks passed |
| services | topic-services-restart-policy-independent | Disable automatic restarts for the demonstration unit. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | topic-services-restart-policy-troubleshooting | Fix the intended policy without editing the packaged unit. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | topic-services-dependencies-guided | Declare that the application starts after the network-online target. | Keep | Pass | Reference solution checks passed |
| services | topic-services-dependencies-independent | Pull in the network-online target as a weak dependency. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | topic-services-dependencies-troubleshooting | Add a required local unit without confusing it with an ordering rule. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | topic-services-edit-unit-guided | Open the unit drop-in and set NoNewPrivileges to yes. | Keep | Pass | Reference solution checks passed |
| services | topic-services-edit-unit-independent | Apply filesystem hardening through a drop-in. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| services | topic-services-edit-unit-troubleshooting | Verify the exact drop-in path after writing the hardening change. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| ssh | l_11_1-d85b39adcb6b | SSH configuration | Keep | Pass | Reference solution checks passed |
| ssh | ptask_11_1 | Task 1: SSH Server Hardening | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| ssh | asgn_11_1 | Assignment 11.1 – SSH Security | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| swap | c1-swap-usage | Inspect memory and swap usage | Keep | Pass | Reference solution checks passed |
| users | c1-lab-users | Lab 1 · Create and inspect users | Keep | Pass | Reference solution checks passed |
| users | c1-lab-passwords | Lab 3 · Password and account policies | Keep | Pass | Reference solution checks passed |
| users | l_1_guide-fixture-dea7f1b88d71 | Understanding UID and GID | Keep | Pass | Reference solution checks passed |
| users | l_1_guide-000673c1a926 | The useradd command | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-b589aec0dfc9 | The useradd command | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-6ea95d6edcca | The useradd command | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-d8bfafedf22f | The useradd command | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-a94d6d28f1da | The useradd command | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-20ede1d1316a | The useradd command | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-1af066b05209 | The useradd command | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-c6434e6f5b57 | Creating a user with a custom UID | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-a6662aae871c | Creating a user with a custom UID | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-9c4938724580 | Creating a user with a custom home directory | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-80242d7252f6 | Creating a user with a custom home directory | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-81203ffbe342 | Creating a user without an interactive shell | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-783b525351f9 | Modify an existing user | Keep | Pass | Repeated title. Review alongside other versions before merging |
| users | l_1_guide-fixture-43b3cf0bdf0c | Modify an existing user | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-2c0c18c7dc0e | Modify an existing user | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-bf046cfad616 | Modify an existing user | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-77bc30b4711d | Lock a user account | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-0ecf13bc5dc1 | Lock a user account | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-4029a9df5e91 | Lock a user account | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-03fc83a6be0e | Lock a user account | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-c55ebc9a8352 | Lock a user account | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-924736e38925 | Lock a user account | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-9fb76a9bcc7f | Delete a user | Keep | Pass | Repeated title. Review alongside other versions before merging |
| users | l_1_guide-fixture-069731373d41 | Delete a user | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-37ec57b89fe8 | Shared team directory | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-9d723d0c2897 | Shared team directory | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-6108fb3d44ce | Shared team directory | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-c5bac94b4cb4 | /etc/passwd explained | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-b69b276577e1 | /etc/passwd explained | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-1cca74282704 | /etc/passwd explained | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-24ad06af0fa7 | Set or change passwords | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-49b7c03abc17 | Set or change passwords | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-6a101dab7770 | Set or change passwords | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-e5b68d344f28 | Force a password change at next login | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-f35ea5f14871 | Force a password change at next login | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-bdbfa7d03b03 | Configure password aging | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-bad44912c99e | Configure password aging | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-c0f709dd29b3 | Password quality with pampwquality | Fix | Fail | Stored output differs for sudo apt update; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-ec40ddb6fa1d | What is sudo? | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-95fd2bb38dcb | Give a user sudo access | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-97ebd2c2c8fc | Give a user sudo access | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-bc796137eb8e | Grant limited sudo privileges | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-03aa990880a2 | Configure SSH key authentication | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-2b6c4f113bad | Configure SSH key authentication | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-00f5271102e1 | Why applications should not run as root | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-820a39e0bf8a | Why applications should not run as root | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-2d61130c964e | Why applications should not run as root | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-1d797f86c4da | Why applications should not run as root | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-fixture-febe08e3c445 | Scenario 1: Permission denied (publickey) | Keep | Pass | Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-725f17da7a86 | Scenario 1: Permission denied (publickey) | Fix | Fail | Stored output differs for sudo journalctl -u ssh -u sshd --since "30 minutes ago"; Repeated title. Review alongside other versions before merging; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | l_1_guide-1487360391dc | Scenario 6: User deleted but files remain | Fix | Fail | Stored output differs for sudo find /srv -xdev -uid 1500 -print; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | ptask_1_1 | Task 1: Company Employee Account Setup | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | ptask_1_2 | Task 2: Employee Access Control | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | ptask_1_3 | Task 3: Employee Offboarding | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | ptask_1_4 | Task 4: User Management Automation | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | asgn_1_1 | Assignment 1.1 – Company User Management | Fix | Fail | Stored output differs for getent group; Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | asgn_1_2 | Assignment 1.2 – User Security Management | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | asgn_1_3 | Assignment 1.3 – Troubleshooting | Keep | Manual | Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | audit-users-home-skeleton | Create a service account with a custom home | Keep | Pass | Reference solution checks passed |
| users | audit-users-logins-and-policy | Observe sessions and validate sudoers | Keep | Pass | Reference solution checks passed |
| users | guided-users-lookup-account | Inspect a local account record | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | guided-users-single-command-as | Run one command as Priya | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | independent-users-rename-account-home | Reconcile a corrected login name | Keep | Pass | Reference solution checks passed |
| users | independent-users-expire-interactive-login | Set a separation date for a temporary login | Keep | Pass | Reference solution checks passed |
| users | work-users-onboard-priya | Onboard Priya to the platform team | Keep | Pass | Reference solution checks passed |
| users | work-users-aging-policy | Apply password aging to an account | Keep | Pass | Reference solution checks passed |
| users | work-users-restore-login | Unlock a valid login | Keep | Pass | Reference solution checks passed |
| users | work-users-offboard-priya | Archive and remove a departing employee | Keep | Pass | Reference solution checks passed |
| users | checkpoint-users | Checkpoint · Prepare access for a service and its owner | Keep | Pass | Reference solution checks passed |
| users | topic-users-account-files-guided | Look up the home and login shell for Mei. | Keep | Pass | Reference solution checks passed |
| users | topic-users-account-files-independent | Read the permissions on the protected shadow database. | Keep | Pass | Reference solution checks passed |
| users | topic-users-account-files-troubleshooting | Find the owning identity and numeric GID for the dev group. | Keep | Pass | Reference solution checks passed |
| users | topic-users-sudoers-guided | Validate the main sudoers file. | Keep | Pass | Reference solution checks passed |
| users | topic-users-sudoers-independent | Confirm the root account retains its numeric UID. | Keep | Pass | Reference solution checks passed |
| users | topic-users-sudoers-troubleshooting | Repair and validate the drop-in for the simulated operator. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | topic-users-aging-guided | Set Mei’s password maximum age to 90 days. | Keep | Pass | Reference solution checks passed |
| users | topic-users-aging-independent | Give Mei seven days of advance warning. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | topic-users-aging-troubleshooting | Correct the policy to 60 days with 14 days of warning. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | topic-users-service-accounts-guided | Create a service user with a noninteractive shell. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | topic-users-service-accounts-independent | Create the metrics user with /opt/metrics as its declared home. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | topic-users-service-accounts-troubleshooting | Remove interactive shell access from the existing app account. | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | bridge-users-effective-mei | Run a single verification as Mei | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| users | bridge-users-recap-account | Hand off an archived account snapshot | Keep | Pass | Keep route and progress. Candidate for secondary reading or practice after comparison |
| text | practice-text-log-tally | Count error messages in an app log | Fix | Example verified | Missing or invalid lesson step link; Static lab uses manual completion, with no automatic final-state grading; Keep route and progress. Candidate for secondary reading or practice after comparison |
| troubleshooting | practice-troubleshoot-resource-check | Record a slow-host baseline | Fix | Manual | Missing or invalid lesson step link; Manual lab has no runnable reference solution or automatic grader; Keep route and progress. Candidate for secondary reading or practice after comparison |
| webserver | practice-webserver-smoke | Smoke-test a web listener | Fix | Manual | Missing or invalid lesson step link; Manual lab has no runnable reference solution or automatic grader; Keep route and progress. Candidate for secondary reading or practice after comparison |
| containers | practice-containers-run-inspect | Compare image and container metadata | Fix | Manual | Missing or invalid lesson step link; Manual lab has no runnable reference solution or automatic grader; Keep route and progress. Candidate for secondary reading or practice after comparison |
| automation | practice-automation-idempotence | Write a repeatable directory bootstrap | Fix | Manual | Missing or invalid lesson step link; Manual lab has no runnable reference solution or automatic grader; Keep route and progress. Candidate for secondary reading or practice after comparison |

## Project dispositions

| Project ID | Title | Disposition | Reason or proposed destination |
| --- | --- | --- | --- |
| linux-ssh-hardening | Harden a test SSH server | Fix | Retain scope and ID. Add or verify ticket context, prerequisites, rollback, acceptance evidence, time and a 100% rubric. |
| linux-scheduled-backups | Schedule backups and prove a restore | Fix | Retain scope and ID. Add or verify ticket context, prerequisites, rollback, acceptance evidence, time and a 100% rubric. |
| linux-log-rotation | Rotate logs without losing the trail | Fix | Retain scope and ID. Add or verify ticket context, prerequisites, rollback, acceptance evidence, time and a 100% rubric. |
| linux-disk-incident | Triage a disk-full incident | Fix | Retain scope and ID. Add or verify ticket context, prerequisites, rollback, acceptance evidence, time and a 100% rubric. |
| linux-onboarding | Automate user and group onboarding | Fix | Retain scope and ID. Add or verify ticket context, prerequisites, rollback, acceptance evidence, time and a 100% rubric. |
| linux-service-runbook | Build a service troubleshooting runbook | Fix | Retain scope and ID. Add or verify ticket context, prerequisites, rollback, acceptance evidence, time and a 100% rubric. |
| mp_1 | Mini Project 1: Company Linux Server Setup | Merge | Overlapping scope. Preserve distinct tasks and map old route and progress to capstone-onboard-server |
| mp_2 | Mini Project 2: Automated User Provisioning System | Merge | Overlapping scope. Preserve distinct tasks and map old route and progress to linux-onboarding |
| mp_3 | Mini Project 3: Linux Server Monitoring System | Merge | Overlapping scope. Preserve distinct tasks and map old route and progress to performance-investigation |
| mp_4 | Mini Project 4: Web Application Deployment & Service Management | Merge | Overlapping scope. Preserve distinct tasks and map old route and progress to capstone-web-server |
| mp_5 | Mini Project 5: Automated Backup & Disaster Recovery System | Merge | Overlapping scope. Preserve distinct tasks and map old route and progress to linux-scheduled-backups |
| mp_6 | Mini Project 6: Linux Security Hardening | Merge | Overlapping scope. Preserve distinct tasks and map old route and progress to linux-ssh-hardening |
| mp_7 | Mini Project 7: Production Incident Troubleshooting Lab | Merge | Overlapping scope. Preserve distinct tasks and map old route and progress to capstone-incident-drill |
| mp_8 | Mini Project 8: Linux Administration Automation Toolkit | Merge | Overlapping scope. Preserve distinct tasks and map old route and progress to scheduled-script |
| proj_1 | Project 1: Linux Server Setup | Merge | Overlapping scope. Preserve distinct tasks and map old route and progress to capstone-onboard-server |
| proj_2 | Project 2: Server Monitoring | Merge | Overlapping scope. Preserve distinct tasks and map old route and progress to performance-investigation |
| proj_3 | Project 3: Backup & Recovery | Merge | Overlapping scope. Preserve distinct tasks and map old route and progress to linux-scheduled-backups |
| proj_4 | Project 4: Production Troubleshooting | Merge | Overlapping scope. Preserve distinct tasks and map old route and progress to capstone-incident-drill |
| capstone-onboard-server | Onboard a new Linux server | Fix | Retain scope and ID. Add or verify ticket context, prerequisites, rollback, acceptance evidence, time and a 100% rubric. |
| capstone-web-server | Stand up a web server end to end | Fix | Retain scope and ID. Add or verify ticket context, prerequisites, rollback, acceptance evidence, time and a 100% rubric. |
| capstone-data-disk | Add and manage a data disk | Fix | Retain scope and ID. Add or verify ticket context, prerequisites, rollback, acceptance evidence, time and a 100% rubric. |
| capstone-incident-drill | Production incident drill | Fix | Retain as a legacy composite exercise. Extract distinct evidence into the proposed incident projects after migration is verified. |
| capstone-team-access | Team workspace and access control | Merge | Overlapping scope. Preserve distinct tasks and map old route and progress to linux-onboarding |

Proposed 16 projects, using simulated tickets and preserving distinct evidence and rollout requirements.

1. New server onboarding — `capstone-onboard-server`
2. Users, groups and sudo access — `linux-onboarding`
3. SSH hardening with recovery access — `linux-ssh-hardening`
4. Disk and LVM expansion — `capstone-data-disk`
5. Disk-full incident — `linux-disk-incident`
6. Service failure and logs — `linux-service-runbook`
7. Performance investigation — `performance-investigation`
8. Patching and rollback — `patch-rollout`
9. Backup with tested restore — `linux-scheduled-backups`
10. Log rotation and retention — `linux-log-rotation`
11. Firewall change with rollback — `firewall-change`
12. Reverse proxy and TLS — `capstone-web-server`
13. Scheduled automation script — `scheduled-script`
14. Network connectivity incident — `network-connectivity`
15. Containerized application — `container-deployment`
16. Ansible configuration — `ansible-configuration`

The existing `capstone-incident-drill` is useful source material for the disk-full, service-failure and network incidents. Preserve its route and progress as a legacy entry until its three milestone mappings are proven. Project aliases, if approved, must preserve milestone-specific completion and avoid marking an entire replacement project done from unrelated legacy checks. No lab or project deletion is proposed.

## Resume

Phase 2 begins at **Section 1 · Linux Basics · Step 1 · Linux at a glance**, after approval. Reconcile generator targets first, then fix the listed Basic lab and validate its initial and solved states. Review the proposed project merges before writing migration rules.

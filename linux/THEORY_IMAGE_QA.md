# Linux Theory image QA

1370 routes from the live course configuration. MISSING indicates that no map module exists. Other routes need browser and content review.

## Sections 1–32 summary

Mapped means a route has a diagram entry. The fresh Playwright run covered four sections. Content QA has no completed section sign-off.

| # | Section | Pages | Mapped | Missing | Fresh Playwright checks with findings / total |
|---:|---|---:|---:|---:|---:|
| 1 | Linux Basics | 48 | 48 | 0 | 102 / 240 |
| 2 | Linux Commands | 23 | 23 | 0 | — |
| 3 | File and Directory Management | 64 | 64 | 0 | — |
| 4 | User Management | 72 | 72 | 0 | — |
| 5 | Group Management | 39 | 39 | 0 | — |
| 6 | File Permissions | 58 | 58 | 0 | — |
| 7 | Process Management | 82 | 0 | 82 | — |
| 8 | Service Management | 74 | 0 | 74 | — |
| 9 | Package Management | 91 | 0 | 91 | — |
| 10 | Disk Management | 61 | 0 | 61 | — |
| 11 | File System Management | 49 | 0 | 49 | — |
| 12 | LVM Management | 26 | 26 | 0 | — |
| 13 | Networking | 109 | 0 | 109 | — |
| 14 | SSH and Remote Access | 54 | 0 | 54 | — |
| 15 | Shell Scripting | 36 | 36 | 0 | — |
| 16 | Job Scheduling | 25 | 25 | 0 | — |
| 17 | Log Management | 25 | 25 | 0 | — |
| 18 | System Monitoring | 28 | 28 | 0 | — |
| 19 | Security Management | 29 | 29 | 0 | — |
| 20 | Firewall Management | 26 | 26 | 0 | — |
| 21 | Boot Management | 28 | 28 | 0 | 70 / 140 |
| 22 | Kernel Management | 28 | 28 | 0 | — |
| 23 | Storage and Swap | 30 | 30 | 0 | 76 / 150 |
| 24 | Backup and Restore | 28 | 28 | 0 | — |
| 25 | Text Processing | 31 | 31 | 0 | — |
| 26 | Environment Variables | 29 | 29 | 0 | — |
| 27 | Linux Troubleshooting | 33 | 33 | 0 | — |
| 28 | Web Server Management | 28 | 28 | 0 | — |
| 29 | Linux Namespaces | 26 | 26 | 0 | — |
| 30 | Control Groups (cgroups) | 24 | 24 | 0 | — |
| 31 | Containers | 35 | 35 | 0 | 80 / 175 |
| 32 | Linux Automation | 31 | 31 | 0 | — |
| | **Total** | **1370** | **850** | **520** | **328 / 705** |

Addressed three reported arrow defects in Boot, Storage and Swap, and Containers. The fresh scan still has findings and the manual review is pending. A dash means the section was outside that scan.

## Linux Basics

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `basics/guide/foundations/subtopic-1/overview` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/subtopic-1/s1-scene-1` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/subtopic-1/s1-scene-2` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/subtopic-1/s1-scene-3` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/subtopic-1/review` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/subtopic-2/overview` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/subtopic-2/s2-scene-1` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/subtopic-2/s2-scene-2` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/subtopic-2/s2-scene-3` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/subtopic-2/review` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/subtopic-3/overview` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/subtopic-3/s3-scene-1` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/subtopic-3/s3-scene-2` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/subtopic-3/s3-scene-3` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/subtopic-3/review` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/subtopic-4/overview` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/subtopic-4/s4-scene-1` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/subtopic-4/s4-scene-2` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/subtopic-4/s4-scene-3` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/subtopic-4/review` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/subtopic-6/overview` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/subtopic-6/s6-scene-1` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/subtopic-6/s6-scene-2` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/subtopic-6/s6-scene-3` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/subtopic-6/review` | FIX · review pending | Geometry scan had no findings | Manual content and remaining layout review pending |
| `basics/guide/foundations/why-linux/part-1` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/why-linux/part-2` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/why-linux/part-3` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/why-linux/part-4` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/why-linux/part-5` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/why-linux/part-6` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/why-linux/part-7` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/why-linux/part-8` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/why-linux/part-9` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/why-linux/part-10` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/why-linux/part-11` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/why-linux/part-12` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/why-linux/part-13` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/why-linux/part-14` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/guide/foundations/why-linux/part-15` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/overview` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/the-kernel` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/the-shell` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/system-calls` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/distributions` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/everything-is-a-file` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/users-privileges` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |
| `basics/recap` | FIX · review pending | Labels below 11px | Manual content and remaining layout review pending |

## Linux Commands

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `commands/guide/foundations/subtopic-5/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `commands/guide/foundations/subtopic-5/s5-scene-1` | FIX · review pending | Meaning and layout require review | Pending |
| `commands/guide/foundations/subtopic-5/s5-scene-2` | FIX · review pending | Meaning and layout require review | Pending |
| `commands/guide/foundations/subtopic-5/s5-scene-3` | FIX · review pending | Meaning and layout require review | Pending |
| `commands/guide/foundations/subtopic-5/review` | FIX · review pending | Meaning and layout require review | Pending |
| `commands/guide/m02/p2/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `commands/guide/m02/p4/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `commands/guide/m02/p8/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `commands/guide/m02/p8/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `commands/guide/m02/p8/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `commands/guide/m02/p8/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `commands/guide/m02/p16/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `commands/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `commands/pwd-ls` | FIX · review pending | Meaning and layout require review | Pending |
| `commands/cd-paths` | FIX · review pending | Meaning and layout require review | Pending |
| `commands/cat-echo` | FIX · review pending | Meaning and layout require review | Pending |
| `commands/pipes-redirection` | FIX · review pending | Meaning and layout require review | Pending |
| `commands/wildcards-quoting` | FIX · review pending | Meaning and layout require review | Pending |
| `commands/viewing-files` | FIX · review pending | Meaning and layout require review | Pending |
| `commands/man-help` | FIX · review pending | Meaning and layout require review | Pending |
| `commands/history-exit-codes` | FIX · review pending | Meaning and layout require review | Pending |
| `commands/chaining-shortcuts` | FIX · review pending | Meaning and layout require review | Pending |
| `commands/recap` | FIX · review pending | Meaning and layout require review | Pending |

## File and Directory Management

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `files/guide/m02/overview/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p1/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p1/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p2/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p3/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p3/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p3/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p3/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p4/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p5/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p5/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p5/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p5/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p6/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p6/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p7/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p7/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p7/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p7/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p7/s5` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p8/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p8/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p8/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p8/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p9/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p9/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p9/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p9/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p9/s5` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p10/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p10/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p10/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p10/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p10/s5` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p11/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p11/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p11/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p12/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p13/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p13/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p13/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p13/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p13/s5` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p14/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p14/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p14/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p14/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p14/s5` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p14/s6` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p15/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p16/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `files/guide/m02/p17/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `files/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `files/mkdir` | FIX · review pending | Meaning and layout require review | Pending |
| `files/touch` | FIX · review pending | Meaning and layout require review | Pending |
| `files/inspect-ls-stat-file` | FIX · review pending | Meaning and layout require review | Pending |
| `files/editing-nano-vim` | FIX · review pending | Meaning and layout require review | Pending |
| `files/cp` | FIX · review pending | Meaning and layout require review | Pending |
| `files/mv` | FIX · review pending | Meaning and layout require review | Pending |
| `files/links-ln-ln-s` | FIX · review pending | Meaning and layout require review | Pending |
| `files/rm` | FIX · review pending | Meaning and layout require review | Pending |
| `files/find` | FIX · review pending | Meaning and layout require review | Pending |
| `files/archive-tar-gzip` | FIX · review pending | Meaning and layout require review | Pending |
| `files/recap` | FIX · review pending | Meaning and layout require review | Pending |

## User Management

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `users/guide/m01/overview/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p1/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p1/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p1/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p1/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p1/s5` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p2/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p2/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p2/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p2/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p2/s5` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p3/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p3/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p3/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p4/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p4/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p4/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p4/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p4/s5` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p4/s6` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p5/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p5/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p5/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p5/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p5/s5` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p6/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p6/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p6/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p6/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p7/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p7/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p7/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p8/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p8/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p8/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p8/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p8/s5` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p8/s6` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p9/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p9/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p9/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p9/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p10/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p10/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p11/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p11/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p11/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p11/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p11/s5` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p11/s6` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p12/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p12/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p12/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p12/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p12/s5` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p12/s6` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p12/s7` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p13/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p14/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p15/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `users/guide/m01/p16/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `users/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `users/account-files` | FIX · review pending | Meaning and layout require review | Pending |
| `users/useradd-passwd` | FIX · review pending | Meaning and layout require review | Pending |
| `users/su-sudo-u` | FIX · review pending | Meaning and layout require review | Pending |
| `users/sudo-sudoers` | FIX · review pending | Meaning and layout require review | Pending |
| `users/usermod` | FIX · review pending | Meaning and layout require review | Pending |
| `users/locking-accounts` | FIX · review pending | Meaning and layout require review | Pending |
| `users/password-aging-chage` | FIX · review pending | Meaning and layout require review | Pending |
| `users/userdel` | FIX · review pending | Meaning and layout require review | Pending |
| `users/service-accounts-nologin` | FIX · review pending | Meaning and layout require review | Pending |
| `users/recap` | FIX · review pending | Meaning and layout require review | Pending |

## Group Management

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `groups/guide/m01/p1/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/guide/m01/p1/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/guide/m01/p1/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/guide/m01/p1/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/guide/m01/p1/s5` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/guide/m01/p4/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/guide/m01/p4/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/guide/m01/p4/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/guide/m01/p4/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/guide/m01/p4/s5` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/guide/m01/p4/s6` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/guide/m01/p5/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/guide/m01/p5/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/guide/m01/p5/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/guide/m01/p5/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/guide/m01/p5/s5` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/guide/m01/p11/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/guide/m01/p11/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/guide/m01/p11/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/guide/m01/p11/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/guide/m01/p11/s5` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/guide/m01/p11/s6` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/guide/m01/p12/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/guide/m01/p12/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/guide/m01/p12/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/guide/m01/p12/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/guide/m01/p12/s5` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/guide/m01/p12/s6` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/guide/m01/p12/s7` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/guide/m01/p15/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/group-files-id-groups` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/groupadd` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/usermod-ag` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/gpasswd-newgrp` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/groupmod` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/shared-directories` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/groupdel` | FIX · review pending | Meaning and layout require review | Pending |
| `groups/recap` | FIX · review pending | Meaning and layout require review | Pending |

## File Permissions

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `permissions/guide/m03/overview/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p1/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p1/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p1/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p2/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p2/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p3/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p3/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p3/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p3/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p4/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p4/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p4/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p5/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p6/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p6/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p6/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p6/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p7/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p7/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p7/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p7/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p7/s5` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p7/s6` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p8/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p8/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p8/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p8/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p9/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p10/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p10/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p10/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p10/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p10/s5` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p11/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p11/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p11/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p11/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p11/s5` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p12/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p12/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p12/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p12/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p12/s5` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p12/s6` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p13/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p14/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/guide/m03/p15/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/how-linux-checks-access` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/permission-denied` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/chmod` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/executable-scripts` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/chown-chgrp` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/umask` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/special-bits-suid-sgid-sticky` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/acls-setfacl-getfacl` | FIX · review pending | Meaning and layout require review | Pending |
| `permissions/recap` | FIX · review pending | Meaning and layout require review | Pending |

## Process Management

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `processes/guide/m04/overview/s1` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p1/s1` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p1/s2` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p2/s1` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p2/s2` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p3/s1` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p3/s2` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p3/s3` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p4/s1` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p4/s2` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p4/s3` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p4/s4` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p5/s1` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p5/s2` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p6/s1` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p7/s1` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p7/s2` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p7/s3` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p7/s4` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p7/s5` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p7/s6` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p8/s1` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p8/s2` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p8/s3` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p8/s4` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p9/s1` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p9/s2` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p9/s3` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p10/s1` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p10/s2` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p10/s3` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p10/s4` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p10/s5` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p10/s6` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p11/s1` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p11/s2` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p12/s1` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p12/s2` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p12/s3` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p12/s4` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p12/s5` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p13/s1` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p13/s2` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p13/s3` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p13/s4` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p13/s5` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p13/s6` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p13/s7` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p13/s8` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p13/s9` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p14/s1` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p14/s2` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p14/s3` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p15/s1` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p15/s2` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p15/s3` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p15/s4` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p15/s5` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p15/s6` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p16/s1` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p16/s2` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p16/s3` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p16/s4` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p16/s5` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p16/s6` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p16/s7` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p17/s1` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p18/s1` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p19/s1` | MISSING | Section has no diagram map | Author figure |
| `processes/guide/m04/p20/s1` | MISSING | Section has no diagram map | Author figure |
| `processes/overview` | MISSING | Section has no diagram map | Author figure |
| `processes/process-states-the-pid-tree` | MISSING | Section has no diagram map | Author figure |
| `processes/ps` | MISSING | Section has no diagram map | Author figure |
| `processes/top` | MISSING | Section has no diagram map | Author figure |
| `processes/proc-htop` | MISSING | Section has no diagram map | Author figure |
| `processes/kill-signals` | MISSING | Section has no diagram map | Author figure |
| `processes/pgrep-pkill` | MISSING | Section has no diagram map | Author figure |
| `processes/nice` | MISSING | Section has no diagram map | Author figure |
| `processes/jobs-fg-bg` | MISSING | Section has no diagram map | Author figure |
| `processes/nohup-disown` | MISSING | Section has no diagram map | Author figure |
| `processes/troubleshoot-a-runaway-process` | MISSING | Section has no diagram map | Author figure |
| `processes/recap` | MISSING | Section has no diagram map | Author figure |

## Service Management

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `services/guide/m08/overview/s1` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p1/s1` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p2/s1` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p2/s2` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p3/s1` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p3/s2` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p3/s3` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p3/s4` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p3/s5` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p3/s6` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p3/s7` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p3/s8` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p4/s1` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p4/s2` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p5/s1` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p6/s1` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p6/s2` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p7/s1` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p7/s2` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p7/s3` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p7/s4` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p8/s1` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p8/s2` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p8/s3` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p8/s4` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p8/s5` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p9/s1` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p9/s2` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p9/s3` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p9/s4` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p9/s5` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p9/s6` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p9/s7` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p9/s8` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p9/s9` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p9/s10` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p9/s11` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p9/s12` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p10/s1` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p10/s2` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p11/s1` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p11/s2` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p12/s1` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p12/s2` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p13/s1` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p14/s1` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p14/s2` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p14/s3` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p14/s4` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p14/s5` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p14/s6` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p14/s7` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p15/s1` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p16/s1` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p16/s2` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p16/s3` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p16/s4` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p16/s5` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p16/s6` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p16/s7` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p17/s1` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p18/s1` | MISSING | Section has no diagram map | Author figure |
| `services/guide/m08/p19/s1` | MISSING | Section has no diagram map | Author figure |
| `services/overview` | MISSING | Section has no diagram map | Author figure |
| `services/systemctl-status-stop` | MISSING | Section has no diagram map | Author figure |
| `services/list-units-targets` | MISSING | Section has no diagram map | Author figure |
| `services/start-restart` | MISSING | Section has no diagram map | Author figure |
| `services/enable-vs-start` | MISSING | Section has no diagram map | Author figure |
| `services/journalctl-u` | MISSING | Section has no diagram map | Author figure |
| `services/unit-files` | MISSING | Section has no diagram map | Author figure |
| `services/restart-policies` | MISSING | Section has no diagram map | Author figure |
| `services/dependencies-ordering` | MISSING | Section has no diagram map | Author figure |
| `services/edit-a-unit-safely` | MISSING | Section has no diagram map | Author figure |
| `services/recap` | MISSING | Section has no diagram map | Author figure |

## Package Management

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `packages/guide/m05/overview/s1` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p1/s1` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p1/s2` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p1/s3` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p1/s4` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p1/s5` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p2/s1` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p2/s2` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p2/s3` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p3/s1` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p3/s2` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p3/s3` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p3/s4` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p3/s5` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p3/s6` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p3/s7` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p3/s8` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p3/s9` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p4/s1` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p4/s2` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p4/s3` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p4/s4` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p4/s5` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p4/s6` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p5/s1` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p5/s2` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p5/s3` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p5/s4` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p5/s5` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p5/s6` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p5/s7` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p5/s8` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p6/s1` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p6/s2` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p6/s3` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p6/s4` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p6/s5` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p7/s1` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p8/s1` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p8/s2` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p8/s3` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p8/s4` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p8/s5` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p8/s6` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p8/s7` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p9/s1` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p9/s2` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p9/s3` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p9/s4` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p9/s5` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p9/s6` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p9/s7` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p10/s1` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p10/s2` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p11/s1` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p11/s2` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p12/s1` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p12/s2` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p12/s3` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p13/s1` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p13/s2` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p13/s3` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p14/s1` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p14/s2` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p14/s3` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p14/s4` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p14/s5` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p14/s6` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p14/s7` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p15/s1` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p16/s1` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p17/s1` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p17/s2` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p17/s3` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p17/s4` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p17/s5` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p17/s6` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p17/s7` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p18/s1` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p19/s1` | MISSING | Section has no diagram map | Author figure |
| `packages/guide/m05/p20/s1` | MISSING | Section has no diagram map | Author figure |
| `packages/overview` | MISSING | Section has no diagram map | Author figure |
| `packages/repositories-trust` | MISSING | Section has no diagram map | Author figure |
| `packages/apt-update-upgrade` | MISSING | Section has no diagram map | Author figure |
| `packages/apt-install` | MISSING | Section has no diagram map | Author figure |
| `packages/holds-version-pinning` | MISSING | Section has no diagram map | Author figure |
| `packages/remove-purge` | MISSING | Section has no diagram map | Author figure |
| `packages/dnf-rpm-dpkg` | MISSING | Section has no diagram map | Author figure |
| `packages/patch-management` | MISSING | Section has no diagram map | Author figure |
| `packages/pip-npm` | MISSING | Section has no diagram map | Author figure |
| `packages/recap` | MISSING | Section has no diagram map | Author figure |

## Disk Management

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `disks/guide/m06/p1/s1` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p1/s2` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p2/s1` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p2/s2` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p2/s3` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p2/s4` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p2/s5` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p3/s1` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p4/s1` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p4/s2` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p5/s1` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p11/s1` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p11/s2` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p11/s3` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p11/s4` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p11/s5` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p12/s1` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p12/s2` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p12/s3` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p12/s4` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p13/s1` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p13/s2` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p13/s3` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p13/s4` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p14/s1` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p14/s2` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p14/s3` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p14/s4` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p14/s5` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p15/s1` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p15/s2` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p15/s3` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p15/s4` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p15/s5` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p15/s6` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p16/s1` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p16/s2` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p16/s3` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p16/s4` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p16/s5` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p16/s6` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p17/s1` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p17/s2` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p17/s3` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p17/s4` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p17/s5` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p17/s6` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p17/s7` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p17/s8` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p18/s1` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p19/s1` | MISSING | Section has no diagram map | Author figure |
| `disks/guide/m06/p20/s1` | MISSING | Section has no diagram map | Author figure |
| `disks/overview` | MISSING | Section has no diagram map | Author figure |
| `disks/disk-basics-naming` | MISSING | Section has no diagram map | Author figure |
| `disks/lsblk` | MISSING | Section has no diagram map | Author figure |
| `disks/mbr-vs-gpt` | MISSING | Section has no diagram map | Author figure |
| `disks/fdisk` | MISSING | Section has no diagram map | Author figure |
| `disks/parted` | MISSING | Section has no diagram map | Author figure |
| `disks/partprobe-udev` | MISSING | Section has no diagram map | Author figure |
| `disks/blkid` | MISSING | Section has no diagram map | Author figure |
| `disks/recap` | MISSING | Section has no diagram map | Author figure |

## File System Management

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `filesystems/guide/m06/p1/s1` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p1/s2` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p6/s1` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p6/s2` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p6/s3` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p6/s4` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p6/s5` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p6/s6` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p6/s7` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p7/s1` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p7/s2` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p7/s3` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p7/s4` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p8/s1` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p8/s2` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p8/s3` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p13/s1` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p13/s2` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p13/s3` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p13/s4` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p16/s1` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p16/s2` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p16/s3` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p16/s4` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p16/s5` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p16/s6` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p17/s1` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p17/s2` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p17/s3` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p17/s4` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p17/s5` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p17/s6` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p17/s7` | MISSING | Section has no diagram map | Author figure |
| `filesystems/guide/m06/p17/s8` | MISSING | Section has no diagram map | Author figure |
| `filesystems/overview` | MISSING | Section has no diagram map | Author figure |
| `filesystems/the-tree` | MISSING | Section has no diagram map | Author figure |
| `filesystems/system-directories` | MISSING | Section has no diagram map | Author figure |
| `filesystems/config-data` | MISSING | Section has no diagram map | Author figure |
| `filesystems/virtual-runtime` | MISSING | Section has no diagram map | Author figure |
| `filesystems/tmpfs-special-filesystems` | MISSING | Section has no diagram map | Author figure |
| `filesystems/ext4-vs-xfs-inodes` | MISSING | Section has no diagram map | Author figure |
| `filesystems/mkfs` | MISSING | Section has no diagram map | Author figure |
| `filesystems/df` | MISSING | Section has no diagram map | Author figure |
| `filesystems/du` | MISSING | Section has no diagram map | Author figure |
| `filesystems/mount-fstab` | MISSING | Section has no diagram map | Author figure |
| `filesystems/umount` | MISSING | Section has no diagram map | Author figure |
| `filesystems/fsck` | MISSING | Section has no diagram map | Author figure |
| `filesystems/resize-resize2fs-xfs-growfs` | MISSING | Section has no diagram map | Author figure |
| `filesystems/recap` | MISSING | Section has no diagram map | Author figure |

## LVM Management

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `lvm/guide/m06/p9/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `lvm/guide/m06/p9/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `lvm/guide/m06/p9/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `lvm/guide/m06/p9/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `lvm/guide/m06/p9/s5` | FIX · review pending | Meaning and layout require review | Pending |
| `lvm/guide/m06/p9/s6` | FIX · review pending | Meaning and layout require review | Pending |
| `lvm/guide/m06/p9/s7` | FIX · review pending | Meaning and layout require review | Pending |
| `lvm/guide/m06/p9/s8` | FIX · review pending | Meaning and layout require review | Pending |
| `lvm/guide/m06/p10/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `lvm/guide/m06/p10/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `lvm/guide/m06/p17/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `lvm/guide/m06/p17/s2` | FIX · review pending | Meaning and layout require review | Pending |
| `lvm/guide/m06/p17/s3` | FIX · review pending | Meaning and layout require review | Pending |
| `lvm/guide/m06/p17/s4` | FIX · review pending | Meaning and layout require review | Pending |
| `lvm/guide/m06/p17/s5` | FIX · review pending | Meaning and layout require review | Pending |
| `lvm/guide/m06/p17/s6` | FIX · review pending | Meaning and layout require review | Pending |
| `lvm/guide/m06/p17/s7` | FIX · review pending | Meaning and layout require review | Pending |
| `lvm/guide/m06/p17/s8` | FIX · review pending | Meaning and layout require review | Pending |
| `lvm/guide/m06/p19/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `lvm/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `lvm/physical-volumes` | FIX · review pending | Meaning and layout require review | Pending |
| `lvm/volume-groups` | FIX · review pending | Meaning and layout require review | Pending |
| `lvm/logical-volumes` | FIX · review pending | Meaning and layout require review | Pending |
| `lvm/extending-volumes` | FIX · review pending | Meaning and layout require review | Pending |
| `lvm/snapshots` | FIX · review pending | Meaning and layout require review | Pending |
| `lvm/recap` | FIX · review pending | Meaning and layout require review | Pending |

## Networking

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `networking/guide/m07/overview/s1` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p1/s1` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p1/s2` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p1/s3` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p1/s4` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p1/s5` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p1/s6` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p2/s1` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p2/s2` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p2/s3` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p3/s1` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p3/s2` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p4/s1` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p4/s2` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p4/s3` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p5/s1` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p5/s2` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p5/s3` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p5/s4` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p5/s5` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p6/s1` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p6/s2` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p6/s3` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p6/s4` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p6/s5` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p6/s6` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p7/s1` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p7/s2` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p7/s3` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p7/s4` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p7/s5` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p7/s6` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p7/s7` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p7/s8` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p8/s1` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p8/s2` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p8/s3` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p8/s4` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p8/s5` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p8/s6` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p9/s1` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p9/s2` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p9/s3` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p9/s4` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p10/s1` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p10/s2` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p10/s3` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p11/s1` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p11/s2` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p11/s3` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p11/s4` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p11/s5` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p11/s6` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p12/s1` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p12/s2` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p12/s3` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p12/s4` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p12/s5` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p13/s1` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p13/s2` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p13/s3` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p13/s4` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p13/s5` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p14/s1` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p14/s2` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p14/s3` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p14/s4` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p14/s5` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p14/s6` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p14/s7` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p14/s8` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p15/s1` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p15/s2` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p15/s3` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p15/s4` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p15/s5` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p15/s6` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p16/s1` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p16/s2` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p16/s3` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p16/s4` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p16/s5` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p17/s1` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p17/s2` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p17/s3` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p17/s4` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p17/s5` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p17/s6` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p17/s7` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p18/s1` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p18/s2` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p18/s3` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p18/s4` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p18/s5` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p18/s6` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p18/s7` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p18/s8` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p18/s9` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p19/s1` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p20/s1` | MISSING | Section has no diagram map | Author figure |
| `networking/guide/m07/p21/s1` | MISSING | Section has no diagram map | Author figure |
| `networking/overview` | MISSING | Section has no diagram map | Author figure |
| `networking/ip` | MISSING | Section has no diagram map | Author figure |
| `networking/nmcli` | MISSING | Section has no diagram map | Author figure |
| `networking/hostname-dns` | MISSING | Section has no diagram map | Author figure |
| `networking/ping` | MISSING | Section has no diagram map | Author figure |
| `networking/traceroute` | MISSING | Section has no diagram map | Author figure |
| `networking/ss` | MISSING | Section has no diagram map | Author figure |
| `networking/recap` | MISSING | Section has no diagram map | Author figure |

## SSH and Remote Access

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `ssh/overview/part-1` | MISSING | Section has no diagram map | Author figure |
| `ssh/overview/part-2` | MISSING | Section has no diagram map | Author figure |
| `ssh/overview/part-3` | MISSING | Section has no diagram map | Author figure |
| `ssh/overview/part-4` | MISSING | Section has no diagram map | Author figure |
| `ssh/ssh/part-1` | MISSING | Section has no diagram map | Author figure |
| `ssh/ssh/part-2` | MISSING | Section has no diagram map | Author figure |
| `ssh/ssh/part-3` | MISSING | Section has no diagram map | Author figure |
| `ssh/ssh/part-4` | MISSING | Section has no diagram map | Author figure |
| `ssh/ssh/part-5` | MISSING | Section has no diagram map | Author figure |
| `ssh/ssh-keys/part-1` | MISSING | Section has no diagram map | Author figure |
| `ssh/ssh-keys/part-2` | MISSING | Section has no diagram map | Author figure |
| `ssh/ssh-keys/part-3` | MISSING | Section has no diagram map | Author figure |
| `ssh/ssh-keys/part-4` | MISSING | Section has no diagram map | Author figure |
| `ssh/ssh-keys/part-5` | MISSING | Section has no diagram map | Author figure |
| `ssh/masterclass/overview` | MISSING | Section has no diagram map | Author figure |
| `ssh/masterclass/objectives` | MISSING | Section has no diagram map | Author figure |
| `ssh/masterclass/chapter-1` | MISSING | Section has no diagram map | Author figure |
| `ssh/masterclass/chapter-2` | MISSING | Section has no diagram map | Author figure |
| `ssh/masterclass/chapter-3` | MISSING | Section has no diagram map | Author figure |
| `ssh/masterclass/chapter-4` | MISSING | Section has no diagram map | Author figure |
| `ssh/masterclass/chapter-5` | MISSING | Section has no diagram map | Author figure |
| `ssh/masterclass/chapter-6` | MISSING | Section has no diagram map | Author figure |
| `ssh/masterclass/chapter-7` | MISSING | Section has no diagram map | Author figure |
| `ssh/masterclass/chapter-8` | MISSING | Section has no diagram map | Author figure |
| `ssh/masterclass/chapter-9` | MISSING | Section has no diagram map | Author figure |
| `ssh/masterclass/chapter-10` | MISSING | Section has no diagram map | Author figure |
| `ssh/masterclass/chapter-11` | MISSING | Section has no diagram map | Author figure |
| `ssh/masterclass/chapter-12` | MISSING | Section has no diagram map | Author figure |
| `ssh/masterclass/chapter-13` | MISSING | Section has no diagram map | Author figure |
| `ssh/masterclass/chapter-14` | MISSING | Section has no diagram map | Author figure |
| `ssh/masterclass/chapter-15` | MISSING | Section has no diagram map | Author figure |
| `ssh/masterclass/chapter-16` | MISSING | Section has no diagram map | Author figure |
| `ssh/masterclass/chapter-17` | MISSING | Section has no diagram map | Author figure |
| `ssh/masterclass/chapter-18` | MISSING | Section has no diagram map | Author figure |
| `ssh/guide/m01/p9/s1` | MISSING | Section has no diagram map | Author figure |
| `ssh/guide/m01/p9/s2` | MISSING | Section has no diagram map | Author figure |
| `ssh/guide/m01/p9/s3` | MISSING | Section has no diagram map | Author figure |
| `ssh/guide/m01/p9/s4` | MISSING | Section has no diagram map | Author figure |
| `ssh/guide/m01/p11/s1` | MISSING | Section has no diagram map | Author figure |
| `ssh/guide/m01/p11/s2` | MISSING | Section has no diagram map | Author figure |
| `ssh/guide/m01/p11/s3` | MISSING | Section has no diagram map | Author figure |
| `ssh/guide/m01/p11/s4` | MISSING | Section has no diagram map | Author figure |
| `ssh/guide/m01/p11/s5` | MISSING | Section has no diagram map | Author figure |
| `ssh/guide/m01/p11/s6` | MISSING | Section has no diagram map | Author figure |
| `ssh/guide/m11/p1/s1` | MISSING | Section has no diagram map | Author figure |
| `ssh/guide/m11/p2/s1` | MISSING | Section has no diagram map | Author figure |
| `ssh/guide/m10/p4/s1` | MISSING | Section has no diagram map | Author figure |
| `ssh/overview` | MISSING | Section has no diagram map | Author figure |
| `ssh/ssh` | MISSING | Section has no diagram map | Author figure |
| `ssh/ssh-keys` | MISSING | Section has no diagram map | Author figure |
| `ssh/scp` | MISSING | Section has no diagram map | Author figure |
| `ssh/sftp` | MISSING | Section has no diagram map | Author figure |
| `ssh/hardening-ssh-config` | MISSING | Section has no diagram map | Author figure |
| `ssh/recap` | MISSING | Section has no diagram map | Author figure |

## Shell Scripting

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `scripting/masterclass/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/masterclass/objectives` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/masterclass/chapter-1` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/masterclass/chapter-2` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/masterclass/chapter-3` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/masterclass/chapter-4` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/masterclass/chapter-5` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/masterclass/chapter-6` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/masterclass/chapter-7` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/masterclass/chapter-8` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/masterclass/chapter-9` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/masterclass/chapter-10` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/masterclass/chapter-11` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/masterclass/chapter-12` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/masterclass/chapter-13` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/masterclass/chapter-14` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/masterclass/chapter-15` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/masterclass/chapter-16` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/masterclass/chapter-17` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/masterclass/chapter-18` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/masterclass/chapter-19` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/masterclass/chapter-20` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/masterclass/chapter-21` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/masterclass/chapter-22` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/guide/m16/p1/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/guide/m16/p2/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/guide/m16/p3/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/guide/m16/p4/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/guide/m01/p13/s1` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/variables` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/conditions` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/loops` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/functions-arguments` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/safer-scripts` | FIX · review pending | Meaning and layout require review | Pending |
| `scripting/recap` | FIX · review pending | Meaning and layout require review | Pending |

## Job Scheduling

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `scheduling/masterclass/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `scheduling/masterclass/objectives` | FIX · review pending | Meaning and layout require review | Pending |
| `scheduling/masterclass/chapter-1` | FIX · review pending | Meaning and layout require review | Pending |
| `scheduling/masterclass/chapter-2` | FIX · review pending | Meaning and layout require review | Pending |
| `scheduling/masterclass/chapter-3` | FIX · review pending | Meaning and layout require review | Pending |
| `scheduling/masterclass/chapter-4` | FIX · review pending | Meaning and layout require review | Pending |
| `scheduling/masterclass/chapter-5` | FIX · review pending | Meaning and layout require review | Pending |
| `scheduling/masterclass/chapter-6` | FIX · review pending | Meaning and layout require review | Pending |
| `scheduling/masterclass/chapter-7` | FIX · review pending | Meaning and layout require review | Pending |
| `scheduling/masterclass/chapter-8` | FIX · review pending | Meaning and layout require review | Pending |
| `scheduling/masterclass/chapter-9` | FIX · review pending | Meaning and layout require review | Pending |
| `scheduling/masterclass/chapter-10` | FIX · review pending | Meaning and layout require review | Pending |
| `scheduling/masterclass/chapter-11` | FIX · review pending | Meaning and layout require review | Pending |
| `scheduling/masterclass/chapter-12` | FIX · review pending | Meaning and layout require review | Pending |
| `scheduling/masterclass/chapter-13` | FIX · review pending | Meaning and layout require review | Pending |
| `scheduling/masterclass/chapter-14` | FIX · review pending | Meaning and layout require review | Pending |
| `scheduling/masterclass/chapter-15` | FIX · review pending | Meaning and layout require review | Pending |
| `scheduling/masterclass/chapter-16` | FIX · review pending | Meaning and layout require review | Pending |
| `scheduling/masterclass/chapter-17` | FIX · review pending | Meaning and layout require review | Pending |
| `scheduling/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `scheduling/crontab` | FIX · review pending | Meaning and layout require review | Pending |
| `scheduling/cron-schedules` | FIX · review pending | Meaning and layout require review | Pending |
| `scheduling/at` | FIX · review pending | Meaning and layout require review | Pending |
| `scheduling/systemd-timers` | FIX · review pending | Meaning and layout require review | Pending |
| `scheduling/recap` | FIX · review pending | Meaning and layout require review | Pending |

## Log Management

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `logs/masterclass/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `logs/masterclass/objectives` | FIX · review pending | Meaning and layout require review | Pending |
| `logs/masterclass/chapter-1` | FIX · review pending | Meaning and layout require review | Pending |
| `logs/masterclass/chapter-2` | FIX · review pending | Meaning and layout require review | Pending |
| `logs/masterclass/chapter-3` | FIX · review pending | Meaning and layout require review | Pending |
| `logs/masterclass/chapter-4` | FIX · review pending | Meaning and layout require review | Pending |
| `logs/masterclass/chapter-5` | FIX · review pending | Meaning and layout require review | Pending |
| `logs/masterclass/chapter-6` | FIX · review pending | Meaning and layout require review | Pending |
| `logs/masterclass/chapter-7` | FIX · review pending | Meaning and layout require review | Pending |
| `logs/masterclass/chapter-8` | FIX · review pending | Meaning and layout require review | Pending |
| `logs/masterclass/chapter-9` | FIX · review pending | Meaning and layout require review | Pending |
| `logs/masterclass/chapter-10` | FIX · review pending | Meaning and layout require review | Pending |
| `logs/masterclass/chapter-11` | FIX · review pending | Meaning and layout require review | Pending |
| `logs/masterclass/chapter-12` | FIX · review pending | Meaning and layout require review | Pending |
| `logs/masterclass/chapter-13` | FIX · review pending | Meaning and layout require review | Pending |
| `logs/masterclass/chapter-14` | FIX · review pending | Meaning and layout require review | Pending |
| `logs/masterclass/chapter-15` | FIX · review pending | Meaning and layout require review | Pending |
| `logs/masterclass/chapter-16` | FIX · review pending | Meaning and layout require review | Pending |
| `logs/masterclass/chapter-17` | FIX · review pending | Meaning and layout require review | Pending |
| `logs/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `logs/var-log` | FIX · review pending | Meaning and layout require review | Pending |
| `logs/journalctl` | FIX · review pending | Meaning and layout require review | Pending |
| `logs/rsyslog` | FIX · review pending | Meaning and layout require review | Pending |
| `logs/logrotate` | FIX · review pending | Meaning and layout require review | Pending |
| `logs/recap` | FIX · review pending | Meaning and layout require review | Pending |

## System Monitoring

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `monitoring/masterclass/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `monitoring/masterclass/objectives` | FIX · review pending | Meaning and layout require review | Pending |
| `monitoring/masterclass/chapter-1` | FIX · review pending | Meaning and layout require review | Pending |
| `monitoring/masterclass/chapter-2` | FIX · review pending | Meaning and layout require review | Pending |
| `monitoring/masterclass/chapter-3` | FIX · review pending | Meaning and layout require review | Pending |
| `monitoring/masterclass/chapter-4` | FIX · review pending | Meaning and layout require review | Pending |
| `monitoring/masterclass/chapter-5` | FIX · review pending | Meaning and layout require review | Pending |
| `monitoring/masterclass/chapter-6` | FIX · review pending | Meaning and layout require review | Pending |
| `monitoring/masterclass/chapter-7` | FIX · review pending | Meaning and layout require review | Pending |
| `monitoring/masterclass/chapter-8` | FIX · review pending | Meaning and layout require review | Pending |
| `monitoring/masterclass/chapter-9` | FIX · review pending | Meaning and layout require review | Pending |
| `monitoring/masterclass/chapter-10` | FIX · review pending | Meaning and layout require review | Pending |
| `monitoring/masterclass/chapter-11` | FIX · review pending | Meaning and layout require review | Pending |
| `monitoring/masterclass/chapter-12` | FIX · review pending | Meaning and layout require review | Pending |
| `monitoring/masterclass/chapter-13` | FIX · review pending | Meaning and layout require review | Pending |
| `monitoring/masterclass/chapter-14` | FIX · review pending | Meaning and layout require review | Pending |
| `monitoring/masterclass/chapter-15` | FIX · review pending | Meaning and layout require review | Pending |
| `monitoring/masterclass/chapter-16` | FIX · review pending | Meaning and layout require review | Pending |
| `monitoring/masterclass/chapter-17` | FIX · review pending | Meaning and layout require review | Pending |
| `monitoring/masterclass/chapter-18` | FIX · review pending | Meaning and layout require review | Pending |
| `monitoring/masterclass/chapter-19` | FIX · review pending | Meaning and layout require review | Pending |
| `monitoring/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `monitoring/uptime-load` | FIX · review pending | Meaning and layout require review | Pending |
| `monitoring/free` | FIX · review pending | Meaning and layout require review | Pending |
| `monitoring/vmstat` | FIX · review pending | Meaning and layout require review | Pending |
| `monitoring/iostat` | FIX · review pending | Meaning and layout require review | Pending |
| `monitoring/top-htop` | FIX · review pending | Meaning and layout require review | Pending |
| `monitoring/recap` | FIX · review pending | Meaning and layout require review | Pending |

## Security Management

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `security/masterclass/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `security/masterclass/objectives` | FIX · review pending | Meaning and layout require review | Pending |
| `security/masterclass/chapter-1` | FIX · review pending | Meaning and layout require review | Pending |
| `security/masterclass/chapter-2` | FIX · review pending | Meaning and layout require review | Pending |
| `security/masterclass/chapter-3` | FIX · review pending | Meaning and layout require review | Pending |
| `security/masterclass/chapter-4` | FIX · review pending | Meaning and layout require review | Pending |
| `security/masterclass/chapter-5` | FIX · review pending | Meaning and layout require review | Pending |
| `security/masterclass/chapter-6` | FIX · review pending | Meaning and layout require review | Pending |
| `security/masterclass/chapter-7` | FIX · review pending | Meaning and layout require review | Pending |
| `security/masterclass/chapter-8` | FIX · review pending | Meaning and layout require review | Pending |
| `security/masterclass/chapter-9` | FIX · review pending | Meaning and layout require review | Pending |
| `security/masterclass/chapter-10` | FIX · review pending | Meaning and layout require review | Pending |
| `security/masterclass/chapter-11` | FIX · review pending | Meaning and layout require review | Pending |
| `security/masterclass/chapter-12` | FIX · review pending | Meaning and layout require review | Pending |
| `security/masterclass/chapter-13` | FIX · review pending | Meaning and layout require review | Pending |
| `security/masterclass/chapter-14` | FIX · review pending | Meaning and layout require review | Pending |
| `security/masterclass/chapter-15` | FIX · review pending | Meaning and layout require review | Pending |
| `security/masterclass/chapter-16` | FIX · review pending | Meaning and layout require review | Pending |
| `security/masterclass/chapter-17` | FIX · review pending | Meaning and layout require review | Pending |
| `security/masterclass/chapter-18` | FIX · review pending | Meaning and layout require review | Pending |
| `security/masterclass/chapter-19` | FIX · review pending | Meaning and layout require review | Pending |
| `security/masterclass/chapter-20` | FIX · review pending | Meaning and layout require review | Pending |
| `security/masterclass/chapter-21` | FIX · review pending | Meaning and layout require review | Pending |
| `security/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `security/sudo-sudoers` | FIX · review pending | Meaning and layout require review | Pending |
| `security/selinux` | FIX · review pending | Meaning and layout require review | Pending |
| `security/apparmor` | FIX · review pending | Meaning and layout require review | Pending |
| `security/hardening-fail2ban` | FIX · review pending | Meaning and layout require review | Pending |
| `security/recap` | FIX · review pending | Meaning and layout require review | Pending |

## Firewall Management

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `firewall/masterclass/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `firewall/masterclass/objectives` | FIX · review pending | Meaning and layout require review | Pending |
| `firewall/masterclass/chapter-1` | FIX · review pending | Meaning and layout require review | Pending |
| `firewall/masterclass/chapter-2` | FIX · review pending | Meaning and layout require review | Pending |
| `firewall/masterclass/chapter-3` | FIX · review pending | Meaning and layout require review | Pending |
| `firewall/masterclass/chapter-4` | FIX · review pending | Meaning and layout require review | Pending |
| `firewall/masterclass/chapter-5` | FIX · review pending | Meaning and layout require review | Pending |
| `firewall/masterclass/chapter-6` | FIX · review pending | Meaning and layout require review | Pending |
| `firewall/masterclass/chapter-7` | FIX · review pending | Meaning and layout require review | Pending |
| `firewall/masterclass/chapter-8` | FIX · review pending | Meaning and layout require review | Pending |
| `firewall/masterclass/chapter-9` | FIX · review pending | Meaning and layout require review | Pending |
| `firewall/masterclass/chapter-10` | FIX · review pending | Meaning and layout require review | Pending |
| `firewall/masterclass/chapter-11` | FIX · review pending | Meaning and layout require review | Pending |
| `firewall/masterclass/chapter-12` | FIX · review pending | Meaning and layout require review | Pending |
| `firewall/masterclass/chapter-13` | FIX · review pending | Meaning and layout require review | Pending |
| `firewall/masterclass/chapter-14` | FIX · review pending | Meaning and layout require review | Pending |
| `firewall/masterclass/chapter-15` | FIX · review pending | Meaning and layout require review | Pending |
| `firewall/masterclass/chapter-16` | FIX · review pending | Meaning and layout require review | Pending |
| `firewall/masterclass/chapter-17` | FIX · review pending | Meaning and layout require review | Pending |
| `firewall/masterclass/chapter-18` | FIX · review pending | Meaning and layout require review | Pending |
| `firewall/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `firewall/firewalld` | FIX · review pending | Meaning and layout require review | Pending |
| `firewall/ufw` | FIX · review pending | Meaning and layout require review | Pending |
| `firewall/nftables` | FIX · review pending | Meaning and layout require review | Pending |
| `firewall/saving-testing-rules` | FIX · review pending | Meaning and layout require review | Pending |
| `firewall/recap` | FIX · review pending | Meaning and layout require review | Pending |

## Boot Management

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `boot/masterclass/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `boot/masterclass/objectives` | FIX · review pending | Meaning and layout require review | Pending |
| `boot/masterclass/chapter-1` | FIX · review pending | Meaning and layout require review | Pending |
| `boot/masterclass/chapter-2` | FIX · review pending | Meaning and layout require review | Pending |
| `boot/masterclass/chapter-3` | FIX · review pending | Meaning and layout require review | Pending |
| `boot/masterclass/chapter-4` | FIX · review pending | Meaning and layout require review | Pending |
| `boot/masterclass/chapter-5` | FIX · review pending | Meaning and layout require review | Pending |
| `boot/masterclass/chapter-6` | FIX · review pending | Meaning and layout require review | Pending |
| `boot/masterclass/chapter-7` | FIX · review pending | Meaning and layout require review | Pending |
| `boot/masterclass/chapter-8` | FIX · review pending | Meaning and layout require review | Pending |
| `boot/masterclass/chapter-9` | FIX · review pending | Meaning and layout require review | Pending |
| `boot/masterclass/chapter-10` | FIX · review pending | Meaning and layout require review | Pending |
| `boot/masterclass/chapter-11` | FIX · review pending | Meaning and layout require review | Pending |
| `boot/masterclass/chapter-12` | FIX · review pending | Meaning and layout require review | Pending |
| `boot/masterclass/chapter-13` | FIX · review pending | Meaning and layout require review | Pending |
| `boot/masterclass/chapter-14` | FIX · review pending | Meaning and layout require review | Pending |
| `boot/masterclass/chapter-15` | FIX · review pending | Meaning and layout require review | Pending |
| `boot/masterclass/chapter-16` | FIX · review pending | Meaning and layout require review | Pending |
| `boot/masterclass/chapter-17` | FIX · review pending | Meaning and layout require review | Pending |
| `boot/masterclass/chapter-18` | FIX · review pending | Meaning and layout require review | Pending |
| `boot/masterclass/chapter-19` | FIX · review pending | Meaning and layout require review | Pending |
| `boot/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `boot/bios-uefi` | FIX · review pending | Meaning and layout require review | Pending |
| `boot/grub` | FIX · review pending | Meaning and layout require review | Pending |
| `boot/kernel-initramfs` | FIX · review pending | Meaning and layout require review | Pending |
| `boot/boot-targets` | FIX · review pending | Meaning and layout require review | Pending |
| `boot/rescue-mode` | FIX · review pending | Meaning and layout require review | Pending |
| `boot/recap` | FIX · review pending | Meaning and layout require review | Pending |

## Kernel Management

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `kernel/masterclass/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `kernel/masterclass/objectives` | FIX · review pending | Meaning and layout require review | Pending |
| `kernel/masterclass/chapter-1` | FIX · review pending | Meaning and layout require review | Pending |
| `kernel/masterclass/chapter-2` | FIX · review pending | Meaning and layout require review | Pending |
| `kernel/masterclass/chapter-3` | FIX · review pending | Meaning and layout require review | Pending |
| `kernel/masterclass/chapter-4` | FIX · review pending | Meaning and layout require review | Pending |
| `kernel/masterclass/chapter-5` | FIX · review pending | Meaning and layout require review | Pending |
| `kernel/masterclass/chapter-6` | FIX · review pending | Meaning and layout require review | Pending |
| `kernel/masterclass/chapter-7` | FIX · review pending | Meaning and layout require review | Pending |
| `kernel/masterclass/chapter-8` | FIX · review pending | Meaning and layout require review | Pending |
| `kernel/masterclass/chapter-9` | FIX · review pending | Meaning and layout require review | Pending |
| `kernel/masterclass/chapter-10` | FIX · review pending | Meaning and layout require review | Pending |
| `kernel/masterclass/chapter-11` | FIX · review pending | Meaning and layout require review | Pending |
| `kernel/masterclass/chapter-12` | FIX · review pending | Meaning and layout require review | Pending |
| `kernel/masterclass/chapter-13` | FIX · review pending | Meaning and layout require review | Pending |
| `kernel/masterclass/chapter-14` | FIX · review pending | Meaning and layout require review | Pending |
| `kernel/masterclass/chapter-15` | FIX · review pending | Meaning and layout require review | Pending |
| `kernel/masterclass/chapter-16` | FIX · review pending | Meaning and layout require review | Pending |
| `kernel/masterclass/chapter-17` | FIX · review pending | Meaning and layout require review | Pending |
| `kernel/masterclass/chapter-18` | FIX · review pending | Meaning and layout require review | Pending |
| `kernel/masterclass/chapter-19` | FIX · review pending | Meaning and layout require review | Pending |
| `kernel/masterclass/chapter-20` | FIX · review pending | Meaning and layout require review | Pending |
| `kernel/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `kernel/uname` | FIX · review pending | Meaning and layout require review | Pending |
| `kernel/lsmod` | FIX · review pending | Meaning and layout require review | Pending |
| `kernel/modprobe` | FIX · review pending | Meaning and layout require review | Pending |
| `kernel/sysctl` | FIX · review pending | Meaning and layout require review | Pending |
| `kernel/recap` | FIX · review pending | Meaning and layout require review | Pending |

## Storage and Swap

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `swap/masterclass/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `swap/masterclass/objectives` | FIX · review pending | Meaning and layout require review | Pending |
| `swap/masterclass/chapter-1` | FIX · review pending | Meaning and layout require review | Pending |
| `swap/masterclass/chapter-2` | FIX · review pending | Meaning and layout require review | Pending |
| `swap/masterclass/chapter-3` | FIX · review pending | Meaning and layout require review | Pending |
| `swap/masterclass/chapter-4` | FIX · review pending | Meaning and layout require review | Pending |
| `swap/masterclass/chapter-5` | FIX · review pending | Meaning and layout require review | Pending |
| `swap/masterclass/chapter-6` | FIX · review pending | Meaning and layout require review | Pending |
| `swap/masterclass/chapter-7` | FIX · review pending | Meaning and layout require review | Pending |
| `swap/masterclass/chapter-8` | FIX · review pending | Meaning and layout require review | Pending |
| `swap/masterclass/chapter-9` | FIX · review pending | Meaning and layout require review | Pending |
| `swap/masterclass/chapter-10` | FIX · review pending | Meaning and layout require review | Pending |
| `swap/masterclass/chapter-11` | FIX · review pending | Meaning and layout require review | Pending |
| `swap/masterclass/chapter-12` | FIX · review pending | Meaning and layout require review | Pending |
| `swap/masterclass/chapter-13` | FIX · review pending | Meaning and layout require review | Pending |
| `swap/masterclass/chapter-14` | FIX · review pending | Meaning and layout require review | Pending |
| `swap/masterclass/chapter-15` | FIX · review pending | Meaning and layout require review | Pending |
| `swap/masterclass/chapter-16` | FIX · review pending | Meaning and layout require review | Pending |
| `swap/masterclass/chapter-17` | FIX · review pending | Meaning and layout require review | Pending |
| `swap/masterclass/chapter-18` | FIX · review pending | Meaning and layout require review | Pending |
| `swap/masterclass/chapter-19` | FIX · review pending | Meaning and layout require review | Pending |
| `swap/masterclass/chapter-20` | FIX · review pending | Meaning and layout require review | Pending |
| `swap/masterclass/chapter-21` | FIX · review pending | Meaning and layout require review | Pending |
| `swap/masterclass/chapter-22` | FIX · review pending | Meaning and layout require review | Pending |
| `swap/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `swap/swap-partitions` | FIX · review pending | Meaning and layout require review | Pending |
| `swap/swap-files` | FIX · review pending | Meaning and layout require review | Pending |
| `swap/swappiness` | FIX · review pending | Meaning and layout require review | Pending |
| `swap/storage-monitoring` | FIX · review pending | Meaning and layout require review | Pending |
| `swap/recap` | FIX · review pending | Meaning and layout require review | Pending |

## Backup and Restore

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `backup/masterclass/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `backup/masterclass/objectives` | FIX · review pending | Meaning and layout require review | Pending |
| `backup/masterclass/chapter-1` | FIX · review pending | Meaning and layout require review | Pending |
| `backup/masterclass/chapter-2` | FIX · review pending | Meaning and layout require review | Pending |
| `backup/masterclass/chapter-3` | FIX · review pending | Meaning and layout require review | Pending |
| `backup/masterclass/chapter-4` | FIX · review pending | Meaning and layout require review | Pending |
| `backup/masterclass/chapter-5` | FIX · review pending | Meaning and layout require review | Pending |
| `backup/masterclass/chapter-6` | FIX · review pending | Meaning and layout require review | Pending |
| `backup/masterclass/chapter-7` | FIX · review pending | Meaning and layout require review | Pending |
| `backup/masterclass/chapter-8` | FIX · review pending | Meaning and layout require review | Pending |
| `backup/masterclass/chapter-9` | FIX · review pending | Meaning and layout require review | Pending |
| `backup/masterclass/chapter-10` | FIX · review pending | Meaning and layout require review | Pending |
| `backup/masterclass/chapter-11` | FIX · review pending | Meaning and layout require review | Pending |
| `backup/masterclass/chapter-12` | FIX · review pending | Meaning and layout require review | Pending |
| `backup/masterclass/chapter-13` | FIX · review pending | Meaning and layout require review | Pending |
| `backup/masterclass/chapter-14` | FIX · review pending | Meaning and layout require review | Pending |
| `backup/masterclass/chapter-15` | FIX · review pending | Meaning and layout require review | Pending |
| `backup/masterclass/chapter-16` | FIX · review pending | Meaning and layout require review | Pending |
| `backup/masterclass/chapter-17` | FIX · review pending | Meaning and layout require review | Pending |
| `backup/masterclass/chapter-18` | FIX · review pending | Meaning and layout require review | Pending |
| `backup/masterclass/chapter-19` | FIX · review pending | Meaning and layout require review | Pending |
| `backup/masterclass/chapter-20` | FIX · review pending | Meaning and layout require review | Pending |
| `backup/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `backup/tar` | FIX · review pending | Meaning and layout require review | Pending |
| `backup/gzip` | FIX · review pending | Meaning and layout require review | Pending |
| `backup/rsync` | FIX · review pending | Meaning and layout require review | Pending |
| `backup/restoring` | FIX · review pending | Meaning and layout require review | Pending |
| `backup/recap` | FIX · review pending | Meaning and layout require review | Pending |

## Text Processing

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `text/masterclass/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `text/masterclass/objectives` | FIX · review pending | Meaning and layout require review | Pending |
| `text/masterclass/chapter-1` | FIX · review pending | Meaning and layout require review | Pending |
| `text/masterclass/chapter-2` | FIX · review pending | Meaning and layout require review | Pending |
| `text/masterclass/chapter-3` | FIX · review pending | Meaning and layout require review | Pending |
| `text/masterclass/chapter-4` | FIX · review pending | Meaning and layout require review | Pending |
| `text/masterclass/chapter-5` | FIX · review pending | Meaning and layout require review | Pending |
| `text/masterclass/chapter-6` | FIX · review pending | Meaning and layout require review | Pending |
| `text/masterclass/chapter-7` | FIX · review pending | Meaning and layout require review | Pending |
| `text/masterclass/chapter-8` | FIX · review pending | Meaning and layout require review | Pending |
| `text/masterclass/chapter-9` | FIX · review pending | Meaning and layout require review | Pending |
| `text/masterclass/chapter-10` | FIX · review pending | Meaning and layout require review | Pending |
| `text/masterclass/chapter-11` | FIX · review pending | Meaning and layout require review | Pending |
| `text/masterclass/chapter-12` | FIX · review pending | Meaning and layout require review | Pending |
| `text/masterclass/chapter-13` | FIX · review pending | Meaning and layout require review | Pending |
| `text/masterclass/chapter-14` | FIX · review pending | Meaning and layout require review | Pending |
| `text/masterclass/chapter-15` | FIX · review pending | Meaning and layout require review | Pending |
| `text/masterclass/chapter-16` | FIX · review pending | Meaning and layout require review | Pending |
| `text/masterclass/chapter-17` | FIX · review pending | Meaning and layout require review | Pending |
| `text/masterclass/chapter-18` | FIX · review pending | Meaning and layout require review | Pending |
| `text/masterclass/chapter-19` | FIX · review pending | Meaning and layout require review | Pending |
| `text/masterclass/chapter-20` | FIX · review pending | Meaning and layout require review | Pending |
| `text/masterclass/chapter-21` | FIX · review pending | Meaning and layout require review | Pending |
| `text/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `text/head-tail-wc` | FIX · review pending | Meaning and layout require review | Pending |
| `text/grep` | FIX · review pending | Meaning and layout require review | Pending |
| `text/cut` | FIX · review pending | Meaning and layout require review | Pending |
| `text/sort-uniq` | FIX · review pending | Meaning and layout require review | Pending |
| `text/awk` | FIX · review pending | Meaning and layout require review | Pending |
| `text/sed` | FIX · review pending | Meaning and layout require review | Pending |
| `text/recap` | FIX · review pending | Meaning and layout require review | Pending |

## Environment Variables

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `env/masterclass/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `env/masterclass/objectives` | FIX · review pending | Meaning and layout require review | Pending |
| `env/masterclass/chapter-1` | FIX · review pending | Meaning and layout require review | Pending |
| `env/masterclass/chapter-2` | FIX · review pending | Meaning and layout require review | Pending |
| `env/masterclass/chapter-3` | FIX · review pending | Meaning and layout require review | Pending |
| `env/masterclass/chapter-4` | FIX · review pending | Meaning and layout require review | Pending |
| `env/masterclass/chapter-5` | FIX · review pending | Meaning and layout require review | Pending |
| `env/masterclass/chapter-6` | FIX · review pending | Meaning and layout require review | Pending |
| `env/masterclass/chapter-7` | FIX · review pending | Meaning and layout require review | Pending |
| `env/masterclass/chapter-8` | FIX · review pending | Meaning and layout require review | Pending |
| `env/masterclass/chapter-9` | FIX · review pending | Meaning and layout require review | Pending |
| `env/masterclass/chapter-10` | FIX · review pending | Meaning and layout require review | Pending |
| `env/masterclass/chapter-11` | FIX · review pending | Meaning and layout require review | Pending |
| `env/masterclass/chapter-12` | FIX · review pending | Meaning and layout require review | Pending |
| `env/masterclass/chapter-13` | FIX · review pending | Meaning and layout require review | Pending |
| `env/masterclass/chapter-14` | FIX · review pending | Meaning and layout require review | Pending |
| `env/masterclass/chapter-15` | FIX · review pending | Meaning and layout require review | Pending |
| `env/masterclass/chapter-16` | FIX · review pending | Meaning and layout require review | Pending |
| `env/masterclass/chapter-17` | FIX · review pending | Meaning and layout require review | Pending |
| `env/masterclass/chapter-18` | FIX · review pending | Meaning and layout require review | Pending |
| `env/masterclass/chapter-19` | FIX · review pending | Meaning and layout require review | Pending |
| `env/masterclass/chapter-20` | FIX · review pending | Meaning and layout require review | Pending |
| `env/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `env/env-printenv` | FIX · review pending | Meaning and layout require review | Pending |
| `env/path` | FIX · review pending | Meaning and layout require review | Pending |
| `env/export` | FIX · review pending | Meaning and layout require review | Pending |
| `env/bashrc` | FIX · review pending | Meaning and layout require review | Pending |
| `env/profile` | FIX · review pending | Meaning and layout require review | Pending |
| `env/recap` | FIX · review pending | Meaning and layout require review | Pending |

## Linux Troubleshooting

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `troubleshooting/masterclass/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/masterclass/objectives` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/masterclass/chapter-1` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/masterclass/chapter-2` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/masterclass/chapter-3` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/masterclass/chapter-4` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/masterclass/chapter-5` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/masterclass/chapter-6` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/masterclass/chapter-7` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/masterclass/chapter-8` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/masterclass/chapter-9` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/masterclass/chapter-10` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/masterclass/chapter-11` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/masterclass/chapter-12` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/masterclass/chapter-13` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/masterclass/chapter-14` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/masterclass/chapter-15` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/masterclass/chapter-16` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/masterclass/chapter-17` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/masterclass/chapter-18` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/masterclass/chapter-19` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/masterclass/chapter-20` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/masterclass/chapter-21` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/masterclass/chapter-22` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/masterclass/chapter-23` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/masterclass/chapter-24` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/cpu` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/memory` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/disk` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/network` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/services` | FIX · review pending | Meaning and layout require review | Pending |
| `troubleshooting/recap` | FIX · review pending | Meaning and layout require review | Pending |

## Web Server Management

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `webserver/masterclass/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `webserver/masterclass/chapter-1` | FIX · review pending | Meaning and layout require review | Pending |
| `webserver/masterclass/chapter-2` | FIX · review pending | Meaning and layout require review | Pending |
| `webserver/masterclass/chapter-3` | FIX · review pending | Meaning and layout require review | Pending |
| `webserver/masterclass/chapter-4` | FIX · review pending | Meaning and layout require review | Pending |
| `webserver/masterclass/chapter-5` | FIX · review pending | Meaning and layout require review | Pending |
| `webserver/masterclass/chapter-6` | FIX · review pending | Meaning and layout require review | Pending |
| `webserver/masterclass/chapter-7` | FIX · review pending | Meaning and layout require review | Pending |
| `webserver/masterclass/chapter-8` | FIX · review pending | Meaning and layout require review | Pending |
| `webserver/masterclass/chapter-9` | FIX · review pending | Meaning and layout require review | Pending |
| `webserver/masterclass/chapter-10` | FIX · review pending | Meaning and layout require review | Pending |
| `webserver/masterclass/chapter-11` | FIX · review pending | Meaning and layout require review | Pending |
| `webserver/masterclass/chapter-12` | FIX · review pending | Meaning and layout require review | Pending |
| `webserver/masterclass/chapter-13` | FIX · review pending | Meaning and layout require review | Pending |
| `webserver/masterclass/chapter-14` | FIX · review pending | Meaning and layout require review | Pending |
| `webserver/masterclass/chapter-15` | FIX · review pending | Meaning and layout require review | Pending |
| `webserver/masterclass/chapter-16` | FIX · review pending | Meaning and layout require review | Pending |
| `webserver/masterclass/chapter-17` | FIX · review pending | Meaning and layout require review | Pending |
| `webserver/masterclass/chapter-18` | FIX · review pending | Meaning and layout require review | Pending |
| `webserver/masterclass/chapter-19` | FIX · review pending | Meaning and layout require review | Pending |
| `webserver/masterclass/chapter-20` | FIX · review pending | Meaning and layout require review | Pending |
| `webserver/masterclass/chapter-21` | FIX · review pending | Meaning and layout require review | Pending |
| `webserver/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `webserver/nginx` | FIX · review pending | Meaning and layout require review | Pending |
| `webserver/apache` | FIX · review pending | Meaning and layout require review | Pending |
| `webserver/reverse-proxy` | FIX · review pending | Meaning and layout require review | Pending |
| `webserver/https-tls` | FIX · review pending | Meaning and layout require review | Pending |
| `webserver/recap` | FIX · review pending | Meaning and layout require review | Pending |

## Linux Namespaces

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `namespaces/masterclass/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `namespaces/masterclass/objectives` | FIX · review pending | Meaning and layout require review | Pending |
| `namespaces/masterclass/chapter-1` | FIX · review pending | Meaning and layout require review | Pending |
| `namespaces/masterclass/chapter-2` | FIX · review pending | Meaning and layout require review | Pending |
| `namespaces/masterclass/chapter-3` | FIX · review pending | Meaning and layout require review | Pending |
| `namespaces/masterclass/chapter-4` | FIX · review pending | Meaning and layout require review | Pending |
| `namespaces/masterclass/chapter-5` | FIX · review pending | Meaning and layout require review | Pending |
| `namespaces/masterclass/chapter-6` | FIX · review pending | Meaning and layout require review | Pending |
| `namespaces/masterclass/chapter-7` | FIX · review pending | Meaning and layout require review | Pending |
| `namespaces/masterclass/chapter-8` | FIX · review pending | Meaning and layout require review | Pending |
| `namespaces/masterclass/chapter-9` | FIX · review pending | Meaning and layout require review | Pending |
| `namespaces/masterclass/chapter-10` | FIX · review pending | Meaning and layout require review | Pending |
| `namespaces/masterclass/chapter-11` | FIX · review pending | Meaning and layout require review | Pending |
| `namespaces/masterclass/chapter-12` | FIX · review pending | Meaning and layout require review | Pending |
| `namespaces/masterclass/chapter-13` | FIX · review pending | Meaning and layout require review | Pending |
| `namespaces/masterclass/chapter-14` | FIX · review pending | Meaning and layout require review | Pending |
| `namespaces/masterclass/chapter-15` | FIX · review pending | Meaning and layout require review | Pending |
| `namespaces/masterclass/chapter-16` | FIX · review pending | Meaning and layout require review | Pending |
| `namespaces/masterclass/chapter-17` | FIX · review pending | Meaning and layout require review | Pending |
| `namespaces/masterclass/chapter-18` | FIX · review pending | Meaning and layout require review | Pending |
| `namespaces/masterclass/chapter-19` | FIX · review pending | Meaning and layout require review | Pending |
| `namespaces/masterclass/chapter-20` | FIX · review pending | Meaning and layout require review | Pending |
| `namespaces/masterclass/chapter-21` | FIX · review pending | Meaning and layout require review | Pending |
| `namespaces/masterclass/chapter-22` | FIX · review pending | Meaning and layout require review | Pending |
| `namespaces/masterclass/chapter-23` | FIX · review pending | Meaning and layout require review | Pending |
| `namespaces/overview` | FIX · review pending | Meaning and layout require review | Pending |

## Control Groups (cgroups)

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `cgroups/masterclass/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `cgroups/masterclass/objectives` | FIX · review pending | Meaning and layout require review | Pending |
| `cgroups/masterclass/chapter-1` | FIX · review pending | Meaning and layout require review | Pending |
| `cgroups/masterclass/chapter-2` | FIX · review pending | Meaning and layout require review | Pending |
| `cgroups/masterclass/chapter-3` | FIX · review pending | Meaning and layout require review | Pending |
| `cgroups/masterclass/chapter-4` | FIX · review pending | Meaning and layout require review | Pending |
| `cgroups/masterclass/chapter-5` | FIX · review pending | Meaning and layout require review | Pending |
| `cgroups/masterclass/chapter-6` | FIX · review pending | Meaning and layout require review | Pending |
| `cgroups/masterclass/chapter-7` | FIX · review pending | Meaning and layout require review | Pending |
| `cgroups/masterclass/chapter-8` | FIX · review pending | Meaning and layout require review | Pending |
| `cgroups/masterclass/chapter-9` | FIX · review pending | Meaning and layout require review | Pending |
| `cgroups/masterclass/chapter-10` | FIX · review pending | Meaning and layout require review | Pending |
| `cgroups/masterclass/chapter-11` | FIX · review pending | Meaning and layout require review | Pending |
| `cgroups/masterclass/chapter-12` | FIX · review pending | Meaning and layout require review | Pending |
| `cgroups/masterclass/chapter-13` | FIX · review pending | Meaning and layout require review | Pending |
| `cgroups/masterclass/chapter-14` | FIX · review pending | Meaning and layout require review | Pending |
| `cgroups/masterclass/chapter-15` | FIX · review pending | Meaning and layout require review | Pending |
| `cgroups/masterclass/chapter-16` | FIX · review pending | Meaning and layout require review | Pending |
| `cgroups/masterclass/chapter-17` | FIX · review pending | Meaning and layout require review | Pending |
| `cgroups/masterclass/chapter-18` | FIX · review pending | Meaning and layout require review | Pending |
| `cgroups/masterclass/chapter-19` | FIX · review pending | Meaning and layout require review | Pending |
| `cgroups/masterclass/chapter-20` | FIX · review pending | Meaning and layout require review | Pending |
| `cgroups/masterclass/chapter-21` | FIX · review pending | Meaning and layout require review | Pending |
| `cgroups/overview` | FIX · review pending | Meaning and layout require review | Pending |

## Containers

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `containers/masterclass/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/masterclass/objectives` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/masterclass/chapter-1` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/masterclass/chapter-2` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/masterclass/chapter-3` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/masterclass/chapter-4` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/masterclass/chapter-5` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/masterclass/chapter-6` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/masterclass/chapter-7` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/masterclass/chapter-8` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/masterclass/chapter-9` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/masterclass/chapter-10` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/masterclass/chapter-11` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/masterclass/chapter-12` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/masterclass/chapter-13` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/masterclass/chapter-14` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/masterclass/chapter-15` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/masterclass/chapter-16` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/masterclass/chapter-17` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/masterclass/chapter-18` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/masterclass/chapter-19` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/masterclass/chapter-20` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/masterclass/chapter-21` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/masterclass/chapter-22` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/masterclass/chapter-23` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/masterclass/chapter-24` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/masterclass/chapter-25` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/masterclass/command-reference` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/docker` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/images-dockerfiles` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/ports-volumes` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/docker-compose` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/podman` | FIX · review pending | Meaning and layout require review | Pending |
| `containers/recap` | FIX · review pending | Meaning and layout require review | Pending |

## Linux Automation

| Route | Status | Reason | Fix |
| --- | --- | --- | --- |
| `automation/masterclass/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/masterclass/objectives` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/masterclass/chapter-1` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/masterclass/chapter-2` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/masterclass/chapter-3` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/masterclass/chapter-4` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/masterclass/chapter-5` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/masterclass/chapter-6` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/masterclass/chapter-7` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/masterclass/chapter-8` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/masterclass/chapter-9` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/masterclass/chapter-10` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/masterclass/chapter-11` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/masterclass/chapter-12` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/masterclass/chapter-13` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/masterclass/chapter-14` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/masterclass/chapter-15` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/masterclass/chapter-16` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/masterclass/chapter-17` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/masterclass/chapter-18` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/masterclass/chapter-19` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/masterclass/chapter-20` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/masterclass/chapter-21` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/masterclass/chapter-22` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/masterclass/chapter-23` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/overview` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/bash-automation` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/ansible-basics` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/inventory-ad-hoc` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/playbooks` | FIX · review pending | Meaning and layout require review | Pending |
| `automation/recap` | FIX · review pending | Meaning and layout require review | Pending |

## Pilot and baseline

Stage dropped links that collapsed to zero length when landscape routing bounds overlapped. Three reported routes now have explicit numbered paths, and BIOS and UEFI never connect to each other. The Basics audit ran 240 route/profile checks and recorded 102 findings in the label and geometry pass. Reports and contact sheets are in `/tmp/linux-theory-image-qa`. No content passes are assumed from those checks. Baseline 1128 tests passed. After the changes 1129 tests passed and the build succeeded.

## Resume

Finish the Basics content and responsive review before the approval checkpoint.

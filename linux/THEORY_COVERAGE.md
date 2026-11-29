# Linux Theory coverage

Phase 1 audit. The reader combines Interactive lesson notes and summaries, selected LearnHub guide pages, and dedicated masterclasses. Legacy m01–m16 pages remain in the extended library. This is a checklist audit of the mapped reading pages. It does not certify every statement in the extended library. The source order places Web Server at 28, Namespaces at 29 and Control Groups at 30.

225 topic checks across 32 sections. 209 covered, 14 thin, 1 missing and 1 wrong.

## Ranked coverage

| Section | Catalog entries | Covered | Thin | Missing | Wrong |
| --- | ---: | ---: | ---: | ---: | ---: |
| 11. File System Management | 49 | 7 | 3 | 0 | 0 |
| 1. Linux Basics | 48 | 5 | 1 | 0 | 1 |
| 12. LVM Management | 26 | 6 | 1 | 1 | 0 |
| 2. Linux Commands | 23 | 8 | 2 | 0 | 0 |
| 3. File and Directory Management | 64 | 8 | 1 | 0 | 0 |
| 5. Group Management | 39 | 2 | 1 | 0 | 0 |
| 9. Package Management | 91 | 7 | 1 | 0 | 0 |
| 10. Disk Management | 61 | 5 | 1 | 0 | 0 |
| 20. Firewall Management | 26 | 5 | 1 | 0 | 0 |
| 31. Containers | 35 | 6 | 1 | 0 | 0 |
| 32. Linux Automation | 31 | 7 | 1 | 0 | 0 |
| 4. User Management | 72 | 9 | 0 | 0 | 0 |
| 6. File Permissions | 58 | 8 | 0 | 0 | 0 |
| 7. Process Management | 82 | 8 | 0 | 0 | 0 |
| 8. Service Management | 74 | 6 | 0 | 0 | 0 |
| 13. Networking | 109 | 9 | 0 | 0 | 0 |
| 14. SSH and Remote Access | 54 | 7 | 0 | 0 | 0 |
| 15. Shell Scripting | 36 | 6 | 0 | 0 | 0 |
| 16. Job Scheduling | 25 | 5 | 0 | 0 | 0 |
| 17. Log Management | 25 | 5 | 0 | 0 | 0 |
| 18. System Monitoring | 28 | 7 | 0 | 0 | 0 |
| 19. Security Management | 29 | 6 | 0 | 0 | 0 |
| 21. Boot Management | 28 | 6 | 0 | 0 | 0 |
| 22. Kernel Management | 28 | 6 | 0 | 0 | 0 |
| 23. Storage and Swap | 30 | 5 | 0 | 0 | 0 |
| 24. Backup and Restore | 28 | 7 | 0 | 0 | 0 |
| 25. Text Processing | 31 | 9 | 0 | 0 | 0 |
| 26. Environment Variables | 29 | 6 | 0 | 0 | 0 |
| 27. Linux Troubleshooting | 33 | 7 | 0 | 0 | 0 |
| 28. Web Server Management | 28 | 7 | 0 | 0 | 0 |
| 29. Linux Namespaces | 25 | 7 | 0 | 0 | 0 |
| 30. Control Groups (cgroups) | 23 | 7 | 0 | 0 | 0 |

### 1. Linux Basics

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | OS and hardware | [Operating System Core Responsibilities](http://127.0.0.1:4191/linux/#/practice/theory/basics/guide/foundations/subtopic-1/s1-scene-3) | Covered | Explanation and example present. |
| Basic | kernel | [Build Kernel Architecture Layers](http://127.0.0.1:4191/linux/#/practice/theory/basics/guide/foundations/subtopic-3/s3-scene-1) | Covered | Explanation and example present. |
| Basic | shell | [The shell](http://127.0.0.1:4191/linux/#/practice/theory/basics/the-shell) | Covered | Explanation and example present. |
| Core | distributions | [Major Linux Distributions & Family Tree](http://127.0.0.1:4191/linux/#/practice/theory/basics/guide/foundations/subtopic-2/s2-scene-3) | Covered | Explanation and example present. |
| Core | filesystem | [Everything is a file](http://127.0.0.1:4191/linux/#/practice/theory/basics/everything-is-a-file) | Covered | Explanation and example present. |
| Core | users | [Users & privileges](http://127.0.0.1:4191/linux/#/practice/theory/basics/users-privileges) | Thin | Add an identity verification and common mistakes exercise. |
| Advanced | system calls | [The System Call Lifecycle: Reading a File](http://127.0.0.1:4191/linux/#/practice/theory/basics/guide/foundations/subtopic-3/s3-scene-2) | Wrong | The “8 exact steps” file read implies physical disk I/O. Reads may be served from the page cache. [Kernel page cache](https://docs.kernel.org/mm/page_cache.html) |

### 2. Linux Commands

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | syntax | [Overview](http://127.0.0.1:4191/linux/#/practice/theory/commands/overview) | Thin | The prompt exercise corrects a misspelling. Add arguments, options, and the option terminator. |
| Basic | help | [man & --help](http://127.0.0.1:4191/linux/#/practice/theory/commands/man-help) | Covered | Explanation and example present. |
| Basic | navigation | [cd & paths](http://127.0.0.1:4191/linux/#/practice/theory/commands/cd-paths) | Covered | Explanation and example present. |
| Core | pipes | [Pipes & redirection](http://127.0.0.1:4191/linux/#/practice/theory/commands/pipes-redirection) | Covered | Explanation and example present. |
| Core | redirection | [Pipes & redirection](http://127.0.0.1:4191/linux/#/practice/theory/commands/pipes-redirection) | Covered | Explanation and example present. |
| Core | wildcards | [Wildcards & quoting](http://127.0.0.1:4191/linux/#/practice/theory/commands/wildcards-quoting) | Covered | Explanation and example present. |
| Core | quoting | [Wildcards & quoting](http://127.0.0.1:4191/linux/#/practice/theory/commands/wildcards-quoting) | Covered | Explanation and example present. |
| Advanced | expansion | [Wildcards & quoting](http://127.0.0.1:4191/linux/#/practice/theory/commands/wildcards-quoting) | Thin | Globs are worked through. Add parameter expansion and word splitting with quoted and unquoted examples. |
| Advanced | exit status | [history & exit codes](http://127.0.0.1:4191/linux/#/practice/theory/commands/history-exit-codes) | Covered | Explanation and example present. |
| Advanced | chaining | [Chaining & shortcuts](http://127.0.0.1:4191/linux/#/practice/theory/commands/chaining-shortcuts) | Covered | Explanation and example present. |

### 3. File and Directory Management

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | create | [Create an empty file](http://127.0.0.1:4191/linux/#/practice/theory/files/guide/m02/p3/s1) | Covered | Explanation and example present. |
| Basic | copy | [Basic cp](http://127.0.0.1:4191/linux/#/practice/theory/files/guide/m02/p5/s1) | Covered | Explanation and example present. |
| Basic | move | [How mv works internally](http://127.0.0.1:4191/linux/#/practice/theory/files/guide/m02/p6/s1) | Covered | Explanation and example present. |
| Basic | delete | [Delete a file](http://127.0.0.1:4191/linux/#/practice/theory/files/guide/m02/p7/s1) | Covered | Explanation and example present. |
| Core | find | [find with safe actions](http://127.0.0.1:4191/linux/#/practice/theory/files/guide/m02/p8/s2) | Covered | Explanation and example present. |
| Core | links | [Hard links](http://127.0.0.1:4191/linux/#/practice/theory/files/guide/m02/p9/s1) | Covered | Explanation and example present. |
| Core | archives | [Archive: tar & gzip](http://127.0.0.1:4191/linux/#/practice/theory/files/archive-tar-gzip) | Thin | Creation and listing are shown. Add an isolated restore and content verification. |
| Advanced | inodes | [What is an inode?](http://127.0.0.1:4191/linux/#/practice/theory/files/guide/m02/p1/s2) | Covered | Explanation and example present. |
| Advanced | attributes | [Immutable attribute (+i)](http://127.0.0.1:4191/linux/#/practice/theory/files/guide/m02/p10/s2) | Covered | Explanation and example present. |

### 4. User Management

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | accounts | [What is a Linux user?](http://127.0.0.1:4191/linux/#/practice/theory/users/guide/m01/p1/s1) | Covered | Explanation and example present. |
| Basic | account files | [/etc/passwd explained](http://127.0.0.1:4191/linux/#/practice/theory/users/guide/m01/p5/s1) | Covered | Explanation and example present. |
| Core | add | [The useradd command](http://127.0.0.1:4191/linux/#/practice/theory/users/guide/m01/p2/s1) | Covered | Explanation and example present. |
| Core | modify | [Modify an existing user](http://127.0.0.1:4191/linux/#/practice/theory/users/guide/m01/p3/s1) | Covered | Explanation and example present. |
| Core | lock | [Lock a user account](http://127.0.0.1:4191/linux/#/practice/theory/users/guide/m01/p3/s2) | Covered | Explanation and example present. |
| Core | remove | [Delete a user](http://127.0.0.1:4191/linux/#/practice/theory/users/guide/m01/p3/s3) | Covered | Explanation and example present. |
| Core | passwords | [Set or change passwords](http://127.0.0.1:4191/linux/#/practice/theory/users/guide/m01/p6/s1) | Covered | Explanation and example present. |
| Advanced | sudo | [Understanding /etc/sudoers](http://127.0.0.1:4191/linux/#/practice/theory/users/guide/m01/p8/s4) | Covered | Explanation and example present. |
| Advanced | PAM | [Password quality with pam_pwquality](http://127.0.0.1:4191/linux/#/practice/theory/users/guide/m01/p7/s2) | Covered | Explanation and example present. |

### 5. Group Management

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | primary and supplementary | [Primary vs supplementary groups](http://127.0.0.1:4191/linux/#/practice/theory/groups/guide/m01/p1/s5) | Covered | Explanation and example present. |
| Core | manage membership | [Add users to groups](http://127.0.0.1:4191/linux/#/practice/theory/groups/guide/m01/p4/s2) | Covered | Explanation and example present. |
| Advanced | shared directories | [Shared directories](http://127.0.0.1:4191/linux/#/practice/theory/groups/shared-directories) | Thin | The notes show setgid syntax. Add an inheritance test using two users and show how umask affects the second user. |

### 6. File Permissions

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | rwx | [Permission values](http://127.0.0.1:4191/linux/#/practice/theory/permissions/guide/m03/p1/s2) | Covered | Explanation and example present. |
| Core | chmod | [Numeric mode](http://127.0.0.1:4191/linux/#/practice/theory/permissions/guide/m03/p3/s1) | Covered | Explanation and example present. |
| Core | chown | [Basic syntax](http://127.0.0.1:4191/linux/#/practice/theory/permissions/guide/m03/p4/s1) | Covered | Explanation and example present. |
| Core | umask | [How umask works](http://127.0.0.1:4191/linux/#/practice/theory/permissions/guide/m03/p6/s2) | Covered | Explanation and example present. |
| Advanced | SUID | [SUID](http://127.0.0.1:4191/linux/#/practice/theory/permissions/guide/m03/p8/s1) | Covered | Explanation and example present. |
| Advanced | SGID | [SGID](http://127.0.0.1:4191/linux/#/practice/theory/permissions/guide/m03/p8/s2) | Covered | Explanation and example present. |
| Advanced | sticky | [Sticky bit](http://127.0.0.1:4191/linux/#/practice/theory/permissions/guide/m03/p8/s3) | Covered | Explanation and example present. |
| Advanced | ACLs | [Grant access to a specific user](http://127.0.0.1:4191/linux/#/practice/theory/permissions/guide/m03/p7/s2) | Covered | Explanation and example present. |

### 7. Process Management

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | PID | [Process hierarchy](http://127.0.0.1:4191/linux/#/practice/theory/processes/guide/m04/p2/s1) | Covered | Explanation and example present. |
| Basic | states | [Process states & the PID tree](http://127.0.0.1:4191/linux/#/practice/theory/processes/process-states-the-pid-tree) | Covered | Explanation and example present. |
| Core | ps | [Understanding ps aux](http://127.0.0.1:4191/linux/#/practice/theory/processes/guide/m04/p4/s2) | Covered | Explanation and example present. |
| Core | top | [Interactive top shortcuts](http://127.0.0.1:4191/linux/#/practice/theory/processes/guide/m04/p5/s2) | Covered | Explanation and example present. |
| Core | signals | [kill examples](http://127.0.0.1:4191/linux/#/practice/theory/processes/guide/m04/p7/s2) | Covered | Explanation and example present. |
| Core | jobs | [Jobs: fg & bg](http://127.0.0.1:4191/linux/#/practice/theory/processes/jobs-fg-bg) | Covered | Explanation and example present. |
| Advanced | priority | [Start a process with a nice value](http://127.0.0.1:4191/linux/#/practice/theory/processes/guide/m04/p10/s2) | Covered | Explanation and example present. |
| Advanced | /proc | [File descriptors](http://127.0.0.1:4191/linux/#/practice/theory/processes/guide/m04/p11/s1) | Covered | Explanation and example present. |

### 8. Service Management

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | systemd | [systemd architecture](http://127.0.0.1:4191/linux/#/practice/theory/services/guide/m08/p2/s1) | Covered | Explanation and example present. |
| Basic | systemctl | [Start a service](http://127.0.0.1:4191/linux/#/practice/theory/services/guide/m08/p3/s1) | Covered | Explanation and example present. |
| Core | units | [Example service file](http://127.0.0.1:4191/linux/#/practice/theory/services/guide/m08/p6/s2) | Covered | Explanation and example present. |
| Core | logs | [View service logs](http://127.0.0.1:4191/linux/#/practice/theory/services/guide/m08/p8/s1) | Covered | Explanation and example present. |
| Advanced | dependencies | [After= vs Requires= vs Wants=](http://127.0.0.1:4191/linux/#/practice/theory/services/guide/m08/p11/s1) | Covered | Explanation and example present. |
| Advanced | hardening | [Inspect security posture](http://127.0.0.1:4191/linux/#/practice/theory/services/guide/m08/p12/s1) | Covered | Explanation and example present. |

### 9. Package Management

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | repositories | [Ubuntu repository configuration](http://127.0.0.1:4191/linux/#/practice/theory/packages/guide/m05/p12/s1) | Covered | Explanation and example present. |
| Core | apt | [Install packages](http://127.0.0.1:4191/linux/#/practice/theory/packages/guide/m05/p3/s2) | Covered | Explanation and example present. |
| Core | dnf | [Install packages](http://127.0.0.1:4191/linux/#/practice/theory/packages/guide/m05/p5/s1) | Covered | Explanation and example present. |
| Core | rpm | [Query installed packages](http://127.0.0.1:4191/linux/#/practice/theory/packages/guide/m05/p6/s1) | Covered | Explanation and example present. |
| Core | dpkg | [Install a .deb package](http://127.0.0.1:4191/linux/#/practice/theory/packages/guide/m05/p4/s1) | Covered | Explanation and example present. |
| Advanced | pinning | [Version selection strategies](http://127.0.0.1:4191/linux/#/practice/theory/packages/guide/m05/p11/s1) | Covered | Explanation and example present. |
| Advanced | signing | [Verify package signatures](http://127.0.0.1:4191/linux/#/practice/theory/packages/guide/m05/p6/s5) | Covered | Explanation and example present. |
| Advanced | rollback | [Recommended patching lifecycle](http://127.0.0.1:4191/linux/#/practice/theory/packages/guide/m05/p13/s1) | Thin | A patch policy mentions recovery. Add a version-aware rollback verification for each package family. |

### 10. Disk Management

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | devices | [lsblk](http://127.0.0.1:4191/linux/#/practice/theory/disks/guide/m06/p2/s1) | Covered | Explanation and example present. |
| Core | partitions | [Create a partition — disposable disk only](http://127.0.0.1:4191/linux/#/practice/theory/disks/guide/m06/p4/s2) | Covered | Explanation and example present. |
| Core | MBR | [MBR vs GPT](http://127.0.0.1:4191/linux/#/practice/theory/disks/mbr-vs-gpt) | Covered | Explanation and example present. |
| Core | GPT | [What happens when creating a partition?](http://127.0.0.1:4191/linux/#/practice/theory/disks/guide/m06/p3/s1) | Covered | Explanation and example present. |
| Advanced | alignment | [fdisk vs parted](http://127.0.0.1:4191/linux/#/practice/theory/disks/guide/m06/p5/s1) | Thin | Optimal alignment is used by parted. Add sector topology interpretation and an explicit alignment check. |
| Advanced | RAID | [Create RAID 1 — disposable disks only](http://127.0.0.1:4191/linux/#/practice/theory/disks/guide/m06/p12/s2) | Covered | Explanation and example present. |

### 11. File System Management

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | tree | [The / tree](http://127.0.0.1:4191/linux/#/practice/theory/filesystems/the-tree) | Covered | Explanation and example present. |
| Basic | types | [ext4](http://127.0.0.1:4191/linux/#/practice/theory/filesystems/guide/m06/p6/s1) | Covered | Explanation and example present. |
| Core | mkfs | [mkfs](http://127.0.0.1:4191/linux/#/practice/theory/filesystems/mkfs) | Covered | Explanation and example present. |
| Core | mount | [Mount a filesystem](http://127.0.0.1:4191/linux/#/practice/theory/filesystems/guide/m06/p7/s2) | Covered | Explanation and example present. |
| Core | fstab | [Safe configuration procedure](http://127.0.0.1:4191/linux/#/practice/theory/filesystems/guide/m06/p8/s2) | Covered | Explanation and example present. |
| Core | df | [df](http://127.0.0.1:4191/linux/#/practice/theory/filesystems/guide/m06/p13/s1) | Covered | Explanation and example present. |
| Core | du | [du](http://127.0.0.1:4191/linux/#/practice/theory/filesystems/guide/m06/p13/s2) | Covered | Explanation and example present. |
| Advanced | fsck | [fsck](http://127.0.0.1:4191/linux/#/practice/theory/filesystems/fsck) | Thin | Add a filesystem-specific read-only check and repair decision flow. |
| Advanced | inodes | [ext4 vs XFS & inodes](http://127.0.0.1:4191/linux/#/practice/theory/filesystems/ext4-vs-xfs-inodes) | Thin | Expand the failed-create diagnosis into an exercise that distinguishes inode exhaustion and byte exhaustion. |
| Advanced | resize | [Resize: resize2fs & xfs_growfs](http://127.0.0.1:4191/linux/#/practice/theory/filesystems/resize-resize2fs-xfs-growfs) | Thin | Expand the ext4 and XFS comparison into pre/post verification and mount-state checks. |

### 12. LVM Management

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | PV | [Physical volumes](http://127.0.0.1:4191/linux/#/practice/theory/lvm/physical-volumes) | Covered | Explanation and example present. |
| Basic | VG | [Volume groups](http://127.0.0.1:4191/linux/#/practice/theory/lvm/volume-groups) | Covered | Explanation and example present. |
| Basic | LV | [Logical volumes](http://127.0.0.1:4191/linux/#/practice/theory/lvm/logical-volumes) | Covered | Explanation and example present. |
| Core | create | [Create an LVM volume — disposable lab disk only](http://127.0.0.1:4191/linux/#/practice/theory/lvm/guide/m06/p9/s5) | Covered | Explanation and example present. |
| Core | extend | [Expand a logical volume](http://127.0.0.1:4191/linux/#/practice/theory/lvm/guide/m06/p9/s6) | Covered | Explanation and example present. |
| Advanced | snapshots | [Example classic LVM snapshot](http://127.0.0.1:4191/linux/#/practice/theory/lvm/guide/m06/p10/s1) | Covered | Explanation and example present. |
| Advanced | move | — | Missing | No worked physical-volume move appears in the selected LVM reading. |
| Advanced | recovery | [Important limitations](http://127.0.0.1:4191/linux/#/practice/theory/lvm/guide/m06/p10/s2) | Thin | Classic snapshot limitations do not teach metadata recovery or a verified restore. |

### 13. Networking

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | IP | [Understand ip addr output](http://127.0.0.1:4191/linux/#/practice/theory/networking/guide/m07/p2/s2) | Covered | Explanation and example present. |
| Basic | ports | [Inspect listening ports with ss](http://127.0.0.1:4191/linux/#/practice/theory/networking/guide/m07/p9/s2) | Covered | Explanation and example present. |
| Basic | DNS | [DNS resolution process](http://127.0.0.1:4191/linux/#/practice/theory/networking/guide/m07/p7/s1) | Covered | Explanation and example present. |
| Core | ip | [Inspect interfaces](http://127.0.0.1:4191/linux/#/practice/theory/networking/guide/m07/p2/s1) | Covered | Explanation and example present. |
| Core | routes | [Inspect routes](http://127.0.0.1:4191/linux/#/practice/theory/networking/guide/m07/p8/s1) | Covered | Explanation and example present. |
| Core | ss | [Inspect listening ports with ss](http://127.0.0.1:4191/linux/#/practice/theory/networking/guide/m07/p9/s2) | Covered | Explanation and example present. |
| Core | ping | [ping](http://127.0.0.1:4191/linux/#/practice/theory/networking/guide/m07/p14/s1) | Covered | Explanation and example present. |
| Advanced | nmcli | [Understand devices vs connections](http://127.0.0.1:4191/linux/#/practice/theory/networking/guide/m07/p6/s2) | Covered | Explanation and example present. |
| Advanced | packet tracing | [Capture ICMP traffic](http://127.0.0.1:4191/linux/#/practice/theory/networking/guide/m07/p15/s2) | Covered | Explanation and example present. |

### 14. SSH and Remote Access

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | connect | [4. Essential SSH commands](http://127.0.0.1:4191/linux/#/practice/theory/ssh/masterclass/chapter-4) | Covered | Explanation and example present. |
| Core | keys | [5. SSH key-based authentication](http://127.0.0.1:4191/linux/#/practice/theory/ssh/masterclass/chapter-5) | Covered | Explanation and example present. |
| Core | scp | [8. SCP — Secure file copying](http://127.0.0.1:4191/linux/#/practice/theory/ssh/masterclass/chapter-8) | Covered | Explanation and example present. |
| Core | sftp | [9. SFTP — SSH File Transfer Protocol](http://127.0.0.1:4191/linux/#/practice/theory/ssh/masterclass/chapter-9) | Covered | Explanation and example present. |
| Core | config | [6. SSH client and server configuration](http://127.0.0.1:4191/linux/#/practice/theory/ssh/masterclass/chapter-6) | Covered | Explanation and example present. |
| Advanced | forwarding | [10. SSH tunneling and port forwarding](http://127.0.0.1:4191/linux/#/practice/theory/ssh/masterclass/chapter-10) | Covered | Explanation and example present. |
| Advanced | hardening | [7. SSH security in production](http://127.0.0.1:4191/linux/#/practice/theory/ssh/masterclass/chapter-7) | Covered | Explanation and example present. |

### 15. Shell Scripting

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | variables | [3. Variables in Bash](http://127.0.0.1:4191/linux/#/practice/theory/scripting/masterclass/chapter-3) | Covered | Explanation and example present. |
| Core | conditions | [4. Operators and conditional statements](http://127.0.0.1:4191/linux/#/practice/theory/scripting/masterclass/chapter-4) | Covered | Explanation and example present. |
| Core | loops | [5. Loops in shell scripting](http://127.0.0.1:4191/linux/#/practice/theory/scripting/masterclass/chapter-5) | Covered | Explanation and example present. |
| Core | functions | [6. Bash functions](http://127.0.0.1:4191/linux/#/practice/theory/scripting/masterclass/chapter-6) | Covered | Explanation and example present. |
| Advanced | error handling | [9. Exit codes and error handling](http://127.0.0.1:4191/linux/#/practice/theory/scripting/masterclass/chapter-9) | Covered | Explanation and example present. |
| Advanced | traps | [9. Exit codes and error handling](http://127.0.0.1:4191/linux/#/practice/theory/scripting/masterclass/chapter-9) | Covered | Explanation and example present. |

### 16. Job Scheduling

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | cron | [2. Cron — Recurring job scheduling](http://127.0.0.1:4191/linux/#/practice/theory/scheduling/masterclass/chapter-2) | Covered | Explanation and example present. |
| Core | at | [4. One-time scheduling with `at`](http://127.0.0.1:4191/linux/#/practice/theory/scheduling/masterclass/chapter-4) | Covered | Explanation and example present. |
| Core | timers | [6. systemd timers — Production-oriented scheduling](http://127.0.0.1:4191/linux/#/practice/theory/scheduling/masterclass/chapter-6) | Covered | Explanation and example present. |
| Advanced | missed runs | [5. Anacron — Handling missed recurring jobs](http://127.0.0.1:4191/linux/#/practice/theory/scheduling/masterclass/chapter-5) | Covered | Explanation and example present. |
| Advanced | locking | [8. Preventing duplicate executions](http://127.0.0.1:4191/linux/#/practice/theory/scheduling/masterclass/chapter-8) | Covered | Explanation and example present. |

### 17. Log Management

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | locations | [2. Understanding `/var/log`](http://127.0.0.1:4191/linux/#/practice/theory/logs/masterclass/chapter-2) | Covered | Explanation and example present. |
| Core | journalctl | [4. `journalctl` — Advanced log investigation](http://127.0.0.1:4191/linux/#/practice/theory/logs/masterclass/chapter-4) | Covered | Explanation and example present. |
| Core | rsyslog | [6. Traditional syslog and rsyslog](http://127.0.0.1:4191/linux/#/practice/theory/logs/masterclass/chapter-6) | Covered | Explanation and example present. |
| Advanced | rotation | [7. Log rotation with logrotate](http://127.0.0.1:4191/linux/#/practice/theory/logs/masterclass/chapter-7) | Covered | Explanation and example present. |
| Advanced | forwarding | [11. Centralized logging architecture](http://127.0.0.1:4191/linux/#/practice/theory/logs/masterclass/chapter-11) | Covered | Explanation and example present. |

### 18. System Monitoring

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | load | [2. CPU monitoring](http://127.0.0.1:4191/linux/#/practice/theory/monitoring/masterclass/chapter-2) | Covered | Explanation and example present. |
| Basic | memory | [3. Memory and swap monitoring](http://127.0.0.1:4191/linux/#/practice/theory/monitoring/masterclass/chapter-3) | Covered | Explanation and example present. |
| Core | vmstat | [3. Memory and swap monitoring](http://127.0.0.1:4191/linux/#/practice/theory/monitoring/masterclass/chapter-3) | Covered | Explanation and example present. |
| Core | iostat | [5. Disk I/O performance monitoring](http://127.0.0.1:4191/linux/#/practice/theory/monitoring/masterclass/chapter-5) | Covered | Explanation and example present. |
| Core | top | [2. CPU monitoring](http://127.0.0.1:4191/linux/#/practice/theory/monitoring/masterclass/chapter-2) | Covered | Explanation and example present. |
| Advanced | baselines | [14. Production troubleshooting and root cause analysis](http://127.0.0.1:4191/linux/#/practice/theory/monitoring/masterclass/chapter-14) | Covered | Explanation and example present. |
| Advanced | alerting | [13. Alerting and SRE monitoring](http://127.0.0.1:4191/linux/#/practice/theory/monitoring/masterclass/chapter-13) | Covered | Explanation and example present. |

### 19. Security Management

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | least privilege | [1. Linux security fundamentals](http://127.0.0.1:4191/linux/#/practice/theory/security/masterclass/chapter-1) | Covered | Explanation and example present. |
| Core | sudo | [2. Linux user and identity security](http://127.0.0.1:4191/linux/#/practice/theory/security/masterclass/chapter-2) | Covered | Explanation and example present. |
| Core | updates | [10. Vulnerability management and patching](http://127.0.0.1:4191/linux/#/practice/theory/security/masterclass/chapter-10) | Covered | Explanation and example present. |
| Advanced | SELinux | [7. SELinux and AppArmor](http://127.0.0.1:4191/linux/#/practice/theory/security/masterclass/chapter-7) | Covered | Explanation and example present. |
| Advanced | AppArmor | [7. SELinux and AppArmor](http://127.0.0.1:4191/linux/#/practice/theory/security/masterclass/chapter-7) | Covered | Explanation and example present. |
| Advanced | auditing | [9. Security logging and auditing](http://127.0.0.1:4191/linux/#/practice/theory/security/masterclass/chapter-9) | Covered | Explanation and example present. |

### 20. Firewall Management

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | ports | [2. TCP, UDP, ports, and connection tracking](http://127.0.0.1:4191/linux/#/practice/theory/firewall/masterclass/chapter-2) | Covered | Explanation and example present. |
| Basic | policy | [8. Designing production firewall policies](http://127.0.0.1:4191/linux/#/practice/theory/firewall/masterclass/chapter-8) | Covered | Explanation and example present. |
| Core | firewalld | [5. firewalld — Zone-based firewall management](http://127.0.0.1:4191/linux/#/practice/theory/firewall/masterclass/chapter-5) | Covered | Explanation and example present. |
| Core | ufw | [4. UFW — Ubuntu firewall management](http://127.0.0.1:4191/linux/#/practice/theory/firewall/masterclass/chapter-4) | Covered | Explanation and example present. |
| Advanced | nftables | [6. nftables — Modern Linux packet filtering](http://127.0.0.1:4191/linux/#/practice/theory/firewall/masterclass/chapter-6) | Covered | Explanation and example present. |
| Advanced | NAT | [6. nftables — Modern Linux packet filtering](http://127.0.0.1:4191/linux/#/practice/theory/firewall/masterclass/chapter-6) | Thin | Add a verification flow that distinguishes address translation and forwarding policy. |

### 21. Boot Management

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | firmware | [2. BIOS vs UEFI](http://127.0.0.1:4191/linux/#/practice/theory/boot/masterclass/chapter-2) | Covered | Explanation and example present. |
| Basic | GRUB | [3. Bootloaders and GRUB](http://127.0.0.1:4191/linux/#/practice/theory/boot/masterclass/chapter-3) | Covered | Explanation and example present. |
| Core | kernel | [4. Linux kernel initialization](http://127.0.0.1:4191/linux/#/practice/theory/boot/masterclass/chapter-4) | Covered | Explanation and example present. |
| Core | initramfs | [5. initramfs — Initial RAM filesystem](http://127.0.0.1:4191/linux/#/practice/theory/boot/masterclass/chapter-5) | Covered | Explanation and example present. |
| Core | targets | [7. systemd targets — Controlling startup modes](http://127.0.0.1:4191/linux/#/practice/theory/boot/masterclass/chapter-7) | Covered | Explanation and example present. |
| Advanced | recovery | [14. Recovery techniques for unbootable Linux systems](http://127.0.0.1:4191/linux/#/practice/theory/boot/masterclass/chapter-14) | Covered | Explanation and example present. |

### 22. Kernel Management

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | version | [3. Understanding kernel versions](http://127.0.0.1:4191/linux/#/practice/theory/kernel/masterclass/chapter-3) | Covered | Explanation and example present. |
| Basic | modules | [5. Kernel module management](http://127.0.0.1:4191/linux/#/practice/theory/kernel/masterclass/chapter-5) | Covered | Explanation and example present. |
| Core | modprobe | [5. Kernel module management](http://127.0.0.1:4191/linux/#/practice/theory/kernel/masterclass/chapter-5) | Covered | Explanation and example present. |
| Core | sysctl | [6. Kernel parameters and `sysctl`](http://127.0.0.1:4191/linux/#/practice/theory/kernel/masterclass/chapter-6) | Covered | Explanation and example present. |
| Advanced | parameters | [6. Kernel parameters and `sysctl`](http://127.0.0.1:4191/linux/#/practice/theory/kernel/masterclass/chapter-6) | Covered | Explanation and example present. |
| Advanced | dmesg | [15. Kernel troubleshooting — Production incidents](http://127.0.0.1:4191/linux/#/practice/theory/kernel/masterclass/chapter-15) | Covered | Explanation and example present. |

### 23. Storage and Swap

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | purpose | [7. What is swap memory?](http://127.0.0.1:4191/linux/#/practice/theory/swap/masterclass/chapter-7) | Covered | Explanation and example present. |
| Core | partition | [10. Swap partition management](http://127.0.0.1:4191/linux/#/practice/theory/swap/masterclass/chapter-10) | Covered | Explanation and example present. |
| Core | file | [9. Creating a swap file](http://127.0.0.1:4191/linux/#/practice/theory/swap/masterclass/chapter-9) | Covered | Explanation and example present. |
| Advanced | swappiness | [12. Swappiness and memory tuning](http://127.0.0.1:4191/linux/#/practice/theory/swap/masterclass/chapter-12) | Covered | Explanation and example present. |
| Advanced | pressure | [13. Memory pressure, swapping, and the OOM killer](http://127.0.0.1:4191/linux/#/practice/theory/swap/masterclass/chapter-13) | Covered | Explanation and example present. |

### 24. Backup and Restore

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | strategy | [1. What is a backup?](http://127.0.0.1:4191/linux/#/practice/theory/backup/masterclass/chapter-1) | Covered | Explanation and example present. |
| Core | tar | [4. Linux backups using `tar`](http://127.0.0.1:4191/linux/#/practice/theory/backup/masterclass/chapter-4) | Covered | Explanation and example present. |
| Core | gzip | [4. Linux backups using `tar`](http://127.0.0.1:4191/linux/#/practice/theory/backup/masterclass/chapter-4) | Covered | Explanation and example present. |
| Core | rsync | [5. `rsync` — Incremental file synchronization](http://127.0.0.1:4191/linux/#/practice/theory/backup/masterclass/chapter-5) | Covered | Explanation and example present. |
| Advanced | incremental | [5. `rsync` — Incremental file synchronization](http://127.0.0.1:4191/linux/#/practice/theory/backup/masterclass/chapter-5) | Covered | Explanation and example present. |
| Advanced | restore testing | [12. Restore procedures — From backup to working application](http://127.0.0.1:4191/linux/#/practice/theory/backup/masterclass/chapter-12) | Covered | Explanation and example present. |
| Advanced | RPO and RTO | [3. RPO and RTO — The two most important recovery objectives](http://127.0.0.1:4191/linux/#/practice/theory/backup/masterclass/chapter-3) | Covered | Explanation and example present. |

### 25. Text Processing

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | head | [3. Viewing and inspecting files](http://127.0.0.1:4191/linux/#/practice/theory/text/masterclass/chapter-3) | Covered | Explanation and example present. |
| Basic | tail | [3. Viewing and inspecting files](http://127.0.0.1:4191/linux/#/practice/theory/text/masterclass/chapter-3) | Covered | Explanation and example present. |
| Basic | grep | [4. `grep` — Search and filter text](http://127.0.0.1:4191/linux/#/practice/theory/text/masterclass/chapter-4) | Covered | Explanation and example present. |
| Core | cut | [8. `cut` — Extract columns and fields](http://127.0.0.1:4191/linux/#/practice/theory/text/masterclass/chapter-8) | Covered | Explanation and example present. |
| Core | sort | [9. Sorting, counting, and identifying duplicates](http://127.0.0.1:4191/linux/#/practice/theory/text/masterclass/chapter-9) | Covered | Explanation and example present. |
| Core | uniq | [9. Sorting, counting, and identifying duplicates](http://127.0.0.1:4191/linux/#/practice/theory/text/masterclass/chapter-9) | Covered | Explanation and example present. |
| Advanced | awk | [7. `awk` — Field processing and aggregation](http://127.0.0.1:4191/linux/#/practice/theory/text/masterclass/chapter-7) | Covered | Explanation and example present. |
| Advanced | sed | [6. `sed` — Stream editor](http://127.0.0.1:4191/linux/#/practice/theory/text/masterclass/chapter-6) | Covered | Explanation and example present. |
| Advanced | regular expressions | [5. Regular expressions](http://127.0.0.1:4191/linux/#/practice/theory/text/masterclass/chapter-5) | Covered | Explanation and example present. |

### 26. Environment Variables

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | variables | [1. What are environment variables?](http://127.0.0.1:4191/linux/#/practice/theory/env/masterclass/chapter-1) | Covered | Explanation and example present. |
| Basic | PATH | [6. PATH management](http://127.0.0.1:4191/linux/#/practice/theory/env/masterclass/chapter-6) | Covered | Explanation and example present. |
| Core | export | [2. Shell variables vs environment variables](http://127.0.0.1:4191/linux/#/practice/theory/env/masterclass/chapter-2) | Covered | Explanation and example present. |
| Core | startup files | [5. Persistent environment variables](http://127.0.0.1:4191/linux/#/practice/theory/env/masterclass/chapter-5) | Covered | Explanation and example present. |
| Advanced | service environments | [8. Environment variables in systemd services](http://127.0.0.1:4191/linux/#/practice/theory/env/masterclass/chapter-8) | Covered | Explanation and example present. |
| Advanced | cron environments | [16. Production troubleshooting scenarios](http://127.0.0.1:4191/linux/#/practice/theory/env/masterclass/chapter-16) | Covered | Explanation and example present. |

### 27. Linux Troubleshooting

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | method | [2. The professional Linux troubleshooting methodology](http://127.0.0.1:4191/linux/#/practice/theory/troubleshooting/masterclass/chapter-2) | Covered | Explanation and example present. |
| Core | CPU | [4. CPU troubleshooting](http://127.0.0.1:4191/linux/#/practice/theory/troubleshooting/masterclass/chapter-4) | Covered | Explanation and example present. |
| Core | memory | [5. Memory, swap, and OOM troubleshooting](http://127.0.0.1:4191/linux/#/practice/theory/troubleshooting/masterclass/chapter-5) | Covered | Explanation and example present. |
| Core | disk | [6. Disk and filesystem troubleshooting](http://127.0.0.1:4191/linux/#/practice/theory/troubleshooting/masterclass/chapter-6) | Covered | Explanation and example present. |
| Core | network | [9. Network troubleshooting — Layer-by-layer diagnosis](http://127.0.0.1:4191/linux/#/practice/theory/troubleshooting/masterclass/chapter-9) | Covered | Explanation and example present. |
| Core | services | [8. systemd service troubleshooting](http://127.0.0.1:4191/linux/#/practice/theory/troubleshooting/masterclass/chapter-8) | Covered | Explanation and example present. |
| Advanced | root cause | [18. Root cause analysis (RCA)](http://127.0.0.1:4191/linux/#/practice/theory/troubleshooting/masterclass/chapter-18) | Covered | Explanation and example present. |

### 28. Web Server Management

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | HTTP | [1. What is a web server?](http://127.0.0.1:4191/linux/#/practice/theory/webserver/masterclass/chapter-1) | Covered | Explanation and example present. |
| Core | Nginx | [4. Install and manage Nginx](http://127.0.0.1:4191/linux/#/practice/theory/webserver/masterclass/chapter-4) | Covered | Explanation and example present. |
| Core | Apache | [11. Apache HTTP Server management](http://127.0.0.1:4191/linux/#/practice/theory/webserver/masterclass/chapter-11) | Covered | Explanation and example present. |
| Core | proxy | [8. Nginx as a reverse proxy](http://127.0.0.1:4191/linux/#/practice/theory/webserver/masterclass/chapter-8) | Covered | Explanation and example present. |
| Advanced | TLS | [9. HTTPS and TLS certificate management](http://127.0.0.1:4191/linux/#/practice/theory/webserver/masterclass/chapter-9) | Covered | Explanation and example present. |
| Advanced | tuning | [14. Web server performance and tuning](http://127.0.0.1:4191/linux/#/practice/theory/webserver/masterclass/chapter-14) | Covered | Explanation and example present. |
| Advanced | logs | [13. Nginx access logs and error logs](http://127.0.0.1:4191/linux/#/practice/theory/webserver/masterclass/chapter-13) | Covered | Explanation and example present. |

### 29. Linux Namespaces

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | concept | [1. What are Linux namespaces?](http://127.0.0.1:4191/linux/#/practice/theory/namespaces/masterclass/chapter-1) | Covered | Explanation and example present. |
| Core | PID | [7. PID namespace — Process isolation](http://127.0.0.1:4191/linux/#/practice/theory/namespaces/masterclass/chapter-7) | Covered | Explanation and example present. |
| Core | mount | [8. Mount namespace — Filesystem mount isolation](http://127.0.0.1:4191/linux/#/practice/theory/namespaces/masterclass/chapter-8) | Covered | Explanation and example present. |
| Core | network | [9. Network namespace — Network stack isolation](http://127.0.0.1:4191/linux/#/practice/theory/namespaces/masterclass/chapter-9) | Covered | Explanation and example present. |
| Core | user | [10. User namespace — User and privilege isolation](http://127.0.0.1:4191/linux/#/practice/theory/namespaces/masterclass/chapter-10) | Covered | Explanation and example present. |
| Advanced | unshare | [5. Essential namespace management commands](http://127.0.0.1:4191/linux/#/practice/theory/namespaces/masterclass/chapter-5) | Covered | Explanation and example present. |
| Advanced | nsenter | [5. Essential namespace management commands](http://127.0.0.1:4191/linux/#/practice/theory/namespaces/masterclass/chapter-5) | Covered | Explanation and example present. |

### 30. Control Groups (cgroups)

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | concept | [1. What problem do cgroups solve?](http://127.0.0.1:4191/linux/#/practice/theory/cgroups/masterclass/chapter-1) | Covered | Explanation and example present. |
| Core | CPU | [5. CPU controller — Quotas, weights, and throttling](http://127.0.0.1:4191/linux/#/practice/theory/cgroups/masterclass/chapter-5) | Covered | Explanation and example present. |
| Core | memory | [6. Memory controller — Usage, pressure, and OOM](http://127.0.0.1:4191/linux/#/practice/theory/cgroups/masterclass/chapter-6) | Covered | Explanation and example present. |
| Core | I/O | [7. I/O controller — Storage resource control](http://127.0.0.1:4191/linux/#/practice/theory/cgroups/masterclass/chapter-7) | Covered | Explanation and example present. |
| Core | PIDs | [8. PIDs controller — Limit process and thread creation](http://127.0.0.1:4191/linux/#/practice/theory/cgroups/masterclass/chapter-8) | Covered | Explanation and example present. |
| Advanced | systemd limits | [11. systemd and cgroups — How Linux manages service resources](http://127.0.0.1:4191/linux/#/practice/theory/cgroups/masterclass/chapter-11) | Covered | Explanation and example present. |
| Advanced | pressure | [16. Monitoring cgroup health](http://127.0.0.1:4191/linux/#/practice/theory/cgroups/masterclass/chapter-16) | Covered | Explanation and example present. |

### 31. Containers

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | images | [5. Docker images vs containers](http://127.0.0.1:4191/linux/#/practice/theory/containers/masterclass/chapter-5) | Covered | Explanation and example present. |
| Core | Docker | [8. Container lifecycle and Docker commands](http://127.0.0.1:4191/linux/#/practice/theory/containers/masterclass/chapter-8) | Covered | Explanation and example present. |
| Core | volumes | [12. Container storage and persistent volumes](http://127.0.0.1:4191/linux/#/practice/theory/containers/masterclass/chapter-12) | Covered | Explanation and example present. |
| Core | ports | [11. Container networking](http://127.0.0.1:4191/linux/#/practice/theory/containers/masterclass/chapter-11) | Covered | Explanation and example present. |
| Advanced | Compose | [16. Docker Compose — Multi-container applications](http://127.0.0.1:4191/linux/#/practice/theory/containers/masterclass/chapter-16) | Covered | Explanation and example present. |
| Advanced | Podman | [4. Docker architecture: Docker CLI, Docker Engine, containerd and runc](http://127.0.0.1:4191/linux/#/practice/theory/containers/masterclass/chapter-4) | Thin | Podman has a comparison row and a short note. Add a rootless run, storage and port verification example. |
| Advanced | security | [15. Container security](http://127.0.0.1:4191/linux/#/practice/theory/containers/masterclass/chapter-15) | Covered | Explanation and example present. |

### 32. Linux Automation

| Level | Topic | Reading page | Status | Finding |
| --- | --- | --- | --- | --- |
| Basic | why | [1. What is Linux automation?](http://127.0.0.1:4191/linux/#/practice/theory/automation/masterclass/chapter-1) | Covered | Explanation and example present. |
| Core | scripts | [3. Bash scripting for Linux automation](http://127.0.0.1:4191/linux/#/practice/theory/automation/masterclass/chapter-3) | Covered | Explanation and example present. |
| Core | Ansible | [12. Ansible — Automate multiple Linux servers](http://127.0.0.1:4191/linux/#/practice/theory/automation/masterclass/chapter-12) | Covered | Explanation and example present. |
| Core | inventory | [12. Ansible — Automate multiple Linux servers](http://127.0.0.1:4191/linux/#/practice/theory/automation/masterclass/chapter-12) | Covered | Explanation and example present. |
| Core | playbooks | [12. Ansible — Automate multiple Linux servers](http://127.0.0.1:4191/linux/#/practice/theory/automation/masterclass/chapter-12) | Covered | Explanation and example present. |
| Advanced | roles | [23. Final capstone — Production Linux Automation Framework](http://127.0.0.1:4191/linux/#/practice/theory/automation/masterclass/chapter-23) | Thin | The capstone directory layout lists roles. Add a worked role with defaults, a handler and a second-run check. |
| Advanced | secrets | [17. Security in Linux automation](http://127.0.0.1:4191/linux/#/practice/theory/automation/masterclass/chapter-17) | Covered | Explanation and example present. |
| Advanced | idempotency | [5. Idempotency — The foundation of reliable automation](http://127.0.0.1:4191/linux/#/practice/theory/automation/masterclass/chapter-5) | Covered | Explanation and example present. |

## Overlap and placement

- **Duplicate:** The [SSH key primer](http://127.0.0.1:4191/linux/#/practice/theory/ssh/ssh-keys/part-1) and [masterclass key chapter](http://127.0.0.1:4191/linux/#/practice/theory/ssh/masterclass/chapter-5) overlap on the introductory key flow. Preserve both reading routes when consolidating.
- **Misplaced:** [SSH public-key troubleshooting](http://127.0.0.1:4191/linux/#/practice/theory/groups/guide/m01/p11/s1) appears under Groups through a shared guide selection.
- **Misplaced:** The [RAID lab under LVM](http://127.0.0.1:4191/linux/#/practice/theory/lvm/guide/m06/p17/s5) belongs with Disk Management. Preserve the library route.

## Resume

After approval, start at **Linux Basics → System calls**, then fix the remaining gaps in course order. Keep routes and saved progress and add the requested level labels, practicals, and answered reviews.

## Verification

Playwright opened the main Theory entry for all 32 sections on desktop light (1440×900) and mobile dark (390×844). Every entry rendered with body text and no page errors were reported. Baseline npm test passed 1,005 tests and the isolated production build passed.

## Verification limits

Native Linux command behavior and the accuracy of every extended example are outside this checklist audit. Lesson commands were not executed.

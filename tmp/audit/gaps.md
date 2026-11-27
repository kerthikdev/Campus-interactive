# Linux sections 1–11 gap analysis

The baseline includes the rebuilt File System Management lesson. The [inventory](inventory.md) lists each lesson step and lab. The [virtual-shell probes](probes.tsv) show representative mismatches. The audit used the pinned Ubuntu 24.04 lab and the intentional Rocky Linux 9 package fixture, then checked release-sensitive claims against Ubuntu 26.04 LTS and RHEL 9 documentation.

**COVERED** means there is specific content or hands-on evidence. **PARTIAL** includes theory-only coverage when the checklist calls for a runnable demonstration, incomplete options, and inconsistent behavior. **MISSING** means there is no substantive coverage in the audited section or mapped theory. A real-host pointer can be complete without being executable in the sandbox.

## Coverage before implementation

| Section | Covered | Partial | Missing |
| --- | ---: | ---: | ---: |
| Basics | 4 | 6 | 2 |
| Commands | 0 | 12 | 0 |
| Files | 3 | 6 | 1 |
| Users | 4 | 3 | 0 |
| Groups | 4 | 2 | 0 |
| Permissions | 2 | 4 | 0 |
| Processes | 3 | 4 | 0 |
| Services | 3 | 2 | 1 |
| Packages | 4 | 3 | 0 |
| Disks | 1 | 4 | 1 |
| Filesystems | 6 | 1 | 0 |
| **Total** | **34** | **47** | **5** |

The table counts grouped checklist rows. Cross-section consistency findings are tracked separately.

## Checklist

| Section | Checklist item | Status | Evidence | Planned fix |
| --- | --- | --- | --- | --- |
| Basics | Kernel vs OS vs distribution | COVERED | `#/basics/1`, `#/basics/5` explain the layers and distribution choices | Keep |
| Basics | Shell vs terminal | PARTIAL | `#/basics/3` animates Bash between the terminal and programs. The body never defines the terminal emulator separately | Explain the display/input role and Bash’s interpretation role where the pipeline starts |
| Basics | Kernel space, user space and system calls | COVERED | `#/basics/4` and `#/basics/6` show the syscall boundary and result | Keep the explanation and repair the runnable example below |
| Basics | Debian and RHEL distribution families | COVERED | `#/basics/5` and `learn-basics-5` distinguish Ubuntu/Debian from Fedora/RHEL and select the installer | Label host switches clearly |
| Basics | Open source and the kernel’s license | MISSING | No license or source-availability explanation in `#/basics/1…6` | Introduce GPLv2-only kernel licensing and separately licensed bundled software. Practice identifying a distro component and its license in a virtual fixture |
| Basics | “Everything is a file” | PARTIAL | `#/filesystems/2` explains the shorthand. Basics introduces it through syscalls without the connection | Add the bounded shorthand and cross-reference the FHS tour |
| Basics | Package and init awareness | PARTIAL | `#/basics/5` introduces package families. Init appears first in `#/processes/1` | Connect installing a package to systemd as PID 1 on these hosts |
| Basics | Root vs ordinary user and prompt markers | PARTIAL | `#/commands/1` covers `$` and `#`, and the sandbox returns alex unless elevated | Introduce UID 0, a convention-based prompt and verification with `whoami` or `id -u` |
| Basics | Case sensitivity | MISSING | `#/basics/5` shows an incorrect spelling, and the probe confirms a capitalization mismatch. The distinction is absent from the lesson | Compare two differently capitalized virtual filenames |
| Basics | How Bash launches a program | COVERED | `#/basics/3` illustrates fork plus exec, PATH lookup and the pipeline | Qualify the example as external programs |
| Basics | Manual pages for help | PARTIAL | The Commands help step exists at `#/commands/5`. Basics shows an error message pointing to quick help | Add the pointer where an invalid option is diagnosed |
| Basics | Accurate, reproducible `uname`, `nproc` and `strace` output | PARTIAL | `#/basics/1` and `#/basics/2` show intentional failures. `learn-basics-1` currently grades an invalid flag as success. `strace` in `#/basics/4` is display-only | Correct GNU flag validation, kernel/platform fields and sample return codes. Reproduce or explicitly delimit the teaching trace and rebuild the lab after the behavior is fixed |
| Commands | `pwd`, `ls -l -a -h -R` | PARTIAL | `#/commands/2` teaches the first three flags. The sandbox accepts `-R` while listing just the immediate children | Teach and implement recursive listing in a small fixture |
| Commands | `cd . .. ~ -` and absolute/relative paths | PARTIAL | `#/commands/3` and `learn-commands-3` use relative, absolute, parent, home and previous paths. `.` lacks an explicit example | Add the current-directory no-op and contrast it with `..` |
| Commands | `cat`, `less`, `head`, `tail` and `echo` | PARTIAL | `#/commands/4` teaches cat, echo and mentions less. `head` occurs in `#/basics/3` and `tail` in `#/filesystems/4`. The pager has no handler | Add bounded pager and head/tail practice, with the pager interaction explained |
| Commands | `man`, `--help`, `whatis`, `apropos`, `type` and `which` | PARTIAL | `#/commands/5` teaches most lookups. `man ls` returns generic text, `ls --help` is treated as a path, and default `type`, `whatis` and `apropos` are absent. `which` works | Share a small help index and resolve real virtual builtins, aliases and executables |
| Commands | History, `!!`, numeric recall and `$?` | PARTIAL | `#/commands/6` demonstrates all. `!101` lacks support, and `true; echo $?` fails | Add scoped history lookup or use a supported recall example, then validate the status of the previous command |
| Commands | Tab completion and `Ctrl+C`, `Ctrl+D`, `Ctrl+L` | PARTIAL | Path completion exists in `engine.js`, and `clear` works. `#/commands/6` describes Ctrl+R but lacks the requested key guide | Teach the Bash and terminal meanings, and label keys available in the browser sandbox |
| Commands | Wildcards `*`, `?`, `[]` and single quotes, double quotes and backslash escapes | PARTIAL | Later lessons use wildcard operands. Quoting parser supports single/double quotes and escapes. The probes for `?.log` and `[ab].log` fail | Add shared filename expansion and a command distinguishing quoted literal patterns |
| Commands | Pipes, `>`, `>>`, `<`, `2>`, `2>&1` | PARTIAL | `#/commands/4` shows stdout redirection and `#/basics/3` shows piping. `cat < notes.txt` fails and `2> error.txt` leaves an empty file | Model the descriptor order on simple virtual commands, and add practice inspecting both streams |
| Commands | Command lists `;`, `&&`, `\|\|` | PARTIAL | `&&` is implemented. `#/commands/6` shows `;` but the probe fails. The parser treats `\|\|` as pipes | Implement simple lists with success/failure gating and test both paths |
| Commands | `clear`, aliases and command substitution | PARTIAL | `clear` works. Default `.bashrc` includes an alias the shell cannot define. `$(pwd)` prints literally | Add an interactive alias and bounded command substitution exercise |
| Commands | Environment and `sudo` basics | PARTIAL | `echo "$HOME"` works. `PATH` is used in `#/basics/3` and `#/commands/5`, while `sudo` appears in other lessons | Explain variables, inherited environment and one-command elevation with safe verification |
| Commands | `date`, `whoami`, `uname`, `hostname`, `uptime` | PARTIAL | `#/commands/1` uses whoami and all five have handlers. Hostname, date and uptime have no command demonstration in this section | Add a host identity and status lab with field-level checks |
| Files | `mkdir -p`, `touch`, `mv`, `rmdir` and tree | COVERED | `#/files/2–3`, `#/files/5–6`, `c1-lab-lab1` and `m02/p1/s1` | Keep |
| Files | `cp -r -i -p` | PARTIAL | `#/files/4` and `m02/p5/s2` cover recursion and copying with metadata. Current `copyMove` ignores confirm and preserve flags and always clones the record | Separate normal copying from preservation and demonstrate accepting or declining an overwrite |
| Files | `rm -r -f -i`, wildcard safety and no trash | PARTIAL | `#/files/6` warns about recursive removal and previews exact paths. Virtual `rm -i` deletes without prompting | Model the prompt or require an explicit supported answer. Teach previewing the exact wildcard expansion and explain shared/sticky-directory impact |
| Files | `find -name -type -size -mtime -exec` | COVERED | `#/files/7` shows each filter, and `c1-lab-lab4` practices search | Keep and cross-check output matches |
| Files | `locate` and index freshness | PARTIAL | `m02/p8/s3` explains the index, but no virtual handler or lab | Add a bounded indexed name lookup with a stale-index contrast |
| Files | `ls -l` fields, hidden files and suffixes | PARTIAL | `m02/p4/s1` labels fields. `m02/p3/s4` explains dotfiles. No explicit “extensions are labels” lesson in sections 1–11 | Inspect a misleading suffix with `file` |
| Files | Hard/symbolic links and inodes | COVERED | `m02/p1/s1`, `m02/p9/s1–4`, `c1-lab-lab2` and `ptask_2_3` cover shared inode and link target semantics | Bring the evidence into an existing lesson step if space permits |
| Files | `file`, `stat`, `wc`, `diff` | PARTIAL | `c1-lab-lab1` verifies the first two. `m02/p4/s1` lists wc. Diff is absent | Add a short file-inspection and content-diff lab |
| Files | `tar` and `gzip` awareness | MISSING | Implemented for later modules. File Management does not explain archive vs compression | Add a concise conceptual example and cross-link Backup and Restore, section 24 |
| Files | `nano`, Vim save/quit and redirected `cat` | PARTIAL | `m02/p3/s2` and `c1-lab-lab1` cover heredoc writing. There is no beginner editor workflow in Files | Teach editor controls with explicit lab capability and verify content with readback |
| Users | `/etc/passwd` fields, `/etc/shadow`, UID ranges | COVERED | `#/users/1` and `m01/p1/s4`, `m01/p5/s1–2` | Clarify local UID thresholds are configurable and password hashes are sensitive |
| Users | `useradd -m -s -G -d`, adduser, home and `/etc/skel` | PARTIAL | `#/users/2` and `m01/p2/s1–3` describe the flags and adduser. Custom home labs run. The default fixture has no `/etc/skel` and adduser is unregistered | Teach a skeleton file copied to a custom home and explain the Debian wrapper |
| Users | Password setting, locking, expiry and `chage` | COVERED | `#/users/2`, `#/users/5`, `m01/p6/s2–4`, `c1-lab-passwords` | Keep the demonstrated status checks and distinguish password expiry from account expiry |
| Users | `usermod -aG -L -U -s -l` and `userdel -r` | COVERED | `#/users/4–6` covers account changes, lock and removal | Keep, with explicit offboarding and backup before destructive removal |
| Users | `su`, `su -`, `sudo`, `sudo -u` and login shells | COVERED | `#/users/3` and `m01/p8/s1–3` show login versus inherited environment and single-command access. `m01/p2/s5` shows nologin | Include a short browser check for the nologin behavior |
| Users | `who`, `w`, `last`, `id` and `whoami` | PARTIAL | `#/users/1–3` demonstrates id and whoami. The first three are absent or have no runnable evidence | Add a small synthetic session history and an active-session vs historical-login lab |
| Users | Sudoers, visudo and root practices | PARTIAL | `m01/p8/s4–6` and `m01/p11/s2` explain sudoers, but visudo does not run | Add a read-only syntax-validation exercise for a prepared policy and explain least privilege |
| Groups | `/etc/group`, `/etc/gshadow`, GID, primary and supplementary membership | COVERED | `#/groups/1–2`, `m01/p1/s4–5` | Keep |
| Groups | `groupadd -g`, `groupmod -n`, `groupdel` and primary-group refusal | COVERED | `#/groups/2`, `#/groups/4`, `#/groups/6`, `l_1_guide-fixture-382998440659` | Keep |
| Groups | `usermod -aG`, replacement mistake, `gpasswd`, `id` and `groups` | COVERED | `#/groups/3`, `l_1_guide-fixture-29b61c828e3f` | Keep. Use both account-database and session identity in the membership timing exercise |
| Groups | New login, `newgrp` and membership timing | PARTIAL | `#/groups/3` distinguishes old sessions, but `id` immediately reflects database changes and `newgrp` is missing | Track effective session groups separately and verify old and refreshed shells |
| Groups | Setgid shared directories | COVERED | `#/groups/5`, `c1-lab-groups` | Keep and distinguish inherited group from the permissions it gets |
| Groups | `sudo`, `wheel` and `docker` group implications | PARTIAL | `m01/p8/s3` names sudo and wheel. No Docker group consequence in this section | Add distro-policy variants and explain daemon access without running Docker |
| Permissions | File vs directory rwx, traversal and `ls -l` | COVERED | `#/permissions/1–2`, `#/permissions/7`, `m03/p2/s1` | Keep and make the path diagnosis runnable |
| Permissions | `ugo/a`, octal modes, recursive `chmod`, `chown` and `chgrp` | COVERED | `#/permissions/3`, `#/permissions/5`, `m03/p3/s1–3`, `m03/p4/s2`, `m03/p5/s1` | Teach targeted file and directory modes instead of using a single blanket mode |
| Permissions | `umask`, default modes and special-bit display | PARTIAL | `#/permissions/6` and `m03/p8/s1–3` show setuid, setgid, sticky and lowercase marks. Uppercase `S` and `T` need an explicit example | Show how special bits look when the corresponding execute bit is clear |
| Permissions | Diagnose Permission denied, executable scripts and shebang | PARTIAL | `#/permissions/4` and `#/permissions/7` demonstrate it. `bash deploy.sh`, bare executable lookup and `namei -l` do not replay in the default virtual shell | Seed the actual demo and implement bounded execution and path inspection |
| Permissions | ACLs and named users | PARTIAL | `m03/p7/s1–6` has real command syntax and an ACL exercise reference. The virtual shell has no getfacl/setfacl | Implement a named-user access and mask check on disposable paths |
| Permissions | Root bypass and the risk of `777` | PARTIAL | `#/permissions/3` and `m03/p11/s2` warn about world-write. The simulator’s root bypass is unconditional for basic access checks | Explain DAC capabilities, execution constraints, read-only mounts and policy as separate checks |
| Processes | Program vs process, PID/PPID, states, PID 1 | COVERED | `#/processes/1–2`, `m04/p1/s1–2`, `m04/p3/s1` | Keep |
| Processes | `ps aux`, `ps -ef --forest`, pgrep, top/htop and load | COVERED | `#/processes/2–3`, `m04/p5/s2`, `m04/p6/s1` | Clarify batch sampling and interactive key support. Explain that load includes tasks in uninterruptible sleep |
| Processes | TERM/KILL/HUP/STOP, `kill -l`, name matching and `128+n` | PARTIAL | `#/processes/4` uses TERM, KILL and name matching, `#/processes/6` covers HUP and `m04/p7/s1–2` lists signals. The shell models Ctrl+Z with 148, and the relationship to SIGTSTP needs explanation | Add safe signal preview, STOP/CONT, and exit-status practice. Distinguish signal delivery success from the child’s shell status |
| Processes | `nice`/`renice` and −20 to 19 | COVERED | `#/processes/5`, `m04/p10/s1–4`, `learn-processes-5` | Keep privilege and scheduler qualifications |
| Processes | Jobs, Ctrl+Z, background, foreground, nohup and disown | PARTIAL | `#/processes/6` and `learn-processes-6` cover job states. `m04/p9/s2` explains disown but the probe fails | Implement removing a job from the shell’s job table while preserving the process |
| Processes | Zombies, orphans, `/proc/<pid>`, `$$`, `$!` and ulimit | PARTIAL | `m04/p2/s1`, `m04/p3/s1–2`, `m04/p11/s1–2` explain the concepts. `$$` expands, `$!` stays literal, `/proc/3120/status` and ulimit fail | Add read-only process metadata and last background PID checks, with ulimit awareness |
| Processes | `free` and `uptime` links | PARTIAL | `m04/p15/s2` uses free. Both commands run. Process Management has no direct continuation to System Monitoring | Add a one-step check and link to section 18 |
| Services | systemd, units, lifecycle controls and `--now` | COVERED | `#/services/1–4` and `learn-services-7` cover state, mask and start/stop behavior | Keep |
| Services | List units, failed units and daemon-reload | COVERED | `#/services/1`, `#/services/6`, `m08/p5/s1`, `l_8_guide-482b440ad0ef` | Keep, with a fixture that has a failed unit |
| Services | Journal filters, unit locations and `Restart=` | COVERED | `#/services/5–6`, `learn-services-8`, `learn-services-9`, `m08/p6/s1–2` | Keep |
| Services | Boot targets and `systemctl get-default` | PARTIAL | `m08/p7/s2` and `m08/p14/s4` cover graphical and multi-user targets, but the shell interprets get-default as a missing service | Implement the read-only target query and distinguish default from current state |
| Services | Reboot, shutdown and poweroff | MISSING | `m08/p10/s2` covers stopping a daemon gracefully. There is no compact system shutdown command reference | Explain differences and service impact. Practice planning or cancellation in a virtual state only |
| Services | Timers and legacy SysV service command | PARTIAL | `#/services/1` identifies timer units. Section 16 owns timer setup. SysV `service` is absent | Add a scheduling link, a read-only timer action and one version-qualified legacy note |
| Packages | Packages, repositories, dependencies, signatures and sudo | COVERED | `#/packages/1`, `m05/p1/s3`, `learn-packages-1` | Keep and qualify trusted metadata vs package signatures |
| Packages | APT update/upgrade/full-upgrade and install/remove/purge/autoremove/search/show/policy/list | COVERED | `#/packages/2–4`, `learn-packages-5`, `learn-packages-7` | Keep |
| Packages | `dpkg -i/-l/-L/-S`, holds and cache cleanup | COVERED | `#/packages/4–5`, `m05/p3/s6–8`, `learn-packages-3`, `learn-packages-10` | Keep |
| Packages | Repository addition and PPA awareness | PARTIAL | `#/packages/1` reads deb822 and `m05/p12/s1–2` explains sources/keyrings. PPA-specific cautions are absent | Discuss per-source keyrings and supported-origin checks, with a fixture that never requires a network |
| Packages | DNF, YUM, RPM and command mapping | COVERED | `#/packages/5` switches to Rocky, `m05/p5/s8` explains legacy yum, and `m05/p19/s1` compares commands | Make the mapping visible from the lesson and label `yum` as compatibility/legacy on RHEL 9 |
| Packages | Snap/Flatpak and source installation | PARTIAL | `#/packages/5` names Snap and Flatpak. `#/filesystems/3` covers `/usr/local`. No brief source-install lifecycle in Packages | Explain independent update sources and file ownership, then link to local tools |
| Packages | Install verification and lock handling | PARTIAL | `#/packages/3` verifies with which, version and dpkg. `#/packages/2` shows denied lock creation while `m05/p14/s4` separates an active holder | Add an active-lock exercise and avoid advising lock-file deletion |
| Disks | Naming, MBR/GPT and partition types | PARTIAL | `#/disks/1` and `m06/p3/s1` discuss SATA, virtio, NVMe and table limits. MBR extended/logical nesting is not demonstrated | Add a read-only example explaining primary slots and the extended container |
| Disks | `lsblk -f/-o`, size units and bytes | PARTIAL | `#/disks/2` and `learn-disks-3` use the requested columns. `GiB` appears in parted. `lsblk -b` fails and SI vs IEC is not compared | Add a bytes vs human-readable lab and explain decimal GB and binary GiB |
| Disks | fdisk write safety, parted immediate writes and partprobe | COVERED | `#/disks/3–4` and `learn-disks-6` distinguish a discarded draft from an immediate operation | Keep all examples confined to the virtual spare disk |
| Disks | Blkid, UUID/PARTUUID and `/dev/disk/by-*` | PARTIAL | `#/disks/5` and `m06/p2/s2` cover filesystem and partition IDs. Only by-uuid has a lesson example and by-id is absent from the seed | Add a hardware ID and filesystem ID comparison |
| Disks | `dmesg` for new disks and SMART awareness | MISSING | The storage reference lists dmesg in a tool table, with no new-disk diagnostic or SMART example | Add deterministic read-only attach events and a health-report pointer. Explain USB and cloud visibility limits |
| Disks | RAID and LVM pointers | PARTIAL | `m06/p9/s1`, `m06/p11/s1` provide references, but Disk Management does not point to them | Link section 12 and the existing RAID theory. Keep configuration out of the beginner lesson |
| Filesystems | Inodes, superblock, journal and filesystem types | COVERED | `#/filesystems/1` and `learn-filesystems-1` cover the structures and ext4, XFS, Btrfs, VFAT and tmpfs | Keep |
| Filesystems | FHS directory tour and merged `/usr` | COVERED | `#/filesystems/2–5` names all required paths and shows symlinked `/bin`. `learn-filesystems-6` inspects libraries | Add only distro exceptions where needed |
| Filesystems | Labeled `mkfs` and mounted-target refusal | COVERED | `#/filesystems/6`, `learn-filesystems-11–13` exercise virtual formatting and signature checks | Keep |
| Filesystems | `df -h/-T/-i`, `du -sh/--max-depth`, stat and disk-full diagnosis | COVERED | `#/filesystems/1`, `#/filesystems/7–8`, `learn-filesystems-19`, `learn-filesystems-30` | Keep capacity figures tied to the selected snapshot |
| Filesystems | Mounting, read-only mounts, covered files, busy unmount, lsof/fuser | COVERED | `#/filesystems/9–10`, `learn-filesystems-20`, `learn-filesystems-23–25` | Keep |
| Filesystems | Fstab fields, `mount -a` and `findmnt --verify` | COVERED | `#/filesystems/9`, `learn-filesystems-21–22`, `learn-filesystems-29` | Explain why systemd hosts may also reload generated units after editing fstab |
| Filesystems | Offline fsck, exit status and tune/resize pointers | PARTIAL | `#/filesystems/11`, `learn-filesystems-26–28` teach offline checks and status. Existing `m06/p6/s3` and `m06/p6/s6` explain resize and tune tools | Link directly to the documented tool roles. Keep actual resize practice in LVM and storage |

## Cross-section consistency

| Area | Status | Observed baseline | Planned fix |
| --- | --- | --- | --- |
| Host, user and default home | COVERED | `engine.js` seeds `web01`, `alex`, `/home/alex`, `notes.txt`, `projects/app.py` and `.bashrc`. Selected lesson fixtures intentionally change files and accounts | Document base facts once and disclose when a lab starts after a planned state change |
| Disk geometry | PARTIAL | The generic machine returns 40G at `/dev/sda1` and 100G at `/dev/sdb1`. Disk and Filesystem Management instead use 50 GiB `sda` with `sda1` at `/boot`, `sda2` at `/`, plus a 20 GiB spare, which gains a partition as the story progresses | Use the 50 GiB training baseline for new examples in sections 1–11. Preserve distinct scenarios and fixtures used in later sections |
| nginx, logs and PID | PARTIAL | Service Management opens with PID 640 and uses 720 for a failed start. The base syslog also shows PID 640. Package Management deliberately starts with no nginx in one fixture. The process lesson works on different programs, chiefly Python PID 3120 | State why PIDs change across restart and why the package exercise has no installed nginx. Check hostname, unit and example PID references against each fixture |
| Ubuntu and RHEL compatibility | PARTIAL | The Ubuntu fixture reports 24.04.1 LTS and systemd 255, while the current Ubuntu LTS is 26.04. The RPM lesson identifies its separate Rocky Linux 9 fixture | Keep reproducible version labels and date them. Check the documented behavior on Ubuntu 26.04 and RHEL 9 and distinguish new defaults from supported older releases |
| Ubuntu APT sources and trust | COVERED | The rebuilt Packages lesson already reads `ubuntu.sources` and Signed-By. Older `sources.list` appears as a compatible file | Keep deb822 as the normal Ubuntu example and qualify version-dependent output |
| Modern vs legacy tools | PARTIAL | The current Service recap uses `ss`, and the foundation labs already rely on modern tools. Shared theory contains version-specific `yum` examples | Keep modern defaults and label historical alternatives. A legacy comparison does not require a live compatibility tool |
| Terms and navigation | PARTIAL | PID, unit and mount point are already used consistently in the rebuilt lessons. Some pointers exist only in theory. All labs need route and sidebar checks as content changes | Use explicit existing lesson and theory routes, preserve one-based URLs and leave storage keys alone |
| Prefix and output fidelity | PARTIAL | The inventory has default-seed differences in authored sections 1–6. Some are expected from an unseeded scenario or a deliberately abbreviated display. Others are confirmed parser/handler bugs in the probes | Tie authored excerpts to explicit fixtures and replay each beat. Preserve intended failures and label excerpts. Do not count matching stock hints as proof of flag semantics |
| Beat format | PARTIAL | Several legacy steps exceed six reveals, especially Users, Groups and Permissions. Some starts lack numbered captions or complete beat labels | Keep existing step IDs. Consolidate related panels into teachable beats when editing a step and verify body length, caption syntax, timing and terminal length |
| Safety | PARTIAL | Later disk and filesystem stories use a virtual spare. Permissions calls out `777`, and Processes sends TERM first. `rm -i` and other confirmation-sensitive behavior is currently unsafe to teach from the sandbox’s output | Model confirmation before virtual mutation, demonstrate read-only previews, check dangerous variants in synthetic fixtures, and never invoke them on the host |
| Practice verification | PARTIAL | All 416 runnable hint sequences pass their current checks. There are 30 additional briefs or manual-only records. Invalid options accepted as successes and flags silently ignored can still produce green checks | Add behavioral assertions for failure codes, prompts, output streams and resulting virtual state. Keep briefs visibly distinct |
| Root filesystem and repair | PARTIAL | `#/filesystems/11` gives safe offline guidance and references an old `/forcefsck` convention | Keep offline checks as the teaching rule. Identify the historical behavior briefly and point to the existing Boot/Rescue material |
| Root filesystem boot layout | PARTIAL | The synthetic disk puts a FAT EFI-style partition at `/boot`. The lesson needs to distinguish its training layout from common Ubuntu GRUB layouts where the ESP is mounted at `/boot/efi` | Label the fixture and avoid a global partition change that would break stored labs |

### Implementation order after review

1. Address shared shell behavior first and add tests against confirmed failures in `probes.tsv`. Preserve the default behavior of unrelated commands used by sections 12 onward.
2. Update Basics through Permissions in place. Reuse explicit fixtures and group new concepts into small practice labs with state checks where possible.
3. Add the focused lesson notes and runnable checks for Processes through File System Management. Preserve intentional fixture differences.
4. Regenerate affected theory and practice data. Compare on-disk records outside sections 1–11 with the baseline, replay every in-scope runnable hint and verify all routes in the built course.

### Deferred depth

- Full Bash scripting and startup-file behavior belong in sections 15 and 26. The core shell parsing checks stay in Linux Commands.
- Detailed text filtering belongs in section 25. Basic `wc`, `diff`, pipelines and pager navigation stay in the first three sections.
- Production sudoers policy and security hardening belong in section 19. Basic policy validation stays in User Management.
- Timer authoring belongs in section 16, journald retention belongs in section 17 and sustained resource diagnosis belongs in section 18. Read-only inspection stays in the related beginner sections.
- Boot recovery and target transitions belong in section 21. Service Management covers the defaults and command meanings.
- Resizing a real filesystem belongs with existing LVM and Storage and Swap materials, sections 12 and 23. RAID configuration stays in the existing storage theory at `m06/p11–12`. Sections 10 and 11 retain discovery and tool-selection pointers.
- Archive creation, compression details and restore drills belong in section 24. Files keeps the archive vs compression distinction.

### Primary references

- [Linux kernel licensing rules](https://www.kernel.org/doc/html/latest/process/license-rules.html)
- [GNU Bash reference manual](https://www.gnu.org/software/bash/manual/bash.html)
- [Ubuntu 24.04 LTS release notes](https://documentation.ubuntu.com/release-notes/24.04/)
- [Ubuntu 26.04 LTS release notes](https://documentation.ubuntu.com/release-notes/26.04/)
- [Ubuntu 26.04 notes on System V compatibility](https://documentation.ubuntu.com/release-notes/26.04/changes-since-previous-interim/)
- [Ubuntu package-management guide](https://ubuntu.com/server/docs/how-to/software/package-management/)
- [RHEL 9 DNF guide](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/htmlsingle/managing_software_with_the_dnf_tool/index)
- [RHEL 9 filesystems guide](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/htmlsingle/managing_file_systems/index)
- [Shadow-utils account defaults](https://www.man7.org/linux/man-pages/man5/login.defs.5.html)
- [systemctl reference](https://www.freedesktop.org/software/systemd/man/latest/systemctl.html)
- [Filesystem Hierarchy Standard](https://specifications.freedesktop.org/fhs/latest-single/)
- [util-linux lsblk reference](https://man7.org/linux/man-pages/man8/lsblk.8.html)
- [util-linux fstab reference](https://man7.org/linux/man-pages/man5/fstab.5.html)
- [e2fsprogs e2fsck reference](https://man7.org/linux/man-pages/man8/e2fsck.8.html)

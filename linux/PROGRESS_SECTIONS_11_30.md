# Linux sections 11–30 progress

| Section | Status | Scope |
|---|---|---|
| 12 · LVM Management | Ready for review | Seven authored steps and 35 visual beats |
| 13 · Networking | Ready for review | Eight steps, 41 visual beats |
| 14 · SSH | Ready for review | Seven steps, 35 visual beats |
| 15 · Shell Scripting | Ready for review | Seven steps, 36 visual beats |
| 16–30 | Pending | Future runs |
| 11 · File System Management | Pending | Animation update after section 30 |

## Section 12

- Sources used in order were `src/outlines.js`, `src/sections.js`, `src/practice-data/lvm.json`, and module 6 (sections 9–10) in `src/theory-data/m06.json`. The [Red Hat LVM reference](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/10/html-single/configuring_and_managing_logical_volumes/configuring_and_managing_logical_volumes) cross-checks resizing and snapshots.
- The walkthrough uses the existing guided creation lab for the recorded `pvcreate`, `vgcreate`, `lvcreate`, and `lvs` output. All four commands reproduced the fixture in that guided lab. The other theory commands carry no simulated stdout.
- The general virtual shell does not implement the LVM create, inspect, extend, or snapshot commands, or the shown format and mount commands. On its fresh fixture, `df -h /mnt/lvm-lab` cannot report the example filesystem. Native LVM execution was not verified.
- Verification includes 959 passing tests, a production build, 210 Chromium beat views at three viewport sizes in both themes, sidebar and Practice links, keyboard focus, pause, off-screen suspension, seek, replay, and reduced motion.
- Review remains open. Compare the visual model and commands before starting section 13.

## Section 13 · Networking

- Sources were the section outline/sidebar, `src/practice-data/networking.json` for inspection and listening commands, and theory `m07.json` for interfaces, routes, DNS, NetworkManager, ICMP and traceroute. Checked route selection and profile syntax against [ip-route(8)](https://www.man7.org/linux/man-pages/man8/ip-route.8.html) and the [NetworkManager manual](https://networkmanager.pages.freedesktop.org/NetworkManager/NetworkManager/nmcli.html).
- Diagram addresses and hops use documentation ranges and are illustrative. The ping scene shows how RTT is measured without assigning an unmeasured number.
- In the existing virtual shell, `ip r`, `ip route get`, `nmcli`, `getent ahostsv4`, the shown `hostnamectl` invocations, `traceroute`, and the documentation-address ping did not succeed. The fresh fixture lacks `/etc/nsswitch.conf`. No network commands were run against a live host.
- 960 tests passed, production build succeeded, and Chromium passed 246 beat views at three sizes and in both themes. Playback, keyboard focus and navigation passed.

## Section 14 · SSH and Remote Access

- Sources were the outline/sidebar, the `sshd -t` guided practice example, and theory `m11.json` for key generation, public-key installation and server hardening. [ssh(1)](https://man.openbsd.org/ssh) and [ssh-keygen(1)](https://man.openbsd.org/ssh-keygen) cover host verification, remote execution and key generation. [ssh-copy-id(1)](https://manpages.debian.org/trixie/openssh-client/ssh-copy-id.1.en.html) verifies public-key installation, and [scp(1)](https://man.openbsd.org/scp) and [sftp(1)](https://man.openbsd.org/sftp) verify the transfer examples.
- [ssh_config(5)](https://man.openbsd.org/ssh_config), [sshd(8)](https://man.openbsd.org/sshd) and [sshd_config(5)](https://man.openbsd.org/sshd_config) verify client aliases, config validation and policy directives. The sequence retains the active administration session and tests a separate public-key login before changing policy.
- The general virtual shell has no `ssh`, `ssh-keygen`, `ssh-copy-id`, `scp`, or `sftp` commands. Its standalone `sshd -t` lacks the config fixture. The existing guided config-validation example succeeded. An isolated native ssh -G run also resolved the expected hostname, user, and identity path. No remote server or real private key was used.
- 961 tests passed, production build succeeded, and Chromium passed 210 beat views across the required viewports and themes after the card-label fix.

## Section 15 · Shell Scripting

- Sources were the outline/sidebar and theory `m16.json` for Bash scripting, arguments, control flow and safety. The [Bash Reference Manual](https://www.gnu.org/software/bash/manual/bash.html) verifies assignments, command substitution, tests and loops. [Bash set options](https://www.gnu.org/software/bash/manual/html_node/The-Set-Builtin.html) verifies nounset, pipeline status and errexit exceptions. [ShellCheck SC2086](https://www.shellcheck.net/wiki/SC2086) verifies word splitting and the quoting diagnostic.
- All 19 displayed Bash outputs matched native Bash in a temporary directory. The native nounset command also failed with an unbound-variable error as described. ShellCheck was unavailable locally, so its diagnostic was checked against its documentation.
- The existing virtual shell could not reproduce direct execution of the example script, the compound if/for/while examples, the function definition and invocation, the errexit conditional and nounset examples, the recap program, or ShellCheck. Native Bash covered the corresponding examples except ShellCheck.
- 962 tests passed, production build succeeded, and 216 Chromium beat views passed at all requested sizes and themes. Playback, keyboard focus, and navigation passed. Section 16 has not started.

### Section 14 · Isometric animation review

- Before comparison captured 327 beat views across Basics, Commands, and sections 11–15. Basics and Commands use angled faces, ground shadows, recognizable silhouettes and visible paths. Filesystems already uses the isometric stage, while LVM, Networking, SSH and Scripting use flat title-and-detail cards.
- SSH now draws laptops, server racks, folders, file sheets, public and private keys, a lock, and a tunnel with the shared isometric shading and palette. Key installation and proof are separate movements. The transfer direction follows the source and destination in the command.
- The follow-up is scoped to SSH. LVM, Networking, Shell Scripting and File System Management remain pending review in the requested order.
- Verification passed with 965 tests, a production build, and 210 Playwright captures across the six requested viewport/theme combinations. The canvas check found no clipping, overlapping scene objects or labels, missing artwork, or browser errors. SCP captures at two times verified movement. Pause, off-screen suspension, beat selection, replay, keyboard focus and reduced motion passed.

### Section 12 · Shared-stage animation

- All seven LVM steps now use the shared isometric stage. The lesson retains its five beats per step, commands, transcripts, and timings. The previous LVM renderer has been removed.
- The new visuals cover capacity pressure, PV marking, pool membership, LV allocation and mounting, staged filesystem growth, copy-on-write snapshots, and the final storage chain. Gauge fills illustrate the operations and do not represent sampled disk usage.
- Verification passed with 967 tests, a production build, 210 Playwright beat captures across the requested viewport and theme combinations, and two motion captures per step. The browser checks found no clipping, overlaps, or console errors. Pause, beat selection, replay, off-screen suspension, keyboard focus, and reduced motion passed.

### Section 13 · Shared-stage animation

- All eight Networking steps use the shared isometric stage. The original captions, commands, transcripts, step order, routes, and 41 beat timings are retained.
- The diagrams show interface and address setup, route selection, saved and live NetworkManager state, local name resolution, echo replies and timeouts, traceroute probes, socket states, and the cumulative diagnostic path. The RTT gauge illustrates the measurement without assigning a timing value.
- Verification passed with 967 tests and a production build. Chromium checked all 246 beat views across the requested sizes and themes, with no overlaps, clipping, or browser errors. Motion pairs for all eight steps and checks for pause, seek, replay, keyboard access, off-screen suspension, and reduced motion passed. Regression checks matched 166 beat renders from Basics, Commands, LVM, and Scripting.

### Sections 15–17 · Shared-stage lessons

The 972-test baseline was the last checked state from the sections 1–14 audit. Sections 15–17 now use the stage's isometric nodes, directions, packet clock and reduced-motion behavior. Scripting keeps the existing wording, commands, transcripts, beat counts and timings. Status labels describe the selected beat. Scheduling and Logs follow the titles and ordering in `src/outlines.js` and `src/sections.js`. The former walkthrough SVG renderer was removed after Scripting migrated. SSH keeps its existing renderer.

#### Sources by step

The outline and section files establish order. For Scheduling, the command examples were compared against `src/practice-data/scheduling.json` and theory module `m13.json`. For Logs, the corresponding references were `src/practice-data/logs.json` and theory module `m09.json`. Scripting retains its existing examples and sources listed above.

| Section | Step | Practice or theory consulted | Command / behavior reference |
| --- | --- | --- | --- |
| Scheduling | Overview | Checking cron logs, m13 scheduling overview | [crontab(5)](https://man7.org/linux/man-pages/man5/crontab.5%40%40cronie.html), [journalctl](https://www.freedesktop.org/software/systemd/man/latest/journalctl.html) |
| Scheduling | crontab | Schedule a health check with crontab, Cron Scheduling, m13 cron | [crontab(1)](https://man7.org/linux/man-pages/man1/crontab.1%40%40cronie.html), [crontab(5)](https://man7.org/linux/man-pages/man5/crontab.5%40%40cronie.html) |
| Scheduling | Syntax | Cron Scheduling, m13 schedule fields | [crontab(5)](https://man7.org/linux/man-pages/man5/crontab.5%40%40cronie.html) |
| Scheduling | at | At/batch jobs and One-Time Scheduling, m13 one-time jobs | [at(1)](https://manpages.debian.org/bookworm/at/at.1.en.html) |
| Scheduling | Timers | m13 systemd timers | [systemd.timer](https://www.freedesktop.org/software/systemd/man/latest/systemd.timer.html), [systemctl](https://www.freedesktop.org/software/systemd/man/latest/systemctl.html) |
| Scheduling | Recap | m13 cron, one-time jobs and timers | [crontab(5)](https://man7.org/linux/man-pages/man5/crontab.5%40%40cronie.html), [at(1)](https://manpages.debian.org/bookworm/at/at.1.en.html), [systemd.timer](https://www.freedesktop.org/software/systemd/man/latest/systemd.timer.html) |
| Logs | Overview | /var/log directory structure, m09 collection | [systemd-journald](https://www.freedesktop.org/software/systemd/man/latest/systemd-journald.service.html) |
| Logs | /var/log | /var/log directory structure and Reading text logs, m09 log files | [tail](https://www.gnu.org/software/coreutils/manual/html_node/tail-invocation.html), [journald.conf](https://www.freedesktop.org/software/systemd/man/latest/journald.conf.html) |
| Logs | journalctl | m09 journal queries | [journalctl](https://www.freedesktop.org/software/systemd/man/latest/journalctl.html), [journald.conf](https://www.freedesktop.org/software/systemd/man/latest/journald.conf.html) |
| Logs | rsyslog | m09 syslog routing | [rsyslog filters](https://www.rsyslog.com/doc/configuration/filters.html), [omfwd](https://www.rsyslog.com/doc/configuration/modules/omfwd.html) |
| Logs | logrotate | m09 rotation | [logrotate(8)](https://man7.org/linux/man-pages/man8/logrotate.8.html) |
| Logs | Recap | m09 event sources, reading and retention | [journalctl](https://www.freedesktop.org/software/systemd/man/latest/journalctl.html), [logrotate(8)](https://man7.org/linux/man-pages/man8/logrotate.8.html) |

- Native command execution was outside this browser verification. The displayed crontab and logrotate rule are labeled examples. Query results, job execution, remote delivery and archive changes depend on the Linux host. No lesson commands were run on the Mac.

#### Browser review by step

[Open the Playwright gallery](../../learnhub/tmp/linux-15-17/index.html) for desktop,
compact desktop and mobile captures in both themes, full-page screenshots and
motion pairs. The “reviewed” column refers to visual inspection of the desktop
beat sequence. Other variants were captured and sampled visually. All rows
have example or host-dependent command behavior that was not replayed on
native Linux in this pass.

| Section | Step | Beats reviewed | Screenshot | Result |
| --- | --- | ---: | --- | --- |
| Scripting | First script | 5/5 | [Final beat](../../learnhub/tmp/linux-15-17/scripting/1440-light/1-5.png) | Shared stage and motion verified |
| Scripting | Variables | 5/5 | [Final beat](../../learnhub/tmp/linux-15-17/scripting/1440-light/2-5.png) | Shared stage and motion verified |
| Scripting | Conditions | 5/5 | [Final beat](../../learnhub/tmp/linux-15-17/scripting/1440-light/3-5.png) | Shared stage and motion verified |
| Scripting | Loops | 5/5 | [Final beat](../../learnhub/tmp/linux-15-17/scripting/1440-light/4-5.png) | Shared stage and motion verified |
| Scripting | Functions | 5/5 | [Final beat](../../learnhub/tmp/linux-15-17/scripting/1440-light/5-5.png) | Shared stage and motion verified |
| Scripting | Safety | 7/7 | [Final beat](../../learnhub/tmp/linux-15-17/scripting/1440-light/6-7.png) | Shared stage and motion verified |
| Scripting | Recap | 4/4 | [Final beat](../../learnhub/tmp/linux-15-17/scripting/1440-light/7-4.png) | Shared stage and motion verified |
| Scheduling | Overview | 4/4 | [Final beat](../../learnhub/tmp/linux-15-17/scheduling/1440-light/1-4.png) | Shared stage and motion verified |
| Scheduling | crontab | 5/5 | [Final beat](../../learnhub/tmp/linux-15-17/scheduling/1440-light/2-5.png) | Shared stage and motion verified |
| Scheduling | Syntax | 5/5 | [Final beat](../../learnhub/tmp/linux-15-17/scheduling/1440-light/3-5.png) | Shared stage and motion verified |
| Scheduling | at | 5/5 | [Final beat](../../learnhub/tmp/linux-15-17/scheduling/1440-light/4-5.png) | Shared stage and motion verified |
| Scheduling | Timers | 6/6 | [Final beat](../../learnhub/tmp/linux-15-17/scheduling/1440-light/5-6.png) | Shared stage and motion verified |
| Scheduling | Recap | 4/4 | [Final beat](../../learnhub/tmp/linux-15-17/scheduling/1440-light/6-4.png) | Shared stage and motion verified |
| Logs | Overview | 4/4 | [Final beat](../../learnhub/tmp/linux-15-17/logs/1440-light/1-4.png) | Shared stage and motion verified |
| Logs | /var/log | 5/5 | [Final beat](../../learnhub/tmp/linux-15-17/logs/1440-light/2-5.png) | Shared stage and motion verified |
| Logs | journalctl | 5/5 | [Final beat](../../learnhub/tmp/linux-15-17/logs/1440-light/3-5.png) | Shared stage and motion verified |
| Logs | rsyslog | 5/5 | [Final beat](../../learnhub/tmp/linux-15-17/logs/1440-light/4-5.png) | Shared stage and motion verified |
| Logs | logrotate | 6/6 | [Final beat](../../learnhub/tmp/linux-15-17/logs/1440-light/5-6.png) | Shared stage and motion verified |
| Logs | Recap | 4/4 | [Final beat](../../learnhub/tmp/linux-15-17/logs/1440-light/6-4.png) | Shared stage and motion verified |

- Unit tests passed (975) and the production build passed with the existing bundle-size warning.
- Playwright exercised all 19 steps for motion, seek, pause and replay, and checked keyboard and pointer access to node details. R, arrows, Back/Next, fullscreen, mobile navigation and reduced motion passed in each section. Rotation state was also checked with and without reduced motion.
- Manual review did not cover every screenshot at full size. Native Linux output, selected hover-only tooltip appearance and exhaustive Safari/Firefox behavior were outside this check.
- Final capture count was 564 across all six viewport/theme combinations. The capture run found no text-card renderer, missing focusable nodes, page overflow, console errors or failed requests.
- All 35 SSH beat SVG scenes matched the previous build's markup. The opening screenshot comparison showed small text rasterization differences between the two served builds, so the regression check is recorded as a markup match.

### Sections 18–20 · Monitoring, Security and Firewall

Baseline was 975 tests. These sections replace the placeholders using the shared stage, existing routes and outline order. The command panels show illustrative commands. No Linux lesson commands were executed on the Mac. Native command output and host configuration were outside browser verification.

Course references include the section outlines, sidebar definitions, practice JSON for each section, theory module m14 for Monitoring and m11 for Security and Firewall. Per-step references are below.

[Screenshot gallery](../../learnhub/tmp/linux-18-20/index.html)

| Section | Step | Beats reviewed | Source | Screenshot | Result |
| --- | --- | ---: | --- | --- | --- |
| Monitoring | Overview | 5/5 | [uptime.1](https://man7.org/linux/man-pages/man1/uptime.1.html), [free.1](https://man7.org/linux/man-pages/man1/free.1.html), [iostat.1](https://man7.org/linux/man-pages/man1/iostat.1.html) | [Final beat](../../learnhub/tmp/linux-18-20/monitoring/1440-light/1-5.png) | Shared stage checked |
| Monitoring | uptime | 5/5 | [uptime.1](https://man7.org/linux/man-pages/man1/uptime.1.html) | [Final beat](../../learnhub/tmp/linux-18-20/monitoring/1440-light/2-5.png) | Shared stage checked |
| Monitoring | free | 5/5 | [free.1](https://man7.org/linux/man-pages/man1/free.1.html) | [Final beat](../../learnhub/tmp/linux-18-20/monitoring/1440-light/3-5.png) | Shared stage checked |
| Monitoring | vmstat | 5/5 | [vmstat.8](https://man7.org/linux/man-pages/man8/vmstat.8.html) | [Final beat](../../learnhub/tmp/linux-18-20/monitoring/1440-light/4-5.png) | Shared stage checked |
| Monitoring | iostat | 5/5 | [iostat.1](https://man7.org/linux/man-pages/man1/iostat.1.html) | [Final beat](../../learnhub/tmp/linux-18-20/monitoring/1440-light/5-5.png) | Shared stage checked |
| Monitoring | top · htop | 5/5 | [top.1](https://man7.org/linux/man-pages/man1/top.1.html), [htop.1](https://man7.org/linux/man-pages/man1/htop.1.html) | [Final beat](../../learnhub/tmp/linux-18-20/monitoring/1440-light/6-5.png) | Shared stage checked |
| Monitoring | Recap | 4/4 | [uptime.1](https://man7.org/linux/man-pages/man1/uptime.1.html), [free.1](https://man7.org/linux/man-pages/man1/free.1.html), [vmstat.8](https://man7.org/linux/man-pages/man8/vmstat.8.html), [iostat.1](https://man7.org/linux/man-pages/man1/iostat.1.html), [top.1](https://man7.org/linux/man-pages/man1/top.1.html) | [Final beat](../../learnhub/tmp/linux-18-20/monitoring/1440-light/7-4.png) | Shared stage checked |
| Security | Overview | 5/5 | [sudoers.5](https://man7.org/linux/man-pages/man5/sudoers.5.html) | [Final beat](../../learnhub/tmp/linux-18-20/security/1440-light/1-5.png) | Shared stage checked |
| Security | sudo | 5/5 | [sudoers.5](https://man7.org/linux/man-pages/man5/sudoers.5.html), [visudo.8](https://man7.org/linux/man-pages/man8/visudo.8.html) | [Final beat](../../learnhub/tmp/linux-18-20/security/1440-light/2-5.png) | Shared stage checked |
| Security | SELinux | 5/5 | [SELinux](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/using_selinux/) | [Final beat](../../learnhub/tmp/linux-18-20/security/1440-light/3-5.png) | Shared stage checked |
| Security | AppArmor | 5/5 | [AppArmor](https://documentation.ubuntu.com/server/how-to/security/apparmor/) | [Final beat](../../learnhub/tmp/linux-18-20/security/1440-light/4-5.png) | Shared stage checked |
| Security | Hardening | 6/6 | [Fail2ban](https://github.com/fail2ban/fail2ban/blob/master/man/jail.conf.5) | [Final beat](../../learnhub/tmp/linux-18-20/security/1440-light/5-6.png) | Shared stage checked |
| Security | Recap | 4/4 | [sudoers.5](https://man7.org/linux/man-pages/man5/sudoers.5.html), [SELinux](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/using_selinux/), [AppArmor](https://documentation.ubuntu.com/server/how-to/security/apparmor/) | [Final beat](../../learnhub/tmp/linux-18-20/security/1440-light/6-4.png) | Shared stage checked |
| Firewall | Overview | 4/4 | [nftables](https://wiki.nftables.org/wiki-nftables/index.php/Configuring_chains) | [Final beat](../../learnhub/tmp/linux-18-20/firewall/1440-light/1-4.png) | Shared stage checked |
| Firewall | firewalld | 5/5 | [firewalld](https://firewalld.org/documentation/man-pages/firewall-cmd.html) | [Final beat](../../learnhub/tmp/linux-18-20/firewall/1440-light/2-5.png) | Shared stage checked |
| Firewall | ufw | 5/5 | [UFW](https://manpages.ubuntu.com/manpages/noble/en/man8/ufw.8.html) | [Final beat](../../learnhub/tmp/linux-18-20/firewall/1440-light/3-5.png) | Shared stage checked |
| Firewall | nftables | 5/5 | [nftables](https://wiki.nftables.org/wiki-nftables/index.php/Configuring_chains) | [Final beat](../../learnhub/tmp/linux-18-20/firewall/1440-light/4-5.png) | Shared stage checked |
| Firewall | Persist | 6/6 | [firewalld](https://firewalld.org/documentation/man-pages/firewall-cmd.html) | [Final beat](../../learnhub/tmp/linux-18-20/firewall/1440-light/5-6.png) | Shared stage checked |
| Firewall | Recap | 4/4 | [firewalld](https://firewalld.org/documentation/man-pages/firewall-cmd.html), [nftables](https://wiki.nftables.org/wiki-nftables/index.php/Configuring_chains) | [Final beat](../../learnhub/tmp/linux-18-20/firewall/1440-light/6-4.png) | Shared stage checked |

- Playwright captured 558 beat states. Desktop contact sheets were visually reviewed and mobile dark screenshots were sampled for every step. Automated label geometry checks found no flagged overlaps, clipping or labels below 9 px. The capture run reported no horizontal page overflow, page errors or console errors.
- Motion pairs, beat selection, pause, replay and keyboard/pointer node details passed in all 19 steps. R, arrow navigation, Back/Next, fullscreen, mobile controls and reduced motion passed in each section. Native browser hover tooltip appearance and full-size inspection of every viewport/theme variant were outside this check.
- 978 tests passed, up from 975. The production build passed with the existing bundle-size warning.

### Sections 21–23 · Boot, Kernel and Swap

Baseline was 978 tests. These sections replace the placeholders using the shared stage, existing routes and outline order. The command panels show illustrative commands. No Linux lesson commands were executed on the Mac. Native command output and host configuration were outside browser verification.

Course references include the section outlines, sidebar definitions, practice JSON for each section, theory module m15 for Boot and Kernel and m06 for Swap. Per-step references are below.

[Screenshot gallery](../../learnhub/tmp/linux-21-23/index.html)

| Section | Step | Beats reviewed | Source | Screenshot | Result |
| --- | --- | ---: | --- | --- | --- |
| Boot | Overview | 4/4 | [boot](https://www.freedesktop.org/software/systemd/man/latest/bootup.html), [systemd](https://www.freedesktop.org/software/systemd/man/latest/systemd.special.html) | [Final beat](../../learnhub/tmp/linux-21-23/boot/1440-light/1-4.png) | Shared stage checked |
| Boot | Firmware | 5/5 | [grub](https://www.gnu.org/software/grub/manual/grub/grub.html) | [Final beat](../../learnhub/tmp/linux-21-23/boot/1440-light/2-5.png) | Shared stage checked |
| Boot | GRUB | 5/5 | [grub](https://www.gnu.org/software/grub/manual/grub/grub.html), [rhel](https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/managing_monitoring_and_updating_the_kernel/) | [Final beat](../../learnhub/tmp/linux-21-23/boot/1440-light/3-5.png) | Shared stage checked |
| Boot | Kernel | 5/5 | [boot](https://www.freedesktop.org/software/systemd/man/latest/bootup.html), [initramfs](https://docs.kernel.org/filesystems/ramfs-rootfs-initramfs.html) | [Final beat](../../learnhub/tmp/linux-21-23/boot/1440-light/4-5.png) | Shared stage checked |
| Boot | Targets | 5/5 | [systemctl](https://www.freedesktop.org/software/systemd/man/latest/systemctl.html), [systemd](https://www.freedesktop.org/software/systemd/man/latest/systemd.special.html) | [Final beat](../../learnhub/tmp/linux-21-23/boot/1440-light/5-5.png) | Shared stage checked |
| Boot | Rescue | 5/5 | [systemd](https://www.freedesktop.org/software/systemd/man/latest/systemd.special.html) | [Final beat](../../learnhub/tmp/linux-21-23/boot/1440-light/6-5.png) | Shared stage checked |
| Boot | Recap | 4/4 | [boot](https://www.freedesktop.org/software/systemd/man/latest/bootup.html), [systemctl](https://www.freedesktop.org/software/systemd/man/latest/systemctl.html) | [Final beat](../../learnhub/tmp/linux-21-23/boot/1440-light/7-4.png) | Shared stage checked |
| Kernel | Overview | 4/4 | [uname](https://man7.org/linux/man-pages/man1/uname.1.html), [modules](https://man7.org/linux/man-pages/man8/modprobe.8.html) | [Final beat](../../learnhub/tmp/linux-21-23/kernel/1440-light/1-4.png) | Shared stage checked |
| Kernel | uname | 5/5 | [uname](https://man7.org/linux/man-pages/man1/uname.1.html) | [Final beat](../../learnhub/tmp/linux-21-23/kernel/1440-light/2-5.png) | Shared stage checked |
| Kernel | lsmod | 5/5 | [lsmod](https://man7.org/linux/man-pages/man8/lsmod.8.html) | [Final beat](../../learnhub/tmp/linux-21-23/kernel/1440-light/3-5.png) | Shared stage checked |
| Kernel | modprobe | 5/5 | [modules](https://man7.org/linux/man-pages/man8/modprobe.8.html) | [Final beat](../../learnhub/tmp/linux-21-23/kernel/1440-light/4-5.png) | Shared stage checked |
| Kernel | sysctl | 5/5 | [sysctl](https://man7.org/linux/man-pages/man8/sysctl.8.html) | [Final beat](../../learnhub/tmp/linux-21-23/kernel/1440-light/5-5.png) | Shared stage checked |
| Kernel | Recap | 4/4 | [uname](https://man7.org/linux/man-pages/man1/uname.1.html), [lsmod](https://man7.org/linux/man-pages/man8/lsmod.8.html), [sysctl](https://man7.org/linux/man-pages/man8/sysctl.8.html) | [Final beat](../../learnhub/tmp/linux-21-23/kernel/1440-light/6-4.png) | Shared stage checked |
| Swap | Overview | 4/4 | [swapon](https://man7.org/linux/man-pages/man8/swapon.8.html) | [Final beat](../../learnhub/tmp/linux-21-23/swap/1440-light/1-4.png) | Shared stage checked |
| Swap | Partition | 5/5 | [mkswap](https://man7.org/linux/man-pages/man8/mkswap.8.html), [swapon](https://man7.org/linux/man-pages/man8/swapon.8.html) | [Final beat](../../learnhub/tmp/linux-21-23/swap/1440-light/2-5.png) | Shared stage checked |
| Swap | File | 5/5 | [mkswap](https://man7.org/linux/man-pages/man8/mkswap.8.html), [swapon](https://man7.org/linux/man-pages/man8/swapon.8.html) | [Final beat](../../learnhub/tmp/linux-21-23/swap/1440-light/3-5.png) | Shared stage checked |
| Swap | swappiness | 5/5 | [vm](https://kernel.org/doc/html/latest/admin-guide/sysctl/vm.html), [sysctl](https://man7.org/linux/man-pages/man8/sysctl.8.html) | [Final beat](../../learnhub/tmp/linux-21-23/swap/1440-light/4-5.png) | Shared stage checked |
| Swap | Monitor | 5/5 | [swapon](https://man7.org/linux/man-pages/man8/swapon.8.html), [vmstat](https://man7.org/linux/man-pages/man8/vmstat.8.html) | [Final beat](../../learnhub/tmp/linux-21-23/swap/1440-light/5-5.png) | Shared stage checked |
| Swap | Recap | 4/4 | [swapon](https://man7.org/linux/man-pages/man8/swapon.8.html) | [Final beat](../../learnhub/tmp/linux-21-23/swap/1440-light/6-4.png) | Shared stage checked |

- Playwright captured 534 beat states across the six viewport/theme combinations. All 89 desktop light beats were reviewed in contact sheets, with compact desktop and mobile samples from every step. The final automated pass flagged no overlapping labels, clipped labels, labels under 9 px, horizontal overflow or browser errors.
- Motion pairs and pause, seek, replay, node details, arrows, fullscreen, mobile controls and reduced motion passed in all three sections. Native tooltip appearance and full-size visual inspection of every variant were outside this pass.
- All 981 tests passed. The build passed with the existing bundle-size warning. The refreshed Linux bundle was verified on the local dashboard at port 4170.

### Sections 24–27 · Backup, Text, Environment and Troubleshooting

Baseline was 981 tests. These sections replace the placeholders using the shared stage, existing routes and outline order. The command panels show illustrative commands. No Linux lesson commands were executed on the Mac. Native command output and host configuration were outside browser verification.

Course references include the section outlines, sidebar definitions, practice JSON for each section, theory module m10 for Backup and m12 for Environment. Text and Troubleshooting have no section-level theory mapping. Per-step references are below.

[Screenshot gallery](../../learnhub/tmp/linux-24-27/index.html)

| Section | Step | Beats reviewed | Source | Screenshot | Result |
| --- | --- | ---: | --- | --- | --- |
| Backup | Strategy | 5/5 | [debian](https://www.debian.org/doc/manuals/debian-reference/ch10.en.html), [tar](https://www.gnu.org/software/tar/manual/html_node/) | [Final beat](../../learnhub/tmp/linux-24-27/backup/1440-light/1-5.png) | Shared stage checked |
| Backup | tar | 5/5 | [tar](https://www.gnu.org/software/tar/manual/html_node/) | [Final beat](../../learnhub/tmp/linux-24-27/backup/1440-light/2-5.png) | Shared stage checked |
| Backup | gzip | 5/5 | [gzip](https://www.gnu.org/software/gzip/manual/gzip.html) | [Final beat](../../learnhub/tmp/linux-24-27/backup/1440-light/3-5.png) | Shared stage checked |
| Backup | rsync | 5/5 | [rsync](https://man7.org/linux/man-pages/man1/rsync.1.html) | [Final beat](../../learnhub/tmp/linux-24-27/backup/1440-light/4-5.png) | Shared stage checked |
| Backup | Restore | 5/5 | [tar](https://www.gnu.org/software/tar/manual/html_node/) | [Final beat](../../learnhub/tmp/linux-24-27/backup/1440-light/5-5.png) | Shared stage checked |
| Backup | Recap | 4/4 | [tar](https://www.gnu.org/software/tar/manual/html_node/), [rsync](https://man7.org/linux/man-pages/man1/rsync.1.html) | [Final beat](../../learnhub/tmp/linux-24-27/backup/1440-light/6-4.png) | Shared stage checked |
| Text | Overview | 4/4 | [bash](https://www.gnu.org/software/bash/manual/bash.html) | [Final beat](../../learnhub/tmp/linux-24-27/text/1440-light/1-4.png) | Shared stage checked |
| Text | head · tail · wc | 5/5 | [coreutils](https://www.gnu.org/software/coreutils/manual/coreutils.html) | [Final beat](../../learnhub/tmp/linux-24-27/text/1440-light/2-5.png) | Shared stage checked |
| Text | grep | 5/5 | [grep](https://www.gnu.org/software/grep/manual/grep.html) | [Final beat](../../learnhub/tmp/linux-24-27/text/1440-light/3-5.png) | Shared stage checked |
| Text | cut | 5/5 | [coreutils](https://www.gnu.org/software/coreutils/manual/coreutils.html) | [Final beat](../../learnhub/tmp/linux-24-27/text/1440-light/4-5.png) | Shared stage checked |
| Text | sort · uniq | 5/5 | [coreutils](https://www.gnu.org/software/coreutils/manual/coreutils.html) | [Final beat](../../learnhub/tmp/linux-24-27/text/1440-light/5-5.png) | Shared stage checked |
| Text | awk | 5/5 | [awk](https://www.gnu.org/software/gawk/manual/gawk.html) | [Final beat](../../learnhub/tmp/linux-24-27/text/1440-light/6-5.png) | Shared stage checked |
| Text | sed | 5/5 | [sed](https://www.gnu.org/software/sed/manual/sed.html) | [Final beat](../../learnhub/tmp/linux-24-27/text/1440-light/7-5.png) | Shared stage checked |
| Text | Recap | 4/4 | [grep](https://www.gnu.org/software/grep/manual/grep.html), [coreutils](https://www.gnu.org/software/coreutils/manual/coreutils.html), [awk](https://www.gnu.org/software/gawk/manual/gawk.html), [sed](https://www.gnu.org/software/sed/manual/sed.html) | [Final beat](../../learnhub/tmp/linux-24-27/text/1440-light/8-4.png) | Shared stage checked |
| Env | Overview | 4/4 | [bash](https://www.gnu.org/software/bash/manual/bash.html) | [Final beat](../../learnhub/tmp/linux-24-27/env/1440-light/1-4.png) | Shared stage checked |
| Env | env | 5/5 | [coreutils](https://www.gnu.org/software/coreutils/manual/coreutils.html) | [Final beat](../../learnhub/tmp/linux-24-27/env/1440-light/2-5.png) | Shared stage checked |
| Env | PATH | 5/5 | [bash](https://www.gnu.org/software/bash/manual/bash.html) | [Final beat](../../learnhub/tmp/linux-24-27/env/1440-light/3-5.png) | Shared stage checked |
| Env | export | 5/5 | [bash](https://www.gnu.org/software/bash/manual/bash.html) | [Final beat](../../learnhub/tmp/linux-24-27/env/1440-light/4-5.png) | Shared stage checked |
| Env | .bashrc | 5/5 | [startup](https://www.gnu.org/software/bash/manual/html_node/Bash-Startup-Files.html) | [Final beat](../../learnhub/tmp/linux-24-27/env/1440-light/5-5.png) | Shared stage checked |
| Env | .profile | 5/5 | [startup](https://www.gnu.org/software/bash/manual/html_node/Bash-Startup-Files.html) | [Final beat](../../learnhub/tmp/linux-24-27/env/1440-light/6-5.png) | Shared stage checked |
| Env | Recap | 4/4 | [bash](https://www.gnu.org/software/bash/manual/bash.html), [startup](https://www.gnu.org/software/bash/manual/html_node/Bash-Startup-Files.html) | [Final beat](../../learnhub/tmp/linux-24-27/env/1440-light/7-4.png) | Shared stage checked |
| Troubleshooting | Method | 5/5 | [journal](https://www.freedesktop.org/software/systemd/man/latest/journalctl.html) | [Final beat](../../learnhub/tmp/linux-24-27/troubleshooting/1440-light/1-5.png) | Shared stage checked |
| Troubleshooting | CPU | 5/5 | [uptime](https://man7.org/linux/man-pages/man1/uptime.1.html), [top](https://man7.org/linux/man-pages/man1/top.1.html), [kill](https://man7.org/linux/man-pages/man1/kill.1.html) | [Final beat](../../learnhub/tmp/linux-24-27/troubleshooting/1440-light/2-5.png) | Shared stage checked |
| Troubleshooting | Memory | 5/5 | [free](https://man7.org/linux/man-pages/man1/free.1.html), [vmstat](https://man7.org/linux/man-pages/man8/vmstat.8.html) | [Final beat](../../learnhub/tmp/linux-24-27/troubleshooting/1440-light/3-5.png) | Shared stage checked |
| Troubleshooting | Disk | 5/5 | [coreutils](https://www.gnu.org/software/coreutils/manual/coreutils.html), [lsof](https://man7.org/linux/man-pages/man8/lsof.8.html), [iostat](https://man7.org/linux/man-pages/man1/iostat.1.html) | [Final beat](../../learnhub/tmp/linux-24-27/troubleshooting/1440-light/4-5.png) | Shared stage checked |
| Troubleshooting | Network | 5/5 | [ip](https://man7.org/linux/man-pages/man8/ip.8.html), [ping](https://man7.org/linux/man-pages/man8/ping.8.html), [ss](https://man7.org/linux/man-pages/man8/ss.8.html) | [Final beat](../../learnhub/tmp/linux-24-27/troubleshooting/1440-light/5-5.png) | Shared stage checked |
| Troubleshooting | Services | 5/5 | [systemctl](https://www.freedesktop.org/software/systemd/man/latest/systemctl.html), [journal](https://www.freedesktop.org/software/systemd/man/latest/journalctl.html), [nginx](https://nginx.org/en/docs/switches.html) | [Final beat](../../learnhub/tmp/linux-24-27/troubleshooting/1440-light/6-5.png) | Shared stage checked |
| Troubleshooting | Recap | 5/5 | [vmstat](https://man7.org/linux/man-pages/man8/vmstat.8.html), [free](https://man7.org/linux/man-pages/man1/free.1.html), [systemctl](https://www.freedesktop.org/software/systemd/man/latest/systemctl.html) | [Final beat](../../learnhub/tmp/linux-24-27/troubleshooting/1440-light/7-5.png) | Shared stage checked |

- Playwright captured 810 beat states across six viewport/theme combinations. All 135 light desktop beats were reviewed in contact sheets, with compact desktop and mobile samples from every step. The final data check matched each selected beat, status and expected transcript against the lesson. Geometry checks flagged no label overlap, clipping, text below 9 px or horizontal page overflow. The final capture logs contained no browser errors.
- Every step has a motion pair and passed pause, seek, replay, and keyboard and pointer activation of node details. R, arrow navigation, Back/Next, fullscreen, mobile controls and reduced motion passed in all four sections. Native hover tooltip appearance, native Linux command execution, and full-size inspection of all 810 views remain unverified.
- All 985 tests passed. The production build passed with the existing bundle-size warning. The refreshed Linux bundle was verified on local dashboard port 4170. Sections 28–30 are next.

### Sections 28–30 · Web Servers, Containers and Automation

Baseline was 985 tests. These sections replace the placeholders using the shared stage, existing routes and outline order. The command panels show illustrative commands. No Linux lesson commands were executed on the Mac. Native command output and host configuration were outside browser verification.

Course references include the section outlines and sidebar definitions. These three sections have empty practice JSON files and no section-level theory mapping, so lesson examples rely on the official references below. Per-step references are below.

[Screenshot gallery](../../learnhub/tmp/linux-28-30/index.html)

| Section | Step | Beats reviewed | Source | Screenshot | Result |
| --- | --- | ---: | --- | --- | --- |
| Webserver | Overview | 4/4 | [nginxIntro](https://nginx.org/en/docs/beginners_guide.html) | [Final beat](../../learnhub/tmp/linux-28-30/webserver/1440-light/1-4.png) | Shared stage checked |
| Webserver | Nginx | 5/5 | [nginx](https://nginx.org/en/docs/switches.html), [nginxIntro](https://nginx.org/en/docs/beginners_guide.html) | [Final beat](../../learnhub/tmp/linux-28-30/webserver/1440-light/2-5.png) | Shared stage checked |
| Webserver | Apache | 5/5 | [apache](https://httpd.apache.org/docs/2.4/vhosts/name-based.html), [override](https://httpd.apache.org/docs/2.4/mod/core.html#allowoverride) | [Final beat](../../learnhub/tmp/linux-28-30/webserver/1440-light/3-5.png) | Shared stage checked |
| Webserver | Proxy | 5/5 | [proxy](https://nginx.org/en/docs/http/ngx_http_proxy_module.html) | [Final beat](../../learnhub/tmp/linux-28-30/webserver/1440-light/4-5.png) | Shared stage checked |
| Webserver | TLS | 6/6 | [acme](https://letsencrypt.org/docs/challenge-types/), [certbot](https://eff-certbot.readthedocs.io/en/stable/using.html#renewing-certificates) | [Final beat](../../learnhub/tmp/linux-28-30/webserver/1440-light/5-6.png) | Shared stage checked |
| Webserver | Recap | 4/4 | [nginx](https://nginx.org/en/docs/switches.html), [configtest](https://httpd.apache.org/docs/2.4/programs/apachectl.html) | [Final beat](../../learnhub/tmp/linux-28-30/webserver/1440-light/6-4.png) | Shared stage checked |
| Containers | Basics | 4/4 | [docker](https://docs.docker.com/get-started/docker-overview/) | [Final beat](../../learnhub/tmp/linux-28-30/containers/1440-light/1-4.png) | Shared stage checked |
| Containers | Docker | 5/5 | [cli](https://docs.docker.com/reference/cli/docker/container/), [socket](https://docs.docker.com/engine/security/) | [Final beat](../../learnhub/tmp/linux-28-30/containers/1440-light/2-5.png) | Shared stage checked |
| Containers | Images | 5/5 | [layers](https://docs.docker.com/engine/storage/drivers/) | [Final beat](../../learnhub/tmp/linux-28-30/containers/1440-light/3-5.png) | Shared stage checked |
| Containers | Ports · volumes | 5/5 | [ports](https://docs.docker.com/engine/network/port-publishing/), [volumes](https://docs.docker.com/engine/storage/volumes/) | [Final beat](../../learnhub/tmp/linux-28-30/containers/1440-light/4-5.png) | Shared stage checked |
| Containers | Compose | 5/5 | [compose](https://docs.docker.com/compose/), [order](https://docs.docker.com/compose/how-tos/startup-order/) | [Final beat](../../learnhub/tmp/linux-28-30/containers/1440-light/5-5.png) | Shared stage checked |
| Containers | Podman | 5/5 | [podman](https://docs.podman.io/en/latest/markdown/podman.1.html), [rootless](https://github.com/containers/podman/blob/main/rootless.md) | [Final beat](../../learnhub/tmp/linux-28-30/containers/1440-light/6-5.png) | Shared stage checked |
| Containers | Recap | 4/4 | [docker](https://docs.docker.com/get-started/docker-overview/), [volumes](https://docs.docker.com/engine/storage/volumes/), [ports](https://docs.docker.com/engine/network/port-publishing/) | [Final beat](../../learnhub/tmp/linux-28-30/containers/1440-light/7-4.png) | Shared stage checked |
| Automation | Why | 4/4 | [playbook](https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_intro.html) | [Final beat](../../learnhub/tmp/linux-28-30/automation/1440-light/1-4.png) | Shared stage checked |
| Automation | Bash | 5/5 | [bash](https://www.gnu.org/software/bash/manual/bash.html), [timer](https://www.freedesktop.org/software/systemd/man/latest/systemd.timer.html) | [Final beat](../../learnhub/tmp/linux-28-30/automation/1440-light/2-5.png) | Shared stage checked |
| Automation | Ansible | 5/5 | [ansible](https://docs.ansible.com/ansible/latest/installation_guide/intro_installation.html), [ping](https://docs.ansible.com/ansible/latest/collections/ansible/builtin/ping_module.html) | [Final beat](../../learnhub/tmp/linux-28-30/automation/1440-light/3-5.png) | Shared stage checked |
| Automation | Inventory | 5/5 | [inventory](https://docs.ansible.com/ansible/latest/inventory_guide/intro_inventory.html), [adHoc](https://docs.ansible.com/ansible/latest/command_guide/intro_adhoc.html) | [Final beat](../../learnhub/tmp/linux-28-30/automation/1440-light/4-5.png) | Shared stage checked |
| Automation | Playbooks | 5/5 | [playbook](https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_intro.html), [file](https://docs.ansible.com/ansible/latest/collections/ansible/builtin/file_module.html) | [Final beat](../../learnhub/tmp/linux-28-30/automation/1440-light/5-5.png) | Shared stage checked |
| Automation | Recap | 4/4 | [playbook](https://docs.ansible.com/ansible/latest/playbook_guide/playbooks_intro.html), [adHoc](https://docs.ansible.com/ansible/latest/command_guide/intro_adhoc.html) | [Final beat](../../learnhub/tmp/linux-28-30/automation/1440-light/6-4.png) | Shared stage checked |

- Playwright captured 540 beat views across all six viewport and theme combinations. The light desktop sequences were reviewed in contact sheets. Automated geometry checks flagged no label overlaps, clipping, labels under 9 px, or page overflow after the Automation retake.
- Motion pairs were captured for all 19 steps. The browser run exercised beat selection, pause, replay, keyboard and pointer node details, arrow navigation, Back/Next, fullscreen, mobile controls and reduced motion. Native hover tooltip appearance and native Linux command output remain unverified.
- The local dashboard course check opened 244 steps across 30 sections and crossed all 29 section boundaries using Next. Sidebar navigation, Playbooks search and progress passed in a fresh browser context. The sweep found no placeholder text, text-card scenes, or browser errors on the lesson routes. Practice and theory destination content was outside the sweep. Sections 28–30 have no dedicated practice entries or section-level theory mappings.
- All 989 tests passed, up from 985. The production build passed with the existing bundle-size warning. The updated Linux bundle is served by the local dashboard on port 4170.

### Sections 29–30 · Namespaces and Control Groups

Baseline 990/990. Final 995/995. The production build passed with the existing bundle-size warning. Containers and Automation moved to sidebar positions 31 and 32. Their ID-based links still resolve. Playwright opened 263 lesson steps and tested Next across all 31 section boundaries.

Captured all 92 beats in six browser profiles (552 captures). Checked the 1440×900 light stage contact sheets and automated label-size, overlap, clipping, page overflow and browser-error checks across all six profiles. The geometry check covers labels and does not detect all artwork intersections. Playwright verified motion, pause, replay and node details in all 19 steps. It checked keyboard and mobile navigation, fullscreen and reduced motion in each section. Lesson commands were not executed. Live Linux output and host-dependent effects remain unverified. The course-wide sweep checked route and step loading. It did not compare the existing sections pixel by pixel.

[Screenshot gallery](../../learnhub/tmp/linux-namespaces-cgroups/index.html)

| Section | Step | Beats captured | Sources | Screenshot | Result |
| --- | --- | ---: | --- | --- | --- |
| Namespaces | Overview | 4/4 | [namespaces](https://man7.org/linux/man-pages/man7/namespaces.7.html) | [Final beat](../../learnhub/tmp/linux-namespaces-cgroups/namespaces/1440-light/1-4.png) | Shared stage captured |
| Namespaces | Inspect namespaces | 5/5 | [namespaces](https://man7.org/linux/man-pages/man7/namespaces.7.html), [lsns](https://man7.org/linux/man-pages/man8/lsns.8.html) | [Final beat](../../learnhub/tmp/linux-namespaces-cgroups/namespaces/1440-light/2-5.png) | Shared stage captured |
| Namespaces | PID namespaces | 5/5 | [pid](https://man7.org/linux/man-pages/man7/pid_namespaces.7.html), [unshare](https://man7.org/linux/man-pages/man1/unshare.1.html) | [Final beat](../../learnhub/tmp/linux-namespaces-cgroups/namespaces/1440-light/3-5.png) | Shared stage captured |
| Namespaces | Mount namespaces | 5/5 | [mount](https://man7.org/linux/man-pages/man7/mount_namespaces.7.html), [unshare](https://man7.org/linux/man-pages/man1/unshare.1.html) | [Final beat](../../learnhub/tmp/linux-namespaces-cgroups/namespaces/1440-light/4-5.png) | Shared stage captured |
| Namespaces | Network namespaces | 6/6 | [netns](https://man7.org/linux/man-pages/man8/ip-netns.8.html) | [Final beat](../../learnhub/tmp/linux-namespaces-cgroups/namespaces/1440-light/5-6.png) | Shared stage captured |
| Namespaces | UTS and IPC | 5/5 | [namespaces](https://man7.org/linux/man-pages/man7/namespaces.7.html), [unshare](https://man7.org/linux/man-pages/man1/unshare.1.html) | [Final beat](../../learnhub/tmp/linux-namespaces-cgroups/namespaces/1440-light/6-5.png) | Shared stage captured |
| Namespaces | User namespaces | 5/5 | [user](https://man7.org/linux/man-pages/man7/user_namespaces.7.html), [unshare](https://man7.org/linux/man-pages/man1/unshare.1.html) | [Final beat](../../learnhub/tmp/linux-namespaces-cgroups/namespaces/1440-light/7-5.png) | Shared stage captured |
| Namespaces | Create and enter | 5/5 | [unshare](https://man7.org/linux/man-pages/man1/unshare.1.html), [nsenter](https://man7.org/linux/man-pages/man1/nsenter.1.html) | [Final beat](../../learnhub/tmp/linux-namespaces-cgroups/namespaces/1440-light/8-5.png) | Shared stage captured |
| Namespaces | Recap | 4/4 | [namespaces](https://man7.org/linux/man-pages/man7/namespaces.7.html) | [Final beat](../../learnhub/tmp/linux-namespaces-cgroups/namespaces/1440-light/9-4.png) | Shared stage captured |
| Cgroups | Overview | 4/4 | [v2](https://docs.kernel.org/admin-guide/cgroup-v2.html) | [Final beat](../../learnhub/tmp/linux-namespaces-cgroups/cgroups/1440-light/1-4.png) | Shared stage captured |
| Cgroups | Hierarchy | 5/5 | [v2](https://docs.kernel.org/admin-guide/cgroup-v2.html) | [Final beat](../../learnhub/tmp/linux-namespaces-cgroups/cgroups/1440-light/2-5.png) | Shared stage captured |
| Cgroups | Create and assign | 5/5 | [v2](https://docs.kernel.org/admin-guide/cgroup-v2.html), [systemd](https://www.freedesktop.org/software/systemd/man/latest/systemd.resource-control.html) | [Final beat](../../learnhub/tmp/linux-namespaces-cgroups/cgroups/1440-light/3-5.png) | Shared stage captured |
| Cgroups | CPU | 5/5 | [v2](https://docs.kernel.org/admin-guide/cgroup-v2.html), [systemd](https://www.freedesktop.org/software/systemd/man/latest/systemd.resource-control.html) | [Final beat](../../learnhub/tmp/linux-namespaces-cgroups/cgroups/1440-light/4-5.png) | Shared stage captured |
| Cgroups | Memory | 5/5 | [v2](https://docs.kernel.org/admin-guide/cgroup-v2.html), [systemd](https://www.freedesktop.org/software/systemd/man/latest/systemd.resource-control.html) | [Final beat](../../learnhub/tmp/linux-namespaces-cgroups/cgroups/1440-light/5-5.png) | Shared stage captured |
| Cgroups | I/O | 5/5 | [v2](https://docs.kernel.org/admin-guide/cgroup-v2.html) | [Final beat](../../learnhub/tmp/linux-namespaces-cgroups/cgroups/1440-light/6-5.png) | Shared stage captured |
| Cgroups | Task limits | 5/5 | [v2](https://docs.kernel.org/admin-guide/cgroup-v2.html), [systemd](https://www.freedesktop.org/software/systemd/man/latest/systemd.resource-control.html) | [Final beat](../../learnhub/tmp/linux-namespaces-cgroups/cgroups/1440-light/7-5.png) | Shared stage captured |
| Cgroups | Slices, scopes and services | 5/5 | [systemd](https://www.freedesktop.org/software/systemd/man/latest/systemd.resource-control.html), [run](https://www.freedesktop.org/software/systemd/man/latest/systemd-run.html), [theory](http://localhost:4170/linux/#/theory/m04/p14/s1) | [Final beat](../../learnhub/tmp/linux-namespaces-cgroups/cgroups/1440-light/8-5.png) | Shared stage captured |
| Cgroups | Monitor resource use | 5/5 | [v2](https://docs.kernel.org/admin-guide/cgroup-v2.html), [cgtop](https://www.freedesktop.org/software/systemd/man/latest/systemd-cgtop.html), [theory](http://localhost:4170/linux/#/theory/m04/p14/s1) | [Final beat](../../learnhub/tmp/linux-namespaces-cgroups/cgroups/1440-light/9-5.png) | Shared stage captured |
| Cgroups | Recap | 4/4 | [v2](https://docs.kernel.org/admin-guide/cgroup-v2.html), [namespaces](https://man7.org/linux/man-pages/man7/namespaces.7.html) | [Final beat](../../learnhub/tmp/linux-namespaces-cgroups/cgroups/1440-light/10-4.png) | Shared stage captured |

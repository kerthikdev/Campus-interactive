# Task: build Linux sections 11–30 with animation that matches the content

## Where
`/Users/kerthik/Downloads/Playground/interactive/linux/`
Read the applicable `AGENTS.md`, plus `frontend-ui-engineering` and `incremental-implementation`
under `../../learnhub/.agents/skills/`. Keep existing uncommitted work. Do not reset, stash,
commit or deploy. Do not run `create-course.mjs`.

## Current state (checked 28 Nov 2026)
- Section 11 `filesystems` (15 steps) is authored. It needs better animation only.
- Sections 12–30 (126 steps) are placeholders made by `outlineLesson` in `src/course.js`:
  one beat per step, the same `you → shell → topic` diagram, no commands, and the text
  "full walkthrough coming soon". They need lessons **and** animation.
- `npm test`: 957 of 957 passing.

## Sources for content
Use in this order. Do not contradict a higher source.
1. `src/outlines.js` (step names, titles, summaries) and `src/sections.js` (sidebar).
2. `src/practice-data/<section>.json` (commands and example output).
3. `src/theory-data/` modules mapped in `src/theory-map.js`.
4. Official man pages or project documentation for anything still missing.
Never invent command output. Take it from the virtual shell or practice data, or label it
"Example output". Report commands the virtual shell cannot run.

## How each lesson is built
- Follow the pattern of the authored sections (`_filesystem-management.js`, its guides file
  and its `*-beats` / `*-shell` tests). Add `src/lessons/_<section>.js` files and export
  them from new `ch*.js` files.
- Keep section ids, step names, step order and sidebar indexes.
- Each technique step: 5–7 beats showing the problem, the command, the change in the system,
  and verification. Overview and recap: 4–6 beats.
- Each step: two short body paragraphs, one takeaway, a transcript, a plain-language
  explanation per command, node explanations, and changing status values.

## Animation rules
- Each step uses the visual listed below, drawn by a small renderer in `src/scenes/`
  selected by a per-step `scene` field. Reuse renderers if they already exist.
- A renderer may be shared between sections, but neighbouring steps must not look alike.
- Each beat must change the picture in the way its caption and command describe.
- Do not use the packet loop `you → shell → node → shell → you` as the main animation.
- If a visual below conflicts with the sources, follow the sources and tell me.

## Visual for each step
Format: step: what moves.

**11 filesystems** — Overview: storage becomes a directory tree. / tree: branches unfold from /.
System directories: each directory opens with its purpose. Config & data: files sort into
/etc, /var, /home. Virtual & runtime: /proc and /sys values generated live. tmpfs: files held
in memory, gone after unmount. ext4 vs XFS: inode table linked to data blocks. mkfs: blank
blocks gain a structure. df: filesystem capacity bars. du: directory sizes add upward.
mount & fstab: volume attaches to a folder, entry persists after reboot. umount: busy mount
refuses, then detaches. fsck: unmounted filesystem scanned and repaired. Resize: device then
filesystem stretches. Recap: format → mount → measure → check.

**12 lvm** — Why: fixed partition fills; pooled space does not. PV: disk is marked as a
physical volume. VG: volumes merge into one pool. LV: slices carved from the pool. Extend:
volume and filesystem grow together. Snapshots: changed blocks keep their old copy.
Recap: disks → PV → VG → LV.

**13 networking** — Overview: host with interface, address, route and DNS. ip: address and
route table rows change. nmcli: runtime change versus saved profile across reboot.
hostname: name resolves to address. ping: echo goes out, reply and time return; loss shown.
traceroute: hops reveal one at a time as TTL rises. ss: listening ports tied to processes.
Recap: layered diagnosis path.

**14 ssh** — Overview: encrypted tunnel. ssh: host verification, login, remote prompt.
Keys: private key stays local, public key goes to authorized_keys, signature is verified.
scp: file travels through the tunnel. sftp: two-pane file browser. Config: short alias
expands to settings; hardening blocks a refused login. Recap: trust → connect → copy.

**15 scripting** — First script: lines execute top to bottom after permission is set.
Variables: values slot into placeholders. Conditions: path forks on exit status. Loops:
cursor repeats over each item. Functions: arguments enter a block, status returns.
Safety: failure stops the run, quoted values stay whole. Recap: flowchart replay.

**16 scheduling** — Overview: clock triggering jobs. crontab: entry added and run at its time.
Syntax: five time dials highlight matching moments. at: single countdown, runs once.
Timers: timer unit activates its service. Recap: repeat versus one-off.

**17 logs** — Overview: programs writing to collectors. /var/log: log files gain lines.
journalctl: filters narrow a stream. rsyslog: messages routed by facility and severity.
logrotate: current log renamed, compressed, oldest removed. Recap: write → route → read → rotate.

**18 monitoring** — Overview: dashboard. uptime: 1, 5 and 15 minute load against CPU count.
free: memory split into used, cache and available. vmstat: sampled rows with run queue and
swap activity. iostat: device throughput and busy meters. top: process list re-sorts.
Recap: symptom → matching tool.

**19 security** — Overview: protective layers. sudo: rule permits one command and logs it.
SELinux: process and file labels compared, access allowed or denied. AppArmor: path profile
fences a program. Hardening: repeated failures lead to an address ban. Recap: layers close.

**20 firewall** — Overview: packets at a gate. firewalld: zones, runtime versus permanent.
ufw: default deny with allow rules. nftables: packet walks table, chain, rules until a match.
Persist: test access, save, reload. Recap: match → verdict → persist.

**21 boot** — Overview: boot timeline. Firmware: hardware check and boot device. GRUB: menu
selects an entry. Kernel: kernel and initramfs load, root filesystem appears. Targets:
services start by dependency. Rescue: minimal target to repair. Recap: full timeline.

**22 kernel** — Overview: core with modules. uname: version fields highlighted. lsmod: loaded
modules and who uses them. modprobe: module and dependencies plug in or out. sysctl: setting
changes live, then persists in a config file. Recap: inspect → load → tune.

**23 swap** — Overview: memory pressure moving pages to disk. Partition: area initialised,
enabled and persisted. File: file created, permissions set, initialised, enabled.
swappiness: tendency dial, not a usage threshold. Monitor: swap use and activity over time.
Recap: create → enable → persist → watch.

**24 backup** — Strategy: original, second copy, separate location. tar: files bundle into one
archive. gzip: archive compresses. rsync: only differences transfer. Restore: unpack to a
safe place and compare. Recap: back up → verify → restore.

**25 text** — Overview: lines flowing through filters. head/tail/wc: selected window and
counters. grep: matching lines kept. cut: columns sliced. sort/uniq: lines reorder, then
adjacent duplicates collapse. awk: fields read and calculated. sed: stream substitution,
file unchanged unless edited in place. Recap: combined pipeline.

**26 env** — Overview: process carrying a variable bag. env: list contents. PATH: folders
searched in order. export: only exported values pass to a child process. .bashrc:
interactive shell loads it. .profile: login shell loads it. Recap: startup and inheritance.

**27 troubleshooting** — Method: decision tree from symptom to verification. CPU: find the
busy process. Memory: find pressure and its cause. Disk: space versus inode versus I/O.
Network: test each layer in order. Services: status, logs, config, restart. Recap: tree replay.

**28 webserver** — Overview: browser request and response. Nginx: config test, reload, serve.
Apache: virtual host selected by request name. Proxy: request forwarded to backend and back.
TLS: certificate checked, encrypted channel formed. Recap: request path.

**29 containers** — Basics: containers share the host kernel. Docker: command → engine →
container lifecycle. Images: layers stack, writable layer on top. Ports/volumes: port map
and data surviving container removal. Compose: services start together on a network.
Podman: daemonless, rootless process tree. Recap: image → container → storage and network.

**30 automation** — Why: manual drift across hosts. Bash: script repeats steps. Ansible:
control node connects over SSH. Inventory: hosts form groups. Playbooks: tasks report
changed on first run and ok on the next. Recap: desired state across all hosts.

## Quality rules
- Plain SVG and CSS, existing colour tokens, light and dark, no new dependencies.
- Text readable at 390px width; nothing overlapped or clipped.
- Pause, off-screen suspend, seek and replay control all motion.
- `prefers-reduced-motion` shows a clear static state for every beat.
- Success and failure do not rely on colour alone.
- Keyboard access and explanations for main objects.
- Sections 1–10, Practice, Labs, Playground, Theory and the virtual shell must not change.
  If a lesson needs a new virtual shell command, ask first.

## Order of work: one section per run
1. First run: section 12 `lvm` only. Verify, show screenshots, stop for approval.
2. Then one section per run: 13–30 in order, then the section 11 animation update.
3. Keep `PROGRESS_SECTIONS_11_30.md` with status, tests, sources used and open questions.
4. Never mark a section done if any of its steps still says "coming soon".

## Verify after each section
`npm test` (no new failures; add beats and scene tests), `npm run build`, and a real browser
check of every step and beat at 1440×900, 1280×720 and 390×844 in both themes. Check lesson
links and sidebar. Report what changed and what you could not verify.

// Additional teaching notes keyed by the published, one-based lesson routes.
export const auditNotes = {
  basics: {
    1: 'A terminal displays text and sends keystrokes. Bash is the shell that interprets those keystrokes as commands. For unfamiliar flags, use <a href="#/commands/5">the command’s manual</a>.',
    3: 'For an external program, a child can inherit the shell’s working directory and environment, then <code>exec</code> replaces that child’s program image. Builtins such as <code>cd</code> can change the shell itself.',
    5: 'Linux filenames on the lab filesystem are case-sensitive: <code>notes.txt</code> and <code>Notes.txt</code> are two names. The kernel is distributed under GPL version 2 only, with a syscall exception. Bundled software can have other licenses. The examples use a pinned Ubuntu 24.04 snapshot, with Fedora and RHEL-family commands shown separately. On these hosts <code>systemd</code> is PID 1 and manages services after boot.',
  },
  commands: {
    1: 'Use <code>hostname</code> to identify the host, <code>whoami</code> for your effective user, <code>uname -r</code> for the kernel, <code>date</code> for the clock and <code>uptime</code> for time since boot and load.',
    2: '<code>ls -R projects</code> descends into subdirectories.',
    3: '<code>.</code> means the current directory, and <code>..</code> means its parent. <code>cd .</code> leaves you in place. <code>HOME</code> names your home directory. <code>PATH</code> is the ordered list that Bash searches for external programs.',
    5: '<code>whatis ls</code> searches a manual index by name. <code>apropos directory</code> searches its descriptions. <code>type</code> can identify a builtin or alias, while <code>which</code> searches for an external executable. The virtual <code>man</code> and <code>less</code> show readable excerpts. In an interactive Linux pager, press <kbd>q</kbd> to exit.',
  },
  files: {
    3: '<code>wc</code> counts lines, words or bytes without changing the file.',
    4: '<code>cp -p</code> requests preservation of mode, timestamps and ownership when permitted. <code>cp -i</code> asks before overwriting. <code>diff</code> exits 0 for identical files and 1 for differences.',
    6: '<code>rm</code> removes directory entries directly. There is no trash. Preview wildcard matches using <code>ls</code> with the same spelling and working directory. In the browser, pipe <code>printf "n\\n"</code> or <code>printf "y\\n"</code> into <code>rm -i</code> to submit a confirmation answer explicitly.',
    7: '<code>locate</code> searches an index, which can omit recently created paths and retain recently removed ones. Use <code>find</code> for a live check under a known directory.',
  },
  users: {
    1: 'UID 0 identifies root. Local account ranges come from <code>/etc/login.defs</code>. Starting ordinary users at 1000 and reserving lower IDs for system accounts is common, with exceptions and site-specific settings. Keep password hashes private.',
    2: 'Use <code>-d</code> for a custom home and <code>-G</code> for supplementary groups when creating the account. With <code>-m</code>, new home files can come from <code>/etc/skel</code>. Debian-family distributions provide <code>adduser</code>, a higher-level account creation tool.',
    3: '<code>who</code> lists active terminal logins, <code>w</code> adds system activity and the current command, and <code>last</code> reads recorded sessions where the login history is enabled.',
    5: 'A password lock affects password authentication. Existing processes and alternative authentication can require their own offboarding steps.',
  },
  groups: {
    5: 'Ubuntu commonly grants administrative policy to the <code>sudo</code> group and RHEL to <code>wheel</code>, subject to sudoers. Membership of the <code>docker</code> group can grant root-equivalent access with a rootful daemon. Give it only to users authorized for that level of control.',
  },
  permissions: {
    3: 'A Linux process with DAC override capability can bypass ordinary mode and ACL checks. Policy layers, a read-only mount, and the requirement for some execute bit on an ordinary file still matter. Diagnose each layer before reaching for superuser access.',
  },
  processes: {
    3: 'Linux load averages include runnable tasks and tasks in uninterruptible sleep. <code>free -h</code> distinguishes total and available memory, and <code>uptime</code> gives load without opening top. In interactive top, <kbd>P</kbd> sorts by CPU, <kbd>M</kbd> by memory and <kbd>q</kbd> quits. See <a href="#/monitoring/1">System Monitoring</a>.',
    4: '<code>kill -l</code> lists signals. STOP cannot be caught and pauses a process until CONT. SIGHUP can trigger a reload if the daemon implements it. Bash conventionally reports a signal termination as 128 plus its signal number. A successful <code>kill</code> reports delivery, and the target’s status is separate.',
    5: 'Normal nice values range from −20 to 19. Lower values generally need extra privilege. Niceness changes CPU scheduling weight under contention.',
    6: '<code>$$</code> gives the shell PID and <code>$!</code> the last background PID. Use <code>ulimit -n</code> to inspect the shell’s file descriptor limit. It can differ between interactive shells and systemd services.',
  },
  services: {
    1: 'This Ubuntu 24.04 fixture reports systemd 255. Other supported distributions use different versions. <code>service</code> is a legacy interface for SysV scripts on systems that still support them. Use <code>systemctl</code> for systemd units.',
    4: '<code>systemctl list-timers</code> inspects scheduling. See <a href="#/scheduling/5">systemd timers</a>.',
    7: 'Plan host shutdown with affected users first. <code>systemctl reboot</code> restarts the host and <code>systemctl poweroff</code> turns it off. <code>shutdown</code> can schedule an operation and <code>shutdown -c</code> cancels a pending request. These host-level actions are reference material. The lab restores a virtual web service without rebooting.',
  },
  packages: {
    1: 'This lab uses a pinned repository snapshot, so candidate versions can differ from a current host.',
    2: 'Permission errors mean the process cannot open a lock. A lock held by a running APT or dpkg process means another transaction is in progress. Check the holder and let it finish before retrying. Deleting lock files does not end the other transaction.',
    5: 'On RHEL 9, <code>dnf</code> is the current package manager. <code>yum</code> is a compatibility command. Use <code>apt install</code> or <code>dnf install</code> to resolve dependencies, and <code>dpkg -L</code> or <code>rpm -ql</code> to list recorded files. Snap and Flatpak use separate package and update systems. Building from source often places files under <code>/usr/local</code>, where the distro package manager may not track them.',
  },
  disks: {
    1: 'Use the <a href="#/lvm/1">LVM lesson</a> for logical volume management and <a href="#/practice/theory/m06/p11/s1">the RAID reference</a> for redundancy. This training image’s FAT boot partition is shown at <code>/boot</code>. Ubuntu GRUB installations often mount their EFI system partition at <code>/boot/efi</code>.',
    2: '<code>lsblk -b</code> prints exact sizes in bytes. Its default suffixes are binary, so 20G here is 20 GiB or 21,474,836,480 bytes. A vendor’s 20 GB is 20,000,000,000 bytes.',
    5: 'A filesystem UUID identifies a filesystem signature. A partition UUID identifies a partition table entry. A <code>/dev/disk/by-id</code> symlink can identify the hardware or virtual device even if its short name changes. Use <code>dmesg</code> to check attachment messages and SMART tools to inspect supported hardware. Cloud and USB layers can conceal SMART information.',
  },
  filesystems: {
    9: 'On a systemd host, reload generated units after changing <code>fstab</code>. Keep the current session available while you run the configuration and mount checks.',
    11: 'A mounted e2fsck snapshot can be inconsistent even when its mode is read-only. This lab always checks offline.',
  },
};

export function withAuditNotes(id, lesson) {
  const notes = auditNotes[id];
  if (!notes) return lesson;
  return { ...lesson, steps: lesson.steps.map((step, index) => {
    const note = notes[index + 1];
    if (!note) return step;
    const body = [...step.body];
    if (body.length < 3) body.push(note);
    else body[body.length - 1] += '<br><br>' + note;
    return { ...step, body };
  }) };
}

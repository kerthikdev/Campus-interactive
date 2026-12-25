// Practice: scenario quizzes per chapter. Answers are remembered per question.
import { icon } from './icons.js';
import { store } from './store.js';
import { CHAPTERS, lessonById } from './course.js';
import { optionOrder } from './practice/option-order.js';

// [chapterId, lessonId, question, options, correctIndex, explanation]
const Q = [
  ['foundations', 'basics', 'Strictly speaking, what is “Linux”?', ['A distribution like Ubuntu', 'The kernel', 'The bash shell', 'A desktop environment'], 1, 'Linux is the kernel. A distribution bundles it with tools, a package manager and an installer.'],
  ['foundations', 'basics', 'How does a program like ls read a directory?', ['It reads the disk directly', 'It asks the kernel through system calls', 'The shell reads it for ls', 'Through the BIOS'], 1, 'Programs live in user space and must ask the kernel (system calls such as openat and getdents64) to touch hardware.'],
  ['foundations', 'commands', 'Which command shows the directory you are currently in?', ['ls', 'cd', 'pwd', 'whoami'], 2, 'pwd = print working directory.'],
  ['foundations', 'commands', 'After a command fails, what does `echo $?` print?', ['0', 'A non-zero exit code', 'The command name', 'Nothing'], 1, '$? holds the last exit code: 0 means success, anything else is an error.'],
  ['foundations', 'commands', 'What is the difference between `echo hi > f` and `echo hi >> f`?', ['None', '> appends, >> overwrites', '> overwrites, >> appends', '>> writes to stderr'], 2, '> truncates the file first; >> adds to the end.'],
  ['foundations', 'files', 'Which command creates a/b/c even if a and b don’t exist yet?', ['mkdir a/b/c', 'mkdir -p a/b/c', 'touch a/b/c', 'mkdir -r a/b/c'], 1, '-p creates missing parent directories (and doesn’t fail if they exist).'],
  ['foundations', 'files', 'How do you copy a directory and everything in it?', ['cp dir new', 'cp -r dir new', 'mv dir new', 'cp -a only'], 1, 'Directories need -r (recursive). -a also preserves permissions and timestamps.'],
  ['foundations', 'files', 'How do you find files larger than 100 MB under /var?', ['find /var -size +100M', 'ls -s /var | grep 100', 'du /var > 100M', 'grep -size 100M /var'], 0, 'find can filter by size, name, type, age and owner.'],

  ['users', 'users', 'Which command creates a user with a home directory and bash as the shell?', ['useradd bob', 'useradd -m -s /bin/bash bob', 'adduser -h bob', 'usermod -m bob'], 1, '-m creates /home/bob and -s sets the login shell.'],
  ['users', 'users', 'Where are password hashes stored?', ['/etc/passwd', '/etc/shadow', '/home/user/.password', '/var/log/auth.log'], 1, '/etc/passwd is world-readable account info; hashes live in root-only /etc/shadow.'],
  ['users', 'groups', 'You run `usermod -G docker bob` and Bob loses his other groups. What should you have run?', ['usermod -aG docker bob', 'groupadd docker bob', 'usermod -g docker bob', 'gpasswd bob'], 0, 'Without -a, -G replaces the whole supplementary group list. -aG appends.'],
  ['users', 'groups', 'A user was just added to a group but `groups` doesn’t show it yet. Why?', ['The group is broken', 'Group membership is read at login — log out and back in (or newgrp)', 'You need to reboot the server', 'groups only shows primary groups'], 1, 'Existing sessions keep their old group list until a new login.'],
  ['users', 'permissions', 'What does `chmod 640 secrets.txt` give?', ['rw-r-----', 'rwxr-----', 'rw-rw-r--', 'r--r-----'], 0, '6 = rw- (owner), 4 = r-- (group), 0 = --- (others).'],
  ['users', 'permissions', 'With umask 022, what are the default permissions of a new file?', ['777', '755', '644', '600'], 2, 'Files start at 666, minus 022 → 644. Directories start at 777 → 755.'],
  ['users', 'permissions', 'Why can’t you `cd` into a directory that has permissions rw-?', ['cd needs read permission', 'Entering a directory needs execute (x) permission', 'It’s a bug', 'Only root can cd'], 1, 'On directories, x means “may enter / traverse”; r means “may list names”.'],

  ['processes', 'processes', '`kill 1234` doesn’t stop a hung process. What is the last resort?', ['kill -15 1234', 'kill -9 1234', 'kill -HUP 1234', 'nice 1234'], 1, 'SIGTERM (15) asks politely; SIGKILL (9) can’t be caught, but skips cleanup.'],
  ['processes', 'processes', 'How do you start a long CPU job with lower priority?', ['nice -n 10 ./job', 'nice -n -10 ./job', 'kill -STOP job', 'bg ./job'], 0, 'Higher nice values mean lower priority. Negative values need root.'],
  ['processes', 'services', 'Which command starts nginx now AND at every boot?', ['systemctl start nginx', 'systemctl enable nginx', 'systemctl enable --now nginx', 'service nginx boot'], 2, 'enable = at boot, start = now; --now does both.'],
  ['processes', 'services', 'nginx failed to start. Where do you look first?', ['ls /etc', 'journalctl -u nginx -e (and systemctl status nginx)', 'top', 'history'], 1, 'systemd captures each service’s output in the journal.'],
  ['processes', 'packages', 'On Ubuntu, what should you run before `apt install` on a fresh server?', ['apt upgrade', 'apt update', 'dpkg -l', 'apt clean'], 1, 'apt update refreshes the package lists so apt knows the latest versions.'],
  ['processes', 'packages', 'Which family uses dnf/rpm?', ['Debian & Ubuntu', 'Fedora, RHEL, Rocky', 'Arch', 'Alpine'], 1, 'Red Hat family: dnf (yum on older releases) and rpm. Debian family: apt and dpkg.'],

  ['storage', 'disks', 'Which command shows disks and partitions as a tree?', ['df -h', 'lsblk', 'du -sh', 'mount'], 1, 'lsblk lists block devices, partitions, sizes and mount points.'],
  ['storage', 'disks', 'Why use UUIDs in /etc/fstab instead of /dev/sdb1?', ['They are shorter', 'Device names can change between boots; UUIDs don’t', 'fstab requires it', 'They are faster'], 1, 'Adding a disk can shift sdb to sdc. blkid shows each filesystem’s stable UUID.'],
  ['storage', 'filesystems', 'df says the disk is 100% full. Which command finds what’s using space?', ['df -i', 'du -sh /* | sort -h', 'lsblk', 'fsck'], 1, 'df shows totals per filesystem; du measures directories so you can drill down.'],
  ['storage', 'filesystems', 'When should you run fsck on a filesystem?', ['While it is mounted and busy', 'When it is unmounted (or at boot)', 'Every hour via cron', 'Never'], 1, 'Checking a mounted read-write filesystem can corrupt it.'],
  ['storage', 'lvm', 'What is the correct LVM order?', ['LV → VG → PV', 'PV → VG → LV', 'VG → PV → LV', 'PV → LV → VG'], 1, 'Disks become physical volumes, PVs are pooled into a volume group, and logical volumes are carved from the VG.'],
  ['storage', 'lvm', 'Which command grows a logical volume by 10 GB and resizes its filesystem?', ['lvextend -r -L +10G vg/data', 'vgextend +10G', 'resize2fs +10G', 'pvcreate -L 10G'], 0, '-r (--resizefs) grows the filesystem in the same step.'],

  ['network', 'networking', 'Which command lists listening TCP/UDP ports and their processes?', ['ip a', 'ss -tulpn', 'ping', 'traceroute'], 1, 'ss replaced netstat: -t tcp, -u udp, -l listening, -p process, -n numeric.'],
  ['network', 'networking', 'ping works by IP but not by name. What is broken?', ['The network cable', 'DNS resolution', 'The firewall', 'SSH'], 1, 'IP connectivity is fine; name lookup (DNS, /etc/resolv.conf) is failing.'],
  ['network', 'ssh', 'What should the permissions of ~/.ssh/id_ed25519 (private key) be?', ['644', '755', '600', '777'], 2, 'SSH refuses private keys readable by others.'],
  ['network', 'ssh', 'Which command installs your public key on a server for password-less login?', ['scp ~/.ssh/id_ed25519 host:', 'ssh-copy-id user@host', 'ssh-keygen host', 'sftp key host'], 1, 'ssh-copy-id appends your public key to ~/.ssh/authorized_keys on the server.'],

  ['shell', 'scripting', 'What must the first line of a bash script be?', ['#include bash', '#!/bin/bash', '// bash', 'run bash'], 1, 'The shebang tells the kernel which interpreter runs the file.'],
  ['shell', 'scripting', 'What does `set -euo pipefail` do?', ['Speeds up the script', 'Exit on errors, unset variables and failed pipes', 'Enables colours', 'Runs as root'], 1, 'It makes scripts fail loudly instead of continuing after an error.'],
  ['shell', 'scheduling', 'What does the cron schedule `0 2 * * *` mean?', ['Every 2 minutes', '02:00 every day', 'Every 2 hours', '2nd of every month'], 1, 'Fields: minute hour day-of-month month day-of-week.'],
  ['shell', 'scheduling', 'How do you run a command once, an hour from now?', ['crontab -e', 'at now + 1 hour', 'sleep cron', 'systemctl at'], 1, 'at schedules one-off jobs; cron and timers are for repeating jobs.'],

  ['observe', 'logs', 'How do you show only error-level messages from the current boot?', ['journalctl -p err -b', 'tail /var/log', 'dmesg -c', 'grep boot'], 0, '-p filters by priority, -b limits to the current boot.'],
  ['observe', 'logs', 'What stops /var/log from filling the disk over months?', ['fsck', 'logrotate', 'rsyslog', 'cron alone'], 1, 'logrotate rotates, compresses and deletes old logs on a schedule.'],
  ['observe', 'monitoring', '`uptime` shows a load average of 8.0 on a 4-core machine. What does that suggest?', ['It is idle', 'About twice as much work as CPUs can handle', 'Memory is full', 'Disk is full'], 1, 'Load ≈ runnable (and waiting) tasks. Load above the core count means queueing.'],
  ['observe', 'monitoring', 'free -h shows little “free” memory but plenty “available”. Problem?', ['Yes, add RAM now', 'No — Linux uses spare RAM as cache and frees it on demand', 'Yes, swap is broken', 'Reboot'], 1, 'Look at “available”, not “free”.'],

  ['security', 'security', 'Why use sudo instead of logging in as root?', ['It’s faster', 'Per-user accountability, logging and least privilege', 'Root can’t run commands', 'sudo encrypts commands'], 1, 'sudo grants specific privileges to specific users and logs every use.'],
  ['security', 'security', 'A web server can’t read files in /srv/www on a RHEL system even though permissions look right. Suspect?', ['DNS', 'SELinux labels (check ls -Z, restorecon)', 'cron', 'LVM'], 1, 'SELinux adds mandatory access control on top of normal permissions.'],
  ['security', 'firewall', 'On Ubuntu with ufw, which allows SSH?', ['ufw allow 22/tcp', 'ufw open ssh -p', 'iptables ssh', 'firewall-cmd --ssh'], 0, 'ufw allow ssh or ufw allow 22/tcp. Allow SSH before enabling ufw on a remote box!'],
  ['security', 'firewall', 'With firewalld, why might a rule vanish after reboot?', ['firewalld bug', 'It was added without --permanent', 'SELinux removed it', 'The zone was deleted'], 1, 'Runtime rules are lost on reload; use --permanent then firewall-cmd --reload.'],

  ['boot', 'boot', 'What is the usual boot order?', ['GRUB → firmware → kernel → systemd', 'Firmware (BIOS/UEFI) → GRUB → kernel → systemd', 'Kernel → GRUB → systemd', 'systemd → kernel → GRUB'], 1, 'Firmware loads the bootloader, which loads the kernel and initramfs, which starts systemd (PID 1).'],
  ['boot', 'kernel', 'Which command loads a kernel module and its dependencies?', ['insmod', 'modprobe', 'lsmod', 'sysctl'], 1, 'modprobe resolves dependencies; lsmod lists loaded modules.'],
  ['boot', 'kernel', 'How do you make a sysctl setting survive reboots?', ['sysctl -w only', 'Put it in /etc/sysctl.d/*.conf', 'Edit /proc directly', 'Recompile the kernel'], 1, 'sysctl -w changes the running kernel; files in /etc/sysctl.d are applied at boot.'],

  ['backup', 'swap', 'What happens when RAM is full and there is no swap?', ['The system pauses', 'The OOM killer terminates a process', 'The disk fills', 'Nothing'], 1, 'The out-of-memory killer picks a process to kill to free memory.'],
  ['backup', 'backup', 'What does the 3-2-1 backup rule mean?', ['3 servers, 2 disks, 1 cloud', '3 copies, 2 media types, 1 offsite', '3 daily, 2 weekly, 1 monthly', 'Backup every 3 hours'], 1, 'Keep three copies on two kinds of storage, with one off-site.'],
  ['backup', 'backup', 'Which rsync option deletes files at the destination that no longer exist at the source?', ['-z', '--delete', '-n', '--remove-source-files'], 1, 'Run with -n (dry run) first — --delete is powerful.'],

  ['tools', 'text', 'How do you count unique IPs in an access log (first field)?', ["awk '{print $1}' access.log | sort | uniq -c | sort -rn", 'grep -c ip access.log', 'cut access.log | wc', 'sed count access.log'], 0, 'uniq only collapses adjacent lines, so sort first.'],
  ['tools', 'text', "What does `sed -i 's/http/https/g' site.conf` do?", ['Prints the file', 'Replaces every http with https in the file', 'Deletes lines with http', 'Counts http'], 1, '-i edits in place; s///g substitutes all matches on each line.'],
  ['tools', 'env', 'You set `VAR=1` and a script you run can’t see it. Why?', ['Typo', 'It wasn’t exported to child processes', 'Scripts can’t read variables', 'It needs sudo'], 1, 'export VAR=1 makes it part of the environment that child processes inherit.'],
  ['tools', 'env', 'Where do you put PATH changes so every new interactive bash shell gets them?', ['/tmp', '~/.bashrc', '/var/log', '/etc/hostname'], 1, '~/.bashrc runs for interactive shells; ~/.profile for login shells.'],
  ['tools', 'troubleshooting', 'A service is slow. What’s a good first sweep?', ['Reboot', 'uptime, top, free -h, df -h, iostat, journalctl', 'Reinstall', 'Delete logs'], 1, 'Check CPU, memory, disk space/IO, then logs — find the bottleneck before changing anything.'],

  ['servers', 'webserver', 'After editing nginx config, what should you run before reloading?', ['nginx -t', 'nginx -v', 'rm nginx.conf', 'systemctl stop nginx'], 0, 'nginx -t checks the syntax; then systemctl reload nginx without dropping connections.'],
  ['servers', 'containers', 'What’s the main difference between a container and a VM?', ['Containers are slower', 'Containers share the host kernel; VMs run their own kernel', 'VMs are smaller', 'No difference'], 1, 'Containers isolate processes with namespaces and cgroups on the host kernel.'],
  ['servers', 'containers', 'Which maps host port 8080 to port 80 in a container?', ['docker run -p 8080:80 nginx', 'docker run -p 80:8080 nginx', 'docker port 8080 nginx', 'docker expose 80'], 0, '-p HOST:CONTAINER.'],
  ['servers', 'automation', 'Why is Ansible described as “agentless”?', ['It has no config', 'It connects over SSH; nothing extra to install on managed hosts', 'It runs only locally', 'It uses agents'], 1, 'Ansible pushes tasks over SSH using Python already on the target.'],
];

const QUESTIONS = Q.map(([, lesson, q, options, answer, why], i) => ({ id: `q${i}`, chapter: lesson, lesson, q, options, answer, why }));

let filter = 'all';

export function renderPractice(box) {
  const answers = store.get('quiz', {});
  const list = QUESTIONS.filter((x) => filter === 'all' || x.chapter === filter);
  const answered = QUESTIONS.filter((x) => answers[x.id] != null);
  const correct = answered.filter((x) => answers[x.id] === x.answer).length;
  const pct = answered.length ? Math.round((correct / answered.length) * 100) : 0;

  box.innerHTML = `
    <section class="lesson-head">
      <div class="lesson-head__text">
        <h1>Practice</h1>
        <p class="subtitle">${QUESTIONS.length} scenario questions across the course. Pick an answer to see why it’s right — or wrong.</p>
      </div>
      <div class="badges">
        <span class="badge badge--green">${icon('check', 13)} ${correct} / ${answered.length} correct</span>
        <span class="badge badge--violet">${icon('target', 13)} ${answered.length} / ${QUESTIONS.length} answered</span>
      </div>
    </section>
    <div class="quiz-bar">
      <div class="progress-track"><i style="width:${(answered.length / QUESTIONS.length) * 100}%"></i></div>
      <span class="small muted">${pct}% accuracy</span>
      <button class="btn btn--sm" id="quiz-reset">${icon('replay', 13)}<span>Reset</span></button>
    </div>
    <div class="chips" id="quiz-chips">
      <button class="chip ${filter === 'all' ? 'is-active' : ''}" data-f="all">All</button>
      ${CHAPTERS.map((c) => {
        const n = QUESTIONS.filter((x) => x.chapter === c.id);
        if (!n.length) return '';
        const done = n.filter((x) => answers[x.id] != null).length;
        return `<button class="chip ${filter === c.id ? 'is-active' : ''}" data-f="${c.id}" title="${c.title}"><i style="background:${c.color}"></i>${c.number}. ${c.title} <span class="muted">${done}/${n.length}</span></button>`;
      }).join('')}
    </div>
    <div class="quiz">
      ${list.map((x, k) => {
        const a = answers[x.id];
        const done = a != null;
        const lesson = lessonById(x.lesson);
        return `
        <section class="card question ${done ? (a === x.answer ? 'is-right' : 'is-wrong') : ''}" data-q="${x.id}">
          <div class="question__top"><span class="eyebrow">Question ${k + 1}</span><a class="question__lesson" href="#/${x.lesson}/1">${icon('book', 12)} ${lesson.title}</a></div>
          <h3>${x.q}</h3>
          <div class="options">
            ${optionOrder(x.id, x.options.length).map((i, position) => [x.options[i], i, position]).map(([o, i, position]) => `
              <button class="option ${done && i === x.answer ? 'is-correct' : ''} ${done && i === a && a !== x.answer ? 'is-picked-wrong' : ''}" data-i="${i}" ${done ? 'disabled' : ''}>
                <span class="option__key">${'ABCD'[position]}</span><span>${o}</span>
                ${done && i === x.answer ? icon('check', 15) : ''}${done && i === a && a !== x.answer ? icon('x', 15) : ''}
              </button>`).join('')}
          </div>
          ${done ? `<div class="callout callout--${a === x.answer ? 'tip' : 'warn'}"><span class="callout__icon">${icon(a === x.answer ? 'check' : 'bulb', 15)}</span><div><span class="eyebrow">${a === x.answer ? 'Correct' : 'Not quite'}</span><p>${x.why}</p></div></div>` : ''}
        </section>`;
      }).join('')}
    </div>`;

  box.querySelector('#quiz-chips').onclick = (e) => {
    const c = e.target.closest('[data-f]');
    if (!c) return;
    filter = c.dataset.f;
    renderPractice(box);
  };
  box.querySelector('#quiz-reset').onclick = () => {
    store.set('quiz', {});
    renderPractice(box);
  };
  box.querySelectorAll('.question').forEach((card) => {
    card.addEventListener('click', (e) => {
      const opt = e.target.closest('.option');
      if (!opt || opt.disabled) return;
      const all = store.get('quiz', {});
      all[card.dataset.q] = +opt.dataset.i;
      store.set('quiz', all);
      const y = box.scrollTop;
      renderPractice(box);
      box.scrollTop = y;
    });
  });
}

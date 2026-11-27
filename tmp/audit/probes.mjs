import { createShell } from '../../interactive/linux/src/shell/engine.js';
import { DISK_FIXTURES } from '../../interactive/linux/src/lessons/_disk-management.js';
import { PROCESS_FIXTURES } from '../../interactive/linux/src/lessons/_process-management.js';
import { SERVICE_FIXTURES } from '../../interactive/linux/src/lessons/_service-management.js';
import { READY_APT, ROCKY_PACKAGES } from '../../interactive/linux/src/lessons/_package-management.js';
import { FS_RAW } from '../../interactive/linux/src/lessons/_filesystem-management.js';

const examples = {
  basics: ['uname --release', 'uname -o', 'uname -smr', 'uname -s', 'nproc --count', 'nproc',
    'strace -e trace=openat,getdents64,write ls /etc', 'ls Notes.txt', 'whoami', 'sudo whoami'],
  commands: ['ls -R projects', 'ls --help', 'man ls', 'whatis ls', 'apropos directory', 'which ls', 'type ls', 'less notes.txt', 'echo "$HOME"', 'alias ll="ls -l"', 'll',
    'true; echo $?', 'false || echo fallback', 'cat < notes.txt', 'ls missing 2> error.txt', 'cat error.txt', 'echo "$(pwd)"',
    'touch a.log b.log', 'ls ?.log', 'ls [ab].log', 'echo "a b" | wc -w', 'clear', 'hostname', 'date', 'uptime'],
  files: ['touch audit1', 'cp -p audit1 audit2', 'diff audit1 audit2', 'rm -i audit1', 'ls audit1', 'locate notes.txt', 'nano notes.txt',
    'vim notes.txt', 'tar --help', 'gzip --help', 'ln notes.txt linked.txt', 'stat linked.txt', 'ln -s notes.txt alias.txt', 'cat alias.txt', 'tree'],
  users: ['who', 'w', 'last', 'adduser --help', 'sudo visudo -c', 'ls /etc/skel', 'sudo useradd -m -s /usr/sbin/nologin -d /home/build build',
    'sudo chage -l build', 'sudo usermod -e 1 build', 'cat /etc/login.defs', 'passwd -S alex'],
  groups: ['sudo groupadd -g 2201 team', 'sudo usermod -aG team alex', 'id', 'id alex', 'newgrp team', 'sudo gpasswd -d alex team'],
  permissions: ['touch audit.txt', 'getfacl audit.txt', 'setfacl -m u:alex:r-- audit.txt', 'namei -l /home/alex/audit.txt', "bash -c 'true; echo $?'"],
  processes: ['kill -l', 'echo $$', 'sleep 300 &', 'echo $!', 'disown', 'jobs', 'ulimit -a', 'cat /proc/3120/status', 'htop --version', 'uptime', 'free -h'],
  services: ['systemctl --version', 'systemctl get-default', 'systemctl --failed', 'systemctl list-timers', 'service nginx status',
    'systemctl is-active nginx', 'reboot --help', 'shutdown --help', 'poweroff --help'],
  packages: ['cat /etc/os-release', 'apt --version', 'apt-cache policy nginx', 'apt list --upgradable', 'apt-get -s upgrade', 'add-apt-repository --help'],
  rocky: ['cat /etc/os-release', 'dnf --version', 'yum list installed', 'rpm -q nginx'],
  disks: ['lsblk -b', 'lsblk -o NAME,SIZE', 'ls /dev/disk/by-id', 'dmesg', 'sudo smartctl -i /dev/sda', 'sudo partprobe /dev/sdb'],
  filesystems: ['sudo tune2fs -l /dev/sda2', 'resize2fs -h', 'findmnt /', 'df -h /', 'sudo findmnt --verify'],
};
const fixtures = { processes: PROCESS_FIXTURES, services: SERVICE_FIXTURES, packages: READY_APT, rocky: ROCKY_PACKAGES, disks: DISK_FIXTURES, filesystems: FS_RAW };
for (const [section, commands] of Object.entries(examples)) {
  const shell = createShell({ fixtures: fixtures[section] ?? {} });
  for (const command of commands) {
    const { out, err, code } = shell.run(command);
    console.log([section, command, String(code), (out || err || '').replaceAll('\n', ' · ').slice(0, 150)].join('\t'));
  }
}

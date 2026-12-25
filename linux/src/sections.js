import { orderedSteps, topicOrder } from './lesson-order.js';

// The 32 sections of the Linux course, in order. Each section is one topic (one lesson).
// items = the sub-topics shown under it in the sidebar: [label, step index (0-based)].
// Rules (enforced by tests/sections.test.mjs):
//   - every item points at a real step, in ascending order, no two items on the same step
//   - every step between the overview (0) and the recap (last) has exactly one item
// Labels for outline topics mirror the section titles in outlines.js.
export const LEGACY_SECTIONS = [
  ['basics', 'Linux Basics', [
    ['The kernel', 1], ['The shell', 2], ['System calls', 3], ['Distributions', 4]]],
  ['commands', 'Linux Commands', [
    ['pwd & ls', 1], ['cd & paths', 2], ['cat & echo', 3], ['man & --help', 4], ['history & exit codes', 5]]],
  ['files', 'File and Directory Management', [
    ['mkdir', 1], ['touch', 2], ['cp', 3], ['mv', 4], ['rm', 5], ['find', 6], ['Recap', 7]]],
  ['users', 'User Management', [
    ['useradd & passwd', 1], ['su & sudo -u', 2], ['usermod', 3], ['Locking accounts', 4], ['userdel', 5]]],
  ['groups', 'Group Management', [
    ['groupadd', 1], ['usermod -aG', 2], ['groupmod', 3], ['Shared directories', 4], ['groupdel', 5], ['Recap', 6]]],
  ['permissions', 'File Permissions', [
    ['Permission denied', 1], ['chmod', 2], ['Executable scripts', 3], ['chown & chgrp', 4], ['umask & special bits', 5]]],
  ['processes', 'Process Management', [
    ['ps', 1], ['top', 2], ['kill & signals', 3], ['nice', 4], ['Jobs: fg & bg', 5]]],
  ['services', 'Service Management', [
    ['systemctl status & stop', 1], ['start & restart', 2], ['enable vs start', 3], ['journalctl -u', 4], ['Unit files', 5], ['Recap', 6]]],
  ['packages', 'Package Management', [
    ['apt update & upgrade', 1], ['apt install', 2], ['remove & purge', 3], ['dnf, rpm & dpkg', 4]]],
  ['disks', 'Disk Management', [
    ['lsblk', 1], ['fdisk', 2], ['parted', 3], ['blkid', 4]]],
  ['filesystems', 'File System Management', [
    ['The / tree', 1], ['System directories', 2], ['Config & data', 3], ['Virtual & runtime', 4],
    ['mkfs', 5], ['df', 6], ['du', 7], ['mount & fstab', 8], ['umount', 9], ['fsck', 10]]],
  ['lvm', 'LVM Management', [
    ['Physical volumes', 1], ['Volume groups', 2], ['Logical volumes', 3], ['Extending volumes', 4], ['Snapshots', 5]]],
  ['networking', 'Networking', [
    ['ip', 1], ['nmcli', 2], ['hostname & DNS', 3], ['ping', 4], ['traceroute', 5], ['ss', 6]]],
  ['ssh', 'SSH and Remote Access', [
    ['ssh', 1], ['SSH keys', 2], ['scp', 3], ['sftp', 4], ['Hardening & ~/.ssh/config', 5]]],
  ['scripting', 'Shell Scripting', [
    ['Variables', 1], ['Conditions', 2], ['Loops', 3], ['Functions & arguments', 4], ['Safer scripts', 5]]],
  ['scheduling', 'Job Scheduling', [
    ['crontab', 1], ['Cron schedules', 2], ['at', 3], ['systemd timers', 4]]],
  ['logs', 'Log Management', [
    ['/var/log', 1], ['journalctl', 2], ['rsyslog', 3], ['logrotate', 4]]],
  ['monitoring', 'System Monitoring', [
    ['uptime & load', 1], ['free', 2], ['vmstat', 3], ['iostat', 4], ['top & htop', 5]]],
  ['security', 'Security Management', [
    ['sudo & sudoers', 1], ['SELinux', 2], ['AppArmor', 3], ['Hardening & fail2ban', 4]]],
  ['firewall', 'Firewall Management', [
    ['firewalld', 1], ['ufw', 2], ['nftables', 3], ['Saving & testing rules', 4]]],
  ['boot', 'Boot Management', [
    ['BIOS & UEFI', 1], ['GRUB', 2], ['Kernel & initramfs', 3], ['Boot targets', 4], ['Rescue mode', 5]]],
  ['kernel', 'Kernel Management', [
    ['uname', 1], ['lsmod', 2], ['modprobe', 3], ['sysctl', 4]]],
  ['swap', 'Storage and Swap', [
    ['Swap partitions', 1], ['Swap files', 2], ['swappiness', 3], ['Storage monitoring', 4]]],
  ['backup', 'Backup and Restore', [
    ['tar', 1], ['gzip', 2], ['rsync', 3], ['Restoring', 4]]],
  ['text', 'Text Processing', [
    ['head, tail & wc', 1], ['grep', 2], ['cut', 3], ['sort & uniq', 4], ['awk', 5], ['sed', 6]]],
  ['env', 'Environment Variables', [
    ['env & printenv', 1], ['PATH', 2], ['export', 3], ['.bashrc', 4], ['.profile', 5]]],
  ['troubleshooting', 'Linux Troubleshooting', [
    ['CPU', 1], ['Memory', 2], ['Disk', 3], ['Network', 4], ['Services', 5]]],
  ['webserver', 'Web Server Management', [
    ['Nginx', 1], ['Apache', 2], ['Reverse proxy', 3], ['HTTPS & TLS', 4]]],
  ['namespaces', 'Linux Namespaces', [
    ['lsns', 1], ['PID', 2], ['Mount', 3], ['Network', 4], ['UTS & IPC', 5], ['User', 6], ['unshare · nsenter', 7]]],
  ['cgroups', 'Control Groups (cgroups)', [
    ['Hierarchy', 1], ['Create & assign', 2], ['CPU', 3], ['Memory', 4], ['I/O', 5], ['PIDs', 6], ['systemd', 7], ['Monitor', 8]]],
  ['containers', 'Containers', [
    ['Docker', 1], ['Images & Dockerfiles', 2], ['Ports & volumes', 3], ['Docker Compose', 4], ['Podman', 5]]],
  ['automation', 'Linux Automation', [
    ['Bash automation', 1], ['Ansible basics', 2], ['Inventory & ad-hoc', 3], ['Playbooks', 4]]],
];

export const SECTIONS = LEGACY_SECTIONS.map(([section, title, items]) => {
  if (!topicOrder[section]) return [section, title, items];
  const original = new Map(items.map(([label, index]) => [index, label]));
  const additions = new Map(topicOrder[section].map(([, id, label]) => [id, label]));
  const order = orderedSteps(section);
  return [section, title, order.slice(1).map((id, index) =>
    [index === order.length - 2 ? 'Recap' : original.get(id) ?? additions.get(id), index + 1])];
});

// The shared lesson builders default every topic to 'Beginner', which mislabels topics such
// as namespaces, cgroups and kernel tuning. Levels are set here, per section, in one place.
export const SECTION_LEVELS = {
  Beginner: ['basics', 'commands', 'files', 'users', 'groups', 'permissions', 'processes', 'services',
    'packages', 'text', 'env'],
  Intermediate: ['disks', 'filesystems', 'networking', 'ssh', 'scripting', 'scheduling', 'logs', 'monitoring',
    'security', 'firewall', 'swap', 'backup', 'webserver', 'automation'],
  Advanced: ['lvm', 'boot', 'kernel', 'troubleshooting', 'namespaces', 'cgroups', 'containers'],
};
export const sectionLevel = (id) => Object.keys(SECTION_LEVELS).find((level) => SECTION_LEVELS[level].includes(id));

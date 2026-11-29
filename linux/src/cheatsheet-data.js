// [title, lesson to link, rows]
export const CHEATS = [
  ['Navigation & files', 'commands', [
    ['pwd', 'print working directory'], ['ls -lah', 'list all, long, human sizes'], ['cd - / cd ~', 'previous dir / home'],
    ['mkdir -p a/b/c', 'make nested directories'], ['cp -r src dst', 'copy a directory'], ['mv old new', 'move or rename'],
    ['rm -i file', 'delete, ask first'], ['find . -name "*.log"', 'search by name'],
  ]],
  ['Viewing text', 'text', [
    ['cat / less file', 'print / page through'], ['head -n 20 / tail -f', 'first lines / follow growth'], ['grep -rn "error" .', 'search recursively with line numbers'],
    ['cut -d: -f1 /etc/passwd', 'pick a field'], ['sort | uniq -c', 'count duplicates'], ["awk '{print $1}'", 'print a column'], ["sed -i 's/a/b/g' f", 'replace in place'],
  ]],
  ['Users & permissions', 'permissions', [
    ['sudo useradd -m -s /bin/bash bob', 'create a user'], ['sudo passwd bob', 'set password'], ['sudo usermod -aG docker bob', 'add to a group'],
    ['id bob / groups bob', 'show ids & groups'], ['chmod 640 file', 'rw- r-- ---'], ['chmod u+x script.sh', 'make executable'],
    ['chown alice:dev file', 'change owner & group'], ['umask 022', 'default: files 644, dirs 755'],
  ]],
  ['Permission numbers', 'permissions', [
    ['r / w / x', '4 / 2 / 1'], ['7', 'rwx'], ['6', 'rw-'], ['5', 'r-x'], ['4', 'r--'], ['755', 'rwxr-xr-x (dirs, scripts)'], ['644', 'rw-r--r-- (files)'], ['600', 'rw------- (private keys)'],
  ]],
  ['Processes & services', 'services', [
    ['ps aux | grep nginx', 'find a process'], ['top / htop', 'live view'], ['kill PID / kill -9 PID', 'ask nicely / force'],
    ['nice -n 10 cmd', 'run at lower priority'], ['jobs, bg, fg', 'shell job control'], ['systemctl status nginx', 'service state'],
    ['systemctl enable --now nginx', 'start + start at boot'], ['journalctl -u nginx -f', 'follow service logs'],
  ]],
  ['Packages', 'packages', [
    ['apt update && apt upgrade', 'Debian / Ubuntu'], ['apt install nginx', 'install'], ['apt remove / purge', 'remove (+config)'],
    ['dnf install nginx', 'Fedora / RHEL'], ['dpkg -l | grep ssl', 'installed .deb packages'], ['rpm -qa | grep ssl', 'installed .rpm packages'],
  ]],
  ['Disks & storage', 'filesystems', [
    ['lsblk', 'block devices tree'], ['blkid', 'UUIDs & fs types'], ['df -h', 'free space per filesystem'], ['du -sh *', 'size of each item'],
    ['mount /dev/sdb1 /data', 'attach a filesystem'], ['/etc/fstab', 'mounts at boot'], ['pvcreate · vgcreate · lvcreate', 'LVM setup'],
    ['lvextend -r -L +10G vg/lv', 'grow LV + filesystem'], ['swapon --show', 'active swap'],
  ]],
  ['Networking & SSH', 'networking', [
    ['ip a / ip r', 'addresses / routes'], ['ping -c 4 host', 'reachability'], ['ss -tulpn', 'listening ports'], ['traceroute host', 'path to host'],
    ['dig example.com', 'DNS lookup'], ['curl -I https://site', 'HTTP headers'], ['ssh-keygen -t ed25519', 'make a key pair'],
    ['ssh-copy-id user@host', 'install your key'], ['scp file user@host:/tmp', 'copy over SSH'],
  ]],
  ['Scheduling & logs', 'scheduling', [
    ['crontab -e', 'edit your cron jobs'], ['*/5 * * * *', 'every 5 minutes'], ['0 2 * * 0', '02:00 every Sunday'], ['at now + 1 hour', 'run once later'],
    ['systemctl list-timers', 'systemd timers'], ['/var/log/syslog, auth.log', 'classic logs'], ['journalctl -p err -b', 'errors since boot'],
  ]],
  ['Monitoring & troubleshooting', 'troubleshooting', [
    ['uptime', 'load averages'], ['free -h', 'memory & swap'], ['vmstat 1', 'CPU, memory, IO per second'], ['iostat -x 1', 'disk utilisation'],
    ['df -h / du -sh', 'disk full?'], ['dmesg -T | tail', 'kernel messages'], ['ss -tulpn / ping / dig', 'network checks'], ['systemctl --failed', 'broken services'],
  ]],
];


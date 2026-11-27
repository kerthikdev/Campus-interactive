import type { Module } from '../types';
import { module1Guide, module2Guide, module3Guide, module4Guide, module5Guide, module6Guide, module7Guide, module8Guide, module9Guide } from './moduleGuides';

const rawLinuxSyllabusModules: Module[] = [
  {
    id: "m1",
    courseId: "c1",
    title: "1. User & Group Management",
    order: 1,
    lessons: [module1Guide]
  },
  {
    id: "m2",
    courseId: "c1",
    title: "2. File & Directory Management",
    order: 2,
    lessons: [module2Guide]
  },
  {
    id: "m3",
    courseId: "c1",
    title: "3. File Permission Management",
    order: 3,
    lessons: [module3Guide]
  },
  {
    id: "m4",
    courseId: "c1",
    title: "4. Process Management",
    order: 4,
    lessons: [module4Guide]
  },
  {
    id: "m5",
    courseId: "c1",
    title: "5. Package Management",
    order: 5,
    lessons: [module5Guide]
  },
  {
    id: "m6",
    courseId: "c1",
    title: "6. Disk & Storage Management",
    order: 6,
    lessons: [module6Guide]
  },
  {
    id: "m7",
    courseId: "c1",
    title: "7. Network Management",
    order: 7,
    lessons: [module7Guide]
  },
  {
    id: "m8",
    courseId: "c1",
    title: "8. Service Management",
    order: 8,
    lessons: [module8Guide]
  },
  {
    id: "m9",
    courseId: "c1",
    title: "9. Log Management",
    order: 9,
    lessons: [module9Guide]
  },
  {
    id: "m10",
    courseId: "c1",
    title: "10. Storage/Backup Management",
    order: 10,
    lessons: [
      {
        id: "l_10_1",
        moduleId: "m10",
        title: "tar, gzip, rsync",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 1,
        description: "Archiving and compression: tar flags (-czvf, -xzvf), gzip, and differential synchronization with rsync.",
        content: `### Archiving & Sync: tar, gzip, rsync

#### Key Topics Covered:
- Creating compressed archives: \`tar -czvf <archive.tar.gz> <source_dir>\`
- Inspecting contents without extracting: \`tar -tzvf <archive.tar.gz>\`
- Extracting archives: \`tar -xzvf <archive.tar.gz> -C /destination/\`
- High-velocity differential synchronization with \`rsync\`:
  - \`-a\`: archive mode (preserves permissions, ownership, timestamps, symlinks)
  - \`-v\`: verbose
  - \`-z\`: compression during transit
  - \`-P\`: progress bar and resume interrupted transfers
  - \`--delete\`: removes orphaned destination files

\`\`\`bash
# Create timestamped tarball
tar -czvf /backup/app_$(date +%F).tar.gz -C /opt app

# Sync directory
rsync -avzP --delete /opt/app/ /backup/app_mirror/
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_10_2",
        moduleId: "m10",
        title: "Incremental backup",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 2,
        description: "Differential vs incremental backup strategies, rsync hardlink rotation (--link-dest), backup rotation scripts.",
        content: `### Incremental Backup Strategies

#### Key Topics Covered:
- Full backup vs differential vs incremental
- Space-efficient daily snapshots using \`rsync --link-dest\` (creates hard links to unchanged files from previous day)
- Backup retention and pruning using \`find -mtime\`

\`\`\`bash
# Incremental backup using previous backup as reference
rsync -a --delete --link-dest=/backup/yesterday /source/ /backup/today/

# Prune archives older than 30 days
find /backup -name "*.tar.gz" -type f -mtime +30 -delete
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_10_3",
        moduleId: "m10",
        title: "Snapshot tools",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 3,
        description: "Point-in-time snapshots: LVM snapshots (lvcreate -s), btrfs / zfs snapshot basics, disaster recovery.",
        content: `### Point-in-Time Snapshot Tools

#### Key Topics Covered:
- Copy-On-Write (COW) snapshot architecture
- Creating LVM volume snapshots: \`lvcreate -L 2G -s -n lv_snap /dev/vg/lv_data\`
- Mounting read-only snapshot for consistent backups
- Merging / restoring snapshot: \`lvconvert --merge\`
- Btrfs and ZFS instantaneous subvolume snapshots

\`\`\`bash
# Create 2GB COW snapshot of logical volume
sudo lvcreate -L 2G -s -n data_snap /dev/vg_storage/lv_data

# Mount snapshot to backup consistent state
sudo mount -o ro /dev/vg_storage/data_snap /mnt/snapshot
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_10_4",
        moduleId: "m10",
        title: "Remote backup (scp, sftp)",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 4,
        description: "Secure network file transfers: scp, interactive sftp, automated transfers with SSH key authentication.",
        content: `### Remote Secure Backup: scp, sftp

#### Key Topics Covered:
- Secure copy over SSH: \`scp -P <port> -r <source> <user>@<host>:<dest>\`
- Interactive and batch scriptable SFTP: \`sftp -b <batchfile> <user>@<host>\`
- Automating offsite backups with non-interactive SSH keypairs

\`\`\`bash
# Push compressed backup to remote storage server
scp -i ~/.ssh/backup_key /backup/app_latest.tar.gz backup-user@10.0.1.200:/data/incoming/
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      }
    ]
  },
  {
    id: "m11",
    courseId: "c1",
    title: "11. Security Management",
    order: 11,
    lessons: [
      {
        id: "l_11_1",
        moduleId: "m11",
        title: "SSH configuration",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 1,
        description: "OpenSSH server hardening (/etc/ssh/sshd_config): custom port, disabling root password login, limiting ciphers.",
        content: `### OpenSSH Server Hardening (/etc/ssh/sshd_config)

#### Key Topics Covered:
- \`PermitRootLogin no\`: prevent direct root login
- \`PasswordAuthentication no\`: mandate cryptographic keys
- \`Port 2222\`: mitigate opportunistic port scanners
- \`AllowGroups devops-admins\`: enforce group authorization
- Validating config syntax: \`sudo sshd -t\`

\`\`\`bash
# Test sshd syntax before restarting
sudo sshd -t && sudo systemctl reload sshd
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_11_2",
        moduleId: "m11",
        title: "Keys and key-based authentication",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 2,
        description: "Asymmetric cryptography: ssh-keygen (Ed25519, RSA), ~/.ssh/authorized_keys, ssh-copy-id, key permissions.",
        content: `### SSH Keys & Key-Based Authentication

#### Key Topics Covered:
- Asymmetric key generation: modern \`ssh-keygen -t ed25519 -C "admin@company.dev"\`
- Distributing public keys: \`ssh-copy-id -i ~/.ssh/id_ed25519.pub user@host\`
- Strict permission requirements:
  - \`~/.ssh\`: \`700\` (\`rwx------\`)
  - \`~/.ssh/authorized_keys\`: \`600\` (\`rw-------\`)
  - Private key: \`600\` (\`rw-------\`)

\`\`\`bash
# Generate keypair
ssh-keygen -t ed25519 -C "admin@company.dev"

# Install public key onto remote server
ssh-copy-id -i ~/.ssh/id_ed25519.pub deployer@192.168.1.100
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_11_3",
        moduleId: "m11",
        title: "Firewall security rules",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 3,
        description: "Inbound vs outbound rules, least-privilege port exposure, blocking brute-force IP ranges.",
        content: `### Firewall Security Rules & Ingress Lockdown

#### Key Topics Covered:
- Principle of least exposure: close all non-essential ingress ports
- Restricting management ports (SSH) to bastion hosts or VPN IP blocks
- Rate limiting connections: \`ufw limit 22/tcp\`
- Dropping malicious IP addresses and subnets

\`\`\`bash
# Restrict SSH access to company VPN IP only
sudo ufw allow from 10.8.0.0/24 to any port 22 proto tcp

# Block known abusive IP
sudo ufw deny from 203.0.113.50
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_11_4",
        moduleId: "m11",
        title: "SELinux / AppArmor",
        type: "video",
        duration: "30 min",
        isCompleted: false,
        order: 4,
        description: "Mandatory Access Control (MAC): SELinux contexts, enforcing vs permissive, AppArmor profiles and aa-status.",
        content: `### Mandatory Access Control: SELinux & AppArmor

#### Key Topics Covered:
- Discretionary Access Control (DAC) vs Mandatory Access Control (MAC)
- SELinux (RHEL/CentOS):
  - Modes: Enforcing, Permissive, Disabled (\`getenforce\`, \`setenforce\`)
  - Contexts: user:role:type:level (\`ls -Z\`, \`ps -Z\`)
  - Restoring default contexts: \`restorecon -Rv /var/www/html\`
- AppArmor (Ubuntu/Debian):
  - Profiles in \`/etc/apparmor.d/\`
  - Modes: Enforce, Complain
  - Inspecting status: \`sudo aa-status\`

\`\`\`bash
# Check AppArmor profile enforcement
sudo aa-status
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_11_5",
        moduleId: "m11",
        title: "Fail2ban",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 5,
        description: "Automated intrusion prevention: monitoring auth.log, jail configuration (/etc/fail2ban/jail.local), ban actions, and unbanning IPs.",
        content: `### Fail2ban Intrusion Prevention

#### Key Topics Covered:
- Log analysis and regex filtering for failed authentication events
- Jails configuration: \`/etc/fail2ban/jail.local\`
- Tuning parameters: \`bantime = 1h\`, \`findtime = 10m\`, \`maxretry = 5\`
- Monitoring active bans: \`fail2ban-client status sshd\`
- Manually unbanning false-positive IPs: \`fail2ban-client set sshd unbanip <IP>\`

\`\`\`bash
# Check Fail2ban jail status
sudo fail2ban-client status sshd

# Unban IP
sudo fail2ban-client set sshd unbanip 192.168.1.50
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      }
    ]
  },
  {
    id: "m12",
    courseId: "c1",
    title: "12. Environment & Variable Management",
    order: 12,
    lessons: [
      {
        id: "l_12_1",
        moduleId: "m12",
        title: "PATH",
        type: "exercise",
        duration: "20 min",
        isCompleted: false,
        order: 1,
        description: "Executable search path: order of directories in $PATH, adding custom directories, which/whereis resolution.",
        content: `### The $PATH Environment Variable

#### Key Topics Covered:
- How the shell resolves binary executables across colon-delimited directories in \`$PATH\`
- Appending directory: \`export PATH="/opt/myapp/bin:$PATH"\`
- Locating binaries: \`which <cmd>\`, \`whereis <cmd>\`, \`type <cmd>\`
- Security risk of adding \`.\` (current working directory) into \`$PATH\`

\`\`\`bash
# Print current path
echo $PATH

# Inspect resolution
which python3
whereis nginx
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_12_2",
        moduleId: "m12",
        title: "bashrc, profile",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 2,
        description: "Shell initialization lifecycle: login vs non-login shells, /etc/profile, ~/.bash_profile, ~/.bashrc, ~/.profile.",
        content: `### Shell Startup Scripts: bashrc vs profile

#### Key Topics Covered:
- Login Shells (SSH, console): executes \`/etc/profile\` -> \`~/.bash_profile\` or \`~/.profile\`
- Non-Login Interactive Shells (new terminal tab, subshell): executes \`/etc/bash.bashrc\` -> \`~/.bashrc\`
- Non-Interactive Shells (scripts, cron jobs): reads only \`$BASH_ENV\`
- Placing aliases, functions, custom prompts in \`~/.bashrc\`

\`\`\`bash
# Reload changes in current shell
source ~/.bashrc
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_12_3",
        moduleId: "m12",
        title: "System-wide vs user-level env vars",
        type: "exercise",
        duration: "20 min",
        isCompleted: false,
        order: 3,
        description: "Global environment in /etc/environment vs user-specific environment files in user home directories.",
        content: `### System-Wide vs User-Level Environment Variables

#### Key Topics Covered:
- System-wide static variables in \`/etc/environment\` (key=value, no export keyword)
- System-wide script hooks in \`/etc/profile.d/*.sh\`
- User-level variables in \`~/.profile\` or \`~/.bashrc\`
- Scope precedence rules

\`\`\`bash
# Set system-wide environment variable
echo "APP_ENV=production" | sudo tee -a /etc/environment
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_12_4",
        moduleId: "m12",
        title: "Exporting variables",
        type: "exercise",
        duration: "20 min",
        isCompleted: false,
        order: 4,
        description: "Shell variables vs environment variables: export keyword, subshell inheritance, printenv, and env.",
        content: `### Exporting Variables

#### Key Topics Covered:
- Local shell variables (not inherited by child subshells) vs exported environment variables
- Exporting: \`export DATABASE_URL="postgres://..."\`
- Passing scoped environment variables inline: \`PORT=8080 node app.js\`
- Inspecting active environment: \`printenv\` and \`env\`

\`\`\`bash
# Local variable (lost in subshell)
VAR="test"
bash -c 'echo $VAR'  # Prints empty

# Exported variable (passed to child processes)
export VAR="test"
bash -c 'echo $VAR'  # Prints test
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      }
    ]
  },
  {
    id: "m13",
    courseId: "c1",
    title: "13. Job & Task Management",
    order: 13,
    lessons: [
      {
        id: "l_13_1",
        moduleId: "m13",
        title: "Cron jobs",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 1,
        description: "Crontab format (minute, hour, dom, month, dow), crontab -e, crontab -l, special string shortcuts (@daily, @reboot).",
        content: `### Cron Job Scheduling

#### Key Topics Covered:
- Standard 5-field syntax: \`* * * * * command\` (min, hour, day-of-month, month, day-of-week)
- Managing user crontab: \`crontab -e\` (edit), \`crontab -l\` (list), \`crontab -r\` (remove)
- System-wide crontabs in \`/etc/crontab\` and \`/etc/cron.d/*\`
- Shorthand macros: \`@reboot\`, \`@daily\`, \`@weekly\`, \`@hourly\`

\`\`\`bash
# Edit crontab
crontab -e

# Run health check every 10 minutes
# */10 * * * * /opt/scripts/healthcheck.sh >> /var/log/health.log 2>&1
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_13_2",
        moduleId: "m13",
        title: "At/batch jobs",
        type: "exercise",
        duration: "20 min",
        isCompleted: false,
        order: 2,
        description: "One-off task execution: at command syntax, atq queue inspection, atrm job removal, batch execution under low load.",
        content: `### One-Off Task Execution: at & batch

#### Key Topics Covered:
- Scheduling one-time commands with \`at <time_spec>\`
- Viewing queued jobs with \`atq\`
- Removing scheduled jobs with \`atrm <job_id>\`
- Running background tasks only when system CPU load average falls below threshold with \`batch\`

\`\`\`bash
# Schedule script to run at 2:00 AM tomorrow
echo "/opt/scripts/archive_logs.sh" | at 02:00 tomorrow

# List pending jobs
atq
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_13_3",
        moduleId: "m13",
        title: "Scheduling recurring tasks",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 3,
        description: "Production scheduling patterns: PATH environment in cron, logging stdout/stderr, avoiding overlapping executions with flock.",
        content: `### Production Recurring Job Patterns

#### Key Topics Covered:
- Defining \`SHELL\` and explicit \`PATH\` at top of crontabs
- Explicit logging of stdout and stderr: \`>> /var/log/app.log 2>&1\`
- Preventing concurrent overlapping job runs using \`flock\`
- Systemd timers as modern alternatives to cron

\`\`\`bash
# Run with flock to prevent concurrent overlapping executions
# 0 * * * * /usr/bin/flock -n /tmp/backup.lock /opt/scripts/backup.sh >> /var/log/backup.log 2>&1
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_13_4",
        moduleId: "m13",
        title: "Checking cron logs",
        type: "exercise",
        duration: "20 min",
        isCompleted: false,
        order: 4,
        description: "Auditing cron job executions: grep CRON /var/log/syslog, journalctl -u cron, troubleshooting failed cron runs.",
        content: `### Auditing & Troubleshooting Cron Logs

#### Key Topics Covered:
- Locating cron execution traces in \`/var/log/syslog\` or \`/var/log/cron\`
- Querying cron daemon logs via \`journalctl -u cron\`
- Diagnosing common failures: missing environment variables, wrong permissions, incorrect path

\`\`\`bash
# Search syslog for cron job execution history
sudo grep CRON /var/log/syslog | tail -n 20

# Query journald for cron daemon events
journalctl -u cron.service -n 50 --no-pager
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      }
    ]
  },
  {
    id: "m14",
    courseId: "c1",
    title: "14. Performance Management",
    order: 14,
    lessons: [
      {
        id: "l_14_1",
        moduleId: "m14",
        title: "CPU load (uptime, top, mpstat)",
        type: "video",
        duration: "30 min",
        isCompleted: false,
        order: 1,
        description: "CPU load metrics: 1, 5, 15 minute load averages, nproc core capacity comparison, per-core utilization with mpstat.",
        content: `### CPU Load & Multi-Core Utilization

#### Key Topics Covered:
- Deciphering 1, 5, and 15-minute load averages in \`uptime\`
- Comparing load average against CPU cores (\`nproc\`)
- CPU time metrics in \`top\`: \`us\` (user), \`sy\` (kernel), \`ni\` (nice), \`id\` (idle), \`wa\` (iowait)
- Per-core utilization breakdown with \`mpstat -P ALL 1 3\`

\`\`\`bash
# System uptime and load
uptime

# Available logical CPU cores
nproc

# Per-core breakdown
mpstat -P ALL 1 2
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_14_2",
        moduleId: "m14",
        title: "Memory usage (free, vmstat)",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 2,
        description: "RAM and swap analysis: free -h, buffer/cache distinction, available vs free memory, paging/swapping metrics with vmstat.",
        content: `### Memory Usage & Paging: free & vmstat

#### Key Topics Covered:
- \`free -h\`: total, used, free, shared, buff/cache, available
- Understanding why "available" memory matters more than "free"
- Diagnosing swap thrashing: \`vmstat 1 5\` (\`si\` swap-in and \`so\` swap-out)
- Continuous non-zero \`si\` / \`so\` indicates memory exhaustion

\`\`\`bash
# Inspect memory and swap in human-readable units
free -h

# Sample virtual memory statistics every second
vmstat 1 5
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_14_3",
        moduleId: "m14",
        title: "Disk I/O (iostat, dstat)",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 3,
        description: "Storage bottleneck triage: iostat -xz, %util, wait times, real-time IO consumers with iotop.",
        content: `### Storage Bottlenecks & Disk I/O Triaging

#### Key Topics Covered:
- Identifying I/O wait overhead (\`%wa\`)
- Querying extended block statistics: \`iostat -xz 1 3\`
- Key metric: \`%util\` approaching 100% indicates disk saturation
- Real-time per-process I/O consumer monitoring: \`sudo iotop -o\`

\`\`\`bash
# Storage device utilization
iostat -xz 1 3

# Show processes actively generating I/O
sudo iotop -o
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_14_4",
        moduleId: "m14",
        title: "Network load (nload, iftop)",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 4,
        description: "Network throughput monitoring: interface bandwidth with nload, connection socket bandwidth with iftop, packet errors.",
        content: `### Network Throughput & Bandwidth Monitoring

#### Key Topics Covered:
- Real-time ingress/egress graphs with \`nload\`
- Profiling top socket bandwidth consumers with \`sudo iftop -i eth0\`
- Monitoring interface packet drop counters and errors with \`ip -s link\`

\`\`\`bash
# Check interface errors and drops
ip -s link show dev eth0
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      }
    ]
  },
  {
    id: "m15",
    courseId: "c1",
    title: "15. Kernel & Boot Management",
    order: 15,
    lessons: [
      {
        id: "l_15_1",
        moduleId: "m15",
        title: "Boot process (BIOS → GRUB → kernel → systemd)",
        type: "video",
        duration: "30 min",
        isCompleted: false,
        order: 1,
        description: "The 4-stage Linux boot sequence: Firmware (UEFI/BIOS) -> Bootloader (GRUB2) -> Kernel init -> Initramfs -> Systemd (PID 1).",
        content: `### Linux Boot Architecture: BIOS to Systemd

#### Key Topics Covered:
- **Phase 1: Firmware (UEFI / BIOS)**: Power-On Self Test (POST), loads boot sector
- **Phase 2: Bootloader (GRUB2)**: Reads \`/boot/grub/grub.cfg\`, presents kernel menu, passes parameters
- **Phase 3: Kernel Execution**: Uncompresses kernel, probes hardware, mounts root read-only
- **Phase 4: Initramfs**: Loads essential disk and RAID drivers, pivots root to actual drive
- **Phase 5: Systemd (PID 1)**: Bootstraps default target (\`multi-user.target\`) and starts daemons

\`\`\`bash
# Analyze boot timeline breakdown
systemd-analyze
systemd-analyze blame | head -n 10
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_15_2",
        moduleId: "m15",
        title: "Kernel modules (lsmod, modprobe)",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 2,
        description: "Loadable Kernel Modules (LKM): listing modules with lsmod, loading/unloading with modprobe, inspecting with modinfo.",
        content: `### Loadable Kernel Modules: lsmod, modprobe, modinfo

#### Key Topics Covered:
- Why dynamic kernel modules (LKMs) exist
- Listing active modules in memory: \`lsmod\`
- Inspecting module details and parameters: \`modinfo <module_name>\`
- Loading modules with dependency resolution: \`sudo modprobe <module_name>\`
- Unloading modules: \`sudo modprobe -r <module_name>\`
- Blacklisting modules in \`/etc/modprobe.d/*.conf\`

\`\`\`bash
# List modules
lsmod | grep -i overlay

# Inspect module info
modinfo overlay

# Load module
sudo modprobe overlay
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_15_3",
        moduleId: "m15",
        title: "GRUB configuration",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 3,
        description: "Bootloader parameters: /etc/default/grub, editing GRUB_CMDLINE_LINUX, regenerating config with update-grub.",
        content: `### GRUB2 Bootloader Configuration

#### Key Topics Covered:
- Primary configuration file: \`/etc/default/grub\`
- Appending kernel boot arguments to \`GRUB_CMDLINE_LINUX_DEFAULT\`
- Setting default kernel or boot timeout (\`GRUB_TIMEOUT=5\`)
- Regenerating binary grub configuration: \`sudo update-grub\` (Ubuntu/Debian) or \`sudo grub2-mkconfig -o /boot/grub2/grub.cfg\` (RHEL)

\`\`\`bash
# After editing /etc/default/grub, regenerate configuration
sudo update-grub
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_15_4",
        moduleId: "m15",
        title: "Initramfs",
        type: "exercise",
        duration: "25 min",
        isCompleted: false,
        order: 4,
        description: "Initial RAM filesystem: role of initramfs, inspecting contents with lsinitramfs, rebuilding with update-initramfs -u.",
        content: `### Initramfs: Initial RAM Filesystem

#### Key Topics Covered:
- Why initramfs is needed: chicken-and-egg problem of mounting root storage without root storage drivers
- Inspecting files inside initramfs image: \`lsinitramfs /boot/initrd.img-$(uname -r)\`
- Rebuilding initramfs after new storage/network drivers: \`sudo update-initramfs -u\`

\`\`\`bash
# Update initramfs for current kernel
sudo update-initramfs -u -k $(uname -r)
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      }
    ]
  },
  {
    id: "m16",
    courseId: "c1",
    title: "16. Shell & Script Management",
    order: 16,
    lessons: [
      {
        id: "l_16_1",
        moduleId: "m16",
        title: "Bash scripting",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 1,
        description: "Shell script fundamentals: #!/usr/bin/env bash shebang, strict mode (set -euo pipefail), script arguments ($1, $@, $#).",
        content: `### Production Bash Scripting Fundamentals

#### Key Topics Covered:
- Portable shebang: \`#!/usr/bin/env bash\`
- Strict defensive bash mode: \`set -euo pipefail\`
  - \`-e\`: exit immediately if any command returns non-zero
  - \`-u\`: treat unset variables as an error
  - \`-o pipefail\`: return value of pipeline is status of last failed command
- Positional parameters: \`$0\` (script name), \`$1..\$9\` (arguments), \`$#\` (count), \`$@\` (all arguments)

\`\`\`bash
#!/usr/bin/env bash
set -euo pipefail

echo "Executing $0 with $# arguments..."
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_16_2",
        moduleId: "m16",
        title: "Functions, loops",
        type: "exercise",
        duration: "30 min",
        isCompleted: false,
        order: 2,
        description: "Modular scripting: writing bash functions, local variable scoping, for loops, while loops, and until loops.",
        content: `### Bash Functions & Control Loops

#### Key Topics Covered:
- Defining functions with \`local\` variable scoping to prevent global leakage
- \`for\` loops over lists and file globs
- \`while read -r line\` loops for reading files line by line
- Error handling inside functions and returning custom status codes (\`return 1\`)

\`\`\`bash
#!/usr/bin/env bash
set -euo pipefail

log() {
    local message="$1"
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $message"
}

for host in "server1" "server2" "server3"; do
    log "Checking connection to $host..."
done
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_16_3",
        moduleId: "m16",
        title: "Automation scripts",
        type: "exercise",
        duration: "35 min",
        isCompleted: false,
        order: 3,
        description: "Real-world DevOps automation: server health audit, automated backup scripts, log cleanup automation, error alerting.",
        content: `### DevOps Automation Scripts

#### Key Topics Covered:
- Structuring production automation scripts
- Signal traps for graceful cleanup: \`trap cleanup EXIT INT TERM\`
- Automated server health audits
- Automated database and filesystem backup rotation

\`\`\`bash
#!/usr/bin/env bash
set -euo pipefail

cleanup() {
    echo "Script finished or interrupted. Cleaning temporary files..."
    rm -f /tmp/lock.pid
}
trap cleanup EXIT

echo "Performing automated system audit..."
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      },
      {
        id: "l_16_4",
        moduleId: "m16",
        title: "Script execution & permissions",
        type: "exercise",
        duration: "20 min",
        isCompleted: false,
        order: 4,
        description: "Script execution mechanisms: chmod +x vs running with bash script.sh, source / . script vs subshell execution.",
        content: `### Script Execution & Permissions

#### Key Topics Covered:
- Making script directly executable: \`chmod +x script.sh\` -> \`./script.sh\`
- Executing via shell interpreter: \`bash script.sh\` (does not require execute bit)
- Sourcing script in current shell: \`source script.sh\` or \`. script.sh\` (runs in parent shell environment)
- Subshell execution: \`(cd /tmp && ls)\` (preserves parent working directory and environment)

\`\`\`bash
# Make script executable
chmod 750 /opt/scripts/deploy.sh

# Execute in child process
./deploy.sh
\`\`\`

#### Lesson Notes & Custom Content:
*(Instructor content space — add specific lecture notes, video embeds, or lab guidelines here)*`
      }
    ]
  }
];

export const linuxSyllabusModules: Module[] = rawLinuxSyllabusModules.map((module, moduleIndex) => ({
  ...module,
  order: moduleIndex + 1,
  title: module.title.replace(/^\d+[.)]\s*/, ''),
  lessons: module.lessons.map((lesson, lessonIndex) => ({
    ...lesson,
    order: lessonIndex + 1,
    title: lesson.title.replace(/^Topic\s+\d+\s*[:.]\s*/i, '')
  }))
}));


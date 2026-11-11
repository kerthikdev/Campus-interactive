# Generator for Module 1: Complete Linux System Administration & Management for DevOps

lessons = [
    {
        "id": "l_m1_1",
        "moduleId": "m1",
        "title": "1. User & Group Management",
        "type": "video",
        "duration": "45 min",
        "isCompleted": false,
        "order": 1,
        "description": "User creation, deletion, shadow password security, group assignment, /etc/passwd, /etc/shadow, password policies, and sudoers least-privilege access.",
        "content": """### 1. User & Group Management in Production Linux

Managing users, service accounts, and group access is the first boundary of enterprise security.

#### Core Files:
- `/etc/passwd`: User account database (`username:password_placeholder:UID:GID:GECOS:home_dir:shell`).
- `/etc/shadow`: Encrypted password hashes, expiration dates, and password aging policies.
- `/etc/group`: Group definitions (`group_name:password:GID:user_list`).
- `/etc/sudoers` & `/etc/sudoers.d/*`: Sudo privilege rules.

#### Essential Commands & Operations:
```bash
# 1. Create a production service account with bash shell and home directory
sudo useradd -m -s /bin/bash -c "DevOps Deployer" deployer

# 2. Set password & configure aging policy
echo "deployer:ComplexPass@2026!" | sudo chpasswd
sudo chage -M 90 -W 7 deployer  # Expire in 90 days, warn 7 days before

# 3. Create group and add user
sudo groupadd devops-admins
sudo usermod -aG devops-admins deployer

# 4. Lock / unlock user account
sudo passwd -l deployer   # Lock
sudo passwd -u deployer   # Unlock

# 5. Audited Least-Privilege Sudo Access
echo "deployer ALL=(ALL) NOPASSWD: /usr/bin/systemctl restart nginx" | sudo tee /etc/sudoers.d/deployer
sudo chmod 0440 /etc/sudoers.d/deployer
sudo visudo -c  # Validate syntax
```"""
    },
    {
        "id": "l_m1_2",
        "moduleId": "m1",
        "title": "2. File & Directory Management",
        "type": "exercise",
        "duration": "50 min",
        "isCompleted": false,
        "order": 2,
        "description": "Filesystem navigation, creation, atomic moves, hard links vs soft links (inodes), immutable attributes with chattr/lsattr, and FHS standard.",
        "content": """### 2. File & Directory Management & Inodes

#### Filesystem Hierarchy Standard (FHS):
- `/`: Root filesystem.
- `/etc`: Static host configuration files (nginx.conf, resolv.conf).
- `/var`: Variable runtime data, spoolers, and logs (`/var/log`).
- `/proc`: In-memory pseudo-filesystem exposing kernel state and process descriptors.
- `/opt`: Self-contained third-party application software.

#### Hard Links vs Soft Links (Symlinks):
- **Hard Link:** A direct directory entry pointing to the identical disk inode. Deleting the original file retains data until the inode link count drops to 0. Cannot cross filesystems or point to directories.
- **Soft Link (Symbolic):** A pointer file storing the string pathname of target. Can cross filesystem boundaries.

```bash
# 1. Inode Inspection & Link Creation
touch original_app.conf
ln original_app.conf hardlink_app.conf     # Hard link (same inode)
ln -s original_app.conf symlink_app.conf   # Soft link (new inode)
ls -lai original_app.conf hardlink_app.conf symlink_app.conf

# 2. Immutable Attributes (chattr & lsattr)
# Protect critical configuration files from accidental deletion even by root:
sudo chattr +i /etc/resolv.conf
lsattr /etc/resolv.conf
# rm -f /etc/resolv.conf will fail: "Operation not permitted"
sudo chattr -i /etc/resolv.conf # Unlock

# 3. High-Speed Atomic Copy and Directory Sync
rsync -avzP --exclude '*.tmp' /var/www/ /var/backup/www/
```"""
    },
    {
        "id": "l_m1_3",
        "moduleId": "m1",
        "title": "3. File Permission Management",
        "type": "exercise",
        "duration": "45 min",
        "isCompleted": false,
        "order": 3,
        "description": "Discretionary Access Control (chmod, chown, chgrp), umask default masking, SUID/SGID/Sticky bit, and POSIX Access Control Lists (ACLs).",
        "content": """### 3. File Permission Governance & POSIX ACLs

#### Standard Permissions Matrix:
```
r = 4 (Read) | w = 2 (Write) | x = 1 (Execute)
User (u) | Group (g) | Others (o)
```

#### Special Permissions:
- **SUID (4xxx):** Executes with file owner's privileges (e.g., `/usr/bin/passwd`).
- **SGID (2xxx):** Inherits group ownership on newly created directory files.
- **Sticky Bit (1xxx):** Only file owner or root can delete files in directory (e.g., `/tmp`).

```bash
# 1. Standard Permissions
chmod 750 /opt/scripts/deploy.sh       # rwxr-x---
chmod 600 ~/.ssh/id_rsa                 # rw-------
sudo chown -R www-data:www-data /var/www/html

# 2. Sticky Bit & SGID
chmod 1777 /shared/scratch              # Sticky bit
chmod 2775 /shared/devops               # SGID for team collaboration

# 3. Default Umask Configuration
umask 027  # Default new files: 640 (rw-r-----), directories: 750 (rwxr-x---)

# 4. POSIX ACLs (Access Control Lists) for Multi-Tenant Permissions
sudo apt-get install -y acl
# Grant user 'alice' read-write access to a file owned by 'bob' without changing group
setfacl -m u:alice:rw /var/log/app.log
getfacl /var/log/app.log
# Set default recursive ACL for future files in directory
setfacl -d -m g:devops:rwx /var/www/shared
```"""
    },
    {
        "id": "l_m1_4",
        "moduleId": "m1",
        "title": "4. Process Management",
        "type": "video",
        "duration": "50 min",
        "isCompleted": false,
        "order": 4,
        "description": "Process states, PID/PPID hierarchy, real-time profiling with top and htop, kill signals (SIGTERM vs SIGKILL), job control (bg, fg, nohup), and nice/renice priority.",
        "content": """### 4. Linux Process Orchestration & Profiling

#### Process States:
- `R`: Running or runnable on CPU.
- `S`: Interruptible sleep (waiting for event/IO).
- `D`: Uninterruptible sleep (direct device disk IO; cannot be killed).
- `Z`: Zombie (terminated, awaiting parent to read exit code via `wait()`).
- `T`: Stopped by signal (e.g., Ctrl+Z).

#### Kill Signals:
- `SIGTERM (15)`: Graceful termination request (cleans up file descriptors & sockets).
- `SIGKILL (9)`: Immediate kernel abort (cannot be intercepted or ignored).
- `SIGHUP (1)`: Hangup signal (often reloads daemon configuration).

```bash
# 1. Process Tree & Identification
ps aux | grep nginx
ps -ef --forest
pgrep -fl python3

# 2. Process Priority (Nice: -20 Highest to +19 Lowest)
nice -n -5 /usr/local/bin/backup-job.sh
renice -n 10 -p 4218

# 3. Foreground / Background Job Control
nohup python3 -m http.server 8080 > server.log 2>&1 &
jobs -l
fg %1
bg %1

# 4. Terminating Hanging Processes
kill -15 14208   # Graceful SIGTERM
kill -9 14208    # Forceful SIGKILL
killall -u baduser
```"""
    },
    {
        "id": "l_m1_5",
        "moduleId": "m1",
        "title": "5. Package Management",
        "type": "exercise",
        "duration": "45 min",
        "isCompleted": false,
        "order": 5,
        "description": "Package governance across Debian (APT/dpkg) and RedHat (DNF/YUM/rpm), repository configuration, package pinning, and language package installers (pip, npm).",
        "content": """### 5. Enterprise Linux Package Management

#### Debian / Ubuntu (APT & DPKG):
```bash
# Update repository index & apply security patches
sudo apt-get update -y
sudo apt-get upgrade -y --with-new-pkgs

# Search, install and inspect package
apt search nginx
sudo apt-get install -y nginx curl jq htop

# Low-level dpkg queries
dpkg -l | grep nginx
dpkg -L nginx           # List all files installed by package
dpkg -S /usr/sbin/nginx # Find which package owns a binary file
sudo dpkg -i package.deb
```

#### Amazon Linux 2023 / RHEL 9 (DNF & RPM):
```bash
sudo dnf check-update
sudo dnf install -y nginx jq git
rpm -qa | grep nginx
rpm -ql nginx
rpm -qf /usr/sbin/nginx
```

#### Language Toolchains (Pip & NPM):
```bash
# Python virtual environments (never install global pip in production)
python3 -m venv /opt/app/venv
/opt/app/venv/bin/pip install --upgrade pip requests boto3

# Node.js npm package audit
npm audit fix --production
```"""
    },
    {
        "id": "l_m1_6",
        "moduleId": "m1",
        "title": "6. Disk & Storage Management",
        "type": "exercise",
        "duration": "60 min",
        "isCompleted": false,
        "order": 6,
        "description": "Block device partitioning with fdisk/parted, ext4 and xfs formatting, persistent fstab mounting, Logical Volume Management (LVM: PV, VG, LV), and RAID fundamentals.",
        "content": """### 6. Disk, Filesystem & LVM Architecture

#### Storage Monitoring:
```bash
lsblk -f      # Block device tree with filesystems and UUIDs
df -hT        # Mounted filesystem utilization and types
du -sh /* 2>/dev/null | sort -hr | head -n 10  # Space consumers
```

#### LVM (Logical Volume Management) Workflow:
LVM abstracts physical block storage into dynamic, resizable volumes.
1. **PV (Physical Volume):** Raw partitions (`/dev/nvme1n1p1`).
2. **VG (Volume Group):** Storage pool aggregating PVs (`vg_data`).
3. **LV (Logical Volume):** Virtual partition carved from VG (`lv_app`).

```bash
# 1. Create Physical Volume
sudo pvcreate /dev/sdb1

# 2. Create Volume Group
sudo vgcreate vg_storage /dev/sdb1

# 3. Create Logical Volume of 20GB
sudo lvcreate -L 20G -n lv_data vg_storage

# 4. Format with XFS filesystem
sudo mkfs.xfs /dev/vg_storage/lv_data

# 5. Persistent Mounting in /etc/fstab
sudo mkdir -p /data
UUID=$(sudo blkid -s UUID -o value /dev/vg_storage/lv_data)
echo "UUID=${UUID} /data xfs defaults,noatime 0 2" | sudo tee -a /etc/fstab
sudo mount -a

# 6. Online Volume Expansion (Zero Downtime)
sudo lvextend -L +10G /dev/vg_storage/lv_data
sudo xfs_growfs /data   # For XFS (use resize2fs for ext4)
```"""
    },
    {
        "id": "l_m1_7",
        "moduleId": "m1",
        "title": "7. Network Management",
        "type": "exercise",
        "duration": "55 min",
        "isCompleted": false,
        "order": 7,
        "description": "Network interfaces with ip route/ip addr, Netplan configuration, DNS resolver rules (/etc/resolv.conf), routing tables, UFW firewall rules, and diagnostic toolchains (ss, curl, dig).",
        "content": """### 7. Linux Network Configuration & Firewall

#### Network Diagnostics:
```bash
# 1. Inspect IP addresses and interfaces
ip addr show
ip -br link

# 2. Routing Table & Gateway
ip route show
default via 192.168.1.1 dev eth0 proto dhcp src 192.168.1.50

# 3. Active Sockets & Listening Ports (Replacing netstat)
sudo ss -tulpn
# -t: TCP, -u: UDP, -l: Listening, -p: Process name, -n: Numeric port

# 4. DNS Resolution & Latency
cat /etc/resolv.conf
dig +short api.github.com
traceroute -T -p 443 api.github.com  # TCP traceroute through firewalls
curl -Iv https://example.com         # TLS handshake inspection
```

#### Firewall Rules (UFW):
```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp comment 'SSH Access'
sudo ufw allow 80/tcp comment 'HTTP'
sudo ufw allow 443/tcp comment 'HTTPS'
sudo ufw enable
sudo ufw status verbose
```"""
    },
    {
        "id": "l_m1_8",
        "moduleId": "m1",
        "title": "8. Service Management",
        "type": "video",
        "duration": "50 min",
        "isCompleted": false,
        "order": 8,
        "description": "Systemd init architecture, systemctl operations (start, stop, reload, enable, disable), background daemons, running services at boot, and writing custom systemd service units.",
        "content": """### 8. Systemd Service Orchestration

Systemd is the parent process PID 1 responsible for bootstrapping userspace and supervising system daemons.

#### Basic Operations:
```bash
sudo systemctl start nginx
sudo systemctl stop nginx
sudo systemctl restart nginx
sudo systemctl reload nginx          # Hot-reload configuration without dropping sockets
sudo systemctl enable nginx          # Create symlink in /etc/systemd/system/multi-user.target.wants/
sudo systemctl disable nginx
sudo systemctl is-active nginx
sudo systemctl is-enabled nginx
```

#### Creating a Custom Production Service Unit:
Create `/etc/systemd/system/payment-api.service`:
```ini
[Unit]
Description=Payment Gateway API Backend
Documentation=https://docs.company.internal/payment-api
After=network.target postgresql.service
Wants=postgresql.service

[Service]
Type=simple
User=appuser
Group=appuser
WorkingDirectory=/opt/payment-api
ExecStart=/usr/bin/python3 /opt/payment-api/server.py
ExecReload=/bin/kill -s HUP $MAINPID
Restart=always
RestartSec=5s
LimitNOFILE=65536
EnvironmentFile=/etc/default/payment-api

[Install]
WantedBy=multi-user.target
```

```bash
# Reload daemon definitions and activate
sudo systemctl daemon-reload
sudo systemctl enable --now payment-api.service
sudo systemctl status payment-api.service
```"""
    },
    {
        "id": "l_m1_9",
        "moduleId": "m1",
        "title": "9. Log Management",
        "type": "exercise",
        "duration": "45 min",
        "isCompleted": false,
        "order": 9,
        "description": "Log directory structure in /var/log, systemd-journald binary journaling, journalctl querying, logrotate configuration policies, and dmesg kernel ring buffer analysis.",
        "content": """### 9. Linux Log Architecture & Journald

#### Critical Log Paths:
- `/var/log/syslog` (Ubuntu) or `/var/log/messages` (RHEL): General system messages.
- `/var/log/auth.log` (Ubuntu) or `/var/log/secure` (RHEL): Authentication & sudo logs.
- `/var/log/journal/`: Persistent binary logs maintained by systemd-journald.

#### Journalctl Querying:
```bash
# 1. Follow live logs for specific unit
journalctl -u payment-api.service -f

# 2. Filter by priority (emerg=0, alert=1, crit=2, err=3, warning=4)
journalctl -p err..emerg --since "1 hour ago"

# 3. Kernel logs only
journalctl -k -n 100 --no-pager
dmesg -T | grep -i oom  # Out-Of-Memory events with timestamps
```

#### Logrotate Policy (/etc/logrotate.d/payment-api):
```
/var/log/payment-api/*.log {
    daily
    missingok
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 appuser appuser
    sharedscripts
    postrotate
        /usr/bin/systemctl reload payment-api.service > /dev/null 2>&1 || true
    endscript
}
```"""
    },
    {
        "id": "l_m1_10",
        "moduleId": "m1",
        "title": "10. Storage & Backup Management",
        "type": "exercise",
        "duration": "50 min",
        "isCompleted": false,
        "order": 10,
        "description": "Archive packaging with tar and gzip, high-velocity differential synchronization with rsync, snapshot mechanisms, remote secure transport with scp/sftp, and retention pruning.",
        "content": """### 10. Backup Engines & Remote Synchronization

#### 1. Tarball Packaging with Gzip:
```bash
# Create compressed archive with preserve permissions
tar -czvf /backup/app_backup_$(date +%F).tar.gz -C /opt app

# Verify archive contents without extraction
tar -ztvf /backup/app_backup_2026-11-05.tar.gz

# Extract to specific folder
tar -xzvf /backup/app_backup_2026-11-05.tar.gz -C /restore/
```

#### 2. High-Performance Rsync Synchronization:
```bash
# Sync local directory to remote host with compression and delete orphaned files
rsync -avzP --delete \
  -e "ssh -i /home/deployer/.ssh/id_ed25519" \
  /var/www/html/ \
  backup-server@10.0.2.50:/data/backups/web/

# Flags breakdown:
# -a: Archive mode (preserves permissions, timestamps, symlinks, ownership)
# -v: Verbose output
# -z: Compress data during network transit
# -P: Show progress and allow resuming interrupted transfers
# --delete: Mirror remote directory by removing deleted source files
```

#### 3. Automated Retention Cleanup Script:
```bash
# Prune archives older than 30 days
find /backup -type f -name "*.tar.gz" -mtime +30 -exec rm -vf {} \;
```"""
    },
    {
        "id": "l_m1_11",
        "moduleId": "m1",
        "title": "11. Security Management",
        "type": "video",
        "duration": "55 min",
        "isCompleted": false,
        "order": 11,
        "description": "OpenSSH server hardening (/etc/ssh/sshd_config), modern ed25519 key-based authentication, disabling root password login, SELinux/AppArmor MAC boundaries, and Fail2ban intrusion prevention.",
        "content": """### 11. Linux Server Hardening & Security Governance

#### 1. SSH Server Hardening (/etc/ssh/sshd_config):
```ini
# Enforce modern cryptography and disable password brute-forcing
Port 2222
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
X11Forwarding no
MaxAuthTries 3
ClientAliveInterval 300
ClientAliveCountMax 2
AllowGroups devops-admins
```
```bash
sudo sshd -t && sudo systemctl restart sshd
```

#### 2. SSH Key Generation (Ed25519):
```bash
ssh-keygen -t ed25519 -C "admin@company.internal" -f ~/.ssh/id_ed25519
ssh-copy-id -i ~/.ssh/id_ed25519.pub -p 2222 deployer@192.168.1.100
```

#### 3. Intrusion Prevention with Fail2ban:
```bash
sudo apt-get install -y fail2ban
sudo cp /etc/fail2ban/jail.conf /etc/fail2ban/jail.local
# In jail.local: bantime = 1h, findtime = 10m, maxretry = 5
sudo systemctl enable --now fail2ban
sudo fail2ban-client status sshd
```"""
    },
    {
        "id": "l_m1_12",
        "moduleId": "m1",
        "title": "12. Environment & Variable Management",
        "type": "exercise",
        "duration": "40 min",
        "isCompleted": false,
        "order": 12,
        "description": "Environment variable precedence, PATH resolution, shell startup lifecycle (/etc/profile vs ~/.bashrc vs ~/.profile), system-wide /etc/environment, and secure variable export.",
        "content": """### 12. Environment Variables & Shell Startup Lifecycle

#### Shell Initialization Order:
1. **Login Shell** (SSH login):
   `/etc/profile` -> `/etc/profile.d/*.sh` -> `~/.bash_profile` or `~/.profile`
2. **Non-Login Interactive Shell** (Opening terminal window, subshell):
   `/etc/bash.bashrc` -> `~/.bashrc`
3. **Non-Interactive Shell** (Running `./script.sh` or Cron):
   Reads `$BASH_ENV` only; does not load `~/.bashrc`.

#### Managing Environment Variables:
```bash
# 1. System-wide static variables (key=value, no export keyword)
echo "APP_ENV=production" | sudo tee -a /etc/environment

# 2. Adding custom bin directory to PATH
echo 'export PATH="/opt/tools/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc

# 3. Scoped execution without modifying session environment
PORT=9000 NODE_ENV=staging node app.js

# 4. Checking current environment
printenv | grep APP_
echo $PATH
```"""
    },
    {
        "id": "l_m1_13",
        "moduleId": "m1",
        "title": "13. Job & Task Management",
        "type": "exercise",
        "duration": "45 min",
        "isCompleted": false,
        "order": 13,
        "description": "Cron scheduling syntax (minute, hour, dom, month, dow), crontab isolation, system cron in /etc/cron.d, one-off execution with at/batch, and cron execution log auditing.",
        "content": """### 13. Automated Task Scheduling (Cron & At)

#### Crontab Format:
```
* * * * * command_to_execute
| | | | |
| | | | +--- Day of week (0 - 6) (0=Sunday)
| | | +----- Month (1 - 12)
| | +------- Day of month (1 - 31)
| +--------- Hour (0 - 23)
+----------- Minute (0 - 59)
```

#### Production Crontab Best Practices:
Always define `SHELL` and `PATH`, and redirect output explicitly:
```bash
# Edit current user's crontab
crontab -e

# Recommended Header:
SHELL=/bin/bash
PATH=/usr/local/sbin:/usr/local/bin:/sbin:/bin:/usr/sbin:/usr/bin
MAILTO=alerts@company.internal

# Run system health check every 5 minutes
*/5 * * * * /opt/scripts/system_health.sh >> /var/log/health.log 2>&1

# Run database backup every night at 02:30 AM
30 2 * * * /opt/scripts/db_backup.sh > /dev/null 2>&1

# Inspect and verify crontab entries
crontab -l
grep CRON /var/log/syslog
```

#### One-off Execution with `at`:
```bash
sudo apt-get install -y at
echo "/opt/scripts/cache_clean.sh" | at 03:00 tomorrow
atq     # List queued jobs
atrm 1  # Remove job #1
```"""
    },
    {
        "id": "l_m1_14",
        "moduleId": "m1",
        "title": "14. Performance Management",
        "type": "video",
        "duration": "50 min",
        "isCompleted": false,
        "order": 14,
        "description": "Performance profiling: CPU load averages with uptime and mpstat, memory allocation and swap with free/vmstat, disk I/O bottlenecks with iostat/iotop, and network bandwidth with iftop.",
        "content": """### 14. Performance Triaging & Metrics Analysis

#### 1. CPU & Load Averages:
```bash
uptime
# load average: 1.05, 2.50, 4.10 (1m, 5m, 15m)
# Compare load average against available CPU cores:
nproc
# Rule: If 1-minute load exceeds nproc, the system is CPU-saturated.

# Multi-processor utilization breakdown
mpstat -P ALL 1 3
```

#### 2. Memory & Swapping:
```bash
free -h -w
# High 'available' memory is healthy; low available + active swap indicates memory leak.

vmstat 1 5
# Columns: 'si' (swap in) and 'so' (swap out).
# Non-zero continuous si/so indicates thrashing (RAM starvation).
```

#### 3. Storage I/O Wait (iowait):
```bash
iostat -xz 1 5
# Key metric: '%util'. If %util approaches 100%, disk saturation is causing system delays.
sudo iotop -o  # Show only processes actively generating I/O
```

#### 4. Network Bandwidth Saturation:
```bash
sudo iftop -i eth0   # Real-time socket bandwidth consumers
sar -n DEV 1 3       # Network packet and error statistics
```"""
    },
    {
        "id": "l_m1_15",
        "moduleId": "m1",
        "title": "15. Kernel & Boot Management",
        "type": "video",
        "duration": "50 min",
        "isCompleted": false,
        "order": 15,
        "description": "Linux boot process (UEFI/BIOS -> GRUB2 -> Kernel -> Initramfs -> Systemd), kernel module management (lsmod, modprobe, modinfo), GRUB bootloader parameters, and kernel tuning with sysctl.",
        "content": """### 15. Kernel Subsystem & Boot Architecture

#### The 5 Stages of Linux Boot:
1. **Firmware (UEFI / BIOS):** Executes Power-On Self Test (POST) and locates bootloader on EFI System Partition (ESP) or MBR.
2. **Bootloader (GRUB2):** Loads `/boot/grub/grub.cfg`, displays kernel menu, and loads kernel into memory along with `initramfs`.
3. **Kernel Initialization:** Probes hardware, mounts root filesystem read-only, and extracts drivers from `initramfs`.
4. **Initramfs Phase:** Root disk device drivers loaded; switches root mount to real physical drive.
5. **Systemd (PID 1):** Starts default target (`multi-user.target` or `graphical.target`) and bootstraps services.

#### Kernel Modules (Loadable Drivers):
```bash
# List loaded modules
lsmod | grep overlay

# Inspect module metadata
modinfo overlay

# Load / unload modules safely
sudo modprobe overlay
sudo modprobe -r overlay
```

#### Kernel Runtime Tuning (/etc/sysctl.conf):
```ini
# Increase maximum file descriptors and network backlog for high-traffic servers
fs.file-max = 2097152
net.core.somaxconn = 65535
net.ipv4.tcp_max_syn_backlog = 8192
vm.swappiness = 10
```
```bash
sudo sysctl -p  # Apply parameters immediately without reboot
```"""
    },
    {
        "id": "l_m1_16",
        "moduleId": "m1",
        "title": "16. Shell & Script Management",
        "type": "exercise",
        "duration": "60 min",
        "isCompleted": false,
        "order": 16,
        "description": "Production Bash scripting standard, defensive error handling (set -euo pipefail), functions, loops, positional arguments, signal traps, and script permissions.",
        "content": """### 16. Production Defensive Bash Scripting

#### Production Script Blueprint:
```bash
#!/usr/bin/env bash
# ==============================================================================
# Script: server_audit.sh
# Purpose: Comprehensive Automated Server Health & Security Audit
# ==============================================================================
set -euo pipefail

readonly SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
readonly LOG_FILE="/tmp/audit_$(date +%Y%m%d_%H%M%S).log"

# Signal trap for clean termination
cleanup() {
    local exit_code=$?
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] Script exited with status ${exit_code}" | tee -a "$LOG_FILE"
}
trap cleanup EXIT INT TERM

log() {
    echo -e "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

check_root() {
    if [[ $EUID -ne 0 ]]; then
        echo "Error: This script must be executed with root/sudo privileges." >&2
        exit 1
    fi
}

audit_system() {
    log "=== 1. SYSTEM UPTIME & LOAD ==="
    log "$(uptime)"

    log "=== 2. MEMORY UTILIZATION ==="
    log "$(free -h)"

    log "=== 3. DISK SPACE USAGE ==="
    df -hP | grep -vE '^Filesystem|tmpfs|cdrom' | while read -r line; do
        local usage
        usage=$(echo "$line" | awk '{print $5}' | tr -d '%')
        local mount_point
        mount_point=$(echo "$line" | awk '{print $6}')
        if [[ $usage -ge 80 ]]; then
            log "[WARNING] Partition $mount_point is at ${usage}% capacity!"
        fi
    done

    log "=== 4. LISTENING NETWORK SERVICES ==="
    ss -tulpn | tee -a "$LOG_FILE"
}

main() {
    check_root
    log "Initiating enterprise server audit..."
    audit_system
    log "Audit complete. Report stored in ${LOG_FILE}"
}

main "$@"
```

```bash
# Make script executable and execute safely
chmod 750 server_audit.sh
sudo ./server_audit.sh
```"""
    }
]

import json
print("Generated", len(lessons), "lessons")

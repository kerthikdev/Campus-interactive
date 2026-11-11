# AI-Powered DevOps with AWS
## Module 1: Complete Linux System Administration & Management for DevOps
### The 16 Core Management Disciplines of Real-World Enterprise Linux

**Target Audience:** DevOps Engineers, Cloud Engineers, SREs, Systems Administrators  
**Operating Systems:** Ubuntu 24.04 LTS / 22.04 LTS, Amazon Linux 2023, RHEL 9 / Rocky Linux

---

## Complete Syllabus Overview

1. **User & Group Management**
2. **File & Directory Management**
3. **File Permission Management**
4. **Process Management**
5. **Package Management**
6. **Disk & Storage Management**
7. **Network Management**
8. **Service Management**
9. **Log Management**
10. **Storage/Backup Management**
11. **Security Management**
12. **Environment & Variable Management**
13. **Job & Task Management**
14. **Performance Management**
15. **Kernel & Boot Management**
16. **Shell & Script Management**

---

## 1. User & Group Management

### Topics
- Create/delete users
- Add/remove from groups
- `/etc/passwd`, `/etc/shadow`, `/etc/group`
- Password policies
- sudo access management

### Core Concepts & Commands
- `/etc/passwd`: `username:x:UID:GID:Comment:Home_Directory:Shell`
- `/etc/shadow`: Encrypted hashes with password expiration metadata.
- `/etc/group`: `group_name:x:GID:member1,member2`
- Audited sudoers rules in `/etc/sudoers.d/`

```bash
# User and Group Creation
sudo useradd -m -s /bin/bash -c "DevOps Deployer" deployer
sudo groupadd devops-admins
sudo usermod -aG devops-admins deployer

# Password Policies & Aging
echo "deployer:ComplexPass@2026!" | sudo chpasswd
sudo chage -M 90 -W 7 -I 14 deployer  # Max 90 days, 7 day warning, 14 day grace

# Audited Sudoers Configuration
echo "deployer ALL=(ALL) NOPASSWD: /usr/bin/systemctl restart nginx" | sudo tee /etc/sudoers.d/deployer
sudo chmod 0440 /etc/sudoers.d/deployer
sudo visudo -c
```

---

## 2. File & Directory Management

### Topics
- Create, move, copy, delete
- Hard links vs soft links (Inodes)
- File attributes (`chattr`, `lsattr`)
- Filesystem Hierarchy Standard (FHS)

### Core Concepts & Commands
- **Inodes:** Unique filesystem data structure storing file metadata, size, permissions, and block pointers.
- **Hard Link:** Extra directory pointer sharing identical inode number. Cannot cross filesystems.
- **Soft Link (Symlink):** Pointer file storing destination string path.

```bash
# Links & Inodes
touch config.json
ln config.json config_hard.json      # Shares inode
ln -s config.json config_soft.json   # New inode pointing to path
ls -lai config*

# File Immutability (chattr & lsattr)
sudo chattr +i /etc/resolv.conf      # Prevents modification/deletion even by root
lsattr /etc/resolv.conf
sudo chattr -i /etc/resolv.conf      # Unlock for updates
```

---

## 3. File Permission Management

### Topics
- `chmod` (Numeric & Symbolic)
- `chown` & `chgrp`
- `umask`
- ACLs (Access Control Lists: `setfacl`, `getfacl`)

### Core Concepts & Commands
- Standard DAC: User, Group, Others (`r=4, w=2, x=1`).
- Special Bits: SUID (4xxx), SGID (2xxx), Sticky bit (1xxx).
- POSIX ACLs: Granular permissions per-user without modifying system group membership.

```bash
# Permissions & Ownership
chmod 750 /opt/scripts/deploy.sh
chmod 600 ~/.ssh/id_ed25519
sudo chown -R www-data:www-data /var/www/html

# POSIX ACLs
sudo apt-get install -y acl
setfacl -m u:alice:rw /var/log/application.log
getfacl /var/log/application.log
setfacl -d -m g:devops-admins:rwx /var/www/shared  # Default inheritance for new files
```

---

## 4. Process Management

### Topics
- `ps`, `top`, `htop`
- `kill`, `killall`
- `bg`, `fg`, `jobs`, `nohup`
- Nice & renice priority
- Systemd services integration

### Core Concepts & Commands
- Signals: `SIGTERM (15)` for graceful shutdown, `SIGKILL (9)` for unconditional termination.
- Nice values range from -20 (highest CPU priority) to +19 (lowest CPU priority).

```bash
# Process Monitoring
ps aux | grep node
ps -ef --forest
pgrep -fl python3

# Signal Transmission & Priority
kill -15 14502   # Graceful
kill -9 14502    # Forceful
nice -n -5 /usr/local/bin/indexer.sh
renice -n 10 -p 14502

# Job Control
nohup python3 -m http.server 8080 > server.log 2>&1 &
jobs -l
fg %1
```

---

## 5. Package Management

### Topics
- Debian-based: `apt`, `dpkg`
- RedHat-based: `yum`, `dnf`, `rpm`
- Language package installers: `pip`, `npm`, `gem`

### Core Concepts & Commands
```bash
# Debian / Ubuntu
sudo apt-get update -y && sudo apt-get upgrade -y
sudo apt-get install -y nginx curl jq htop
dpkg -l | grep nginx
dpkg -S /usr/sbin/nginx  # Trace owning package

# Red Hat / Amazon Linux 2023
sudo dnf check-update
sudo dnf install -y nginx jq
rpm -qa | grep nginx
rpm -qf /usr/sbin/nginx

# Language Environments
python3 -m venv /opt/app/venv
/opt/app/venv/bin/pip install --upgrade requests boto3
```

---

## 6. Disk & Storage Management

### Topics
- Partitions (`fdisk`, `parted`)
- File systems (`ext4`, `xfs`)
- Mounting & unmounting (`/etc/fstab`)
- LVM (Logical Volume Manager: PV, VG, LV)
- RAID levels
- Storage monitoring (`df`, `du`, `lsblk`)

### Core Concepts & Commands
```bash
# Storage Inspection
lsblk -f
df -hT
du -sh /* 2>/dev/null | sort -hr | head -n 10

# LVM Provisioning Workflow
sudo pvcreate /dev/sdb1
sudo vgcreate vg_data /dev/sdb1
sudo lvcreate -L 20G -n lv_app vg_data
sudo mkfs.xfs /dev/vg_data/lv_app

# Persistent Mount via /etc/fstab
sudo mkdir -p /data/app
UUID=$(sudo blkid -s UUID -o value /dev/vg_data/lv_app)
echo "UUID=${UUID} /data/app xfs defaults,noatime 0 2" | sudo tee -a /etc/fstab
sudo mount -a

# Zero-Downtime Online Volume Extension
sudo lvextend -L +10G /dev/vg_data/lv_app
sudo xfs_growfs /data/app
```

---

## 7. Network Management

### Topics
- IP configuration
- `ifconfig` / `ip` command
- Netplan, NetworkManager
- DNS configs (`/etc/resolv.conf`)
- Routing table
- Firewall (UFW, firewalld, iptables)
- Checking connectivity (`ping`, `traceroute`, `dig`)

### Core Concepts & Commands
```bash
# Network Diagnostics
ip addr show
ip route show
sudo ss -tulpn
dig +short api.github.com
traceroute -T -p 443 api.github.com
curl -Iv https://example.com

# UFW Firewall Security
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp comment 'SSH'
sudo ufw allow 80/tcp comment 'HTTP'
sudo ufw allow 443/tcp comment 'HTTPS'
sudo ufw enable
```

---

## 8. Service Management

### Topics
- `systemctl start/stop/enable/disable/reload`
- Daemons
- Service logs
- Running services at boot
- Creating custom systemd services

### Core Concepts & Commands
Create `/etc/systemd/system/myapp.service`:
```ini
[Unit]
Description=Payment Microservice
After=network.target postgresql.service

[Service]
Type=simple
User=deployer
WorkingDirectory=/opt/myapp
ExecStart=/usr/bin/python3 /opt/myapp/main.py
Restart=always
RestartSec=5s
LimitNOFILE=65536
Environment=PORT=8080

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now myapp.service
sudo systemctl status myapp.service
```

---

## 9. Log Management

### Topics
- `/var/log` structure
- `systemd-journald`
- `journalctl`
- Log rotation (`/etc/logrotate.d/`)
- Kernel logs (`dmesg`)

### Core Concepts & Commands
```bash
# Journalctl Inquiries
journalctl -u myapp.service -f
journalctl -p err..emerg --since "1 hour ago"
dmesg -T | grep -i oom  # Out of memory kill events
```

Logrotate Policy (`/etc/logrotate.d/myapp`):
```
/var/log/myapp/*.log {
    daily
    missingok
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 deployer deployer
    sharedscripts
    postrotate
        /usr/bin/systemctl reload myapp.service > /dev/null 2>&1 || true
    endscript
}
```

---

## 10. Storage & Backup Management

### Topics
- `tar`, `gzip`, `rsync`
- Incremental backup
- Snapshot tools
- Remote backup (`scp`, `sftp`)

### Core Concepts & Commands
```bash
# Tarball Archive
tar -czvf /backup/app_$(date +%F).tar.gz -C /opt myapp

# Differential Rsync to Remote Server
rsync -avzP --delete \
  -e "ssh -i /home/deployer/.ssh/id_ed25519" \
  /opt/myapp/ \
  backup-node@10.0.1.50:/backups/myapp/

# Automated Retention Pruning
find /backup -type f -name "*.tar.gz" -mtime +14 -delete
```

---

## 11. Security Management

### Topics
- SSH configuration (`/etc/ssh/sshd_config`)
- Keys and key-based authentication
- Firewall security rules
- SELinux / AppArmor
- Fail2ban intrusion prevention

### Core Concepts & Commands
```ini
# /etc/ssh/sshd_config Hardening
Port 2222
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
MaxAuthTries 3
```

```bash
# Ed25519 Key Generation
ssh-keygen -t ed25519 -C "admin@company.internal" -f ~/.ssh/id_ed25519
sudo systemctl restart sshd

# Fail2ban
sudo apt-get install -y fail2ban
sudo systemctl enable --now fail2ban
sudo fail2ban-client status sshd
```

---

## 12. Environment & Variable Management

### Topics
- `PATH` variable
- `.bashrc`, `.profile`, `/etc/environment`
- System-wide vs user-level environment variables
- Exporting variables

### Core Concepts & Commands
```bash
# System-Wide Static Environment
echo "APP_ENV=production" | sudo tee -a /etc/environment

# User-Level Persistence
echo 'export PATH="/opt/tools/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc

# Temporary Scoped Variable Execution
PORT=8080 NODE_ENV=staging python3 server.py
```

---

## 13. Job & Task Management

### Topics
- Cron jobs (`crontab -e`)
- `at` / `batch` jobs
- Scheduling recurring tasks
- Checking cron logs

### Core Concepts & Commands
```bash
# Crontab Format: m h dom mon dow command
SHELL=/bin/bash
PATH=/usr/local/bin:/usr/bin:/bin

# Run health check every 5 minutes
*/5 * * * * /opt/scripts/health_check.sh >> /var/log/health.log 2>&1

# Run daily backup at 02:00 AM
0 2 * * * /opt/scripts/backup.sh > /dev/null 2>&1

# One-off execution
echo "/opt/scripts/prune_cache.sh" | at 04:00 tomorrow
```

---

## 14. Performance Management

### Topics
- CPU load (`uptime`, `top`, `mpstat`)
- Memory usage (`free`, `vmstat`)
- Disk I/O (`iostat`, `dstat`, `iotop`)
- Network load (`nload`, `iftop`)

### Core Concepts & Commands
```bash
# CPU Saturation
uptime
mpstat -P ALL 1 3

# Memory & Swap Thrashing
free -h -w
vmstat 1 5   # Watch 'si' and 'so' columns

# Disk I/O Bottlenecks
iostat -xz 1 5   # Watch '%util' column
sudo iotop -o

# Real-Time Network Bandwidth
sudo iftop -i eth0
```

---

## 15. Kernel & Boot Management

### Topics
- Boot process (BIOS/UEFI → GRUB → Kernel → Initramfs → Systemd)
- Kernel modules (`lsmod`, `modprobe`, `modinfo`)
- GRUB configuration (`/etc/default/grub`)
- Initramfs
- Sysctl kernel runtime tuning

### Core Concepts & Commands
```bash
# Kernel Modules
lsmod | grep overlay
modinfo overlay
sudo modprobe overlay

# Sysctl Kernel Tuning (/etc/sysctl.conf)
fs.file-max = 2097152
net.core.somaxconn = 65535
vm.swappiness = 10
sudo sysctl -p
```

---

## 16. Shell & Script Management

### Topics
- Bash scripting fundamentals
- Functions, loops, conditionals
- Automation scripts
- Script execution & permissions (`chmod +x`, `set -euo pipefail`)

### Production Blueprint (`server_audit.sh`):
```bash
#!/usr/bin/env bash
set -euo pipefail

LOG_FILE="/tmp/audit_$(date +%Y%m%d_%H%M%S).log"

cleanup() {
    local code=$?
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] Script exited with code ${code}" | tee -a "$LOG_FILE"
}
trap cleanup EXIT INT TERM

log() {
    echo -e "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

main() {
    log "=== LINUX PRODUCTION SERVER AUDIT ==="
    log "Uptime: $(uptime)"
    log "Memory: $(free -h)"
    log "Disk Usage:"
    df -hP | grep -vE '^Filesystem|tmpfs' | tee -a "$LOG_FILE"
    log "Active Sockets:"
    ss -tulpn | tee -a "$LOG_FILE"
    log "Audit complete."
}

main "$@"
```

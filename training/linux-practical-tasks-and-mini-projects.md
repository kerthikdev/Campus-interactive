# 🐧 Linux System Administration – Practical Tasks & Mini Projects
**Complete practical workbook | 16 Modules | 64 Tasks | 8 Mini Projects**

This workbook is designed for students learning Linux for System Administration, Cloud Engineering, and DevOps Engineering.

Unlike traditional theoretical questionnaires, this workbook focuses on actually performing operations on a Linux machine, building working systems, intentionally breaking them, and troubleshooting them to restore full availability.

---

## 🎯 How Students Should Approach Every Task

For each task, students must follow this strict engineering sequence:
1. **Build**: Implement the requested configuration or service.
2. **Verify**: Prove that it works with live inspection commands.
3. **Break**: Introduce the specified failure condition or misconfiguration.
4. **Debug**: Identify the root cause via logs and recover the system.
5. **Document**: Record all commands, outputs, and post-mortem findings into git.

> **Lab Requirement**: Ubuntu Server 24.04 LTS or a similar Linux distribution. Use a disposable VM for destructive storage, networking, security, and boot experiments.

---

# Part 1: Practical Tasks by Module (64 Tasks Total)

## Module 1 – User & Group Management (4 Tasks)
### Task 1: Company Employee Account Setup
- **Scenario**: Create a company user management environment.
- **Requirements**:
  - Create 10 employee accounts (`dev1-3`, `test1-3`, `admin1-2`, `support1-2`).
  - Create groups: `developers`, `testers`, `administrators`, `support`.
  - Assign users to appropriate groups.
  - Configure home directories and shell environments.
  - Set passwords and verify group memberships with `id` and `getent`.
- **Expected Output**: A populated, verified user directory structure.

### Task 2: Employee Access Control
- Give `sudo` access to administrators only via `/etc/sudoers.d/administrators`.
- Prevent developers from executing administrative commands.
- Configure password expiration policies using `chage`.
- Lock and unlock an employee account using `passwd -l` and `passwd -u`.
- Configure account expiration dates.

### Task 3: Employee Offboarding Runbook
- **Scenario**: An employee leaves the company.
- Lock the employee account immediately.
- Identify all files owned by the employee (`find / -user ...`).
- Transfer ownership of required project files to a designated team member.
- Archive the employee's home directory into a compressed tarball (`tar -czf`).
- Remove the user account safely (`userdel -r`).
- Verify that access has been revoked completely.

### Task 4: User Management Automation
- Write a Bash script (`create_users.sh`) that:
  - Reads usernames, groups, and temporary passwords from a CSV file.
  - Creates users automatically and creates groups if they do not exist.
  - Assigns group memberships and home directories.
  - Logs successful and failed operations into `/var/log/user_provisioning.log`.
  - Gracefully handles duplicate usernames and error conditions.

---

## Module 2 – File & Directory Management (4 Tasks)
### Task 1: Company Directory Architecture
- Build a structured workspace under `/company` with `development`, `testing`, `operations`, and `public`.
- Generate project files inside each directory.
- Perform batch copy, move, and cleanup operations using `cp`, `mv`, and `find`.
- Display the complete directory tree using `tree -pugsh /company`.

### Task 2: Inode and Linking Investigation
- Create files and test hard links vs soft links.
- Compare inode numbers (`ls -li`).
- Delete original files and observe hard link vs soft link behavior.
- Document how Linux handles link resolution.

### Task 3: Immutable Files Simulation
- Use `chattr +i` to make critical configuration files immutable.
- Attempt to modify, rename, and delete immutable files as root.
- Inspect file attributes using `lsattr`.
- Remove the immutable flag (`chattr -i`) and verify file modification.

### Task 4: File Organization Automation
- Write a Bash script that scans a directory:
  - Organizes files by extension (`.log`, `.txt`, `.tar.gz`, `.sh`).
  - Moves files into dedicated subfolders (`logs/`, `docs/`, `archives/`, `scripts/`).
  - Reports total file count, size breakdown, and processing logs.

---

## Module 3 – File Permission & Access Control (4 Tasks)
### Task 1: Standard Linux Permission Setup
- Create shared folders for departments with standard permissions (`chmod 770`, `chmod 755`).
- Assign group ownership using `chown` and `chgrp`.
- Test read, write, and execute permissions across different user accounts.

### Task 2: Advanced Permissions (SUID, SGID, Sticky Bit)
- Configure **SGID** on shared directory `/company/shared` so new files inherit group ownership automatically.
- Configure the **Sticky Bit** on `/company/tmp` so users can only delete their own files.
- Test and document SUID binaries and security implications.

### Task 3: Access Control Lists (ACLs)
- Use `setfacl` to grant a specific user read/write access to a file without altering owner or group permissions.
- Configure default ACLs on directories (`setfacl -d -m ...`).
- Verify ACL rules with `getfacl`.
- Remove specific and all ACL rules (`setfacl -b`).

### Task 4: Permission Debugging Simulation
- Simulate 4 real-world permission failures:
  1. Webserver cannot read website files (403 Forbidden).
  2. User cannot enter directory (`chmod -x`).
  3. Script fails with `Permission Denied` (`chmod +x`).
  4. User cannot delete file in shared directory.
- Fix all issues and write an incident post-mortem.

---

## Module 4 – Process Management (4 Tasks)
### Task 1: Process Monitoring Lab
- Inspect running processes using `ps aux`, `ps -ef`, `top`, and `htop`.
- Filter processes by user, CPU usage, and memory consumption.
- Identify parent and child process trees with `pstree -p`.

### Task 2: Job Control Lab
- Run long-running commands in the foreground.
- Suspend tasks using `Ctrl+Z`.
- Send tasks to the background using `bg`.
- Bring tasks back to foreground using `fg`.
- View active background jobs with `jobs -l`.

### Task 3: Signal Handling & Process Termination
- Spawn dummy background sleep processes.
- Terminate processes using `SIGTERM (kill -15)` and `SIGKILL (kill -9)`.
- Use `killall` and `pkill` to terminate processes by name.
- Understand graceful shutdown vs forceful termination.

### Task 4: Process Prioritization (Nice & Renice)
- Start CPU-intensive tasks with custom nice values (`nice -n 10`).
- Alter running process priorities with `renice`.
- Observe CPU allocation differences in `top`.

---

## Module 5 – Package Management (4 Tasks)
### Task 1: Debian/Ubuntu Package Administration
- Update repository index with `apt update`.
- Upgrade installed packages with `apt upgrade`.
- Install, remove, and purge packages (`apt install`, `apt remove`, `apt purge`).
- Query package contents and installation states using `dpkg -l`, `dpkg -L`, `dpkg -S`.

### Task 2: RedHat/CentOS Package Administration
- Using a RedHat/Rocky/CentOS container or VM:
- Explore `dnf` / `yum` package operations.
- Install and inspect packages using `rpm -ivh`, `rpm -qa`, `rpm -ql`.

### Task 3: Third-Party Repository Configuration
- Add external PPA or repository keys (GPG keys, `/etc/apt/sources.list.d/`).
- Install applications from third-party sources.
- Safely remove third-party repositories.

### Task 4: Broken Package Recovery
- Simulate broken dependency states.
- Repair package database using `apt --fix-broken install` and `dpkg --configure -a`.
- Clean package caches with `apt clean` and `apt autoremove`.

---

## Module 6 – Disk & Storage Management (4 Tasks)
### Task 1: Disk Inspection & Partitioning
- Inspect attached storage devices using `lsblk`, `fdisk -l`, and `df -h`.
- Create new partitions using `fdisk` or `parted`.
- Format partitions with `ext4` and `xfs`.

### Task 2: Mounting & Persistent Storage
- Mount filesystems manually using `mount`.
- Unmount filesystems using `umount`.
- Configure persistent mounts in `/etc/fstab` using UUIDs (`blkid`).
- Test persistent mount validity using `mount -a`.

### Task 3: Logical Volume Management (LVM)
- Create Physical Volumes (`pvcreate`).
- Create Volume Groups (`vgcreate`).
- Create Logical Volumes (`lvcreate`).
- Format and mount logical volumes.
- Dynamically extend logical volumes online using `lvextend` and `xfs_growfs` / `resize2fs`.

### Task 4: Storage Failure Simulation
- Simulate disk usage reaching 95% and identify disk hogs (`du -ahx / | sort -rh | head -20`).
- Recover from missing mount entries.
- Diagnose and correct invalid `/etc/fstab` syntax preventing system boot.

---

## Module 7 – Network Management (4 Tasks)
### Task 1: Network Topology Audit
- Audit network interfaces, IP assignments, default gateways, and DNS configs (`ip a`, `ip r`, `resolvectl status`).
- Test connectivity and latency with `ping`, `traceroute`, `mtr`, and `dig`.

### Task 2: Static IP Configuration with Netplan
- Configure static IP addressing, subnets, gateways, and DNS servers in `/etc/netplan/*.yaml`.
- Validate syntax and apply configurations with `netplan apply`.
- Verify communication across interfaces.

### Task 3: Host Firewall Lockdown (UFW)
- Enable UFW firewall with default deny incoming and allow outgoing.
- Permit SSH (22), HTTP (80), and HTTPS (443).
- Rate limit SSH connections (`ufw limit ssh`).
- Inspect rules with `ufw status verbose` and verify blocked ports from a remote machine.

### Task 4: Network Outage Diagnostics
- Diagnose and fix 5 network failures:
  1. DNS resolution failure (`/etc/resolv.conf`).
  2. Missing default route (`ip route add default via ...`).
  3. Firewall dropping application traffic.
  4. Network interface down (`ip link set ... up`).
  5. Port bound to `127.0.0.1` instead of `0.0.0.0`.

---

## Module 8 – Service & Daemon Management (4 Tasks)
### Task 1: Systemd Service Lifecycle
- Install Nginx web server.
- Manage service lifecycle: `systemctl start`, `stop`, `restart`, `reload`, `status`.
- Enable and disable service auto-start at boot (`systemctl enable / disable`).
- Inspect boot dependencies with `systemctl list-dependencies`.

### Task 2: Custom Systemd Service Creation
- Write a Python/Node background daemon script.
- Create a systemd service unit file (`/etc/systemd/system/myapp.service`).
- Configure `User`, `WorkingDirectory`, `ExecStart`, and `Restart=always`.
- Reload daemon (`systemctl daemon-reload`) and start service.

### Task 3: Service Crash Recovery
- Force kill application processes and observe systemd automatic restart policies.
- Configure restart delays and restart limits.
- Inspect service logs with `journalctl -u myapp.service -f`.

### Task 4: System Target Management
- Understand systemd targets (`multi-user.target`, `graphical.target`, `rescue.target`).
- Switch targets and view the default target (`systemctl get-default`).

---

## Module 9 – Log Management & Analysis (4 Tasks)
### Task 1: Linux Log Hierarchy Exploration
- Explore `/var/log` (`syslog`, `auth.log`, `nginx/`, `kern.log`).
- Analyze user login events (`last`, `lastb`, `w`, `who`).

### Task 2: Journalctl Deep Dive
- Query logs by service (`journalctl -u nginx`).
- Filter logs by priority (`journalctl -p err..emerg`).
- Filter logs by time range (`journalctl --since "1 hour ago"`).
- Stream live logs with `journalctl -f`.

### Task 3: Log Rotation Configuration (logrotate)
- Inspect `/etc/logrotate.conf` and `/etc/logrotate.d/`.
- Create a custom log rotation rule for `/var/log/myapp.log`.
- Test logrotate execution manually using `logrotate -d` and `logrotate -f`.

### Task 4: Log Parser Automation Script
- Write a Bash script that scans application and system logs:
  - Extracts HTTP 4xx/5xx errors, failed SSH logins, and kernel warnings.
  - Summarizes top offending IP addresses.
  - Sends an email or generates a formatted markdown incident summary.

---

## Module 10 – Backup & Disaster Recovery (4 Tasks)
### Task 1: Archive & Compression Operations
- Create tar archives with gzip and bzip2 (`tar -czf`, `tar -xjf`).
- Exclude directories during archive generation (`--exclude`).
- Verify archive integrity with `tar -tvf`.

### Task 2: Incremental File Synchronization (rsync)
- Synchronize directories locally and over SSH using `rsync -avzP --delete`.
- Test sync dry-runs with `--dry-run`.
- Measure bandwidth and performance improvements over repeated runs.

### Task 3: Remote Backup over SSH
- Configure SSH key-based authentication between two servers.
- Automate remote backup transmission over secure channels.
- Implement backup retention policies (keep last 7 days, prune older archives).

### Task 4: Disaster Recovery Drill
- Take a full backup of an application and database directory.
- Intentionally delete the production application directory.
- Execute full disaster recovery restoration runbook.
- Validate application functionality and service health post-restore.

---

## Module 11 – Security Management & Server Hardening (4 Tasks)
### Task 1: SSH Hardening
- Disable root login via SSH (`PermitRootLogin no`).
- Disable password-based authentication (`PasswordAuthentication no`).
- Change default SSH port to a non-standard port.
- Restrict SSH access to specific users (`AllowUsers`).

### Task 2: Intrusion Prevention with Fail2ban
- Install and configure Fail2ban.
- Protect SSH against brute force attacks (`jail.local`).
- Trigger failed logins from a test machine and verify IP banning (`fail2ban-client status sshd`).
- Unban test IP addresses safely.

### Task 3: Port & Security Auditing
- Audit open ports and listening sockets using `ss -tulnp` and `netstat`.
- Identify unneeded services and terminate/disable them.
- Scan system vulnerabilities with Lynis or OpenVAS.

### Task 4: Mandatory Access Control (AppArmor)
- Inspect AppArmor profiles using `aa-status`.
- Switch profiles between enforce mode and complain mode.
- Audit AppArmor rejection logs in `/var/log/syslog`.

---

## Module 12 – Environment & Variable Management (4 Tasks)
### Task 1: Linux Environment Exploration
- Explore environment variables using `printenv` and `env`.
- Inspect default variables: `PATH`, `HOME`, `USER`, `SHELL`, `PWD`.
- Understand process inheritance of environment variables.

### Task 2: User-Level vs System-Wide Variables
- Configure persistent user variables in `~/.bashrc` and `~/.bash_profile`.
- Configure persistent system-wide variables in `/etc/profile.d/*.sh` and `/etc/environment`.
- Source modified configuration files without rebooting (`source ~/.bashrc`).

### Task 3: Custom Binary PATH Integration
- Create custom scripts directory `/opt/company/bin`.
- Add custom directory to system `PATH`.
- Execute custom binaries globally from any working directory.

### Task 4: Application Secrets Injection
- Configure a systemd service unit to read environment variables from a secured `.env` file (`EnvironmentFile=/etc/myapp.env`).
- Restrict read permissions on secrets files to the application service user (`chmod 600`).

---

## Module 13 – Job Scheduling & Automation (4 Tasks)
### Task 1: User & System Cron Jobs
- Manage user crontabs with `crontab -e` and `crontab -l`.
- Inspect system crontab entries in `/etc/cron.*` and `/etc/crontab`.
- Schedule recurrent scripts (every 5 minutes, daily at 2:00 AM, weekly on Sunday).

### Task 2: Cron Environment & Path Debugging
- Diagnose why cron jobs fail when commands rely on user environment variables.
- Explicitly define `SHELL=/bin/bash` and `PATH=/usr/local/bin:/usr/bin:/bin` in crontab.
- Redirect stdout and stderr to dedicated log files (`>> /var/log/myjob.log 2>&1`).

### Task 3: One-Time Job Scheduling (at command)
- Install and start the `atd` daemon.
- Schedule one-time future jobs using `at now + 10 minutes` and `at 23:00`.
- List and cancel pending jobs using `atq` and `atrm`.

### Task 4: Automated System Maintenance Suite
- Create an automated maintenance script scheduled via cron:
  - Rotates and purges temporary files older than 7 days.
  - Checks disk space and issues warnings if threshold exceeds 80%.
  - Sends a completion heartbeat report.

---

## Module 14 – Performance Monitoring & Tuning (4 Tasks)
### Task 1: CPU & Memory Profiling
- Analyze real-time system performance using `top`, `htop`, `vmstat 1`, `free -m`.
- Distinguish between used memory, free memory, buffers, and cached memory.
- Monitor swap usage and swap thrashing.

### Task 2: Disk I/O Performance Analysis
- Install `sysstat` package.
- Profile storage device read/write throughput using `iostat -xz 1`.
- Identify processes generating high disk I/O with `iotop`.

### Task 3: Network Throughput Monitoring
- Monitor real-time network bandwidth consumption using `iftop` or `nload`.
- Identify network connection states with `ss -s`.

### Task 4: High Load Troubleshooting Drill
- Simulate high CPU load using `stress` or `stress-ng`.
- Identify the rogue process PID using `top` and `pidstat`.
- Regulate process priority with `renice` or terminate with `kill`.
- Verify system load average returns to baseline.

---

## Module 15 – Kernel & Boot Management (4 Tasks)
### Task 1: Kernel & Hardware Inspection
- Query kernel version, architecture, and compiler (`uname -a`, `hostnamectl`).
- Inspect hardware peripherals using `lshw`, `lspci`, `lsusb`, `lscpu`.
- Inspect CPU flags (virtualization support `vmx`/`svm`).

### Task 2: Kernel Module Administration
- Display loaded kernel modules with `lsmod`.
- Inspect module parameters and metadata with `modinfo <module>`.
- Load and unload kernel modules dynamically using `modprobe` and `modprobe -r`.
- Inspect kernel initialization ring buffer messages with `dmesg -T`.

### Task 3: GRUB Boot Recovery Practice
- Using a disposable VM:
  - Enter GRUB bootloader menu during startup.
  - Select recovery mode and boot into root shell.
  - Boot using previous stable kernel version after simulated kernel update failure.

### Task 4: Linux Boot Sequence Documentation
- Document the 6 stages of the Linux boot process:
  1. BIOS / UEFI
  2. MBR / GPT / Bootloader (GRUB2)
  3. Kernel Initialization
  4. Initramfs loading drivers
  5. Systemd (PID 1) initialization
  6. Default target reached (`multi-user.target`)

---

## Module 16 – Shell & Script Management (4 Tasks)
### Task 1: Robust Bash Scripting Fundamentals
- Write structured Bash scripts using `set -euo pipefail`.
- Utilize functions, local variables, input arguments, loops, and conditional statements.
- Implement proper exit codes and traps for automatic cleanup on exit (`trap 'rm -f $TMPFILE' EXIT`).

### Task 2: Suite of 7 Administration Automation Scripts
- Build 7 production-grade admin scripts:
  1. `user_manager.sh`: Automated user creation and group assignment.
  2. `backup_manager.sh`: Incremental compressed directory backups.
  3. `disk_monitor.sh`: Disk usage alarm when partitions exceed threshold.
  4. `process_monitor.sh`: Auto-restart critical background daemons if dead.
  5. `service_checker.sh`: Health checker for Nginx and API ports.
  6. `log_cleaner.sh`: Cleanup logs older than N days.
  7. `sys_report.sh`: Comprehensive HTML/Markdown system audit report generator.

### Task 3: Advanced Defensive Bash Automation
- Implement command availability checking (`command -v jq >/dev/null 2>&1 || exit 1`).
- Load external configurations from `/etc/company/settings.conf`.
- Provide colorful logging functions (`log_info`, `log_warn`, `log_error`).

### Task 4: Interactive Linux Administration CLI Toolkit
- Create modular toolkit `linux-admin-tool/main.sh` providing an interactive CLI menu to perform all administration operations.

---

# Part 2: 8 Real-World Mini Projects

## Mini Project 1: Company Linux Server Setup
- **Level**: Beginner
- **Scenario**: A startup has hired you as a Junior Linux Administrator. You have been provided with a fresh Ubuntu server.
- **Requirements**:
  - Create employee users and groups with specific permission boundaries.
  - Configure shared departmental directories under `/srv/projects/`.
  - Configure permissions and default ACLs.
  - Install Nginx and Git.
  - Deploy a sample company landing page.
  - Configure SSH key authentication and disable root login.
  - Enable and configure UFW firewall.
  - Ensure all services start on boot.
- **Final Deliverable**: A fully configured Linux application server with an administration report.

---

## Mini Project 2: Automated User Provisioning System
- **Level**: Intermediate
- **Scenario**: A company hires 50 employees across multiple departments. Manually creating accounts is prone to errors.
- **Requirements**:
  - Read employee records from a CSV file (`first_name`, `last_name`, `username`, `department`, `role`).
  - Automatically create required system groups.
  - Generate secure temporary passwords and require password change on first login (`chage -d 0`).
  - Configure skeleton home directories with welcome instructions.
  - Log all successful and failed creations to `/var/log/user_provisioning.log`.
  - Handle duplicate usernames safely.
- **Final Deliverable**: Bash-based user provisioning system with automated rollback on critical failure.

---

## Mini Project 3: Linux Server Monitoring System
- **Level**: Intermediate
- **Scenario**: Your company needs an internal server health monitoring system without purchasing third-party SaaS tools.
- **Requirements**:
  - Script monitors CPU load, memory utilization, disk usage, and service status every 5 minutes.
  - Trigger warning alerts when CPU > 85%, RAM > 90%, or disk > 80%.
  - Save historical metrics to `/var/log/server_monitor/metrics.csv`.
  - Schedule execution via cron.
  - Generate a formatted daily health summary email or report.
- **Final Deliverable**: Automated Bash monitoring system running under cron with alerting.

---

## Mini Project 4: Web Application Deployment & Service Management
- **Level**: Intermediate
- **Scenario**: Your development team has created a Python web application and wants it deployed on an Ubuntu production server.
- **Requirements**:
  - Create a dedicated unprivileged application user (`appuser`).
  - Install Python 3, `venv`, and project dependencies.
  - Configure environment variables securely in `/etc/webapp.env`.
  - Create a custom systemd service unit (`/etc/systemd/system/webapp.service`).
  - Configure Nginx as a reverse proxy forwarding port 80 to the Python app port.
  - Lock down firewall to only allow ports 22, 80, and 443.
  - Test service recovery after simulated process crashes (`kill -9`).
- **Final Deliverable**: A running Python web application managed through systemd and Nginx reverse proxy.

---

## Mini Project 5: Automated Backup & Disaster Recovery System
- **Level**: Intermediate – Advanced
- **Scenario**: Protect business-critical data against accidental deletion and filesystem corruption.
- **Requirements**:
  - Implement full backups on Sundays and daily incremental backups Monday–Saturday.
  - Compress backups with gzip and verify archive checksums.
  - Synchronize backups to a remote server using `rsync` over SSH.
  - Prune backups older than 14 days automatically.
  - Implement a restore script (`restore.sh`) capable of point-in-time recovery.
  - Simulate accidental deletion of production files and verify complete recovery within 5 minutes.
- **Final Deliverable**: Automated backup and disaster recovery solution with verified runbook.

---

## Mini Project 6: Linux Security Hardening
- **Level**: Advanced
- **Scenario**: Perform end-to-end security hardening on an Ubuntu production server before client go-live.
- **Requirements**:
  - Audit user accounts and lock unnecessary default system accounts.
  - Enforce password complexity policies via PAM (`libpam-pwquality`).
  - Restrict `sudo` access with strict timeout rules.
  - Harden SSH: key-only auth, non-standard port, idle timeout (`ClientAliveInterval 300`).
  - Configure UFW firewall with default deny and strict port whitelisting.
  - Install and configure Fail2ban for SSH and Nginx.
  - Configure AppArmor profiles in enforce mode.
  - Conduct automated vulnerability scan with Lynis and achieve a hardening score > 80.
- **Final Deliverable**: Hardened Linux server with documented Lynis audit report and remediation steps.

---

## Mini Project 7: Production Incident Troubleshooting Lab
- **Level**: Advanced
- **Scenario**: Your company's production environment is experiencing critical outages. As the on-call DevOps engineer, you must restore service and document root causes.

### The 10 Production Incidents to Simulate and Resolve:
| Incident # | Problem Simulated | Observed Symptom | Required Root Cause Analysis & Solution |
| :--- | :--- | :--- | :--- |
| **Incident 1** | Nginx service stopped | Web server not listening on port 80 | Inspect `systemctl status nginx` & `/var/log/nginx/error.log`; resolve port conflict or bad configuration syntax (`nginx -t`). |
| **Incident 2** | Disk usage reaches 95% | "No space left on device" errors | Isolate large files with `du -ahx / | sort -rh | head -20`; clean old logs or extend LVM volume. |
| **Incident 3** | Application permission denied | Web app cannot write to runtime log directory | Fix user/group ownership (`chown`) and permissions (`chmod 775`). |
| **Incident 4** | DNS resolution failure | Resolving external APIs and repos fails | Audit `/etc/resolv.conf`, test with `dig @8.8.8.8`, configure valid upstream nameservers in Netplan or systemd-resolved. |
| **Incident 5** | SSH connectivity issue | Connection refused / port mismatch | Verify SSH daemon status on console, inspect `/etc/ssh/sshd_config` port setting, update firewall rules. |
| **Incident 6** | Bad systemd service config | Process crashes in loop with exit code 203/EXEC | Correct binary path, missing interpreter, or invalid execution permissions in unit file. |
| **Incident 7** | Application log errors | HTTP 500 internal server errors in Nginx logs | Inspect backend app stdout/stderr via `journalctl -u myapp.service -f`, fix missing dependency or env var. |
| **Incident 8** | Cron backup not executing | Scheduled backup fails silently | Replace relative paths with absolute paths, define explicit `PATH` inside crontab. |
| **Incident 9** | High CPU utilization | Rogue process consuming 100% of CPU cores | Identify PID with `top`/`pidstat`, analyze process origin, kill rogue process, optimize code. |
| **Incident 10** | Filesystem not mounted | Data partition missing after reboot | Correct `/etc/fstab` syntax using UUIDs, run `mount -a` to verify persistence. |

- **Final Deliverable**: 10 completed post-incident reports (PIRs) detailing root cause, resolution commands, and prevention measures.

---

## Mini Project 8: Linux Administration Automation Toolkit
- **Level**: Advanced – Final Capstone Project
- **Scenario**: Your company manages 20 Linux servers. Build an interactive administration toolkit to standardize daily operations.

### Directory Architecture:
```text
linux-admin-tool/
├── main.sh
├── config/
│   └── tool.conf
├── modules/
│   ├── user_mgmt.sh
│   ├── group_mgmt.sh
│   ├── disk_monitor.sh
│   ├── cpu_monitor.sh
│   ├── memory_monitor.sh
│   ├── process_mgmt.sh
│   ├── service_mgmt.sh
│   ├── log_analysis.sh
│   ├── backup_mgmt.sh
│   └── system_health.sh
└── logs/
    └── admin_tool.log
```

### Interactive Terminal Menu:
```text
===================================
     LINUX ADMINISTRATION TOOL
===================================

1. User Management
2. Group Management
3. Disk Monitoring
4. CPU Monitoring
5. Memory Monitoring
6. Process Monitoring
7. Service Management
8. Log Analysis
9. Backup Management
10. System Health Report
11. Exit

Enter your choice:
```

- **Requirements**:
  - Modular structure: each module is sourced from `modules/`.
  - Strict defensive programming (`set -euo pipefail`).
  - Input validation for all user inputs.
  - Logging of all performed actions with timestamps to `logs/admin_tool.log`.
  - Comprehensive `README.md` with installation and usage instructions.
- **Final Deliverable**: A fully functioning, reusable Linux administration CLI toolkit hosted in a public/private Git repository.

---

# Part 3: Practical Evaluation System (100 Marks Total)

| Criteria | Maximum Marks | Verification Focus |
| :--- | :---: | :--- |
| **1. Understanding the requirement** | 10 Marks | Grasping scenarios, edge cases, scope, and technical constraints before executing commands. |
| **2. Implementation** | 25 Marks | Clean execution of architecture, services, users, storage, or automation without omissions. |
| **3. Correct command usage** | 15 Marks | Adherence to modern Linux administration tools, flags, POSIX conventions, and clean syntax. |
| **4. Troubleshooting** | 20 Marks | Methodical root-cause investigation using logs and diagnostics during simulated failures. |
| **5. Automation** | 15 Marks | Writing robust, defensive Bash scripts with validation, modular functions, and error handling. |
| **6. Documentation** | 10 Marks | Comprehensive README.md, command explanations, terminal output logs, and architecture diagrams. |
| **7. Verification** | 5 Marks | Proving configuration resilience post-reboot and service state validation via automated test commands. |
| **TOTAL** | **100 Marks** | **Passing Score: 75 Marks | Distinction: 90+ Marks** |

---

# Part 4: Final Student Submission Structure

Students must submit their work via a single GitHub repository structured as follows:

```text
linux-system-administration/
│
├── module-01-user-management/
│   ├── task1_setup.sh
│   ├── task2_access.sh
│   ├── task3_offboarding.sh
│   ├── task4_automation.sh
│   └── README.md
├── module-02-file-management/
├── module-03-permissions/
├── module-04-process-management/
├── module-05-package-management/
├── module-06-storage/
├── module-07-networking/
├── module-08-services/
├── module-09-logs/
├── module-10-backups/
├── module-11-security/
├── module-12-environment/
├── module-13-cron/
├── module-14-performance/
├── module-15-kernel/
├── module-16-shell-scripting/
│
├── mini-project-01-server-setup/
├── mini-project-02-user-provisioning/
├── mini-project-03-monitoring/
├── mini-project-04-web-deployment/
├── mini-project-05-backup-recovery/
├── mini-project-06-security-hardening/
├── mini-project-07-incident-troubleshooting/
│   ├── incident-01-nginx.md
│   ├── incident-02-disk.md
│   └── ... (all 10 incidents)
└── mini-project-08-admin-toolkit/
    ├── main.sh
    ├── config/
    ├── modules/
    └── README.md
```


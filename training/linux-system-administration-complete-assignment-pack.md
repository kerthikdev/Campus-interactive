# 🐧 Linux System Administration – Complete Assignment Pack
## Total: 16 Modules | 48 Assignments | 4 Mini Projects

This is the student assignment document covering all 16 Linux topics. Each module contains three assignments with practical requirements.

**Student instruction:** Complete every task using an Ubuntu Linux terminal. Submit commands, execution output and explanations. Do not simply copy commands without understanding them.

---

### Module 1: User & Group Management
#### Assignment 1.1 – Company User Management
**Scenario:** You are a Linux administrator responsible for managing employee accounts.
**Tasks:**
1. Create users: `developer1`, `developer2`, `tester1`, `admin1`.
2. Create groups: `developers`, `testers`, `admins`.
3. Assign users to their respective groups.
4. Set passwords for all users.
5. Display all users and groups.
6. Verify group memberships.
7. Delete `tester1` and recreate the account.
8. Explain the difference between `useradd`, `usermod` and `userdel`.

#### Assignment 1.2 – User Security Management
**Tasks:**
1. Inspect `/etc/passwd`.
2. Inspect `/etc/shadow` using `sudo`.
3. Inspect `/etc/group`.
4. Configure password expiration for `developer1`.
5. Set password minimum and maximum age.
6. Lock `developer2` account.
7. Unlock `developer2` account.
8. Configure sudo access for `admin1`.
9. Verify sudo permissions.

#### Assignment 1.3 – Troubleshooting
**Scenario:** A developer reports that they cannot access a shared directory.
**Tasks:**
1. Identify the user's groups.
2. Check directory ownership.
3. Identify the permission issue.
4. Correct the group membership.
5. Correct the directory permissions.
6. Verify the developer can access the directory.

---

### Module 2: File & Directory Management
#### Assignment 2.1 – Project Directory Creation
**Scenario:** Create a directory structure for a software development company.
**Tasks:**
1. Create a directory named `company`.
2. Create `developers`, `testers`, `devops` and `shared` directories.
3. Create five files inside each directory.
4. Copy files between directories.
5. Move files to different locations.
6. Rename files.
7. Delete unnecessary files.
8. Display the complete directory structure.

#### Assignment 2.2 – Linux File System Exploration
**Tasks:**
1. Explore `/etc`, `/var`, `/home`, `/tmp`, `/usr`, `/opt` and `/root`.
2. Identify the purpose of each directory.
3. Find configuration files inside `/etc`.
4. Identify log files inside `/var/log`.
5. Explore `/proc` and `/sys`.
6. Find files larger than 10 MB.
7. Find files modified within the last 24 hours.

#### Assignment 2.3 – Links & File Attributes
**Tasks:**
1. Create a sample file.
2. Create a hard link.
3. Create a symbolic link.
4. Compare both links.
5. Delete the original file and observe what happens.
6. Use `lsattr` to inspect file attributes.
7. Apply the immutable attribute using `chattr`.
8. Try modifying and deleting the file.
9. Remove the immutable attribute.

---

### Module 3: File Permission Management
#### Assignment 3.1 – Permission Configuration
**Tasks:**
1. Create three users: `dev1`, `dev2`, `tester1`.
2. Create a shared directory.
3. Configure ownership using `chown`.
4. Configure groups using `chgrp`.
5. Apply permissions using `chmod`.
6. Test read, write and execute access.
7. Compare symbolic and numeric permissions.

#### Assignment 3.2 – Advanced Permissions
**Tasks:**
1. Create files with different default permissions.
2. Configure `umask`.
3. Apply ACL permissions using `setfacl`.
4. Inspect ACLs using `getfacl`.
5. Give one user read-only access.
6. Give another user read/write access.
7. Remove ACL permissions.
8. Verify the final access permissions.

#### Assignment 3.3 – Permission Troubleshooting
**Scenario:** A deployment script is failing with `Permission denied`.
**Tasks:**
1. Identify the script owner.
2. Check file permissions.
3. Check directory permissions.
4. Verify group membership.
5. Identify the incorrect permission.
6. Fix the problem.
7. Execute the script successfully.

---

### Module 4: Process Management
#### Assignment 4.1 – Process Monitoring
**Tasks:**
1. Display running processes using `ps`.
2. Monitor processes using `top`.
3. Install and use `htop`.
4. Find the process ID of a running application.
5. Identify the highest CPU-consuming process.
6. Identify the highest memory-consuming process.
7. Display processes belonging to a specific user.

#### Assignment 4.2 – Process Control
**Tasks:**
1. Start five background processes.
2. Display background jobs.
3. Move a job to the foreground.
4. Move a running job to the background.
5. Terminate a process using `kill`.
6. Terminate processes using `killall`.
7. Experiment with `SIGTERM` and `SIGKILL`.
8. Change process priority using `nice`.
9. Modify priority using `renice`.

#### Assignment 4.3 – Process Troubleshooting
**Scenario:** A Linux server is becoming slow because an application is consuming excessive CPU.
**Tasks:**
1. Identify the problematic process.
2. Find its PID.
3. Monitor CPU and memory consumption.
4. Check its process priority.
5. Change its priority.
6. Terminate the process safely if necessary.
7. Document the issue and resolution.

---

### Module 5: Package Management
#### Assignment 5.1 – APT Package Management
**Tasks:**
1. Update package repositories.
2. Install Nginx.
3. Install Git, Curl, Wget and Htop.
4. List installed packages.
5. Find package information.
6. Upgrade installed packages.
7. Remove a package.
8. Inspect package dependencies using `apt` and `dpkg`.

#### Assignment 5.2 – Multiple Package Managers
**Tasks:**
1. Research the differences between APT, DNF, YUM and RPM.
2. Install Python packages using `pip` in a virtual environment.
3. Install Node.js packages using `npm`.
4. Display installed Python packages.
5. Display installed Node.js packages.
6. Remove an installed package.

#### Assignment 5.3 – Package Troubleshooting
**Scenario:** An application installation fails because of dependency issues.
**Tasks:**
1. Inspect the package error.
2. Identify missing dependencies.
3. Check repository configuration.
4. Repair broken package dependencies where applicable.
5. Retry the installation.
6. Verify the application installation.

---

### Module 6: Disk & Storage Management (Use a disposable VM)
#### Assignment 6.1 – Disk Monitoring
**Tasks:**
1. Display available disks using `lsblk`.
2. Check filesystem usage using `df -h`.
3. Check directory usage using `du -sh`.
4. Identify the largest directories.
5. Check mounted filesystems.
6. Identify filesystem types.
7. Generate a disk usage report.

#### Assignment 6.2 – Partition & Filesystem Management
**Tasks:**
1. Attach a disposable virtual disk.
2. Inspect the disk using `fdisk -l`.
3. Create a partition.
4. Format the partition using `ext4`.
5. Create a mount directory.
6. Mount the partition.
7. Create files inside the mounted filesystem.
8. Unmount the filesystem.
9. Configure persistent mounting using `/etc/fstab` in the disposable VM.

#### Assignment 6.3 – Advanced Storage
**Tasks:**
1. Explain the difference between ext4 and XFS.
2. Create a physical volume using LVM.
3. Create a volume group.
4. Create a logical volume.
5. Format and mount the logical volume.
6. Extend the logical volume.
7. Explore RAID 0, RAID 1, RAID 5, RAID 6 and RAID 10.
8. Explain the differences between LVM and RAID.

---

### Module 7: Network Management
#### Assignment 7.1 – Network Inspection
**Tasks:**
1. Display IP addresses using `ip addr`.
2. Display network interfaces.
3. Display routing information.
4. Identify the default gateway.
5. Inspect DNS configuration.
6. Check connectivity using `ping`.
7. Trace network routes using `traceroute`.
8. Resolve domain names using `dig`.

#### Assignment 7.2 – Network Configuration
**Tasks:**
1. Identify the network configuration method used by Ubuntu.
2. Explore Netplan configuration.
3. Configure a static IP in a disposable VM or isolated lab.
4. Configure DNS servers.
5. Inspect the routing table.
6. Verify network connectivity.
7. Explain the difference between DHCP and static IP.

#### Assignment 7.3 – Firewall & Network Troubleshooting
**Tasks:**
1. Install UFW.
2. Allow SSH traffic.
3. Allow HTTP and HTTPS traffic.
4. Block a test port.
5. Inspect firewall rules.
6. Test connectivity.
7. Identify DNS resolution failures.
8. Troubleshoot an unreachable application server.

---

### Module 8: Service Management
#### Assignment 8.1 – Service Administration
**Tasks:**
1. Install Nginx.
2. Start Nginx using `systemctl`.
3. Stop Nginx.
4. Restart Nginx.
5. Reload Nginx.
6. Enable Nginx at boot.
7. Disable Nginx at boot.
8. List active services.
9. Inspect Nginx service status.

#### Assignment 8.2 – Custom Systemd Service
**Tasks:**
1. Create a Python application.
2. Create a systemd service file.
3. Configure the application to run as a service.
4. Start the service.
5. Enable the service at boot.
6. Inspect its status.
7. Stop and restart the service.
8. View service logs.

#### Assignment 8.3 – Service Troubleshooting
**Scenario:** An application service fails to start.
**Tasks:**
1. Inspect service status.
2. Inspect systemd logs.
3. Identify the configuration problem.
4. Fix the service file.
5. Reload systemd.
6. Restart the service.
7. Verify application availability.

---

### Module 9: Log Management
#### Assignment 9.1 – Linux Log Exploration
**Tasks:**
1. Explore `/var/log`.
2. Identify system logs.
3. Identify authentication logs.
4. Identify application logs.
5. Read logs using `cat`, `less` and `tail`.
6. Search logs using `grep`.
7. Monitor logs continuously using `tail -f`.

#### Assignment 9.2 – Journal Management
**Tasks:**
1. Display system journal entries.
2. Display logs for Nginx.
3. Filter logs by time.
4. Display recent boot logs.
5. Inspect kernel logs using `dmesg`.
6. Identify failed services.
7. Find authentication failures.

#### Assignment 9.3 – Log Troubleshooting
**Scenario:** An application is returning HTTP 500 errors.
**Tasks:**
1. Inspect application logs.
2. Inspect Nginx error logs.
3. Identify the timestamp of the error.
4. Find repeated errors.
5. Identify the root cause from the available evidence.
6. Fix the issue.
7. Configure log rotation.
8. Prepare an incident report.

---

### Module 10: Storage & Backup Management
#### Assignment 10.1 – Backup Creation
**Tasks:**
1. Create a sample project directory.
2. Create a compressed backup using `tar`.
3. Compress files using `gzip`.
4. Extract backup files.
5. Verify backup contents.
6. Create date-based backup filenames.
7. Maintain multiple backup versions.

#### Assignment 10.2 – Backup Automation
**Tasks:**
1. Write a Bash backup script.
2. Automate directory backups.
3. Implement incremental backup concepts.
4. Configure backup logging.
5. Add error handling.
6. Verify backup integrity.
7. Restore a deleted file.

#### Assignment 10.3 – Remote Backup
**Tasks:**
1. Configure SSH connectivity between two lab machines.
2. Copy files using `scp`.
3. Transfer directories using `rsync`.
4. Explore SFTP.
5. Configure a remote backup destination.
6. Test restoration from the remote server.

---

### Module 11: Security Management
#### Assignment 11.1 – SSH Security
**Tasks:**
1. Install and inspect SSH.
2. Generate an SSH key pair.
3. Configure public-key authentication.
4. Connect to a remote server.
5. Inspect SSH configuration.
6. Configure appropriate SSH access restrictions.
7. Verify that key-based login works.

#### Assignment 11.2 – Linux Firewall Security
**Tasks:**
1. Configure UFW.
2. Allow only required ports.
3. Inspect listening ports using `ss`.
4. Identify exposed services.
5. Configure firewall rules.
6. Verify allowed and blocked connectivity.
7. Document security rules.

#### Assignment 11.3 – Advanced Security
**Tasks:**
1. Install Fail2ban.
2. Inspect Fail2ban status.
3. Understand SSH brute-force protection.
4. Explore AppArmor profiles.
5. Understand SELinux concepts and security contexts.
6. Inspect authentication logs.
7. Prepare a Linux security audit report.

---

### Module 12: Environment & Variable Management
#### Assignment 12.1 – Environment Variables
**Tasks:**
1. Create five environment variables.
2. Export variables.
3. Display variables using `printenv`.
4. Inspect variables using `env`.
5. Access variables inside a Bash script.
6. Unset environment variables.
7. Explain the difference between local and exported variables.

#### Assignment 12.2 – Environment Configuration
**Tasks:**
1. Explore `.bashrc`.
2. Explore `.profile`.
3. Configure a custom PATH.
4. Create user-level environment variables.
5. Understand system-wide environment variables.
6. Configure application-specific environment variables.
7. Verify environment persistence across login sessions.

#### Assignment 12.3 – Environment Troubleshooting
**Scenario:** A deployment script cannot find the Python executable.
**Tasks:**
1. Inspect PATH.
2. Identify the Python installation path.
3. Correct PATH configuration.
4. Verify command availability.
5. Configure the environment correctly.
6. Test the deployment script.

---

### Module 13: Job & Task Management
#### Assignment 13.1 – Cron Scheduling
**Tasks:**
1. Display current cron jobs.
2. Create a cron job that runs every minute.
3. Create a job that runs every day.
4. Create a job that runs every Sunday.
5. Schedule a daily backup at 11 PM.
6. Remove an existing cron job.
7. Inspect cron execution logs.

#### Assignment 13.2 – At & Batch Scheduling
**Tasks:**
1. Schedule a one-time task using `at`.
2. List pending jobs.
3. Remove a scheduled job.
4. Explore batch scheduling.
5. Compare cron, at and batch.

#### Assignment 13.3 – Cron Troubleshooting
**Scenario:** A scheduled backup script works manually but not through cron.
**Tasks:**
1. Inspect the cron configuration.
2. Verify script permissions.
3. Inspect environment variables.
4. Configure absolute paths.
5. Check cron logs.
6. Fix the scheduling issue.
7. Verify successful execution.

---

### Module 14: Performance Management
#### Assignment 14.1 – CPU Monitoring
**Tasks:**
1. Check system uptime.
2. Inspect load average.
3. Monitor CPU usage using `top`.
4. Inspect CPU information.
5. Use `mpstat`.
6. Identify CPU-intensive processes.
7. Generate a CPU monitoring report.

#### Assignment 14.2 – Memory & Disk Performance
**Tasks:**
1. Inspect memory using `free -h`.
2. Monitor memory using `vmstat`.
3. Inspect swap usage.
4. Check disk usage.
5. Monitor disk I/O using `iostat`.
6. Understand disk utilization and I/O wait.
7. Identify performance bottlenecks.

#### Assignment 14.3 – Performance Troubleshooting
**Scenario:** A Linux application server is responding slowly.
**Tasks:**
1. Check CPU utilization.
2. Check memory utilization.
3. Check disk I/O.
4. Check network activity.
5. Identify the bottleneck.
6. Find the process responsible.
7. Apply a corrective action.
8. Compare system performance before and after the fix.

---

### Module 15: Kernel & Boot Management (Advanced – VM only)
#### Assignment 15.1 – Linux Boot Process
**Tasks:**
1. Explain BIOS and UEFI.
2. Explain the GRUB bootloader.
3. Understand kernel initialization.
4. Understand initramfs.
5. Explain systemd initialization.
6. Draw the complete Linux boot sequence.
7. Inspect installed kernel versions.

#### Assignment 15.2 – Kernel Module Management
**Tasks:**
1. Display the running kernel version.
2. List loaded kernel modules using `lsmod`.
3. Inspect a module using `modinfo`.
4. Explore `modprobe`.
5. Inspect kernel messages using `dmesg`.
6. Identify the modules loaded during boot.
7. Explain the difference between kernel modules and applications.

#### Assignment 15.3 – Boot Troubleshooting
**Scenario:** A Linux machine fails to boot after a kernel update.
**Tasks:**
1. Explain possible boot failure reasons.
2. Understand GRUB recovery options.
3. Inspect boot logs.
4. Identify the kernel version.
5. Explore recovery mode.
6. Explain how to recover from a failed kernel update.
7. Document the recovery procedure.

---

### Module 16: Shell & Script Management
#### Assignment 16.1 – Bash Fundamentals
**Tasks:**
1. Create your first Bash script.
2. Use variables.
3. Accept user input.
4. Use command-line arguments.
5. Implement if, else and elif.
6. Implement for and while loops.
7. Create and call Bash functions.
8. Execute scripts with correct permissions.

#### Assignment 16.2 – Linux Automation Scripts
**Build the following scripts:**
1. User creation script.
2. File and directory backup script.
3. Disk usage monitoring script.
4. CPU and memory monitoring script.
5. Service status checker.
6. Log cleanup script.
7. User account report generator.

#### Assignment 16.3 – Advanced Bash Scripting
**Tasks:**
1. Implement error handling.
2. Use exit codes.
3. Implement command validation.
4. Create reusable functions.
5. Implement logging.
6. Accept input files as arguments.
7. Generate reports.
8. Automate at least three Linux administration tasks.

---

### Final Practical Projects
After completing all 16 modules, complete these four integrated projects.

| Project | Objective |
| :--- | :--- |
| **1. Linux Server Setup** | Configure a complete application server |
| **2. Server Monitoring** | Automate CPU, memory, disk and service monitoring |
| **3. Backup & Recovery** | Build an automated backup and restore solution |
| **4. Production Troubleshooting** | Diagnose and fix simulated Linux server failures |

---

### Student Submission Requirements
Every assignment must contain:
- `README.md` – Assignment explanation.
- `commands.md` – Commands used.
- `output.txt` – Actual command output.
- `screenshots/` – Practical evidence.
- `troubleshooting.md` – Errors encountered and solutions.

**Submission rule:** Students must demonstrate the working result, not just provide written answers.

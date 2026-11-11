import json

pack = [
    {
        "moduleNum": 1,
        "moduleTitle": "Module 1: User & Group Management",
        "assignments": [
            {
                "id": "asgn_1_1",
                "code": "1.1",
                "title": "Assignment 1.1 – Company User Management",
                "scenario": "You are a Linux administrator responsible for managing employee accounts.",
                "difficulty": "easy",
                "tasks": [
                    "Create users: developer1, developer2, tester1, admin1.",
                    "Create groups: developers, testers, admins.",
                    "Assign users to their respective groups.",
                    "Set passwords for all users.",
                    "Display all users and groups.",
                    "Verify group memberships.",
                    "Delete tester1 and recreate the account.",
                    "Explain the difference between useradd, usermod and userdel."
                ]
            },
            {
                "id": "asgn_1_2",
                "code": "1.2",
                "title": "Assignment 1.2 – User Security Management",
                "scenario": "Audit system credentials and configure password aging rules.",
                "difficulty": "medium",
                "tasks": [
                    "Inspect /etc/passwd.",
                    "Inspect /etc/shadow using sudo.",
                    "Inspect /etc/group.",
                    "Configure password expiration for developer1.",
                    "Set password minimum and maximum age.",
                    "Lock developer2 account.",
                    "Unlock developer2 account.",
                    "Configure sudo access for admin1.",
                    "Verify sudo permissions."
                ]
            },
            {
                "id": "asgn_1_3",
                "code": "1.3",
                "title": "Assignment 1.3 – Troubleshooting",
                "scenario": "A developer reports that they cannot access a shared directory.",
                "difficulty": "medium",
                "tasks": [
                    "Identify the user's groups.",
                    "Check directory ownership.",
                    "Identify the permission issue.",
                    "Correct the group membership.",
                    "Correct the directory permissions.",
                    "Verify the developer can access the directory."
                ]
            }
        ]
    },
    {
        "moduleNum": 2,
        "moduleTitle": "Module 2: File & Directory Management",
        "assignments": [
            {
                "id": "asgn_2_1",
                "code": "2.1",
                "title": "Assignment 2.1 – Project Directory Creation",
                "scenario": "Create a directory structure for a software development company.",
                "difficulty": "easy",
                "tasks": [
                    "Create a directory named company.",
                    "Create developers, testers, devops and shared directories.",
                    "Create five files inside each directory.",
                    "Copy files between directories.",
                    "Move files to different locations.",
                    "Rename files.",
                    "Delete unnecessary files.",
                    "Display the complete directory structure."
                ]
            },
            {
                "id": "asgn_2_2",
                "code": "2.2",
                "title": "Assignment 2.2 – Linux File System Exploration",
                "scenario": "Investigate Linux directory hierarchy and identify critical files.",
                "difficulty": "medium",
                "tasks": [
                    "Explore /etc, /var, /home, /tmp, /usr, /opt and /root.",
                    "Identify the purpose of each directory.",
                    "Find configuration files inside /etc.",
                    "Identify log files inside /var/log.",
                    "Explore /proc and /sys.",
                    "Find files larger than 10 MB.",
                    "Find files modified within the last 24 hours."
                ]
            },
            {
                "id": "asgn_2_3",
                "code": "2.3",
                "title": "Assignment 2.3 – Links & File Attributes",
                "scenario": "Experiment with hard/soft links and immutable attributes.",
                "difficulty": "medium",
                "tasks": [
                    "Create a sample file.",
                    "Create a hard link.",
                    "Create a symbolic link.",
                    "Compare both links.",
                    "Delete the original file and observe what happens.",
                    "Use lsattr to inspect file attributes.",
                    "Apply the immutable attribute using chattr.",
                    "Try modifying and deleting the file.",
                    "Remove the immutable attribute."
                ]
            }
        ]
    },
    {
        "moduleNum": 3,
        "moduleTitle": "Module 3: File Permission Management",
        "assignments": [
            {
                "id": "asgn_3_1",
                "code": "3.1",
                "title": "Assignment 3.1 – Permission Configuration",
                "scenario": "Configure file access controls across development teams.",
                "difficulty": "easy",
                "tasks": [
                    "Create three users: dev1, dev2, tester1.",
                    "Create a shared directory.",
                    "Configure ownership using chown.",
                    "Configure groups using chgrp.",
                    "Apply permissions using chmod.",
                    "Test read, write and execute access.",
                    "Compare symbolic and numeric permissions."
                ]
            },
            {
                "id": "asgn_3_2",
                "code": "3.2",
                "title": "Assignment 3.2 – Advanced Permissions",
                "scenario": "Configure granular multi-user permissions with POSIX ACLs.",
                "difficulty": "hard",
                "tasks": [
                    "Create files with different default permissions.",
                    "Configure umask.",
                    "Apply ACL permissions using setfacl.",
                    "Inspect ACLs using getfacl.",
                    "Give one user read-only access.",
                    "Give another user read/write access.",
                    "Remove ACL permissions.",
                    "Verify the final access permissions."
                ]
            },
            {
                "id": "asgn_3_3",
                "code": "3.3",
                "title": "Assignment 3.3 – Permission Troubleshooting",
                "scenario": "A deployment script is failing with 'Permission denied'.",
                "difficulty": "medium",
                "tasks": [
                    "Identify the script owner.",
                    "Check file permissions.",
                    "Check directory permissions.",
                    "Verify group membership.",
                    "Identify the incorrect permission.",
                    "Fix the problem.",
                    "Execute the script successfully."
                ]
            }
        ]
    },
    {
        "moduleNum": 4,
        "moduleTitle": "Module 4: Process Management",
        "assignments": [
            {
                "id": "asgn_4_1",
                "code": "4.1",
                "title": "Assignment 4.1 – Process Monitoring",
                "scenario": "Monitor active system processes and isolate high-resource consumers.",
                "difficulty": "easy",
                "tasks": [
                    "Display running processes using ps.",
                    "Monitor processes using top.",
                    "Install and use htop.",
                    "Find the process ID of a running application.",
                    "Identify the highest CPU-consuming process.",
                    "Identify the highest memory-consuming process.",
                    "Display processes belonging to a specific user."
                ]
            },
            {
                "id": "asgn_4_2",
                "code": "4.2",
                "title": "Assignment 4.2 – Process Control",
                "scenario": "Manage job states, background workers, and signals.",
                "difficulty": "medium",
                "tasks": [
                    "Start five background processes.",
                    "Display background jobs.",
                    "Move a job to the foreground.",
                    "Move a running job to the background.",
                    "Terminate a process using kill.",
                    "Terminate processes using killall.",
                    "Experiment with SIGTERM and SIGKILL.",
                    "Change process priority using nice.",
                    "Modify priority using renice."
                ]
            },
            {
                "id": "asgn_4_3",
                "code": "4.3",
                "title": "Assignment 4.3 – Process Troubleshooting",
                "scenario": "A Linux server is becoming slow because an application is consuming excessive CPU.",
                "difficulty": "medium",
                "tasks": [
                    "Identify the problematic process.",
                    "Find its PID.",
                    "Monitor CPU and memory consumption.",
                    "Check its process priority.",
                    "Change its priority.",
                    "Terminate the process safely if necessary.",
                    "Document the issue and resolution."
                ]
            }
        ]
    },
    {
        "moduleNum": 5,
        "moduleTitle": "Module 5: Package Management",
        "assignments": [
            {
                "id": "asgn_5_1",
                "code": "5.1",
                "title": "Assignment 5.1 – APT Package Management",
                "scenario": "Administer production packages and repositories on Ubuntu.",
                "difficulty": "easy",
                "tasks": [
                    "Update package repositories.",
                    "Install Nginx.",
                    "Install Git, Curl, Wget and Htop.",
                    "List installed packages.",
                    "Find package information.",
                    "Upgrade installed packages.",
                    "Remove a package.",
                    "Inspect package dependencies using apt and dpkg."
                ]
            },
            {
                "id": "asgn_5_2",
                "code": "5.2",
                "title": "Assignment 5.2 – Multiple Package Managers",
                "scenario": "Compare Linux package managers and language toolchains.",
                "difficulty": "medium",
                "tasks": [
                    "Research the differences between APT, DNF, YUM and RPM.",
                    "Install Python packages using pip in a virtual environment.",
                    "Install Node.js packages using npm.",
                    "Display installed Python packages.",
                    "Display installed Node.js packages.",
                    "Remove an installed package."
                ]
            },
            {
                "id": "asgn_5_3",
                "code": "5.3",
                "title": "Assignment 5.3 – Package Troubleshooting",
                "scenario": "An application installation fails because of dependency issues.",
                "difficulty": "medium",
                "tasks": [
                    "Inspect the package error.",
                    "Identify missing dependencies.",
                    "Check repository configuration.",
                    "Repair broken package dependencies where applicable.",
                    "Retry the installation.",
                    "Verify the application installation."
                ]
            }
        ]
    },
    {
        "moduleNum": 6,
        "moduleTitle": "Module 6: Disk & Storage Management",
        "assignments": [
            {
                "id": "asgn_6_1",
                "code": "6.1",
                "title": "Assignment 6.1 – Disk Monitoring",
                "scenario": "Monitor block devices, filesystem saturation, and folder sizes.",
                "difficulty": "easy",
                "tasks": [
                    "Display available disks using lsblk.",
                    "Check filesystem usage using df -h.",
                    "Check directory usage using du -sh.",
                    "Identify the largest directories.",
                    "Check mounted filesystems.",
                    "Identify filesystem types.",
                    "Generate a disk usage report."
                ]
            },
            {
                "id": "asgn_6_2",
                "code": "6.2",
                "title": "Assignment 6.2 – Partition & Filesystem Management",
                "scenario": "Attach disposable disk, partition, format and mount persistently.",
                "difficulty": "hard",
                "tasks": [
                    "Attach a disposable virtual disk.",
                    "Inspect the disk using fdisk -l.",
                    "Create a partition.",
                    "Format the partition using ext4.",
                    "Create a mount directory.",
                    "Mount the partition.",
                    "Create files inside the mounted filesystem.",
                    "Unmount the filesystem.",
                    "Configure persistent mounting using /etc/fstab in the disposable VM."
                ]
            },
            {
                "id": "asgn_6_3",
                "code": "6.3",
                "title": "Assignment 6.3 – Advanced Storage (LVM & RAID)",
                "scenario": "Build an LVM storage pool and compare RAID architectures.",
                "difficulty": "hard",
                "tasks": [
                    "Explain the difference between ext4 and XFS.",
                    "Create a physical volume using LVM.",
                    "Create a volume group.",
                    "Create a logical volume.",
                    "Format and mount the logical volume.",
                    "Extend the logical volume.",
                    "Explore RAID 0, RAID 1, RAID 5, RAID 6 and RAID 10.",
                    "Explain the differences between LVM and RAID."
                ]
            }
        ]
    },
    {
        "moduleNum": 7,
        "moduleTitle": "Module 7: Network Management",
        "assignments": [
            {
                "id": "asgn_7_1",
                "code": "7.1",
                "title": "Assignment 7.1 – Network Inspection",
                "scenario": "Audit network interfaces, gateways, and DNS resolvers.",
                "difficulty": "easy",
                "tasks": [
                    "Display IP addresses using ip addr.",
                    "Display network interfaces.",
                    "Display routing information.",
                    "Identify the default gateway.",
                    "Inspect DNS configuration.",
                    "Check connectivity using ping.",
                    "Trace network routes using traceroute.",
                    "Resolve domain names using dig."
                ]
            },
            {
                "id": "asgn_7_2",
                "code": "7.2",
                "title": "Assignment 7.2 – Network Configuration",
                "scenario": "Explore Netplan and configure static vs dynamic addressing.",
                "difficulty": "medium",
                "tasks": [
                    "Identify the network configuration method used by Ubuntu.",
                    "Explore Netplan configuration.",
                    "Configure a static IP in a disposable VM or isolated lab.",
                    "Configure DNS servers.",
                    "Inspect the routing table.",
                    "Verify network connectivity.",
                    "Explain the difference between DHCP and static IP."
                ]
            },
            {
                "id": "asgn_7_3",
                "code": "7.3",
                "title": "Assignment 7.3 – Firewall & Network Troubleshooting",
                "scenario": "Lock down ports with UFW and diagnose connection drops.",
                "difficulty": "hard",
                "tasks": [
                    "Install UFW.",
                    "Allow SSH traffic.",
                    "Allow HTTP and HTTPS traffic.",
                    "Block a test port.",
                    "Inspect firewall rules.",
                    "Test connectivity.",
                    "Identify DNS resolution failures.",
                    "Troubleshoot an unreachable application server."
                ]
            }
        ]
    },
    {
        "moduleNum": 8,
        "moduleTitle": "Module 8: Service Management",
        "assignments": [
            {
                "id": "asgn_8_1",
                "code": "8.1",
                "title": "Assignment 8.1 – Service Administration",
                "scenario": "Administer web servers and systemd service states.",
                "difficulty": "easy",
                "tasks": [
                    "Install Nginx.",
                    "Start Nginx using systemctl.",
                    "Stop Nginx.",
                    "Restart Nginx.",
                    "Reload Nginx.",
                    "Enable Nginx at boot.",
                    "Disable Nginx at boot.",
                    "List active services.",
                    "Inspect Nginx service status."
                ]
            },
            {
                "id": "asgn_8_2",
                "code": "8.2",
                "title": "Assignment 8.2 – Custom Systemd Service",
                "scenario": "Wrap a custom Python background application into a systemd service unit.",
                "difficulty": "medium",
                "tasks": [
                    "Create a Python application.",
                    "Create a systemd service file.",
                    "Configure the application to run as a service.",
                    "Start the service.",
                    "Enable the service at boot.",
                    "Inspect its status.",
                    "Stop and restart the service.",
                    "View service logs."
                ]
            },
            {
                "id": "asgn_8_3",
                "code": "8.3",
                "title": "Assignment 8.3 – Service Troubleshooting",
                "scenario": "An application service fails to start during deployment.",
                "difficulty": "medium",
                "tasks": [
                    "Inspect service status.",
                    "Inspect systemd logs.",
                    "Identify the configuration problem.",
                    "Fix the service file.",
                    "Reload systemd.",
                    "Restart the service.",
                    "Verify application availability."
                ]
            }
        ]
    },
    {
        "moduleNum": 9,
        "moduleTitle": "Module 9: Log Management",
        "assignments": [
            {
                "id": "asgn_9_1",
                "code": "9.1",
                "title": "Assignment 9.1 – Linux Log Exploration",
                "scenario": "Navigate /var/log, stream live events, and filter text patterns.",
                "difficulty": "easy",
                "tasks": [
                    "Explore /var/log.",
                    "Identify system logs.",
                    "Identify authentication logs.",
                    "Identify application logs.",
                    "Read logs using cat, less and tail.",
                    "Search logs using grep.",
                    "Monitor logs continuously using tail -f."
                ]
            },
            {
                "id": "asgn_9_2",
                "code": "9.2",
                "title": "Assignment 9.2 – Journal Management",
                "scenario": "Query binary journald logs, filter by service and boot times.",
                "difficulty": "medium",
                "tasks": [
                    "Display system journal entries.",
                    "Display logs for Nginx.",
                    "Filter logs by time.",
                    "Display recent boot logs.",
                    "Inspect kernel logs using dmesg.",
                    "Identify failed services.",
                    "Find authentication failures."
                ]
            },
            {
                "id": "asgn_9_3",
                "code": "9.3",
                "title": "Assignment 9.3 – Log Troubleshooting",
                "scenario": "An application is returning HTTP 500 errors in production.",
                "difficulty": "hard",
                "tasks": [
                    "Inspect application logs.",
                    "Inspect Nginx error logs.",
                    "Identify the timestamp of the error.",
                    "Find repeated errors.",
                    "Identify the root cause from the available evidence.",
                    "Fix the issue.",
                    "Configure log rotation.",
                    "Prepare an incident report."
                ]
            }
        ]
    },
    {
        "moduleNum": 10,
        "moduleTitle": "Module 10: Storage & Backup Management",
        "assignments": [
            {
                "id": "asgn_10_1",
                "code": "10.1",
                "title": "Assignment 10.1 – Backup Creation",
                "scenario": "Create versioned archives with tar and gzip.",
                "difficulty": "easy",
                "tasks": [
                    "Create a sample project directory.",
                    "Create a compressed backup using tar.",
                    "Compress files using gzip.",
                    "Extract backup files.",
                    "Verify backup contents.",
                    "Create date-based backup filenames.",
                    "Maintain multiple backup versions."
                ]
            },
            {
                "id": "asgn_10_2",
                "code": "10.2",
                "title": "Assignment 10.2 – Backup Automation",
                "scenario": "Develop an automated Bash backup engine with verification and retention.",
                "difficulty": "medium",
                "tasks": [
                    "Write a Bash backup script.",
                    "Automate directory backups.",
                    "Implement incremental backup concepts.",
                    "Configure backup logging.",
                    "Add error handling.",
                    "Verify backup integrity.",
                    "Restore a deleted file."
                ]
            },
            {
                "id": "asgn_10_3",
                "code": "10.3",
                "title": "Assignment 10.3 – Remote Backup",
                "scenario": "Implement offsite remote replication using SSH, SCP and Rsync.",
                "difficulty": "hard",
                "tasks": [
                    "Configure SSH connectivity between two lab machines.",
                    "Copy files using scp.",
                    "Transfer directories using rsync.",
                    "Explore SFTP.",
                    "Configure a remote backup destination.",
                    "Test restoration from the remote server."
                ]
            }
        ]
    },
    {
        "moduleNum": 11,
        "moduleTitle": "Module 11: Security Management",
        "assignments": [
            {
                "id": "asgn_11_1",
                "code": "11.1",
                "title": "Assignment 11.1 – SSH Security",
                "scenario": "Harden OpenSSH daemon and configure Ed25519 public-key auth.",
                "difficulty": "medium",
                "tasks": [
                    "Install and inspect SSH.",
                    "Generate an SSH key pair.",
                    "Configure public-key authentication.",
                    "Connect to a remote server.",
                    "Inspect SSH configuration.",
                    "Configure appropriate SSH access restrictions.",
                    "Verify that key-based login works."
                ]
            },
            {
                "id": "asgn_11_2",
                "code": "11.2",
                "title": "Assignment 11.2 – Linux Firewall Security",
                "scenario": "Audit open sockets with ss and configure ingress security perimeter.",
                "difficulty": "medium",
                "tasks": [
                    "Configure UFW.",
                    "Allow only required ports.",
                    "Inspect listening ports using ss.",
                    "Identify exposed services.",
                    "Configure firewall rules.",
                    "Verify allowed and blocked connectivity.",
                    "Document security rules."
                ]
            },
            {
                "id": "asgn_11_3",
                "code": "11.3",
                "title": "Assignment 11.3 – Advanced Security (Fail2ban & MAC)",
                "scenario": "Mitigate brute force attacks with Fail2ban and explore AppArmor.",
                "difficulty": "hard",
                "tasks": [
                    "Install Fail2ban.",
                    "Inspect Fail2ban status.",
                    "Understand SSH brute-force protection.",
                    "Explore AppArmor profiles.",
                    "Understand SELinux concepts and security contexts.",
                    "Inspect authentication logs.",
                    "Prepare a Linux security audit report."
                ]
            }
        ]
    },
    {
        "moduleNum": 12,
        "moduleTitle": "Module 12: Environment & Variable Management",
        "assignments": [
            {
                "id": "asgn_12_1",
                "code": "12.1",
                "title": "Assignment 12.1 – Environment Variables",
                "scenario": "Manage local vs exported environment variables.",
                "difficulty": "easy",
                "tasks": [
                    "Create five environment variables.",
                    "Export variables.",
                    "Display variables using printenv.",
                    "Inspect variables using env.",
                    "Access variables inside a Bash script.",
                    "Unset environment variables.",
                    "Explain the difference between local and exported variables."
                ]
            },
            {
                "id": "asgn_12_2",
                "code": "12.2",
                "title": "Assignment 12.2 – Environment Configuration",
                "scenario": "Configure user shell profiles (.bashrc, .profile) and system PATH.",
                "difficulty": "medium",
                "tasks": [
                    "Explore .bashrc.",
                    "Explore .profile.",
                    "Configure a custom PATH.",
                    "Create user-level environment variables.",
                    "Understand system-wide environment variables.",
                    "Configure application-specific environment variables.",
                    "Verify environment persistence across login sessions."
                ]
            },
            {
                "id": "asgn_12_3",
                "code": "12.3",
                "title": "Assignment 12.3 – Environment Troubleshooting",
                "scenario": "A deployment script cannot find the Python executable.",
                "difficulty": "medium",
                "tasks": [
                    "Inspect PATH.",
                    "Identify the Python installation path.",
                    "Correct PATH configuration.",
                    "Verify command availability.",
                    "Configure the environment correctly.",
                    "Test the deployment script."
                ]
            }
        ]
    },
    {
        "moduleNum": 13,
        "moduleTitle": "Module 13: Job & Task Management",
        "assignments": [
            {
                "id": "asgn_13_1",
                "code": "13.1",
                "title": "Assignment 13.1 – Cron Scheduling",
                "scenario": "Automate recurring maintenance routines with crontab.",
                "difficulty": "easy",
                "tasks": [
                    "Display current cron jobs.",
                    "Create a cron job that runs every minute.",
                    "Create a job that runs every day.",
                    "Create a job that runs every Sunday.",
                    "Schedule a daily backup at 11 PM.",
                    "Remove an existing cron job.",
                    "Inspect cron execution logs."
                ]
            },
            {
                "id": "asgn_13_2",
                "code": "13.2",
                "title": "Assignment 13.2 – At & Batch Scheduling",
                "scenario": "Schedule one-off asynchronous execution with at and batch.",
                "difficulty": "medium",
                "tasks": [
                    "Schedule a one-time task using at.",
                    "List pending jobs.",
                    "Remove a scheduled job.",
                    "Explore batch scheduling.",
                    "Compare cron, at and batch."
                ]
            },
            {
                "id": "asgn_13_3",
                "code": "13.3",
                "title": "Assignment 13.3 – Cron Troubleshooting",
                "scenario": "A scheduled backup script works manually but not through cron.",
                "difficulty": "medium",
                "tasks": [
                    "Inspect the cron configuration.",
                    "Verify script permissions.",
                    "Inspect environment variables.",
                    "Configure absolute paths.",
                    "Check cron logs.",
                    "Fix the scheduling issue.",
                    "Verify successful execution."
                ]
            }
        ]
    },
    {
        "moduleNum": 14,
        "moduleTitle": "Module 14: Performance Management",
        "assignments": [
            {
                "id": "asgn_14_1",
                "code": "14.1",
                "title": "Assignment 14.1 – CPU Monitoring",
                "scenario": "Audit CPU utilization, load averages, and multi-core metrics.",
                "difficulty": "easy",
                "tasks": [
                    "Check system uptime.",
                    "Inspect load average.",
                    "Monitor CPU usage using top.",
                    "Inspect CPU information.",
                    "Use mpstat.",
                    "Identify CPU-intensive processes.",
                    "Generate a CPU monitoring report."
                ]
            },
            {
                "id": "asgn_14_2",
                "code": "14.2",
                "title": "Assignment 14.2 – Memory & Disk Performance",
                "scenario": "Detect memory starvation, swap thrashing, and disk I/O bottlenecks.",
                "difficulty": "medium",
                "tasks": [
                    "Inspect memory using free -h.",
                    "Monitor memory using vmstat.",
                    "Inspect swap usage.",
                    "Check disk usage.",
                    "Monitor disk I/O using iostat.",
                    "Understand disk utilization and I/O wait.",
                    "Identify performance bottlenecks."
                ]
            },
            {
                "id": "asgn_14_3",
                "code": "14.3",
                "title": "Assignment 14.3 – Performance Troubleshooting",
                "scenario": "A Linux application server is responding slowly.",
                "difficulty": "hard",
                "tasks": [
                    "Check CPU utilization.",
                    "Check memory utilization.",
                    "Check disk I/O.",
                    "Check network activity.",
                    "Identify the bottleneck.",
                    "Find the process responsible.",
                    "Apply a corrective action.",
                    "Compare system performance before and after the fix."
                ]
            }
        ]
    },
    {
        "moduleNum": 15,
        "moduleTitle": "Module 15: Kernel & Boot Management",
        "assignments": [
            {
                "id": "asgn_15_1",
                "code": "15.1",
                "title": "Assignment 15.1 – Linux Boot Process",
                "scenario": "Analyze the 5 stages of Linux boot and GRUB2 parameters.",
                "difficulty": "hard",
                "tasks": [
                    "Explain BIOS and UEFI.",
                    "Explain the GRUB bootloader.",
                    "Understand kernel initialization.",
                    "Understand initramfs.",
                    "Explain systemd initialization.",
                    "Draw the complete Linux boot sequence.",
                    "Inspect installed kernel versions."
                ]
            },
            {
                "id": "asgn_15_2",
                "code": "15.2",
                "title": "Assignment 15.2 – Kernel Module Management",
                "scenario": "Inspect loadable drivers, modprobe operations, and dmesg ring buffer.",
                "difficulty": "hard",
                "tasks": [
                    "Display the running kernel version.",
                    "List loaded kernel modules using lsmod.",
                    "Inspect a module using modinfo.",
                    "Explore modprobe.",
                    "Inspect kernel messages using dmesg.",
                    "Identify the modules loaded during boot.",
                    "Explain the difference between kernel modules and applications."
                ]
            },
            {
                "id": "asgn_15_3",
                "code": "15.3",
                "title": "Assignment 15.3 – Boot Troubleshooting",
                "scenario": "A Linux machine fails to boot after a kernel update.",
                "difficulty": "hard",
                "tasks": [
                    "Explain possible boot failure reasons.",
                    "Understand GRUB recovery options.",
                    "Inspect boot logs.",
                    "Identify the kernel version.",
                    "Explore recovery mode.",
                    "Explain how to recover from a failed kernel update.",
                    "Document the recovery procedure."
                ]
            }
        ]
    },
    {
        "moduleNum": 16,
        "moduleTitle": "Module 16: Shell & Script Management",
        "assignments": [
            {
                "id": "asgn_16_1",
                "code": "16.1",
                "title": "Assignment 16.1 – Bash Fundamentals",
                "scenario": "Write foundational Bash scripts with conditionals, loops and functions.",
                "difficulty": "medium",
                "tasks": [
                    "Create your first Bash script.",
                    "Use variables.",
                    "Accept user input.",
                    "Use command-line arguments.",
                    "Implement if, else and elif.",
                    "Implement for and while loops.",
                    "Create and call Bash functions.",
                    "Execute scripts with correct permissions."
                ]
            },
            {
                "id": "asgn_16_2",
                "code": "16.2",
                "title": "Assignment 16.2 – Linux Automation Scripts",
                "scenario": "Build 7 production automation scripts for systems administration.",
                "difficulty": "hard",
                "tasks": [
                    "User creation script.",
                    "File and directory backup script.",
                    "Disk usage monitoring script.",
                    "CPU and memory monitoring script.",
                    "Service status checker.",
                    "Log cleanup script.",
                    "User account report generator."
                ]
            },
            {
                "id": "asgn_16_3",
                "code": "16.3",
                "title": "Assignment 16.3 – Advanced Bash Scripting",
                "scenario": "Incorporate defensive standards: set -euo pipefail, traps, and logging.",
                "difficulty": "hard",
                "tasks": [
                    "Implement error handling.",
                    "Use exit codes.",
                    "Implement command validation.",
                    "Create reusable functions.",
                    "Implement logging.",
                    "Accept input files as arguments.",
                    "Generate reports.",
                    "Automate at least three Linux administration tasks."
                ]
            }
        ]
    }
]

mini_projects = [
    {
        "id": "proj_1",
        "title": "Project 1: Linux Server Setup",
        "objective": "Configure a complete application server from scratch",
        "difficulty": "hard",
        "scope": "Users & Sudoers, Nginx, Python virtual environment, UFW firewall, SSH hardening with Ed25519.",
        "deliverables": ["Server setup automation script", "System architecture diagram", "README.md verification guide"]
    },
    {
        "id": "proj_2",
        "title": "Project 2: Server Monitoring",
        "objective": "Automate CPU, memory, disk and service monitoring",
        "difficulty": "hard",
        "scope": "Cron-scheduled monitoring engine, threshold alerting, syslog logging, top resource triage.",
        "deliverables": ["health_check.sh script", "Sample execution log", "Alert threshold configuration"]
    },
    {
        "id": "proj_3",
        "title": "Project 3: Backup & Recovery",
        "objective": "Build an automated backup and restore solution",
        "difficulty": "hard",
        "scope": "Tarball compression, differential rsync to remote target, retention cleanup, disaster recovery test.",
        "deliverables": ["backup.sh script", "restore.sh test script", "Retention pruning verification log"]
    },
    {
        "id": "proj_4",
        "title": "Project 4: Production Troubleshooting",
        "objective": "Diagnose and fix simulated Linux server failures",
        "difficulty": "hard",
        "scope": "Root filesystem 100% full, systemd crash loops, SSH lockouts, broken permissions.",
        "deliverables": ["Incident postmortem report", "Root cause analysis (RCA)", "Fix commands & output.txt"]
    }
]

submission_reqs = [
    {"file": "README.md", "desc": "Assignment explanation & architectural context"},
    {"file": "commands.md", "desc": "Commands used with step-by-step breakdown"},
    {"file": "output.txt", "desc": "Actual terminal command outputs"},
    {"file": "screenshots/", "desc": "Practical evidence & verification captures"},
    {"file": "troubleshooting.md", "desc": "Errors encountered and corrective solutions"}
]

ts_content = f"""// Complete Linux System Administration Assignment Pack (16 Modules | 48 Assignments | 4 Mini Projects)

export interface LinuxAssignment {{
  id: string;
  code: string;
  title: string;
  scenario: string;
  difficulty: 'easy' | 'medium' | 'hard';
  tasks: string[];
}}

export interface LinuxModuleAssignments {{
  moduleNum: number;
  moduleTitle: string;
  assignments: LinuxAssignment[];
}}

export interface MiniProject {{
  id: string;
  title: string;
  objective: string;
  difficulty: 'easy' | 'medium' | 'hard';
  scope: string;
  deliverables: string[];
}}

export interface SubmissionRequirement {{
  file: string;
  desc: string;
}}

export const linuxAssignmentPack: LinuxModuleAssignments[] = {json.dumps(pack, indent=2)};

export const linuxMiniProjects: MiniProject[] = {json.dumps(mini_projects, indent=2)};

export const linuxSubmissionRequirements: SubmissionRequirement[] = {json.dumps(submission_reqs, indent=2)};
"""

with open('/Users/kerthik/Downloads/Playground/learnhub/src/data/linuxAssignmentsData.ts', 'w') as f:
    f.write(ts_content)

print("Generated src/data/linuxAssignmentsData.ts successfully!")

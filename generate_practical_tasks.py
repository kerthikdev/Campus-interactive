import json

tasks_workbook = [
    {
        "moduleNum": 1,
        "moduleTitle": "Module 1 – User & Group Management",
        "tasks": [
            {
                "id": "ptask_1_1",
                "taskNum": 1,
                "title": "Task 1: Company Employee Account Setup",
                "scenario": "Create a company user management environment.",
                "requirements": [
                    "Create 10 employee accounts.",
                    "Create groups: developers, testers, administrators and support.",
                    "Assign users to appropriate groups.",
                    "Configure home directories.",
                    "Set passwords.",
                    "Verify group memberships."
                ],
                "expectedOutput": "Properly populated /etc/passwd, /etc/group and verified home directories."
            },
            {
                "id": "ptask_1_2",
                "taskNum": 2,
                "title": "Task 2: Employee Access Control",
                "scenario": "Enforce least-privilege administrative access and password security policies.",
                "requirements": [
                    "Give sudo access to administrators only.",
                    "Prevent developers from executing administrative commands.",
                    "Configure password expiration.",
                    "Lock an employee account.",
                    "Unlock the employee account.",
                    "Configure account expiration."
                ],
                "expectedOutput": "Restricted /etc/sudoers.d/ configuration and verified account locking with usermod -L/-U."
            },
            {
                "id": "ptask_1_3",
                "taskNum": 3,
                "title": "Task 3: Employee Offboarding",
                "scenario": "An employee leaves the company.",
                "requirements": [
                    "Lock the employee account.",
                    "Identify files owned by the employee.",
                    "Transfer ownership of required project files.",
                    "Archive the employee's home directory.",
                    "Remove the account when authorized.",
                    "Verify that access has been revoked."
                ],
                "expectedOutput": "Offboarding runbook execution with archived tarball and audit trail."
            },
            {
                "id": "ptask_1_4",
                "taskNum": 4,
                "title": "Task 4: User Management Automation",
                "scenario": "Automate employee onboarding via CSV input file.",
                "requirements": [
                    "Reads usernames from a CSV file.",
                    "Creates users automatically.",
                    "Creates groups if they do not exist.",
                    "Assigns group membership.",
                    "Logs successful and failed operations.",
                    "Handles duplicate usernames."
                ],
                "expectedOutput": "Automated employee account provisioning script."
            }
        ]
    },
    {
        "moduleNum": 2,
        "moduleTitle": "Module 2 – File & Directory Management",
        "tasks": [
            {
                "id": "ptask_2_1",
                "taskNum": 1,
                "title": "Task 1: Build a Software Company Directory",
                "scenario": "Create structured corporate directory tree: /opt/company/{development/{frontend,backend},testing,operations,documentation,configuration,logs,backups}.",
                "requirements": [
                    "Create /opt/company directory hierarchy.",
                    "Create development (frontend & backend), testing, operations, documentation, configuration, logs, and backups directories.",
                    "Populate each directory with sample files."
                ],
                "expectedOutput": "Clean directory hierarchy inspected with tree /opt/company."
            },
            {
                "id": "ptask_2_2",
                "taskNum": 2,
                "title": "Task 2: File Organization Automation",
                "scenario": "Create a script that organizes files based on extension (.log -> logs, .txt -> documents, .sh -> scripts, .conf -> configurations, .zip -> archives).",
                "requirements": [
                    "Scan source directory for mixed files.",
                    "Sort .log files into logs directory.",
                    "Sort .txt files into documents directory.",
                    "Sort .sh files into scripts directory.",
                    "Sort .conf files into configurations directory.",
                    "Sort .zip files into archives directory.",
                    "Automatically create destination directories and move files."
                ],
                "expectedOutput": "Automated file organization shell utility."
            },
            {
                "id": "ptask_2_3",
                "taskNum": 3,
                "title": "Task 3: File Link Management",
                "scenario": "Test hard links and symbolic links across configurations.",
                "requirements": [
                    "Create hard links and symbolic links.",
                    "Compare inode numbers.",
                    "Delete original files and test link behavior.",
                    "Create links to application configuration files.",
                    "Identify broken symbolic links."
                ],
                "expectedOutput": "Verified link behavior analysis and find -xtype l scan."
            },
            {
                "id": "ptask_2_4",
                "taskNum": 4,
                "title": "Task 4: File Protection",
                "scenario": "Protect critical system assets using extended attributes.",
                "requirements": [
                    "Protect important configuration files using chattr.",
                    "Inspect attributes using lsattr.",
                    "Test modification and deletion.",
                    "Remove protection when necessary.",
                    "Document the use cases."
                ],
                "expectedOutput": "Automated file organization and protection system."
            }
        ]
    },
    {
        "moduleNum": 3,
        "moduleTitle": "Module 3 – File Permission Management",
        "tasks": [
            {
                "id": "ptask_3_1",
                "taskNum": 1,
                "title": "Task 1: Shared Project Directory",
                "scenario": "Create a shared directory for developers and testers.",
                "requirements": [
                    "Developers can read and write.",
                    "Testers can read only.",
                    "Administrators have full access.",
                    "Unauthorized users cannot access the directory."
                ],
                "expectedOutput": "Multi-group directory permissions with SGID and group enforcement."
            },
            {
                "id": "ptask_3_2",
                "taskNum": 2,
                "title": "Task 2: Permission Automation",
                "scenario": "Write a script that standardizes corporate file access controls.",
                "requirements": [
                    "Directory ownership.",
                    "Group ownership.",
                    "File permissions.",
                    "Directory permissions.",
                    "Default permissions."
                ],
                "expectedOutput": "Automated permission hardening script."
            },
            {
                "id": "ptask_3_3",
                "taskNum": 3,
                "title": "Task 3: ACL-Based Access Management",
                "scenario": "Apply granular POSIX ACLs across multiple project collaborators.",
                "requirements": [
                    "Create three users.",
                    "Apply individual ACL permissions.",
                    "Give one user read-only access.",
                    "Give another user read/write access.",
                    "Configure default ACLs.",
                    "Verify inherited permissions."
                ],
                "expectedOutput": "Verified getfacl outputs showing inherited default ACLs."
            },
            {
                "id": "ptask_3_4",
                "taskNum": 4,
                "title": "Task 4: Permission Troubleshooting",
                "scenario": "Simulate and resolve 4 production permission outages.",
                "requirements": [
                    "Simulate & fix: Application cannot read its configuration file.",
                    "Simulate & fix: Deployment script cannot execute.",
                    "Simulate & fix: User cannot write to a shared directory.",
                    "Simulate & fix: Newly created files have unexpected permissions."
                ],
                "expectedOutput": "Secure shared project directory with permission documentation."
            }
        ]
    },
    {
        "moduleNum": 4,
        "moduleTitle": "Module 4 – Process Management",
        "tasks": [
            {
                "id": "ptask_4_1",
                "taskNum": 1,
                "title": "Task 1: Process Investigation",
                "scenario": "Profile CPU and memory allocation across system daemons.",
                "requirements": [
                    "List running processes.",
                    "Identify CPU-intensive processes.",
                    "Identify memory-intensive processes.",
                    "Find process IDs.",
                    "Inspect parent-child process relationships.",
                    "Monitor processes using top and htop."
                ],
                "expectedOutput": "System process audit log with tree visualization."
            },
            {
                "id": "ptask_4_2",
                "taskNum": 2,
                "title": "Task 2: Background Process Management",
                "scenario": "Control jobs across background, foreground, suspension and signals.",
                "requirements": [
                    "Run five background processes.",
                    "Move processes between foreground and background.",
                    "Suspend a process.",
                    "Resume a process.",
                    "Terminate processes using different signals (SIGTERM vs SIGKILL)."
                ],
                "expectedOutput": "Job control log verifying signal response."
            },
            {
                "id": "ptask_4_3",
                "taskNum": 3,
                "title": "Task 3: Process Priority Management",
                "scenario": "Adjust dynamic CPU scheduling priority using nice and renice.",
                "requirements": [
                    "Start multiple test processes.",
                    "Configure priorities using nice.",
                    "Change priorities using renice.",
                    "Compare process scheduling behavior."
                ],
                "expectedOutput": "CPU time allocation comparison under varied niceness."
            },
            {
                "id": "ptask_4_4",
                "taskNum": 4,
                "title": "Task 4: Process Monitoring Script",
                "scenario": "Build process_monitor.sh watchdog.",
                "requirements": [
                    "Displays top five CPU-consuming processes.",
                    "Displays top five memory-consuming processes.",
                    "Displays process IDs.",
                    "Saves results with timestamps.",
                    "Generates a warning when a configured threshold is exceeded."
                ],
                "expectedOutput": "Linux process monitoring utility."
            }
        ]
    },
    {
        "moduleNum": 5,
        "moduleTitle": "Module 5 – Package Management",
        "tasks": [
            {
                "id": "ptask_5_1",
                "taskNum": 1,
                "title": "Task 1: Software Installation Environment",
                "scenario": "Provision core server toolchain via APT.",
                "requirements": [
                    "Install Nginx, Git, Python, Curl, Wget, Htop, Tree.",
                    "Verify package versions and installation status.",
                    "Check package ownership of binaries with dpkg -S."
                ],
                "expectedOutput": "Verified server software environment."
            },
            {
                "id": "ptask_5_2",
                "taskNum": 2,
                "title": "Task 2: Package Maintenance",
                "scenario": "Perform package upgrading, autoremove and dependency audits.",
                "requirements": [
                    "Update repositories.",
                    "Upgrade packages.",
                    "Remove unused packages.",
                    "Inspect dependencies.",
                    "Search for packages.",
                    "Inspect installed package information."
                ],
                "expectedOutput": "Cleaned package cache and dependency graph."
            },
            {
                "id": "ptask_5_3",
                "taskNum": 3,
                "title": "Task 3: Application Dependency Management",
                "scenario": "Isolate application packages using Python virtual environments and Node npm.",
                "requirements": [
                    "Create a virtual environment.",
                    "Install dependencies using pip.",
                    "Generate requirements.txt.",
                    "Reinstall dependencies from the file.",
                    "Repeat a similar exercise using Node.js and npm."
                ],
                "expectedOutput": "Isolated application dependency environments."
            },
            {
                "id": "ptask_5_4",
                "taskNum": 4,
                "title": "Task 4: Package Troubleshooting",
                "scenario": "Simulate and resolve missing packages, stale metadata and dependency conflicts.",
                "requirements": [
                    "Simulate: Missing package.",
                    "Simulate: Outdated repository metadata.",
                    "Simulate: Dependency conflict in a Python virtual environment.",
                    "Simulate: Application dependency missing.",
                    "Identify and resolve the problems."
                ],
                "expectedOutput": "Application installation and dependency management documentation."
            }
        ]
    },
    {
        "moduleNum": 6,
        "moduleTitle": "Module 6 – Disk & Storage Management",
        "tasks": [
            {
                "id": "ptask_6_1",
                "taskNum": 1,
                "title": "Task 1: Disk Usage Investigation",
                "scenario": "Inspect block devices, partitions and filesystem saturation.",
                "requirements": [
                    "Identify all available disks.",
                    "Inspect partitions.",
                    "Check filesystem usage.",
                    "Find large files.",
                    "Identify directories consuming the most storage.",
                    "Generate a storage report."
                ],
                "expectedOutput": "Comprehensive storage utilization audit."
            },
            {
                "id": "ptask_6_2",
                "taskNum": 2,
                "title": "Task 2: Partition Management",
                "scenario": "Partition and mount a disposable secondary drive persistently.",
                "requirements": [
                    "Using a disposable virtual disk: Create a partition.",
                    "Format it with ext4.",
                    "Mount it.",
                    "Create files.",
                    "Unmount it.",
                    "Configure persistent mounting via /etc/fstab with UUID.",
                    "Verify the mount after reboot."
                ],
                "expectedOutput": "Persistent filesystem mount verified across reboots."
            },
            {
                "id": "ptask_6_3",
                "taskNum": 3,
                "title": "Task 3: LVM Storage Configuration",
                "scenario": "Build an LVM storage pool with online logical volume expansion.",
                "requirements": [
                    "Create physical volumes.",
                    "Create a volume group.",
                    "Create logical volumes.",
                    "Format logical volumes.",
                    "Mount logical volumes.",
                    "Extend logical volumes.",
                    "Verify available space with lvextend and xfs_growfs."
                ],
                "expectedOutput": "Dynamically expandable LVM storage infrastructure."
            },
            {
                "id": "ptask_6_4",
                "taskNum": 4,
                "title": "Task 4: Storage Failure Simulation",
                "scenario": "Simulate and recover from 4 critical disk failure conditions.",
                "requirements": [
                    "Simulate 1: Disk usage reaching 95%.",
                    "Simulate 2: Filesystem not mounted.",
                    "Simulate 3: Incorrect /etc/fstab entry.",
                    "Simulate 4: Insufficient logical volume capacity.",
                    "Troubleshoot and recover each scenario."
                ],
                "expectedOutput": "Linux storage management environment with LVM."
            }
        ]
    },
    {
        "moduleNum": 7,
        "moduleTitle": "Module 7 – Network Management",
        "tasks": [
            {
                "id": "ptask_7_1",
                "taskNum": 1,
                "title": "Task 1: Network Investigation",
                "scenario": "Audit interfaces, IP assignments, routes, and DNS lookup.",
                "requirements": [
                    "Identify IP addresses.",
                    "Identify network interfaces.",
                    "Find the default gateway.",
                    "Inspect routing tables.",
                    "Inspect DNS configuration.",
                    "Test connectivity to external servers using ping and traceroute."
                ],
                "expectedOutput": "Network infrastructure mapping document."
            },
            {
                "id": "ptask_7_2",
                "taskNum": 2,
                "title": "Task 2: Network Configuration",
                "scenario": "Configure static IP addressing via Netplan in isolated lab.",
                "requirements": [
                    "Configure static IP in an isolated VM.",
                    "Configure DNS servers.",
                    "Inspect Netplan YAML syntax.",
                    "Verify network connectivity with netplan apply.",
                    "Test gateway communication."
                ],
                "expectedOutput": "Working static network configuration."
            },
            {
                "id": "ptask_7_3",
                "taskNum": 3,
                "title": "Task 3: Firewall Configuration",
                "scenario": "Lock down inbound connections with UFW.",
                "requirements": [
                    "Install UFW.",
                    "Allow SSH.",
                    "Allow HTTP.",
                    "Allow HTTPS.",
                    "Block a test port.",
                    "Verify firewall rules with ufw status verbose.",
                    "Test application connectivity."
                ],
                "expectedOutput": "Secured host firewall with validated port rules."
            },
            {
                "id": "ptask_7_4",
                "taskNum": 4,
                "title": "Task 4: Network Troubleshooting",
                "scenario": "Diagnose 5 common network outages.",
                "requirements": [
                    "Simulate 1: DNS resolution failure.",
                    "Simulate 2: Incorrect gateway configuration.",
                    "Simulate 3: Blocked application port.",
                    "Simulate 4: Network interface down.",
                    "Simulate 5: Application reachable locally but inaccessible remotely."
                ],
                "expectedOutput": "Network diagnostic and troubleshooting tool."
            }
        ]
    },
    {
        "moduleNum": 8,
        "moduleTitle": "Module 8 – Service Management",
        "tasks": [
            {
                "id": "ptask_8_1",
                "taskNum": 1,
                "title": "Task 1: Nginx Service Administration",
                "scenario": "Administer web server lifecycle states with systemctl.",
                "requirements": [
                    "Install Nginx.",
                    "Start and stop Nginx.",
                    "Restart and reload Nginx.",
                    "Enable service at boot.",
                    "Disable service at boot.",
                    "Inspect service status and journalctl output."
                ],
                "expectedOutput": "Verified systemd daemon state transitions."
            },
            {
                "id": "ptask_8_2",
                "taskNum": 2,
                "title": "Task 2: Deploy a Custom Service",
                "scenario": "Build and supervise a custom Python background application as a systemd unit.",
                "requirements": [
                    "Run the application as a dedicated non-root user.",
                    "Configure working directory.",
                    "Configure execution command.",
                    "Configure restart policy (Restart=always).",
                    "Configure service logging.",
                    "Enable service at boot."
                ],
                "expectedOutput": "Production-style custom Linux service."
            },
            {
                "id": "ptask_8_3",
                "taskNum": 3,
                "title": "Task 3: Service Dependency Management",
                "scenario": "Configure unit ordering, Wants/Requires and multi-user targets.",
                "requirements": [
                    "Inspect service dependencies.",
                    "Understand systemd targets.",
                    "Configure service startup ordering.",
                    "Inspect failed services.",
                    "Understand service restart policies."
                ],
                "expectedOutput": "Dependency graph and recovery policy verification."
            },
            {
                "id": "ptask_8_4",
                "taskNum": 4,
                "title": "Task 4: Service Failure Simulation",
                "scenario": "Simulate and debug 4 systemd failure conditions.",
                "requirements": [
                    "Break service using an incorrect execution path.",
                    "Remove execute permissions.",
                    "Configure an invalid port.",
                    "Introduce an application startup error.",
                    "Use systemd logs to troubleshoot."
                ],
                "expectedOutput": "Incident postmortem and resolution notes."
            }
        ]
    },
    {
        "moduleNum": 9,
        "moduleTitle": "Module 9 – Log Management",
        "tasks": [
            {
                "id": "ptask_9_1",
                "taskNum": 1,
                "title": "Task 1: Log Exploration",
                "scenario": "Investigate /var/log directories and real-time streams.",
                "requirements": [
                    "Explore /var/log/syslog or equivalent system logs.",
                    "Inspect authentication logs (/var/log/auth.log).",
                    "Inspect Nginx access logs.",
                    "Inspect Nginx error logs.",
                    "Inspect Kernel logs via dmesg."
                ],
                "expectedOutput": "Log location directory catalog."
            },
            {
                "id": "ptask_9_2",
                "taskNum": 2,
                "title": "Task 2: Log Analysis",
                "scenario": "Extract actionable failure metrics using command line wrangling tools.",
                "requirements": [
                    "Find failed login attempts.",
                    "Find HTTP 404 errors.",
                    "Find HTTP 500 errors.",
                    "Identify repeated errors.",
                    "Filter logs by time using journalctl --since.",
                    "Extract timestamps using awk."
                ],
                "expectedOutput": "Aggregated error intelligence report."
            },
            {
                "id": "ptask_9_3",
                "taskNum": 3,
                "title": "Task 3: Log Rotation",
                "scenario": "Configure logrotate policy with retention and compression.",
                "requirements": [
                    "Configure log rotation for a test application in /etc/logrotate.d/.",
                    "Set rotation frequency.",
                    "Configure retention.",
                    "Compress old logs.",
                    "Verify rotation using logrotate -d."
                ],
                "expectedOutput": "Audited logrotate policy configuration."
            },
            {
                "id": "ptask_9_4",
                "taskNum": 4,
                "title": "Task 4: Log Monitoring Script",
                "scenario": "Create a real-time log watchdog script.",
                "requirements": [
                    "Monitors application logs.",
                    "Detects ERROR and CRITICAL messages.",
                    "Counts errors.",
                    "Generates a report.",
                    "Stores monitoring results."
                ],
                "expectedOutput": "Linux application log monitoring system."
            }
        ]
    },
    {
        "moduleNum": 10,
        "moduleTitle": "Module 10 – Storage & Backup Management",
        "tasks": [
            {
                "id": "ptask_10_1",
                "taskNum": 1,
                "title": "Task 1: Manual Backup",
                "scenario": "Create and verify compressed archives with tar and gzip.",
                "requirements": [
                    "Create a project directory.",
                    "Generate compressed backups.",
                    "Restore files.",
                    "Verify backup contents with tar -tzvf.",
                    "Maintain backup versions."
                ],
                "expectedOutput": "Verified backup and restore procedure."
            },
            {
                "id": "ptask_10_2",
                "taskNum": 2,
                "title": "Task 2: Automated Backup",
                "scenario": "Write a production Bash backup engine.",
                "requirements": [
                    "Backs up selected directories.",
                    "Uses date-based filenames.",
                    "Compresses backups.",
                    "Records backup status in log.",
                    "Handles failures with exit traps.",
                    "Deletes old backups according to a retention policy."
                ],
                "expectedOutput": "Automated backup and recovery system."
            },
            {
                "id": "ptask_10_3",
                "taskNum": 3,
                "title": "Task 3: Remote Backup",
                "scenario": "Replicate data to remote host via SSH and Rsync.",
                "requirements": [
                    "Configure SSH keys between two lab machines.",
                    "Transfer files using SCP.",
                    "Synchronize directories using rsync -avzP.",
                    "Store backups remotely.",
                    "Restore files from the remote destination."
                ],
                "expectedOutput": "Offsite replication architecture."
            },
            {
                "id": "ptask_10_4",
                "taskNum": 4,
                "title": "Task 4: Recovery Simulation",
                "scenario": "Simulate accidental file loss and execute disaster recovery.",
                "requirements": [
                    "Simulate: Accidental file deletion.",
                    "Simulate: Application configuration corruption.",
                    "Simulate: Backup file missing.",
                    "Simulate: Remote server unavailable.",
                    "Recover the application files from available backups."
                ],
                "expectedOutput": "Disaster recovery runbook with verified recovery."
            }
        ]
    },
    {
        "moduleNum": 11,
        "moduleTitle": "Module 11 – Security Management",
        "tasks": [
            {
                "id": "ptask_11_1",
                "taskNum": 1,
                "title": "Task 1: SSH Server Hardening",
                "scenario": "Secure OpenSSH server configuration.",
                "requirements": [
                    "Configure SSH key authentication.",
                    "Inspect SSH configuration.",
                    "Restrict root login (PermitRootLogin no).",
                    "Restrict permitted users.",
                    "Verify access from a second terminal before disabling password authentication.",
                    "Keep a recovery session available."
                ],
                "expectedOutput": "Hardened sshd_config with Ed25519 authentication."
            },
            {
                "id": "ptask_11_2",
                "taskNum": 2,
                "title": "Task 2: Firewall Security",
                "scenario": "Audit open sockets and tighten firewall ingress rules.",
                "requirements": [
                    "Identify listening ports using ss -tulpn.",
                    "Identify unnecessary services.",
                    "Configure UFW.",
                    "Allow only required traffic.",
                    "Verify blocked and permitted connections."
                ],
                "expectedOutput": "Port audit report and verified firewall policy."
            },
            {
                "id": "ptask_11_3",
                "taskNum": 3,
                "title": "Task 3: Intrusion Protection",
                "scenario": "Deploy Fail2ban brute force prevention and inspect AppArmor.",
                "requirements": [
                    "Install Fail2ban.",
                    "Inspect jail configurations.",
                    "Enable SSH protection.",
                    "Examine authentication logs.",
                    "Understand AppArmor profiles.",
                    "Explore SELinux concepts."
                ],
                "expectedOutput": "Active Fail2ban jail blocking brute-force attempts."
            },
            {
                "id": "ptask_11_4",
                "taskNum": 4,
                "title": "Task 4: Security Audit Script",
                "scenario": "Develop security_audit.sh system baseline reporter.",
                "requirements": [
                    "Report users with sudo access.",
                    "Report active listening ports.",
                    "Report SSH configuration checks.",
                    "Report firewall status.",
                    "Report failed login attempts.",
                    "Report active services."
                ],
                "expectedOutput": "Linux server security audit report."
            }
        ]
    },
    {
        "moduleNum": 12,
        "moduleTitle": "Module 12 – Environment & Variable Management",
        "tasks": [
            {
                "id": "ptask_12_1",
                "taskNum": 1,
                "title": "Task 1: Environment Variable Setup",
                "scenario": "Create and export variables: APP_NAME='company-app', APP_ENV='development', APP_PORT='8080', LOG_LEVEL='INFO'.",
                "requirements": [
                    "Create five environment variables.",
                    "Export variables.",
                    "Display variables using printenv.",
                    "Inspect variables using env.",
                    "Access variables inside a Bash script.",
                    "Unset environment variables."
                ],
                "expectedOutput": "Verified exported variables inside subshell scripts."
            },
            {
                "id": "ptask_12_2",
                "taskNum": 2,
                "title": "Task 2: User-Level Environment Configuration",
                "scenario": "Configure user profile persistence across login sessions.",
                "requirements": [
                    "Configure .bashrc.",
                    "Configure .profile.",
                    "Add custom executable paths to PATH.",
                    "Create aliases.",
                    "Verify persistence after login."
                ],
                "expectedOutput": "Custom persistent user shell configuration."
            },
            {
                "id": "ptask_12_3",
                "taskNum": 3,
                "title": "Task 3: Application Configuration",
                "scenario": "Create multi-environment configs without storing secrets in code.",
                "requirements": [
                    "Create development and production environment configurations.",
                    "Configure different application ports.",
                    "Configure different log levels.",
                    "Configure separate environment variables.",
                    "Configure configuration validation."
                ],
                "expectedOutput": "Environment-based configuration framework."
            },
            {
                "id": "ptask_12_4",
                "taskNum": 4,
                "title": "Task 4: Environment Troubleshooting",
                "scenario": "Debug PATH resolution errors and systemd environment drops.",
                "requirements": [
                    "Fix: Missing PATH entries.",
                    "Fix: Commands not found.",
                    "Fix: Variables unavailable in scripts.",
                    "Fix: Environment differences between interactive shells and systemd services."
                ],
                "expectedOutput": "Application environment configuration system."
            }
        ]
    },
    {
        "moduleNum": 13,
        "moduleTitle": "Module 13 – Job & Task Management",
        "tasks": [
            {
                "id": "ptask_13_1",
                "taskNum": 1,
                "title": "Task 1: Cron Scheduling",
                "scenario": "Schedule recurring operational routines in crontab.",
                "requirements": [
                    "Schedule: Disk monitoring every 5 minutes.",
                    "Schedule: Backup every day at 11 PM.",
                    "Schedule: Log cleanup every Sunday.",
                    "Schedule: Application health check every 10 minutes."
                ],
                "expectedOutput": "Validated crontab -l schedule with logging."
            },
            {
                "id": "ptask_13_2",
                "taskNum": 2,
                "title": "Task 2: One-Time Scheduling",
                "scenario": "Schedule one-off executions using at and batch.",
                "requirements": [
                    "Schedule a task using at.",
                    "Inspect scheduled jobs with atq.",
                    "Cancel a scheduled job with atrm.",
                    "Explore batch scheduling.",
                    "Compare cron, at and batch."
                ],
                "expectedOutput": "Verified execution of queued at jobs."
            },
            {
                "id": "ptask_13_3",
                "taskNum": 3,
                "title": "Task 3: Automated Maintenance",
                "scenario": "Develop comprehensive automated maintenance routine.",
                "requirements": [
                    "Checks disk usage.",
                    "Checks service status.",
                    "Cleans eligible temporary files.",
                    "Generates a daily report.",
                    "Schedule it using cron."
                ],
                "expectedOutput": "Automated Linux maintenance scheduler."
            },
            {
                "id": "ptask_13_4",
                "taskNum": 4,
                "title": "Task 4: Cron Troubleshooting",
                "scenario": "Investigate why cron fails when script works interactively.",
                "requirements": [
                    "Investigate: Cron not executing.",
                    "Investigate: Incorrect script permissions.",
                    "Investigate: Missing environment variables (SHELL, PATH).",
                    "Investigate: Incorrect file paths.",
                    "Investigate: Duplicate scheduled jobs."
                ],
                "expectedOutput": "Troubleshooting report identifying cron environment pitfalls."
            }
        ]
    },
    {
        "moduleNum": 14,
        "moduleTitle": "Module 14 – Performance Management",
        "tasks": [
            {
                "id": "ptask_14_1",
                "taskNum": 1,
                "title": "Task 1: System Performance Investigation",
                "scenario": "Gather baseline performance metrics across all subsystems.",
                "requirements": [
                    "Collect CPU utilization.",
                    "Collect Memory utilization.",
                    "Collect Load average.",
                    "Collect Swap usage.",
                    "Collect Disk usage.",
                    "Collect Disk I/O.",
                    "Collect Network activity."
                ],
                "expectedOutput": "Baseline server performance matrix."
            },
            {
                "id": "ptask_14_2",
                "taskNum": 2,
                "title": "Task 2: CPU & Memory Stress Testing",
                "scenario": "Generate controlled pressure to observe saturation metrics.",
                "requirements": [
                    "Generate CPU load in a controlled environment.",
                    "Generate bounded memory pressure.",
                    "Observe resource usage.",
                    "Identify high-resource processes.",
                    "Recover system resources."
                ],
                "expectedOutput": "System saturation analysis under stress."
            },
            {
                "id": "ptask_14_3",
                "taskNum": 3,
                "title": "Task 3: Disk & Network Performance",
                "scenario": "Diagnose storage I/O wait and network saturation.",
                "requirements": [
                    "Monitor disk I/O using iostat -xz.",
                    "Inspect memory using vmstat 1 5.",
                    "Inspect network traffic using nload or iftop.",
                    "Identify resource bottlenecks.",
                    "Record performance metrics."
                ],
                "expectedOutput": "I/O wait and throughput diagnostic log."
            },
            {
                "id": "ptask_14_4",
                "taskNum": 4,
                "title": "Task 4: Performance Monitoring Script",
                "scenario": "Create a script that generates a comprehensive health report.",
                "requirements": [
                    "Report CPU Usage.",
                    "Report Memory Usage.",
                    "Report Disk Usage.",
                    "Report Load Average.",
                    "Report Swap Usage.",
                    "Report Network Status.",
                    "Report Top Processes."
                ],
                "expectedOutput": "Linux system performance monitoring tool."
            }
        ]
    },
    {
        "moduleNum": 15,
        "moduleTitle": "Module 15 – Kernel & Boot Management",
        "tasks": [
            {
                "id": "ptask_15_1",
                "taskNum": 1,
                "title": "Task 1: Linux Boot Investigation",
                "scenario": "Analyze the 5 stages of Linux boot and initramfs.",
                "requirements": [
                    "Explain BIOS/UEFI.",
                    "Inspect GRUB config.",
                    "Identify installed kernels.",
                    "Inspect boot logs.",
                    "Understand initramfs.",
                    "Understand systemd initialization."
                ],
                "expectedOutput": "Linux boot architecture diagram and log audit."
            },
            {
                "id": "ptask_15_2",
                "taskNum": 2,
                "title": "Task 2: Kernel Module Management",
                "scenario": "Manage loadable kernel modules and kernel dmesg ring buffer.",
                "requirements": [
                    "Display loaded modules with lsmod.",
                    "Inspect module information with modinfo.",
                    "Identify module dependencies.",
                    "Explore modprobe operations.",
                    "Inspect kernel messages with dmesg -T."
                ],
                "expectedOutput": "Kernel driver and module inventory."
            },
            {
                "id": "ptask_15_3",
                "taskNum": 3,
                "title": "Task 3: Boot Recovery Practice",
                "scenario": "Recover an unbootable machine via GRUB recovery in disposable VM.",
                "requirements": [
                    "Using a disposable VM: Enter recovery mode.",
                    "Inspect boot failures.",
                    "Identify the selected kernel.",
                    "Explore previous kernel boot options.",
                    "Understand recovery after failed updates."
                ],
                "expectedOutput": "Emergency recovery runbook for bootloader failures."
            },
            {
                "id": "ptask_15_4",
                "taskNum": 4,
                "title": "Task 4: Kernel Documentation",
                "scenario": "Document the complete boot sequence and troubleshooting procedure.",
                "requirements": [
                    "Create a document describing the complete boot sequence and troubleshooting procedure."
                ],
                "expectedOutput": "Linux kernel and boot troubleshooting report."
            }
        ]
    },
    {
        "moduleNum": 16,
        "moduleTitle": "Module 16 – Shell & Script Management",
        "tasks": [
            {
                "id": "ptask_16_1",
                "taskNum": 1,
                "title": "Task 1: Bash Programming",
                "scenario": "Build robust scripts using variables, loops, arrays and exit codes.",
                "requirements": [
                    "Build scripts using variables, conditions, loops, functions, arrays, command-line arguments, and exit codes."
                ],
                "expectedOutput": "Structured, reusable Bash utility functions."
            },
            {
                "id": "ptask_16_2",
                "taskNum": 2,
                "title": "Task 2: Linux Automation Scripts",
                "scenario": "Create 7 essential systems administration automation scripts.",
                "requirements": [
                    "1. User management script.",
                    "2. Backup automation script.",
                    "3. Disk monitoring script.",
                    "4. Process monitoring script.",
                    "5. Service health checker.",
                    "6. Log cleanup script.",
                    "7. System information report generator."
                ],
                "expectedOutput": "Suite of 7 production-grade administration scripts."
            },
            {
                "id": "ptask_16_3",
                "taskNum": 3,
                "title": "Task 3: Advanced Bash Automation",
                "scenario": "Implement defensive programming standards: set -euo pipefail and traps.",
                "requirements": [
                    "Input validation.",
                    "Error handling.",
                    "Logging.",
                    "Functions.",
                    "Configuration file.",
                    "Exit code handling.",
                    "Command availability checking."
                ],
                "expectedOutput": "Defensive Bash automation script template."
            },
            {
                "id": "ptask_16_4",
                "taskNum": 4,
                "title": "Task 4: Linux Administration Toolkit",
                "scenario": "Combine modular scripts into an interactive administration CLI toolkit.",
                "requirements": [
                    "Build linux-admin-tool/ structure (main.sh, modules/, config/, logs/).",
                    "Allow an administrator to select and execute different administration tasks.",
                    "Provide a clean interactive terminal menu."
                ],
                "expectedOutput": "A reusable Linux administration toolkit."
            }
        ]
    }
]

eight_mini_projects = [
    {
        "id": "mp_1",
        "number": 1,
        "title": "Mini Project 1: Company Linux Server Setup",
        "level": "Beginner",
        "scenario": "A startup has hired you as a Junior Linux Administrator. You have been provided with a fresh Ubuntu server.",
        "requirements": [
            "Create employee users and groups.",
            "Configure shared project directories.",
            "Configure permissions and ACLs.",
            "Install Nginx and Git.",
            "Deploy a sample website.",
            "Configure SSH.",
            "Enable firewall.",
            "Configure Nginx to start at boot.",
            "Configure logs.",
            "Create a server administration report."
        ],
        "finalDeliverable": "A fully configured Linux application server."
    },
    {
        "id": "mp_2",
        "number": 2,
        "title": "Mini Project 2: Automated User Provisioning System",
        "level": "Intermediate",
        "scenario": "A company hires 50 employees. Manually creating user accounts is taking too much time.",
        "requirements": [
            "Read employee details from CSV.",
            "Create users automatically.",
            "Create groups.",
            "Assign users to groups.",
            "Configure home directories.",
            "Configure permissions.",
            "Log successful and failed operations.",
            "Handle duplicate usernames.",
            "Generate a user creation report."
        ],
        "finalDeliverable": "Bash-based user provisioning system."
    },
    {
        "id": "mp_3",
        "number": 3,
        "title": "Mini Project 3: Linux Server Monitoring System",
        "level": "Intermediate",
        "scenario": "Your company wants to monitor Linux server health without purchasing a monitoring platform.",
        "requirements": [
            "Monitor CPU.",
            "Monitor memory.",
            "Monitor disk.",
            "Monitor network connectivity.",
            "Monitor running services.",
            "Configure warning thresholds.",
            "Save metrics in log files.",
            "Schedule checks using cron.",
            "Generate daily reports."
        ],
        "finalDeliverable": "Automated Bash monitoring system."
    },
    {
        "id": "mp_4",
        "number": 4,
        "title": "Mini Project 4: Web Application Deployment & Service Management",
        "level": "Intermediate",
        "scenario": "Your development team has created a Python application and wants it deployed on an Ubuntu server.",
        "requirements": [
            "Create a dedicated application user.",
            "Install Python and dependencies.",
            "Deploy the application.",
            "Configure environment variables.",
            "Create a systemd service.",
            "Configure Nginx as a reverse proxy.",
            "Configure firewall rules.",
            "Configure application logging.",
            "Enable service startup at boot.",
            "Test application recovery after service failure."
        ],
        "finalDeliverable": "A running Python web application managed through systemd and Nginx."
    },
    {
        "id": "mp_5",
        "number": 5,
        "title": "Mini Project 5: Automated Backup & Disaster Recovery System",
        "level": "Intermediate – Advanced",
        "scenario": "A company accidentally deleted important application files and needs to recover them.",
        "requirements": [
            "Configure backup directories.",
            "Implement full backups.",
            "Implement incremental backup strategy.",
            "Compress backup files.",
            "Automate backups with cron.",
            "Configure remote backup using rsync and SSH.",
            "Maintain backup retention.",
            "Implement restore functionality.",
            "Verify backup integrity.",
            "Simulate file deletion and recover data."
        ],
        "finalDeliverable": "Automated backup and disaster recovery solution."
    },
    {
        "id": "mp_6",
        "number": 6,
        "title": "Mini Project 6: Linux Security Hardening",
        "level": "Advanced",
        "scenario": "You have been asked to secure an Ubuntu production server before deployment.",
        "requirements": [
            "Secure user accounts.",
            "Restrict sudo permissions.",
            "Configure SSH key authentication.",
            "Harden SSH settings.",
            "Configure firewall.",
            "Install Fail2ban.",
            "Inspect listening ports.",
            "Explore AppArmor.",
            "Monitor authentication logs.",
            "Create a security audit report."
        ],
        "finalDeliverable": "Hardened Linux server with documented security controls."
    },
    {
        "id": "mp_7",
        "number": 7,
        "title": "Mini Project 7: Production Incident Troubleshooting Lab",
        "level": "Advanced",
        "scenario": "Your company's production application is down. The manager asks you to restore the service as soon as possible.",
        "requirements": [
            "Identify the incident.",
            "Collect evidence.",
            "Find the root cause.",
            "Implement a solution.",
            "Verify system recovery.",
            "Write a post-incident report."
        ],
        "incidents": [
            {"id": 1, "problem": "Nginx service stopped", "symptom": "Webserver not listening on port 80"},
            {"id": 2, "problem": "Disk usage reaches 95%", "symptom": "No space left on device errors"},
            {"id": 3, "problem": "Application permission denied", "symptom": "Web app cannot write to runtime log directory"},
            {"id": 4, "problem": "DNS resolution failure", "symptom": "Resolving remote APIs and repositories fails"},
            {"id": 5, "problem": "SSH connectivity issue", "symptom": "Connection refused / port misconfiguration"},
            {"id": 6, "problem": "Incorrect systemd service configuration", "symptom": "Process crashes in loop with exit code 203/EXEC"},
            {"id": 7, "problem": "Application log errors", "symptom": "HTTP 500 internal server errors in Nginx logs"},
            {"id": 8, "problem": "Cron backup not executing", "symptom": "Scheduled job fails due to relative path & missing environment"},
            {"id": 9, "problem": "High CPU utilization", "symptom": "Rogue process consuming 100% of available CPU cores"},
            {"id": 10, "problem": "Filesystem not mounted", "symptom": "Data partition unmounted after host reboot"}
        ],
        "finalDeliverable": "Ten completed incident reports."
    },
    {
        "id": "mp_8",
        "number": 8,
        "title": "Mini Project 8: Linux Administration Automation Toolkit",
        "level": "Advanced – Final Project",
        "scenario": "Your company manages 20 Linux servers. You need to create a toolkit to automate common administration activities.",
        "requirements": [
            "Modular Bash scripts.",
            "Functions.",
            "Input validation.",
            "Logging.",
            "Error handling.",
            "Configuration files.",
            "Proper permissions.",
            "Documentation.",
            "GitHub repository."
        ],
        "cliInterface": """===================================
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

Enter your choice:""",
        "finalDeliverable": "A reusable Linux administration toolkit."
    }
]

evaluation_rubric = [
    {"criteria": "Understanding the requirement", "marks": 10},
    {"criteria": "Implementation", "marks": 25},
    {"criteria": "Correct command usage", "marks": 15},
    {"criteria": "Troubleshooting", "marks": 20},
    {"criteria": "Automation", "marks": 15},
    {"criteria": "Documentation", "marks": 10},
    {"criteria": "Verification", "marks": 5}
]

submission_tree = """linux-system-administration/
│
├── module-01-user-management/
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
└── mini-project-08-admin-toolkit/"""

ts_code = f"""// 🐧 Linux System Administration – Practical Tasks & Mini Projects
// Complete practical workbook | 16 Modules | 64 Tasks | 8 Mini Projects

export interface PracticalTask {{
  id: string;
  taskNum: number;
  title: string;
  scenario: string;
  requirements: string[];
  expectedOutput: string;
}}

export interface ModulePracticalTasks {{
  moduleNum: number;
  moduleTitle: string;
  tasks: PracticalTask[];
}}

export interface MiniProjectTask {{
  id: string;
  number: number;
  title: string;
  level: string;
  scenario: string;
  requirements: string[];
  finalDeliverable: string;
  incidents?: {{ id: number; problem: string; symptom: string }}[];
  cliInterface?: string;
}}

export interface RubricItem {{
  criteria: string;
  marks: number;
}}

export const linuxPracticalWorkbook: ModulePracticalTasks[] = {json.dumps(tasks_workbook, indent=2)};

export const linuxEightMiniProjects: MiniProjectTask[] = {json.dumps(eight_mini_projects, indent=2)};

export const practicalEvaluationRubric: RubricItem[] = {json.dumps(evaluation_rubric, indent=2)};

export const finalSubmissionTree: string = `{submission_tree}`;
"""

with open('/Users/kerthik/Downloads/Playground/learnhub/src/data/linuxPracticalTasksData.ts', 'w') as f:
    f.write(ts_code)

print("Created src/data/linuxPracticalTasksData.ts successfully!")

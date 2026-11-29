# Theory diagrams for Linux sections 11–20

407 displayed routes from the running course configuration, including guide and masterclass pages.

| Section | Routes | Planning scope |
| --- | ---: | --- |
| 11. File System Management | 49 | Filesystem objects, paths and mount relationships |
| 12. LVM Management | 26 | Storage layers, allocation and extents |
| 13. Networking | 109 | Interfaces, addresses and socket or packet paths |
| 14. SSH and Remote Access | 54 | Client, server, identities and session flow |
| 15. Shell Scripting | 36 | Inputs, shell control flow and results |
| 16. Job Scheduling | 25 | Timer or schedule, trigger and job |
| 17. Log Management | 25 | Log source, destination, queries and retention |
| 18. System Monitoring | 28 | Measurement, interpretation and alerting |
| 19. Security Management | 29 | Identity, policy and access decision |
| 20. Firewall Management | 26 | Traffic, rule evaluation and decision |

## File System Management

| Route | Diagram subject to review | Status |
| --- | --- | --- |
| `filesystems/guide/m06/p1/s1` | Disk vs partition vs filesystem vs mount point | Frame selection pending |
| `filesystems/guide/m06/p1/s2` | Linux device naming | Frame selection pending |
| `filesystems/guide/m06/p6/s1` | ext4 | Frame selection pending |
| `filesystems/guide/m06/p6/s2` | XFS | Frame selection pending |
| `filesystems/guide/m06/p6/s3` | ext4 vs XFS | Frame selection pending |
| `filesystems/guide/m06/p6/s4` | Create an ext4 filesystem | Frame selection pending |
| `filesystems/guide/m06/p6/s5` | Create an XFS filesystem | Frame selection pending |
| `filesystems/guide/m06/p6/s6` | Filesystem metadata | Frame selection pending |
| `filesystems/guide/m06/p6/s7` | What is journaling? | Frame selection pending |
| `filesystems/guide/m06/p7/s1` | Create a mount point | Frame selection pending |
| `filesystems/guide/m06/p7/s2` | Mount a filesystem | Frame selection pending |
| `filesystems/guide/m06/p7/s3` | Unmount | Frame selection pending |
| `filesystems/guide/m06/p7/s4` | Temporary vs persistent mounting | Frame selection pending |
| `filesystems/guide/m06/p8/s1` | Understand the six fields | Frame selection pending |
| `filesystems/guide/m06/p8/s2` | Safe configuration procedure | Frame selection pending |
| `filesystems/guide/m06/p8/s3` | Important mount options | Frame selection pending |
| `filesystems/guide/m06/p13/s1` | df | Frame selection pending |
| `filesystems/guide/m06/p13/s2` | du | Frame selection pending |
| `filesystems/guide/m06/p13/s3` | lsblk | Frame selection pending |
| `filesystems/guide/m06/p13/s4` | df vs du mismatch | Frame selection pending |
| `filesystems/guide/m06/p16/s1` | Scenario 1 — No space left on device | Frame selection pending |
| `filesystems/guide/m06/p16/s2` | Scenario 2 — Filesystem becomes read-only | Frame selection pending |
| `filesystems/guide/m06/p16/s3` | Scenario 3 — Disk exists but application cannot access data | Frame selection pending |
| `filesystems/guide/m06/p16/s4` | Scenario 4 — High disk latency | Frame selection pending |
| `filesystems/guide/m06/p16/s5` | Scenario 5 — EBS volume expanded but filesystem remains small | Frame selection pending |
| `filesystems/guide/m06/p16/s6` | Scenario 6 — Filesystem corruption | Frame selection pending |
| `filesystems/guide/m06/p17/s1` | Lab 1 · Disk discovery | Frame selection pending |
| `filesystems/guide/m06/p17/s2` | Lab 2 · Partition management | Frame selection pending |
| `filesystems/guide/m06/p17/s3` | Lab 3 · Filesystems and mounts | Frame selection pending |
| `filesystems/guide/m06/p17/s4` | Lab 4 · LVM | Frame selection pending |
| `filesystems/guide/m06/p17/s5` | Lab 5 · RAID | Frame selection pending |
| `filesystems/guide/m06/p17/s6` | Lab 6 · Monitoring | Frame selection pending |
| `filesystems/guide/m06/p17/s7` | Lab 7 · AWS EBS | Frame selection pending |
| `filesystems/guide/m06/p17/s8` | Lab 8 · Incident response | Frame selection pending |
| `filesystems/overview` | File System Management overview | Frame selection pending |
| `filesystems/the-tree` | The / tree | Frame selection pending |
| `filesystems/system-directories` | System directories | Frame selection pending |
| `filesystems/config-data` | Config & data | Frame selection pending |
| `filesystems/virtual-runtime` | Virtual & runtime | Frame selection pending |
| `filesystems/tmpfs-special-filesystems` | tmpfs & special filesystems | Frame selection pending |
| `filesystems/ext4-vs-xfs-inodes` | ext4 vs XFS & inodes | Frame selection pending |
| `filesystems/mkfs` | mkfs | Frame selection pending |
| `filesystems/df` | df | Frame selection pending |
| `filesystems/du` | du | Frame selection pending |
| `filesystems/mount-fstab` | mount & fstab | Frame selection pending |
| `filesystems/umount` | umount | Frame selection pending |
| `filesystems/fsck` | fsck | Frame selection pending |
| `filesystems/resize-resize2fs-xfs-growfs` | Resize: resize2fs & xfs_growfs | Frame selection pending |
| `filesystems/recap` | Recap | Frame selection pending |

## LVM Management

| Route | Diagram subject to review | Status |
| --- | --- | --- |
| `lvm/guide/m06/p9/s1` | Pool storage before allocating it | Authored SVG, browser checked |
| `lvm/guide/m06/p9/s2` | Storage layers under /app | Authored SVG, browser checked |
| `lvm/guide/m06/p9/s3` | Recognize the three LVM layers | Authored SVG, browser checked |
| `lvm/guide/m06/p9/s4` | Inspect each LVM layer | Authored SVG, browser checked |
| `lvm/guide/m06/p9/s5` | Build a volume on a lab disk | Authored SVG, browser checked |
| `lvm/guide/m06/p9/s6` | Grow the volume and filesystem | Authored SVG, browser checked |
| `lvm/guide/m06/p9/s7` | Add a second device to vgdata | Authored SVG, browser checked |
| `lvm/guide/m06/p9/s8` | Check filesystem limits before shrinking | Authored SVG, browser checked |
| `lvm/guide/m06/p10/s1` | Create a classic snapshot | Authored SVG, browser checked |
| `lvm/guide/m06/p10/s2` | Watch snapshot capacity | Authored SVG, browser checked |
| `lvm/guide/m06/p17/s1` | Identify the disposable device | Authored SVG, browser checked |
| `lvm/guide/m06/p17/s2` | Verify a lab partition | Authored SVG, browser checked |
| `lvm/guide/m06/p17/s3` | Connect a filesystem to a directory | Authored SVG, browser checked |
| `lvm/guide/m06/p17/s4` | Trace lab LVM capacity | Authored SVG, browser checked |
| `lvm/guide/m06/p17/s5` | Inspect lab RAID membership | Authored SVG, browser checked |
| `lvm/guide/m06/p17/s6` | Check storage usage and health | Authored SVG, browser checked |
| `lvm/guide/m06/p17/s7` | Trace cloud storage growth | Authored SVG, browser checked |
| `lvm/guide/m06/p17/s8` | Verify before changing storage | Authored SVG, browser checked |
| `lvm/guide/m06/p19/s1` | Choose a storage inspection tool | Authored SVG, browser checked |
| `lvm/overview` | Separate physical disks from allocation | Authored SVG, browser checked |
| `lvm/physical-volumes` | Prepare the disposable disk | Authored SVG, browser checked |
| `lvm/volume-groups` | Join physical volumes to a pool | Authored SVG, browser checked |
| `lvm/logical-volumes` | Allocate lvapp from the pool | Authored SVG, browser checked |
| `lvm/extending-volumes` | Grow the LV and supported filesystem | Authored SVG, browser checked |
| `lvm/snapshots` | Preserve the old block on a write | Authored SVG, browser checked |
| `lvm/recap` | Review the storage stack | Authored SVG, browser checked |

## Networking

| Route | Diagram subject to review | Status |
| --- | --- | --- |
| `networking/guide/m07/overview/s1` | Networking overview | Frame selection pending |
| `networking/guide/m07/p1/s1` | The TCP/IP networking model | Frame selection pending |
| `networking/guide/m07/p1/s2` | How a request reaches a server | Frame selection pending |
| `networking/guide/m07/p1/s3` | IP addresses | Frame selection pending |
| `networking/guide/m07/p1/s4` | Public vs private IPv4 addresses | Frame selection pending |
| `networking/guide/m07/p1/s5` | CIDR and subnet masks | Frame selection pending |
| `networking/guide/m07/p1/s6` | Subnet example: /24 | Frame selection pending |
| `networking/guide/m07/p2/s1` | Inspect interfaces | Frame selection pending |
| `networking/guide/m07/p2/s2` | Understand ip addr output | Frame selection pending |
| `networking/guide/m07/p2/s3` | Loopback interface | Frame selection pending |
| `networking/guide/m07/p3/s1` | DHCP fundamentals | Frame selection pending |
| `networking/guide/m07/p3/s2` | Temporary IP configuration using ip | Frame selection pending |
| `networking/guide/m07/p4/s1` | Command comparison | Frame selection pending |
| `networking/guide/m07/p4/s2` | Install legacy tools if needed | Frame selection pending |
| `networking/guide/m07/p4/s3` | Important ip subcommands | Frame selection pending |
| `networking/guide/m07/p5/s1` | Netplan architecture | Frame selection pending |
| `networking/guide/m07/p5/s2` | Inspect Netplan configuration | Frame selection pending |
| `networking/guide/m07/p5/s3` | DHCP example | Frame selection pending |
| `networking/guide/m07/p5/s4` | Static IPv4 example | Frame selection pending |
| `networking/guide/m07/p5/s5` | Validate and apply | Frame selection pending |
| `networking/guide/m07/p6/s1` | Check NetworkManager | Frame selection pending |
| `networking/guide/m07/p6/s2` | Understand devices vs connections | Frame selection pending |
| `networking/guide/m07/p6/s3` | Inspect a connection | Frame selection pending |
| `networking/guide/m07/p6/s4` | Configure DHCP | Frame selection pending |
| `networking/guide/m07/p6/s5` | Configure static IPv4 | Frame selection pending |
| `networking/guide/m07/p6/s6` | Netplan vs NetworkManager | Frame selection pending |
| `networking/guide/m07/p7/s1` | DNS resolution process | Frame selection pending |
| `networking/guide/m07/p7/s2` | Inspect /etc/resolv.conf | Frame selection pending |
| `networking/guide/m07/p7/s3` | Inspect DNS configuration | Frame selection pending |
| `networking/guide/m07/p7/s4` | DNS record types | Frame selection pending |
| `networking/guide/m07/p7/s5` | dig | Frame selection pending |
| `networking/guide/m07/p7/s6` | nslookup and host | Frame selection pending |
| `networking/guide/m07/p7/s7` | getent vs dig | Frame selection pending |
| `networking/guide/m07/p7/s8` | /etc/hosts | Frame selection pending |
| `networking/guide/m07/p8/s1` | Inspect routes | Frame selection pending |
| `networking/guide/m07/p8/s2` | Longest-prefix match | Frame selection pending |
| `networking/guide/m07/p8/s3` | Find the route to a destination | Frame selection pending |
| `networking/guide/m07/p8/s4` | Add a temporary route | Frame selection pending |
| `networking/guide/m07/p8/s5` | Default gateway | Frame selection pending |
| `networking/guide/m07/p8/s6` | Advanced routing: policy routing | Frame selection pending |
| `networking/guide/m07/p9/s1` | TCP vs UDP | Frame selection pending |
| `networking/guide/m07/p9/s2` | Inspect listening ports with ss | Frame selection pending |
| `networking/guide/m07/p9/s3` | Binding to loopback vs all interfaces | Frame selection pending |
| `networking/guide/m07/p9/s4` | Check a TCP connection | Frame selection pending |
| `networking/guide/m07/p10/s1` | Firewall architecture | Frame selection pending |
| `networking/guide/m07/p10/s2` | Stateful firewalls | Frame selection pending |
| `networking/guide/m07/p10/s3` | Firewall actions | Frame selection pending |
| `networking/guide/m07/p11/s1` | Inspect UFW | Frame selection pending |
| `networking/guide/m07/p11/s2` | Allow SSH before enabling | Frame selection pending |
| `networking/guide/m07/p11/s3` | Enable UFW | Frame selection pending |
| `networking/guide/m07/p11/s4` | Allow web traffic | Frame selection pending |
| `networking/guide/m07/p11/s5` | Deny traffic | Frame selection pending |
| `networking/guide/m07/p11/s6` | Default policies | Frame selection pending |
| `networking/guide/m07/p12/s1` | Inspect firewalld | Frame selection pending |
| `networking/guide/m07/p12/s2` | Allow HTTP and HTTPS | Frame selection pending |
| `networking/guide/m07/p12/s3` | Open a specific port | Frame selection pending |
| `networking/guide/m07/p12/s4` | Firewalld zones | Frame selection pending |
| `networking/guide/m07/p12/s5` | Runtime vs permanent | Frame selection pending |
| `networking/guide/m07/p13/s1` | Inspect iptables rules | Frame selection pending |
| `networking/guide/m07/p13/s2` | Important chains | Frame selection pending |
| `networking/guide/m07/p13/s3` | Example iptables rule | Frame selection pending |
| `networking/guide/m07/p13/s4` | nftables | Frame selection pending |
| `networking/guide/m07/p13/s5` | Avoid mixing firewall managers | Frame selection pending |
| `networking/guide/m07/p14/s1` | ping | Frame selection pending |
| `networking/guide/m07/p14/s2` | traceroute | Frame selection pending |
| `networking/guide/m07/p14/s3` | tracepath | Frame selection pending |
| `networking/guide/m07/p14/s4` | dig | Frame selection pending |
| `networking/guide/m07/p14/s5` | curl | Frame selection pending |
| `networking/guide/m07/p14/s6` | ss | Frame selection pending |
| `networking/guide/m07/p14/s7` | nc | Frame selection pending |
| `networking/guide/m07/p14/s8` | Tool selection | Frame selection pending |
| `networking/guide/m07/p15/s1` | List interfaces | Frame selection pending |
| `networking/guide/m07/p15/s2` | Capture ICMP traffic | Frame selection pending |
| `networking/guide/m07/p15/s3` | Capture traffic on port 443 | Frame selection pending |
| `networking/guide/m07/p15/s4` | Capture DNS traffic | Frame selection pending |
| `networking/guide/m07/p15/s5` | Save a packet capture | Frame selection pending |
| `networking/guide/m07/p15/s6` | Understanding the TCP handshake | Frame selection pending |
| `networking/guide/m07/p16/s1` | EC2 network architecture | Frame selection pending |
| `networking/guide/m07/p16/s2` | Security groups vs network ACLs | Frame selection pending |
| `networking/guide/m07/p16/s3` | Common EC2 access requirements | Frame selection pending |
| `networking/guide/m07/p16/s4` | Public IP vs private IP | Frame selection pending |
| `networking/guide/m07/p16/s5` | Common EC2 connection failure | Frame selection pending |
| `networking/guide/m07/p17/s1` | Scenario 1 — Server has no network connectivity | Frame selection pending |
| `networking/guide/m07/p17/s2` | Scenario 2 — IP connectivity works but DNS fails | Frame selection pending |
| `networking/guide/m07/p17/s3` | Scenario 3 — Application runs but port is inaccessible | Frame selection pending |
| `networking/guide/m07/p17/s4` | Scenario 4 — Connection refused vs timeout | Frame selection pending |
| `networking/guide/m07/p17/s5` | Scenario 5 — Intermittent connectivity | Frame selection pending |
| `networking/guide/m07/p17/s6` | Scenario 6 — Wrong routing table | Frame selection pending |
| `networking/guide/m07/p17/s7` | Scenario 7 — Firewall rule blocks a service | Frame selection pending |
| `networking/guide/m07/p18/s1` | Lab 1 · Interface and IP discovery | Frame selection pending |
| `networking/guide/m07/p18/s2` | Lab 2 · IP and subnetting | Frame selection pending |
| `networking/guide/m07/p18/s3` | Lab 3 · Netplan or NetworkManager | Frame selection pending |
| `networking/guide/m07/p18/s4` | Lab 4 · DNS troubleshooting | Frame selection pending |
| `networking/guide/m07/p18/s5` | Lab 5 · Routing | Frame selection pending |
| `networking/guide/m07/p18/s6` | Lab 6 · Firewalls | Frame selection pending |
| `networking/guide/m07/p18/s7` | Lab 7 · Connectivity and packet capture | Frame selection pending |
| `networking/guide/m07/p18/s8` | Lab 8 · AWS EC2 networking | Frame selection pending |
| `networking/guide/m07/p18/s9` | Lab 9 · Incident response | Frame selection pending |
| `networking/guide/m07/p19/s1` | Networking interview questions | Frame selection pending |
| `networking/guide/m07/p20/s1` | Essential command reference | Frame selection pending |
| `networking/guide/m07/p21/s1` | Production readiness checklist | Frame selection pending |
| `networking/overview` | Networking overview | Frame selection pending |
| `networking/ip` | ip | Frame selection pending |
| `networking/nmcli` | nmcli | Frame selection pending |
| `networking/hostname-dns` | hostname & DNS | Frame selection pending |
| `networking/ping` | ping | Frame selection pending |
| `networking/traceroute` | traceroute | Frame selection pending |
| `networking/ss` | ss | Frame selection pending |
| `networking/recap` | Recap | Frame selection pending |

## SSH and Remote Access

| Route | Diagram subject to review | Status |
| --- | --- | --- |
| `ssh/overview/part-1` | Why SSH | Frame selection pending |
| `ssh/overview/part-2` | How a connection works | Frame selection pending |
| `ssh/overview/part-3` | Install and check the service | Frame selection pending |
| `ssh/overview/part-4` | Summary and review | Frame selection pending |
| `ssh/ssh/part-1` | Address, port and identity | Frame selection pending |
| `ssh/ssh/part-2` | First connection and changed host keys | Frame selection pending |
| `ssh/ssh/part-3` | Remote commands and session timeouts | Frame selection pending |
| `ssh/ssh/part-4` | Practical · verify your remote identity | Frame selection pending |
| `ssh/ssh/part-5` | Summary and review | Frame selection pending |
| `ssh/ssh-keys/part-1` | Public and private keys | Frame selection pending |
| `ssh/ssh-keys/part-2` | Generate and load a key | Frame selection pending |
| `ssh/ssh-keys/part-3` | Install, verify and rotate | Frame selection pending |
| `ssh/ssh-keys/part-4` | Practical · install and verify a disposable key | Frame selection pending |
| `ssh/ssh-keys/part-5` | Summary and review | Frame selection pending |
| `ssh/masterclass/overview` | Linux Administration Masterclass — Module 14: SSH & Remote Access | Frame selection pending |
| `ssh/masterclass/objectives` | What you will learn | Frame selection pending |
| `ssh/masterclass/chapter-1` | 1. SSH fundamentals | Frame selection pending |
| `ssh/masterclass/chapter-2` | 2. How SSH works internally | Frame selection pending |
| `ssh/masterclass/chapter-3` | 3. Installing and configuring OpenSSH | Frame selection pending |
| `ssh/masterclass/chapter-4` | 4. Essential SSH commands | Frame selection pending |
| `ssh/masterclass/chapter-5` | 5. SSH key-based authentication | Frame selection pending |
| `ssh/masterclass/chapter-6` | 6. SSH client and server configuration | Frame selection pending |
| `ssh/masterclass/chapter-7` | 7. SSH security in production | Frame selection pending |
| `ssh/masterclass/chapter-8` | 8. SCP — Secure file copying | Frame selection pending |
| `ssh/masterclass/chapter-9` | 9. SFTP — SSH File Transfer Protocol | Frame selection pending |
| `ssh/masterclass/chapter-10` | 10. SSH tunneling and port forwarding | Frame selection pending |
| `ssh/masterclass/chapter-11` | 11. Bastion hosts and private server access | Frame selection pending |
| `ssh/masterclass/chapter-12` | 12. SSH with AWS EC2 | Frame selection pending |
| `ssh/masterclass/chapter-13` | 13. SSH automation in CI/CD | Frame selection pending |
| `ssh/masterclass/chapter-14` | 14. Advanced SSH troubleshooting | Frame selection pending |
| `ssh/masterclass/chapter-15` | 15. Hands-on SSH and remote access labs | Frame selection pending |
| `ssh/masterclass/chapter-16` | 16. SSH interview questions | Frame selection pending |
| `ssh/masterclass/chapter-17` | 17. Essential SSH command reference | Frame selection pending |
| `ssh/masterclass/chapter-18` | 18. Final capstone — Secure EC2 remote management architecture | Frame selection pending |
| `ssh/guide/m01/p9/s1` | Authentication methods | Frame selection pending |
| `ssh/guide/m01/p9/s2` | Configure SSH key authentication | Frame selection pending |
| `ssh/guide/m01/p9/s3` | How SSH public-key authentication works | Frame selection pending |
| `ssh/guide/m01/p9/s4` | SSH server hardening | Frame selection pending |
| `ssh/guide/m01/p11/s1` | Scenario 1: Permission denied (publickey) | Frame selection pending |
| `ssh/guide/m01/p11/s2` | Scenario 2: User cannot execute sudo | Frame selection pending |
| `ssh/guide/m01/p11/s3` | Scenario 3: Group membership changed but access still fails | Frame selection pending |
| `ssh/guide/m01/p11/s4` | Scenario 4: User exists but cannot log in | Frame selection pending |
| `ssh/guide/m01/p11/s5` | Scenario 5: Application cannot write to a directory | Frame selection pending |
| `ssh/guide/m01/p11/s6` | Scenario 6: User deleted but files remain | Frame selection pending |
| `ssh/guide/m11/p1/s1` | SSH configuration | Frame selection pending |
| `ssh/guide/m11/p2/s1` | Keys and key-based authentication | Frame selection pending |
| `ssh/guide/m10/p4/s1` | Remote backup (scp, sftp) | Frame selection pending |
| `ssh/overview` | SSH and Remote Access overview | Frame selection pending |
| `ssh/ssh` | ssh | Frame selection pending |
| `ssh/ssh-keys` | SSH keys | Frame selection pending |
| `ssh/scp` | scp | Frame selection pending |
| `ssh/sftp` | sftp | Frame selection pending |
| `ssh/hardening-ssh-config` | Hardening & ~/.ssh/config | Frame selection pending |
| `ssh/recap` | Recap | Frame selection pending |

## Shell Scripting

| Route | Diagram subject to review | Status |
| --- | --- | --- |
| `scripting/masterclass/overview` | Automate work through a shell script | Authored SVG |
| `scripting/masterclass/objectives` | Build scripts from inputs and checks | Authored SVG |
| `scripting/masterclass/chapter-1` | Trace a shell instruction | Authored SVG |
| `scripting/masterclass/chapter-2` | Run a first Bash script | Authored SVG |
| `scripting/masterclass/chapter-3` | Pass a Bash variable as one argument | Authored SVG |
| `scripting/masterclass/chapter-4` | Choose a branch based on a test | Authored SVG |
| `scripting/masterclass/chapter-5` | Repeat the loop body | Authored SVG |
| `scripting/masterclass/chapter-6` | Pass arguments to a function | Authored SVG |
| `scripting/masterclass/chapter-7` | Select and expand array elements | Authored SVG |
| `scripting/masterclass/chapter-8` | Inspect script arguments | Authored SVG |
| `scripting/masterclass/chapter-9` | Handle command failure | Authored SVG |
| `scripting/masterclass/chapter-10` | Connect streams between commands | Authored SVG |
| `scripting/masterclass/chapter-11` | Process a text file in a script | Authored SVG |
| `scripting/masterclass/chapter-12` | Wait for background jobs | Authored SVG |
| `scripting/masterclass/chapter-13` | Trace and check a script | Authored SVG |
| `scripting/masterclass/chapter-14` | Report server health | Authored SVG |
| `scripting/masterclass/chapter-15` | Run and verify an application backup | Authored SVG |
| `scripting/masterclass/chapter-16` | Verify a container release on EC2 | Authored SVG |
| `scripting/masterclass/chapter-17` | Use script status in a pipeline | Authored SVG |
| `scripting/masterclass/chapter-18` | Find a scripting failure | Authored SVG |
| `scripting/masterclass/chapter-19` | Verify the lab script | Authored SVG |
| `scripting/masterclass/chapter-20` | Review core Bash concepts | Authored SVG |
| `scripting/masterclass/chapter-21` | Select a scripting inspection tool | Authored SVG |
| `scripting/masterclass/chapter-22` | Assemble the automation toolkit | Authored SVG |
| `scripting/guide/m16/p1/s1` | Read the script execution path | Authored SVG |
| `scripting/guide/m16/p2/s1` | Reuse an operation inside a loop | Authored SVG |
| `scripting/guide/m16/p3/s1` | Turn a routine operation into a script | Authored SVG |
| `scripting/guide/m16/p4/s1` | Distinguish direct execution from bash file | Authored SVG |
| `scripting/guide/m01/p13/s1` | Apply account state through Ansible | Authored SVG |
| `scripting/overview` | Read inputs and report script status | Authored SVG |
| `scripting/variables` | Keep shell scope clear | Authored SVG |
| `scripting/conditions` | Branch on a command result | Authored SVG |
| `scripting/loops` | Trace each loop iteration | Authored SVG |
| `scripting/functions-arguments` | Give a function positional arguments | Authored SVG |
| `scripting/safer-scripts` | Quote inputs and check errors | Authored SVG |
| `scripting/recap` | Review the script flow | Authored SVG |

## Job Scheduling

| Route | Diagram subject to review | Status |
| --- | --- | --- |
| `scheduling/masterclass/overview` | Turn a schedule into a verified run | Authored SVG |
| `scheduling/masterclass/objectives` | Compare scheduling mechanisms | Authored SVG |
| `scheduling/masterclass/chapter-1` | Separate trigger from execution | Authored SVG |
| `scheduling/masterclass/chapter-2` | Follow a crontab entry | Authored SVG |
| `scheduling/masterclass/chapter-3` | Build a cron expression | Authored SVG |
| `scheduling/masterclass/chapter-4` | Queue a one-time job | Authored SVG |
| `scheduling/masterclass/chapter-5` | Run eligible overdue tasks | Authored SVG |
| `scheduling/masterclass/chapter-6` | Activate a service with a timer | Authored SVG |
| `scheduling/masterclass/chapter-7` | Express execution dependencies | Authored SVG |
| `scheduling/masterclass/chapter-8` | Keep two runs from overlapping | Authored SVG |
| `scheduling/masterclass/chapter-9` | Handle failed runs deliberately | Authored SVG |
| `scheduling/masterclass/chapter-10` | Trace a scheduled run | Authored SVG |
| `scheduling/masterclass/chapter-11` | Inspect cron’s execution context | Authored SVG |
| `scheduling/masterclass/chapter-12` | Schedule EC2 maintenance | Authored SVG |
| `scheduling/masterclass/chapter-13` | Diagnose a missed job | Authored SVG |
| `scheduling/masterclass/chapter-14` | Prove a scheduled lab job ran | Authored SVG |
| `scheduling/masterclass/chapter-15` | Review scheduling choices | Authored SVG |
| `scheduling/masterclass/chapter-16` | Choose a scheduling inspection tool | Authored SVG |
| `scheduling/masterclass/chapter-17` | Build a reliable scheduled workflow | Authored SVG |
| `scheduling/overview` | Know what starts the job | Authored SVG |
| `scheduling/crontab` | Edit and inspect a user crontab | Authored SVG |
| `scheduling/cron-schedules` | Read field positions | Authored SVG |
| `scheduling/at` | Check the pending at job | Authored SVG |
| `scheduling/systemd-timers` | Check the timer and service | Authored SVG |
| `scheduling/recap` | Compare the three schedules | Authored SVG |

## Log Management

| Route | Diagram subject to review | Status |
| --- | --- | --- |
| `logs/masterclass/overview` | Follow an event to its record | Authored SVG |
| `logs/masterclass/objectives` | Learn to collect and investigate | Authored SVG |
| `logs/masterclass/chapter-1` | Separate source, collector and destination | Authored SVG |
| `logs/masterclass/chapter-2` | Locate the right log file | Authored SVG |
| `logs/masterclass/chapter-3` | Store structured service events | Authored SVG |
| `logs/masterclass/chapter-4` | Narrow a journal query | Authored SVG |
| `logs/masterclass/chapter-5` | Read kernel messages | Authored SVG |
| `logs/masterclass/chapter-6` | Route events using rsyslog | Authored SVG |
| `logs/masterclass/chapter-7` | Rotate active logs according to policy | Authored SVG |
| `logs/masterclass/chapter-8` | Produce useful app log records | Authored SVG |
| `logs/masterclass/chapter-9` | Investigate an authentication event | Authored SVG |
| `logs/masterclass/chapter-10` | Follow container log output | Authored SVG |
| `logs/masterclass/chapter-11` | Centralize events from several hosts | Authored SVG |
| `logs/masterclass/chapter-12` | Reconstruct the failure timeline | Authored SVG |
| `logs/masterclass/chapter-13` | Automate collection and retention | Authored SVG |
| `logs/masterclass/chapter-14` | Verify a logging lab | Authored SVG |
| `logs/masterclass/chapter-15` | Review log responsibilities | Authored SVG |
| `logs/masterclass/chapter-16` | Select a log inspection command | Authored SVG |
| `logs/masterclass/chapter-17` | Track production logs from EC2 | Authored SVG |
| `logs/overview` | Choose where to look first | Authored SVG |
| `logs/var-log` | Find file-based logs | Authored SVG |
| `logs/journalctl` | Filter the journal | Authored SVG |
| `logs/rsyslog` | Follow syslog destination rules | Authored SVG |
| `logs/logrotate` | Check aged and active logs | Authored SVG |
| `logs/recap` | Review the log lifecycle | Authored SVG |

## System Monitoring

| Route | Diagram subject to review | Status |
| --- | --- | --- |
| `monitoring/masterclass/overview` | A Linux monitoring stack | Authored SVG, browser checked |
| `monitoring/masterclass/objectives` | Skills across the monitoring workflow | Authored SVG, browser checked |
| `monitoring/masterclass/chapter-1` | From metrics to diagnosis | Authored SVG, browser checked |
| `monitoring/masterclass/chapter-2` | Compare load with CPU evidence | Authored SVG, browser checked |
| `monitoring/masterclass/chapter-3` | Separate available RAM from swap activity | Authored SVG, browser checked |
| `monitoring/masterclass/chapter-4` | Find what filled a filesystem | Authored SVG, browser checked |
| `monitoring/masterclass/chapter-5` | Identify slow device I/O | Authored SVG, browser checked |
| `monitoring/masterclass/chapter-6` | From process list to live activity | Authored SVG, browser checked |
| `monitoring/masterclass/chapter-7` | Inspect links and sockets | Authored SVG, browser checked |
| `monitoring/masterclass/chapter-8` | Check the service and its journal | Authored SVG, browser checked |
| `monitoring/masterclass/chapter-9` | Look back with sar | Authored SVG, browser checked |
| `monitoring/masterclass/chapter-10` | Read kernel views | Authored SVG, browser checked |
| `monitoring/masterclass/chapter-11` | Scrape, store and visualize | Authored SVG, browser checked |
| `monitoring/masterclass/chapter-12` | Collect guest metrics on EC2 | Authored SVG, browser checked |
| `monitoring/masterclass/chapter-13` | Turn a rule into a notification | Authored SVG, browser checked |
| `monitoring/masterclass/chapter-14` | Investigate an incident with evidence | Authored SVG, browser checked |
| `monitoring/masterclass/chapter-15` | Relate dashboard signals | Authored SVG, browser checked |
| `monitoring/masterclass/chapter-16` | Collect observations during a lab | Authored SVG, browser checked |
| `monitoring/masterclass/chapter-17` | Review the evidence categories | Authored SVG, browser checked |
| `monitoring/masterclass/chapter-18` | Choose a tool by signal | Authored SVG, browser checked |
| `monitoring/masterclass/chapter-19` | Connect monitored hosts to response | Authored SVG, browser checked |
| `monitoring/overview` | Start from a host symptom | Authored SVG, browser checked |
| `monitoring/uptime-load` | Read the three load averages | Authored SVG, browser checked |
| `monitoring/free` | Read available memory | Authored SVG, browser checked |
| `monitoring/vmstat` | Sample activity over time | Authored SVG, browser checked |
| `monitoring/iostat` | Check I/O delay per device | Authored SVG, browser checked |
| `monitoring/top-htop` | Find the busy process | Authored SVG, browser checked |
| `monitoring/recap` | Capture, compare and verify | Authored SVG, browser checked |

## Security Management

| Route | Diagram subject to review | Status |
| --- | --- | --- |
| `security/masterclass/overview` | Host hardening layers | Authored SVG, browser checked |
| `security/masterclass/objectives` | From hardening to response | Authored SVG, browser checked |
| `security/masterclass/chapter-1` | Apply controls at several layers | Authored SVG, browser checked |
| `security/masterclass/chapter-2` | Review identities and grants | Authored SVG, browser checked |
| `security/masterclass/chapter-3` | Check SSH policy before changing access | Authored SVG, browser checked |
| `security/masterclass/chapter-4` | Inspect file access by role | Authored SVG, browser checked |
| `security/masterclass/chapter-5` | Inspect a program’s capabilities | Authored SVG, browser checked |
| `security/masterclass/chapter-6` | Match listeners to firewall policy | Authored SVG, browser checked |
| `security/masterclass/chapter-7` | Trace a mandatory policy decision | Authored SVG, browser checked |
| `security/masterclass/chapter-8` | Trace a login through PAM | Authored SVG, browser checked |
| `security/masterclass/chapter-9` | Follow evidence in the journal | Authored SVG, browser checked |
| `security/masterclass/chapter-10` | Review and verify package updates | Authored SVG, browser checked |
| `security/masterclass/chapter-11` | Review what runs on the host | Authored SVG, browser checked |
| `security/masterclass/chapter-12` | Separate image and runtime controls | Authored SVG, browser checked |
| `security/masterclass/chapter-13` | Review EC2 security boundaries | Authored SVG, browser checked |
| `security/masterclass/chapter-14` | Deliver secrets to authorized workloads | Authored SVG, browser checked |
| `security/masterclass/chapter-15` | Preserve evidence before recovery | Authored SVG, browser checked |
| `security/masterclass/chapter-16` | Check a change before applying it | Authored SVG, browser checked |
| `security/masterclass/chapter-17` | Start a security diagnosis with evidence | Authored SVG, browser checked |
| `security/masterclass/chapter-18` | Validate hardening in a lab | Authored SVG, browser checked |
| `security/masterclass/chapter-19` | Review identity, exposure and evidence | Authored SVG, browser checked |
| `security/masterclass/chapter-20` | Choose the right security inspection tool | Authored SVG, browser checked |
| `security/masterclass/chapter-21` | Trace the capstone request path | Authored SVG, browser checked |
| `security/overview` | Follow an access request | Authored SVG, browser checked |
| `security/sudo-sudoers` | Authorize one privileged operation | Authored SVG, browser checked |
| `security/selinux` | Compare the SELinux contexts | Authored SVG, browser checked |
| `security/apparmor` | Connect a program to its profile | Authored SVG, browser checked |
| `security/hardening-fail2ban` | React to repeated log events | Authored SVG, browser checked |
| `security/recap` | Check layered controls after a change | Authored SVG, browser checked |

## Firewall Management

| Route | Diagram subject to review | Status |
| --- | --- | --- |
| `firewall/masterclass/overview` | A host firewall in context | Authored SVG, browser checked |
| `firewall/masterclass/objectives` | From packet fields to operations | Authored SVG, browser checked |
| `firewall/masterclass/chapter-1` | Decide what happens to a packet | Authored SVG, browser checked |
| `firewall/masterclass/chapter-2` | Connect ports to tracked traffic | Authored SVG, browser checked |
| `firewall/masterclass/chapter-3` | Locate packet filtering in the kernel | Authored SVG, browser checked |
| `firewall/masterclass/chapter-4` | Inspect the Ubuntu host policy | Authored SVG, browser checked |
| `firewall/masterclass/chapter-5` | Bind firewall policy to a zone | Authored SVG, browser checked |
| `firewall/masterclass/chapter-6` | Read an nftables ruleset | Authored SVG, browser checked |
| `firewall/masterclass/chapter-7` | Identify the iptables backend | Authored SVG, browser checked |
| `firewall/masterclass/chapter-8` | Start with required network flows | Authored SVG, browser checked |
| `firewall/masterclass/chapter-9` | Compare cloud firewall layers | Authored SVG, browser checked |
| `firewall/masterclass/chapter-10` | Follow a published container port | Authored SVG, browser checked |
| `firewall/masterclass/chapter-11` | Select pods with network policy | Authored SVG, browser checked |
| `firewall/masterclass/chapter-12` | Observe blocked traffic | Authored SVG, browser checked |
| `firewall/masterclass/chapter-13` | Diagnose a connection timeout | Authored SVG, browser checked |
| `firewall/masterclass/chapter-14` | Record the lab baseline before a rule change | Authored SVG, browser checked |
| `firewall/masterclass/chapter-15` | Work through the firewall labs | Authored SVG, browser checked |
| `firewall/masterclass/chapter-16` | Review where policy applies | Authored SVG, browser checked |
| `firewall/masterclass/chapter-17` | Inspect the active firewall | Authored SVG, browser checked |
| `firewall/masterclass/chapter-18` | Limit exposure across the AWS app | Authored SVG, browser checked |
| `firewall/overview` | Filter traffic at the host | Authored SVG, browser checked |
| `firewall/firewalld` | Compare runtime and permanent policy | Authored SVG, browser checked |
| `firewall/ufw` | Review UFW before applying it | Authored SVG, browser checked |
| `firewall/nftables` | Follow a packet through a chain | Authored SVG, browser checked |
| `firewall/saving-testing-rules` | Test and confirm persistence | Authored SVG, browser checked |
| `firewall/recap` | Check exposure after changes | Authored SVG, browser checked |

## LVM verification

All 26 routes rendered in Chromium at 1440×900, 1280×720, 1024×768 and 390×844 in light and dark. Checks covered SVG presence, label clipping, page overflow, page errors, and keyboard Enlarge and Escape on the first page. Desktop figures reviewed in `/tmp/linux-lvm-diagrams`. The logical-volume references were [lvcreate(8)](https://man7.org/linux/man-pages/man8/lvcreate.8.html) and [lvextend(8)](https://man7.org/linux/man-pages/man8/lvextend.8.html). The test count went from 1109 to 1110 passing. The production build succeeded.

## Sections 18–23 verification

The 169 routes in sections 18–23 have one authored SVG each. Chromium rendered each route at 1440×900, 1280×720, 1024×768 and 390×844 in light and dark. Checks covered a populated SVG, label clipping, page overflow, page errors, and keyboard Enlarge and Escape on the first page per section and profile. Desktop contact sheets are under the corresponding /tmp/linux-SECTION-diagrams directory. Baseline 1110 tests passed. After mapping these six sections, 1116 passed and the production build succeeded.

## Sections 6–17 coverage review

Sections 6 and 12 already had figures on every listed route. The initial review found 606 unmapped routes across sections 7–11 and 13–17. Sections 15–17 now have 86 new authored SVGs, bringing the remaining gap to 520 routes. Playwright rendered all 86 new figures at 1440×900, 1280×720, 1024×768 and 390×844 in light and dark, with no detected clipped labels, page overflow or page errors. There are 1128 passing tests, and the production build succeeded.

## Resume

Start at the first Process Management route in THEORY_DIAGRAMS_1_10.md. Remaining sections are 7–11, 13 and 14.

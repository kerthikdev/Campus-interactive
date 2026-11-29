# Theory diagrams for Linux sections 21–32

351 unique Theory routes in the current course configuration.

| Section | Routes |
| --- | ---: |
| 21. Boot Management | 28 |
| 22. Kernel Management | 28 |
| 23. Storage and Swap | 30 |
| 24. Backup and Restore | 28 |
| 25. Text Processing | 31 |
| 26. Environment Variables | 29 |
| 27. Linux Troubleshooting | 33 |
| 28. Web Server Management | 28 |
| 29. Linux Namespaces | 26 |
| 30. Control Groups (cgroups) | 24 |
| 31. Containers | 35 |
| 32. Linux Automation | 31 |

## Boot Management

| Route | Diagram subject to review | Status |
| --- | --- | --- |
| `boot/masterclass/overview` | The full Linux boot path | Authored SVG, browser checked |
| `boot/masterclass/objectives` | Startup, diagnosis and recovery | Authored SVG, browser checked |
| `boot/masterclass/chapter-1` | Follow the boot handoff | Authored SVG, browser checked |
| `boot/masterclass/chapter-2` | Compare firmware boot paths | Authored SVG, browser checked |
| `boot/masterclass/chapter-3` | Choose a GRUB entry | Authored SVG, browser checked |
| `boot/masterclass/chapter-4` | Initialize the system in the kernel | Authored SVG, browser checked |
| `boot/masterclass/chapter-5` | Find the real root filesystem | Authored SVG, browser checked |
| `boot/masterclass/chapter-6` | Identify the system manager | Authored SVG, browser checked |
| `boot/masterclass/chapter-7` | Choose the boot target | Authored SVG, browser checked |
| `boot/masterclass/chapter-8` | Find the startup bottleneck | Authored SVG, browser checked |
| `boot/masterclass/chapter-9` | Translate fstab into boot mounts | Authored SVG, browser checked |
| `boot/masterclass/chapter-10` | Keep a known-good kernel available | Authored SVG, browser checked |
| `boot/masterclass/chapter-11` | Check the Secure Boot trust chain | Authored SVG, browser checked |
| `boot/masterclass/chapter-12` | Trace an EC2 startup | Authored SVG, browser checked |
| `boot/masterclass/chapter-13` | Locate the failing boot layer | Authored SVG, browser checked |
| `boot/masterclass/chapter-14` | Inspect an unbootable root from rescue | Authored SVG, browser checked |
| `boot/masterclass/chapter-15` | Record evidence for later comparison | Authored SVG, browser checked |
| `boot/masterclass/chapter-16` | Verify recovery during a boot lab | Authored SVG, browser checked |
| `boot/masterclass/chapter-17` | Review the boot responsibilities | Authored SVG, browser checked |
| `boot/masterclass/chapter-18` | Select a boot inspection command | Authored SVG, browser checked |
| `boot/masterclass/chapter-19` | Recover and verify an EC2 boot | Authored SVG, browser checked |
| `boot/overview` | Follow the power-on sequence | Authored SVG, browser checked |
| `boot/bios-uefi` | Find the EFI boot file | Authored SVG, browser checked |
| `boot/grub` | Choose which kernel to start | Authored SVG, browser checked |
| `boot/kernel-initramfs` | Hand off to the real root | Authored SVG, browser checked |
| `boot/boot-targets` | Read the default target | Authored SVG, browser checked |
| `boot/rescue-mode` | Inspect the host from rescue mode | Authored SVG, browser checked |
| `boot/recap` | Trace a failed handoff | Authored SVG, browser checked |

## Kernel Management

| Route | Diagram subject to review | Status |
| --- | --- | --- |
| `kernel/masterclass/overview` | The kernel’s role | Authored SVG, browser checked |
| `kernel/masterclass/objectives` | Observe, configure and verify the kernel | Authored SVG, browser checked |
| `kernel/masterclass/chapter-1` | Place the kernel between apps and hardware | Authored SVG, browser checked |
| `kernel/masterclass/chapter-2` | Cross the privilege boundary | Authored SVG, browser checked |
| `kernel/masterclass/chapter-3` | Identify the running kernel release | Authored SVG, browser checked |
| `kernel/masterclass/chapter-4` | Inspect a system call | Authored SVG, browser checked |
| `kernel/masterclass/chapter-5` | Inspect and manage loadable modules | Authored SVG, browser checked |
| `kernel/masterclass/chapter-6` | Distinguish runtime settings from persisted configuration | Authored SVG, browser checked |
| `kernel/masterclass/chapter-7` | Schedule runnable tasks | Authored SVG, browser checked |
| `kernel/masterclass/chapter-8` | Inspect memory allocation and pressure | Authored SVG, browser checked |
| `kernel/masterclass/chapter-9` | Separate isolation from resource control | Authored SVG, browser checked |
| `kernel/masterclass/chapter-10` | Follow I/O to storage | Authored SVG, browser checked |
| `kernel/masterclass/chapter-11` | Trace input through the networking stack | Authored SVG, browser checked |
| `kernel/masterclass/chapter-12` | Verify a kernel after patching | Authored SVG, browser checked |
| `kernel/masterclass/chapter-13` | See registered security modules | Authored SVG, browser checked |
| `kernel/masterclass/chapter-14` | Combine kernel logs and traces | Authored SVG, browser checked |
| `kernel/masterclass/chapter-15` | Collect evidence after a kernel incident | Authored SVG, browser checked |
| `kernel/masterclass/chapter-16` | Check the guest driver on EC2 | Authored SVG, browser checked |
| `kernel/masterclass/chapter-17` | Compare kernel state in a lab | Authored SVG, browser checked |
| `kernel/masterclass/chapter-18` | Review kernel responsibilities | Authored SVG, browser checked |
| `kernel/masterclass/chapter-19` | Choose a kernel command by task | Authored SVG, browser checked |
| `kernel/masterclass/chapter-20` | Roll out and verify a kernel change | Authored SVG, browser checked |
| `kernel/overview` | Connect kernel tools to what they inspect | Authored SVG, browser checked |
| `kernel/uname` | Read the current release | Authored SVG, browser checked |
| `kernel/lsmod` | Read the loaded module list | Authored SVG, browser checked |
| `kernel/modprobe` | Resolve dependencies before loading | Authored SVG, browser checked |
| `kernel/sysctl` | Read a runtime parameter | Authored SVG, browser checked |
| `kernel/recap` | Inspect before changing kernel state | Authored SVG, browser checked |

## Storage and Swap

| Route | Diagram subject to review | Status |
| --- | --- | --- |
| `swap/masterclass/overview` | Linux storage and swap layers | Authored SVG, browser checked |
| `swap/masterclass/objectives` | From layout to pressure and recovery | Authored SVG, browser checked |
| `swap/masterclass/chapter-1` | Trace application data to storage | Authored SVG, browser checked |
| `swap/masterclass/chapter-2` | Read the block device layout | Authored SVG, browser checked |
| `swap/masterclass/chapter-3` | Inspect the root filesystem | Authored SVG, browser checked |
| `swap/masterclass/chapter-4` | Attach a filesystem at /data | Authored SVG, browser checked |
| `swap/masterclass/chapter-5` | Compare block use and inode use | Authored SVG, browser checked |
| `swap/masterclass/chapter-6` | Allocate filesystem storage through LVM | Authored SVG, browser checked |
| `swap/masterclass/chapter-7` | Give inactive pages backing storage | Authored SVG, browser checked |
| `swap/masterclass/chapter-8` | List active swap areas | Authored SVG, browser checked |
| `swap/masterclass/chapter-9` | Prepare and activate a swap file | Authored SVG, browser checked |
| `swap/masterclass/chapter-10` | Distinguish formatting from activation | Authored SVG, browser checked |
| `swap/masterclass/chapter-11` | Prefer higher-priority swap | Authored SVG, browser checked |
| `swap/masterclass/chapter-12` | Tune the reclaim preference | Authored SVG, browser checked |
| `swap/masterclass/chapter-13` | Escalate from reclaim to OOM | Authored SVG, browser checked |
| `swap/masterclass/chapter-14` | Measure device latency and queues | Authored SVG, browser checked |
| `swap/masterclass/chapter-15` | Connect cloud storage to the guest | Authored SVG, browser checked |
| `swap/masterclass/chapter-16` | Grow storage through each layer | Authored SVG, browser checked |
| `swap/masterclass/chapter-17` | Validate recovery from stored copies | Authored SVG, browser checked |
| `swap/masterclass/chapter-18` | Diagnose a space error | Authored SVG, browser checked |
| `swap/masterclass/chapter-19` | Track changes in the lab | Authored SVG, browser checked |
| `swap/masterclass/chapter-20` | Review space, swap and recovery | Authored SVG, browser checked |
| `swap/masterclass/chapter-21` | Select a storage inspection command | Authored SVG, browser checked |
| `swap/masterclass/chapter-22` | Check the EC2 storage design | Authored SVG, browser checked |
| `swap/overview` | Separate RAM, swap and disk usage | Authored SVG, browser checked |
| `swap/swap-partitions` | Prepare a dedicated swap area | Authored SVG, browser checked |
| `swap/swap-files` | Confirm the swap file is active | Authored SVG, browser checked |
| `swap/swappiness` | Inspect swappiness before tuning | Authored SVG, browser checked |
| `swap/storage-monitoring` | Compare capacity and throughput | Authored SVG, browser checked |
| `swap/recap` | Verify each layer after changes | Authored SVG, browser checked |

## Backup and Restore

| Route | Diagram subject to review | Status |
| --- | --- | --- |
| `backup/masterclass/overview` | The recovery path | Authored SVG, browser checked |
| `backup/masterclass/objectives` | Plan, protect, recover | Authored SVG, browser checked |
| `backup/masterclass/chapter-1` | Separate live data from backups | Authored SVG, browser checked |
| `backup/masterclass/chapter-2` | Compare backup types | Authored SVG, browser checked |
| `backup/masterclass/chapter-3` | RPO and RTO | Authored SVG, browser checked |
| `backup/masterclass/chapter-4` | Archive the source tree | Authored SVG, browser checked |
| `backup/masterclass/chapter-5` | Preview synchronization | Authored SVG, browser checked |
| `backup/masterclass/chapter-6` | Restore a logical database dump | Authored SVG, browser checked |
| `backup/masterclass/chapter-7` | Coordinate the snapshot | Authored SVG, browser checked |
| `backup/masterclass/chapter-8` | Recover a volume from EBS | Authored SVG, browser checked |
| `backup/masterclass/chapter-9` | Copy an archive to object storage | Authored SVG, browser checked |
| `backup/masterclass/chapter-10` | Apply centralized backup policy | Authored SVG, browser checked |
| `backup/masterclass/chapter-11` | Schedule the backup script | Authored SVG, browser checked |
| `backup/masterclass/chapter-12` | Restore before switching traffic | Authored SVG, browser checked |
| `backup/masterclass/chapter-13` | Bring service up in a recovery region | Authored SVG, browser checked |
| `backup/masterclass/chapter-14` | Protect the recovery copy | Authored SVG, browser checked |
| `backup/masterclass/chapter-15` | Track successful recovery points | Authored SVG, browser checked |
| `backup/masterclass/chapter-16` | Check the failing cloud identity | Authored SVG, browser checked |
| `backup/masterclass/chapter-17` | Practice a complete restore | Authored SVG, browser checked |
| `backup/masterclass/chapter-18` | Review recovery trade-offs | Authored SVG, browser checked |
| `backup/masterclass/chapter-19` | Select a backup tool | Authored SVG, browser checked |
| `backup/masterclass/chapter-20` | Verify a cloud recovery plan | Authored SVG, browser checked |
| `backup/overview` | Copy data and prove recovery | Authored SVG, browser checked |
| `backup/tar` | List archive contents first | Authored SVG, browser checked |
| `backup/gzip` | Compress an archive | Authored SVG, browser checked |
| `backup/rsync` | Review incremental file changes | Authored SVG, browser checked |
| `backup/restoring` | Restore to a clean location | Authored SVG, browser checked |
| `backup/recap` | Review the backup lifecycle | Authored SVG, browser checked |

## Text Processing

| Route | Diagram subject to review | Status |
| --- | --- | --- |
| `text/masterclass/overview` | Turn input text into evidence | Authored SVG, browser checked |
| `text/masterclass/objectives` | Learn filters and pipelines | Authored SVG, browser checked |
| `text/masterclass/chapter-1` | Count matching error lines | Authored SVG, browser checked |
| `text/masterclass/chapter-2` | Prepare the text lab | Authored SVG, browser checked |
| `text/masterclass/chapter-3` | Inspect a log before filtering | Authored SVG, browser checked |
| `text/masterclass/chapter-4` | Filter the error lines | Authored SVG, browser checked |
| `text/masterclass/chapter-5` | Anchor the pattern | Authored SVG, browser checked |
| `text/masterclass/chapter-6` | Replace text in a stream | Authored SVG, browser checked |
| `text/masterclass/chapter-7` | Use fields from each row | Authored SVG, browser checked |
| `text/masterclass/chapter-8` | Read the username field | Authored SVG, browser checked |
| `text/masterclass/chapter-9` | Sort before counting duplicates | Authored SVG, browser checked |
| `text/masterclass/chapter-10` | Choose a character or column operation | Authored SVG, browser checked |
| `text/masterclass/chapter-11` | Find the log files first | Authored SVG, browser checked |
| `text/masterclass/chapter-12` | Connect standard output to input | Authored SVG, browser checked |
| `text/masterclass/chapter-13` | Parse structured records | Authored SVG, browser checked |
| `text/masterclass/chapter-14` | Summarize the access log | Authored SVG, browser checked |
| `text/masterclass/chapter-15` | Build the automated log report | Authored SVG, browser checked |
| `text/masterclass/chapter-16` | Count matches directly | Authored SVG, browser checked |
| `text/masterclass/chapter-17` | Inspect each pipeline stage | Authored SVG, browser checked |
| `text/masterclass/chapter-18` | Verify a text exercise | Authored SVG, browser checked |
| `text/masterclass/chapter-19` | Review the tool categories | Authored SVG, browser checked |
| `text/masterclass/chapter-20` | Pick the right text command | Authored SVG, browser checked |
| `text/masterclass/chapter-21` | Assemble the log toolkit | Authored SVG, browser checked |
| `text/overview` | Read, filter and measure | Authored SVG, browser checked |
| `text/head-tail-wc` | Inspect file boundaries and counts | Authored SVG, browser checked |
| `text/grep` | Select only matching lines | Authored SVG, browser checked |
| `text/cut` | Select a delimited field | Authored SVG, browser checked |
| `text/sort-uniq` | Group adjacent repeated lines | Authored SVG, browser checked |
| `text/awk` | Process rows by field | Authored SVG, browser checked |
| `text/sed` | Preview a transformation | Authored SVG, browser checked |
| `text/recap` | Review the text pipeline | Authored SVG, browser checked |

## Environment Variables

| Route | Diagram subject to review | Status |
| --- | --- | --- |
| `env/masterclass/overview` | Configure an app at launch | Authored SVG, browser checked |
| `env/masterclass/objectives` | Learn the environment lifecycle | Authored SVG, browser checked |
| `env/masterclass/chapter-1` | Read names and values | Authored SVG, browser checked |
| `env/masterclass/chapter-2` | Export a shell assignment | Authored SVG, browser checked |
| `env/masterclass/chapter-3` | Choose an environment command | Authored SVG, browser checked |
| `env/masterclass/chapter-4` | Expand a value in the shell | Authored SVG, browser checked |
| `env/masterclass/chapter-5` | Set a value at startup | Authored SVG, browser checked |
| `env/masterclass/chapter-6` | Find an executable through PATH | Authored SVG, browser checked |
| `env/masterclass/chapter-7` | Pass settings to a script | Authored SVG, browser checked |
| `env/masterclass/chapter-8` | Configure a systemd service | Authored SVG, browser checked |
| `env/masterclass/chapter-9` | Read app configuration in Python | Authored SVG, browser checked |
| `env/masterclass/chapter-10` | Set a container environment | Authored SVG, browser checked |
| `env/masterclass/chapter-11` | Resolve Compose settings | Authored SVG, browser checked |
| `env/masterclass/chapter-12` | Populate the Pod environment | Authored SVG, browser checked |
| `env/masterclass/chapter-13` | Scope GitHub Actions variables | Authored SVG, browser checked |
| `env/masterclass/chapter-14` | Separate AWS configuration from credentials | Authored SVG, browser checked |
| `env/masterclass/chapter-15` | Limit exposure of sensitive values | Authored SVG, browser checked |
| `env/masterclass/chapter-16` | Diagnose command lookup | Authored SVG, browser checked |
| `env/masterclass/chapter-17` | Observe inheritance in a lab | Authored SVG, browser checked |
| `env/masterclass/chapter-18` | Review the configuration boundaries | Authored SVG, browser checked |
| `env/masterclass/chapter-19` | Inspect or change an environment | Authored SVG, browser checked |
| `env/masterclass/chapter-20` | Follow configuration into the running app | Authored SVG, browser checked |
| `env/overview` | Read a process environment | Authored SVG, browser checked |
| `env/env-printenv` | Inspect the received environment | Authored SVG, browser checked |
| `env/path` | Resolve a name in directory order | Authored SVG, browser checked |
| `env/export` | Make an assignment inheritable | Authored SVG, browser checked |
| `env/bashrc` | Configure interactive Bash startup | Authored SVG, browser checked |
| `env/profile` | Find the Bash login profile | Authored SVG, browser checked |
| `env/recap` | Verify the target context | Authored SVG, browser checked |

## Linux Troubleshooting

| Route | Diagram subject to review | Status |
| --- | --- | --- |
| `troubleshooting/masterclass/overview` | From symptom to verified fix | Authored SVG, browser checked |
| `troubleshooting/masterclass/objectives` | Learn an incident workflow | Authored SVG, browser checked |
| `troubleshooting/masterclass/chapter-1` | Turn a symptom into an investigation | Authored SVG, browser checked |
| `troubleshooting/masterclass/chapter-2` | Work from hypotheses to tests | Authored SVG, browser checked |
| `troubleshooting/masterclass/chapter-3` | Record the first health checks | Authored SVG, browser checked |
| `troubleshooting/masterclass/chapter-4` | Relate CPU activity to application latency | Authored SVG, browser checked |
| `troubleshooting/masterclass/chapter-5` | Check pressure and OOM evidence | Authored SVG, browser checked |
| `troubleshooting/masterclass/chapter-6` | Diagnose no space left | Authored SVG, browser checked |
| `troubleshooting/masterclass/chapter-7` | Inspect process state | Authored SVG, browser checked |
| `troubleshooting/masterclass/chapter-8` | Trace a failing systemd unit | Authored SVG, browser checked |
| `troubleshooting/masterclass/chapter-9` | Check the network in layers | Authored SVG, browser checked |
| `troubleshooting/masterclass/chapter-10` | Diagnose SSH authentication denial | Authored SVG, browser checked |
| `troubleshooting/masterclass/chapter-11` | Find the failing path permission | Authored SVG, browser checked |
| `troubleshooting/masterclass/chapter-12` | Locate a boot or kernel failure | Authored SVG, browser checked |
| `troubleshooting/masterclass/chapter-13` | Follow an application request | Authored SVG, browser checked |
| `troubleshooting/masterclass/chapter-14` | Inspect a failed container | Authored SVG, browser checked |
| `troubleshooting/masterclass/chapter-15` | Diagnose the affected Pod | Authored SVG, browser checked |
| `troubleshooting/masterclass/chapter-16` | Check cloud and guest evidence | Authored SVG, browser checked |
| `troubleshooting/masterclass/chapter-17` | Manage an incident timeline | Authored SVG, browser checked |
| `troubleshooting/masterclass/chapter-18` | Write an evidence-based RCA | Authored SVG, browser checked |
| `troubleshooting/masterclass/chapter-19` | Practice selecting evidence | Authored SVG, browser checked |
| `troubleshooting/masterclass/chapter-20` | Collect a host report | Authored SVG, browser checked |
| `troubleshooting/masterclass/chapter-21` | Test a hypothesis in a lab | Authored SVG, browser checked |
| `troubleshooting/masterclass/chapter-22` | Review troubleshooting distinctions | Authored SVG, browser checked |
| `troubleshooting/masterclass/chapter-23` | Select the evidence tool | Authored SVG, browser checked |
| `troubleshooting/masterclass/chapter-24` | Trace the complete outage | Authored SVG, browser checked |
| `troubleshooting/overview` | Start with the reported symptom | Authored SVG, browser checked |
| `troubleshooting/cpu` | Measure CPU activity | Authored SVG, browser checked |
| `troubleshooting/memory` | Look for memory pressure | Authored SVG, browser checked |
| `troubleshooting/disk` | Check block and inode capacity | Authored SVG, browser checked |
| `troubleshooting/network` | Trace reachability to the listener | Authored SVG, browser checked |
| `troubleshooting/services` | Review service status and logs | Authored SVG, browser checked |
| `troubleshooting/recap` | Verify after the fix | Authored SVG, browser checked |

## Web Server Management

| Route | Diagram subject to review | Status |
| --- | --- | --- |
| `webserver/masterclass/overview` | Follow an HTTP request | Authored SVG, browser checked |
| `webserver/masterclass/chapter-1` | Read a request and response | Authored SVG, browser checked |
| `webserver/masterclass/chapter-2` | Separate the three application tiers | Authored SVG, browser checked |
| `webserver/masterclass/chapter-3` | Recognize server process roles | Authored SVG, browser checked |
| `webserver/masterclass/chapter-4` | Verify the Nginx service | Authored SVG, browser checked |
| `webserver/masterclass/chapter-5` | Read Nginx configuration scopes | Authored SVG, browser checked |
| `webserver/masterclass/chapter-6` | Serve files from the document root | Authored SVG, browser checked |
| `webserver/masterclass/chapter-7` | Select a website by hostname | Authored SVG, browser checked |
| `webserver/masterclass/chapter-8` | Forward a request to an upstream | Authored SVG, browser checked |
| `webserver/masterclass/chapter-9` | Establish HTTPS before HTTP | Authored SVG, browser checked |
| `webserver/masterclass/chapter-10` | Route frontend and API traffic | Authored SVG, browser checked |
| `webserver/masterclass/chapter-11` | Inspect Apache’s active sites | Authored SVG, browser checked |
| `webserver/masterclass/chapter-12` | Distribute traffic among backends | Authored SVG, browser checked |
| `webserver/masterclass/chapter-13` | Correlate requests and errors | Authored SVG, browser checked |
| `webserver/masterclass/chapter-14` | Tune based on observations | Authored SVG, browser checked |
| `webserver/masterclass/chapter-15` | Verify web server hardening | Authored SVG, browser checked |
| `webserver/masterclass/chapter-16` | Find why Nginx failed | Authored SVG, browser checked |
| `webserver/masterclass/chapter-17` | Verify the deployment workflow | Authored SVG, browser checked |
| `webserver/masterclass/chapter-18` | Test serving and proxying in the lab | Authored SVG, browser checked |
| `webserver/masterclass/chapter-19` | Review layers and failure signals | Authored SVG, browser checked |
| `webserver/masterclass/chapter-20` | Select a web server diagnostic | Authored SVG, browser checked |
| `webserver/masterclass/chapter-21` | Trace the production request path | Authored SVG, browser checked |
| `webserver/overview` | Identify the web server’s job | Authored SVG, browser checked |
| `webserver/nginx` | Check Nginx before reloading | Authored SVG, browser checked |
| `webserver/apache` | Check Apache’s virtual host configuration | Authored SVG, browser checked |
| `webserver/reverse-proxy` | Separate the proxy and backend response | Authored SVG, browser checked |
| `webserver/https-tls` | Check the certificate and endpoint | Authored SVG, browser checked |
| `webserver/recap` | Review the web serving stack | Authored SVG, browser checked |

## Linux Namespaces

| Route | Diagram subject to review | Status |
| --- | --- | --- |
| `namespaces/masterclass/overview` | One kernel, separate views | Authored SVG, browser checked |
| `namespaces/masterclass/objectives` | Inspect and verify isolation | Authored SVG, browser checked |
| `namespaces/masterclass/chapter-1` | See a different hostname | Authored SVG, browser checked |
| `namespaces/masterclass/chapter-2` | Distinguish three mechanisms | Authored SVG, browser checked |
| `namespaces/masterclass/chapter-3` | Classify the eight views | Authored SVG, browser checked |
| `namespaces/masterclass/chapter-4` | Reference a namespace from a process | Authored SVG, browser checked |
| `namespaces/masterclass/chapter-5` | Choose a namespace tool | Authored SVG, browser checked |
| `namespaces/masterclass/chapter-6` | Change the hostname in one view | Authored SVG, browser checked |
| `namespaces/masterclass/chapter-7` | Read PIDs from each side | Authored SVG, browser checked |
| `namespaces/masterclass/chapter-8` | Compare mount tables | Authored SVG, browser checked |
| `namespaces/masterclass/chapter-9` | Compare network stacks | Authored SVG, browser checked |
| `namespaces/masterclass/chapter-10` | Map user IDs across the boundary | Authored SVG, browser checked |
| `namespaces/masterclass/chapter-11` | Separate IPC resources | Authored SVG, browser checked |
| `namespaces/masterclass/chapter-12` | Change where the cgroup path starts | Authored SVG, browser checked |
| `namespaces/masterclass/chapter-13` | Inspect clocks with namespace offsets | Authored SVG, browser checked |
| `namespaces/masterclass/chapter-14` | Assemble a lab isolation environment | Authored SVG, browser checked |
| `namespaces/masterclass/chapter-15` | See the namespaces a container uses | Authored SVG, browser checked |
| `namespaces/masterclass/chapter-16` | Distinguish pod and container views | Authored SVG, browser checked |
| `namespaces/masterclass/chapter-17` | Layer isolation controls | Authored SVG, browser checked |
| `namespaces/masterclass/chapter-18` | Inspect a failing namespace boundary | Authored SVG, browser checked |
| `namespaces/masterclass/chapter-19` | Observe the correct namespace | Authored SVG, browser checked |
| `namespaces/masterclass/chapter-20` | Test one view at a time | Authored SVG, browser checked |
| `namespaces/masterclass/chapter-21` | Review the isolation boundaries | Authored SVG, browser checked |
| `namespaces/masterclass/chapter-22` | Inspect namespace membership | Authored SVG, browser checked |
| `namespaces/masterclass/chapter-23` | Validate an isolated lab application | Authored SVG, browser checked |
| `namespaces/overview` | Compare host and isolated views | Authored SVG, browser checked |

## Control Groups (cgroups)

| Route | Diagram subject to review | Status |
| --- | --- | --- |
| `cgroups/masterclass/overview` | Organize workloads by resources | Authored SVG, browser checked |
| `cgroups/masterclass/objectives` | Measure and control resources | Authored SVG, browser checked |
| `cgroups/masterclass/chapter-1` | Limit interference between workloads | Authored SVG, browser checked |
| `cgroups/masterclass/chapter-2` | Distinguish resources from visibility | Authored SVG, browser checked |
| `cgroups/masterclass/chapter-3` | Compare hierarchy models | Authored SVG, browser checked |
| `cgroups/masterclass/chapter-4` | Attach a process to a group | Authored SVG, browser checked |
| `cgroups/masterclass/chapter-5` | Compare quota and weight | Authored SVG, browser checked |
| `cgroups/masterclass/chapter-6` | Read memory limits and events | Authored SVG, browser checked |
| `cgroups/masterclass/chapter-7` | Control block-device I/O | Authored SVG, browser checked |
| `cgroups/masterclass/chapter-8` | Limit tasks in a group | Authored SVG, browser checked |
| `cgroups/masterclass/chapter-9` | Control CPU and NUMA placement | Authored SVG, browser checked |
| `cgroups/masterclass/chapter-10` | Inspect extra cgroup controls | Authored SVG, browser checked |
| `cgroups/masterclass/chapter-11` | Follow a unit to its cgroup | Authored SVG, browser checked |
| `cgroups/masterclass/chapter-12` | Set and verify a lab limit | Authored SVG, browser checked |
| `cgroups/masterclass/chapter-13` | Trace Docker run limits | Authored SVG, browser checked |
| `cgroups/masterclass/chapter-14` | Compare requests and limits in Kubernetes | Authored SVG, browser checked |
| `cgroups/masterclass/chapter-15` | Separate EC2 capacity from cgroup limits | Authored SVG, browser checked |
| `cgroups/masterclass/chapter-16` | Read group health counters | Authored SVG, browser checked |
| `cgroups/masterclass/chapter-17` | Find which controller constrained the app | Authored SVG, browser checked |
| `cgroups/masterclass/chapter-18` | Verify a lab resource policy | Authored SVG, browser checked |
| `cgroups/masterclass/chapter-19` | Review group control concepts | Authored SVG, browser checked |
| `cgroups/masterclass/chapter-20` | Select a cgroup inspection tool | Authored SVG, browser checked |
| `cgroups/masterclass/chapter-21` | Verify resource isolation for the app | Authored SVG, browser checked |
| `cgroups/overview` | Apply policies to the workload group | Authored SVG, browser checked |

## Containers

| Route | Diagram subject to review | Status |
| --- | --- | --- |
| `containers/masterclass/overview` | From image to running service | Authored SVG, browser checked |
| `containers/masterclass/objectives` | Build, run and operate containers | Authored SVG, browser checked |
| `containers/masterclass/chapter-1` | Package application dependencies | Authored SVG, browser checked |
| `containers/masterclass/chapter-2` | Compare containers and virtual machines | Authored SVG, browser checked |
| `containers/masterclass/chapter-3` | Combine views and controls | Authored SVG, browser checked |
| `containers/masterclass/chapter-4` | Follow a Docker request | Authored SVG, browser checked |
| `containers/masterclass/chapter-5` | Create a container from an image | Authored SVG, browser checked |
| `containers/masterclass/chapter-6` | Copy up a changed file | Authored SVG, browser checked |
| `containers/masterclass/chapter-7` | Verify the installation | Authored SVG, browser checked |
| `containers/masterclass/chapter-8` | Follow container lifecycle states | Authored SVG, browser checked |
| `containers/masterclass/chapter-9` | Build from a Dockerfile | Authored SVG, browser checked |
| `containers/masterclass/chapter-10` | Separate build and runtime contents | Authored SVG, browser checked |
| `containers/masterclass/chapter-11` | Follow a published port | Authored SVG, browser checked |
| `containers/masterclass/chapter-12` | Persist data in a volume | Authored SVG, browser checked |
| `containers/masterclass/chapter-13` | Provide runtime configuration | Authored SVG, browser checked |
| `containers/masterclass/chapter-14` | Observe both constraints and health | Authored SVG, browser checked |
| `containers/masterclass/chapter-15` | Reduce container privileges | Authored SVG, browser checked |
| `containers/masterclass/chapter-16` | Start Compose services | Authored SVG, browser checked |
| `containers/masterclass/chapter-17` | Push an image to ECR | Authored SVG, browser checked |
| `containers/masterclass/chapter-18` | Verify an image in CI | Authored SVG, browser checked |
| `containers/masterclass/chapter-19` | Connect Kubernetes workload objects | Authored SVG, browser checked |
| `containers/masterclass/chapter-20` | Read container signals | Authored SVG, browser checked |
| `containers/masterclass/chapter-21` | Inspect a stopped container | Authored SVG, browser checked |
| `containers/masterclass/chapter-22` | Review production deployment boundaries | Authored SVG, browser checked |
| `containers/masterclass/chapter-23` | Verify a container lab | Authored SVG, browser checked |
| `containers/masterclass/chapter-24` | Review the container boundaries | Authored SVG, browser checked |
| `containers/masterclass/chapter-25` | Trace the deployed container | Authored SVG, browser checked |
| `containers/masterclass/command-reference` | Select a lifecycle command | Authored SVG, browser checked |
| `containers/overview` | Recognize image, runtime and data | Authored SVG, browser checked |
| `containers/docker` | Run through the Docker engine | Authored SVG, browser checked |
| `containers/images-dockerfiles` | Turn build inputs into an image | Authored SVG, browser checked |
| `containers/ports-volumes` | Connect traffic and persistent data | Authored SVG, browser checked |
| `containers/docker-compose` | Define the services together | Authored SVG, browser checked |
| `containers/podman` | Run a container with Podman | Authored SVG, browser checked |
| `containers/recap` | Verify the completed container flow | Authored SVG, browser checked |

## Linux Automation

| Route | Diagram subject to review | Status |
| --- | --- | --- |
| `automation/masterclass/overview` | Turn recurring work into a verified run | Authored SVG, browser checked |
| `automation/masterclass/objectives` | Plan, execute and observe | Authored SVG, browser checked |
| `automation/masterclass/chapter-1` | Automate a repeatable task | Authored SVG, browser checked |
| `automation/masterclass/chapter-2` | Place automation components | Authored SVG, browser checked |
| `automation/masterclass/chapter-3` | Structure a Bash script | Authored SVG, browser checked |
| `automation/masterclass/chapter-4` | Handle failure deliberately | Authored SVG, browser checked |
| `automation/masterclass/chapter-5` | Skip an already-correct target | Authored SVG, browser checked |
| `automation/masterclass/chapter-6` | Separate options from implementation | Authored SVG, browser checked |
| `automation/masterclass/chapter-7` | Save a repeatable report | Authored SVG, browser checked |
| `automation/masterclass/chapter-8` | Trigger recurring jobs with cron | Authored SVG, browser checked |
| `automation/masterclass/chapter-9` | Activate a service with a timer | Authored SVG, browser checked |
| `automation/masterclass/chapter-10` | Manage a service declaratively | Authored SVG, browser checked |
| `automation/masterclass/chapter-11` | Handle structured data in Python | Authored SVG, browser checked |
| `automation/masterclass/chapter-12` | Run a playbook on selected hosts | Authored SVG, browser checked |
| `automation/masterclass/chapter-13` | Review a Terraform plan | Authored SVG, browser checked |
| `automation/masterclass/chapter-14` | Drive approved EC2 operations | Authored SVG, browser checked |
| `automation/masterclass/chapter-15` | Deploy an image consistently | Authored SVG, browser checked |
| `automation/masterclass/chapter-16` | Trigger a GitHub Actions workflow | Authored SVG, browser checked |
| `automation/masterclass/chapter-17` | Control automation permissions | Authored SVG, browser checked |
| `automation/masterclass/chapter-18` | Test before targeting production | Authored SVG, browser checked |
| `automation/masterclass/chapter-19` | Record and surface failures | Authored SVG, browser checked |
| `automation/masterclass/chapter-20` | Find why a run failed | Authored SVG, browser checked |
| `automation/masterclass/chapter-21` | Verify an automation exercise | Authored SVG, browser checked |
| `automation/masterclass/chapter-22` | Review reliable operations | Authored SVG, browser checked |
| `automation/masterclass/chapter-23` | Verify the automation framework | Authored SVG, browser checked |
| `automation/overview` | Follow the automated run | Authored SVG, browser checked |
| `automation/bash-automation` | Check Bash automation flow | Authored SVG, browser checked |
| `automation/ansible-basics` | Connect Ansible’s components | Authored SVG, browser checked |
| `automation/inventory-ad-hoc` | Target an ad-hoc operation | Authored SVG, browser checked |
| `automation/playbooks` | Review a playbook run | Authored SVG, browser checked |
| `automation/recap` | Verify repeated execution | Authored SVG, browser checked |

## Sections 18–23 verification

The 169 routes in sections 18–23 have one authored SVG each. Chromium rendered each route at 1440×900, 1280×720, 1024×768 and 390×844 in light and dark. Checks covered a populated SVG, label clipping, page overflow, page errors, and keyboard Enlarge and Escape on the first page per section and profile. Desktop contact sheets are under the corresponding /tmp/linux-SECTION-diagrams directory. Baseline 1110 tests passed. After mapping these six sections, 1116 passed and the production build succeeded.

## Sections 24–28 verification

All 149 routes have one authored SVG. Playwright rendered every route at 1440×900, 1280×720, 1024×768 and 390×844 in light and dark. It checked figure presence, clipped labels, horizontal overflow, page errors, and keyboard Enlarge and Escape on the first route in each profile. Desktop contact sheets were reviewed and are saved under /tmp/linux-SECTION-diagrams. Selected behavior was checked against [Bash startup files](https://www.gnu.org/software/bash/manual/html_node/Bash-Startup-Files.html) and [Nginx proxy documentation](https://nginx.org/en/docs/http/ngx_http_proxy_module.html). Minimum mobile label size and a full source audit remain unverified. The test count increased from 1116 to 1121 passing, and the production build succeeded.

## Sections 28–32 verification

Section 28 was rechecked. Sections 29–32 add 116 authored figures. Chromium rendered all 144 routes across desktop, laptop, tablet and mobile profiles in light and dark. The checks covered populated SVGs, label clipping, horizontal overflow, page errors and keyboard Enlarge and Escape on the first page of each profile. Desktop contact sheets are in the corresponding /tmp/linux-SECTION-diagrams folders. The test count rose from 1121 to 1125, and the production build succeeded.

## Resume

Sections 21–32 all have mappings. The remaining gaps in the overall rollout are sections 7–11 and 13–17. Resume at the first Process Management route in THEORY_DIAGRAMS_1_10.md.

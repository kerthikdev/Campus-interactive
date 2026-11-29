# Linux Administration Masterclass — Module 22: Kernel Management

Beginner → Intermediate → Advanced → Production DevOps / Cloud / SRE

**Kernel Management** is the practice of inspecting, configuring, updating, securing, monitoring, and troubleshooting the Linux kernel—the core component responsible for managing hardware, processes, memory, filesystems, devices, and networking.

For DevOps and Cloud Engineers, kernel knowledge becomes essential when working with Docker, Kubernetes, AWS EC2, performance optimization, security, and incident response.

In Module 21, we learned how Linux boots and loads its kernel. In **Module 22**, we will explore what the kernel does after booting, how its internal subsystems work, and how engineers manage kernel-related changes in production.

## Learning objectives

By completing this module, you should be able to:

- Explain kernel architecture and its interaction with applications.
- Inspect the running kernel and installed versions.
- Understand system calls and kernel mode.
- Manage kernel modules and drivers.
- Configure kernel parameters using `sysctl`.
- Understand memory management and the OOM killer.
- Explain cgroups and namespaces in Docker and Kubernetes.
- Diagnose kernel logs, crashes, and performance problems.
- Update kernels safely on Ubuntu and Amazon Linux 2023.
- Understand kernel security, eBPF, tracing, and live patching.
- Implement a production kernel-management and recovery strategy.

## Module 22 syllabus

| Section | Topic                   | Production outcome                          |
| ------- | ----------------------- | ------------------------------------------- |
| 1       | Kernel fundamentals     | Understand kernel responsibilities          |
| 2       | Kernel architecture     | Explain user mode vs kernel mode            |
| 3       | Kernel versions         | Inspect running and installed kernels       |
| 4       | System calls            | Understand how programs interact with Linux |
| 5       | Kernel modules          | Manage drivers and loadable functionality   |
| 6       | Kernel parameters       | Configure runtime behavior with sysctl      |
| 7       | Process scheduling      | Understand CPU scheduling and priorities    |
| 8       | Memory management       | Diagnose memory pressure and OOM            |
| 9       | Cgroups and namespaces  | Understand container isolation              |
| 10      | Filesystems and I/O     | Understand kernel storage operations        |
| 11      | Network stack           | Understand packet handling and tuning       |
| 12      | Kernel updates          | Safely patch and reboot servers             |
| 13      | Kernel security         | Apply hardening controls                    |
| 14      | Kernel monitoring       | Use logs, tracing, and eBPF                 |
| 15      | Kernel failures         | Troubleshoot crashes and regressions        |
| 16      | AWS and Kubernetes      | Apply kernel knowledge in cloud workloads   |
| 17      | Hands-on projects       | Build practical experience                  |
| 18      | Interviews and capstone | Validate production readiness               |

## 1. What is the Linux kernel?

The **Linux kernel** is the core software component that manages access to system resources and provides interfaces that applications use to interact with those resources.

A Linux operating system contains more than just the kernel.

It also includes user-space utilities, libraries, service managers, shells, applications, and configuration.

### 1.1 Linux architecture

**Applications and services**

Python, Django, Docker CLI, Nginx, PostgreSQL

**System libraries and system calls**

glibc and Linux kernel interfaces

Linux kernel

Process scheduler

Memory manager

Virtual filesystem

Network stack

Device drivers

Security subsystem

**Physical or virtual hardware**

CPU, RAM, NVMe/EBS devices, network interfaces

### 1.2 Kernel responsibilities

| Component             | Responsibility                                            | Example                       |
| --------------------- | --------------------------------------------------------- | ----------------------------- |
| Process management    | Schedule processes and threads                            | Multiple Python workers       |
| Memory management     | Allocate memory and manage virtual address spaces         | Application requests RAM      |
| Filesystem management | Organize and access file data                             | Read `/etc/nginx/nginx.conf`  |
| Device drivers        | Communicate with hardware and virtual devices             | NVMe storage                  |
| Networking            | Implement TCP/IP and socket operations                    | HTTP requests                 |
| Security              | Enforce permissions, capabilities, MAC and other controls | Deny unauthorized file access |
| Resource control      | Manage usage and isolation                                | Docker container memory limit |

### Real-world example

Suppose a Django application receives an HTTP request.

The Linux kernel helps:

1. Receive packets through the network interface.
2. Deliver bytes through the TCP socket.
3. Schedule an application worker.
4. Allocate memory.
5. Read application and configuration files.
6. Perform storage operations when required.
7. Transmit the HTTP response.

The Django application does not directly control the physical CPU, NIC, or disk controller. It relies on kernel abstractions and interfaces.

## 2. Kernel space vs user space

Linux separates normal application execution from privileged kernel execution.

### 2.1 User space

Most programs operate in user mode.

Examples:

```
bash
python3
nginx
postgres
docker
```

User-space programs generally cannot directly modify kernel memory or execute privileged hardware instructions.

### 2.2 Kernel space

The kernel executes privileged operations, including:

- Managing page tables.
- Scheduling threads.
- Handling interrupts.
- Managing device drivers.
- Enforcing access controls.
- Processing filesystem and network operations.

### 2.3 What happens when an application reads a file?

Python application

Requests to open /etc/hostname

System call

The process invokes openat() through a library or system interface

Kernel validation

Checks paths, permissions, mounts and applicable policies

VFS and filesystem

Finds the file and retrieves data, potentially through storage I/O

Return to user space

The application receives a file descriptor and can read data

### 2.4 Why separation matters

Without enforced protection between applications and kernel memory, a defect in one program could overwrite operating-system data and affect every process.

This separation provides fault isolation and forms part of the operating system's security model.

It is not absolute protection: kernel vulnerabilities, privileged interfaces, and unsafe drivers can compromise the boundary.

## 3. Understanding kernel versions

The kernel changes over time through security fixes, driver additions, performance improvements, and new features.

### 3.1 Check the running kernel

```
uname -r
```

Example version format:

```
6.8.0-xx-generic
```

Check more information:

```
uname -a
```

```
cat /proc/version
```

### 3.2 Understand version components

A version string often contains:

```
6.8.0-xx-generic
```

| Part                | Meaning                                               |
| ------------------- | ----------------------------------------------------- |
| `6`                 | Upstream major version                                |
| `8`                 | Upstream minor version                                |
| `0`                 | Patch-level component                                 |
| Distribution suffix | Distribution-specific build and packaging information |

Distribution kernels can contain security and bug fixes backported from later upstream versions.

**Important:** A numerically older-looking enterprise kernel is not automatically less secure than a newer upstream kernel. Review the distribution's security advisories and package release metadata.

### 3.3 Running kernel vs installed kernel

These are not necessarily the same.

```
uname -r
```

shows the kernel currently executing.

Installed kernel packages may include other versions.

Ubuntu:

```
dpkg -l 'linux-image*'
```

Amazon Linux 2023:

```
rpm -q kernel
```

### 3.4 Why might they differ?

Suppose you install a new kernel package but do not reboot.

```
Installed kernel:  newer version
Running kernel:    previous version
```

The new kernel normally becomes active only after booting it.

A package update alone does not prove that the running kernel has been replaced.

## 4. System calls — How applications interact with the kernel

A **system call** is a controlled interface through which a process requests functionality from the kernel.

Common Linux system calls include:

| System call              | Purpose                                                 |
| ------------------------ | ------------------------------------------------------- |
| `openat()`               | Open or create files relative to a directory descriptor |
| `read()`                 | Read data                                               |
| `write()`                | Write data                                              |
| `clone()`                | Create tasks with specified sharing behavior            |
| `execve()`               | Execute a program                                       |
| `mmap()`                 | Map memory                                              |
| `socket()`               | Create a socket                                         |
| `connect()`              | Initiate a socket connection                            |
| `accept()` / `accept4()` | Accept incoming connections                             |
| `futex()`                | Support synchronization                                 |

### 4.1 Practical example using `strace`

`strace` observes selected system calls and signals.

Install on Ubuntu:

```
sudo apt install strace
```

On Amazon Linux:

```
sudo dnf install strace
```

Trace file operations:

```
strace -e trace=openat,read,write \
  cat /etc/hostname
```

You will see system calls made while executing the command.

### 4.2 When is `strace` useful?

Suppose an application fails with:

```
Permission denied
```

Use a controlled test:

```
strace -f -e trace=file \
  python3 app.py
```

This can reveal which file operation fails.

For production, be careful: tracing introduces overhead and may expose sensitive filenames, arguments, and application data.

### 4.3 Kernel system calls vs Bash commands

A Bash command such as:

```
mkdir test
```

is not itself a kernel system call.

Bash executes a builtin or external program, which invokes kernel interfaces such as `mkdirat()`.

This distinction is important when troubleshooting application behavior at the operating-system level.

## 5. Kernel module management

Linux supports loadable kernel modules, which add functionality to the kernel without requiring a complete kernel rebuild.

Examples include:

- Device drivers.
- Filesystem drivers.
- Network functionality.
- Virtualization-related components.
- Selected security and monitoring features.

### 5.1 List loaded modules

```
lsmod
```

Example output:

```
Module                  Size  Used by
overlay               212992  2
br_netfilter           32768  0
nf_conntrack          200704  1
```

The actual output varies by kernel and workload.

### 5.2 Inspect a module

```
modinfo overlay
```

Useful fields can include:

```
filename
version
description
license
depends
vermagic
```

### 5.3 Check whether a module is loaded

```
lsmod | grep '^overlay '
```

Note that some kernel functionality may be built into the kernel rather than provided as a separately loaded module.

### 5.4 Load a module

In an appropriate test environment:

```
sudo modprobe overlay
```

`modprobe` resolves module dependencies and uses the kernel module configuration system.

### 5.5 Unload a module

```
sudo modprobe -r MODULE_NAME
```

Do not remove modules that support active networking, storage, container runtimes, or other required services.

A module may refuse to unload while in use.

### 5.6 Persistent module loading

Distributions using `systemd-modules-load` commonly support configuration files under:

```
/etc/modules-load.d/
```

Example:

```
overlay
```

Whether persistent loading is needed depends on the kernel build and application requirements.

### 5.7 Kernel module security

A kernel module executes privileged kernel code.

A malicious or defective module can affect the entire host.

Production practices include:

- Install modules only from trusted sources.
- Prefer vendor-supported kernel packages.
- Control who can load modules.
- Use supported module-signing enforcement when appropriate.
- Avoid unnecessary out-of-tree drivers.
- Test module compatibility before kernel upgrades.

### Real-world example: Docker

Docker commonly depends on kernel functionality related to:

- Namespaces.
- Cgroups.
- Overlay filesystems.
- Networking and NAT.
- Connection tracking.

If required kernel capabilities are missing or incorrectly configured, Docker may fail to start or create containers.

## 6. Kernel parameters and `sysctl`

Kernel parameters control aspects of Linux runtime behavior.

For example:

- Whether IPv4 forwarding is enabled.
- How the kernel manages some virtual memory behavior.
- Certain network queue and buffer limits.
- Selected security restrictions.
- System-wide resource limits.

Many parameters are exposed through `/proc/sys/` and managed using `sysctl`.

### 6.1 Inspect parameters

Show all visible parameters:

```
sysctl -a
```

Search specific settings:

```
sysctl -a 2>/dev/null | grep net.ipv4
```

Inspect one parameter:

```
sysctl vm.swappiness
```

### 6.2 Temporary configuration

For an isolated lab:

```
sudo sysctl -w vm.swappiness=30
```

Verify:

```
sysctl vm.swappiness
```

This changes the running system's parameter and normally does not survive reboot unless persistence is configured.

`vm.swappiness` influences the balance between reclaiming anonymous memory and filesystem cache. It is not simply a percentage of RAM at which swapping begins.

### 6.3 Persistent configuration

Create a drop-in:

```
sudo nano /etc/sysctl.d/90-lab-tuning.conf
```

Example:

```
vm.swappiness = 30
```

Apply the specific file:

```
sudo sysctl -p /etc/sysctl.d/90-lab-tuning.conf
```

Alternatively, `sysctl --system` loads system-wide configuration according to the supported configuration search paths and precedence.

### 6.4 Important configuration locations

```
/etc/sysctl.conf
/etc/sysctl.d/
/usr/lib/sysctl.d/
/run/sysctl.d/
/proc/sys/
```

Different distributions and boot environments may use different defaults and configuration management.

### 6.5 Common parameters

| Parameter                   | Purpose                                       |
| --------------------------- | --------------------------------------------- |
| `vm.swappiness`             | Influences memory reclaim preferences         |
| `vm.max_map_count`          | Limit on memory-mapped areas per process      |
| `vm.dirty_ratio`            | Dirty-memory threshold based on percentage    |
| `vm.dirty_background_ratio` | Threshold influencing background writeback    |
| `fs.file-max`               | System-wide file-handle allocation ceiling    |
| `net.ipv4.ip_forward`       | IPv4 packet forwarding                        |
| `net.core.somaxconn`        | Upper bound relevant to socket listen backlog |
| `kernel.pid_max`            | Upper bound for process IDs                   |

### 6.6 Example: `vm.max_map_count`

Certain search and database applications may require an adequate `vm.max_map_count` value.

Inspect:

```
sysctl vm.max_map_count
```

Change it only if the application documentation and workload requirements justify doing so.

### 6.7 Example: IP forwarding

```
sysctl net.ipv4.ip_forward
```

If enabled:

```
net.ipv4.ip_forward = 1
```

The kernel can forward IPv4 packets, subject to routing and firewall configuration.

This setting can be important for routers, VPNs, and certain container networking architectures.

**Do not disable forwarding blindly on Docker or Kubernetes hosts.**

### 6.8 Production tuning workflow

1

Observe

Measure the actual application problem

2

Form a hypothesis

Identify the suspected kernel limit or behavior

3

Record the baseline

Capture current configuration and metrics

4

Test one change

Apply in a representative staging environment

5

Measure again

Compare latency, errors and resource usage

6

Deploy safely

Use configuration management and rollback

7

Monitor

Check for regressions and unexpected side effects

Avoid copying generic lists of “100 Linux performance tweaks.” Kernel tuning without measurements can worsen reliability or create security weaknesses.

## 7. Kernel process scheduling

Linux uses kernel scheduling mechanisms to decide when runnable tasks execute on available CPUs.

### 7.1 Processes and threads

A process has its own execution context and resources.

Threads within a process can share an address space and other resources while being scheduled as individual tasks.

Inspect processes:

```
ps aux
```

Inspect threads:

```
ps -T -p PID
```

### 7.2 Process priorities

The `nice` value influences priority for ordinary scheduling classes.

Inspect:

```
ps -eo pid,comm,ni,pri --sort=ni
```

Start a CPU-intensive command with lower priority:

```
nice -n 10 command
```

Change the nice value of an existing process, with appropriate permissions:

```
renice 10 -p PID
```

For ordinary scheduling, nice values typically range from `-20` to `19`.

A lower nice value generally increases the task's scheduling weight, but does not guarantee execution time or eliminate all contention.

### 7.3 CPU affinity

CPU affinity controls which logical CPUs a task may execute on.

Inspect:

```
taskset -pc PID
```

On a suitable lab host, start a task restricted to a chosen CPU:

```
taskset -c 0 command
```

The host must actually have CPU 0 available to the task.

### 7.4 Load average

```
uptime
```

Load average incorporates runnable tasks and tasks in uninterruptible sleep.

It is not the same as CPU percentage.

### 7.5 Scheduler pressure

On kernels supporting PSI:

```
cat /proc/pressure/cpu
```

This can help identify CPU contention and scheduling pressure that utilization metrics alone do not fully describe.

### Industry usage

CPU scheduling knowledge is useful when:

- Multiple services compete for CPU.
- Containers receive restricted CPU quotas.
- A latency-sensitive process is affected by batch workloads.
- An EC2 instance is undersized.
- A Kubernetes pod is throttled.

For most production services, adjust resource allocations and workload design before experimenting with advanced scheduling policies.

## 8. Kernel memory management

The Linux kernel uses virtual memory to give processes controlled address spaces.

It maps virtual addresses to physical memory, handles page faults, manages page cache, and reclaims memory when necessary.

### 8.1 Virtual vs physical memory

**Process A**

Virtual address space

**Process B**

Virtual address space

**Kernel memory manager**

Page tables, allocation, reclaim, protection

**Physical RAM and backing storage**

### 8.2 Inspect memory

```
free -h
```

```
cat /proc/meminfo
```

Key values:

| Field          | Interpretation                                                  |
| -------------- | --------------------------------------------------------------- |
| `MemTotal`     | Total reported RAM                                              |
| `MemFree`      | Completely unused memory                                        |
| `MemAvailable` | Estimate available to applications without substantial swapping |
| `Cached`       | Filesystem page-cache-related memory                            |
| `SwapTotal`    | Configured swap                                                 |
| `SwapFree`     | Available swap                                                  |
| `Dirty`        | Modified pages awaiting writeback                               |

### 8.3 Page cache

Linux caches filesystem data in RAM to reduce disk reads.

As a result, seeing low `MemFree` does not automatically indicate a problem.

The kernel can reclaim suitable cached pages when applications need memory.

### 8.4 Swap

Swap provides backing storage for eligible memory pages.

Inspect:

```
swapon --show
```

```
vmstat 1 5
```

Important `vmstat` fields:

- `si`: swap-in activity.
- `so`: swap-out activity.
- `r`: runnable tasks.
- `b`: blocked tasks.
- `wa`: I/O wait accounting.

Sustained swapping combined with poor application latency is more concerning than a small amount of swap already in use.

### 8.5 OOM killer

When memory cannot be allocated or reclaimed adequately, the kernel may invoke an out-of-memory mechanism.

A process can be terminated to free memory.

Inspect events:

```
sudo journalctl -k -b |
grep -Ei 'out of memory|oom|killed process'
```

### 8.6 OOM score

Inspect a process's OOM score:

```
cat /proc/PID/oom_score
```

Inspect adjustment:

```
cat /proc/PID/oom_score_adj
```

Replace `PID` with a real process ID.

The adjustment influences how the process is considered for OOM killing.

Do not set arbitrary extreme values to protect every important process. If all workloads are protected or memory limits are poorly designed, the entire host may become unstable.

### 8.7 System-wide OOM vs cgroup OOM

| Type              | Cause                                                                     |
| ----------------- | ------------------------------------------------------------------------- |
| System-wide OOM   | Host-level memory exhaustion under relevant allocation/reclaim conditions |
| Memory-cgroup OOM | A cgroup exceeds its configured memory constraints                        |

A container can be killed for exceeding its memory limit even while the host still has free RAM.

This is highly relevant to Kubernetes.

### 8.8 Inspect memory pressure

```
cat /proc/pressure/memory
```

PSI can indicate time lost because tasks cannot make progress due to memory pressure.

### Production example

A Kubernetes pod restarts with:

```
Reason: OOMKilled
```

Investigate:

```
kubectl describe pod POD_NAME -n NAMESPACE
```

Review container memory requests, limits, actual usage, and application behavior.

Potential root causes include:

- Memory leak.
- Too many workers.
- Large in-memory data sets.
- Incorrect container limits.
- Unexpected traffic.
- Dependency or caching behavior.

Increasing memory limits may help, but the correct solution depends on evidence.

## 9. Cgroups and namespaces — The kernel behind containers

This section directly connects Linux kernel management to Docker and Kubernetes.

**Containers do not run their own independent Linux kernel on a conventional shared-kernel Linux container host.**

They use kernel mechanisms to isolate workloads and manage resource usage.

### 9.1 Namespaces

Namespaces provide different views of selected operating-system resources.

Common namespace types include:

| Namespace | Isolation purpose                                             |
| --------- | ------------------------------------------------------------- |
| PID       | Process ID visibility                                         |
| NET       | Network devices, addresses, routing and related network state |
| MNT       | Mount points                                                  |
| UTS       | Hostname and domain name                                      |
| IPC       | Selected interprocess communication resources                 |
| USER      | User and group ID mappings                                    |
| CGROUP    | Cgroup hierarchy visibility                                   |
| TIME      | Selected clocks and time namespaces                           |

### 9.2 Practical example

Run a container:

```
docker run --rm alpine:latest hostname
```

The container usually reports its own hostname rather than the host's configured hostname.

This behavior is supported by namespace isolation.

### 9.3 Cgroups

Control groups, or **cgroups**, provide resource accounting and controls for groups of processes.

They can limit or measure:

- CPU usage.
- Memory usage.
- Process counts.
- I/O activity.
- Other supported resource subsystems.

### 9.4 Cgroups v2

Modern Linux systems often use a unified cgroup v2 hierarchy.

Inspect:

```
stat -fc %T /sys/fs/cgroup
```

If cgroup v2 is mounted at that location, the output is commonly:

```
cgroup2fs
```

Inspect:

```
cat /proc/self/cgroup
```

### 9.5 Memory cgroup controls

Within an appropriate cgroup v2 directory:

```
memory.current
memory.max
memory.events
```

These expose current usage, memory limit, and selected memory-related event counters.

### 9.6 CPU controls

Within a cgroup v2 directory:

```
cpu.max
cpu.stat
```

These help describe CPU quota and usage statistics.

### 9.7 Docker connection

Example:

```
docker run --rm \
  --memory=512m \
  --cpus=1 \
  alpine:latest \
  sh -c 'echo Container started'
```

The Docker engine configures resource controls using supported kernel facilities.

### 9.8 Kubernetes connection

Example:

```
resources:
  requests:
    cpu: "250m"
    memory: "256Mi"
  limits:
    cpu: "1"
    memory: "512Mi"
```

Kubernetes uses resource requests for scheduling decisions and enforces supported limits through container runtime and kernel mechanisms.

### 9.9 Why this matters for troubleshooting

Imagine a host with 16 GiB RAM running a container limited to 512 MiB.

The container may encounter a memory limit while the host still has ample RAM available.

Therefore, checking only `free -h` on the host can be misleading.

You must examine both host-level and container-level resource accounting.

## 10. Kernel filesystem and I/O management

The kernel's Virtual Filesystem Switch (VFS) provides common interfaces for accessing different filesystem implementations.

Examples include:

- ext4
- XFS
- Btrfs
- tmpfs
- procfs
- sysfs
- OverlayFS

### 10.1 VFS abstraction

```
Application
    |
open() / read() / write()
    |
Kernel VFS
    |
    +-- ext4
    +-- XFS
    +-- tmpfs
    +-- OverlayFS
    |
Block layer / memory / underlying storage
```

Applications can generally use consistent file-related system calls even though the underlying filesystem implementations differ.

### 10.2 Inspect filesystems

```
findmnt
```

```
lsblk -f
```

```
df -Th
```

### 10.3 Inspect block I/O

```
iostat -xz 1 5
```

### 10.4 Inspect kernel storage messages

```
sudo journalctl -k -b |
grep -Ei 'I/O error|nvme|ext4|xfs'
```

### 10.5 Page cache and writeback

A process may write data into the kernel's page cache before it reaches persistent storage.

Kernel writeback mechanisms later flush modified pages.

Therefore, a successful `write()` does not necessarily mean that the bytes have been made durable on physical storage.

Applications requiring durability use suitable synchronization and transactional mechanisms such as `fsync()`, along with appropriate filesystem and storage guarantees.

This matters for databases, payment processing, and other stateful systems.

### 10.6 Docker OverlayFS

Many Docker storage configurations use OverlayFS to compose image layers and writable container layers.

A basic model:

```
Writable container layer
          |
Read-only image layers
          |
Overlay filesystem view
          |
Container root filesystem
```

Understanding this helps explain container storage behavior, copy-on-write, and why persistent application data should generally use suitable volumes or external storage.

## 11. Linux kernel networking

The Linux kernel implements much of the host's networking stack.

When a server receives a TCP connection, the kernel handles packet processing, connection state, buffering, and socket operations.

### 11.1 Networking path

```
Network interface
       |
Device driver
       |
Kernel packet processing
       |
IP layer and routing
       |
TCP / UDP processing
       |
Socket
       |
Application
```

### 11.2 Inspect networking interfaces

```
ip addr
```

```
ip -s link
```

### 11.3 Inspect routes

```
ip route
```

### 11.4 Inspect TCP connections

```
ss -tn
```

Listening sockets:

```
sudo ss -lntp
```

### 11.5 Inspect network statistics

```
nstat
```

The `nstat` utility is available on many systems through relevant networking tool packages.

### 11.6 Kernel network parameters

Inspect:

```
sysctl net.core.somaxconn
```

```
sysctl net.ipv4.tcp_fin_timeout
```

```
sysctl net.ipv4.ip_local_port_range
```

These parameters influence different parts of networking behavior, but their names should not be treated as complete explanations of their effects.

For example, increasing `somaxconn` does not guarantee higher HTTP request capacity if the application, socket backlog argument, or other constraints remain limiting factors.

### 11.7 Real-world example: Connection backlog

Suppose your application receives a sudden traffic spike.

Potential problems include:

- Application workers processing requests too slowly.
- Accept queue pressure.
- Network or socket resource exhaustion.
- Database connection saturation.
- Load balancer or upstream timeouts.

Investigate with application metrics, `ss`, relevant kernel counters, and workload evidence.

Do not increase every TCP buffer or queue limit without identifying the actual bottleneck.

## 12. Kernel updates and production patching

Kernel maintenance is a reliability and security responsibility.

Updates can fix vulnerabilities and bugs, but they may also affect:

- Device drivers.
- Container runtime compatibility.
- Third-party kernel modules.
- Security monitoring agents.
- Performance characteristics.
- Boot behavior.

### 12.1 Ubuntu kernel updates

Inspect installed kernel packages:

```
dpkg -l 'linux-image*'
```

Review available package updates:

```
sudo apt update
apt list --upgradable
```

Apply approved updates:

```
sudo apt upgrade
```

A production workflow should review what will change before applying packages.

### 12.2 Amazon Linux 2023 kernel updates

Inspect:

```
rpm -q kernel
```

Review package updates:

```
sudo dnf check-update
```

Apply an approved update:

```
sudo dnf upgrade
```

Amazon Linux 2023 has distribution-specific repository and release-version behavior. Follow supported image and package-management practices rather than assuming it behaves exactly like Ubuntu.

### 12.3 Verify running version

Before:

```
uname -r
```

After a planned reboot:

```
uname -r
```

Compare with the expected installed kernel.

### 12.4 Kernel update checklist

Confirm the reason for updating: security advisory, bug, or supported feature

Check filesystem capacity under /boot and the root filesystem

Identify third-party modules and driver compatibility

Test the kernel in a comparable staging environment

Create backups or snapshots and confirm recovery access

Schedule the reboot or instance replacement

Verify the running kernel and systemd services

Verify Docker/Kubernetes and application readiness

Monitor resource usage and errors for regressions

Retain an approved rollback or replacement path

### 12.5 Live kernel patching

Some vendors support applying certain kernel fixes without a traditional reboot.

This is known as **live patching**.

Examples include supported vendor services for Ubuntu and enterprise Linux distributions.

Live patching can reduce downtime, but it has limitations:

- Not every vulnerability or code change is live-patchable.
- Supported kernel versions and configurations are restricted.
- Some updates still require a reboot.
- Third-party modules and compatibility may require special attention.

Live patching reduces certain reboot requirements; it does not eliminate lifecycle patching and maintenance.

### 12.6 Immutable infrastructure

For EC2 autoscaling fleets, a common production approach is to bake a new AMI with a tested kernel rather than manually updating every instance.

```
Kernel/package update
         |
Build new AMI
         |
Run automated tests
         |
Deploy replacement instances
         |
Validate application health
         |
Terminate old instances
```

For stateless services, this can reduce configuration drift and improve rollback.

Stateful systems require additional data protection and migration planning.

## 13. Kernel security and hardening

Kernel security controls protect the host from unauthorized actions and reduce the effects of compromised processes.

### 13.1 Linux Security Modules

The Linux Security Module framework supports security implementations such as SELinux and AppArmor.

Check active security modules where exposed:

```
cat /sys/kernel/security/lsm
```

The path may be unavailable if securityfs is not mounted or access is restricted.

### 13.2 Seccomp

**Seccomp** restricts which system calls a process can make.

It is used in container isolation and other sandboxing architectures.

For example, a container workload may not need certain privileged or uncommon system calls.

Restricting these calls can reduce its attack surface.

Seccomp is not a substitute for filesystem permissions, capabilities, MAC policies, or network filtering.

### 13.3 Kernel hardening parameters

Commonly reviewed settings include:

```
sysctl kernel.kptr_restrict
```

```
sysctl kernel.dmesg_restrict
```

```
sysctl kernel.yama.ptrace_scope
```

Their availability and accepted values depend on the running kernel and enabled security features.

### 13.4 Kernel module loading controls

Some security-sensitive systems restrict module loading after initialization.

Do not blindly apply a permanent module-loading restriction to production hosts.

It can interfere with legitimate driver loading, security tools, and operational maintenance.

### 13.5 Attack surface reduction

Production kernel security typically includes:

- Supported kernel updates.
- Restricted privileged access.
- Reduced Linux capabilities.
- SELinux or AppArmor policies.
- Seccomp profiles.
- Appropriate namespace isolation.
- Protected kernel module loading.
- Secure boot features where supported.
- Monitoring for unexpected privilege use.

A secure host needs complementary protections. Kernel hardening alone cannot compensate for vulnerable applications or stolen cloud credentials.

## 14. Kernel monitoring, tracing, and eBPF

Advanced Linux troubleshooting uses kernel-provided telemetry to understand what processes and devices are doing internally.

### 14.1 Kernel logs

```
sudo journalctl -k -b
```

### 14.2 Previous boot kernel logs

```
sudo journalctl -k -b -1
```

This requires historical journal records.

### 14.3 Process system calls

```
strace -c ls /tmp
```

This summarizes system-call activity during a command.

### 14.4 perf

The Linux `perf` subsystem supports performance event collection and profiling.

Example:

```
perf stat -- sleep 2
```

CPU profiling, when supported and permitted:

```
sudo perf top
```

The required utilities, kernel features, and permissions vary across distributions.

### 14.5 eBPF fundamentals

**Extended Berkeley Packet Filter (eBPF)** is a Linux kernel technology that allows verified programs to run in supported kernel execution contexts.

It is used for:

- Performance observability.
- Networking.
- Tracing.
- Security monitoring.
- Selected packet-processing functions.

### 14.6 eBPF architecture

```
Userspace monitoring tool
          |
Load eBPF program
          |
Kernel verifier
          |
Approved kernel attachment point
          |
Collect events and metrics
          |
Export results to userspace
```

### 14.7 Useful tools

| Tool            | Purpose                                      |
| --------------- | -------------------------------------------- |
| `strace`        | Trace system calls                           |
| `perf`          | Profile CPU and performance events           |
| `bpftrace`      | Dynamic tracing with eBPF                    |
| BCC tools       | Collection of eBPF-based diagnostics         |
| `bpftool`       | Inspect supported BPF objects and facilities |
| `ftrace`        | Kernel function tracing infrastructure       |
| `journalctl -k` | Kernel messages                              |

### 14.8 Example with bpftrace

If installed and supported:

```
sudo bpftrace -e \
  'tracepoint:syscalls:sys_enter_execve { @[comm] = count(); }'
```

This counts selected program-execution system-call events by process command name while the tracing program runs.

Stop with `Ctrl+C` to print the collected counts.

This requires appropriate kernel support and permissions.

### 14.9 Tracing limitations

Kernel tracing can:

- Add overhead.
- Expose sensitive operational information.
- Require elevated privileges.
- Depend on kernel versions and build options.
- Affect a busy production system if probes are poorly designed.

Use established tools and controlled observation windows.

## 15. Kernel troubleshooting — Production incidents

### Incident 1 — Kernel panic after an update

**Symptoms:**

```
Kernel panic - not syncing
VFS: Unable to mount root fs
```

**Possible causes:**

- Incorrect root filesystem specification.
- Missing storage driver.
- Broken initramfs.
- Filesystem corruption.
- Kernel regression.

**Diagnostic approach:**

Inspect the boot console and determine:

1. Which kernel was selected?
2. Which root filesystem was requested?
3. Does the initramfs contain required drivers?
4. Is the volume available?
5. Is a known-good kernel or recovery image available?

**Remediation:** Use a supported rescue method, previous working kernel, or a tested replacement image.

**Prevention:** Stage kernel updates, preserve recovery options, and verify boot plus application readiness after updates.

### Incident 2 — Application killed by OOM

**Symptoms:**

```
Killed process 4321 (python3)
```

Check:

```
sudo journalctl -k -b |
grep -Ei 'oom|killed process'
```

Inspect:

```
free -h
```

```
cat /proc/pressure/memory
```

For systemd services:

```
systemctl show myapp.service \
  -p MemoryCurrent \
  -p MemoryMax
```

**Possible causes:** Memory leak, excessive worker count, host memory exhaustion, or cgroup limits.

**Fix:** Identify the actual cause through process/container metrics and application profiling.

### Incident 3 — Docker fails after a kernel change

**Symptoms:**

```
Docker daemon startup failure
Container networking unavailable
Overlay filesystem errors
```

Inspect:

```
sudo journalctl -u docker -b -n 100
```

```
lsmod | grep -E 'overlay|br_netfilter'
```

```
sudo journalctl -k -b -p err
```

**Possible causes:** Kernel module incompatibility, unsupported storage configuration, networking backend changes, or runtime incompatibility.

**Fix:** Identify the component failure and restore a supported kernel/runtime combination.

### Incident 4 — High CPU but low application throughput

Check:

```
mpstat -P ALL 1 5
```

```
pidstat -u 1 5
```

```
cat /proc/pressure/cpu
```

Investigate whether CPU time is consumed by application threads, system calls, interrupts, or competing workloads.

**Prevention:** Performance baselines, resource isolation, capacity planning, and application profiling.

### Incident 5 — Filesystem suddenly becomes read-only

Check:

```
findmnt -no SOURCE,FSTYPE,OPTIONS /
```

Inspect kernel errors:

```
sudo journalctl -k -b |
grep -Ei 'I/O error|ext4|xfs|read-only'
```

**Possible causes:** Filesystem errors, storage failures, or a deliberately configured read-only mount.

Do not immediately force the filesystem back into read-write mode. Preserve data and investigate the storage failure first.

### Incident 6 — Network packets are being dropped

Inspect:

```
ip -s link
```

```
nstat
```

```
ss -s
```

Check firewall rules and host networking configuration.

High drops may come from interface queues, network configuration, packet filtering, or workload saturation.

**Fix:** Determine precisely where packets are dropped before changing buffers, queue lengths, or sysctl parameters.

### Incident 7 — Kubernetes CPU throttling

Symptoms:

- Pod latency rises.
- CPU usage appears to plateau near its configured limit.
- CPU throttling metrics increase.

Investigate workload CPU requests and limits, cgroup statistics, and Prometheus container metrics.

**Possible fixes:** Adjust resource allocations, improve application performance, or change workload concurrency based on measurements.

The correct solution is not automatically removing all CPU limits.

## 16. Kernel management on AWS EC2

An EC2 Linux instance runs a guest operating-system kernel on AWS-supported virtualized infrastructure.

The kernel manages the guest's processes, memory, storage interfaces, and networking.

### 16.1 AWS-specific kernel considerations

| Component         | Why it matters                                                           |
| ----------------- | ------------------------------------------------------------------------ |
| EC2 instance type | Determines vCPU and memory characteristics                               |
| AMI               | Defines initial OS and kernel configuration                              |
| ENA networking    | Supported enhanced networking driver                                     |
| NVMe              | Storage interface used by relevant EBS and instance-store configurations |
| EBS               | Cloud block storage exposed to the guest                                 |
| CloudWatch        | Infrastructure telemetry                                                 |
| Cloud-init        | Instance initialization                                                  |
| Kernel updates    | Security, performance and compatibility                                  |

### 16.2 Check available drivers

```
lsmod | grep ena
```

```
lsmod | grep nvme
```

Kernel support may be built in, so absence from `lsmod` does not always mean functionality is unavailable.

Inspect hardware-facing interfaces:

```
lspci
```

```
lsblk
```

### 16.3 Example: EBS performance issue

Suppose an EC2 application experiences slow disk writes.

Investigate both sides:

**Inside Linux:**

```
iostat -xz 1 5
```

**Within AWS:**

Review relevant EBS metrics, volume provisioning, and instance EBS throughput constraints.

Performance bottlenecks can exist at either layer.

### 16.4 Recommended EC2 kernel update process

For a production application:

1. Build an updated AMI.
2. Launch a staging instance.
3. Verify kernel boot.
4. Test networking, EBS, and Docker.
5. Test application health.
6. Deploy via a controlled rolling replacement.
7. Observe metrics and logs.
8. Roll back to the previous image if necessary.

This is often more reproducible than applying untested in-place kernel updates across an entire fleet.

## 17. Hands-on kernel management labs

Practice on a disposable Linux VM or test EC2 instance. Kernel configuration, module loading, and boot changes can disrupt connectivity or make a system unbootable.

### Lab 1 — Kernel fundamentals

- Identify the running kernel
- Inspect /proc/version
- List installed kernel packages
- Explain kernel space vs user space
- Inspect the kernel command line

### Lab 2 — Kernel architecture

- Identify process and memory interfaces
- Inspect system calls using strace
- Explain VFS and device drivers
- Inspect /proc and /sys
- Describe application-to-kernel communication

### Lab 3 — Kernel modules

- List loaded kernel modules
- Inspect module metadata using modinfo
- Identify storage and network drivers
- Inspect module-loading configuration
- Document safe module management procedures

### Lab 4 — sysctl configuration

- Inspect existing kernel parameters
- Read vm.swappiness
- Test a temporary parameter change in a lab
- Create a controlled sysctl drop-in
- Restore baseline settings

### Lab 5 — CPU and memory

- Inspect CPU scheduling statistics
- Use pidstat to identify CPU usage
- Inspect /proc/meminfo
- Inspect memory PSI
- Investigate simulated memory pressure

### Lab 6 — Containers and cgroups

- Inspect available namespace types
- Identify cgroup version
- Inspect cgroup memory and CPU files
- Run a resource-limited test container
- Explain a container OOM event

### Lab 7 — Kernel storage and networking

- Inspect supported filesystems
- Monitor block I/O
- Inspect kernel filesystem messages
- Inspect TCP socket statistics
- Identify relevant network sysctl settings

### Lab 8 — Kernel security

- Inspect active LSMs
- Review selected security sysctls
- Understand seccomp filtering
- Review container capabilities
- Document module trust requirements

### Lab 9 — Performance tracing

- Trace a test program using strace
- Inspect available perf tools
- Review eBPF capabilities
- Run a safe tracing example when supported
- Document performance and security overhead

### Lab 10 — Kernel lifecycle capstone

- Record a known-good kernel baseline
- Check update and driver compatibility
- Prepare a snapshot/recovery plan
- Test an approved kernel update
- Verify boot, containers and application readiness

## 18. Kernel management interview questions

Use these questions to review the preceding chapters.

1. What is the Linux kernel?

2. What is the difference between Linux and the Linux kernel?

3. What is kernel space vs user space?

4. What is a system call?

5. How do you check the running kernel version?

6. Why can the installed kernel differ from the running kernel?

7. What is a kernel module?

8. What is the difference between insmod and modprobe?

9. What is sysctl?

10. What is the difference between temporary and persistent sysctl configuration?

11. What is a process scheduler?

12. What does nice control?

13. What is virtual memory?

14. What is the Linux page cache?

15. What is the OOM killer?

16. What is the difference between host OOM and container OOM?

17. What are Linux namespaces?

18. What are cgroups?

19. Why do containers share the host kernel?

20. What is OverlayFS?

21. What is seccomp?

22. What is eBPF?

23. What is live kernel patching?

24. How do you investigate a kernel panic?

25. How do you manage kernel updates on EC2?

## 19. Essential kernel management commands

| Category                     | Commands                                 |
| ---------------------------- | ---------------------------------------- |
| Kernel version               | `uname -r`, `uname -a`                   |
| Kernel details               | `cat /proc/version`, `cat /proc/cmdline` |
| Loaded modules               | `lsmod`                                  |
| Module metadata              | `modinfo`                                |
| Module management            | `modprobe`, `modprobe -r`                |
| Kernel parameters            | `sysctl`, `sysctl -a`                    |
| Persistent sysctl            | `/etc/sysctl.d/*.conf`                   |
| System calls                 | `strace`                                 |
| Performance                  | `perf`, `pidstat`, `mpstat`              |
| Memory                       | `free`, `vmstat`, `/proc/meminfo`        |
| Memory pressure              | `/proc/pressure/memory`                  |
| OOM investigation            | `journalctl -k`, `/proc/PID/oom_score`   |
| Cgroups                      | `/sys/fs/cgroup/`, `/proc/PID/cgroup`    |
| Storage                      | `lsblk`, `iostat`, `findmnt`             |
| Networking                   | `ip`, `ss`, `nstat`                      |
| Kernel logs                  | `dmesg`, `journalctl -k`                 |
| Security                     | `getcap`, `capsh`, `sysctl`              |
| eBPF                         | `bpftrace`, `bpftool`                    |
| Ubuntu kernel packages       | `dpkg -l 'linux-image*'`                 |
| Amazon Linux kernel packages | `rpm -q kernel`                          |
| Boot verification            | `systemctl --failed`, `journalctl -b`    |

## 20. Final capstone — Production Linux kernel management on AWS

### Project objective

Manage the complete kernel lifecycle for an EC2-hosted application, including inspection, configuration, monitoring, updates, troubleshooting, and rollback.

### Architecture

```
                   GitHub Repository
                          |
                 Infrastructure Code
                          |
                   AMI Build Pipeline
                          |
                Updated Linux Kernel
                          |
                   Staging EC2
                          |
             +------------+------------+
             |            |            |
           Boot        Docker       Application
           Test        Test         Health Test
             |            |            |
             +------------+------------+
                          |
                    Approval Gate
                          |
                  Production Rollout
                          |
             +------------+------------+
             |                         |
         CloudWatch                Kernel Logs
             |                         |
             +------------+------------+
                          |
                  Monitoring & Alerts
                          |
                 Rollback if Needed
```

### Implementation tasks

1. Launch a disposable Ubuntu or Amazon Linux 2023 EC2 instance.
2. Record its running kernel version and installed kernel packages.
3. Inspect loaded modules and relevant drivers.
4. Identify the kernel facilities used by Docker.
5. Inspect active memory and CPU cgroup controls.
6. Record baseline CPU, memory, disk, and network metrics.
7. Inspect relevant security sysctl values.
8. Create a reviewed, non-disruptive sysctl configuration.
9. Test a kernel update on a staging instance.
10. Verify successful reboot and application readiness.
11. Inspect kernel logs for new warnings or errors.
12. Test Docker networking and persistent storage.
13. Document recovery through a known-good kernel or AMI.
14. Create a kernel incident runbook.
15. Automate validation through the deployment pipeline.

### Production readiness criteria

You should be able to:

- Explain how Linux applications interact with the kernel.
- Manage supported kernel modules.
- Identify the difference between runtime and persistent kernel parameters.
- Troubleshoot CPU, memory, network, and storage kernel issues.
- Explain cgroups and namespaces in Docker and Kubernetes.
- Investigate OOM kills and kernel panics.
- Use kernel logs and diagnostic tracing tools appropriately.
- Apply kernel security updates with controlled downtime and recovery.
- Verify kernel and application compatibility after upgrades.

**Key engineering principle:** Kernel management is about maintaining a secure, stable, and measurable operating-system foundation. Every kernel change must be justified, tested, observable, and recoverable.

**Next module: Module 23 — Linux Troubleshooting & Incident Response** — diagnosing complex production outages using logs, metrics, kernel evidence, network diagnostics, root cause analysis, recovery procedures, and post-incident reviews.

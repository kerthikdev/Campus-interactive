# Linux Administration Masterclass — Module 30: Control Groups (cgroups)

Beginner → Intermediate → Advanced → Production DevOps / Kubernetes / Cloud / SRE

**Linux Control Groups (cgroups)** are kernel mechanisms that organize processes into hierarchical groups so their resource consumption can be **measured, controlled, prioritized, and limited**.

Cgroups are fundamental to resource management in Linux, Docker, containerd, Kubernetes, and systemd.

In Module 29, we learned how Linux namespaces isolate what processes can see. In Module 30, we will learn how cgroups control **how many resources those processes can consume**.

Consider an AWS EC2 instance with 8 GiB RAM and 4 vCPUs running three services:

```
                   Linux EC2 Host
                    4 vCPUs / 8 GiB RAM
                            |
               +------------+------------+
               |            |            |
            Web API     Background     Monitoring
                         worker          agent
               |            |            |
           2 GiB RAM     3 GiB RAM      512 MiB
           2 CPUs        1 CPU         CPU weight
               |            |            |
               +------------+------------+
                            |
                     Linux Kernel
                        cgroups
```

These are illustrative resource policies, not guaranteed simultaneous resource reservations.

Without appropriate resource controls, a memory-hungry background job could create memory pressure that affects the web API. With correctly configured cgroups, you can constrain the worker, allocate relative CPU priorities, and observe each workload independently.

**Important:** Cgroups do not create new CPU cores or physical RAM. They regulate access to resources that already exist.

## What you'll master

| Section | Topic                 | Practical outcome                        |
| ------- | --------------------- | ---------------------------------------- |
| 1       | Cgroup fundamentals   | Explain resource isolation               |
| 2       | Namespaces vs cgroups | Understand container architecture        |
| 3       | Cgroups v1 vs v2      | Recognize Linux implementations          |
| 4       | Kernel architecture   | Understand hierarchical resource control |
| 5       | Cgroup filesystem     | Inspect resource controls                |
| 6       | CPU controller        | Configure quotas, weights, and affinity  |
| 7       | Memory controller     | Understand reclaim, limits, and OOM      |
| 8       | I/O controller        | Manage disk bandwidth and IOPS           |
| 9       | PIDs controller       | Prevent runaway task creation            |
| 10      | Cpuset controller     | Control CPU and NUMA placement           |
| 11      | Other controllers     | Understand specialized resource control  |
| 12      | systemd integration   | Manage service resources safely          |
| 13      | Docker                | Configure container limits               |
| 14      | Kubernetes            | Understand requests, limits, and QoS     |
| 15      | AWS EC2               | Relate cgroups to instance capacity      |
| 16      | Monitoring and PSI    | Detect pressure and throttling           |
| 17      | Troubleshooting       | Diagnose resource-related incidents      |
| 18      | Practical labs        | Practice safe resource isolation         |
| 19      | Interviews            | Prepare for production engineering roles |
| 20      | Final capstone        | Design and verify workload isolation     |

## 1. What problem do cgroups solve?

Linux runs many processes simultaneously.

For example:

```
PID 1      systemd
PID 850    nginx
PID 1200   postgres
PID 1450   python
PID 1700   backup-worker
PID 1900   monitoring-agent
```

All of these processes compete for finite resources:

- CPU processing time.
- Physical memory.
- Storage bandwidth and IOPS.
- Process and thread slots.
- Other kernel-managed resources.

Without group-level controls, an application can consume enough resources to degrade other workloads.

### 1.1 Example: Backup job affects the web server

Suppose:

```
EC2 instance:
    2 vCPUs
    4 GiB RAM

Web application:
    Normally uses 1 GiB RAM

Backup worker:
    Suddenly attempts 5 GiB RAM
```

Potential consequences include:

- Severe memory pressure.
- Swap activity.
- Slow response times.
- Out-of-memory kills.
- Failed background jobs.
- Application unavailability.

A properly chosen memory limit on the backup worker can constrain its memory usage and localize certain failure conditions.

But the backup worker may then be terminated when it exceeds the limit.

**Resource isolation trades unrestricted consumption for more predictable failure boundaries.**

### 1.2 Four core cgroup capabilities

| Capability     | What it means                          | Example                       |
| -------------- | -------------------------------------- | ----------------------------- |
| Accounting     | Measure resource usage                 | This service uses 310 MiB     |
| Limiting       | Establish a maximum                    | Worker limited to 512 MiB     |
| Prioritization | Allocate resources under contention    | API has higher CPU weight     |
| Placement      | Restrict eligible CPUs or memory nodes | Workload executes on CPUs 2–3 |

Not every controller supports every type of operation.

### 1.3 Production applications

Cgroups are used to:

- Limit memory used by containers.
- Apply Kubernetes CPU limits.
- Prevent excessive process creation.
- Allocate CPU priority to critical services.
- Control selected block-device I/O.
- Observe resource usage by workload.
- Protect host stability.
- Improve multi-tenant resource management.

## 2. Namespaces vs cgroups

This is one of the most important interview distinctions.

| Feature          | Linux namespaces                    | Linux cgroups                                     |
| ---------------- | ----------------------------------- | ------------------------------------------------- |
| Primary function | Isolate resource views              | Account for and control resource usage            |
| Process IDs      | Separate PID numbering              | Limit task count through pids controller          |
| Networking       | Separate network stacks             | Not a replacement for network namespace isolation |
| Memory           | Does not directly impose RAM limits | Memory usage accounting and controls              |
| CPU              | Does not directly impose CPU quota  | CPU weights, quotas and placement controls        |
| Filesystem       | Separate mount views                | Selected I/O resource controls                    |
| Docker usage     | Resource-view isolation             | Resource accounting and constraints               |
| Kubernetes usage | Pod/container isolation             | Resource enforcement                              |

### Example: Two containers

```
                 Linux Host
                     |
               Shared Kernel
                     |
       +-------------+-------------+
       |                           |
   Container A                  Container B
       |                           |
   PID namespace               PID namespace
   NET namespace               NET namespace
   MNT namespace               MNT namespace
       |                           |
   Cgroup A                     Cgroup B
       |                           |
   memory.max=512M             memory.max=1G
   CPU quota=1                 CPU quota=2
```

Namespace membership and cgroup membership are separate concepts. A process may share a namespace with another process while belonging to a different cgroup.

**Remember:**

- Namespaces answer: *What system resources can this process see?*
- Cgroups answer: *How can this process use resources, and how much can it consume?*

## 3. Cgroups v1 vs cgroups v2

Linux has two major cgroup interface generations.

### 3.1 Cgroups v1

Cgroups v1 uses controller-specific hierarchies.

A system might expose separate hierarchies for:

```
CPU controller
Memory controller
Block I/O controller
PIDs controller
```

A workload's membership could differ across these hierarchies.

### 3.2 Cgroups v2

Cgroups v2 uses a **unified hierarchy** with consistent rules for organizing processes and delegating controllers.

The unified hierarchy is generally preferable for modern Linux systems, although older environments and particular deployments may still use v1 or hybrid configurations.

The Linux kernel documents the v2 hierarchy, controllers, resource controls, and delegation rules. 

[image](https://www.google.com/s2/favicons?domain=https://docs.kernel.org\&sz=32)

The Linux Kernel documentation



### 3.3 Comparison

| Feature             | cgroups v1                                 | cgroups v2                         |
| ------------------- | ------------------------------------------ | ---------------------------------- |
| Hierarchy           | Multiple controller hierarchies            | Unified hierarchy                  |
| Interface mount     | `cgroup`                                   | `cgroup2`                          |
| CPU quota           | `cpu.cfs_quota_us` and `cpu.cfs_period_us` | `cpu.max`                          |
| CPU weight          | `cpu.shares`                               | `cpu.weight`                       |
| Memory limit        | `memory.limit_in_bytes`                    | `memory.max`                       |
| Memory usage        | `memory.usage_in_bytes`                    | `memory.current`                   |
| Block I/O limits    | Controller-specific legacy files           | `io.max`                           |
| Process limit       | `pids.max`                                 | `pids.max`                         |
| Preferred direction | Legacy support                             | Modern unified resource management |

### 3.4 Detect your cgroup version

Run:

```
stat -fc %T /sys/fs/cgroup
```

If you see:

```
cgroup2fs
```

the filesystem mounted at that path is cgroup v2.

If you see:

```
tmpfs
```

you may be looking at a v1 or hybrid arrangement. Inspect mounts before concluding.

```
findmnt -t cgroup,cgroup2
```

For the unified hierarchy:

```
findmnt /sys/fs/cgroup
```

### 3.5 Inspect available controllers

On cgroups v2:

```
cat /sys/fs/cgroup/cgroup.controllers
```

Illustrative output:

```
cpuset cpu io memory hugetlb pids rdma misc
```

The list varies by kernel configuration and runtime environment.

### 3.6 Should you switch a production host to v2?

Do not change the cgroup mode just to follow a tutorial.

Switching hierarchy modes can affect systemd, Docker, Kubernetes, container runtimes, monitoring agents, and security tools.

Validate compatibility in a staging environment first.

## 4. How cgroups work internally

### 4.1 Cgroups are hierarchical

A cgroup is part of a tree of groups.

On a systemd-managed host, a simplified hierarchy might look like:

```
/sys/fs/cgroup/
|
+-- system.slice/
|   |
|   +-- nginx.service/
|   |
|   +-- ssh.service/
|   |
|   +-- docker.service/
|
+-- user.slice/
|   |
|   +-- user-1000.slice/
|
+-- machine.slice/
    |
    +-- workload.scope/
```

The exact hierarchy differs by distribution and workload manager.

### 4.2 Parent-child resource constraints

Suppose a parent group is limited to 2 GiB RAM.

```
Parent cgroup
memory.max = 2 GiB
       |
       +-- Child A
       |   memory.max = 1 GiB
       |
       +-- Child B
           memory.max = 1.5 GiB
```

Child A and Child B cannot both consume their maximum at the same moment if their combined usage exceeds the parent's enforced budget.

The parent limit still applies to the aggregate hierarchy.

**A child cannot escape a stricter ancestor limit simply because its own configured limit is higher.**

### 4.3 Which cgroup does a process belong to?

Inspect your shell:

```
cat /proc/self/cgroup
```

A cgroups v2 example:

```
0::/user.slice/user-1000.slice/session-3.scope
```

Interpretation:

- `0` identifies the unified hierarchy in the procfs format.
- The empty controller field corresponds to cgroups v2.
- The final path indicates the process's cgroup relative to its visible cgroup hierarchy.

### 4.4 Where are cgroup controls stored?

Linux exposes them through a virtual filesystem, generally mounted at:

```
/sys/fs/cgroup
```

These are kernel interfaces, not ordinary persistent text files.

For example:

```
cat /sys/fs/cgroup/cgroup.controllers
```

and:

```
cat /sys/fs/cgroup/cgroup.subtree_control
```

The second file identifies controllers enabled for distribution to immediate child cgroups.

### 4.5 Important files

| File                     | Purpose                                    |
| ------------------------ | ------------------------------------------ |
| `cgroup.procs`           | Processes in the cgroup                    |
| `cgroup.threads`         | Tasks/threads in relevant configurations   |
| `cgroup.controllers`     | Available controllers                      |
| `cgroup.subtree_control` | Controllers enabled for child cgroups      |
| `cgroup.events`          | Population and other state indicators      |
| `cgroup.stat`            | Cgroup-level statistics                    |
| `cgroup.freeze`          | Freeze or thaw eligible cgroup tasks       |
| `cgroup.kill`            | Terminate a cgroup subtree where supported |

Not every file is present on every system or in every hierarchy location.

### 4.6 Important architecture rule: No internal processes

Cgroups v2 has a domain-controller constraint commonly described as the **no internal processes rule**.

In simplified terms, when distributing domain resources to children, a non-root parent must normally be an organizational node rather than simultaneously hosting ordinary processes.

This helps make hierarchical resource distribution consistent.

Threaded subtree configurations introduce additional rules and exceptions.

### 4.7 Why direct manipulation can fail

You may try to create a cgroup directory and write:

```
echo '+cpu' > cgroup.subtree_control
```

and receive:

```
Device or resource busy
```

or:

```
Operation not permitted
```

Possible reasons include hierarchy constraints, missing delegation, controller availability, an occupied parent cgroup, or a read-only mount.

**On systemd-managed servers, prefer systemd resource-control interfaces rather than manually modifying system-owned cgroup directories.**

## 5. CPU controller — Quotas, weights, and throttling

The CPU controller regulates how processor time is shared or constrained among groups of processes.

There are three concepts you must distinguish:

1. **CPU quota:** A bandwidth cap over a period.
2. **CPU weight:** A relative share under contention.
3. **CPU affinity / cpuset:** Which CPUs a workload may execute on.

These are not interchangeable.

### 5.1 CPU quota with `cpu.max`

Cgroups v2 uses:

```
cpu.max
```

Example:

```
50000 100000
```

This represents:

```
Quota:  50,000 microseconds
Period: 100,000 microseconds
```

The group has a CPU-time budget equal to an average of **0.5 logical CPU** over the scheduling period.

Another example:

```
200000 100000
```

represents an average budget of two logical CPUs over the period.

### CPU quota calculator

Understand CPU bandwidth limits

Quota (microseconds)

Period (microseconds)

Average CPU bandwidth budget

# 0.50 CPUs

50% of one logical CPU's time budget

This ratio describes CPU-time bandwidth, not CPU pinning or guaranteed continuous execution. Actual kernel-enforced ranges and available capacity still apply.

### 5.2 CPU quotas do not pin processes

A workload with a CPU quota equal to one CPU may execute on several eligible logical CPUs.

For example, four busy threads could run simultaneously for part of the period and then be throttled when the group's CPU-time budget is exhausted.

Therefore:

`--cpus=1`** does not necessarily mean the container always runs on CPU 0.**

### 5.3 Unlimited CPU quota

Example:

```
max 100000
```

This means no CPU bandwidth quota is enforced by that cgroup's `cpu.max` setting.

Other constraints, ancestor cgroups, available processors, and scheduling policies may still limit the workload.

### 5.4 CPU weights

Cgroups v2 uses:

```
cpu.weight
```

Its normal range is 1–10000.

The default commonly is 100.

Weights influence relative CPU distribution **when competing groups are runnable and there is contention**.

Example:

```
API group:
cpu.weight = 200

Worker group:
cpu.weight = 100
```

When they compete under comparable conditions for the same available CPUs, the API group has a higher relative weight.

This does **not** mean the API always receives exactly twice as much CPU in all situations.

### 5.5 Quota vs weight

| Question                                  | CPU quota                      | CPU weight                         |
| ----------------------------------------- | ------------------------------ | ---------------------------------- |
| Sets an upper CPU bandwidth budget?       | Yes                            | No                                 |
| Sets relative priority during contention? | Not its main role              | Yes                                |
| Can cause throttling?                     | Yes                            | Not bandwidth throttling by itself |
| Allows use of idle spare capacity?        | Only within quota              | Generally yes                      |
| Typical use                               | Constrain noisy background job | Prioritize critical service        |

### 5.6 CPU throttling

A cgroup can be throttled when it uses its configured CPU quota for the period.

Inspect:

```
cpu.stat
```

Typical fields include:

```
usage_usec
user_usec
system_usec
nr_periods
nr_throttled
throttled_usec
```

Example:

```
nr_periods 5000
nr_throttled 1250
```

This means the group experienced throttling in 1,250 bandwidth enforcement periods, out of 5,000 recorded periods.

It does **not** directly mean 25% of the group's total CPU demand was lost.

### 5.7 Why CPU throttling matters

Consider a Python API:

```
CPU limit: 0.5 CPU
Traffic suddenly increases
Multiple workers become runnable
CPU quota is consumed
Workers are throttled
Request latency increases
```

The host might still have idle CPU resources.

But the container cannot exceed its own quota.

This can produce a confusing situation:

```
EC2 CPU utilization: 45%
Application latency: high
Container CPU throttling: high
```

The problem may be the workload's configured CPU limit rather than the underlying EC2 CPU capacity.

### 5.8 Production decision

Use CPU quotas when you need predictable upper bounds.

Use weights when you want relative prioritization while preserving access to spare CPU capacity.

Many services benefit from careful limits, but aggressive CPU quotas can harm latency-sensitive applications.

## 6. Memory controller — Usage, pressure, and OOM

Memory management is one of the most important cgroup topics.

Cgroups v2 exposes several independent memory controls.

### 6.1 Important memory files

| File                  | Meaning                                           |
| --------------------- | ------------------------------------------------- |
| `memory.current`      | Current accounted memory usage                    |
| `memory.max`          | Hard memory limit                                 |
| `memory.high`         | Throttling/reclaim threshold                      |
| `memory.low`          | Best-effort reclaim protection                    |
| `memory.min`          | Stronger reclaim protection subject to conditions |
| `memory.events`       | Memory pressure and OOM-related event counters    |
| `memory.stat`         | Detailed memory accounting                        |
| `memory.swap.current` | Current swap usage                                |
| `memory.swap.max`     | Maximum swap usage                                |
| `memory.peak`         | Recorded peak usage, on supported kernels         |

The kernel's cgroup v2 documentation distinguishes memory protection, high-threshold reclaim, and hard limits. 

[image](https://www.google.com/s2/favicons?domain=https://www.kernel.org\&sz=32)

The Linux Kernel documentation



### 6.2 `memory.max` — Hard memory limit

Example:

```
memory.max = 536870912
```

This is 512 MiB.

When a cgroup cannot remain within its hard memory limit through reclaim or other supported mechanisms, an OOM condition may occur.

The kernel may kill one or more processes in the affected cgroup.

### 6.3 What is accounted as memory?

Memory usage is not only a process's heap.

It can include relevant categories such as:

- Anonymous memory.
- File-backed page cache.
- Kernel memory.
- Socket memory.
- Other supported accounting categories.

This helps explain why a container's cgroup memory usage may differ from one process's RSS.

### 6.4 `memory.high` — Reclaim pressure threshold

Example:

```
memory.high = 402653184
```

Approximately 384 MiB.

Crossing this threshold can cause direct memory reclaim and throttling pressure.

Unlike `memory.max`, it is intended as a pressure-control mechanism rather than a hard OOM boundary.

A workload may temporarily exceed `memory.high`.

### 6.5 `memory.low` and `memory.min`

These parameters are about **memory protection**, not maximum usage.

- `memory.low` provides best-effort protection from reclaim.
- `memory.min` provides stronger protection from reclaim, subject to effective protection and system constraints.

They are not the same as allocating or pre-reserving physical memory.

### 6.6 Visual comparison

```
Memory usage increases
           |
           v
memory.low / memory.min
           |
   Reclaim protection
           |
           v
memory.high threshold
           |
   Increased reclaim pressure
           |
           v
memory.max boundary
           |
   Reclaim attempts / possible cgroup OOM
```

This is a conceptual ordering. These values do not have to be configured together, and effective behavior depends on hierarchy, global pressure, and kernel conditions.

### 6.7 `memory.events`

Inspect:

```
cat memory.events
```

Illustrative output:

```
low 0
high 145
max 7
oom 2
oom_kill 1
oom_group_kill 0
```

| Field            | Interpretation                                                       |
| ---------------- | -------------------------------------------------------------------- |
| `low`            | Reclaim occurred despite low-protection expectations                 |
| `high`           | Usage crossed high threshold and triggered relevant reclaim handling |
| `max`            | Usage approached/exceeded hard-limit enforcement conditions          |
| `oom`            | Count of OOM events recorded                                         |
| `oom_kill`       | Count of processes killed through OOM handling                       |
| `oom_group_kill` | Group OOM-kill events when applicable                                |

These are event counters, not percentages.

### 6.8 Host OOM vs cgroup OOM

| Host-level OOM                                         | Memory-cgroup OOM                           |
| ------------------------------------------------------ | ------------------------------------------- |
| Memory exhaustion at host or relevant allocation scope | Memory pressure within a constrained cgroup |
| May affect unrelated services                          | Often confined to affected workload         |
| Diagnose whole-system conditions                       | Diagnose cgroup limits and workload memory  |
| May be affected by global reclaim                      | May occur even if host RAM is available     |

### 6.9 Example incident

```
Host RAM:              16 GiB
Host available memory:  7 GiB

Container limit:      512 MiB
Container peak usage:  560 MiB
Container status:      OOMKilled
```

The container can fail even when the host has substantial free memory.

**This is expected behavior when the container exceeds its enforced memory budget and reclaim cannot satisfy the allocation.**

### 6.10 What should you do?

Investigate:

1. Is the limit too low for the legitimate workload?
2. Did memory usage regress after a deployment?
3. Is there a memory leak?
4. Is worker concurrency excessive?
5. Is file cache or kernel memory significant?
6. Does the workload need additional memory, or should it be optimized?

Increasing a memory limit without determining the cause may shift the problem from the container to the entire host.

## 7. I/O controller — Storage resource control

The I/O controller regulates selected block I/O behavior for groups of processes.

It can be useful when a noisy background job competes with a latency-sensitive database on shared storage.

### 7.1 Important cgroup v2 I/O files

| File          | Purpose                                      |
| ------------- | -------------------------------------------- |
| `io.stat`     | Per-device I/O statistics                    |
| `io.max`      | Per-device bandwidth and IOPS limits         |
| `io.weight`   | Relative weight for supported I/O scheduling |
| `io.pressure` | I/O pressure information, when available     |
| `io.latency`  | Latency-related control, where supported     |

Not all controllers and features work equally across storage devices, filesystems, and I/O schedulers.

### 7.2 `io.max` example

Suppose the block device's major:minor number is:

```
259:0
```

An illustrative control:

```
259:0 rbps=10485760 wbps=10485760
```

This requests per-device read and write limits of 10 MiB/s.

Other supported fields include:

```
riops
wiops
```

for read and write IOPS.

### 7.3 Why major:minor matters

Block devices are identified inside the kernel using major and minor device numbers.

Inspect:

```
lsblk -o NAME,MAJ:MIN,SIZE,TYPE,MOUNTPOINTS
```

Example:

```
NAME         MAJ:MIN SIZE TYPE MOUNTPOINTS
nvme0n1      259:0    30G disk
└─nvme0n1p1  259:1    30G part /
```

The actual device targeted by I/O accounting and limits depends on storage layering and the kernel I/O path.

Do not assume that a filesystem path always corresponds directly to the visible top-level disk without inspecting the storage stack.

### 7.4 Production example

```
Database application
       |
       +-- Requires low write latency
       |
Backup worker
       |
       +-- Performs large sequential reads/writes
       |
Shared EBS-backed storage
```

An I/O bandwidth cap on the backup worker may reduce its impact on database performance.

But an incorrectly low limit may cause backups to miss their recovery point objectives.

### 7.5 I/O limits vs AWS EBS limits

The Linux I/O controller cannot increase your EBS volume's provisioned IOPS or throughput.

You have at least two different constraints:

```
Application
    |
Linux cgroup I/O controls
    |
Linux block layer
    |
EC2 instance EBS performance constraints
    |
EBS volume provisioned performance
```

Troubleshooting requires checking all relevant layers.

## 8. PIDs controller — Limit process and thread creation

The pids controller restricts the number of tasks belonging to a cgroup subtree.

It helps prevent uncontrolled process or thread creation.

### 8.1 Common files

```
pids.current
pids.max
pids.events
```

### 8.2 Example

```
pids.max = 100
```

This sets a limit of 100 counted tasks across the applicable cgroup subtree.

The pids controller counts kernel tasks, including threads—not just the number of process rows you see in a simple `ps` listing.

### 8.3 Why this matters

Consider a faulty application repeatedly creating new processes or threads.

```
Worker creates 10 tasks
        |
Creates 100 tasks
        |
Creates 1,000 tasks
        |
Creates 10,000 tasks
```

Without suitable controls, this could exhaust PID/task-related resources and affect the wider host.

With a pids limit, further creation attempts can fail once the enforced limit is reached.

### 8.4 Example failure

An application may report:

```
Resource temporarily unavailable
```

during task creation.

Possible cause:

```
pids.current has reached pids.max
```

But similar errors can also occur because of other process, thread, or resource limits.

### 8.5 Inspect the current task count

Within a cgroup:

```
cat pids.current
```

Check limit:

```
cat pids.max
```

Check events:

```
cat pids.events
```

The kernel documents task-count semantics and the relevant failure behavior. 

[image](https://www.google.com/s2/favicons?domain=https://docs.kernel.org\&sz=32)

The Linux Kernel documentation



### 8.6 Why set a sensible limit?

If the limit is too low, legitimate applications may fail to create worker threads or child processes.

This can affect:

- Java thread pools.
- Python multiprocessing.
- Database worker processes.
- Nginx workers.
- Build systems.
- Container runtimes.

Use observed workload requirements plus operational headroom.

## 9. Cpuset controller — CPU and NUMA placement

The `cpuset` controller restricts the CPUs and memory nodes on which tasks may execute or allocate memory.

### 9.1 CPU quota vs CPU placement

These are different.

**Quota example:**

```
CPU quota = 1 CPU
```

The process may use an average budget equivalent to one CPU, potentially distributed across eligible CPUs.

**Cpuset example:**

```
cpuset.cpus = 2-3
```

The process is restricted to logical CPUs 2 and 3, assuming those CPUs are available and allowed by parent cgroups and other constraints.

### 9.2 Important files

```
cpuset.cpus
cpuset.cpus.effective
cpuset.mems
cpuset.mems.effective
```

### 9.3 Why effective values matter

A child cgroup's configured CPUs may be further restricted by an ancestor or by available online CPUs.

Inspect:

```
cat cpuset.cpus.effective
```

This shows the effective CPU set.

### 9.4 NUMA fundamentals

NUMA means **Non-Uniform Memory Access**.

On systems with multiple NUMA nodes, memory access latency can depend on which processor and memory node are involved.

Cpuset can help align CPU execution and memory placement for workloads sensitive to locality.

### 9.5 When is cpuset useful?

- Performance-sensitive workloads.
- Certain high-throughput network applications.
- Dedicated CPU workloads.
- NUMA-aware databases.
- Specialized compute jobs.

### 9.6 Trade-offs

Restricting a workload to specific CPUs can improve predictability in some environments but reduce scheduling flexibility or create hot spots.

Do not pin ordinary workloads to CPUs without measuring the result.

## 10. Other cgroup v2 controls

The core CPU, memory, I/O, pids, and cpuset controllers cover most day-to-day DevOps work.

Additional kernel facilities may include:

| Controller/feature | Purpose                                            |
| ------------------ | -------------------------------------------------- |
| `hugetlb`          | Accounting/control of huge-page usage              |
| `rdma`             | Resource restrictions for supported RDMA devices   |
| `misc`             | Miscellaneous resource accounting and limits       |
| Cgroup freezer     | Suspend and resume execution of tasks in a subtree |
| Cgroup BPF hooks   | Enforce selected policies and gather telemetry     |
| PSI                | Measure CPU, memory, and I/O pressure              |

Some functionality is version-, kernel-, or hardware-dependent.

### 10.1 Freezer

Where supported:

```
cgroup.freeze
```

Writing the appropriate value can freeze or thaw a cgroup subtree.

Freezing is not the same as terminating a process or performing a clean application shutdown.

### 10.2 Cgroup BPF

eBPF programs can attach to supported cgroup hooks for selected networking or access-control behavior.

This is used in advanced networking, security, and observability systems.

It does not replace the need for properly configured resource controllers.

## 11. systemd and cgroups — How Linux manages service resources

On most modern Linux servers, **systemd owns and manages the primary cgroup hierarchy**.

This is why you should normally configure production service resource controls through systemd rather than directly writing into `/sys/fs/cgroup`.

### 11.1 The relationship

```
                   systemd (PID 1)
                         |
                 Cgroup hierarchy
                         |
        +----------------+----------------+
        |                |                |
    nginx.service     api.service     worker.service
        |                |                |
      Workers         API workers      Job workers
        |                |                |
     CPUWeight       CPUQuota          MemoryMax
     MemoryHigh      MemoryHigh        TasksMax
```

systemd maps service resource-control properties to kernel cgroup controller interfaces. 

[image](https://www.google.com/s2/favicons?domain=https://www.freedesktop.org\&sz=32)

freedesktop.org



### 11.2 Inspect running services

```
systemctl status nginx.service
```

Inspect the service's cgroup path:

```
systemctl show nginx.service -p ControlGroup
```

Example:

```
ControlGroup=/system.slice/nginx.service
```

For a system running cgroups v2, resource files may exist under:

```
/sys/fs/cgroup/system.slice/nginx.service/
```

### 11.3 Inspect current service resource settings

```
systemctl show nginx.service \
  -p CPUAccounting \
  -p CPUWeight \
  -p CPUQuotaPerSecUSec \
  -p MemoryAccounting \
  -p MemoryHigh \
  -p MemoryMax \
  -p TasksMax
```

Some displayed properties use systemd's internal units and conventions; `infinity` often means no limit was configured at that level.

### 11.4 Common systemd resource directives

| Directive              | Purpose                                        |
| ---------------------- | ---------------------------------------------- |
| `CPUAccounting=yes`    | Enable/record CPU accounting                   |
| `CPUQuota=50%`         | CPU-time bandwidth equal to half a logical CPU |
| `CPUWeight=200`        | Relative CPU scheduling weight                 |
| `MemoryAccounting=yes` | Enable/record memory accounting                |
| `MemoryHigh=384M`      | Memory reclaim/throttling threshold            |
| `MemoryMax=512M`       | Hard memory limit                              |
| `MemorySwapMax=256M`   | Swap usage ceiling                             |
| `TasksMax=100`         | Limit tasks in the service cgroup              |
| `IOReadBandwidthMax=`  | Selected block-device read bandwidth limit     |
| `IOWriteBandwidthMax=` | Selected block-device write bandwidth limit    |
| `AllowedCPUs=`         | Restrict eligible CPUs where supported         |

The systemd version and active cgroup configuration determine exactly which options are available.

### 11.5 Example: Resource-controlled Python worker

A service configuration might look like:

```
[Unit]
Description=Background Job Worker
After=network.target

[Service]
Type=simple
User=appworker
Group=appworker

WorkingDirectory=/opt/job-portal

ExecStart=/opt/job-portal/venv/bin/python worker.py

Restart=on-failure
RestartSec=5s

CPUAccounting=yes
CPUQuota=75%
CPUWeight=100

MemoryAccounting=yes
MemoryHigh=384M
MemoryMax=512M

TasksMax=64

[Install]
WantedBy=multi-user.target
```

This assumes the service user and application files already exist.

### What do these limits mean?

| Setting           | Expected behavior                                                    |
| ----------------- | -------------------------------------------------------------------- |
| `CPUQuota=75%`    | Limits CPU-time bandwidth to approximately 0.75 CPU                  |
| `CPUWeight=100`   | Default-like relative CPU weight in cgroups v2                       |
| `MemoryHigh=384M` | Encourages reclaim and creates memory pressure beyond this threshold |
| `MemoryMax=512M`  | Enforces a hard memory budget, potentially causing OOM               |
| `TasksMax=64`     | Limits task/thread creation in the service cgroup                    |

### 11.6 Apply a production service configuration safely

Create a drop-in:

```
sudo systemctl edit job-worker.service
```

Add only the resource settings required:

```
[Service]
CPUQuota=75%
MemoryHigh=384M
MemoryMax=512M
TasksMax=64
```

After reviewing the configuration:

```
sudo systemctl daemon-reload
```

A restart may be needed to apply all intended changes consistently, depending on the setting and how the configuration was modified.

For certain properties, systemd also supports runtime changes through `systemctl set-property`.

### 11.7 Temporary vs persistent changes

Example:

```
sudo systemctl set-property \
  --runtime \
  job-worker.service \
  CPUQuota=75%
```

The `--runtime` option applies a runtime configuration that is not intended to persist across reboot.

Without `--runtime`, systemd can store persistent property settings.

**Production advice:** Use version-controlled unit drop-ins or configuration management to avoid undocumented configuration drift.

## 12. Hands-on Lab — Apply cgroup limits using systemd

This is the safest recommended starting lab for a systemd-managed Linux host.

Environment: Disposable Ubuntu or Amazon Linux 2023 VM with cgroups v2

### Step 1 — Verify cgroups v2

```
stat -fc %T /sys/fs/cgroup
```

Expected:

```
cgroup2fs
```

### Step 2 — Create a transient service

Use `systemd-run` to create a temporary service running `sleep`.

```
sudo systemd-run \
  --unit=cgroup-lab \
  --collect \
  -p CPUAccounting=yes \
  -p CPUQuota=50% \
  -p MemoryAccounting=yes \
  -p MemoryMax=128M \
  -p TasksMax=32 \
  /usr/bin/sleep 300
```

This starts a simple process under a resource-controlled transient systemd service.

It is not CPU- or memory-intensive, so the configured limits should not normally be reached.

### Step 3 — Inspect the service

```
systemctl status cgroup-lab.service
```

Check the cgroup path:

```
systemctl show cgroup-lab.service \
  -p ControlGroup
```

Expected path resembles:

```
ControlGroup=/system.slice/cgroup-lab.service
```

### Step 4 — Inspect the kernel resource controls

Set the path:

```
CG=/sys/fs/cgroup/system.slice/cgroup-lab.service
```

Check CPU quota:

```
sudo cat "$CG/cpu.max"
```

Expected:

```
50000 100000
```

The exact representation can depend on the period systemd configures.

Check memory:

```
sudo cat "$CG/memory.max"
```

Expected:

```
134217728
```

That's 128 MiB.

Check task limit:

```
sudo cat "$CG/pids.max"
```

Expected:

```
32
```

### Step 5 — Inspect real usage

```
sudo cat "$CG/memory.current"
```

```
sudo cat "$CG/cpu.stat"
```

```
sudo cat "$CG/pids.current"
```

### Step 6 — Observe processes

```
sudo cat "$CG/cgroup.procs"
```

You should find the PID associated with the transient service.

### Step 7 — Clean up

```
sudo systemctl stop cgroup-lab.service
```

With `--collect`, systemd can unload and collect the transient unit after it becomes inactive.

**What you proved:** systemd created and managed a Linux cgroup, assigned a process, configured controllers, and exposed accounting through the kernel's cgroup filesystem.

## 13. Docker resource management

Docker provides user-friendly options for configuring container cgroups.

The exact cgroup paths and runtime options depend on Docker configuration, systemd integration, and cgroups version.

### 13.1 Limit container memory

```
docker run -d \
  --name resource-demo \
  --memory=512m \
  nginx:alpine
```

This sets a memory constraint.

Inspect:

```
docker inspect resource-demo \
  --format '{{.HostConfig.Memory}}'
```

Expected:

```
536870912
```

### 13.2 Limit CPU

```
docker run -d \
  --name cpu-demo \
  --cpus=1.5 \
  nginx:alpine
```

This applies a CPU-time bandwidth constraint equivalent to approximately 1.5 logical CPUs.

It does not pin the container to specific CPUs.

### 13.3 Limit process/thread count

```
docker run -d \
  --name pids-demo \
  --pids-limit=100 \
  nginx:alpine
```

This limits the number of tasks in the container's relevant cgroup.

### 13.4 Combine constraints

```
docker run -d \
  --name controlled-web \
  --memory=512m \
  --cpus=1 \
  --pids-limit=100 \
  -p 127.0.0.1:8080:80 \
  nginx:alpine
```

Test:

```
curl -I http://127.0.0.1:8080
```

Inspect:

```
docker stats --no-stream controlled-web
```

### 13.5 CPU shares vs CPU quotas

Docker supports relative CPU weighting and hard bandwidth limits.

| Docker option   | Purpose                                     |
| --------------- | ------------------------------------------- |
| `--cpus`        | CPU bandwidth limit                         |
| `--cpu-quota`   | CPU quota in microseconds                   |
| `--cpu-period`  | CPU quota period                            |
| `--cpu-shares`  | Relative CPU weight compatibility interface |
| `--cpuset-cpus` | Restrict eligible CPUs                      |

On modern cgroups v2 systems, Docker/runtime components translate appropriate settings into the unified controller model.

### 13.6 Limit swap

Example:

```
docker run -d \
  --name swap-demo \
  --memory=512m \
  --memory-swap=1g \
  nginx:alpine
```

Docker commonly interprets `--memory-swap=1g` as the combined memory-plus-swap allowance, leaving up to approximately 512 MiB of swap in addition to the 512 MiB memory limit, subject to host and runtime support.

Don't interpret it as 1 GiB of extra swap.

Docker's resource-constraint documentation explains memory, swap and CPU configuration. 

[image](https://www.google.com/s2/favicons?domain=https://docs.docker.com\&sz=32)

Docker Docs



### 13.7 Inspect actual kernel cgroup values

Get the host PID:

```
PID=$(docker inspect \
  --format '{{.State.Pid}}' \
  controlled-web)
```

Check membership:

```
sudo cat "/proc/$PID/cgroup"
```

Then determine the cgroup directory corresponding to that membership.

For a typical unified hierarchy and a host-side process view, an example approach is:

```
CGROUP_PATH=$(sudo awk -F: '$1=="0" {print $3}' "/proc/$PID/cgroup")
```

Read the resulting files:

```
sudo cat "/sys/fs/cgroup${CGROUP_PATH}/memory.max"
```

```
sudo cat "/sys/fs/cgroup${CGROUP_PATH}/cpu.max"
```

This approach assumes the host-side procfs cgroup path corresponds to the mounted unified hierarchy. Verify the actual mount and runtime layout.

### 13.8 Docker Compose resource configuration

A Compose service can use resource-related settings such as:

```
services:
  web:
    image: nginx:alpine

    mem_limit: 512m
    cpus: 1.0
    pids_limit: 100

    ports:
      - "127.0.0.1:8080:80"
```

Support can depend on the Compose implementation and deployment mode.

Check:

```
docker compose config
```

After creating the container:

```
docker inspect CONTAINER_NAME
```

Verify the actual effective constraints instead of assuming that every YAML field was enforced exactly as intended.

### 13.9 Clean up lab containers

```
docker rm -f resource-demo cpu-demo pids-demo controlled-web swap-demo
```

Use these names only for containers you created for this lab.

## 14. Kubernetes resources and cgroups

Kubernetes uses resource requests and limits to manage workloads on cluster nodes.

The scheduler, kubelet, container runtime, and Linux kernel each have different responsibilities.

### 14.1 Architecture

```
Kubernetes Pod manifest
        |
        +-- CPU request
        +-- CPU limit
        +-- Memory request
        +-- Memory limit
        |
        v
Kubernetes scheduler
        |
Choose eligible node using scheduling requirements
        |
        v
Kubelet on selected node
        |
        v
Container runtime
        |
        v
Linux cgroup configuration
        |
        v
Kernel CPU and memory enforcement
```

Kubernetes documentation explains that resource requests influence scheduling, while supported limits are enforced through runtime and kernel mechanisms. 

[image](https://www.google.com/s2/favicons?domain=https://kubernetes.io\&sz=32)

Kubernetes



### 14.2 Example Deployment

```
apiVersion: apps/v1
kind: Deployment
metadata:
  name: resource-demo
spec:
  replicas: 2
  selector:
    matchLabels:
      app: resource-demo
  template:
    metadata:
      labels:
        app: resource-demo
    spec:
      containers:
        - name: web
          image: nginx:alpine
          resources:
            requests:
              cpu: "250m"
              memory: "128Mi"
            limits:
              cpu: "1"
              memory: "512Mi"
```

### 14.3 What does `250m` CPU mean?

In Kubernetes:

```
1000m = 1 CPU
500m  = 0.5 CPU
250m  = 0.25 CPU
```

`250m` means 250 millicores.

### 14.4 Requests vs limits

| Property                               | Request                                              | Limit                                                           |
| -------------------------------------- | ---------------------------------------------------- | --------------------------------------------------------------- |
| CPU                                    | Primarily scheduling and allocation weight input     | Enforced bandwidth ceiling when CPU quota enforcement is active |
| Memory                                 | Primarily scheduling and allocation/protection input | Hard memory boundary                                            |
| Scheduling role                        | Yes                                                  | May influence defaulted requests and admission decisions        |
| Can workload exceed value?             | Often yes                                            | CPU use throttled; memory may trigger reclaim/OOM               |
| Guarantees exact physical reservation? | No                                                   | Not a reservation                                               |

### 14.5 A common misconception

Suppose:

```
requests:
  cpu: "250m"
limits:
  cpu: "1"
```

This does **not** mean that the workload always receives 0.25 CPU or that the scheduler reserves a physically dedicated CPU core for it.

The request informs scheduling and relative allocation behavior.

The limit provides an upper bandwidth constraint when enforced.

### 14.6 Kubernetes memory request vs memory limit

Example:

```
requests:
  memory: "128Mi"
limits:
  memory: "512Mi"
```

The scheduler accounts for the 128 MiB request.

The runtime configures the container's hard memory limit according to the 512 MiB setting.

The container may use substantially more than its request, until constrained by its limit or other system resource pressure.

### 14.7 Kubernetes QoS classes

Kubernetes assigns Pods a Quality of Service class based on resource configuration.

| QoS class  | Simplified meaning                                                              |
| ---------- | ------------------------------------------------------------------------------- |
| Guaranteed | All containers meet the required matching CPU and memory request/limit criteria |
| Burstable  | At least some resource requests/limits exist but Guaranteed criteria aren't met |
| BestEffort | No relevant CPU or memory requests/limits are specified                         |

QoS influences behavior such as eviction priority and some aspects of resource protection, but it does not eliminate the possibility of OOM kills.

### 14.8 CPU throttling in Kubernetes

Example incident:

```
Pod CPU limit:      500m
Node CPU available: 4 CPUs
Application demand: 1.5 CPUs
```

The workload attempts to consume more CPU than the configured quota.

The kernel can throttle it.

Possible result:

```
Node CPU utilization: moderate
Pod latency:          high
Container throttling: high
```

The application may be CPU-constrained by cgroup configuration rather than by node capacity.

### 14.9 OOMKilled

Suppose a Pod has:

```
limits:
  memory: "256Mi"
```

The application allocates memory beyond what the cgroup can sustain under the limit.

The kernel may terminate a process.

Kubernetes may report:

```
Last State:
  Terminated
  Reason: OOMKilled
```

Check:

```
kubectl describe pod POD_NAME -n NAMESPACE
```

Also inspect logs:

```
kubectl logs POD_NAME -n NAMESPACE --previous
```

The previous-container logs may or may not contain evidence explaining the memory growth.

### 14.10 PIDs and Kubernetes

Kubernetes supports node-level PID management and related workload restrictions.

PIDs limits are useful for protecting nodes against uncontrolled process/thread creation.

Their exact configuration depends on kubelet and container runtime settings, cluster support, and node policies.

### 14.11 Kubernetes resource controls are not all cgroup limits

Examples:

- `ResourceQuota` is a Kubernetes admission-level control for aggregate namespace resource usage.
- `LimitRange` can constrain or default resource requests and limits.
- Cgroups enforce relevant per-workload kernel resource settings.
- The scheduler uses requests and other scheduling constraints to place Pods.

Do not confuse Kubernetes namespace objects with Linux namespace isolation or cgroup hierarchy nodes.

## 15. Cgroups and AWS EC2 performance

On AWS EC2, cgroups regulate workloads **inside the guest Linux operating system**.

They do not change the instance's physical or virtual hardware allocation.

### 15.1 Two different resource boundaries

```
AWS EC2 instance type
        |
        +-- vCPU capacity
        +-- RAM capacity
        +-- EBS throughput constraints
        +-- Network performance constraints
        |
        v
Linux kernel
        |
        +-- systemd cgroups
        +-- Docker cgroups
        +-- Kubernetes workload cgroups
        |
        v
Applications
```

An EC2 instance's capacity is the outer boundary.

Cgroups can further restrict processes within it.

### 15.2 Example: 2-vCPU EC2

Assume:

```
EC2 capacity = 2 vCPUs
```

You configure three containers:

```
Container A: --cpus=1
Container B: --cpus=1
Container C: --cpus=1
```

The combined configured quotas are equivalent to 3 CPUs.

This does not create a third vCPU.

The workloads compete for the actual compute capacity available to the instance.

### 15.3 Overcommit

It is possible for workloads to have combined requests or potential demand exceeding instantaneous available capacity.

CPU overcommit may be acceptable if not all workloads need peak CPU simultaneously.

Memory overcommit is riskier because physical memory exhaustion can trigger reclaim pressure, swapping, or OOM events.

### 15.4 AWS burstable instances

For EC2 burstable instance families, CPU credit mechanisms can affect sustained compute performance.

These mechanisms operate at the EC2 infrastructure level and are different from Linux cgroup CPU quotas.

When troubleshooting reduced throughput, inspect both AWS CPU-credit-related metrics where relevant and Linux/container CPU throttling statistics.

### 15.5 Cost and architecture trade-offs

| Strategy                  | Benefit                     | Risk                                               |
| ------------------------- | --------------------------- | -------------------------------------------------- |
| Strong CPU quotas         | Control noisy workloads     | Higher tail latency under bursts                   |
| CPU weights               | Flexible sharing            | No strict upper bandwidth cap                      |
| Tight memory limits       | Smaller failure boundary    | More cgroup OOM events                             |
| Larger EC2 instance       | More resource capacity      | Increased cost                                     |
| Separate worker instances | Better workload isolation   | Higher infrastructure complexity                   |
| Kubernetes autoscaling    | Dynamic capacity management | Requires correct metrics and scaling configuration |

**Production principle:** Optimize the resource architecture, not just a single cgroup parameter.

## 16. Monitoring cgroup health

Cgroup monitoring must distinguish usage, constraints, and pressure.

### 16.1 What to monitor

| Resource      | Usage                   | Constraint                  | Failure/pressure            |
| ------------- | ----------------------- | --------------------------- | --------------------------- |
| CPU           | `cpu.stat`              | `cpu.max`                   | Throttling, CPU PSI         |
| Memory        | `memory.current`        | `memory.high`, `memory.max` | `memory.events`, memory PSI |
| Swap          | `memory.swap.current`   | `memory.swap.max`           | Paging/reclaim behavior     |
| PIDs          | `pids.current`          | `pids.max`                  | `pids.events`               |
| Storage I/O   | `io.stat`               | `io.max`                    | I/O PSI, latency            |
| CPU placement | `cpuset.cpus.effective` | Cpuset configuration        | Scheduling contention       |

### 16.2 Pressure Stall Information (PSI)

PSI measures time during which tasks experience resource-related stalls.

Host-level interfaces include:

```
cat /proc/pressure/cpu
```

```
cat /proc/pressure/memory
```

```
cat /proc/pressure/io
```

For supported cgroup v2 configurations, cgroup-specific pressure files may also be available:

```
cpu.pressure
memory.pressure
io.pressure
```

### 16.3 Example PSI output

```
some avg10=12.50 avg60=8.10 avg300=3.25 total=123456789
full avg10=0.00 avg60=0.00 avg300=0.00 total=0
```

`some` describes time when at least some tasks experienced resource stalls.

`full` describes conditions where all relevant non-idle tasks in the measured group were stalled, subject to the metric's resource-specific semantics.

A high PSI reading helps identify pressure that utilization percentages alone can hide.

### 16.4 Why resource utilization is insufficient

Consider:

```
CPU usage:        40%
CPU throttling:   significant
Application p99:  2.5 seconds
```

This can happen because a limited cgroup exhausts its own CPU budget even when the host is not fully utilized.

Likewise:

```
Host memory:      50% used
Container OOM:    yes
```

The container could be exceeding its memory limit independently of host-wide exhaustion.

### 16.5 Docker monitoring

```
docker stats
```

Or a one-time snapshot:

```
docker stats --no-stream
```

Inspect limits:

```
docker inspect CONTAINER_NAME
```

For production monitoring, collect relevant container and cgroup metrics through approved monitoring agents and telemetry systems.

### 16.6 Kubernetes monitoring

```
kubectl top nodes
```

```
kubectl top pods -A
```

These commands require an available resource metrics pipeline such as metrics-server.

For long-term analysis, Prometheus-compatible monitoring commonly exposes metrics related to:

- Container CPU usage.
- CPU throttling.
- Working-set or accounted memory usage.
- Memory limits.
- OOM events.
- Pod restarts.
- Node memory pressure.

Metric names, availability, and semantics depend on your monitoring stack and runtime version.

### 16.7 Alerting best practices

Avoid triggering incidents from one isolated high-usage sample.

Combine relevant metrics with:

- User-facing latency.
- Error rate.
- Persistent pressure.
- Resource-limit headroom.
- Restart and OOM frequency.
- Expected workload demand.

## 17. Production troubleshooting scenarios

### Incident 1 — Container is slow despite idle host CPUs

**Symptoms:**

```
EC2 CPU usage: 35%
API p99 latency: 2 seconds
Container CPU limit: 0.5 CPU
```

**Likely hypothesis:** The container is exhausting its CPU quota.

**Diagnose:**

```
docker stats --no-stream
```

Inspect the container cgroup's:

```
cpu.max
cpu.stat
cpu.pressure
```

Look for increasing `nr_throttled` and `throttled_usec` during the incident.

**Possible remediation:** Optimize the workload or adjust the CPU limit based on measured demand.

**Verification:** Application latency improves, and resource pressure declines without overloading other services.

### Incident 2 — Container OOMKilled while host has free RAM

**Symptoms:**

```
Host available RAM: 5 GiB
Container memory limit: 256 MiB
Container OOMKilled: true
```

**Root cause hypothesis:** The workload exceeds its cgroup memory budget.

Check:

```
docker inspect CONTAINER_NAME \
  --format '{{.State.OOMKilled}}'
```

Inspect:

```
memory.current
memory.max
memory.events
```

**Fix:** Determine whether the workload has excessive memory usage or the limit is undersized.

**Prevention:** Profile memory demand, right-size limits, and monitor OOM events.

### Incident 3 — Python cannot create more threads

**Symptoms:**

```
RuntimeError: can't start new thread
```

Possible cause: `pids.max` reached.

Inspect:

```
pids.current
pids.max
pids.events
```

Also investigate system-wide and per-user limits.

**Fix:** Identify unexpected task growth or adjust a justified limit.

### Incident 4 — Database latency increases during backups

**Symptoms:**

```
Database write latency: high
CPU utilization: normal
Backup worker: active
```

Inspect:

```
iostat -xz 1 5
```

```
pidstat -d 1 5
```

Inspect I/O controls and storage metrics.

**Likely causes:** I/O contention, database query behavior, or storage performance constraints.

**Fix:** Schedule/throttle the backup appropriately, increase storage performance where justified, or separate workloads.

### Incident 5 — systemd service fails after resource-policy change

**Symptoms:**

```
Service enters restart loop
```

Inspect:

```
systemctl status SERVICE_NAME
```

```
journalctl -u SERVICE_NAME -n 100
```

```
systemctl show SERVICE_NAME \
  -p MemoryMax \
  -p TasksMax \
  -p CPUQuotaPerSecUSec
```

A newly restrictive memory or task-count limit may prevent normal startup.

**Fix:** Restore the known-good policy or adjust it based on evidence.

### Incident 6 — Kubernetes Pod has high restart count

Check:

```
kubectl describe pod POD_NAME -n NAMESPACE
```

```
kubectl logs POD_NAME -n NAMESPACE --previous
```

Possible causes:

- Memory-cgroup OOM.
- Application startup error.
- Liveness probe failure.
- Missing dependencies.
- Incorrect configuration.

Do not assume every restart is caused by cgroups.

### Incident 7 — Memory usage exceeds `memory.high`

This is not automatically a violation of a hard memory limit.

`memory.high` is designed to apply reclaim pressure.

Inspect:

```
memory.current
memory.high
memory.max
memory.events
memory.pressure
```

If the `high` counter grows quickly and latency deteriorates, the high-threshold policy may be overly aggressive for the workload.

### Incident 8 — Host CPU utilization remains high despite configured limits

Possible explanations:

- Other workloads consume CPU.
- Quotas were applied to the wrong cgroup.
- The intended controller is not enabled.
- Processes moved outside the expected hierarchy.
- The workload's aggregate quota is too large.
- Resource accounting is being interpreted incorrectly.

Start by identifying the real process cgroup membership and the effective ancestor constraints.

## 18. Practical labs — Build production-ready cgroup skills

These labs progress from observation to resource enforcement and incident diagnosis. Prefer **systemd and Docker-managed labs** rather than directly changing the cgroup hierarchy on a production host.

### Lab 1 — Cgroup fundamentals

**Beginner**

- Explain namespaces vs cgroups
- Identify running kernel and systemd
- Determine cgroups version
- Inspect the unified hierarchy
- List available controllers

### Lab 2 — Cgroup filesystem

**Beginner**

- Inspect /proc/self/cgroup
- Identify the current process cgroup
- Read cgroup.controllers
- Read cgroup.subtree_control
- Explain cgroup hierarchy inheritance

### Lab 3 — CPU controller

**Intermediate**

- Inspect cpu.max and cpu.weight
- Calculate a CPU quota
- Create a safe systemd CPU-limited service
- Inspect cpu.stat
- Explain CPU throttling vs CPU usage

### Lab 4 — Memory controller

**Intermediate**

- Read memory.current
- Compare memory.high and memory.max
- Inspect memory.events
- Inspect memory.stat
- Explain memcg OOM vs host OOM

### Lab 5 — PIDs controller

**Intermediate**

- Inspect pids.current
- Inspect pids.max
- Configure a safe task limit in a test service
- Observe task count
- Explain why threads count toward pids limits

### Lab 6 — I/O controller

**Advanced**

- Inspect block device major:minor numbers
- Read io.stat
- Understand io.max syntax
- Compare IOPS vs throughput
- Design a non-disruptive backup throttling policy

### Lab 7 — Cpuset and placement

**Advanced**

- Inspect available logical CPUs
- Read cpuset.cpus.effective
- Explain affinity vs quota
- Inspect NUMA topology if available
- Document CPU placement trade-offs

### Lab 8 — systemd cgroups

- Production
- Create a transient service with systemd-run
- Set CPUQuota and MemoryMax
- Inspect service ControlGroup
- Read kernel control files
- Stop and remove the lab service safely

### Lab 9 — Docker cgroups

- Production
- Start a resource-limited container
- Configure CPU and memory
- Configure pids limit
- Compare docker stats with kernel files
- Inspect and clean up containers

### Lab 10 — Kubernetes resources

- Production
- Create a resource-limited Deployment
- Inspect Pod requests and limits
- Review Kubernetes QoS class
- Investigate a simulated OOMKilled event
- Analyze CPU throttling

### Lab 11 — Observability and RCA

**Advanced**

- Inspect CPU PSI
- Inspect memory PSI
- Inspect IO PSI
- Build a resource evidence table
- Write a cgroup-related incident RCA

### Lab 12 — Production capstone

**Capstone**

- Design isolation for API, worker and monitoring services
- Apply supported resource controls
- Validate application health under load
- Document rollback and scaling strategies
- Deliver a resource-management runbook

## 19. Linux cgroups interview preparation

Use these questions to review the preceding chapters.

1. What are Linux cgroups?

2. How are cgroups different from namespaces?

3. What is the difference between cgroups v1 and v2?

4. How do you check the cgroup version?

5. Where are cgroup control files?

6. What is cgroup.procs?

7. What is cgroup.subtree_control?

8. What is the no-internal-processes rule?

9. What is cpu.max?

10. What does 50000 100000 in cpu.max mean?

11. Does a CPU limit pin a process to one CPU?

12. What is cpu.weight?

13. What is CPU throttling?

14. What does nr_throttled measure?

15. What is memory.current?

16. What is memory.max?

17. What is memory.high?

18. What is the difference between memory.low and memory.min?

19. What does memory.events show?

20. Why can a container be OOMKilled while the host has free RAM?

21. What is memory.swap.max?

22. What is io.max?

23. What is pids.max?

24. What is cpuset?

25. What is the difference between quota and cpuset?

26. How does systemd use cgroups?

27. What does CPUQuota=50% mean in systemd?

28. What does Docker --memory control?

29. What is the difference between Docker --cpus and --cpuset-cpus?

30. What is the difference between Kubernetes requests and limits?

31. Does a Kubernetes memory request guarantee dedicated physical RAM?

32. What does OOMKilled mean?

33. What are Kubernetes QoS classes?

34. What is PSI?

35. Why can CPU throttling occur when the EC2 host has idle CPUs?

36. How do you troubleshoot a cgroup OOM?

37. Why are systemd-managed cgroups preferable to manual edits on a systemd server?

38. Do cgroups provide a complete security boundary?

## 20. Essential cgroup command reference

| Purpose                        | Command                                     |
| ------------------------------ | ------------------------------------------- |
| Detect cgroups v2              | `stat -fc %T /sys/fs/cgroup`                |
| Inspect cgroup mounts          | `findmnt -t cgroup,cgroup2`                 |
| Process cgroup membership      | `cat /proc/self/cgroup`                     |
| Available controllers          | `cat /sys/fs/cgroup/cgroup.controllers`     |
| Enabled child controllers      | `cat /sys/fs/cgroup/cgroup.subtree_control` |
| Inspect service cgroup         | `systemctl show SERVICE -p ControlGroup`    |
| Service tree                   | `systemd-cgls`                              |
| Cgroup resource monitoring     | `systemd-cgtop`                             |
| Service resource configuration | `systemctl show SERVICE`                    |
| Create temporary test service  | `systemd-run`                               |
| Modify systemd limits          | `systemctl edit` or `set-property`          |
| CPU quota                      | `cat cpu.max` in target cgroup              |
| CPU usage/throttling           | `cat cpu.stat`                              |
| Memory usage                   | `cat memory.current`                        |
| Hard memory limit              | `cat memory.max`                            |
| Memory events                  | `cat memory.events`                         |
| Task count                     | `cat pids.current`                          |
| Task limit                     | `cat pids.max`                              |
| Block I/O statistics           | `cat io.stat`                               |
| CPU placement                  | `cat cpuset.cpus.effective`                 |
| Host resource pressure         | `cat /proc/pressure/{cpu,memory,io}`        |
| Docker usage                   | `docker stats`                              |
| Docker limits                  | `docker inspect`                            |
| Kubernetes usage               | `kubectl top pods`                          |
| Kubernetes Pod diagnostics     | `kubectl describe pod`                      |

## 21. Final capstone — Resource isolation for a production application

### Project goal

Design and verify resource isolation for a multi-service application deployed on Linux and AWS.

Assume you operate:

- Nginx reverse proxy.
- Python/Django API.
- Background task worker.
- Monitoring agent.
- PostgreSQL database on a separately managed or appropriately protected data tier.

### Architecture

```
                     AWS EC2
                  4 vCPUs / 8 GiB
                         |
                    Linux Kernel
                         |
                Cgroups v2 hierarchy
                         |
          +--------------+--------------+
          |              |              |
      Web/API         Worker         Monitoring
          |              |              |
     CPU priority     CPU quota       Low overhead
     Memory budget    Memory limit    Task limit
          |              |              |
          +--------------+--------------+
                         |
                   Observability
                         |
            CPU throttling / Memory OOM
            I/O pressure / PID usage
                         |
                  Alerts and RCA
```

### Suggested initial resource policy

These are starting assumptions for a lab, not production sizing recommendations.

| Workload   | CPU policy                     | Memory policy        | Other control                   |
| ---------- | ------------------------------ | -------------------- | ------------------------------- |
| Web/API    | Higher relative CPU weight     | 2 GiB hard ceiling   | Task limit                      |
| Worker     | 1 CPU quota                    | 1 GiB hard ceiling   | I/O controls if needed          |
| Monitoring | Lower CPU weight               | 512 MiB hard ceiling | Task limit                      |
| Database   | Separate sizing and monitoring | Workload-driven      | Disk performance and durability |

Do not set limits based solely on the table. Measure real resource demand first.

### Capstone implementation phases

**Phase 1 — Baseline**

Measure normal and peak CPU, memory, I/O, and task usage. Record application request latency, throughput, and error rates.

**Phase 2 — Isolation**

Apply systemd or container resource controls to each service. Verify the kernel receives the expected values.

**Phase 3 — Controlled stress**

On a disposable environment, introduce bounded CPU and memory demand. Observe throttling, memory events, and task limits without exhausting the host.

**Phase 4 — Application validation**

Verify API responses, background job completion, database availability, and monitoring visibility while the controlled workload runs.

**Phase 5 — Failure investigation**

Simulate a safely bounded resource-limit failure. Diagnose whether the cause is CPU quota, memory limit, task limit, or actual host resource exhaustion.

**Phase 6 — Optimization**

Compare before-and-after metrics. Tune resource policy only where there is evidence of improved performance or reliability.

**Phase 7 — Automation**

Store resource settings in source-controlled systemd units, Docker Compose configuration, Kubernetes manifests, or the appropriate configuration-management system.

**Phase 8 — Recovery**

Document and test rollback for resource limits that cause regressions.

### Acceptance criteria

| Requirement            | Success condition                                         |
| ---------------------- | --------------------------------------------------------- |
| Cgroup architecture    | Explain v2 hierarchy and controller delegation            |
| CPU isolation          | Quota and weight behavior understood and verified         |
| Memory isolation       | Hard limits, reclaim and OOM events verified              |
| Process control        | PIDs limits prevent unbounded task creation               |
| I/O management         | Correct target device and supported controller identified |
| systemd integration    | Resource settings reproducible                            |
| Docker integration     | Container limits verified against cgroup values           |
| Kubernetes integration | Requests, limits, QoS and throttling understood           |
| Monitoring             | Usage, limits, pressure and failures observable           |
| Reliability            | Application health remains within defined targets         |
| Recovery               | Known-good configurations can be restored                 |

## Final engineering principles

The five distinctions that matter most in production are:

1. **Namespaces isolate views; cgroups control resources.**
2. **CPU quotas cap bandwidth; CPU weights allocate relative priority.**
3. **Memory limits can trigger OOM even when the host has free RAM.**
4. **Kubernetes requests influence scheduling; limits constrain runtime resource usage.**
5. **Cgroup tuning must be based on measured application behavior, not arbitrary values.**

For additional technical depth, use the [Linux Kernel cgroups v2 guide](https://docs.kernel.org/admin-guide/cgroup-v2.html?utm_source=chatgpt.com), [systemd resource control reference](https://www.freedesktop.org/software/systemd/man/latest/systemd.resource-control.html?utm_source=chatgpt.com), [Docker resource constraints](https://docs.docker.com/engine/containers/resource_constraints/?utm_source=chatgpt.com), and [Kubernetes resource management guide](https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/?utm_source=chatgpt.com).

**Key engineering principle:** Cgroups are not merely a way to stop applications from consuming too many resources. They are a foundational tool for workload isolation, capacity engineering, predictable performance, fault containment, and multi-tenant reliability.

**Suggested next module: Module 31 — Linux Capabilities, Seccomp & Container Security**, covering fine-grained Linux privileges, capability bounding sets, system-call filtering, privilege escalation risks, and production container-hardening practices.

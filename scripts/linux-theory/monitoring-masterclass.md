# Linux Administration Masterclass — Module 18: System Monitoring

Beginner → Intermediate → Advanced → Production DevOps / Cloud / SRE

**System monitoring** is the continuous observation of a Linux server's health, resource consumption, performance, and availability to detect problems before they affect users.

A DevOps Engineer must be able to answer:

- Why is the server slow?
- Which process is consuming CPU or memory?
- Is the application running but failing to serve requests?
- Is the disk full, or is the disk simply slow?
- Is the problem caused by Linux, the application, the network, or AWS infrastructure?
- How can we detect the same failure automatically next time?

In this module, we'll progress from basic Linux monitoring commands to production observability, alerting, capacity planning, and root cause analysis.

## Module 18 syllabus

| Section | Topic                    | Practical outcome                       |
| ------- | ------------------------ | --------------------------------------- |
| 1       | Monitoring fundamentals  | Understand what and why to monitor      |
| 2       | CPU monitoring           | Use `top`, `htop`, `mpstat`, `pidstat`  |
| 3       | Memory and swap          | Use `free`, `vmstat`, `/proc/meminfo`   |
| 4       | Disk capacity            | Use `df`, `du`, `lsblk`                 |
| 5       | Disk I/O performance     | Diagnose IOPS, latency and saturation   |
| 6       | Process monitoring       | Investigate running processes           |
| 7       | Network monitoring       | Analyze connections, traffic and errors |
| 8       | Service monitoring       | Verify systemd and application health   |
| 9       | Historical monitoring    | Collect metrics using `sar`             |
| 10      | Linux `/proc` and `/sys` | Understand kernel metrics               |
| 11      | Monitoring architecture  | Prometheus, Grafana and exporters       |
| 12      | AWS EC2 monitoring       | CloudWatch and infrastructure metrics   |
| 13      | Alerts and SRE           | Design meaningful production alerts     |
| 14      | Troubleshooting          | Investigate performance incidents       |
| 15      | Practical labs           | Build hands-on skills                   |
| 16      | Interview preparation    | Explain monitoring in production        |

## 1. What is system monitoring?

System monitoring measures the behavior and health of an operating system and its workloads over time.

For example, imagine an application deployed on an AWS EC2 instance.

The application suddenly becomes slow.

You inspect the instance:

```
uptime
free -h
df -h
top
```

You observe:

```
CPU utilization:       95%
Memory utilization:    72%
Disk utilization:      65%
Application latency:   4.5 seconds
```

These observations suggest CPU pressure may be contributing to the latency, but they do not establish the root cause.

You need to determine which process is using CPU, whether the usage is expected, and whether application latency correlates with the resource pressure.

**Monitoring tells you what is happening. Troubleshooting determines why it is happening.**

### 1.1 Monitoring vs logging vs observability

| Concept       | Purpose                                              | Example                                   |
| ------------- | ---------------------------------------------------- | ----------------------------------------- |
| Monitoring    | Continuously evaluate system health                  | Alert when disk usage exceeds a threshold |
| Logging       | Record discrete events                               | Python application throws an exception    |
| Metrics       | Measure numeric behavior over time                   | CPU usage is 85%                          |
| Tracing       | Follow requests across components                    | API → database → payment service          |
| Observability | Understand internal behavior using available signals | Determine why latency increased           |

### 1.2 The four main Linux resources

A useful starting framework is USE: **Utilization, Saturation, Errors**.

| Resource | Utilization                     | Saturation                                    | Errors                                         |
| -------- | ------------------------------- | --------------------------------------------- | ---------------------------------------------- |
| CPU      | Busy CPU time                   | Runnable queue, scheduling delay              | Hardware or processing errors where observable |
| Memory   | Used memory                     | Reclaim pressure, swapping, allocation stalls | OOM events, allocation failures                |
| Disk     | Busy time, throughput           | I/O queueing and latency                      | I/O and filesystem errors                      |
| Network  | Throughput relative to capacity | Queuing and drops                             | Interface errors, packet loss                  |

Monitoring only utilization misses important problems.

For example, a disk may show moderate throughput but severe latency because the workload generates many small random requests.

### 1.3 Production monitoring architecture

```
                  PRODUCTION APPLICATION
                           |
          +----------------+----------------+
          |                |                |
       Linux OS         Application      Infrastructure
          |                |                |
    CPU, memory, disk   Requests, errors   EBS, load balancer
          |                |                |
          +----------------+----------------+
                           |
                     Metrics collection
                           |
                     Time-series storage
                           |
                   Dashboards and queries
                           |
                     Alerting rules
                           |
                On-call engineer / automation
                           |
                    Incident response
```

Good monitoring must provide historical data, not just a live terminal view.

## 2. CPU monitoring

The CPU executes instructions for applications and the operating system.

High CPU usage is not automatically bad. A server performing useful work may use most of its available CPU without problems.

The real questions are whether CPU demand exceeds available capacity and whether this harms application performance.

### 2.1 `uptime`

```
uptime
```

Illustrative output:

```
10:15:30 up 12 days, 4:22, 2 users, load average: 2.10, 1.85, 1.40
```

The load averages represent approximately the previous 1, 5 and 15 minutes.

On Linux, load average counts tasks that are runnable and tasks in uninterruptible sleep, often associated with I/O.

It is **not CPU utilization percentage**.

For example, a load average of 4 has a different meaning on a 2-vCPU system than on a 32-vCPU system.

Check available logical CPUs:

```
nproc
```

### 2.2 `top`

```
top
```

`top` displays live CPU, memory, and process information.

Example:

```
%Cpu(s):  70.0 us, 12.0 sy, 10.0 id, 5.0 wa, 3.0 si
MiB Mem :  4096 total,  800 free, 2500 used, 796 buff/cache
```

CPU fields:

| Field | Meaning                                     |
| ----- | ------------------------------------------- |
| `us`  | User-space CPU time                         |
| `sy`  | Kernel CPU time                             |
| `ni`  | CPU time for niced user tasks               |
| `id`  | Idle CPU time                               |
| `wa`  | Time accounted as I/O wait                  |
| `hi`  | Hardware interrupt handling                 |
| `si`  | Software interrupt handling                 |
| `st`  | Stolen time reported by a virtualized guest |

`wa` is not a direct measurement of disk utilization, and `st` is not universally available or meaningful on every virtualization platform.

### 2.3 Useful `top` controls

| Key | Action                   |
| --- | ------------------------ |
| `P` | Sort by CPU              |
| `M` | Sort by memory           |
| `1` | Toggle per-CPU display   |
| `H` | Toggle thread display    |
| `k` | Send signal to a process |
| `q` | Quit                     |

Use the kill function cautiously on production servers.

### 2.4 `htop`

Install on Ubuntu:

```
sudo apt install htop
```

On Amazon Linux 2023, check package availability:

```
sudo dnf install htop
```

Run:

```
htop
```

`htop` provides an interactive process viewer with convenient sorting and filtering.

### 2.5 `mpstat`

`mpstat` comes from the `sysstat` package.

Ubuntu:

```
sudo apt install sysstat
```

Amazon Linux:

```
sudo dnf install sysstat
```

Inspect per-CPU activity every second for five samples:

```
mpstat -P ALL 1 5
```

This helps identify uneven CPU usage across logical CPUs.

### 2.6 `pidstat`

Identify which processes consume CPU:

```
pidstat -u 1 5
```

Inspect a particular PID:

```
pidstat -u -p 1234 1 5
```

### Real production scenario

Your Django application responds slowly.

You execute:

```
top
```

One Python worker consumes nearly one logical CPU continuously.

Possible causes include expensive serialization, an inefficient algorithm, compression, or an infinite loop.

Next steps:

1. Identify the responsible process and request.
2. Correlate its CPU usage with application latency.
3. Inspect application logs or profiling data.
4. Determine whether the workload is legitimate or defective.
5. Fix the code or scale capacity if appropriate.

**Do not automatically restart the application just because CPU usage is high.** A restart may temporarily hide the cause.

## 3. Memory and swap monitoring

Memory monitoring is more complex than checking the percentage of RAM labeled used.

Linux aggressively uses otherwise available RAM for filesystem cache.

This often improves performance and does not necessarily indicate memory pressure.

### 3.1 `free`

```
free -h
```

Example:

```
               total   used   free   shared   buff/cache   available
Mem:           7.7Gi   4.2Gi  400Mi     200Mi      3.1Gi       3.0Gi
Swap:          2.0Gi   100Mi  1.9Gi
```

### Important memory fields

| Field      | Meaning                                                                        |
| ---------- | ------------------------------------------------------------------------------ |
| total      | Physical memory total                                                          |
| used       | Memory considered used by the reporting calculation                            |
| free       | Completely unused memory                                                       |
| buff/cache | Memory used for kernel buffers and caches                                      |
| available  | Estimate of memory available for new applications without substantial swapping |
| swap       | Swap space usage                                                               |

`available` is often a more useful first indicator than `free`.

### 3.2 Inspect `/proc/meminfo`

```
cat /proc/meminfo
```

Important fields include:

```
MemTotal
MemFree
MemAvailable
Cached
Buffers
SwapTotal
SwapFree
Dirty
Writeback
```

### 3.3 `vmstat`

```
vmstat 1 5
```

Important fields:

| Field | Meaning                                |
| ----- | -------------------------------------- |
| `r`   | Runnable tasks                         |
| `b`   | Tasks blocked in uninterruptible sleep |
| `si`  | Swap-in rate                           |
| `so`  | Swap-out rate                          |
| `bi`  | Blocks received from block devices     |
| `bo`  | Blocks sent to block devices           |
| `us`  | User CPU time                          |
| `sy`  | Kernel CPU time                        |
| `id`  | Idle CPU time                          |
| `wa`  | I/O wait                               |

The first `vmstat` report often reflects averages since boot; subsequent reports reflect the requested intervals.

### 3.4 Swap monitoring

```
swapon --show
```

```
free -h
```

Swap is not automatically a problem.

More concerning indicators include sustained swap activity, memory allocation stalls, rising latency, and out-of-memory events.

### 3.5 Diagnose OOM events

```
sudo journalctl -k -b |
grep -Ei 'out of memory|oom|killed process'
```

Also inspect cgroup memory restrictions:

```
systemctl show myapp.service \
  -p MemoryCurrent \
  -p MemoryMax
```

### 3.6 Memory pressure information

On kernels supporting Pressure Stall Information:

```
cat /proc/pressure/memory
```

Example:

```
some avg10=0.50 avg60=0.20 avg300=0.10 total=123456
full avg10=0.05 avg60=0.01 avg300=0.00 total=1234
```

PSI measures time that tasks are delayed by resource pressure. It can identify contention that utilization percentages alone do not reveal.

### Production example

An EC2 instance with 2 GiB RAM hosts a Python application.

Symptoms:

```
Application restarts frequently
HTTP requests intermittently fail
Kernel logs contain OOM messages
```

Likely investigation areas:

- Memory leak.
- Too many application workers.
- Large in-memory objects.
- Incorrect container memory limits.
- Insufficient instance memory.

The correct fix depends on the cause. Increasing instance size can be necessary, but it should not replace investigation of a memory leak.

## 4. Disk capacity monitoring

Disk capacity monitoring determines whether filesystems have sufficient free space and inodes.

### 4.1 `df`

```
df -h
```

Example:

```
Filesystem       Size  Used Avail Use% Mounted on
/dev/nvme0n1p1    30G   24G   6G   80% /
```

Check a particular filesystem:

```
df -h /
```

### 4.2 Inode monitoring

```
df -i
```

A filesystem can have available storage space but still fail to create files if its inodes are exhausted.

This often occurs when an application generates millions of tiny files.

### 4.3 `du`

Measure directory size:

```
sudo du -sh /var/log
```

Find large directories:

```
sudo du -x -h --max-depth=1 /var | sort -h
```

The `-x` option keeps the traversal within one filesystem.

### 4.4 `lsblk`

```
lsblk -f
```

Displays block devices, filesystems, UUIDs, and mount information.

### 4.5 Why `df` and `du` may disagree

Suppose:

```
df reports: 25 GB used
du reports: 18 GB
```

Possible causes include:

- Deleted files that remain open.
- Filesystem metadata.
- Files hidden by mounted filesystems.
- Permission or traversal limitations.

Investigate deleted-but-open files:

```
sudo lsof +L1
```

Do not delete random files to recover space. Identify the ownership and purpose of the data first.

### 4.6 Disk capacity thresholds

Illustrative policy:

| Usage     | Example response                     |
| --------- | ------------------------------------ |
| Under 70% | Normal observation                   |
| 70–80%    | Watch growth                         |
| 80–90%    | Investigate capacity trend           |
| Above 90% | High-priority capacity investigation |

Thresholds should reflect filesystem size, data growth rate, and time needed for remediation.

A large filesystem with 15% free space may still have far more remaining capacity than a small filesystem with 40% free space.

## 5. Disk I/O performance monitoring

**Disk capacity and disk performance are different.**

A filesystem can be only 30% full while the underlying storage has severe I/O latency.

### 5.1 Key storage metrics

| Metric      | Meaning                            |
| ----------- | ---------------------------------- |
| IOPS        | Input/output operations per second |
| Throughput  | Data transferred per second        |
| Latency     | Time to complete I/O operations    |
| Queue depth | Outstanding I/O operations         |
| Utilization | Time a device reports I/O activity |
| Errors      | Failed I/O operations              |

### 5.2 `iostat`

Install `sysstat` if necessary.

Run:

```
iostat -xz 1 5
```

Example fields:

| Field     | Meaning                                 |
| --------- | --------------------------------------- |
| `r/s`     | Reads per second                        |
| `w/s`     | Writes per second                       |
| `rkB/s`   | Read throughput                         |
| `wkB/s`   | Write throughput                        |
| `r_await` | Average read completion latency         |
| `w_await` | Average write completion latency        |
| `aqu-sz`  | Average I/O queue size                  |
| `%util`   | Percentage of time with I/O in progress |

Field names vary across `sysstat` versions.

### 5.3 What does `%util` mean?

A `%util` value close to 100% can indicate sustained activity and possible saturation on some traditional devices.

However, modern SSDs and NVMe storage support parallel I/O. A single utilization percentage does not reliably establish saturation.

Examine latency, queueing, throughput, provider limits, and application performance together.

### 5.4 Find processes generating I/O

```
pidstat -d 1 5
```

If `iotop` is installed and supported:

```
sudo iotop
```

### 5.5 Kernel storage errors

```
sudo journalctl -k -b |
grep -Ei 'I/O error|nvme|ext4|xfs'
```

### Production scenario: Slow database

A PostgreSQL database shows slow queries.

You observe:

```
CPU:                 35%
Memory available:    3 GB
Disk latency:        80 ms
I/O queue:           Growing
```

This suggests investigating storage performance, rather than assuming CPU is the bottleneck.

Potential causes:

- Excessive random I/O.
- Inefficient queries.
- Missing indexes.
- Storage throughput or IOPS limits.
- Heavy background writes.
- Insufficient cache.
- Storage contention.

On AWS EBS, correlate host-level measurements with relevant EBS metrics and the provisioned volume capabilities.

## 6. Process monitoring

A process is a running instance of a program.

Process monitoring helps identify resource consumption, abnormal execution, and unexpected termination.

### 6.1 `ps`

```
ps aux
```

Show top processes by CPU:

```
ps aux --sort=-%cpu | head -n 11
```

Show top processes by memory:

```
ps aux --sort=-%mem | head -n 11
```

### 6.2 `pgrep`

Find PIDs:

```
pgrep -a nginx
```

### 6.3 `pstree`

```
pstree -p
```

Displays relationships between processes.

### 6.4 Monitor a particular process

```
top -p 1234
```

```
pidstat -r -u -d -p 1234 1 5
```

This helps correlate CPU, memory, and disk behavior for the selected process.

### 6.5 Process states

| State | Meaning                                  |
| ----- | ---------------------------------------- |
| `R`   | Running or runnable                      |
| `S`   | Interruptible sleep                      |
| `D`   | Uninterruptible sleep                    |
| `T`   | Stopped or traced                        |
| `Z`   | Zombie                                   |
| `I`   | Idle kernel thread on applicable kernels |

A process in `D` state may be waiting on I/O or another kernel operation. Repeated or sustained uninterruptible waits deserve investigation.

### 6.6 File descriptors

```
sudo lsof -p 1234
```

Count open descriptors:

```
ls /proc/1234/fd | wc -l
```

Check limits:

```
cat /proc/1234/limits
```

A continuously increasing file-descriptor count can indicate a descriptor leak, though a growing count may also be legitimate under rising workload.

### 6.7 Thread monitoring

```
ps -T -p 1234
```

Or:

```
top -H -p 1234
```

Useful for debugging multithreaded applications.

## 7. Network monitoring

Network monitoring helps diagnose latency, packet loss, connection failures, drops, and unusual traffic patterns.

### 7.1 Interfaces

```
ip -s link
```

Look for transmit/receive errors and dropped packets.

### 7.2 IP addresses and routes

```
ip addr
ip route
```

Determine routing to a destination:

```
ip route get 8.8.8.8
```

### 7.3 Listening sockets

```
sudo ss -tulnp
```

Inspect established TCP sessions:

```
ss -tn state established
```

### 7.4 TCP statistics

```
ss -s
```

This summarizes socket usage.

### 7.5 Connectivity

```
ping -c 4 1.1.1.1
```

A failed ping does not necessarily imply an application is unreachable; ICMP may be filtered.

### 7.6 DNS resolution

```
dig example.com
```

```
getent ahosts example.com
```

### 7.7 HTTP performance

```
curl -sS -o /dev/null \
  -w 'DNS=%{time_namelookup} TCP=%{time_connect} TLS=%{time_appconnect} Total=%{time_total}\n' \
  https://example.com
```

This helps identify the phase contributing to total request time.

### 7.8 Packet capture

For authorized diagnostics:

```
sudo tcpdump -ni any 'tcp port 443'
```

Packet captures can contain sensitive metadata and application data. Restrict collection and access.

### Production example

An API is reachable locally but not from another server.

Diagnostic sequence:

```
sudo ss -lntp
```

```
curl -v http://127.0.0.1:8000/health
```

```
ip route
```

Then inspect the host firewall, AWS security groups, NACLs, and relevant network paths.

A healthy application process does not guarantee network reachability.

## 8. Service monitoring

A service might be active but unable to perform its function.

### 8.1 Inspect systemd services

```
systemctl status nginx
```

```
systemctl --failed
```

### 8.2 Check service state

```
systemctl is-active nginx
```

### 8.3 Inspect service logs

```
sudo journalctl -u nginx -n 100 --no-pager
```

### 8.4 Process health vs application health

| Check                          | What it confirms                                              |
| ------------------------------ | ------------------------------------------------------------- |
| `systemctl is-active`          | Unit is active according to systemd                           |
| `ss -lntp`                     | Service is listening on a socket                              |
| `curl /health`                 | Application responded to an HTTP health request               |
| Database-aware readiness check | Required database dependency is available                     |
| External synthetic request     | User-facing operation works through the intended network path |

**A good production monitoring system uses multiple layers of health checks.**

For example, `/health/live` might indicate that the application process is alive, while `/health/ready` indicates that it can serve traffic.

Avoid making liveness checks depend on every external service; otherwise, a temporary downstream outage can cause unnecessary restart loops.

## 9. Historical monitoring using `sar`

Commands such as `top` and `free` show what is happening now.

But a user might report:

> The server was slow at 3 AM. It is working normally now.

To investigate historical behavior, you need metrics collected over time.

`sar`, from the `sysstat` package, can report recorded CPU, memory, disk, and network statistics.

### 9.1 Install sysstat

Ubuntu:

```
sudo apt install -y sysstat
```

Amazon Linux 2023:

```
sudo dnf install -y sysstat
```

Historical collection must be configured and active. Installing the package alone does not guarantee historical records exist.

### 9.2 CPU statistics

```
sar -u 1 5
```

### 9.3 Memory statistics

```
sar -r 1 5
```

### 9.4 Swap activity

```
sar -W 1 5
```

### 9.5 Disk statistics

```
sar -d -p 1 5
```

### 9.6 Network statistics

```
sar -n DEV 1 5
```

### 9.7 Historical records

A typical historical data directory is:

```
/var/log/sysstat/
```

Some distributions use:

```
/var/log/sa/
```

On systems with an active collection schedule, a command such as:

```
sar -u
```

can display recorded CPU activity.

### Production value

Historical metrics allow you to compare:

- Before vs after deployment.
- Normal vs abnormal traffic periods.
- Weekday vs weekend demand.
- Current usage vs previous capacity trends.

However, `sar` history is local to the host and may be lost if an EC2 instance is replaced. Central metrics storage is preferable for long-term production monitoring.

## 10. Understanding `/proc` and `/sys`

Linux exposes significant runtime information through virtual filesystems.

### 10.1 `/proc`

`/proc` provides process and kernel information.

Useful paths:

| Path               | Information                |
| ------------------ | -------------------------- |
| `/proc/cpuinfo`    | CPU details                |
| `/proc/meminfo`    | Memory statistics          |
| `/proc/loadavg`    | Load averages              |
| `/proc/uptime`     | System uptime              |
| `/proc/diskstats`  | Block-device statistics    |
| `/proc/net/dev`    | Network interface counters |
| `/proc/pressure/`  | Resource pressure metrics  |
| `/proc/PID/status` | Process status             |
| `/proc/PID/limits` | Process resource limits    |

Examples:

```
cat /proc/loadavg
```

```
cat /proc/pressure/cpu
```

```
cat /proc/1234/status
```

### 10.2 `/sys`

`/sys` exposes kernel device and subsystem information.

Useful locations:

```
/sys/class/net/
/sys/block/
/sys/fs/cgroup/
```

Examples:

```
cat /sys/class/net/eth0/operstate
```

Replace `eth0` with the actual interface.

For cgroup v2:

```
cat /sys/fs/cgroup/memory.current
```

The path shown refers to the cgroup mounted at that location. Individual systemd services usually have their own cgroup paths.

### 10.3 Why these matter

Tools such as `free`, `top`, `vmstat`, and system exporters often obtain metrics from kernel interfaces.

Understanding these underlying sources helps you verify monitoring values rather than treating command output as a black box.

## 11. Production monitoring with Prometheus and Grafana

Manual Linux commands are useful for investigation, but production systems need automated metric collection, historical storage, queries, dashboards, and alerts.

A common open-source stack is:

- **Node Exporter:** Exposes Linux host metrics.
- **Prometheus:** Scrapes and stores time-series metrics.
- **Grafana:** Visualizes metrics and supports alerting workflows.
- **Alertmanager:** Groups, routes, and manages alerts from Prometheus-style alerting systems.

### 11.1 Monitoring architecture

```
EC2 Linux Server A
   |
   +-- Node Exporter :9100
              |
              |
EC2 Linux Server B
   |          |
   +-- Node Exporter :9100
              |
              v
        Prometheus
        (scrapes metrics)
              |
        +-----+------+
        |            |
     Grafana     Alert rules
        |            |
    Dashboard    Alertmanager
                     |
                On-call team
```

Node Exporter's metrics endpoint should not be publicly exposed without appropriate network and authentication controls.

### 11.2 Example Prometheus metrics

Node Exporter can expose metrics such as:

```
node_cpu_seconds_total
node_memory_MemAvailable_bytes
node_filesystem_avail_bytes
node_filesystem_size_bytes
node_disk_read_bytes_total
node_network_receive_bytes_total
```

Metrics have labels and may represent counters, gauges, histograms, or other types.

### 11.3 PromQL examples

CPU busy time ratio, averaged across CPUs:

```
100 * (
  1 - avg by (instance) (
    rate(node_cpu_seconds_total{mode="idle"}[5m])
  )
)
```

Approximate memory utilization:

```
100 * (
  1 -
  node_memory_MemAvailable_bytes
  /
  node_memory_MemTotal_bytes
)
```

Root filesystem usage:

```
100 * (
  1 -
  node_filesystem_avail_bytes{mountpoint="/"}
  /
  node_filesystem_size_bytes{mountpoint="/"}
)
```

Use the correct label selectors for your deployment; the examples assume relevant exporter metrics and compatible filesystem labels.

### 11.4 Useful dashboards

A Linux infrastructure dashboard commonly includes:

| Dashboard area | Metrics                           |
| -------------- | --------------------------------- |
| Overview       | Availability, CPU, memory, disk   |
| CPU            | Busy time, load, runnable tasks   |
| Memory         | Available RAM, swap, PSI          |
| Disk           | Capacity, IOPS, latency, errors   |
| Network        | Throughput, drops, errors         |
| Services       | Health, restarts, failures        |
| Application    | Request rate, latency, error rate |

Dashboards should answer operational questions rather than simply display every available metric.

## 12. AWS EC2 monitoring with CloudWatch

CloudWatch is the AWS-native monitoring service used for infrastructure metrics, logs, dashboards, and alarms.

### 12.1 Default EC2 metrics vs guest-level metrics

| Metric                   | Standard EC2 metrics | CloudWatch Agent usually needed |
| ------------------------ | -------------------- | ------------------------------- |
| CPU utilization          | Yes                  | No                              |
| Network in/out           | Yes                  | No                              |
| EC2 status checks        | Yes                  | No                              |
| Memory utilization       | No                   | Yes                             |
| Filesystem disk usage    | No                   | Yes                             |
| Swap usage               | No                   | Yes                             |
| Guest OS process metrics | No                   | Agent or other instrumentation  |

The CloudWatch Agent must be installed, configured, and granted the necessary permissions to publish guest metrics.

### 12.2 CloudWatch Agent architecture

```
Linux EC2
   |
   +-- CPU and memory metrics
   +-- Filesystem metrics
   +-- Selected logs
   |
CloudWatch Agent
   |
   v
Amazon CloudWatch
   |
   +-- Metrics
   +-- Logs
   +-- Dashboards
   +-- Alarms
   |
SNS / Incident management
```

### 12.3 Important CloudWatch metrics

Common EC2 metrics include:

- `CPUUtilization`
- `NetworkIn`
- `NetworkOut`
- `StatusCheckFailed`
- `StatusCheckFailed_Instance`
- `StatusCheckFailed_System`

EBS monitoring provides additional volume-level metrics, depending on the EBS volume type and available metric set.

### 12.4 AWS operational considerations

When designing EC2 monitoring, account for:

- Instance type and vCPU capacity.
- EBS IOPS and throughput provisioning.
- Network performance limits.
- CloudWatch metric resolution.
- Alarm evaluation periods.
- Agent reliability.
- CloudWatch ingestion, retention, and alarm costs.

For burstable instance families, CPU credit metrics are also relevant when diagnosing sustained performance limitations.

## 13. Alerting and SRE monitoring

Monitoring becomes operationally useful when it supports actionable alerting.

A poorly designed alerting system may generate thousands of notifications without helping engineers resolve incidents.

### 13.1 Example alert severity

| Severity      | Example                         | Response           |
| ------------- | ------------------------------- | ------------------ |
| Informational | Disk usage trending upward      | Capacity review    |
| Warning       | Filesystem 85% full             | Investigate growth |
| Critical      | Filesystem 98% full and growing | Immediate response |
| Critical      | Application requests failing    | Incident response  |

These thresholds are illustrative. Appropriate values depend on workload and remaining time to failure.

### 13.2 Golden signals

Google SRE popularized four useful service monitoring signals:

| Signal     | What it measures                                |
| ---------- | ----------------------------------------------- |
| Latency    | Time taken to serve requests                    |
| Traffic    | Demand on the service                           |
| Errors     | Failed operations                               |
| Saturation | How close resources are to capacity constraints |

For application reliability, these often provide more direct evidence of user impact than CPU utilization alone.

### 13.3 Example alert rule

```
groups:
  - name: linux-alerts
    rules:
      - alert: HighRootFilesystemUsage
        expr: |
          100 * (
            1 -
            node_filesystem_avail_bytes{mountpoint="/"}
            /
            node_filesystem_size_bytes{mountpoint="/"}
          ) > 90
        for: 10m
        labels:
          severity: warning
        annotations:
          summary: "Root filesystem usage exceeds 90%"
```

This is an illustrative Prometheus rule. Production rules need suitable label selection, validation, and contextual thresholds.

### 13.4 Avoid alert fatigue

Prefer alerts that:

- Identify a meaningful failure or risk.
- Include the affected service and host.
- Have a clear owner.
- Include a troubleshooting runbook.
- Are tested.
- Avoid repeated duplicate notifications.

**Alert on user impact and imminent resource exhaustion, not every transient fluctuation.**

## 14. Production troubleshooting and root cause analysis

Here are common incidents Linux and Cloud Engineers investigate.

### Incident 1 — High CPU usage

**Symptoms:** Slow HTTP responses and high CPU utilization.

**Diagnostics:**

```
uptime
top
mpstat -P ALL 1 5
pidstat -u 1 5
```

**Possible causes:** CPU-intensive application work, inefficient code, an unexpected process, excessive concurrency, or insufficient capacity.

**Verification:** Compare CPU pressure and application latency before and after remediation.

### Incident 2 — Memory exhaustion

**Symptoms:** Application restarts and OOM messages.

**Diagnostics:**

```
free -h
vmstat 1 5
cat /proc/pressure/memory
sudo journalctl -k -b | grep -Ei 'oom|out of memory'
```

**Possible causes:** Memory leak, excessive worker count, insufficient RAM, or cgroup memory limits.

**Verification:** Confirm stable memory behavior under a representative workload.

### Incident 3 — Disk full

**Symptoms:** Applications fail to write files, logs stop appearing, or databases report storage errors.

**Diagnostics:**

```
df -h
df -i
sudo du -x -h --max-depth=1 /var | sort -h
sudo lsof +L1
```

**Possible causes:** Log growth, temporary data, backups, inode exhaustion, or deleted files still held open.

**Verification:** Confirm sufficient free capacity and that growth is controlled.

### Incident 4 — High disk latency

**Symptoms:** Database queries and filesystem operations become slow.

**Diagnostics:**

```
iostat -xz 1 5
pidstat -d 1 5
sudo journalctl -k -b -p warning
```

**Possible causes:** Excessive I/O, storage limits, inefficient queries, queueing, or filesystem/device errors.

**Verification:** Measure improvement in I/O latency and affected application operations.

### Incident 5 — Network connectivity failure

**Symptoms:** A service works locally but is unavailable remotely.

**Diagnostics:**

```
ip addr
ip route
sudo ss -lntp
curl -v http://127.0.0.1:8000/health
```

**Possible causes:** Incorrect binding address, firewall rules, missing routes, security groups, or upstream networking failures.

**Verification:** Test from the actual client network path, not just localhost.

### Incident 6 — EC2 CPU spikes after deployment

**Symptoms:** Application latency increases immediately after a new release.

**Investigation procedure:**

1. Identify deployment time and version.
2. Compare CPU and latency before and after deployment.
3. Identify high-CPU processes.
4. Check application logs and recent code changes.
5. Determine whether the new version introduced inefficient behavior.
6. Roll back when necessary.
7. Verify metrics return to expected levels.
8. Add a regression test or capacity control to prevent recurrence.

### Root cause analysis template

```
Incident ID:
Date and time:
Affected services:
Customer impact:

Detection:
How was the incident identified?

Timeline:
What happened and when?

Evidence:
Relevant metrics, logs, traces and changes.

Root cause:
What technical condition caused the failure?

Contributing factors:
What made the impact worse?

Remediation:
What restored normal service?

Prevention:
What changes will prevent recurrence?

Verification:
How was recovery confirmed?
```

## 15. Interactive Linux monitoring dashboard practice

The following example uses **simulated metrics** to practice incident triage. It is not connected to a real server.

Choose a scenario below. Compare utilization and HTTP latency, then check the suggested next measurement.

## 16. Hands-on monitoring labs


### Lab 1 — CPU monitoring

- Inspect uptime and load average
- Use top and htop
- Inspect individual CPUs with mpstat
- Identify CPU-heavy processes using pidstat
- Explain utilization vs saturation

### Lab 2 — Memory and swap

- Inspect memory using free
- Read /proc/meminfo
- Monitor memory with vmstat
- Inspect swap usage
- Investigate memory pressure and OOM events

### Lab 3 — Disk capacity

- Inspect filesystem usage using df
- Inspect inode utilization
- Identify large directories using du
- Inspect block devices using lsblk
- Investigate deleted-but-open files

### Lab 4 — Disk performance

- Use iostat for I/O metrics
- Identify high-I/O processes
- Inspect disk latency and queues
- Inspect kernel storage errors
- Document possible storage bottlenecks

### Lab 5 — Process and service monitoring

- List processes using ps
- Find processes using pgrep
- Inspect file descriptors
- Inspect systemd service status
- Create an application health check

### Lab 6 — Network monitoring

- Inspect interface errors
- Analyze listening sockets using ss
- Inspect routes and IP addresses
- Test DNS and HTTP latency
- Perform a controlled tcpdump capture

### Lab 7 — Historical monitoring

- Install and configure sysstat
- Collect CPU history
- Inspect memory history
- Inspect disk and network statistics
- Compare two periods of system activity

### Lab 8 — Central monitoring

- Understand Node Exporter metrics
- Create PromQL CPU and memory queries
- Design a Grafana infrastructure dashboard
- Create an example alert rule
- Document secure metric collection

### Lab 9 — AWS EC2 monitoring

- Inspect EC2 CPU metrics in CloudWatch
- Identify required guest-level metrics
- Review EBS performance metrics
- Design a CloudWatch alarm
- Document monitoring cost and retention

### Lab 10 — Production incident response

- Investigate a simulated CPU incident
- Investigate memory pressure
- Investigate a full filesystem
- Diagnose slow application responses
- Write a complete RCA report

## 17. System monitoring interview questions

Use these questions to review the preceding chapters.

1. What is Linux system monitoring?

2. What is the difference between monitoring and observability?

3. What is load average?

4. Does load average equal CPU utilization?

5. What is the difference between top and htop?

6. What is vmstat?

7. What is the difference between free and available memory?

8. What is swap?

9. What is an OOM kill?

10. What is the difference between df and du?

11. What is inode exhaustion?

12. What is iostat?

13. What is IOPS?

14. What is disk latency?

15. What is pidstat?

16. What is sar?

17. What is Node Exporter?

18. What is the difference between Prometheus and Grafana?

19. Does CloudWatch collect EC2 memory utilization by default?

20. What are the four golden signals?

21. What is alert fatigue?

22. How do you troubleshoot a slow Linux server?

## 18. Essential command reference

| Category               | Commands                                                           |
| ---------------------- | ------------------------------------------------------------------ |
| System overview        | `uptime`, `hostnamectl`                                            |
| CPU                    | `top`, `htop`, `mpstat`                                            |
| Per-process CPU        | `pidstat -u`                                                       |
| Memory                 | `free -h`, `vmstat`, `/proc/meminfo`                               |
| Swap                   | `swapon --show`                                                    |
| Resource pressure      | `/proc/pressure/cpu`, `/proc/pressure/memory`, `/proc/pressure/io` |
| Filesystem capacity    | `df -h`, `df -i`                                                   |
| Directory sizes        | `du -sh`, `du --max-depth`                                         |
| Block devices          | `lsblk`                                                            |
| Disk performance       | `iostat -xz`                                                       |
| Per-process I/O        | `pidstat -d`, `iotop`                                              |
| Processes              | `ps`, `pgrep`, `pstree`, `lsof`                                    |
| Network interfaces     | `ip -s link`                                                       |
| Network sockets        | `ss -tulnp`, `ss -s`                                               |
| DNS and connectivity   | `dig`, `ping`, `curl`                                              |
| Packet inspection      | `tcpdump`                                                          |
| Services               | `systemctl`, `journalctl`                                          |
| Historical performance | `sar`                                                              |
| EC2 infrastructure     | CloudWatch metrics and alarms                                      |

## 19. Final capstone — Build a production monitoring system on AWS

### Project goal

Deploy a Python application on an EC2 instance and implement a complete monitoring workflow.

### Architecture

```
                       Application users
                               |
                             HTTPS
                               |
                        AWS Load Balancer
                               |
                           EC2 Linux
                               |
               +---------------+---------------+
               |               |               |
          Node Exporter   Application     CloudWatch Agent
               |            Metrics            |
               |               |               +--> CloudWatch
               +-------+-------+
                       |
                   Prometheus
                       |
              +--------+--------+
              |                 |
           Grafana          Alertmanager
              |                 |
          Dashboards       Notifications
                                |
                         On-call engineer
                                |
                        Incident runbook
```

### Required tasks

1. Deploy a test Python application on EC2.
2. Measure CPU, RAM, disk capacity, disk latency, and network activity using Linux commands.
3. Set up Node Exporter with restricted network access.
4. Configure Prometheus to scrape metrics.
5. Create a Grafana dashboard for host and application health.
6. Define alerts for application downtime and critical capacity conditions.
7. Configure CloudWatch monitoring for relevant AWS infrastructure metrics.
8. Simulate high CPU usage on a disposable instance.
9. Simulate an application outage.
10. Investigate the failure using metrics and logs.
11. Document root cause, remediation, and prevention.

### Success criteria

The monitoring environment should demonstrate that you can identify an unhealthy server, determine whether the problem affects users, locate the most likely bottleneck, access historical evidence, and confirm recovery.

For an advanced version, automate monitoring installation using Ansible or Terraform and manage dashboard and alert definitions as code.

**Key engineering principle:** Monitoring is not about collecting every possible metric. It is about collecting reliable evidence that enables fast detection, accurate diagnosis, and measurable recovery.

**Next module: Module 19 — Linux Troubleshooting & Incident Management** — A systematic approach to boot failures, service outages, high CPU, memory leaks, network failures, disk problems, kernel errors, root cause analysis, and production incident runbooks.

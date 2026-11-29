# Linux Administration Masterclass — Module 27: Linux Troubleshooting

Beginner → Intermediate → Advanced → Production DevOps / Cloud / SRE

**Linux Troubleshooting** is the systematic process of identifying, investigating, diagnosing, resolving, and preventing problems affecting Linux operating systems, applications, services, networks, storage, and infrastructure.

This module brings together everything learned in Modules 1–26.

In earlier modules, you learned commands such as `top`, `journalctl`, `systemctl`, `ss`, `df`, `free`, `iostat`, and `tcpdump`.

In **Module 27**, the focus changes from *how to use a command* to **how to identify which command you need, interpret its output, prove the root cause, and safely restore production service**.

Consider a real incident:

> An application hosted on AWS EC2 was working yesterday. After a GitHub Actions deployment, users began receiving HTTP 502 errors. The EC2 instance is running, Docker is installed, and GitHub Actions reports success.

A beginner may restart Docker or reboot EC2.

An experienced engineer investigates the entire request path, identifies which component is failing, and verifies whether the deployment actually produced a healthy application.

That is the skill this module develops.

## Learning objectives

After completing Module 27, you should be able to:

- Diagnose Linux problems using a structured investigation process.
- Separate symptoms, causes, and contributing factors.
- Troubleshoot CPU, memory, disk, network, and service failures.
- Investigate boot failures and kernel problems.
- Diagnose SSH and Linux permission errors.
- Troubleshoot Docker and Kubernetes workloads.
- Investigate EC2 connectivity and AWS infrastructure failures.
- Correlate logs, metrics, deployments, and system changes.
- Recover services without unnecessary data loss or downtime.
- Create production incident runbooks and root cause analysis reports.

## Module 27 syllabus

| Section | Topic                           | Practical outcome                                |
| ------- | ------------------------------- | ------------------------------------------------ |
| 1       | Troubleshooting fundamentals    | Develop investigation methodology                |
| 2       | Linux diagnostic workflow       | Identify the failing layer                       |
| 3       | System health                   | Establish a reliable baseline                    |
| 4       | CPU troubleshooting             | Diagnose CPU saturation                          |
| 5       | Memory troubleshooting          | Investigate leaks, swap, and OOM                 |
| 6       | Disk troubleshooting            | Diagnose capacity and I/O issues                 |
| 7       | Process troubleshooting         | Investigate stuck or crashed processes           |
| 8       | Service troubleshooting         | Diagnose systemd failures                        |
| 9       | Networking troubleshooting      | Isolate DNS, TCP, routing, and firewall problems |
| 10      | SSH troubleshooting             | Restore remote access                            |
| 11      | Filesystem and permissions      | Investigate access failures                      |
| 12      | Boot and kernel troubleshooting | Recover startup failures                         |
| 13      | Application troubleshooting     | Diagnose Nginx, Python, and databases            |
| 14      | Docker troubleshooting          | Investigate containers and images                |
| 15      | Kubernetes troubleshooting      | Diagnose Pods, Services, and networking          |
| 16      | AWS EC2 troubleshooting         | Correlate host and cloud infrastructure          |
| 17      | Incident management             | Coordinate production recovery                   |
| 18      | Root cause analysis             | Document and prevent recurrence                  |
| 19      | Hands-on labs                   | Practice real incidents                          |
| 20      | Interviews and capstone         | Demonstrate production readiness                 |

## 1. What is troubleshooting?

Troubleshooting is an evidence-based process for determining why a system is not behaving as expected.

A problem can have several layers.

For example, a website may fail because:

- The domain resolves to the wrong IP address.
- A security group blocks TCP 443.
- Nginx is stopped.
- Nginx cannot connect to the backend.
- The Python application crashed.
- Database authentication failed.
- The database disk is full.

All of these can produce a similar user-visible symptom: the website is unavailable.

### 1.1 Symptom vs root cause

| Concept             | Meaning                                     | Example                                       |
| ------------------- | ------------------------------------------- | --------------------------------------------- |
| Symptom             | What is observed                            | HTTP 502 response                             |
| Immediate cause     | Mechanism producing the symptom             | Reverse proxy cannot reach backend            |
| Root cause          | Underlying problem that requires correction | Deployment started backend on wrong port      |
| Contributing factor | Condition increasing impact or likelihood   | Missing deployment readiness check            |
| Remediation         | Action restoring the service                | Correct port configuration and redeploy       |
| Prevention          | Control reducing recurrence                 | Automated configuration and health validation |

### 1.2 Why random commands are dangerous

Imagine:

```
Website unavailable
       |
       v
Restart Nginx
       |
       v
Restart Docker
       |
       v
Reboot EC2
       |
       v
Delete container
       |
       v
Still unavailable
```

This approach can:

- Increase downtime.
- Destroy volatile diagnostic evidence.
- Interrupt unrelated applications.
- Introduce additional failures.
- Conceal the original cause.
- Cause data loss if stateful resources are handled incorrectly.

**Rule: Diagnose before changing. When immediate mitigation is necessary, preserve the evidence you reasonably can and document the change.**

## 2. The professional Linux troubleshooting methodology

A good troubleshooting process is repeatable.

1

Identify the symptom

What failed? Who is affected? When did it begin?

2

Define the scope

One process, one host, a subnet, or the entire service?

3

Collect evidence

Metrics, logs, status, configuration and recent changes

4

Identify the failing layer

Application, process, OS, network, storage or infrastructure

5

Form a hypothesis

Choose an explanation that fits the observations

6

Test the hypothesis

Run a targeted, minimally invasive diagnostic

7

Mitigate and fix

Restore service using the safest effective action

8

Verify recovery

Check the original symptom and all important dependencies

9

Prevent recurrence

Document RCA, add tests, monitoring and controls

### 2.1 Ask the right questions

When an incident occurs, establish:

1. **What changed?** Deployment, configuration, kernel update, DNS, security group, secrets, or workload?
2. **When did the failure begin?** Compare timestamps across systems.
3. **Who is affected?** All users, one region, one host, or one endpoint?
4. **What still works?** DNS resolution, TCP connection, localhost health check, application process?
5. **Is the failure reproducible?** Always, intermittently, or only under load?
6. **What is the business impact?** Full outage, degraded performance, or a noncritical background job?
7. **What is the safest mitigation?** Rollback, restart, failover, capacity increase, or configuration repair?

### 2.2 Golden rule: Change one variable at a time

Suppose an application cannot connect to PostgreSQL.

Don't simultaneously modify:

```
Security group
Host firewall
PostgreSQL configuration
Database password
Application environment
```

You won't know which change fixed the problem, and you may introduce security weaknesses.

Instead, test connectivity, identify the failing layer, and make the smallest justified change.

### 2.3 Evidence hierarchy

Use multiple independent signals.

| Evidence                | Example                             | Limitation                      |
| ----------------------- | ----------------------------------- | ------------------------------- |
| User symptom            | Website returns HTTP 502            | Doesn't identify backend cause  |
| Metrics                 | Error rate increased at 10:15       | Doesn't always explain why      |
| Logs                    | Database connection refused         | May be a consequence            |
| Process state           | Backend not running                 | Doesn't explain original exit   |
| Configuration           | Wrong database hostname             | Can establish a plausible cause |
| Change history          | Deployment modified hostname        | Helps connect cause to event    |
| Controlled verification | Correcting hostname restores health | Stronger causal evidence        |

Do not confuse correlation with causation.

## 3. The first five minutes: Initial system health checks

These commands help establish a broad picture of a Linux host.

### 3.1 Identify the machine

```
hostnamectl
```

```
uname -r
```

```
uptime
```

Check the current time:

```
date -Is
```

Correct timestamps are essential when correlating logs and deployments.

### 3.2 CPU health

```
top
```

```
uptime
```

```
nproc
```

### 3.3 Memory health

```
free -h
```

```
vmstat 1 5
```

### 3.4 Storage health

```
df -h
```

```
df -i
```

```
lsblk -f
```

### 3.5 Network health

```
ip -br addr
```

```
ip route
```

```
sudo ss -tulnp
```

### 3.6 Service health

```
systemctl --failed
```

```
systemctl status nginx
```

### 3.7 Recent logs

```
sudo journalctl -b -p warning -n 100 --no-pager
```

### 3.8 Interpret results together

| Observation            | What to investigate                           |
| ---------------------- | --------------------------------------------- |
| High load average      | CPU runnable tasks and uninterruptible waits  |
| Low MemAvailable       | Memory pressure and reclaim                   |
| Sustained swap in/out  | Active paging                                 |
| Filesystem full        | Capacity and inode exhaustion                 |
| High disk latency      | Storage queueing and backend limits           |
| Service failed         | Unit configuration and application logs       |
| Listening port missing | Application startup or binding configuration  |
| Kernel errors          | Driver, filesystem, OOM, or hardware problems |
| DNS failure            | Resolver, routing, firewall, or upstream DNS  |

A healthy `systemctl` status or successful SSH login is not enough to declare the application healthy.

## 4. CPU troubleshooting

### Scenario: Server becomes slow during high traffic

Users report:

```
Website response time: 4 seconds
CPU utilization: 96%
```

### Step 1 — Check CPU and load

```
uptime
nproc
```

Example:

```
load average: 8.2, 7.5, 6.8
```

If the host has two logical CPUs, this suggests investigating substantial demand or uninterruptible tasks. Load average is not itself CPU utilization.

### Step 2 — Identify high-CPU processes

```
ps aux --sort=-%cpu | head -n 11
```

Use live monitoring:

```
top
```

### Step 3 — Inspect per-CPU utilization

If `sysstat` is installed:

```
mpstat -P ALL 1 5
```

This helps distinguish one saturated CPU from broadly distributed load.

### Step 4 — Inspect a specific process

```
pidstat -u -p 1234 1 5
```

Replace `1234` with the real PID.

### Step 5 — Check CPU pressure

```
cat /proc/pressure/cpu
```

On supported kernels, this provides scheduling pressure information.

### Root-cause possibilities

| Evidence                       | Possible explanation                     |
| ------------------------------ | ---------------------------------------- |
| One Python process at high CPU | Expensive code path or loop              |
| Multiple workers consuming CPU | High concurrency or request volume       |
| High system CPU time           | Kernel, syscall, or networking overhead  |
| High steal time                | Virtualization-related CPU contention    |
| High load but low CPU usage    | Uninterruptible waits, often I/O-related |
| Container throttling           | CPU quota too restrictive                |

### Remediation

Depending on verified cause:

- Optimize inefficient code.
- Adjust application concurrency.
- Add suitable horizontal capacity.
- Increase CPU capacity where justified.
- Move expensive background workloads to separate workers.
- Adjust cgroup limits based on measurements.

**Do not kill a high-CPU process without determining its role and the impact of termination.**

### Verification

Confirm CPU pressure decreases **and** application latency and error rates improve.

## 5. Memory, swap, and OOM troubleshooting

### Scenario: Python application unexpectedly disappears

An application process stops without a normal Python exception.

### Step 1 — Inspect memory

```
free -h
```

Pay particular attention to `available`, rather than treating `free` as the only usable memory.

### Step 2 — Monitor swap activity

```
vmstat 1 5
```

Inspect `si` and `so`.

Continuous significant swap activity alongside rising latency can indicate memory pressure.

### Step 3 — Inspect OOM records

```
sudo journalctl -k -b |
grep -Ei 'out of memory|oom|killed process'
```

### Step 4 — Identify memory-heavy processes

```
ps aux --sort=-rss | head -n 11
```

### Step 5 — Inspect memory pressure

```
cat /proc/pressure/memory
```

### Step 6 — Check service or container limits

For systemd:

```
systemctl show myapp.service \
  -p MemoryCurrent \
  -p MemoryMax
```

For Docker:

```
docker stats --no-stream
```

### Root-cause possibilities

| Evidence                            | Possible cause                                   |
| ----------------------------------- | ------------------------------------------------ |
| RSS grows continuously              | Potential memory leak or growing cache           |
| Memory usage spikes with traffic    | Too many concurrent requests                     |
| Container OOM but host has free RAM | Container memory limit exceeded                  |
| High swap-in and swap-out           | Active paging                                    |
| Kernel OOM records                  | Host or cgroup memory exhaustion                 |
| Large application workers           | Excessive worker count or memory-intensive tasks |

### Production response

First determine whether the issue is application behavior or capacity.

Possible actions include optimizing memory usage, reducing concurrency, adjusting container limits, increasing memory capacity, or rolling back a regression.

Adding swap is not automatically the correct solution to a workload that consistently exceeds available RAM.

## 6. Disk and filesystem troubleshooting

Storage incidents can affect every service on a host.

### Scenario A — No space left on device

```
OSError: [Errno 28] No space left on device
```

### Step 1 — Check filesystems

```
df -h
```

### Step 2 — Check inodes

```
df -i
```

A filesystem can have free data blocks but no allocatable inodes.

### Step 3 — Find large directories

```
sudo du -x -h --max-depth=1 /var | sort -h
```

Investigate the relevant directory.

Example:

```
sudo du -x -h --max-depth=1 /var/lib | sort -h
```

### Step 4 — Check deleted but open files

```
sudo lsof +L1
```

A deleted file remains allocated while processes retain open references to it.

### Step 5 — Investigate logs

```
journalctl --disk-usage
```

Check ordinary files under `/var/log`.

### Scenario B — Disk is not full but application is slow

Inspect disk performance:

```
iostat -xz 1 5
```

Inspect processes:

```
pidstat -d 1 5
```

Check kernel storage errors:

```
sudo journalctl -k -b |
grep -Ei 'I/O error|nvme|ext4|xfs'
```

### Disk incident comparison

| Symptom                           | Diagnostic focus                                    |
| --------------------------------- | --------------------------------------------------- |
| `No space left on device`         | Blocks and inodes                                   |
| `Read-only file system`           | Mount options, filesystem errors, storage faults    |
| Slow database operations          | I/O latency and queueing                            |
| Missing files after reboot        | Mount configuration and expected data volume        |
| `df` and `du` disagree            | Deleted-open files, metadata, hidden mount contents |
| Disk visible but filesystem small | Partition/LVM/filesystem sizing                     |
| EBS latency spikes                | Host I/O and AWS EBS performance limits             |

### Safe remediation

Choose the action based on evidence:

- Fix excessive log growth.
- Remove only verified disposable files.
- Expand the appropriate filesystem layer.
- Restore a missing volume.
- Correct mount configuration.
- Reduce unnecessary I/O.
- Repair filesystems only using supported offline procedures.

Never run filesystem formatting or repair commands blindly against live application disks.

## 7. Process troubleshooting

### 7.1 Inspect running processes

```
ps aux
```

Find a process by name:

```
pgrep -a python
```

Inspect parent-child relationships:

```
pstree -p
```

### 7.2 Check process state

```
ps -eo pid,ppid,stat,comm
```

Common states:

| State | Meaning               |
| ----- | --------------------- |
| R     | Running or runnable   |
| S     | Interruptible sleep   |
| D     | Uninterruptible sleep |
| T     | Stopped or traced     |
| Z     | Zombie                |

### 7.3 Zombie process

A zombie process has terminated but still has an exit status awaiting collection by its parent.

```
ps -eo pid,ppid,stat,comm |
awk '$3 ~ /^Z/'
```

One short-lived zombie isn't necessarily an emergency. Persistent accumulation may indicate that a parent process is failing to reap children.

### 7.4 Stuck process

If a process is unresponsive:

```
ps -p 1234 -o pid,ppid,stat,etime,comm
```

Inspect threads:

```
ps -T -p 1234
```

Inspect file descriptors:

```
sudo lsof -p 1234
```

When suitable and authorized, tracing may help:

```
sudo strace -p 1234
```

Tracing may expose sensitive data or add performance overhead.

### 7.5 Process termination

A graceful termination request:

```
kill -TERM 1234
```

Forceful termination:

```
kill -KILL 1234
```

`SIGKILL` does not permit ordinary application cleanup.

Prefer service-manager-controlled shutdown or a graceful termination path whenever possible.

## 8. systemd service troubleshooting

### Scenario: Nginx fails to start after configuration changes

### Step 1 — Inspect the service

```
systemctl status nginx.service
```

### Step 2 — Inspect service logs

```
sudo journalctl -u nginx.service \
  -n 100 --no-pager
```

### Step 3 — Validate Nginx configuration

```
sudo nginx -t
```

### Step 4 — Check port conflicts

```
sudo ss -lntp
```

### Step 5 — Inspect the service unit

```
systemctl cat nginx.service
```

### Step 6 — Review failed dependencies

```
systemctl list-dependencies nginx.service
```

### Common service failures

| Error                                | Likely investigation                           |
| ------------------------------------ | ---------------------------------------------- |
| `status=203/EXEC`                    | Executable path, permissions, interpreter      |
| `status=217/USER`                    | Service identity or user configuration         |
| `Permission denied`                  | File ownership, ACL, SELinux/AppArmor          |
| `Address already in use`             | Port conflict                                  |
| `No such file or directory`          | Missing file, executable, or working directory |
| `Start request repeated too quickly` | Crash loop or startup failure                  |
| `Dependency failed`                  | Required unit or mount unavailable             |

### Important nuance: Exit status 203/EXEC

This can happen even when an executable appears to exist.

Possible reasons include:

- Incorrect interpreter in the script shebang.
- Missing runtime loader.
- Invalid executable format.
- No execute permission.
- Access restrictions.
- Filesystem mounted with `noexec`.

Investigate the exact journal error rather than treating every execution failure as a missing file.

## 9. Network troubleshooting — Layer-by-layer diagnosis

Networking problems are among the most common production incidents.

A useful method is to follow the path a request takes.

```
Client
  |
  v
DNS resolution
  |
  v
Client network and routing
  |
  v
AWS security group / NACL
  |
  v
Linux network interface
  |
  v
Host firewall
  |
  v
Listening socket
  |
  v
Nginx / application
  |
  v
Database or other dependency
```

### 9.1 Step 1 — Check the destination address

```
getent ahosts example.com
```

Or:

```
dig example.com
```

Questions:

- Does the domain resolve?
- Does it resolve to the expected address?
- Is the correct DNS server being queried?
- Is the response cached or stale?

### 9.2 Step 2 — Inspect local networking

```
ip -br addr
```

```
ip route
```

Find the selected route:

```
ip route get 8.8.8.8
```

### 9.3 Step 3 — Test network reachability

```
ping -c 4 1.1.1.1
```

A failed ping does not prove that TCP connectivity is broken. ICMP may be filtered.

### 9.4 Step 4 — Test the actual TCP port

```
nc -vz -w 5 example.com 443
```

This tests a TCP connection attempt to port 443.

### 9.5 Step 5 — Inspect listening ports

On the server:

```
sudo ss -tulnp
```

Example:

```
LISTEN 0 128 127.0.0.1:8000
```

This indicates a process listening only on the IPv4 loopback interface.

If the service is intended to be accessed through an Nginx reverse proxy on the same machine, that may be correct.

### 9.6 Step 6 — Inspect HTTP behavior

```
curl -v https://example.com
```

Measure phases:

```
curl -sS -o /dev/null \
  -w 'DNS=%{time_namelookup} TCP=%{time_connect} TLS=%{time_appconnect} TTFB=%{time_starttransfer} TOTAL=%{time_total}\n' \
  https://example.com
```

### 9.7 Step 7 — Inspect firewall policy

Ubuntu:

```
sudo ufw status verbose
```

Where firewalld is in use:

```
sudo firewall-cmd --list-all
```

Also inspect the relevant AWS security groups, NACLs, and routes.

### 9.8 Step 8 — Packet capture

On an authorized system:

```
sudo tcpdump -ni any 'tcp port 443'
```

Packet captures can reveal whether packets reach the host, but capturing application or authentication traffic requires strict access controls.

### 9.9 Interpret common network errors

| Error                  | Likely areas to investigate                           |
| ---------------------- | ----------------------------------------------------- |
| DNS resolution failure | Resolver, DNS record, connectivity                    |
| Connection timed out   | Routing, packet filtering, destination responsiveness |
| Connection refused     | No listener or explicit rejection                     |
| TLS certificate error  | Certificate identity, validity, trust chain           |
| HTTP 404               | Application or routing configuration                  |
| HTTP 500               | Server-side application failure                       |
| HTTP 502               | Gateway/upstream communication failure                |
| HTTP 503               | Service unavailable, upstream health or capacity      |
| HTTP 504               | Gateway waiting too long for upstream                 |

These are diagnostic clues, not definitive root causes.

## 10. SSH troubleshooting

### Scenario: Permission denied (publickey)

```
Permission denied (publickey).
```

This usually indicates that the SSH server did not accept any offered authentication method or key for the requested identity.

### 10.1 Verify username

Common EC2 usernames depend on the AMI.

Examples:

| OS image           | Common default username |
| ------------------ | ----------------------- |
| Ubuntu cloud image | `ubuntu`                |
| Amazon Linux       | `ec2-user`              |

Custom AMIs may use different identities.

### 10.2 Inspect client-side SSH diagnostics

```
ssh -vvv -i ~/.ssh/mykey \
  ubuntu@SERVER_IP
```

Review which key was offered and which authentication methods the server permits.

### 10.3 Verify private key

On Linux:

```
chmod 600 ~/.ssh/mykey
```

Ensure the selected key corresponds to the public key installed for the intended remote user.

### 10.4 Verify server-side SSH keys

Through an authorized existing session or recovery path:

```
ls -ld ~/.ssh
ls -l ~/.ssh/authorized_keys
```

Typical secure permissions:

```
chmod 700 ~/.ssh
chmod 600 ~/.ssh/authorized_keys
```

Ownership and home-directory permission checks also matter.

### 10.5 Inspect SSH logs

Ubuntu:

```
sudo journalctl -u ssh.service -n 100
```

Amazon Linux 2023:

```
sudo journalctl -u sshd.service -n 100
```

### 10.6 Different SSH failures

| Symptom                          | Investigation                                 |
| -------------------------------- | --------------------------------------------- |
| Connection timed out             | Network path, firewall, SSH reachability      |
| Connection refused               | Listener and rejection rules                  |
| Permission denied (publickey)    | Identity, key, authorized_keys, sshd settings |
| Host key verification failed     | Server identity changed or trust mismatch     |
| Too many authentication failures | Excessive offered keys or policy              |
| No matching algorithm            | Client/server cryptographic compatibility     |

**Security warning:** Do not disable host key checking simply to bypass a host identity warning. Verify whether a server was legitimately replaced or whether there is a security problem.

### 10.7 SSH recovery on EC2

If SSH cannot be used, an approved alternative such as Systems Manager Session Manager, EC2 Serial Console, or supported offline EBS recovery may help, depending on configuration and permissions.

## 11. Filesystem and permission troubleshooting

### Scenario: Application receives Permission denied

A Python application attempts to write:

```
/var/lib/myapp/uploads/report.pdf
```

But the operation fails.

### Step 1 — Inspect file and directory permissions

```
ls -ld /var/lib/myapp
```

```
ls -ld /var/lib/myapp/uploads
```

### Step 2 — Inspect the entire path

```
namei -l /var/lib/myapp/uploads/report.pdf
```

A process needs appropriate access to the parent directories, not only to the final file.

### Step 3 — Identify service user

```
systemctl show myapp.service \
  -p User \
  -p Group
```

### Step 4 — Inspect ACLs

```
getfacl /var/lib/myapp/uploads
```

### Step 5 — Inspect mount options

```
findmnt -T /var/lib/myapp/uploads
```

### Step 6 — Inspect SELinux or AppArmor

Where SELinux is active:

```
getenforce
```

```
ls -Zd /var/lib/myapp/uploads
```

Inspect security-related denials through the configured audit system.

### Possible causes

- Incorrect owner/group.
- Missing directory traversal permission.
- Insufficient ACL rights.
- Read-only filesystem.
- SELinux/AppArmor restriction.
- systemd sandboxing restriction.
- Container bind-mount permission mismatch.

### Production fix

Apply the smallest permission change that authorizes the intended service identity.

Avoid:

```
chmod -R 777 /var/lib/myapp
```

This creates unnecessary exposure and may violate application security requirements.

## 12. Boot and kernel troubleshooting

### Scenario: EC2 becomes unreachable after reboot

The issue may occur before SSH is even started.

### 12.1 Inspect boot information

When console or recovery access is available:

```
journalctl -b
```

Previous boot:

```
journalctl -b -1
```

List failed units:

```
systemctl --failed
```

### 12.2 Inspect boot timing

```
systemd-analyze time
```

```
systemd-analyze critical-chain
```

### 12.3 Inspect kernel errors

```
sudo journalctl -k -b -p warning
```

### 12.4 Inspect filesystems

```
lsblk -f
```

```
findmnt /
```

```
cat /etc/fstab
```

### 12.5 Common boot failures

| Symptom                   | Possible root cause                                   |
| ------------------------- | ----------------------------------------------------- |
| Kernel panic              | Kernel, root filesystem, driver, initramfs            |
| Emergency mode            | Required filesystem mount or other dependency failure |
| Extremely slow boot       | Device or service timeout                             |
| SSH missing after boot    | Network, sshd or firewall failure                     |
| cloud-init error          | User-data or initialization failure                   |
| Wrong kernel running      | Boot-entry or update configuration                    |
| Root filesystem read-only | Mount configuration or storage errors                 |

### 12.6 Recovery safety

Before editing boot-critical configuration:

- Preserve the current configuration.
- Create suitable snapshots or backups.
- Determine the boot mode and root filesystem.
- Verify console or offline recovery availability.
- Change only the confirmed problem.
- Test full application recovery afterward.

Don't repeatedly reboot a broken server without collecting available evidence.

## 13. Application troubleshooting — Nginx, Python, and databases

### Scenario: HTTP 502 Bad Gateway

A common architecture:

```
Browser
   |
HTTPS 443
   |
Nginx
   |
HTTP 127.0.0.1:8000
   |
Gunicorn / Django
   |
PostgreSQL
```

A 502 response can occur when Nginx cannot successfully communicate with the configured upstream.

### Step 1 — Test Nginx

```
sudo nginx -t
```

```
systemctl status nginx
```

### Step 2 — Inspect proxy errors

```
sudo journalctl -u nginx -n 100
```

If file logging is configured:

```
sudo tail -n 100 /var/log/nginx/error.log
```

### Step 3 — Check backend listener

```
sudo ss -lntp | grep ':8000'
```

### Step 4 — Test the backend directly

```
curl -v http://127.0.0.1:8000/health
```

### Step 5 — Inspect the application service

```
systemctl status myapp.service
```

```
sudo journalctl -u myapp.service -n 100
```

### Step 6 — Validate environment

Inspect service configuration:

```
systemctl cat myapp.service
```

Confirm expected runtime settings without exposing credentials.

### Step 7 — Test database reachability

From the application host:

```
nc -vz -w 5 DB_HOST 5432
```

A successful TCP connection does not prove that database authentication, schema, or queries work.

### Failure mapping

| Evidence                           | Likely problem                       |
| ---------------------------------- | ------------------------------------ |
| Nginx stopped                      | Reverse proxy service failure        |
| Backend port not listening         | Application failed or wrong port     |
| Backend returns 500                | Application error                    |
| Database TCP unreachable           | Network, firewall, listener          |
| Database authentication fails      | Wrong credentials or DB permissions  |
| Works manually but not via systemd | Environment, user, path, permissions |
| Fails only after deployment        | Recent code or configuration change  |

### Production prevention

Use automated readiness checks and controlled deployments.

A CI/CD job that successfully executes `docker run` does not prove that an application is healthy.

## 14. Docker troubleshooting

### Scenario: Container exits immediately after starting

### Step 1 — List all containers

```
docker ps -a
```

### Step 2 — Inspect logs

```
docker logs --tail 100 CONTAINER_NAME
```

### Step 3 — Inspect exit state

```
docker inspect \
  --format '{{.State.Status}} {{.State.ExitCode}} {{.State.OOMKilled}}' \
  CONTAINER_NAME
```

### Step 4 — Inspect resource usage

```
docker stats --no-stream
```

### Step 5 — Inspect ports

```
docker port CONTAINER_NAME
```

### Step 6 — Inspect mounts and configuration

```
docker inspect CONTAINER_NAME
```

Avoid sharing complete inspect output publicly because it may contain sensitive configuration.

### Docker failure patterns

| Symptom                      | Possible cause                               |
| ---------------------------- | -------------------------------------------- |
| Exited (1)                   | Application startup failure                  |
| Exited (137)                 | SIGKILL; OOM is one possible reason          |
| `OOMKilled=true`             | Container was OOM-killed                     |
| Port already allocated       | Host port conflict                           |
| Image pull denied            | Registry authentication or repository access |
| Permission denied            | User, filesystem, security policy            |
| Unhealthy container          | Health check fails                           |
| Missing data                 | Incorrect volume or mount                    |
| Works inside but unreachable | Port publishing or network filtering         |

An exit code of 137 by itself does not prove an OOM kill. Investigate the container state and host logs.

### Common Docker networking mistake

```
docker run -p 8000:8000 myapp
```

This publishes a container port according to Docker's networking configuration, but it does not guarantee the application listens on the expected address and port inside the container.

Verify both the application listener and Docker's published-port mapping.

### Docker Compose troubleshooting

```
docker compose ps
```

```
docker compose logs --tail=100
```

```
docker compose config
```

The resolved Compose configuration may contain secrets, so handle its output carefully.

### Prevention

- Use health checks.
- Validate environment variables.
- Specify restart behavior appropriately.
- Use durable volumes for state.
- Record image versions.
- Avoid mutable deployment tags when reproducibility matters.
- Verify application readiness after deployment.

## 15. Kubernetes troubleshooting

Kubernetes introduces several additional layers: Pods, Services, Deployments, scheduling, container runtimes, and cluster networking.

### 15.1 Start with workload status

```
kubectl get pods -A
```

### 15.2 Inspect the failing Pod

```
kubectl describe pod POD_NAME -n NAMESPACE
```

### 15.3 Read logs

```
kubectl logs POD_NAME -n NAMESPACE
```

For a previously terminated container where available:

```
kubectl logs POD_NAME -n NAMESPACE --previous
```

### 15.4 Inspect events

```
kubectl get events -n NAMESPACE \
  --sort-by=.metadata.creationTimestamp
```

### 15.5 Common Kubernetes failures

| Status                               | Investigation                              |
| ------------------------------------ | ------------------------------------------ |
| `Pending`                            | Scheduling constraints, resources, volumes |
| `ImagePullBackOff`                   | Image name, registry, credentials          |
| `CrashLoopBackOff`                   | Application crash, configuration, probes   |
| `OOMKilled`                          | Container memory limits and demand         |
| `CreateContainerConfigError`         | Missing or invalid configuration           |
| `ContainerCreating` for too long     | Runtime, volume, network setup             |
| `ErrImagePull`                       | Registry retrieval failure                 |
| Pod running but Service inaccessible | Labels, endpoints, ports, network policy   |

### 15.6 Pod running but application unreachable

Check Deployment:

```
kubectl get deployment -n NAMESPACE
```

Check Service:

```
kubectl get svc -n NAMESPACE
```

Check EndpointSlices:

```
kubectl get endpointslices -n NAMESPACE
```

Inspect Service selectors:

```
kubectl describe svc SERVICE_NAME -n NAMESPACE
```

Inspect NetworkPolicies:

```
kubectl get networkpolicy -n NAMESPACE
```

### 15.7 Readiness vs liveness

A container can be running but not ready.

**Readiness probes** influence whether a Pod is considered ready to serve traffic.

**Liveness probes** indicate whether a container should be restarted when it is no longer healthy according to the configured check.

Incorrect probes can create repeated restarts or send traffic to unready applications.

### 15.8 Kubernetes troubleshooting order

```
User request failure
       |
       v
Ingress / Load Balancer
       |
       v
Service
       |
       v
EndpointSlices / Ready Pods
       |
       v
Application container
       |
       v
Application dependencies
```

Also investigate cluster DNS, network policy, node health, and storage whenever evidence points to those layers.

## 16. AWS EC2 troubleshooting

Cloud troubleshooting requires combining Linux-level evidence with AWS infrastructure state.

### 16.1 EC2 running but website unavailable

Check:

1. Instance state.
2. EC2 status checks.
3. IP address and DNS.
4. VPC route table.
5. Security groups.
6. Network ACLs.
7. Linux firewall.
8. Application listener.
9. Application health.

### 16.2 AWS vs Linux diagnostic responsibility

| Issue                        | Primary place to investigate                        |
| ---------------------------- | --------------------------------------------------- |
| EC2 launch failure           | AWS EC2 control plane and instance events           |
| Failed system status check   | AWS infrastructure status and instance events       |
| Failed instance status check | Guest and instance reachability conditions          |
| SSH authentication failure   | Linux SSH configuration and identity                |
| Wrong security group         | AWS VPC configuration                               |
| DNS points to old IP         | DNS and address lifecycle                           |
| Application crashes          | Linux and application logs                          |
| EBS capacity issue           | AWS volume configuration and guest filesystem       |
| EC2 memory exhaustion        | Guest OS and monitoring agent                       |
| IAM AccessDenied             | AWS identity and resource policy                    |
| cloud-init error             | Guest startup logs and initialization configuration |

### 16.3 Useful AWS CLI commands

Describe an instance:

```
aws ec2 describe-instances \
  --instance-ids INSTANCE_ID
```

Check status:

```
aws ec2 describe-instance-status \
  --instance-ids INSTANCE_ID \
  --include-all-instances
```

Inspect security groups:

```
aws ec2 describe-security-groups \
  --group-ids SECURITY_GROUP_ID
```

Inspect attached EBS volumes:

```
aws ec2 describe-volumes \
  --filters \
  "Name=attachment.instance-id,Values=INSTANCE_ID"
```

Replace all placeholders with authorized resource identifiers.

### 16.4 AWS-specific incident scenarios

**Scenario A — Website works until reboot**

Investigate whether Docker or the application service is enabled, whether mounts are available, and whether startup dependencies are satisfied.

**Scenario B — GitHub Actions succeeds but the site is down**

Investigate the deployed container version, application health, reverse proxy, target port, and deployment verification.

**Scenario C — EBS volume expanded but Linux still shows old size**

Investigate disk, partition, LVM, and filesystem layers separately.

**Scenario D — Application cannot access S3**

Inspect instance IAM role, credential provider selection, bucket policy, KMS permissions, regional configuration, and network connectivity.

**Scenario E — Instance unreachable after changing firewall**

Use the approved recovery path and inspect both cloud and host-level network policies.

### 16.5 Production recommendation

For recurring production incidents, correlate CloudWatch metrics and logs with deployment history and host-level telemetry. Don't rely on console access as your only monitoring mechanism.

## 17. Production incident management

Troubleshooting becomes incident management when a failure affects production users, business operations, or critical infrastructure.

### 17.1 Incident severity

An illustrative severity model:

| Severity | Example                             | Response                       |
| -------- | ----------------------------------- | ------------------------------ |
| SEV1     | Entire critical service unavailable | Immediate coordinated response |
| SEV2     | Major feature or region degraded    | Urgent investigation           |
| SEV3     | Partial or limited impact           | Scheduled prompt remediation   |
| SEV4     | Minor operational issue             | Normal work prioritization     |

The organization's incident definitions should determine actual severity.

### 17.2 Operational roles

For larger incidents, assign clear responsibilities.

| Role                   | Responsibility                       |
| ---------------------- | ------------------------------------ |
| Incident commander     | Coordinates response and decisions   |
| Technical investigator | Diagnoses and mitigates failures     |
| Communications lead    | Provides stakeholder updates         |
| Scribe                 | Maintains timeline and action record |
| Subject-matter expert  | Investigates a specific component    |

On smaller teams, one engineer may initially perform several roles.

### 17.3 Incident lifecycle

```
Detection
    |
    v
Triage and severity
    |
    v
Contain impact
    |
    v
Investigate
    |
    v
Mitigate / rollback / fail over
    |
    v
Verify recovery
    |
    v
Post-incident review
    |
    v
Prevent recurrence
```

Mitigation and investigation may happen concurrently during a serious outage.

### 17.4 Mitigation vs permanent fix

Suppose a deployment introduces a database connection leak.

**Mitigation:** Roll back to a known-good release.

**Permanent fix:** Correct the connection management bug, add tests, and improve monitoring.

Restoring service takes priority during a major incident, but follow-up corrective work is needed to prevent repeat failures.

## 18. Root cause analysis (RCA)

An RCA explains what happened, why it happened, how the system recovered, and what will prevent recurrence.

### 18.1 Example incident timeline

| Time (UTC) | Event                                         |
| ---------- | --------------------------------------------- |
| 10:00      | New application version deployed              |
| 10:02      | Backend starts crashing                       |
| 10:03      | Nginx 502 rate increases                      |
| 10:05      | Monitoring alerts                             |
| 10:08      | Engineer confirms upstream unavailable        |
| 10:12      | Environment configuration mismatch identified |
| 10:16      | Previous configuration restored               |
| 10:18      | Application health verified                   |
| 10:25      | Incident resolved                             |

### 18.2 Example root cause

**Incident:** Job portal returns HTTP 502 after deployment.

**Immediate cause:** Nginx cannot connect to the application backend.

**Root cause:** The deployment changed the backend to port 9000 while Nginx continued forwarding to port 8000.

**Contributing factors:** Deployment did not validate backend readiness, and there was no automatic rollback.

**Mitigation:** Restore a matching Nginx/backend configuration.

**Prevention:** Standardize service port configuration, add end-to-end health checks, and introduce a rollback gate.

### 18.3 The five whys technique

1\. Why did users receive 502?

Nginx could not reach its upstream.

2\. Why was the upstream unreachable?

No process listened on the configured port.

3\. Why did the port change?

Deployment introduced different application configuration.

4\. Why was the mismatch deployed?

No configuration consistency test detected it.

5\. Why wasn't the outage caught before cutover?

Deployment verification checked process startup but not end-to-end readiness.

The five whys is a technique for exploring causal relationships, not a guarantee that every incident has one linear root cause. Complex incidents often involve multiple interacting factors.

### 18.4 Production RCA template

```
INCIDENT REPORT

Incident ID:
Service:
Severity:
Start time:
Detection time:
Recovery time:
Incident owner:

1. Executive summary

2. Customer and business impact

3. Detection mechanism

4. Detailed timeline

5. Evidence collected
   - Metrics
   - Logs
   - Traces
   - Deployment changes
   - Configuration changes

6. Root cause

7. Contributing factors

8. Mitigation and recovery

9. Verification results

10. Corrective actions
    - Action
    - Owner
    - Due date
    - Verification method

11. Lessons learned
```

### 18.5 Blameless postmortems

Focus on system design and engineering decisions rather than individual blame.

Useful questions include:

- Why was this failure possible?
- Why wasn't it detected earlier?
- What made its impact larger?
- What protection or test was missing?
- How do we make recovery faster next time?

A high-quality RCA should produce concrete, testable improvements.

## 19. Interactive production incident practice

Use the simulated incident selector to choose the troubleshooting approach.

These are practice scenarios, not live server metrics.

## 20. Automated Linux troubleshooting report

A diagnostic script can collect basic evidence consistently.

It should avoid modifying services or exposing sensitive configuration.

### 20.1 Create a read-only diagnostic script

```
nano linux-health-report.sh
```

```
#!/usr/bin/env bash
set -Eeuo pipefail

export LC_ALL=C

section() {
    printf '\n===== %s =====\n' "$1"
}

section "Host"
hostname
date -u +%FT%TZ
uname -r
uptime

section "CPU"
nproc
ps -eo pid,comm,%cpu,%mem \
  --sort=-%cpu | head -n 11

section "Memory"
free -h

section "Swap"
swapon --show

section "Disk"
df -h
df -i

section "Block devices"
lsblk -f

section "Networking"
ip -br addr
ip route

section "Listening TCP sockets"
ss -lnt

section "Failed services"
systemctl --failed --no-pager

section "Recent service errors"
journalctl -b -p err -n 30 --no-pager \
  || echo "Journal unavailable"

section "Report complete"
```

### 20.2 Execute

```
chmod +x linux-health-report.sh
```

```
./linux-health-report.sh
```

### 20.3 Save to a report

```
umask 077
./linux-health-report.sh > linux-report.txt
```

Some information may be unavailable without elevated permissions.

### 20.4 Security considerations

The report may contain internal hostnames, IP addresses, process names, and operational details.

Protect it and remove sensitive data before sharing outside authorized teams.

This script is an initial diagnostic snapshot, not a replacement for continuous metrics collection, logs, or an application-level health check.

## 21. Hands-on Linux troubleshooting labs

Practice on disposable Ubuntu, Amazon Linux 2023, Docker, or Kubernetes environments. Use controlled failures rather than deliberately breaking live production systems.

### Lab 1 — Troubleshooting fundamentals

- Separate symptoms from causes
- Define incident impact and scope
- Collect initial system health evidence
- Create and test a hypothesis
- Document resolution and prevention

### Lab 2 — CPU performance

- Inspect load averages
- Identify high-CPU processes
- Inspect per-CPU usage
- Measure CPU pressure
- Verify an appropriate performance improvement

### Lab 3 — Memory and OOM

- Inspect MemAvailable
- Measure swap activity
- Identify memory-heavy processes
- Analyze a sample OOM event
- Explain host OOM vs cgroup OOM

### Lab 4 — Disk and storage

- Identify a full test filesystem
- Investigate inode usage
- Find large files and directories
- Examine deleted-open files
- Diagnose simulated disk I/O latency

### Lab 5 — Services and processes

- Diagnose a failed test systemd service
- Inspect service journal records
- Investigate a wrong executable path
- Investigate an application port conflict
- Verify safe service recovery

### Lab 6 — Network and SSH

- Diagnose DNS resolution
- Inspect routing
- Test TCP connectivity
- Investigate firewall restrictions
- Diagnose an SSH authentication failure

### Lab 7 — Filesystem permissions

- Inspect ownership and modes
- Trace directory permissions using namei
- Inspect ACLs
- Review a simulated SELinux/AppArmor denial
- Implement a least-privilege correction

### Lab 8 — Boot and kernel

- Inspect boot timing
- Review previous-boot journals
- Identify failed mount dependencies
- Analyze sample kernel errors
- Document a safe EC2 recovery plan

### Lab 9 — Docker and Kubernetes

- Diagnose an exited Docker container
- Identify a failed container health check
- Inspect Kubernetes Pod events
- Investigate CrashLoopBackOff
- Verify a service-to-Pod network path

### Lab 10 — Production RCA capstone

- Choose a simulated multi-layer outage
- Build an evidence timeline
- Test competing root-cause hypotheses
- Restore service and verify user impact
- Produce a complete blameless postmortem

## 22. Linux troubleshooting interview questions

Use these questions to review the preceding chapters.

1. How do you troubleshoot a slow Linux server?

2. What is the difference between a symptom and a root cause?

3. What does load average represent?

4. What is the difference between high load and high CPU usage?

5. How do you identify a high-CPU process?

6. How do you diagnose memory exhaustion?

7. What does OOMKilled mean in Kubernetes?

8. Why can df and du disagree?

9. How do you troubleshoot a full filesystem?

10. How do you investigate high disk latency?

11. What does systemctl status tell you?

12. What does systemd exit status 203/EXEC mean?

13. How do you troubleshoot a connection timeout?

14. What is the difference between connection refused and timeout?

15. How do you troubleshoot Permission denied (publickey)?

16. Why is chmod 777 not a proper permission fix?

17. How do you investigate a Linux boot failure?

18. What commonly causes HTTP 502?

19. What is the difference between HTTP 502 and 504?

20. How do you investigate a Docker container exiting?

21. Does Docker exit code 137 always mean OOM?

22. What is CrashLoopBackOff?

23. What is the difference between readiness and liveness probes?

24. How do you troubleshoot an EC2 instance that is running but unreachable?

25. What is a runbook?

26. What is the purpose of an RCA?

27. What is the difference between mitigation and permanent remediation?

28. Why are logs, metrics and traces complementary?

29. How do you confirm an incident is resolved?

30. What should a postmortem include?

## 23. Essential Linux troubleshooting command reference

| Category              | Important commands                                       |
| --------------------- | -------------------------------------------------------- |
| System identification | `hostnamectl`, `uname -r`, `uptime`                      |
| CPU                   | `top`, `ps`, `mpstat`, `pidstat`                         |
| Memory                | `free -h`, `vmstat`, `/proc/pressure/memory`             |
| Swap                  | `swapon --show`                                          |
| Disk capacity         | `df -h`, `df -i`, `du`                                   |
| Storage devices       | `lsblk -f`, `findmnt`                                    |
| Disk performance      | `iostat -xz`, `pidstat -d`                               |
| Deleted-open files    | `lsof +L1`                                               |
| Processes             | `ps`, `pgrep`, `pstree`, `lsof`, `strace`                |
| Services              | `systemctl status`, `systemctl --failed`                 |
| Logs                  | `journalctl`, `tail`, `grep`                             |
| Kernel                | `dmesg`, `journalctl -k`                                 |
| DNS                   | `dig`, `getent ahosts`                                   |
| Routes                | `ip route`, `ip route get`                               |
| Listening ports       | `ss -tulnp`                                              |
| TCP reachability      | `nc -vz`                                                 |
| HTTP/TLS              | `curl -v`                                                |
| Packet capture        | `tcpdump`                                                |
| SSH                   | `ssh -vvv`, `sshd -t`                                    |
| Permissions           | `namei -l`, `getfacl`, `ls -l`                           |
| Firewall              | `ufw`, `firewall-cmd`, `nft`                             |
| Docker                | `docker ps -a`, `docker logs`, `docker inspect`          |
| Kubernetes            | `kubectl describe`, `kubectl logs`, `kubectl get events` |
| AWS EC2               | `aws ec2 describe-instance-status`                       |
| AWS identity          | `aws sts get-caller-identity`                            |

## 24. Final capstone — Investigate a complete production outage

### Project: Job Portal on AWS EC2

You operate this architecture:

```
                  Internet users
                         |
                         v
                     DNS record
                         |
                         v
                   AWS public IP
                         |
                         v
                   Security group
                         |
                         v
                      Nginx
                         |
                         v
               Docker application
                         |
                         v
                 Django / Gunicorn
                         |
                         v
                    PostgreSQL
                         |
           +-------------+-------------+
           |                           |
       EBS storage                Application logs
           |                           |
           +-------------+-------------+
                         |
                     Monitoring
```

### Simulated incident

At 10:00 UTC, a developer pushes code to GitHub.

GitHub Actions successfully builds and deploys a new Docker image.

At 10:05 UTC:

```
Website: HTTP 502
EC2 state: running
SSH: working
Nginx: active
Docker: active
Backend container: restarting
Database: reachable
```

Your task is to determine why the backend is restarting.

### Investigation plan

1. Confirm the user-facing 502 error.
2. Identify exactly when the failure began.
3. Inspect Nginx upstream errors.
4. Inspect Docker container logs and exit state.
5. Review the newly deployed image and configuration.
6. Compare with the previously healthy release.
7. Determine whether the failure is caused by code, environment, storage, or resource limits.
8. Apply a controlled rollback or verified fix.
9. Confirm application readiness and user-facing health.
10. Write a complete RCA and prevention plan.

### Final deliverables

| Deliverable            | Required evidence                              |
| ---------------------- | ---------------------------------------------- |
| Incident timeline      | UTC timestamps and correlated events           |
| System health report   | CPU, memory, disk, network and services        |
| Root cause             | Supported by concrete logs/configuration/tests |
| Mitigation             | Safely restores user-facing functionality      |
| Verification           | Health checks, error rate, latency             |
| RCA document           | Causes, impact, corrective actions             |
| CI/CD improvement      | Prevents deploying an unhealthy release        |
| Monitoring improvement | Detects recurrence quickly                     |
| Recovery runbook       | Repeatable operational steps                   |

### What production readiness looks like

At the end of Module 27, you should be able to take an unfamiliar Linux incident and methodically answer:

**What failed? Where did it fail? Why did it fail? What is the safest way to recover? How do we prove recovery? How do we prevent it from happening again?**

The strongest Linux engineers are not those who know the most commands by memory. They are those who can use evidence to find the right failure layer, make a defensible technical decision, and restore service without creating additional problems.

**Next module: Module 28 — Linux Automation & Configuration Management** — using Bash, Ansible, Git, systemd, and Infrastructure as Code to turn manual Linux administration into reproducible, secure, tested operations.

// Module 4 supplied content; copied page controls and code formatting repaired.
export const module4ProvidedReference = `# Linux Administration Masterclass — Module 4: Process Management

Beginner → Intermediate → Advanced → Production DevOps / SRE

**Linux Process Management** is the practice of monitoring, controlling, prioritizing, troubleshooting, and managing running programs on a Linux system.

In production, you need to answer questions such as:

- Why is an application consuming 100% CPU?
- Why is a service running but not responding?
- What happens when a process receives \`SIGTERM\` or \`SIGKILL\`?
- How do you run a command in the background?
- How does Linux schedule processes?
- How do you configure an application to restart automatically?
- How do Docker and Kubernetes manage Linux processes?

This module covers your requested commands — \`ps\`, \`top\`, \`htop\`, \`kill\`, \`killall\`, \`bg\`, \`fg\`, \`jobs\`, \`nice\`, \`renice\`, and systemd — plus the internal concepts needed for real-world troubleshooting.

## Complete syllabus

1. Process fundamentals and the Linux process model
2. PID, PPID, process hierarchy, and process creation
3. Process states and the Linux scheduler
4. ps — inspecting processes
5. top and htop — real-time monitoring
6. Signals, kill, killall, and pkill
7. Foreground and background job management
8. nohup, disown, and long-running commands
9. nice, renice, and CPU scheduling priority
10. Process resource consumption and /proc
11. systemd architecture and service lifecycle
12. Creating and hardening custom systemd services
13. CPU, memory, and process resource controls
14. Production troubleshooting and root cause analysis
15. Hands-on labs, interview questions, and capstone

## 1. What is a Linux process?

A **process** is a running instance of a program, represented by the Linux kernel as an execution context with associated resources.

A program is executable code stored on disk. A process is what exists when that program is executed.

For example:

\`\`\`bash
python3 app.py
\`\`\`

Here:

- \`python3\` is the interpreter executable.
- \`app.py\` is the application source file.
- Linux creates or replaces an execution context to run the program.
- The process receives a PID and has access to resources such as memory, file descriptors, and CPU time.

### 1.1 Program vs process vs thread

| Concept | Meaning                                                                    | Example                    |
| ------- | -------------------------------------------------------------------------- | -------------------------- |
| Program | Executable code stored on disk                                             | \`/usr/bin/python3\`         |
| Process | Running execution context with its own resource environment                | Python application process |
| Thread  | Execution path within a process, sharing many resources with other threads | Worker thread              |
| Service | Managed functionality, often implemented by one or more processes          | Nginx web service          |
| Daemon  | Background process typically providing ongoing functionality               | \`sshd\`                     |

A process may have multiple threads. Linux schedules threads as tasks, and threads in the same process generally share the virtual address space and many resources.

### 1.2 Process lifecycle

| Lifecycle stage | Meaning |
| --- | --- |
| Process creation | fork(), clone(), or a related mechanism |
| Runnable | Ready to be scheduled on a CPU |
| Running | Executing instructions on a CPU |
| Sleeping / waiting | Waiting for I/O, an event, or a resource |
| Exited | Parent collects termination status; a zombie may temporarily remain |

This is a conceptual illustration. Actual process state transitions are more complex, and running/runnable are both commonly represented by \`R\` in Linux process listings.

## 2. PID, PPID, and process hierarchy

Every Linux process has an identifier called a **PID (Process ID)**.

A process also has a **PPID (Parent Process ID)**, which identifies its parent process.

Inspect your current shell's PID:

\`\`\`bash
echo $$
\`\`\`

Inspect the shell's process information:

\`\`\`bash
ps -p $$ -o pid,ppid,user,stat,cmd
\`\`\`

Example output:

\`\`\`text
  PID  PPID USER     STAT CMD
 2450  2449 ubuntu   Ss   -bash
\`\`\`

### 2.1 Process hierarchy

On many modern Linux systems, systemd runs as PID 1.

| Component | Role |
| --- | --- |
| systemd | Commonly PID 1 on these server distributions |
| sshd | SSH server |
| nginx | Web service |
| cron | Job scheduler |

This is a simplified service relationship, not a literal parent-child tree for every distribution or service.

Inspect actual relationships:

\`\`\`bash
pstree -p
\`\`\`

Or:

\`\`\`bash
ps -ef --forest
\`\`\`

Check PID 1:

\`\`\`bash
ps -p 1 -o pid,comm,args
\`\`\`

In containers, PID 1 may be an application process or an init wrapper rather than systemd.

### 2.2 Process creation: fork and exec

Linux processes commonly start using a sequence involving \`fork()\` and \`execve()\`.

1. \`fork()\` creates a child process with a new PID.
2. The child initially inherits much of the parent's execution context.
3. \`execve()\` replaces the child's program image with a new executable.
4. The new program runs with the process's resulting credentials and resources.

\`fork()\` commonly uses copy-on-write memory semantics, so the kernel does not immediately copy every memory page.

Not every process launch uses a literal \`fork()\` followed by \`execve()\`; modern systems may use \`clone()\`, \`posix_spawn()\`, and other mechanisms.

## 3. Linux process states

Use:

\`\`\`bash
ps aux
\`\`\`

Or:

\`\`\`bash
ps -eo pid,ppid,stat,comm
\`\`\`

The \`STAT\` field displays process state information.

| State | Meaning               | Common interpretation        |
| ----- | --------------------- | ---------------------------- |
| \`R\`   | Running or runnable   | Executing or waiting for CPU |
| \`S\`   | Interruptible sleep   | Waiting for an event         |
| \`D\`   | Uninterruptible sleep | Often waiting for kernel I/O |
| \`T\`   | Stopped               | Job control or tracing stop  |
| \`t\`   | Tracing stop          | Stopped by debugger/tracer   |
| \`Z\`   | Zombie                | Exited but not yet reaped    |
| \`I\`   | Idle kernel thread    | Idle kernel task             |

Additional letters can indicate other process properties, such as multithreading or session leadership.

### 3.1 What is a zombie process?

A zombie is a process that has exited but whose termination status has not yet been collected by its parent.

Example:

\`\`\`text
1234  Z  [worker] <defunct>
\`\`\`

A zombie no longer executes application code and does not retain its normal address space, but it occupies a process table entry until reaped.

You cannot fix a zombie by sending \`SIGKILL\` to the zombie itself.

Instead, investigate the parent process and why it is not collecting child exit statuses.

### 3.2 What is an orphan process?

An orphan process is a process whose parent has exited while the child remains alive.

The orphan is reparented to an appropriate reaper, often PID 1 or a configured subreaper.

Orphan processes are not automatically errors.

### 3.3 What is uninterruptible sleep?

A process in state \`D\` is waiting in the kernel, frequently for an I/O-related operation.

A process in this state may not terminate immediately even after \`SIGKILL\`.

Investigate storage, NFS, device, or kernel-related problems rather than repeatedly sending signals.

## 4. \`ps\` — process inspection

\`ps\` displays a snapshot of processes.

### 4.1 Essential commands

Show processes associated with the current terminal:

\`\`\`bash
ps
\`\`\`

Show all processes using BSD-style syntax:

\`\`\`bash
ps aux
\`\`\`

Show all processes using Unix-style syntax:

\`\`\`bash
ps -ef
\`\`\`

Show a process tree:

\`\`\`bash
ps -ef --forest
\`\`\`

Show processes owned by a user:

\`\`\`bash
ps -u ubuntu
\`\`\`

Show a specific PID:

\`\`\`text
ps -p 1234
\`\`\`

Custom output:

\`\`\`bash
ps -eo pid,ppid,user,stat,%cpu,%mem,etime,cmd
\`\`\`

### 4.2 Understanding \`ps aux\`

Example:

\`\`\`text
USER   PID  %CPU %MEM    VSZ    RSS TTY STAT START TIME COMMAND
root     1   0.0  0.3  25000  12000 ?   Ss   09:00 0:02 /sbin/init
ubuntu 2450  0.1  0.2  18000   8000 pts/0 Ss 10:00 0:00 -bash
\`\`\`

| Column  | Meaning                    |
| ------- | -------------------------- |
| USER    | Process owner              |
| PID     | Process ID                 |
| %CPU    | CPU usage estimate         |
| %MEM    | Percentage of physical RAM |
| VSZ     | Virtual memory size        |
| RSS     | Resident memory            |
| TTY     | Associated terminal        |
| STAT    | Process state              |
| START   | Start time                 |
| TIME    | Accumulated CPU time       |
| COMMAND | Command line               |

**Important:** VSZ is not the amount of physical RAM consumed. RSS is closer to resident memory usage, but shared pages can make summed RSS misleading.

### 4.3 Find processes by name

\`\`\`bash
pgrep nginx
\`\`\`

Show matching commands:

\`\`\`bash
pgrep -a nginx
\`\`\`

Match full command lines:

\`\`\`bash
pgrep -af python
\`\`\`

Avoid relying on:

\`\`\`bash
ps aux | grep python
\`\`\`

when \`pgrep\` can provide a clearer result.

### 4.4 Sort processes by CPU or memory

Top CPU consumers:

\`\`\`bash
ps -eo pid,user,%cpu,%mem,cmd --sort=-%cpu | head
\`\`\`

Top memory consumers:

\`\`\`bash
ps -eo pid,user,%mem,rss,cmd --sort=-%mem | head
\`\`\`

These are snapshots. A process with short CPU spikes may be missed.

## 5. \`top\` — real-time process monitoring

\`top\` provides a continuously updated view of system activity.

Start:

\`\`\`bash
top
\`\`\`

Example:

\`\`\`text
top - 10:45:00 up 2 days,  2 users,  load average: 0.45, 0.60, 0.70
Tasks: 120 total, 1 running, 119 sleeping
%Cpu(s): 5.0 us, 2.0 sy, 92.0 id, 1.0 wa
MiB Mem :  3900 total, 1200 free, 1800 used, 900 buff/cache
\`\`\`

### 5.1 Understanding CPU metrics

| Metric | Meaning                                     |
| ------ | ------------------------------------------- |
| \`us\`   | User-space CPU time                         |
| \`sy\`   | Kernel-space CPU time                       |
| \`id\`   | Idle CPU time                               |
| \`wa\`   | Time accounted as I/O wait                  |
| \`hi\`   | Hardware interrupt handling                 |
| \`si\`   | Software interrupt handling                 |
| \`st\`   | Stolen CPU time in virtualized environments |

High \`st\` can indicate that a virtual machine is not receiving all the CPU time it could otherwise use, depending on the hypervisor and workload.

High \`wa\` can indicate an I/O bottleneck, but it is not sufficient evidence on its own.

### 5.2 Interactive top shortcuts

| Key | Action                         |
| --- | ------------------------------ |
| \`P\` | Sort by CPU                    |
| \`M\` | Sort by memory                 |
| \`k\` | Send a signal                  |
| \`r\` | Renice a process               |
| \`1\` | Show individual CPU statistics |
| \`H\` | Toggle thread display          |
| \`c\` | Toggle full command line       |
| \`q\` | Quit                           |

Monitor a specific process:

\`\`\`text
top -p 1234
\`\`\`

Batch mode:

\`\`\`bash
top -b -n 1
\`\`\`

This is useful for collecting snapshots in diagnostic scripts.

## 6. \`htop\` — interactive process monitoring

\`htop\` provides a more interactive interface than traditional \`top\`.

On Ubuntu:

\`\`\`bash
sudo apt update
sudo apt install htop
\`\`\`

On Amazon Linux 2023:

\`\`\`bash
sudo dnf install htop
\`\`\`

Package availability may depend on enabled repositories.

Start:

\`\`\`bash
htop
\`\`\`

Common capabilities include interactive sorting, filtering, process-tree views, signal sending, and priority changes.

Useful shortcuts often include \`F3\` for search, \`F5\` for tree view, \`F6\` for sorting, and \`F9\` for sending signals.

### \`ps\` vs \`top\` vs \`htop\`

| Tool   | Best use                                        |
| ------ | ----------------------------------------------- |
| \`ps\`   | Scriptable process snapshots                    |
| \`top\`  | Real-time monitoring on almost any Linux server |
| \`htop\` | Interactive investigation and navigation        |

In minimal containers and cloud images, \`htop\` may not be installed. You should be comfortable diagnosing problems using \`ps\`, \`top\`, and \`/proc\` alone.

## 7. Process signals: \`kill\`, \`killall\`, and \`pkill\`

Linux uses signals to notify processes of events and request certain actions.

Despite its name, \`kill\` does not always terminate a process. It sends a signal.

### 7.1 Important signals

| Signal    | Number on common Linux architectures | Purpose                                        |
| --------- | ------------------------------------ | ---------------------------------------------- |
| \`SIGHUP\`  | 1                                    | Hangup; often used by daemons for reload       |
| \`SIGINT\`  | 2                                    | Interrupt, commonly Ctrl+C                     |
| \`SIGQUIT\` | 3                                    | Quit, often with core dump                     |
| \`SIGKILL\` | 9                                    | Force termination; cannot be caught or ignored |
| \`SIGTERM\` | 15                                   | Request graceful termination                   |
| \`SIGSTOP\` | 19                                   | Stop execution; cannot be caught or ignored    |
| \`SIGCONT\` | 18                                   | Continue a stopped process                     |
| \`SIGUSR1\` | 10                                   | Application-defined signal                     |
| \`SIGUSR2\` | 12                                   | Application-defined signal                     |

Signal numbers can vary by architecture. Prefer signal names in scripts.

### 7.2 \`kill\` examples

Graceful termination:

\`\`\`text
kill -TERM 1234
\`\`\`

Equivalent common form:

\`\`\`text
kill 1234
\`\`\`

Force termination:

\`\`\`text
kill -KILL 1234
\`\`\`

Or:

\`\`\`text
kill -9 1234
\`\`\`

Stop a process:

\`\`\`text
kill -STOP 1234
\`\`\`

Continue it:

\`\`\`text
kill -CONT 1234
\`\`\`

List signals:

\`\`\`bash
kill -l
\`\`\`

### 7.3 SIGTERM vs SIGKILL

**SIGTERM**

Requests termination. Applications may catch the signal and perform cleanup.

Preferred first step for normal shutdown.

**SIGKILL**

Kernel-enforced termination that the process cannot catch or ignore.

Last resort; application cleanup handlers do not run.

A process receiving \`SIGKILL\` may still remain visible temporarily if it is blocked in certain kernel operations.

### 7.4 \`killall\`

Terminate processes by executable name:

\`\`\`bash
killall nginx
\`\`\`

Send a specific signal:

\`\`\`bash
killall -TERM nginx
\`\`\`

**Warning:** \`killall\` may affect multiple processes with the same name. Its behavior also differs on some non-Linux Unix systems.

### 7.5 \`pkill\`

Terminate matching processes:

\`\`\`bash
pkill -TERM -x myworker
\`\`\`

Match a specific user's processes:

\`\`\`bash
pkill -u alice -x myworker
\`\`\`

Inspect before acting:

\`\`\`bash
pgrep -a -u alice -x myworker
\`\`\`

For systemd-managed applications, use \`systemctl stop\` or \`systemctl restart\` rather than manually killing service processes in normal operations.

### 7.6 Graceful shutdown in production

A well-designed service should:

1. Receive \`SIGTERM\`.
2. Stop accepting new work.
3. Finish or safely interrupt in-flight requests.
4. Close database and network connections.
5. Flush necessary buffers.
6. Exit within its configured grace period.

This matters for Docker, Kubernetes, load balancers, and rolling deployments.

## 8. Foreground and background job management

A shell can manage jobs associated with an interactive session.

### 8.1 Foreground process

Run:

\`\`\`bash
sleep 300
\`\`\`

The command occupies the foreground of the terminal.

Press \`Ctrl+C\` to send an interrupt signal to the foreground process group.

### 8.2 Start a background job

\`\`\`bash
sleep 300 &
\`\`\`

Example output:

\`\`\`text
[1] 4321
\`\`\`

\`[1]\` is the shell job number; \`4321\` is the process ID.

List jobs:

\`\`\`bash
jobs -l
\`\`\`

### 8.3 Suspend a foreground job

Start:

\`\`\`bash
sleep 300
\`\`\`

Press \`Ctrl+Z\`.

This normally sends \`SIGTSTP\` to the foreground process group.

Check:

\`\`\`bash
jobs
\`\`\`

Resume in the background:

\`\`\`bash
bg %1
\`\`\`

Bring it to the foreground:

\`\`\`bash
fg %1
\`\`\`

### 8.4 Job control vs process management

| Job control                         | Process management                         |
| ----------------------------------- | ------------------------------------------ |
| Usually scoped to a shell session   | System-wide                                |
| Uses shell job identifiers          | Uses PIDs, process groups, or services     |
| Commands include \`jobs\`, \`fg\`, \`bg\` | Commands include \`ps\`, \`kill\`, \`systemctl\` |
| Suitable for interactive work       | Suitable for administration and automation |

A background shell job is not equivalent to a production service.

## 9. \`nohup\`, \`disown\`, and long-running processes

### 9.1 \`nohup\`

Example:

\`\`\`bash
nohup python3 worker.py > worker.log 2>&1 &
\`\`\`

\`nohup\` arranges for the process to ignore \`SIGHUP\`, and the shell launches it in the background.

This may allow it to continue after the terminal closes.

However, \`nohup\` does not provide automatic restarts, dependency management, resource limits, or structured service monitoring.

### 9.2 \`disown\`

In Bash:

\`\`\`bash
sleep 600 &
disown
\`\`\`

\`disown\` removes a job from the shell's job table, or changes how the shell handles it depending on options.

It is a shell job-control operation, not a service manager.

### 9.3 Which approach should you use?

| Approach          | Best for                                        |
| ----------------- | ----------------------------------------------- |
| \`command &\`       | Temporary background work                       |
| \`nohup\`           | Simple detached commands                        |
| \`tmux\` / \`screen\` | Interactive long-running sessions               |
| systemd           | Persistent host services                        |
| Kubernetes        | Containerized workloads requiring orchestration |

**Production recommendation:** Prefer systemd for host-level services and Kubernetes controllers for Kubernetes-managed applications.

## 10. \`nice\` and \`renice\` — CPU scheduling priority

Linux runs many processes concurrently, but CPU resources are limited.

The scheduler decides which runnable task receives CPU time.

\`nice\` and \`renice\` influence the scheduling priority of ordinary processes.

### 10.1 What is a nice value?

For normal Linux scheduling policies, nice values typically range from:

| Nice value | Relative scheduling weight |
| --- | --- |
| \`-20\` | Higher |
| \`0\` | Typical default |
| \`+19\` | Lower |

A lower nice value generally gives a CPU-bound task more CPU time relative to competing normal-priority tasks. It does not reserve CPU capacity.

### 10.2 Start a process with a nice value

Start a lower-priority workload:

\`\`\`bash
nice -n 10 python3 batch_job.py
\`\`\`

Start with a higher priority:

\`\`\`bash
sudo nice -n -5 python3 batch_job.py
\`\`\`

Raising priority normally requires appropriate privileges or resource limits.

### 10.3 Change the priority of a running process

\`\`\`text
renice -n 10 -p 1234
\`\`\`

Inspect:

\`\`\`text
ps -p 1234 -o pid,ni,pri,stat,cmd
\`\`\`

Here:

- \`NI\` is the nice value.
- \`PRI\` is a displayed scheduling priority representation.

### 10.4 Priority example

A nice value of \`0\` is the typical default for many ordinary workloads.

\`\`\`bash
nice -n 0 python3 batch_job.py
\`\`\`

### 10.5 How nice works internally

Modern Linux kernels use fair scheduling mechanisms for ordinary tasks. Nice values influence scheduling weights and therefore the relative share of CPU time when tasks compete.

Important limitations:

- Nice values primarily affect CPU scheduling, not memory allocation.
- A high-priority process cannot exceed available CPU capacity.
- A low-priority process can still use an idle CPU fully.
- Real-time scheduling policies operate differently.
- Cgroup CPU controls can further constrain scheduling.

### 10.6 Production example

Suppose an EC2 server runs a web application and a CPU-intensive report generator.

The web application should remain responsive while reports run.

You could start the report generator with:

\`\`\`bash
nice -n 15 python3 generate_reports.py
\`\`\`

But if report generation needs strict CPU isolation, systemd cgroup controls or separate worker infrastructure are usually more predictable.

## 11. Process resources and \`/proc\`

Linux exposes process and kernel information through the virtual \`/proc\` filesystem.

For a process with PID 1234:

\`\`\`text
/proc/1234/
\`\`\`

Important entries:

| Path                 | Purpose                             |
| -------------------- | ----------------------------------- |
| \`/proc/1234/status\`  | Process state and memory statistics |
| \`/proc/1234/cmdline\` | Process command line                |
| \`/proc/1234/environ\` | Initial environment information     |
| \`/proc/1234/fd/\`     | Open file descriptors               |
| \`/proc/1234/maps\`    | Virtual memory mappings             |
| \`/proc/1234/limits\`  | Resource limits                     |
| \`/proc/1234/io\`      | Process I/O counters                |
| \`/proc/1234/task/\`   | Threads/tasks                       |

Inspect your shell:

\`\`\`bash
cat /proc/$$/status
\`\`\`

Inspect its limits:

\`\`\`bash
cat /proc/$$/limits
\`\`\`

Inspect open descriptors:

\`\`\`bash
ls -l /proc/$$/fd/
\`\`\`

Some \`/proc\` data requires elevated privileges. Process command lines and environment data may also contain secrets, so avoid copying them into public logs.

### 11.1 File descriptors

A file descriptor is a per-process integer reference to an open file, socket, pipe, or other supported kernel object.

Standard descriptors:

| FD | Name   | Purpose         |
| -- | ------ | --------------- |
| 0  | stdin  | Standard input  |
| 1  | stdout | Standard output |
| 2  | stderr | Standard error  |

Example:

\`\`\`bash
python3 app.py > app.log 2>&1
\`\`\`

This redirects stdout to \`app.log\` and stderr to the same destination.

### 11.2 Process resource limits

Inspect current shell limits:

\`\`\`bash
ulimit -a
\`\`\`

Open-file descriptor limit:

\`\`\`bash
ulimit -n
\`\`\`

Inspect a running process:

\`\`\`text
prlimit --pid 1234
\`\`\`

Applications can fail with errors such as:

\`\`\`text
Too many open files
\`\`\`

Possible causes include a low file descriptor limit or a descriptor leak.

For a systemd service, a limit can be configured with:

\`\`\`ini
[Service]
LimitNOFILE=65535
\`\`\`

Increasing a limit should follow investigation of actual usage and application behavior, not replace diagnosis.

## 12. systemd — Linux service management

systemd is the system and service manager used by many modern Linux distributions, including Ubuntu and Amazon Linux 2023.

It is responsible for starting and supervising services, coordinating dependencies, tracking processes, managing resources, and integrating with logging.

### 12.1 systemd architecture

\`\`\`text
systemctl -> systemd manager -> unit configuration, dependencies, lifecycle and cgroups
\`\`\`

| Unit type | Example purpose |
| --- | --- |
| service | Managed processes |
| socket | Activation |
| timer | Scheduling |

systemd also manages mount, target, path, slice, scope and other unit types.

### 12.2 Essential systemctl commands

| Command                                    | Purpose                                   |
| ------------------------------------------ | ----------------------------------------- |
| \`systemctl status nginx\`                   | Inspect service status                    |
| \`systemctl start nginx\`                    | Start service                             |
| \`systemctl stop nginx\`                     | Stop service                              |
| \`systemctl restart nginx\`                  | Restart service                           |
| \`systemctl reload nginx\`                   | Request configuration reload if supported |
| \`systemctl enable nginx\`                   | Enable configured startup activation      |
| \`systemctl disable nginx\`                  | Disable configured startup activation     |
| \`systemctl enable --now nginx\`             | Enable and start                          |
| \`systemctl is-active nginx\`                | Check active state                        |
| \`systemctl is-enabled nginx\`               | Check enablement                          |
| \`systemctl list-units --type=service\`      | List loaded service units                 |
| \`systemctl list-unit-files --type=service\` | List installed service unit files         |
| \`systemctl daemon-reload\`                  | Reload unit configuration                 |
| \`systemctl reset-failed nginx\`             | Clear failed state/counters               |

### 12.3 \`start\` vs \`enable\`

These are different operations.

\`\`\`bash
sudo systemctl start nginx
\`\`\`

Starts Nginx now.

\`\`\`bash
sudo systemctl enable nginx
\`\`\`

Configures the service for activation through its installation relationships, typically during boot.

To do both:

\`\`\`bash
sudo systemctl enable --now nginx
\`\`\`

Enabling does not necessarily mean a service is currently running.

### 12.4 \`restart\` vs \`reload\`

\`restart\` stops and starts a service.

\`reload\` asks a service to reload configuration through its supported mechanism.

A reload may avoid terminating the main process, but behavior depends on the application.

Not every service supports reload.

Inspect:

\`\`\`bash
systemctl show nginx -p CanReload
\`\`\`

### 12.5 Understanding service status

\`\`\`bash
systemctl status nginx
\`\`\`

Illustrative output:

\`\`\`text
● nginx.service - A high performance web server
     Loaded: loaded (...; enabled)
     Active: active (running)
   Main PID: 1820 (nginx)
      Tasks: 3
     Memory: 12.5M
\`\`\`

Important fields:

- \`Loaded\`: Whether the unit configuration was loaded.
- \`Active\`: Current service state.
- \`Main PID\`: Main process tracked by systemd.
- \`Tasks\`: Tasks in the service cgroup.
- \`Memory\`: Resource usage reported for the service.

A service reporting \`active (running)\` does **not** guarantee the application is healthy or reachable. Health checks must verify actual functionality.

## 13. Creating a custom systemd service

Let's build a simple Python worker that runs continuously and can be supervised by systemd.

This is a practical DevOps lab.

### Step 1 — Create a service account

On a test VM:

\`\`\`bash
sudo useradd --system --user-group \\
  --no-create-home \\
  --shell "$(command -v nologin)" \\
  myworker
\`\`\`

If the account already exists, verify it instead of recreating it.

### Step 2 — Create the application directory

\`\`\`bash
sudo install -d -m 755 -o root -g root /opt/myworker
\`\`\`

### Step 3 — Create the Python worker

Create \`/opt/myworker/worker.py\`:

\`\`\`python
#!/usr/bin/env python3
import signal
import time

running = True

def shutdown(signum, frame):
    global running
    print(f"Received signal {signum}", flush=True)
    running = False

signal.signal(signal.SIGTERM, shutdown)
signal.signal(signal.SIGINT, shutdown)

print("Worker started", flush=True)
while running:
    print("Worker heartbeat", flush=True)
    time.sleep(5)
print("Worker stopped gracefully", flush=True)
\`\`\`

Save the file and set ownership:

\`\`\`bash
sudo chown root:root /opt/myworker/worker.py
sudo chmod 644 /opt/myworker/worker.py
\`\`\`

### Step 4 — Create the systemd unit

Create:

\`\`\`text
/etc/systemd/system/myworker.service
\`\`\`

Unit contents:

\`\`\`ini
[Unit]
Description=Python Background Worker
After=network.target

[Service]
Type=exec
User=myworker
Group=myworker
WorkingDirectory=/opt/myworker
ExecStart=/usr/bin/python3 -u /opt/myworker/worker.py

Restart=on-failure
RestartSec=5
TimeoutStopSec=20

NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true

StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
\`\`\`

Verify the Python executable path:

\`\`\`bash
command -v python3
\`\`\`

Adjust \`ExecStart\` if necessary.

### Step 5 — Load and start

\`\`\`bash
sudo systemctl daemon-reload
sudo systemctl enable --now myworker
\`\`\`

Verify:

\`\`\`bash
systemctl status myworker
\`\`\`

Inspect logs:

\`\`\`bash
journalctl -u myworker -n 30 --no-pager
\`\`\`

Follow logs:

\`\`\`bash
journalctl -u myworker -f
\`\`\`

### Step 6 — Verify the runtime identity

\`\`\`bash
systemctl show myworker -p MainPID
\`\`\`

Then:

\`\`\`bash
ps -eo pid,user,group,cmd | grep '[w]orker.py'
\`\`\`

The worker should run under the \`myworker\` identity.

### Step 7 — Test graceful shutdown

\`\`\`bash
sudo systemctl stop myworker
\`\`\`

Inspect:

\`\`\`bash
journalctl -u myworker -n 20 --no-pager
\`\`\`

You should see the shutdown signal and graceful exit messages.

### Step 8 — Test automatic recovery

Start the service:

\`\`\`bash
sudo systemctl start myworker
\`\`\`

Find its PID:

\`\`\`bash
systemctl show myworker -p MainPID --value
\`\`\`

For a disposable test service only, send \`SIGKILL\` to its main process:

\`\`\`bash
sudo systemctl kill --kill-whom=main --signal=SIGKILL myworker
\`\`\`

Because the service uses \`Restart=on-failure\`, systemd should attempt to restart it, subject to start-rate limits and service configuration.

Verify:

\`\`\`bash
systemctl status myworker
journalctl -u myworker -n 30 --no-pager
\`\`\`

### Step 9 — Cleanup

When finished:

\`\`\`bash
sudo systemctl disable --now myworker
sudo rm -f /etc/systemd/system/myworker.service
sudo systemctl daemon-reload
sudo systemctl reset-failed myworker
\`\`\`

Remove \`/opt/myworker\` and the dedicated account only after confirming they belong exclusively to this lab.

## 14. systemd resource management and production hardening

systemd uses Linux cgroups to track and control service resource consumption.

A service can be limited in CPU, memory, process count, and other resources.

### 14.1 Example resource controls

\`\`\`ini
[Service]
CPUQuota=50%
MemoryMax=512M
TasksMax=100
LimitNOFILE=65535
\`\`\`

Interpretation:

| Directive           | Purpose                                                  |
| ------------------- | -------------------------------------------------------- |
| \`CPUQuota=50%\`      | Limit CPU usage to half of one CPU's capacity on average |
| \`MemoryMax=512M\`    | Set cgroup memory ceiling                                |
| \`TasksMax=100\`      | Limit number of tasks                                    |
| \`LimitNOFILE=65535\` | Set open file descriptor limit                           |

\`CPUQuota=200%\` would correspond to two CPU cores' worth of CPU time, subject to actual CPU availability and other controls.

\`MemoryMax\` can trigger cgroup OOM behavior when exceeded; it is not simply a performance preference.

### 14.2 Inspect cgroups

\`\`\`bash
systemd-cgls
\`\`\`

Live resource usage:

\`\`\`bash
systemd-cgtop
\`\`\`

Inspect service configuration:

\`\`\`bash
systemctl show myworker \\
  -p CPUQuotaPerSecUSec \\
  -p MemoryMax \\
  -p TasksMax
\`\`\`

### 14.3 Edit a service safely

Instead of editing a package-managed service unit directly:

\`\`\`bash
sudo systemctl edit nginx
\`\`\`

This creates a drop-in override.

Example:

\`\`\`ini
[Service]
LimitNOFILE=65535
\`\`\`

Then:

\`\`\`bash
sudo systemctl daemon-reload
sudo systemctl restart nginx
\`\`\`

Restarting a production service can interrupt traffic. Coordinate changes with deployment procedures and availability requirements.

## 15. Production process troubleshooting

A DevOps engineer must diagnose the cause of a process failure before choosing a fix.

Use this general investigation sequence:

1. **Identify the symptom:** High CPU, memory exhaustion, unavailable service, or unexpected exit.
2. **Inspect process state:** Check PID, PPID, status, CPU, memory, and uptime.
3. **Check service and kernel logs:** Look for crashes, OOM events, permission errors, and dependency failures.
4. **Identify the root cause:** Distinguish resource exhaustion from application bugs and external dependencies.
5. **Apply a controlled fix:** Restart, reconfigure, roll back, scale, or repair the underlying dependency.
6. **Verify and prevent recurrence:** Validate application health, record evidence, and improve monitoring.

### Scenario 1 — Application consumes 100% CPU

**Symptom:** A Python application becomes slow, and CPU usage reaches 100%.

Inspect:

\`\`\`bash
top
\`\`\`

Find the process:

\`\`\`bash
ps -eo pid,ppid,%cpu,%mem,stat,cmd --sort=-%cpu | head
\`\`\`

Inspect its threads:

\`\`\`text
top -H -p 1234
\`\`\`

Potential causes include an infinite loop, CPU-heavy computation, excessive retries, or inefficient algorithms.

For Python, use an appropriate profiler such as \`py-spy\` where permitted. Avoid assuming that high CPU alone proves an infinite loop.

**Production resolution:** Profile the workload, identify the expensive operation, and optimize or isolate it. Add CPU monitoring and alerting.

### Scenario 2 — Process is killed by the OOM killer

**Symptom:** An application exits unexpectedly, sometimes with exit status 137.

Inspect kernel logs:

\`\`\`bash
sudo journalctl -k --since "1 hour ago" | grep -Ei 'out of memory|oom|killed process'
\`\`\`

Check memory:

\`\`\`bash
free -h
\`\`\`

Inspect service limits:

\`\`\`bash
systemctl show myapp -p MemoryMax
\`\`\`

Exit status 137 often indicates termination by \`SIGKILL\`, but does not by itself prove an OOM event.

Possible causes include a memory leak, insufficient RAM, a cgroup memory limit, or a workload spike.

**Production resolution:** Confirm the OOM evidence, profile memory, adjust capacity or limits when justified, and fix memory leaks.

### Scenario 3 — systemd service repeatedly restarts

**Symptom:**

\`\`\`text
Active: activating (auto-restart)
\`\`\`

Inspect:

\`\`\`bash
systemctl status myapp
journalctl -u myapp -n 100 --no-pager
systemctl show myapp -p ExecMainCode -p ExecMainStatus -p NRestarts
\`\`\`

Common causes include:

- Invalid configuration.
- Missing environment variables.
- Incorrect \`ExecStart\`.
- Permission errors.
- Missing dependencies.
- Application crashes.

Avoid repeatedly restarting the service without investigating the failure.

### Scenario 4 — Service is running but inaccessible

**Symptom:** systemd reports \`active (running)\`, but the application is unreachable.

Check the listening socket:

\`\`\`bash
sudo ss -lntp
\`\`\`

Test locally:

\`\`\`bash
curl -v http://127.0.0.1:8000/
\`\`\`

Inspect logs:

\`\`\`bash
journalctl -u myapp -n 50 --no-pager
\`\`\`

For EC2, also investigate security groups, network ACLs, host firewall rules, routing, and whether the application is bound to \`127.0.0.1\` or an externally reachable address.

A healthy process does not guarantee a healthy network service.

### Scenario 5 — Process remains in \`D\` state

Inspect:

\`\`\`bash
ps -eo pid,ppid,stat,wchan:32,cmd | awk '$3 ~ /^D/'
\`\`\`

Then investigate:

\`\`\`bash
iostat -xz 1
\`\`\`

If \`iostat\` is installed, this can help identify storage latency or saturation.

Other causes may include unavailable NFS storage, block-device problems, or kernel-level waits.

Repeatedly sending \`kill -9\` is unlikely to resolve a process blocked in an uninterruptible kernel wait.

### Scenario 6 — Zombie processes accumulate

Find zombies:

\`\`\`bash
ps -eo pid,ppid,stat,cmd | awk '$3 ~ /^Z/'
\`\`\`

Inspect the parent:

\`\`\`text
ps -p PARENT_PID -o pid,ppid,stat,cmd
\`\`\`

The likely problem is a parent process failing to reap exited children.

Investigate application child-process handling, supervisor behavior, and relevant logs.

## 16. Hands-on labs

These exercises are designed for an isolated Ubuntu or Amazon Linux VM. Avoid testing termination signals against important production processes.

**Process management lab tracker**

Seven practical labs, with five tasks in each.

### Lab 1 · Process inspection

- Inspect processes using ps aux and ps -ef

- Identify PID 1 and inspect its command

- View the process hierarchy with pstree

- Find processes using pgrep

- Sort processes by CPU and memory usage

### Lab 2 · Real-time monitoring

- Open top and inspect CPU metrics

- Sort by CPU and memory

- Inspect individual CPU statistics

- Install and explore htop

- Compare ps, top and htop

### Lab 3 · Signals and termination

- Start a disposable sleep process

- Find its PID

- Send SIGSTOP and verify its state

- Send SIGCONT and verify it resumes

- Send SIGTERM and verify termination

### Lab 4 · Shell job control

- Run a command in the background

- Inspect it using jobs -l

- Suspend a foreground job using Ctrl+Z

- Resume it using bg

- Bring it to the foreground using fg

### Lab 5 · nice and renice

- Start a CPU-bound test process

- Inspect its nice value

- Run a test process with nice 10

- Change priority using renice

- Explain scheduling weight versus CPU limits

### Lab 6 · systemd services

- Create the Python worker and service account

- Create a systemd unit file

- Start and enable the service

- Inspect status and journal logs

- Test graceful shutdown and automatic restart

### Lab 7 · Production incidents

- Simulate a failed systemd service

- Diagnose the failure from logs

- Investigate a CPU-heavy process

- Inspect memory and process resource limits

- Write a root cause analysis and prevention plan

 

## 17. Linux process management interview questions

Try answering each question before checking the relevant section.

- What is the difference between a process and a thread?

- What is PID 1?

- What is the difference between ps and top?

- What is the difference between SIGTERM and SIGKILL?

- What is a zombie process?

- Why can kill -9 fail to remove a process immediately?

- What is the difference between bg, fg and nohup?

- What does a nice value of 19 mean?

- What is the difference between systemctl start and enable?

- What does Restart=on-failure do?

- What is the relationship between systemd and cgroups?

- Why can a service be active but unavailable?

- What causes exit status 137?

- How would you diagnose high CPU on EC2?

## 18. Essential command reference

| Command         | Purpose                                   |
| --------------- | ----------------------------------------- |
| \`ps\`            | Process snapshot                          |
| \`top\`           | Real-time process monitoring              |
| \`htop\`          | Interactive process monitor               |
| \`pstree\`        | Process hierarchy                         |
| \`pgrep\`         | Find matching PIDs                        |
| \`pkill\`         | Signal matching processes                 |
| \`kill\`          | Send signal to PID                        |
| \`killall\`       | Signal processes by name                  |
| \`jobs\`          | List current shell jobs                   |
| \`bg\`            | Resume job in background                  |
| \`fg\`            | Bring job to foreground                   |
| \`nohup\`         | Ignore hangup signal                      |
| \`disown\`        | Remove or mark shell job                  |
| \`nice\`          | Start with scheduling adjustment          |
| \`renice\`        | Change scheduling priority                |
| \`pidof\`         | Find PID by executable name               |
| \`lsof\`          | Inspect open files and sockets            |
| \`strace\`        | Trace system calls                        |
| \`free\`          | Memory summary                            |
| \`vmstat\`        | Virtual memory and system activity        |
| \`prlimit\`       | Inspect or change process resource limits |
| \`systemctl\`     | Manage systemd units                      |
| \`journalctl\`    | Inspect system journal                    |
| \`systemd-cgls\`  | Display cgroup hierarchy                  |
| \`systemd-cgtop\` | Monitor cgroup resources                  |

## 19. Production readiness checklist

You should be able to:

- Explain how Linux creates and schedules processes.
- Identify PIDs, PPIDs, process states, and parent-child relationships.
- Monitor CPU and memory using \`ps\`, \`top\`, and \`htop\`.
- Safely send signals and understand graceful shutdown.
- Manage interactive foreground and background jobs.
- Explain nice values and scheduling limitations.
- Inspect process resources and \`/proc\`.
- Create, start, stop, restart, and enable systemd services.
- Configure automatic restart and resource limits.
- Investigate crashes, OOM events, zombie processes, and unresponsive services.
- Explain how Linux process management connects to Docker and Kubernetes.

## 20. Final capstone — Production-style application supervision

Build a Linux EC2 application deployment that demonstrates the complete module.

| Capstone component | Demonstrate |
| --- | --- |
| AWS EC2 Linux server | Ubuntu or Amazon Linux 2023 |
| systemd service manager | Startup, supervision, restart policies and cgroups |
| Python application | Non-root identity, graceful shutdown and health endpoint |
| Logs | journalctl |
| Metrics | CPU, RAM and restarts |

For a successful project, demonstrate automatic startup after reboot, graceful termination, recovery from an application crash, controlled resource usage, and a health check that verifies actual application behavior.

**Key engineering principle:** A process existing is not the same as an application being healthy. Production reliability requires supervision, health verification, observability, resource management, and recovery procedures.

**Next module: Linux Package Management** — \`apt\`, \`dpkg\`, \`yum\`, \`dnf\`, \`rpm\`, repositories, dependency resolution, package verification, version pinning, updates, and production patch management.
`;

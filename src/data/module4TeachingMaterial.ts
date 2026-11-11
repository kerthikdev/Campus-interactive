// Complete Teaching Material for Module 4: Process Management in Linux

export const module4FullMaterial = `# Module 4: Process Management in Linux 🐧
**Complete Teaching Material**
- DevOps practical module

---

## Topics Covered
1. **ps, top, htop** – Monitoring processes
2. **kill, killall** – Managing and terminating processes
3. **bg, fg, jobs** – Background and foreground jobs
4. **nice, renice** – Process priority management
5. **Systemd services** – Managing Linux services

**Recommended duration:** 5 days, 1 hour per day.

---

## 1. Introduction to Process Management

Before learning commands, students must understand what a process is and why Linux needs process management.

### 1.1 What is a program?

A program is a set of instructions written by a developer to perform a particular task.

**Examples:**
- Google Chrome
- Python application
- Nginx web server
- MySQL database
- Shell script
- Docker engine

A program is stored on disk. It does not necessarily consume CPU or memory simply because it exists.

**Example:**
\`\`\`bash
/usr/bin/python3
\`\`\`
This is the Python executable program.

### 1.2 What is a process?

A process is a running instance of a program.

For example, when you execute:
\`\`\`bash
python3 app.py
\`\`\`
Linux loads the Python program into memory and starts executing it. That running instance is called a **process**.

Another example:
\`\`\`bash
sleep 100
\`\`\`
This starts a process that sleeps for 100 seconds.

You can run the same program multiple times, and each execution creates a separate process:
\`\`\`bash
sleep 100 &
sleep 200 &
sleep 300 &
\`\`\`
Here, three separate processes are running.

### 1.3 Program vs Process

| Program | Process |
|---------|---------|
| Set of instructions | Running instance of a program |
| Stored on disk | Exists while executing |
| Passive | Active |
| Does not have a PID | Has a PID |
| Example: nginx executable | Running Nginx process |

### 1.4 Why do we need process management?

Imagine you are running a production web application. Your server has:
- Nginx web server
- Python backend
- MySQL database
- Background worker
- Monitoring agent

All these applications run as processes.

Now imagine:
- Python application consumes 95% CPU.
- MySQL consumes too much memory.
- Nginx stops responding.
- A background process is stuck.
- A developer accidentally starts multiple copies of an application.

Without process management, you cannot properly troubleshoot these situations.

**Process management helps us:**
1. Identify running applications.
2. Monitor CPU and memory.
3. Find applications consuming resources.
4. Stop unwanted processes.
5. Control foreground and background execution.
6. Manage process priority.
7. Start, stop and restart system services.
8. Troubleshoot production server problems.

### 1.5 What happens when Linux starts a process?

A simplified process lifecycle:

\`\`\`text
Execute a program
       ↓
Linux creates a process
       ↓
Assign PID and resources (Memory, CPU time, File descriptors, Environment variables)
       ↓
Process enters Ready state
       ↓
CPU executes process
       ↓
Task completed? → NO → Waiting / Running / Ready (loop back)
       ↓ YES
Process terminates
\`\`\`

Linux allocates resources such as:
- Process ID (PID)
- Memory
- CPU scheduling time
- File descriptors
- Security credentials
- Environment variables

### 1.6 Important Process States

Linux processes can exist in different states.

| State | Meaning |
|-------|---------|
| R | Running or runnable |
| S | Interruptible sleep |
| D | Uninterruptible sleep, usually waiting for I/O |
| T | Stopped or traced |
| Z | Zombie process |
| I | Idle kernel thread |

**R – Running or runnable**
The process is currently using the CPU or waiting for CPU time.

**S – Sleeping**
The process is waiting for an event, such as user input, network data or a timer.
\`\`\`bash
sleep 100
\`\`\`

**D – Uninterruptible sleep**
The process is waiting for certain kernel operations, often involving storage or other I/O. A process in D state may not respond immediately to normal termination signals.

**T – Stopped**
The process has been stopped, often by a signal such as SIGSTOP or by job-control operations.

**Z – Zombie**
The process has completed execution, but its parent has not yet collected its exit status. A zombie is not actively consuming CPU, but it still has an entry in the process table.

### 1.7 What is a PID?

PID means **Process ID**. Every process running in Linux receives a unique process identifier while it exists.

**Example:**
\`\`\`bash
sleep 500 &
\`\`\`
Output:
\`\`\`text
[1] 2456
\`\`\`
Here:
- \`1\` = Job number in the current shell.
- \`2456\` = Process ID.

Find the process:
\`\`\`bash
ps -p 2456
\`\`\`

### 1.8 What is PPID?

PPID means **Parent Process ID**. A process can create another process. The process that creates it is called the parent process.

**Example hierarchy:**
\`\`\`text
systemd (PID 1)
    |
    +--- sshd
    |
    +--- nginx
    |
    +--- cron
\`\`\`

Check PID and PPID:
\`\`\`bash
ps -o pid,ppid,cmd
\`\`\`

Check a specific process:
\`\`\`bash
ps -o pid,ppid,user,stat,cmd -p 2456
\`\`\`

### 1.9 What is init and systemd?

When Linux boots, it starts the kernel. After initializing the system, the kernel starts the first userspace process — normally **systemd** on modern Linux distributions. Its PID is generally **1**.

Check:
\`\`\`bash
ps -p 1 -o pid,comm,args
\`\`\`
You may see:
\`\`\`text
PID  COMMAND  COMMAND
1    systemd  /sbin/init
\`\`\`
Systemd manages system startup and services. We will study systemd in detail in Topic 5.

---

## Topic 1: Process Monitoring – ps, top, htop

### 2. What is process monitoring?

Process monitoring means checking what applications are running on a Linux server and understanding how much system resources they consume.

Suppose your application is slow. You need to answer:
- Is the application running?
- Which process is consuming CPU?
- Which process is consuming memory?
- Is the process stuck?
- Who started the process?
- What is its PID?
- How long has it been running?

Linux provides multiple commands for this.

### 2.1 ps – Process Status

\`ps\` stands for **Process Status**. It displays information about running processes.

**Basic command:**
\`\`\`bash
ps
\`\`\`
This normally displays processes associated with your current terminal session.

**Example:**
\`\`\`text
PID   TTY       TIME     CMD
2456  pts/0     00:00:00 bash
2480  pts/0     00:00:00 ps
\`\`\`

| Column | Meaning |
|--------|---------|
| PID | Process identifier |
| TTY | Terminal associated with the process |
| TIME | CPU time consumed |
| CMD | Command that started the process |

#### Important ps commands

**1. Display all processes:**
\`\`\`bash
ps -e
\`\`\`
Alternative:
\`\`\`bash
ps -A
\`\`\`

**2. Display detailed process information:**
\`\`\`bash
ps -ef
\`\`\`

| Column | Meaning |
|--------|---------|
| UID | User who owns the process |
| PID | Process ID |
| PPID | Parent Process ID |
| C | CPU utilization factor |
| STIME | Process start time |
| TTY | Terminal |
| TIME | Total CPU time |
| CMD | Executed command |

**3. Display processes with CPU and memory usage:**
\`\`\`bash
ps aux
\`\`\`

| Column | Meaning |
|--------|---------|
| USER | Process owner |
| PID | Process ID |
| %CPU | CPU usage |
| %MEM | Memory usage |
| VSZ | Virtual memory size |
| RSS | Resident memory in physical RAM |
| STAT | Process state |
| START | Start time |
| COMMAND | Command |

**4. Find a specific process:**
\`\`\`bash
ps aux | grep nginx
\`\`\`

**5. Display processes in a tree structure:**
\`\`\`bash
ps -ef --forest
\`\`\`

**6. Display only selected columns:**
\`\`\`bash
ps -eo pid,ppid,user,%cpu,%mem,stat,cmd
\`\`\`

**7. Sort processes by CPU usage:**
\`\`\`bash
ps aux --sort=-%cpu
\`\`\`

**8. Sort processes by memory usage:**
\`\`\`bash
ps aux --sort=-%mem
\`\`\`

#### Practical demonstration: Find resource-heavy processes

Run:
\`\`\`bash
sleep 500 &
python3 -c "while True: pass" &
\`\`\`

Now execute:
\`\`\`bash
ps aux --sort=-%cpu | head
\`\`\`
The Python process should appear near the top because it continuously consumes CPU.

### 2.2 top – Real-Time Process Monitoring

\`top\` displays real-time system and process information. Unlike \`ps\`, which gives a snapshot, \`top\` continuously refreshes.

Run:
\`\`\`bash
top
\`\`\`

#### Understanding the top output

\`\`\`text
top - 12:30:10 up 2 days, 3:20, 2 users
Tasks: 150 total, 2 running, 148 sleeping
%Cpu(s): 15.0 us, 5.0 sy, 80.0 id
MiB Mem:  8000 total, 2000 free, 4000 used, 2000 buff/cache

PID   USER   PR  NI   VIRT   RES   SHR S  %CPU  %MEM  COMMAND
2456  user   20   0   500m  100m   20m R  85.0   1.2  python3
\`\`\`

#### CPU metrics

| CPU metric | Meaning |
|------------|---------|
| us | User-space CPU usage |
| sy | Kernel/system CPU usage |
| ni | CPU usage by processes with adjusted nice values |
| id | Idle CPU |
| wa | Waiting for I/O |
| hi | Hardware interrupt handling |
| si | Software interrupt handling |
| st | CPU time taken by hypervisor from a VM |

#### Process columns

| Column | Meaning |
|--------|---------|
| PID | Process ID |
| USER | Process owner |
| PR | Scheduling priority |
| NI | Nice value |
| VIRT | Virtual memory |
| RES | Resident physical memory |
| SHR | Shared memory |
| S | Process state |
| %CPU | CPU usage |
| %MEM | Memory usage |
| COMMAND | Process name |

#### Interactive keys in top

| Key | Action |
|-----|--------|
| q | Quit |
| P | Sort by CPU |
| M | Sort by memory |
| T | Sort by CPU time |
| k | Send a signal to a process |
| r | Change nice value |
| 1 | Show individual CPU cores |
| u | Filter by user |
| c | Show full command line |
| h | Help |

> [!TIP]
> Press **P** to sort by CPU usage immediately — this is the fastest way to identify the most resource-hungry process.

### 2.3 htop – Interactive Process Viewer

\`htop\` is an interactive process monitoring tool with a more user-friendly interface.

**Install on Ubuntu/Debian:**
\`\`\`bash
sudo apt update && sudo apt install htop -y
\`\`\`

**Install on RHEL-based systems:**
\`\`\`bash
sudo dnf install htop -y
\`\`\`

Run:
\`\`\`bash
htop
\`\`\`

#### Features of htop
1. Interactive process monitoring
2. CPU usage per core
3. Memory and swap usage
4. Process tree view
5. Search and filter processes
6. Kill processes
7. Change process priority
8. Sort by different columns

#### Important keys

| Key | Action |
|-----|--------|
| F1 | Help |
| F2 | Setup |
| F3 | Search |
| F4 | Filter |
| F5 | Tree view |
| F6 | Sort |
| F9 | Kill process |
| F10 | Quit |

#### Difference between ps, top and htop

| Feature | ps | top | htop |
|---------|----|----|------|
| Type | Snapshot | Live monitoring | Interactive live monitoring |
| CPU usage | Yes | Yes | Yes |
| Memory usage | Yes | Yes | Yes |
| Process tree | Yes | Limited | Yes |
| Interactive | No | Yes | Yes |
| Easy filtering | Shell commands | Interactive | Interactive |
| Default installation | Usually | Usually | May need installation |

#### Real-world DevOps scenario

You receive an alert: **Production server CPU usage: 95%**

**Step 1:** Check CPU-heavy processes
\`\`\`bash
ps aux --sort=-%cpu | head -10
\`\`\`

**Step 2:** Open real-time monitoring
\`\`\`bash
top
\`\`\`

**Step 3:** Identify the process
\`\`\`bash
ps -p PID -o pid,ppid,user,%cpu,%mem,stat,cmd
\`\`\`

**Step 4:** Investigate the application — check logs, configuration, application metrics and recent deployments before terminating anything.

**Step 5:** Take corrective action — fix the application, restart its service if appropriate, or terminate an unwanted process.

---

## Topic 2: Process Termination – kill, killall

### 3. Why do we need to terminate processes?

Imagine a Python application is consuming 100% CPU:
\`\`\`text
PID  USER  %CPU  COMMAND
2456 user  99.0  python3 app.py
\`\`\`

Linux provides: \`kill\`, \`killall\`, \`pkill\`

### 3.1 What is a signal?

A signal is a notification sent to a process to request or control an action.

**Examples:**
- Terminate the process
- Interrupt the process
- Stop the process
- Continue a stopped process
- Ask the process to reload configuration

View available signals:
\`\`\`bash
kill -l
\`\`\`

#### Important Linux signals

| Signal | Number | Meaning |
|--------|--------|---------|
| SIGHUP | 1 | Hangup; often used by daemons to reload configuration |
| SIGINT | 2 | Interrupt |
| SIGQUIT | 3 | Quit and normally produce a core dump |
| SIGKILL | 9 | Forcefully terminate |
| SIGTERM | 15 | Request graceful termination |
| SIGSTOP | 19 | Stop process |
| SIGCONT | 18 | Continue process |

> [!NOTE]
> Signal numbers can differ on some architectures. Prefer signal names when writing portable commands.

### 3.2 kill command

The \`kill\` command sends a signal to a process identified by PID. By default, \`kill\` sends **SIGTERM** (signal 15).

**Start a process:**
\`\`\`bash
sleep 500 &
# Output: [1] 2456
\`\`\`

**Terminate the process gracefully:**
\`\`\`bash
kill 2456
\`\`\`

**Explicitly send SIGTERM:**
\`\`\`bash
kill -15 2456
# or
kill -SIGTERM 2456
\`\`\`

**Forcefully terminate using SIGKILL:**
\`\`\`bash
kill -9 2456
# or
kill -SIGKILL 2456
\`\`\`

> [!IMPORTANT]
> SIGKILL cannot be caught, blocked or ignored by a normal userspace process. However, a process stuck in uninterruptible kernel sleep may not disappear until the kernel operation finishes.

#### SIGTERM vs SIGKILL

| SIGTERM | SIGKILL |
|---------|---------|
| Graceful termination request | Immediate forced termination |
| Process can handle or ignore it | Cannot be caught or ignored |
| Application can clean up | Application cannot perform cleanup |
| Preferred first option | Last resort |

#### Why should we avoid kill -9 initially?

Suppose your application is writing data into a database. If you forcefully terminate it:
- Cleanup routines may not execute
- Temporary files may remain
- Connections may not close gracefully
- In-progress work may be interrupted
- Data consistency risks may increase

**Recommended approach:**
\`\`\`bash
kill -TERM 2456
# Check if it exits
ps -p 2456
# If still running after appropriate wait:
kill -KILL 2456
\`\`\`

### 3.3 Stop and continue a process using signals

**Start:**
\`\`\`bash
sleep 500 &
\`\`\`

**Stop:**
\`\`\`bash
kill -STOP PID
\`\`\`

**Check (state should show T):**
\`\`\`bash
ps -o pid,stat,cmd -p PID
\`\`\`

**Continue:**
\`\`\`bash
kill -CONT PID
\`\`\`

### 3.4 killall command

\`killall\` sends a signal to processes matching a **process name**.

**Start multiple processes:**
\`\`\`bash
sleep 100 &
sleep 200 &
sleep 300 &
\`\`\`

**Terminate all processes named sleep:**
\`\`\`bash
killall sleep
\`\`\`

**Send SIGTERM explicitly:**
\`\`\`bash
killall -TERM sleep
\`\`\`

**Forcefully terminate:**
\`\`\`bash
killall -9 sleep
\`\`\`

**Interactive confirmation:**
\`\`\`bash
killall -i sleep
\`\`\`

**Terminate by user:**
\`\`\`bash
killall -u username
\`\`\`

> [!CAUTION]
> \`killall\` can affect multiple matching processes. Verify the name and ownership first.

### 3.5 Additional useful command: pkill

\`pkill\` terminates processes by name or other matching criteria.

\`\`\`bash
pkill nginx
\`\`\`

**Send a specific signal:**
\`\`\`bash
pkill -TERM python3
\`\`\`

**Match a full command line:**
\`\`\`bash
pkill -f "python3 app.py"
\`\`\`

**Check before terminating:**
\`\`\`bash
pgrep -af "python3 app.py"
\`\`\`

#### Practical lab: Process termination

**Task 1: Start three processes:**
\`\`\`bash
sleep 1000 &
sleep 2000 &
sleep 3000 &
\`\`\`

**Task 2: Identify them:**
\`\`\`bash
ps aux | grep sleep
\`\`\`

**Task 3: Terminate one using PID:**
\`\`\`bash
kill PID
\`\`\`

**Task 4: Terminate remaining sleep processes:**
\`\`\`bash
killall sleep
\`\`\`

**Task 5: Stop and resume a process:**
\`\`\`bash
sleep 1000 &
kill -STOP PID
kill -CONT PID
kill -TERM PID
\`\`\`

---

## Topic 3: Foreground and Background Processes – bg, fg, jobs

### 4. What is a foreground process?

When you execute a command in a terminal, it normally runs in the foreground. The terminal waits for the command to complete — you cannot enter another command until it finishes or is suspended.

\`\`\`bash
sleep 100
\`\`\`

### 4.1 What is a background process?

A background process runs without occupying the terminal's foreground command slot.

\`\`\`bash
sleep 100 &
\`\`\`

The \`&\` symbol starts the command as a background job.

Output:
\`\`\`text
[1] 2456
\`\`\`
- \`1\` = Job ID
- \`2456\` = PID

Now you can run other commands in the same terminal.

### 4.2 jobs command

The \`jobs\` command displays background and suspended jobs managed by the current shell.

\`\`\`bash
sleep 100 &
sleep 200 &
sleep 300 &
jobs
\`\`\`

Output:
\`\`\`text
[1] Running  sleep 100 &
[2] Running  sleep 200 &
[3] Running  sleep 300 &
\`\`\`

| State | Meaning |
|-------|---------|
| Running | Job is executing in the background |
| Stopped | Job has been suspended |
| Done | Job has completed |

> [!NOTE]
> A job ID belongs to the current shell. It is not the same as a PID. If you open a new terminal, it will not show jobs from your previous terminal.

### 4.3 Suspend a foreground process using Ctrl + Z

\`\`\`bash
sleep 500
# Press Ctrl + Z
# Output: [1]+ Stopped sleep 500
\`\`\`

The process has been **suspended**, not terminated. Check:
\`\`\`bash
jobs
\`\`\`

### 4.4 bg – Resume a job in the background

\`\`\`bash
# After Ctrl+Z:
bg
# or for a specific job:
bg %1
\`\`\`

### 4.5 fg – Bring a job to the foreground

\`\`\`bash
sleep 500 &
jobs
fg %1
\`\`\`

The terminal now waits for the command. Press **Ctrl + C** to interrupt it.

### 4.6 Important difference between Ctrl + C and Ctrl + Z

| Ctrl + C | Ctrl + Z |
|----------|----------|
| Sends an interrupt signal (usually SIGINT) | Suspends the foreground job using SIGTSTP |
| Normally terminates a command | Does not normally terminate the process |
| Job usually finishes | Job becomes stopped |
| Use when you want to interrupt | Use when you want to pause and resume |

### 4.7 Practical demonstration

\`\`\`bash
# Step 1: Start a foreground process
sleep 500
# Step 2: Suspend it (Ctrl + Z)
# Step 3: Check the job
jobs
# Step 4: Resume in the background
bg
# Step 5: Check again
jobs
# Step 6: Bring it to the foreground
fg
# Step 7: Terminate it (Ctrl + C)
\`\`\`

### 4.8 Run long-running commands in the background

\`\`\`bash
python3 backup.py &
tar -czf backup.tar.gz /var/www &
\`\`\`

#### Important: nohup for persistent background processes

A command started with \`&\` may receive a hangup signal when the shell exits.

\`\`\`bash
nohup python3 backup.py > backup.log 2>&1 &
\`\`\`

| Component | Meaning |
|-----------|---------|
| nohup | Ignore SIGHUP |
| python3 backup.py | Command |
| > | Redirect standard output |
| backup.log | Output file |
| 2>&1 | Redirect standard error to standard output |
| & | Run in background |

**Check:**
\`\`\`bash
pgrep -af backup.py
tail -f backup.log
\`\`\`

> [!TIP]
> For production applications, prefer **systemd**, containers or an orchestrator rather than relying on \`nohup\`.

#### Real-world DevOps examples

| Task | Example |
|------|---------|
| Run a backup | \`nohup ./backup.sh > backup.log 2>&1 &\` |
| Run a long script | \`python3 migration.py &\` |
| Monitor logs | \`tail -f app.log\` |
| Bring a task back | \`fg %1\` |
| Resume a stopped job | \`bg %1\` |

---

## Topic 4: Process Priority – nice and renice

### 5. Why does Linux need process priority?

Imagine your server has four processes:
1. Production API
2. Database
3. Backup script
4. Log compression script

All processes need CPU time. Linux uses scheduling mechanisms to decide which runnable process gets CPU time. For ordinary processes, the **nice value** influences scheduling priority.

### 5.1 What is process priority?

Process priority is related to how the Linux scheduler allocates CPU time among runnable tasks. A nice value helps determine the scheduling preference of a normal process.

> [!NOTE]
> Nice values do not guarantee CPU time or enforce strict resource limits.

### 5.2 What is nice value?

The nice value ranges from **-20** to **+19**.

| Nice value | Meaning |
|------------|---------|
| -20 | Highest scheduling preference |
| -10 | Higher preference |
| 0 | Default |
| +10 | Lower preference |
| +19 | Lowest preference |

> [!IMPORTANT]
> **Lower nice value = higher scheduling preference.** Higher nice value = lower scheduling preference. This is the opposite of what some students initially expect.

### 5.3 nice command

\`nice\` starts a new command with a specified nice value.

\`\`\`bash
nice -n 10 sleep 500 &
\`\`\`

**Check:**
\`\`\`bash
ps -o pid,ni,pri,cmd -p PID
\`\`\`

**Start a backup with lower CPU scheduling preference:**
\`\`\`bash
nice -n 15 tar -czf backup.tar.gz /var/www &
\`\`\`

**Start a process with higher scheduling preference (requires sudo):**
\`\`\`bash
sudo nice -n -10 command
\`\`\`

### 5.4 renice command

\`renice\` changes the nice value of an **already running** process.

\`\`\`bash
renice 10 -p 2456
\`\`\`

**Change to lower nice value (requires root):**
\`\`\`bash
sudo renice -5 -p 2456
\`\`\`

**Change priority for a specific user:**
\`\`\`bash
sudo renice 10 -u username
\`\`\`

| | nice | renice |
|--|------|--------|
| Purpose | Starts a new process with a nice value | Changes an existing process's nice value |
| When | Used before execution | Used after execution |
| Example | \`nice -n 10 command\` | \`renice 10 -p PID\` |

### 5.5 Practical demonstration

\`\`\`bash
# Step 1: Start normal process
sleep 500 &
# Step 2: Start with lower priority
nice -n 10 sleep 600 &
# Step 3: Check nice values
ps -eo pid,ni,pri,cmd | grep sleep
# Step 4: Change the nice value
renice 15 -p PID
# Step 5: Verify
ps -o pid,ni,pri,cmd -p PID
# Step 6: Clean up
kill PID
\`\`\`

### 5.6 Real-world DevOps scenarios

**Scenario 1: Backup process consuming CPU**
\`\`\`bash
nice -n 15 ./backup.sh
\`\`\`

**Scenario 2: Log compression**
\`\`\`bash
nice -n 10 gzip large.log
\`\`\`

**Scenario 3: Existing process consuming resources**
\`\`\`bash
ps aux --sort=-%cpu | head
sudo renice 15 -p PID
\`\`\`

> [!NOTE]
> Linux also supports real-time scheduling policies (SCHED_FIFO, SCHED_RR). Nice values primarily affect normal scheduling classes. For memory and I/O prioritization, see cgroups and I/O scheduling controls.

---

## Topic 5: Systemd Services

### 6. What is a service?

A service is a background program that performs a task for the operating system or other applications.

**Examples:**
- **Nginx** – Web server
- **MySQL** – Database
- **SSH** – Remote access
- **Docker** – Container management
- **Cron** – Scheduled tasks
- **PostgreSQL** – Database

### 6.1 What is a daemon?

A daemon is a background process that provides a service. Examples: \`sshd\`, \`cron\`, \`systemd-journald\`, \`nginx\`.

| Term | Meaning |
|------|---------|
| Program | Executable instructions |
| Process | Running instance of a program |
| Daemon | Background process providing a service |
| Service | Managed unit of system functionality |

### 6.2 What is systemd?

\`systemd\` is a system and service manager used by many modern Linux distributions. It is normally the first userspace process and has **PID 1**.

\`\`\`bash
ps -p 1 -o pid,comm,args
systemctl --version
\`\`\`

**What does systemd do?**
1. Starts services during system boot
2. Stops services
3. Restarts services
4. Monitors service states
5. Manages dependencies
6. Manages service logs through journald
7. Controls service startup behavior
8. Coordinates system startup and shutdown

### 6.3 What is systemctl?

\`systemctl\` is the command-line tool used to communicate with systemd.

\`\`\`bash
systemctl COMMAND SERVICE_NAME
\`\`\`

### 6.4 Check service status

\`\`\`bash
systemctl status nginx
\`\`\`

**Example output:**
\`\`\`text
● nginx.service - A high performance web server
     Loaded: loaded
     Active: active (running)
     Main PID: 1200 (nginx)
\`\`\`

| Field | Meaning |
|-------|---------|
| nginx.service | Service unit name |
| Loaded | Whether systemd loaded the unit |
| Active | Current service state |
| Main PID | Main process ID |

#### Important service states

| State | Meaning |
|-------|---------|
| active (running) | Service is running |
| active (exited) | Startup action completed |
| inactive (dead) | Service is not running |
| failed | Service failed |
| activating | Service is starting |
| deactivating | Service is stopping |

### 6.5 Start, Stop and Restart a service

\`\`\`bash
sudo systemctl start nginx
sudo systemctl stop nginx
sudo systemctl restart nginx
\`\`\`

### 6.6 Reload a service

\`\`\`bash
sudo nginx -t            # Validate configuration first
sudo systemctl reload nginx
\`\`\`

| Restart | Reload |
|---------|--------|
| Stops and starts service | Requests configuration reload |
| Can interrupt existing work | Often less disruptive |
| Usually starts a new service process | May keep the existing main process |
| Use when a full restart is needed | Use when supported configuration changes are sufficient |

### 6.7 Enable and Disable a service

**Enable (start automatically at boot):**
\`\`\`bash
sudo systemctl enable nginx
systemctl is-enabled nginx
\`\`\`

**Disable:**
\`\`\`bash
sudo systemctl disable nginx
\`\`\`

**Enable and start together:**
\`\`\`bash
sudo systemctl enable --now nginx
\`\`\`

**Disable and stop together:**
\`\`\`bash
sudo systemctl disable --now nginx
\`\`\`

### 6.8 Mask and unmask services

Masking prevents a service from being started through normal systemd activation.

\`\`\`bash
sudo systemctl mask nginx
sudo systemctl unmask nginx
\`\`\`

| | disable | mask |
|--|---------|------|
| Effect | Prevents normal automatic startup | Prevents all activation |
| Strength | Weaker | Stronger |

### 6.9 List services

\`\`\`bash
systemctl list-units --type=service                # Active services
systemctl list-units --type=service --all          # All loaded service units
systemctl list-unit-files --type=service           # Installed service files
systemctl list-units --type=service | grep nginx   # Find specific service
\`\`\`

### 6.10 Check service status quickly

\`\`\`bash
systemctl is-active nginx
systemctl is-enabled nginx
\`\`\`

### 6.11 View service logs using journalctl

\`\`\`bash
sudo journalctl -u nginx           # View all logs for Nginx
sudo journalctl -u nginx -n 50     # Latest 50 lines
sudo journalctl -u nginx -f        # Follow logs live
journalctl -b                      # Logs since current boot
journalctl -b -1                   # Logs from previous boot
sudo journalctl -u nginx --since "1 hour ago"
sudo journalctl -u nginx -p err    # Only errors and higher
\`\`\`

#### Journal priority levels

| Priority | Meaning |
|----------|---------|
| 0 | Emergency |
| 1 | Alert |
| 2 | Critical |
| 3 | Error |
| 4 | Warning |
| 5 | Notice |
| 6 | Informational |
| 7 | Debug |

### 6.12 What is a systemd unit file?

A systemd unit file defines how systemd should manage a service or another unit.

| Extension | Purpose |
|-----------|---------|
| .service | Service |
| .socket | Socket activation |
| .target | Group of units / synchronization point |
| .timer | Scheduled activation |
| .mount | Mount point |

#### Where are service files stored?

| Location | Purpose |
|----------|---------|
| /etc/systemd/system/ | Administrator-created and overridden units |
| /usr/lib/systemd/system/ | Vendor-provided units on many distributions |

For custom services, prefer: \`/etc/systemd/system/\`

### 6.13 Create your own systemd service

This is one of the most important practical exercises in this module.

**Step 1: Create a project directory:**
\`\`\`bash
sudo mkdir -p /opt/myapp
\`\`\`

**Step 2: Create a Python application (\`/opt/myapp/app.py\`):**
\`\`\`python
import time
import datetime
while True:
    print(f"My application is running: \${datetime.datetime.now()}", flush=True)
    time.sleep(10)
\`\`\`

**Step 3: Create a dedicated Linux user:**
\`\`\`bash
sudo useradd --system --no-create-home --shell /usr/sbin/nologin myapp
\`\`\`

**Step 4: Assign ownership:**
\`\`\`bash
sudo chown -R myapp:myapp /opt/myapp
\`\`\`

**Step 5: Create the service file (\`/etc/systemd/system/myapp.service\`):**
\`\`\`ini
[Unit]
Description=My Python Application
After=network.target

[Service]
Type=simple
User=myapp
Group=myapp
WorkingDirectory=/opt/myapp
ExecStart=/usr/bin/python3 /opt/myapp/app.py
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
\`\`\`

**Step 6: Understand each section:**

**[Unit]**
- \`Description\` – Human-readable service description
- \`After\` – Specifies startup ordering (not a dependency by itself)

**[Service]**

| Property | Meaning |
|----------|---------|
| Type=simple | Main process is started directly |
| User | Linux user running the service |
| Group | Linux group running the service |
| WorkingDirectory | Application working directory |
| ExecStart | Command to execute |
| Restart=on-failure | Restart when the service fails |
| RestartSec=5 | Wait five seconds before restarting |

**[Install]**
- \`WantedBy=multi-user.target\` – Start during normal multi-user mode

**Step 7: Reload systemd and start the service:**
\`\`\`bash
sudo systemctl daemon-reload
sudo systemctl start myapp
sudo systemctl status myapp
sudo journalctl -u myapp -f
sudo systemctl enable myapp
\`\`\`

**Step 8: Clean up after the exercise:**
\`\`\`bash
sudo systemctl disable --now myapp
sudo rm /etc/systemd/system/myapp.service
sudo systemctl daemon-reload
sudo userdel myapp
sudo rm -rf /opt/myapp
\`\`\`

---

## 7. Advanced Systemd Concepts

### 7.1 Service restart policies

| Restart option | Behavior |
|----------------|---------|
| no | Never restart automatically |
| on-success | Restart after successful exit |
| on-failure | Restart after failure |
| on-abnormal | Restart after abnormal termination |
| always | Always restart |

> [!WARNING]
> A broken application can enter a restart loop. Configure restart limits where appropriate.

### 7.2 Service dependencies

\`\`\`ini
[Unit]
Description=My Application
Requires=network.target
After=network.target
\`\`\`

| Directive | Meaning |
|-----------|---------|
| After= | Defines startup ordering |
| Requires= | Defines a hard dependency |
| Wants= | Defines a weaker/optional dependency |

### 7.3 Inspect and validate services

\`\`\`bash
systemctl cat myapp              # Show unit configuration
systemctl show myapp             # Show all properties
systemctl show myapp -p MainPID  # Show main PID
sudo systemd-analyze verify /etc/systemd/system/myapp.service
\`\`\`

### 7.4 Service resource control

\`\`\`ini
[Service]
MemoryMax=500M
CPUQuota=50%
\`\`\`

This configures a 500 MB memory limit and 50% CPU quota — useful for preventing one application from consuming excessive resources.

---

## 8. Real-World DevOps Troubleshooting Scenarios

### Scenario 1: Production application consuming 100% CPU

\`\`\`bash
# Step 1: Identify resource-heavy processes
ps aux --sort=-%cpu | head -10
# Step 2: Monitor live
top
# Step 3: Identify the application
pgrep -af python
# Step 4: Inspect process details
ps -p PID -o pid,ppid,user,%cpu,%mem,stat,cmd
# Step 5: Check logs (if managed by systemd)
sudo journalctl -u myapp -n 100
# Step 6: Reduce priority or restart
sudo renice 15 -p PID
sudo systemctl restart myapp
\`\`\`

### Scenario 2: Nginx service is not running

\`\`\`bash
sudo systemctl status nginx
sudo journalctl -u nginx -n 100
sudo nginx -t                   # Test configuration
sudo systemctl restart nginx
systemctl is-active nginx
sudo ss -lntp                   # Check listening ports
\`\`\`

### Scenario 3: Application process running but website unavailable

\`\`\`bash
ps aux | grep myapp
sudo systemctl status myapp
sudo journalctl -u myapp -f
sudo ss -lntp
\`\`\`
> [!NOTE]
> A running process does not necessarily mean the application is healthy or reachable. Check if it is listening on the expected interface and port.

### Scenario 4: Backup process slowing down production

\`\`\`bash
top
pgrep -af backup
sudo renice 15 -p PID
# For future runs:
nice -n 15 ./backup.sh
\`\`\`

### Scenario 5: Application service repeatedly fails

\`\`\`bash
sudo systemctl status myapp
sudo journalctl -u myapp -n 100 --no-pager
sudo systemctl cat myapp
\`\`\`

**Check:**
- Does the executable exist?
- Is the working directory correct?
- Does the service user have permission?
- Is the application listening on the correct port?
- Are environment variables configured?
- Is the application exiting immediately?

\`\`\`bash
sudo systemctl daemon-reload
sudo systemctl restart myapp
\`\`\`

---

## 9. Complete Hands-On Practical Lab

### Lab: Build, monitor and manage a Linux application service

**Objective:** Create a Python application, run it as a Linux process, monitor it, change its priority, manage it through systemd and troubleshoot failures.

**Task 1 – Create the application (\`/opt/devops-lab/app.py\`):**
\`\`\`python
import time
import datetime
while True:
    print(
        f"DevOps application running at \${datetime.datetime.now()}",
        flush=True
    )
    time.sleep(5)
\`\`\`

**Task 2 – Run the application:**
\`\`\`bash
python3 /opt/devops-lab/app.py
\`\`\`

**Task 3 – Run in the background:**
\`\`\`bash
python3 /opt/devops-lab/app.py > app.log 2>&1 &
\`\`\`

**Task 4-6 – Identify and monitor:**
\`\`\`bash
ps aux | grep app.py
ps -ef | grep app.py
top
\`\`\`

**Task 7 – Change the priority:**
\`\`\`bash
renice 10 -p PID
\`\`\`

**Task 8 – Stop the process:**
\`\`\`bash
kill -TERM PID
\`\`\`

**Task 9-15 – Create and manage systemd service:**
\`\`\`bash
# Create service file at /etc/systemd/system/devops-lab.service
sudo systemctl enable --now devops-lab
sudo systemctl status devops-lab
sudo journalctl -u devops-lab -f
# Simulate failure, troubleshoot, restore
sudo systemctl restart devops-lab
sudo systemctl status devops-lab
\`\`\`

---

## 10. Assignments

### Assignment 1: Process Monitoring
1. Explain the difference between a program and a process.
2. What is a PID?
3. What is a PPID?
4. Explain the R, S, D, T and Z process states.
5. Display all processes using ps.
6. Display processes sorted by CPU usage.
7. Display processes sorted by memory usage.
8. Find the PID of a Python process.
9. Display the parent-child relationship of processes.
10. Explain the difference between ps, top and htop.

### Assignment 2: Process Termination
1. What is a signal?
2. Explain SIGTERM and SIGKILL.
3. Start five background processes.
4. Terminate one process using its PID.
5. Terminate all processes with a particular name.
6. Stop a process using SIGSTOP.
7. Resume it using SIGCONT.
8. Explain why kill -9 should not be the first option.
9. Explain the difference between kill, killall and pkill.

### Assignment 3: Job Management
1. Explain foreground and background processes.
2. Start a foreground process.
3. Suspend it using Ctrl + Z.
4. Display jobs using jobs.
5. Resume a stopped job using bg.
6. Bring it to the foreground using fg.
7. Start a background process using &.
8. Explain the difference between a job ID and PID.
9. Run a script using nohup.
10. Explain why & does not guarantee that a process survives terminal closure.

### Assignment 4: Priority Management
1. Explain process priority.
2. What is a nice value?
3. Explain the range -20 to +19.
4. Start a process with nice value 10.
5. Start another process with nice value 15.
6. Display the nice values.
7. Change an existing process's nice value using renice.
8. Explain the difference between nice and renice.
9. Why might a backup process be assigned a higher nice value?

### Assignment 5: Systemd Services
1. What is systemd?
2. What is systemctl?
3. What is a daemon?
4. Explain service vs process.
5. Check the status of Nginx.
6. Start and stop Nginx.
7. Restart and reload Nginx.
8. Enable and disable a service.
9. Explain enable vs start.
10. View service logs using journalctl.
11. Create a custom Python systemd service.
12. Configure automatic restart.
13. Explain the sections [Unit], [Service] and [Install].
14. Troubleshoot a failed service.

---

## 11. Mini Projects

### Mini Project 1: Linux Process Monitoring Script

**Objective:** Create a Bash script that identifies resource-heavy processes.

**Requirements:**
- Display current date and time
- Display CPU usage
- Display memory usage
- Display top 5 CPU-consuming processes
- Display top 5 memory-consuming processes
- Save the report into a log file

**Expected commands:**
\`\`\`bash
date
free -h
ps aux --sort=-%cpu | head -6
ps aux --sort=-%mem | head -6
\`\`\`

### Mini Project 2: Service Health Checker

**Objective:** Create a Bash script that checks whether a Linux service is running.

**Requirements:**
- Accept service name as an argument
- Check its status
- Print RUNNING if active
- Print STOPPED if inactive
- Save the result into a log file
- Optionally restart the service when explicitly requested

**Example usage:**
\`\`\`bash
./service-check.sh nginx
\`\`\`

**Expected output:**
\`\`\`text
Service: nginx
Status: RUNNING
Checked at: 12:30
\`\`\`

### Mini Project 3: Python Application with Systemd

**Objective:** Deploy a Python application as a managed Linux service.

**Requirements:**
- Create a Python application
- Create a dedicated Linux service user
- Configure a systemd service file
- Start the service
- Enable automatic startup
- Configure restart behavior
- Monitor logs using journalctl
- Stop and restart the service

### Mini Project 4: CPU and Memory Troubleshooting

**Objective:** Investigate a simulated server performance issue.

**Requirements:**
1. Create a CPU-intensive process
2. Create multiple memory-consuming processes
3. Identify them using top
4. Sort processes by CPU and memory
5. Find their PIDs
6. Investigate their behavior
7. Change the nice value of a non-critical process
8. Stop the test processes safely
9. Submit a troubleshooting report

---

## 12. Command Cheat Sheet

| Command | Purpose |
|---------|---------|
| \`ps\` | Display process information |
| \`ps -ef\` | Display detailed process list |
| \`ps aux\` | Display process details and resource usage |
| \`ps aux --sort=-%cpu\` | Sort by CPU |
| \`ps aux --sort=-%mem\` | Sort by memory |
| \`pgrep -a name\` | Find processes by name |
| \`top\` | Real-time process monitoring |
| \`htop\` | Interactive process monitoring |
| \`kill PID\` | Send SIGTERM |
| \`kill -9 PID\` | Send SIGKILL |
| \`kill -STOP PID\` | Stop a process |
| \`kill -CONT PID\` | Resume a stopped process |
| \`killall name\` | Signal processes by name |
| \`pkill name\` | Signal matching processes |
| \`jobs\` | List current shell jobs |
| \`bg\` | Resume job in background |
| \`fg\` | Bring job to foreground |
| \`nohup command &\` | Run command ignoring SIGHUP |
| \`nice -n 10 command\` | Start with a nice value |
| \`renice 10 -p PID\` | Change existing process nice value |
| \`systemctl status name\` | Check service status |
| \`systemctl start name\` | Start service |
| \`systemctl stop name\` | Stop service |
| \`systemctl restart name\` | Restart service |
| \`systemctl reload name\` | Reload service configuration |
| \`systemctl enable name\` | Enable startup at boot |
| \`systemctl disable name\` | Disable startup at boot |
| \`systemctl daemon-reload\` | Reload unit definitions |
| \`journalctl -u name\` | View service logs |
| \`journalctl -u name -f\` | Follow service logs |

---

## 13. Five-Day Teaching Schedule

| Day | Topic | Practical focus |
|-----|-------|----------------|
| Day 1 | Process fundamentals + ps | Identify processes, PID, PPID, states |
| Day 2 | top, htop, kill, killall | Monitor and terminate processes |
| Day 3 | bg, fg, jobs | Foreground and background execution |
| Day 4 | nice, renice | Process priority management |
| Day 5 | Systemd services | Create, deploy and troubleshoot a service |
`;

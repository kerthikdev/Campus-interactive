const e={"m04/overview/s1":{markdown:`# Linux Administration Masterclass — Module 4: Process Management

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
`,html:`<h3 id="theory-linux-administration-masterclass-module-4-process-management">Linux Administration Masterclass — Module 4: Process Management</h3><p>Beginner → Intermediate → Advanced → Production DevOps / SRE</p>
<p><strong>Linux Process Management</strong> is the practice of monitoring, controlling, prioritizing, troubleshooting, and managing running programs on a Linux system.</p>
<p>In production, you need to answer questions such as:</p>
<ul>
<li>Why is an application consuming 100% CPU?</li>
<li>Why is a service running but not responding?</li>
<li>What happens when a process receives <code>SIGTERM</code> or <code>SIGKILL</code>?</li>
<li>How do you run a command in the background?</li>
<li>How does Linux schedule processes?</li>
<li>How do you configure an application to restart automatically?</li>
<li>How do Docker and Kubernetes manage Linux processes?</li>
</ul>
<p>This module covers your requested commands — <code>ps</code>, <code>top</code>, <code>htop</code>, <code>kill</code>, <code>killall</code>, <code>bg</code>, <code>fg</code>, <code>jobs</code>, <code>nice</code>, <code>renice</code>, and systemd — plus the internal concepts needed for real-world troubleshooting.</p>
<h4 id="theory-complete-syllabus">Complete syllabus</h4><ol>
<li>Process fundamentals and the Linux process model</li>
<li>PID, PPID, process hierarchy, and process creation</li>
<li>Process states and the Linux scheduler</li>
<li>ps — inspecting processes</li>
<li>top and htop — real-time monitoring</li>
<li>Signals, kill, killall, and pkill</li>
<li>Foreground and background job management</li>
<li>nohup, disown, and long-running commands</li>
<li>nice, renice, and CPU scheduling priority</li>
<li>Process resource consumption and /proc</li>
<li>systemd architecture and service lifecycle</li>
<li>Creating and hardening custom systemd services</li>
<li>CPU, memory, and process resource controls</li>
<li>Production troubleshooting and root cause analysis</li>
<li>Hands-on labs, interview questions, and capstone</li>
</ol>
`,headings:[{id:"theory-linux-administration-masterclass-module-4-process-management",label:"Linux Administration Masterclass — Module 4: Process Management",depth:1},{id:"theory-complete-syllabus",label:"Complete syllabus",depth:2}]},"m04/p1/s1":{markdown:`## 1. What is a Linux process?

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
`,html:`<h3 id="theory-1-what-is-a-linux-process">1. What is a Linux process?</h3><p>A <strong>process</strong> is a running instance of a program, represented by the Linux kernel as an execution context with associated resources.</p>
<p>A program is executable code stored on disk. A process is what exists when that program is executed.</p>
<p>For example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>python3 app.py
</code></pre></figure>
<p>Here:</p>
<ul>
<li><code>python3</code> is the interpreter executable.</li>
<li><code>app.py</code> is the application source file.</li>
<li>Linux creates or replaces an execution context to run the program.</li>
<li>The process receives a PID and has access to resources such as memory, file descriptors, and CPU time.</li>
</ul>
<h4 id="theory-1-1-program-vs-process-vs-thread">1.1 Program vs process vs thread</h4><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Concept</th>
<th>Meaning</th>
<th>Example</th>
</tr>
</thead>
<tbody><tr>
<td>Program</td>
<td>Executable code stored on disk</td>
<td><code>/usr/bin/python3</code></td>
</tr>
<tr>
<td>Process</td>
<td>Running execution context with its own resource environment</td>
<td>Python application process</td>
</tr>
<tr>
<td>Thread</td>
<td>Execution path within a process, sharing many resources with other threads</td>
<td>Worker thread</td>
</tr>
<tr>
<td>Service</td>
<td>Managed functionality, often implemented by one or more processes</td>
<td>Nginx web service</td>
</tr>
<tr>
<td>Daemon</td>
<td>Background process typically providing ongoing functionality</td>
<td><code>sshd</code></td>
</tr>
</tbody></table>
</div>
<p>A process may have multiple threads. Linux schedules threads as tasks, and threads in the same process generally share the virtual address space and many resources.</p>
`,headings:[{id:"theory-1-what-is-a-linux-process",label:"1. What is a Linux process?",depth:2},{id:"theory-1-1-program-vs-process-vs-thread",label:"1.1 Program vs process vs thread",depth:3}]},"m04/p1/s2":{markdown:`### 1.2 Process lifecycle

| Lifecycle stage | Meaning |
| --- | --- |
| Process creation | fork(), clone(), or a related mechanism |
| Runnable | Ready to be scheduled on a CPU |
| Running | Executing instructions on a CPU |
| Sleeping / waiting | Waiting for I/O, an event, or a resource |
| Exited | Parent collects termination status; a zombie may temporarily remain |

This is a conceptual illustration. Actual process state transitions are more complex, and running/runnable are both commonly represented by \`R\` in Linux process listings.
`,html:`<h3 id="theory-1-2-process-lifecycle">1.2 Process lifecycle</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Lifecycle stage</th>
<th>Meaning</th>
</tr>
</thead>
<tbody><tr>
<td>Process creation</td>
<td>fork(), clone(), or a related mechanism</td>
</tr>
<tr>
<td>Runnable</td>
<td>Ready to be scheduled on a CPU</td>
</tr>
<tr>
<td>Running</td>
<td>Executing instructions on a CPU</td>
</tr>
<tr>
<td>Sleeping / waiting</td>
<td>Waiting for I/O, an event, or a resource</td>
</tr>
<tr>
<td>Exited</td>
<td>Parent collects termination status; a zombie may temporarily remain</td>
</tr>
</tbody></table>
</div>
<p>This is a conceptual illustration. Actual process state transitions are more complex, and running/runnable are both commonly represented by <code>R</code> in Linux process listings.</p>
`,headings:[{id:"theory-1-2-process-lifecycle",label:"1.2 Process lifecycle",depth:3}]},"m04/p2/s1":{markdown:`## 2. PID, PPID, and process hierarchy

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
`,html:`<h3 id="theory-2-pid-ppid-and-process-hierarchy">2. PID, PPID, and process hierarchy</h3><p>Every Linux process has an identifier called a <strong>PID (Process ID)</strong>.</p>
<p>A process also has a <strong>PPID (Parent Process ID)</strong>, which identifies its parent process.</p>
<p>Inspect your current shell&#39;s PID:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>echo $$
</code></pre></figure>
<p>Inspect the shell&#39;s process information:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps -p $$ -o pid,ppid,user,stat,cmd
</code></pre></figure>
<p>Example output:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>  PID  PPID USER     STAT CMD
 2450  2449 ubuntu   Ss   -bash
</code></pre></figure>
<h4 id="theory-2-1-process-hierarchy">2.1 Process hierarchy</h4><p>On many modern Linux systems, systemd runs as PID 1.</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Component</th>
<th>Role</th>
</tr>
</thead>
<tbody><tr>
<td>systemd</td>
<td>Commonly PID 1 on these server distributions</td>
</tr>
<tr>
<td>sshd</td>
<td>SSH server</td>
</tr>
<tr>
<td>nginx</td>
<td>Web service</td>
</tr>
<tr>
<td>cron</td>
<td>Job scheduler</td>
</tr>
</tbody></table>
</div>
<p>This is a simplified service relationship, not a literal parent-child tree for every distribution or service.</p>
<p>Inspect actual relationships:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>pstree -p
</code></pre></figure>
<p>Or:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps -ef --forest
</code></pre></figure>
<p>Check PID 1:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps -p 1 -o pid,comm,args
</code></pre></figure>
<p>In containers, PID 1 may be an application process or an init wrapper rather than systemd.</p>
`,headings:[{id:"theory-2-pid-ppid-and-process-hierarchy",label:"2. PID, PPID, and process hierarchy",depth:2},{id:"theory-2-1-process-hierarchy",label:"2.1 Process hierarchy",depth:3}]},"m04/p2/s2":{markdown:"### 2.2 Process creation: fork and exec\n\nLinux processes commonly start using a sequence involving `fork()` and `execve()`.\n\n1. `fork()` creates a child process with a new PID.\n2. The child initially inherits much of the parent's execution context.\n3. `execve()` replaces the child's program image with a new executable.\n4. The new program runs with the process's resulting credentials and resources.\n\n`fork()` commonly uses copy-on-write memory semantics, so the kernel does not immediately copy every memory page.\n\nNot every process launch uses a literal `fork()` followed by `execve()`; modern systems may use `clone()`, `posix_spawn()`, and other mechanisms.\n",html:`<h3 id="theory-2-2-process-creation-fork-and-exec">2.2 Process creation: fork and exec</h3><p>Linux processes commonly start using a sequence involving <code>fork()</code> and <code>execve()</code>.</p>
<ol>
<li><code>fork()</code> creates a child process with a new PID.</li>
<li>The child initially inherits much of the parent&#39;s execution context.</li>
<li><code>execve()</code> replaces the child&#39;s program image with a new executable.</li>
<li>The new program runs with the process&#39;s resulting credentials and resources.</li>
</ol>
<p><code>fork()</code> commonly uses copy-on-write memory semantics, so the kernel does not immediately copy every memory page.</p>
<p>Not every process launch uses a literal <code>fork()</code> followed by <code>execve()</code>; modern systems may use <code>clone()</code>, <code>posix_spawn()</code>, and other mechanisms.</p>
`,headings:[{id:"theory-2-2-process-creation-fork-and-exec",label:"2.2 Process creation: fork and exec",depth:3}]},"m04/p3/s1":{markdown:`## 3. Linux process states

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
`,html:`<h3 id="theory-3-linux-process-states">3. Linux process states</h3><p>Use:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps aux
</code></pre></figure>
<p>Or:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps -eo pid,ppid,stat,comm
</code></pre></figure>
<p>The <code>STAT</code> field displays process state information.</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>State</th>
<th>Meaning</th>
<th>Common interpretation</th>
</tr>
</thead>
<tbody><tr>
<td><code>R</code></td>
<td>Running or runnable</td>
<td>Executing or waiting for CPU</td>
</tr>
<tr>
<td><code>S</code></td>
<td>Interruptible sleep</td>
<td>Waiting for an event</td>
</tr>
<tr>
<td><code>D</code></td>
<td>Uninterruptible sleep</td>
<td>Often waiting for kernel I/O</td>
</tr>
<tr>
<td><code>T</code></td>
<td>Stopped</td>
<td>Job control or tracing stop</td>
</tr>
<tr>
<td><code>t</code></td>
<td>Tracing stop</td>
<td>Stopped by debugger/tracer</td>
</tr>
<tr>
<td><code>Z</code></td>
<td>Zombie</td>
<td>Exited but not yet reaped</td>
</tr>
<tr>
<td><code>I</code></td>
<td>Idle kernel thread</td>
<td>Idle kernel task</td>
</tr>
</tbody></table>
</div>
<p>Additional letters can indicate other process properties, such as multithreading or session leadership.</p>
<h4 id="theory-3-1-what-is-a-zombie-process">3.1 What is a zombie process?</h4><p>A zombie is a process that has exited but whose termination status has not yet been collected by its parent.</p>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>1234  Z  [worker] &lt;defunct&gt;
</code></pre></figure>
<p>A zombie no longer executes application code and does not retain its normal address space, but it occupies a process table entry until reaped.</p>
<p>You cannot fix a zombie by sending <code>SIGKILL</code> to the zombie itself.</p>
<p>Instead, investigate the parent process and why it is not collecting child exit statuses.</p>
`,headings:[{id:"theory-3-linux-process-states",label:"3. Linux process states",depth:2},{id:"theory-3-1-what-is-a-zombie-process",label:"3.1 What is a zombie process?",depth:3}]},"m04/p3/s2":{markdown:`### 3.2 What is an orphan process?

An orphan process is a process whose parent has exited while the child remains alive.

The orphan is reparented to an appropriate reaper, often PID 1 or a configured subreaper.

Orphan processes are not automatically errors.
`,html:`<h3 id="theory-3-2-what-is-an-orphan-process">3.2 What is an orphan process?</h3><p>An orphan process is a process whose parent has exited while the child remains alive.</p>
<p>The orphan is reparented to an appropriate reaper, often PID 1 or a configured subreaper.</p>
<p>Orphan processes are not automatically errors.</p>
`,headings:[{id:"theory-3-2-what-is-an-orphan-process",label:"3.2 What is an orphan process?",depth:3}]},"m04/p3/s3":{markdown:`### 3.3 What is uninterruptible sleep?

A process in state \`D\` is waiting in the kernel, frequently for an I/O-related operation.

A process in this state may not terminate immediately even after \`SIGKILL\`.

Investigate storage, NFS, device, or kernel-related problems rather than repeatedly sending signals.
`,html:`<h3 id="theory-3-3-what-is-uninterruptible-sleep">3.3 What is uninterruptible sleep?</h3><p>A process in state <code>D</code> is waiting in the kernel, frequently for an I/O-related operation.</p>
<p>A process in this state may not terminate immediately even after <code>SIGKILL</code>.</p>
<p>Investigate storage, NFS, device, or kernel-related problems rather than repeatedly sending signals.</p>
`,headings:[{id:"theory-3-3-what-is-uninterruptible-sleep",label:"3.3 What is uninterruptible sleep?",depth:3}]},"m04/p4/s1":{markdown:`## 4. \`ps\` — process inspection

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
`,html:`<h3 id="theory-4-ps-process-inspection">4. <code>ps</code> — process inspection</h3><p><code>ps</code> displays a snapshot of processes.</p>
<h4 id="theory-4-1-essential-commands">4.1 Essential commands</h4><p>Show processes associated with the current terminal:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps
</code></pre></figure>
<p>Show all processes using BSD-style syntax:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps aux
</code></pre></figure>
<p>Show all processes using Unix-style syntax:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps -ef
</code></pre></figure>
<p>Show a process tree:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps -ef --forest
</code></pre></figure>
<p>Show processes owned by a user:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps -u ubuntu
</code></pre></figure>
<p>Show a specific PID:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps -p 1234
</code></pre></figure>
<p>Custom output:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps -eo pid,ppid,user,stat,%cpu,%mem,etime,cmd
</code></pre></figure>
`,headings:[{id:"theory-4-ps-process-inspection",label:"4. ps — process inspection",depth:2},{id:"theory-4-1-essential-commands",label:"4.1 Essential commands",depth:3}]},"m04/p4/s2":{markdown:`### 4.2 Understanding \`ps aux\`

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
`,html:`<h3 id="theory-4-2-understanding-ps-aux">4.2 Understanding <code>ps aux</code></h3><p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>USER   PID  %CPU %MEM    VSZ    RSS TTY STAT START TIME COMMAND
root     1   0.0  0.3  25000  12000 ?   Ss   09:00 0:02 /sbin/init
ubuntu 2450  0.1  0.2  18000   8000 pts/0 Ss 10:00 0:00 -bash
</code></pre></figure>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Column</th>
<th>Meaning</th>
</tr>
</thead>
<tbody><tr>
<td>USER</td>
<td>Process owner</td>
</tr>
<tr>
<td>PID</td>
<td>Process ID</td>
</tr>
<tr>
<td>%CPU</td>
<td>CPU usage estimate</td>
</tr>
<tr>
<td>%MEM</td>
<td>Percentage of physical RAM</td>
</tr>
<tr>
<td>VSZ</td>
<td>Virtual memory size</td>
</tr>
<tr>
<td>RSS</td>
<td>Resident memory</td>
</tr>
<tr>
<td>TTY</td>
<td>Associated terminal</td>
</tr>
<tr>
<td>STAT</td>
<td>Process state</td>
</tr>
<tr>
<td>START</td>
<td>Start time</td>
</tr>
<tr>
<td>TIME</td>
<td>Accumulated CPU time</td>
</tr>
<tr>
<td>COMMAND</td>
<td>Command line</td>
</tr>
</tbody></table>
</div>
<p><strong>Important:</strong> VSZ is not the amount of physical RAM consumed. RSS is closer to resident memory usage, but shared pages can make summed RSS misleading.</p>
`,headings:[{id:"theory-4-2-understanding-ps-aux",label:"4.2 Understanding ps aux",depth:3}]},"m04/p4/s3":{markdown:"### 4.3 Find processes by name\n\n```bash\npgrep nginx\n```\n\nShow matching commands:\n\n```bash\npgrep -a nginx\n```\n\nMatch full command lines:\n\n```bash\npgrep -af python\n```\n\nAvoid relying on:\n\n```bash\nps aux | grep python\n```\n\nwhen `pgrep` can provide a clearer result.\n",html:`<h3 id="theory-4-3-find-processes-by-name">4.3 Find processes by name</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>pgrep nginx
</code></pre></figure>
<p>Show matching commands:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>pgrep -a nginx
</code></pre></figure>
<p>Match full command lines:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>pgrep -af python
</code></pre></figure>
<p>Avoid relying on:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps aux | grep python
</code></pre></figure>
<p>when <code>pgrep</code> can provide a clearer result.</p>
`,headings:[{id:"theory-4-3-find-processes-by-name",label:"4.3 Find processes by name",depth:3}]},"m04/p4/s4":{markdown:`### 4.4 Sort processes by CPU or memory

Top CPU consumers:

\`\`\`bash
ps -eo pid,user,%cpu,%mem,cmd --sort=-%cpu | head
\`\`\`

Top memory consumers:

\`\`\`bash
ps -eo pid,user,%mem,rss,cmd --sort=-%mem | head
\`\`\`

These are snapshots. A process with short CPU spikes may be missed.
`,html:`<h3 id="theory-4-4-sort-processes-by-cpu-or-memory">4.4 Sort processes by CPU or memory</h3><p>Top CPU consumers:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps -eo pid,user,%cpu,%mem,cmd --sort=-%cpu | head
</code></pre></figure>
<p>Top memory consumers:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps -eo pid,user,%mem,rss,cmd --sort=-%mem | head
</code></pre></figure>
<p>These are snapshots. A process with short CPU spikes may be missed.</p>
`,headings:[{id:"theory-4-4-sort-processes-by-cpu-or-memory",label:"4.4 Sort processes by CPU or memory",depth:3}]},"m04/p5/s1":{markdown:"## 5. `top` — real-time process monitoring\n\n`top` provides a continuously updated view of system activity.\n\nStart:\n\n```bash\ntop\n```\n\nExample:\n\n```text\ntop - 10:45:00 up 2 days,  2 users,  load average: 0.45, 0.60, 0.70\nTasks: 120 total, 1 running, 119 sleeping\n%Cpu(s): 5.0 us, 2.0 sy, 92.0 id, 1.0 wa\nMiB Mem :  3900 total, 1200 free, 1800 used, 900 buff/cache\n```\n\n### 5.1 Understanding CPU metrics\n\n| Metric | Meaning                                     |\n| ------ | ------------------------------------------- |\n| `us`   | User-space CPU time                         |\n| `sy`   | Kernel-space CPU time                       |\n| `id`   | Idle CPU time                               |\n| `wa`   | Time accounted as I/O wait                  |\n| `hi`   | Hardware interrupt handling                 |\n| `si`   | Software interrupt handling                 |\n| `st`   | Stolen CPU time in virtualized environments |\n\nHigh `st` can indicate that a virtual machine is not receiving all the CPU time it could otherwise use, depending on the hypervisor and workload.\n\nHigh `wa` can indicate an I/O bottleneck, but it is not sufficient evidence on its own.\n",html:`<h3 id="theory-5-top-real-time-process-monitoring">5. <code>top</code> — real-time process monitoring</h3><p><code>top</code> provides a continuously updated view of system activity.</p>
<p>Start:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>top
</code></pre></figure>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>top - 10:45:00 up 2 days,  2 users,  load average: 0.45, 0.60, 0.70
Tasks: 120 total, 1 running, 119 sleeping
%Cpu(s): 5.0 us, 2.0 sy, 92.0 id, 1.0 wa
MiB Mem :  3900 total, 1200 free, 1800 used, 900 buff/cache
</code></pre></figure>
<h4 id="theory-5-1-understanding-cpu-metrics">5.1 Understanding CPU metrics</h4><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Metric</th>
<th>Meaning</th>
</tr>
</thead>
<tbody><tr>
<td><code>us</code></td>
<td>User-space CPU time</td>
</tr>
<tr>
<td><code>sy</code></td>
<td>Kernel-space CPU time</td>
</tr>
<tr>
<td><code>id</code></td>
<td>Idle CPU time</td>
</tr>
<tr>
<td><code>wa</code></td>
<td>Time accounted as I/O wait</td>
</tr>
<tr>
<td><code>hi</code></td>
<td>Hardware interrupt handling</td>
</tr>
<tr>
<td><code>si</code></td>
<td>Software interrupt handling</td>
</tr>
<tr>
<td><code>st</code></td>
<td>Stolen CPU time in virtualized environments</td>
</tr>
</tbody></table>
</div>
<p>High <code>st</code> can indicate that a virtual machine is not receiving all the CPU time it could otherwise use, depending on the hypervisor and workload.</p>
<p>High <code>wa</code> can indicate an I/O bottleneck, but it is not sufficient evidence on its own.</p>
`,headings:[{id:"theory-5-top-real-time-process-monitoring",label:"5. top — real-time process monitoring",depth:2},{id:"theory-5-1-understanding-cpu-metrics",label:"5.1 Understanding CPU metrics",depth:3}]},"m04/p5/s2":{markdown:"### 5.2 Interactive top shortcuts\n\n| Key | Action                         |\n| --- | ------------------------------ |\n| `P` | Sort by CPU                    |\n| `M` | Sort by memory                 |\n| `k` | Send a signal                  |\n| `r` | Renice a process               |\n| `1` | Show individual CPU statistics |\n| `H` | Toggle thread display          |\n| `c` | Toggle full command line       |\n| `q` | Quit                           |\n\nMonitor a specific process:\n\n```text\ntop -p 1234\n```\n\nBatch mode:\n\n```bash\ntop -b -n 1\n```\n\nThis is useful for collecting snapshots in diagnostic scripts.\n",html:`<h3 id="theory-5-2-interactive-top-shortcuts">5.2 Interactive top shortcuts</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Key</th>
<th>Action</th>
</tr>
</thead>
<tbody><tr>
<td><code>P</code></td>
<td>Sort by CPU</td>
</tr>
<tr>
<td><code>M</code></td>
<td>Sort by memory</td>
</tr>
<tr>
<td><code>k</code></td>
<td>Send a signal</td>
</tr>
<tr>
<td><code>r</code></td>
<td>Renice a process</td>
</tr>
<tr>
<td><code>1</code></td>
<td>Show individual CPU statistics</td>
</tr>
<tr>
<td><code>H</code></td>
<td>Toggle thread display</td>
</tr>
<tr>
<td><code>c</code></td>
<td>Toggle full command line</td>
</tr>
<tr>
<td><code>q</code></td>
<td>Quit</td>
</tr>
</tbody></table>
</div>
<p>Monitor a specific process:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>top -p 1234
</code></pre></figure>
<p>Batch mode:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>top -b -n 1
</code></pre></figure>
<p>This is useful for collecting snapshots in diagnostic scripts.</p>
`,headings:[{id:"theory-5-2-interactive-top-shortcuts",label:"5.2 Interactive top shortcuts",depth:3}]},"m04/p6/s1":{markdown:"## 6. `htop` — interactive process monitoring\n\n`htop` provides a more interactive interface than traditional `top`.\n\nOn Ubuntu:\n\n```bash\nsudo apt update\nsudo apt install htop\n```\n\nOn Amazon Linux 2023:\n\n```bash\nsudo dnf install htop\n```\n\nPackage availability may depend on enabled repositories.\n\nStart:\n\n```bash\nhtop\n```\n\nCommon capabilities include interactive sorting, filtering, process-tree views, signal sending, and priority changes.\n\nUseful shortcuts often include `F3` for search, `F5` for tree view, `F6` for sorting, and `F9` for sending signals.\n\n### `ps` vs `top` vs `htop`\n\n| Tool   | Best use                                        |\n| ------ | ----------------------------------------------- |\n| `ps`   | Scriptable process snapshots                    |\n| `top`  | Real-time monitoring on almost any Linux server |\n| `htop` | Interactive investigation and navigation        |\n\nIn minimal containers and cloud images, `htop` may not be installed. You should be comfortable diagnosing problems using `ps`, `top`, and `/proc` alone.\n",html:`<h3 id="theory-6-htop-interactive-process-monitoring">6. <code>htop</code> — interactive process monitoring</h3><p><code>htop</code> provides a more interactive interface than traditional <code>top</code>.</p>
<p>On Ubuntu:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo apt update
sudo apt install htop
</code></pre></figure>
<p>On Amazon Linux 2023:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo dnf install htop
</code></pre></figure>
<p>Package availability may depend on enabled repositories.</p>
<p>Start:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>htop
</code></pre></figure>
<p>Common capabilities include interactive sorting, filtering, process-tree views, signal sending, and priority changes.</p>
<p>Useful shortcuts often include <code>F3</code> for search, <code>F5</code> for tree view, <code>F6</code> for sorting, and <code>F9</code> for sending signals.</p>
<h4 id="theory-ps-vs-top-vs-htop"><code>ps</code> vs <code>top</code> vs <code>htop</code></h4><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Tool</th>
<th>Best use</th>
</tr>
</thead>
<tbody><tr>
<td><code>ps</code></td>
<td>Scriptable process snapshots</td>
</tr>
<tr>
<td><code>top</code></td>
<td>Real-time monitoring on almost any Linux server</td>
</tr>
<tr>
<td><code>htop</code></td>
<td>Interactive investigation and navigation</td>
</tr>
</tbody></table>
</div>
<p>In minimal containers and cloud images, <code>htop</code> may not be installed. You should be comfortable diagnosing problems using <code>ps</code>, <code>top</code>, and <code>/proc</code> alone.</p>
`,headings:[{id:"theory-6-htop-interactive-process-monitoring",label:"6. htop — interactive process monitoring",depth:2},{id:"theory-ps-vs-top-vs-htop",label:"ps vs top vs htop",depth:3}]},"m04/p7/s1":{markdown:"## 7. Process signals: `kill`, `killall`, and `pkill`\n\nLinux uses signals to notify processes of events and request certain actions.\n\nDespite its name, `kill` does not always terminate a process. It sends a signal.\n\n### 7.1 Important signals\n\n| Signal    | Number on common Linux architectures | Purpose                                        |\n| --------- | ------------------------------------ | ---------------------------------------------- |\n| `SIGHUP`  | 1                                    | Hangup; often used by daemons for reload       |\n| `SIGINT`  | 2                                    | Interrupt, commonly Ctrl+C                     |\n| `SIGQUIT` | 3                                    | Quit, often with core dump                     |\n| `SIGKILL` | 9                                    | Force termination; cannot be caught or ignored |\n| `SIGTERM` | 15                                   | Request graceful termination                   |\n| `SIGSTOP` | 19                                   | Stop execution; cannot be caught or ignored    |\n| `SIGCONT` | 18                                   | Continue a stopped process                     |\n| `SIGUSR1` | 10                                   | Application-defined signal                     |\n| `SIGUSR2` | 12                                   | Application-defined signal                     |\n\nSignal numbers can vary by architecture. Prefer signal names in scripts.\n",html:`<h3 id="theory-7-process-signals-kill-killall-and-pkill">7. Process signals: <code>kill</code>, <code>killall</code>, and <code>pkill</code></h3><p>Linux uses signals to notify processes of events and request certain actions.</p>
<p>Despite its name, <code>kill</code> does not always terminate a process. It sends a signal.</p>
<h4 id="theory-7-1-important-signals">7.1 Important signals</h4><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Signal</th>
<th>Number on common Linux architectures</th>
<th>Purpose</th>
</tr>
</thead>
<tbody><tr>
<td><code>SIGHUP</code></td>
<td>1</td>
<td>Hangup; often used by daemons for reload</td>
</tr>
<tr>
<td><code>SIGINT</code></td>
<td>2</td>
<td>Interrupt, commonly Ctrl+C</td>
</tr>
<tr>
<td><code>SIGQUIT</code></td>
<td>3</td>
<td>Quit, often with core dump</td>
</tr>
<tr>
<td><code>SIGKILL</code></td>
<td>9</td>
<td>Force termination; cannot be caught or ignored</td>
</tr>
<tr>
<td><code>SIGTERM</code></td>
<td>15</td>
<td>Request graceful termination</td>
</tr>
<tr>
<td><code>SIGSTOP</code></td>
<td>19</td>
<td>Stop execution; cannot be caught or ignored</td>
</tr>
<tr>
<td><code>SIGCONT</code></td>
<td>18</td>
<td>Continue a stopped process</td>
</tr>
<tr>
<td><code>SIGUSR1</code></td>
<td>10</td>
<td>Application-defined signal</td>
</tr>
<tr>
<td><code>SIGUSR2</code></td>
<td>12</td>
<td>Application-defined signal</td>
</tr>
</tbody></table>
</div>
<p>Signal numbers can vary by architecture. Prefer signal names in scripts.</p>
`,headings:[{id:"theory-7-process-signals-kill-killall-and-pkill",label:"7. Process signals: kill, killall, and pkill",depth:2},{id:"theory-7-1-important-signals",label:"7.1 Important signals",depth:3}]},"m04/p7/s2":{markdown:"### 7.2 `kill` examples\n\nGraceful termination:\n\n```text\nkill -TERM 1234\n```\n\nEquivalent common form:\n\n```text\nkill 1234\n```\n\nForce termination:\n\n```text\nkill -KILL 1234\n```\n\nOr:\n\n```text\nkill -9 1234\n```\n\nStop a process:\n\n```text\nkill -STOP 1234\n```\n\nContinue it:\n\n```text\nkill -CONT 1234\n```\n\nList signals:\n\n```bash\nkill -l\n```\n",html:`<h3 id="theory-7-2-kill-examples">7.2 <code>kill</code> examples</h3><p>Graceful termination:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>kill -TERM 1234
</code></pre></figure>
<p>Equivalent common form:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>kill 1234
</code></pre></figure>
<p>Force termination:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>kill -KILL 1234
</code></pre></figure>
<p>Or:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>kill -9 1234
</code></pre></figure>
<p>Stop a process:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>kill -STOP 1234
</code></pre></figure>
<p>Continue it:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>kill -CONT 1234
</code></pre></figure>
<p>List signals:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>kill -l
</code></pre></figure>
`,headings:[{id:"theory-7-2-kill-examples",label:"7.2 kill examples",depth:3}]},"m04/p7/s3":{markdown:`### 7.3 SIGTERM vs SIGKILL

**SIGTERM**

Requests termination. Applications may catch the signal and perform cleanup.

Preferred first step for normal shutdown.

**SIGKILL**

Kernel-enforced termination that the process cannot catch or ignore.

Last resort; application cleanup handlers do not run.

A process receiving \`SIGKILL\` may still remain visible temporarily if it is blocked in certain kernel operations.
`,html:`<h3 id="theory-7-3-sigterm-vs-sigkill">7.3 SIGTERM vs SIGKILL</h3><p><strong>SIGTERM</strong></p>
<p>Requests termination. Applications may catch the signal and perform cleanup.</p>
<p>Preferred first step for normal shutdown.</p>
<p><strong>SIGKILL</strong></p>
<p>Kernel-enforced termination that the process cannot catch or ignore.</p>
<p>Last resort; application cleanup handlers do not run.</p>
<p>A process receiving <code>SIGKILL</code> may still remain visible temporarily if it is blocked in certain kernel operations.</p>
`,headings:[{id:"theory-7-3-sigterm-vs-sigkill",label:"7.3 SIGTERM vs SIGKILL",depth:3}]},"m04/p7/s4":{markdown:"### 7.4 `killall`\n\nTerminate processes by executable name:\n\n```bash\nkillall nginx\n```\n\nSend a specific signal:\n\n```bash\nkillall -TERM nginx\n```\n\n**Warning:** `killall` may affect multiple processes with the same name. Its behavior also differs on some non-Linux Unix systems.\n",html:`<h3 id="theory-7-4-killall">7.4 <code>killall</code></h3><p>Terminate processes by executable name:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>killall nginx
</code></pre></figure>
<p>Send a specific signal:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>killall -TERM nginx
</code></pre></figure>
<p><strong>Warning:</strong> <code>killall</code> may affect multiple processes with the same name. Its behavior also differs on some non-Linux Unix systems.</p>
`,headings:[{id:"theory-7-4-killall",label:"7.4 killall",depth:3}]},"m04/p7/s5":{markdown:"### 7.5 `pkill`\n\nTerminate matching processes:\n\n```bash\npkill -TERM -x myworker\n```\n\nMatch a specific user's processes:\n\n```bash\npkill -u alice -x myworker\n```\n\nInspect before acting:\n\n```bash\npgrep -a -u alice -x myworker\n```\n\nFor systemd-managed applications, use `systemctl stop` or `systemctl restart` rather than manually killing service processes in normal operations.\n",html:`<h3 id="theory-7-5-pkill">7.5 <code>pkill</code></h3><p>Terminate matching processes:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>pkill -TERM -x myworker
</code></pre></figure>
<p>Match a specific user&#39;s processes:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>pkill -u alice -x myworker
</code></pre></figure>
<p>Inspect before acting:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>pgrep -a -u alice -x myworker
</code></pre></figure>
<p>For systemd-managed applications, use <code>systemctl stop</code> or <code>systemctl restart</code> rather than manually killing service processes in normal operations.</p>
`,headings:[{id:"theory-7-5-pkill",label:"7.5 pkill",depth:3}]},"m04/p7/s6":{markdown:`### 7.6 Graceful shutdown in production

A well-designed service should:

1. Receive \`SIGTERM\`.
2. Stop accepting new work.
3. Finish or safely interrupt in-flight requests.
4. Close database and network connections.
5. Flush necessary buffers.
6. Exit within its configured grace period.

This matters for Docker, Kubernetes, load balancers, and rolling deployments.
`,html:`<h3 id="theory-7-6-graceful-shutdown-in-production">7.6 Graceful shutdown in production</h3><p>A well-designed service should:</p>
<ol>
<li>Receive <code>SIGTERM</code>.</li>
<li>Stop accepting new work.</li>
<li>Finish or safely interrupt in-flight requests.</li>
<li>Close database and network connections.</li>
<li>Flush necessary buffers.</li>
<li>Exit within its configured grace period.</li>
</ol>
<p>This matters for Docker, Kubernetes, load balancers, and rolling deployments.</p>
`,headings:[{id:"theory-7-6-graceful-shutdown-in-production",label:"7.6 Graceful shutdown in production",depth:3}]},"m04/p8/s1":{markdown:`## 8. Foreground and background job management

A shell can manage jobs associated with an interactive session.

### 8.1 Foreground process

Run:

\`\`\`bash
sleep 300
\`\`\`

The command occupies the foreground of the terminal.

Press \`Ctrl+C\` to send an interrupt signal to the foreground process group.
`,html:`<h3 id="theory-8-foreground-and-background-job-management">8. Foreground and background job management</h3><p>A shell can manage jobs associated with an interactive session.</p>
<h4 id="theory-8-1-foreground-process">8.1 Foreground process</h4><p>Run:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sleep 300
</code></pre></figure>
<p>The command occupies the foreground of the terminal.</p>
<p>Press <code>Ctrl+C</code> to send an interrupt signal to the foreground process group.</p>
`,headings:[{id:"theory-8-foreground-and-background-job-management",label:"8. Foreground and background job management",depth:2},{id:"theory-8-1-foreground-process",label:"8.1 Foreground process",depth:3}]},"m04/p8/s2":{markdown:"### 8.2 Start a background job\n\n```bash\nsleep 300 &\n```\n\nExample output:\n\n```text\n[1] 4321\n```\n\n`[1]` is the shell job number; `4321` is the process ID.\n\nList jobs:\n\n```bash\njobs -l\n```\n",html:`<h3 id="theory-8-2-start-a-background-job">8.2 Start a background job</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sleep 300 &amp;
</code></pre></figure>
<p>Example output:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[1] 4321
</code></pre></figure>
<p><code>[1]</code> is the shell job number; <code>4321</code> is the process ID.</p>
<p>List jobs:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>jobs -l
</code></pre></figure>
`,headings:[{id:"theory-8-2-start-a-background-job",label:"8.2 Start a background job",depth:3}]},"m04/p8/s3":{markdown:`### 8.3 Suspend a foreground job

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
`,html:`<h3 id="theory-8-3-suspend-a-foreground-job">8.3 Suspend a foreground job</h3><p>Start:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sleep 300
</code></pre></figure>
<p>Press <code>Ctrl+Z</code>.</p>
<p>This normally sends <code>SIGTSTP</code> to the foreground process group.</p>
<p>Check:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>jobs
</code></pre></figure>
<p>Resume in the background:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>bg %1
</code></pre></figure>
<p>Bring it to the foreground:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>fg %1
</code></pre></figure>
`,headings:[{id:"theory-8-3-suspend-a-foreground-job",label:"8.3 Suspend a foreground job",depth:3}]},"m04/p8/s4":{markdown:"### 8.4 Job control vs process management\n\n| Job control                         | Process management                         |\n| ----------------------------------- | ------------------------------------------ |\n| Usually scoped to a shell session   | System-wide                                |\n| Uses shell job identifiers          | Uses PIDs, process groups, or services     |\n| Commands include `jobs`, `fg`, `bg` | Commands include `ps`, `kill`, `systemctl` |\n| Suitable for interactive work       | Suitable for administration and automation |\n\nA background shell job is not equivalent to a production service.\n",html:`<h3 id="theory-8-4-job-control-vs-process-management">8.4 Job control vs process management</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Job control</th>
<th>Process management</th>
</tr>
</thead>
<tbody><tr>
<td>Usually scoped to a shell session</td>
<td>System-wide</td>
</tr>
<tr>
<td>Uses shell job identifiers</td>
<td>Uses PIDs, process groups, or services</td>
</tr>
<tr>
<td>Commands include <code>jobs</code>, <code>fg</code>, <code>bg</code></td>
<td>Commands include <code>ps</code>, <code>kill</code>, <code>systemctl</code></td>
</tr>
<tr>
<td>Suitable for interactive work</td>
<td>Suitable for administration and automation</td>
</tr>
</tbody></table>
</div>
<p>A background shell job is not equivalent to a production service.</p>
`,headings:[{id:"theory-8-4-job-control-vs-process-management",label:"8.4 Job control vs process management",depth:3}]},"m04/p9/s1":{markdown:"## 9. `nohup`, `disown`, and long-running processes\n\n### 9.1 `nohup`\n\nExample:\n\n```bash\nnohup python3 worker.py > worker.log 2>&1 &\n```\n\n`nohup` arranges for the process to ignore `SIGHUP`, and the shell launches it in the background.\n\nThis may allow it to continue after the terminal closes.\n\nHowever, `nohup` does not provide automatic restarts, dependency management, resource limits, or structured service monitoring.\n",html:`<h3 id="theory-9-nohup-disown-and-long-running-processes">9. <code>nohup</code>, <code>disown</code>, and long-running processes</h3><h4 id="theory-9-1-nohup">9.1 <code>nohup</code></h4><p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>nohup python3 worker.py &gt; worker.log 2&gt;&amp;1 &amp;
</code></pre></figure>
<p><code>nohup</code> arranges for the process to ignore <code>SIGHUP</code>, and the shell launches it in the background.</p>
<p>This may allow it to continue after the terminal closes.</p>
<p>However, <code>nohup</code> does not provide automatic restarts, dependency management, resource limits, or structured service monitoring.</p>
`,headings:[{id:"theory-9-nohup-disown-and-long-running-processes",label:"9. nohup, disown, and long-running processes",depth:2},{id:"theory-9-1-nohup",label:"9.1 nohup",depth:3}]},"m04/p9/s2":{markdown:`### 9.2 \`disown\`

In Bash:

\`\`\`bash
sleep 600 &
disown
\`\`\`

\`disown\` removes a job from the shell's job table, or changes how the shell handles it depending on options.

It is a shell job-control operation, not a service manager.
`,html:`<h3 id="theory-9-2-disown">9.2 <code>disown</code></h3><p>In Bash:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sleep 600 &amp;
disown
</code></pre></figure>
<p><code>disown</code> removes a job from the shell&#39;s job table, or changes how the shell handles it depending on options.</p>
<p>It is a shell job-control operation, not a service manager.</p>
`,headings:[{id:"theory-9-2-disown",label:"9.2 disown",depth:3}]},"m04/p9/s3":{markdown:`### 9.3 Which approach should you use?

| Approach          | Best for                                        |
| ----------------- | ----------------------------------------------- |
| \`command &\`       | Temporary background work                       |
| \`nohup\`           | Simple detached commands                        |
| \`tmux\` / \`screen\` | Interactive long-running sessions               |
| systemd           | Persistent host services                        |
| Kubernetes        | Containerized workloads requiring orchestration |

**Production recommendation:** Prefer systemd for host-level services and Kubernetes controllers for Kubernetes-managed applications.
`,html:`<h3 id="theory-9-3-which-approach-should-you-use">9.3 Which approach should you use?</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Approach</th>
<th>Best for</th>
</tr>
</thead>
<tbody><tr>
<td><code>command &amp;</code></td>
<td>Temporary background work</td>
</tr>
<tr>
<td><code>nohup</code></td>
<td>Simple detached commands</td>
</tr>
<tr>
<td><code>tmux</code> / <code>screen</code></td>
<td>Interactive long-running sessions</td>
</tr>
<tr>
<td>systemd</td>
<td>Persistent host services</td>
</tr>
<tr>
<td>Kubernetes</td>
<td>Containerized workloads requiring orchestration</td>
</tr>
</tbody></table>
</div>
<p><strong>Production recommendation:</strong> Prefer systemd for host-level services and Kubernetes controllers for Kubernetes-managed applications.</p>
`,headings:[{id:"theory-9-3-which-approach-should-you-use",label:"9.3 Which approach should you use?",depth:3}]},"m04/p10/s1":{markdown:`## 10. \`nice\` and \`renice\` — CPU scheduling priority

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
`,html:`<h3 id="theory-10-nice-and-renice-cpu-scheduling-priority">10. <code>nice</code> and <code>renice</code> — CPU scheduling priority</h3><p>Linux runs many processes concurrently, but CPU resources are limited.</p>
<p>The scheduler decides which runnable task receives CPU time.</p>
<p><code>nice</code> and <code>renice</code> influence the scheduling priority of ordinary processes.</p>
<h4 id="theory-10-1-what-is-a-nice-value">10.1 What is a nice value?</h4><p>For normal Linux scheduling policies, nice values typically range from:</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Nice value</th>
<th>Relative scheduling weight</th>
</tr>
</thead>
<tbody><tr>
<td><code>-20</code></td>
<td>Higher</td>
</tr>
<tr>
<td><code>0</code></td>
<td>Typical default</td>
</tr>
<tr>
<td><code>+19</code></td>
<td>Lower</td>
</tr>
</tbody></table>
</div>
<p>A lower nice value generally gives a CPU-bound task more CPU time relative to competing normal-priority tasks. It does not reserve CPU capacity.</p>
`,headings:[{id:"theory-10-nice-and-renice-cpu-scheduling-priority",label:"10. nice and renice — CPU scheduling priority",depth:2},{id:"theory-10-1-what-is-a-nice-value",label:"10.1 What is a nice value?",depth:3}]},"m04/p10/s2":{markdown:`### 10.2 Start a process with a nice value

Start a lower-priority workload:

\`\`\`bash
nice -n 10 python3 batch_job.py
\`\`\`

Start with a higher priority:

\`\`\`bash
sudo nice -n -5 python3 batch_job.py
\`\`\`

Raising priority normally requires appropriate privileges or resource limits.
`,html:`<h3 id="theory-10-2-start-a-process-with-a-nice-value">10.2 Start a process with a nice value</h3><p>Start a lower-priority workload:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>nice -n 10 python3 batch_job.py
</code></pre></figure>
<p>Start with a higher priority:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo nice -n -5 python3 batch_job.py
</code></pre></figure>
<p>Raising priority normally requires appropriate privileges or resource limits.</p>
`,headings:[{id:"theory-10-2-start-a-process-with-a-nice-value",label:"10.2 Start a process with a nice value",depth:3}]},"m04/p10/s3":{markdown:"### 10.3 Change the priority of a running process\n\n```text\nrenice -n 10 -p 1234\n```\n\nInspect:\n\n```text\nps -p 1234 -o pid,ni,pri,stat,cmd\n```\n\nHere:\n\n- `NI` is the nice value.\n- `PRI` is a displayed scheduling priority representation.\n",html:`<h3 id="theory-10-3-change-the-priority-of-a-running-process">10.3 Change the priority of a running process</h3><figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>renice -n 10 -p 1234
</code></pre></figure>
<p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps -p 1234 -o pid,ni,pri,stat,cmd
</code></pre></figure>
<p>Here:</p>
<ul>
<li><code>NI</code> is the nice value.</li>
<li><code>PRI</code> is a displayed scheduling priority representation.</li>
</ul>
`,headings:[{id:"theory-10-3-change-the-priority-of-a-running-process",label:"10.3 Change the priority of a running process",depth:3}]},"m04/p10/s4":{markdown:"### 10.4 Priority example\n\nA nice value of `0` is the typical default for many ordinary workloads.\n\n```bash\nnice -n 0 python3 batch_job.py\n```\n",html:`<h3 id="theory-10-4-priority-example">10.4 Priority example</h3><p>A nice value of <code>0</code> is the typical default for many ordinary workloads.</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>nice -n 0 python3 batch_job.py
</code></pre></figure>
`,headings:[{id:"theory-10-4-priority-example",label:"10.4 Priority example",depth:3}]},"m04/p10/s5":{markdown:`### 10.5 How nice works internally

Modern Linux kernels use fair scheduling mechanisms for ordinary tasks. Nice values influence scheduling weights and therefore the relative share of CPU time when tasks compete.

Important limitations:

- Nice values primarily affect CPU scheduling, not memory allocation.
- A high-priority process cannot exceed available CPU capacity.
- A low-priority process can still use an idle CPU fully.
- Real-time scheduling policies operate differently.
- Cgroup CPU controls can further constrain scheduling.
`,html:`<h3 id="theory-10-5-how-nice-works-internally">10.5 How nice works internally</h3><p>Modern Linux kernels use fair scheduling mechanisms for ordinary tasks. Nice values influence scheduling weights and therefore the relative share of CPU time when tasks compete.</p>
<p>Important limitations:</p>
<ul>
<li>Nice values primarily affect CPU scheduling, not memory allocation.</li>
<li>A high-priority process cannot exceed available CPU capacity.</li>
<li>A low-priority process can still use an idle CPU fully.</li>
<li>Real-time scheduling policies operate differently.</li>
<li>Cgroup CPU controls can further constrain scheduling.</li>
</ul>
`,headings:[{id:"theory-10-5-how-nice-works-internally",label:"10.5 How nice works internally",depth:3}]},"m04/p10/s6":{markdown:`### 10.6 Production example

Suppose an EC2 server runs a web application and a CPU-intensive report generator.

The web application should remain responsive while reports run.

You could start the report generator with:

\`\`\`bash
nice -n 15 python3 generate_reports.py
\`\`\`

But if report generation needs strict CPU isolation, systemd cgroup controls or separate worker infrastructure are usually more predictable.
`,html:`<h3 id="theory-10-6-production-example">10.6 Production example</h3><p>Suppose an EC2 server runs a web application and a CPU-intensive report generator.</p>
<p>The web application should remain responsive while reports run.</p>
<p>You could start the report generator with:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>nice -n 15 python3 generate_reports.py
</code></pre></figure>
<p>But if report generation needs strict CPU isolation, systemd cgroup controls or separate worker infrastructure are usually more predictable.</p>
`,headings:[{id:"theory-10-6-production-example",label:"10.6 Production example",depth:3}]},"m04/p11/s1":{markdown:`## 11. Process resources and \`/proc\`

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
`,html:`<h3 id="theory-11-process-resources-and-proc">11. Process resources and <code>/proc</code></h3><p>Linux exposes process and kernel information through the virtual <code>/proc</code> filesystem.</p>
<p>For a process with PID 1234:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/proc/1234/
</code></pre></figure>
<p>Important entries:</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Path</th>
<th>Purpose</th>
</tr>
</thead>
<tbody><tr>
<td><code>/proc/1234/status</code></td>
<td>Process state and memory statistics</td>
</tr>
<tr>
<td><code>/proc/1234/cmdline</code></td>
<td>Process command line</td>
</tr>
<tr>
<td><code>/proc/1234/environ</code></td>
<td>Initial environment information</td>
</tr>
<tr>
<td><code>/proc/1234/fd/</code></td>
<td>Open file descriptors</td>
</tr>
<tr>
<td><code>/proc/1234/maps</code></td>
<td>Virtual memory mappings</td>
</tr>
<tr>
<td><code>/proc/1234/limits</code></td>
<td>Resource limits</td>
</tr>
<tr>
<td><code>/proc/1234/io</code></td>
<td>Process I/O counters</td>
</tr>
<tr>
<td><code>/proc/1234/task/</code></td>
<td>Threads/tasks</td>
</tr>
</tbody></table>
</div>
<p>Inspect your shell:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cat /proc/$$/status
</code></pre></figure>
<p>Inspect its limits:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cat /proc/$$/limits
</code></pre></figure>
<p>Inspect open descriptors:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ls -l /proc/$$/fd/
</code></pre></figure>
<p>Some <code>/proc</code> data requires elevated privileges. Process command lines and environment data may also contain secrets, so avoid copying them into public logs.</p>
<h4 id="theory-11-1-file-descriptors">11.1 File descriptors</h4><p>A file descriptor is a per-process integer reference to an open file, socket, pipe, or other supported kernel object.</p>
<p>Standard descriptors:</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>FD</th>
<th>Name</th>
<th>Purpose</th>
</tr>
</thead>
<tbody><tr>
<td>0</td>
<td>stdin</td>
<td>Standard input</td>
</tr>
<tr>
<td>1</td>
<td>stdout</td>
<td>Standard output</td>
</tr>
<tr>
<td>2</td>
<td>stderr</td>
<td>Standard error</td>
</tr>
</tbody></table>
</div>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>python3 app.py &gt; app.log 2&gt;&amp;1
</code></pre></figure>
<p>This redirects stdout to <code>app.log</code> and stderr to the same destination.</p>
`,headings:[{id:"theory-11-process-resources-and-proc",label:"11. Process resources and /proc",depth:2},{id:"theory-11-1-file-descriptors",label:"11.1 File descriptors",depth:3}]},"m04/p11/s2":{markdown:`### 11.2 Process resource limits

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
`,html:`<h3 id="theory-11-2-process-resource-limits">11.2 Process resource limits</h3><p>Inspect current shell limits:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ulimit -a
</code></pre></figure>
<p>Open-file descriptor limit:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ulimit -n
</code></pre></figure>
<p>Inspect a running process:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>prlimit --pid 1234
</code></pre></figure>
<p>Applications can fail with errors such as:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Too many open files
</code></pre></figure>
<p>Possible causes include a low file descriptor limit or a descriptor leak.</p>
<p>For a systemd service, a limit can be configured with:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>ini</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[Service]
LimitNOFILE=65535
</code></pre></figure>
<p>Increasing a limit should follow investigation of actual usage and application behavior, not replace diagnosis.</p>
`,headings:[{id:"theory-11-2-process-resource-limits",label:"11.2 Process resource limits",depth:3}]},"m04/p12/s1":{markdown:`## 12. systemd — Linux service management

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
`,html:`<h3 id="theory-12-systemd-linux-service-management">12. systemd — Linux service management</h3><p>systemd is the system and service manager used by many modern Linux distributions, including Ubuntu and Amazon Linux 2023.</p>
<p>It is responsible for starting and supervising services, coordinating dependencies, tracking processes, managing resources, and integrating with logging.</p>
<h4 id="theory-12-1-systemd-architecture">12.1 systemd architecture</h4><figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl -&gt; systemd manager -&gt; unit configuration, dependencies, lifecycle and cgroups
</code></pre></figure>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Unit type</th>
<th>Example purpose</th>
</tr>
</thead>
<tbody><tr>
<td>service</td>
<td>Managed processes</td>
</tr>
<tr>
<td>socket</td>
<td>Activation</td>
</tr>
<tr>
<td>timer</td>
<td>Scheduling</td>
</tr>
</tbody></table>
</div>
<p>systemd also manages mount, target, path, slice, scope and other unit types.</p>
`,headings:[{id:"theory-12-systemd-linux-service-management",label:"12. systemd — Linux service management",depth:2},{id:"theory-12-1-systemd-architecture",label:"12.1 systemd architecture",depth:3}]},"m04/p12/s2":{markdown:"### 12.2 Essential systemctl commands\n\n| Command                                    | Purpose                                   |\n| ------------------------------------------ | ----------------------------------------- |\n| `systemctl status nginx`                   | Inspect service status                    |\n| `systemctl start nginx`                    | Start service                             |\n| `systemctl stop nginx`                     | Stop service                              |\n| `systemctl restart nginx`                  | Restart service                           |\n| `systemctl reload nginx`                   | Request configuration reload if supported |\n| `systemctl enable nginx`                   | Enable configured startup activation      |\n| `systemctl disable nginx`                  | Disable configured startup activation     |\n| `systemctl enable --now nginx`             | Enable and start                          |\n| `systemctl is-active nginx`                | Check active state                        |\n| `systemctl is-enabled nginx`               | Check enablement                          |\n| `systemctl list-units --type=service`      | List loaded service units                 |\n| `systemctl list-unit-files --type=service` | List installed service unit files         |\n| `systemctl daemon-reload`                  | Reload unit configuration                 |\n| `systemctl reset-failed nginx`             | Clear failed state/counters               |\n",html:`<h3 id="theory-12-2-essential-systemctl-commands">12.2 Essential systemctl commands</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Command</th>
<th>Purpose</th>
</tr>
</thead>
<tbody><tr>
<td><code>systemctl status nginx</code></td>
<td>Inspect service status</td>
</tr>
<tr>
<td><code>systemctl start nginx</code></td>
<td>Start service</td>
</tr>
<tr>
<td><code>systemctl stop nginx</code></td>
<td>Stop service</td>
</tr>
<tr>
<td><code>systemctl restart nginx</code></td>
<td>Restart service</td>
</tr>
<tr>
<td><code>systemctl reload nginx</code></td>
<td>Request configuration reload if supported</td>
</tr>
<tr>
<td><code>systemctl enable nginx</code></td>
<td>Enable configured startup activation</td>
</tr>
<tr>
<td><code>systemctl disable nginx</code></td>
<td>Disable configured startup activation</td>
</tr>
<tr>
<td><code>systemctl enable --now nginx</code></td>
<td>Enable and start</td>
</tr>
<tr>
<td><code>systemctl is-active nginx</code></td>
<td>Check active state</td>
</tr>
<tr>
<td><code>systemctl is-enabled nginx</code></td>
<td>Check enablement</td>
</tr>
<tr>
<td><code>systemctl list-units --type=service</code></td>
<td>List loaded service units</td>
</tr>
<tr>
<td><code>systemctl list-unit-files --type=service</code></td>
<td>List installed service unit files</td>
</tr>
<tr>
<td><code>systemctl daemon-reload</code></td>
<td>Reload unit configuration</td>
</tr>
<tr>
<td><code>systemctl reset-failed nginx</code></td>
<td>Clear failed state/counters</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-12-2-essential-systemctl-commands",label:"12.2 Essential systemctl commands",depth:3}]},"m04/p12/s3":{markdown:`### 12.3 \`start\` vs \`enable\`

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
`,html:`<h3 id="theory-12-3-start-vs-enable">12.3 <code>start</code> vs <code>enable</code></h3><p>These are different operations.</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo systemctl start nginx
</code></pre></figure>
<p>Starts Nginx now.</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo systemctl enable nginx
</code></pre></figure>
<p>Configures the service for activation through its installation relationships, typically during boot.</p>
<p>To do both:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo systemctl enable --now nginx
</code></pre></figure>
<p>Enabling does not necessarily mean a service is currently running.</p>
`,headings:[{id:"theory-12-3-start-vs-enable",label:"12.3 start vs enable",depth:3}]},"m04/p12/s4":{markdown:`### 12.4 \`restart\` vs \`reload\`

\`restart\` stops and starts a service.

\`reload\` asks a service to reload configuration through its supported mechanism.

A reload may avoid terminating the main process, but behavior depends on the application.

Not every service supports reload.

Inspect:

\`\`\`bash
systemctl show nginx -p CanReload
\`\`\`
`,html:`<h3 id="theory-12-4-restart-vs-reload">12.4 <code>restart</code> vs <code>reload</code></h3><p><code>restart</code> stops and starts a service.</p>
<p><code>reload</code> asks a service to reload configuration through its supported mechanism.</p>
<p>A reload may avoid terminating the main process, but behavior depends on the application.</p>
<p>Not every service supports reload.</p>
<p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl show nginx -p CanReload
</code></pre></figure>
`,headings:[{id:"theory-12-4-restart-vs-reload",label:"12.4 restart vs reload",depth:3}]},"m04/p12/s5":{markdown:`### 12.5 Understanding service status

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
`,html:`<h3 id="theory-12-5-understanding-service-status">12.5 Understanding service status</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl status nginx
</code></pre></figure>
<p>Illustrative output:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>● nginx.service - A high performance web server
     Loaded: loaded (...; enabled)
     Active: active (running)
   Main PID: 1820 (nginx)
      Tasks: 3
     Memory: 12.5M
</code></pre></figure>
<p>Important fields:</p>
<ul>
<li><code>Loaded</code>: Whether the unit configuration was loaded.</li>
<li><code>Active</code>: Current service state.</li>
<li><code>Main PID</code>: Main process tracked by systemd.</li>
<li><code>Tasks</code>: Tasks in the service cgroup.</li>
<li><code>Memory</code>: Resource usage reported for the service.</li>
</ul>
<p>A service reporting <code>active (running)</code> does <strong>not</strong> guarantee the application is healthy or reachable. Health checks must verify actual functionality.</p>
`,headings:[{id:"theory-12-5-understanding-service-status",label:"12.5 Understanding service status",depth:3}]},"m04/p13/s1":{markdown:`## 13. Creating a custom systemd service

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
`,html:`<h3 id="theory-13-creating-a-custom-systemd-service">13. Creating a custom systemd service</h3><p>Let&#39;s build a simple Python worker that runs continuously and can be supervised by systemd.</p>
<p>This is a practical DevOps lab.</p>
<h4 id="theory-step-1-create-a-service-account">Step 1 — Create a service account</h4><p>On a test VM:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo useradd --system --user-group \\
  --no-create-home \\
  --shell &quot;$(command -v nologin)&quot; \\
  myworker
</code></pre></figure>
<p>If the account already exists, verify it instead of recreating it.</p>
`,headings:[{id:"theory-13-creating-a-custom-systemd-service",label:"13. Creating a custom systemd service",depth:2},{id:"theory-step-1-create-a-service-account",label:"Step 1 — Create a service account",depth:3}]},"m04/p13/s2":{markdown:"### Step 2 — Create the application directory\n\n```bash\nsudo install -d -m 755 -o root -g root /opt/myworker\n```\n",html:`<h3 id="theory-step-2-create-the-application-directory">Step 2 — Create the application directory</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo install -d -m 755 -o root -g root /opt/myworker
</code></pre></figure>
`,headings:[{id:"theory-step-2-create-the-application-directory",label:"Step 2 — Create the application directory",depth:3}]},"m04/p13/s3":{markdown:`### Step 3 — Create the Python worker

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
`,html:`<h3 id="theory-step-3-create-the-python-worker">Step 3 — Create the Python worker</h3><p>Create <code>/opt/myworker/worker.py</code>:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>python</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>#!/usr/bin/env python3
import signal
import time

running = True

def shutdown(signum, frame):
    global running
    print(f&quot;Received signal {signum}&quot;, flush=True)
    running = False

signal.signal(signal.SIGTERM, shutdown)
signal.signal(signal.SIGINT, shutdown)

print(&quot;Worker started&quot;, flush=True)
while running:
    print(&quot;Worker heartbeat&quot;, flush=True)
    time.sleep(5)
print(&quot;Worker stopped gracefully&quot;, flush=True)
</code></pre></figure>
<p>Save the file and set ownership:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo chown root:root /opt/myworker/worker.py
sudo chmod 644 /opt/myworker/worker.py
</code></pre></figure>
`,headings:[{id:"theory-step-3-create-the-python-worker",label:"Step 3 — Create the Python worker",depth:3}]},"m04/p13/s4":{markdown:`### Step 4 — Create the systemd unit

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
`,html:`<h3 id="theory-step-4-create-the-systemd-unit">Step 4 — Create the systemd unit</h3><p>Create:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/etc/systemd/system/myworker.service
</code></pre></figure>
<p>Unit contents:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>ini</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[Unit]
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
</code></pre></figure>
<p>Verify the Python executable path:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>command -v python3
</code></pre></figure>
<p>Adjust <code>ExecStart</code> if necessary.</p>
`,headings:[{id:"theory-step-4-create-the-systemd-unit",label:"Step 4 — Create the systemd unit",depth:3}]},"m04/p13/s5":{markdown:"### Step 5 — Load and start\n\n```bash\nsudo systemctl daemon-reload\nsudo systemctl enable --now myworker\n```\n\nVerify:\n\n```bash\nsystemctl status myworker\n```\n\nInspect logs:\n\n```bash\njournalctl -u myworker -n 30 --no-pager\n```\n\nFollow logs:\n\n```bash\njournalctl -u myworker -f\n```\n",html:`<h3 id="theory-step-5-load-and-start">Step 5 — Load and start</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo systemctl daemon-reload
sudo systemctl enable --now myworker
</code></pre></figure>
<p>Verify:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl status myworker
</code></pre></figure>
<p>Inspect logs:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>journalctl -u myworker -n 30 --no-pager
</code></pre></figure>
<p>Follow logs:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>journalctl -u myworker -f
</code></pre></figure>
`,headings:[{id:"theory-step-5-load-and-start",label:"Step 5 — Load and start",depth:3}]},"m04/p13/s6":{markdown:"### Step 6 — Verify the runtime identity\n\n```bash\nsystemctl show myworker -p MainPID\n```\n\nThen:\n\n```bash\nps -eo pid,user,group,cmd | grep '[w]orker.py'\n```\n\nThe worker should run under the `myworker` identity.\n",html:`<h3 id="theory-step-6-verify-the-runtime-identity">Step 6 — Verify the runtime identity</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl show myworker -p MainPID
</code></pre></figure>
<p>Then:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps -eo pid,user,group,cmd | grep &#39;[w]orker.py&#39;
</code></pre></figure>
<p>The worker should run under the <code>myworker</code> identity.</p>
`,headings:[{id:"theory-step-6-verify-the-runtime-identity",label:"Step 6 — Verify the runtime identity",depth:3}]},"m04/p13/s7":{markdown:`### Step 7 — Test graceful shutdown

\`\`\`bash
sudo systemctl stop myworker
\`\`\`

Inspect:

\`\`\`bash
journalctl -u myworker -n 20 --no-pager
\`\`\`

You should see the shutdown signal and graceful exit messages.
`,html:`<h3 id="theory-step-7-test-graceful-shutdown">Step 7 — Test graceful shutdown</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo systemctl stop myworker
</code></pre></figure>
<p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>journalctl -u myworker -n 20 --no-pager
</code></pre></figure>
<p>You should see the shutdown signal and graceful exit messages.</p>
`,headings:[{id:"theory-step-7-test-graceful-shutdown",label:"Step 7 — Test graceful shutdown",depth:3}]},"m04/p13/s8":{markdown:"### Step 8 — Test automatic recovery\n\nStart the service:\n\n```bash\nsudo systemctl start myworker\n```\n\nFind its PID:\n\n```bash\nsystemctl show myworker -p MainPID --value\n```\n\nFor a disposable test service only, send `SIGKILL` to its main process:\n\n```bash\nsudo systemctl kill --kill-whom=main --signal=SIGKILL myworker\n```\n\nBecause the service uses `Restart=on-failure`, systemd should attempt to restart it, subject to start-rate limits and service configuration.\n\nVerify:\n\n```bash\nsystemctl status myworker\njournalctl -u myworker -n 30 --no-pager\n```\n",html:`<h3 id="theory-step-8-test-automatic-recovery">Step 8 — Test automatic recovery</h3><p>Start the service:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo systemctl start myworker
</code></pre></figure>
<p>Find its PID:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl show myworker -p MainPID --value
</code></pre></figure>
<p>For a disposable test service only, send <code>SIGKILL</code> to its main process:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo systemctl kill --kill-whom=main --signal=SIGKILL myworker
</code></pre></figure>
<p>Because the service uses <code>Restart=on-failure</code>, systemd should attempt to restart it, subject to start-rate limits and service configuration.</p>
<p>Verify:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl status myworker
journalctl -u myworker -n 30 --no-pager
</code></pre></figure>
`,headings:[{id:"theory-step-8-test-automatic-recovery",label:"Step 8 — Test automatic recovery",depth:3}]},"m04/p13/s9":{markdown:`### Step 9 — Cleanup

When finished:

\`\`\`bash
sudo systemctl disable --now myworker
sudo rm -f /etc/systemd/system/myworker.service
sudo systemctl daemon-reload
sudo systemctl reset-failed myworker
\`\`\`

Remove \`/opt/myworker\` and the dedicated account only after confirming they belong exclusively to this lab.
`,html:`<h3 id="theory-step-9-cleanup">Step 9 — Cleanup</h3><p>When finished:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo systemctl disable --now myworker
sudo rm -f /etc/systemd/system/myworker.service
sudo systemctl daemon-reload
sudo systemctl reset-failed myworker
</code></pre></figure>
<p>Remove <code>/opt/myworker</code> and the dedicated account only after confirming they belong exclusively to this lab.</p>
`,headings:[{id:"theory-step-9-cleanup",label:"Step 9 — Cleanup",depth:3}]},"m04/p14/s1":{markdown:`## 14. systemd resource management and production hardening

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
`,html:`<h3 id="theory-14-systemd-resource-management-and-production-hardening">14. systemd resource management and production hardening</h3><p>systemd uses Linux cgroups to track and control service resource consumption.</p>
<p>A service can be limited in CPU, memory, process count, and other resources.</p>
<h4 id="theory-14-1-example-resource-controls">14.1 Example resource controls</h4><figure class="theory-code"><div class="theory-code__bar"><span>ini</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[Service]
CPUQuota=50%
MemoryMax=512M
TasksMax=100
LimitNOFILE=65535
</code></pre></figure>
<p>Interpretation:</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Directive</th>
<th>Purpose</th>
</tr>
</thead>
<tbody><tr>
<td><code>CPUQuota=50%</code></td>
<td>Limit CPU usage to half of one CPU&#39;s capacity on average</td>
</tr>
<tr>
<td><code>MemoryMax=512M</code></td>
<td>Set cgroup memory ceiling</td>
</tr>
<tr>
<td><code>TasksMax=100</code></td>
<td>Limit number of tasks</td>
</tr>
<tr>
<td><code>LimitNOFILE=65535</code></td>
<td>Set open file descriptor limit</td>
</tr>
</tbody></table>
</div>
<p><code>CPUQuota=200%</code> would correspond to two CPU cores&#39; worth of CPU time, subject to actual CPU availability and other controls.</p>
<p><code>MemoryMax</code> can trigger cgroup OOM behavior when exceeded; it is not simply a performance preference.</p>
`,headings:[{id:"theory-14-systemd-resource-management-and-production-hardening",label:"14. systemd resource management and production hardening",depth:2},{id:"theory-14-1-example-resource-controls",label:"14.1 Example resource controls",depth:3}]},"m04/p14/s2":{markdown:`### 14.2 Inspect cgroups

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
`,html:`<h3 id="theory-14-2-inspect-cgroups">14.2 Inspect cgroups</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemd-cgls
</code></pre></figure>
<p>Live resource usage:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemd-cgtop
</code></pre></figure>
<p>Inspect service configuration:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl show myworker \\
  -p CPUQuotaPerSecUSec \\
  -p MemoryMax \\
  -p TasksMax
</code></pre></figure>
`,headings:[{id:"theory-14-2-inspect-cgroups",label:"14.2 Inspect cgroups",depth:3}]},"m04/p14/s3":{markdown:`### 14.3 Edit a service safely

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
`,html:`<h3 id="theory-14-3-edit-a-service-safely">14.3 Edit a service safely</h3><p>Instead of editing a package-managed service unit directly:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo systemctl edit nginx
</code></pre></figure>
<p>This creates a drop-in override.</p>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>ini</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[Service]
LimitNOFILE=65535
</code></pre></figure>
<p>Then:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo systemctl daemon-reload
sudo systemctl restart nginx
</code></pre></figure>
<p>Restarting a production service can interrupt traffic. Coordinate changes with deployment procedures and availability requirements.</p>
`,headings:[{id:"theory-14-3-edit-a-service-safely",label:"14.3 Edit a service safely",depth:3}]},"m04/p15/s1":{markdown:`## 15. Production process troubleshooting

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
`,html:`<h3 id="theory-15-production-process-troubleshooting">15. Production process troubleshooting</h3><p>A DevOps engineer must diagnose the cause of a process failure before choosing a fix.</p>
<p>Use this general investigation sequence:</p>
<ol>
<li><strong>Identify the symptom:</strong> High CPU, memory exhaustion, unavailable service, or unexpected exit.</li>
<li><strong>Inspect process state:</strong> Check PID, PPID, status, CPU, memory, and uptime.</li>
<li><strong>Check service and kernel logs:</strong> Look for crashes, OOM events, permission errors, and dependency failures.</li>
<li><strong>Identify the root cause:</strong> Distinguish resource exhaustion from application bugs and external dependencies.</li>
<li><strong>Apply a controlled fix:</strong> Restart, reconfigure, roll back, scale, or repair the underlying dependency.</li>
<li><strong>Verify and prevent recurrence:</strong> Validate application health, record evidence, and improve monitoring.</li>
</ol>
<h4 id="theory-scenario-1-application-consumes-100-cpu">Scenario 1 — Application consumes 100% CPU</h4><p><strong>Symptom:</strong> A Python application becomes slow, and CPU usage reaches 100%.</p>
<p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>top
</code></pre></figure>
<p>Find the process:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps -eo pid,ppid,%cpu,%mem,stat,cmd --sort=-%cpu | head
</code></pre></figure>
<p>Inspect its threads:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>top -H -p 1234
</code></pre></figure>
<p>Potential causes include an infinite loop, CPU-heavy computation, excessive retries, or inefficient algorithms.</p>
<p>For Python, use an appropriate profiler such as <code>py-spy</code> where permitted. Avoid assuming that high CPU alone proves an infinite loop.</p>
<p><strong>Production resolution:</strong> Profile the workload, identify the expensive operation, and optimize or isolate it. Add CPU monitoring and alerting.</p>
`,headings:[{id:"theory-15-production-process-troubleshooting",label:"15. Production process troubleshooting",depth:2},{id:"theory-scenario-1-application-consumes-100-cpu",label:"Scenario 1 — Application consumes 100% CPU",depth:3}]},"m04/p15/s2":{markdown:`### Scenario 2 — Process is killed by the OOM killer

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
`,html:`<h3 id="theory-scenario-2-process-is-killed-by-the-oom-killer">Scenario 2 — Process is killed by the OOM killer</h3><p><strong>Symptom:</strong> An application exits unexpectedly, sometimes with exit status 137.</p>
<p>Inspect kernel logs:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo journalctl -k --since &quot;1 hour ago&quot; | grep -Ei &#39;out of memory|oom|killed process&#39;
</code></pre></figure>
<p>Check memory:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>free -h
</code></pre></figure>
<p>Inspect service limits:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl show myapp -p MemoryMax
</code></pre></figure>
<p>Exit status 137 often indicates termination by <code>SIGKILL</code>, but does not by itself prove an OOM event.</p>
<p>Possible causes include a memory leak, insufficient RAM, a cgroup memory limit, or a workload spike.</p>
<p><strong>Production resolution:</strong> Confirm the OOM evidence, profile memory, adjust capacity or limits when justified, and fix memory leaks.</p>
`,headings:[{id:"theory-scenario-2-process-is-killed-by-the-oom-killer",label:"Scenario 2 — Process is killed by the OOM killer",depth:3}]},"m04/p15/s3":{markdown:`### Scenario 3 — systemd service repeatedly restarts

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
`,html:`<h3 id="theory-scenario-3-systemd-service-repeatedly-restarts">Scenario 3 — systemd service repeatedly restarts</h3><p><strong>Symptom:</strong></p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Active: activating (auto-restart)
</code></pre></figure>
<p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl status myapp
journalctl -u myapp -n 100 --no-pager
systemctl show myapp -p ExecMainCode -p ExecMainStatus -p NRestarts
</code></pre></figure>
<p>Common causes include:</p>
<ul>
<li>Invalid configuration.</li>
<li>Missing environment variables.</li>
<li>Incorrect <code>ExecStart</code>.</li>
<li>Permission errors.</li>
<li>Missing dependencies.</li>
<li>Application crashes.</li>
</ul>
<p>Avoid repeatedly restarting the service without investigating the failure.</p>
`,headings:[{id:"theory-scenario-3-systemd-service-repeatedly-restarts",label:"Scenario 3 — systemd service repeatedly restarts",depth:3}]},"m04/p15/s4":{markdown:`### Scenario 4 — Service is running but inaccessible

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
`,html:`<h3 id="theory-scenario-4-service-is-running-but-inaccessible">Scenario 4 — Service is running but inaccessible</h3><p><strong>Symptom:</strong> systemd reports <code>active (running)</code>, but the application is unreachable.</p>
<p>Check the listening socket:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo ss -lntp
</code></pre></figure>
<p>Test locally:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>curl -v http://127.0.0.1:8000/
</code></pre></figure>
<p>Inspect logs:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>journalctl -u myapp -n 50 --no-pager
</code></pre></figure>
<p>For EC2, also investigate security groups, network ACLs, host firewall rules, routing, and whether the application is bound to <code>127.0.0.1</code> or an externally reachable address.</p>
<p>A healthy process does not guarantee a healthy network service.</p>
`,headings:[{id:"theory-scenario-4-service-is-running-but-inaccessible",label:"Scenario 4 — Service is running but inaccessible",depth:3}]},"m04/p15/s5":{markdown:`### Scenario 5 — Process remains in \`D\` state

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
`,html:`<h3 id="theory-scenario-5-process-remains-in-d-state">Scenario 5 — Process remains in <code>D</code> state</h3><p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps -eo pid,ppid,stat,wchan:32,cmd | awk &#39;$3 ~ /^D/&#39;
</code></pre></figure>
<p>Then investigate:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>iostat -xz 1
</code></pre></figure>
<p>If <code>iostat</code> is installed, this can help identify storage latency or saturation.</p>
<p>Other causes may include unavailable NFS storage, block-device problems, or kernel-level waits.</p>
<p>Repeatedly sending <code>kill -9</code> is unlikely to resolve a process blocked in an uninterruptible kernel wait.</p>
`,headings:[{id:"theory-scenario-5-process-remains-in-d-state",label:"Scenario 5 — Process remains in D state",depth:3}]},"m04/p15/s6":{markdown:`### Scenario 6 — Zombie processes accumulate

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
`,html:`<h3 id="theory-scenario-6-zombie-processes-accumulate">Scenario 6 — Zombie processes accumulate</h3><p>Find zombies:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps -eo pid,ppid,stat,cmd | awk &#39;$3 ~ /^Z/&#39;
</code></pre></figure>
<p>Inspect the parent:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps -p PARENT_PID -o pid,ppid,stat,cmd
</code></pre></figure>
<p>The likely problem is a parent process failing to reap exited children.</p>
<p>Investigate application child-process handling, supervisor behavior, and relevant logs.</p>
`,headings:[{id:"theory-scenario-6-zombie-processes-accumulate",label:"Scenario 6 — Zombie processes accumulate",depth:3}]},"m04/p16/s1":{markdown:`## 16. Hands-on labs

These exercises are designed for an isolated Ubuntu or Amazon Linux VM. Avoid testing termination signals against important production processes.

**Process management lab tracker**

Seven practical labs, with five tasks in each.

### Lab 1 · Process inspection

- Inspect processes using ps aux and ps -ef

- Identify PID 1 and inspect its command

- View the process hierarchy with pstree

- Find processes using pgrep

- Sort processes by CPU and memory usage
`,html:`<h3 id="theory-16-hands-on-labs">16. Hands-on labs</h3><p>These exercises are designed for an isolated Ubuntu or Amazon Linux VM. Avoid testing termination signals against important production processes.</p>
<p><strong>Process management lab tracker</strong></p>
<p>Seven practical labs, with five tasks in each.</p>
<h4 id="theory-lab-1-process-inspection">Lab 1 · Process inspection</h4><ul>
<li><p>Inspect processes using ps aux and ps -ef</p>
</li>
<li><p>Identify PID 1 and inspect its command</p>
</li>
<li><p>View the process hierarchy with pstree</p>
</li>
<li><p>Find processes using pgrep</p>
</li>
<li><p>Sort processes by CPU and memory usage</p>
</li>
</ul>
`,headings:[{id:"theory-16-hands-on-labs",label:"16. Hands-on labs",depth:2},{id:"theory-lab-1-process-inspection",label:"Lab 1 · Process inspection",depth:3}]},"m04/p16/s2":{markdown:`### Lab 2 · Real-time monitoring

- Open top and inspect CPU metrics

- Sort by CPU and memory

- Inspect individual CPU statistics

- Install and explore htop

- Compare ps, top and htop
`,html:`<h3 id="theory-lab-2-real-time-monitoring">Lab 2 · Real-time monitoring</h3><ul>
<li><p>Open top and inspect CPU metrics</p>
</li>
<li><p>Sort by CPU and memory</p>
</li>
<li><p>Inspect individual CPU statistics</p>
</li>
<li><p>Install and explore htop</p>
</li>
<li><p>Compare ps, top and htop</p>
</li>
</ul>
`,headings:[{id:"theory-lab-2-real-time-monitoring",label:"Lab 2 · Real-time monitoring",depth:3}]},"m04/p16/s3":{markdown:`### Lab 3 · Signals and termination

- Start a disposable sleep process

- Find its PID

- Send SIGSTOP and verify its state

- Send SIGCONT and verify it resumes

- Send SIGTERM and verify termination
`,html:`<h3 id="theory-lab-3-signals-and-termination">Lab 3 · Signals and termination</h3><ul>
<li><p>Start a disposable sleep process</p>
</li>
<li><p>Find its PID</p>
</li>
<li><p>Send SIGSTOP and verify its state</p>
</li>
<li><p>Send SIGCONT and verify it resumes</p>
</li>
<li><p>Send SIGTERM and verify termination</p>
</li>
</ul>
`,headings:[{id:"theory-lab-3-signals-and-termination",label:"Lab 3 · Signals and termination",depth:3}]},"m04/p16/s4":{markdown:`### Lab 4 · Shell job control

- Run a command in the background

- Inspect it using jobs -l

- Suspend a foreground job using Ctrl+Z

- Resume it using bg

- Bring it to the foreground using fg
`,html:`<h3 id="theory-lab-4-shell-job-control">Lab 4 · Shell job control</h3><ul>
<li><p>Run a command in the background</p>
</li>
<li><p>Inspect it using jobs -l</p>
</li>
<li><p>Suspend a foreground job using Ctrl+Z</p>
</li>
<li><p>Resume it using bg</p>
</li>
<li><p>Bring it to the foreground using fg</p>
</li>
</ul>
`,headings:[{id:"theory-lab-4-shell-job-control",label:"Lab 4 · Shell job control",depth:3}]},"m04/p16/s5":{markdown:`### Lab 5 · nice and renice

- Start a CPU-bound test process

- Inspect its nice value

- Run a test process with nice 10

- Change priority using renice

- Explain scheduling weight versus CPU limits
`,html:`<h3 id="theory-lab-5-nice-and-renice">Lab 5 · nice and renice</h3><ul>
<li><p>Start a CPU-bound test process</p>
</li>
<li><p>Inspect its nice value</p>
</li>
<li><p>Run a test process with nice 10</p>
</li>
<li><p>Change priority using renice</p>
</li>
<li><p>Explain scheduling weight versus CPU limits</p>
</li>
</ul>
`,headings:[{id:"theory-lab-5-nice-and-renice",label:"Lab 5 · nice and renice",depth:3}]},"m04/p16/s6":{markdown:`### Lab 6 · systemd services

- Create the Python worker and service account

- Create a systemd unit file

- Start and enable the service

- Inspect status and journal logs

- Test graceful shutdown and automatic restart
`,html:`<h3 id="theory-lab-6-systemd-services">Lab 6 · systemd services</h3><ul>
<li><p>Create the Python worker and service account</p>
</li>
<li><p>Create a systemd unit file</p>
</li>
<li><p>Start and enable the service</p>
</li>
<li><p>Inspect status and journal logs</p>
</li>
<li><p>Test graceful shutdown and automatic restart</p>
</li>
</ul>
`,headings:[{id:"theory-lab-6-systemd-services",label:"Lab 6 · systemd services",depth:3}]},"m04/p16/s7":{markdown:`### Lab 7 · Production incidents

- Simulate a failed systemd service

- Diagnose the failure from logs

- Investigate a CPU-heavy process

- Inspect memory and process resource limits

- Write a root cause analysis and prevention plan

 
`,html:`<h3 id="theory-lab-7-production-incidents">Lab 7 · Production incidents</h3><ul>
<li><p>Simulate a failed systemd service</p>
</li>
<li><p>Diagnose the failure from logs</p>
</li>
<li><p>Investigate a CPU-heavy process</p>
</li>
<li><p>Inspect memory and process resource limits</p>
</li>
<li><p>Write a root cause analysis and prevention plan</p>
</li>
</ul>
`,headings:[{id:"theory-lab-7-production-incidents",label:"Lab 7 · Production incidents",depth:3}]},"m04/p17/s1":{markdown:`## 17. Linux process management interview questions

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
`,html:`<h3 id="theory-17-linux-process-management-interview-questions">17. Linux process management interview questions</h3><p>Try answering each question before checking the relevant section.</p>
<ul>
<li><p>What is the difference between a process and a thread?</p>
</li>
<li><p>What is PID 1?</p>
</li>
<li><p>What is the difference between ps and top?</p>
</li>
<li><p>What is the difference between SIGTERM and SIGKILL?</p>
</li>
<li><p>What is a zombie process?</p>
</li>
<li><p>Why can kill -9 fail to remove a process immediately?</p>
</li>
<li><p>What is the difference between bg, fg and nohup?</p>
</li>
<li><p>What does a nice value of 19 mean?</p>
</li>
<li><p>What is the difference between systemctl start and enable?</p>
</li>
<li><p>What does Restart=on-failure do?</p>
</li>
<li><p>What is the relationship between systemd and cgroups?</p>
</li>
<li><p>Why can a service be active but unavailable?</p>
</li>
<li><p>What causes exit status 137?</p>
</li>
<li><p>How would you diagnose high CPU on EC2?</p>
</li>
</ul>
`,headings:[{id:"theory-17-linux-process-management-interview-questions",label:"17. Linux process management interview questions",depth:2}]},"m04/p18/s1":{markdown:"## 18. Essential command reference\n\n| Command         | Purpose                                   |\n| --------------- | ----------------------------------------- |\n| `ps`            | Process snapshot                          |\n| `top`           | Real-time process monitoring              |\n| `htop`          | Interactive process monitor               |\n| `pstree`        | Process hierarchy                         |\n| `pgrep`         | Find matching PIDs                        |\n| `pkill`         | Signal matching processes                 |\n| `kill`          | Send signal to PID                        |\n| `killall`       | Signal processes by name                  |\n| `jobs`          | List current shell jobs                   |\n| `bg`            | Resume job in background                  |\n| `fg`            | Bring job to foreground                   |\n| `nohup`         | Ignore hangup signal                      |\n| `disown`        | Remove or mark shell job                  |\n| `nice`          | Start with scheduling adjustment          |\n| `renice`        | Change scheduling priority                |\n| `pidof`         | Find PID by executable name               |\n| `lsof`          | Inspect open files and sockets            |\n| `strace`        | Trace system calls                        |\n| `free`          | Memory summary                            |\n| `vmstat`        | Virtual memory and system activity        |\n| `prlimit`       | Inspect or change process resource limits |\n| `systemctl`     | Manage systemd units                      |\n| `journalctl`    | Inspect system journal                    |\n| `systemd-cgls`  | Display cgroup hierarchy                  |\n| `systemd-cgtop` | Monitor cgroup resources                  |\n",html:`<h3 id="theory-18-essential-command-reference">18. Essential command reference</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Command</th>
<th>Purpose</th>
</tr>
</thead>
<tbody><tr>
<td><code>ps</code></td>
<td>Process snapshot</td>
</tr>
<tr>
<td><code>top</code></td>
<td>Real-time process monitoring</td>
</tr>
<tr>
<td><code>htop</code></td>
<td>Interactive process monitor</td>
</tr>
<tr>
<td><code>pstree</code></td>
<td>Process hierarchy</td>
</tr>
<tr>
<td><code>pgrep</code></td>
<td>Find matching PIDs</td>
</tr>
<tr>
<td><code>pkill</code></td>
<td>Signal matching processes</td>
</tr>
<tr>
<td><code>kill</code></td>
<td>Send signal to PID</td>
</tr>
<tr>
<td><code>killall</code></td>
<td>Signal processes by name</td>
</tr>
<tr>
<td><code>jobs</code></td>
<td>List current shell jobs</td>
</tr>
<tr>
<td><code>bg</code></td>
<td>Resume job in background</td>
</tr>
<tr>
<td><code>fg</code></td>
<td>Bring job to foreground</td>
</tr>
<tr>
<td><code>nohup</code></td>
<td>Ignore hangup signal</td>
</tr>
<tr>
<td><code>disown</code></td>
<td>Remove or mark shell job</td>
</tr>
<tr>
<td><code>nice</code></td>
<td>Start with scheduling adjustment</td>
</tr>
<tr>
<td><code>renice</code></td>
<td>Change scheduling priority</td>
</tr>
<tr>
<td><code>pidof</code></td>
<td>Find PID by executable name</td>
</tr>
<tr>
<td><code>lsof</code></td>
<td>Inspect open files and sockets</td>
</tr>
<tr>
<td><code>strace</code></td>
<td>Trace system calls</td>
</tr>
<tr>
<td><code>free</code></td>
<td>Memory summary</td>
</tr>
<tr>
<td><code>vmstat</code></td>
<td>Virtual memory and system activity</td>
</tr>
<tr>
<td><code>prlimit</code></td>
<td>Inspect or change process resource limits</td>
</tr>
<tr>
<td><code>systemctl</code></td>
<td>Manage systemd units</td>
</tr>
<tr>
<td><code>journalctl</code></td>
<td>Inspect system journal</td>
</tr>
<tr>
<td><code>systemd-cgls</code></td>
<td>Display cgroup hierarchy</td>
</tr>
<tr>
<td><code>systemd-cgtop</code></td>
<td>Monitor cgroup resources</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-18-essential-command-reference",label:"18. Essential command reference",depth:2}]},"m04/p19/s1":{markdown:`## 19. Production readiness checklist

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
`,html:`<h3 id="theory-19-production-readiness-checklist">19. Production readiness checklist</h3><p>You should be able to:</p>
<ul>
<li>Explain how Linux creates and schedules processes.</li>
<li>Identify PIDs, PPIDs, process states, and parent-child relationships.</li>
<li>Monitor CPU and memory using <code>ps</code>, <code>top</code>, and <code>htop</code>.</li>
<li>Safely send signals and understand graceful shutdown.</li>
<li>Manage interactive foreground and background jobs.</li>
<li>Explain nice values and scheduling limitations.</li>
<li>Inspect process resources and <code>/proc</code>.</li>
<li>Create, start, stop, restart, and enable systemd services.</li>
<li>Configure automatic restart and resource limits.</li>
<li>Investigate crashes, OOM events, zombie processes, and unresponsive services.</li>
<li>Explain how Linux process management connects to Docker and Kubernetes.</li>
</ul>
`,headings:[{id:"theory-19-production-readiness-checklist",label:"19. Production readiness checklist",depth:2}]},"m04/p20/s1":{markdown:`## 20. Final capstone — Production-style application supervision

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
`,html:`<h3 id="theory-20-final-capstone-production-style-application-supervision">20. Final capstone — Production-style application supervision</h3><p>Build a Linux EC2 application deployment that demonstrates the complete module.</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Capstone component</th>
<th>Demonstrate</th>
</tr>
</thead>
<tbody><tr>
<td>AWS EC2 Linux server</td>
<td>Ubuntu or Amazon Linux 2023</td>
</tr>
<tr>
<td>systemd service manager</td>
<td>Startup, supervision, restart policies and cgroups</td>
</tr>
<tr>
<td>Python application</td>
<td>Non-root identity, graceful shutdown and health endpoint</td>
</tr>
<tr>
<td>Logs</td>
<td>journalctl</td>
</tr>
<tr>
<td>Metrics</td>
<td>CPU, RAM and restarts</td>
</tr>
</tbody></table>
</div>
<p>For a successful project, demonstrate automatic startup after reboot, graceful termination, recovery from an application crash, controlled resource usage, and a health check that verifies actual application behavior.</p>
<p><strong>Key engineering principle:</strong> A process existing is not the same as an application being healthy. Production reliability requires supervision, health verification, observability, resource management, and recovery procedures.</p>
<p><strong>Next module: Linux Package Management</strong> — <code>apt</code>, <code>dpkg</code>, <code>yum</code>, <code>dnf</code>, <code>rpm</code>, repositories, dependency resolution, package verification, version pinning, updates, and production patch management.</p>
`,headings:[{id:"theory-20-final-capstone-production-style-application-supervision",label:"20. Final capstone — Production-style application supervision",depth:2}]}},n=[{id:"l_4_guide",routes:["m04/overview/s1","m04/p1/s1","m04/p1/s2","m04/p2/s1","m04/p2/s2","m04/p3/s1","m04/p3/s2","m04/p3/s3","m04/p4/s1","m04/p4/s2","m04/p4/s3","m04/p4/s4","m04/p5/s1","m04/p5/s2","m04/p6/s1","m04/p7/s1","m04/p7/s2","m04/p7/s3","m04/p7/s4","m04/p7/s5","m04/p7/s6","m04/p8/s1","m04/p8/s2","m04/p8/s3","m04/p8/s4","m04/p9/s1","m04/p9/s2","m04/p9/s3","m04/p10/s1","m04/p10/s2","m04/p10/s3","m04/p10/s4","m04/p10/s5","m04/p10/s6","m04/p11/s1","m04/p11/s2","m04/p12/s1","m04/p12/s2","m04/p12/s3","m04/p12/s4","m04/p12/s5","m04/p13/s1","m04/p13/s2","m04/p13/s3","m04/p13/s4","m04/p13/s5","m04/p13/s6","m04/p13/s7","m04/p13/s8","m04/p13/s9","m04/p14/s1","m04/p14/s2","m04/p14/s3","m04/p15/s1","m04/p15/s2","m04/p15/s3","m04/p15/s4","m04/p15/s5","m04/p15/s6","m04/p16/s1","m04/p16/s2","m04/p16/s3","m04/p16/s4","m04/p16/s5","m04/p16/s6","m04/p16/s7","m04/p17/s1","m04/p18/s1","m04/p19/s1","m04/p20/s1"],characters:41336}],t={pages:e,sources:n};export{t as default,e as pages,n as sources};

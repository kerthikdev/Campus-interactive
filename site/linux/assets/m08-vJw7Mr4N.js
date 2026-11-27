const e={"m08/overview/s1":{markdown:`# Linux Administration Masterclass — Module 8: Service Management

Beginner → Intermediate → Advanced → Production DevOps / Cloud / SRE

**Service management** is the process of starting, stopping, supervising, configuring, monitoring, and recovering long-running applications and background processes on Linux.

Modern Ubuntu, Debian, RHEL, Rocky Linux, and Amazon Linux 2023 systems commonly use **systemd** as their service manager.

By the end of this module, you should be able to manage production services, configure automatic startup, create custom systemd units, investigate failures using \`journalctl\`, and design reliable service recovery.

## Module roadmap

1. Linux services and daemons
2. systemd architecture and PID 1
3. \`systemctl\` commands
4. Service states and unit files
5. Starting services at boot
6. Service dependencies and ordering
7. Service logs with \`journalctl\`
8. Creating a custom Python service
9. Restart policies and graceful shutdown
10. Service security and resource limits
11. Production troubleshooting
12. Hands-on labs and interview questions
`,html:`<h3 id="theory-linux-administration-masterclass-module-8-service-management">Linux Administration Masterclass — Module 8: Service Management</h3><p>Beginner → Intermediate → Advanced → Production DevOps / Cloud / SRE</p>
<p><strong>Service management</strong> is the process of starting, stopping, supervising, configuring, monitoring, and recovering long-running applications and background processes on Linux.</p>
<p>Modern Ubuntu, Debian, RHEL, Rocky Linux, and Amazon Linux 2023 systems commonly use <strong>systemd</strong> as their service manager.</p>
<p>By the end of this module, you should be able to manage production services, configure automatic startup, create custom systemd units, investigate failures using <code>journalctl</code>, and design reliable service recovery.</p>
<h4 id="theory-module-roadmap">Module roadmap</h4><ol>
<li>Linux services and daemons</li>
<li>systemd architecture and PID 1</li>
<li><code>systemctl</code> commands</li>
<li>Service states and unit files</li>
<li>Starting services at boot</li>
<li>Service dependencies and ordering</li>
<li>Service logs with <code>journalctl</code></li>
<li>Creating a custom Python service</li>
<li>Restart policies and graceful shutdown</li>
<li>Service security and resource limits</li>
<li>Production troubleshooting</li>
<li>Hands-on labs and interview questions</li>
</ol>
`,headings:[{id:"theory-linux-administration-masterclass-module-8-service-management",label:"Linux Administration Masterclass — Module 8: Service Management",depth:1},{id:"theory-module-roadmap",label:"Module roadmap",depth:2}]},"m08/p1/s1":{markdown:`## 1. What is a Linux service?

A Linux service is a program or workload managed to perform a particular function, often over an extended period.

Examples include:

| Service           | Purpose                      | Typical unit                      |
| ----------------- | ---------------------------- | --------------------------------- |
| SSH               | Remote server administration | \`ssh.service\` or \`sshd.service\`   |
| Nginx             | Web server / reverse proxy   | \`nginx.service\`                   |
| Docker            | Container runtime daemon     | \`docker.service\`                  |
| PostgreSQL        | Database server              | \`postgresql.service\`              |
| Cron              | Scheduled task execution     | \`cron.service\` or \`crond.service\` |
| Custom Python API | Application backend          | \`myapp.service\`                   |

A service may run continuously, start on demand, or execute briefly and exit. Not every systemd service is a permanent background process.

### What is a daemon?

A **daemon** is a background process that provides a system or application function, often without an interactive terminal.

Examples:

- \`sshd\` — SSH daemon
- \`dockerd\` — Docker daemon
- \`crond\` — Cron daemon
- \`systemd-journald\` — Journal logging daemon

**Process vs daemon vs service:**

| Term    | Meaning                                                              |
| ------- | -------------------------------------------------------------------- |
| Process | Running instance of a program                                        |
| Daemon  | Background process providing a function                              |
| Service | Managed workload or function, commonly represented by a systemd unit |
`,html:`<h3 id="theory-1-what-is-a-linux-service">1. What is a Linux service?</h3><p>A Linux service is a program or workload managed to perform a particular function, often over an extended period.</p>
<p>Examples include:</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Service</th>
<th>Purpose</th>
<th>Typical unit</th>
</tr>
</thead>
<tbody><tr>
<td>SSH</td>
<td>Remote server administration</td>
<td><code>ssh.service</code> or <code>sshd.service</code></td>
</tr>
<tr>
<td>Nginx</td>
<td>Web server / reverse proxy</td>
<td><code>nginx.service</code></td>
</tr>
<tr>
<td>Docker</td>
<td>Container runtime daemon</td>
<td><code>docker.service</code></td>
</tr>
<tr>
<td>PostgreSQL</td>
<td>Database server</td>
<td><code>postgresql.service</code></td>
</tr>
<tr>
<td>Cron</td>
<td>Scheduled task execution</td>
<td><code>cron.service</code> or <code>crond.service</code></td>
</tr>
<tr>
<td>Custom Python API</td>
<td>Application backend</td>
<td><code>myapp.service</code></td>
</tr>
</tbody></table>
</div>
<p>A service may run continuously, start on demand, or execute briefly and exit. Not every systemd service is a permanent background process.</p>
<h4 id="theory-what-is-a-daemon">What is a daemon?</h4><p>A <strong>daemon</strong> is a background process that provides a system or application function, often without an interactive terminal.</p>
<p>Examples:</p>
<ul>
<li><code>sshd</code> — SSH daemon</li>
<li><code>dockerd</code> — Docker daemon</li>
<li><code>crond</code> — Cron daemon</li>
<li><code>systemd-journald</code> — Journal logging daemon</li>
</ul>
<p><strong>Process vs daemon vs service:</strong></p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Term</th>
<th>Meaning</th>
</tr>
</thead>
<tbody><tr>
<td>Process</td>
<td>Running instance of a program</td>
</tr>
<tr>
<td>Daemon</td>
<td>Background process providing a function</td>
</tr>
<tr>
<td>Service</td>
<td>Managed workload or function, commonly represented by a systemd unit</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-1-what-is-a-linux-service",label:"1. What is a Linux service?",depth:2},{id:"theory-what-is-a-daemon",label:"What is a daemon?",depth:3}]},"m08/p2/s1":{markdown:`## 2. How systemd works internally

\`systemd\` is a Linux system and service manager.

On many Linux hosts, it runs as **PID 1**, making it responsible for system initialization and coordinating services.

Check PID 1:

\`\`\`bash
ps -p 1 -o pid,comm,args
\`\`\`

Expected on a typical systemd host:

\`\`\`text
PID COMMAND  COMMAND
  1 systemd  /sbin/init
\`\`\`

The command line varies by distribution.

### systemd architecture

| Component | Role |
| --- | --- |
| Administrator | Runs \`systemctl start nginx\` |
| systemctl | Client communicating with systemd |
| systemd manager — PID 1 | Unit dependencies, lifecycle, supervision and cgroups |
| Managed services | nginx.service, docker.service and myapp.service |
`,html:`<h3 id="theory-2-how-systemd-works-internally">2. How systemd works internally</h3><p><code>systemd</code> is a Linux system and service manager.</p>
<p>On many Linux hosts, it runs as <strong>PID 1</strong>, making it responsible for system initialization and coordinating services.</p>
<p>Check PID 1:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps -p 1 -o pid,comm,args
</code></pre></figure>
<p>Expected on a typical systemd host:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>PID COMMAND  COMMAND
  1 systemd  /sbin/init
</code></pre></figure>
<p>The command line varies by distribution.</p>
<h4 id="theory-systemd-architecture">systemd architecture</h4><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Component</th>
<th>Role</th>
</tr>
</thead>
<tbody><tr>
<td>Administrator</td>
<td>Runs <code>systemctl start nginx</code></td>
</tr>
<tr>
<td>systemctl</td>
<td>Client communicating with systemd</td>
</tr>
<tr>
<td>systemd manager — PID 1</td>
<td>Unit dependencies, lifecycle, supervision and cgroups</td>
</tr>
<tr>
<td>Managed services</td>
<td>nginx.service, docker.service and myapp.service</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-2-how-systemd-works-internally",label:"2. How systemd works internally",depth:2},{id:"theory-systemd-architecture",label:"systemd architecture",depth:3}]},"m08/p2/s2":{markdown:`### Important systemd components

| Component   | Function                                                     |
| ----------- | ------------------------------------------------------------ |
| \`systemd\`   | System and service manager                                   |
| \`systemctl\` | Controls and inspects units                                  |
| \`journald\`  | Collects journal logs                                        |
| Unit files  | Describe services, sockets, mounts, timers, and dependencies |
| Targets     | Group units into boot or operational states                  |
| cgroups     | Track and control service process groups                     |

A major benefit of systemd is that it tracks services using cgroups, not merely by searching for process names.
`,html:`<h3 id="theory-important-systemd-components">Important systemd components</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Component</th>
<th>Function</th>
</tr>
</thead>
<tbody><tr>
<td><code>systemd</code></td>
<td>System and service manager</td>
</tr>
<tr>
<td><code>systemctl</code></td>
<td>Controls and inspects units</td>
</tr>
<tr>
<td><code>journald</code></td>
<td>Collects journal logs</td>
</tr>
<tr>
<td>Unit files</td>
<td>Describe services, sockets, mounts, timers, and dependencies</td>
</tr>
<tr>
<td>Targets</td>
<td>Group units into boot or operational states</td>
</tr>
<tr>
<td>cgroups</td>
<td>Track and control service process groups</td>
</tr>
</tbody></table>
</div>
<p>A major benefit of systemd is that it tracks services using cgroups, not merely by searching for process names.</p>
`,headings:[{id:"theory-important-systemd-components",label:"Important systemd components",depth:3}]},"m08/p3/s1":{markdown:"## 3. Managing services with `systemctl`\n\nThe four commands you must master are `start`, `stop`, `enable`, and `disable`.\n\n### 3.1 Start a service\n\n```bash\nsudo systemctl start nginx\n```\n\nStarts the service now.\n\nVerify:\n\n```bash\nsystemctl status nginx\n```\n",html:`<h3 id="theory-3-managing-services-with-systemctl">3. Managing services with <code>systemctl</code></h3><p>The four commands you must master are <code>start</code>, <code>stop</code>, <code>enable</code>, and <code>disable</code>.</p>
<h4 id="theory-3-1-start-a-service">3.1 Start a service</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo systemctl start nginx
</code></pre></figure>
<p>Starts the service now.</p>
<p>Verify:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl status nginx
</code></pre></figure>
`,headings:[{id:"theory-3-managing-services-with-systemctl",label:"3. Managing services with systemctl",depth:2},{id:"theory-3-1-start-a-service",label:"3.1 Start a service",depth:3}]},"m08/p3/s2":{markdown:`### 3.2 Stop a service

\`\`\`bash
sudo systemctl stop nginx
\`\`\`

Requests the service to stop according to its unit configuration.
`,html:`<h3 id="theory-3-2-stop-a-service">3.2 Stop a service</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo systemctl stop nginx
</code></pre></figure>
<p>Requests the service to stop according to its unit configuration.</p>
`,headings:[{id:"theory-3-2-stop-a-service",label:"3.2 Stop a service",depth:3}]},"m08/p3/s3":{markdown:`### 3.3 Restart a service

\`\`\`bash
sudo systemctl restart nginx
\`\`\`

Stops and starts the service again.

This may interrupt active connections.
`,html:`<h3 id="theory-3-3-restart-a-service">3.3 Restart a service</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo systemctl restart nginx
</code></pre></figure>
<p>Stops and starts the service again.</p>
<p>This may interrupt active connections.</p>
`,headings:[{id:"theory-3-3-restart-a-service",label:"3.3 Restart a service",depth:3}]},"m08/p3/s4":{markdown:`### 3.4 Reload a service

\`\`\`bash
sudo systemctl reload nginx
\`\`\`

Requests the service to reload configuration without a full restart, if supported by its unit.

For Nginx, validate configuration first:

\`\`\`bash
sudo nginx -t
sudo systemctl reload nginx
\`\`\`

Not every service supports reload.
`,html:`<h3 id="theory-3-4-reload-a-service">3.4 Reload a service</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo systemctl reload nginx
</code></pre></figure>
<p>Requests the service to reload configuration without a full restart, if supported by its unit.</p>
<p>For Nginx, validate configuration first:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo nginx -t
sudo systemctl reload nginx
</code></pre></figure>
<p>Not every service supports reload.</p>
`,headings:[{id:"theory-3-4-reload-a-service",label:"3.4 Reload a service",depth:3}]},"m08/p3/s5":{markdown:`### 3.5 Enable a service

\`\`\`bash
sudo systemctl enable nginx
\`\`\`

Configures the service to be activated through its installation relationships, commonly during boot.

**Important:** \`enable\` does not necessarily start the service immediately.
`,html:`<h3 id="theory-3-5-enable-a-service">3.5 Enable a service</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo systemctl enable nginx
</code></pre></figure>
<p>Configures the service to be activated through its installation relationships, commonly during boot.</p>
<p><strong>Important:</strong> <code>enable</code> does not necessarily start the service immediately.</p>
`,headings:[{id:"theory-3-5-enable-a-service",label:"3.5 Enable a service",depth:3}]},"m08/p3/s6":{markdown:`### 3.6 Disable a service

\`\`\`bash
sudo systemctl disable nginx
\`\`\`

Removes its enablement links.

Disabling does not necessarily stop a currently running service or prevent manual or dependency-based activation.
`,html:`<h3 id="theory-3-6-disable-a-service">3.6 Disable a service</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo systemctl disable nginx
</code></pre></figure>
<p>Removes its enablement links.</p>
<p>Disabling does not necessarily stop a currently running service or prevent manual or dependency-based activation.</p>
`,headings:[{id:"theory-3-6-disable-a-service",label:"3.6 Disable a service",depth:3}]},"m08/p3/s7":{markdown:"### 3.7 Enable and start together\n\n```bash\nsudo systemctl enable --now nginx\n```\n\nDisable and stop together:\n\n```bash\nsudo systemctl disable --now nginx\n```\n",html:`<h3 id="theory-3-7-enable-and-start-together">3.7 Enable and start together</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo systemctl enable --now nginx
</code></pre></figure>
<p>Disable and stop together:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo systemctl disable --now nginx
</code></pre></figure>
`,headings:[{id:"theory-3-7-enable-and-start-together",label:"3.7 Enable and start together",depth:3}]},"m08/p3/s8":{markdown:"### 3.8 Command comparison\n\n| Command         | Immediate effect                   | Future boot behavior  |\n| --------------- | ---------------------------------- | --------------------- |\n| `start`         | Starts service                     | No enablement change  |\n| `stop`          | Stops service                      | No enablement change  |\n| `restart`       | Restarts service                   | No enablement change  |\n| `reload`        | Reloads configuration if supported | No enablement change  |\n| `enable`        | Usually no immediate start         | Configures activation |\n| `disable`       | Usually no immediate stop          | Removes enablement    |\n| `enable --now`  | Starts service                     | Enables service       |\n| `disable --now` | Stops service                      | Disables service      |\n",html:`<h3 id="theory-3-8-command-comparison">3.8 Command comparison</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Command</th>
<th>Immediate effect</th>
<th>Future boot behavior</th>
</tr>
</thead>
<tbody><tr>
<td><code>start</code></td>
<td>Starts service</td>
<td>No enablement change</td>
</tr>
<tr>
<td><code>stop</code></td>
<td>Stops service</td>
<td>No enablement change</td>
</tr>
<tr>
<td><code>restart</code></td>
<td>Restarts service</td>
<td>No enablement change</td>
</tr>
<tr>
<td><code>reload</code></td>
<td>Reloads configuration if supported</td>
<td>No enablement change</td>
</tr>
<tr>
<td><code>enable</code></td>
<td>Usually no immediate start</td>
<td>Configures activation</td>
</tr>
<tr>
<td><code>disable</code></td>
<td>Usually no immediate stop</td>
<td>Removes enablement</td>
</tr>
<tr>
<td><code>enable --now</code></td>
<td>Starts service</td>
<td>Enables service</td>
</tr>
<tr>
<td><code>disable --now</code></td>
<td>Stops service</td>
<td>Disables service</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-3-8-command-comparison",label:"3.8 Command comparison",depth:3}]},"m08/p4/s1":{markdown:`## 4. Inspecting service status

\`\`\`bash
systemctl status nginx
\`\`\`

Illustrative output:

\`\`\`text
● nginx.service - A high performance web server
     Loaded: loaded (/usr/lib/systemd/system/nginx.service; enabled)
     Active: active (running)
   Main PID: 1234 (nginx)
      Tasks: 3
     Memory: 12.4M
\`\`\`

### Important status fields

| Field    | Meaning                                   |
| -------- | ----------------------------------------- |
| Loaded   | Whether the unit definition is available  |
| Active   | Current high-level state                  |
| Sub      | More specific runtime state               |
| Main PID | Tracked primary process                   |
| Tasks    | Tasks associated with the unit            |
| Memory   | Memory attributed to the unit             |
| CGroup   | Control group associated with the service |
`,html:`<h3 id="theory-4-inspecting-service-status">4. Inspecting service status</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl status nginx
</code></pre></figure>
<p>Illustrative output:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>● nginx.service - A high performance web server
     Loaded: loaded (/usr/lib/systemd/system/nginx.service; enabled)
     Active: active (running)
   Main PID: 1234 (nginx)
      Tasks: 3
     Memory: 12.4M
</code></pre></figure>
<h4 id="theory-important-status-fields">Important status fields</h4><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Field</th>
<th>Meaning</th>
</tr>
</thead>
<tbody><tr>
<td>Loaded</td>
<td>Whether the unit definition is available</td>
</tr>
<tr>
<td>Active</td>
<td>Current high-level state</td>
</tr>
<tr>
<td>Sub</td>
<td>More specific runtime state</td>
</tr>
<tr>
<td>Main PID</td>
<td>Tracked primary process</td>
</tr>
<tr>
<td>Tasks</td>
<td>Tasks associated with the unit</td>
</tr>
<tr>
<td>Memory</td>
<td>Memory attributed to the unit</td>
</tr>
<tr>
<td>CGroup</td>
<td>Control group associated with the service</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-4-inspecting-service-status",label:"4. Inspecting service status",depth:2},{id:"theory-important-status-fields",label:"Important status fields",depth:3}]},"m08/p4/s2":{markdown:`### Common service states

| State | Meaning |
| --- | --- |
| active (running) | Service is running |
| inactive (dead) | Service is not running |
| failed | Service entered a failed state |
| activating | Service is starting or performing an activation action |
| deactivating | Service is stopping |
| active (exited) | Unit completed its action and remains considered active |

\`active (running)\` means the service process is running. It does **not** guarantee that the application is healthy or responding correctly.

Useful checks:

\`\`\`bash
systemctl is-active nginx
systemctl is-enabled nginx
systemctl is-failed nginx
\`\`\`

These commands are useful in scripts because their exit codes can indicate status.
`,html:`<h3 id="theory-common-service-states">Common service states</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>State</th>
<th>Meaning</th>
</tr>
</thead>
<tbody><tr>
<td>active (running)</td>
<td>Service is running</td>
</tr>
<tr>
<td>inactive (dead)</td>
<td>Service is not running</td>
</tr>
<tr>
<td>failed</td>
<td>Service entered a failed state</td>
</tr>
<tr>
<td>activating</td>
<td>Service is starting or performing an activation action</td>
</tr>
<tr>
<td>deactivating</td>
<td>Service is stopping</td>
</tr>
<tr>
<td>active (exited)</td>
<td>Unit completed its action and remains considered active</td>
</tr>
</tbody></table>
</div>
<p><code>active (running)</code> means the service process is running. It does <strong>not</strong> guarantee that the application is healthy or responding correctly.</p>
<p>Useful checks:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl is-active nginx
systemctl is-enabled nginx
systemctl is-failed nginx
</code></pre></figure>
<p>These commands are useful in scripts because their exit codes can indicate status.</p>
`,headings:[{id:"theory-common-service-states",label:"Common service states",depth:3}]},"m08/p5/s1":{markdown:`## 5. Listing services

List active service units:

\`\`\`bash
systemctl list-units --type=service
\`\`\`

List all loaded service units, including inactive:

\`\`\`bash
systemctl list-units --type=service --all
\`\`\`

List installed service unit files:

\`\`\`bash
systemctl list-unit-files --type=service
\`\`\`

List failed units:

\`\`\`bash
systemctl --failed
\`\`\`

Inspect dependencies:

\`\`\`bash
systemctl list-dependencies nginx.service
\`\`\`

Show unit configuration:

\`\`\`bash
systemctl cat nginx.service
\`\`\`

Inspect detailed properties:

\`\`\`bash
systemctl show nginx.service
\`\`\`
`,html:`<h3 id="theory-5-listing-services">5. Listing services</h3><p>List active service units:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl list-units --type=service
</code></pre></figure>
<p>List all loaded service units, including inactive:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl list-units --type=service --all
</code></pre></figure>
<p>List installed service unit files:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl list-unit-files --type=service
</code></pre></figure>
<p>List failed units:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl --failed
</code></pre></figure>
<p>Inspect dependencies:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl list-dependencies nginx.service
</code></pre></figure>
<p>Show unit configuration:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl cat nginx.service
</code></pre></figure>
<p>Inspect detailed properties:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl show nginx.service
</code></pre></figure>
`,headings:[{id:"theory-5-listing-services",label:"5. Listing services",depth:2}]},"m08/p6/s1":{markdown:`## 6. systemd unit files

A unit file describes how systemd manages a resource.

Common unit types:

| Unit type    | Purpose                                |
| ------------ | -------------------------------------- |
| \`.service\`   | Service or application process         |
| \`.socket\`    | Socket activation                      |
| \`.target\`    | Grouping and synchronization           |
| \`.timer\`     | Scheduled activation                   |
| \`.mount\`     | Filesystem mount                       |
| \`.automount\` | On-demand filesystem mounting          |
| \`.path\`      | Activation based on filesystem changes |

### Important unit file directories

| Directory                  | Purpose                                    |
| -------------------------- | ------------------------------------------ |
| \`/etc/systemd/system/\`     | Administrator-created units and overrides  |
| \`/usr/lib/systemd/system/\` | Common location for vendor-installed units |
| \`/lib/systemd/system/\`     | Vendor unit location on some distributions |
| \`/run/systemd/system/\`     | Runtime unit configuration                 |

For custom system-wide services, use \`/etc/systemd/system/\`.

Avoid directly editing package-owned vendor unit files. Package updates may replace them.
`,html:`<h3 id="theory-6-systemd-unit-files">6. systemd unit files</h3><p>A unit file describes how systemd manages a resource.</p>
<p>Common unit types:</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Unit type</th>
<th>Purpose</th>
</tr>
</thead>
<tbody><tr>
<td><code>.service</code></td>
<td>Service or application process</td>
</tr>
<tr>
<td><code>.socket</code></td>
<td>Socket activation</td>
</tr>
<tr>
<td><code>.target</code></td>
<td>Grouping and synchronization</td>
</tr>
<tr>
<td><code>.timer</code></td>
<td>Scheduled activation</td>
</tr>
<tr>
<td><code>.mount</code></td>
<td>Filesystem mount</td>
</tr>
<tr>
<td><code>.automount</code></td>
<td>On-demand filesystem mounting</td>
</tr>
<tr>
<td><code>.path</code></td>
<td>Activation based on filesystem changes</td>
</tr>
</tbody></table>
</div>
<h4 id="theory-important-unit-file-directories">Important unit file directories</h4><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Directory</th>
<th>Purpose</th>
</tr>
</thead>
<tbody><tr>
<td><code>/etc/systemd/system/</code></td>
<td>Administrator-created units and overrides</td>
</tr>
<tr>
<td><code>/usr/lib/systemd/system/</code></td>
<td>Common location for vendor-installed units</td>
</tr>
<tr>
<td><code>/lib/systemd/system/</code></td>
<td>Vendor unit location on some distributions</td>
</tr>
<tr>
<td><code>/run/systemd/system/</code></td>
<td>Runtime unit configuration</td>
</tr>
</tbody></table>
</div>
<p>For custom system-wide services, use <code>/etc/systemd/system/</code>.</p>
<p>Avoid directly editing package-owned vendor unit files. Package updates may replace them.</p>
`,headings:[{id:"theory-6-systemd-unit-files",label:"6. systemd unit files",depth:2},{id:"theory-important-unit-file-directories",label:"Important unit file directories",depth:3}]},"m08/p6/s2":{markdown:`### Example service file

\`\`\`ini
[Unit]
Description=My Python Application
After=network.target

[Service]
Type=simple
User=myapp
WorkingDirectory=/opt/myapp
ExecStart=/opt/myapp/.venv/bin/python /opt/myapp/app.py
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
\`\`\`

The file has three important sections.

\`[Unit]\` describes the unit and its relationships with other units.

\`[Service]\` describes the process and how systemd should supervise it.

\`[Install]\` describes how the unit participates in enablement.
`,html:`<h3 id="theory-example-service-file">Example service file</h3><figure class="theory-code"><div class="theory-code__bar"><span>ini</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[Unit]
Description=My Python Application
After=network.target

[Service]
Type=simple
User=myapp
WorkingDirectory=/opt/myapp
ExecStart=/opt/myapp/.venv/bin/python /opt/myapp/app.py
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
</code></pre></figure>
<p>The file has three important sections.</p>
<p><code>[Unit]</code> describes the unit and its relationships with other units.</p>
<p><code>[Service]</code> describes the process and how systemd should supervise it.</p>
<p><code>[Install]</code> describes how the unit participates in enablement.</p>
`,headings:[{id:"theory-example-service-file",label:"Example service file",depth:3}]},"m08/p7/s1":{markdown:`## 7. Starting services at boot

Modern Linux systems often use systemd targets to coordinate boot.

### 7.1 Boot process overview

| Component | Role |
| --- | --- |
| Firmware | UEFI or BIOS initializes the system |
| Bootloader | Loads the Linux kernel and initramfs |
| Linux kernel | Initializes hardware, drivers and core subsystems |
| systemd — PID 1 | Starts units according to dependencies |
| Boot targets | Activate required services and system resources |
| Operational system | SSH, networking and application services |
`,html:`<h3 id="theory-7-starting-services-at-boot">7. Starting services at boot</h3><p>Modern Linux systems often use systemd targets to coordinate boot.</p>
<h4 id="theory-7-1-boot-process-overview">7.1 Boot process overview</h4><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Component</th>
<th>Role</th>
</tr>
</thead>
<tbody><tr>
<td>Firmware</td>
<td>UEFI or BIOS initializes the system</td>
</tr>
<tr>
<td>Bootloader</td>
<td>Loads the Linux kernel and initramfs</td>
</tr>
<tr>
<td>Linux kernel</td>
<td>Initializes hardware, drivers and core subsystems</td>
</tr>
<tr>
<td>systemd — PID 1</td>
<td>Starts units according to dependencies</td>
</tr>
<tr>
<td>Boot targets</td>
<td>Activate required services and system resources</td>
</tr>
<tr>
<td>Operational system</td>
<td>SSH, networking and application services</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-7-starting-services-at-boot",label:"7. Starting services at boot",depth:2},{id:"theory-7-1-boot-process-overview",label:"7.1 Boot process overview",depth:3}]},"m08/p7/s2":{markdown:"### 7.2 Common targets\n\n| Target              | Purpose                                |\n| ------------------- | -------------------------------------- |\n| `multi-user.target` | Multi-user, non-graphical system state |\n| `graphical.target`  | Graphical system state                 |\n| `rescue.target`     | Rescue environment                     |\n| `emergency.target`  | Minimal emergency environment          |\n| `reboot.target`     | System reboot                          |\n| `poweroff.target`   | System shutdown                        |\n\nInspect the default target:\n\n```bash\nsystemctl get-default\n```\n\nA typical server uses:\n\n```text\nmulti-user.target\n```\n",html:`<h3 id="theory-7-2-common-targets">7.2 Common targets</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Target</th>
<th>Purpose</th>
</tr>
</thead>
<tbody><tr>
<td><code>multi-user.target</code></td>
<td>Multi-user, non-graphical system state</td>
</tr>
<tr>
<td><code>graphical.target</code></td>
<td>Graphical system state</td>
</tr>
<tr>
<td><code>rescue.target</code></td>
<td>Rescue environment</td>
</tr>
<tr>
<td><code>emergency.target</code></td>
<td>Minimal emergency environment</td>
</tr>
<tr>
<td><code>reboot.target</code></td>
<td>System reboot</td>
</tr>
<tr>
<td><code>poweroff.target</code></td>
<td>System shutdown</td>
</tr>
</tbody></table>
</div>
<p>Inspect the default target:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl get-default
</code></pre></figure>
<p>A typical server uses:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>multi-user.target
</code></pre></figure>
`,headings:[{id:"theory-7-2-common-targets",label:"7.2 Common targets",depth:3}]},"m08/p7/s3":{markdown:"### 7.3 Enable an application at boot\n\n```bash\nsudo systemctl enable myapp.service\n```\n\nVerify:\n\n```bash\nsystemctl is-enabled myapp.service\n```\n\nFor an enabled unit containing:\n\n```ini\n[Install]\nWantedBy=multi-user.target\n```\n\nsystemd typically creates an enablement symlink under:\n\n```text\n/etc/systemd/system/multi-user.target.wants/\n```\n",html:`<h3 id="theory-7-3-enable-an-application-at-boot">7.3 Enable an application at boot</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo systemctl enable myapp.service
</code></pre></figure>
<p>Verify:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl is-enabled myapp.service
</code></pre></figure>
<p>For an enabled unit containing:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>ini</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[Install]
WantedBy=multi-user.target
</code></pre></figure>
<p>systemd typically creates an enablement symlink under:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/etc/systemd/system/multi-user.target.wants/
</code></pre></figure>
`,headings:[{id:"theory-7-3-enable-an-application-at-boot",label:"7.3 Enable an application at boot",depth:3}]},"m08/p7/s4":{markdown:`### 7.4 Service startup order

A service might require:

- Network connectivity.
- Mounted application storage.
- Another service.
- Credentials or configuration files.

Use systemd dependencies rather than inserting arbitrary delays.

For example:

\`\`\`ini
[Unit]
Wants=network-online.target
After=network-online.target
RequiresMountsFor=/data
\`\`\`

\`After=\` specifies ordering, not a dependency by itself.

\`Wants=\` establishes a weaker dependency.

\`Requires=\` establishes a stronger dependency.

\`network-online.target\` indicates that the network management stack considers network configuration ready according to its implementation. It does not guarantee external internet connectivity or that a remote database is reachable.
`,html:`<h3 id="theory-7-4-service-startup-order">7.4 Service startup order</h3><p>A service might require:</p>
<ul>
<li>Network connectivity.</li>
<li>Mounted application storage.</li>
<li>Another service.</li>
<li>Credentials or configuration files.</li>
</ul>
<p>Use systemd dependencies rather than inserting arbitrary delays.</p>
<p>For example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>ini</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[Unit]
Wants=network-online.target
After=network-online.target
RequiresMountsFor=/data
</code></pre></figure>
<p><code>After=</code> specifies ordering, not a dependency by itself.</p>
<p><code>Wants=</code> establishes a weaker dependency.</p>
<p><code>Requires=</code> establishes a stronger dependency.</p>
<p><code>network-online.target</code> indicates that the network management stack considers network configuration ready according to its implementation. It does not guarantee external internet connectivity or that a remote database is reachable.</p>
`,headings:[{id:"theory-7-4-service-startup-order",label:"7.4 Service startup order",depth:3}]},"m08/p8/s1":{markdown:`## 8. Service logs with \`journalctl\`

systemd's journal provides structured logging for services and system components.

### 8.1 View service logs

\`\`\`bash
sudo journalctl -u nginx.service
\`\`\`

Last 50 entries:

\`\`\`bash
sudo journalctl -u nginx.service -n 50
\`\`\`

Follow logs in real time:

\`\`\`bash
sudo journalctl -u nginx.service -f
\`\`\`
`,html:`<h3 id="theory-8-service-logs-with-journalctl">8. Service logs with <code>journalctl</code></h3><p>systemd&#39;s journal provides structured logging for services and system components.</p>
<h4 id="theory-8-1-view-service-logs">8.1 View service logs</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo journalctl -u nginx.service
</code></pre></figure>
<p>Last 50 entries:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo journalctl -u nginx.service -n 50
</code></pre></figure>
<p>Follow logs in real time:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo journalctl -u nginx.service -f
</code></pre></figure>
`,headings:[{id:"theory-8-service-logs-with-journalctl",label:"8. Service logs with journalctl",depth:2},{id:"theory-8-1-view-service-logs",label:"8.1 View service logs",depth:3}]},"m08/p8/s2":{markdown:"### 8.2 View logs for the current boot\n\n```bash\njournalctl -b\n```\n\nPrevious boot, if retained:\n\n```bash\njournalctl -b -1\n```\n",html:`<h3 id="theory-8-2-view-logs-for-the-current-boot">8.2 View logs for the current boot</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>journalctl -b
</code></pre></figure>
<p>Previous boot, if retained:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>journalctl -b -1
</code></pre></figure>
`,headings:[{id:"theory-8-2-view-logs-for-the-current-boot",label:"8.2 View logs for the current boot",depth:3}]},"m08/p8/s3":{markdown:'### 8.3 Filter by time\n\n```bash\njournalctl -u nginx --since "1 hour ago"\n```\n\n```bash\njournalctl -u nginx \\\n  --since "2026-11-13 10:00:00" \\\n  --until "2026-11-13 11:00:00"\n```\n',html:`<h3 id="theory-8-3-filter-by-time">8.3 Filter by time</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>journalctl -u nginx --since &quot;1 hour ago&quot;
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>journalctl -u nginx \\
  --since &quot;2026-11-13 10:00:00&quot; \\
  --until &quot;2026-11-13 11:00:00&quot;
</code></pre></figure>
`,headings:[{id:"theory-8-3-filter-by-time",label:"8.3 Filter by time",depth:3}]},"m08/p8/s4":{markdown:"### 8.4 Filter by priority\n\n```bash\njournalctl -p err -b\n```\n\nCommon priorities include:\n\n| Priority  | Meaning                   |\n| --------- | ------------------------- |\n| `emerg`   | Emergency                 |\n| `alert`   | Immediate action required |\n| `crit`    | Critical                  |\n| `err`     | Error                     |\n| `warning` | Warning                   |\n| `notice`  | Significant normal event  |\n| `info`    | Informational             |\n| `debug`   | Debug                     |\n",html:`<h3 id="theory-8-4-filter-by-priority">8.4 Filter by priority</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>journalctl -p err -b
</code></pre></figure>
<p>Common priorities include:</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Priority</th>
<th>Meaning</th>
</tr>
</thead>
<tbody><tr>
<td><code>emerg</code></td>
<td>Emergency</td>
</tr>
<tr>
<td><code>alert</code></td>
<td>Immediate action required</td>
</tr>
<tr>
<td><code>crit</code></td>
<td>Critical</td>
</tr>
<tr>
<td><code>err</code></td>
<td>Error</td>
</tr>
<tr>
<td><code>warning</code></td>
<td>Warning</td>
</tr>
<tr>
<td><code>notice</code></td>
<td>Significant normal event</td>
</tr>
<tr>
<td><code>info</code></td>
<td>Informational</td>
</tr>
<tr>
<td><code>debug</code></td>
<td>Debug</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-8-4-filter-by-priority",label:"8.4 Filter by priority",depth:3}]},"m08/p8/s5":{markdown:`### 8.5 Journal storage

Check disk usage:

\`\`\`bash
journalctl --disk-usage
\`\`\`

Inspect journal configuration:

\`\`\`bash
cat /etc/systemd/journald.conf
\`\`\`

Depending on distribution and configuration, logs may be stored persistently under \`/var/log/journal/\` or kept in runtime storage under \`/run/log/journal/\`.

For production, configure retention and centralized logging rather than relying only on local journal storage.
`,html:`<h3 id="theory-8-5-journal-storage">8.5 Journal storage</h3><p>Check disk usage:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>journalctl --disk-usage
</code></pre></figure>
<p>Inspect journal configuration:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cat /etc/systemd/journald.conf
</code></pre></figure>
<p>Depending on distribution and configuration, logs may be stored persistently under <code>/var/log/journal/</code> or kept in runtime storage under <code>/run/log/journal/</code>.</p>
<p>For production, configure retention and centralized logging rather than relying only on local journal storage.</p>
`,headings:[{id:"theory-8-5-journal-storage",label:"8.5 Journal storage",depth:3}]},"m08/p9/s1":{markdown:`## 9. Practical project — Create a custom Python systemd service

This lab builds a real Python HTTP service managed by systemd.

The application will:

- Listen on \`127.0.0.1:8000\`.
- Expose a \`/health\` endpoint.
- Run under a dedicated non-root account.
- Write logs to the journal.
- Shut down gracefully.
- Restart automatically after unexpected failures.
- Start at boot.

| Component | Role |
| --- | --- |
| systemd | myapp.service |
| Python HTTP server | 127.0.0.1:8000 |
| Health | GET /health |
| Logs | journalctl -u myapp |

### Step 1 — Install Python

Ubuntu:

\`\`\`bash
sudo apt update
sudo apt install -y python3
\`\`\`

Amazon Linux 2023:

\`\`\`bash
sudo dnf install -y python3
\`\`\`

Verify:

\`\`\`bash
python3 --version
\`\`\`
`,html:`<h3 id="theory-9-practical-project-create-a-custom-python-systemd-service">9. Practical project — Create a custom Python systemd service</h3><p>This lab builds a real Python HTTP service managed by systemd.</p>
<p>The application will:</p>
<ul>
<li>Listen on <code>127.0.0.1:8000</code>.</li>
<li>Expose a <code>/health</code> endpoint.</li>
<li>Run under a dedicated non-root account.</li>
<li>Write logs to the journal.</li>
<li>Shut down gracefully.</li>
<li>Restart automatically after unexpected failures.</li>
<li>Start at boot.</li>
</ul>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Component</th>
<th>Role</th>
</tr>
</thead>
<tbody><tr>
<td>systemd</td>
<td>myapp.service</td>
</tr>
<tr>
<td>Python HTTP server</td>
<td>127.0.0.1:8000</td>
</tr>
<tr>
<td>Health</td>
<td>GET /health</td>
</tr>
<tr>
<td>Logs</td>
<td>journalctl -u myapp</td>
</tr>
</tbody></table>
</div>
<h4 id="theory-step-1-install-python">Step 1 — Install Python</h4><p>Ubuntu:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo apt update
sudo apt install -y python3
</code></pre></figure>
<p>Amazon Linux 2023:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo dnf install -y python3
</code></pre></figure>
<p>Verify:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>python3 --version
</code></pre></figure>
`,headings:[{id:"theory-9-practical-project-create-a-custom-python-systemd-service",label:"9. Practical project — Create a custom Python systemd service",depth:2},{id:"theory-step-1-install-python",label:"Step 1 — Install Python",depth:3}]},"m08/p9/s2":{markdown:`### Step 2 — Create a dedicated service account

\`\`\`bash
sudo useradd --system --user-group \\
  --home-dir /opt/myapp \\
  --shell /usr/sbin/nologin \\
  myapp
\`\`\`

On some distributions, the \`nologin\` executable may be located elsewhere. Verify its path before creating the account.
`,html:`<h3 id="theory-step-2-create-a-dedicated-service-account">Step 2 — Create a dedicated service account</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo useradd --system --user-group \\
  --home-dir /opt/myapp \\
  --shell /usr/sbin/nologin \\
  myapp
</code></pre></figure>
<p>On some distributions, the <code>nologin</code> executable may be located elsewhere. Verify its path before creating the account.</p>
`,headings:[{id:"theory-step-2-create-a-dedicated-service-account",label:"Step 2 — Create a dedicated service account",depth:3}]},"m08/p9/s3":{markdown:`### Step 3 — Create the application directory

\`\`\`bash
sudo mkdir -p /opt/myapp
sudo chown root:root /opt/myapp
sudo chmod 755 /opt/myapp
\`\`\`

The application code should be owned by root or a trusted deployment identity, not writable by the runtime service account.
`,html:`<h3 id="theory-step-3-create-the-application-directory">Step 3 — Create the application directory</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo mkdir -p /opt/myapp
sudo chown root:root /opt/myapp
sudo chmod 755 /opt/myapp
</code></pre></figure>
<p>The application code should be owned by root or a trusted deployment identity, not writable by the runtime service account.</p>
`,headings:[{id:"theory-step-3-create-the-application-directory",label:"Step 3 — Create the application directory",depth:3}]},"m08/p9/s4":{markdown:`### Step 4 — Create the Python application

\`\`\`bash
sudo nano /opt/myapp/app.py
\`\`\`

Add:

\`\`\`python
import json
import logging
import signal
from http.server import BaseHTTPRequestHandler, HTTPServer

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(message)s",
)


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/health":
            body = json.dumps({"status": "healthy"}).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        else:
            self.send_error(404, "Not Found")


server = HTTPServer(("127.0.0.1", 8000), Handler)


def shutdown(signum, frame):
    logging.info("Received signal %s, shutting down", signum)
    raise KeyboardInterrupt


signal.signal(signal.SIGTERM, shutdown)
signal.signal(signal.SIGINT, shutdown)
logging.info("Application listening on 127.0.0.1:8000")
try:
    server.serve_forever()
except KeyboardInterrupt:
    logging.info("Application stopping")
finally:
    server.server_close()
\`\`\`

This is a simple lab server, not a production-ready application server.
`,html:`<h3 id="theory-step-4-create-the-python-application">Step 4 — Create the Python application</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo nano /opt/myapp/app.py
</code></pre></figure>
<p>Add:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>python</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>import json
import logging
import signal
from http.server import BaseHTTPRequestHandler, HTTPServer

logging.basicConfig(
    level=logging.INFO,
    format=&quot;%(asctime)s %(levelname)s %(message)s&quot;,
)


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == &quot;/health&quot;:
            body = json.dumps({&quot;status&quot;: &quot;healthy&quot;}).encode()
            self.send_response(200)
            self.send_header(&quot;Content-Type&quot;, &quot;application/json&quot;)
            self.send_header(&quot;Content-Length&quot;, str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        else:
            self.send_error(404, &quot;Not Found&quot;)


server = HTTPServer((&quot;127.0.0.1&quot;, 8000), Handler)


def shutdown(signum, frame):
    logging.info(&quot;Received signal %s, shutting down&quot;, signum)
    raise KeyboardInterrupt


signal.signal(signal.SIGTERM, shutdown)
signal.signal(signal.SIGINT, shutdown)
logging.info(&quot;Application listening on 127.0.0.1:8000&quot;)
try:
    server.serve_forever()
except KeyboardInterrupt:
    logging.info(&quot;Application stopping&quot;)
finally:
    server.server_close()
</code></pre></figure>
<p>This is a simple lab server, not a production-ready application server.</p>
`,headings:[{id:"theory-step-4-create-the-python-application",label:"Step 4 — Create the Python application",depth:3}]},"m08/p9/s5":{markdown:"### Step 5 — Set file permissions\n\n```bash\nsudo chown root:root /opt/myapp/app.py\nsudo chmod 644 /opt/myapp/app.py\n```\n",html:`<h3 id="theory-step-5-set-file-permissions">Step 5 — Set file permissions</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo chown root:root /opt/myapp/app.py
sudo chmod 644 /opt/myapp/app.py
</code></pre></figure>
`,headings:[{id:"theory-step-5-set-file-permissions",label:"Step 5 — Set file permissions",depth:3}]},"m08/p9/s6":{markdown:`### Step 6 — Create the systemd unit

\`\`\`bash
sudo nano /etc/systemd/system/myapp.service
\`\`\`

Add:

\`\`\`ini
[Unit]
Description=My Python HTTP Application
After=network.target

[Service]
Type=exec
User=myapp
Group=myapp
WorkingDirectory=/opt/myapp
ExecStart=/usr/bin/python3 -u /opt/myapp/app.py

Restart=on-failure
RestartSec=5

TimeoutStopSec=20

StandardOutput=journal
StandardError=journal

NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true

[Install]
WantedBy=multi-user.target
\`\`\`

\`Type=exec\` is supported on modern systemd versions, including typical Ubuntu and Amazon Linux 2023 installations.

The hardening settings suit this read-only demonstration application. A real application that writes data may need carefully scoped writable directories.
`,html:`<h3 id="theory-step-6-create-the-systemd-unit">Step 6 — Create the systemd unit</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo nano /etc/systemd/system/myapp.service
</code></pre></figure>
<p>Add:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>ini</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[Unit]
Description=My Python HTTP Application
After=network.target

[Service]
Type=exec
User=myapp
Group=myapp
WorkingDirectory=/opt/myapp
ExecStart=/usr/bin/python3 -u /opt/myapp/app.py

Restart=on-failure
RestartSec=5

TimeoutStopSec=20

StandardOutput=journal
StandardError=journal

NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true

[Install]
WantedBy=multi-user.target
</code></pre></figure>
<p><code>Type=exec</code> is supported on modern systemd versions, including typical Ubuntu and Amazon Linux 2023 installations.</p>
<p>The hardening settings suit this read-only demonstration application. A real application that writes data may need carefully scoped writable directories.</p>
`,headings:[{id:"theory-step-6-create-the-systemd-unit",label:"Step 6 — Create the systemd unit",depth:3}]},"m08/p9/s7":{markdown:`### Step 7 — Reload systemd

\`\`\`bash
sudo systemctl daemon-reload
\`\`\`

This tells systemd to reload unit configuration from disk.
`,html:`<h3 id="theory-step-7-reload-systemd">Step 7 — Reload systemd</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo systemctl daemon-reload
</code></pre></figure>
<p>This tells systemd to reload unit configuration from disk.</p>
`,headings:[{id:"theory-step-7-reload-systemd",label:"Step 7 — Reload systemd",depth:3}]},"m08/p9/s8":{markdown:"### Step 8 — Start the service\n\n```bash\nsudo systemctl start myapp\n```\n\nVerify:\n\n```bash\nsystemctl status myapp\n```\n",html:`<h3 id="theory-step-8-start-the-service">Step 8 — Start the service</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo systemctl start myapp
</code></pre></figure>
<p>Verify:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl status myapp
</code></pre></figure>
`,headings:[{id:"theory-step-8-start-the-service",label:"Step 8 — Start the service",depth:3}]},"m08/p9/s9":{markdown:'### Step 9 — Test the health endpoint\n\n```bash\ncurl http://127.0.0.1:8000/health\n```\n\nExpected:\n\n```json\n{"status": "healthy"}\n```\n',html:`<h3 id="theory-step-9-test-the-health-endpoint">Step 9 — Test the health endpoint</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>curl http://127.0.0.1:8000/health
</code></pre></figure>
<p>Expected:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>json</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>{&quot;status&quot;: &quot;healthy&quot;}
</code></pre></figure>
`,headings:[{id:"theory-step-9-test-the-health-endpoint",label:"Step 9 — Test the health endpoint",depth:3}]},"m08/p9/s10":{markdown:"### Step 10 — Inspect logs\n\n```bash\nsudo journalctl -u myapp -n 30 --no-pager\n```\n\nFollow logs:\n\n```bash\nsudo journalctl -u myapp -f\n```\n",html:`<h3 id="theory-step-10-inspect-logs">Step 10 — Inspect logs</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo journalctl -u myapp -n 30 --no-pager
</code></pre></figure>
<p>Follow logs:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo journalctl -u myapp -f
</code></pre></figure>
`,headings:[{id:"theory-step-10-inspect-logs",label:"Step 10 — Inspect logs",depth:3}]},"m08/p9/s11":{markdown:"### Step 11 — Enable startup at boot\n\n```bash\nsudo systemctl enable myapp\n```\n\nVerify:\n\n```bash\nsystemctl is-enabled myapp\n```\n\nExpected:\n\n```text\nenabled\n```\n",html:`<h3 id="theory-step-11-enable-startup-at-boot">Step 11 — Enable startup at boot</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo systemctl enable myapp
</code></pre></figure>
<p>Verify:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl is-enabled myapp
</code></pre></figure>
<p>Expected:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>enabled
</code></pre></figure>
`,headings:[{id:"theory-step-11-enable-startup-at-boot",label:"Step 11 — Enable startup at boot",depth:3}]},"m08/p9/s12":{markdown:`### Step 12 — Test restart recovery

Find the main PID:

\`\`\`bash
systemctl show myapp -p MainPID
\`\`\`

In this disposable lab, simulate an unexpected crash:

\`\`\`bash
sudo systemctl kill --kill-whom=main \\
  --signal=SIGKILL myapp
\`\`\`

Wait for the configured restart delay, then inspect:

\`\`\`bash
systemctl status myapp
\`\`\`

\`\`\`bash
sudo journalctl -u myapp -n 40 --no-pager
\`\`\`

You should see the failure and a restart attempt, subject to systemd's start-rate limits.

Verify the endpoint again:

\`\`\`bash
curl http://127.0.0.1:8000/health
\`\`\`
`,html:`<h3 id="theory-step-12-test-restart-recovery">Step 12 — Test restart recovery</h3><p>Find the main PID:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl show myapp -p MainPID
</code></pre></figure>
<p>In this disposable lab, simulate an unexpected crash:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo systemctl kill --kill-whom=main \\
  --signal=SIGKILL myapp
</code></pre></figure>
<p>Wait for the configured restart delay, then inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl status myapp
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo journalctl -u myapp -n 40 --no-pager
</code></pre></figure>
<p>You should see the failure and a restart attempt, subject to systemd&#39;s start-rate limits.</p>
<p>Verify the endpoint again:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>curl http://127.0.0.1:8000/health
</code></pre></figure>
`,headings:[{id:"theory-step-12-test-restart-recovery",label:"Step 12 — Test restart recovery",depth:3}]},"m08/p10/s1":{markdown:`## 10. Restart policies and graceful shutdown

Restart behavior is a major part of production reliability.

### Common restart policies

| Policy        | Behavior                                        |
| ------------- | ----------------------------------------------- |
| \`no\`          | Do not automatically restart                    |
| \`on-success\`  | Restart after successful exit                   |
| \`on-failure\`  | Restart after qualifying failures               |
| \`on-abnormal\` | Restart after abnormal termination conditions   |
| \`always\`      | Restart after most exits, subject to exceptions |

For many long-running application services:

\`\`\`ini
Restart=on-failure
RestartSec=5
\`\`\`

is a sensible starting point.

However, automatic restarts do not solve configuration errors, missing credentials, or broken dependencies.
`,html:`<h3 id="theory-10-restart-policies-and-graceful-shutdown">10. Restart policies and graceful shutdown</h3><p>Restart behavior is a major part of production reliability.</p>
<h4 id="theory-common-restart-policies">Common restart policies</h4><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Policy</th>
<th>Behavior</th>
</tr>
</thead>
<tbody><tr>
<td><code>no</code></td>
<td>Do not automatically restart</td>
</tr>
<tr>
<td><code>on-success</code></td>
<td>Restart after successful exit</td>
</tr>
<tr>
<td><code>on-failure</code></td>
<td>Restart after qualifying failures</td>
</tr>
<tr>
<td><code>on-abnormal</code></td>
<td>Restart after abnormal termination conditions</td>
</tr>
<tr>
<td><code>always</code></td>
<td>Restart after most exits, subject to exceptions</td>
</tr>
</tbody></table>
</div>
<p>For many long-running application services:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>ini</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Restart=on-failure
RestartSec=5
</code></pre></figure>
<p>is a sensible starting point.</p>
<p>However, automatic restarts do not solve configuration errors, missing credentials, or broken dependencies.</p>
`,headings:[{id:"theory-10-restart-policies-and-graceful-shutdown",label:"10. Restart policies and graceful shutdown",depth:2},{id:"theory-common-restart-policies",label:"Common restart policies",depth:3}]},"m08/p10/s2":{markdown:`### Graceful shutdown

When systemd stops a service, it normally sends a termination signal, often \`SIGTERM\`, and allows a configured timeout.

If the process does not exit in time, systemd may escalate termination.

For a web application, graceful shutdown should ideally:

1. Stop accepting new work.
2. Allow in-flight requests to complete within a bounded period.
3. Close database and network connections.
4. Flush relevant buffers.
5. Exit cleanly.

Configure:

\`\`\`ini
TimeoutStopSec=30
KillSignal=SIGTERM
\`\`\`

The correct timeout depends on workload characteristics.
`,html:`<h3 id="theory-graceful-shutdown">Graceful shutdown</h3><p>When systemd stops a service, it normally sends a termination signal, often <code>SIGTERM</code>, and allows a configured timeout.</p>
<p>If the process does not exit in time, systemd may escalate termination.</p>
<p>For a web application, graceful shutdown should ideally:</p>
<ol>
<li>Stop accepting new work.</li>
<li>Allow in-flight requests to complete within a bounded period.</li>
<li>Close database and network connections.</li>
<li>Flush relevant buffers.</li>
<li>Exit cleanly.</li>
</ol>
<p>Configure:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>ini</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>TimeoutStopSec=30
KillSignal=SIGTERM
</code></pre></figure>
<p>The correct timeout depends on workload characteristics.</p>
`,headings:[{id:"theory-graceful-shutdown",label:"Graceful shutdown",depth:3}]},"m08/p11/s1":{markdown:`## 11. systemd dependencies and service ordering

Production applications often depend on network interfaces, mounted filesystems, databases, or other services.

### 11.1 \`After=\` vs \`Requires=\` vs \`Wants=\`

| Directive   | Meaning                                           |
| ----------- | ------------------------------------------------- |
| \`After=\`    | Ordering relationship                             |
| \`Before=\`   | Reverse ordering relationship                     |
| \`Requires=\` | Strong requirement relationship                   |
| \`Wants=\`    | Weaker requirement relationship                   |
| \`BindsTo=\`  | Stronger lifecycle coupling in relevant scenarios |

Example:

\`\`\`ini
[Unit]
Wants=network-online.target
After=network-online.target
RequiresMountsFor=/data
\`\`\`

This is more appropriate than blindly inserting:

\`\`\`ini
ExecStartPre=/bin/sleep 30
\`\`\`

Arbitrary sleeps do not establish actual readiness.
`,html:`<h3 id="theory-11-systemd-dependencies-and-service-ordering">11. systemd dependencies and service ordering</h3><p>Production applications often depend on network interfaces, mounted filesystems, databases, or other services.</p>
<h4 id="theory-11-1-after-vs-requires-vs-wants">11.1 <code>After=</code> vs <code>Requires=</code> vs <code>Wants=</code></h4><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Directive</th>
<th>Meaning</th>
</tr>
</thead>
<tbody><tr>
<td><code>After=</code></td>
<td>Ordering relationship</td>
</tr>
<tr>
<td><code>Before=</code></td>
<td>Reverse ordering relationship</td>
</tr>
<tr>
<td><code>Requires=</code></td>
<td>Strong requirement relationship</td>
</tr>
<tr>
<td><code>Wants=</code></td>
<td>Weaker requirement relationship</td>
</tr>
<tr>
<td><code>BindsTo=</code></td>
<td>Stronger lifecycle coupling in relevant scenarios</td>
</tr>
</tbody></table>
</div>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>ini</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[Unit]
Wants=network-online.target
After=network-online.target
RequiresMountsFor=/data
</code></pre></figure>
<p>This is more appropriate than blindly inserting:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>ini</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ExecStartPre=/bin/sleep 30
</code></pre></figure>
<p>Arbitrary sleeps do not establish actual readiness.</p>
`,headings:[{id:"theory-11-systemd-dependencies-and-service-ordering",label:"11. systemd dependencies and service ordering",depth:2},{id:"theory-11-1-after-vs-requires-vs-wants",label:"11.1 After= vs Requires= vs Wants=",depth:3}]},"m08/p11/s2":{markdown:`### 11.2 Service readiness

A service may be running but not ready to serve requests.

For applications that support systemd readiness notification:

\`\`\`ini
Type=notify
\`\`\`

can allow the application to signal readiness using \`sd_notify\`.

Do not configure \`Type=notify\` unless the application actually supports the notification protocol.

For HTTP services, an external health check is often still required.
`,html:`<h3 id="theory-11-2-service-readiness">11.2 Service readiness</h3><p>A service may be running but not ready to serve requests.</p>
<p>For applications that support systemd readiness notification:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>ini</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Type=notify
</code></pre></figure>
<p>can allow the application to signal readiness using <code>sd_notify</code>.</p>
<p>Do not configure <code>Type=notify</code> unless the application actually supports the notification protocol.</p>
<p>For HTTP services, an external health check is often still required.</p>
`,headings:[{id:"theory-11-2-service-readiness",label:"11.2 Service readiness",depth:3}]},"m08/p12/s1":{markdown:`## 12. Production service security

systemd offers useful security controls.

| Directive              | Purpose                                                                    |
| ---------------------- | -------------------------------------------------------------------------- |
| \`User=\`                | Run under a specified account                                              |
| \`Group=\`               | Run under a specified group                                                |
| \`NoNewPrivileges=true\` | Prevent gaining additional privileges through execution                    |
| \`ProtectSystem=strict\` | Make much of the filesystem read-only within the service's mount namespace |
| \`ProtectHome=true\`     | Restrict access to home directories                                        |
| \`PrivateTmp=true\`      | Isolate temporary directories                                              |
| \`ReadWritePaths=\`      | Permit selected writable paths                                             |
| \`MemoryMax=\`           | Set a cgroup memory limit                                                  |
| \`CPUQuota=\`            | Limit CPU usage over time                                                  |
| \`TasksMax=\`            | Limit the number of tasks                                                  |

Example:

\`\`\`ini
[Service]
User=myapp
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true

MemoryMax=512M
CPUQuota=100%
TasksMax=100
\`\`\`

\`CPUQuota=100%\` generally represents the equivalent of one CPU's worth of time, not necessarily 100% of all CPUs on a multi-core host.

### Inspect security posture

\`\`\`bash
systemd-analyze security myapp.service
\`\`\`

This reports a heuristic exposure assessment for supported systemd versions. It is not a complete security audit.
`,html:`<h3 id="theory-12-production-service-security">12. Production service security</h3><p>systemd offers useful security controls.</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Directive</th>
<th>Purpose</th>
</tr>
</thead>
<tbody><tr>
<td><code>User=</code></td>
<td>Run under a specified account</td>
</tr>
<tr>
<td><code>Group=</code></td>
<td>Run under a specified group</td>
</tr>
<tr>
<td><code>NoNewPrivileges=true</code></td>
<td>Prevent gaining additional privileges through execution</td>
</tr>
<tr>
<td><code>ProtectSystem=strict</code></td>
<td>Make much of the filesystem read-only within the service&#39;s mount namespace</td>
</tr>
<tr>
<td><code>ProtectHome=true</code></td>
<td>Restrict access to home directories</td>
</tr>
<tr>
<td><code>PrivateTmp=true</code></td>
<td>Isolate temporary directories</td>
</tr>
<tr>
<td><code>ReadWritePaths=</code></td>
<td>Permit selected writable paths</td>
</tr>
<tr>
<td><code>MemoryMax=</code></td>
<td>Set a cgroup memory limit</td>
</tr>
<tr>
<td><code>CPUQuota=</code></td>
<td>Limit CPU usage over time</td>
</tr>
<tr>
<td><code>TasksMax=</code></td>
<td>Limit the number of tasks</td>
</tr>
</tbody></table>
</div>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>ini</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[Service]
User=myapp
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true

MemoryMax=512M
CPUQuota=100%
TasksMax=100
</code></pre></figure>
<p><code>CPUQuota=100%</code> generally represents the equivalent of one CPU&#39;s worth of time, not necessarily 100% of all CPUs on a multi-core host.</p>
<h4 id="theory-inspect-security-posture">Inspect security posture</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemd-analyze security myapp.service
</code></pre></figure>
<p>This reports a heuristic exposure assessment for supported systemd versions. It is not a complete security audit.</p>
`,headings:[{id:"theory-12-production-service-security",label:"12. Production service security",depth:2},{id:"theory-inspect-security-posture",label:"Inspect security posture",depth:3}]},"m08/p12/s2":{markdown:`### Secrets management

Avoid placing passwords or API keys directly inside unit files.

Environment variables are also not automatically secret-safe: they may be exposed through process inspection, diagnostic tooling, or configuration access.

For sensitive credentials, consider systemd credentials mechanisms, a cloud secrets manager, and appropriate filesystem access controls.
`,html:`<h3 id="theory-secrets-management">Secrets management</h3><p>Avoid placing passwords or API keys directly inside unit files.</p>
<p>Environment variables are also not automatically secret-safe: they may be exposed through process inspection, diagnostic tooling, or configuration access.</p>
<p>For sensitive credentials, consider systemd credentials mechanisms, a cloud secrets manager, and appropriate filesystem access controls.</p>
`,headings:[{id:"theory-secrets-management",label:"Secrets management",depth:3}]},"m08/p13/s1":{markdown:`## 13. Editing existing services safely

Do not directly modify package-owned service files.

Instead:

\`\`\`bash
sudo systemctl edit nginx.service
\`\`\`

Example override:

\`\`\`ini
[Service]
Restart=on-failure
RestartSec=10
\`\`\`

This creates a drop-in override under the systemd configuration hierarchy.

Reload and restart when appropriate:

\`\`\`bash
sudo systemctl daemon-reload
sudo systemctl restart nginx
\`\`\`

Inspect the effective unit configuration:

\`\`\`bash
systemctl cat nginx
\`\`\`

### Verify unit syntax

\`\`\`bash
sudo systemd-analyze verify /etc/systemd/system/myapp.service
\`\`\`

This catches many unit-file configuration errors, although it does not prove the application will start successfully.
`,html:`<h3 id="theory-13-editing-existing-services-safely">13. Editing existing services safely</h3><p>Do not directly modify package-owned service files.</p>
<p>Instead:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo systemctl edit nginx.service
</code></pre></figure>
<p>Example override:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>ini</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[Service]
Restart=on-failure
RestartSec=10
</code></pre></figure>
<p>This creates a drop-in override under the systemd configuration hierarchy.</p>
<p>Reload and restart when appropriate:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo systemctl daemon-reload
sudo systemctl restart nginx
</code></pre></figure>
<p>Inspect the effective unit configuration:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl cat nginx
</code></pre></figure>
<h4 id="theory-verify-unit-syntax">Verify unit syntax</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo systemd-analyze verify /etc/systemd/system/myapp.service
</code></pre></figure>
<p>This catches many unit-file configuration errors, although it does not prove the application will start successfully.</p>
`,headings:[{id:"theory-13-editing-existing-services-safely",label:"13. Editing existing services safely",depth:2},{id:"theory-verify-unit-syntax",label:"Verify unit syntax",depth:3}]},"m08/p14/s1":{markdown:`## 14. Production troubleshooting scenarios

### Scenario 1 — Service fails immediately

Symptom:

\`\`\`text
Active: failed (Result: exit-code)
\`\`\`

Inspect:

\`\`\`bash
systemctl status myapp
sudo journalctl -u myapp -n 100 --no-pager
\`\`\`

Check:

\`\`\`bash
systemctl show myapp \\
  -p ExecMainCode \\
  -p ExecMainStatus
\`\`\`

Common causes include incorrect executable paths, permission errors, missing dependencies, invalid configuration, and application exceptions.
`,html:`<h3 id="theory-14-production-troubleshooting-scenarios">14. Production troubleshooting scenarios</h3><h4 id="theory-scenario-1-service-fails-immediately">Scenario 1 — Service fails immediately</h4><p>Symptom:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Active: failed (Result: exit-code)
</code></pre></figure>
<p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl status myapp
sudo journalctl -u myapp -n 100 --no-pager
</code></pre></figure>
<p>Check:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl show myapp \\
  -p ExecMainCode \\
  -p ExecMainStatus
</code></pre></figure>
<p>Common causes include incorrect executable paths, permission errors, missing dependencies, invalid configuration, and application exceptions.</p>
`,headings:[{id:"theory-14-production-troubleshooting-scenarios",label:"14. Production troubleshooting scenarios",depth:2},{id:"theory-scenario-1-service-fails-immediately",label:"Scenario 1 — Service fails immediately",depth:3}]},"m08/p14/s2":{markdown:`### Scenario 2 — \`status=203/EXEC\`

This often indicates systemd could not execute the configured command.

Check:

\`\`\`bash
systemctl cat myapp
ls -l /usr/bin/python3
ls -l /opt/myapp/app.py
\`\`\`

Verify \`ExecStart\` and permissions.
`,html:`<h3 id="theory-scenario-2-status-203-exec">Scenario 2 — <code>status=203/EXEC</code></h3><p>This often indicates systemd could not execute the configured command.</p>
<p>Check:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl cat myapp
ls -l /usr/bin/python3
ls -l /opt/myapp/app.py
</code></pre></figure>
<p>Verify <code>ExecStart</code> and permissions.</p>
`,headings:[{id:"theory-scenario-2-status-203-exec",label:"Scenario 2 — status=203/EXEC",depth:3}]},"m08/p14/s3":{markdown:`### Scenario 3 — Service enters restart loop

Inspect:

\`\`\`bash
sudo journalctl -u myapp -n 100 --no-pager
\`\`\`

\`\`\`bash
systemctl show myapp \\
  -p NRestarts \\
  -p Restart \\
  -p RestartUSec
\`\`\`

Look for repeated crashes, failed dependencies, resource limits, and startup errors.

A restart policy can hide an ongoing application defect if monitoring only checks whether the process is currently active.
`,html:`<h3 id="theory-scenario-3-service-enters-restart-loop">Scenario 3 — Service enters restart loop</h3><p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo journalctl -u myapp -n 100 --no-pager
</code></pre></figure>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl show myapp \\
  -p NRestarts \\
  -p Restart \\
  -p RestartUSec
</code></pre></figure>
<p>Look for repeated crashes, failed dependencies, resource limits, and startup errors.</p>
<p>A restart policy can hide an ongoing application defect if monitoring only checks whether the process is currently active.</p>
`,headings:[{id:"theory-scenario-3-service-enters-restart-loop",label:"Scenario 3 — Service enters restart loop",depth:3}]},"m08/p14/s4":{markdown:`### Scenario 4 — Service starts manually but not at boot

Inspect:

\`\`\`bash
systemctl is-enabled myapp
systemctl get-default
systemctl list-dependencies multi-user.target
\`\`\`

Check boot logs:

\`\`\`bash
sudo journalctl -b -u myapp
\`\`\`

Possible causes include missing enablement, incorrect dependencies, unavailable mounts, or configuration that differs during boot.
`,html:`<h3 id="theory-scenario-4-service-starts-manually-but-not-at-boot">Scenario 4 — Service starts manually but not at boot</h3><p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl is-enabled myapp
systemctl get-default
systemctl list-dependencies multi-user.target
</code></pre></figure>
<p>Check boot logs:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo journalctl -b -u myapp
</code></pre></figure>
<p>Possible causes include missing enablement, incorrect dependencies, unavailable mounts, or configuration that differs during boot.</p>
`,headings:[{id:"theory-scenario-4-service-starts-manually-but-not-at-boot",label:"Scenario 4 — Service starts manually but not at boot",depth:3}]},"m08/p14/s5":{markdown:`### Scenario 5 — Port already in use

Symptom:

\`\`\`text
Address already in use
\`\`\`

Inspect:

\`\`\`bash
sudo ss -lntp '( sport = :8000 )'
\`\`\`

Identify the process using the port before deciding whether to stop it or change the application's port.
`,html:`<h3 id="theory-scenario-5-port-already-in-use">Scenario 5 — Port already in use</h3><p>Symptom:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Address already in use
</code></pre></figure>
<p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo ss -lntp &#39;( sport = :8000 )&#39;
</code></pre></figure>
<p>Identify the process using the port before deciding whether to stop it or change the application&#39;s port.</p>
`,headings:[{id:"theory-scenario-5-port-already-in-use",label:"Scenario 5 — Port already in use",depth:3}]},"m08/p14/s6":{markdown:`### Scenario 6 — Service is active but API returns errors

Inspect:

\`\`\`bash
systemctl status myapp
curl -v http://127.0.0.1:8000/health
sudo journalctl -u myapp -n 100 --no-pager
\`\`\`

Check application dependencies, database connectivity, upstream services, and reverse-proxy configuration.

**Remember:** systemd supervises processes; it does not automatically understand application-level correctness.
`,html:`<h3 id="theory-scenario-6-service-is-active-but-api-returns-errors">Scenario 6 — Service is active but API returns errors</h3><p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl status myapp
curl -v http://127.0.0.1:8000/health
sudo journalctl -u myapp -n 100 --no-pager
</code></pre></figure>
<p>Check application dependencies, database connectivity, upstream services, and reverse-proxy configuration.</p>
<p><strong>Remember:</strong> systemd supervises processes; it does not automatically understand application-level correctness.</p>
`,headings:[{id:"theory-scenario-6-service-is-active-but-api-returns-errors",label:"Scenario 6 — Service is active but API returns errors",depth:3}]},"m08/p14/s7":{markdown:`### Scenario 7 — Service killed due to memory limits

Inspect:

\`\`\`bash
systemctl show myapp -p MemoryMax -p MemoryCurrent
\`\`\`

Check kernel and service logs:

\`\`\`bash
sudo journalctl -k --since "1 hour ago"
sudo journalctl -u myapp --since "1 hour ago"
\`\`\`

Look for cgroup OOM events and memory pressure.

Do not automatically increase memory limits without investigating whether the application has a leak.
`,html:`<h3 id="theory-scenario-7-service-killed-due-to-memory-limits">Scenario 7 — Service killed due to memory limits</h3><p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl show myapp -p MemoryMax -p MemoryCurrent
</code></pre></figure>
<p>Check kernel and service logs:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo journalctl -k --since &quot;1 hour ago&quot;
sudo journalctl -u myapp --since &quot;1 hour ago&quot;
</code></pre></figure>
<p>Look for cgroup OOM events and memory pressure.</p>
<p>Do not automatically increase memory limits without investigating whether the application has a leak.</p>
`,headings:[{id:"theory-scenario-7-service-killed-due-to-memory-limits",label:"Scenario 7 — Service killed due to memory limits",depth:3}]},"m08/p15/s1":{markdown:`## 15. systemd vs Docker vs Kubernetes

These technologies solve related but different operational problems.

| Capability                | systemd                                              | Docker                                      | Kubernetes                        |
| ------------------------- | ---------------------------------------------------- | ------------------------------------------- | --------------------------------- |
| Primary scope             | Host services                                        | Containers                                  | Container orchestration           |
| Restart policy            | Yes                                                  | Yes                                         | Yes                               |
| Boot integration          | Native                                               | Usually through runtime/service integration | Through node components           |
| Resource limits           | cgroups                                              | cgroups                                     | Requests/limits                   |
| Application health checks | Limited native supervision; external checks possible | Container health checks                     | Liveness/readiness/startup probes |
| Multi-host scheduling     | No                                                   | Not by itself                               | Yes                               |
| Rolling deployments       | Requires additional tooling                          | Requires additional tooling                 | Native deployment controllers     |

On an EC2 host running Docker, systemd commonly manages the Docker daemon. Docker manages container lifecycle, and an orchestrator may manage workloads across nodes.

A container restart policy and a systemd service restart policy are not interchangeable in every scenario.
`,html:`<h3 id="theory-15-systemd-vs-docker-vs-kubernetes">15. systemd vs Docker vs Kubernetes</h3><p>These technologies solve related but different operational problems.</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Capability</th>
<th>systemd</th>
<th>Docker</th>
<th>Kubernetes</th>
</tr>
</thead>
<tbody><tr>
<td>Primary scope</td>
<td>Host services</td>
<td>Containers</td>
<td>Container orchestration</td>
</tr>
<tr>
<td>Restart policy</td>
<td>Yes</td>
<td>Yes</td>
<td>Yes</td>
</tr>
<tr>
<td>Boot integration</td>
<td>Native</td>
<td>Usually through runtime/service integration</td>
<td>Through node components</td>
</tr>
<tr>
<td>Resource limits</td>
<td>cgroups</td>
<td>cgroups</td>
<td>Requests/limits</td>
</tr>
<tr>
<td>Application health checks</td>
<td>Limited native supervision; external checks possible</td>
<td>Container health checks</td>
<td>Liveness/readiness/startup probes</td>
</tr>
<tr>
<td>Multi-host scheduling</td>
<td>No</td>
<td>Not by itself</td>
<td>Yes</td>
</tr>
<tr>
<td>Rolling deployments</td>
<td>Requires additional tooling</td>
<td>Requires additional tooling</td>
<td>Native deployment controllers</td>
</tr>
</tbody></table>
</div>
<p>On an EC2 host running Docker, systemd commonly manages the Docker daemon. Docker manages container lifecycle, and an orchestrator may manage workloads across nodes.</p>
<p>A container restart policy and a systemd service restart policy are not interchangeable in every scenario.</p>
`,headings:[{id:"theory-15-systemd-vs-docker-vs-kubernetes",label:"15. systemd vs Docker vs Kubernetes",depth:2}]},"m08/p16/s1":{markdown:`## 16. Hands-on lab tracker

**Service management lab tracker**

35 practical tasks · Complete these in your own lab.

### Lab 1 — Basic service management

- Identify PID 1

- List running services

- Start and stop a disposable service

- Restart and reload a supported service

- Compare active, enabled and failed states
`,html:`<h3 id="theory-16-hands-on-lab-tracker">16. Hands-on lab tracker</h3><p><strong>Service management lab tracker</strong></p>
<p>35 practical tasks · Complete these in your own lab.</p>
<h4 id="theory-lab-1-basic-service-management">Lab 1 — Basic service management</h4><ul>
<li><p>Identify PID 1</p>
</li>
<li><p>List running services</p>
</li>
<li><p>Start and stop a disposable service</p>
</li>
<li><p>Restart and reload a supported service</p>
</li>
<li><p>Compare active, enabled and failed states</p>
</li>
</ul>
`,headings:[{id:"theory-16-hands-on-lab-tracker",label:"16. Hands-on lab tracker",depth:2},{id:"theory-lab-1-basic-service-management",label:"Lab 1 — Basic service management",depth:3}]},"m08/p16/s2":{markdown:`### Lab 2 — Boot management

- Inspect the default target

- Enable a test service

- Verify enablement symlinks

- Disable the service

- Inspect boot-specific service logs
`,html:`<h3 id="theory-lab-2-boot-management">Lab 2 — Boot management</h3><ul>
<li><p>Inspect the default target</p>
</li>
<li><p>Enable a test service</p>
</li>
<li><p>Verify enablement symlinks</p>
</li>
<li><p>Disable the service</p>
</li>
<li><p>Inspect boot-specific service logs</p>
</li>
</ul>
`,headings:[{id:"theory-lab-2-boot-management",label:"Lab 2 — Boot management",depth:3}]},"m08/p16/s3":{markdown:`### Lab 3 — Service logging

- Inspect logs using journalctl -u

- Filter logs by boot and time

- Follow logs in real time

- Inspect error-priority logs

- Check journal disk usage
`,html:`<h3 id="theory-lab-3-service-logging">Lab 3 — Service logging</h3><ul>
<li><p>Inspect logs using journalctl -u</p>
</li>
<li><p>Filter logs by boot and time</p>
</li>
<li><p>Follow logs in real time</p>
</li>
<li><p>Inspect error-priority logs</p>
</li>
<li><p>Check journal disk usage</p>
</li>
</ul>
`,headings:[{id:"theory-lab-3-service-logging",label:"Lab 3 — Service logging",depth:3}]},"m08/p16/s4":{markdown:`### Lab 4 — Custom Python service

- Create a dedicated service user

- Write the Python HTTP application

- Create a systemd unit file

- Start and verify the health endpoint

- Enable the service at boot
`,html:`<h3 id="theory-lab-4-custom-python-service">Lab 4 — Custom Python service</h3><ul>
<li><p>Create a dedicated service user</p>
</li>
<li><p>Write the Python HTTP application</p>
</li>
<li><p>Create a systemd unit file</p>
</li>
<li><p>Start and verify the health endpoint</p>
</li>
<li><p>Enable the service at boot</p>
</li>
</ul>
`,headings:[{id:"theory-lab-4-custom-python-service",label:"Lab 4 — Custom Python service",depth:3}]},"m08/p16/s5":{markdown:`### Lab 5 — Recovery and dependencies

- Simulate an application crash

- Verify automatic restart

- Inspect restart counters

- Configure service dependencies

- Test graceful shutdown
`,html:`<h3 id="theory-lab-5-recovery-and-dependencies">Lab 5 — Recovery and dependencies</h3><ul>
<li><p>Simulate an application crash</p>
</li>
<li><p>Verify automatic restart</p>
</li>
<li><p>Inspect restart counters</p>
</li>
<li><p>Configure service dependencies</p>
</li>
<li><p>Test graceful shutdown</p>
</li>
</ul>
`,headings:[{id:"theory-lab-5-recovery-and-dependencies",label:"Lab 5 — Recovery and dependencies",depth:3}]},"m08/p16/s6":{markdown:`### Lab 6 — Hardening

- Run the service as non-root

- Configure filesystem protections

- Apply memory and CPU limits

- Run systemd-analyze security

- Verify the service still works
`,html:`<h3 id="theory-lab-6-hardening">Lab 6 — Hardening</h3><ul>
<li><p>Run the service as non-root</p>
</li>
<li><p>Configure filesystem protections</p>
</li>
<li><p>Apply memory and CPU limits</p>
</li>
<li><p>Run systemd-analyze security</p>
</li>
<li><p>Verify the service still works</p>
</li>
</ul>
`,headings:[{id:"theory-lab-6-hardening",label:"Lab 6 — Hardening",depth:3}]},"m08/p16/s7":{markdown:`### Lab 7 — Incident response

- Diagnose a failed ExecStart

- Investigate a restart loop

- Diagnose an occupied TCP port

- Investigate service startup at boot

- Write a root cause analysis
`,html:`<h3 id="theory-lab-7-incident-response">Lab 7 — Incident response</h3><ul>
<li><p>Diagnose a failed ExecStart</p>
</li>
<li><p>Investigate a restart loop</p>
</li>
<li><p>Diagnose an occupied TCP port</p>
</li>
<li><p>Investigate service startup at boot</p>
</li>
<li><p>Write a root cause analysis</p>
</li>
</ul>
`,headings:[{id:"theory-lab-7-incident-response",label:"Lab 7 — Incident response",depth:3}]},"m08/p17/s1":{markdown:`## 17. Interview questions

Use these questions to explain and review what you practised.

- What is a daemon?

- What is systemd?

- What is the difference between start and enable?

- What is the difference between stop and disable?

- What is the difference between restart and reload?

- What does daemon-reload do?

- What is a systemd unit file?

- What is WantedBy=multi-user.target?

- What is the difference between After and Requires?

- What is Restart=on-failure?

- What is journalctl?

- Why use a dedicated service account?

- What does active (exited) mean?

- Why can a service be active but unhealthy?

- How would you diagnose a failed systemd service?

- How does systemd use cgroups?
`,html:`<h3 id="theory-17-interview-questions">17. Interview questions</h3><p>Use these questions to explain and review what you practised.</p>
<ul>
<li><p>What is a daemon?</p>
</li>
<li><p>What is systemd?</p>
</li>
<li><p>What is the difference between start and enable?</p>
</li>
<li><p>What is the difference between stop and disable?</p>
</li>
<li><p>What is the difference between restart and reload?</p>
</li>
<li><p>What does daemon-reload do?</p>
</li>
<li><p>What is a systemd unit file?</p>
</li>
<li><p>What is WantedBy=multi-user.target?</p>
</li>
<li><p>What is the difference between After and Requires?</p>
</li>
<li><p>What is Restart=on-failure?</p>
</li>
<li><p>What is journalctl?</p>
</li>
<li><p>Why use a dedicated service account?</p>
</li>
<li><p>What does active (exited) mean?</p>
</li>
<li><p>Why can a service be active but unhealthy?</p>
</li>
<li><p>How would you diagnose a failed systemd service?</p>
</li>
<li><p>How does systemd use cgroups?</p>
</li>
</ul>
`,headings:[{id:"theory-17-interview-questions",label:"17. Interview questions",depth:2}]},"m08/p18/s1":{markdown:"## 18. Essential command reference\n\n| Command                          | Purpose                                 |\n| -------------------------------- | --------------------------------------- |\n| `systemctl start`                | Start service                           |\n| `systemctl stop`                 | Stop service                            |\n| `systemctl restart`              | Restart service                         |\n| `systemctl reload`               | Reload configuration                    |\n| `systemctl enable`               | Configure boot activation               |\n| `systemctl disable`              | Remove enablement                       |\n| `systemctl enable --now`         | Enable and start                        |\n| `systemctl status`               | Inspect service status                  |\n| `systemctl is-active`            | Check active state                      |\n| `systemctl is-enabled`           | Check enablement                        |\n| `systemctl list-units`           | List loaded units                       |\n| `systemctl list-unit-files`      | List installed unit files               |\n| `systemctl --failed`             | List failed units                       |\n| `systemctl cat`                  | Inspect unit definition                 |\n| `systemctl edit`                 | Create an override                      |\n| `systemctl daemon-reload`        | Reload unit configuration               |\n| `systemctl show`                 | Inspect detailed properties             |\n| `systemctl list-dependencies`    | Inspect dependencies                    |\n| `journalctl -u`                  | View service logs                       |\n| `journalctl -f`                  | Follow logs                             |\n| `journalctl -b`                  | View boot logs                          |\n| `systemd-analyze blame`          | Inspect unit activation durations       |\n| `systemd-analyze critical-chain` | Inspect critical boot dependency timing |\n| `systemd-analyze security`       | Assess unit hardening heuristically     |\n",html:`<h3 id="theory-18-essential-command-reference">18. Essential command reference</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Command</th>
<th>Purpose</th>
</tr>
</thead>
<tbody><tr>
<td><code>systemctl start</code></td>
<td>Start service</td>
</tr>
<tr>
<td><code>systemctl stop</code></td>
<td>Stop service</td>
</tr>
<tr>
<td><code>systemctl restart</code></td>
<td>Restart service</td>
</tr>
<tr>
<td><code>systemctl reload</code></td>
<td>Reload configuration</td>
</tr>
<tr>
<td><code>systemctl enable</code></td>
<td>Configure boot activation</td>
</tr>
<tr>
<td><code>systemctl disable</code></td>
<td>Remove enablement</td>
</tr>
<tr>
<td><code>systemctl enable --now</code></td>
<td>Enable and start</td>
</tr>
<tr>
<td><code>systemctl status</code></td>
<td>Inspect service status</td>
</tr>
<tr>
<td><code>systemctl is-active</code></td>
<td>Check active state</td>
</tr>
<tr>
<td><code>systemctl is-enabled</code></td>
<td>Check enablement</td>
</tr>
<tr>
<td><code>systemctl list-units</code></td>
<td>List loaded units</td>
</tr>
<tr>
<td><code>systemctl list-unit-files</code></td>
<td>List installed unit files</td>
</tr>
<tr>
<td><code>systemctl --failed</code></td>
<td>List failed units</td>
</tr>
<tr>
<td><code>systemctl cat</code></td>
<td>Inspect unit definition</td>
</tr>
<tr>
<td><code>systemctl edit</code></td>
<td>Create an override</td>
</tr>
<tr>
<td><code>systemctl daemon-reload</code></td>
<td>Reload unit configuration</td>
</tr>
<tr>
<td><code>systemctl show</code></td>
<td>Inspect detailed properties</td>
</tr>
<tr>
<td><code>systemctl list-dependencies</code></td>
<td>Inspect dependencies</td>
</tr>
<tr>
<td><code>journalctl -u</code></td>
<td>View service logs</td>
</tr>
<tr>
<td><code>journalctl -f</code></td>
<td>Follow logs</td>
</tr>
<tr>
<td><code>journalctl -b</code></td>
<td>View boot logs</td>
</tr>
<tr>
<td><code>systemd-analyze blame</code></td>
<td>Inspect unit activation durations</td>
</tr>
<tr>
<td><code>systemd-analyze critical-chain</code></td>
<td>Inspect critical boot dependency timing</td>
</tr>
<tr>
<td><code>systemd-analyze security</code></td>
<td>Assess unit hardening heuristically</td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-18-essential-command-reference",label:"18. Essential command reference",depth:2}]},"m08/p19/s1":{markdown:`## 19. Final capstone — Production service supervision on EC2

Build a Linux application server using the following design.

| Component | Role |
| --- | --- |
| AWS EC2 Linux | Ubuntu or Amazon Linux 2023 |
| systemd | Startup, supervision, restart and limits |
| Nginx + Python application | Reverse proxy and backend service |
| Logs | journald |
| Health | HTTP checks and alerts |

### Production acceptance criteria

Your deployment is complete when you can demonstrate that the application starts after reboot, runs without root privileges, recovers from an unexpected crash, shuts down gracefully, writes useful logs, enforces appropriate resource limits, and passes an application-level health check.

For a more advanced implementation, automate the systemd unit deployment using Ansible and integrate service monitoring with Prometheus or CloudWatch.

**Key engineering principle:** A production service needs more than a command that starts it. It needs controlled lifecycle management, secure execution, observability, recovery behavior, and verifiable health.

**Next module: Linux Logging & Monitoring** — \`journalctl\`, \`rsyslog\`, log rotation, \`/var/log\`, \`dmesg\`, \`sar\`, \`vmstat\`, \`iostat\`, performance metrics, alerting, and incident investigation.`,html:`<h3 id="theory-19-final-capstone-production-service-supervision-on-ec2">19. Final capstone — Production service supervision on EC2</h3><p>Build a Linux application server using the following design.</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Component</th>
<th>Role</th>
</tr>
</thead>
<tbody><tr>
<td>AWS EC2 Linux</td>
<td>Ubuntu or Amazon Linux 2023</td>
</tr>
<tr>
<td>systemd</td>
<td>Startup, supervision, restart and limits</td>
</tr>
<tr>
<td>Nginx + Python application</td>
<td>Reverse proxy and backend service</td>
</tr>
<tr>
<td>Logs</td>
<td>journald</td>
</tr>
<tr>
<td>Health</td>
<td>HTTP checks and alerts</td>
</tr>
</tbody></table>
</div>
<h4 id="theory-production-acceptance-criteria">Production acceptance criteria</h4><p>Your deployment is complete when you can demonstrate that the application starts after reboot, runs without root privileges, recovers from an unexpected crash, shuts down gracefully, writes useful logs, enforces appropriate resource limits, and passes an application-level health check.</p>
<p>For a more advanced implementation, automate the systemd unit deployment using Ansible and integrate service monitoring with Prometheus or CloudWatch.</p>
<p><strong>Key engineering principle:</strong> A production service needs more than a command that starts it. It needs controlled lifecycle management, secure execution, observability, recovery behavior, and verifiable health.</p>
<p><strong>Next module: Linux Logging &amp; Monitoring</strong> — <code>journalctl</code>, <code>rsyslog</code>, log rotation, <code>/var/log</code>, <code>dmesg</code>, <code>sar</code>, <code>vmstat</code>, <code>iostat</code>, performance metrics, alerting, and incident investigation.</p>
`,headings:[{id:"theory-19-final-capstone-production-service-supervision-on-ec2",label:"19. Final capstone — Production service supervision on EC2",depth:2},{id:"theory-production-acceptance-criteria",label:"Production acceptance criteria",depth:3}]}},t=[{id:"l_8_guide",routes:["m08/overview/s1","m08/p1/s1","m08/p2/s1","m08/p2/s2","m08/p3/s1","m08/p3/s2","m08/p3/s3","m08/p3/s4","m08/p3/s5","m08/p3/s6","m08/p3/s7","m08/p3/s8","m08/p4/s1","m08/p4/s2","m08/p5/s1","m08/p6/s1","m08/p6/s2","m08/p7/s1","m08/p7/s2","m08/p7/s3","m08/p7/s4","m08/p8/s1","m08/p8/s2","m08/p8/s3","m08/p8/s4","m08/p8/s5","m08/p9/s1","m08/p9/s2","m08/p9/s3","m08/p9/s4","m08/p9/s5","m08/p9/s6","m08/p9/s7","m08/p9/s8","m08/p9/s9","m08/p9/s10","m08/p9/s11","m08/p9/s12","m08/p10/s1","m08/p10/s2","m08/p11/s1","m08/p11/s2","m08/p12/s1","m08/p12/s2","m08/p13/s1","m08/p14/s1","m08/p14/s2","m08/p14/s3","m08/p14/s4","m08/p14/s5","m08/p14/s6","m08/p14/s7","m08/p15/s1","m08/p16/s1","m08/p16/s2","m08/p16/s3","m08/p16/s4","m08/p16/s5","m08/p16/s6","m08/p16/s7","m08/p17/s1","m08/p18/s1","m08/p19/s1"],characters:34712}],n={pages:e,sources:t};export{n as default,e as pages,t as sources};

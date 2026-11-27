export const module8ProvidedReference = `# Linux Administration Masterclass — Module 8: Service Management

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

## 1. What is a Linux service?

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

## 2. How systemd works internally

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

### Important systemd components

| Component   | Function                                                     |
| ----------- | ------------------------------------------------------------ |
| \`systemd\`   | System and service manager                                   |
| \`systemctl\` | Controls and inspects units                                  |
| \`journald\`  | Collects journal logs                                        |
| Unit files  | Describe services, sockets, mounts, timers, and dependencies |
| Targets     | Group units into boot or operational states                  |
| cgroups     | Track and control service process groups                     |

A major benefit of systemd is that it tracks services using cgroups, not merely by searching for process names.

## 3. Managing services with \`systemctl\`

The four commands you must master are \`start\`, \`stop\`, \`enable\`, and \`disable\`.

### 3.1 Start a service

\`\`\`bash
sudo systemctl start nginx
\`\`\`

Starts the service now.

Verify:

\`\`\`bash
systemctl status nginx
\`\`\`

### 3.2 Stop a service

\`\`\`bash
sudo systemctl stop nginx
\`\`\`

Requests the service to stop according to its unit configuration.

### 3.3 Restart a service

\`\`\`bash
sudo systemctl restart nginx
\`\`\`

Stops and starts the service again.

This may interrupt active connections.

### 3.4 Reload a service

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

### 3.5 Enable a service

\`\`\`bash
sudo systemctl enable nginx
\`\`\`

Configures the service to be activated through its installation relationships, commonly during boot.

**Important:** \`enable\` does not necessarily start the service immediately.

### 3.6 Disable a service

\`\`\`bash
sudo systemctl disable nginx
\`\`\`

Removes its enablement links.

Disabling does not necessarily stop a currently running service or prevent manual or dependency-based activation.

### 3.7 Enable and start together

\`\`\`bash
sudo systemctl enable --now nginx
\`\`\`

Disable and stop together:

\`\`\`bash
sudo systemctl disable --now nginx
\`\`\`

### 3.8 Command comparison

| Command         | Immediate effect                   | Future boot behavior  |
| --------------- | ---------------------------------- | --------------------- |
| \`start\`         | Starts service                     | No enablement change  |
| \`stop\`          | Stops service                      | No enablement change  |
| \`restart\`       | Restarts service                   | No enablement change  |
| \`reload\`        | Reloads configuration if supported | No enablement change  |
| \`enable\`        | Usually no immediate start         | Configures activation |
| \`disable\`       | Usually no immediate stop          | Removes enablement    |
| \`enable --now\`  | Starts service                     | Enables service       |
| \`disable --now\` | Stops service                      | Disables service      |

## 4. Inspecting service status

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

### Common service states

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

## 5. Listing services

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

## 6. systemd unit files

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

### Example service file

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

## 7. Starting services at boot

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

### 7.2 Common targets

| Target              | Purpose                                |
| ------------------- | -------------------------------------- |
| \`multi-user.target\` | Multi-user, non-graphical system state |
| \`graphical.target\`  | Graphical system state                 |
| \`rescue.target\`     | Rescue environment                     |
| \`emergency.target\`  | Minimal emergency environment          |
| \`reboot.target\`     | System reboot                          |
| \`poweroff.target\`   | System shutdown                        |

Inspect the default target:

\`\`\`bash
systemctl get-default
\`\`\`

A typical server uses:

\`\`\`text
multi-user.target
\`\`\`

### 7.3 Enable an application at boot

\`\`\`bash
sudo systemctl enable myapp.service
\`\`\`

Verify:

\`\`\`bash
systemctl is-enabled myapp.service
\`\`\`

For an enabled unit containing:

\`\`\`ini
[Install]
WantedBy=multi-user.target
\`\`\`

systemd typically creates an enablement symlink under:

\`\`\`text
/etc/systemd/system/multi-user.target.wants/
\`\`\`

### 7.4 Service startup order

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

## 8. Service logs with \`journalctl\`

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

### 8.2 View logs for the current boot

\`\`\`bash
journalctl -b
\`\`\`

Previous boot, if retained:

\`\`\`bash
journalctl -b -1
\`\`\`

### 8.3 Filter by time

\`\`\`bash
journalctl -u nginx --since "1 hour ago"
\`\`\`

\`\`\`bash
journalctl -u nginx \\
  --since "2026-11-13 10:00:00" \\
  --until "2026-11-13 11:00:00"
\`\`\`

### 8.4 Filter by priority

\`\`\`bash
journalctl -p err -b
\`\`\`

Common priorities include:

| Priority  | Meaning                   |
| --------- | ------------------------- |
| \`emerg\`   | Emergency                 |
| \`alert\`   | Immediate action required |
| \`crit\`    | Critical                  |
| \`err\`     | Error                     |
| \`warning\` | Warning                   |
| \`notice\`  | Significant normal event  |
| \`info\`    | Informational             |
| \`debug\`   | Debug                     |

### 8.5 Journal storage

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

## 9. Practical project — Create a custom Python systemd service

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

### Step 2 — Create a dedicated service account

\`\`\`bash
sudo useradd --system --user-group \\
  --home-dir /opt/myapp \\
  --shell /usr/sbin/nologin \\
  myapp
\`\`\`

On some distributions, the \`nologin\` executable may be located elsewhere. Verify its path before creating the account.

### Step 3 — Create the application directory

\`\`\`bash
sudo mkdir -p /opt/myapp
sudo chown root:root /opt/myapp
sudo chmod 755 /opt/myapp
\`\`\`

The application code should be owned by root or a trusted deployment identity, not writable by the runtime service account.

### Step 4 — Create the Python application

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

### Step 5 — Set file permissions

\`\`\`bash
sudo chown root:root /opt/myapp/app.py
sudo chmod 644 /opt/myapp/app.py
\`\`\`

### Step 6 — Create the systemd unit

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

### Step 7 — Reload systemd

\`\`\`bash
sudo systemctl daemon-reload
\`\`\`

This tells systemd to reload unit configuration from disk.

### Step 8 — Start the service

\`\`\`bash
sudo systemctl start myapp
\`\`\`

Verify:

\`\`\`bash
systemctl status myapp
\`\`\`

### Step 9 — Test the health endpoint

\`\`\`bash
curl http://127.0.0.1:8000/health
\`\`\`

Expected:

\`\`\`json
{"status": "healthy"}
\`\`\`

### Step 10 — Inspect logs

\`\`\`bash
sudo journalctl -u myapp -n 30 --no-pager
\`\`\`

Follow logs:

\`\`\`bash
sudo journalctl -u myapp -f
\`\`\`

### Step 11 — Enable startup at boot

\`\`\`bash
sudo systemctl enable myapp
\`\`\`

Verify:

\`\`\`bash
systemctl is-enabled myapp
\`\`\`

Expected:

\`\`\`text
enabled
\`\`\`

### Step 12 — Test restart recovery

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

## 10. Restart policies and graceful shutdown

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

### Graceful shutdown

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

## 11. systemd dependencies and service ordering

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

### 11.2 Service readiness

A service may be running but not ready to serve requests.

For applications that support systemd readiness notification:

\`\`\`ini
Type=notify
\`\`\`

can allow the application to signal readiness using \`sd_notify\`.

Do not configure \`Type=notify\` unless the application actually supports the notification protocol.

For HTTP services, an external health check is often still required.

## 12. Production service security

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

### Secrets management

Avoid placing passwords or API keys directly inside unit files.

Environment variables are also not automatically secret-safe: they may be exposed through process inspection, diagnostic tooling, or configuration access.

For sensitive credentials, consider systemd credentials mechanisms, a cloud secrets manager, and appropriate filesystem access controls.

## 13. Editing existing services safely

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

## 14. Production troubleshooting scenarios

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

### Scenario 2 — \`status=203/EXEC\`

This often indicates systemd could not execute the configured command.

Check:

\`\`\`bash
systemctl cat myapp
ls -l /usr/bin/python3
ls -l /opt/myapp/app.py
\`\`\`

Verify \`ExecStart\` and permissions.

### Scenario 3 — Service enters restart loop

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

### Scenario 4 — Service starts manually but not at boot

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

### Scenario 5 — Port already in use

Symptom:

\`\`\`text
Address already in use
\`\`\`

Inspect:

\`\`\`bash
sudo ss -lntp '( sport = :8000 )'
\`\`\`

Identify the process using the port before deciding whether to stop it or change the application's port.

### Scenario 6 — Service is active but API returns errors

Inspect:

\`\`\`bash
systemctl status myapp
curl -v http://127.0.0.1:8000/health
sudo journalctl -u myapp -n 100 --no-pager
\`\`\`

Check application dependencies, database connectivity, upstream services, and reverse-proxy configuration.

**Remember:** systemd supervises processes; it does not automatically understand application-level correctness.

### Scenario 7 — Service killed due to memory limits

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

## 15. systemd vs Docker vs Kubernetes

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

## 16. Hands-on lab tracker

**Service management lab tracker**

35 practical tasks · Complete these in your own lab.

### Lab 1 — Basic service management

- Identify PID 1

- List running services

- Start and stop a disposable service

- Restart and reload a supported service

- Compare active, enabled and failed states

### Lab 2 — Boot management

- Inspect the default target

- Enable a test service

- Verify enablement symlinks

- Disable the service

- Inspect boot-specific service logs

### Lab 3 — Service logging

- Inspect logs using journalctl -u

- Filter logs by boot and time

- Follow logs in real time

- Inspect error-priority logs

- Check journal disk usage

### Lab 4 — Custom Python service

- Create a dedicated service user

- Write the Python HTTP application

- Create a systemd unit file

- Start and verify the health endpoint

- Enable the service at boot

### Lab 5 — Recovery and dependencies

- Simulate an application crash

- Verify automatic restart

- Inspect restart counters

- Configure service dependencies

- Test graceful shutdown

### Lab 6 — Hardening

- Run the service as non-root

- Configure filesystem protections

- Apply memory and CPU limits

- Run systemd-analyze security

- Verify the service still works

### Lab 7 — Incident response

- Diagnose a failed ExecStart

- Investigate a restart loop

- Diagnose an occupied TCP port

- Investigate service startup at boot

- Write a root cause analysis

## 17. Interview questions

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

## 18. Essential command reference

| Command                          | Purpose                                 |
| -------------------------------- | --------------------------------------- |
| \`systemctl start\`                | Start service                           |
| \`systemctl stop\`                 | Stop service                            |
| \`systemctl restart\`              | Restart service                         |
| \`systemctl reload\`               | Reload configuration                    |
| \`systemctl enable\`               | Configure boot activation               |
| \`systemctl disable\`              | Remove enablement                       |
| \`systemctl enable --now\`         | Enable and start                        |
| \`systemctl status\`               | Inspect service status                  |
| \`systemctl is-active\`            | Check active state                      |
| \`systemctl is-enabled\`           | Check enablement                        |
| \`systemctl list-units\`           | List loaded units                       |
| \`systemctl list-unit-files\`      | List installed unit files               |
| \`systemctl --failed\`             | List failed units                       |
| \`systemctl cat\`                  | Inspect unit definition                 |
| \`systemctl edit\`                 | Create an override                      |
| \`systemctl daemon-reload\`        | Reload unit configuration               |
| \`systemctl show\`                 | Inspect detailed properties             |
| \`systemctl list-dependencies\`    | Inspect dependencies                    |
| \`journalctl -u\`                  | View service logs                       |
| \`journalctl -f\`                  | Follow logs                             |
| \`journalctl -b\`                  | View boot logs                          |
| \`systemd-analyze blame\`          | Inspect unit activation durations       |
| \`systemd-analyze critical-chain\` | Inspect critical boot dependency timing |
| \`systemd-analyze security\`       | Assess unit hardening heuristically     |

## 19. Final capstone — Production service supervision on EC2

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

**Next module: Linux Logging & Monitoring** — \`journalctl\`, \`rsyslog\`, log rotation, \`/var/log\`, \`dmesg\`, \`sar\`, \`vmstat\`, \`iostat\`, performance metrics, alerting, and incident investigation.`;

# Linux Administration Masterclass — Module 32: Linux Automation

Beginner → Intermediate → Advanced → Production DevOps / Cloud Engineering / SRE

**Linux automation is the practice of using scripts, schedules, configuration management, APIs, and infrastructure tools to perform Linux administration tasks consistently, reliably, and with minimal manual intervention.**

For a DevOps Engineer, automation is not simply writing Bash commands into a file. Production automation must also handle errors, validate results, protect credentials, prevent conflicting operations, record what happened, and recover safely when something fails.

Consider an organization operating 100 Linux servers.

Every server needs security updates, monitoring, service configuration, backups, application deployments, and compliance checks.

Performing these operations manually would be slow, inconsistent, and difficult to audit.

With Linux automation, you can express the desired operations as code, review them, test them, and apply them repeatedly across servers.

## The goal of Module 32

By the end of this module, you should be able to automate common Linux tasks using Bash and Python, schedule jobs with cron and systemd timers, configure multiple servers with Ansible, integrate automation with GitHub Actions, and operate reliable automation on AWS EC2.

## Complete module syllabus

| No. | Topic                      | Outcome                                    |
| --- | -------------------------- | ------------------------------------------ |
| 1   | Automation fundamentals    | Understand what and why to automate        |
| 2   | Automation architecture    | Understand control and execution flows     |
| 3   | Bash scripting             | Build reusable automation                  |
| 4   | Script safety              | Implement validation and error handling    |
| 5   | Idempotency                | Make repeated executions safe              |
| 6   | Functions and arguments    | Build modular scripts                      |
| 7   | Files and text processing  | Automate configuration and reports         |
| 8   | Job scheduling             | Use cron and systemd timers                |
| 9   | Service automation         | Manage systemd services                    |
| 10  | Python automation          | Use subprocess, files, and APIs            |
| 11  | Ansible                    | Automate multiple Linux servers            |
| 12  | Infrastructure as Code     | Integrate Terraform and cloud provisioning |
| 13  | AWS automation             | Automate EC2 operations and backups        |
| 14  | Docker automation          | Automate container deployments             |
| 15  | CI/CD automation           | Integrate GitHub Actions                   |
| 16  | Secrets and security       | Protect automation credentials             |
| 17  | Testing and quality        | Verify automation correctness              |
| 18  | Observability              | Monitor automation execution               |
| 19  | Troubleshooting            | Diagnose automation failures               |
| 20  | Production design patterns | Improve reliability and scaling            |
| 21  | Practical labs             | Build real operational skills              |
| 22  | Interview questions        | Prepare for engineering interviews         |
| 23  | Final capstone             | Build a Linux automation framework         |

## 1. What is Linux automation?

Automation replaces or coordinates repetitive manual activities with executable procedures.

Suppose you need to inspect five servers every morning.

Your manual routine might be:

```
ssh server1
df -h
free -h
systemctl status nginx
exit
```

Then repeat the same operations on four more servers.

This creates opportunities for missed checks, inconsistent reporting, and human error.

### 1.1 Automated alternative

```
Automation controller
        |
        +-- Server 1
        +-- Server 2
        +-- Server 3
        +-- Server 4
        +-- Server 5
        |
        v
Collect health information
        |
        v
Validate results
        |
        v
Generate report
        |
        v
Alert when necessary
```

### 1.2 Common Linux tasks that companies automate

| Area               | Automation example                   | Business value                 |
| ------------------ | ------------------------------------ | ------------------------------ |
| User management    | Create approved accounts             | Consistency and access control |
| Package management | Apply tested security updates        | Vulnerability reduction        |
| Service management | Keep required services configured    | Availability                   |
| Monitoring         | Collect health metrics               | Early incident detection       |
| Backups            | Create and verify recovery copies    | Recoverability                 |
| Log management     | Rotate and archive logs              | Capacity management            |
| Security           | Audit permissions and configurations | Compliance                     |
| Deployment         | Release applications consistently    | Faster delivery                |
| Cloud operations   | Provision and configure EC2          | Reproducibility                |
| Incident response  | Gather diagnostics automatically     | Lower recovery time            |

### 1.3 Should everything be automated?

No.

Automation is most valuable when a task is:

- Repeated frequently.
- Well understood.
- Deterministic enough to validate.
- Prone to human error.
- Important for reliability or security.
- Needed consistently across multiple servers.

Irreversible production actions, such as deleting disks or destroying infrastructure, may require human approval and additional safety controls.

**Principle:** Automate predictable work first. Add stronger controls before automating destructive or high-impact decisions.

## 2. Linux automation architecture

A production automation system generally has five stages.

```
                   Trigger
                      |
             +--------+--------+
             |                 |
          Schedule          Git event
             |                 |
             +--------+--------+
                      |
                      v
               Automation logic
                      |
                      v
             Validate conditions
                      |
                      v
               Execute changes
                      |
                      v
               Verify results
                      |
             +--------+--------+
             |                 |
          Success            Failure
             |                 |
         Record state      Alert / rollback
```

### 2.1 Automation components

| Component       | Responsibility                         |
| --------------- | -------------------------------------- |
| Trigger         | Determines when automation runs        |
| Controller      | Coordinates execution                  |
| Target          | Host or service being managed          |
| Desired state   | Specifies expected configuration       |
| Execution logic | Performs necessary operations          |
| Validation      | Proves the operation succeeded         |
| Logging         | Records activity and failures          |
| Recovery        | Handles partial completion or rollback |

### 2.2 Automation approaches

**Imperative automation** describes steps to execute.

Example:

```
sudo apt install -y nginx
sudo systemctl enable --now nginx
```

**Declarative automation** describes the intended final state.

Example using Ansible:

```
- name: Ensure Nginx is installed
  ansible.builtin.package:
    name: nginx
    state: present
```

The declarative tool checks the target and applies changes where necessary.

### 2.3 Compare approaches

| Feature       | Imperative scripts            | Declarative configuration             |
| ------------- | ----------------------------- | ------------------------------------- |
| Expresses     | Operations                    | Desired state                         |
| Control flow  | Explicit                      | Tool-driven with optional logic       |
| Idempotency   | Developer must design it      | Often provided by modules/providers   |
| Best for      | Custom workflows, diagnostics | Repeated infrastructure configuration |
| Typical tools | Bash, Python                  | Ansible, Terraform                    |

In real environments, companies often combine both approaches.

## 3. Bash scripting for Linux automation

Bash is one of the most important tools for Linux administration.

You should be able to write scripts that accept inputs, validate conditions, execute commands, and report errors.

### 3.1 Your first automation script

Create a lab directory:

```
mkdir -p ~/linux-automation
cd ~/linux-automation
```

Create:

```
nano system-info.sh
```

Add:

```
#!/usr/bin/env bash

echo "Linux System Information"
echo "------------------------"

echo "Hostname:"
hostname

echo "Kernel:"
uname -r

echo "Uptime:"
uptime -p

echo "Memory:"
free -h

echo "Disk:"
df -h /
```

Make executable:

```
chmod +x system-info.sh
```

Execute:

```
./system-info.sh
```

### 3.2 What is a shebang?

```
#!/usr/bin/env bash
```

The shebang tells the operating system which interpreter to use when the script is directly executed.

This form resolves Bash using the available environment's executable search path.

For tightly controlled privileged automation, an explicitly selected interpreter path can provide greater predictability.

### 3.3 Bash variables

```
APP_NAME="job-portal"
ENVIRONMENT="production"

echo "$APP_NAME"
echo "$ENVIRONMENT"
```

No spaces are allowed around the assignment operator in ordinary Bash assignments.

### 3.4 Conditional logic

```
if systemctl is-active --quiet nginx; then
    echo "Nginx is active"
else
    echo "Nginx is not active"
fi
```

### 3.5 Loops

```
for service in nginx ssh docker; do
    if systemctl is-active --quiet "$service"; then
        echo "$service: active"
    else
        echo "$service: inactive or unavailable"
    fi
done
```

Service names differ by distribution. For example, SSH commonly uses `ssh` on Ubuntu and `sshd` on Amazon Linux 2023.

### 3.6 Functions

```
check_service() {
    local service="$1"

    if systemctl is-active --quiet "$service"; then
        printf '%s: healthy\n' "$service"
    else
        printf '%s: unhealthy\n' "$service"
        return 1
    fi
}

check_service nginx
```

Functions improve reuse, readability, and testing.

## 4. Error handling and safe scripting

A production script must distinguish success, expected absence, and execution failure.

### 4.1 Exit codes

Linux commands normally communicate status using exit codes.

| Status          | Typical meaning                      |
| --------------- | ------------------------------------ |
| `0`             | Success                              |
| Nonzero         | Error or command-specific condition  |
| `1` from `grep` | No matching lines                    |
| `2` from `grep` | Error under common GNU grep behavior |
| `127`           | Command not found in shell execution |
| `126`           | Command found but could not execute  |

Do not assume all nonzero codes mean exactly the same thing.

### 4.2 Strict Bash options

A commonly used starting point is:

```
set -Eeuo pipefail
```

| Option     | Purpose                                      |
| ---------- | -------------------------------------------- |
| `-e`       | Exit on selected unhandled failures          |
| `-E`       | Propagate ERR traps into supported contexts  |
| `-u`       | Treat unset parameter expansion as an error  |
| `pipefail` | Make pipeline status reflect a failing stage |

Bash `errexit` has important exceptions, particularly within conditional tests, command lists, and some subshell contexts. It is **not** a substitute for explicit error handling. 

[image](https://www.google.com/s2/favicons?domain=https://www.gnu.org\&sz=32)

gnu.org+1



### 4.3 Validate required inputs

```
#!/usr/bin/env bash
set -Eeuo pipefail

: "${BACKUP_SOURCE:?BACKUP_SOURCE must be set}"
: "${BACKUP_DEST:?BACKUP_DEST must be set}"

[[ -d "$BACKUP_SOURCE" ]] || {
    echo "Source directory not found" >&2
    exit 1
}

[[ -d "$BACKUP_DEST" ]] || {
    echo "Destination directory not found" >&2
    exit 1
}
```

### 4.4 Logging functions

```
log() {
    printf '[%s] INFO %s\n' \
        "$(date -u +%FT%TZ)" "$*"
}

error() {
    printf '[%s] ERROR %s\n' \
        "$(date -u +%FT%TZ)" "$*" >&2
}
```

### 4.5 Error traps

```
trap 'echo "Automation failed at line $LINENO" >&2' ERR
```

Traps can help preserve diagnostic context, but their exact behavior depends on Bash execution semantics.

Avoid traps that inadvertently print secrets or run destructive cleanup.

### 4.6 Prevent simultaneous executions

Suppose a backup job runs every hour, but one execution takes 90 minutes.

Without concurrency protection:

```
10:00 backup starts
11:00 another backup starts
11:30 first backup completes
12:00 third backup starts
```

This may cause resource contention or inconsistent backup operations.

Use a lock:

```
exec 9>/tmp/automation-demo.lock

if ! flock -n 9; then
    echo "Another execution is running" >&2
    exit 1
fi
```

For a privileged system service, use a trusted lock location with appropriate ownership rather than an attacker-writable shared path.

### 4.7 Safe temporary files

```
TEMP_FILE="$(mktemp)"
trap 'rm -f -- "$TEMP_FILE"' EXIT
```

Avoid predictable temporary filenames.

### 4.8 Dry-run mode

For potentially destructive automation, implement a mode that reports intended actions without executing them.

Example:

```
DRY_RUN="${DRY_RUN:-true}"

if [[ "$DRY_RUN" == "true" ]]; then
    echo "Would restart nginx"
else
    sudo systemctl restart nginx
fi
```

A dry run is useful only when it accurately models the actions that would occur. Test it carefully.

## 5. Idempotency — The foundation of reliable automation

**Idempotency means executing an operation repeatedly produces the same intended end state, without repeatedly creating unwanted changes.**

### 5.1 Non-idempotent example

```
echo "APP_ENV=production" >> /etc/myapp.conf
```

Every execution appends another entry.

After three runs:

```
APP_ENV=production
APP_ENV=production
APP_ENV=production
```

### 5.2 Idempotent example

For a simple one-setting lab file:

```
CONFIG="$HOME/linux-automation/app.env"

if [[ ! -f "$CONFIG" ]]; then
    printf 'APP_ENV=production\n' > "$CONFIG"
fi
```

This avoids duplicate creation, but it does **not** correct a file containing the wrong value.

A stronger desired-state approach validates and replaces managed content when necessary:

```
CONFIG="$HOME/linux-automation/app.env"
EXPECTED='APP_ENV=production'

if [[ ! -f "$CONFIG" ]] ||
   [[ "$(cat "$CONFIG")" != "$EXPECTED" ]]; then
    printf '%s\n' "$EXPECTED" > "$CONFIG"
fi
```

This example assumes the file is entirely owned by the automation and contains only this one managed setting.

Don't overwrite a real production configuration containing other settings.

### 5.3 Idempotency vs safe retries

These concepts are related but different.

| Concept        | Meaning                                                                    |
| -------------- | -------------------------------------------------------------------------- |
| Idempotency    | Repetition produces the intended state without unwanted additional effects |
| Retry          | Repeat an operation after failure                                          |
| Reconciliation | Compare actual and desired state and correct differences                   |
| Transaction    | Group changes with defined consistency/commit semantics                    |
| Rollback       | Return to a known acceptable state after failure                           |

A deployment script might be idempotent with respect to creating a directory but not with respect to sending an email notification or applying a database migration.

### 5.4 Why retries can be dangerous

Imagine an automated API request:

```
Create payment
       |
Network timeout
       |
Retry create payment
```

If the original request completed but its response was lost, a retry could create a second payment.

Similar problems occur in provisioning, notifications, and infrastructure mutations.

For APIs that support it, use idempotency keys, operation identifiers, and status verification.

### 5.5 Ansible and Terraform

Ansible modules typically compare current and desired configuration and apply changes when necessary.

Terraform works toward a declared infrastructure configuration through a plan/apply workflow.

Neither is magically safe from all side effects: poorly written tasks, external commands, provider behavior, and changes outside managed state can still cause problems.

## 6. Arguments, configuration, and reusable scripts

A production script should not require source-code edits whenever a hostname or threshold changes.

### 6.1 Positional parameters

```
#!/usr/bin/env bash
set -Eeuo pipefail

if (( $# != 2 )); then
    echo "Usage: $0 HOSTNAME PORT" >&2
    exit 2
fi

HOST="$1"
PORT="$2"

printf 'Host: %s\nPort: %s\n' "$HOST" "$PORT"
```

Run:

```
./script.sh localhost 8080
```

### 6.2 Flags with `getopts`

```
#!/usr/bin/env bash
set -Eeuo pipefail

HOST="127.0.0.1"
PORT="8080"

while getopts ":h:p:" opt; do
    case "$opt" in
        h) HOST="$OPTARG" ;;
        p) PORT="$OPTARG" ;;
        *)
            echo "Usage: $0 [-h host] [-p port]" >&2
            exit 2
            ;;
    esac
done

printf 'Checking %s:%s\n' "$HOST" "$PORT"
```

### 6.3 Configuration precedence

A useful design is:

```
Command-line arguments
       |
Environment variables
       |
Configuration file
       |
Safe defaults
```

This is an application-level design choice, not a universal Bash rule.

For safety-critical settings such as target AWS account, production environment, or destructive-action scope, require explicit validation rather than relying on ambiguous defaults.

## 7. Automating files, logs, and system reports

Linux text-processing commands become powerful when used in automation.

### 7.1 Find large log files

```
sudo find /var/log \
  -type f \
  -size +100M \
  -print
```

This is a read-only diagnostic.

### 7.2 Count application errors

```
grep -c 'ERROR' application.log
```

For structured logs, use the appropriate parser instead of guessing field positions.

### 7.3 Generate a report automatically

Create `disk-report.sh`:

```
#!/usr/bin/env bash
set -Eeuo pipefail

REPORT_DIR="$HOME/linux-automation/reports"
mkdir -p "$REPORT_DIR"

umask 077

TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
REPORT="$REPORT_DIR/disk-$TIMESTAMP.txt"

{
    printf 'Disk Report\n'
    printf 'Generated: %s\n' "$(date -u +%FT%TZ)"
    printf 'Hostname: %s\n\n' "$(hostname)"

    df -h
    printf '\nInode usage:\n'
    df -i

} > "$REPORT"

printf 'Report written: %s\n' "$REPORT"
```

Run:

```
chmod +x disk-report.sh
./disk-report.sh
```

### 7.4 Understand report reliability

For production, improve this script with:

- Explicit output location and ownership.
- Locking for concurrent executions.
- Temporary file plus atomic rename.
- Retention policy.
- Alerting on failure.
- Storage-capacity checks.
- Machine-readable metrics when appropriate.

### 7.5 Why not automate log deletion with `rm -rf`?

Log files can be required for incident response, debugging, and audits.

Deleting an active log file may also fail to reclaim its blocks while a process keeps it open.

Use reviewed retention policies and tools such as `logrotate` or journald's supported retention controls.

## 8. Job scheduling with cron

Automation can be triggered manually, by an event, or according to a schedule.

Cron is a traditional Linux scheduler.

### 8.1 Cron structure

```
minute hour day-of-month month day-of-week command
```

Example:

```
0 2 * * * /usr/local/bin/backup.sh
```

This requests execution at 02:00 each day according to the scheduler's time configuration.

### 8.2 Common schedules

| Expression    | Meaning                             |
| ------------- | ----------------------------------- |
| `* * * * *`   | Every minute                        |
| `*/5 * * * *` | Every five minutes                  |
| `0 * * * *`   | At the start of each hour           |
| `0 2 * * *`   | Daily at 02:00                      |
| `0 9 * * 1`   | Mondays at 09:00                    |
| `0 0 1 * *`   | First day of each month at midnight |

### 8.3 Manage user crontab

```
crontab -l
```

```
crontab -e
```

### 8.4 Inspect cron service

On Ubuntu:

```
systemctl status cron
```

On Amazon Linux 2023, a common implementation is:

```
systemctl status crond
```

### 8.5 The cron environment problem

A command that works in your terminal may fail in cron.

Why?

Cron often runs with a limited environment.

Your shell's aliases, virtual-environment activation, working directory, and interactive PATH settings may not be available.

For reliability, use explicit paths:

```
0 2 * * * /usr/bin/bash /opt/automation/backup.sh
```

And ensure the script selects its own working directory and configuration.

### 8.6 Prevent overlapping cron jobs

A controlled pattern:

```
0 * * * * /usr/bin/flock -n /run/lock/my-report.lock /usr/local/bin/my-report.sh
```

The lock directory and permissions must suit the executing identity.

A cron job that loses the lock and exits successfully without completing required work can hide a missed execution. Ensure skipped runs are observable when scheduling guarantees matter.

## 9. systemd timers — Modern Linux scheduling

systemd timers integrate scheduled automation with systemd services, logging, resource controls, and service management.

### 9.1 Cron vs systemd timers

| Feature                        | Cron                      | systemd timer                     |
| ------------------------------ | ------------------------- | --------------------------------- |
| Calendar scheduling            | Yes                       | Yes                               |
| Monotonic scheduling           | Not its primary model     | Supported                         |
| Service dependency integration | Limited                   | Native                            |
| Journal integration            | Environment-dependent     | Native                            |
| Resource controls              | External mechanisms       | Native service cgroups            |
| Missed-run handling            | Scheduler-dependent       | `Persistent=` for calendar timers |
| Randomized scheduling          | Implementation-dependent  | Supported                         |
| Best use                       | Simple scheduled commands | Managed Linux service jobs        |

### 9.2 Create a systemd service

Assume this script exists and is executable:

```
/usr/local/sbin/disk-report.sh
```

Create:

```
sudo nano /etc/systemd/system/disk-report.service
```

```
[Unit]
Description=Generate Linux disk report

[Service]
Type=oneshot
User=root
ExecStart=/usr/local/sbin/disk-report.sh
```

Use a dedicated non-root service identity when elevated permissions are unnecessary. The report script's output path must be writable by that identity.

### 9.3 Create the timer

```
sudo nano /etc/systemd/system/disk-report.timer
```

```
[Unit]
Description=Run daily disk report

[Timer]
OnCalendar=*-*-* 02:00:00
Persistent=true
RandomizedDelaySec=5min
Unit=disk-report.service

[Install]
WantedBy=timers.target
```

### 9.4 What these settings mean

- `OnCalendar=` defines the recurring schedule.
- `Persistent=true` supports a catch-up activation after an eligible missed calendar execution while the timer was inactive.
- `RandomizedDelaySec=` distributes execution within an additional delay window.
- `Unit=` selects the service to activate.

The systemd manual documents the relationship among calendar scheduling, persistent timers, randomized delay, and accuracy windows. 

[image](https://www.google.com/s2/favicons?domain=https://freedesktop.org\&sz=32)

freedesktop.org



### 9.5 Enable

```
sudo systemctl daemon-reload
sudo systemctl enable --now disk-report.timer
```

Inspect:

```
systemctl list-timers --all
```

```
systemctl status disk-report.timer
```

### 9.6 Execute once manually

```
sudo systemctl start disk-report.service
```

Inspect:

```
sudo journalctl -u disk-report.service -n 100
```

### 9.7 Validate the next schedule

```
systemd-analyze calendar '*-*-* 02:00:00'
```

### 9.8 An important scheduling limitation

`Persistent=true` does not mean every missed execution is replayed individually.

In addition, a timer normally does not launch multiple simultaneous instances of an already active corresponding service.

For tasks where every event must be processed, use a durable job queue rather than assuming a periodic scheduler provides exact once-only execution.

## 10. Automating Linux services with systemd

A common automation requirement is ensuring a service is installed, enabled, running, and correctly configured.

### 10.1 Manual operations

```
sudo systemctl enable --now nginx
```

```
systemctl is-active nginx
```

```
systemctl is-enabled nginx
```

### 10.2 Safe service check script

```
#!/usr/bin/env bash
set -Eeuo pipefail

SERVICE="${1:-nginx}"

if ! systemctl cat "$SERVICE" >/dev/null 2>&1; then
    echo "Unknown or unavailable service: $SERVICE" >&2
    exit 2
fi

if systemctl is-active --quiet "$SERVICE"; then
    echo "$SERVICE is running"
else
    echo "$SERVICE is not active" >&2
    exit 1
fi
```

Notice that this script **reports the problem instead of blindly restarting the service**.

### 10.3 Should every failed service be restarted automatically?

Not necessarily.

A failed service may indicate:

- Wrong credentials.
- Invalid configuration.
- Disk exhaustion.
- Database unavailability.
- Missing mount.
- Memory exhaustion.
- Failed deployment.

Repeated restarts may create a restart loop, hide the original failure, or increase pressure.

Configure justified restart policies and validate the underlying service health.

### 10.4 Configuration changes

A good sequence for an Nginx configuration update:

```
Prepare new configuration
        |
Compare with current version
        |
Validate syntax: nginx -t
        |
Apply controlled reload
        |
Verify HTTP health
        |
Monitor errors
        |
Rollback if necessary
```

This is a better automation pattern than copying a file and restarting Nginx unconditionally.

## 11. Python automation

Bash excels at combining Linux commands.

Python becomes useful when automation requires more complex logic, structured data, APIs, retries, or maintainable application code.

### 11.1 Bash vs Python

| Task                                | Usually a good starting point |
| ----------------------------------- | ----------------------------- |
| Execute a few Linux commands        | Bash                          |
| Inspect a log with grep/awk         | Bash                          |
| Read and validate JSON              | Python or `jq`                |
| Call a REST API                     | Python                        |
| Handle complex retry logic          | Python                        |
| Create reusable automation packages | Python                        |
| Manage many structured records      | Python                        |
| Coordinate system utilities         | Either                        |

### 11.2 Execute commands safely using Python

```
import subprocessresult = subprocess.run(    ["systemctl", "is-active", "nginx"],    capture_output=True,    text=True,    check=False,    timeout=10,)print("Exit code:", result.returncode)print("Output:", result.stdout.strip())
```

### 11.3 Why avoid `shell=True`?

This pattern is dangerous when the command contains untrusted input:

```
subprocess.run(    f"grep {user_input} /var/log/myapp.log",    shell=True,)
```

A malicious input can alter what the shell executes.

Prefer argument arrays and explicit validation.

### 11.4 Python server health-check utility

Create `health_check.py`:

```
#!/usr/bin/env python3import argparseimport jsonimport sysimport urllib.errorimport urllib.requestfrom datetime import datetime, timezonedef check(url: str, timeout: float) -> dict:    checked_at = datetime.now(        timezone.utc    ).isoformat()    try:        with urllib.request.urlopen(            url, timeout=timeout        ) as response:            status = response.status            return {                "timestamp": checked_at,                "url": url,                "status": status,                "healthy": 200 <= status < 300,            }    except (        urllib.error.URLError,        TimeoutError,        ValueError,    ) as exc:        return {            "timestamp": checked_at,            "url": url,
```

### 11.5 Execute

```
python3 health_check.py \
  --url http://127.0.0.1:8000/health
```

Example successful output:

```
{
  "timestamp": "2026-11-29T10:00:00+00:00",
  "url": "http://127.0.0.1:8000/health",
  "status": 200,
  "healthy": true
}
```

This timestamp is illustrative.

### 11.6 Production security considerations

This is suitable for trusted endpoints.

For a general-purpose service, avoid allowing arbitrary untrusted users to supply URLs because that could facilitate requests to sensitive internal services.

Production improvements:

- Restrict permitted destinations.
- Define an explicit retry policy.
- Measure response latency.
- Identify non-200 success semantics if needed.
- Emit structured monitoring metrics.
- Avoid logging sensitive URLs or response bodies.

## 12. Ansible — Automate multiple Linux servers

Ansible is a configuration-management and automation tool commonly used to manage Linux hosts over SSH.

Its main components are:

- Inventory.
- Managed hosts.
- Modules.
- Playbooks.
- Variables.
- Roles.
- Handlers.
- Privilege escalation.

### 12.1 Ansible architecture

```
            Automation controller
                    |
               Ansible
                    |
           Inventory + Playbook
                    |
             SSH connections
                    |
         +----------+----------+
         |          |          |
      Ubuntu 1   Ubuntu 2   Amazon Linux
         |          |          |
      Nginx      Nginx      Nginx
```

### 12.2 Install Ansible

On an Ubuntu automation controller, an introductory lab setup is:

```
sudo apt update
sudo apt install -y ansible
```

For reproducible production automation, manage Ansible and collection versions in a controlled Python environment or automation execution environment.

The managed Linux hosts usually need suitable SSH access and an available Python interpreter for ordinary Python-based modules.

### 12.3 Inventory example

Create `inventory.ini`:

```
[webservers]
web1 ansible_host=192.0.2.10 ansible_user=ubuntu
web2 ansible_host=192.0.2.11 ansible_user=ubuntu

[amazon_linux]
worker1 ansible_host=192.0.2.12 ansible_user=ec2-user
```

These are documentation IP addresses, not real server endpoints.

For actual AWS private addresses, use reachable networking, VPN, approved bastion/SSM workflows, or an appropriate dynamic inventory arrangement.

### 12.4 Test connectivity

```
ansible -i inventory.ini all \
  -m ansible.builtin.ping
```

Ansible's `ping` module validates Ansible execution connectivity and Python availability. It is not an ICMP network ping.

### 12.5 Your first playbook

Create `nginx.yml`:

```
---
- name: Configure Nginx servers
  hosts: webservers
  become: true

  tasks:
    - name: Install Nginx
      ansible.builtin.package:
        name: nginx
        state: present

    - name: Ensure Nginx is enabled and running
      ansible.builtin.service:
        name: nginx
        enabled: true
        state: started
```

Run:

```
ansible-playbook \
  -i inventory.ini \
  nginx.yml
```

### 12.6 Understand the playbook

| Field                     | Meaning                                             |
| ------------------------- | --------------------------------------------------- |
| `hosts`                   | Target inventory group                              |
| `become`                  | Privilege escalation                                |
| `tasks`                   | Operations to execute                               |
| `ansible.builtin.package` | Package state management                            |
| `ansible.builtin.service` | Service state management                            |
| `state: present`          | Ensure package exists                               |
| `state: started`          | Ensure service is running                           |
| `enabled: true`           | Enable startup according to service manager support |

### 12.7 Idempotency demonstration

Run the playbook twice.

On the first run, Ansible may install Nginx and enable the service.

On the second run, if the host already matches the requested state, the relevant tasks should report no further changes.

This is a core advantage of using state-aware modules instead of blindly repeating installation and restart commands.

### 12.8 Handlers

Handlers execute when notified by tasks that report changes.

Example:

```
tasks:
  - name: Deploy Nginx configuration
    ansible.builtin.template:
      src: nginx.conf.j2
      dest: /etc/nginx/conf.d/app.conf
      owner: root
      group: root
      mode: "0644"
      validate: "/usr/sbin/nginx -t -c %s"
    notify: Reload Nginx

handlers:
  - name: Reload Nginx
    ansible.builtin.service:
      name: nginx
      state: reloaded
```

For Nginx, validation through a temporary alternate main configuration can be unsuitable for a single included site file. A production implementation should validate the resulting complete configuration in a controlled way before reload.

Handlers, check mode, and desired-state execution are documented in the official Ansible playbook guide. 

[image](https://www.google.com/s2/favicons?domain=https://docs.ansible.com\&sz=32)

Ansible Community Documentation+1



### 12.9 Test before applying

Syntax check:

```
ansible-playbook \
  -i inventory.ini \
  nginx.yml \
  --syntax-check
```

Check mode:

```
ansible-playbook \
  -i inventory.ini \
  nginx.yml \
  --check --diff
```

Check mode is not a perfect execution simulation. Some modules cannot predict changes accurately without making them.

### 12.10 Rolling changes

For an application served by multiple hosts, avoid restarting every instance simultaneously.

A playbook can use:

```
serial: 1
```

to operate on one host at a time.

Combine this with load-balancer draining, readiness checks, health validation, and rollback procedures.

## 13. Terraform and Infrastructure as Code

Terraform and Ansible solve related but different problems.

Terraform is commonly used to provision and manage infrastructure resources.

Ansible is commonly used to configure operating systems and installed software.

### 13.1 Relationship

```
Terraform
   |
   +-- Creates VPC
   +-- Creates security groups
   +-- Creates EC2
   +-- Creates EBS
   |
   v
Ansible
   |
   +-- Installs packages
   +-- Configures users
   +-- Configures Nginx
   +-- Deploys service configuration
   |
   v
GitHub Actions
   |
   +-- Runs application tests
   +-- Builds images
   +-- Deploys approved releases
```

### 13.2 Terraform vs Ansible

| Feature         | Terraform                      | Ansible                                    |
| --------------- | ------------------------------ | ------------------------------------------ |
| Primary purpose | Infrastructure lifecycle       | Configuration and task automation          |
| State model     | Maintains infrastructure state | Usually evaluates live target state        |
| Typical target  | AWS APIs, cloud resources      | Linux hosts and services                   |
| Language        | HCL                            | YAML playbooks                             |
| Example         | Provision EC2                  | Install and configure Nginx                |
| Rollback        | Requires planned state changes | Requires appropriate reverse configuration |

### 13.3 Common workflow

```
terraform fmt -check
terraform validate
terraform plan
```

Review the plan before applying:

```
terraform apply
```

Terraform configuration and state can contain sensitive data. Use approved remote state, access controls, encryption, and locking.

### 13.4 Why combine them?

Terraform can create a server without needing to know every application package detail.

Ansible can configure that server without manually creating it.

CI/CD can release the application without rebuilding the entire infrastructure.

Separating responsibilities improves maintainability when the interfaces between tools are clearly defined.

## 14. AWS EC2 automation

AWS automation commonly uses:

- AWS CLI.
- AWS SDKs such as Boto3.
- IAM roles.
- EC2 user data.
- Systems Manager.
- EventBridge Scheduler.
- Lambda.
- AWS Backup.
- Terraform and Ansible.

### 14.1 EC2 user data

EC2 user data can initialize an instance during supported startup phases.

Example for Amazon Linux 2023:

```
#!/bin/bash
set -euo pipefail

dnf install -y nginx
systemctl enable --now nginx
```

This can be supplied as Linux cloud-init user data when creating an appropriate EC2 instance.

**Important:** Conventional shell-script user data usually runs only on first boot by default. Do not assume it reruns every reboot.

For ongoing configuration reconciliation, use appropriate configuration management or a dedicated systemd service.

### 14.2 cloud-init troubleshooting

```
cloud-init status --long
```

```
sudo tail -n 100 /var/log/cloud-init-output.log
```

```
sudo tail -n 100 /var/log/cloud-init.log
```

### 14.3 AWS CLI automation

Inspect identity:

```
aws sts get-caller-identity
```

List running EC2 instance IDs in a selected region:

```
aws ec2 describe-instances \
  --region ap-south-1 \
  --filters \
  "Name=instance-state-name,Values=running" \
  --query \
  'Reservations[].Instances[].InstanceId' \
  --output text
```

This is a read-only operation for an appropriately authorized identity.

### 14.4 Boto3 example

```
import boto3ec2 = boto3.client(    "ec2",    region_name="ap-south-1",)paginator = ec2.get_paginator(    "describe_instances")for page in paginator.paginate(    Filters=[        {            "Name": "instance-state-name",            "Values": ["running"],        }    ]):    for reservation in page["Reservations"]:        for instance in reservation["Instances"]:            print(instance["InstanceId"])
```

This example handles pagination rather than assuming a single API response contains every instance.

### 14.5 Security

For applications running on EC2, prefer narrowly scoped IAM instance roles over long-lived AWS credentials stored in scripts.

For CI/CD, use short-lived federated credentials where supported.

### 14.6 AWS Systems Manager

Systems Manager can help execute approved commands and automation documents across managed EC2 instances.

It can reduce dependence on broadly exposed SSH access.

Its operation still requires appropriate agent/connectivity setup, IAM permissions, logging, and change controls.

### 14.7 Safe cloud automation

For operations such as stopping instances or removing volumes:

1. Identify resources explicitly.
2. Validate account and Region.
3. Confirm resource tags and ownership.
4. Produce a preview of intended actions.
5. Require approval when appropriate.
6. Apply with limited permissions.
7. Verify the actual results.
8. Record audit evidence.

Do not automate destructive changes based solely on broad name-pattern matching.

## 15. Docker and container deployment automation

A container deployment can be automated through Bash, Compose, Ansible, or a CI/CD system.

### 15.1 Deployment workflow

```
Fetch approved image
          |
Verify image reference
          |
Prepare configuration
          |
Start candidate container
          |
Run readiness checks
          |
Switch traffic
          |
Monitor release
          |
Retire previous version
```

### 15.2 A basic standalone-container deployment

On a dedicated lab host, you might:

```
docker pull IMAGE_REFERENCE
```

```
docker run -d \
  --name candidate-app \
  -p 127.0.0.1:18000:8000 \
  IMAGE_REFERENCE
```

Then verify:

```
curl -fsS \
  http://127.0.0.1:18000/health
```

Only after validating the candidate should the deployment route traffic to it.

This is a conceptual rollout, not a complete implementation of atomic cutover.

### 15.3 Why stop/remove/start is risky

This deployment sequence:

```
Stop old application
Remove old application
Pull new image
Start new application
```

can cause avoidable downtime and leave no running application if the new release fails.

Safer approaches include:

- Blue-green deployments.
- Rolling deployments.
- Candidate health verification.
- Reversible reverse-proxy routing.
- Retaining known-good images.

### 15.4 Docker Compose automation

```
docker compose config --quiet
```

```
docker compose pull
```

```
docker compose up -d
```

```
docker compose ps
```

Treat successful Compose execution as only one stage. Verify the actual application after deployment.

## 16. CI/CD automation with GitHub Actions

GitHub Actions can trigger Linux automation when code changes, on manual invocation, or on a configured schedule.

### 16.1 Typical pipeline

```
Git push
   |
   v
GitHub Actions runner
   |
   +-- Validate shell scripts
   +-- Run Python tests
   +-- Validate Ansible
   +-- Build container images
   |
   v
Deployment approval
   |
   v
AWS authentication
   |
   v
Deploy approved artifact
   |
   v
Health checks and monitoring
```

### 16.2 Example automation validation workflow

Create:

```
.github/workflows/validate.yml
```

```
name: Linux Automation Validation

on:
  push:
    branches: [main]
  pull_request:
  workflow_dispatch:

permissions:
  contents: read

jobs:
  validate:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Check Bash syntax
        run: |
          find scripts -type f -name '*.sh' -print0 |
          xargs -0 -r -n1 bash -n

      - name: Check Python syntax
        run: |
          python3 -m compileall -q python

      - name: Run Python tests
        run: |
          python3 -m unittest discover \
            -s tests \
            -p 'test_*.py'
```

This assumes the repository has the stated directories and tests.

In a mature workflow, pin reviewed actions to immutable commit SHAs and manage runner/tool versions.

### 16.3 AWS OIDC

For GitHub Actions deployments, use an AWS IAM role that trusts an appropriately restricted GitHub OIDC identity.

The workflow can request a short-lived token and exchange it for authorized AWS credentials, avoiding the need to store permanent AWS access keys in repository secrets.

The trust policy should restrict repository, branch or environment identity according to the intended deployment scope. 

[image](https://www.google.com/s2/favicons?domain=https://docs.github.com\&sz=32)

GitHub Docs



### 16.4 Separate CI from CD

| CI                 | CD                           |
| ------------------ | ---------------------------- |
| Validate code      | Deploy approved artifacts    |
| Run tests          | Apply rollout strategy       |
| Check security     | Verify production health     |
| Build artifacts    | Manage environment promotion |
| Produce provenance | Support rollback             |

A failed test must prevent promotion.

A successful build alone must not automatically be interpreted as a successful deployment.

## 17. Security in Linux automation

Automation often operates with elevated permissions, making security especially important.

### 17.1 Principle of least privilege

Give automation only the permissions necessary to perform its tasks.

For example, a disk-health reporter may only require read access to selected system information.

It should not automatically run as root merely because it is scheduled by systemd.

### 17.2 Credential management

Avoid:

```
AWS_SECRET_ACCESS_KEY="real-secret"
```

inside scripts or repositories.

Use:

- IAM roles for EC2.
- OIDC for supported CI/CD workflows.
- Approved secret-management services.
- Short-lived credentials.
- Restricted service identities.

### 17.3 Avoid shell injection

Dangerous:

```
eval "$USER_INPUT"
```

Safer pattern:

```
command -- "$VALIDATED_ARGUMENT"
```

Not every program supports `--`, but use explicit argument separation where supported.

Never treat untrusted input as executable shell syntax.

### 17.4 Protect log output

Automation logs can accidentally expose:

- Access tokens.
- Environment variables.
- SSH keys.
- Database connection strings.
- Internal addresses.
- Sensitive file contents.

Use minimal, structured logging and redact sensitive fields.

### 17.5 Deployment approvals

High-impact actions should be protected by appropriate controls:

```
Developer change
      |
Code review
      |
Automated tests
      |
Deployment approval
      |
Restricted credentials
      |
Production change
```

### 17.6 Supply chain security

Automation scripts depend on tools, packages, plugins, and remote services.

Avoid patterns such as running an unreviewed remote script directly through a privileged shell.

For production:

- Verify source and publisher.
- Pin versions.
- Review changes.
- Control dependencies.
- Scan artifacts.
- Record provenance.
- Keep the automation runner patched.

## 18. Testing Linux automation

A script that works once on one machine is not necessarily production-ready.

### 18.1 Test categories

| Test             | Purpose                                 |
| ---------------- | --------------------------------------- |
| Syntax test      | Detect malformed code                   |
| Static analysis  | Identify risky patterns                 |
| Unit test        | Verify functions and transformations    |
| Integration test | Verify interaction with real components |
| Idempotency test | Check repeated execution behavior       |
| Failure test     | Verify recovery from expected problems  |
| Security test    | Validate permission and secret handling |
| Rollback test    | Confirm recovery from failed changes    |

### 18.2 Bash syntax checking

```
bash -n scripts/backup.sh
```

This validates parsing but does not execute the script.

### 18.3 ShellCheck

Where installed:

```
shellcheck scripts/backup.sh
```

ShellCheck can detect many common quoting, expansion, and shell scripting mistakes.

It cannot prove the business logic is correct.

### 18.4 Python testing

Use `unittest` or `pytest`.

For example:

```
# calculator.pydef usage_percent(used, total):    if total <= 0:        raise ValueError("total must be positive")    return used / total * 100
```

A test:

```
# test_calculator.pyimport unittestfrom calculator import usage_percentclass UsageTests(unittest.TestCase):    def test_usage(self):        self.assertEqual(            usage_percent(50, 200),            25.0,        )    def test_invalid_total(self):        with self.assertRaises(ValueError):            usage_percent(50, 0)if __name__ == "__main__":    unittest.main()
```

Execute:

```
python3 -m unittest -v test_calculator.py
```

### 18.5 Testing system configuration

For Nginx:

```
sudo nginx -t
```

For systemd units:

```
systemd-analyze verify \
  /etc/systemd/system/myjob.service
```

For Ansible:

```
ansible-playbook playbook.yml --syntax-check
```

For Terraform:

```
terraform validate
```

### 18.6 Test failures deliberately

On a disposable environment, simulate:

- Missing input file.
- Unreachable API.
- Expired credential.
- Invalid service name.
- Insufficient permissions.
- Already-running automation job.
- Disk full.
- Application readiness failure.

Verify that the automation exits appropriately and does not falsely report success.

## 19. Monitoring automation and handling failures

Production automation is a system that itself needs monitoring.

### 19.1 Automation health metrics

| Metric                    | Why it matters                      |
| ------------------------- | ----------------------------------- |
| Last execution time       | Detect missing runs                 |
| Last successful run       | Detect stale automation             |
| Execution duration        | Detect slowdowns                    |
| Success/failure count     | Measure reliability                 |
| Retries                   | Detect unstable dependencies        |
| Current job state         | Detect stuck executions             |
| Output artifact freshness | Verify useful work occurred         |
| Target coverage           | Detect servers that were skipped    |
| Recovery success          | Confirm rollback or restore ability |

### 19.2 Observability architecture

```
Automation job
      |
      +-- Structured logs
      +-- Exit status
      +-- Duration
      +-- Output validity
      |
      v
Monitoring system
      |
      +-- Dashboard
      +-- Failure alert
      +-- Missing-run alert
      +-- Performance alert
      |
      v
Engineer / Runbook
```

### 19.3 Why job success isn't enough

Imagine:

```
Backup script exit code: 0
Backup file: 0 bytes
Restore test: failed
```

The scheduler ran, and the process reported success, but the task did not meet its objective.

Monitor outcomes rather than only process execution.

### 19.4 Retries with exponential backoff

A robust API automation job may retry temporary failures using increasing delays.

Example:

```
Attempt 1
   |
   +-- Temporary failure
   |
Wait 2 seconds
   |
Attempt 2
   |
   +-- Temporary failure
   |
Wait 4 seconds
   |
Attempt 3
```

Use a maximum retry count and timeout.

For distributed systems, add jitter to reduce synchronized retry storms.

Do not retry authentication failures, permanent validation errors, or non-idempotent operations blindly.

## 20. Production troubleshooting scenarios

### Scenario 1 — Script works manually but fails under cron

**Symptoms:** No output file appears after the scheduled time.

**Possible causes:** Different PATH, different working directory, missing environment variables, wrong permissions.

**Diagnosis:**

```
crontab -l
```

```
command -v python3
```

Inspect scheduler logs.

**Fix:** Use explicit paths, controlled configuration, and the correct execution identity.

**Prevention:** Test under the actual scheduler environment.

### Scenario 2 — systemd timer is active but the job never completes

Check:

```
systemctl list-timers --all
```

```
systemctl status myjob.timer
```

```
systemctl status myjob.service
```

```
journalctl -u myjob.service -n 100
```

Possible causes include a long-running service, failed command, timeout, missing dependency, or unhandled lock contention.

### Scenario 3 — Ansible reports unreachable hosts

Possible causes:

- Incorrect inventory IP.
- Wrong SSH username.
- Invalid private key.
- Port 22 blocked.
- Routing or DNS failure.
- Remote host unavailable.

Test network and SSH before changing the playbook.

```
ssh -vvv -i ~/.ssh/lab-key \
  ubuntu@SERVER_IP
```

### Scenario 4 — Ansible playbook runs successfully but nothing changes

This may be expected idempotent behavior.

Alternatively, the playbook may be targeting the wrong inventory group or using a conditional that skips tasks.

Inspect:

```
ansible-playbook \
  -i inventory.ini \
  playbook.yml \
  --list-hosts
```

Review task output, conditions, and target state.

### Scenario 5 — GitHub Actions reports success but the site is down

Possible causes:

- Deployment script exits zero despite errors.
- Container starts but crashes later.
- Wrong image version deployed.
- Incorrect exposed port.
- Nginx upstream mismatch.
- No readiness gate.

**Fix:** Validate application health and deployed artifact identity before reporting deployment success.

### Scenario 6 — AWS automation receives AccessDenied

Check the executing AWS identity:

```
aws sts get-caller-identity
```

Review the action, target resource, IAM policy, resource policy, permissions boundary, and any relevant organization policy.

Do not fix an `AccessDenied` by granting unrestricted administrator permissions.

### Scenario 7 — Backup automation creates duplicate backups or conflicting jobs

Possible root cause: overlapping schedules and missing locking.

Use concurrency control, distinct run identifiers, atomic output handling, and monitoring.

### Scenario 8 — Automation deletes the wrong files

Potential root causes:

- Unvalidated path variable.
- Unexpected glob expansion.
- Wrong working directory.
- Incorrect production environment selection.
- Missing dry-run and approval.

For destructive automation, validate the exact resource set and maintain recoverable copies.

### Scenario 9 — Automated package updates break an application

Possible causes:

- Dependency incompatibility.
- Unreviewed major-version update.
- Service restart during traffic.
- Configuration changes.
- Kernel update requiring reboot.

**Prevention:** Staged testing, update windows, rollout groups, backups, and known-good rollback paths.

### Scenario 10 — A retry makes an incident worse

Suppose a deployment fails because the disk is full.

The automation retries the entire image download repeatedly.

This can consume more storage and increase load.

**Lesson:** Classify failures before retrying. Not all failures are transient.

## 21. Hands-on Linux automation labs

Complete these labs in order, preferably using a disposable Ubuntu or Amazon Linux 2023 VM and test AWS resources.

### Lab 1 — Automation fundamentals

**Beginner**

- Identify five repetitive Linux tasks
- Classify them as imperative or declarative
- Describe triggers and targets
- Define verification criteria
- Identify automation risks

### Lab 2 — Bash foundations

**Beginner**

- Create an executable Bash script
- Use variables and quoting
- Implement conditionals
- Implement loops and functions
- Produce a reusable health report

### Lab 3 — Safe scripting

**Intermediate**

- Handle exit codes correctly
- Use explicit input validation
- Implement meaningful error logs
- Prevent overlapping executions
- Test safe temporary-file cleanup

### Lab 4 — Idempotency

**Intermediate**

- Identify non-idempotent operations
- Manage a test configuration file
- Run automation twice
- Confirm second run makes no unnecessary changes
- Implement a dry-run mode

### Lab 5 — Text and reporting

**Intermediate**

- Search logs safely
- Generate disk usage reports
- Create timestamped output
- Use secure output permissions
- Validate report contents

### Lab 6 — Cron

**Intermediate**

- Create a cron schedule
- Use absolute executable paths
- Test cron execution identity
- Investigate cron failures
- Prevent overlapping jobs

### Lab 7 — systemd timers

**Intermediate**

- Create a oneshot service
- Create a calendar timer
- Inspect its next activation
- Read the service journal
- Test and clean up the timer

### Lab 8 — Python automation

**Intermediate**

- Execute a Linux command safely
- Parse structured output
- Build an HTTP health checker
- Implement timeouts and failures
- Write unit tests

### Lab 9 — Ansible configuration management

- Production
- Install Ansible on a controller
- Create a two-host test inventory
- Run the Ansible ping module
- Install and enable Nginx
- Demonstrate idempotency

### Lab 10 — IaC and AWS

- Production
- Validate AWS identity and Region
- Review Terraform infrastructure configuration
- Provision a disposable EC2 environment
- Configure it using Ansible
- Document safe teardown

### Lab 11 — Container automation

- Production
- Build a versioned container image
- Validate Docker Compose
- Deploy a candidate application
- Execute a readiness test
- Demonstrate controlled rollback

### Lab 12 — CI/CD

- Production
- Create a GitHub Actions validation workflow
- Run Bash syntax checks
- Run Python tests
- Validate a deployment artifact
- Design an AWS OIDC deployment role

### Lab 13 — Security and observability

**Advanced**

- Apply least-privilege permissions
- Protect automation credentials
- Measure execution duration
- Alert on failed or missing runs
- Perform a security review

### Lab 14 — Incident simulation

**Advanced**

- Simulate a missing service
- Diagnose a failed scheduled job
- Investigate an unreachable Ansible host
- Identify a failed application rollout
- Write a root cause analysis

### Lab 15 — Automation capstone

**Capstone**

- Build a modular automation repository
- Provision and configure test hosts
- Automate reports, backups, and health checks
- Integrate CI validation and deployment gates
- Demonstrate repeatability, rollback, and recovery

## 22. Linux automation interview questions

Use these questions to review the preceding chapters.

1. What is Linux automation?

2. What is the difference between scripting and automation?

3. What is idempotency?

4. What is the difference between imperative and declarative automation?

5. Why is Bash commonly used?

6. When should you use Python instead of Bash?

7. What does set -euo pipefail do?

8. What is an exit code?

9. What is a trap in Bash?

10. Why use flock?

11. What is a dry run?

12. What is the difference between cron and systemd timers?

13. What does Persistent=true mean?

14. Why do cron scripts fail when terminal commands work?

15. What is Ansible?

16. What is an Ansible inventory?

17. What is an Ansible playbook?

18. What does become: true do?

19. What is an Ansible handler?

20. What does Ansible check mode do?

21. How do Terraform and Ansible differ?

22. What is infrastructure drift?

23. What is EC2 user data?

24. Why prefer IAM roles over static keys?

25. What is GitHub Actions OIDC?

26. What is the difference between CI and CD?

27. Why use readiness checks in deployments?

28. What is rolling deployment?

29. Why must automation be monitored?

30. What is exponential backoff?

31. Why should retries have jitter?

32. What is least privilege in automation?

33. Why are destructive scripts dangerous?

34. How do you troubleshoot failed automation?

35. How do you make automation production-ready?

36. What is the difference between automation and orchestration?

## 23. Final capstone — Production Linux Automation Framework

### Project objective

Build a reusable automation system that provisions disposable AWS infrastructure, configures Linux servers, monitors their health, performs backup operations, and deploys a containerized application through GitHub Actions.

### Reference architecture

```
                     GitHub Repository
                            |
                       GitHub Actions
                            |
              +-------------+-------------+
              |                           |
          CI validation              Deployment
              |                           |
       Bash / Python tests          AWS OIDC role
       Ansible syntax                 |
       Security checks                v
              |                    Terraform
              |                       |
              |                  AWS EC2 instances
              |                       |
              +-----------------------+
                                      |
                                    Ansible
                                      |
                +---------------------+-------------------+
                |                     |                   |
           Linux packages       Nginx/systemd      Security settings
                |                     |                   |
                +---------------------+-------------------+
                                      |
                                 Application
                                      |
                        +-------------+-------------+
                        |             |             |
                   Health checks   Scheduled      Logs/metrics
                                   backups
                        |             |             |
                        +-------------+-------------+
                                      |
                              Monitoring / Alerts
                                      |
                           Restore and rollback
```

### Suggested Git repository structure

```
linux-automation-framework/
│
├── scripts/
│   ├── health-report.sh
│   ├── disk-report.sh
│   ├── backup.sh
│   └── deploy-check.sh
│
├── python/
│   ├── health_check.py
│   └── aws_inventory.py
│
├── ansible/
│   ├── inventory.ini
│   ├── site.yml
│   ├── group_vars/
│   └── roles/
│       ├── common/
│       ├── nginx/
│       └── application/
│
├── terraform/
│   ├── main.tf
│   ├── variables.tf
│   └── outputs.tf
│
├── systemd/
│   ├── health-report.service
│   └── health-report.timer
│
├── docker/
│   ├── Dockerfile
│   └── compose.yaml
│
├── tests/
│   ├── test_health.py
│   └── test_reports.py
│
├── .github/
│   └── workflows/
│       ├── validate.yml
│       └── deploy.yml
│
├── .gitignore
└── README.md
```

### Project milestones and acceptance criteria

| Phase | Implementation                | Acceptance criterion                            |
| ----- | ----------------------------- | ----------------------------------------------- |
| 1     | Build Bash health scripts     | Produce valid, readable reports                 |
| 2     | Add defensive scripting       | Fail appropriately on missing inputs            |
| 3     | Implement idempotency         | Second execution creates no unnecessary changes |
| 4     | Schedule reports              | Timer executes at intended intervals            |
| 5     | Build Python health checks    | Outputs structured results and exit codes       |
| 6     | Configure Ansible             | Repeatably configures two test Linux hosts      |
| 7     | Provision with Terraform      | Infrastructure can be recreated from code       |
| 8     | Automate container deployment | Approved image is deployed and verified         |
| 9     | Add GitHub Actions            | Tests and validations gate deployment           |
| 10    | Protect credentials           | No long-lived credentials stored in Git         |
| 11    | Add backup automation         | Backup restores successfully in isolation       |
| 12    | Add monitoring                | Failed/missed jobs trigger alerts               |
| 13    | Test rollback                 | A failed release can be reversed                |
| 14    | Run incident simulation       | Root cause and prevention documented            |
| 15    | Document operations           | Complete runbook and cleanup procedure          |

### Final production incident exercise

At 09:00, GitHub Actions initiates an application deployment.

At 09:05:

```
GitHub Actions:      Success
Terraform:           No infrastructure changes
Ansible:             Completed
EC2:                 Running
Docker container:    Restarting
Nginx:               HTTP 502
Application:         Unhealthy
```

Your job is to investigate whether the fault is caused by the automation script, application configuration, runtime permissions, resource limits, or deployment ordering.

Then implement a correction so that an unhealthy application release **cannot be reported as a successful deployment**.

### What mastery looks like

You are ready to apply Linux automation in real engineering work when you can demonstrate five capabilities:

1. **Repeatability:** The automation produces consistent outcomes across supported environments.
2. **Idempotency:** Repeated runs do not create unintended changes.
3. **Reliability:** Failures are handled, observable, and recoverable.
4. **Security:** Credentials and privileges are properly controlled.
5. **Verification:** Successful execution is distinguished from successful business outcomes.

### Essential automation tools

| Tool                  | Primary role                        |
| --------------------- | ----------------------------------- |
| Bash                  | Local Linux task automation         |
| Python                | Complex logic and API automation    |
| cron                  | Traditional task scheduling         |
| systemd timers        | Managed scheduled Linux jobs        |
| Ansible               | Multi-host configuration management |
| Terraform             | Infrastructure provisioning         |
| Docker                | Container lifecycle automation      |
| GitHub Actions        | CI/CD workflow automation           |
| AWS CLI/Boto3         | Cloud API automation                |
| CloudWatch/Prometheus | Monitoring and alerting             |

### Official references

- [GNU Bash reference manual](https://www.gnu.org/software/bash/manual/?utm_source=chatgpt.com)
- [systemd timer documentation](https://www.freedesktop.org/software/systemd/man/latest/systemd.timer.html?utm_source=chatgpt.com)
- [Ansible playbook guide](https://docs.ansible.com/projects/ansible/latest/playbook_guide/?utm_source=chatgpt.com)
- [Terraform documentation](https://developer.hashicorp.com/terraform/docs?utm_source=chatgpt.com)
- [GitHub Actions documentation](https://docs.github.com/en/actions?utm_source=chatgpt.com)
- [AWS Systems Manager documentation](https://docs.aws.amazon.com/systems-manager/?utm_source=chatgpt.com)

**Key engineering principle:** The goal of Linux automation is not to eliminate manual commands at any cost. It is to make infrastructure operations repeatable, testable, secure, observable, and recoverable.

**Suggested next module: Module 33 — Linux Capabilities, Seccomp & Advanced Security**, covering privilege separation, capabilities, mandatory access controls, system-call filtering, service sandboxing, and production container security.

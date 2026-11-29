# Linux Administration Masterclass — Module 16: Job Scheduling

Beginner → Intermediate → Advanced → Production DevOps / Cloud / SRE

**Job scheduling** is the process of automatically executing Linux commands, scripts, maintenance operations, and application workloads at predefined times, intervals, or system events.

In Module 13, we introduced cron, `at`, and basic task management. In Module 16, we will go deeper into **production scheduling, systemd timers, Anacron, job dependencies, concurrency control, failure handling, automation, and monitoring**.

The goal is to move from *“I know how to schedule a command”* to *“I can design, operate, troubleshoot, and secure a reliable automated job.”*

## What you will learn

| Section | Topic                        | Production outcome                                   |
| ------- | ---------------------------- | ---------------------------------------------------- |
| 1       | Job scheduling fundamentals  | Select the right scheduling mechanism                |
| 2       | Cron and crontab             | Configure recurring automation                       |
| 3       | Cron expressions             | Design accurate schedules                            |
| 4       | One-time jobs with `at`      | Schedule future operations                           |
| 5       | Anacron                      | Handle periodic jobs on machines that may be offline |
| 6       | systemd timers               | Build service-managed automation                     |
| 7       | Job dependencies             | Control execution order                              |
| 8       | Concurrency and locking      | Prevent duplicate execution                          |
| 9       | Error handling and retries   | Recover from transient failures                      |
| 10      | Job logging and monitoring   | Detect missing and failed runs                       |
| 11      | Security and configuration   | Run with least privilege                             |
| 12      | Production projects          | Backups, health checks, maintenance                  |
| 13      | Troubleshooting              | Diagnose scheduling incidents                        |
| 14      | Hands-on labs and interviews | Validate practical understanding                     |

## 1. Job scheduling fundamentals

A scheduled job has several components.

```
                    SCHEDULER
                        |
           Cron / systemd / at / Anacron
                        |
                        v
                  Time or event
                        |
                        v
                Execution identity
               (user / permissions)
                        |
                        v
                 Script or command
                        |
             +----------+----------+
             |                     |
           Success               Failure
             |                     |
             v                     v
       Verify result          Log and alert
             |                     |
             +----------+----------+
                        |
                        v
                 Monitoring system
```

### 1.1 Examples from real companies

| Use case                    | Frequency       | Importance              |
| --------------------------- | --------------- | ----------------------- |
| Application database backup | Every hour      | Data recovery           |
| Server health report        | Every 5 minutes | Visibility              |
| EBS snapshot creation       | Daily           | Infrastructure recovery |
| Log cleanup                 | Daily           | Storage management      |
| Certificate renewal         | Periodic        | Service availability    |
| Inventory synchronization   | Hourly          | Business operations     |
| Monthly billing calculation | Monthly         | Financial processing    |
| Vulnerability scan          | Scheduled       | Security                |
| Temporary resource cleanup  | Nightly         | Cost control            |

The correct schedule depends on business requirements, workload impact, and recovery objectives.

### 1.2 Job types

| Type              | Description                               | Example                           |
| ----------------- | ----------------------------------------- | --------------------------------- |
| Recurring         | Runs repeatedly at scheduled times        | Daily backup                      |
| One-time          | Runs once                                 | One-time report                   |
| Event-triggered   | Runs when an event occurs                 | Deployment after Git push         |
| Dependency-driven | Runs after another task completes         | Generate report after data import |
| Load-dependent    | Runs when allowed by scheduler load rules | Nonurgent data processing         |

Cron and systemd timers are primarily host-level schedulers. Event-driven and distributed workflows may require other services.

## 2. Cron — Recurring job scheduling

Cron is one of the oldest and most widely used scheduling systems on Linux.

### 2.1 Installing cron

Ubuntu:

```
sudo apt update
sudo apt install -y cron
sudo systemctl enable --now cron
```

Amazon Linux 2023:

```
sudo dnf install -y cronie
sudo systemctl enable --now crond
```

Verify:

```
systemctl status cron
```

Or for Amazon Linux:

```
systemctl status crond
```

### 2.2 Working with crontab

Edit:

```
crontab -e
```

List:

```
crontab -l
```

Edit another user's crontab with authorized privileges:

```
sudo crontab -u backupuser -e
```

Back up the existing crontab before making changes:

```
crontab -l > ~/crontab-backup.txt
```

Do not use `crontab -r` unless you intend to remove the user's entire crontab.

### 2.3 Cron format

```
* * * * * command
│ │ │ │ │
│ │ │ │ └── Day of week (0-7)
│ │ │ └──── Month (1-12)
│ │ └────── Day of month (1-31)
│ └──────── Hour (0-23)
└────────── Minute (0-59)
```

### 2.4 Common schedules

| Schedule                 | Expression     |
| ------------------------ | -------------- |
| Every minute             | `* * * * *`    |
| Every 5 minutes          | `*/5 * * * *`  |
| Every 30 minutes         | `*/30 * * * *` |
| Every hour               | `0 * * * *`    |
| Every day at 2 AM        | `0 2 * * *`    |
| Every Monday at 9 AM     | `0 9 * * 1`    |
| Every weekday at 6 PM    | `0 18 * * 1-5` |
| Every Sunday at midnight | `0 0 * * 0`    |
| First day of month       | `0 0 1 * *`    |

### 2.5 Important scheduling caveat

In common Vixie/Cronie implementations, if both the day-of-month and day-of-week fields are restricted, the job can run when **either** day condition matches.

For example:

```
0 9 1 * 1 /usr/local/bin/report.sh
```

This generally means the first day of the month **or** Monday, not necessarily the first Monday.

If you need complex calendar logic, validate the schedule carefully or use systemd timers.

## 3. Interactive cron schedule builder

Choose a frequency, set the time in 24-hour format and enter an absolute script path. The result is a user crontab entry with five time fields followed by the command. Check the host time zone before installing an entry.

For example, this entry runs the backup script every day at 02:00.

```cron
0 2 * * * /usr/local/bin/backup.sh
```

## 4. One-time scheduling with `at`

The `at` command is useful for scheduling a task that should run once.

### 4.1 Install

Ubuntu:

```
sudo apt install -y at
sudo systemctl enable --now atd
```

Amazon Linux:

```
sudo dnf install -y at
sudo systemctl enable --now atd
```

### 4.2 Schedule a task five minutes from now

```
echo 'date -Is >> /tmp/at-job.log' | at now + 5 minutes
```

### 4.3 List pending jobs

```
atq
```

### 4.4 Inspect a job

```
at -c 3
```

Replace `3` with the actual job ID.

### 4.5 Remove a job

```
atrm 3
```

The `at` daemon must be running for queued work to execute.

### 4.6 Batch jobs

The `batch` command submits a one-time job that runs when the scheduler considers the system load sufficiently low.

```
echo '/usr/local/bin/generate-report.sh' | batch
```

It is not a sophisticated workload-aware resource scheduler. Do not assume it guarantees adequate memory, CPU capacity, or I/O bandwidth.

## 5. Anacron — Handling missed recurring jobs

Traditional cron schedules tasks for particular clock times. If a machine is off when a job is due, the job is generally missed.

Anacron is designed for periodic jobs on systems that may not run continuously.

Examples include desktop computers and intermittently powered servers.

### 5.1 How Anacron differs from cron

| Feature                                      | Cron         | Anacron                         |
| -------------------------------------------- | ------------ | ------------------------------- |
| Time resolution                              | Minutes      | Primarily days                  |
| Exact clock-time scheduling                  | Yes          | Not its primary model           |
| Handles missed periods                       | Generally no | Yes, for eligible periodic jobs |
| Suitable for always-on servers               | Yes          | Yes, for periodic maintenance   |
| Suitable for intermittently powered machines | Less ideal   | Often useful                    |

### 5.2 Anacron configuration

A typical configuration file is:

```
/etc/anacrontab
```

Illustrative entry:

```
1  5  daily-backup  /usr/local/bin/backup.sh
```

The fields are:

```
period-in-days  delay-in-minutes  job-id  command
```

This requests a job with a one-day period and a delay before execution when due.

The actual execution depends on how Anacron is invoked and configured.

### 5.3 Inspect availability

```
command -v anacron
```

```
cat /etc/anacrontab
```

Not every Linux image has Anacron installed or enabled.

For modern always-on Linux hosts, a systemd calendar timer with `Persistent=true` is often a suitable alternative for missed-run handling.

## 6. systemd timers — Production-oriented scheduling

systemd timers are closely integrated with Linux service management.

A timer determines **when** a task should run. A service unit determines **how** that task runs.

### 6.1 Timer types

| Timer directive       | Meaning                                            |
| --------------------- | -------------------------------------------------- |
| `OnCalendar=`         | Run according to calendar time                     |
| `OnBootSec=`          | Run after a specified duration from boot           |
| `OnStartupSec=`       | Run after the service manager starts               |
| `OnUnitActiveSec=`    | Schedule relative to the unit's last activation    |
| `OnUnitInactiveSec=`  | Schedule relative to when the unit became inactive |
| `Persistent=true`     | Catch up on an eligible missed calendar event      |
| `RandomizedDelaySec=` | Add randomized delay to spread workload            |

### 6.2 Practical example: Automated system health report

Create a script:

```
sudo nano /usr/local/bin/health-report.sh
```

Add:

```
#!/usr/bin/env bash
set -Eeuo pipefail

echo "===== Linux Health Report ====="
date -u
hostname

echo "===== Uptime ====="
uptime

echo "===== Memory ====="
free -h

echo "===== Disk ====="
df -h

echo "===== Failed Services ====="
systemctl --failed --no-pager
```

Make it executable:

```
sudo chmod 755 /usr/local/bin/health-report.sh
```

Create a systemd service:

```
sudo nano /etc/systemd/system/health-report.service
```

```
[Unit]
Description=Generate Linux system health report

[Service]
Type=oneshot
User=root
ExecStart=/usr/local/bin/health-report.sh
StandardOutput=journal
StandardError=journal
```

This example runs as root to inspect the host comprehensively. Where possible, give production reporting jobs a dedicated account with only the necessary permissions.

Create a timer:

```
sudo nano /etc/systemd/system/health-report.timer
```

```
[Unit]
Description=Run a Linux health report every hour

[Timer]
OnCalendar=hourly
Persistent=true
Unit=health-report.service

[Install]
WantedBy=timers.target
```

Validate the unit definitions:

```
sudo systemd-analyze verify \
  /etc/systemd/system/health-report.service \
  /etc/systemd/system/health-report.timer
```

Reload systemd:

```
sudo systemctl daemon-reload
```

Enable and start the timer:

```
sudo systemctl enable --now health-report.timer
```

Verify:

```
systemctl list-timers --all
```

Run the task manually:

```
sudo systemctl start health-report.service
```

View the output:

```
sudo journalctl -u health-report.service -n 100 --no-pager
```

### 6.3 Validate calendar expressions

Daily at 2 AM:

```
systemd-analyze calendar '*-*-* 02:00:00'
```

Every Monday at 9 AM:

```
systemd-analyze calendar 'Mon *-*-* 09:00:00'
```

Every 15 minutes:

```
systemd-analyze calendar '*:0/15'
```

The output includes the next calculated occurrence.

### 6.4 systemd scheduling precision

Timers may use coalescing behavior through `AccuracySec=`.

For example, a timer scheduled at 2:00 AM may not launch at the exact second if its accuracy window allows delay.

For jobs that require tighter scheduling:

```
[Timer]
OnCalendar=*-*-* 02:00:00
AccuracySec=1s
```

Even with a narrow accuracy window, the operating system does not provide hard real-time execution guarantees.

## 7. Scheduling dependencies and execution order

Many production workflows contain tasks that depend on earlier operations.

For example:

```
Database export
      |
      v
Archive creation
      |
      v
Upload to backup storage
      |
      v
Integrity verification
      |
      v
Retention cleanup
      |
      v
Success notification
```

Running these tasks independently at fixed clock times creates risk.

A slow database export could cause an upload to begin before the archive exists.

### 7.1 Prefer one coordinated workflow for simple jobs

A Bash script can enforce sequence:

```
#!/usr/bin/env bash
set -Eeuo pipefail

/usr/local/bin/export-data.sh
/usr/local/bin/archive-data.sh
/usr/local/bin/upload-backup.sh
/usr/local/bin/verify-backup.sh

echo "Backup workflow completed successfully"
```

With appropriate error handling, a failing step prevents later operations from proceeding.

### 7.2 Avoid arbitrary sleeps

A fragile design:

```
export-data.sh &
sleep 30
upload-data.sh
```

The export may take longer than 30 seconds.

Use explicit process completion, readiness checks, or dependency-aware orchestration instead.

### 7.3 When to use a workflow engine

As workflows become complex, dedicated orchestrators become useful.

| Requirement                                          | Suitable approach                       |
| ---------------------------------------------------- | --------------------------------------- |
| One recurring Linux command                          | Cron                                    |
| One host task with service controls                  | systemd timer                           |
| Small sequential workflow                            | Bash script                             |
| Multiple containerized scheduled tasks               | Kubernetes CronJobs                     |
| Multi-step cloud workflow with branching and retries | AWS Step Functions or equivalent        |
| Data pipelines with complex dependencies             | Apache Airflow or similar orchestration |

The best tool is the simplest one that meets the reliability and operational requirements.

## 8. Preventing duplicate executions

Suppose a scheduled backup runs every five minutes, but each backup takes eight minutes.

Without concurrency protection:

```
10:00  Backup A starts
10:05  Backup B starts
10:08  Backup A finishes
10:10  Backup C starts
```

Multiple jobs could write to the same destination at once.

### 8.1 Use `flock`

Install `flock` through the distribution's util-linux package if necessary; it is commonly available already.

Example crontab:

```
*/5 * * * * /usr/bin/flock -n /run/lock/mybackup.lock /usr/local/bin/backup.sh
```

This uses a non-blocking advisory file lock.

If another invocation holds the same lock, the new invocation cannot acquire it.

### 8.2 Handle locking failures

Example:

```
#!/usr/bin/env bash
set -Eeuo pipefail

exec 9>/run/lock/mybackup.lock

if ! flock -n 9; then
    echo "Backup skipped: another execution is running" >&2
    exit 1
fi

echo "Backup started"
# Backup work goes here.
```

Use a controlled lock directory with permissions appropriate to the execution identity.

An exit status of `1` allows monitoring to detect skipped executions.

### 8.3 systemd service behavior

A systemd timer activating an already active corresponding service does not normally create another concurrent invocation of the same service unit.

However, separate units, direct script executions, or multiple machines can still cause overlapping work.

### 8.4 Distributed scheduling

If three EC2 instances all have the same cron job:

```
EC2-A → daily-billing.sh
EC2-B → daily-billing.sh
EC2-C → daily-billing.sh
```

All three might execute it.

A local `flock` lock does not coordinate across machines.

Distributed workloads need mechanisms such as leader election, distributed leases, queue consumers, or a centrally managed scheduler.

For billing and financial operations, also design idempotent processing and duplicate-event protection.

## 9. Error handling and retry strategies

Scheduled jobs frequently depend on systems that can fail temporarily.

Examples:

- DNS lookup failure.
- Database unavailable.
- API rate limiting.
- Network timeout.
- Backup destination temporarily unreachable.

### 9.1 Common retry strategies

| Strategy            | Description                     | Trade-off                            |
| ------------------- | ------------------------------- | ------------------------------------ |
| No retry            | Fail immediately                | Simple, but transient errors persist |
| Fixed delay         | Retry after a constant delay    | Can amplify synchronized load        |
| Exponential backoff | Increase delay between attempts | Better for unstable dependencies     |
| Backoff with jitter | Add randomized delay            | Reduces synchronized retries         |

### 9.2 Practical Bash retry example

```
#!/usr/bin/env bash
set -Eeuo pipefail

URL="https://example.com/health"
MAX_ATTEMPTS=4

for (( attempt=1; attempt<=MAX_ATTEMPTS; attempt++ )); do

    if curl --fail --silent --show-error \
        --connect-timeout 5 \
        --max-time 15 \
        "$URL" > /dev/null; then

        echo "Health check successful"
        exit 0
    fi

    echo "Attempt $attempt failed" >&2

    if (( attempt < MAX_ATTEMPTS )); then
        delay=$(( 2 ** attempt ))
        sleep "$delay"
    fi

done

echo "Health check failed after all retries" >&2
exit 1
```

Production systems should also enforce an overall retry deadline and use jitter where large numbers of clients might retry together.

**Critical distinction:** Retry only when the operation is safe to repeat. A database write, payment request, or deployment operation may cause duplicate effects unless it is idempotent.

## 10. Job logging and monitoring

Logs show what happened during execution.

Monitoring determines whether the automation is performing its required function reliably.

### 10.1 Check cron execution logs

Ubuntu:

```
sudo journalctl -u cron --since "1 hour ago"
```

On installations with syslog:

```
sudo grep CRON /var/log/syslog
```

Amazon Linux 2023:

```
sudo journalctl -u crond --since "1 hour ago"
```

Some systems also maintain `/var/log/cron`.

### 10.2 Capture a job's output

For a non-root job, use a writable log directory:

```
0 2 * * * /home/backupuser/bin/backup.sh >> /home/backupuser/logs/backup.log 2>&1
```

This appends stdout and stderr to the same file.

Rotate log files to prevent uncontrolled growth.

### 10.3 Inspect systemd job logs

```
sudo journalctl -u health-report.service
```

Last 50 records:

```
sudo journalctl -u health-report.service -n 50
```

Current boot:

```
sudo journalctl -u health-report.service -b
```

### 10.4 Monitoring scheduled jobs

A production job should record:

| Metric                      | Why it matters                            |
| --------------------------- | ----------------------------------------- |
| Last start time             | Detect missing execution                  |
| Last successful completion  | Measure freshness                         |
| Execution duration          | Detect slow jobs                          |
| Exit status                 | Detect failures                           |
| Number of retries           | Detect unstable dependencies              |
| Output size                 | Detect unexpectedly empty reports/backups |
| Business records processed  | Confirm actual useful work                |
| Backup restore verification | Confirm recoverability                    |

### 10.5 The heartbeat pattern

A heartbeat is a signal produced after successful execution.

Example:

```
date -u +%FT%TZ > /var/lib/myjob/last-success
```

A separate monitor can alert when the last successful run becomes too old.

Ensure a failed job does not update its success heartbeat.

For distributed or business-critical scheduling, use central monitoring rather than relying exclusively on a local timestamp file.

## 11. Cron environment, permissions, and security

A common production incident is:

> The script works when I run it manually, but it fails when cron runs it.

Cron usually executes commands with a smaller environment than an interactive login shell.

### 11.1 PATH differences

Interactive shell:

```
echo "$PATH"
```

Crontab environment:

```
SHELL=/bin/bash
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/bin

0 2 * * * /usr/local/bin/backup.sh
```

Prefer absolute executable paths for important automation.

### 11.2 Working directory

Do not assume cron starts inside the directory where your script is stored.

Fragile:

```
cat config.yaml
```

Safer:

```
cat /etc/myapp/config.yaml
```

Or explicitly configure the working directory in a systemd service:

```
[Service]
WorkingDirectory=/opt/myapp
```

### 11.3 Least privilege

A backup job reading only `/srv/appdata` does not necessarily need unrestricted root access.

Create a dedicated service account with the minimum required filesystem and network permissions.

Avoid placing passwords directly inside crontabs, shell scripts, or command-line arguments.

### 11.4 Scheduling in UTC

Time zone differences cause real incidents in cloud environments.

Check:

```
timedatectl
date
date -u
```

For geographically distributed infrastructure, UTC-based schedules simplify coordination.

Be aware of daylight saving time if using local time zones.

### 11.5 Security checklist

- Use dedicated accounts where possible.
- Control script ownership and permissions.
- Validate input and configuration.
- Protect credentials.
- Apply timeouts to external calls.
- Prevent unintended concurrency.
- Limit retries.
- Centralize logs.
- Alert when expected jobs do not complete.
- Test failure and recovery behavior.

## 12. Production project — Automated EC2 maintenance

Build a maintenance process that collects system health information, runs on a schedule, and records its result.

### Project structure

```
ec2-maintenance/
├── scripts/
│   ├── system-health.sh
│   ├── disk-report.sh
│   └── backup-check.sh
├── systemd/
│   ├── maintenance.service
│   └── maintenance.timer
└── README.md
```

### Step 1 — Create the health script

```
sudo nano /usr/local/bin/system-health.sh
```

```
#!/usr/bin/env bash
set -Eeuo pipefail

log() {
    printf '[%s] %s\n' "$(date -u +%FT%TZ)" "$*"
}

log "Health check started"

DISK_PERCENT="$(
    df -P / | awk 'NR==2 {
        gsub(/%/, "", $5)
        print $5
    }'
)"

if ! [[ "$DISK_PERCENT" =~ ^[0-9]+$ ]]; then
    log "ERROR: could not determine disk usage"
    exit 2
fi

log "Root filesystem usage: ${DISK_PERCENT}%"

if (( DISK_PERCENT >= 90 )); then
    log "CRITICAL: disk usage exceeds threshold"
    exit 1
fi

log "Memory summary:"
free -h

log "System uptime:"
uptime

log "Health check completed successfully"
```

Set permissions:

```
sudo chown root:root /usr/local/bin/system-health.sh
sudo chmod 755 /usr/local/bin/system-health.sh
```

### Step 2 — Create the service

```
sudo nano /etc/systemd/system/maintenance.service
```

```
[Unit]
Description=EC2 maintenance health check

[Service]
Type=oneshot
User=root
ExecStart=/usr/local/bin/system-health.sh
TimeoutStartSec=60
NoNewPrivileges=true
ProtectHome=true
PrivateTmp=true
```

For a production implementation, assess whether the script can run as a dedicated non-root user.

### Step 3 — Create the timer

```
sudo nano /etc/systemd/system/maintenance.timer
```

```
[Unit]
Description=Run EC2 maintenance health check hourly

[Timer]
OnCalendar=hourly
Persistent=true
RandomizedDelaySec=5min
Unit=maintenance.service

[Install]
WantedBy=timers.target
```

`RandomizedDelaySec=5min` spreads execution within an additional randomized window. This helps prevent many servers from running maintenance at the same moment.

### Step 4 — Enable

```
sudo systemctl daemon-reload
sudo systemctl enable --now maintenance.timer
```

### Step 5 — Verify

```
systemctl list-timers --all
```

Run manually:

```
sudo systemctl start maintenance.service
```

Inspect:

```
sudo journalctl -u maintenance.service -n 50 --no-pager
```

### Step 6 — Test the failure path

On a disposable VM, temporarily change the disk usage threshold in the script to a value below the current usage.

Run the service and inspect its exit status:

```
sudo systemctl start maintenance.service
```

```
systemctl status maintenance.service
```

```
sudo journalctl -u maintenance.service -n 50
```

Restore the intended threshold after testing.

### Step 7 — Clean up the lab

If you no longer need the scheduled job:

```
sudo systemctl disable --now maintenance.timer
sudo rm /etc/systemd/system/maintenance.timer
sudo rm /etc/systemd/system/maintenance.service
sudo systemctl daemon-reload
```

Remove the script only if you created it solely for this exercise.

## 13. Production troubleshooting scenarios

### Scenario 1 — Cron job never executes

Check the daemon:

```
systemctl status cron
```

Or:

```
systemctl status crond
```

Check the schedule:

```
crontab -l
```

Check logs:

```
sudo journalctl -u cron --since "2 hours ago"
```

Likely causes include an invalid schedule, disabled daemon, unexpected execution account, or wrong time zone.

### Scenario 2 — Job starts but fails immediately

Check:

```
command -v python3
ls -l /usr/local/bin/job.sh
```

Inspect the environment and script output.

Test using the intended job identity rather than only your administrator account.

### Scenario 3 — Multiple backups run simultaneously

Check:

```
pgrep -af backup.sh
```

Inspect whether the task is scheduled in multiple locations:

```
crontab -l
systemctl list-timers --all
```

Use a lock for single-host coordination.

### Scenario 4 — Job executes late

Possible causes:

- Scheduler coalescing or randomized delay.
- CPU or I/O pressure.
- Long-running previous execution.
- Timer accuracy settings.
- Server downtime.
- Time synchronization problems.

Check:

```
timedatectl
systemctl list-timers --all
journalctl -u maintenance.service
```

### Scenario 5 — Backup job succeeds but data is missing

Likely causes include an incorrect source path, skipped files, incomplete archive, or application-inconsistent backup.

Inspect the generated artifact and perform an isolated restore test.

A zero exit code alone does not prove successful recovery.

### Scenario 6 — Scheduled jobs stopped after reboot

Inspect:

```
systemctl is-enabled maintenance.timer
systemctl status maintenance.timer
```

Check the boot journal:

```
journalctl -b -u maintenance.timer
```

Confirm the timer was enabled, not merely started.

## 14. Hands-on job scheduling labs

**Module 16 practical progress**

0/40 tasks

Lab 1 — Cron scheduling

Install and enable cron

Create a test job that runs every minute

Use crontab -l and crontab -e

Validate several cron expressions

Remove the test job safely

Lab 2 — One-time and batch jobs

Install and inspect atd

Schedule a job with at

Inspect the at queue

Cancel a pending job

Run a disposable batch job

Lab 3 — Anacron

Check whether Anacron is installed

Inspect /etc/anacrontab if available

Understand period and delay fields

Compare missed-run handling with cron

Design an appropriate catch-up policy

Lab 4 — systemd timers

Create a oneshot service

Create a matching timer

Test the calendar expression

Enable the timer at boot

Inspect execution history and logs

Lab 5 — Reliable automation

Validate script configuration

Add error handling and timeouts

Use flock to prevent overlap

Implement bounded retries

Test idempotency

Lab 6 — Logging and monitoring

Inspect cron logs

Inspect systemd service logs

Record job start and completion times

Create a successful-run heartbeat

Simulate and detect a failed execution

Lab 7 — Security

Inspect script permissions

Run a job with a dedicated account

Use explicit executable paths

Review credential handling

Validate scheduler timezone

Lab 8 — Production capstone

Create an EC2 health-check script

Configure a systemd timer

Verify hourly execution

Simulate a failure and inspect logs

Document monitoring and recovery procedures

Open next practical lab 

## 15. Job scheduling interview questions

Select a question to reveal its answer.

01What is job scheduling in Linux?

02What are the five fields in a cron expression?

03What does \*/5 \* \* \* \* mean?

04What is the difference between cron and at?

05What is Anacron?

06What is a systemd timer?

07What does Persistent=true do?

08What is the difference between OnCalendar and OnBootSec?

09Why do cron jobs fail when scripts work manually?

10What is a cron daemon?

11How do you inspect cron logs on Ubuntu?

12How do you inspect cron logs on Amazon Linux?

13What is flock?

14What is idempotency?

15Why are distributed cron jobs difficult?

16What is exponential backoff?

17Why are time zones important?

18How would you detect a missed backup?

19How do you schedule a task every hour with systemd?

20When should you use Kubernetes CronJobs instead of Linux cron?

## 16. Essential command reference

| Command                     | Purpose                           |
| --------------------------- | --------------------------------- |
| `crontab -e`                | Edit user cron jobs               |
| `crontab -l`                | List user cron jobs               |
| `crontab -r`                | Remove entire user crontab        |
| `systemctl status cron`     | Check Ubuntu cron                 |
| `systemctl status crond`    | Check Cronie                      |
| `at TIME`                   | Schedule a one-time task          |
| `atq`                       | List queued at jobs               |
| `atrm ID`                   | Remove a queued at job            |
| `at -c ID`                  | Inspect queued job                |
| `batch`                     | Queue load-dependent task         |
| `anacron`                   | Run eligible missed periodic jobs |
| `systemctl list-timers`     | Inspect systemd timers            |
| `systemd-analyze calendar`  | Validate calendar schedules       |
| `journalctl -u cron`        | Ubuntu cron logs                  |
| `journalctl -u crond`       | Cronie logs                       |
| `journalctl -u JOB.service` | Scheduled service logs            |
| `flock`                     | Prevent overlapping processes     |
| `timeout`                   | Limit command execution time      |
| `timedatectl`               | Inspect timezone settings         |

## 17. Final capstone — Production-ready Linux job scheduler

Create an automated maintenance system for an EC2 server with these requirements:

| Automation                | Schedule     | Verification                        |
| ------------------------- | ------------ | ----------------------------------- |
| Disk health report        | Every hour   | Valid report and successful exit    |
| Application backup        | Daily        | Verified restore point              |
| Log retention check       | Daily        | Disk usage and retention compliance |
| Weekly maintenance report | Every Sunday | Report generated and delivered      |
| Recovery validation       | Periodic     | Successful isolated restore test    |

The implementation should use systemd timers or another appropriate scheduler, dedicated execution identities where possible, locking, error handling, centralized logging, and monitoring.

**Success criteria:** After a reboot, the schedules remain active; overlapping executions are controlled; failures are visible; missed runs are handled according to policy; and each job's business outcome can be verified.

**Key engineering principle:** Successful scheduling means more than executing a command at the right time. It means executing the right work safely, detecting failures, and ensuring the intended result is achieved.

**Next module: Module 17 — Linux Performance Monitoring & Troubleshooting** — CPU, memory, swap, disk I/O, network performance, `top`, `htop`, `vmstat`, `iostat`, `sar`, bottleneck analysis, and real-world production incidents.

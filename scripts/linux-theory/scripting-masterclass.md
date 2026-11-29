# Linux Administration Masterclass — Module 15: Shell Scripting

Beginner → Intermediate → Advanced → Production DevOps / Cloud / SRE

**Shell scripting is the practice of writing commands into executable scripts to automate Linux administration, application deployment, monitoring, backups, and infrastructure operations.**

Shell scripting is one of the most valuable skills for DevOps Engineers because repetitive manual operations are difficult to scale, prone to human error, and difficult to reproduce reliably.

By the end of this module, you should be able to write secure, maintainable Bash scripts that accept inputs, make decisions, handle failures, process files, interact with Linux services, and automate production workflows.

## Module roadmap

| Section | Topic                             | Outcome                       |
| ------- | --------------------------------- | ----------------------------- |
| 1       | Shell scripting fundamentals      | Understand shells and scripts |
| 2       | Script creation and execution     | Write and run Bash programs   |
| 3       | Variables and input               | Build configurable scripts    |
| 4       | Operators and conditions          | Implement decision-making     |
| 5       | Loops                             | Automate repeated operations  |
| 6       | Functions                         | Write reusable code           |
| 7       | Arrays and strings                | Process structured inputs     |
| 8       | Arguments and flags               | Build command-line tools      |
| 9       | Exit codes and error handling     | Handle failures safely        |
| 10      | File and text processing          | Work with Linux data          |
| 11      | Pipes and redirection             | Combine commands              |
| 12      | Process and job control           | Manage execution              |
| 13      | Security and best practices       | Harden automation             |
| 14      | Production DevOps scripts         | Deploy, back up, and monitor  |
| 15      | Testing and debugging             | Validate scripts              |
| 16      | Practical projects and interviews | Develop job-ready skills      |

## 1. What is a shell?

A **shell** is a program that interprets commands and provides an interface between users, scripts, and the operating system.

Common Linux shells include:

| Shell | Description                                        |
| ----- | -------------------------------------------------- |
| Bash  | Bourne Again Shell; widely used on Linux           |
| sh    | POSIX-style shell interface                        |
| Zsh   | Feature-rich interactive shell                     |
| Dash  | Lightweight POSIX shell used by some distributions |
| Fish  | Interactive shell with its own syntax              |

This module primarily teaches **Bash**, because it is widely used in Linux administration and infrastructure automation.

### 1.1 How shell scripting works

```
Administrator
     |
     v
backup.sh
     |
     v
Bash interpreter
     |
     +----> Linux commands
     |
     +----> Filesystem operations
     |
     +----> Processes and services
     |
     +----> APIs and network tools
     |
     v
Exit status + logs + output
```

Bash interprets the script and executes builtins or external programs as appropriate. It does not directly implement every Linux operation itself.

### 1.2 Manual work vs automation

Suppose you manually deploy an application using:

```
cd /opt/myapp
git pull origin main
docker build -t myapp:latest .
docker stop myapp
docker rm myapp
docker run -d --name myapp -p 8000:8000 myapp:latest
```

Running these commands manually for every deployment introduces several risks:

- Forgetting a command.
- Running commands in the wrong directory.
- Deploying the wrong code revision.
- Ignoring a failed build.
- Interrupting a healthy application.
- Being unable to reproduce the exact deployment.

A script can standardize the procedure, validate prerequisites, record results, and stop when important steps fail.

However, **automation makes mistakes repeatable too**. A production-quality script needs validation, error handling, verification, and rollback.

### 1.3 When companies use shell scripts

Shell scripting is common in:

- EC2 server initialization.
- User and permission management.
- Docker image builds.
- CI/CD pipelines.
- Application deployment.
- Scheduled backups.
- Health checks and monitoring.
- Log analysis.
- Database maintenance.
- Infrastructure troubleshooting.
- Incident response.

For large or complex programs, Python or another programming language may be easier to test and maintain. Bash works best when orchestrating commands and operating-system tools.

## 2. Creating your first Bash script

### Step 1 — Create a practice workspace

```
mkdir -p ~/shell-labs
cd ~/shell-labs
```

### Step 2 — Create a script

```
nano hello.sh
```

Add:

```
#!/usr/bin/env bash

echo "Welcome to Linux Shell Scripting"
echo "Current user: $(whoami)"
echo "Hostname: $(hostname)"
echo "Current date: $(date)"
```

### Step 3 — Execute using Bash

```
bash hello.sh
```

### Step 4 — Make it executable

```
chmod +x hello.sh
```

Execute:

```
./hello.sh
```

### 2.1 What is `#!/usr/bin/env bash`?

This line is called a **shebang**.

```
#!/usr/bin/env bash
```

When the script is executed as a program, the operating system uses the shebang to select an interpreter.

It uses `env` to find Bash using the execution environment's `PATH`.

An alternative is:

```
#!/bin/bash
```

This identifies a specific Bash executable path.

Use a deliberate interpreter selection. `#!/bin/sh` does not guarantee Bash syntax is supported.

### 2.2 Ways to run a script

| Method             | Behavior                                 |
| ------------------ | ---------------------------------------- |
| `bash script.sh`   | Runs script with Bash                    |
| `./script.sh`      | Runs executable script using its shebang |
| `source script.sh` | Runs script in current shell             |
| `. script.sh`      | POSIX-style sourcing syntax              |

**Important:** Sourcing is different from executing. A sourced script can change the current shell's variables, directory, functions, and settings.

Never source untrusted scripts.

## 3. Variables in Bash

Variables store values that scripts use during execution.

### 3.1 Declare variables

```
APP_NAME="job-portal"
APP_PORT=8000
ENVIRONMENT="production"

echo "$APP_NAME"
echo "$APP_PORT"
echo "$ENVIRONMENT"
```

Do not put spaces around the assignment operator:

```
APP_NAME = "job-portal"
```

The above is not a valid Bash variable assignment.

### 3.2 Variable expansion

```
NAME="DevOps"

echo "Learning $NAME"
```

Output:

```
Learning DevOps
```

Braces help distinguish the variable name:

```
echo "${NAME}_engineer"
```

### 3.3 Single quotes vs double quotes

```
NAME="Linux"
```

Double quotes expand variables:

```
echo "Learning $NAME"
```

Output:

```
Learning Linux
```

Single quotes preserve the literal content:

```
echo 'Learning $NAME'
```

Output:

```
Learning $NAME
```

### 3.4 Command substitution

Store the output of a command:

```
CURRENT_DATE="$(date +%F)"
HOSTNAME="$(hostname)"

echo "Date: $CURRENT_DATE"
echo "Server: $HOSTNAME"
```

`$(...)` performs command substitution.

### 3.5 Arithmetic

```
A=10
B=20

SUM=$((A + B))

echo "$SUM"
```

Output:

```
30
```

### 3.6 Read user input

```
#!/usr/bin/env bash

read -r -p "Enter your username: " USERNAME

echo "Hello, $USERNAME"
```

The `-r` option prevents `read` from interpreting backslashes as escape characters.

### 3.7 Default values

```
APP_ENV="${APP_ENV:-development}"
```

If `APP_ENV` is unset or empty, the default is `development`.

### 3.8 Required variables

```
: "${DATABASE_HOST:?DATABASE_HOST is required}"
```

The script fails if `DATABASE_HOST` is missing or empty.

This is useful for validating deployment configuration before executing destructive or expensive operations.

## 4. Operators and conditional statements

Conditions allow a script to make decisions.

### 4.1 Numeric comparisons

| Operator | Meaning               |
| -------- | --------------------- |
| `-eq`    | Equal                 |
| `-ne`    | Not equal             |
| `-gt`    | Greater than          |
| `-ge`    | Greater than or equal |
| `-lt`    | Less than             |
| `-le`    | Less than or equal    |

Example:

```
#!/usr/bin/env bash

CPU_USAGE=85

if (( CPU_USAGE > 80 )); then
    echo "High CPU usage"
else
    echo "CPU usage is acceptable"
fi
```

In Bash, `(( ... ))` supports arithmetic expressions.

### **4.2 **`if`**, **`elif`**, and **`else`

```
#!/usr/bin/env bash

read -r -p "Enter disk usage percentage: " USAGE

if ! [[ "$USAGE" =~ ^[0-9]+$ ]] || (( USAGE > 100 )); then
    echo "Invalid percentage"
    exit 2
fi

if (( USAGE >= 90 )); then
    echo "CRITICAL"
elif (( USAGE >= 80 )); then
    echo "WARNING"
else
    echo "NORMAL"
fi
```

Notice the input validation. Production scripts should not assume user input is valid.

### 4.3 File conditions

| Test | Meaning                          |
| ---- | -------------------------------- |
| `-f` | Regular file exists              |
| `-d` | Directory exists                 |
| `-e` | Path exists                      |
| `-r` | Readable                         |
| `-w` | Writable                         |
| `-x` | Executable                       |
| `-s` | File exists and has nonzero size |
| `-L` | Symbolic link                    |

Example:

```
CONFIG="/etc/myapp/app.conf"

if [[ -f "$CONFIG" ]]; then
    echo "Configuration exists"
else
    echo "Configuration missing"
fi
```

### 4.4 String comparisons

```
ENVIRONMENT="production"

if [[ "$ENVIRONMENT" == "production" ]]; then
    echo "Production environment"
fi
```

String empty check:

```
if [[ -z "$APP_NAME" ]]; then
    echo "Application name is empty"
fi
```

Nonempty:

```
if [[ -n "$APP_NAME" ]]; then
    echo "Application name configured"
fi
```

### 4.5 `case` statements

`case` is useful when a script supports several possible operations.

```
#!/usr/bin/env bash

ACTION="${1:-}"

case "$ACTION" in
    start)
        echo "Starting application"
        ;;
    stop)
        echo "Stopping application"
        ;;
    restart)
        echo "Restarting application"
        ;;
    *)
        echo "Usage: $0 {start|stop|restart}" >&2
        exit 2
        ;;
esac
```

Run:

```
bash service.sh start
```

## 5. Loops in shell scripting

Loops execute commands repeatedly.

### 5.1 `for` loop

```
for NUMBER in 1 2 3 4 5; do
    echo "Number: $NUMBER"
done
```

### 5.2 C-style `for` loop

```
for (( i=1; i<=5; i++ )); do
    echo "Iteration $i"
done
```

### 5.3 Loop through server names

```
SERVERS=("web-01" "web-02" "web-03")

for SERVER in "${SERVERS[@]}"; do
    echo "Checking $SERVER"
done
```

In production, server inventories should come from trusted configuration or discovery mechanisms rather than hardcoded lists where possible.

### 5.4 `while` loop

```
COUNT=1

while (( COUNT <= 5 )); do
    echo "Count: $COUNT"
    (( COUNT += 1 ))
done
```

### 5.5 Read a file line by line

```
while IFS= read -r LINE || [[ -n "$LINE" ]]; do
    printf 'Line: %s\n' "$LINE"
done < servers.txt
```

`IFS=` and `read -r` preserve leading/trailing whitespace and backslashes.

The extra condition processes a final line even if it lacks a newline terminator.

### **5.6 **`break`** and **`continue`

`break` exits a loop:

```
for i in 1 2 3 4 5; do
    if (( i == 3 )); then
        break
    fi
    echo "$i"
done
```

`continue` skips to the next iteration:

```
for i in 1 2 3 4 5; do
    if (( i == 3 )); then
        continue
    fi
    echo "$i"
done
```

## 6. Bash functions

Functions group reusable logic.

Without functions, a large script often contains duplicated commands that are difficult to maintain.

### 6.1 Basic function

```
say_hello() {
    echo "Hello from Bash"
}

say_hello
```

### 6.2 Functions with arguments

```
check_service() {
    local service_name="$1"

    if systemctl is-active --quiet "$service_name"; then
        echo "$service_name is running"
    else
        echo "$service_name is not running"
    fi
}

check_service sshd
check_service docker
```

The service names must exist on the target system.

Use `ssh` instead of `sshd` on Ubuntu installations where the unit is named `ssh.service`.

### 6.3 Local variables

```
calculate_sum() {
    local a="$1"
    local b="$2"

    echo "$((a + b))"
}

RESULT="$(calculate_sum 10 20)"

echo "$RESULT"
```

Output:

```
30
```

`local` limits a variable's scope to the function and functions it calls under Bash's dynamic scoping rules.

### 6.4 Return status vs returning data

Bash functions use `return` for an **exit status**, not an arbitrary numeric result.

```
is_even() {
    local number="$1"

    (( number % 2 == 0 ))
}
```

Usage:

```
if is_even 10; then
    echo "Even"
else
    echo "Odd"
fi
```

For general output values, use stdout or an appropriately scoped variable.

### 6.5 Reusable production functions

```
log_info() {
    printf '[INFO] %s\n' "$*" >&2
}

log_error() {
    printf '[ERROR] %s\n' "$*" >&2
}

die() {
    log_error "$*"
    exit 1
}
```

Example:

```
[[ -d /opt/myapp ]] || die "Application directory missing"
```

These helpers improve consistency.

For more complex scripts, consider adding timestamps and structured log fields.

## 7. Arrays and string operations

Bash supports indexed arrays and associative arrays.

### 7.1 Indexed arrays

```
TOOLS=("git" "docker" "terraform" "kubectl")
```

Get the first element:

```
echo "${TOOLS[0]}"
```

Loop through all elements:

```
for TOOL in "${TOOLS[@]}"; do
    echo "$TOOL"
done
```

Number of elements:

```
echo "${#TOOLS[@]}"
```

### 7.2 Associative arrays

```
declare -A PORTS=(
    [ssh]=22
    [http]=80
    [https]=443
)

echo "${PORTS[https]}"
```

Output:

```
443
```

Associative arrays require Bash rather than a generic POSIX `sh` shell.

### 7.3 String operations

```
APP_NAME="job-portal-production"
```

Length:

```
echo "${#APP_NAME}"
```

Replace text:

```
echo "${APP_NAME/production/staging}"
```

Remove suffix:

```
echo "${APP_NAME%-production}"
```

### 7.4 Quoting arrays correctly

Correct:

```
for ITEM in "${TOOLS[@]}"; do
    echo "$ITEM"
done
```

Unquoted expansion can split values that contain spaces and expand wildcard characters unexpectedly.

This is a common source of Bash bugs.

## 8. Command-line arguments

Production scripts should accept arguments instead of requiring engineers to edit variables inside the code.

### 8.1 Positional arguments

```
#!/usr/bin/env bash

echo "Script name: $0"
echo "First argument: ${1:-}"
echo "Second argument: ${2:-}"
echo "Number of arguments: $#"
```

Run:

```
bash example.sh production 8000
```

### 8.2 Important special parameters

| Parameter  | Meaning                                            |
| ---------- | -------------------------------------------------- |
| `$0`       | Script or shell invocation name                    |
| `$1`, `$2` | Positional arguments                               |
| `$#`       | Number of positional arguments                     |
| `"$@"`     | All arguments as separate quoted values            |
| `"$*"`     | All arguments as a single quoted value             |
| `$?`       | Exit status of most recently completed command     |
| `$$`       | PID of the current shell                           |
| `$!`       | PID of most recently launched asynchronous command |

### 8.3 Safer argument validation

```
#!/usr/bin/env bash
set -euo pipefail

if (( $# != 2 )); then
    echo "Usage: $0 ENVIRONMENT PORT" >&2
    exit 2
fi

ENVIRONMENT="$1"
PORT="$2"

case "$ENVIRONMENT" in
    development|staging|production)
        ;;
    *)
        echo "Invalid environment" >&2
        exit 2
        ;;
esac

if ! [[ "$PORT" =~ ^[0-9]+$ ]]; then
    echo "Port must be numeric" >&2
    exit 2
fi

PORT_NUMBER=$((10#$PORT))

if (( PORT_NUMBER < 1 || PORT_NUMBER > 65535 )); then
    echo "Port must be between 1 and 65535" >&2
    exit 2
fi

printf 'Environment: %s\n' "$ENVIRONMENT"
printf 'Port: %s\n' "$PORT_NUMBER"
```

The `10#` prefix interprets the number as decimal, avoiding octal interpretation for values with leading zeros. In this example, Bash expects at least one digit after the `#`, so additional normalization is appropriate if accepting arbitrary zero-padded inputs such as `0000`.

### **8.4 **`getopts`

For scripts with command-line flags:

```
#!/usr/bin/env bash
set -euo pipefail

ENVIRONMENT="development"
PORT=8000

while getopts ":e:p:" opt; do
    case "$opt" in
        e) ENVIRONMENT="$OPTARG" ;;
        p) PORT="$OPTARG" ;;
        :)
            echo "Missing value for -$OPTARG" >&2
            exit 2
            ;;
        \?)
            echo "Unknown option: -$OPTARG" >&2
            exit 2
            ;;
    esac
done

printf 'Environment: %s\n' "$ENVIRONMENT"
printf 'Port: %s\n' "$PORT"
```

Execute:

```
bash app-config.sh -e staging -p 9000
```

`getopts` is suitable for standard single-letter options. More sophisticated interfaces may justify a different implementation language.

## 9. Exit codes and error handling

This is one of the most important sections for production DevOps.

A script must communicate whether it succeeded.

### 9.1 Exit status

In Unix-style processes:

- `0` normally means success.
- Nonzero normally indicates failure or another non-successful condition.

Example:

```
ls /tmp
echo "$?"
```

### 9.2 Explicit exit codes

```
if [[ ! -d /opt/myapp ]]; then
    echo "Application directory missing" >&2
    exit 1
fi
```

Scripts can choose meaningful exit statuses and document them.

### 9.3 Defensive Bash settings

```
set -Eeuo pipefail
```

| Setting    | Behavior                                      |
| ---------- | --------------------------------------------- |
| `-e`       | Exit on many unhandled command failures       |
| `-E`       | Inherit ERR traps in supported contexts       |
| `-u`       | Error on expansion of unset variables         |
| `pipefail` | Pipeline fails when one of its commands fails |

These options are useful but not a substitute for explicit error handling. `set -e` has exceptions in conditionals, pipelines, command substitutions, and other contexts.

### 9.4 Handling expected failures

Bad design:

```
set -e
grep "ERROR" application.log
```

`grep` returns status `1` when no match exists, which is not necessarily a failure for your intended logic.

Better:

```
if grep -q "ERROR" application.log; then
    echo "Errors detected"
else
    echo "No matching errors found"
fi
```

For applications where a file read error must be distinguished from no matches, inspect the exact exit status. `grep` may return a status greater than `1` for an error.

### 9.5 Traps and cleanup

A trap executes a handler when a specified event or signal occurs.

Example:

```
#!/usr/bin/env bash
set -Eeuo pipefail

TEMP_DIR="$(mktemp -d)"

cleanup() {
    rm -rf -- "$TEMP_DIR"
}

trap cleanup EXIT

echo "Working in: $TEMP_DIR"
touch "$TEMP_DIR/test.txt"
```

The temporary directory is removed when the shell exits normally or from many handled error paths.

**Important:** An EXIT trap does not run if the process is forcibly killed with `SIGKILL`, and it cannot guarantee cleanup after hardware failure.

### 9.6 Error logging with traps

```
#!/usr/bin/env bash
set -Eeuo pipefail

on_error() {
    local status=$?
    local line="$1"

    printf 'ERROR: command failed at line %s, status=%s\n' \
        "$line" "$status" >&2
}

trap 'on_error "$LINENO"' ERR
```

For larger applications, structured logging and explicit validation are usually more useful than relying entirely on generic traps.

## 10. Input/output redirection and pipelines

Shell scripts frequently combine several Linux commands.

### 10.1 Standard streams

| Stream | File descriptor | Purpose        |
| ------ | --------------- | -------------- |
| stdin  | 0               | Standard input |
| stdout | 1               | Normal output  |
| stderr | 2               | Error output   |

### 10.2 Redirect stdout

```
echo "Hello" > output.txt
```

This overwrites the file.

Append:

```
echo "Hello again" >> output.txt
```

### 10.3 Redirect stderr

```
ls /nonexistent 2> error.log
```

### 10.4 Redirect both streams

```
./backup.sh > backup.log 2>&1
```

Or in Bash:

```
./backup.sh &> backup.log
```

### 10.5 Pipes

```
ps aux | grep '[n]ginx'
```

A pipe sends stdout from one command to stdin of the next command.

Another example:

```
journalctl -u docker --no-pager | grep -i error
```

For more reliable process inspection:

```
pgrep -a nginx
```

is preferable to parsing the output of `ps` when suitable.

### 10.6 Here-documents

A here-document supplies multiple lines to a command.

```
cat <<'EOF' > config.txt
APP_NAME=job-portal
APP_ENV=production
EOF
```

Quoting `EOF` disables shell expansion inside the here-document.

This is useful when generating configuration files.

### 10.7 Avoid unsafe text parsing

Do not parse human-readable command output when a structured interface exists.

For example, if you need JSON from an API, use a JSON parser such as `jq` instead of a complex chain of `grep`, `cut`, and `awk`.

## 11. File and text processing

Bash frequently orchestrates Unix text-processing tools.

| Tool    | Purpose                    | Example                             |
| ------- | -------------------------- | ----------------------------------- |
| `grep`  | Search matching lines      | `grep ERROR app.log`                |
| `sed`   | Transform text streams     | `sed 's/dev/prod/' file`            |
| `awk`   | Field-based processing     | `awk '{print $1}' file`             |
| `cut`   | Extract delimited fields   | `cut -d: -f1 /etc/passwd`           |
| `sort`  | Sort text                  | `sort file`                         |
| `uniq`  | Deduplicate adjacent lines | `sort file \\| uniq`                |
| `wc`    | Count lines or bytes       | `wc -l file`                        |
| `find`  | Locate files               | `find /var/log -type f`             |
| `xargs` | Construct arguments        | `find ... -print0 \\| xargs -0 ...` |
| `jq`    | Parse and transform JSON   | `jq '.status' response.json`        |

### 11.1 Find large files

```
find /var/log -type f -size +100M -print
```

### 11.2 Count error lines

```
grep -c 'ERROR' application.log
```

### 11.3 List usernames

```
cut -d: -f1 /etc/passwd
```

### 11.4 Parse JSON

Given:

```
{
  "service": "api",
  "status": "healthy"
}
```

Run:

```
jq -r '.status' status.json
```

Output:

```
healthy
```

### 11.5 Safely process filenames

Linux filenames can contain spaces, tabs, and newlines.

For robust file processing, use null-delimited filenames:

```
find /tmp/test-data -type f -print0 |
while IFS= read -r -d '' FILE; do
    printf 'Found: %s\n' "$FILE"
done
```

This is safer than:

```
for FILE in $(find /tmp/test-data -type f); do
    ...
done
```

which can break on filenames containing whitespace.

## 12. Process control and concurrency

Scripts can launch multiple processes, run work in the background, and wait for results.

### 12.1 Background execution

```
sleep 10 &
```

The `&` starts the command asynchronously.

Get its PID:

```
echo "$!"
```

### 12.2 Wait for a background process

```
sleep 5 &
PID=$!

wait "$PID"

echo "Background task finished"
```

`wait` returns the exit status of the waited-for job.

### 12.3 Prevent overlapping scripts

This is essential for backups, deployments, and scheduled jobs.

Example:

```
#!/usr/bin/env bash
set -Eeuo pipefail

LOCK_FILE="/tmp/myapp-backup.lock"

exec 9>"$LOCK_FILE"

if ! flock -n 9; then
    echo "Backup already running" >&2
    exit 1
fi

echo "Performing backup..."
sleep 5
```

The lock is released when the process closes its file descriptor or exits.

For a production service, use a controlled lock path with appropriate ownership, and ensure every competing invocation uses the same locking mechanism.

### 12.4 Timeouts

```
timeout 30s curl -fS https://example.com/health
```

This limits the duration of a command.

Always define appropriate timeouts for network operations. Without them, scripts may remain stuck waiting for an unresponsive dependency.

### 12.5 Parallel execution trade-offs

Parallel execution can improve performance, but it may also:

- Overload CPUs or disks.
- Exhaust API rate limits.
- Create file contention.
- Produce output in unexpected order.
- Complicate error handling.

For routine infrastructure scripts, prefer simple sequential execution until parallelism is clearly needed.

## 13. Debugging and testing Bash scripts

A script that works once on your laptop is not necessarily production-ready.

### 13.1 Syntax checking

```
bash -n deploy.sh
```

This checks Bash syntax without executing the script.

It does not identify every logical or runtime problem.

### 13.2 Debug mode

```
bash -x deploy.sh
```

Bash prints commands as they execute, after relevant expansions.

**Security warning:** Debug output may contain passwords, tokens, and other secrets.

Never enable unrestricted tracing around production credentials.

### 13.3 ShellCheck

ShellCheck is a static analysis tool that catches common shell scripting errors.

Ubuntu:

```
sudo apt install shellcheck
```

On Amazon Linux, check availability in your enabled repositories before installation.

Run:

```
shellcheck deploy.sh
```

It can identify problems involving:

- Unquoted variables.
- Unsafe word splitting.
- Incorrect test syntax.
- Unused or suspicious variables.
- Common command substitution mistakes.
- Several portability issues.

### 13.4 shfmt

`shfmt` formats shell scripts consistently.

Example:

```
shfmt -d deploy.sh
```

This shows formatting differences without rewriting the file.

### 13.5 Automated testing with Bats

Bats (Bash Automated Testing System) helps test shell scripts.

Consider:

```
#!/usr/bin/env bash

greet() {
    printf 'Hello %s\n' "$1"
}
```

A Bats test can invoke the script and compare its output and exit status.

Example test:

```
#!/usr/bin/env bats

@test "greeting succeeds" {
    run bash greet.sh DevOps

    [ "$status" -eq 0 ]
    [ "$output" = "Hello DevOps" ]
}
```

This assumes `greet.sh` is an executable program that calls its greeting function.

For larger scripts, test functions and side effects separately using temporary directories and mock commands.

### 13.6 Testing strategy

Syntax

bash -n

Static analysis

shellcheck

Formatting

shfmt

Functional tests

Bats and controlled inputs

Integration tests

Disposable VM or container

Operational verification

Logs, exit codes, health checks, rollback

## 14. Production project 1 — Linux server health monitor

This project checks CPU load, memory usage, filesystem usage, and the state of an application service.

For a more meaningful production monitor, CPU utilization should be measured over a time interval. The example below instead captures **load average**, which is related to runnable and some blocked tasks, not a direct CPU utilization percentage.

### Create the script

```
nano server-health.sh
```

```
#!/usr/bin/env bash
set -Eeuo pipefail

SERVICE="${1:-ssh}"

log() {
    printf '[%s] %s\n' "$(date -u +%FT%TZ)" "$*"
}

log "Starting health check"
log "Hostname: $(hostname)"

# Load average
LOAD_AVG="$(cut -d' ' -f1 /proc/loadavg)"
CPU_COUNT="$(nproc)"

log "1-minute load average: $LOAD_AVG"
log "Available CPUs: $CPU_COUNT"

# Memory availability
MEM_TOTAL="$(awk '/MemTotal:/ {print $2}' /proc/meminfo)"
MEM_AVAILABLE="$(awk '/MemAvailable:/ {print $2}' /proc/meminfo)"

MEM_USAGE=$(( (MEM_TOTAL - MEM_AVAILABLE) * 100 / MEM_TOTAL ))

log "Estimated memory pressure: ${MEM_USAGE}%"

# Root filesystem usage
DISK_USAGE="$(df -P / | awk 'NR==2 {gsub(/%/, "", $5); print $5}')"

log "Root filesystem usage: ${DISK_USAGE}%"

FAILED=0

if (( DISK_USAGE >= 90 )); then
    log "CRITICAL: root filesystem usage >= 90%"
    FAILED=1
fi

if (( MEM_USAGE >= 90 )); then
    log "WARNING: low available memory"
fi

# Service check
if systemctl is-active --quiet "$SERVICE"; then
    log "Service $SERVICE is active"
else
    log "ERROR: service $SERVICE is not active"
    FAILED=1
fi

if (( FAILED != 0 )); then
    log "Health check failed"
    exit 1
fi

log "Health check completed successfully"
```

### Execute

```
chmod +x server-health.sh
./server-health.sh ssh
```

For Amazon Linux:

```
./server-health.sh sshd
```

### Example output

```
[2026-11-29T02:00:00Z] Starting health check
[2026-11-29T02:00:00Z] Hostname: web-01
[2026-11-29T02:00:00Z] 1-minute load average: 0.35
[2026-11-29T02:00:00Z] Available CPUs: 2
[2026-11-29T02:00:00Z] Estimated memory pressure: 34%
[2026-11-29T02:00:00Z] Root filesystem usage: 52%
[2026-11-29T02:00:00Z] Service ssh is active
[2026-11-29T02:00:00Z] Health check completed successfully
```

These are illustrative values.

### Production improvements

The script is useful for learning, but it is not a replacement for Prometheus, CloudWatch, or a full monitoring stack.

A production version should also provide:

- Metric history and trending.
- Multiple filesystem checks.
- Network reachability and application-level health.
- Timeouts.
- Alert deduplication.
- Proper severity thresholds.
- Host-specific baselines.
- Centralized telemetry.

## 15. Production project 2 — Automated application backup

This example creates a consistent archive of a **static test directory**.

Do not use it directly for a live database that requires application-aware backup procedures.

### Script

```
#!/usr/bin/env bash
set -Eeuo pipefail

SOURCE="${SOURCE:-/srv/myapp-data}"
DEST="${DEST:-/srv/backups}"

umask 077

[[ -d "$SOURCE" ]] || {
    echo "Source directory does not exist" >&2
    exit 1
}

mkdir -p "$DEST"

TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
ARCHIVE="$DEST/backup-$TIMESTAMP.tar.gz"
TEMP="$ARCHIVE.partial"

cleanup() {
    rm -f -- "$TEMP"
}

trap cleanup EXIT

# Avoid concurrent backups.
exec 9>"$DEST/.backup.lock"

if ! flock -n 9; then
    echo "Another backup is running" >&2
    exit 1
fi

echo "Starting backup"

tar -czf "$TEMP" \
    -C "$(dirname "$SOURCE")" \
    "$(basename "$SOURCE")"

gzip -t "$TEMP"
tar -tzf "$TEMP" > /dev/null

mv -- "$TEMP" "$ARCHIVE"

sha256sum "$ARCHIVE" > "$ARCHIVE.sha256"

echo "Backup created: $ARCHIVE"
```

### What this script demonstrates

- Configurable source and destination.
- Directory validation.
- Secure default file permissions.
- Temporary archive creation.
- Locking to prevent overlap.
- Archive verification.
- Cleanup after failure.
- Checksum generation.

### Verify the result

```
sha256sum -c backup-YYYYMMDDTHHMMSSZ.tar.gz.sha256
```

Then perform a restore into a temporary directory.

**Important:** A successful checksum confirms agreement with the stored digest; it does not prove that live application data was backed up consistently.

## 16. Production project 3 — Safe Docker deployment on EC2

A deployment script should not immediately destroy the currently running container before confirming that a replacement is ready.

A safer production approach includes:

1. Acquiring a deployment lock.
2. Determining the exact release version.
3. Pulling an immutable image reference.
4. Starting the candidate on a separate local port.
5. Checking its health.
6. Switching traffic through a reverse proxy or orchestrator.
7. Monitoring the new release.
8. Rolling back if validation fails.

### Simplified deployment logic

```
GitHub Actions
      |
      v
Validate deployment inputs
      |
      v
Acquire deployment lock
      |
      v
Pull versioned Docker image
      |
      v
Start candidate container
      |
      v
HTTP health check
      |
      +---- Failure ---> Remove candidate, preserve old release
      |
      v
Switch reverse-proxy traffic
      |
      v
Verify production endpoint
      |
      +---- Failure ---> Roll back traffic
      |
      v
Complete deployment
```

For a real production system, using a deployment controller, orchestrator, or an established blue-green deployment process is often safer than hand-building all traffic-switching logic in Bash.

### Minimal deployment validation script

This script checks whether a container image exists locally and whether a candidate application responds successfully on a configured health endpoint.

```
#!/usr/bin/env bash
set -Eeuo pipefail

IMAGE="${1:?Usage: $0 IMAGE}"
HEALTH_URL="${2:-http://127.0.0.1:18000/health}"

if ! docker image inspect "$IMAGE" >/dev/null 2>&1; then
    echo "ERROR: Docker image not available: $IMAGE" >&2
    exit 1
fi

echo "Image available: $IMAGE"

if curl \
    --fail \
    --silent \
    --show-error \
    --connect-timeout 3 \
    --max-time 10 \
    "$HEALTH_URL" > /dev/null; then

    echo "Application health check passed"
else
    echo "Application health check failed" >&2
    exit 1
fi
```

The script deliberately does not stop, remove, or replace production containers. It is a safe foundation for a larger deployment workflow.

## 17. Shell scripting in CI/CD pipelines

GitHub Actions, Jenkins, GitLab CI, and other delivery systems frequently execute Bash scripts.

A recommended project layout is:

```
myapp/
├── app/
├── scripts/
│   ├── test.sh
│   ├── build.sh
│   ├── deploy.sh
│   └── health-check.sh
├── tests/
│   └── shell/
└── .github/
    └── workflows/
        └── ci.yml
```

The advantage is that the same tested scripts can run locally and in automation.

### Example GitHub Actions workflow

```
name: Shell Script CI

on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

jobs:
  validate-scripts:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Install analysis tools
        run: |
          sudo apt-get update
          sudo apt-get install -y shellcheck

      - name: Validate Bash syntax
        run: |
          find scripts -type f -name '*.sh' -print0 |
          while IFS= read -r -d '' script; do
            bash -n "$script"
          done

      - name: Run ShellCheck
        run: |
          find scripts -type f -name '*.sh' -print0 |
          while IFS= read -r -d '' script; do
            shellcheck "$script"
          done
```

Production workflows should pin third-party actions to reviewed commit SHAs where required by the organization's supply-chain security policy.

### How Bash fits into DevOps

| Technology     | Bash use case                          |
| -------------- | -------------------------------------- |
| Linux          | Administration and maintenance         |
| Git            | Automation of repository operations    |
| Docker         | Build and run orchestration            |
| Kubernetes     | `kubectl`-based operational scripts    |
| Terraform      | Preflight checks and CLI orchestration |
| Ansible        | Supporting scripts and validation      |
| GitHub Actions | CI/CD execution steps                  |
| AWS CLI        | Cloud administration workflows         |
| Monitoring     | Diagnostic and reporting scripts       |

For repeatable infrastructure configuration, Terraform or Ansible may be more appropriate than hundreds of imperative Bash commands.

## 18. Troubleshooting shell scripting problems

| Symptom                           | Likely cause                                   | How to diagnose                       |
| --------------------------------- | ---------------------------------------------- | ------------------------------------- |
| `Permission denied`               | Missing execute bit or filesystem restrictions | `ls -l`, `mount`, `namei -l`          |
| `command not found`               | Wrong PATH or missing program                  | `command -v`, `echo "$PATH"`          |
| `bad interpreter`                 | Incorrect shebang or Windows line endings      | `head -n 1`, `file script.sh`         |
| `unbound variable`                | Unset variable with `set -u`                   | Inspect variable assignments          |
| Script exits unexpectedly         | `set -e` behavior or nonzero exit              | `bash -x`, explicit status checks     |
| Works manually but not in cron    | Environment or working directory differs       | Inspect cron and script logs          |
| Output contains unexpected spaces | Unquoted expansions                            | ShellCheck                            |
| Backup silently fails             | Incorrect error handling                       | Inspect exit codes and restore output |
| Two copies interfere              | Missing concurrency controls                   | `flock`, process inspection           |
| Script hangs                      | Unbounded external command                     | `timeout`, network diagnostics        |

### Example: Windows line endings

A script created on Windows may contain CRLF line endings.

Linux can report:

```
/usr/bin/env: 'bash\r': No such file or directory
```

Inspect:

```
file script.sh
```

Convert using `dos2unix` if installed:

```
dos2unix script.sh
```

Or use a controlled editor configured for LF line endings.

### Example: Wrong working directory

This is fragile:

```
cat config.txt
```

It assumes the script starts from the correct directory.

A Bash script can determine its own directory:

```
SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
```

Then:

```
cat "$SCRIPT_DIR/config.txt"
```

For scripts that may be called through symbolic links, additional path-resolution handling may be necessary.

### A production root-cause-analysis process

When a script fails:

1. Identify the exact command and error.
2. Record the script version and execution environment.
3. Check the user's permissions and working directory.
4. Inspect inputs, paths, and variables.
5. Reproduce in a safe test environment.
6. Identify the first failing operation.
7. Fix the underlying cause.
8. Add a regression test.
9. Verify recovery and document prevention.

## 19. Hands-on shell scripting lab tracker

**Shell scripting lab progress**

0/45 tasks

Lab 1 — Bash fundamentals

Create and execute a Bash script

Understand shebangs and executable permissions

Display user, hostname, and date

Compare executing and sourcing scripts

Check script exit status

Lab 2 — Variables and input

Create and expand variables

Compare single and double quotes

Use command substitution

Read user input

Validate required variables

Lab 3 — Conditions and loops

Create if/elif/else logic

Write numeric and string comparisons

Check files and directories

Write for and while loops

Process a file line by line

Lab 4 — Functions and arrays

Write reusable functions

Use function arguments and local variables

Create an indexed array

Create an associative array

Process arrays with correct quoting

Lab 5 — Arguments and error handling

Read positional arguments

Implement getopts

Use meaningful exit codes

Implement cleanup traps

Handle expected failures explicitly

Lab 6 — Files and processes

Use grep, sed, and awk

Parse JSON using jq

Work with stdout and stderr

Launch and wait for background jobs

Prevent overlap with flock

Lab 7 — Production automation

Build a server health monitor

Create an automated backup script

Verify backup integrity

Create a deployment preflight script

Schedule a script with systemd or cron

Lab 8 — Testing and security

Run bash -n

Run ShellCheck

Use bash -x safely

Review unsafe variable expansion

Test failure and recovery paths

Lab 9 — DevOps capstone

Build a scripts/ repository structure

Create a GitHub Actions validation workflow

Run scripts on a disposable EC2 instance

Collect logs and verify exit statuses

Document a runbook and rollback procedure

Open next practical lab 

## 20. Shell scripting interview questions

Select each question to reveal the answer.

01What is shell scripting?

02What is the difference between Bash and sh?

03What is a shebang?

04What is the difference between source and bash script.sh?

05What is the difference between $@ and $\*?

06What is $?

07What does set -e do?

08What is pipefail?

09Why quote variables?

10What is command substitution?

11What is the difference between return and exit?

12What is an associative array?

13What does trap do?

14What is flock?

15How do you debug a Bash script?

16Why might Bash scripts fail in cron?

17What is idempotency?

18When should you prefer Python over Bash?

19How do you secure Bash automation?

20How do you make a deployment script production-ready?

## 21. Essential command reference

| Command or syntax          | Purpose                       |
| -------------------------- | ----------------------------- |
| `bash script.sh`           | Run with Bash                 |
| `chmod +x script.sh`       | Mark executable               |
| `./script.sh`              | Execute using shebang         |
| `source file`              | Execute in current shell      |
| `VAR=value`                | Assign variable               |
| `export VAR=value`         | Export variable               |
| `$(command)`               | Command substitution          |
| `$((expression))`          | Arithmetic expansion          |
| `read -r`                  | Read input                    |
| `[[ condition ]]`          | Bash conditional test         |
| `(( expression ))`         | Arithmetic evaluation         |
| `if`, `elif`, `else`       | Branching                     |
| `case`                     | Multiple-choice branching     |
| `for`, `while`, `until`    | Loops                         |
| `function_name() { ...; }` | Function definition           |
| `local`                    | Function-local variable       |
| `"$@"`                     | Preserve positional arguments |
| `getopts`                  | Parse short flags             |
| `exit`                     | Terminate with status         |
| `trap`                     | Install signal/event handlers |
| `set -Eeuo pipefail`       | Defensive execution settings  |
| `flock`                    | Advisory process locking      |
| `timeout`                  | Bound command execution time  |
| `bash -n`                  | Syntax check                  |
| `bash -x`                  | Trace execution               |
| `shellcheck`               | Static analysis               |
| `shfmt`                    | Format shell scripts          |

## 22. Final capstone — Production Linux automation toolkit

Build a Git repository containing a collection of reusable Bash automation scripts.

```
linux-automation/
├── scripts/
│   ├── system-info.sh
│   ├── disk-monitor.sh
│   ├── service-check.sh
│   ├── backup.sh
│   ├── backup-verify.sh
│   ├── deploy-preflight.sh
│   └── cleanup.sh
├── config/
│   └── example.env
├── tests/
│   └── shell/
├── .github/
│   └── workflows/
│       └── validate.yml
├── .shellcheckrc
└── README.md
```

### Capstone requirements

Your scripts should support configuration through arguments or environment variables, reject invalid input, use the minimum required privileges, handle errors reliably, emit useful logs, avoid unsafe concurrent execution, and provide verifiable outputs.

The GitHub Actions workflow should run syntax checks, static analysis, and automated tests before changes are accepted.

Deploy the toolkit to a disposable EC2 instance and demonstrate that a scheduled task can run successfully, handle a simulated failure, and provide diagnostic evidence.

### What you should be able to do after Module 15

You are ready for practical DevOps shell scripting when you can independently build an automation script that:

- Accepts configuration safely.
- Validates system prerequisites.
- Handles expected and unexpected failures.
- Avoids accidentally destructive operations.
- Can be tested without production access.
- Produces meaningful exit codes and logs.
- Runs consistently from cron, systemd, or CI/CD.
- Is understandable and maintainable by another engineer.

**Key engineering principle:** The goal of shell scripting is not to automate as many commands as possible. It is to make operational work predictable, repeatable, testable, and safe.

**Next module: Module 16 — Linux Performance Monitoring & Troubleshooting** — CPU, RAM, swap, disk I/O, network performance, `top`, `htop`, `vmstat`, `iostat`, `sar`, `pidstat`, `lsof`, bottleneck identification, and production incident root-cause analysis.

# Linux Administration Masterclass — Module 26: Environment Variables

Beginner → Intermediate → Advanced → Production DevOps / Cloud / SRE

**Environment variables** are named values made available to processes through their execution environment. They allow Linux programs, shell scripts, services, containers, and deployment pipelines to receive configuration without requiring every setting to be hardcoded into application source code.

Environment variables are fundamental to Linux administration and DevOps because they influence application behavior, command execution, authentication, networking, and deployment environments.

For example, a Python application might use:

```
APP_ENV=production
APP_PORT=8000
LOG_LEVEL=INFO
DATABASE_HOST=db.internal
```

These values let the same application run in development, staging, and production with different configurations.

But an important distinction is that **environment variables are a configuration transport mechanism, not a secure secret-storage system**.

By the end of this module, you should understand how variables work internally, where they are defined, how they propagate between processes, how they are used by systemd, Docker, Kubernetes, and AWS, and how to troubleshoot configuration failures.

## Module 26 syllabus

| Section | Topic                                    | Practical outcome                               |
| ------- | ---------------------------------------- | ----------------------------------------------- |
| 1       | Environment variable fundamentals        | Understand variables and process environments   |
| 2       | Shell variables vs environment variables | Understand scope and inheritance                |
| 3       | Essential commands                       | Use `env`, `printenv`, `export`, `unset`        |
| 4       | Variable expansion                       | Understand quoting, defaults, and substitutions |
| 5       | Variable persistence                     | Configure shell startup files                   |
| 6       | Login and non-login shells               | Understand how environments are initialized     |
| 7       | PATH management                          | Diagnose command lookup issues                  |
| 8       | Shell scripts                            | Build configurable automation                   |
| 9       | systemd environment                      | Configure Linux services                        |
| 10      | Application configuration                | Manage Python and Django settings               |
| 11      | Docker and Docker Compose                | Configure containers                            |
| 12      | Kubernetes                               | Configure pods and deployments                  |
| 13      | CI/CD environments                       | Understand GitHub Actions variables             |
| 14      | AWS EC2                                  | Apply configuration securely                    |
| 15      | Security                                 | Protect credentials and prevent leakage         |
| 16      | Troubleshooting                          | Diagnose configuration incidents                |
| 17      | Practical labs                           | Build production-ready skills                   |
| 18      | Interviews and capstone                  | Validate engineering knowledge                  |

## 1. What are environment variables?

An environment variable is a name-value pair available to a process.

Examples:

```
HOME=/home/ubuntu
USER=ubuntu
SHELL=/bin/bash
PATH=/usr/local/bin:/usr/bin:/bin
LANG=en_US.UTF-8
APP_ENV=production
```

Environment variables are commonly used for:

- Application configuration.
- Executable search paths.
- Language and locale settings.
- Runtime behavior.
- Service configuration.
- Cloud SDK configuration.
- Temporary credentials and authentication context.
- CI/CD pipeline configuration.

### 1.1 How environment variables work

Consider the following simplified process tree:

```
Linux
  |
  v
systemd / login service
  |
  v
User shell
  |
  +-- PATH=/usr/local/bin:/usr/bin:/bin
  +-- APP_ENV=production
  |
  v
Python process
  |
  +-- PATH=/usr/local/bin:/usr/bin:/bin
  +-- APP_ENV=production
  |
  v
Application reads configuration
```

When a parent process launches a child process, it normally provides a new environment to that child.

The child receives the environment supplied at process creation. It does not maintain an automatically synchronized reference to its parent's future changes.

### 1.2 A practical example

Set a variable:

```
APP_NAME="job-portal"
```

Display it:

```
echo "$APP_NAME"
```

Output:

```
job-portal
```

Now export it:

```
export APP_NAME
```

Start a child Bash process:

```
bash -c 'echo "$APP_NAME"'
```

Output:

```
job-portal
```

Because `APP_NAME` was exported, the child Bash process received it.

### 1.3 Why this is important

Suppose you write a deployment script that needs to know whether it is deploying to staging or production.

Instead of editing the script each time:

```
export APP_ENV=production
./deploy.sh
```

The script can read `APP_ENV` and apply the appropriate deployment configuration.

This improves reuse, provided the application validates those values and does not trust arbitrary environment input blindly.

## 2. Shell variables vs environment variables

These concepts are related but are not identical.

### 2.1 Shell variable

A shell variable exists within the current shell.

```
PROJECT="linux-training"
```

Check:

```
echo "$PROJECT"
```

Output:

```
linux-training
```

Now start a child process:

```
bash -c 'echo "${PROJECT:-not-defined}"'
```

Output:

```
not-defined
```

Because the variable was not exported, it was not included in the environment of the child Bash process.

### 2.2 Environment variable

Export the variable:

```
export PROJECT
```

Now:

```
bash -c 'echo "$PROJECT"'
```

Output:

```
linux-training
```

### 2.3 Comparison

| Feature                                  | Shell variable     | Exported environment variable         |
| ---------------------------------------- | ------------------ | ------------------------------------- |
| Available in current shell               | Yes                | Yes                                   |
| Automatically passed to child processes  | No                 | Yes, unless environment is overridden |
| Created with assignment                  | Yes                | Yes                                   |
| Requires `export` for inheritance        | Yes                | Already exported                      |
| Visible through current shell expansion  | Yes                | Yes                                   |
| Suitable for local script state          | Yes                | Sometimes                             |
| Suitable for child process configuration | Not until exported | Yes                                   |

### 2.4 What happens internally?

When a Linux process executes a new program through an interface such as `execve()`, it provides an argument vector and an environment array.

Conceptually:

```
execve(path, argv, envp);
```

The environment is represented by strings resembling:

```
APP_ENV=production
LOG_LEVEL=INFO
PATH=/usr/bin:/bin
```

The `execve()` interface receives the supplied environment; it does not automatically copy every non-exported Bash variable.

### 2.5 Can a child process change the parent's environment?

Not through ordinary environment-variable assignment.

Example:

```
bash -c 'export APP_ENV=staging'
```

After this child exits:

```
echo "${APP_ENV:-unset}"
```

The parent retains its own previous value.

This happens because the child operates in a separate process context.

### 2.6 What about `source`?

Consider:

```
source config.sh
```

Or:

```
. config.sh
```

Sourcing executes commands within the current shell, so assignments can modify that shell's variables.

This differs from:

```
bash config.sh
```

which runs another Bash process.

**Security warning:** Sourcing a file executes shell code. Never source an untrusted configuration file.

## 3. Essential environment variable commands

### 3.1 `env`

Display the environment supplied to the `env` process:

```
env
```

Example:

```
HOME=/home/ubuntu
USER=ubuntu
PATH=/usr/local/bin:/usr/bin:/bin
```

### 3.2 `printenv`

Display all environment variables:

```
printenv
```

Inspect a specific variable:

```
printenv HOME
```

### 3.3 `echo`

Display a shell variable or environment variable:

```
echo "$HOME"
```

Unlike `printenv`, Bash expansion can also access non-exported shell variables.

### 3.4 `export`

Create and export a variable:

```
export APP_ENV=staging
```

Or:

```
APP_ENV=staging
export APP_ENV
```

### 3.5 `unset`

Remove a variable from the current shell:

```
unset APP_ENV
```

Verify:

```
echo "${APP_ENV:-unset}"
```

Expected output:

```
unset
```

`unset` does not retroactively remove a value already supplied to running child processes, nor does it erase that value from logs or other storage.

### 3.6 `declare`

Display shell variables and their attributes:

```
declare -p HOME
```

Create a shell variable:

```
declare PROJECT="job-portal"
```

Declare an exported variable in Bash:

```
declare -x PROJECT="job-portal"
```

### 3.7 `set`

Running:

```
set
```

displays shell variables, functions, and related shell state.

It can produce a large amount of output, so use it carefully.

### 3.8 `env` vs `set` vs `printenv`

| Command           | What it displays                                       |
| ----------------- | ------------------------------------------------------ |
| `env`             | Environment supplied to the command                    |
| `printenv`        | Environment variable values                            |
| `set`             | Shell variables, functions, and additional shell state |
| `declare -p NAME` | Named Bash variable and attributes                     |
| `echo "$NAME"`    | Value after shell expansion                            |

### 3.9 One-command environment assignment

Instead of changing the environment for all subsequent commands:

```
APP_ENV=staging python3 app.py
```

This assignment applies to that command's execution environment.

Another example:

```
LOG_LEVEL=DEBUG ./health-check.sh
```

This is useful for testing configuration safely without changing the current shell's persistent settings.

## 4. Variable expansion and substitution

Bash supports several useful expansion operators.

### 4.1 Basic expansion

```
APP_NAME="job-portal"

echo "$APP_NAME"
```

### 4.2 Braces

```
echo "${APP_NAME}_backend"
```

Output:

```
job-portal_backend
```

Braces identify the intended variable name.

### 4.3 Default values

```
APP_PORT="${APP_PORT:-8000}"
```

If `APP_PORT` is unset or empty, the expression uses `8000`.

### 4.4 Required variables

```
: "${DATABASE_HOST:?DATABASE_HOST is required}"
```

This causes an error if the variable is unset or empty.

For deployment automation, this is much safer than silently accepting an empty database hostname.

### 4.5 Assign a default value

```
: "${LOG_LEVEL:=INFO}"
```

If `LOG_LEVEL` is unset or empty, Bash assigns `INFO`.

### 4.6 Check whether a variable is set

```
if [[ -v APP_ENV ]]; then
    echo "APP_ENV exists"
fi
```

`[[ -v ... ]]` is Bash-specific.

### 4.7 Difference between `:-` and `-`

```
${VAR:-default}
```

Uses the default if `VAR` is unset **or empty**.

```
${VAR-default}
```

Uses the default only if `VAR` is **unset**.

This distinction is important because an intentionally empty setting may have a different meaning from a missing setting.

### 4.8 Single vs double quotes

```
NAME="DevOps"
```

```
echo '$NAME'
```

Output:

```
$NAME
```

```
echo "$NAME"
```

Output:

```
DevOps
```

Double quotes expand variables and generally prevent unintended word splitting and pathname expansion.

**Best practice:** Quote string variable expansions in Bash unless a specific operation requires different behavior.

## 5. Persistent environment variables

Variables assigned in a terminal usually disappear when that shell exits, unless they are recreated by some configuration mechanism.

Linux provides several files and mechanisms for defining variables during session initialization.

### 5.1 Common configuration files

| File                        | Typical purpose                                                             |
| --------------------------- | --------------------------------------------------------------------------- |
| `~/.bashrc`                 | Interactive non-login Bash configuration                                    |
| `~/.bash_profile`           | Bash login-shell startup, if present                                        |
| `~/.bash_login`             | Alternative Bash login startup file                                         |
| `~/.profile`                | Common login-shell profile                                                  |
| `/etc/profile`              | System-wide login-shell configuration                                       |
| `/etc/profile.d/*.sh`       | System-wide profile fragments where sourced                                 |
| `/etc/environment`          | System-level environment configuration read by supported session mechanisms |
| `/etc/environment.d/*.conf` | Environment generator configuration for supported systemd user environments |

These files are not all read by every shell or service.

### 5.2 Configure a user variable

On Ubuntu or Amazon Linux with Bash, you can add a non-sensitive variable to your interactive shell configuration.

Open:

```
nano ~/.bashrc
```

Add:

```
export DEVOPS_LAB="$HOME/devops-labs"
```

Reload it in the current shell:

```
source ~/.bashrc
```

Verify:

```
echo "$DEVOPS_LAB"
```

### 5.3 Configure login-shell variables

A login Bash shell normally reads the first available file among:

```
~/.bash_profile
~/.bash_login
~/.profile
```

It does not automatically read every file in that list.

Many Linux distributions configure their profile files to source `~/.bashrc` where appropriate, but that behavior is distribution- and account-dependent.

### 5.4 `/etc/environment`

A common Ubuntu configuration file:

```
/etc/environment
```

It may contain entries like:

```
APP_REGION=ap-south-1
APP_ENV=production
```

**Important:** `/etc/environment` is not a normal Bash script. Its parsing rules depend on the software reading it, such as PAM's environment module.

Do not assume that shell constructs such as `export`, command substitution, or arbitrary variable expansion work there.

Editing this file also does not automatically update all existing processes or services.

### 5.5 Login shells vs non-login shells

This distinction explains many environment-related production failures.

| Shell type                 | Example            | Typical initialization                                    |
| -------------------------- | ------------------ | --------------------------------------------------------- |
| Interactive login Bash     | `bash --login`     | Login profile files                                       |
| Interactive non-login Bash | `bash -i`          | `~/.bashrc`                                               |
| Non-interactive Bash       | `bash script.sh`   | No automatic `.bashrc` sourcing under ordinary conditions |
| Sourced script             | `source script.sh` | Current shell environment                                 |

Non-interactive Bash has additional configurable startup behavior through `BASH_ENV`, but that should not be treated as a universal configuration mechanism.

### 5.6 Why cron and systemd behave differently

Cron jobs and systemd services do not necessarily inherit your interactive login shell's variables.

For example:

```
export APP_ENV=production
```

in your terminal does not automatically make `APP_ENV` available to an unrelated systemd service.

That service receives its environment from its own manager and configuration.

**Production principle:** Configure each service's environment explicitly rather than depending on a human user's interactive shell files.

## 6. PATH management

`PATH` is one of the most important environment variables in Linux.

It contains a colon-separated list of directories searched when executing a command by name.

### 6.1 Inspect PATH

```
echo "$PATH"
```

Example:

```
/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/bin
```

### 6.2 How command lookup works

When you execute:

```
python3 --version
```

Bash first considers its relevant shell command-resolution rules, including builtins, functions, command hashing, and executables found through `PATH`.

For an external executable, the shell searches the appropriate directories.

Example:

```
PATH=/usr/local/bin:/usr/bin:/bin

Command: python3
            |
            v
Check /usr/local/bin
            |
            v
Check /usr/bin
            |
            v
Execute matching program
```

### 6.3 Find an executable

```
command -v python3
```

Inspect command resolution:

```
type -a python3
```

### 6.4 Add a directory to PATH

Suppose custom utilities are installed in:

```
/home/ubuntu/tools/bin
```

Use:

```
export PATH="$HOME/tools/bin:$PATH"
```

Now Bash can search that directory before later PATH entries.

### 6.5 Append instead of prepend

```
export PATH="$PATH:$HOME/tools/bin"
```

Appending reduces the chance of your custom directory overriding a system executable with the same name.

### 6.6 Security concerns

Never casually insert a writable, untrusted directory at the start of a privileged process's `PATH`.

An attacker may place a malicious executable there with the same name as a command invoked by a script.

For privileged automation, prefer explicit executable paths and a reviewed PATH.

### 6.7 Troubleshooting `command not found`

Example:

```
terraform: command not found
```

Check:

```
command -v terraform
```

Inspect PATH:

```
printf '%s\n' "$PATH" | tr ':' '\n'
```

Check whether the executable actually exists, has execute permission, and is compatible with the host architecture.

Do not assume every `command not found` message means only that PATH is incorrect. The program may simply not be installed.

## 7. Environment variables in shell scripts

Shell scripting and environment variables are tightly connected.

A production script should validate its configuration instead of silently relying on unspecified defaults.

### 7.1 Create a configurable script

Create:

```
nano app-config.sh
```

Add:

```
#!/usr/bin/env bash
set -Eeuo pipefail

APP_ENV="${APP_ENV:-development}"
APP_PORT="${APP_PORT:-8000}"

case "$APP_ENV" in
    development|staging|production)
        ;;
    *)
        echo "Invalid APP_ENV: $APP_ENV" >&2
        exit 2
        ;;
esac

if ! [[ "$APP_PORT" =~ ^[0-9]{1,5}$ ]]; then
    echo "APP_PORT must contain 1-5 digits" >&2
    exit 2
fi

PORT_NUMBER=$((10#$APP_PORT))

if (( PORT_NUMBER < 1 || PORT_NUMBER > 65535 )); then
    echo "Port must be between 1 and 65535" >&2
    exit 2
fi

printf 'Environment: %s\n' "$APP_ENV"
printf 'Port: %s\n' "$PORT_NUMBER"
```

This example accepts ordinary positive port values, including some zero-padded forms. All-zero values are rejected by the numeric-range validation.

### 7.2 Execute with default values

```
bash app-config.sh
```

Expected:

```
Environment: development
Port: 8000
```

### 7.3 Override the configuration

```
APP_ENV=staging APP_PORT=9000 \
  bash app-config.sh
```

Expected:

```
Environment: staging
Port: 9000
```

### 7.4 Test invalid configuration

```
APP_ENV=unknown APP_PORT=9000 \
  bash app-config.sh
```

The script should exit nonzero.

### 7.5 Required vs optional configuration

Use required values for configuration without which the application cannot function:

```
: "${DATABASE_HOST:?DATABASE_HOST is required}"
```

Use defaults for settings where a safe default is meaningful:

```
LOG_LEVEL="${LOG_LEVEL:-INFO}"
```

Do not silently default critical production endpoints to development or localhost values.

### 7.6 Configuration precedence

Applications often combine several configuration sources.

A common explicit policy is:

```
Command-line arguments
         |
         v
Environment variables
         |
         v
Configuration file
         |
         v
Application defaults
```

This is a **design choice**, not a universal Linux rule.

Your application must document and implement its own precedence.

## 8. Environment variables in systemd services

systemd services have an execution environment that is managed separately from your terminal.

### 8.1 `Environment=`

Example service:

```
[Unit]
Description=Job Portal Application
After=network.target

[Service]
Type=simple
User=myapp
Group=myapp
WorkingDirectory=/opt/job-portal

Environment=APP_ENV=production
Environment=APP_PORT=8000
Environment=LOG_LEVEL=INFO

ExecStart=/opt/job-portal/venv/bin/python app.py
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

This assumes the user, group, application directory, Python environment, and application entry point exist.

### 8.2 `EnvironmentFile=`

For larger configurations, use an environment file.

Create:

```
/etc/job-portal/app.env
```

Example:

```
APP_ENV=production
APP_PORT=8000
LOG_LEVEL=INFO
DATABASE_HOST=db.internal
```

Set appropriate ownership and permissions:

```
sudo chown root:root /etc/job-portal/app.env
sudo chmod 640 /etc/job-portal/app.env
```

The service must be able to receive the file's configured variables through systemd; systemd's manager reads `EnvironmentFile=` and supplies the environment to the executed process.

Configure:

```
[Service]
EnvironmentFile=/etc/job-portal/app.env
```

### 8.3 EnvironmentFile syntax is not Bash syntax

systemd's `EnvironmentFile=` parser is not equivalent to sourcing a shell script.

Do not assume the following behaves as a Bash expression:

```
APP_PATH="$HOME/app"
```

systemd does not evaluate it using an interactive Bash shell's variable expansion rules.

Use explicit values or a supported configuration-generation mechanism.

### 8.4 Apply service changes

After editing a unit file:

```
sudo systemctl daemon-reload
```

Restart when appropriate:

```
sudo systemctl restart job-portal.service
```

Verify:

```
systemctl status job-portal.service
```

View logs:

```
journalctl -u job-portal.service -n 100
```

### 8.5 Inspect configured environment

For non-sensitive configuration:

```
systemctl show job-portal.service -p Environment
```

This is not necessarily a complete representation of every variable in the executing service, particularly variables supplied through separate mechanisms.

**Do not display environment settings indiscriminately when they may contain credentials.**

### 8.6 Why systemd environment changes require attention

Suppose you update:

```
APP_ENV=staging
```

to:

```
APP_ENV=production
```

Existing processes generally continue using their current environment until they are restarted or re-executed with updated values.

Changing the file does not magically update a running Python process.

### 8.7 Restart isn't always harmless

If the application supports in-flight requests, a restart may interrupt service unless you have:

- Multiple application instances.
- Load-balancer draining.
- Graceful shutdown.
- Readiness checks.
- Rolling deployment behavior.

Production configuration changes require deployment planning just like code changes.

## 9. Python and Django application configuration

Environment variables allow an application to use different settings across environments without modifying its source code.

### 9.1 Python example

```
import osapp_env = os.getenv("APP_ENV", "development")app_port = int(os.getenv("APP_PORT", "8000"))database_host = os.environ["DATABASE_HOST"]print("Environment:", app_env)print("Port:", app_port)print("Database host:", database_host)
```

### 9.2 `getenv()` vs `environ[]`

```
os.getenv("APP_ENV")
```

Returns `None` if the variable is missing, unless a default is supplied.

```
os.environ["DATABASE_HOST"]
```

Raises `KeyError` if the variable is absent.

Use a required lookup for essential configuration, then validate the value.

### 9.3 Django example

A simplified Django settings pattern:

```
import osSECRET_KEY = os.environ["DJANGO_SECRET_KEY"]DEBUG = os.getenv("DJANGO_DEBUG", "false").lower() == "true"ALLOWED_HOSTS = [    host.strip()    for host in os.getenv(        "DJANGO_ALLOWED_HOSTS", ""    ).split(",")    if host.strip()]
```

Production considerations:

- Do not enable `DEBUG` unintentionally.
- Supply a strong secret key through approved secrets management.
- Validate allowed hosts.
- Avoid logging sensitive configuration.
- Fail startup when critical settings are missing.

### 9.4 Environment-specific configuration

| Setting     | Development         | Staging          | Production          |
| ----------- | ------------------- | ---------------- | ------------------- |
| `APP_ENV`   | development         | staging          | production          |
| `LOG_LEVEL` | DEBUG               | INFO             | INFO/WARNING        |
| `DEBUG`     | May be enabled      | Usually disabled | Disabled            |
| Database    | Local test database | Staging database | Production database |
| Domain      | localhost           | staging domain   | Production domain   |

The source code can remain the same while configuration changes.

### 9.5 The twelve-factor configuration principle

A well-known application architecture practice is to separate deployment configuration from application source code.

Environment variables are one way to achieve this.

However, modern systems may also use:

- External configuration services.
- Mounted configuration files.
- Managed secret stores.
- Dynamic feature-flag services.

Environment variables are one tool, not the only valid configuration mechanism.

## 10. Docker environment variables

Containers receive a process environment when created.

Docker provides multiple methods for supplying variables.

### 10.1 Pass one variable

```
docker run --rm \
  -e APP_ENV=staging \
  alpine:latest \
  sh -c 'echo "$APP_ENV"'
```

Output:

```
staging
```

### 10.2 Pass several variables

```
docker run --rm \
  -e APP_ENV=production \
  -e LOG_LEVEL=INFO \
  alpine:latest \
  env
```

This displays the container environment.

Do not print entire environments in production because they can contain secrets.

### 10.3 Environment files

Create a lab file:

```
app.env
```

Content:

```
APP_ENV=staging
LOG_LEVEL=DEBUG
APP_PORT=8000
```

Run:

```
docker run --rm \
  --env-file app.env \
  alpine:latest \
  sh -c 'echo "$APP_ENV $APP_PORT"'
```

Output:

```
staging 8000
```

### 10.4 Dockerfile `ENV`

Example:

```
FROM python:3.12-slim

ENV PYTHONUNBUFFERED=1
ENV APP_ENV=development

WORKDIR /app
COPY . /app

CMD ["python", "app.py"]
```

`ENV` supplies defaults that can be overridden when containers are created.

### 10.5 `ARG` vs `ENV`

| Feature                                       | `ARG`                          | `ENV`                               |
| --------------------------------------------- | ------------------------------ | ----------------------------------- |
| Main purpose                                  | Build configuration            | Image/container runtime environment |
| Available during build                        | Yes                            | Yes after declaration               |
| Automatically available at container runtime  | Not as a normal persistent ARG | Yes                                 |
| Suitable for secrets                          | No                             | Not as secure secret storage        |
| Can appear in image metadata or build records | Yes, depending on usage        | Yes                                 |

Do not pass sensitive credentials through ordinary Docker build arguments or embed them using `ENV`.

Use supported build-secret mechanisms where necessary.

### 10.6 Environment variables do not update automatically

If you create a container with:

```
docker run -e APP_ENV=staging ...
```

and later change an environment file, the existing container does not automatically receive the new value.

You generally need to recreate the container with the updated configuration.

### 10.7 Docker inspect security warning

Container environment variables can appear in container configuration metadata.

For example:

```
docker inspect CONTAINER_NAME
```

This is one reason environment variables should not be confused with secure secret storage.

## 11. Docker Compose environment variables

Docker Compose supports multiple configuration mechanisms.

A common source of confusion is the difference between **Compose interpolation** and **container environment injection**.

### 11.1 Example Compose configuration

```
services:
  web:
    image: nginx:alpine
    environment:
      APP_ENV: "${APP_ENV:-development}"
      LOG_LEVEL: "INFO"
    ports:
      - "127.0.0.1:8080:80"
```

The expression:

```
"${APP_ENV:-development}"
```

is evaluated by Compose's interpolation mechanism.

### 11.2 `.env` file

A project `.env` file might contain:

```
APP_ENV=staging
```

Compose can use that value when interpolating its configuration.

But **values in **`.env`** do not automatically become variables inside every container**.

They must be referenced or otherwise supplied through appropriate Compose configuration.

### 11.3 `env_file`

Example:

```
services:
  app:
    image: myapp:latest
    env_file:
      - ./app.env
```

This supplies values from the specified environment file to the service container.

### 11.4 Inspect resolved Compose configuration

```
docker compose config
```

This is useful for diagnosing substitutions.

**Security warning:** The resolved configuration can include sensitive values. Avoid pasting it into public logs or CI output.

### 11.5 Production mistakes

Common mistakes include:

- Assuming `.env` automatically populates containers.
- Using the wrong working directory.
- Forgetting to recreate containers after changes.
- Accidentally committing `.env` to Git.
- Using production credentials in local developer environments.
- Confusing `ARG` with `ENV`.

## 12. Kubernetes environment variables

Kubernetes supports environment variables in Pod container specifications.

Configuration can come from literal values, ConfigMaps, Secrets, and selected Pod or container fields.

### 12.1 Basic Deployment example

```
apiVersion: apps/v1
kind: Deployment
metadata:
  name: demo-app
spec:
  replicas: 2
  selector:
    matchLabels:
      app: demo-app
  template:
    metadata:
      labels:
        app: demo-app
    spec:
      containers:
        - name: app
          image: nginx:alpine
          env:
            - name: APP_ENV
              value: "production"
            - name: LOG_LEVEL
              value: "INFO"
```

This example demonstrates variable injection. The Nginx image does not automatically change its behavior based on these arbitrary variable names.

### 12.2 ConfigMap

Create a configuration object:

```
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
data:
  APP_ENV: "production"
  LOG_LEVEL: "INFO"
```

Use it in a Pod:

```
envFrom:
  - configMapRef:
      name: app-config
```

### 12.3 Kubernetes Secret

For sensitive configuration, Kubernetes Secrets provide a dedicated API object type with access-control and operational features.

Example reference:

```
env:
  - name: DATABASE_PASSWORD
    valueFrom:
      secretKeyRef:
        name: database-credentials
        key: password
```

However, Kubernetes Secrets are not automatically encrypted at rest merely because they are stored in a Secret object. Configure appropriate encryption at rest, RBAC, and external secret-management controls.

### 12.4 Updates and restart behavior

When variables from a ConfigMap or Secret are injected into a container's environment, changes to the source object do not automatically update the environment of existing processes.

A rollout or Pod replacement is typically needed.

This differs from some mounted configuration volumes, where file updates may become visible through supported Kubernetes mechanisms.

### 12.5 Troubleshooting Kubernetes configuration

Inspect Deployment configuration:

```
kubectl describe deployment demo-app
```

Inspect Pod status:

```
kubectl describe pod POD_NAME
```

Inspect application logs:

```
kubectl logs POD_NAME
```

Do not dump arbitrary container environments when they may contain secrets.

## 13. Environment variables in GitHub Actions

CI/CD workflows use environment variables to pass configuration between steps and applications.

### 13.1 Workflow-level environment

Example:

```
name: Environment Demo

on:
  workflow_dispatch:

permissions:
  contents: read

env:
  APP_NAME: job-portal
  APP_ENV: staging

jobs:
  inspect:
    runs-on: ubuntu-latest

    steps:
      - name: Print non-sensitive configuration
        run: |
          echo "App: $APP_NAME"
          echo "Environment: $APP_ENV"
```

### 13.2 Environment scopes

GitHub Actions supports environment configuration at different YAML levels.

| Scope                            | Availability                                            |
| -------------------------------- | ------------------------------------------------------- |
| Workflow `env`                   | Relevant workflow jobs and steps                        |
| Job `env`                        | Steps in the job                                        |
| Step `env`                       | Individual step                                         |
| Repository/environment variables | Exposed through relevant GitHub Actions contexts        |
| Secrets                          | Accessed through supported secret contexts and controls |

### 13.3 `GITHUB_ENV`

One common issue: a variable assigned in one shell step is not automatically available in a later step.

Use the supported environment file:

```
- name: Set deployment version
  run: echo "APP_VERSION=1.2.3" >> "$GITHUB_ENV"

- name: Print version
  run: echo "Deploying $APP_VERSION"
```

The value becomes available to subsequent steps in that job, not retroactively to the step that wrote it.

### 13.4 Variables vs secrets

Use non-sensitive variables for:

```
APP_NAME
APP_ENV
AWS_REGION
IMAGE_NAME
```

Use approved credentials or secret-management mechanisms for sensitive data.

For AWS access from GitHub Actions, OpenID Connect federation to an appropriately scoped AWS IAM role is often preferable to storing long-lived AWS access keys.

### 13.5 Security risks

Never print the entire environment in a CI/CD job.

Never assume masking guarantees that all transformed or encoded forms of secrets will be hidden.

Treat pull-request contributions, workflow modifications, and untrusted input as security-sensitive.

## 14. AWS environment variables and credential management

AWS CLI and SDKs use environment variables for configuration.

Common examples include:

```
AWS_REGION
AWS_DEFAULT_REGION
AWS_PROFILE
AWS_ACCESS_KEY_ID
AWS_SECRET_ACCESS_KEY
AWS_SESSION_TOKEN
```

### 14.1 Set a non-sensitive region

```
export AWS_REGION=ap-south-1
```

Verify the current AWS identity through an authorized connection:

```
aws sts get-caller-identity
```

### 14.2 EC2 IAM roles

For AWS EC2 applications, prefer IAM instance profiles over long-lived credentials stored in environment variables.

The AWS SDK or CLI credential provider chain can obtain temporary credentials from the appropriate provider when configured.

### 14.3 Why environment credentials can be risky

Credentials in process environments may be exposed through:

- Process inspection by sufficiently privileged users.
- Diagnostic dumps.
- Container metadata.
- Misconfigured logs.
- CI/CD debug output.
- Accidentally shared support artifacts.

### 14.4 Better production design

```
EC2 application
      |
      v
Assigned IAM role
      |
      v
Temporary AWS credentials
      |
      v
Authorized AWS API requests
```

For database credentials, use an approved secrets-management solution and consider whether a managed integration, identity-based authentication, or a credentials file with controlled access better fits the application.

## 15. Environment variable security

Environment variables can contain sensitive information, but their contents are not inherently protected.

### 15.1 Common security risks

| Risk                    | Example                                        |
| ----------------------- | ---------------------------------------------- |
| Logging                 | Application prints all environment variables   |
| Process inspection      | Privileged user reads process environment      |
| Shell history           | Password typed directly into an export command |
| Container metadata      | Credential exposed through Docker inspection   |
| CI/CD output            | Pipeline prints a token                        |
| Source control          | `.env` committed to Git                        |
| Inheritance             | Untrusted child process receives credentials   |
| Configuration injection | Untrusted value changes application behavior   |

### 15.2 Inspecting `/proc/PID/environ`

Linux exposes a process's environment through a procfs interface:

```
/proc/PID/environ
```

Its contents are NUL-separated strings and may be accessible depending on permissions, process relationships, and kernel security controls.

The file generally reflects the process's environment memory region, and is not guaranteed to be a complete live representation of every subsequent environment modification.

For a safe demonstration using a non-sensitive test variable:

```
APP_ENV=lab sleep 30 &
PID=$!
```

Inspect only the known test entry, if permitted:

```
tr '\0' '\n' < "/proc/$PID/environ" |
grep '^APP_ENV='
```

Stop the test process:

```
kill "$PID"
```

**Important:** Do not collect complete production process environments without authorization. They can contain credentials.

### 15.3 Protect `.env` files

If an application requires an environment file:

```
chmod 600 app.env
```

Check permissions:

```
ls -l app.env
```

Use appropriate ownership and restrict access to authorized processes and administrators.

### 15.4 Exclude local configuration from Git

In `.gitignore`:

```
.env
.env.*
!.env.example
```

A safe `.env.example` might contain:

```
APP_ENV=development
APP_PORT=8000
DATABASE_HOST=localhost
DATABASE_PASSWORD=
```

Never include real credentials in the example file.

### 15.5 What if a secret is committed accidentally?

Removing it from the latest commit is not sufficient.

Treat the credential as potentially compromised.

The appropriate response is to revoke or rotate it, assess exposure, and follow the organization's secret-exposure procedure. Repository history and distributed clones may retain the original value.

### 15.6 Secure configuration checklist

- Separate configuration from source code.
- Use least-privilege access.
- Validate types, ranges, and allowed values.
- Do not log secrets.
- Restrict environment-file permissions.
- Avoid passing unnecessary secrets to child processes.
- Prefer identity-based access where supported.
- Document configuration ownership and rotation.
- Test configuration changes before production rollout.

## 16. Production troubleshooting scenarios

### Scenario 1 — Script works manually but fails in cron

**Symptoms:**

```
python3: command not found
```

**Possible cause:** Cron uses a different `PATH` from your interactive shell.

**Diagnosis:**

Inspect cron's configured environment and executable paths.

Use:

```
command -v python3
```

**Fix:** Configure an explicit, trusted path or use an absolute executable path in the job.

**Prevention:** Test automation under the actual execution identity and scheduler environment.

### Scenario 2 — systemd service cannot find DATABASE_HOST

**Symptoms:**

```
KeyError: 'DATABASE_HOST'
```

Check:

```
systemctl cat myapp.service
```

Review the configured `Environment=` and `EnvironmentFile=` settings.

Check file existence and syntax without displaying credentials.

**Fix:** Define the required setting through an approved mechanism and restart or redeploy the service as appropriate.

### Scenario 3 — Docker environment file was updated but the app still uses old values

**Likely cause:** The container was not recreated.

Inspect its configuration using approved, non-sensitive checks.

**Fix:** Recreate the container using the updated environment and verify application readiness.

### Scenario 4 — Kubernetes ConfigMap changes are ignored

**Likely cause:** Existing Pod process environments do not update automatically.

**Fix:** Perform a controlled rollout when the application consumes ConfigMap values through environment variables.

Verify the new Pods and application health.

### Scenario 5 — GitHub Actions variable unavailable in a later step

**Likely cause:** The value was assigned only inside one shell process.

**Fix:** Use workflow/job-level `env`, supported variable contexts, or `$GITHUB_ENV` for subsequent steps in the job.

### Scenario 6 — Wrong Python environment

**Symptoms:**

```
ModuleNotFoundError
```

Possible causes include an incorrect Python interpreter, missing virtual environment activation, or different PATH.

Check:

```
command -v python3
```

```
python3 -c 'import sys; print(sys.executable)'
```

```
python3 -m pip --version
```

For production systemd services, reference the intended virtual-environment interpreter directly:

```
ExecStart=/opt/myapp/venv/bin/python /opt/myapp/app.py
```

This avoids relying on an interactive activation script.

### Scenario 7 — Environment variable contains unintended spaces

Suppose:

```
APP_NAME="Job Portal"
```

Unsafe unquoted expansion:

```
some_command $APP_NAME
```

The application may receive two arguments instead of one.

Use:

```
some_command "$APP_NAME"
```

### Scenario 8 — Application accidentally starts in development mode

Possible root cause:

```
APP_ENV="${APP_ENV:-development}"
```

The production service did not supply `APP_ENV`, so the application fell back to development.

**Fix:** Require and validate environment selection for production deployments rather than silently accepting dangerous defaults.

## 17. Hands-on environment variable labs

### Lab 1 — Variable fundamentals

- Create a shell variable
- Read a variable using echo
- Export a variable
- Verify inheritance in a child Bash process
- Demonstrate why a child cannot update its parent's environment

### Lab 2 — Essential commands

- Use env and printenv
- Inspect a named variable with declare
- Use unset
- Pass a variable to one command
- Explain shell variables vs exported variables

### Lab 3 — Expansion and quoting

- Use ${VAR:-default}
- Use ${VAR:?message}
- Compare single vs double quotes
- Use command substitution
- Validate an integer environment setting

### Lab 4 — Persistence and shells

- Inspect .bashrc and .profile
- Identify login vs non-login shell behavior
- Create a non-sensitive persistent variable
- Inspect /etc/environment safely
- Compare interactive and non-interactive environments

### Lab 5 — PATH

- Inspect PATH entries
- Find executables using command -v
- Compare prepend vs append
- Diagnose a command-not-found error
- Explain PATH hijacking risks

### Lab 6 — Bash application configuration

- Create a configurable Bash script
- Use optional and required variables
- Validate environment names
- Handle invalid port settings
- Test all expected failure paths

### Lab 7 — systemd

- Create a disposable service
- Configure Environment=
- Configure EnvironmentFile=
- Reload and restart safely
- Diagnose a missing service variable

### Lab 8 — Docker and Compose

- Pass Docker variables using -e
- Use Docker --env-file
- Compare Dockerfile ARG and ENV
- Compare Compose .env vs env_file
- Recreate a container after changing configuration

### Lab 9 — Kubernetes and CI/CD

- Inject a Kubernetes literal environment value
- Use a ConfigMap
- Understand Secret references
- Create a GitHub Actions job variable
- Pass a non-sensitive value through GITHUB_ENV

### Lab 10 — Production security and capstone

- Protect a local environment file
- Audit sensitive configuration exposure
- Design environment-specific application configuration
- Test a production configuration failure
- Document recovery and deployment verification

## 18. Environment variable interview questions

Use these questions to review the preceding chapters.

1. What is an environment variable?

2. What is the difference between a shell variable and an environment variable?

3. What does export do?

4. What does unset do?

5. What is the purpose of env?

6. What is the difference between printenv and echo?

7. What is PATH?

8. What is a PATH hijacking attack?

9. What is the difference between .bashrc and .profile?

10. What is a login shell?

11. Why do cron scripts miss environment variables?

12. Why does systemd ignore a variable exported in my terminal?

13. What is EnvironmentFile in systemd?

14. Why is an EnvironmentFile not a Bash script?

15. What is ${VAR:-default}?

16. What is ${VAR:?message}?

17. What is the difference between Docker ARG and ENV?

18. What is the difference between Compose .env and env_file?

19. Do running Docker containers automatically receive changed environment values?

20. Do Kubernetes Pods automatically receive updated ConfigMap environment variables?

21. Why are Kubernetes Secrets not automatically sufficient protection?

22. What is GITHUB_ENV?

23. Why should AWS credentials not be hardcoded into scripts?

24. What is an EC2 instance profile?

25. Can a child process modify its parent's environment?

26. How do you troubleshoot a missing environment variable?

27. Why are environment variables not a secure secret store?

28. What is configuration precedence?

## 19. Essential environment variable command reference

| Command or syntax               | Purpose                                            |
| ------------------------------- | -------------------------------------------------- |
| `env`                           | Display or supply a command environment            |
| `printenv`                      | Display exported environment variables             |
| `echo "$VAR"`                   | Expand a shell variable                            |
| `export VAR=value`              | Export variable                                    |
| `unset VAR`                     | Remove variable from current shell                 |
| `declare -p VAR`                | Inspect Bash variable                              |
| `VAR=value command`             | Supply variable to one command                     |
| `${VAR:-default}`               | Use a default when unset or empty                  |
| `${VAR:?message}`               | Require nonempty value                             |
| `${VAR:=value}`                 | Assign default when unset or empty                 |
| `source file.sh`                | Execute file in current shell                      |
| `command -v`                    | Find command resolution                            |
| `type -a`                       | Show command lookup information                    |
| `systemctl cat`                 | Inspect systemd unit configuration                 |
| `systemctl show -p Environment` | Inspect selected systemd environment configuration |
| `docker run -e`                 | Supply container environment value                 |
| `docker run --env-file`         | Load container environment file                    |
| `docker compose config`         | Inspect resolved Compose configuration             |
| `kubectl describe`              | Inspect Kubernetes resource configuration          |
| `aws sts get-caller-identity`   | Verify current AWS identity                        |

## 20. Final capstone — Production Application Configuration Management

### Project objective

Build an environment-aware Python application that can be deployed consistently through Linux, systemd, Docker, Kubernetes, and GitHub Actions without embedding environment-specific configuration in its source code.

### Architecture

```
                    GitHub Repository
                           |
                 Application Source Code
                           |
                    CI/CD Pipeline
                           |
              Configuration Validation
                           |
                  Deployment Platform
                           |
        +------------------+------------------+
        |                  |                  |
      systemd             Docker          Kubernetes
        |                  |                  |
   EnvironmentFile     Runtime env       ConfigMap / Secret
        |                  |                  |
        +------------------+------------------+
                           |
                  Application Process
                           |
                Validate configuration
                           |
                   Start application
                           |
                  Health verification
                           |
                   Monitoring / Logs
```

### Suggested repository structure

```
environment-management/
├── app/
│   ├── app.py
│   └── config.py
├── config/
│   ├── development.example.env
│   ├── staging.example.env
│   └── production.example.env
├── scripts/
│   ├── validate-config.sh
│   └── start-app.sh
├── systemd/
│   └── myapp.service
├── kubernetes/
│   ├── deployment.yaml
│   └── configmap.yaml
├── .github/
│   └── workflows/
│       └── ci.yml
├── Dockerfile
├── compose.yaml
├── .gitignore
└── README.md
```

### Capstone requirements

1. Define non-sensitive environment-specific settings.
2. Keep real credentials out of Git.
3. Create a Python configuration module with required-variable validation.
4. Test development, staging, and production configurations.
5. Create a systemd service using `EnvironmentFile=`.
6. Containerize the application with suitable `ENV` defaults.
7. Configure Docker Compose interpolation and runtime variables.
8. Deploy to Kubernetes using ConfigMaps and appropriately managed secrets.
9. Validate configuration through GitHub Actions.
10. Use AWS IAM roles instead of long-lived cloud access keys where supported.
11. Add application health checks.
12. Simulate a missing required variable.
13. Verify that the application fails safely and emits an actionable error.
14. Test a controlled configuration change and redeployment.
15. Document rollback, security, and operational troubleshooting.

### Production readiness criteria

You should be able to explain exactly where each configuration value originates, which process receives it, which source takes precedence, how it is validated, how it is protected, and whether changing it requires a restart or redeployment.

**Key engineering principle:** Environment variables make applications configurable, but reliable production configuration requires deliberate scope, validation, security, lifecycle management, and observability.

**Next module: Module 27 — Linux Troubleshooting & Incident Response** — integrating shell scripting, environment configuration, networking, services, logging, memory, storage, security, and kernel diagnostics to resolve real production incidents.

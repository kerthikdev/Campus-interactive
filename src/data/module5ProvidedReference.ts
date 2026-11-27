// User-supplied Module 5, formatted as one complete guide.
export const module5ProvidedReference = `# Linux Administration Masterclass — Module 5: Package Management

Beginner → Intermediate → Advanced → Production DevOps / Cloud / SRE

Linux Package Management is the process of **installing, updating, removing, verifying, and securing software** on Linux systems.

As a DevOps engineer, you must understand not only how to install software but also how package managers resolve dependencies, use repositories, verify packages, handle versions, and affect production system reliability.

This module covers:

- **Debian/Ubuntu:** \`apt\`, \`dpkg\`
- **RHEL/Amazon Linux/Fedora:** \`dnf\`, \`yum\`, \`rpm\`
- **Language ecosystems:** Python \`pip\`, Node.js \`npm\`, Ruby \`gem\`
- **Production engineering:** repositories, GPG signatures, version pinning, patching, automation, troubleshooting, and software supply-chain security.

## Complete syllabus

1. Package management fundamentals
2. Packages, repositories, metadata, and dependencies
3. Debian package management with apt
4. Low-level Debian package management with dpkg
5. RHEL-family package management with dnf and yum
6. Low-level RPM package management with rpm
7. apt vs dnf vs dpkg vs rpm
8. Python package management with pip
9. Node.js package management with npm
10. Ruby package management with gem
11. Package versions, pinning, and lockfiles
12. Repository configuration and package trust
13. Security updates and production patch management
14. Package troubleshooting and recovery
15. Automation using Ansible and Docker
16. Hands-on labs and interview questions

## 1. Package management fundamentals

### 1.1 What is a software package?

A software package is a distributable unit containing software files and metadata needed to install or manage a program.

A Linux package may include:

- Executable files.
- Shared libraries.
- Configuration files.
- Documentation.
- Dependency declarations.
- Version and architecture information.
- Installation, upgrade, or removal scripts.

Examples include \`nginx\`, \`openssh-server\`, \`curl\`, \`python3\`, and \`git\`.

### 1.2 What is a package manager?

A package manager is software that manages the installation, upgrade, removal, and tracking of packages.

It can also handle dependency resolution and package verification, depending on the tool.

For example, installing Nginx may require additional libraries. A high-level package manager can determine and install the required dependencies.

### 1.3 How package installation works

| Installation stage | What happens |
| --- | --- |
| Administrator request | For example, \`sudo apt install nginx\` |
| Repository metadata | Consult available versions and dependencies |
| Dependency resolution | Select compatible packages and versions |
| Download and verification | Retrieve packages and verify trusted metadata or signatures |
| Installation transaction | Unpack files, run permitted package scripts and update the package database |
| Installed software | Executables, libraries, configuration and possibly systemd units |

This is a conceptual flow. APT typically authenticates signed repository metadata and package hashes, while RPM-based systems can verify RPM signatures according to repository configuration.

### 1.4 Package managers by distribution

| Linux distribution | High-level manager | Low-level package tool | Format |
| ------------------ | ------------------ | ---------------------- | ------ |
| Ubuntu             | \`apt\`              | \`dpkg\`                 | \`.deb\` |
| Debian             | \`apt\`              | \`dpkg\`                 | \`.deb\` |
| RHEL 9/10          | \`dnf\`              | \`rpm\`                  | \`.rpm\` |
| Rocky Linux        | \`dnf\`              | \`rpm\`                  | \`.rpm\` |
| AlmaLinux          | \`dnf\`              | \`rpm\`                  | \`.rpm\` |
| Fedora             | \`dnf\`              | \`rpm\`                  | \`.rpm\` |
| Amazon Linux 2023  | \`dnf\`              | \`rpm\`                  | \`.rpm\` |
| Amazon Linux 2     | \`yum\`              | \`rpm\`                  | \`.rpm\` |

On some modern RHEL-family distributions, \`yum\` is a compatibility interface to DNF. It is not necessarily a separate package-management implementation.

### 1.5 Identify your Linux distribution

Before using any package manager:

\`\`\`bash
cat /etc/os-release
\`\`\`

Example Ubuntu output:

\`\`\`text
NAME="Ubuntu"
ID=ubuntu
ID_LIKE=debian
\`\`\`

Example Amazon Linux 2023 output:

\`\`\`text
NAME="Amazon Linux"
ID="amzn"
VERSION_ID="2023"
ID_LIKE="fedora"
\`\`\`

Do not assume \`apt\` exists on Amazon Linux or \`dnf\` exists on Ubuntu.

## 2. Packages, dependencies, and repositories

### 2.1 What is a dependency?

A dependency is another software component required by a package or application.

For example:

\`\`\`text
Application
    |
    +-- Python runtime
    |
    +-- Shared library
    |
    +-- Other runtime dependencies
\`\`\`

Dependencies can be direct or transitive.

A direct dependency is explicitly required by your application. A transitive dependency is required by another dependency.

### 2.2 Dependency conflicts

Suppose Application A requires Library X version 1, while Application B requires an incompatible version 2.

Installing both into a shared environment may cause conflicts.

System package managers use dependency constraints and distribution policies to resolve compatible combinations, but not every combination is possible.

Language-level virtual environments and containers help isolate application dependencies.

### 2.3 What is a repository?

A repository is a source of package files and associated metadata.

Examples:

- Official Ubuntu repositories.
- Official Debian repositories.
- RHEL repositories.
- Amazon Linux repositories.
- Organization-controlled internal repositories.
- Approved vendor repositories.

A repository may expose different package versions, architectures, and update channels.

**Security principle:** Only configure repositories you trust. Repository configuration can affect which code is installed and executed with elevated privileges.

## 3. Debian-based package management — \`apt\`

\`apt\` is a high-level package-management interface commonly used on Ubuntu and Debian.

It handles repository metadata, dependency resolution, installation, upgrades, and removals.

### 3.1 Update package metadata

\`\`\`bash
sudo apt update
\`\`\`

This refreshes local information about available packages.

It does **not** upgrade all installed software.

### 3.2 Install packages

\`\`\`bash
sudo apt install nginx
\`\`\`

Install multiple packages:

\`\`\`bash
sudo apt install git curl wget
\`\`\`

Install without an interactive confirmation prompt:

\`\`\`bash
sudo apt install -y nginx
\`\`\`

In automation, \`-y\` should be used only when the planned changes are understood.

### 3.3 Search for packages

\`\`\`bash
apt search nginx
\`\`\`

Display package details:

\`\`\`bash
apt show nginx
\`\`\`

Check installed package version:

\`\`\`bash
apt list --installed nginx
\`\`\`

List all installed packages:

\`\`\`bash
apt list --installed
\`\`\`

### 3.4 Upgrade packages

\`\`\`bash
sudo apt upgrade
\`\`\`

This upgrades installed packages where the requested changes can be performed without removing installed packages under APT's normal upgrade behavior.

For a more comprehensive dependency-changing upgrade:

\`\`\`bash
sudo apt full-upgrade
\`\`\`

\`full-upgrade\` may remove packages to resolve dependency changes.

**Production warning:** Review the proposed transaction before approving removals or major changes.

### 3.5 Remove packages

Remove package while normally retaining its configuration files:

\`\`\`bash
sudo apt remove nginx
\`\`\`

Remove package and its package-managed configuration:

\`\`\`bash
sudo apt purge nginx
\`\`\`

Remove automatically installed dependencies no longer needed:

\`\`\`bash
sudo apt autoremove
\`\`\`

Do not assume \`purge\` removes every application file, user-generated file, log, or persistent dataset.

### 3.6 Clean package caches

\`\`\`bash
sudo apt clean
\`\`\`

This clears downloaded package archives from the local cache.

\`\`\`bash
sudo apt autoclean
\`\`\`

This removes cached package archives that can no longer be downloaded, according to APT's cache management behavior.

### 3.7 Check available upgrades

\`\`\`bash
apt list --upgradable
\`\`\`

Inspect package policy:

\`\`\`bash
apt-cache policy nginx
\`\`\`

This helps determine the installed version, candidate version, and repository priorities.

### 3.8 Hold package versions

\`\`\`bash
sudo apt-mark hold nginx
\`\`\`

Inspect held packages:

\`\`\`bash
apt-mark showhold
\`\`\`

Remove the hold:

\`\`\`bash
sudo apt-mark unhold nginx
\`\`\`

A hold is useful for temporarily preventing unintended package upgrades, but it also risks leaving security vulnerabilities unpatched.

### 3.9 Important APT directories

| Path                       | Purpose                              |
| -------------------------- | ------------------------------------ |
| \`/etc/apt/sources.list\`    | Traditional repository configuration |
| \`/etc/apt/sources.list.d/\` | Additional repository definitions    |
| \`/etc/apt/preferences.d/\`  | Package pinning rules                |
| \`/var/lib/apt/lists/\`      | Downloaded repository metadata       |
| \`/var/cache/apt/archives/\` | Cached package archives              |
| \`/var/log/apt/history.log\` | APT transaction history              |
| \`/var/log/dpkg.log\`        | Package installation state changes   |

Modern Ubuntu releases may use Deb822 \`.sources\` files, such as \`ubuntu.sources\`, rather than only traditional \`.list\` entries.

## 4. Low-level Debian package management — \`dpkg\`

\`dpkg\` operates directly on Debian package files and the local package database.

Unlike APT, \`dpkg\` does not perform full repository-based dependency resolution.

### 4.1 Install a \`.deb\` package

\`\`\`bash
sudo dpkg -i package.deb
\`\`\`

If dependencies are missing, the package may remain in an unconfigured or incomplete state.

For a local \`.deb\`, APT is often preferable:

\`\`\`bash
sudo apt install ./package.deb
\`\`\`

This allows APT to resolve dependencies from configured repositories.

### 4.2 List installed packages

\`\`\`bash
dpkg -l
\`\`\`

Inspect a specific package:

\`\`\`bash
dpkg -s nginx
\`\`\`

### 4.3 Find which package owns a file

\`\`\`bash
dpkg -S /usr/bin/curl
\`\`\`

This is useful when investigating unexpected binaries or identifying which package needs updating.

### 4.4 List files installed by a package

\`\`\`bash
dpkg -L nginx
\`\`\`

### 4.5 Inspect a \`.deb\` package

\`\`\`bash
dpkg-deb -I package.deb
\`\`\`

List its contents:

\`\`\`bash
dpkg-deb -c package.deb
\`\`\`

### 4.6 Repair incomplete package operations

Check package state:

\`\`\`bash
sudo dpkg --audit
\`\`\`

Attempt to configure unpacked packages:

\`\`\`bash
sudo dpkg --configure -a
\`\`\`

Ask APT to resolve broken dependencies:

\`\`\`bash
sudo apt --fix-broken install
\`\`\`

These commands can modify the system. Review their proposed changes before running them on production servers.

## 5. Red Hat-family package management — \`dnf\` and \`yum\`

\`dnf\` is the primary package manager on many modern RHEL-family distributions, including Amazon Linux 2023.

### 5.1 Install packages

\`\`\`bash
sudo dnf install nginx
\`\`\`

Multiple packages:

\`\`\`bash
sudo dnf install git curl wget
\`\`\`

Non-interactive installation:

\`\`\`bash
sudo dnf install -y nginx
\`\`\`

### 5.2 Search packages

\`\`\`bash
dnf search nginx
\`\`\`

Show package information:

\`\`\`bash
dnf info nginx
\`\`\`

List installed packages:

\`\`\`bash
dnf list installed
\`\`\`

Check a specific package:

\`\`\`bash
dnf list installed nginx
\`\`\`

### 5.3 Update packages

Check updates:

\`\`\`bash
sudo dnf check-update
\`\`\`

Apply available updates:

\`\`\`bash
sudo dnf upgrade
\`\`\`

On many systems, \`dnf update\` is equivalent or closely related to \`dnf upgrade\`.

**Amazon Linux 2023 note:** Amazon Linux uses versioned repositories and release locking behavior. The repository release version influences which updates are visible. Review the release policy and proposed transaction before upgrading production instances.

### 5.4 Remove packages

\`\`\`bash
sudo dnf remove nginx
\`\`\`

Remove dependencies no longer required:

\`\`\`bash
sudo dnf autoremove
\`\`\`

Always review the removal list.

### 5.5 Inspect repositories

\`\`\`bash
dnf repolist
\`\`\`

List all configured repositories:

\`\`\`bash
dnf repolist --all
\`\`\`

Inspect repository configuration:

\`\`\`bash
ls /etc/yum.repos.d/
\`\`\`

### 5.6 View package transaction history

\`\`\`bash
sudo dnf history
\`\`\`

Inspect a transaction:

\`\`\`text
sudo dnf history info TRANSACTION_ID
\`\`\`

On supported DNF versions, transaction history can help diagnose recent upgrades and removals.

Rollback and undo capabilities vary by DNF version and available package versions. Do not treat package-manager undo as a substitute for a tested system rollback strategy.

### 5.7 Clean metadata and caches

\`\`\`bash
sudo dnf clean all
\`\`\`

Refresh metadata:

\`\`\`bash
sudo dnf makecache
\`\`\`

### 5.8 Understanding \`yum\`

On Amazon Linux 2 and older RHEL-family systems:

\`\`\`bash
sudo yum install nginx
sudo yum update
sudo yum remove nginx
\`\`\`

On Amazon Linux 2023, use \`dnf\` as the primary documented interface.

## 6. Low-level RPM package management — \`rpm\`

RPM stands for RPM Package Manager. It is both a package format and a low-level package management tool.

RPM maintains the installed package database and can install, query, verify, and remove RPM packages.

Unlike DNF, direct RPM installation does not automatically retrieve missing dependencies from repositories.

### 6.1 Query installed packages

List all installed RPM packages:

\`\`\`bash
rpm -qa
\`\`\`

Check a specific package:

\`\`\`bash
rpm -q nginx
\`\`\`

Display package information:

\`\`\`bash
rpm -qi nginx
\`\`\`

List files installed by a package:

\`\`\`bash
rpm -ql nginx
\`\`\`

Find which package owns a file:

\`\`\`bash
rpm -qf /usr/bin/curl
\`\`\`

### 6.2 Inspect an RPM file before installation

\`\`\`bash
rpm -qip package.rpm
\`\`\`

List its contents:

\`\`\`bash
rpm -qlp package.rpm
\`\`\`

Display its declared requirements:

\`\`\`bash
rpm -qpR package.rpm
\`\`\`

These commands inspect the package without installing it.

### 6.3 Install RPM packages

Direct installation:

\`\`\`bash
sudo rpm -ivh package.rpm
\`\`\`

Upgrade or install:

\`\`\`bash
sudo rpm -Uvh package.rpm
\`\`\`

However, for most installations, prefer:

\`\`\`bash
sudo dnf install ./package.rpm
\`\`\`

DNF can use configured repositories to resolve dependencies.

### 6.4 Verify installed package files

\`\`\`bash
rpm -V nginx
\`\`\`

This compares installed files against package database metadata, including selected attributes such as size, digest, mode, ownership, and timestamps.

It is useful when investigating unexpected modifications.

A modified configuration file does not automatically mean the system has been compromised. Some configuration changes are intentional.

### 6.5 Verify package signatures

For a downloaded RPM file:

\`\`\`bash
rpm -K package.rpm
\`\`\`

Signature verification depends on trusted public keys being configured.

A valid signature establishes a relationship to the signing key; it does not prove the software is free of vulnerabilities or malicious behavior.

## 7. \`apt\` vs \`dpkg\` vs \`dnf\` vs \`rpm\`

| Operation                   | Ubuntu / Debian          | RHEL / Amazon Linux 2023 |
| --------------------------- | ------------------------ | ------------------------ |
| Install package             | \`apt install nginx\`      | \`dnf install nginx\`      |
| Remove package              | \`apt remove nginx\`       | \`dnf remove nginx\`       |
| Update metadata             | \`apt update\`             | \`dnf makecache\`          |
| Upgrade packages            | \`apt upgrade\`            | \`dnf upgrade\`            |
| Search packages             | \`apt search nginx\`       | \`dnf search nginx\`       |
| Package details             | \`apt show nginx\`         | \`dnf info nginx\`         |
| List installed              | \`dpkg -l\`                | \`rpm -qa\`                |
| Package owner of file       | \`dpkg -S /path\`          | \`rpm -qf /path\`          |
| List package files          | \`dpkg -L nginx\`          | \`rpm -ql nginx\`          |
| Install local package       | \`apt install ./file.deb\` | \`dnf install ./file.rpm\` |
| Package transaction history | APT/dpkg logs            | \`dnf history\`            |

### How the tools relate

| Distribution family | High-level manager | Low-level tool | Package format |
| --- | --- | --- | --- |
| Debian | APT: repositories and dependency resolution | dpkg: local package database and installation | \`.deb\` |
| RHEL | DNF: repositories and dependency resolution | RPM: local package database and installation | \`.rpm\` |

**Interview principle:** APT and DNF are high-level dependency-aware package managers. \`dpkg\` and \`rpm\` provide lower-level package operations.

## 8. Python package management — \`pip\`

\`pip\` manages Python packages.

Unlike APT and DNF, which manage operating-system packages, pip primarily manages packages within a Python environment.

### 8.1 Why Python needs separate package management

A Python application may require:

\`\`\`text
Django
requests
gunicorn
psycopg
\`\`\`

These are application-level dependencies.

Installing every Python dependency globally can create version conflicts between applications and interfere with distribution-managed Python packages.

### 8.2 Check Python and pip

\`\`\`bash
python3 --version
python3 -m pip --version
\`\`\`

Using \`python3 -m pip\` explicitly associates pip with the selected Python interpreter.

### 8.3 Create a virtual environment

On Ubuntu, install the required Python virtual-environment support if necessary:

\`\`\`bash
sudo apt install python3-venv
\`\`\`

Create a project:

\`\`\`bash
mkdir -p ~/python-demo
cd ~/python-demo
\`\`\`

Create the environment:

\`\`\`bash
python3 -m venv .venv
\`\`\`

Activate:

\`\`\`bash
source .venv/bin/activate
\`\`\`

Install a package:

\`\`\`bash
python -m pip install requests
\`\`\`

Inspect:

\`\`\`bash
python -m pip list
\`\`\`

Deactivate:

\`\`\`bash
deactivate
\`\`\`

### How Python virtual environments work

| Environment | What it contains |
| --- | --- |
| Operating-system Python | Interpreter and system-managed components |
| App A: \`.venv\` | Its own installed packages |
| App B: \`.venv\` | Different package versions |

Virtual environments isolate Python package installations, but they do not provide full operating-system or kernel isolation.

### 8.4 Requirements files

A basic dependency file:

\`\`\`text
requests==2.32.3
\`\`\`

Save it as \`requirements.txt\`, using a version verified as appropriate for your application.

Install:

\`\`\`bash
python -m pip install -r requirements.txt
\`\`\`

Generate a list of installed packages:

\`\`\`bash
python -m pip freeze > requirements.txt
\`\`\`

Be aware that \`pip freeze\` records installed distributions, including transitive dependencies, and does not by itself establish a reviewed dependency policy.

### 8.5 Dependency inspection

\`\`\`bash
python -m pip show requests
python -m pip list
python -m pip check
\`\`\`

\`pip check\` verifies whether installed packages have compatible declared dependencies.

### 8.6 Python package security

Avoid routinely running:

\`\`\`bash
sudo pip install package
\`\`\`

against the operating system's Python installation.

Modern Debian-family distributions may protect externally managed Python environments through PEP 668.

Prefer virtual environments, approved package tooling, or containerized builds.

For stronger reproducibility, use dependency lock mechanisms and hashes where supported, and scan dependencies for known vulnerabilities.

## 9. Node.js package management — \`npm\`

\`npm\` is a package manager for the Node.js ecosystem.

It is widely used in React, Vite, Next.js, Express, and other JavaScript projects.

### 9.1 Check versions

\`\`\`bash
node --version
npm --version
\`\`\`

### 9.2 Initialize a project

\`\`\`bash
mkdir node-demo
cd node-demo
npm init -y
\`\`\`

This creates:

\`\`\`text
package.json
\`\`\`

### 9.3 Install dependencies

Install a runtime dependency:

\`\`\`bash
npm install express
\`\`\`

Install a development dependency:

\`\`\`bash
npm install --save-dev eslint
\`\`\`

Common outputs:

\`\`\`text
node_modules/
package.json
package-lock.json
\`\`\`

### 9.4 \`package.json\` vs \`package-lock.json\`

| File                | Purpose                                                         |
| ------------------- | --------------------------------------------------------------- |
| \`package.json\`      | Declares project metadata, scripts, and dependency requirements |
| \`package-lock.json\` | Records a resolved dependency tree and integrity metadata       |

The lockfile is essential for reproducible installations.

### 9.5 \`npm install\` vs \`npm ci\`

| \`npm install\`                        | \`npm ci\`                                            |
| ------------------------------------ | --------------------------------------------------- |
| General development installation     | Clean, lockfile-driven installation                 |
| Can update the lockfile              | Requires compatible lockfile                        |
| May preserve existing \`node_modules\` | Removes existing \`node_modules\` before installation |
| Useful during development            | Preferred for CI/CD                                 |

For GitHub Actions:

\`\`\`bash
npm ci
npm run build
\`\`\`

### 9.6 Dependency auditing

\`\`\`bash
npm audit
\`\`\`

Inspect outdated packages:

\`\`\`bash
npm outdated
\`\`\`

Avoid blindly running \`npm audit fix --force\` in production pipelines. It can introduce breaking dependency changes.

### 9.7 Global npm packages

\`\`\`bash
npm install -g typescript
\`\`\`

Global packages may be useful for command-line tools, but application dependencies should generally remain project-scoped.

## 10. Ruby package management — \`gem\`

RubyGems is Ruby's package distribution and installation system.

A Ruby package is called a *gem*.

### 10.1 Basic commands

Check version:

\`\`\`bash
gem --version
\`\`\`

Search for a package:

\`\`\`bash
gem search rake
\`\`\`

Install:

\`\`\`bash
gem install rake
\`\`\`

List installed gems:

\`\`\`bash
gem list
\`\`\`

Inspect a gem:

\`\`\`bash
gem info rake
\`\`\`

Uninstall:

\`\`\`bash
gem uninstall rake
\`\`\`

### 10.2 Bundler

Ruby applications commonly use Bundler for dependency management.

A project may contain:

\`\`\`text
Gemfile
Gemfile.lock
\`\`\`

Example \`Gemfile\`:

\`\`\`ruby
source "https://rubygems.org"

gem "rake"
\`\`\`

Install dependencies:

\`\`\`bash
bundle install
\`\`\`

Run a command within the resolved dependency environment:

\`\`\`bash
bundle exec rake
\`\`\`

For CI/CD, use a committed lockfile and a deployment workflow that prevents unexpected dependency resolution changes.

## 11. Version pinning and reproducible deployments

Consider this scenario:

A deployment works on Monday but fails on Tuesday, even though application code has not changed.

One possible cause is an unpinned dependency resolving to a newer incompatible version.

### 11.1 Version selection strategies

| Strategy           | Example                   | Trade-off                                     |
| ------------------ | ------------------------- | --------------------------------------------- |
| Unpinned           | \`requests\`                | Easy updates, less predictable                |
| Exact version      | \`requests==2.32.3\`        | Predictable direct version, manual updates    |
| Version range      | \`requests>=2.32,<3\`       | More flexibility, possible resolution changes |
| Lockfile           | \`package-lock.json\`       | More reproducible resolved dependencies       |
| Immutable artifact | Container image by digest | Strong deployment artifact consistency        |

An exact top-level package version alone does not guarantee the entire transitive dependency graph is reproducible.

### 11.2 Production deployment principle

A strong deployment process separates:

1. Dependency resolution.
2. Build and testing.
3. Artifact creation.
4. Security scanning.
5. Deployment of the tested artifact.

For example:

\`\`\`text
Git commit
   ↓
CI dependency installation
   ↓
Tests and security scans
   ↓
Build container image
   ↓
Push immutable image
   ↓
Deploy tested image digest
\`\`\`

Rebuilding from unconstrained dependencies directly on a production server makes deployment behavior harder to predict.

## 12. Repository configuration and package trust

Package repositories are part of your software supply chain. A compromised or untrusted repository can distribute malicious software.

### 12.1 Ubuntu repository configuration

Inspect configured sources:

\`\`\`bash
grep -R '^deb ' /etc/apt/sources.list /etc/apt/sources.list.d/ 2>/dev/null
\`\`\`

Modern Deb822 repositories may not appear in this output. Also inspect:

\`\`\`bash
ls -l /etc/apt/sources.list.d/
\`\`\`

A Deb822 source definition might look like:

\`\`\`text
Types: deb
URIs: https://packages.example.org/ubuntu
Suites: noble
Components: main
Signed-By: /etc/apt/keyrings/example.gpg
\`\`\`

This is an illustrative configuration, not a real repository to add.

\`Signed-By\` scopes which signing key is trusted for that repository.

**Best practice:** Avoid importing third-party keys into a global trust store unnecessarily. Use approved repositories, repository-specific keyrings, and verified key fingerprints.

### 12.2 RHEL-family repository configuration

Repository definitions commonly live in:

\`\`\`text
/etc/yum.repos.d/
\`\`\`

Example:

\`\`\`ini
[example-repo]
name=Example Repository
baseurl=https://packages.example.org/rpm/
enabled=1
gpgcheck=1
gpgkey=https://packages.example.org/keys/RPM-GPG-KEY-example
\`\`\`

This is an illustrative repository configuration.

For production, verify the signing key fingerprint through an independent trusted source before accepting it.

### 12.3 Software supply-chain risks

Important threats include dependency confusion, malicious package releases, compromised maintainers, tampered artifacts, and vulnerable transitive dependencies.

Controls include signed repository metadata, approved registries, dependency review, vulnerability scanning, immutable artifacts, software bills of materials (SBOMs), and least-privilege build environments.

## 13. Production patch management

Package management is not just installation. One of its most important responsibilities is maintaining secure, supported software.

### 13.1 Recommended patching lifecycle

1. **Inventory:** Identify installed packages, versions, operating systems, and affected servers.
2. **Assess:** Determine security impact, compatibility risks, and whether a reboot is required.
3. **Test:** Apply patches in a development or staging environment.
4. **Back up:** Ensure application data and recovery mechanisms are available.
5. **Deploy:** Patch in controlled batches or replace instances using updated images.
6. **Verify:** Check service health, package versions, logs, and application functionality.
7. **Document:** Record changes, failures, and follow-up actions.

### 13.2 Why updating production blindly is risky

A package upgrade can change shared libraries, service behavior, configuration defaults, or application compatibility.

It may also require a service restart or system reboot.

On a single EC2 instance, an unexpected restart can cause downtime. In a multi-instance environment, a rolling replacement strategy can reduce availability risk.

### 13.3 Immutable infrastructure

An alternative to repeatedly patching long-lived servers is to build new machine images with updated packages.

For example:

\`\`\`text
Updated base AMI
      ↓
Image build and tests
      ↓
Launch replacement EC2 instances
      ↓
Application health checks
      ↓
Shift traffic
      ↓
Retire old instances
\`\`\`

This approach improves consistency and rollback options, although it requires additional automation and infrastructure design.

## 14. Troubleshooting package management failures

### Scenario 1 — \`apt: command not found\`

You run:

\`\`\`bash
sudo apt install docker
\`\`\`

The shell returns:

\`\`\`text
sudo: apt: command not found
\`\`\`

**Likely cause:** The server is not a Debian-based distribution.

Diagnose:

\`\`\`bash
cat /etc/os-release
command -v apt
command -v dnf
command -v yum
\`\`\`

On Amazon Linux 2023, use:

\`\`\`bash
sudo dnf install docker
\`\`\`

Verify the package and service before enabling or starting it.

### Scenario 2 — Package not found

Example:

\`\`\`text
Unable to locate package nginx
\`\`\`

Possible causes include outdated repository metadata, incorrect package name, disabled repositories, or an unsupported OS release.

On Ubuntu:

\`\`\`bash
sudo apt update
apt search nginx
apt-cache policy nginx
\`\`\`

On Amazon Linux:

\`\`\`bash
dnf search nginx
dnf repolist
\`\`\`

Do not immediately add an untrusted third-party repository.

### Scenario 3 — Broken dependencies

Example:

\`\`\`text
Unmet dependencies
\`\`\`

On Ubuntu:

\`\`\`bash
sudo dpkg --audit
sudo apt --fix-broken install
\`\`\`

On RHEL-family systems:

\`\`\`bash
sudo dnf check
sudo dnf history
\`\`\`

Review the planned repair transaction before applying it.

### Scenario 4 — Package manager is locked

APT may report that another process holds the package-management lock.

Inspect:

\`\`\`bash
ps -ef | grep -E '[a]pt|[d]pkg'
\`\`\`

Also check whether unattended package updates are running.

Do not blindly delete package-manager lock files or terminate active package operations. Doing so can leave the package database inconsistent.

### Scenario 5 — Repository signature verification fails

Possible causes include an expired signing key, changed repository configuration, incorrect system time, or compromised/misconfigured package sources.

Verify repository URLs, key fingerprints, and system time.

**Never disable signature verification merely to make an installation succeed.**

### Scenario 6 — Python package installation fails

Common errors include:

\`\`\`text
externally-managed-environment
\`\`\`

or:

\`\`\`text
ModuleNotFoundError
\`\`\`

Check:

\`\`\`bash
which python3
python3 -m pip --version
python3 -m pip list
\`\`\`

Then create and use a virtual environment if appropriate.

### Scenario 7 — Application fails after a package upgrade

Investigate:

\`\`\`bash
systemctl status myapp
journalctl -u myapp -n 100 --no-pager
\`\`\`

On Ubuntu:

\`\`\`bash
sudo tail -n 100 /var/log/apt/history.log
\`\`\`

On Amazon Linux:

\`\`\`bash
sudo dnf history
\`\`\`

Determine which package changed, whether the application is compatible, and whether a controlled rollback or replacement deployment is needed.

## 15. Automating package management with Ansible

In production, package installation should be repeatable and auditable.

Example playbook:

\`\`\`yaml
---
- name: Install baseline packages
  hosts: linux_servers
  become: true

  tasks:
    - name: Install required packages
      ansible.builtin.package:
        name:
          - git
          - curl
          - wget
        state: present
\`\`\`

The \`package\` module selects an appropriate package-manager backend for supported target systems.

For Ubuntu-specific operations:

\`\`\`yaml
- name: Refresh APT cache
  ansible.builtin.apt:
    update_cache: true
    cache_valid_time: 3600
\`\`\`

For DNF-based systems:

\`\`\`yaml
- name: Ensure Git is installed
  ansible.builtin.dnf:
    name: git
    state: present
\`\`\`

A production playbook should also handle package versions, repository trust, reboot requirements, deployment windows, and service health verification.

## 16. Package management in Docker builds

A Dockerfile commonly installs OS packages and application dependencies.

Example for a Python application:

\`\`\`dockerfile
FROM python:3.13-slim

WORKDIR /app

COPY requirements.txt .

RUN python -m pip install \\
    --no-cache-dir \\
    -r requirements.txt

COPY . .

CMD ["python", "app.py"]
\`\`\`

For stronger production reproducibility, pin the base image by digest, use a reviewed dependency lock or hash strategy, and avoid running the application as root.

If OS packages are needed in a Debian-based image:

\`\`\`dockerfile
RUN apt-get update \\
    && apt-get install -y --no-install-recommends \\
       curl \\
       ca-certificates \\
    && rm -rf /var/lib/apt/lists/*
\`\`\`

Why combine \`apt-get update\` and installation in the same \`RUN\` instruction?

It reduces the risk of using stale repository metadata from a cached Docker build layer.

Why remove \`/var/lib/apt/lists/*\`?

It reduces image size by removing downloaded package index files after installation.

In automated scripts and Dockerfiles, \`apt-get\` is generally preferred over the interactive-oriented \`apt\` command.

## 17. Hands-on practical labs

Use a disposable Ubuntu or Amazon Linux VM. Do not run upgrade, removal, or repository modification exercises on an important production server.

**Package management lab tracker**

Seven practical labs, with 39 tasks in total.

### Lab 1 · Identify package management tools

- Inspect /etc/os-release

- Identify the available package manager

- Check its version

- Inspect configured repositories

- Identify installed packages

### Lab 2 · Ubuntu APT and dpkg

- Refresh APT metadata

- Search for and inspect a package

- Install a harmless test utility

- Find the files owned by its package

- Inspect APT transaction logs

- Remove the test package

### Lab 3 · Amazon Linux DNF and RPM

- Inspect enabled DNF repositories

- Search for a test package

- Install and query the package

- List installed package files

- Inspect DNF transaction history

- Remove the test package

### Lab 4 · Python pip

- Create a Python virtual environment

- Install a package inside the environment

- Inspect installed package versions

- Generate a requirements file

- Recreate the environment from requirements

- Run pip check

### Lab 5 · Node.js npm

- Initialize a Node.js project

- Install a runtime dependency

- Inspect package.json and package-lock.json

- Remove node_modules

- Reinstall dependencies using npm ci

- Run npm audit and inspect results

### Lab 6 · Security and version management

- Inspect repository trust configuration

- Compare installed and candidate package versions

- Identify available security updates

- Test a package hold or version constraint

- Document upgrade and rollback procedures

### Lab 7 · Automation and troubleshooting

- Write an Ansible package installation playbook

- Execute it against a test VM

- Verify idempotent behavior

- Diagnose a deliberately missing package

- Create a package management runbook

 

## 18. Package management interview questions

Try answering each question before checking the relevant section.

- What is the difference between apt and dpkg?

- What is the difference between dnf and rpm?

- Does apt update upgrade installed software?

- What is a dependency conflict?

- Why should production dependencies be pinned?

- What is the purpose of package-lock.json?

- Why use npm ci in CI/CD?

- Why use a Python virtual environment?

- What is a GPG signature used for in package management?

- What is the risk of using untrusted repositories?

- What is immutable infrastructure?

- Why is rollback after a package upgrade difficult?

- How do you find which package installed a binary?

- How do you investigate a service failure after patching?

## 19. Essential command reference

| Tool       | Essential commands                                                                    |
| ---------- | ------------------------------------------------------------------------------------- |
| APT        | \`apt update\`, \`install\`, \`upgrade\`, \`remove\`, \`purge\`, \`autoremove\`, \`search\`, \`show\` |
| APT policy | \`apt-cache policy\`, \`apt-mark hold\`, \`apt-mark unhold\`                                |
| dpkg       | \`dpkg -i\`, \`-l\`, \`-s\`, \`-L\`, \`-S\`, \`--audit\`                                          |
| DNF        | \`dnf install\`, \`upgrade\`, \`remove\`, \`search\`, \`info\`, \`repolist\`, \`history\`           |
| YUM        | \`yum install\`, \`update\`, \`remove\`, \`search\`                                           |
| RPM        | \`rpm -qa\`, \`-qi\`, \`-ql\`, \`-qf\`, \`-V\`, \`-K\`                                            |
| pip        | \`python -m pip install\`, \`list\`, \`show\`, \`freeze\`, \`check\`                            |
| npm        | \`npm install\`, \`ci\`, \`audit\`, \`outdated\`, \`run\`                                       |
| RubyGems   | \`gem install\`, \`list\`, \`info\`, \`uninstall\`                                            |
| Bundler    | \`bundle install\`, \`bundle exec\`                                                       |

## 20. Final capstone — Production package management pipeline

Build a small Python or Node.js application and deploy it using the following architecture.

| Pipeline stage | Purpose |
| --- | --- |
| GitHub repository | Application code and dependency lockfile |
| GitHub Actions | Install dependencies, run tests and perform security checks |
| Docker build | Build from an approved, version-controlled base image |
| Amazon ECR | Store versioned container images |
| AWS EC2 | Run the tested application artifact |
| Monitoring and patching | Track vulnerabilities, service health and image replacement |

Your project should demonstrate dependency reproducibility, controlled package installation, automated tests, artifact versioning, security checks, and a documented rollback procedure.

### Production readiness checklist

By the end of this module, you should be able to install and manage packages on Ubuntu and Amazon Linux, explain how APT/DNF differ from dpkg/RPM, use Python and Node.js dependency isolation, configure trusted repositories, troubleshoot broken package operations, and design a safe patching process.

**Key engineering principle:** Installing software is easy. Ensuring that the same software version can be installed securely, reproducibly, and safely across hundreds of servers is the real DevOps challenge.

**Next module: Linux Disk & Storage Management** — partitions (\`fdisk\`, \`parted\`), filesystems (\`ext4\`, \`xfs\`), mounting, \`/etc/fstab\`, LVM, RAID, disk usage, inode exhaustion, AWS EBS volumes, and production storage troubleshooting.
`;

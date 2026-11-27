const e={"m05/overview/s1":{markdown:`# Linux Administration Masterclass — Module 5: Package Management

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
`,html:`<h3 id="theory-linux-administration-masterclass-module-5-package-management">Linux Administration Masterclass — Module 5: Package Management</h3><p>Beginner → Intermediate → Advanced → Production DevOps / Cloud / SRE</p>
<p>Linux Package Management is the process of <strong>installing, updating, removing, verifying, and securing software</strong> on Linux systems.</p>
<p>As a DevOps engineer, you must understand not only how to install software but also how package managers resolve dependencies, use repositories, verify packages, handle versions, and affect production system reliability.</p>
<p>This module covers:</p>
<ul>
<li><strong>Debian/Ubuntu:</strong> <code>apt</code>, <code>dpkg</code></li>
<li><strong>RHEL/Amazon Linux/Fedora:</strong> <code>dnf</code>, <code>yum</code>, <code>rpm</code></li>
<li><strong>Language ecosystems:</strong> Python <code>pip</code>, Node.js <code>npm</code>, Ruby <code>gem</code></li>
<li><strong>Production engineering:</strong> repositories, GPG signatures, version pinning, patching, automation, troubleshooting, and software supply-chain security.</li>
</ul>
<h4 id="theory-complete-syllabus">Complete syllabus</h4><ol>
<li>Package management fundamentals</li>
<li>Packages, repositories, metadata, and dependencies</li>
<li>Debian package management with apt</li>
<li>Low-level Debian package management with dpkg</li>
<li>RHEL-family package management with dnf and yum</li>
<li>Low-level RPM package management with rpm</li>
<li>apt vs dnf vs dpkg vs rpm</li>
<li>Python package management with pip</li>
<li>Node.js package management with npm</li>
<li>Ruby package management with gem</li>
<li>Package versions, pinning, and lockfiles</li>
<li>Repository configuration and package trust</li>
<li>Security updates and production patch management</li>
<li>Package troubleshooting and recovery</li>
<li>Automation using Ansible and Docker</li>
<li>Hands-on labs and interview questions</li>
</ol>
`,headings:[{id:"theory-linux-administration-masterclass-module-5-package-management",label:"Linux Administration Masterclass — Module 5: Package Management",depth:1},{id:"theory-complete-syllabus",label:"Complete syllabus",depth:2}]},"m05/p1/s1":{markdown:`## 1. Package management fundamentals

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
`,html:`<h3 id="theory-1-package-management-fundamentals">1. Package management fundamentals</h3><h4 id="theory-1-1-what-is-a-software-package">1.1 What is a software package?</h4><p>A software package is a distributable unit containing software files and metadata needed to install or manage a program.</p>
<p>A Linux package may include:</p>
<ul>
<li>Executable files.</li>
<li>Shared libraries.</li>
<li>Configuration files.</li>
<li>Documentation.</li>
<li>Dependency declarations.</li>
<li>Version and architecture information.</li>
<li>Installation, upgrade, or removal scripts.</li>
</ul>
<p>Examples include <code>nginx</code>, <code>openssh-server</code>, <code>curl</code>, <code>python3</code>, and <code>git</code>.</p>
`,headings:[{id:"theory-1-package-management-fundamentals",label:"1. Package management fundamentals",depth:2},{id:"theory-1-1-what-is-a-software-package",label:"1.1 What is a software package?",depth:3}]},"m05/p1/s2":{markdown:`### 1.2 What is a package manager?

A package manager is software that manages the installation, upgrade, removal, and tracking of packages.

It can also handle dependency resolution and package verification, depending on the tool.

For example, installing Nginx may require additional libraries. A high-level package manager can determine and install the required dependencies.
`,html:`<h3 id="theory-1-2-what-is-a-package-manager">1.2 What is a package manager?</h3><p>A package manager is software that manages the installation, upgrade, removal, and tracking of packages.</p>
<p>It can also handle dependency resolution and package verification, depending on the tool.</p>
<p>For example, installing Nginx may require additional libraries. A high-level package manager can determine and install the required dependencies.</p>
`,headings:[{id:"theory-1-2-what-is-a-package-manager",label:"1.2 What is a package manager?",depth:3}]},"m05/p1/s3":{markdown:`### 1.3 How package installation works

| Installation stage | What happens |
| --- | --- |
| Administrator request | For example, \`sudo apt install nginx\` |
| Repository metadata | Consult available versions and dependencies |
| Dependency resolution | Select compatible packages and versions |
| Download and verification | Retrieve packages and verify trusted metadata or signatures |
| Installation transaction | Unpack files, run permitted package scripts and update the package database |
| Installed software | Executables, libraries, configuration and possibly systemd units |

This is a conceptual flow. APT typically authenticates signed repository metadata and package hashes, while RPM-based systems can verify RPM signatures according to repository configuration.
`,html:`<h3 id="theory-1-3-how-package-installation-works">1.3 How package installation works</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Installation stage</th>
<th>What happens</th>
</tr>
</thead>
<tbody><tr>
<td>Administrator request</td>
<td>For example, <code>sudo apt install nginx</code></td>
</tr>
<tr>
<td>Repository metadata</td>
<td>Consult available versions and dependencies</td>
</tr>
<tr>
<td>Dependency resolution</td>
<td>Select compatible packages and versions</td>
</tr>
<tr>
<td>Download and verification</td>
<td>Retrieve packages and verify trusted metadata or signatures</td>
</tr>
<tr>
<td>Installation transaction</td>
<td>Unpack files, run permitted package scripts and update the package database</td>
</tr>
<tr>
<td>Installed software</td>
<td>Executables, libraries, configuration and possibly systemd units</td>
</tr>
</tbody></table>
</div>
<p>This is a conceptual flow. APT typically authenticates signed repository metadata and package hashes, while RPM-based systems can verify RPM signatures according to repository configuration.</p>
`,headings:[{id:"theory-1-3-how-package-installation-works",label:"1.3 How package installation works",depth:3}]},"m05/p1/s4":{markdown:"### 1.4 Package managers by distribution\n\n| Linux distribution | High-level manager | Low-level package tool | Format |\n| ------------------ | ------------------ | ---------------------- | ------ |\n| Ubuntu             | `apt`              | `dpkg`                 | `.deb` |\n| Debian             | `apt`              | `dpkg`                 | `.deb` |\n| RHEL 9/10          | `dnf`              | `rpm`                  | `.rpm` |\n| Rocky Linux        | `dnf`              | `rpm`                  | `.rpm` |\n| AlmaLinux          | `dnf`              | `rpm`                  | `.rpm` |\n| Fedora             | `dnf`              | `rpm`                  | `.rpm` |\n| Amazon Linux 2023  | `dnf`              | `rpm`                  | `.rpm` |\n| Amazon Linux 2     | `yum`              | `rpm`                  | `.rpm` |\n\nOn some modern RHEL-family distributions, `yum` is a compatibility interface to DNF. It is not necessarily a separate package-management implementation.\n",html:`<h3 id="theory-1-4-package-managers-by-distribution">1.4 Package managers by distribution</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Linux distribution</th>
<th>High-level manager</th>
<th>Low-level package tool</th>
<th>Format</th>
</tr>
</thead>
<tbody><tr>
<td>Ubuntu</td>
<td><code>apt</code></td>
<td><code>dpkg</code></td>
<td><code>.deb</code></td>
</tr>
<tr>
<td>Debian</td>
<td><code>apt</code></td>
<td><code>dpkg</code></td>
<td><code>.deb</code></td>
</tr>
<tr>
<td>RHEL 9/10</td>
<td><code>dnf</code></td>
<td><code>rpm</code></td>
<td><code>.rpm</code></td>
</tr>
<tr>
<td>Rocky Linux</td>
<td><code>dnf</code></td>
<td><code>rpm</code></td>
<td><code>.rpm</code></td>
</tr>
<tr>
<td>AlmaLinux</td>
<td><code>dnf</code></td>
<td><code>rpm</code></td>
<td><code>.rpm</code></td>
</tr>
<tr>
<td>Fedora</td>
<td><code>dnf</code></td>
<td><code>rpm</code></td>
<td><code>.rpm</code></td>
</tr>
<tr>
<td>Amazon Linux 2023</td>
<td><code>dnf</code></td>
<td><code>rpm</code></td>
<td><code>.rpm</code></td>
</tr>
<tr>
<td>Amazon Linux 2</td>
<td><code>yum</code></td>
<td><code>rpm</code></td>
<td><code>.rpm</code></td>
</tr>
</tbody></table>
</div>
<p>On some modern RHEL-family distributions, <code>yum</code> is a compatibility interface to DNF. It is not necessarily a separate package-management implementation.</p>
`,headings:[{id:"theory-1-4-package-managers-by-distribution",label:"1.4 Package managers by distribution",depth:3}]},"m05/p1/s5":{markdown:`### 1.5 Identify your Linux distribution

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
`,html:`<h3 id="theory-1-5-identify-your-linux-distribution">1.5 Identify your Linux distribution</h3><p>Before using any package manager:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cat /etc/os-release
</code></pre></figure>
<p>Example Ubuntu output:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>NAME=&quot;Ubuntu&quot;
ID=ubuntu
ID_LIKE=debian
</code></pre></figure>
<p>Example Amazon Linux 2023 output:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>NAME=&quot;Amazon Linux&quot;
ID=&quot;amzn&quot;
VERSION_ID=&quot;2023&quot;
ID_LIKE=&quot;fedora&quot;
</code></pre></figure>
<p>Do not assume <code>apt</code> exists on Amazon Linux or <code>dnf</code> exists on Ubuntu.</p>
`,headings:[{id:"theory-1-5-identify-your-linux-distribution",label:"1.5 Identify your Linux distribution",depth:3}]},"m05/p2/s1":{markdown:`## 2. Packages, dependencies, and repositories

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
`,html:`<h3 id="theory-2-packages-dependencies-and-repositories">2. Packages, dependencies, and repositories</h3><h4 id="theory-2-1-what-is-a-dependency">2.1 What is a dependency?</h4><p>A dependency is another software component required by a package or application.</p>
<p>For example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Application
    |
    +-- Python runtime
    |
    +-- Shared library
    |
    +-- Other runtime dependencies
</code></pre></figure>
<p>Dependencies can be direct or transitive.</p>
<p>A direct dependency is explicitly required by your application. A transitive dependency is required by another dependency.</p>
`,headings:[{id:"theory-2-packages-dependencies-and-repositories",label:"2. Packages, dependencies, and repositories",depth:2},{id:"theory-2-1-what-is-a-dependency",label:"2.1 What is a dependency?",depth:3}]},"m05/p2/s2":{markdown:`### 2.2 Dependency conflicts

Suppose Application A requires Library X version 1, while Application B requires an incompatible version 2.

Installing both into a shared environment may cause conflicts.

System package managers use dependency constraints and distribution policies to resolve compatible combinations, but not every combination is possible.

Language-level virtual environments and containers help isolate application dependencies.
`,html:`<h3 id="theory-2-2-dependency-conflicts">2.2 Dependency conflicts</h3><p>Suppose Application A requires Library X version 1, while Application B requires an incompatible version 2.</p>
<p>Installing both into a shared environment may cause conflicts.</p>
<p>System package managers use dependency constraints and distribution policies to resolve compatible combinations, but not every combination is possible.</p>
<p>Language-level virtual environments and containers help isolate application dependencies.</p>
`,headings:[{id:"theory-2-2-dependency-conflicts",label:"2.2 Dependency conflicts",depth:3}]},"m05/p2/s3":{markdown:`### 2.3 What is a repository?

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
`,html:`<h3 id="theory-2-3-what-is-a-repository">2.3 What is a repository?</h3><p>A repository is a source of package files and associated metadata.</p>
<p>Examples:</p>
<ul>
<li>Official Ubuntu repositories.</li>
<li>Official Debian repositories.</li>
<li>RHEL repositories.</li>
<li>Amazon Linux repositories.</li>
<li>Organization-controlled internal repositories.</li>
<li>Approved vendor repositories.</li>
</ul>
<p>A repository may expose different package versions, architectures, and update channels.</p>
<p><strong>Security principle:</strong> Only configure repositories you trust. Repository configuration can affect which code is installed and executed with elevated privileges.</p>
`,headings:[{id:"theory-2-3-what-is-a-repository",label:"2.3 What is a repository?",depth:3}]},"m05/p3/s1":{markdown:`## 3. Debian-based package management — \`apt\`

\`apt\` is a high-level package-management interface commonly used on Ubuntu and Debian.

It handles repository metadata, dependency resolution, installation, upgrades, and removals.

### 3.1 Update package metadata

\`\`\`bash
sudo apt update
\`\`\`

This refreshes local information about available packages.

It does **not** upgrade all installed software.
`,html:`<h3 id="theory-3-debian-based-package-management-apt">3. Debian-based package management — <code>apt</code></h3><p><code>apt</code> is a high-level package-management interface commonly used on Ubuntu and Debian.</p>
<p>It handles repository metadata, dependency resolution, installation, upgrades, and removals.</p>
<h4 id="theory-3-1-update-package-metadata">3.1 Update package metadata</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo apt update
</code></pre></figure>
<p>This refreshes local information about available packages.</p>
<p>It does <strong>not</strong> upgrade all installed software.</p>
`,headings:[{id:"theory-3-debian-based-package-management-apt",label:"3. Debian-based package management — apt",depth:2},{id:"theory-3-1-update-package-metadata",label:"3.1 Update package metadata",depth:3}]},"m05/p3/s2":{markdown:"### 3.2 Install packages\n\n```bash\nsudo apt install nginx\n```\n\nInstall multiple packages:\n\n```bash\nsudo apt install git curl wget\n```\n\nInstall without an interactive confirmation prompt:\n\n```bash\nsudo apt install -y nginx\n```\n\nIn automation, `-y` should be used only when the planned changes are understood.\n",html:`<h3 id="theory-3-2-install-packages">3.2 Install packages</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo apt install nginx
</code></pre></figure>
<p>Install multiple packages:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo apt install git curl wget
</code></pre></figure>
<p>Install without an interactive confirmation prompt:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo apt install -y nginx
</code></pre></figure>
<p>In automation, <code>-y</code> should be used only when the planned changes are understood.</p>
`,headings:[{id:"theory-3-2-install-packages",label:"3.2 Install packages",depth:3}]},"m05/p3/s3":{markdown:"### 3.3 Search for packages\n\n```bash\napt search nginx\n```\n\nDisplay package details:\n\n```bash\napt show nginx\n```\n\nCheck installed package version:\n\n```bash\napt list --installed nginx\n```\n\nList all installed packages:\n\n```bash\napt list --installed\n```\n",html:`<h3 id="theory-3-3-search-for-packages">3.3 Search for packages</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>apt search nginx
</code></pre></figure>
<p>Display package details:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>apt show nginx
</code></pre></figure>
<p>Check installed package version:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>apt list --installed nginx
</code></pre></figure>
<p>List all installed packages:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>apt list --installed
</code></pre></figure>
`,headings:[{id:"theory-3-3-search-for-packages",label:"3.3 Search for packages",depth:3}]},"m05/p3/s4":{markdown:`### 3.4 Upgrade packages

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
`,html:`<h3 id="theory-3-4-upgrade-packages">3.4 Upgrade packages</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo apt upgrade
</code></pre></figure>
<p>This upgrades installed packages where the requested changes can be performed without removing installed packages under APT&#39;s normal upgrade behavior.</p>
<p>For a more comprehensive dependency-changing upgrade:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo apt full-upgrade
</code></pre></figure>
<p><code>full-upgrade</code> may remove packages to resolve dependency changes.</p>
<p><strong>Production warning:</strong> Review the proposed transaction before approving removals or major changes.</p>
`,headings:[{id:"theory-3-4-upgrade-packages",label:"3.4 Upgrade packages",depth:3}]},"m05/p3/s5":{markdown:`### 3.5 Remove packages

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
`,html:`<h3 id="theory-3-5-remove-packages">3.5 Remove packages</h3><p>Remove package while normally retaining its configuration files:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo apt remove nginx
</code></pre></figure>
<p>Remove package and its package-managed configuration:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo apt purge nginx
</code></pre></figure>
<p>Remove automatically installed dependencies no longer needed:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo apt autoremove
</code></pre></figure>
<p>Do not assume <code>purge</code> removes every application file, user-generated file, log, or persistent dataset.</p>
`,headings:[{id:"theory-3-5-remove-packages",label:"3.5 Remove packages",depth:3}]},"m05/p3/s6":{markdown:`### 3.6 Clean package caches

\`\`\`bash
sudo apt clean
\`\`\`

This clears downloaded package archives from the local cache.

\`\`\`bash
sudo apt autoclean
\`\`\`

This removes cached package archives that can no longer be downloaded, according to APT's cache management behavior.
`,html:`<h3 id="theory-3-6-clean-package-caches">3.6 Clean package caches</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo apt clean
</code></pre></figure>
<p>This clears downloaded package archives from the local cache.</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo apt autoclean
</code></pre></figure>
<p>This removes cached package archives that can no longer be downloaded, according to APT&#39;s cache management behavior.</p>
`,headings:[{id:"theory-3-6-clean-package-caches",label:"3.6 Clean package caches",depth:3}]},"m05/p3/s7":{markdown:`### 3.7 Check available upgrades

\`\`\`bash
apt list --upgradable
\`\`\`

Inspect package policy:

\`\`\`bash
apt-cache policy nginx
\`\`\`

This helps determine the installed version, candidate version, and repository priorities.
`,html:`<h3 id="theory-3-7-check-available-upgrades">3.7 Check available upgrades</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>apt list --upgradable
</code></pre></figure>
<p>Inspect package policy:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>apt-cache policy nginx
</code></pre></figure>
<p>This helps determine the installed version, candidate version, and repository priorities.</p>
`,headings:[{id:"theory-3-7-check-available-upgrades",label:"3.7 Check available upgrades",depth:3}]},"m05/p3/s8":{markdown:`### 3.8 Hold package versions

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
`,html:`<h3 id="theory-3-8-hold-package-versions">3.8 Hold package versions</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo apt-mark hold nginx
</code></pre></figure>
<p>Inspect held packages:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>apt-mark showhold
</code></pre></figure>
<p>Remove the hold:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo apt-mark unhold nginx
</code></pre></figure>
<p>A hold is useful for temporarily preventing unintended package upgrades, but it also risks leaving security vulnerabilities unpatched.</p>
`,headings:[{id:"theory-3-8-hold-package-versions",label:"3.8 Hold package versions",depth:3}]},"m05/p3/s9":{markdown:"### 3.9 Important APT directories\n\n| Path                       | Purpose                              |\n| -------------------------- | ------------------------------------ |\n| `/etc/apt/sources.list`    | Traditional repository configuration |\n| `/etc/apt/sources.list.d/` | Additional repository definitions    |\n| `/etc/apt/preferences.d/`  | Package pinning rules                |\n| `/var/lib/apt/lists/`      | Downloaded repository metadata       |\n| `/var/cache/apt/archives/` | Cached package archives              |\n| `/var/log/apt/history.log` | APT transaction history              |\n| `/var/log/dpkg.log`        | Package installation state changes   |\n\nModern Ubuntu releases may use Deb822 `.sources` files, such as `ubuntu.sources`, rather than only traditional `.list` entries.\n",html:`<h3 id="theory-3-9-important-apt-directories">3.9 Important APT directories</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Path</th>
<th>Purpose</th>
</tr>
</thead>
<tbody><tr>
<td><code>/etc/apt/sources.list</code></td>
<td>Traditional repository configuration</td>
</tr>
<tr>
<td><code>/etc/apt/sources.list.d/</code></td>
<td>Additional repository definitions</td>
</tr>
<tr>
<td><code>/etc/apt/preferences.d/</code></td>
<td>Package pinning rules</td>
</tr>
<tr>
<td><code>/var/lib/apt/lists/</code></td>
<td>Downloaded repository metadata</td>
</tr>
<tr>
<td><code>/var/cache/apt/archives/</code></td>
<td>Cached package archives</td>
</tr>
<tr>
<td><code>/var/log/apt/history.log</code></td>
<td>APT transaction history</td>
</tr>
<tr>
<td><code>/var/log/dpkg.log</code></td>
<td>Package installation state changes</td>
</tr>
</tbody></table>
</div>
<p>Modern Ubuntu releases may use Deb822 <code>.sources</code> files, such as <code>ubuntu.sources</code>, rather than only traditional <code>.list</code> entries.</p>
`,headings:[{id:"theory-3-9-important-apt-directories",label:"3.9 Important APT directories",depth:3}]},"m05/p4/s1":{markdown:"## 4. Low-level Debian package management — `dpkg`\n\n`dpkg` operates directly on Debian package files and the local package database.\n\nUnlike APT, `dpkg` does not perform full repository-based dependency resolution.\n\n### 4.1 Install a `.deb` package\n\n```bash\nsudo dpkg -i package.deb\n```\n\nIf dependencies are missing, the package may remain in an unconfigured or incomplete state.\n\nFor a local `.deb`, APT is often preferable:\n\n```bash\nsudo apt install ./package.deb\n```\n\nThis allows APT to resolve dependencies from configured repositories.\n",html:`<h3 id="theory-4-low-level-debian-package-management-dpkg">4. Low-level Debian package management — <code>dpkg</code></h3><p><code>dpkg</code> operates directly on Debian package files and the local package database.</p>
<p>Unlike APT, <code>dpkg</code> does not perform full repository-based dependency resolution.</p>
<h4 id="theory-4-1-install-a-deb-package">4.1 Install a <code>.deb</code> package</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo dpkg -i package.deb
</code></pre></figure>
<p>If dependencies are missing, the package may remain in an unconfigured or incomplete state.</p>
<p>For a local <code>.deb</code>, APT is often preferable:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo apt install ./package.deb
</code></pre></figure>
<p>This allows APT to resolve dependencies from configured repositories.</p>
`,headings:[{id:"theory-4-low-level-debian-package-management-dpkg",label:"4. Low-level Debian package management — dpkg",depth:2},{id:"theory-4-1-install-a-deb-package",label:"4.1 Install a .deb package",depth:3}]},"m05/p4/s2":{markdown:"### 4.2 List installed packages\n\n```bash\ndpkg -l\n```\n\nInspect a specific package:\n\n```bash\ndpkg -s nginx\n```\n",html:`<h3 id="theory-4-2-list-installed-packages">4.2 List installed packages</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>dpkg -l
</code></pre></figure>
<p>Inspect a specific package:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>dpkg -s nginx
</code></pre></figure>
`,headings:[{id:"theory-4-2-list-installed-packages",label:"4.2 List installed packages",depth:3}]},"m05/p4/s3":{markdown:`### 4.3 Find which package owns a file

\`\`\`bash
dpkg -S /usr/bin/curl
\`\`\`

This is useful when investigating unexpected binaries or identifying which package needs updating.
`,html:`<h3 id="theory-4-3-find-which-package-owns-a-file">4.3 Find which package owns a file</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>dpkg -S /usr/bin/curl
</code></pre></figure>
<p>This is useful when investigating unexpected binaries or identifying which package needs updating.</p>
`,headings:[{id:"theory-4-3-find-which-package-owns-a-file",label:"4.3 Find which package owns a file",depth:3}]},"m05/p4/s4":{markdown:"### 4.4 List files installed by a package\n\n```bash\ndpkg -L nginx\n```\n",html:`<h3 id="theory-4-4-list-files-installed-by-a-package">4.4 List files installed by a package</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>dpkg -L nginx
</code></pre></figure>
`,headings:[{id:"theory-4-4-list-files-installed-by-a-package",label:"4.4 List files installed by a package",depth:3}]},"m05/p4/s5":{markdown:"### 4.5 Inspect a `.deb` package\n\n```bash\ndpkg-deb -I package.deb\n```\n\nList its contents:\n\n```bash\ndpkg-deb -c package.deb\n```\n",html:`<h3 id="theory-4-5-inspect-a-deb-package">4.5 Inspect a <code>.deb</code> package</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>dpkg-deb -I package.deb
</code></pre></figure>
<p>List its contents:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>dpkg-deb -c package.deb
</code></pre></figure>
`,headings:[{id:"theory-4-5-inspect-a-deb-package",label:"4.5 Inspect a .deb package",depth:3}]},"m05/p4/s6":{markdown:`### 4.6 Repair incomplete package operations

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
`,html:`<h3 id="theory-4-6-repair-incomplete-package-operations">4.6 Repair incomplete package operations</h3><p>Check package state:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo dpkg --audit
</code></pre></figure>
<p>Attempt to configure unpacked packages:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo dpkg --configure -a
</code></pre></figure>
<p>Ask APT to resolve broken dependencies:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo apt --fix-broken install
</code></pre></figure>
<p>These commands can modify the system. Review their proposed changes before running them on production servers.</p>
`,headings:[{id:"theory-4-6-repair-incomplete-package-operations",label:"4.6 Repair incomplete package operations",depth:3}]},"m05/p5/s1":{markdown:"## 5. Red Hat-family package management — `dnf` and `yum`\n\n`dnf` is the primary package manager on many modern RHEL-family distributions, including Amazon Linux 2023.\n\n### 5.1 Install packages\n\n```bash\nsudo dnf install nginx\n```\n\nMultiple packages:\n\n```bash\nsudo dnf install git curl wget\n```\n\nNon-interactive installation:\n\n```bash\nsudo dnf install -y nginx\n```\n",html:`<h3 id="theory-5-red-hat-family-package-management-dnf-and-yum">5. Red Hat-family package management — <code>dnf</code> and <code>yum</code></h3><p><code>dnf</code> is the primary package manager on many modern RHEL-family distributions, including Amazon Linux 2023.</p>
<h4 id="theory-5-1-install-packages">5.1 Install packages</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo dnf install nginx
</code></pre></figure>
<p>Multiple packages:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo dnf install git curl wget
</code></pre></figure>
<p>Non-interactive installation:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo dnf install -y nginx
</code></pre></figure>
`,headings:[{id:"theory-5-red-hat-family-package-management-dnf-and-yum",label:"5. Red Hat-family package management — dnf and yum",depth:2},{id:"theory-5-1-install-packages",label:"5.1 Install packages",depth:3}]},"m05/p5/s2":{markdown:"### 5.2 Search packages\n\n```bash\ndnf search nginx\n```\n\nShow package information:\n\n```bash\ndnf info nginx\n```\n\nList installed packages:\n\n```bash\ndnf list installed\n```\n\nCheck a specific package:\n\n```bash\ndnf list installed nginx\n```\n",html:`<h3 id="theory-5-2-search-packages">5.2 Search packages</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>dnf search nginx
</code></pre></figure>
<p>Show package information:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>dnf info nginx
</code></pre></figure>
<p>List installed packages:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>dnf list installed
</code></pre></figure>
<p>Check a specific package:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>dnf list installed nginx
</code></pre></figure>
`,headings:[{id:"theory-5-2-search-packages",label:"5.2 Search packages",depth:3}]},"m05/p5/s3":{markdown:`### 5.3 Update packages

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
`,html:`<h3 id="theory-5-3-update-packages">5.3 Update packages</h3><p>Check updates:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo dnf check-update
</code></pre></figure>
<p>Apply available updates:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo dnf upgrade
</code></pre></figure>
<p>On many systems, <code>dnf update</code> is equivalent or closely related to <code>dnf upgrade</code>.</p>
<p><strong>Amazon Linux 2023 note:</strong> Amazon Linux uses versioned repositories and release locking behavior. The repository release version influences which updates are visible. Review the release policy and proposed transaction before upgrading production instances.</p>
`,headings:[{id:"theory-5-3-update-packages",label:"5.3 Update packages",depth:3}]},"m05/p5/s4":{markdown:`### 5.4 Remove packages

\`\`\`bash
sudo dnf remove nginx
\`\`\`

Remove dependencies no longer required:

\`\`\`bash
sudo dnf autoremove
\`\`\`

Always review the removal list.
`,html:`<h3 id="theory-5-4-remove-packages">5.4 Remove packages</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo dnf remove nginx
</code></pre></figure>
<p>Remove dependencies no longer required:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo dnf autoremove
</code></pre></figure>
<p>Always review the removal list.</p>
`,headings:[{id:"theory-5-4-remove-packages",label:"5.4 Remove packages",depth:3}]},"m05/p5/s5":{markdown:"### 5.5 Inspect repositories\n\n```bash\ndnf repolist\n```\n\nList all configured repositories:\n\n```bash\ndnf repolist --all\n```\n\nInspect repository configuration:\n\n```bash\nls /etc/yum.repos.d/\n```\n",html:`<h3 id="theory-5-5-inspect-repositories">5.5 Inspect repositories</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>dnf repolist
</code></pre></figure>
<p>List all configured repositories:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>dnf repolist --all
</code></pre></figure>
<p>Inspect repository configuration:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ls /etc/yum.repos.d/
</code></pre></figure>
`,headings:[{id:"theory-5-5-inspect-repositories",label:"5.5 Inspect repositories",depth:3}]},"m05/p5/s6":{markdown:`### 5.6 View package transaction history

\`\`\`bash
sudo dnf history
\`\`\`

Inspect a transaction:

\`\`\`text
sudo dnf history info TRANSACTION_ID
\`\`\`

On supported DNF versions, transaction history can help diagnose recent upgrades and removals.

Rollback and undo capabilities vary by DNF version and available package versions. Do not treat package-manager undo as a substitute for a tested system rollback strategy.
`,html:`<h3 id="theory-5-6-view-package-transaction-history">5.6 View package transaction history</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo dnf history
</code></pre></figure>
<p>Inspect a transaction:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo dnf history info TRANSACTION_ID
</code></pre></figure>
<p>On supported DNF versions, transaction history can help diagnose recent upgrades and removals.</p>
<p>Rollback and undo capabilities vary by DNF version and available package versions. Do not treat package-manager undo as a substitute for a tested system rollback strategy.</p>
`,headings:[{id:"theory-5-6-view-package-transaction-history",label:"5.6 View package transaction history",depth:3}]},"m05/p5/s7":{markdown:"### 5.7 Clean metadata and caches\n\n```bash\nsudo dnf clean all\n```\n\nRefresh metadata:\n\n```bash\nsudo dnf makecache\n```\n",html:`<h3 id="theory-5-7-clean-metadata-and-caches">5.7 Clean metadata and caches</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo dnf clean all
</code></pre></figure>
<p>Refresh metadata:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo dnf makecache
</code></pre></figure>
`,headings:[{id:"theory-5-7-clean-metadata-and-caches",label:"5.7 Clean metadata and caches",depth:3}]},"m05/p5/s8":{markdown:`### 5.8 Understanding \`yum\`

On Amazon Linux 2 and older RHEL-family systems:

\`\`\`bash
sudo yum install nginx
sudo yum update
sudo yum remove nginx
\`\`\`

On Amazon Linux 2023, use \`dnf\` as the primary documented interface.
`,html:`<h3 id="theory-5-8-understanding-yum">5.8 Understanding <code>yum</code></h3><p>On Amazon Linux 2 and older RHEL-family systems:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo yum install nginx
sudo yum update
sudo yum remove nginx
</code></pre></figure>
<p>On Amazon Linux 2023, use <code>dnf</code> as the primary documented interface.</p>
`,headings:[{id:"theory-5-8-understanding-yum",label:"5.8 Understanding yum",depth:3}]},"m05/p6/s1":{markdown:`## 6. Low-level RPM package management — \`rpm\`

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
`,html:`<h3 id="theory-6-low-level-rpm-package-management-rpm">6. Low-level RPM package management — <code>rpm</code></h3><p>RPM stands for RPM Package Manager. It is both a package format and a low-level package management tool.</p>
<p>RPM maintains the installed package database and can install, query, verify, and remove RPM packages.</p>
<p>Unlike DNF, direct RPM installation does not automatically retrieve missing dependencies from repositories.</p>
<h4 id="theory-6-1-query-installed-packages">6.1 Query installed packages</h4><p>List all installed RPM packages:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>rpm -qa
</code></pre></figure>
<p>Check a specific package:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>rpm -q nginx
</code></pre></figure>
<p>Display package information:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>rpm -qi nginx
</code></pre></figure>
<p>List files installed by a package:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>rpm -ql nginx
</code></pre></figure>
<p>Find which package owns a file:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>rpm -qf /usr/bin/curl
</code></pre></figure>
`,headings:[{id:"theory-6-low-level-rpm-package-management-rpm",label:"6. Low-level RPM package management — rpm",depth:2},{id:"theory-6-1-query-installed-packages",label:"6.1 Query installed packages",depth:3}]},"m05/p6/s2":{markdown:`### 6.2 Inspect an RPM file before installation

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
`,html:`<h3 id="theory-6-2-inspect-an-rpm-file-before-installation">6.2 Inspect an RPM file before installation</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>rpm -qip package.rpm
</code></pre></figure>
<p>List its contents:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>rpm -qlp package.rpm
</code></pre></figure>
<p>Display its declared requirements:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>rpm -qpR package.rpm
</code></pre></figure>
<p>These commands inspect the package without installing it.</p>
`,headings:[{id:"theory-6-2-inspect-an-rpm-file-before-installation",label:"6.2 Inspect an RPM file before installation",depth:3}]},"m05/p6/s3":{markdown:`### 6.3 Install RPM packages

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
`,html:`<h3 id="theory-6-3-install-rpm-packages">6.3 Install RPM packages</h3><p>Direct installation:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo rpm -ivh package.rpm
</code></pre></figure>
<p>Upgrade or install:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo rpm -Uvh package.rpm
</code></pre></figure>
<p>However, for most installations, prefer:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo dnf install ./package.rpm
</code></pre></figure>
<p>DNF can use configured repositories to resolve dependencies.</p>
`,headings:[{id:"theory-6-3-install-rpm-packages",label:"6.3 Install RPM packages",depth:3}]},"m05/p6/s4":{markdown:`### 6.4 Verify installed package files

\`\`\`bash
rpm -V nginx
\`\`\`

This compares installed files against package database metadata, including selected attributes such as size, digest, mode, ownership, and timestamps.

It is useful when investigating unexpected modifications.

A modified configuration file does not automatically mean the system has been compromised. Some configuration changes are intentional.
`,html:`<h3 id="theory-6-4-verify-installed-package-files">6.4 Verify installed package files</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>rpm -V nginx
</code></pre></figure>
<p>This compares installed files against package database metadata, including selected attributes such as size, digest, mode, ownership, and timestamps.</p>
<p>It is useful when investigating unexpected modifications.</p>
<p>A modified configuration file does not automatically mean the system has been compromised. Some configuration changes are intentional.</p>
`,headings:[{id:"theory-6-4-verify-installed-package-files",label:"6.4 Verify installed package files",depth:3}]},"m05/p6/s5":{markdown:`### 6.5 Verify package signatures

For a downloaded RPM file:

\`\`\`bash
rpm -K package.rpm
\`\`\`

Signature verification depends on trusted public keys being configured.

A valid signature establishes a relationship to the signing key; it does not prove the software is free of vulnerabilities or malicious behavior.
`,html:`<h3 id="theory-6-5-verify-package-signatures">6.5 Verify package signatures</h3><p>For a downloaded RPM file:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>rpm -K package.rpm
</code></pre></figure>
<p>Signature verification depends on trusted public keys being configured.</p>
<p>A valid signature establishes a relationship to the signing key; it does not prove the software is free of vulnerabilities or malicious behavior.</p>
`,headings:[{id:"theory-6-5-verify-package-signatures",label:"6.5 Verify package signatures",depth:3}]},"m05/p7/s1":{markdown:"## 7. `apt` vs `dpkg` vs `dnf` vs `rpm`\n\n| Operation                   | Ubuntu / Debian          | RHEL / Amazon Linux 2023 |\n| --------------------------- | ------------------------ | ------------------------ |\n| Install package             | `apt install nginx`      | `dnf install nginx`      |\n| Remove package              | `apt remove nginx`       | `dnf remove nginx`       |\n| Update metadata             | `apt update`             | `dnf makecache`          |\n| Upgrade packages            | `apt upgrade`            | `dnf upgrade`            |\n| Search packages             | `apt search nginx`       | `dnf search nginx`       |\n| Package details             | `apt show nginx`         | `dnf info nginx`         |\n| List installed              | `dpkg -l`                | `rpm -qa`                |\n| Package owner of file       | `dpkg -S /path`          | `rpm -qf /path`          |\n| List package files          | `dpkg -L nginx`          | `rpm -ql nginx`          |\n| Install local package       | `apt install ./file.deb` | `dnf install ./file.rpm` |\n| Package transaction history | APT/dpkg logs            | `dnf history`            |\n\n### How the tools relate\n\n| Distribution family | High-level manager | Low-level tool | Package format |\n| --- | --- | --- | --- |\n| Debian | APT: repositories and dependency resolution | dpkg: local package database and installation | `.deb` |\n| RHEL | DNF: repositories and dependency resolution | RPM: local package database and installation | `.rpm` |\n\n**Interview principle:** APT and DNF are high-level dependency-aware package managers. `dpkg` and `rpm` provide lower-level package operations.\n",html:`<h3 id="theory-7-apt-vs-dpkg-vs-dnf-vs-rpm">7. <code>apt</code> vs <code>dpkg</code> vs <code>dnf</code> vs <code>rpm</code></h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Operation</th>
<th>Ubuntu / Debian</th>
<th>RHEL / Amazon Linux 2023</th>
</tr>
</thead>
<tbody><tr>
<td>Install package</td>
<td><code>apt install nginx</code></td>
<td><code>dnf install nginx</code></td>
</tr>
<tr>
<td>Remove package</td>
<td><code>apt remove nginx</code></td>
<td><code>dnf remove nginx</code></td>
</tr>
<tr>
<td>Update metadata</td>
<td><code>apt update</code></td>
<td><code>dnf makecache</code></td>
</tr>
<tr>
<td>Upgrade packages</td>
<td><code>apt upgrade</code></td>
<td><code>dnf upgrade</code></td>
</tr>
<tr>
<td>Search packages</td>
<td><code>apt search nginx</code></td>
<td><code>dnf search nginx</code></td>
</tr>
<tr>
<td>Package details</td>
<td><code>apt show nginx</code></td>
<td><code>dnf info nginx</code></td>
</tr>
<tr>
<td>List installed</td>
<td><code>dpkg -l</code></td>
<td><code>rpm -qa</code></td>
</tr>
<tr>
<td>Package owner of file</td>
<td><code>dpkg -S /path</code></td>
<td><code>rpm -qf /path</code></td>
</tr>
<tr>
<td>List package files</td>
<td><code>dpkg -L nginx</code></td>
<td><code>rpm -ql nginx</code></td>
</tr>
<tr>
<td>Install local package</td>
<td><code>apt install ./file.deb</code></td>
<td><code>dnf install ./file.rpm</code></td>
</tr>
<tr>
<td>Package transaction history</td>
<td>APT/dpkg logs</td>
<td><code>dnf history</code></td>
</tr>
</tbody></table>
</div>
<h4 id="theory-how-the-tools-relate">How the tools relate</h4><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Distribution family</th>
<th>High-level manager</th>
<th>Low-level tool</th>
<th>Package format</th>
</tr>
</thead>
<tbody><tr>
<td>Debian</td>
<td>APT: repositories and dependency resolution</td>
<td>dpkg: local package database and installation</td>
<td><code>.deb</code></td>
</tr>
<tr>
<td>RHEL</td>
<td>DNF: repositories and dependency resolution</td>
<td>RPM: local package database and installation</td>
<td><code>.rpm</code></td>
</tr>
</tbody></table>
</div>
<p><strong>Interview principle:</strong> APT and DNF are high-level dependency-aware package managers. <code>dpkg</code> and <code>rpm</code> provide lower-level package operations.</p>
`,headings:[{id:"theory-7-apt-vs-dpkg-vs-dnf-vs-rpm",label:"7. apt vs dpkg vs dnf vs rpm",depth:2},{id:"theory-how-the-tools-relate",label:"How the tools relate",depth:3}]},"m05/p8/s1":{markdown:`## 8. Python package management — \`pip\`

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
`,html:`<h3 id="theory-8-python-package-management-pip">8. Python package management — <code>pip</code></h3><p><code>pip</code> manages Python packages.</p>
<p>Unlike APT and DNF, which manage operating-system packages, pip primarily manages packages within a Python environment.</p>
<h4 id="theory-8-1-why-python-needs-separate-package-management">8.1 Why Python needs separate package management</h4><p>A Python application may require:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Django
requests
gunicorn
psycopg
</code></pre></figure>
<p>These are application-level dependencies.</p>
<p>Installing every Python dependency globally can create version conflicts between applications and interfere with distribution-managed Python packages.</p>
`,headings:[{id:"theory-8-python-package-management-pip",label:"8. Python package management — pip",depth:2},{id:"theory-8-1-why-python-needs-separate-package-management",label:"8.1 Why Python needs separate package management",depth:3}]},"m05/p8/s2":{markdown:"### 8.2 Check Python and pip\n\n```bash\npython3 --version\npython3 -m pip --version\n```\n\nUsing `python3 -m pip` explicitly associates pip with the selected Python interpreter.\n",html:`<h3 id="theory-8-2-check-python-and-pip">8.2 Check Python and pip</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>python3 --version
python3 -m pip --version
</code></pre></figure>
<p>Using <code>python3 -m pip</code> explicitly associates pip with the selected Python interpreter.</p>
`,headings:[{id:"theory-8-2-check-python-and-pip",label:"8.2 Check Python and pip",depth:3}]},"m05/p8/s3":{markdown:`### 8.3 Create a virtual environment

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
`,html:`<h3 id="theory-8-3-create-a-virtual-environment">8.3 Create a virtual environment</h3><p>On Ubuntu, install the required Python virtual-environment support if necessary:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo apt install python3-venv
</code></pre></figure>
<p>Create a project:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>mkdir -p ~/python-demo
cd ~/python-demo
</code></pre></figure>
<p>Create the environment:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>python3 -m venv .venv
</code></pre></figure>
<p>Activate:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>source .venv/bin/activate
</code></pre></figure>
<p>Install a package:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>python -m pip install requests
</code></pre></figure>
<p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>python -m pip list
</code></pre></figure>
<p>Deactivate:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>deactivate
</code></pre></figure>
`,headings:[{id:"theory-8-3-create-a-virtual-environment",label:"8.3 Create a virtual environment",depth:3}]},"m05/p8/s4":{markdown:`### How Python virtual environments work

| Environment | What it contains |
| --- | --- |
| Operating-system Python | Interpreter and system-managed components |
| App A: \`.venv\` | Its own installed packages |
| App B: \`.venv\` | Different package versions |

Virtual environments isolate Python package installations, but they do not provide full operating-system or kernel isolation.
`,html:`<h3 id="theory-how-python-virtual-environments-work">How Python virtual environments work</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Environment</th>
<th>What it contains</th>
</tr>
</thead>
<tbody><tr>
<td>Operating-system Python</td>
<td>Interpreter and system-managed components</td>
</tr>
<tr>
<td>App A: <code>.venv</code></td>
<td>Its own installed packages</td>
</tr>
<tr>
<td>App B: <code>.venv</code></td>
<td>Different package versions</td>
</tr>
</tbody></table>
</div>
<p>Virtual environments isolate Python package installations, but they do not provide full operating-system or kernel isolation.</p>
`,headings:[{id:"theory-how-python-virtual-environments-work",label:"How Python virtual environments work",depth:3}]},"m05/p8/s5":{markdown:`### 8.4 Requirements files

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
`,html:`<h3 id="theory-8-4-requirements-files">8.4 Requirements files</h3><p>A basic dependency file:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>requests==2.32.3
</code></pre></figure>
<p>Save it as <code>requirements.txt</code>, using a version verified as appropriate for your application.</p>
<p>Install:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>python -m pip install -r requirements.txt
</code></pre></figure>
<p>Generate a list of installed packages:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>python -m pip freeze &gt; requirements.txt
</code></pre></figure>
<p>Be aware that <code>pip freeze</code> records installed distributions, including transitive dependencies, and does not by itself establish a reviewed dependency policy.</p>
`,headings:[{id:"theory-8-4-requirements-files",label:"8.4 Requirements files",depth:3}]},"m05/p8/s6":{markdown:`### 8.5 Dependency inspection

\`\`\`bash
python -m pip show requests
python -m pip list
python -m pip check
\`\`\`

\`pip check\` verifies whether installed packages have compatible declared dependencies.
`,html:`<h3 id="theory-8-5-dependency-inspection">8.5 Dependency inspection</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>python -m pip show requests
python -m pip list
python -m pip check
</code></pre></figure>
<p><code>pip check</code> verifies whether installed packages have compatible declared dependencies.</p>
`,headings:[{id:"theory-8-5-dependency-inspection",label:"8.5 Dependency inspection",depth:3}]},"m05/p8/s7":{markdown:`### 8.6 Python package security

Avoid routinely running:

\`\`\`bash
sudo pip install package
\`\`\`

against the operating system's Python installation.

Modern Debian-family distributions may protect externally managed Python environments through PEP 668.

Prefer virtual environments, approved package tooling, or containerized builds.

For stronger reproducibility, use dependency lock mechanisms and hashes where supported, and scan dependencies for known vulnerabilities.
`,html:`<h3 id="theory-8-6-python-package-security">8.6 Python package security</h3><p>Avoid routinely running:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo pip install package
</code></pre></figure>
<p>against the operating system&#39;s Python installation.</p>
<p>Modern Debian-family distributions may protect externally managed Python environments through PEP 668.</p>
<p>Prefer virtual environments, approved package tooling, or containerized builds.</p>
<p>For stronger reproducibility, use dependency lock mechanisms and hashes where supported, and scan dependencies for known vulnerabilities.</p>
`,headings:[{id:"theory-8-6-python-package-security",label:"8.6 Python package security",depth:3}]},"m05/p9/s1":{markdown:`## 9. Node.js package management — \`npm\`

\`npm\` is a package manager for the Node.js ecosystem.

It is widely used in React, Vite, Next.js, Express, and other JavaScript projects.

### 9.1 Check versions

\`\`\`bash
node --version
npm --version
\`\`\`
`,html:`<h3 id="theory-9-node-js-package-management-npm">9. Node.js package management — <code>npm</code></h3><p><code>npm</code> is a package manager for the Node.js ecosystem.</p>
<p>It is widely used in React, Vite, Next.js, Express, and other JavaScript projects.</p>
<h4 id="theory-9-1-check-versions">9.1 Check versions</h4><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>node --version
npm --version
</code></pre></figure>
`,headings:[{id:"theory-9-node-js-package-management-npm",label:"9. Node.js package management — npm",depth:2},{id:"theory-9-1-check-versions",label:"9.1 Check versions",depth:3}]},"m05/p9/s2":{markdown:`### 9.2 Initialize a project

\`\`\`bash
mkdir node-demo
cd node-demo
npm init -y
\`\`\`

This creates:

\`\`\`text
package.json
\`\`\`
`,html:`<h3 id="theory-9-2-initialize-a-project">9.2 Initialize a project</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>mkdir node-demo
cd node-demo
npm init -y
</code></pre></figure>
<p>This creates:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>package.json
</code></pre></figure>
`,headings:[{id:"theory-9-2-initialize-a-project",label:"9.2 Initialize a project",depth:3}]},"m05/p9/s3":{markdown:`### 9.3 Install dependencies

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
`,html:`<h3 id="theory-9-3-install-dependencies">9.3 Install dependencies</h3><p>Install a runtime dependency:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>npm install express
</code></pre></figure>
<p>Install a development dependency:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>npm install --save-dev eslint
</code></pre></figure>
<p>Common outputs:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>node_modules/
package.json
package-lock.json
</code></pre></figure>
`,headings:[{id:"theory-9-3-install-dependencies",label:"9.3 Install dependencies",depth:3}]},"m05/p9/s4":{markdown:"### 9.4 `package.json` vs `package-lock.json`\n\n| File                | Purpose                                                         |\n| ------------------- | --------------------------------------------------------------- |\n| `package.json`      | Declares project metadata, scripts, and dependency requirements |\n| `package-lock.json` | Records a resolved dependency tree and integrity metadata       |\n\nThe lockfile is essential for reproducible installations.\n",html:`<h3 id="theory-9-4-package-json-vs-package-lock-json">9.4 <code>package.json</code> vs <code>package-lock.json</code></h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>File</th>
<th>Purpose</th>
</tr>
</thead>
<tbody><tr>
<td><code>package.json</code></td>
<td>Declares project metadata, scripts, and dependency requirements</td>
</tr>
<tr>
<td><code>package-lock.json</code></td>
<td>Records a resolved dependency tree and integrity metadata</td>
</tr>
</tbody></table>
</div>
<p>The lockfile is essential for reproducible installations.</p>
`,headings:[{id:"theory-9-4-package-json-vs-package-lock-json",label:"9.4 package.json vs package-lock.json",depth:3}]},"m05/p9/s5":{markdown:"### 9.5 `npm install` vs `npm ci`\n\n| `npm install`                        | `npm ci`                                            |\n| ------------------------------------ | --------------------------------------------------- |\n| General development installation     | Clean, lockfile-driven installation                 |\n| Can update the lockfile              | Requires compatible lockfile                        |\n| May preserve existing `node_modules` | Removes existing `node_modules` before installation |\n| Useful during development            | Preferred for CI/CD                                 |\n\nFor GitHub Actions:\n\n```bash\nnpm ci\nnpm run build\n```\n",html:`<h3 id="theory-9-5-npm-install-vs-npm-ci">9.5 <code>npm install</code> vs <code>npm ci</code></h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th><code>npm install</code></th>
<th><code>npm ci</code></th>
</tr>
</thead>
<tbody><tr>
<td>General development installation</td>
<td>Clean, lockfile-driven installation</td>
</tr>
<tr>
<td>Can update the lockfile</td>
<td>Requires compatible lockfile</td>
</tr>
<tr>
<td>May preserve existing <code>node_modules</code></td>
<td>Removes existing <code>node_modules</code> before installation</td>
</tr>
<tr>
<td>Useful during development</td>
<td>Preferred for CI/CD</td>
</tr>
</tbody></table>
</div>
<p>For GitHub Actions:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>npm ci
npm run build
</code></pre></figure>
`,headings:[{id:"theory-9-5-npm-install-vs-npm-ci",label:"9.5 npm install vs npm ci",depth:3}]},"m05/p9/s6":{markdown:"### 9.6 Dependency auditing\n\n```bash\nnpm audit\n```\n\nInspect outdated packages:\n\n```bash\nnpm outdated\n```\n\nAvoid blindly running `npm audit fix --force` in production pipelines. It can introduce breaking dependency changes.\n",html:`<h3 id="theory-9-6-dependency-auditing">9.6 Dependency auditing</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>npm audit
</code></pre></figure>
<p>Inspect outdated packages:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>npm outdated
</code></pre></figure>
<p>Avoid blindly running <code>npm audit fix --force</code> in production pipelines. It can introduce breaking dependency changes.</p>
`,headings:[{id:"theory-9-6-dependency-auditing",label:"9.6 Dependency auditing",depth:3}]},"m05/p9/s7":{markdown:`### 9.7 Global npm packages

\`\`\`bash
npm install -g typescript
\`\`\`

Global packages may be useful for command-line tools, but application dependencies should generally remain project-scoped.
`,html:`<h3 id="theory-9-7-global-npm-packages">9.7 Global npm packages</h3><figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>npm install -g typescript
</code></pre></figure>
<p>Global packages may be useful for command-line tools, but application dependencies should generally remain project-scoped.</p>
`,headings:[{id:"theory-9-7-global-npm-packages",label:"9.7 Global npm packages",depth:3}]},"m05/p10/s1":{markdown:`## 10. Ruby package management — \`gem\`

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
`,html:`<h3 id="theory-10-ruby-package-management-gem">10. Ruby package management — <code>gem</code></h3><p>RubyGems is Ruby&#39;s package distribution and installation system.</p>
<p>A Ruby package is called a <em>gem</em>.</p>
<h4 id="theory-10-1-basic-commands">10.1 Basic commands</h4><p>Check version:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>gem --version
</code></pre></figure>
<p>Search for a package:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>gem search rake
</code></pre></figure>
<p>Install:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>gem install rake
</code></pre></figure>
<p>List installed gems:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>gem list
</code></pre></figure>
<p>Inspect a gem:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>gem info rake
</code></pre></figure>
<p>Uninstall:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>gem uninstall rake
</code></pre></figure>
`,headings:[{id:"theory-10-ruby-package-management-gem",label:"10. Ruby package management — gem",depth:2},{id:"theory-10-1-basic-commands",label:"10.1 Basic commands",depth:3}]},"m05/p10/s2":{markdown:`### 10.2 Bundler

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
`,html:`<h3 id="theory-10-2-bundler">10.2 Bundler</h3><p>Ruby applications commonly use Bundler for dependency management.</p>
<p>A project may contain:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Gemfile
Gemfile.lock
</code></pre></figure>
<p>Example <code>Gemfile</code>:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>ruby</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>source &quot;https://rubygems.org&quot;

gem &quot;rake&quot;
</code></pre></figure>
<p>Install dependencies:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>bundle install
</code></pre></figure>
<p>Run a command within the resolved dependency environment:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>bundle exec rake
</code></pre></figure>
<p>For CI/CD, use a committed lockfile and a deployment workflow that prevents unexpected dependency resolution changes.</p>
`,headings:[{id:"theory-10-2-bundler",label:"10.2 Bundler",depth:3}]},"m05/p11/s1":{markdown:`## 11. Version pinning and reproducible deployments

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
`,html:`<h3 id="theory-11-version-pinning-and-reproducible-deployments">11. Version pinning and reproducible deployments</h3><p>Consider this scenario:</p>
<p>A deployment works on Monday but fails on Tuesday, even though application code has not changed.</p>
<p>One possible cause is an unpinned dependency resolving to a newer incompatible version.</p>
<h4 id="theory-11-1-version-selection-strategies">11.1 Version selection strategies</h4><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Strategy</th>
<th>Example</th>
<th>Trade-off</th>
</tr>
</thead>
<tbody><tr>
<td>Unpinned</td>
<td><code>requests</code></td>
<td>Easy updates, less predictable</td>
</tr>
<tr>
<td>Exact version</td>
<td><code>requests==2.32.3</code></td>
<td>Predictable direct version, manual updates</td>
</tr>
<tr>
<td>Version range</td>
<td><code>requests&gt;=2.32,&lt;3</code></td>
<td>More flexibility, possible resolution changes</td>
</tr>
<tr>
<td>Lockfile</td>
<td><code>package-lock.json</code></td>
<td>More reproducible resolved dependencies</td>
</tr>
<tr>
<td>Immutable artifact</td>
<td>Container image by digest</td>
<td>Strong deployment artifact consistency</td>
</tr>
</tbody></table>
</div>
<p>An exact top-level package version alone does not guarantee the entire transitive dependency graph is reproducible.</p>
`,headings:[{id:"theory-11-version-pinning-and-reproducible-deployments",label:"11. Version pinning and reproducible deployments",depth:2},{id:"theory-11-1-version-selection-strategies",label:"11.1 Version selection strategies",depth:3}]},"m05/p11/s2":{markdown:`### 11.2 Production deployment principle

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
`,html:`<h3 id="theory-11-2-production-deployment-principle">11.2 Production deployment principle</h3><p>A strong deployment process separates:</p>
<ol>
<li>Dependency resolution.</li>
<li>Build and testing.</li>
<li>Artifact creation.</li>
<li>Security scanning.</li>
<li>Deployment of the tested artifact.</li>
</ol>
<p>For example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Git commit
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
</code></pre></figure>
<p>Rebuilding from unconstrained dependencies directly on a production server makes deployment behavior harder to predict.</p>
`,headings:[{id:"theory-11-2-production-deployment-principle",label:"11.2 Production deployment principle",depth:3}]},"m05/p12/s1":{markdown:`## 12. Repository configuration and package trust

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
`,html:`<h3 id="theory-12-repository-configuration-and-package-trust">12. Repository configuration and package trust</h3><p>Package repositories are part of your software supply chain. A compromised or untrusted repository can distribute malicious software.</p>
<h4 id="theory-12-1-ubuntu-repository-configuration">12.1 Ubuntu repository configuration</h4><p>Inspect configured sources:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>grep -R &#39;^deb &#39; /etc/apt/sources.list /etc/apt/sources.list.d/ 2&gt;/dev/null
</code></pre></figure>
<p>Modern Deb822 repositories may not appear in this output. Also inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ls -l /etc/apt/sources.list.d/
</code></pre></figure>
<p>A Deb822 source definition might look like:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Types: deb
URIs: https://packages.example.org/ubuntu
Suites: noble
Components: main
Signed-By: /etc/apt/keyrings/example.gpg
</code></pre></figure>
<p>This is an illustrative configuration, not a real repository to add.</p>
<p><code>Signed-By</code> scopes which signing key is trusted for that repository.</p>
<p><strong>Best practice:</strong> Avoid importing third-party keys into a global trust store unnecessarily. Use approved repositories, repository-specific keyrings, and verified key fingerprints.</p>
`,headings:[{id:"theory-12-repository-configuration-and-package-trust",label:"12. Repository configuration and package trust",depth:2},{id:"theory-12-1-ubuntu-repository-configuration",label:"12.1 Ubuntu repository configuration",depth:3}]},"m05/p12/s2":{markdown:`### 12.2 RHEL-family repository configuration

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
`,html:`<h3 id="theory-12-2-rhel-family-repository-configuration">12.2 RHEL-family repository configuration</h3><p>Repository definitions commonly live in:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>/etc/yum.repos.d/
</code></pre></figure>
<p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>ini</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>[example-repo]
name=Example Repository
baseurl=https://packages.example.org/rpm/
enabled=1
gpgcheck=1
gpgkey=https://packages.example.org/keys/RPM-GPG-KEY-example
</code></pre></figure>
<p>This is an illustrative repository configuration.</p>
<p>For production, verify the signing key fingerprint through an independent trusted source before accepting it.</p>
`,headings:[{id:"theory-12-2-rhel-family-repository-configuration",label:"12.2 RHEL-family repository configuration",depth:3}]},"m05/p12/s3":{markdown:`### 12.3 Software supply-chain risks

Important threats include dependency confusion, malicious package releases, compromised maintainers, tampered artifacts, and vulnerable transitive dependencies.

Controls include signed repository metadata, approved registries, dependency review, vulnerability scanning, immutable artifacts, software bills of materials (SBOMs), and least-privilege build environments.
`,html:`<h3 id="theory-12-3-software-supply-chain-risks">12.3 Software supply-chain risks</h3><p>Important threats include dependency confusion, malicious package releases, compromised maintainers, tampered artifacts, and vulnerable transitive dependencies.</p>
<p>Controls include signed repository metadata, approved registries, dependency review, vulnerability scanning, immutable artifacts, software bills of materials (SBOMs), and least-privilege build environments.</p>
`,headings:[{id:"theory-12-3-software-supply-chain-risks",label:"12.3 Software supply-chain risks",depth:3}]},"m05/p13/s1":{markdown:`## 13. Production patch management

Package management is not just installation. One of its most important responsibilities is maintaining secure, supported software.

### 13.1 Recommended patching lifecycle

1. **Inventory:** Identify installed packages, versions, operating systems, and affected servers.
2. **Assess:** Determine security impact, compatibility risks, and whether a reboot is required.
3. **Test:** Apply patches in a development or staging environment.
4. **Back up:** Ensure application data and recovery mechanisms are available.
5. **Deploy:** Patch in controlled batches or replace instances using updated images.
6. **Verify:** Check service health, package versions, logs, and application functionality.
7. **Document:** Record changes, failures, and follow-up actions.
`,html:`<h3 id="theory-13-production-patch-management">13. Production patch management</h3><p>Package management is not just installation. One of its most important responsibilities is maintaining secure, supported software.</p>
<h4 id="theory-13-1-recommended-patching-lifecycle">13.1 Recommended patching lifecycle</h4><ol>
<li><strong>Inventory:</strong> Identify installed packages, versions, operating systems, and affected servers.</li>
<li><strong>Assess:</strong> Determine security impact, compatibility risks, and whether a reboot is required.</li>
<li><strong>Test:</strong> Apply patches in a development or staging environment.</li>
<li><strong>Back up:</strong> Ensure application data and recovery mechanisms are available.</li>
<li><strong>Deploy:</strong> Patch in controlled batches or replace instances using updated images.</li>
<li><strong>Verify:</strong> Check service health, package versions, logs, and application functionality.</li>
<li><strong>Document:</strong> Record changes, failures, and follow-up actions.</li>
</ol>
`,headings:[{id:"theory-13-production-patch-management",label:"13. Production patch management",depth:2},{id:"theory-13-1-recommended-patching-lifecycle",label:"13.1 Recommended patching lifecycle",depth:3}]},"m05/p13/s2":{markdown:`### 13.2 Why updating production blindly is risky

A package upgrade can change shared libraries, service behavior, configuration defaults, or application compatibility.

It may also require a service restart or system reboot.

On a single EC2 instance, an unexpected restart can cause downtime. In a multi-instance environment, a rolling replacement strategy can reduce availability risk.
`,html:`<h3 id="theory-13-2-why-updating-production-blindly-is-risky">13.2 Why updating production blindly is risky</h3><p>A package upgrade can change shared libraries, service behavior, configuration defaults, or application compatibility.</p>
<p>It may also require a service restart or system reboot.</p>
<p>On a single EC2 instance, an unexpected restart can cause downtime. In a multi-instance environment, a rolling replacement strategy can reduce availability risk.</p>
`,headings:[{id:"theory-13-2-why-updating-production-blindly-is-risky",label:"13.2 Why updating production blindly is risky",depth:3}]},"m05/p13/s3":{markdown:`### 13.3 Immutable infrastructure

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
`,html:`<h3 id="theory-13-3-immutable-infrastructure">13.3 Immutable infrastructure</h3><p>An alternative to repeatedly patching long-lived servers is to build new machine images with updated packages.</p>
<p>For example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Updated base AMI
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
</code></pre></figure>
<p>This approach improves consistency and rollback options, although it requires additional automation and infrastructure design.</p>
`,headings:[{id:"theory-13-3-immutable-infrastructure",label:"13.3 Immutable infrastructure",depth:3}]},"m05/p14/s1":{markdown:`## 14. Troubleshooting package management failures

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
`,html:`<h3 id="theory-14-troubleshooting-package-management-failures">14. Troubleshooting package management failures</h3><h4 id="theory-scenario-1-apt-command-not-found">Scenario 1 — <code>apt: command not found</code></h4><p>You run:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo apt install docker
</code></pre></figure>
<p>The shell returns:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo: apt: command not found
</code></pre></figure>
<p><strong>Likely cause:</strong> The server is not a Debian-based distribution.</p>
<p>Diagnose:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>cat /etc/os-release
command -v apt
command -v dnf
command -v yum
</code></pre></figure>
<p>On Amazon Linux 2023, use:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo dnf install docker
</code></pre></figure>
<p>Verify the package and service before enabling or starting it.</p>
`,headings:[{id:"theory-14-troubleshooting-package-management-failures",label:"14. Troubleshooting package management failures",depth:2},{id:"theory-scenario-1-apt-command-not-found",label:"Scenario 1 — apt: command not found",depth:3}]},"m05/p14/s2":{markdown:`### Scenario 2 — Package not found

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
`,html:`<h3 id="theory-scenario-2-package-not-found">Scenario 2 — Package not found</h3><p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Unable to locate package nginx
</code></pre></figure>
<p>Possible causes include outdated repository metadata, incorrect package name, disabled repositories, or an unsupported OS release.</p>
<p>On Ubuntu:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo apt update
apt search nginx
apt-cache policy nginx
</code></pre></figure>
<p>On Amazon Linux:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>dnf search nginx
dnf repolist
</code></pre></figure>
<p>Do not immediately add an untrusted third-party repository.</p>
`,headings:[{id:"theory-scenario-2-package-not-found",label:"Scenario 2 — Package not found",depth:3}]},"m05/p14/s3":{markdown:`### Scenario 3 — Broken dependencies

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
`,html:`<h3 id="theory-scenario-3-broken-dependencies">Scenario 3 — Broken dependencies</h3><p>Example:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>Unmet dependencies
</code></pre></figure>
<p>On Ubuntu:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo dpkg --audit
sudo apt --fix-broken install
</code></pre></figure>
<p>On RHEL-family systems:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo dnf check
sudo dnf history
</code></pre></figure>
<p>Review the planned repair transaction before applying it.</p>
`,headings:[{id:"theory-scenario-3-broken-dependencies",label:"Scenario 3 — Broken dependencies",depth:3}]},"m05/p14/s4":{markdown:`### Scenario 4 — Package manager is locked

APT may report that another process holds the package-management lock.

Inspect:

\`\`\`bash
ps -ef | grep -E '[a]pt|[d]pkg'
\`\`\`

Also check whether unattended package updates are running.

Do not blindly delete package-manager lock files or terminate active package operations. Doing so can leave the package database inconsistent.
`,html:`<h3 id="theory-scenario-4-package-manager-is-locked">Scenario 4 — Package manager is locked</h3><p>APT may report that another process holds the package-management lock.</p>
<p>Inspect:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ps -ef | grep -E &#39;[a]pt|[d]pkg&#39;
</code></pre></figure>
<p>Also check whether unattended package updates are running.</p>
<p>Do not blindly delete package-manager lock files or terminate active package operations. Doing so can leave the package database inconsistent.</p>
`,headings:[{id:"theory-scenario-4-package-manager-is-locked",label:"Scenario 4 — Package manager is locked",depth:3}]},"m05/p14/s5":{markdown:`### Scenario 5 — Repository signature verification fails

Possible causes include an expired signing key, changed repository configuration, incorrect system time, or compromised/misconfigured package sources.

Verify repository URLs, key fingerprints, and system time.

**Never disable signature verification merely to make an installation succeed.**
`,html:`<h3 id="theory-scenario-5-repository-signature-verification-fails">Scenario 5 — Repository signature verification fails</h3><p>Possible causes include an expired signing key, changed repository configuration, incorrect system time, or compromised/misconfigured package sources.</p>
<p>Verify repository URLs, key fingerprints, and system time.</p>
<p><strong>Never disable signature verification merely to make an installation succeed.</strong></p>
`,headings:[{id:"theory-scenario-5-repository-signature-verification-fails",label:"Scenario 5 — Repository signature verification fails",depth:3}]},"m05/p14/s6":{markdown:`### Scenario 6 — Python package installation fails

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
`,html:`<h3 id="theory-scenario-6-python-package-installation-fails">Scenario 6 — Python package installation fails</h3><p>Common errors include:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>externally-managed-environment
</code></pre></figure>
<p>or:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>text</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>ModuleNotFoundError
</code></pre></figure>
<p>Check:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>which python3
python3 -m pip --version
python3 -m pip list
</code></pre></figure>
<p>Then create and use a virtual environment if appropriate.</p>
`,headings:[{id:"theory-scenario-6-python-package-installation-fails",label:"Scenario 6 — Python package installation fails",depth:3}]},"m05/p14/s7":{markdown:`### Scenario 7 — Application fails after a package upgrade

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
`,html:`<h3 id="theory-scenario-7-application-fails-after-a-package-upgrade">Scenario 7 — Application fails after a package upgrade</h3><p>Investigate:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>systemctl status myapp
journalctl -u myapp -n 100 --no-pager
</code></pre></figure>
<p>On Ubuntu:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo tail -n 100 /var/log/apt/history.log
</code></pre></figure>
<p>On Amazon Linux:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>bash</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>sudo dnf history
</code></pre></figure>
<p>Determine which package changed, whether the application is compatible, and whether a controlled rollback or replacement deployment is needed.</p>
`,headings:[{id:"theory-scenario-7-application-fails-after-a-package-upgrade",label:"Scenario 7 — Application fails after a package upgrade",depth:3}]},"m05/p15/s1":{markdown:`## 15. Automating package management with Ansible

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
`,html:`<h3 id="theory-15-automating-package-management-with-ansible">15. Automating package management with Ansible</h3><p>In production, package installation should be repeatable and auditable.</p>
<p>Example playbook:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>yaml</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>---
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
</code></pre></figure>
<p>The <code>package</code> module selects an appropriate package-manager backend for supported target systems.</p>
<p>For Ubuntu-specific operations:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>yaml</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>- name: Refresh APT cache
  ansible.builtin.apt:
    update_cache: true
    cache_valid_time: 3600
</code></pre></figure>
<p>For DNF-based systems:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>yaml</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>- name: Ensure Git is installed
  ansible.builtin.dnf:
    name: git
    state: present
</code></pre></figure>
<p>A production playbook should also handle package versions, repository trust, reboot requirements, deployment windows, and service health verification.</p>
`,headings:[{id:"theory-15-automating-package-management-with-ansible",label:"15. Automating package management with Ansible",depth:2}]},"m05/p16/s1":{markdown:`## 16. Package management in Docker builds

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
`,html:`<h3 id="theory-16-package-management-in-docker-builds">16. Package management in Docker builds</h3><p>A Dockerfile commonly installs OS packages and application dependencies.</p>
<p>Example for a Python application:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>dockerfile</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>FROM python:3.13-slim

WORKDIR /app

COPY requirements.txt .

RUN python -m pip install \\
    --no-cache-dir \\
    -r requirements.txt

COPY . .

CMD [&quot;python&quot;, &quot;app.py&quot;]
</code></pre></figure>
<p>For stronger production reproducibility, pin the base image by digest, use a reviewed dependency lock or hash strategy, and avoid running the application as root.</p>
<p>If OS packages are needed in a Debian-based image:</p>
<figure class="theory-code"><div class="theory-code__bar"><span>dockerfile</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>RUN apt-get update \\
    &amp;&amp; apt-get install -y --no-install-recommends \\
       curl \\
       ca-certificates \\
    &amp;&amp; rm -rf /var/lib/apt/lists/*
</code></pre></figure>
<p>Why combine <code>apt-get update</code> and installation in the same <code>RUN</code> instruction?</p>
<p>It reduces the risk of using stale repository metadata from a cached Docker build layer.</p>
<p>Why remove <code>/var/lib/apt/lists/*</code>?</p>
<p>It reduces image size by removing downloaded package index files after installation.</p>
<p>In automated scripts and Dockerfiles, <code>apt-get</code> is generally preferred over the interactive-oriented <code>apt</code> command.</p>
`,headings:[{id:"theory-16-package-management-in-docker-builds",label:"16. Package management in Docker builds",depth:2}]},"m05/p17/s1":{markdown:`## 17. Hands-on practical labs

Use a disposable Ubuntu or Amazon Linux VM. Do not run upgrade, removal, or repository modification exercises on an important production server.

**Package management lab tracker**

Seven practical labs, with 39 tasks in total.

### Lab 1 · Identify package management tools

- Inspect /etc/os-release

- Identify the available package manager

- Check its version

- Inspect configured repositories

- Identify installed packages
`,html:`<h3 id="theory-17-hands-on-practical-labs">17. Hands-on practical labs</h3><p>Use a disposable Ubuntu or Amazon Linux VM. Do not run upgrade, removal, or repository modification exercises on an important production server.</p>
<p><strong>Package management lab tracker</strong></p>
<p>Seven practical labs, with 39 tasks in total.</p>
<h4 id="theory-lab-1-identify-package-management-tools">Lab 1 · Identify package management tools</h4><ul>
<li><p>Inspect /etc/os-release</p>
</li>
<li><p>Identify the available package manager</p>
</li>
<li><p>Check its version</p>
</li>
<li><p>Inspect configured repositories</p>
</li>
<li><p>Identify installed packages</p>
</li>
</ul>
`,headings:[{id:"theory-17-hands-on-practical-labs",label:"17. Hands-on practical labs",depth:2},{id:"theory-lab-1-identify-package-management-tools",label:"Lab 1 · Identify package management tools",depth:3}]},"m05/p17/s2":{markdown:`### Lab 2 · Ubuntu APT and dpkg

- Refresh APT metadata

- Search for and inspect a package

- Install a harmless test utility

- Find the files owned by its package

- Inspect APT transaction logs

- Remove the test package
`,html:`<h3 id="theory-lab-2-ubuntu-apt-and-dpkg">Lab 2 · Ubuntu APT and dpkg</h3><ul>
<li><p>Refresh APT metadata</p>
</li>
<li><p>Search for and inspect a package</p>
</li>
<li><p>Install a harmless test utility</p>
</li>
<li><p>Find the files owned by its package</p>
</li>
<li><p>Inspect APT transaction logs</p>
</li>
<li><p>Remove the test package</p>
</li>
</ul>
`,headings:[{id:"theory-lab-2-ubuntu-apt-and-dpkg",label:"Lab 2 · Ubuntu APT and dpkg",depth:3}]},"m05/p17/s3":{markdown:`### Lab 3 · Amazon Linux DNF and RPM

- Inspect enabled DNF repositories

- Search for a test package

- Install and query the package

- List installed package files

- Inspect DNF transaction history

- Remove the test package
`,html:`<h3 id="theory-lab-3-amazon-linux-dnf-and-rpm">Lab 3 · Amazon Linux DNF and RPM</h3><ul>
<li><p>Inspect enabled DNF repositories</p>
</li>
<li><p>Search for a test package</p>
</li>
<li><p>Install and query the package</p>
</li>
<li><p>List installed package files</p>
</li>
<li><p>Inspect DNF transaction history</p>
</li>
<li><p>Remove the test package</p>
</li>
</ul>
`,headings:[{id:"theory-lab-3-amazon-linux-dnf-and-rpm",label:"Lab 3 · Amazon Linux DNF and RPM",depth:3}]},"m05/p17/s4":{markdown:`### Lab 4 · Python pip

- Create a Python virtual environment

- Install a package inside the environment

- Inspect installed package versions

- Generate a requirements file

- Recreate the environment from requirements

- Run pip check
`,html:`<h3 id="theory-lab-4-python-pip">Lab 4 · Python pip</h3><ul>
<li><p>Create a Python virtual environment</p>
</li>
<li><p>Install a package inside the environment</p>
</li>
<li><p>Inspect installed package versions</p>
</li>
<li><p>Generate a requirements file</p>
</li>
<li><p>Recreate the environment from requirements</p>
</li>
<li><p>Run pip check</p>
</li>
</ul>
`,headings:[{id:"theory-lab-4-python-pip",label:"Lab 4 · Python pip",depth:3}]},"m05/p17/s5":{markdown:`### Lab 5 · Node.js npm

- Initialize a Node.js project

- Install a runtime dependency

- Inspect package.json and package-lock.json

- Remove node_modules

- Reinstall dependencies using npm ci

- Run npm audit and inspect results
`,html:`<h3 id="theory-lab-5-node-js-npm">Lab 5 · Node.js npm</h3><ul>
<li><p>Initialize a Node.js project</p>
</li>
<li><p>Install a runtime dependency</p>
</li>
<li><p>Inspect package.json and package-lock.json</p>
</li>
<li><p>Remove node_modules</p>
</li>
<li><p>Reinstall dependencies using npm ci</p>
</li>
<li><p>Run npm audit and inspect results</p>
</li>
</ul>
`,headings:[{id:"theory-lab-5-node-js-npm",label:"Lab 5 · Node.js npm",depth:3}]},"m05/p17/s6":{markdown:`### Lab 6 · Security and version management

- Inspect repository trust configuration

- Compare installed and candidate package versions

- Identify available security updates

- Test a package hold or version constraint

- Document upgrade and rollback procedures
`,html:`<h3 id="theory-lab-6-security-and-version-management">Lab 6 · Security and version management</h3><ul>
<li><p>Inspect repository trust configuration</p>
</li>
<li><p>Compare installed and candidate package versions</p>
</li>
<li><p>Identify available security updates</p>
</li>
<li><p>Test a package hold or version constraint</p>
</li>
<li><p>Document upgrade and rollback procedures</p>
</li>
</ul>
`,headings:[{id:"theory-lab-6-security-and-version-management",label:"Lab 6 · Security and version management",depth:3}]},"m05/p17/s7":{markdown:`### Lab 7 · Automation and troubleshooting

- Write an Ansible package installation playbook

- Execute it against a test VM

- Verify idempotent behavior

- Diagnose a deliberately missing package

- Create a package management runbook

 
`,html:`<h3 id="theory-lab-7-automation-and-troubleshooting">Lab 7 · Automation and troubleshooting</h3><ul>
<li><p>Write an Ansible package installation playbook</p>
</li>
<li><p>Execute it against a test VM</p>
</li>
<li><p>Verify idempotent behavior</p>
</li>
<li><p>Diagnose a deliberately missing package</p>
</li>
<li><p>Create a package management runbook</p>
</li>
</ul>
`,headings:[{id:"theory-lab-7-automation-and-troubleshooting",label:"Lab 7 · Automation and troubleshooting",depth:3}]},"m05/p18/s1":{markdown:`## 18. Package management interview questions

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
`,html:`<h3 id="theory-18-package-management-interview-questions">18. Package management interview questions</h3><p>Try answering each question before checking the relevant section.</p>
<ul>
<li><p>What is the difference between apt and dpkg?</p>
</li>
<li><p>What is the difference between dnf and rpm?</p>
</li>
<li><p>Does apt update upgrade installed software?</p>
</li>
<li><p>What is a dependency conflict?</p>
</li>
<li><p>Why should production dependencies be pinned?</p>
</li>
<li><p>What is the purpose of package-lock.json?</p>
</li>
<li><p>Why use npm ci in CI/CD?</p>
</li>
<li><p>Why use a Python virtual environment?</p>
</li>
<li><p>What is a GPG signature used for in package management?</p>
</li>
<li><p>What is the risk of using untrusted repositories?</p>
</li>
<li><p>What is immutable infrastructure?</p>
</li>
<li><p>Why is rollback after a package upgrade difficult?</p>
</li>
<li><p>How do you find which package installed a binary?</p>
</li>
<li><p>How do you investigate a service failure after patching?</p>
</li>
</ul>
`,headings:[{id:"theory-18-package-management-interview-questions",label:"18. Package management interview questions",depth:2}]},"m05/p19/s1":{markdown:"## 19. Essential command reference\n\n| Tool       | Essential commands                                                                    |\n| ---------- | ------------------------------------------------------------------------------------- |\n| APT        | `apt update`, `install`, `upgrade`, `remove`, `purge`, `autoremove`, `search`, `show` |\n| APT policy | `apt-cache policy`, `apt-mark hold`, `apt-mark unhold`                                |\n| dpkg       | `dpkg -i`, `-l`, `-s`, `-L`, `-S`, `--audit`                                          |\n| DNF        | `dnf install`, `upgrade`, `remove`, `search`, `info`, `repolist`, `history`           |\n| YUM        | `yum install`, `update`, `remove`, `search`                                           |\n| RPM        | `rpm -qa`, `-qi`, `-ql`, `-qf`, `-V`, `-K`                                            |\n| pip        | `python -m pip install`, `list`, `show`, `freeze`, `check`                            |\n| npm        | `npm install`, `ci`, `audit`, `outdated`, `run`                                       |\n| RubyGems   | `gem install`, `list`, `info`, `uninstall`                                            |\n| Bundler    | `bundle install`, `bundle exec`                                                       |\n",html:`<h3 id="theory-19-essential-command-reference">19. Essential command reference</h3><div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Tool</th>
<th>Essential commands</th>
</tr>
</thead>
<tbody><tr>
<td>APT</td>
<td><code>apt update</code>, <code>install</code>, <code>upgrade</code>, <code>remove</code>, <code>purge</code>, <code>autoremove</code>, <code>search</code>, <code>show</code></td>
</tr>
<tr>
<td>APT policy</td>
<td><code>apt-cache policy</code>, <code>apt-mark hold</code>, <code>apt-mark unhold</code></td>
</tr>
<tr>
<td>dpkg</td>
<td><code>dpkg -i</code>, <code>-l</code>, <code>-s</code>, <code>-L</code>, <code>-S</code>, <code>--audit</code></td>
</tr>
<tr>
<td>DNF</td>
<td><code>dnf install</code>, <code>upgrade</code>, <code>remove</code>, <code>search</code>, <code>info</code>, <code>repolist</code>, <code>history</code></td>
</tr>
<tr>
<td>YUM</td>
<td><code>yum install</code>, <code>update</code>, <code>remove</code>, <code>search</code></td>
</tr>
<tr>
<td>RPM</td>
<td><code>rpm -qa</code>, <code>-qi</code>, <code>-ql</code>, <code>-qf</code>, <code>-V</code>, <code>-K</code></td>
</tr>
<tr>
<td>pip</td>
<td><code>python -m pip install</code>, <code>list</code>, <code>show</code>, <code>freeze</code>, <code>check</code></td>
</tr>
<tr>
<td>npm</td>
<td><code>npm install</code>, <code>ci</code>, <code>audit</code>, <code>outdated</code>, <code>run</code></td>
</tr>
<tr>
<td>RubyGems</td>
<td><code>gem install</code>, <code>list</code>, <code>info</code>, <code>uninstall</code></td>
</tr>
<tr>
<td>Bundler</td>
<td><code>bundle install</code>, <code>bundle exec</code></td>
</tr>
</tbody></table>
</div>
`,headings:[{id:"theory-19-essential-command-reference",label:"19. Essential command reference",depth:2}]},"m05/p20/s1":{markdown:`## 20. Final capstone — Production package management pipeline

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
`,html:`<h3 id="theory-20-final-capstone-production-package-management-pipeline">20. Final capstone — Production package management pipeline</h3><p>Build a small Python or Node.js application and deploy it using the following architecture.</p>
<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table"><table>
<thead>
<tr>
<th>Pipeline stage</th>
<th>Purpose</th>
</tr>
</thead>
<tbody><tr>
<td>GitHub repository</td>
<td>Application code and dependency lockfile</td>
</tr>
<tr>
<td>GitHub Actions</td>
<td>Install dependencies, run tests and perform security checks</td>
</tr>
<tr>
<td>Docker build</td>
<td>Build from an approved, version-controlled base image</td>
</tr>
<tr>
<td>Amazon ECR</td>
<td>Store versioned container images</td>
</tr>
<tr>
<td>AWS EC2</td>
<td>Run the tested application artifact</td>
</tr>
<tr>
<td>Monitoring and patching</td>
<td>Track vulnerabilities, service health and image replacement</td>
</tr>
</tbody></table>
</div>
<p>Your project should demonstrate dependency reproducibility, controlled package installation, automated tests, artifact versioning, security checks, and a documented rollback procedure.</p>
<h4 id="theory-production-readiness-checklist">Production readiness checklist</h4><p>By the end of this module, you should be able to install and manage packages on Ubuntu and Amazon Linux, explain how APT/DNF differ from dpkg/RPM, use Python and Node.js dependency isolation, configure trusted repositories, troubleshoot broken package operations, and design a safe patching process.</p>
<p><strong>Key engineering principle:</strong> Installing software is easy. Ensuring that the same software version can be installed securely, reproducibly, and safely across hundreds of servers is the real DevOps challenge.</p>
<p><strong>Next module: Linux Disk &amp; Storage Management</strong> — partitions (<code>fdisk</code>, <code>parted</code>), filesystems (<code>ext4</code>, <code>xfs</code>), mounting, <code>/etc/fstab</code>, LVM, RAID, disk usage, inode exhaustion, AWS EBS volumes, and production storage troubleshooting.</p>
`,headings:[{id:"theory-20-final-capstone-production-package-management-pipeline",label:"20. Final capstone — Production package management pipeline",depth:2},{id:"theory-production-readiness-checklist",label:"Production readiness checklist",depth:3}]}},n=[{id:"l_5_guide",routes:["m05/overview/s1","m05/p1/s1","m05/p1/s2","m05/p1/s3","m05/p1/s4","m05/p1/s5","m05/p2/s1","m05/p2/s2","m05/p2/s3","m05/p3/s1","m05/p3/s2","m05/p3/s3","m05/p3/s4","m05/p3/s5","m05/p3/s6","m05/p3/s7","m05/p3/s8","m05/p3/s9","m05/p4/s1","m05/p4/s2","m05/p4/s3","m05/p4/s4","m05/p4/s5","m05/p4/s6","m05/p5/s1","m05/p5/s2","m05/p5/s3","m05/p5/s4","m05/p5/s5","m05/p5/s6","m05/p5/s7","m05/p5/s8","m05/p6/s1","m05/p6/s2","m05/p6/s3","m05/p6/s4","m05/p6/s5","m05/p7/s1","m05/p8/s1","m05/p8/s2","m05/p8/s3","m05/p8/s4","m05/p8/s5","m05/p8/s6","m05/p8/s7","m05/p9/s1","m05/p9/s2","m05/p9/s3","m05/p9/s4","m05/p9/s5","m05/p9/s6","m05/p9/s7","m05/p10/s1","m05/p10/s2","m05/p11/s1","m05/p11/s2","m05/p12/s1","m05/p12/s2","m05/p12/s3","m05/p13/s1","m05/p13/s2","m05/p13/s3","m05/p14/s1","m05/p14/s2","m05/p14/s3","m05/p14/s4","m05/p14/s5","m05/p14/s6","m05/p14/s7","m05/p15/s1","m05/p16/s1","m05/p17/s1","m05/p17/s2","m05/p17/s3","m05/p17/s4","m05/p17/s5","m05/p17/s6","m05/p17/s7","m05/p18/s1","m05/p19/s1","m05/p20/s1"],characters:37824}],a={pages:e,sources:n};export{a as default,e as pages,n as sources};

import { SubtopicData, ComponentDetail } from './types';

export const subtopic2Components: Record<string, ComponentDetail> = {
  unix_core: {
    id: 'unix_core',
    name: 'UNIX (Bell Labs / AT&T)',
    layer: 'system',
    whatItDoes: 'The foundational multitasking, multiuser operating system created by Ken Thompson and Dennis Ritchie in 1969.',
    whyNeeded: 'Introduced the core Unix philosophy: "Everything is a file", modular text-stream pipelines, and the portable C programming language.',
    realWorldExample: 'Modern macOS, BSD, and Linux all trace architectural lineage or POSIX APIs back to Unix.',
    keySpecs: ['First written in assembly, rewritten in C (1973)', 'Single hierarchical filesystem tree', 'Pipes and file descriptors'],
    diagnosticCommand: 'man 7 standards'
  },
  gnu_tools: {
    id: 'gnu_tools',
    name: 'GNU Project (Free Software Foundation)',
    layer: 'system',
    whatItDoes: 'Provides essential user-space utilities (bash, coreutils like ls, cp, grep, compiler GCC, glibc).',
    whyNeeded: 'Richard Stallman founded GNU in 1983 to build a 100% free Unix-like OS, but lacked a functional production kernel in 1991.',
    realWorldExample: 'When you type `ls -la` or compile code with `gcc`, you are running GNU software.',
    keySpecs: ['GPL License (Copyleft)', 'GNU Coreutils, Bash, GCC, Glibc', 'Combined with Linux to create GNU/Linux'],
    diagnosticCommand: 'ls --version | head -n 1'
  },
  linux_kernel: {
    id: 'linux_kernel',
    name: 'Linux Kernel (Linus Torvalds)',
    layer: 'kernel',
    whatItDoes: 'The monolithic core kernel that manages hardware resources, CPU scheduling, memory, and devices.',
    whyNeeded: 'Linus Torvalds wrote it in 1991 to run on 386 PCs, filling the missing kernel piece needed by the GNU project.',
    realWorldExample: 'Version 6.x running on billions of smartphones, cloud nodes, and AWS EC2 instances today.',
    keySpecs: ['GPLv2 licensed', 'Over 35 million lines of C/Rust', 'Monolithic architecture with dynamic loadable modules'],
    diagnosticCommand: 'uname -r'
  },
  distro_packaging: {
    id: 'distro_packaging',
    name: 'Package Management System',
    layer: 'distro',
    whatItDoes: 'Automates installing, updating, configuring, and removing software packages and resolving dependencies.',
    whyNeeded: 'Prevents "dependency hell" by cryptographically verifying signatures and managing binary versions.',
    realWorldExample: 'APT on Debian/Ubuntu, DNF on Red Hat/Fedora, Pacman on Arch, APK on Alpine.',
    keySpecs: ['Centralized secure repositories', 'Automated dependency graph resolution', 'Pre-compiled binaries & systemd unit integration'],
    diagnosticCommand: 'which apt dnf pacman apk 2>/dev/null'
  }
};

export const subtopic2Data: SubtopicData = {
  id: 'subtopic-2',
  number: 2,
  title: 'Linux History and Distributions',
  tagline: 'From 1969 Bell Labs to modern Cloud Native: understand Unix heritage, GNU, the kernel, and the distribution ecosystem.',
  learningObjectives: [
    'Trace the historical lineage from UNIX (1969) and GNU (1983) to Linus Torvalds’ Linux kernel (1991).',
    'Distinguish between the Linux kernel and the complete GNU/Linux operating system.',
    'Understand distribution architecture: kernel, GNU tools, system libraries, package managers, and desktops.',
    'Analyze major distribution families: Debian (Ubuntu), Red Hat (RHEL, Fedora, Rocky), Arch, and lightweight Alpine.',
    'Select appropriate distributions based on stability, release cadence, package managers, and cloud workloads.'
  ],
  scenes: [
    {
      id: 's2-scene-1',
      sceneNumber: 1,
      title: 'Historical Timeline: 1969 to Today',
      subtitle: 'Follow the 8 defining milestones that created modern enterprise Linux.',
      steps: [
        {
          stepNumber: 1,
          title: '1969 — Unix Begins at Bell Labs',
          badge: 'Milestone 1 of 8',
          shortDesc: 'Ken Thompson, Dennis Ritchie, and team develop UNIX on a PDP-7 computer.',
          explanation: 'Unix introduced revolutionary principles: simplicity, treating hardware and pipes as byte streams ("Everything is a file"), hierarchical directory structures, and small programs doing one thing well. In 1973, it was rewritten in the newly invented C language, making it portable across different computer hardware for the first time.',
          realWorldExample: 'The concept of file descriptors (0=stdin, 1=stdout, 2=stderr) invented for Unix is still used in every Linux and cloud application today.',
          technicalDetails: [
            'Bell Labs (AT&T) researchers created Unix after leaving the Multics project.',
            'Rewriting in C made Unix the first major operating system not locked to a single processor architecture.',
            'AT&T initially licensed source code to universities, creating academic branches like BSD (Berkeley Software Distribution).'
          ],
          commands: [
            { cmd: 'man 7 hier', explanation: 'View the classic Unix filesystem hierarchy manual page.', output: 'HIER(7)                Linux Programmer\'s Manual               HIER(7)\nDESCRIPTION\n       A typical Linux system has, among others, the following directories:\n       /       This is the root directory...' }
          ],
          activeComponentIds: ['unix_core'],
          activeConnectionIds: []
        },
        {
          stepNumber: 2,
          title: '1970s — Unix Expands & Standards Emerge',
          badge: 'Milestone 2 of 8',
          shortDesc: 'Commercial Unix variants proliferate, leading to fragmentation and the POSIX standard.',
          explanation: 'Throughout the late 1970s and 1980s, commercial Unix versions emerged (AIX from IBM, HP-UX from HP, Solaris from Sun Microsystems). To prevent code incompatibility, the IEEE established POSIX (Portable Operating System Interface) standards defining standard system call APIs and shell behavior.',
          realWorldExample: 'Because Linux adheres to POSIX standards, C programs written 30 years ago can still compile and execute cleanly on modern Linux servers.',
          technicalDetails: [
            'POSIX.1 specifies core C library functions, system calls, and signals.',
            'POSIX.2 standardizes shell commands (awk, sed, sh, grep).',
            'Commercial Unix licenses grew restrictive and expensive, closing source code to students and hobbyists.'
          ],
          commands: [
            { cmd: 'getconf -a | grep -i posix | head -n 5', explanation: 'Verify POSIX system configuration parameters supported by your kernel.', output: '_POSIX_VERSION: 200809\n_POSIX_ASYNCHRONOUS_IO: 200809\n_POSIX_BARRIERS: 200809' }
          ],
          activeComponentIds: ['unix_core'],
          activeConnectionIds: []
        },
        {
          stepNumber: 3,
          title: '1983 — Richard Stallman Launches GNU',
          badge: 'Milestone 3 of 8',
          shortDesc: 'The Free Software Foundation begins writing a 100% free Unix-compatible software suite.',
          explanation: 'Frustrated by proprietary software restrictions, Richard Stallman announced the GNU Project ("GNU’s Not Unix"). Over the decade, GNU volunteers built the world’s finest compiler (GCC), text editor (Emacs), shell (Bash), C library (glibc), and core utilities (ls, tar, rm). However, their planned microkernel (GNU Hurd) struggled with design complexity and was not production-ready.',
          realWorldExample: 'Every time you write a Bash script or compile a program with `gcc`, you are utilizing software crafted by the GNU Project.',
          technicalDetails: [
            'Created the GNU General Public License (GPL) ensuring software remains free to inspect, modify, and redistribute.',
            'GNU tools were widely adopted across commercial Unix because they were superior in quality and performance.',
            'By 1990, the GNU system had almost every piece of an OS ready—except a stable kernel.'
          ],
          commands: [
            { cmd: 'bash --version | head -n 1', explanation: 'Check GNU Bash version and Free Software Foundation copyright.', output: 'GNU bash, version 5.2.21(1)-release (x86_64-pc-linux-gnu)' }
          ],
          activeComponentIds: ['unix_core', 'gnu_tools'],
          activeConnectionIds: ['unix-gnu']
        },
        {
          stepNumber: 4,
          title: '1991 — Linus Torvalds Releases Linux v0.01',
          badge: 'Milestone 4 of 8',
          shortDesc: 'A 21-year-old Finnish student posts a free hobby kernel to the comp.os.minix newsgroup.',
          explanation: 'On August 25, 1991, Linus Torvalds announced: "I\'m doing a (free) operating system (just a hobby, won\'t be big and professional like gnu) for 386(486) AT clones." Linus licensed his kernel under the GNU GPL. When developers combined Linus\'s kernel with the existing GNU userland tools, the complete, fully functional, free GNU/Linux operating system was born.',
          realWorldExample: 'Linux was the missing puzzle piece: GNU had the tools without a kernel; Linus had a kernel without tools. Together they changed computing history.',
          technicalDetails: [
            'Linux 0.01 was approximately 10,000 lines of C code targeting the Intel 80386 processor.',
            'Adopted the GNU GPLv2 license, ensuring anyone can modify the source as long as derivative kernels remain open source.',
            'Employed a monolithic design where drivers, scheduler, and virtual memory operate in high-performance kernel space.'
          ],
          commands: [
            { cmd: 'cat /proc/version', explanation: 'Inspect the running kernel version and compile toolchain info.', output: 'Linux version 6.8.0-45-generic (buildd@lcy02-amd64-073) (x86_64-linux-gnu-gcc-13) #45-Ubuntu SMP PREEMPT_DYNAMIC' }
          ],
          activeComponentIds: ['unix_core', 'gnu_tools', 'linux_kernel'],
          activeConnectionIds: ['gnu-kernel']
        },
        {
          stepNumber: 5,
          title: '1990s — GNU/Linux Distributions Emerge',
          badge: 'Milestone 5 of 8',
          shortDesc: 'Early pioneers bundle the kernel, tools, compilers, and installers into complete "distros".',
          explanation: 'In the early 1990s, installing Linux meant downloading source code on floppy disks and compiling it manually. In 1993, Patrick Volkerding created Slackware, and Ian Murdock created Debian. In 1994, Red Hat was founded. These projects created package managers and installers, transforming Linux into accessible distributions for businesses and universities.',
          realWorldExample: 'Debian’s package management model (`.deb` and `apt`) developed in 1998 remains the underlying foundation of Ubuntu, Linux Mint, and Raspberry Pi OS.',
          technicalDetails: [
            'Slackware (1993): The oldest surviving Linux distribution.',
            'Debian (1993): Non-profit community distribution focusing on software freedom and rock-solid stability.',
            'Red Hat Linux (1994): Pioneer of enterprise Linux commercial support and the RPM package format.'
          ],
          commands: [
            { cmd: 'cat /etc/os-release', explanation: 'Query distribution identity metadata on any modern Linux installation.', output: 'NAME="Ubuntu"\nVERSION="24.04 LTS (Noble Numbat)"\nID=ubuntu\nID_LIKE=debian' }
          ],
          activeComponentIds: ['gnu_tools', 'linux_kernel', 'distro_packaging'],
          activeConnectionIds: ['gnu-kernel', 'distro-pack']
        },
        {
          stepNumber: 6,
          title: '2000s — Linux Conquers Enterprise & the Web',
          badge: 'Milestone 6 of 8',
          shortDesc: 'The dot-com boom and enterprise adoption make Linux the king of servers and the LAMP stack.',
          explanation: 'IBM invested $1 billion in Linux in 2000. Red Hat launched Red Hat Enterprise Linux (RHEL). The web ran on the "LAMP" stack (Linux, Apache, MySQL, PHP/Python/Perl). Tech giants like Google built their entire search infrastructure on commodity x86 servers running customized Linux kernels.',
          realWorldExample: 'Enterprises abandoned multimillion-dollar proprietary Unix mainframes (Sun Solaris, HP-UX) in favor of affordable, reliable Dell/HP servers running RHEL.',
          technicalDetails: [
            'Linux 2.6 kernel introduced high-scalability improvements: epoll socket handling, O(1) and CFS schedulers, and 64-bit AMD64 support.',
            'Canonical launched Ubuntu in 2004, bringing predictable 6-month release cycles and user-friendly desktop/server editions.',
            'Linux proved more resilient, cost-effective, and secure than proprietary alternatives.'
          ],
          commands: [
            { cmd: 'uptime', explanation: 'Check server uptime; Linux enterprise systems frequently run for years without rebooting.', output: ' 10:45:12 up 412 days,  3:18,  2 users,  load average: 0.12, 0.08, 0.05' }
          ],
          activeComponentIds: ['gnu_tools', 'linux_kernel', 'distro_packaging'],
          activeConnectionIds: ['gnu-kernel', 'distro-pack']
        },
        {
          stepNumber: 7,
          title: '2010s — The Cloud & Container Revolution',
          badge: 'Milestone 7 of 8',
          shortDesc: 'Linux namespaces and cgroups birth Docker containers, Kubernetes, and public cloud domination.',
          explanation: 'AWS, Google Cloud, and Microsoft Azure built the public cloud on Linux. In 2013, Docker utilized two native Linux kernel features—Namespaces (process isolation) and cgroups (resource limits)—to launch the container revolution. Kubernetes emerged to orchestrate containers at global scale. Cloud native computing became synonymous with Linux.',
          realWorldExample: 'Over 95% of top public cloud instances (AWS EC2, GCP Compute Engine, Azure VMs) run Linux operating systems.',
          technicalDetails: [
            'Linux Namespaces isolate PID, Mount, Net, IPC, User, and UTS domains for containers.',
            'cgroups (Control Groups) restrict CPU, RAM, disk I/O, and pids per container.',
            'Even Microsoft embraced Linux, creating the Windows Subsystem for Linux (WSL2) powered by a real Linux kernel.'
          ],
          commands: [
            { cmd: 'ls -l /proc/$$/ns', explanation: 'Inspect the kernel namespaces isolating the current process.', output: 'cgroup -> cgroup:[4026531835]\nipc -> ipc:[4026531839]\nnet -> net:[4026531840]\npid -> pid:[4026531836]\nuser -> user:[4026531837]' }
          ],
          activeComponentIds: ['gnu_tools', 'linux_kernel', 'distro_packaging'],
          activeConnectionIds: ['gnu-kernel', 'distro-pack']
        },
        {
          stepNumber: 8,
          title: 'Today — Linux Powers the Modern World',
          badge: 'Milestone 8 of 8',
          shortDesc: '100% of top 500 supercomputers, 3+ billion Android devices, space rovers, and AI datacenters run Linux.',
          explanation: 'Today, Linux is the most widely deployed operating system on planet Earth. 100% of the world’s top 500 supercomputers run Linux. 3 billion active Android smartphones use a modified Linux kernel. SpaceX Dragon spacecraft and the NASA Mars Perseverance rover compute on Linux. Modern AI clusters running thousands of NVIDIA H100 GPUs train Large Language Models exclusively on Linux.',
          realWorldExample: 'From your Wi-Fi home router to the AI supercomputers training GPT models, Linux is the universal digital engine of human civilization.',
          technicalDetails: [
            'Top 500 Supercomputers: 100% run Linux.',
            'Public Cloud Workloads: > 90% run Linux.',
            'Smartphones: Over 70% worldwide run Android (Linux kernel inside).',
            'Automotive & IoT: Automotive Grade Linux (AGL), smart TVs, Tesla infotainment systems.'
          ],
          commands: [
            { cmd: 'curl -s https://api.github.com/zen || echo "Linux powers the planet"', explanation: 'Connecting to modern web services hosted exclusively on Linux cloud clusters.', output: 'Non-blocking is better than blocking.' }
          ],
          activeComponentIds: ['unix_core', 'gnu_tools', 'linux_kernel', 'distro_packaging'],
          activeConnectionIds: ['gnu-kernel', 'distro-pack']
        }
      ]
    },
    {
      id: 's2-scene-2',
      sceneNumber: 2,
      title: 'Linux Distribution Architecture',
      subtitle: 'See how the kernel, GNU coreutils, system libraries, package managers, and applications combine.',
      steps: [
        {
          stepNumber: 1,
          title: 'Layer 1: The Linux Kernel Core',
          badge: 'The Centerpiece',
          shortDesc: 'The kernel is the engine that drives hardware, but does not provide user commands alone.',
          explanation: 'At the exact center of every distribution lies the Linux kernel. The kernel handles CPU scheduling, memory management, device drivers, and system calls. However, if you boot a kernel alone without any userland software, it immediately panics with `Kernel panic - not syncing: No working init found`!',
          realWorldExample: 'The file `/boot/vmlinuz-6.8.0-45-generic` is the compressed Linux kernel binary.',
          technicalDetails: [
            'Monolithic architecture: drivers run in Ring 0 for maximum speed.',
            'Maintained upstream at kernel.org under Linus Torvalds.',
            'Exposes the System Call Interface (SCI) to user space.'
          ],
          commands: [
            { cmd: 'ls -lh /boot/vmlinuz*', explanation: 'Inspect the actual compressed Linux kernel binary on disk.', output: '-rw------- 1 root root 14M Oct 18 12:40 /boot/vmlinuz-6.8.0-45-generic' }
          ],
          activeComponentIds: ['linux_kernel'],
          activeConnectionIds: []
        },
        {
          stepNumber: 2,
          title: 'Layer 2: System Libraries (glibc / musl)',
          badge: 'The Bridge',
          shortDesc: 'Provide standard C APIs that wrap low-level kernel system calls.',
          explanation: 'Surrounding the kernel are the system C libraries. The GNU C Library (`glibc`) or lightweight alternatives like `musl` provide the standard POSIX functions that programmers use. When a C or Python program calls `printf()` or `fopen()`, the library translates it into architecture-specific kernel syscalls.',
          realWorldExample: 'Alpine Linux uses `musl` libc to keep container images under 5MB, while Ubuntu and RHEL use feature-rich `glibc`.',
          technicalDetails: [
            'Dynamic linkers (`ld-linux.so`) load shared libraries (`.so` files) into process memory at launch.',
            'Standard C library acts as the contract between user programs and the kernel ABI.',
            'Provides thread management (POSIX pthreads), math, and memory allocators (malloc).'
          ],
          commands: [
            { cmd: 'ldd /bin/ls', explanation: 'Inspect the shared C libraries required by the ls utility to run.', output: '\tlinux-vdso.so.1 (0x00007ffce17fe000)\n\tlibselinux.so.1 => /lib/x86_64-linux-gnu/libselinux.so.1\n\tlibc.so.6 => /lib/x86_64-linux-gnu/libc.so.6 (0x00007f35b2a00000)\n\t/lib64/ld-linux-x86-64.so.2' }
          ],
          activeComponentIds: ['linux_kernel'],
          activeConnectionIds: []
        },
        {
          stepNumber: 3,
          title: 'Layer 3: GNU Utilities & Shell',
          badge: 'User Interface & Coretools',
          shortDesc: 'The essential command line utilities that allow humans and scripts to work.',
          explanation: 'Above the C library sits the GNU userland. This includes the command interpreter (Bash, Zsh) and standard utilities (ls, cp, mv, grep, tar, cat, sed). Without these tools, a user would have no way to navigate folders, read files, or control programs.',
          realWorldExample: 'GNU Coreutils contains over 100 essential Unix commands that system administrators rely on daily.',
          technicalDetails: [
            'GNU Coreutils provides file, text, and shell utilities.',
            'The shell parses command syntax, manages environment variables, and coordinates pipes `|`.',
            'Defines POSIX standard exit codes (0 = Success, non-zero = Failure).'
          ],
          commands: [
            { cmd: 'which ls cp mv cat grep | xargs -n 1 dpkg -S 2>/dev/null || which ls', explanation: 'Verify that standard tools belong to the coreutils package.', output: 'coreutils: /bin/ls\ncoreutils: /bin/cp\ncoreutils: /bin/mv\ncoreutils: /bin/cat' }
          ],
          activeComponentIds: ['linux_kernel', 'gnu_tools'],
          activeConnectionIds: ['gnu-kernel']
        },
        {
          stepNumber: 4,
          title: 'Layer 4: Init System & Service Manager (systemd)',
          badge: 'System Coordinator',
          shortDesc: 'Process ID 1: Boots the system and manages long-running background daemons.',
          explanation: 'Once the kernel boots, it starts the very first user-space program: the init system (Process ID 1). In almost all modern Linux distributions, this is `systemd`. systemd starts system services in parallel, monitors background daemons (SSH, Nginx, Docker), collects logs (`journald`), and manages system state.',
          realWorldExample: 'When you execute `sudo systemctl start nginx`, you are commanding systemd to spawn and supervise the web server daemon.',
          technicalDetails: [
            'PID 1 is immortal; if PID 1 terminates, the Linux kernel panics immediately.',
            'Adopts declarative unit configuration files (`.service`, `.socket`, `.timer`).',
            'Coordinates parallel dependency-based service startup.'
          ],
          commands: [
            { cmd: 'ps -p 1 -o comm=', explanation: 'Confirm what program is running as Process ID 1 on your system.', output: 'systemd' }
          ],
          activeComponentIds: ['linux_kernel', 'gnu_tools'],
          activeConnectionIds: ['gnu-kernel']
        },
        {
          stepNumber: 5,
          title: 'Layer 5: Package Management System',
          badge: 'Distribution Signature',
          shortDesc: 'Defines how software is distributed, dependency-checked, and maintained.',
          explanation: 'The package manager is what truly differentiates one Linux distribution from another. It contacts upstream mirrors, verifies cryptographic signatures, resolves dependency trees, and installs pre-compiled binaries into standard system directories (`/usr/bin`, `/etc`).',
          realWorldExample: 'Ubuntu uses `apt` and `.deb` files; Red Hat uses `dnf` and `.rpm` files; Arch uses `pacman`.',
          technicalDetails: [
            'Maintains local metadata databases of installed files and file hashes.',
            'Ensures shared libraries are updated without breaking dependent applications.',
            'Automates security patches across all installed system software with a single command.'
          ],
          commands: [
            { cmd: 'apt-cache policy nginx || dnf info nginx 2>/dev/null', explanation: 'Query package repository metadata, candidate versions, and origin mirrors.', output: 'nginx:\n  Installed: (none)\n  Candidate: 1.24.0-2ubuntu7.1\n  Version table:\n     1.24.0-2ubuntu7.1 500\n        500 http://archive.ubuntu.com/ubuntu noble-updates/main amd64 Packages' }
          ],
          activeComponentIds: ['linux_kernel', 'gnu_tools', 'distro_packaging'],
          activeConnectionIds: ['gnu-kernel', 'distro-pack']
        },
        {
          stepNumber: 6,
          title: 'Layer 6: Applications & User Workloads',
          badge: 'The Complete Distribution',
          shortDesc: 'Web servers, databases, containers, and developer tools running on top.',
          explanation: 'With the kernel, libraries, GNU core, init system, and package manager assembled, we have a complete Linux Distribution. On top of this stack run user applications: Python APIs, PostgreSQL databases, Docker daemons, Kubernetes kubelets, and desktop environments like GNOME.',
          realWorldExample: 'An Ubuntu 24.04 LTS server hosting an e-commerce platform with Node.js, Redis, and PostgreSQL.',
          technicalDetails: [
            'All applications share the same underlying kernel and hardware resources.',
            'Distros curate tested, stable versions of application stacks.',
            'Server distros omit desktop graphics to minimize memory usage and security attack surface.'
          ],
          commands: [
            { cmd: 'systemctl list-units --type=service --state=running | head -n 6', explanation: 'List active application daemons running on the complete distribution.', output: 'UNIT                       LOAD   ACTIVE SUB     DESCRIPTION\ncron.service               loaded active running Regular background program processing daemon\ndbserver.service           loaded active running PostgreSQL Database Server\nssh.service                loaded active running OpenBSD Secure Shell server' }
          ],
          activeComponentIds: ['linux_kernel', 'gnu_tools', 'distro_packaging'],
          activeConnectionIds: ['gnu-kernel', 'distro-pack']
        }
      ]
    },
    {
      id: 's2-scene-3',
      sceneNumber: 3,
      title: 'Major Linux Distributions & Family Tree',
      subtitle: 'Compare the 7 major distributions and understand their ancestry, strengths, and use cases.',
      steps: [
        {
          stepNumber: 1,
          title: 'The Distribution Landscape Overview',
          badge: 'Distro Ecosystem',
          shortDesc: 'Hundreds of distros exist, but almost all derive from three primary historical families.',
          explanation: 'Anyone can build a Linux distribution by compiling the kernel and bundling tools. Over 600 distributions have been created, but enterprise engineering and cloud computing center around three primary branches: The Debian Family, The Red Hat Family, and Specialized independent distros (Arch, Alpine).',
          realWorldExample: 'Ubuntu is a downstream derivative of Debian; Rocky Linux and AlmaLinux are downstream bug-for-bug compatible derivatives of RHEL.',
          technicalDetails: [
            'Debian Family: Celebrated for extreme stability, software freedom, and the `.deb` package ecosystem.',
            'Red Hat Family: Standard for enterprise datacenters, corporate support, SELinux, and financial services.',
            'Independent Distros: Alpine (super-lightweight containers) and Arch (rolling release bleeding-edge).'
          ],
          commands: [
            { cmd: 'hostnamectl', explanation: 'Display detailed system architecture, OS name, kernel, and hardware vendor.', output: ' Static hostname: prod-api-01\n       Icon name: computer-vm\nOperating System: Ubuntu 24.04 LTS\n          Kernel: Linux 6.8.0-45-generic\n    Architecture: x86-64' }
          ],
          activeComponentIds: ['distro_packaging'],
          activeConnectionIds: []
        },
        {
          stepNumber: 2,
          title: 'Debian: The Universal Community OS',
          badge: 'Debian Family',
          shortDesc: 'The non-profit community rock of stability powering massive server fleets.',
          explanation: 'Created by Ian Murdock in 1993, Debian is maintained strictly by an international community of volunteers. It is famous for its strict adherence to Free Software guidelines, rigorous testing stages (Experimental → Unstable → Testing → Stable), and unbreakable reliability.',
          realWorldExample: 'Web infrastructure and science labs where servers must run for 5+ years without unexpected breaking changes.',
          technicalDetails: [
            'Package Manager: `apt` / `dpkg` (`.deb` packages).',
            'Release Model: Fixed cycle every ~2 years; "Oldstable" supported for years.',
            'Philosophy: 100% free software by default (firmware separated into `non-free-firmware`).'
          ],
          commands: [
            { cmd: 'apt-get --version | head -n 1', explanation: 'Check Debian Advanced Package Tool (APT) version.', output: 'apt 2.7.14 (amd64)' }
          ],
          activeComponentIds: ['distro_packaging'],
          activeConnectionIds: []
        },
        {
          stepNumber: 3,
          title: 'Ubuntu: Cloud Standard & Developer Favorite',
          badge: 'Debian Family',
          shortDesc: 'Canonical’s Debian derivative providing predictable release cadences and first-class cloud images.',
          explanation: 'Launched in 2004 by Mark Shuttleworth and Canonical, Ubuntu took Debian and added polished usability, commercial support, and predictable 6-month releases. Every two years, Ubuntu releases an LTS (Long Term Support) version with 5 to 10 years of guaranteed security updates.',
          realWorldExample: 'The de facto default OS image on AWS EC2, GCP Compute Engine, and AI developer environments worldwide.',
          technicalDetails: [
            'Package Manager: `apt` along with Canonical\'s containerized `snap` packages.',
            'LTS Editions: 20.04, 22.04, 24.04 (Noble Numbat).',
            'Default choice for Docker containers, machine learning frameworks, and beginner-to-expert engineers.'
          ],
          commands: [
            { cmd: 'lsb_release -a', explanation: 'Display official Ubuntu release codename and distributor ID.', output: 'Distributor ID: Ubuntu\nDescription:    Ubuntu 24.04 LTS\nRelease:        24.04\nCodename:       noble' }
          ],
          activeComponentIds: ['distro_packaging'],
          activeConnectionIds: []
        },
        {
          stepNumber: 4,
          title: 'Red Hat Enterprise Linux (RHEL): Corporate Enterprise Benchmark',
          badge: 'Red Hat Family',
          shortDesc: 'The dominant subscription-backed distribution used by Fortune 500 banks, airlines, and telcos.',
          explanation: 'Red Hat Enterprise Linux (RHEL) is designed for mission-critical enterprise workloads. It features strict ABI stability, 10-year enterprise lifecycles, certified hardware/software vendor support, and mandatory military-grade SELinux security policies enabled out of the box.',
          realWorldExample: 'Core banking transaction systems, stock exchanges, and enterprise Kubernetes (Red Hat OpenShift).',
          technicalDetails: [
            'Package Manager: `dnf` / `rpm` (RPM Package Manager).',
            'Security: SELinux (Security-Enhanced Linux) developed with the NSA enabled in Enforcing mode by default.',
            'Upstream: Fedora acts as the rapid innovation testbed; CentOS Stream acts as the midstream preview.'
          ],
          commands: [
            { cmd: 'rpm -qa | grep -i selinux | head -n 3', explanation: 'Inspect installed Red Hat Security-Enhanced Linux packages.', output: 'libselinux-3.5-1.el9.x86_64\nselinux-policy-38.1.35-2.el9.noarch\nselinux-policy-targeted-38.1.35-2.el9.noarch' }
          ],
          activeComponentIds: ['distro_packaging'],
          activeConnectionIds: []
        },
        {
          stepNumber: 5,
          title: 'Fedora & Rocky Linux: The Red Hat Ecosystem',
          badge: 'Red Hat Family',
          shortDesc: 'Fedora provides cutting-edge innovation; Rocky Linux provides 100% bug-for-bug RHEL binary compatibility.',
          explanation: 'Fedora is Red Hat\'s upstream bleeding-edge playground, showcasing new kernels, GNOME desktops, and compilers every 6 months. When Red Hat modified CentOS in 2020, the community created Rocky Linux and AlmaLinux—free, open-source 1:1 binary clones of RHEL with zero subscription fees.',
          realWorldExample: 'Rocky Linux running production HPC clusters; Fedora running on DevOps laptops for the newest toolchains.',
          technicalDetails: [
            'Fedora: First to adopt systemd, Wayland, PipeWire, and modern Linux features.',
            'Rocky Linux: Drop-in replacement for RHEL; uses the exact same RPM source trees.',
            'Package Manager: `dnf` (Dandified YUM) with fast modular metadata.'
          ],
          commands: [
            { cmd: 'dnf --version || echo "DNF package manager"', explanation: 'Query DNF version on Red Hat family systems.', output: '4.14.0\n  Installed: dnf-0:4.14.0-4.el9.noarch' }
          ],
          activeComponentIds: ['distro_packaging'],
          activeConnectionIds: []
        },
        {
          stepNumber: 6,
          title: 'Alpine Linux: The Lightweight Container Champion',
          badge: 'Independent',
          shortDesc: 'A tiny security-oriented distribution based on musl libc and busybox, weighing just 5MB.',
          explanation: 'Unlike general-purpose distributions, Alpine Linux was created for embedded firewalls and routers, but found its true calling in Docker containers. By replacing the huge `glibc` with `musl` libc and replacing GNU coreutils with `busybox`, a base Alpine container image is just 5 MB, compared to 100+ MB for Ubuntu.',
          realWorldExample: 'Docker microservice base images (`python:3.11-alpine`, `node:alpine`) reducing image pull times and CVE vulnerability counts.',
          technicalDetails: [
            'Package Manager: `apk` (Alpine Package Keeper), blazingly fast in containers.',
            'C Library: `musl` libc (compact, standards-compliant).',
            'Runs entirely in RAM on embedded devices; uses OpenRC instead of systemd.'
          ],
          commands: [
            { cmd: 'apk --version || echo "apk-tools"', explanation: 'Query Alpine Package Keeper command.', output: 'apk-tools 2.14.0, compiled for x86_64.' }
          ],
          activeComponentIds: ['distro_packaging'],
          activeConnectionIds: []
        },
        {
          stepNumber: 7,
          title: 'Arch Linux: The Bleeding-Edge Rolling Release',
          badge: 'Independent',
          shortDesc: '"Keep It Simple, Stupid" (KISS) DIY distribution with rolling updates and the AUR.',
          explanation: 'Arch Linux adheres to simplicity, user-centricity, and minimal distro-specific modification. It uses a rolling-release model (you install once and continuously update forever—there are no version releases like 22.04 or 9.0). It is famed for the Arch User Repository (AUR) and the best documentation in the Linux world: the ArchWiki.',
          realWorldExample: 'Advanced Linux engineers, power users, and Valve’s Steam Deck operating system (SteamOS 3.0 is built on Arch).',
          technicalDetails: [
            'Package Manager: `pacman` (extremely fast binary manager).',
            'Rolling Release: Bleeding-edge kernels, drivers, and packages within days of upstream release.',
            'Installation: Manual terminal command installation where the user constructs their own system.'
          ],
          commands: [
            { cmd: 'pacman --version || echo "Pacman v6"', explanation: 'Query Arch Linux pacman package manager version.', output: 'Pacman v6.0.2 - libalpm v13.0.2' }
          ],
          activeComponentIds: ['distro_packaging'],
          activeConnectionIds: []
        }
      ]
    }
  ],
  commonMistakes: [
    {
      mistake: 'Saying "Unix and Linux are the exact same operating system"',
      correction: 'Linux is a Unix-like operating system kernel created from scratch in 1991. It contains zero original AT&T Unix source code, but follows the Unix philosophy and POSIX API design.',
      why: 'Unix was a proprietary commercial OS from Bell Labs in 1969. Linux is an independent open-source kernel created by Linus Torvalds.'
    },
    {
      mistake: 'Calling Linux an operating system by itself',
      correction: 'Linux is technically only the kernel. When combined with GNU utilities, system libraries, and an init system, it forms a complete operating system (often termed GNU/Linux).',
      why: 'A Linux kernel cannot run alone; without an init process and shell, it immediately panics.'
    },
    {
      mistake: 'Assuming commands like `apt` work on every Linux system',
      correction: 'Package managers are distribution-specific. Debian/Ubuntu uses `apt`, RHEL/Fedora uses `dnf`, Arch uses `pacman`, and Alpine uses `apk`.',
      why: 'Students switching from Ubuntu to Amazon Linux or Red Hat get confused when `apt-get` is not found.'
    }
  ],
  knowledgeCheck: [
    {
      id: 's2-q1',
      question: 'What was the relationship between the GNU Project and Linus Torvalds in 1991?',
      options: [
        'Linus Torvalds founded GNU and hired Richard Stallman to write compilers',
        'GNU had written user-space tools (GCC, Bash, glibc) but lacked a functional kernel; Linus wrote the missing kernel',
        'GNU was a proprietary commercial Unix vendor that sold source code to Linus',
        'Linus wrote both the kernel and all GNU core utilities simultaneously'
      ],
      correctIndex: 1,
      explanation: 'GNU had built the compiler, shell, and core tools, but their Hurd kernel was incomplete. Linus provided the missing kernel, creating the complete GNU/Linux system.'
    },
    {
      id: 's2-q2',
      question: 'Why is Alpine Linux popular for Docker container base images compared to Ubuntu or Debian?',
      options: [
        'Alpine uses Windows drivers for compatibility',
        'Alpine uses musl libc and BusyBox to achieve an ultra-small image size of approximately 5MB with a minimal attack surface',
        'Alpine does not require a Linux kernel to run',
        'Alpine only runs on ARM processors'
      ],
      correctIndex: 1,
      explanation: 'Alpine replaces heavy glibc with musl and uses BusyBox, shrinking container images from 100+ MB to ~5 MB, reducing download times and security vulnerabilities.'
    },
    {
      id: 's2-q3',
      question: 'What is the package manager used by Red Hat Enterprise Linux (RHEL), Fedora, and Rocky Linux?',
      options: [
        'apt',
        'pacman',
        'dnf / rpm',
        'apk'
      ],
      correctIndex: 2,
      explanation: 'The Red Hat distribution family uses RPM packages managed by the high-level `dnf` (or legacy `yum`) tool.'
    }
  ],
  practicalAssignment: {
    title: 'Linux Distribution & Package Ecosystem Investigation',
    scenario: 'You have logged into a server during an infrastructure migration and must discover its exact distribution family, package manager, kernel release, and core utility versions.',
    tasks: [
      'Inspect the `/etc/os-release` file to determine the distribution ID, version, and family relationship.',
      'Identify the running Linux kernel version using `uname -r`.',
      'Determine whether the system uses `systemd` as Process ID 1 using `ps -p 1 -o comm=`.',
      'Detect which package manager (`apt`, `dnf`, `pacman`, `apk`) is installed on the system using `which`.',
      'Check the GNU Coreutils version of the `ls` command using `ls --version`.'
    ],
    deliverable: 'A structured system audit report listing Distro ID, Family, Kernel version, Init daemon, and Package manager.',
    expectedCommand: 'cat /etc/os-release && uname -r && ps -p 1 -o comm='
  }
};

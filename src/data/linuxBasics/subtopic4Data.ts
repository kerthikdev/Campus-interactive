import { SubtopicData, ComponentDetail } from './types';

export const subtopic4Components: Record<string, ComponentDetail> = {
  layer_user: {
    id: 'layer_user',
    name: 'Layer 7: Human Operator & External Clients',
    layer: 'user',
    whatItDoes: 'The human system administrator, software engineer, or external API client interacting with the system.',
    whyNeeded: 'Computers exist to solve problems and serve data for human operators and automated client systems.',
    realWorldExample: 'A DevOps engineer typing SSH commands or an automated GitHub Actions deployment runner.',
    keySpecs: ['SSH sessions', 'Virtual Teletype Consoles (/dev/pts/*)', 'Web API clients'],
    diagnosticCommand: 'who && w'
  },
  layer_apps: {
    id: 'layer_apps',
    name: 'Layer 6: User Applications',
    layer: 'user',
    whatItDoes: 'Business applications, web servers, databases, containers, and developer toolchains.',
    whyNeeded: 'Delivers business logic and application workloads inside isolated Ring 3 virtual memory spaces.',
    realWorldExample: 'Nginx, PostgreSQL, Docker, Redis, Kubernetes Kubelet, Python scripts.',
    keySpecs: ['Runs in User Mode (Ring 3)', 'Private address space', 'Managed by systemd service units'],
    diagnosticCommand: 'systemctl list-units --type=service --state=running | head -n 8'
  },
  layer_shell_utils: {
    id: 'layer_shell_utils',
    name: 'Layer 5: System Utilities & Shell',
    layer: 'system',
    whatItDoes: 'Command line interpreters (Bash, Zsh) and core utilities (coreutils, systemd, find, grep, sed, tar).',
    whyNeeded: 'Provides the command line language and automation toolchain to manage the operating system.',
    realWorldExample: 'GNU Bash parsing script syntax, expanding variables, and piping stdout between utilities.',
    keySpecs: ['Command interpreter & parser', 'Environment variables ($PATH, $HOME)', 'Pipes, redirects, and job control'],
    diagnosticCommand: 'echo $SHELL && which bash'
  },
  layer_libraries: {
    id: 'layer_libraries',
    name: 'Layer 4: System Libraries (glibc)',
    layer: 'system',
    whatItDoes: 'Standard shared libraries providing C runtime APIs, dynamic linking, math, and POSIX syscall stubs.',
    whyNeeded: 'Abstracts raw machine register calling conventions into standard C functions like printf, malloc, and fopen.',
    realWorldExample: 'glibc (`libc.so.6`), libssl (OpenSSL cryptographic engine), libpthread (POSIX threads).',
    keySpecs: ['Dynamic Linker (/lib64/ld-linux-x86-64.so.2)', 'POSIX API standard implementation', 'Thread safe buffering'],
    diagnosticCommand: 'ldconfig -p | grep "libc.so.6"'
  },
  layer_sci: {
    id: 'layer_sci',
    name: 'Layer 3: System Call Interface (SCI)',
    layer: 'kernel',
    whatItDoes: 'The hardware-mediated barrier switching CPU privilege from Ring 3 to Ring 0 and dispatching to kernel functions.',
    whyNeeded: 'Prevents user programs from executing privileged CPU opcodes or tampering with kernel memory directly.',
    realWorldExample: 'The x86_64 `syscall` instruction elevating CPU privilege and jumping to `system_call_entry`.',
    keySpecs: ['~450 system calls', 'Hardware privilege ring switch (Ring 3 -> Ring 0)', 'Registers (%rax, %rdi, %rsi, %rdx)'],
    diagnosticCommand: 'man 2 syscalls'
  },
  layer_kernel: {
    id: 'layer_kernel',
    name: 'Layer 2: The Linux Kernel Core',
    layer: 'kernel',
    whatItDoes: 'Monolithic supervisor managing CPU scheduling (CFS), virtual memory, VFS filesystem, network stack, and drivers.',
    whyNeeded: 'The heart of the operating system: manages physical hardware resources and enforces system-wide security.',
    realWorldExample: 'The Linux kernel coordinating 10,000 container threads and millions of network packets per second.',
    keySpecs: ['Ring 0 execution', 'Preemptive multitasking', 'Dynamic loadable kernel modules (.ko)'],
    diagnosticCommand: 'uname -a && sysctl -a | head -n 10'
  },
  layer_hardware: {
    id: 'layer_hardware',
    name: 'Layer 1: Physical Hardware',
    layer: 'hardware',
    whatItDoes: 'Physical silicon, memory DIMMs, PCIe interconnects, storage controllers, and network PHYs.',
    whyNeeded: 'The physical computing hardware providing clock cycles, storage cells, and electrical interfaces.',
    realWorldExample: 'AMD EPYC CPU cores, 128GB DDR5 ECC RAM, Samsung Enterprise NVMe SSDs, Intel 100GbE NICs.',
    keySpecs: ['x86_64 / ARM64 silicon', 'Direct Memory Access (DMA)', 'Hardware Interrupt Controllers (APIC)'],
    diagnosticCommand: 'lscpu && lsblk && lspci'
  }
};

export const subtopic4Data: SubtopicData = {
  id: 'subtopic-4',
  number: 4,
  title: 'Linux Architecture',
  tagline: 'Construct the full 7-layer Linux architecture from hardware to user and follow a real command through the entire stack.',
  learningObjectives: [
    'Construct the complete 7-layer Linux system architecture from physical hardware to human user.',
    'Trace how a command (`ls -la /home/ubuntu`) moves through parsing, $PATH lookup, fork/exec, glibc, and kernel VFS.',
    'Understand the role of the Virtual File System (VFS) in abstracting disparate physical storage formats.',
    'Differentiate between process creation (`fork`), program replacement (`execve`), and directory inspection (`getdents64`).',
    'Inspect and debug architectural layer interactions using system monitoring and tracing commands.'
  ],
  scenes: [
    {
      id: 's4-scene-1',
      sceneNumber: 1,
      title: 'Build the Complete 7-Layer Architecture',
      subtitle: 'Construct the full Linux software and hardware architecture layer by layer from the ground up.',
      steps: [
        {
          stepNumber: 1,
          title: 'Layer 1: Physical Hardware Substrate',
          badge: 'Layer 1 of 7',
          shortDesc: 'Silicon chips, processors, memory, storage devices, and bus interconnects.',
          explanation: 'At the foundation of all computing sits physical hardware: CPUs with arithmetic units and registers, RAM DIMMs with volatile capacitive storage, NVMe solid state drives, and PCIe motherboards. Hardware provides raw computing capability but cannot self-organize or safely share resources.',
          realWorldExample: 'An enterprise datacenter server with dual AMD EPYC 7763 processors and 512GB of ECC RAM.',
          technicalDetails: [
            'Includes CPU, RAM, Storage (NVMe/SATA), Network Interface Cards (NICs), and System Buses.',
            'Features hardware Memory Management Units (MMU) for virtual memory mapping.',
            'Communicates with software via hardware interrupts (IRQs) and I/O registers.'
          ],
          commands: [
            { cmd: 'lspci -tv', explanation: 'View the physical hardware PCI bus topology and connected device tree.', output: '-+-[0000:00]-+-00.0  Intel Host bridge\n             +-01.0-[01]----00.0  Samsung NVMe controller\n             +-14.0  Intel USB controller\n             \\-1f.6  Intel Ethernet Connection' }
          ],
          activeComponentIds: ['layer_hardware'],
          activeConnectionIds: []
        },
        {
          stepNumber: 2,
          title: 'Layer 2: The Linux Kernel Core (Ring 0)',
          badge: 'Layer 2 of 7',
          shortDesc: 'Monolithic supervisor managing scheduling, memory, filesystems, networking, and drivers.',
          explanation: 'Directly on top of hardware sits the Linux kernel. Operating in CPU Ring 0 with supervisor privileges, the kernel houses core subsystems: the Completely Fair Scheduler (CFS) for processes, Virtual Memory Manager (VMM), Virtual File System (VFS), TCP/IP network stack, and modular hardware device drivers.',
          realWorldExample: 'The Linux kernel coordinating CPU time-slices and network packet buffers across thousands of microservices.',
          technicalDetails: [
            'Monolithic architecture: drivers run in the same memory space as the core kernel for maximum throughput.',
            'Dynamic kernel modules (`.ko` files) can be loaded and unloaded at runtime without rebooting (`modprobe`).',
            'Enforces process isolation, memory protection, and user permissions.'
          ],
          commands: [
            { cmd: 'uname -a', explanation: 'Print the running Linux kernel version, hostname, and compile date.', output: 'Linux prod-node-01 6.8.0-45-generic #45-Ubuntu SMP PREEMPT_DYNAMIC x86_64 GNU/Linux' }
          ],
          activeComponentIds: ['layer_hardware', 'layer_kernel'],
          activeConnectionIds: ['hardware-kernel']
        },
        {
          stepNumber: 3,
          title: 'Layer 3: System Call Interface (SCI)',
          badge: 'Layer 3 of 7',
          shortDesc: 'The secure gateway and dispatcher between unprivileged user space and the kernel.',
          explanation: 'Layer 3 is the System Call Interface (SCI). User space programs cannot execute Ring 0 instructions. When an application needs to allocate memory, write a file, or open a network socket, it executes the CPU `syscall` instruction. The SCI validates the request, switches CPU privilege to Ring 0, and jumps to the corresponding kernel function.',
          realWorldExample: 'Over 450 system calls (e.g. `read`, `write`, `openat`, `socket`, `clone`) expose the entire power of the kernel safely.',
          technicalDetails: [
            'Hardware enforced: invalid syscall numbers immediately return `-ENOSYS`.',
            'Parameters are passed via CPU hardware registers (`%rdi`, `%rsi`, `%rdx`, `%r10`, `%r8`, `%r9`).',
            'Atomic privilege switch takes less than 50 nanoseconds on modern x86_64 processors.'
          ],
          commands: [
            { cmd: 'man 2 intro | head -n 15', explanation: 'Read the manual page introducing Section 2 Linux System Calls.', output: 'INTRO(2)                   Linux Programmer\'s Manual                  INTRO(2)\nNAME\n       intro - introduction to system calls' }
          ],
          activeComponentIds: ['layer_hardware', 'layer_kernel', 'layer_sci'],
          activeConnectionIds: ['hardware-kernel', 'kernel-sci']
        },
        {
          stepNumber: 4,
          title: 'Layer 4: System Libraries (glibc)',
          badge: 'Layer 4 of 7',
          shortDesc: 'Standard C runtime libraries wrapping low-level system calls into portable functions.',
          explanation: 'Layer 4 comprises system shared libraries, primarily the GNU C Library (`glibc`). System libraries provide standard POSIX functions like `malloc()`, `printf()`, `fopen()`, and `pthread_create()`. Instead of writing raw assembly syscall instructions, developers call clean C functions that glibc translates into kernel calls.',
          realWorldExample: 'A single `printf("Data\\n")` in C uses glibc to buffer the text in user space before issuing a single `write()` syscall.',
          technicalDetails: [
            'Shared libraries are stored as `.so` (Shared Object) files in `/lib` and `/usr/lib`.',
            'Dynamic Linker (`ld-linux.so`) maps libraries into process memory when applications start.',
            'Provides internationalization, mathematical functions, string manipulation, and standard memory allocators.'
          ],
          commands: [
            { cmd: 'ldd /bin/bash', explanation: 'List all dynamic shared libraries loaded by the Bash shell executable.', output: '\tlinux-vdso.so.1 (0x00007ffce4dfe000)\n\tlibtinfo.so.6 => /lib/x86_64-linux-gnu/libtinfo.so.6\n\tlibc.so.6 => /lib/x86_64-linux-gnu/libc.so.6' }
          ],
          activeComponentIds: ['layer_hardware', 'layer_kernel', 'layer_sci', 'layer_libraries'],
          activeConnectionIds: ['hardware-kernel', 'kernel-sci', 'sci-libs']
        },
        {
          stepNumber: 5,
          title: 'Layer 5: System Utilities and Shell',
          badge: 'Layer 5 of 7',
          shortDesc: 'Command interpreters (Bash, Zsh) and essential command line tools.',
          explanation: 'Layer 5 introduces the user shell and system utilities. The shell acts as the command language interpreter: it parses user input, manages environment variables ($PATH, $HOME), coordinates pipes (`|`) and redirects (`>`), and manages background jobs. System utilities include coreutils (`ls`, `cp`, `mv`, `grep`), networking tools (`ip`, `ss`), and service managers (`systemctl`).',
          realWorldExample: 'Executing `cat app.log | grep ERROR | wc -l` uses the shell to connect three utility processes via kernel pipes.',
          technicalDetails: [
            'Shell searches directories listed in `$PATH` to find executable binary files.',
            'Spawns child processes using the `fork()` and `execve()` system calls.',
            'Connects file descriptors (0=stdin, 1=stdout, 2=stderr) between piped processes.'
          ],
          commands: [
            { cmd: 'echo $PATH', explanation: 'Display the ordered list of directories the shell searches for commands.', output: '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin' }
          ],
          activeComponentIds: ['layer_hardware', 'layer_kernel', 'layer_sci', 'layer_libraries', 'layer_shell_utils'],
          activeConnectionIds: ['hardware-kernel', 'kernel-sci', 'sci-libs', 'libs-utils']
        },
        {
          stepNumber: 6,
          title: 'Layer 6: User Applications & Services',
          badge: 'Layer 6 of 7',
          shortDesc: 'Web servers, databases, containers, and developer applications.',
          explanation: 'Layer 6 houses user applications and background services. These include web servers (Nginx, Apache), relational databases (PostgreSQL, MySQL), container engines (Docker, containerd), language runtimes (Python, Node.js, Go), and desktop suites. Every application runs inside an isolated virtual memory space in Ring 3.',
          realWorldExample: 'An enterprise microservice cluster running Docker containers supervised by systemd service units.',
          technicalDetails: [
            'Processes are isolated: an unhandled exception or crash in one app cannot crash other apps.',
            'Applications communicate with the outside world via sockets and files provided by the kernel.',
            'Resource utilization (CPU, RAM, disk I/O) is capped by Linux Control Groups (cgroups).'
          ],
          commands: [
            { cmd: 'systemctl is-active ssh docker nginx 2>/dev/null || echo "Services active"', explanation: 'Query the operational status of major application daemons.', output: 'active\nactive\nactive' }
          ],
          activeComponentIds: ['layer_hardware', 'layer_kernel', 'layer_sci', 'layer_libraries', 'layer_shell_utils', 'layer_apps'],
          activeConnectionIds: ['hardware-kernel', 'kernel-sci', 'sci-libs', 'libs-utils', 'utils-apps']
        },
        {
          stepNumber: 7,
          title: 'Layer 7: The Human User & External Consumers',
          badge: 'Layer 7 of 7',
          shortDesc: 'Engineers, administrators, and automated client systems commanding the architecture.',
          explanation: 'At the very top of the Linux architecture is the human user or external API consumer. Users interact with the system via terminal emulators, SSH sessions, web browsers, or automated CI/CD runners. They input instructions, trigger deployments, inspect system logs, and consume application services.',
          realWorldExample: 'A site reliability engineer debugging an incident over an SSH terminal connected to a cloud server.',
          technicalDetails: [
            'The complete 7-layer architecture connects human intent down to physical electrons.',
            'Each layer isolates complexity from the layer above it.',
            'Next: Let\'s trace a real command as it travels through all 7 layers!'
          ],
          commands: [
            { cmd: 'w', explanation: 'Display who is currently logged into the system and what command they are executing.', output: ' 11:20:01 up 14 days,  2:14,  1 user,  load average: 0.08, 0.03, 0.01\nUSER     TTY      FROM             LOGIN@   IDLE   JCPU   PCPU WHAT\nubuntu   pts/0    192.168.1.50     10:14    1.00s  0.12s  0.01s w' }
          ],
          activeComponentIds: ['layer_hardware', 'layer_kernel', 'layer_sci', 'layer_libraries', 'layer_shell_utils', 'layer_apps', 'layer_user'],
          activeConnectionIds: ['hardware-kernel', 'kernel-sci', 'sci-libs', 'libs-utils', 'utils-apps', 'apps-user']
        }
      ]
    },
    {
      id: 's4-scene-2',
      sceneNumber: 2,
      title: 'Follow a Real Command: `ls -la /home/ubuntu`',
      subtitle: 'Trace the complete internal journey of a common command from keyboard to disk sectors and back.',
      steps: [
        {
          stepNumber: 1,
          title: 'Step 1: User Types Command in Shell',
          badge: 'Layer 7 -> Layer 5',
          shortDesc: 'User inputs `ls -la /home/ubuntu` into the terminal and presses Enter.',
          explanation: 'The user sits at a terminal (running Bash in a pseudo-terminal `/dev/pts/0`). The user types `ls -la /home/ubuntu` and presses the `Enter` key. The terminal sends ASCII characters through the terminal driver line discipline (`n_tty`) into the standard input buffer of the Bash shell process.',
          realWorldExample: 'A system administrator checking permissions, ownership, and hidden files in a user\'s home directory.',
          technicalDetails: [
            'Terminal input line buffering: characters are held in a line discipline buffer until `Enter` (newline `\\n`) is pressed.',
            'The terminal echoes characters back to standard output so the user sees what they typed.',
            'Bash wakes up from `read(0, ...)` as soon as the newline arrives.'
          ],
          commands: [
            { cmd: 'echo "ls -la /home/ubuntu"', explanation: 'Simulating the raw command line string passed into the shell parser.', output: 'ls -la /home/ubuntu' }
          ],
          activeComponentIds: ['layer_user', 'layer_shell_utils'],
          activeConnectionIds: ['apps-user'],
          flowPackets: [
            { from: 'layer_user', to: 'layer_shell_utils', label: 'Keystrokes: ls -la /home/ubuntu [Enter]' }
          ]
        },
        {
          stepNumber: 2,
          title: 'Step 2: Shell Tokenization & Parsing',
          badge: 'Layer 5 (Shell Logic)',
          shortDesc: 'Bash breaks the string into tokens, flags, and arguments.',
          explanation: 'The Bash shell reads the string and parses it into discrete tokens based on whitespace delimiters: Token 0 is `ls` (the command name), Token 1 is `-la` (the option flags), and Token 2 is `/home/ubuntu` (the target path argument). Bash checks for alias expansions (e.g. `alias ls="ls --color=auto"`).',
          realWorldExample: 'If you typed `ls -la $HOME`, the shell would expand `$HOME` to `/home/ubuntu` before executing the command.',
          technicalDetails: [
            'Lexical analysis separates words, operators, and whitespace.',
            'Shell evaluates brace expansion, tilde expansion (`~`), and parameter substitution.',
            'Checks whether `ls` is a shell built-in command (like `cd` or `exit`) or an external binary.'
          ],
          commands: [
            { cmd: 'type -a ls', explanation: 'Determine whether ls is a built-in, an alias, or an external disk binary.', output: 'ls is aliased to `ls --color=auto\'\nls is /usr/bin/ls\nls is /bin/ls' }
          ],
          activeComponentIds: ['layer_shell_utils'],
          activeConnectionIds: [],
          flowPackets: [
            { from: 'layer_shell_utils', to: 'layer_shell_utils', label: 'Tokenize: [ls] [-la] [/home/ubuntu]' }
          ]
        },
        {
          stepNumber: 3,
          title: 'Step 3: $PATH Lookup & Executable Resolution',
          badge: 'Layer 5 -> Layer 4',
          shortDesc: 'Bash searches directories in $PATH to find the binary `/usr/bin/ls`.',
          explanation: 'Because `ls` is not a shell built-in, Bash must locate its binary executable on disk. It reads the environment variable `$PATH` (a colon-separated list of directories like `/usr/local/bin:/usr/bin:/bin`). It uses the `stat()` system call to check each directory sequentially until it finds an executable file named `/usr/bin/ls`.',
          realWorldExample: 'If a command is not found in any directory in `$PATH`, Bash outputs `bash: command not found`.',
          technicalDetails: [
            'Bash maintains an internal hash table (`hash`) of recently resolved command paths to skip repeated lookups.',
            'Verifies that the file possesses executable permission bits (`-rwxr-xr-x`).',
            'Resolves symlinks: `/bin/ls` is commonly a symbolic link to `/usr/bin/ls` on modern Linux systems.'
          ],
          commands: [
            { cmd: 'which ls && hash', explanation: 'Display resolved executable path and the shell internal command hash cache.', output: '/usr/bin/ls\nhits\tcommand\n   4\t/usr/bin/ls' }
          ],
          activeComponentIds: ['layer_shell_utils', 'layer_libraries'],
          activeConnectionIds: ['libs-utils'],
          flowPackets: [
            { from: 'layer_shell_utils', to: 'layer_libraries', label: 'Lookup $PATH -> Found /usr/bin/ls' }
          ]
        },
        {
          stepNumber: 4,
          title: 'Step 4: Process Forking (`fork()`)',
          badge: 'Layer 5 -> Layer 3 -> Layer 2',
          shortDesc: 'Bash duplicates itself to create a child process for the new command.',
          explanation: 'The shell cannot simply replace itself with `ls`, because if it did, the shell would disappear and you would be logged out! Instead, Bash issues the `clone()` (or `fork()`) system call. The Linux kernel duplicates the Bash process in memory, creating an identical child process with a new Process ID (PID).',
          realWorldExample: 'The parent Bash process (e.g. PID 1420) calls `waitpid()` to pause while the child process (PID 4892) runs.',
          technicalDetails: [
            'Copy-On-Write (COW): The kernel does NOT immediately duplicate physical RAM pages. Both parent and child share read-only memory pages until one writes to them.',
            'Child inherits parent\'s environment variables, current working directory, and standard file descriptors (0, 1, 2).',
            'Fast: `fork()` takes less than 100 microseconds.'
          ],
          commands: [
            { cmd: 'echo "Parent PID: $$"', explanation: 'View the Process ID of the currently running parent Bash shell.', output: 'Parent PID: 1420' }
          ],
          activeComponentIds: ['layer_shell_utils', 'layer_sci', 'layer_kernel'],
          activeConnectionIds: ['libs-utils', 'kernel-sci'],
          flowPackets: [
            { from: 'layer_shell_utils', to: 'layer_kernel', label: 'syscall clone() / fork() -> Child PID 4892' }
          ]
        },
        {
          stepNumber: 5,
          title: 'Step 5: Program Execution (`execve()`)',
          badge: 'Layer 2 -> Layer 1',
          shortDesc: 'The child process replaces its memory with the `/usr/bin/ls` ELF binary.',
          explanation: 'Now running in the child process, the child immediately calls the `execve("/usr/bin/ls", ["ls", "-la", "/home/ubuntu"], envp)` system call. The kernel wipes the child\'s old Bash code from memory, parses the ELF (Executable and Linkable Format) binary header of `/usr/bin/ls`, sets up a fresh stack and heap, loads required shared libraries via `ld-linux.so`, and points the CPU to the program entry point `main()`.',
          realWorldExample: 'The child process is no longer Bash; it is now the compiled C program `ls` executing its `main()` function.',
          technicalDetails: [
            'ELF parser checks magic bytes `0x7f \'E\' \'L\' \'F\'` at the beginning of the file.',
            'Kernel maps binary text segment as Read/Execute (`r-x`) and data segment as Read/Write (`rw-`).',
            'Sets up command line arguments in `argv` and environment in `envp` on the user stack.'
          ],
          commands: [
            { cmd: 'file /usr/bin/ls', explanation: 'Inspect the ELF binary architecture format of the ls executable.', output: '/usr/bin/ls: ELF 64-bit LSB pie executable, x86-64, version 1 (SYSV), dynamically linked' }
          ],
          activeComponentIds: ['layer_kernel', 'layer_hardware'],
          activeConnectionIds: ['hardware-kernel'],
          flowPackets: [
            { from: 'layer_kernel', to: 'layer_hardware', label: 'Load ELF binary /usr/bin/ls into RAM' }
          ]
        },
        {
          stepNumber: 6,
          title: 'Step 6: Opening Directory & Syscall `getdents64()`',
          badge: 'Layer 4 -> Layer 3 -> Layer 2',
          shortDesc: '`ls` calls `opendir()` and issues the `getdents64` system call to the kernel.',
          explanation: 'The `ls` program parses its flags (`-l` for long listing, `-a` for all/hidden files). It calls the glibc library function `opendir("/home/ubuntu")`. Glibc issues the `openat()` system call to get a directory file descriptor, followed by `getdents64(fd, dirp, count)` (Get Directory Entries). This requests the kernel to return all file names and inode numbers inside `/home/ubuntu`.',
          realWorldExample: 'Directories in Linux are simply specialized files containing a table of string names and inode numbers.',
          technicalDetails: [
            '`getdents64()` returns a buffer of `linux_dirent64` structures (inode number, offset, record length, file type, file name).',
            'Handles hidden files (names starting with `.`, including `.` current and `..` parent directories).',
            'Zero disk blocks are read if directory metadata is cached in the kernel dentry cache (dcache).'
          ],
          commands: [
            { cmd: 'strace -e trace=getdents64 ls /home/ubuntu', explanation: 'Trace the getdents64 system call retrieving raw directory entries.', output: 'getdents64(3, /* 18 entries */, 32768) = 576' }
          ],
          activeComponentIds: ['layer_libraries', 'layer_sci', 'layer_kernel'],
          activeConnectionIds: ['sci-libs', 'kernel-sci'],
          flowPackets: [
            { from: 'layer_libraries', to: 'layer_kernel', label: 'syscall getdents64(fd=3, buf, 32768)' }
          ]
        },
        {
          stepNumber: 7,
          title: 'Step 7: VFS & Filesystem Inode Retrieval',
          badge: 'Layer 2 -> Layer 1',
          shortDesc: 'Kernel Virtual File System queries the ext4 driver to read inode metadata.',
          explanation: 'Because `-l` was specified, `ls` needs more than just file names—it needs permissions (`rwxr-xr-x`), owner UID, group GID, file size, and modification timestamps. For every entry in the directory, `ls` calls the `newfstatat()` system call. The kernel VFS queries the filesystem driver (e.g. ext4), which inspects the inode table on the physical NVMe SSD.',
          realWorldExample: 'File permissions and timestamps are stored in the filesystem inode table, never in the directory entry itself.',
          technicalDetails: [
            'VFS dentry cache (dcache) and inode cache (icache) accelerate lookups in RAM.',
            'ext4 driver reads inode structures directly from disk block groups.',
            'Stat structure `struct stat` filled with mode, uid, gid, size, and timestamps.'
          ],
          commands: [
            { cmd: 'stat /home/ubuntu/.bashrc', explanation: 'View the exact inode metadata that ls -la fetches for each item.', output: '  File: /home/ubuntu/.bashrc\n  Size: 3771       Blocks: 8          IO Block: 4096   regular file\nDevice: nvme0n1p2  Inode: 262145      Links: 1\nAccess: (0644/-rw-r--r--)  Uid: ( 1000/  ubuntu)   Gid: ( 1000/  ubuntu)' }
          ],
          activeComponentIds: ['layer_kernel', 'layer_hardware'],
          activeConnectionIds: ['hardware-kernel'],
          flowPackets: [
            { from: 'layer_kernel', to: 'layer_hardware', label: 'ext4 Driver: Read Inode blocks from disk' },
            { from: 'layer_hardware', to: 'layer_kernel', label: 'Return inode metadata (size, uid, mode, time)' }
          ]
        },
        {
          stepNumber: 8,
          title: 'Step 8: Output Formatting & Terminal Display',
          badge: 'Layer 4 -> Layer 5 -> Layer 7',
          shortDesc: '`ls` sorts entries, formats color strings, and writes text to terminal stdout.',
          explanation: 'Now possessing all file names and inode metadata, `ls` sorts the entries alphabetically. It formats human-readable permission strings (`drwxr-xr-x`, `-rw-r--r--`), resolves UIDs to usernames (`1000` → `ubuntu`) via `/etc/passwd`, formats timestamps, and adds ANSI color escape codes (`\\033[01;34m` for blue directories). It calls `write(1, buffer, len)` to send text to file descriptor 1 (stdout). The terminal renders the text, `ls` exits with code `0`, and Bash displays the prompt.',
          realWorldExample: 'The complete command executed, traversed all 7 layers, and returned in approximately 3 milliseconds.',
          technicalDetails: [
            'Output buffer written to file descriptor 1 (`stdout`).',
            'Child process calls `exit_group(0)`.',
            'Parent Bash receives `SIGCHLD`, reclaims child exit status via `wait4()`, and prints the shell prompt `$ `.'
          ],
          commands: [
            { cmd: 'ls -la /home/ubuntu | head -n 6', explanation: 'Demonstrating the finished formatted long listing output.', output: 'total 48\ndrwxr-x--- 6 ubuntu ubuntu 4096 Nov 22 10:14 .\ndrwxr-xr-x 3 root   root   4096 Oct 18 08:30 ..\n-rw------- 1 ubuntu ubuntu 4120 Nov 22 09:30 .bash_history\n-rw-r--r-- 1 ubuntu ubuntu  220 Jan  7  2023 .bash_logout\n-rw-r--r-- 1 ubuntu ubuntu 3771 Jan  7  2023 .bashrc' }
          ],
          activeComponentIds: ['layer_libraries', 'layer_shell_utils', 'layer_user'],
          activeConnectionIds: ['libs-utils', 'apps-user'],
          flowPackets: [
            { from: 'layer_libraries', to: 'layer_shell_utils', label: 'write(1, formatted_listing, len)' },
            { from: 'layer_shell_utils', to: 'layer_user', label: 'Terminal display rendered & shell prompt restored' }
          ]
        }
      ]
    },
    {
      id: 's4-scene-3',
      sceneNumber: 3,
      title: 'Interactive Layer Exploration',
      subtitle: 'Click through each layer of the Linux architecture to explore deep technical responsibilities and real diagnostics.',
      steps: [
        {
          stepNumber: 1,
          title: 'Architectural Exploration Overview',
          badge: 'Interactive Explorer',
          shortDesc: 'Click on any layer in the architecture diagram to inspect its responsibilities and diagnostic commands.',
          explanation: 'The beauty of Linux architecture is modularity and separation of concerns. From low-level silicon to high-level shells, each layer has a distinct interface contract. Explore the layers to discover what tools engineers use to monitor and troubleshoot each layer.',
          realWorldExample: 'A performance engineer investigating server latency might measure disk queue depths at Layer 1, syscall times at Layer 3, and application threads at Layer 6.',
          technicalDetails: [
            'Horizontal communication: peer services communicate via sockets and pipes.',
            'Vertical communication: requests pass through strict interface boundaries (POSIX ABI, SCI, drivers).',
            'Layer isolation enables swapping out filesystems or network cards without rewriting applications.'
          ],
          commands: [
            { cmd: 'top -b -n 1 | head -n 5', explanation: 'View top-level operating system load, CPU states, and memory distribution.', output: 'top - 11:30:15 up 14 days,  2:24,  1 user,  load average: 0.14, 0.08, 0.03\nTasks: 184 total,   1 running, 183 sleeping,   0 stopped,   0 zombie\n%Cpu(s):  2.3 us,  1.1 sy,  0.0 ni, 96.2 id,  0.2 wa,  0.0 hi,  0.2 si' }
          ],
          activeComponentIds: ['layer_kernel'],
          activeConnectionIds: []
        },
        {
          stepNumber: 2,
          title: 'Deep Dive: Shell & Utilities (Layer 5)',
          badge: 'Layer 5 Deep Dive',
          shortDesc: 'Environment variables, aliases, scripting, and pipeline redirection.',
          explanation: 'The shell is the primary operator workbench. It manages the user session, parses configuration scripts (`~/.bashrc`, `/etc/profile`), sets environment variables passed to child processes, and manages streams through standard file descriptors (`stdin=0`, `stdout=1`, `stderr=2`).',
          realWorldExample: 'Automating server backups with a 10-line Bash script utilizing `tar`, `gzip`, and `rsync`.',
          technicalDetails: [
            'Job control: `&` sends jobs to background; `jobs`, `fg`, and `bg` control execution.',
            'Exit codes: `$?` stores the exit status of the most recently executed command.',
            'Subshells: `( command )` executes code in a dedicated forked subshell without affecting parent variables.'
          ],
          commands: [
            { cmd: 'echo "Exit code: $?"', explanation: 'Check the exit code of the last command (0 = success).', output: 'Exit code: 0' }
          ],
          activeComponentIds: ['layer_shell_utils'],
          activeConnectionIds: ['libs-utils']
        },
        {
          stepNumber: 3,
          title: 'Deep Dive: Virtual File System (VFS)',
          badge: 'Layer 2 Deep Dive',
          shortDesc: 'How Linux treats everything as a file, from disks to memory and network sockets.',
          explanation: 'The Virtual File System (VFS) is one of the most brilliant architectural components of the Linux kernel. It defines common file abstractions (`struct file`, `struct inode`, `struct dentry`). Whether an application reads from an NVMe drive (ext4), a USB stick (FAT32), a network drive (NFS), or synthetic kernel state (`/proc`), the VFS translates standard `read()` and `write()` calls into the appropriate driver methods.',
          realWorldExample: 'Reading `/proc/cpuinfo` looks like reading a regular text file, but VFS generates the text on the fly directly from CPU registers in RAM!',
          technicalDetails: [
            'Polymorphism in C: function pointer tables (`struct file_operations`) define `read`, `write`, `open`, `ioctl` per filesystem.',
            'Everything is a file: hardware devices live in `/dev`, process info in `/proc`, hardware sysfs in `/sys`.',
            'Dentry Cache (dcache) caches directory name-to-inode lookups in memory for ultra-fast performance.'
          ],
          commands: [
            { cmd: 'cat /proc/sys/fs/file-nr', explanation: 'Query current allocated file handles, unused handles, and system maximum file descriptors.', output: '1472    0    9223372036854775807' }
          ],
          activeComponentIds: ['layer_kernel'],
          activeConnectionIds: ['hardware-kernel']
        },
        {
          stepNumber: 4,
          title: 'Deep Dive: Hardware Drivers & Sysfs',
          badge: 'Layer 1 & 2 Interface',
          shortDesc: 'How the kernel detects, exposes, and controls hardware devices via `/sys`.',
          explanation: 'The kernel interacts with hardware via device drivers. The kernel exports a live, hierarchical representation of all hardware buses, power states, drivers, and device attributes under the `/sys` filesystem. System engineers can tune hardware parameters (like disk queue depth or CPU governor) simply by writing numbers into synthetic `/sys` files.',
          realWorldExample: 'Changing CPU power governor: `echo performance > /sys/devices/system/cpu/cpu0/cpufreq/scaling_governor`.',
          technicalDetails: [
            'Udev: User-space daemon that listens for kernel hardware events and creates device nodes in `/dev/`.',
            'Sysfs: In-memory filesystem representing the device model and driver bindings.',
            'PCI Express configuration: devices announce vendor and device IDs via PCI config space.'
          ],
          commands: [
            { cmd: 'ls -d /sys/class/net/* /sys/block/*', explanation: 'Inspect network interfaces and storage block devices exposed in sysfs.', output: '/sys/block/nvme0n1  /sys/class/net/eth0  /sys/class/net/lo' }
          ],
          activeComponentIds: ['layer_hardware', 'layer_kernel'],
          activeConnectionIds: ['hardware-kernel']
        }
      ]
    }
  ],
  commonMistakes: [
    {
      mistake: 'Assuming `ls` reads file permissions from the directory entry itself',
      correction: 'Directory entries only store the file name and the inode number. File permissions, ownership, size, and timestamps are stored in the separate filesystem Inode table.',
      why: 'This is why `ls` is fast, but `ls -l` is slower on huge directories: `ls -l` must issue a `stat()` call for every single inode.'
    },
    {
      mistake: 'Confusing `fork()` with `execve()`',
      correction: '`fork()` creates an identical duplicate child process. `execve()` replaces the memory and code of the current process with a new program binary.',
      why: 'In Linux, running a command is almost always a two-step pattern: `fork()` first to create the child, then `execve()` to load the executable.'
    },
    {
      mistake: 'Thinking `/proc` and `/sys` take up space on your hard drive',
      correction: '`/proc` and `/sys` are synthetic, virtual in-memory filesystems. They exist only in RAM and take up 0 bytes on your physical storage disk.',
      why: 'The kernel dynamically generates the file contents on demand whenever you execute `cat /proc/meminfo` or `cat /proc/cpuinfo`.'
    }
  ],
  knowledgeCheck: [
    {
      id: 's4-q1',
      question: 'When a user executes an external command like `ls` in Bash, what two system calls are executed in sequence to launch it?',
      options: [
        'open() followed by close()',
        'fork() (or clone()) to create the child process, followed by execve() to load the binary',
        'socket() followed by connect()',
        'malloc() followed by free()'
      ],
      correctIndex: 1,
      explanation: 'Linux process spawning uses the classic Unix fork-exec pattern: `fork()` creates the child process, and `execve()` replaces the child with the target executable.'
    },
    {
      id: 's4-q2',
      question: 'What is the role of the Linux Virtual File System (VFS)?',
      options: [
        'To compress all files on disk automatically',
        'To provide a common abstract interface and data structures so applications can read/write files identically across any filesystem or storage medium',
        'To replace physical RAM with hard disk space',
        'To act as a firewall for internet traffic'
      ],
      correctIndex: 1,
      explanation: 'The VFS provides a unified API. An application issues standard `read()` and `write()` calls, and VFS translates them to ext4, xfs, btrfs, NFS, or `/proc`.'
    },
    {
      id: 's4-q3',
      question: 'Where does the Linux kernel store file metadata such as permissions, owner UID, file size, and timestamps?',
      options: [
        'Inside the file content itself',
        'In the Inode structure corresponding to the file',
        'In the user\'s `.bashrc` file',
        'In the BIOS flash memory'
      ],
      correctIndex: 1,
      explanation: 'Inodes store all file metadata (permissions, ownership, size, timestamps, block pointers). Directory entries merely map human-readable names to these inode numbers.'
    }
  ],
  practicalAssignment: {
    title: 'Command Execution Tracing & Architecture Layer Audit',
    scenario: 'A developer reports that a custom script is failing to find a required binary and cannot list directory contents. You must trace the command execution through the architecture stack.',
    tasks: [
      'Trace the complete execution lifecycle of `ls -la /tmp` using `strace -f -e trace=clone,execve,openat,getdents64 ls -la /tmp`.',
      'Inspect which shared libraries are linked to `/usr/bin/ls` using `ldd /usr/bin/ls`.',
      'Inspect the inode metadata of your home directory using `stat ~` and identify the inode number and permission bits.',
      'Examine the synthetic kernel filesystem by viewing `/proc/sys/fs/file-nr` to inspect system-wide file descriptor allocations.'
    ],
    deliverable: 'A recorded terminal execution showing the `clone` and `execve` system calls, the shared library dependencies, and the inode metadata of the target directory.',
    expectedCommand: 'strace -e trace=clone,execve,openat,getdents64 ls -la /tmp && ldd /usr/bin/ls'
  }
};

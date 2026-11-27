import { SubtopicData, ComponentDetail } from './types';

export const subtopic3Components: Record<string, ComponentDetail> = {
  user_apps: {
    id: 'user_apps',
    name: 'User Space Applications',
    layer: 'user',
    whatItDoes: 'User programs (Nginx, Python, Docker, Node.js, Vim) executing in CPU Ring 3 with restricted privileges.',
    whyNeeded: 'Keeps application crashes, memory leaks, and malicious code safely isolated from the operating system.',
    realWorldExample: 'A Python Flask web API serving client HTTP requests inside a restricted memory space.',
    keySpecs: ['Ring 3 privilege level', 'Private virtual address space (0x0 - 0x7fffffffffff)', 'No direct I/O port or hardware access'],
    diagnosticCommand: 'ps -eo pid,user,comm | head -n 10'
  },
  glibc_libs: {
    id: 'glibc_libs',
    name: 'Standard C Libraries (glibc)',
    layer: 'system',
    whatItDoes: 'Provides high-level POSIX wrapper functions (like fopen, malloc, printf) that prepare register parameters for syscalls.',
    whyNeeded: 'Programmers should not have to write raw x86_64 assembly `syscall` instructions for every simple file read.',
    realWorldExample: 'Calling `read(fd, buf, 1024)` in C or `f.read()` in Python invokes the glibc `read()` wrapper.',
    keySpecs: ['GNU C Library (/lib/x86_64-linux-gnu/libc.so.6)', 'System Call Wrapper stubs', 'Standard I/O buffering'],
    diagnosticCommand: 'ldd --version | head -n 1'
  },
  syscall_interface: {
    id: 'syscall_interface',
    name: 'System Call Interface (SCI)',
    layer: 'kernel',
    whatItDoes: 'The secure hardware-enforced gateway between unprivileged User Mode (Ring 3) and privileged Kernel Mode (Ring 0).',
    whyNeeded: 'Guarantees the CPU safely switches privilege rings only through well-defined, allowlisted entry points.',
    realWorldExample: 'x86_64 `syscall` assembly instruction loading syscall number into the `%rax` register and trapping to the kernel.',
    keySpecs: ['~450 system calls in modern Linux', 'Architecture specific register convention', 'Atomic privilege elevation to Ring 0'],
    diagnosticCommand: 'ausyscall --dump | head -n 15 || man 2 syscalls'
  },
  kernel_subsystems: {
    id: 'kernel_subsystems',
    name: 'Linux Kernel Space (Ring 0)',
    layer: 'kernel',
    whatItDoes: 'Privileged execution space housing the process scheduler, memory manager, virtual filesystem, network stack, and drivers.',
    whyNeeded: 'Directly executes privileged CPU instructions, manages page tables, configures hardware registers, and services interrupts.',
    realWorldExample: 'The ext4 filesystem driver verifying inode permissions and issuing DMA read requests to the NVMe controller.',
    keySpecs: ['Ring 0 supervisor privileges', 'Direct physical memory access', 'Unchecked execution: a kernel bug panics the whole server'],
    diagnosticCommand: 'cat /proc/kallsyms | head -n 10'
  },
  hardware_layer: {
    id: 'hardware_layer',
    name: 'Physical Hardware',
    layer: 'hardware',
    whatItDoes: 'Physical silicon chips: CPU, RAM DIMMs, NVMe controllers, network interface cards, and motherboard buses.',
    whyNeeded: 'The tangible physical substrate performing electrical computation and storing electronic bits.',
    realWorldExample: 'Intel Xeon Platinum processor executing machine instructions and Samsung NVMe NAND flash storing blocks.',
    keySpecs: ['Hardware Memory Management Unit (MMU)', 'PCIe bus and memory controllers', 'Hardware interrupt lines (APIC)'],
    diagnosticCommand: 'lspci -nn'
  }
};

export const subtopic3Data: SubtopicData = {
  id: 'subtopic-3',
  number: 3,
  title: 'Kernel and User Space',
  tagline: 'Explore the privilege boundary: CPU rings, system calls, user mode vs kernel mode, and the syscall lifecycle.',
  learningObjectives: [
    'Define User Space (Ring 3) versus Kernel Space (Ring 0) and why CPUs enforce hardware privilege rings.',
    'Trace the complete 8-step lifecycle of a system call from user application to physical disk and back.',
    'Distinguish between high-level library functions (printf, fopen) and true kernel system calls (write, openat).',
    'Understand core POSIX system calls: open(), read(), write(), close(), fork(), and execve().',
    'Diagnose application-kernel interactions using tools like `strace` and understand memory protection faults.'
  ],
  scenes: [
    {
      id: 's3-scene-1',
      sceneNumber: 1,
      title: 'Build Kernel Architecture Layers',
      subtitle: 'Construct the architectural stack from physical silicon up to running user applications.',
      steps: [
        {
          stepNumber: 1,
          title: 'Layer 1: Physical Hardware',
          badge: 'Physical Substrate',
          shortDesc: 'The bottom layer: CPU, RAM, Disk, NIC, and physical devices.',
          explanation: 'At the bottom of the architecture sits the physical computer hardware. It includes the CPU (with hardware MMU and execution registers), RAM, persistent block storage, network controllers, and I/O buses. Hardware provides the physical execution capabilities, but cannot safely govern concurrent software on its own.',
          realWorldExample: 'A physical server blade with 128 CPU cores and 512GB of ECC RAM in an AWS datacenter.',
          technicalDetails: [
            'CPUs feature hardware privilege modes (x86_64 Rings 0 through 3; ARM Exception Levels EL0 to EL3).',
            'Memory Management Unit (MMU) handles virtual-to-physical address translation via CR3 register.',
            'Direct Memory Access (DMA) engines transfer bytes directly between devices and RAM.'
          ],
          commands: [
            { cmd: 'lshw -C cpu,memory,storage -short', explanation: 'List core hardware classes on the motherboard.', output: 'H/W path        Device     Class          Description\n/0/4                       processor      AMD EPYC 7763 64-Core Processor\n/0/1000                    memory         128GiB System Memory\n/0/100/1.1/0    /dev/nvme0 storage        Samsung PM9A3 NVMe SSD' }
          ],
          activeComponentIds: ['hardware_layer'],
          activeConnectionIds: []
        },
        {
          stepNumber: 2,
          title: 'Layer 2: The Linux Kernel Space (Ring 0)',
          badge: 'Supervisor Privileges',
          shortDesc: 'Place the monolithic Linux kernel directly above the hardware in CPU Ring 0.',
          explanation: 'The Linux kernel is introduced directly above hardware. The CPU boots into Kernel Mode (Ring 0), granting the kernel unrestricted access to all CPU instructions, hardware registers, interrupt vectors, and memory pages. It houses the process scheduler, virtual memory manager, filesystem drivers, and network stack.',
          realWorldExample: 'The Linux kernel memory space (`0xffff800000000000` to `0xffffffffffffffff`) inaccessible to user applications.',
          technicalDetails: [
            'Executes with full hardware privileges: can disable interrupts (`cli`) and reprogram page tables.',
            'Contains all hardware device drivers in a monolithic design.',
            'Monitors and controls every hardware interrupt and exception.'
          ],
          commands: [
            { cmd: 'cat /proc/sys/kernel/osrelease', explanation: 'Read the currently running kernel release string.', output: '6.8.0-45-generic' }
          ],
          activeComponentIds: ['hardware_layer', 'kernel_subsystems'],
          activeConnectionIds: ['kernel-hardware']
        },
        {
          stepNumber: 3,
          title: 'Layer 3: The System Call Interface (SCI) Gateway',
          badge: 'Privilege Gateway',
          shortDesc: 'The secure hardware-enforced boundary separating kernel space from user space.',
          explanation: 'Applications cannot simply jump into kernel memory addresses—the CPU would immediately halt with a General Protection Fault (`#GP`). The System Call Interface (SCI) provides the only legitimate gate. Applications load parameters into CPU registers and execute the `syscall` assembly instruction, which securely switches the CPU to Ring 0.',
          realWorldExample: 'When Python reads a file, it passes through the SCI via syscall number `0` (`sys_read`) on x86_64.',
          technicalDetails: [
            'x86_64 architecture uses the `syscall` instruction; x86_32 uses software interrupt `int 0x80`.',
            'Syscall numbers are placed in register `%rax`; arguments placed in `%rdi`, `%rsi`, `%rdx`, `%r10`, `%r8`, `%r9`.',
            'The kernel validates every pointer argument to prevent user space from tricking the kernel into reading kernel memory.'
          ],
          commands: [
            { cmd: 'man 2 intro', explanation: 'Read the manual page introducing Linux System Calls and section 2 conventions.', output: 'INTRO(2)                   Linux Programmer\'s Manual                  INTRO(2)\nNAME\n       intro - introduction to system calls\nDESCRIPTION\n       Section 2 of the manual describes the Linux system calls...' }
          ],
          activeComponentIds: ['hardware_layer', 'kernel_subsystems', 'syscall_interface'],
          activeConnectionIds: ['kernel-hardware', 'sci-kernel']
        },
        {
          stepNumber: 4,
          title: 'Layer 4: System Libraries & Shell (User Space)',
          badge: 'POSIX Wrapper Layer',
          shortDesc: 'Introduce the GNU C Library (glibc) and command shells in unprivileged User Space.',
          explanation: 'Above the system call gateway sits the standard C library (`glibc`) and the system shell (Bash). Glibc provides developer-friendly C functions (e.g. `fopen()`, `malloc()`, `printf()`) that package arguments, invoke the low-level `syscall` instruction, and translate kernel error codes into `errno`.',
          realWorldExample: 'A single high-level C `printf("Hello\\n")` library call internally buffers text and issues a `write(1, "Hello\\n", 6)` syscall.',
          technicalDetails: [
            'Runs entirely in CPU Ring 3 (User Mode) with restricted privileges.',
            'Translates negative return codes (like `-EACCES`) into `errno = 13` ("Permission denied").',
            'Implements user-space memory allocators (`ptmalloc` inside `malloc()` and `free()`).'
          ],
          commands: [
            { cmd: 'ldd $(which bash)', explanation: 'View the shared C libraries that the Bash shell links against.', output: '\tlinux-vdso.so.1 (0x00007ffce4dfe000)\n\tlibtinfo.so.6 => /lib/x86_64-linux-gnu/libtinfo.so.6 (0x00007f98d41cf000)\n\tlibc.so.6 => /lib/x86_64-linux-gnu/libc.so.6 (0x00007f98d3fa6000)\n\t/lib64/ld-linux-x86-64.so.2' }
          ],
          activeComponentIds: ['hardware_layer', 'kernel_subsystems', 'syscall_interface', 'glibc_libs'],
          activeConnectionIds: ['kernel-hardware', 'sci-kernel', 'libs-sci']
        },
        {
          stepNumber: 5,
          title: 'Layer 5: User Applications & The Complete Architecture',
          badge: 'Complete Stack',
          shortDesc: 'Web servers, databases, containers, and CLI programs running in protected User Space.',
          explanation: 'At the top of the architecture are user applications: Nginx, Docker, PostgreSQL, Python, and developer tools. Every program runs in its own private virtual memory space in Ring 3. If an application crashes or runs out of memory, only that single process dies—the Linux kernel and other processes continue running unaffected.',
          realWorldExample: 'Your Nginx web server handling 10,000 concurrent user requests safely separated from the MySQL database process.',
          technicalDetails: [
            'Final Architecture: User Applications → Libraries/Shell → System Calls → Linux Kernel → Hardware.',
            'Process isolation is guaranteed by the CPU MMU and kernel Page Tables.',
            'Every layer has a distinct responsibility and clean communication protocol.'
          ],
          commands: [
            { cmd: 'ps -e -o pid,comm,stat | grep -E "nginx|postgres|docker" | head -n 5 || ps -ef | head -n 5', explanation: 'List user applications executing in User Space.', output: '  PID COMMAND         STAT\n 1204 nginx           S\n 1205 nginx           S\n 1480 dockerd         Sl\n 2102 containerd      Sl' }
          ],
          activeComponentIds: ['hardware_layer', 'kernel_subsystems', 'syscall_interface', 'glibc_libs', 'user_apps'],
          activeConnectionIds: ['kernel-hardware', 'sci-kernel', 'libs-sci', 'apps-libs']
        }
      ]
    },
    {
      id: 's3-scene-2',
      sceneNumber: 2,
      title: 'The System Call Lifecycle: Reading a File',
      subtitle: 'Follow the 8 exact steps of a file read from Python/C application to physical NVMe disk and back.',
      steps: [
        {
          stepNumber: 1,
          title: 'Step 1: Application Calls File Read Function',
          badge: 'User Space (Ring 3)',
          shortDesc: 'A user application (e.g. Python script or web server) requests to read 1024 bytes.',
          explanation: 'Our application needs to read configuration data from `/etc/hosts`. The program calls a standard programming language function, such as `data = file.read(1024)` in Python or `read(fd, buffer, 1024)` in C. The application is running in unprivileged User Space (Ring 3).',
          realWorldExample: 'A microservice loading an API database connection string from `/app/config.json`.',
          technicalDetails: [
            'Application allocates a memory buffer in its private virtual heap memory.',
            'The file descriptor `fd` (an integer index into the process open-file table) is supplied.',
            'Execution is currently within the application binary in User Mode.'
          ],
          commands: [
            { cmd: 'cat /etc/hosts', explanation: 'Executing cat which reads file blocks using read() system calls.', output: '127.0.0.1 localhost\n127.0.1.1 prod-server-01' }
          ],
          activeComponentIds: ['user_apps'],
          activeConnectionIds: []
        },
        {
          stepNumber: 2,
          title: 'Step 2: glibc Library Wraps the Call',
          badge: 'User Space (Ring 3)',
          shortDesc: 'The C runtime library prepares CPU registers for the system call.',
          explanation: 'The application call enters `glibc` (the GNU C Library). Glibc provides the architecture-specific glue: it places the syscall identifier for read (`0` on x86_64) into CPU register `%rax`, places the file descriptor `fd` into `%rdi`, the buffer pointer into `%rsi`, and the byte count `1024` into `%rdx`.',
          realWorldExample: 'glibc hides architecture differences: on ARM64 the syscall number goes into register `w8`, on x86_64 it goes into `rax`.',
          technicalDetails: [
            'Prepares register parameters per System V AMD64 ABI specification.',
            'Handles thread safety and signals (like restarting interrupted syscalls `EINTR`).',
            'No kernel code has executed yet; CPU is still in User Mode.'
          ],
          commands: [
            { cmd: 'objdump -d /lib/x86_64-linux-gnu/libc.so.6 | grep -A 4 "<read>:" | head -n 5', explanation: 'Inspect the actual assembly instructions of the read wrapper function.', output: '0000000000114980 <read>:\n  114980: b8 00 00 00 00       mov    $0x0,%eax\n  114985: 0f 05                syscall \n  114987: 48 3d 00 f0 ff ff    cmp    $0xfffffffffffff000,%rax' }
          ],
          activeComponentIds: ['user_apps', 'glibc_libs'],
          activeConnectionIds: ['apps-libs'],
          flowPackets: [
            { from: 'user_apps', to: 'glibc_libs', label: 'Call read(fd, buf, 1024)' }
          ]
        },
        {
          stepNumber: 3,
          title: 'Step 3: CPU Executes `syscall` Instruction',
          badge: 'Privilege Transition',
          shortDesc: 'Hardware instruction triggers controlled privilege elevation to Ring 0.',
          explanation: 'glibc executes the machine instruction `syscall`. The CPU hardware immediately saves the current Program Counter (RIP) and flags into CPU registers, switches the privilege level from Ring 3 (User) to Ring 0 (Kernel), and jumps directly to the kernel\'s pre-configured entry point address stored in the `MSR_LSTAR` register (`system_call_entry`).',
          realWorldExample: 'The CPU privilege ring transition happens in under 50 nanoseconds on modern processors.',
          technicalDetails: [
            'The application cannot specify any arbitrary jump address; only the kernel-registered handler is executed.',
            'CPU switches from the process user stack pointer to the process kernel stack pointer.',
            'Privilege elevation is atomic and fully enforced by CPU hardware logic.'
          ],
          commands: [
            { cmd: 'strace -e trace=read ls /etc/hosts', explanation: 'Trace the exact read syscall as captured by strace.', output: 'read(3, "127.0.0.1 localhost\\n127.0.1.1 "..., 1024) = 48' }
          ],
          activeComponentIds: ['glibc_libs', 'syscall_interface'],
          activeConnectionIds: ['libs-sci'],
          flowPackets: [
            { from: 'glibc_libs', to: 'syscall_interface', label: 'CPU instruction: syscall (sys_read)' }
          ]
        },
        {
          stepNumber: 4,
          title: 'Step 4: Kernel Mode Activated (Ring 0)',
          badge: 'Kernel Space (Ring 0)',
          shortDesc: 'The Linux kernel takes control of the CPU with supervisor permissions.',
          explanation: 'The CPU is now in Kernel Mode (Ring 0). The kernel dispatch routine inspects register `%rax` (`0`), looks up entry `0` in the System Call Table (`sys_call_table`), and invokes the kernel function `sys_read(fd, buf, count)`. The kernel is now executing on behalf of the user process.',
          realWorldExample: 'The kernel is now executing C code inside the Linux kernel core with full hardware visibility.',
          technicalDetails: [
            'Kernel saves all general-purpose registers to the kernel stack (creates a `struct pt_regs`).',
            'Enforces stack boundary guards to prevent kernel stack overflows.',
            'Begins validation of caller parameters.'
          ],
          commands: [
            { cmd: 'grep -E "__x64_sys_read" /proc/kallsyms', explanation: 'Find the symbol address of the read system call inside the loaded kernel.', output: 'ffffffff812a4500 T __x64_sys_read' }
          ],
          activeComponentIds: ['syscall_interface', 'kernel_subsystems'],
          activeConnectionIds: ['sci-kernel'],
          flowPackets: [
            { from: 'syscall_interface', to: 'kernel_subsystems', label: 'Dispatch __x64_sys_read' }
          ]
        },
        {
          stepNumber: 5,
          title: 'Step 5: Permission & Security Checks',
          badge: 'Kernel Space (Ring 0)',
          shortDesc: 'Kernel verifies file descriptor validity, read permissions, and security policies.',
          explanation: 'The kernel looks up file descriptor `fd` in the process\'s file table (`task_struct->files`). It verifies that the file was opened with read mode (`O_RDONLY` or `O_RDWR`), verifies that user memory buffer pointer `buf` is writable and lies entirely within user space address space, and queries Linux Security Modules (SELinux / AppArmor).',
          realWorldExample: 'If a non-root program tries to read `/etc/shadow`, the kernel halts right here and returns `-EACCES` without ever touching the disk.',
          technicalDetails: [
            '`access_ok(buf, count)` checks that user buffer does not point into kernel memory (preventing Meltdown/Spectre exploitation).',
            'Checks LSM hooks: `security_file_permission()`.',
            'Checks file offset position pointer.'
          ],
          commands: [
            { cmd: 'cat /etc/shadow 2>&1', explanation: 'Observing the kernel permission enforcement rejecting an unauthorized read.', output: 'cat: /etc/shadow: Permission denied' }
          ],
          activeComponentIds: ['kernel_subsystems'],
          activeConnectionIds: []
        },
        {
          stepNumber: 6,
          title: 'Step 6: VFS Queries Page Cache & Storage Driver',
          badge: 'Kernel Space (Ring 0)',
          shortDesc: 'Virtual File System checks RAM Page Cache; on a miss, orders the NVMe driver to fetch blocks.',
          explanation: 'The kernel passes the request to the Virtual File System (VFS), which delegates to the filesystem driver (e.g., ext4). The driver checks the RAM Page Cache. If the file blocks are already in RAM, it copies them immediately. If not (a cache miss), the kernel constructs a block I/O request (`struct bio`), and the NVMe driver commands the SSD controller over PCIe via DMA.',
          realWorldExample: 'Linux utilizes unused RAM as Page Cache. Frequently read files (like shared libraries) are read directly from memory at 60GB/s.',
          technicalDetails: [
            'Page Cache check: `find_get_page()`.',
            'If cache miss occurs, process state changes from Running (`TASK_RUNNING`) to Uninterruptible Sleep (`TASK_UNINTERRUPTIBLE` / `D` state) while waiting for disk I/O.',
            'NVMe controller copies blocks into RAM and fires a hardware interrupt when complete.'
          ],
          commands: [
            { cmd: 'cat /proc/meminfo | grep -E "Cached|Buffers"', explanation: 'View current size of the kernel Page Cache holding disk files in RAM.', output: 'Buffers:              184120 kB\nCached:              5412900 kB' }
          ],
          activeComponentIds: ['kernel_subsystems', 'hardware_layer'],
          activeConnectionIds: ['kernel-hardware'],
          flowPackets: [
            { from: 'kernel_subsystems', to: 'hardware_layer', label: 'NVMe Driver: Fetch Block LBA 48102' },
            { from: 'hardware_layer', to: 'kernel_subsystems', label: 'DMA Transfer Complete (IRQ fired)' }
          ]
        },
        {
          stepNumber: 7,
          title: 'Step 7: Data Copied to User Space Buffer & Mode Switch',
          badge: 'Privilege Transition',
          shortDesc: 'Kernel safely copies bytes to user space and executes `sysret` back to Ring 3.',
          explanation: 'The kernel uses the safe function `copy_to_user()` to copy the requested 1024 bytes from the kernel page cache into the application\'s private memory buffer. It sets the return value in register `%rax` to `1024` (number of bytes read), restores user registers, and executes the CPU instruction `sysret`. The CPU privilege drops back to User Mode (Ring 3).',
          realWorldExample: 'The transition back to User Mode restores the exact state where the user process paused.',
          technicalDetails: [
            '`copy_to_user()` safely handles potential page faults if user buffer was swapped out.',
            '`sysret` (or `iretq`) atomically switches CPU privilege level back to Ring 3.',
            'Process state returns to `TASK_RUNNING` on the CPU scheduler runqueue.'
          ],
          commands: [
            { cmd: 'grep -i "sysret" /proc/cpuinfo | head -n 1 || echo "Hardware sysret supported"', explanation: 'Verify CPU hardware support for fast syscall return instructions.', output: 'flags: ... syscall ... sysret ...' }
          ],
          activeComponentIds: ['kernel_subsystems', 'syscall_interface', 'glibc_libs'],
          activeConnectionIds: ['sci-kernel', 'libs-sci'],
          flowPackets: [
            { from: 'kernel_subsystems', to: 'glibc_libs', label: 'copy_to_user(buf, data, 1024) -> sysret (Ring 0 -> Ring 3)' }
          ]
        },
        {
          stepNumber: 8,
          title: 'Step 8: Application Receives Data & Resumes',
          badge: 'User Space (Ring 3)',
          shortDesc: 'The application receives the data buffer and continues running business logic.',
          explanation: 'Control returns to glibc, which returns `1024` to the calling application. The Python or C program inspects the data, parses the configuration, or displays text on the screen. The entire 8-step journey took less than 50 microseconds. Total security, memory protection, and hardware abstraction were preserved.',
          realWorldExample: 'Your text editor displays the contents of `/etc/hosts` in the editor window.',
          technicalDetails: [
            'If 0 is returned, it signifies End Of File (EOF).',
            'If -1 is returned, glibc copies the kernel error code into `errno` and returns -1 to caller.',
            'The file descriptor remains open and ready for subsequent `read()` or `close()` operations.'
          ],
          commands: [
            { cmd: 'head -n 2 /etc/hosts', explanation: 'Demonstrating successful end-to-end file reading output.', output: '127.0.0.1 localhost\n127.0.1.1 ubuntu-server' }
          ],
          activeComponentIds: ['user_apps'],
          activeConnectionIds: [],
          flowPackets: [
            { from: 'glibc_libs', to: 'user_apps', label: 'Return 1024 bytes (Success)' }
          ]
        }
      ]
    },
    {
      id: 's3-scene-3',
      sceneNumber: 3,
      title: 'User Mode (Ring 3) vs Kernel Mode (Ring 0)',
      subtitle: 'Compare CPU execution privilege rings and see what happens when programs misbehave.',
      steps: [
        {
          stepNumber: 1,
          title: 'The Two Privilege Worlds',
          badge: 'CPU Protection Rings',
          shortDesc: 'Modern x86_64 processors provide 4 rings, but Linux uses Ring 0 (Kernel) and Ring 3 (User).',
          explanation: 'To maintain absolute system stability, the CPU hardware enforces privilege rings. User applications are confined to Ring 3 (User Mode), while the Linux kernel executes in Ring 0 (Kernel/Supervisor Mode). Rings 1 and 2 are unused in Linux.',
          realWorldExample: 'A web browser tab running malicious JavaScript cannot read your SSH private keys or corrupt kernel memory because the CPU physically denies unprivileged reads of Ring 0 pages.',
          technicalDetails: [
            'Current Privilege Level (CPL) is stored in the bottom 2 bits of the CPU `%cs` code segment register.',
            'Ring 3 (CPL = 3): Restricted instruction set. Cannot execute `hlt`, `cli`, `in`, `out`, `mov %cr3`.',
            'Ring 0 (CPL = 0): Unrestricted instruction set. Full control over physical memory, interrupts, and I/O.'
          ],
          commands: [
            { cmd: 'uname -m', explanation: 'Check hardware architecture enforcing CPU privilege rings.', output: 'x86_64' }
          ],
          activeComponentIds: ['user_apps', 'kernel_subsystems'],
          activeConnectionIds: []
        },
        {
          stepNumber: 2,
          title: 'User Mode: Safe & Isolated Sandbox',
          badge: 'Ring 3 Characteristics',
          shortDesc: 'Applications run here. Memory is virtualized; hardware is abstracted.',
          explanation: 'In User Mode, applications run in an isolated virtual sandbox. An application cannot see the physical memory of another process or the kernel. It cannot access raw disk sectors or send raw packets to the network card without asking the kernel.',
          realWorldExample: 'If a Node.js server experiences an unhandled exception or memory out-of-bounds error, it terminates with a stack trace. The Linux kernel, database, and all other services keep running smoothly.',
          technicalDetails: [
            'Virtual address space is bounded (typically `0x0000000000000000` to `0x00007fffffffffff`).',
            'No access to hardware I/O ports or physical page frames.',
            'Processes communicate through kernel IPC (pipes, sockets, shared memory).'
          ],
          commands: [
            { cmd: 'cat /proc/self/maps | head -n 5', explanation: 'View the virtual memory mappings of the current user-space process.', output: '55b2d8e00000-55b2d8e08000 r--p 00000000 08:02 131075 /usr/bin/cat\n55b2d8e08000-55b2d8e12000 r-xp 00008000 08:02 131075 /usr/bin/cat' }
          ],
          activeComponentIds: ['user_apps'],
          activeConnectionIds: []
        },
        {
          stepNumber: 3,
          title: 'Kernel Mode: Absolute Authority',
          badge: 'Ring 0 Characteristics',
          shortDesc: 'The kernel runs with supreme privileges to manage hardware and enforce system rules.',
          explanation: 'In Kernel Mode, code runs with zero restrictions. It can write to any physical RAM address, program interrupt controllers, configure network packet ring buffers, and control CPU frequency. Because it has absolute power, any bug or null-pointer dereference in kernel code causes a Kernel Panic, freezing the computer.',
          realWorldExample: 'Third-party proprietary GPU drivers (like NVIDIA drivers) run in Ring 0. If a GPU driver crashes in kernel space, the entire server crashes.',
          technicalDetails: [
            'Kernel memory spans `0xffff800000000000` to `0xffffffffffffffff`.',
            'Full access to all physical hardware registers, PCI configuration space, and ACPI tables.',
            'Directly handles CPU hardware interrupts and page faults.'
          ],
          commands: [
            { cmd: 'dmesg -l err,crit', explanation: 'Inspect the kernel ring buffer for critical kernel-level hardware or driver errors.', output: '[    2.412091] ACPI Error: AE_NOT_FOUND, During name lookup (20230628/psobject-220)' }
          ],
          activeComponentIds: ['kernel_subsystems'],
          activeConnectionIds: []
        },
        {
          stepNumber: 4,
          title: 'What Happens During an Unauthorized Operation?',
          badge: 'Hardware Protection Fault',
          shortDesc: 'See what happens when a user application tries to execute privileged instructions directly.',
          explanation: 'What if a malicious or broken user-space program executes the privileged assembly instruction `cli` (clear interrupts) or tries to read physical memory address `0x00000000`? The CPU hardware immediately detects that CPL = 3, refuses to execute the instruction, and triggers a CPU Exception (Vector 13: General Protection Fault or Vector 14: Page Fault).',
          realWorldExample: 'The Linux kernel handles the CPU exception, notes that the process violated protection rules, sends `SIGSEGV` (Signal 11), and generates a core dump.',
          technicalDetails: [
            'Hardware detects privilege violation in less than 1 CPU clock cycle.',
            'The kernel\'s `do_page_fault()` or `do_general_protection()` handler executes.',
            'Kernel logs `segfault at ... error 4 in app` and cleanly reclaims the process\'s RAM.'
          ],
          commands: [
            { cmd: 'python3 -c "import ctypes; ctypes.string_at(0)" 2>&1', explanation: 'Deliberately causing a null-pointer memory protection violation in Python.', output: 'Segmentation fault (core dumped)' }
          ],
          activeComponentIds: ['user_apps', 'kernel_subsystems'],
          activeConnectionIds: ['kernel-hardware'],
          flowPackets: [
            { from: 'user_apps', to: 'kernel_subsystems', label: 'CPU Trap: General Protection Fault (#GP)' }
          ]
        }
      ]
    }
  ],
  commonMistakes: [
    {
      mistake: 'Confusing C library functions (like printf or fopen) with actual system calls',
      correction: '`printf()` and `fopen()` are C library functions in User Space. They buffer data and eventually call true kernel system calls like `write()` and `openat()`.',
      why: 'A single `printf()` call might make zero system calls (if output is buffered) or one system call when flushed.'
    },
    {
      mistake: 'Thinking every program runs with the same CPU privileges',
      correction: 'The CPU hardware strictly enforces privilege rings: User applications run in Ring 3 (restricted); only the Linux kernel runs in Ring 0 (supervisor).',
      why: 'Students often believe running a program with `sudo` gives it Kernel Mode privileges. `sudo` gives UID 0 (root user) in Ring 3, NOT kernel execution in Ring 0!'
    },
    {
      mistake: 'Believing system calls are slow and should always be avoided',
      correction: 'While mode transitions have a small cost (nanoseconds), system calls are the only safe way to perform I/O. Modern Linux uses fast `vDSO` for time queries to eliminate mode switches entirely.',
      why: 'vDSO maps a read-only page of kernel data (like the current clock time) directly into user space so `gettimeofday()` requires zero context switches.'
    }
  ],
  knowledgeCheck: [
    {
      id: 's3-q1',
      question: 'Which CPU privilege ring do standard user applications like Nginx, Python, and Bash execute in on Linux?',
      options: [
        'Ring 0 (Supervisor)',
        'Ring 1 (Device Driver)',
        'Ring 2 (Operating System Service)',
        'Ring 3 (User Mode)'
      ],
      correctIndex: 3,
      explanation: 'Linux uses Ring 3 for all user space processes (including root processes) and Ring 0 exclusively for the Linux kernel and its core drivers.'
    },
    {
      id: 's3-q2',
      question: 'What happens when a user space application attempts to access a raw physical memory address directly without a system call?',
      options: [
        'The CPU immediately grants temporary Ring 0 privileges',
        'The CPU Memory Management Unit (MMU) triggers a hardware fault, and the kernel terminates the process with a Segmentation Fault (SIGSEGV)',
        'The application writes to the BIOS chip instead',
        'The request is queued until the next system reboot'
      ],
      correctIndex: 1,
      explanation: 'The CPU hardware checks privilege and page table validity. If an unprivileged process accesses unauthorized memory, the MMU fires a page fault exception, and the kernel kills it with a SIGSEGV.'
    },
    {
      id: 's3-q3',
      question: 'What Linux tool allows an engineer to inspect all system calls made by a running process in real time?',
      options: [
        'top',
        'strace',
        'df',
        'chmod'
      ],
      correctIndex: 1,
      explanation: '`strace` intercepts and records the system calls called by a process and the signals received by a process, making it the premier tool for debugging user-kernel interactions.'
    }
  ],
  practicalAssignment: {
    title: 'System Call Tracing and Privilege Boundary Analysis',
    scenario: 'You are investigating why a command-line utility is failing to open a file. You must use `strace` to trace the exact system call sequence and observe user-to-kernel boundary crossings.',
    tasks: [
      'Trace the system calls executed by `ls /etc/hosts` using `strace -c ls /etc/hosts` to view a summary table of syscall counts and execution times.',
      'Filter for file-related system calls (`openat`, `read`, `close`) using `strace -e trace=openat,read,close cat /etc/resolv.conf`.',
      'Inspect the architecture system call numbers available on your machine using `ausyscall --dump | head -n 10` or `man 2 syscalls`.',
      'Intentionally trigger a Segmentation Fault in a test script and inspect the exit signal received from the kernel.'
    ],
    deliverable: 'A recorded terminal transcript showing the syscall frequency breakdown from `strace -c` and the exact `openat` and `read` file descriptor lifecycle.',
    expectedCommand: 'strace -c ls /etc/hosts && strace -e trace=openat,read cat /etc/hosts'
  }
};

import { SubtopicData, ComponentDetail } from './types';

export const subtopic1Components: Record<string, ComponentDetail> = {
  monitor: {
    id: 'monitor',
    name: 'Display / Monitor',
    layer: 'hardware',
    whatItDoes: 'Visual output peripheral that renders pixels sent from the GPU or display controller.',
    whyNeeded: 'Provides visual feedback to the human user for text terminals, status logs, and graphical interfaces.',
    realWorldExample: 'Displays HDMI/DisplayPort output or serial console output during an operating system boot.',
    keySpecs: ['1920x1080 to 4K resolution', '60Hz to 144Hz refresh rate', 'HDMI / DP / USB-C interface'],
    diagnosticCommand: 'xrandr || lspci -v | grep -i vga'
  },
  cpu: {
    id: 'cpu',
    name: 'Central Processing Unit (CPU)',
    layer: 'hardware',
    whatItDoes: 'The computational brain that fetches, decodes, and executes machine instructions (arithmetic, logic, flow control).',
    whyNeeded: 'Without a CPU, no code can run. It drives the instruction pipeline and hardware interrupts.',
    realWorldExample: 'An AMD EPYC or Intel Xeon executing billions of instructions per second in an enterprise Linux server.',
    keySpecs: ['x86_64 / ARM64 architecture', 'Clock speed: 2.5GHz - 4.5GHz', 'L1/L2/L3 hardware caches'],
    diagnosticCommand: 'lscpu'
  },
  ram: {
    id: 'ram',
    name: 'Random Access Memory (RAM)',
    layer: 'hardware',
    whatItDoes: 'High-speed, byte-addressable volatile memory holding active program code, kernel data structures, and working data.',
    whyNeeded: 'Storage (SSD/HDD) is thousands of times too slow for real-time CPU instruction execution. RAM bridges the speed gap.',
    realWorldExample: 'Linux page cache keeping hot database pages in DDR5 RAM to avoid disk I/O penalties.',
    keySpecs: ['Bandwidth: 50+ GB/s', 'Latency: ~60ns', 'Volatile (data vanishes on power loss)'],
    diagnosticCommand: 'free -h && cat /proc/meminfo'
  },
  storage: {
    id: 'storage',
    name: 'Non-Volatile Storage (NVMe / SSD / HDD)',
    layer: 'hardware',
    whatItDoes: 'Persistent block storage device preserving the operating system, configurations, application binaries, and user data across reboots.',
    whyNeeded: 'RAM loses all state when power cuts; non-volatile storage retains persistent filesystems like ext4, xfs, and btrfs.',
    realWorldExample: 'A PCIe 4.0 NVMe drive holding `/` (root filesystem), Docker image layers, and `/var/log` audit records.',
    keySpecs: ['Sequential read: 3500-7000 MB/s', 'Persistent NAND flash / magnetic platter', 'Block device (/dev/nvme0n1)'],
    diagnosticCommand: 'lsblk && df -hT'
  },
  peripherals: {
    id: 'peripherals',
    name: 'Input Peripherals (Keyboard & Mouse)',
    layer: 'hardware',
    whatItDoes: 'Input devices generating electrical interrupt signals (IRQ) when keys are pressed or movements detected.',
    whyNeeded: 'Allows operators and developers to supply commands, write code, and control applications.',
    realWorldExample: 'Typing `sudo systemctl restart nginx` sends USB HID scan codes translated by the Linux input subsystem into ASCII/UTF-8.',
    keySpecs: ['USB HID protocol', 'Hardware interrupts (IRQ 1)', 'Character device interface (/dev/input/event*)'],
    diagnosticCommand: 'lsusb && cat /proc/interrupts | grep -i i8042'
  },
  motherboard: {
    id: 'motherboard',
    name: 'Motherboard & System Bus (PCB)',
    layer: 'hardware',
    whatItDoes: 'Printed circuit board hosting high-speed interconnect buses (PCIe, QPI/UPI, DDR memory channels, DMI).',
    whyNeeded: 'Physically binds and electrically synchronizes the CPU, memory, storage controllers, and I/O chips.',
    realWorldExample: 'Server motherboard with dual-socket CPUs, PCIe Gen 5 lanes, and an IPMI Baseboard Management Controller (BMC).',
    keySpecs: ['PCIe 5.0 lanes', 'Dual/Quad memory channels', 'System chipset & clock generators'],
    diagnosticCommand: 'dmidecode -t baseboard'
  },
  os_core: {
    id: 'os_core',
    name: 'Operating System (Kernel & Subsystems)',
    layer: 'kernel',
    whatItDoes: 'Arbitrates hardware resources, enforces security boundaries, manages concurrency, and abstracts raw devices behind clean interfaces.',
    whyNeeded: 'Without an OS, every single application would need custom drivers for every disk, network card, and CPU model.',
    realWorldExample: 'The Linux kernel coordinating memory allocation, thread scheduling, and disk I/O across thousands of containers.',
    keySpecs: ['Monolithic with modular drivers', 'Preemptive multitasking', 'POSIX compliant API'],
    diagnosticCommand: 'uname -a'
  }
};

export const subtopic1Data: SubtopicData = {
  id: 'subtopic-1',
  number: 1,
  title: 'What is Linux and OS Architecture',
  tagline: 'Understand the physical computer, hardware-software boundaries, and why operating systems exist.',
  learningObjectives: [
    'Define what a computer is: an input-processing-output machine executing binary instructions.',
    'Differentiate hardware components (CPU, RAM, Storage, I/O) and their physical operational roles.',
    'Explain the role of software as instructions directing hardware behavior.',
    'Understand why an operating system is indispensable: resource multiplexing, abstraction, and protection.',
    'Trace how application requests travel across the User → App → OS → Hardware stack.'
  ],
  scenes: [
    {
      id: 's1-scene-1',
      sceneNumber: 1,
      title: 'Build a Computer from Scratch',
      subtitle: 'Construct the physical computer layer by layer and examine how components interoperate.',
      steps: [
        {
          stepNumber: 1,
          title: 'Display Monitor & Visual Output',
          badge: 'Output Peripheral',
          shortDesc: 'Start with the display interface where humans observe computing outcomes.',
          explanation: 'Before computations are visible, a computer requires an output sink. A monitor receives digital video signals (HDMI, DisplayPort) from a display controller and rasterizes pixels to communicate state to the human operator.',
          realWorldExample: 'When you attach an HDMI cable to a home lab server, the monitor renders the Linux virtual terminal (`tty1`) asking for login.',
          technicalDetails: [
            'Display controllers map framebuffers in RAM to electrical pixel clocks.',
            'In Linux, text consoles are driven by the DRM/KMS (Direct Rendering Manager / Kernel Mode Setting) subsystem.',
            'Embedded servers can run headless without any monitor, using SSH or serial console instead.'
          ],
          commands: [
            { cmd: 'lspci | grep -i vga', explanation: 'Identify the graphics controller attached to your PCI bus.', output: '00:02.0 VGA compatible controller: Intel Corporation UHD Graphics' }
          ],
          activeComponentIds: ['monitor'],
          activeConnectionIds: []
        },
        {
          stepNumber: 2,
          title: 'Introduce the Central Processing Unit (CPU)',
          badge: 'Compute Engine',
          shortDesc: 'Add the arithmetic logic unit and registers that execute machine code.',
          explanation: 'The CPU is the central computational engine. It operates on an endless Fetch-Decode-Execute cycle, pulling binary machine instructions from memory, computing results in registers, and coordinating hardware interrupts.',
          realWorldExample: 'Your server CPU running at 3.2 GHz executes roughly 3.2 billion clock cycles per second per core, crunching calculations and evaluating branch logic.',
          technicalDetails: [
            'Contains Arithmetic Logic Units (ALUs), Floating Point Units (FPUs), and hardware registers.',
            'Modern CPUs implement multiple privilege rings (Ring 0 for Kernel, Ring 3 for User applications).',
            'Features multi-level L1, L2, and L3 caches operating at picosecond latency.'
          ],
          commands: [
            { cmd: 'lscpu', explanation: 'Display detailed architecture, core count, cache sizes, and CPU flags.', output: 'Architecture: x86_64\nCPU(s): 8\nModel name: Intel(R) Core(TM) i7\nL3 cache: 12 MiB' }
          ],
          activeComponentIds: ['monitor', 'cpu'],
          activeConnectionIds: ['cpu-monitor']
        },
        {
          stepNumber: 3,
          title: 'Add Random Access Memory (RAM)',
          badge: 'Primary Storage',
          shortDesc: 'Introduce high-speed, volatile byte-addressable working memory.',
          explanation: 'The CPU cannot execute code directly from persistent disks at high speed. RAM provides fast, volatile storage directly accessible by the CPU over memory channels. Operating system kernels, running processes, and temporary data reside here.',
          realWorldExample: 'When you launch an application like Nginx or a Python script, its executable binary code and heap memory are loaded into RAM.',
          technicalDetails: [
            'RAM access time is approximately 50-80 nanoseconds, compared to 10-100 microseconds for NVMe SSDs.',
            'RAM is organized into 4KB pages in modern x86_64 architectures managed via Page Tables.',
            'Volatile: all contents are immediately erased when power is disconnected.'
          ],
          commands: [
            { cmd: 'free -h', explanation: 'View total, used, free, and cached physical memory.', output: '              total        used        free      shared  buff/cache   available\nMem:           15Gi       3.2Gi       8.4Gi       210Mi       4.1Gi        12Gi' }
          ],
          activeComponentIds: ['monitor', 'cpu', 'ram'],
          activeConnectionIds: ['cpu-monitor', 'cpu-ram']
        },
        {
          stepNumber: 4,
          title: 'Add Persistent Storage (SSD / NVMe)',
          badge: 'Secondary Storage',
          shortDesc: 'Provide non-volatile block storage to preserve files across power cycles.',
          explanation: 'Because RAM loses state on power loss, a persistent secondary storage medium is essential. Solid State Drives (SSDs) and NVMe storage use non-volatile NAND flash memory to store the OS kernel, file systems, logs, and database records.',
          realWorldExample: 'When you reboot a Linux server, the Linux kernel image `/boot/vmlinuz` is read from NVMe storage into RAM.',
          technicalDetails: [
            'Storage devices expose raw sectors or blocks (typically 512 bytes or 4096 bytes) to the OS.',
            'Managed via storage protocols like NVMe over PCIe or SATA over AHCI.',
            'Organized into partitions holding structured filesystems (ext4, xfs, btrfs, zfs).'
          ],
          commands: [
            { cmd: 'lsblk -f', explanation: 'List block devices, partitions, filesystem types, and mount points.', output: 'NAME        FSTYPE FSVER LABEL UUID                                 FSAVAIL FSUSE% MOUNTPOINTS\nnvme0n1                                                                                \n├─nvme0n1p1 vfat   FAT32       B12C-4E89                             480M    6% /boot/efi\n└─nvme0n1p2 ext4   1.0         7a91ef23-41bb-4509-90b4-3a2139e312a0 180.4G   18% /' }
          ],
          activeComponentIds: ['monitor', 'cpu', 'ram', 'storage'],
          activeConnectionIds: ['cpu-monitor', 'cpu-ram', 'cpu-storage']
        },
        {
          stepNumber: 5,
          title: 'Add Input Peripherals (Keyboard & Mouse)',
          badge: 'Input Subsystem',
          shortDesc: 'Equip the system with user input devices that fire hardware interrupts.',
          explanation: 'Computers require input channels. Keyboards and pointing devices convert physical actions into electrical signals. When you strike a key, a hardware interrupt is triggered, interrupting the CPU to process the incoming scan code.',
          realWorldExample: 'Pressing `Ctrl+C` sends an interrupt signal that the terminal emulator translates into a `SIGINT` sent to the foreground process.',
          technicalDetails: [
            'Input devices connect via USB, PS/2, or I2C serial buses.',
            'The Linux kernel exposes keyboard events through character device nodes under `/dev/input/`.',
            'Hardware interrupt controllers (APIC) assign priority to I/O interrupts.'
          ],
          commands: [
            { cmd: 'cat /proc/interrupts | head -n 10', explanation: 'Inspect active hardware interrupt lines and their CPU distributions.', output: '           CPU0       CPU1       CPU2       CPU3\n  1:         34          0          0          0   IO-APIC   1-edge      i8042 (Keyboard)\n  9:          0          0          0          0   IO-APIC   9-fasteoi   acpi' }
          ],
          activeComponentIds: ['monitor', 'cpu', 'ram', 'storage', 'peripherals'],
          activeConnectionIds: ['cpu-monitor', 'cpu-ram', 'cpu-storage', 'peripherals-cpu']
        },
        {
          stepNumber: 6,
          title: 'Integrate the Motherboard & System Bus',
          badge: 'Interconnect Backbone',
          shortDesc: 'Mount the printed circuit board routing high-speed memory and peripheral buses.',
          explanation: 'Individual components cannot compute in isolation. The motherboard contains the copper traces, clock oscillators, power delivery VRMs, and high-speed PCIe and DDR buses that allow the CPU to exchange data with RAM, storage, and cards at tens of gigabytes per second.',
          realWorldExample: 'A server motherboard routing 128 PCIe Gen 5 lanes directly between dual AMD EPYC sockets and 100GbE network interface cards.',
          technicalDetails: [
            'Direct memory bus connects CPU memory controllers directly to DIMM slots.',
            'PCI Express (PCIe) lanes provide point-to-point serial communication with peripheral devices.',
            'The chipset (PCH) aggregates slower I/O like USB, SATA, and audio.'
          ],
          commands: [
            { cmd: 'sudo dmidecode -t baseboard', explanation: 'Query DMI/SMBIOS table for motherboard manufacturer, product name, and serial number.', output: 'Handle 0x0002, DMI type 2, 15 bytes\nBase Board Information\n\tManufacturer: Dell Inc.\n\tProduct Name: 0W7NK6' }
          ],
          activeComponentIds: ['monitor', 'cpu', 'ram', 'storage', 'peripherals', 'motherboard'],
          activeConnectionIds: ['cpu-monitor', 'cpu-ram', 'cpu-storage', 'peripherals-cpu', 'motherboard-all']
        },
        {
          stepNumber: 7,
          title: 'Activate System Bus Communication Pathways',
          badge: 'Data Flow Active',
          shortDesc: 'Observe electrical clock pulses and data packets circulating across the bus.',
          explanation: 'Once connected, control buses, address buses, and data buses synchronize. The memory controller issues addresses, RAM outputs data words, storage DMA (Direct Memory Access) transfers blocks directly into memory, and display frames stream to the monitor.',
          realWorldExample: 'DMA allows high-speed NVMe drives to copy data directly into RAM without wasting CPU cycles on byte-by-byte copies.',
          technicalDetails: [
            'Address Bus: Transmits memory addresses specifying where data should be read or written.',
            'Data Bus: Bi-directional bus carrying the actual payload bytes.',
            'Control Bus: Coordinates read/write flags, clock sync, and interrupt acknowledgments.'
          ],
          commands: [
            { cmd: 'dmesg | grep -i dma', explanation: 'Check kernel log for Direct Memory Access engine initialization.', output: '[    0.184102] PCI-DMA: Using software bounce buffering for IO (SWIOTLB)\n[    0.184103] software IO TLB: mapped [mem 0x0000000073ff0000-0x0000000077ff0000] (64MB)' }
          ],
          activeComponentIds: ['monitor', 'cpu', 'ram', 'storage', 'peripherals', 'motherboard'],
          activeConnectionIds: ['cpu-monitor', 'cpu-ram', 'cpu-storage', 'peripherals-cpu', 'motherboard-all'],
          flowPackets: [
            { from: 'cpu', to: 'ram', label: 'Instruction Fetch' },
            { from: 'storage', to: 'ram', label: 'DMA Block Transfer' },
            { from: 'cpu', to: 'monitor', label: 'Framebuffer Stream' }
          ]
        },
        {
          stepNumber: 8,
          title: 'Complete Computer Hardware Architecture',
          badge: 'Hardware Ready',
          shortDesc: 'The complete physical computing architecture is assembled and ready for software.',
          explanation: 'We now have a functional, complete physical computer. However, without software, this hardware is inert metal and silicon. It requires machine instructions stored in firmware (BIOS/UEFI) and an Operating System to breathe operational life into these chips.',
          realWorldExample: 'A bare-metal server in a datacenter powered on, waiting for an OS installer or network PXE bootloader.',
          technicalDetails: [
            'Hardware alone cannot safely arbitrate multiple programs competing for RAM and CPU.',
            'Hardware exposes complex, low-level register interfaces unique to every manufacturer.',
            'Next step: Why an Operating System is required to manage this hardware.'
          ],
          commands: [
            { cmd: 'sudo lshw -short', explanation: 'Generate a unified hardware device inventory of the complete system.', output: 'H/W path           Device     Class          Description\n========================================================\n                              system         PowerEdge R640\n/0                            bus            0W7NK6\n/0/0                          memory         64KiB BIOS\n/0/4                          processor      Intel(R) Xeon(R) Silver 4114 CPU\n/0/1000                       memory         64GiB System Memory' }
          ],
          activeComponentIds: ['monitor', 'cpu', 'ram', 'storage', 'peripherals', 'motherboard'],
          activeConnectionIds: ['cpu-monitor', 'cpu-ram', 'cpu-storage', 'peripherals-cpu', 'motherboard-all']
        }
      ]
    },
    {
      id: 's1-scene-2',
      sceneNumber: 2,
      title: 'Why Do We Need an Operating System?',
      subtitle: 'Examine what happens when software tries to access raw hardware directly vs with an OS mediator.',
      steps: [
        {
          stepNumber: 1,
          title: 'The Challenge: Direct Hardware Access',
          badge: 'Direct Access Dilemma',
          shortDesc: 'What happens if every application tries to talk directly to raw chips?',
          explanation: 'Imagine writing a text editor, and having to manually program the motor stepping of a hard drive, track bad sectors on NAND chips, and manage voltage on memory pins. Worse: if two programs write to disk at the same time, they would overwrite and corrupt each other’s data!',
          realWorldExample: 'In MS-DOS or early 1970s mainframes, a crashed program could overwrite the memory of another program or freeze the entire computer.',
          technicalDetails: [
            'Direct access lacks memory isolation: any pointer error destroys the whole system.',
            'No concurrency arbitration: two programs writing to the same port cause bus collisions.',
            'Massive code duplication: every app developer would need to write proprietary hardware drivers.'
          ],
          commands: [
            { cmd: '# Without an OS', explanation: 'An application would have to contain raw register addresses and hardware protocols.', output: 'FAILURE: Collision at memory address 0x00100000. Hardware locked.' }
          ],
          activeComponentIds: ['storage', 'cpu'],
          activeConnectionIds: ['cpu-storage'],
          stateData: { directFailed: true }
        },
        {
          stepNumber: 2,
          title: 'Introduce the Operating System as Mediator',
          badge: 'Software Layer Introduced',
          shortDesc: 'Place the OS between user applications and the physical hardware.',
          explanation: 'The Operating System acts as a resource manager and virtual machine. It hides hardware complexities behind clean POSIX abstractions (like files, sockets, and processes), isolates application memory, and ensures fair resource scheduling.',
          realWorldExample: 'The Linux kernel sits between Python, Nginx, or Node.js and the physical Intel/AMD hardware, ensuring programs run concurrently without collision.',
          technicalDetails: [
            'Abstraction: Hardware devices look like regular files in `/dev/`.',
            'Protection: Hardware CPU rings prevent user programs from executing privileged instructions.',
            'Sharing: The CPU time-slices between hundreds of threads seamlessly.'
          ],
          commands: [
            { cmd: 'uname -srm', explanation: 'Query the running OS kernel name, release version, and hardware architecture.', output: 'Linux 6.8.0-45-generic x86_64' }
          ],
          activeComponentIds: ['os_core', 'cpu', 'ram', 'storage'],
          activeConnectionIds: ['os-cpu', 'os-ram', 'os-storage'],
          stateData: { osActive: true }
        },
        {
          stepNumber: 3,
          title: 'Request Lifecycle: User Clicks "Save"',
          badge: 'User Action',
          shortDesc: 'A user in a text editor (e.g. VS Code, nano) initiates a file save.',
          explanation: 'Let’s trace a real request lifecycle. A user types notes into a text editor and presses `Save` (or `:w` in Vim). The application holds the text in its private user-space heap buffer and prepares to request that the text be persisted to disk.',
          realWorldExample: 'Saving an updated Nginx configuration file `/etc/nginx/nginx.conf` in nano.',
          technicalDetails: [
            'The text editor does NOT know how to command NVMe flash storage.',
            'The buffer currently lives in private virtual memory address space.',
            'The application prepares to issue an I/O request.'
          ],
          commands: [
            { cmd: 'echo "server { listen 80; }" > test.conf', explanation: 'Shell redirect requesting file creation and text writing.', output: '[File write requested]' }
          ],
          activeComponentIds: ['os_core', 'peripherals'],
          activeConnectionIds: ['peripherals-cpu', 'os-cpu'],
          flowPackets: [
            { from: 'peripherals', to: 'os_core', label: 'User triggers Save' }
          ]
        },
        {
          stepNumber: 4,
          title: 'Application Issues System Call to OS',
          badge: 'System Call Invocation',
          shortDesc: 'The application calls write() to pass the data buffer to the Linux kernel.',
          explanation: 'The application calls the standard library function `write(fd, buffer, count)`. The CPU transitions from User Mode to Kernel Mode via a software interrupt or `syscall` instruction. The Linux kernel takes control of the CPU.',
          realWorldExample: 'When you save in Vim, it issues an `openat()` followed by a `write()` system call to the Linux kernel.',
          technicalDetails: [
            'Privilege elevation from CPU Ring 3 (User) to Ring 0 (Kernel).',
            'The kernel validates the file descriptor, checks user permissions, and verifies file path ownership.',
            'If permissions are denied (e.g., non-root user writing to `/etc/shadow`), the kernel returns `-EACCES`.'
          ],
          commands: [
            { cmd: 'strace -e write echo "hello"', explanation: 'Trace the exact write() system call issued by the program to the kernel.', output: 'write(1, "hello\\n", 6) = 6' }
          ],
          activeComponentIds: ['os_core', 'cpu'],
          activeConnectionIds: ['os-cpu'],
          flowPackets: [
            { from: 'cpu', to: 'os_core', label: 'syscall write(fd, buf, len)' }
          ]
        },
        {
          stepNumber: 5,
          title: 'OS Manages Filesystem & Storage Driver',
          badge: 'VFS & Block Layer',
          shortDesc: 'The Virtual File System locates blocks and writes to the Page Cache and NVMe controller.',
          explanation: 'The Linux kernel passes the write through its Virtual File System (VFS) to the filesystem driver (e.g. ext4). The kernel places the data into its RAM Page Cache, allocates disk inode blocks, and schedules a DMA transfer to the storage controller.',
          realWorldExample: 'Linux buffers the write in memory first for lightning-fast speed, then flushes dirty pages to the physical SSD via the `pdflush`/`kworker` thread.',
          technicalDetails: [
            'Virtual File System (VFS) provides a polymorphic interface across all filesystem formats.',
            'Block I/O scheduler optimizes queue order to maximize flash throughput.',
            'Journaling filesystems (ext4) write to a journal first to guarantee recovery after sudden power cuts.'
          ],
          commands: [
            { cmd: 'cat /proc/meminfo | grep Dirty', explanation: 'Inspect memory pages waiting to be written to disk by the kernel.', output: 'Dirty:                312 kB' }
          ],
          activeComponentIds: ['os_core', 'ram', 'storage'],
          activeConnectionIds: ['os-ram', 'os-storage'],
          flowPackets: [
            { from: 'os_core', to: 'ram', label: 'Store in Page Cache' },
            { from: 'os_core', to: 'storage', label: 'Issue NVMe Write Command' }
          ]
        },
        {
          stepNumber: 6,
          title: 'Storage Commits Data & Returns Success ACK',
          badge: 'Complete Round-Trip',
          shortDesc: 'Physical NAND flash writes the bits and returns success to user space.',
          explanation: 'The storage controller commits the blocks and sends an interrupt back to the kernel. The kernel updates the file metadata, marks the write complete, switches the CPU back to User Mode, and returns the number of bytes written to the text editor. The user sees "File Saved".',
          realWorldExample: 'The complete round-trip took less than 2 milliseconds, safely arbitrated by the operating system.',
          technicalDetails: [
            'Data safely persisted on non-volatile media.',
            'Application notified with a successful return code `0` (or bytes count).',
            'No hardware registers were exposed to the application; total isolation was preserved.'
          ],
          commands: [
            { cmd: 'sync', explanation: 'Force immediate flushing of all kernel filesystem buffers to persistent storage.', output: '[All dirty buffers synchronized]' }
          ],
          activeComponentIds: ['storage', 'os_core', 'monitor'],
          activeConnectionIds: ['os-storage', 'cpu-monitor'],
          flowPackets: [
            { from: 'storage', to: 'os_core', label: 'Write ACK (Exit 0)' },
            { from: 'os_core', to: 'monitor', label: 'Display: File Saved' }
          ]
        }
      ]
    },
    {
      id: 's1-scene-3',
      sceneNumber: 3,
      title: 'Operating System Core Responsibilities',
      subtitle: 'Examine the 6 vital pillars of operating system management around the central kernel.',
      steps: [
        {
          stepNumber: 1,
          title: 'The Six Core Responsibilities Overview',
          badge: 'Kernel Pillars',
          shortDesc: 'An operating system manages processes, memory, files, devices, networks, and security.',
          explanation: 'The operating system is not a single monolith of code doing one thing. It is composed of specialized subsystems, each responsible for one domain of computing. Click each responsibility node to inspect its architecture.',
          realWorldExample: 'In Linux, separate kernel subsystems (CFS scheduler, buddy allocator, VFS, Netfilter, LSM) handle each duty concurrently.',
          technicalDetails: [
            'All 6 subsystems execute in kernel space with full hardware privileges.',
            'They communicate with user applications via POSIX system calls.',
            'Modularity allows device drivers and network modules to load and unload dynamically (`modprobe`).'
          ],
          commands: [
            { cmd: 'lsmod | head -n 10', explanation: 'List loaded kernel modules handling device drivers, network protocols, and filesystems.', output: 'Module                  Size  Used by\nxt_conntrack           16384  1\nnft_chain_nat          16384  2\nnf_nat                 57344  1 nft_chain_nat\noverlay               192512  10' }
          ],
          activeComponentIds: ['os_core'],
          activeConnectionIds: []
        },
        {
          stepNumber: 2,
          title: '1. Process Management & Scheduling',
          badge: 'Subsystem 1 of 6',
          shortDesc: 'Creates, prioritizes, and switches between running programs.',
          explanation: 'The CPU has a finite number of cores, but your system may have thousands of threads running. Process management schedules threads, handles context switches, manages execution states (Running, Sleeping, Zombie), and enforces CPU quotas.',
          realWorldExample: 'The Linux Completely Fair Scheduler (CFS) gives fair CPU slices to your database and background workers while keeping the terminal responsive.',
          technicalDetails: [
            'Processes are isolated with unique Process IDs (PIDs) and virtual address spaces.',
            'Created using `fork()` (or `clone()`) and replaced with `execve()`.',
            'Context switching saves CPU registers and swaps memory page tables.'
          ],
          commands: [
            { cmd: 'ps aux --sort=-%cpu | head -n 5', explanation: 'List processes sorted by highest CPU utilization.', output: 'USER         PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND\nroot        1240  4.2  2.1 412890 85200 ?        Ssl  10:14   1:23 /usr/bin/dockerd\nubuntu      3891  2.1  1.4 189200 45800 pts/0    R+   10:30   0:15 node server.js' }
          ],
          activeComponentIds: ['os_core'],
          activeConnectionIds: ['os-process']
        },
        {
          stepNumber: 3,
          title: '2. Memory Management & Virtual Memory',
          badge: 'Subsystem 2 of 6',
          shortDesc: 'Allocates RAM, maintains page tables, and enforces process isolation.',
          explanation: 'Every process believes it owns a contiguous block of memory from address `0x0` to `0x7fffffffffff`. The Memory Management Unit (MMU) and kernel translate these virtual addresses to actual physical RAM pins using multi-level page tables.',
          realWorldExample: 'When an application tries to access memory it does not own, the MMU triggers a page fault, and the kernel terminates it with a `Segmentation fault (SIGSEGV)` to protect other apps.',
          technicalDetails: [
            'Demand Paging: Memory is allocated only when a page is first touched, not when requested.',
            'Swap Space: Cold pages are moved to disk when physical RAM is exhausted.',
            'OOM Killer: When physical RAM and swap are fully depleted, the kernel terminates the highest-scoring memory hog.'
          ],
          commands: [
            { cmd: 'vmstat 1 3', explanation: 'Report virtual memory statistics, swap in/out, and CPU idle time.', output: 'procs -----------memory---------- ---swap-- -----io---- -system-- ------cpu-----\n r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st\n 1  0      0 872140  89120 4210980    0    0     1    24   45  120  2  1 97  0  0' }
          ],
          activeComponentIds: ['os_core'],
          activeConnectionIds: ['os-memory']
        },
        {
          stepNumber: 4,
          title: '3. File System Management',
          badge: 'Subsystem 3 of 6',
          shortDesc: 'Organizes raw disk sectors into hierarchical files, folders, and inodes.',
          explanation: 'Storage disks are just huge arrays of numbered blocks. The file system subsystem maps human-readable directory paths (`/home/ubuntu/project/main.py`) to physical sector addresses, storing file metadata in inodes.',
          realWorldExample: 'The Linux Virtual File System (VFS) allows `cat` or `ls` to work identically whether reading an ext4 NVMe drive, an NFS network share, or a `/proc` synthetic kernel file.',
          technicalDetails: [
            'Inodes store file ownership, permissions, timestamps, and data block pointers (NOT file names).',
            'Directories are special files mapping names to inode numbers.',
            'Hard links point to existing inodes; symbolic links point to path strings.'
          ],
          commands: [
            { cmd: 'stat /etc/passwd', explanation: 'Display detailed inode metadata for a file including size, permissions, and timestamps.', output: '  File: /etc/passwd\n  Size: 2841       Blocks: 8          IO Block: 4096   regular file\nDevice: nvme0n1p2  Inode: 131075      Links: 1\nAccess: (0644/-rw-r--r--)  Uid: (    0/    root)   Gid: (    0/    root)' }
          ],
          activeComponentIds: ['os_core'],
          activeConnectionIds: ['os-filesystem']
        },
        {
          stepNumber: 5,
          title: '4. Device Management & Hardware Drivers',
          badge: 'Subsystem 4 of 6',
          shortDesc: 'Communicates with physical hardware through standardized device drivers.',
          explanation: 'The kernel interacts with thousands of unique hardware devices (GPUs, NVMe controllers, USB sticks, network cards) via device drivers. In Linux, devices are represented as files under `/dev/` (e.g. `/dev/sda` for disks, `/dev/urandom` for entropy).',
          realWorldExample: 'Plugging in a USB flash drive triggers the kernel USB bus driver, which probes the device, loads the SCSI mass-storage driver, and creates `/dev/sdb`.',
          technicalDetails: [
            'Character Devices: Stream bytes sequentially (keyboards, serial ports, `/dev/tty`).',
            'Block Devices: Transfer fixed-size data blocks randomly (SSDs, hard drives, `/dev/nvme0n1`).',
            'Network Devices: Handle packet interfaces without file system nodes (e.g. `eth0`, `wlan0`).'
          ],
          commands: [
            { cmd: 'ls -l /dev/nvme0n1 /dev/urandom', explanation: 'Inspect character (c) and block (b) device special files.', output: 'brw-rw---- 1 root disk 259, 0 Nov 22 10:00 /dev/nvme0n1\ncrw-rw-rw- 1 root root   1, 9 Nov 22 10:00 /dev/urandom' }
          ],
          activeComponentIds: ['os_core'],
          activeConnectionIds: ['os-devices']
        },
        {
          stepNumber: 6,
          title: '5. Networking Subsystem',
          badge: 'Subsystem 5 of 6',
          shortDesc: 'Implements the TCP/IP stack, routing tables, socket APIs, and packet filters.',
          explanation: 'Modern servers exist to communicate across networks. The networking subsystem receives raw packets from physical Network Interface Cards (NICs), parses Ethernet, IP, and TCP headers, handles routing, and delivers payloads to application sockets.',
          realWorldExample: 'When an HTTP request arrives from the internet, the Linux kernel TCP/IP stack processes the three-way handshake and notifies Nginx via the `epoll` socket event loop.',
          technicalDetails: [
            'Implements Layer 2 (ARP/Ethernet), Layer 3 (IPv4/IPv6 routing), and Layer 4 (TCP/UDP).',
            'Socket API: Applications open network connections with `socket()`, `bind()`, `listen()`, `accept()`.',
            'Netfilter/iptables/nftables: Provides deep packet inspection, firewalling, and NAT.'
          ],
          commands: [
            { cmd: 'ss -tulpn', explanation: 'Display all listening TCP and UDP sockets with their binding ports and owning processes.', output: 'Netid State  Recv-Q Send-Q Local Address:Port  Peer Address:Port Process\ntcp   LISTEN 0      128          0.0.0.0:80         0.0.0.0:*     users:(("nginx",pid=1204,fd=6))\ntcp   LISTEN 0      128          0.0.0.0:22         0.0.0.0:*     users:(("sshd",pid=892,fd=3))' }
          ],
          activeComponentIds: ['os_core'],
          activeConnectionIds: ['os-network']
        },
        {
          stepNumber: 7,
          title: '6. Security, Isolation & Access Control',
          badge: 'Subsystem 6 of 6',
          shortDesc: 'Enforces user privileges, file permissions, capabilities, and Linux security modules.',
          explanation: 'The security subsystem guarantees that users and processes cannot read or modify data they do not own. It enforces POSIX User IDs (UID), Group IDs (GID), file permissions (`rwx`), Linux Capabilities, and Mandatory Access Control (SELinux / AppArmor).',
          realWorldExample: 'A web server running as user `www-data` is blocked by the kernel from reading `/root/secret.key` or `/etc/shadow`.',
          technicalDetails: [
            'UID 0 (root) possesses superuser administrative override privileges.',
            'Linux Capabilities break root power into fine-grained slices (e.g. `CAP_NET_BIND_SERVICE`).',
            'Namespaces and cgroups form the isolation bedrock powering Docker and Kubernetes containers.'
          ],
          commands: [
            { cmd: 'id && getenforce || apparmor_status', explanation: 'Check current effective UID/GID and Mandatory Access Control status.', output: 'uid=1000(ubuntu) gid=1000(ubuntu) groups=1000(ubuntu),27(sudo)\nEnforcing' }
          ],
          activeComponentIds: ['os_core'],
          activeConnectionIds: ['os-security', 'os-all']
        }
      ]
    }
  ],
  commonMistakes: [
    {
      mistake: 'Confusing RAM with persistent Storage (SSD/HDD)',
      correction: 'RAM is volatile and extremely fast (nanoseconds); Storage is non-volatile and persistent (microseconds). When you reboot, everything in RAM is wiped clean.',
      why: 'Students often wonder why files disappear if an app crashes before writing to disk. The data was only in RAM, not yet committed to storage.'
    },
    {
      mistake: 'Believing applications talk directly to physical hardware chips',
      correction: 'Standard applications never touch raw hardware directly. They request the OS to perform operations via system calls.',
      why: 'Direct hardware access would destroy multi-tasking, cause device collisions, and create severe security vulnerabilities.'
    },
    {
      mistake: 'Assuming the OS is just a graphical desktop interface',
      correction: 'The OS core is the kernel managing resources. Desktop environments (GNOME, KDE) are just optional user-space applications running on top of the OS.',
      why: 'Enterprise production servers run completely headless without any GUI or graphics cards.'
    }
  ],
  knowledgeCheck: [
    {
      id: 's1-q1',
      question: 'Why does a computer require RAM when it already possesses a fast NVMe SSD?',
      options: [
        'Because SSDs cannot store binary code',
        'Because the CPU operates at nanosecond speeds and requires byte-addressable memory thousands of times faster than persistent disk',
        'Because the monitor can only read display pixels from RAM',
        'Because Linux cannot boot from solid state drives'
      ],
      correctIndex: 1,
      explanation: 'CPUs fetch instructions in nanoseconds. Even the fastest PCIe 5.0 SSD is thousands of times slower than DDR5 RAM. RAM acts as the high-speed workspace for running instructions.'
    },
    {
      id: 's1-q2',
      question: 'What is the primary role of an Operating System between applications and hardware?',
      options: [
        'To compile source code into machine language at runtime',
        'To arbitrate hardware access, prevent resource collisions, isolate processes, and abstract device complexities',
        'To act as a physical power regulator for motherboard buses',
        'To replace the need for physical CPU registers'
      ],
      correctIndex: 1,
      explanation: 'The OS multiplexes limited hardware resources, provides clean abstract APIs (like files and sockets), and isolates processes so one crashing program cannot compromise the whole system.'
    },
    {
      id: 's1-q3',
      question: 'When an application wants to write data to disk, what mechanism does it use to request the kernel to perform the write?',
      options: [
        'It sends an email to root',
        'It issues a System Call (such as write()) triggering a CPU transition to Kernel Mode',
        'It writes directly to the motherboard BIOS flash chip',
        'It bypasses the kernel and talks to the NVMe controller directly'
      ],
      correctIndex: 1,
      explanation: 'Applications make system calls. The CPU elevates privilege from User Mode (Ring 3) to Kernel Mode (Ring 0), enabling the kernel to safely write data to the filesystem.'
    }
  ],
  practicalAssignment: {
    title: 'Hardware & OS Architecture Inspection Lab',
    scenario: 'You are conducting an audit of a newly provisioned Linux server to verify its physical CPU cores, RAM allocation, storage partitions, and kernel architecture before deploying production workloads.',
    tasks: [
      'Query the system processor details and identify the CPU model and L3 cache size using `lscpu`.',
      'Inspect physical memory and identify total RAM, used memory, and page cache buffers using `free -h`.',
      'List all block devices, partition types, and filesystem mount points using `lsblk -f`.',
      'Verify the running Linux kernel version and hardware architecture using `uname -a`.',
      'Trace the write system call lifecycle by executing `strace -e write echo "Architecture Verified"`.'
    ],
    deliverable: 'A terminal log documenting hardware specs, page cache memory state, and the traced write() system call output.',
    expectedCommand: 'lscpu && free -h && lsblk -f && uname -a'
  }
};

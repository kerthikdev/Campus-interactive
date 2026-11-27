import { SubtopicData, ComponentDetail } from './types';

export const subtopic6Components: Record<string, ComponentDetail> = {
  power_psu: {
    id: 'power_psu',
    name: 'Step 1: Power Supply & Motherboard VRMs',
    layer: 'firmware',
    whatItDoes: 'Power On button sends a signal to the Power Supply Unit (PSU) to deliver stabilized +3.3V, +5V, and +12V DC power lines.',
    whyNeeded: 'Digital logic circuits require stable voltage before silicon clocks can oscillate and CPU registers initialize.',
    realWorldExample: 'The "Power Good" pin on the ATX 24-pin motherboard connector signaling voltage stability to the CPU.',
    keySpecs: ['ATX Power Good signal (+5V)', 'CPU reset vector released', 'Clock generator phase-locked loops (PLLs) active'],
    diagnosticCommand: 'sudo ipmitool sensor || cat /sys/class/power_supply/*/status 2>/dev/null'
  },
  uefi_bios: {
    id: 'uefi_bios',
    name: 'Step 2 & 3: UEFI / BIOS Firmware',
    layer: 'firmware',
    whatItDoes: 'Executes Power-On Self-Test (POST), detects RAM DIMMs, probes PCIe devices, and selects the boot device.',
    whyNeeded: 'Hardware chips wake up in an uninitialized state; firmware trains memory timings and initializes storage controllers.',
    realWorldExample: 'Unified Extensible Firmware Interface (UEFI) reading the EFI System Partition (ESP) formatted in FAT32.',
    keySpecs: ['UEFI NVRAM boot variables (`efibootmgr`)', 'GPT partition table reader', 'Secure Boot cryptographic verification'],
    diagnosticCommand: 'efibootmgr -v'
  },
  grub_bootloader: {
    id: 'grub_bootloader',
    name: 'Step 4: GRUB2 Bootloader',
    layer: 'firmware',
    whatItDoes: 'Grand Unified Bootloader presents the boot menu, loads kernel (`vmlinuz`) and `initramfs` into RAM, and executes the kernel.',
    whyNeeded: 'Firmware only knows how to load a tiny bootloader binary (`bootx64.efi`); GRUB understands Linux filesystems and kernel command line parameters.',
    realWorldExample: 'Passing kernel parameters like `quiet splash` or `single` (for root password recovery) in `/etc/default/grub`.',
    keySpecs: ['Configuration file: `/boot/grub/grub.cfg`', 'Supports ext4, xfs, btrfs, and LVM', 'Loads kernel command line (`/proc/cmdline`)'],
    diagnosticCommand: 'cat /proc/cmdline'
  },
  kernel_init: {
    id: 'kernel_init',
    name: 'Step 5 & 6: Linux Kernel Initialization',
    layer: 'kernel',
    whatItDoes: 'The compressed kernel (`vmlinuz`) unpacks into RAM, initializes page tables, detects CPU cores, and mounts early root.',
    whyNeeded: 'Takes full control of the computer hardware away from the firmware and establishes the operating system runtime.',
    realWorldExample: 'Dmesg output printing CPU model, ACPI tables, memory regions, and PCI buses detected during boot.',
    keySpecs: ['Self-extracting bzImage', 'Sets up Page Tables and Memory Management Unit (MMU)', 'Initializes driver subsystems and APIC interrupts'],
    diagnosticCommand: 'dmesg -T | head -n 25'
  },
  initramfs_stage: {
    id: 'initramfs_stage',
    name: 'Step 7: initramfs (Initial RAM Filesystem)',
    layer: 'kernel',
    whatItDoes: 'A temporary root filesystem loaded into RAM containing kernel modules needed to unlock and mount the real root disk.',
    whyNeeded: 'Catch-22: The kernel cannot read `/` if the storage driver (RAID, LVM, NVMe, LUKS encryption) is stored on `/`! initramfs provides early drivers.',
    realWorldExample: 'Unlocking a LUKS-encrypted root filesystem or assembling an LVM volume group before mounting `/`.',
    keySpecs: ['Compressed cpio archive (`/boot/initrd.img-*.generic`)', 'Runs early userspace script `/init`', 'Performs `switch_root` to real disk'],
    diagnosticCommand: 'lsinitramfs /boot/initrd.img-$(uname -r) | head -n 15 || ls -lh /boot/initrd*'
  },
  systemd_pid1: {
    id: 'systemd_pid1',
    name: 'Step 8 & 9: systemd (Process ID 1) & Targets',
    layer: 'system',
    whatItDoes: 'The first user-space process (`/sbin/init` -> `systemd`). Starts services, mounts `/etc/fstab`, and reaches `multi-user.target`.',
    whyNeeded: 'The kernel is done booting; it needs a user-space coordinator to spawn daemons, setup network interfaces, and run services.',
    realWorldExample: 'systemd concurrently starting SSH, Docker, cron, and network interfaces in parallel based on dependency graphs.',
    keySpecs: ['PID = 1 (immortal)', 'Coordinates target units (`default.target`, `multi-user.target`)', 'Supervises all user-space processes'],
    diagnosticCommand: 'systemctl get-default && systemd-analyze'
  },
  login_prompt: {
    id: 'login_prompt',
    name: 'Step 10: Login Prompt / Display Manager',
    layer: 'user',
    whatItDoes: 'Spawns virtual teletype consoles (`getty` / `login`) or graphical display managers (`gdm3`), presenting the login screen.',
    whyNeeded: 'Allows operators and developers to authenticate (via password, SSH key, or PAM) and receive an interactive shell.',
    realWorldExample: 'The green `Ubuntu 24.04 LTS server login: ` prompt waiting for user credentials on `/dev/tty1`.',
    keySpecs: ['Virtual terminals (`/dev/tty1` to `/dev/tty6`)', 'Pluggable Authentication Modules (PAM)', 'Spawns user login shell upon authentication'],
    diagnosticCommand: 'who && systemctl status getty@tty1.service'
  }
};

export const subtopic6Data: SubtopicData = {
  id: 'subtopic-6',
  number: 6,
  title: 'Linux Boot Overview',
  tagline: 'Understand the journey from pressing the power button to the login prompt: firmware, GRUB, kernel, initramfs, and systemd.',
  learningObjectives: [
    'Trace the complete 10-step Linux boot sequence from hardware power-on to the active login prompt.',
    'Understand the roles of BIOS/UEFI firmware, the GRUB2 bootloader, the kernel, and the initramfs RAM disk.',
    'Explain why initramfs is indispensable for mounting modern encrypted, RAID, or LVM root filesystems.',
    'Analyze system boot performance and bottlenecks using `systemd-analyze`, `systemd-analyze blame`, and `journalctl -b`.',
    'Troubleshoot and diagnose common boot failures (GRUB rescue, kernel panics, fstab errors, and failed services).'
  ],
  scenes: [
    {
      id: 's6-scene-1',
      sceneNumber: 1,
      title: 'Complete 10-Step Linux Boot Sequence',
      subtitle: 'Watch each stage of the boot sequence activate sequentially with animated progress.',
      steps: [
        {
          stepNumber: 1,
          title: 'Step 1: Power Button Pressed & Voltage Stabilization',
          badge: 'Boot Step 1 of 10',
          shortDesc: 'Electrical power supply delivers stabilized voltages to the motherboard circuits.',
          explanation: 'The user presses the physical power button on the server chassis. This grounds the power switch pin on the motherboard. The motherboard commands the Power Supply Unit (PSU) to activate. When DC voltages (+3.3V, +5V, +12V) stabilize within tolerance, the PSU sends the electrical "Power Good" signal to the motherboard chipset. The chipset releases the CPU Reset line.',
          realWorldExample: 'Server cooling fans spinning at full RPM on power-on before PWM fan controllers stabilize.',
          technicalDetails: [
            'ATX Power Supply Power Good signal ensures chips are not exposed to erratic under-voltages.',
            'The CPU hardware reset line transitions from low to high.',
            'CPU internal registers are initialized to default factory states.'
          ],
          commands: [
            { cmd: '# Hardware event', explanation: 'Power switch closes circuit -> Power Good asserted -> CPU Reset released', output: 'POWER STATUS: DC Voltages OK. Clock active.' }
          ],
          activeComponentIds: ['power_psu'],
          activeConnectionIds: []
        },
        {
          stepNumber: 2,
          title: 'Step 2: BIOS / UEFI Firmware & POST',
          badge: 'Boot Step 2 of 10',
          shortDesc: 'CPU jumps to the firmware reset vector and executes Power-On Self-Test (POST).',
          explanation: 'With the reset line released, the CPU\'s Instruction Pointer (`%rip`) points to a hardwired physical memory address: `0xFFFFFFF0` (the Reset Vector). This address maps to the motherboard SPI flash chip holding the UEFI / BIOS firmware. The firmware executes the Power-On Self-Test (POST), testing memory integrity, training DDR channels, and discovering PCIe devices.',
          realWorldExample: 'The Dell or Lenovo logo appearing on screen while RAM is checked and storage controllers initialize.',
          technicalDetails: [
            'POST checks CPU registers, initializes the memory controller, and detects installed RAM capacity.',
            'Probes the PCI bus to enumerate storage controllers (NVMe, SAS RAID) and graphics cards.',
            'If critical hardware fails (e.g. missing RAM), the motherboard emits POST audio beeps or error LED codes.'
          ],
          commands: [
            { cmd: 'sudo dmidecode -t bios', explanation: 'Query the motherboard BIOS/UEFI firmware vendor, version, and release date.', output: 'BIOS Information\n\tVendor: American Megatrends Inc.\n\tVersion: 2.14.0\n\tRelease Date: 04/12/2024' }
          ],
          activeComponentIds: ['power_psu', 'uefi_bios'],
          activeConnectionIds: ['power-uefi']
        },
        {
          stepNumber: 3,
          title: 'Step 3: Firmware Identifies Boot Device',
          badge: 'Boot Step 3 of 10',
          shortDesc: 'UEFI reads NVRAM boot order and locates the EFI System Partition (ESP).',
          explanation: 'After POST completes, the firmware consults its non-volatile NVRAM boot variables. It inspects the configured boot priority list (NVMe drive 1, SATA SSD, USB drive, or Network PXE). In modern UEFI systems, it reads the GPT (GUID Partition Table) on the primary drive and finds the EFI System Partition (ESP)—a FAT32 formatted partition containing bootloaders.',
          realWorldExample: 'UEFI finding `/EFI/ubuntu/shimx64.efi` or `/EFI/BOOT/BOOTX64.EFI` on the NVMe SSD.',
          technicalDetails: [
            'UEFI understands the FAT32 filesystem natively; legacy BIOS only loaded raw 512-byte MBR sectors.',
            'Secure Boot: UEFI verifies the cryptographic signature of the bootloader using Microsoft Third-Party UEFI CA keys.',
            'If no valid boot device is found, firmware displays "No bootable device found".'
          ],
          commands: [
            { cmd: 'efibootmgr', explanation: 'List active UEFI boot order entries and their EFI partition paths.', output: 'BootCurrent: 0001\nBootOrder: 0001,0002,0000\nBoot0001* Ubuntu\tHD(1,GPT,b12c...)/File(\\EFI\\ubuntu\\shimx64.efi)\nBoot0002* UEFI: IP4 Intel Ethernet' }
          ],
          activeComponentIds: ['uefi_bios'],
          activeConnectionIds: []
        },
        {
          stepNumber: 4,
          title: 'Step 4: GRUB2 Bootloader Loads',
          badge: 'Boot Step 4 of 10',
          shortDesc: 'The Grand Unified Bootloader loads, parses configuration, and displays the OS menu.',
          explanation: 'The firmware hands control of the CPU to the bootloader binary (`grubx64.efi`). GRUB2 (Grand Unified Bootloader) initializes its own filesystem drivers (ext4, xfs, btrfs), parses its configuration file `/boot/grub/grub.cfg`, and renders the familiar purple or black boot selection menu. If no key is pressed before the timeout, it selects the default entry.',
          realWorldExample: 'The GRUB menu where you can press `e` to edit kernel boot parameters or select an older kernel if a new kernel update fails.',
          technicalDetails: [
            'GRUB2 is essentially a mini operating system with filesystem drivers, network drivers, and a command shell.',
            'Reads `/etc/default/grub` compiled settings.',
            'Identifies the specific kernel image (`vmlinuz`) and initial ramdisk (`initrd.img`) to load.'
          ],
          commands: [
            { cmd: 'cat /etc/default/grub | grep -E "GRUB_TIMEOUT|GRUB_CMDLINE_LINUX"', explanation: 'View default GRUB boot configuration parameters.', output: 'GRUB_TIMEOUT=0\nGRUB_CMDLINE_LINUX_DEFAULT="quiet splash"' }
          ],
          activeComponentIds: ['uefi_bios', 'grub_bootloader'],
          activeConnectionIds: ['uefi-grub']
        },
        {
          stepNumber: 5,
          title: 'Step 5: Linux Kernel Loaded into Memory',
          badge: 'Boot Step 5 of 10',
          shortDesc: 'GRUB reads `vmlinuz` from disk into RAM and passes control to the kernel.',
          explanation: 'GRUB reads the compressed Linux kernel binary (`/boot/vmlinuz-6.8.0-45-generic`) from the `/boot` partition into RAM. It also loads the initial ramdisk (`/boot/initrd.img-6.8.0-45-generic`) into memory. GRUB places the kernel command line parameters (e.g. `root=UUID=... ro quiet splash`) in memory, sets up the initial CPU registers, and executes a jump instruction to the kernel entry point.',
          realWorldExample: 'GRUB\'s job is now complete; it permanently surrenders control of the computer to the Linux kernel.',
          technicalDetails: [
            'vmlinuz is a self-extracting bzImage format containing header code and a compressed kernel payload.',
            'Kernel parameters specify the root partition UUID, console output port, and debug flags.',
            'GRUB exits memory; the CPU is now running Linux kernel code.'
          ],
          commands: [
            { cmd: 'cat /proc/cmdline', explanation: 'View the exact command line arguments passed from GRUB to the running kernel.', output: 'BOOT_IMAGE=/boot/vmlinuz-6.8.0-45-generic root=UUID=7a91ef23-41bb-4509-90b4-3a2139e312a0 ro quiet splash' }
          ],
          activeComponentIds: ['grub_bootloader', 'kernel_init'],
          activeConnectionIds: ['grub-kernel'],
          flowPackets: [
            { from: 'grub_bootloader', to: 'kernel_init', label: 'Load vmlinuz & initrd into RAM -> Jump to Kernel' }
          ]
        },
        {
          stepNumber: 6,
          title: 'Step 6: Kernel Initializes Hardware & Subsystems',
          badge: 'Boot Step 6 of 10',
          shortDesc: 'Kernel extracts itself, configures page tables, and detects hardware devices.',
          explanation: 'The kernel self-extractor decompresses the kernel payload into RAM. The kernel takes over the CPU: it sets up the initial Page Tables, initializes the Memory Management Unit (MMU), detects and enables secondary CPU cores (SMP initialization), programs the hardware interrupt controllers (APIC), and probes PCIe buses for device drivers.',
          realWorldExample: 'The rapid stream of text scrolling by on screen during a verbose boot is the kernel announcing detected hardware.',
          technicalDetails: [
            'Architecture initialization: `start_kernel()` in `init/main.c`.',
            'Sets up CPU interrupt descriptor tables (IDT) and system call entry points.',
            'Initializes timers, memory buddy allocator, and slab caches.'
          ],
          commands: [
            { cmd: 'dmesg | grep -E "Memory:|SMP:|Command line:" | head -n 3', explanation: 'View early kernel boot messages from the kernel ring buffer.', output: '[    0.000000] Command line: BOOT_IMAGE=/boot/vmlinuz... root=UUID=...\n[    0.000000] Memory: 16124584K/16654848K available\n[    0.041021] smp: Bringing up secondary CPUs ...' }
          ],
          activeComponentIds: ['kernel_init'],
          activeConnectionIds: []
        },
        {
          stepNumber: 7,
          title: 'Step 7: initramfs Unpacks & Mounts Real Root',
          badge: 'Boot Step 7 of 10',
          shortDesc: 'Temporary RAM disk provides early storage drivers to unlock and mount `/`.',
          explanation: 'The kernel needs to mount the real root filesystem `/`. But modern enterprise systems often use RAID arrays, LVM volume groups, or LUKS disk encryption. The drivers for these systems cannot live on `/` because `/` isn\'t mounted yet! The `initramfs` (initial RAM filesystem) solves this: it unpacks a tiny temporary root environment in RAM, loads required kernel modules (NVMe, dm-crypt, lvm2), unlocks the disk, mounts the real `/` onto `/sysroot`, and executes `switch_root`.',
          realWorldExample: 'Prompting you for a LUKS disk decryption passphrase at boot happens inside the initramfs!',
          technicalDetails: [
            'initramfs runs `/init` (a shell script) inside a `tmpfs` RAM disk.',
            '`modprobe` loads required storage drivers into the kernel.',
            '`pivot_root` or `switch_root` swaps the temporary RAM filesystem for the real root filesystem and cleans up RAM.'
          ],
          commands: [
            { cmd: 'ls -lh /boot/initrd.img*', explanation: 'Inspect the size of the compressed initial ramdisk image on disk.', output: '-rw-r--r-- 1 root root 58M Oct 18 12:45 /boot/initrd.img-6.8.0-45-generic' }
          ],
          activeComponentIds: ['kernel_init', 'initramfs_stage'],
          activeConnectionIds: ['kernel-initramfs'],
          flowPackets: [
            { from: 'initramfs_stage', to: 'kernel_init', label: 'Unlock Storage -> Mount Real / -> switch_root' }
          ]
        },
        {
          stepNumber: 8,
          title: 'Step 8: Kernel Starts systemd (Process ID 1)',
          badge: 'Boot Step 8 of 10',
          shortDesc: 'The kernel spawns `/sbin/init` — the ancestor of every user-space process.',
          explanation: 'With the real root filesystem mounted read-only, the kernel has completed its initial duties. It searches for the initialization binary: `/sbin/init` (which is a symlink to `/lib/systemd/systemd`). The kernel spawns this program as Process ID 1 (PID 1). This is the monumental moment where the operating system leaves boot initialization and enters standard User Space execution.',
          realWorldExample: 'Process ID 1 is the parent or ancestor of every single application, container, and daemon that will ever run.',
          technicalDetails: [
            'Kernel calls `kernel_execve("/sbin/init", ...)`.',
            'PID 1 is immortal: if PID 1 terminates or crashes, the kernel immediately halts with a Kernel Panic.',
            'systemd adopts orphaned processes when their parent processes die.'
          ],
          commands: [
            { cmd: 'ps -p 1 -o pid,comm,stat,args', explanation: 'Inspect Process ID 1 running on your system.', output: '    PID COMMAND         STAT COMMAND\n      1 systemd         Ss   /sbin/init' }
          ],
          activeComponentIds: ['kernel_init', 'systemd_pid1'],
          activeConnectionIds: ['kernel-systemd'],
          flowPackets: [
            { from: 'kernel_init', to: 'systemd_pid1', label: 'kernel_execve(/sbin/init) -> PID 1 Born' }
          ]
        },
        {
          stepNumber: 9,
          title: 'Step 9: systemd Starts Targets & Services',
          badge: 'Boot Step 9 of 10',
          shortDesc: 'systemd parallel-starts system services to reach `default.target`.',
          explanation: 'systemd reads its default target (typically `graphical.target` for desktop or `multi-user.target` for servers). Unlike legacy SysVinit scripts that started services one-by-one sequentially, systemd analyzes dependency graphs and launches hundreds of services concurrently in parallel using socket activation. It mounts filesystems from `/etc/fstab`, configures networking, and starts SSH, Docker, and logging.',
          realWorldExample: 'Starting SSH, database servers, firewall rules, and time synchronization all at the same time.',
          technicalDetails: [
            'Target units act as grouping milestones (`basic.target` → `network.target` → `multi-user.target`).',
            'Socket activation: systemd creates listening sockets first, so dependent services can start immediately without waiting.',
            'Journald collects system logs into a high-performance binary journal.'
          ],
          commands: [
            { cmd: 'systemd-analyze', explanation: 'Measure the exact time spent in the kernel, initrd, and userspace during boot.', output: 'Startup finished in 1.482s (kernel) + 2.180s (initrd) + 4.120s (userspace) = 7.782s\ngraphical.target reached after 4.102s in userspace' }
          ],
          activeComponentIds: ['systemd_pid1'],
          activeConnectionIds: [],
          flowPackets: [
            { from: 'systemd_pid1', to: 'systemd_pid1', label: 'Parallel start: ssh.service, docker.service, networking' }
          ]
        },
        {
          stepNumber: 10,
          title: 'Step 10: Login Prompt / Display Manager Appears',
          badge: 'Boot Step 10 of 10',
          shortDesc: 'systemd spawns getty / login or a graphical display manager; the system is ready.',
          explanation: 'The boot sequence reaches its final destination. systemd activates `getty@tty1.service` (spawning the text login prompt on virtual consoles) or launches a display manager like GDM/LightDM (presenting a graphical username/password screen). Remote access via `sshd` is active. The Linux system is fully booted, healthy, and awaiting user authentication.',
          realWorldExample: 'Seeing `Welcome to Ubuntu 24.04 LTS` in your terminal or connecting successfully via SSH.',
          technicalDetails: [
            'Virtual consoles `/dev/tty1` through `/dev/tty6` allow local keyboard logins.',
            'Pluggable Authentication Modules (PAM) handle password verification and MFA tokens.',
            'Upon successful authentication, the login program forks your user shell (`/bin/bash`).'
          ],
          commands: [
            { cmd: 'systemctl is-system-running', explanation: 'Check whether the system has fully finished booting and reached steady state.', output: 'running' }
          ],
          activeComponentIds: ['systemd_pid1', 'login_prompt'],
          activeConnectionIds: ['systemd-login'],
          flowPackets: [
            { from: 'systemd_pid1', to: 'login_prompt', label: 'Spawn login prompt / GDM -> Ready for user' }
          ]
        }
      ]
    },
    {
      id: 's6-scene-2',
      sceneNumber: 2,
      title: 'Boot Sequence Inspection & Diagnostics',
      subtitle: 'Use real Linux engineering tools to analyze boot times, identify slow services, and inspect boot logs.',
      steps: [
        {
          stepNumber: 1,
          title: 'Overall Boot Time: `systemd-analyze`',
          badge: 'Boot Diagnostic 1 of 5',
          shortDesc: 'Measure total boot time broken down by firmware, loader, kernel, initrd, and userspace.',
          explanation: 'How fast did your server boot? The `systemd-analyze` tool queries the systemd bus to calculate the exact millisecond timestamps when each phase began and ended. It reveals whether slowness occurred in hardware firmware, kernel decompression, or user-space services.',
          realWorldExample: 'Identifying that a cloud server took 45 seconds to boot because the cloud provider\'s initramfs had to wait for a network DHCP lease.',
          technicalDetails: [
            'Firmware time: Time spent in BIOS/UEFI POST.',
            'Loader time: Time spent in GRUB bootloader.',
            'Kernel time: Time spent in kernel decompression and hardware initialization.',
            'Userspace time: Time from PID 1 spawn until the default target is reached.'
          ],
          commands: [
            { cmd: 'systemd-analyze', explanation: 'Print the high-level boot timing breakdown.', output: 'Startup finished in 1.280s (kernel) + 1.840s (initrd) + 3.412s (userspace) = 6.532s\nmulti-user.target reached after 3.390s in userspace' }
          ],
          activeComponentIds: ['systemd_pid1'],
          activeConnectionIds: []
        },
        {
          stepNumber: 2,
          title: 'Find Slow Services: `systemd-analyze blame`',
          badge: 'Boot Diagnostic 2 of 5',
          shortDesc: 'Sort all boot services by descending order of time taken to initialize.',
          explanation: 'When a server boots slowly, you need to know which specific service is the culprit. `systemd-analyze blame` lists every active systemd unit sorted by how long it took to start. Services taking more than 5 seconds (such as cloud-init, snapd, or database initialization) immediately appear at the top.',
          realWorldExample: 'Discovering that an old network drive mount or `apt-daily.service` was delaying boot by 30 seconds.',
          technicalDetails: [
            'Note: A service taking 4 seconds does NOT necessarily delay overall boot by 4 seconds because systemd starts services in parallel.',
            'To see the critical sequential bottleneck path, use `systemd-analyze critical-chain`.',
            'Allows engineers to disable unnecessary services using `systemctl disable`.'
          ],
          commands: [
            { cmd: 'systemd-analyze blame | head -n 6', explanation: 'List the slowest boot services in descending order.', output: '1.412s snapd.service\n1.104s cloud-init.service\n  890ms networkd-dispatcher.service\n  420ms systemd-resolved.service\n  310ms udisks2.service\n  280ms ssh.service' }
          ],
          activeComponentIds: ['systemd_pid1'],
          activeConnectionIds: []
        },
        {
          stepNumber: 3,
          title: 'Inspect Critical Path: `systemd-analyze critical-chain`',
          badge: 'Boot Diagnostic 3 of 5',
          shortDesc: 'Trace the exact sequential dependency chain that dictated total boot time.',
          explanation: 'Parallel services do not delay boot; the "critical chain" does! `systemd-analyze critical-chain` prints a visual tree highlighting the longest sequential dependency path where one service had to wait for another before the login target could be reached.',
          realWorldExample: 'Finding that `nginx.service` had to wait for `network-online.target`, which was waiting for `systemd-networkd-wait-online.service`.',
          technicalDetails: [
            'Highlights bottleneck services in red or with time offset notation `@1.234s +560ms`.',
            'Shows exact parent-child unit dependencies.',
            'The single most effective tool for optimizing server startup speed.'
          ],
          commands: [
            { cmd: 'systemd-analyze critical-chain | head -n 8', explanation: 'Print the time-critical sequential boot dependency tree.', output: 'multi-user.target @3.390s\n└─docker.service @2.100s +1.280s\n  └─containerd.service @1.420s +670ms\n    └─network.target @1.410s\n      └─systemd-resolved.service @1.120s +280ms' }
          ],
          activeComponentIds: ['systemd_pid1'],
          activeConnectionIds: []
        },
        {
          stepNumber: 4,
          title: 'Boot Journal Logs: `journalctl -b`',
          badge: 'Boot Diagnostic 4 of 5',
          shortDesc: 'Inspect all system logs recorded since the most recent boot.',
          explanation: 'The systemd journal records all kernel and service log entries from the moment PID 1 wakes up. Running `journalctl -b` (or `journalctl -b -1` for the previous boot) lets you inspect the entire boot transcript. Adding `-p err` filters exclusively for errors and failures.',
          realWorldExample: 'Investigating why a server rebooted unexpectedly yesterday by reading `journalctl -b -1 -p err`.',
          technicalDetails: [
            '`-b 0` refers to the current boot; `-b -1` refers to the previous boot before the last restart.',
            '`-p err` filters log levels 0 (Emergency) through 3 (Error).',
            '`-u service_name` filters logs for a specific service.'
          ],
          commands: [
            { cmd: 'journalctl -b -p err --no-pager | head -n 5', explanation: 'Filter the current boot log exclusively for error messages.', output: 'Nov 22 10:14:02 prod-node-01 kernel: ACPI BIOS Error (bug): Could not resolve symbol\nNov 22 10:14:05 prod-node-01 systemd[1]: Failed to start Bluetooth service.' }
          ],
          activeComponentIds: ['systemd_pid1'],
          activeConnectionIds: []
        },
        {
          stepNumber: 5,
          title: 'Kernel Ring Buffer: `dmesg`',
          badge: 'Boot Diagnostic 5 of 5',
          shortDesc: 'Inspect raw kernel hardware discovery and driver initialization messages.',
          explanation: 'Before systemd and journald start, the kernel records its own hardware discovery logs in a cyclic memory buffer called the Kernel Ring Buffer. The `dmesg` command prints this buffer, displaying CPU microcode updates, memory mapping, disk sector detection, and network interface initialization.',
          realWorldExample: 'Diagnosing why a newly installed NVMe drive or 10GbE network card failed to be recognized by the kernel.',
          technicalDetails: [
            'Stored in a fixed-size memory ring buffer in RAM (`/proc/kmsg`).',
            '`dmesg -T` converts raw kernel uptime timestamps into human-readable wall-clock times.',
            '`dmesg --level=err,warn` filters for hardware warnings and errors.'
          ],
          commands: [
            { cmd: 'dmesg -T --level=err,warn | head -n 4 || echo "No critical kernel warnings"', explanation: 'View warnings and errors logged by the kernel during hardware initialization.', output: '[Sun Nov 22 10:14:02 2026] ACPI: thermal: [Firmware Bug]: No valid trip points\n[Sun Nov 22 10:14:03 2026] nvme nvme0: 8/0/0 default/read/poll queues' }
          ],
          activeComponentIds: ['kernel_init'],
          activeConnectionIds: []
        }
      ]
    },
    {
      id: 's6-scene-3',
      sceneNumber: 3,
      title: 'Boot Failure Simulator: Scenarios & Recovery',
      subtitle: 'Select 5 realistic boot failure scenarios and learn how to identify, inspect, and safely recover.',
      steps: [
        {
          stepNumber: 1,
          title: 'Scenario 1: GRUB Configuration Corrupted',
          badge: 'Failure Stage: Bootloader',
          shortDesc: 'Symptom: Screen displays `error: file \'/boot/grub/x86_64-efi/normal.mod\' not found. Entering rescue mode... grub rescue>`',
          explanation: 'What happened: The GRUB bootloader cannot find its modules or configuration file because the boot partition UUID changed or disk blocks were corrupted. The system drops into the minimal `grub rescue>` shell.',
          realWorldExample: 'An engineer resized partitions or cloned a disk without updating GRUB\'s root partition UUID.',
          technicalDetails: [
            'Failing Stage: Step 4 (GRUB Bootloader).',
            'Symptoms: No boot menu; prompt stuck at `grub rescue>`.',
            'Investigation: Use `ls` inside grub rescue to list disks: `ls (hd0,gpt1)/`. Set prefix: `set prefix=(hd0,gpt2)/boot/grub`, `insmod normal`, `normal`.',
            'Permanent Fix: Boot a Live USB, chroot into the system, and run `sudo update-grub && sudo grub-install /dev/nvme0n1`.'
          ],
          commands: [
            { cmd: '# In grub rescue>', explanation: 'Commands to manually locate the kernel and boot.', output: 'grub rescue> ls\n(hd0) (hd0,gpt1) (hd0,gpt2)\ngrub rescue> set prefix=(hd0,gpt2)/boot/grub\ngrub rescue> insmod normal' }
          ],
          activeComponentIds: ['grub_bootloader'],
          activeConnectionIds: [],
          stateData: { scenario: 'grub_corrupt' }
        },
        {
          stepNumber: 2,
          title: 'Scenario 2: Kernel Panic — Unable to Mount Root FS',
          badge: 'Failure Stage: Kernel',
          shortDesc: 'Symptom: Flashing keyboard LEDs and `Kernel panic - not syncing: VFS: Unable to mount root fs on unknown-block(0,0)`',
          explanation: 'What happened: The kernel booted, but the root filesystem device specified in `root=UUID=...` cannot be mounted. Common causes: missing storage drivers in initramfs, corrupted filesystem superblock, or wrong UUID in GRUB.',
          realWorldExample: 'After a kernel upgrade, the new initramfs was generated without the required NVMe or RAID storage module.',
          technicalDetails: [
            'Failing Stage: Step 6 & 7 (Kernel & initramfs).',
            'Symptoms: Fatal kernel panic text dump; keyboard Caps Lock LED flashing; system frozen.',
            'Investigation: Reboot, select "Advanced options for Ubuntu" in GRUB, and boot using the previous working kernel version.',
            'Permanent Fix: Once booted into the older kernel, regenerate the initramfs for the new kernel: `sudo update-initramfs -u -k all`.'
          ],
          commands: [
            { cmd: '# Kernel panic diagnostic', explanation: 'Select previous kernel in GRUB menu, then rebuild initramfs.', output: 'sudo update-initramfs -u -k all' }
          ],
          activeComponentIds: ['kernel_init', 'initramfs_stage'],
          activeConnectionIds: [],
          stateData: { scenario: 'kernel_panic' }
        },
        {
          stepNumber: 3,
          title: 'Scenario 3: Bad `/etc/fstab` — Emergency Mode',
          badge: 'Failure Stage: initramfs / systemd',
          shortDesc: 'Symptom: `You are in emergency mode. After logging in, type "journalctl -xb" to view system logs.`',
          explanation: 'What happened: During boot, systemd reads `/etc/fstab` to mount all filesystems. An entry in `/etc/fstab` references a non-existent drive UUID or a disconnected secondary disk without the `nofail` option. Because the filesystem cannot be mounted, systemd halts boot to prevent data corruption.',
          realWorldExample: 'Someone added an external USB drive or NFS mount to `/etc/fstab` without adding the `nofail` option, and unplugged the drive.',
          technicalDetails: [
            'Failing Stage: Step 8 (systemd filesystem mounting).',
            'Symptoms: Boot halts; prompt asks for root password to enter emergency maintenance mode.',
            'Investigation: Execute `journalctl -xb | grep -i mount` to identify which specific line in fstab failed.',
            'Permanent Fix: Remount root as writable (`mount -o remount,rw /`), edit `/etc/fstab` with nano, comment out or add `nofail` to the offending line, and reboot.'
          ],
          commands: [
            { cmd: 'mount -o remount,rw / && nano /etc/fstab', explanation: 'Remount root writable and correct the invalid fstab entry.', output: '[Root remounted rw. Ready to edit fstab]' }
          ],
          activeComponentIds: ['systemd_pid1'],
          activeConnectionIds: [],
          stateData: { scenario: 'fstab_emergency' }
        },
        {
          stepNumber: 4,
          title: 'Scenario 4: Critical Service Startup Failure',
          badge: 'Failure Stage: systemd Services',
          shortDesc: 'Symptom: `[FAILED] Failed to start Network Time Synchronization. See "systemctl status systemd-timesyncd.service"`',
          explanation: 'What happened: The boot sequence successfully mounts `/` and starts systemd, but a specific service fails to start due to a bad configuration file, port collision, or missing directory permissions. In most cases, non-critical service failures do not halt the entire boot; the login prompt still appears.',
          realWorldExample: 'An updated Nginx configuration contains a syntax error; Nginx fails to start, but the server boots and SSH remains accessible.',
          technicalDetails: [
            'Failing Stage: Step 9 (systemd service startup).',
            'Symptoms: Red `[FAILED]` status line during boot; service remains in `failed` state.',
            'Investigation: Run `systemctl --failed` to list all failing services; inspect detailed logs using `journalctl -u service_name.service -e`.',
            'Permanent Fix: Correct the configuration file syntax, test with `service_name -t`, and restart with `systemctl restart service_name`.'
          ],
          commands: [
            { cmd: 'systemctl --failed', explanation: 'List all systemd services that crashed or failed during boot.', output: '  UNIT                    LOAD   ACTIVE SUB    DESCRIPTION\n● nginx.service           loaded failed failed A high performance web server\n\nLOAD   = Reflects whether the unit definition was properly loaded.\nACTIVE = The high-level unit activation state, i.e. generalization of SUB.\nSUB    = The low-level unit activation state, values depend on unit type.\n1 loaded units listed.' }
          ],
          activeComponentIds: ['systemd_pid1'],
          activeConnectionIds: [],
          stateData: { scenario: 'service_failed' }
        },
        {
          stepNumber: 5,
          title: 'Scenario 5: Login Service / PAM Failure',
          badge: 'Failure Stage: Login / getty',
          shortDesc: 'Symptom: Login loop — user enters correct credentials, screen blinks black and returns to login prompt.',
          explanation: 'What happened: The system boots all the way to Step 10 (Login Prompt), but when you enter your password, the system immediately kicks you back to the login prompt. Common causes: `/home/ubuntu` directory has `000` permissions or full disk space (`100% full`), preventing the shell from writing `.Xauthority` or `.bash_history`.',
          realWorldExample: 'A runaway log file filled the root partition to 100%; users cannot log in graphically because the system cannot write session files.',
          technicalDetails: [
            'Failing Stage: Step 10 (Login / Session initialization).',
            'Symptoms: Password accepted, but session immediately terminates; login prompt re-appears.',
            'Investigation: Switch to a virtual text console with `Ctrl+Alt+F3`, log in via text terminal, and check disk space with `df -h`.',
            'Permanent Fix: Free disk space by clearing `/var/log` or `/tmp`, verify home directory ownership (`sudo chown -R $USER:$USER ~`), and log in normally.'
          ],
          commands: [
            { cmd: 'df -h / && ls -ld ~', explanation: 'Check if root partition is 100% full or home folder ownership is corrupted.', output: 'Filesystem      Size  Used Avail Use% Mounted on\n/dev/nvme0n1p2  180G  180G    0G 100% /\ndrwxr-xr-x 6 ubuntu ubuntu 4096 Nov 22 10:14 /home/ubuntu' }
          ],
          activeComponentIds: ['login_prompt'],
          activeConnectionIds: [],
          stateData: { scenario: 'login_loop' }
        }
      ]
    }
  ],
  commonMistakes: [
    {
      mistake: 'Assuming BIOS and UEFI are just two names for the exact same thing',
      correction: 'Legacy BIOS is 16-bit real mode firmware from 1981 reading MBR sectors (max 2TB disks). UEFI is modern 64-bit firmware that understands GPT partition tables, FAT32 filesystems, and Secure Boot.',
      why: 'Modern servers use UEFI exclusively; legacy BIOS cannot boot NVMe drives or disks larger than 2 Terabytes.'
    },
    {
      mistake: 'Thinking the Linux kernel alone can boot from an encrypted or LVM disk without initramfs',
      correction: 'The kernel does not have built-in drivers for every encrypted volume or network storage device. The `initramfs` is essential to load the modules that unlock and mount the real root disk.',
      why: 'If you delete `/boot/initrd.img` or miss a storage driver, the kernel panics with "Unable to mount root fs".'
    },
    {
      mistake: 'Reinstalling the entire operating system when a boot failure occurs',
      correction: 'Almost all Linux boot failures (broken GRUB, bad fstab line, failing service) can be fixed in 2 minutes using GRUB rescue, emergency mode, or a Live USB chroot without losing any data.',
      why: 'Senior DevOps engineers fix bootloaders and fstab entries routinely; reinstalling is a beginner anti-pattern.'
    }
  ],
  knowledgeCheck: [
    {
      id: 's6-q1',
      question: 'What is the primary role of the `initramfs` (initial RAM filesystem) in the Linux boot sequence?',
      options: [
        'To display graphical wallpaper on the monitor',
        'To provide a temporary in-memory root environment with drivers needed to unlock, assemble, and mount the real root filesystem',
        'To compile the Linux kernel from C source code at every boot',
        'To act as a firewall blocking incoming network packets during startup'
      ],
      correctIndex: 1,
      explanation: '`initramfs` provides early userspace drivers (RAID, LVM, NVMe, LUKS) so the system can locate and mount the real `/` root filesystem.'
    },
    {
      id: 's6-q2',
      question: 'Which tool allows an engineer to identify the slowest services starting during system boot in descending order?',
      options: [
        'systemd-analyze blame',
        'cat /proc/uptime',
        'free -m',
        'top -s'
      ],
      correctIndex: 0,
      explanation: '`systemd-analyze blame` queries systemd and prints every service sorted by initialization duration.'
    },
    {
      id: 's6-q3',
      question: 'If a server halts during boot with "Welcome to emergency mode!" after adding a secondary hard drive, what is the most likely cause?',
      options: [
        'The CPU fan failed',
        'An entry in `/etc/fstab` is invalid or refers to a missing disk UUID without the `nofail` mount option',
        'The monitor cable was disconnected',
        'The Bash shell binary was deleted'
      ],
      correctIndex: 1,
      explanation: 'systemd reads `/etc/fstab` at boot. If a listed filesystem cannot be mounted and lacks the `nofail` option, boot is paused in emergency maintenance mode to prevent corruption.'
    }
  ],
  practicalAssignment: {
    title: 'Boot Performance Audit and Diagnostic Profile',
    scenario: 'You are tasked with benchmarking server boot velocity and auditing startup dependencies to prepare a baseline before a cloud kernel update.',
    tasks: [
      'Measure overall boot time across kernel, initrd, and userspace using `systemd-analyze`.',
      'Identify the top 5 slowest services during startup using `systemd-analyze blame | head -n 5`.',
      'Inspect the sequential critical dependency path that determined the boot time using `systemd-analyze critical-chain`.',
      'Verify the kernel command line parameters used to boot the machine using `cat /proc/cmdline`.',
      'Search the current boot journal for any warning or failure messages using `journalctl -b -p warning --no-pager | head -n 10`.'
    ],
    deliverable: 'A boot profile report detailing total startup time, top 3 slowest services, the critical chain bottleneck, and confirmed kernel parameters.',
    expectedCommand: 'systemd-analyze && systemd-analyze blame | head -n 5 && cat /proc/cmdline'
  }
};

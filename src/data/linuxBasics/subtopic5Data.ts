import { SubtopicData, ComponentDetail } from './types';

export const subtopic5Components: Record<string, ComponentDetail> = {
  gui_interface: {
    id: 'gui_interface',
    name: 'Graphical User Interface (GUI)',
    layer: 'user',
    whatItDoes: 'Visual windowing interface (Wayland, X11, GNOME, KDE) with icons, pointer navigation, and graphical windows.',
    whyNeeded: 'Provides an intuitive, discoverable visual environment for desktop workstations and non-technical users.',
    realWorldExample: 'Ubuntu Desktop running GNOME Shell with the Nautilus file manager.',
    keySpecs: ['Display server protocol: Wayland / X11', 'Compositor: Mutter / KWin', 'Memory footprint: 800MB - 2GB RAM'],
    diagnosticCommand: 'echo $XDG_CURRENT_DESKTOP || echo $WAYLAND_DISPLAY'
  },
  cli_interface: {
    id: 'cli_interface',
    name: 'Command Line Interface (CLI)',
    layer: 'system',
    whatItDoes: 'Text-based command interpreter (Bash, Zsh) communicating via standard input, output, and error streams.',
    whyNeeded: 'Enables precise scripting, remote management over low-bandwidth SSH, headless cloud execution, and mass automation.',
    realWorldExample: 'Managing thousands of AWS EC2 instances via SSH and Ansible playbooks without graphics cards.',
    keySpecs: ['Pseudo-terminal (pty / pts)', 'POSIX shell standard', 'Memory footprint: ~5MB - 15MB RAM'],
    diagnosticCommand: 'echo $SHELL && tty'
  },
  script_engine: {
    id: 'script_engine',
    name: 'Shell Scripting & Automation Engine',
    layer: 'system',
    whatItDoes: 'Batch files containing sequences of commands with loops, conditionals, and variables executed sequentially or in parallel.',
    whyNeeded: 'Allows performing complex administration tasks across 10,000 files or 500 servers in seconds with zero manual clicks.',
    realWorldExample: 'A deployment script updating 50 microservices, verifying health endpoints, and alerting on failure.',
    keySpecs: ['Interpreted execution (#!/bin/bash)', 'Pipes and stream redirection', 'Exit status error trapping (set -e)'],
    diagnosticCommand: 'bash --version'
  }
};

export const subtopic5Data: SubtopicData = {
  id: 'subtopic-5',
  number: 5,
  title: 'CLI vs GUI',
  tagline: 'Contrast graphical and command-line interfaces, explore underlying OS services, and see why engineers automate with the CLI.',
  learningObjectives: [
    'Understand that GUI and CLI are merely interface presentations on top of the exact same Linux kernel and filesystem.',
    'Trace how visual GUI file manager operations translate to identical underlying system calls as CLI commands.',
    'Execute core Linux navigation and file manipulation commands: pwd, ls -la, mkdir, cp, cd.',
    'Compare GUI versus CLI across 6 key engineering dimensions: Ease of use, Automation, Remote access, Resource consumption, Repetitive operations, and Scale.',
    'Demonstrate how shell scripting transforms tedious manual operations into reproducible, automated workflows.'
  ],
  scenes: [
    {
      id: 's5-scene-1',
      sceneNumber: 1,
      title: 'GUI Interaction: Under the Visual Hood',
      subtitle: 'See how desktop windows, mouse clicks, and drag-and-drop operations communicate with the OS.',
      steps: [
        {
          stepNumber: 1,
          title: 'The Desktop Display & Window Manager',
          badge: 'Visual Interface',
          shortDesc: 'The user sees a desktop with icons, dock, and file manager.',
          explanation: 'On a Linux desktop workstation, a Display Server (Wayland or X11) and a Compositor (like GNOME Mutter) render graphical windows. The user sees a visual folder icon named "Documents". The graphical file manager (e.g. Nautilus) is simply a user-space application running in Ring 3.',
          realWorldExample: 'Opening the Files application on Ubuntu Desktop to view your home folder.',
          technicalDetails: [
            'GUI applications connect to the Wayland/X11 socket under `/run/user/1000/wayland-0`.',
            'Graphics rendering uses OpenGL/Vulkan hardware acceleration through the kernel DRM/KMS subsystem.',
            'Memory usage: A complete GUI environment typically consumes 1GB to 2GB of RAM just idling.'
          ],
          commands: [
            { cmd: 'ps -eo comm | grep -E "gnome|wayland|Xorg" | head -n 4 || echo "Headless server"', explanation: 'Detect graphical display server and desktop compositor processes.', output: 'gnome-shell\nXwayland\ngnome-session' }
          ],
          activeComponentIds: ['gui_interface'],
          activeConnectionIds: []
        },
        {
          stepNumber: 2,
          title: 'User Clicks to Open a Folder',
          badge: 'GUI Event Translation',
          shortDesc: 'Mouse click event is translated into an `openat` and `getdents64` system call.',
          explanation: 'When the user double-clicks the "Documents" folder, the mouse fires a hardware interrupt. The Wayland compositor registers the pointer coordinates, identifies that the click was inside the Nautilus file manager window, and delivers an input event. Nautilus then issues the exact same `openat()` and `getdents64()` system calls that `ls` uses!',
          realWorldExample: 'A GUI folder click does not use magic; it issues standard POSIX filesystem system calls to the Linux kernel.',
          technicalDetails: [
            'Mouse input: Hardware interrupt → Linux input subsystem (`/dev/input/event*`) → Wayland Compositor → Application event loop.',
            'Filesystem query: File manager calls `g_file_enumerate_children()` in GLib, which calls `getdents64()` in kernel space.',
            'The kernel returns inode entries, and the file manager draws visual thumbnail icons.'
          ],
          commands: [
            { cmd: '# Behind the double-click', explanation: 'The GUI file manager makes the exact same syscalls as the CLI.', output: 'openat(AT_FDCWD, "/home/ubuntu/Documents", O_RDONLY|O_DIRECTORY) = 3\ngetdents64(3, /* 12 entries */, 32768) = 416' }
          ],
          activeComponentIds: ['gui_interface'],
          activeConnectionIds: []
        },
        {
          stepNumber: 3,
          title: 'User Copies a File in the GUI',
          badge: 'Copy & Paste Under the Hood',
          shortDesc: 'Right-click Copy and Paste triggers open, read, write, and close system calls.',
          explanation: 'The user right-clicks `report.txt`, selects "Copy", navigates to "Backup", and clicks "Paste". The file manager reads the source file in chunks using `read()`, creates the new file using `openat(O_CREAT|O_WRONLY)`, and writes the blocks with `write()`. A progress bar appears on screen while data is flushed to disk.',
          realWorldExample: 'Copying a 5GB virtual machine disk image in a graphical file manager.',
          technicalDetails: [
            'GUI adds significant visual rendering overhead (drawing progress bars, updating desktop icons).',
            'Kernel does the real work via the Page Cache and NVMe storage driver.',
            'If the desktop window crashes during copy, the entire visual desktop can lock up.'
          ],
          commands: [
            { cmd: '# GUI file copy syscalls', explanation: 'Source file read and destination file write sequence.', output: 'openat(AT_FDCWD, "report.txt", O_RDONLY) = 4\nopenat(AT_FDCWD, "Backup/report.txt", O_WRONLY|O_CREAT|O_TRUNC, 0664) = 5\ncopy_file_range(4, NULL, 5, NULL, 1048576, 0) = 1048576' }
          ],
          activeComponentIds: ['gui_interface'],
          activeConnectionIds: []
        },
        {
          stepNumber: 4,
          title: 'GUI Limitation: What if You Have 10,000 Files?',
          badge: 'The Scaling Ceiling',
          shortDesc: 'Try renaming or modifying 10,000 files by hand in a graphical window.',
          explanation: 'The GUI is intuitive for human discovery, but it collapses when scale increases. How would you rename 10,000 image files to add a timestamp prefix using a mouse? You would have to click, press F2, type, and press Enter 10,000 times! Furthermore, datacenters do not have monitors, and running a GUI on a cloud server wastes 1GB+ of expensive RAM.',
          realWorldExample: 'Managing 500 Kubernetes nodes across 3 cloud regions using a mouse is physically impossible.',
          technicalDetails: [
            'No native composability: you cannot easily pipe the visual output of one GUI window into another.',
            'Remote GUI protocols (VNC, RDP) require high bandwidth and suffer severe latency over the internet.',
            'Next: Let\'s see how the Command Line Interface solves this problem with speed and power!'
          ],
          commands: [
            { cmd: '# Manual GUI effort', explanation: '10,000 files * 5 seconds per file = ~14 hours of continuous manual clicking!', output: 'ERROR: Human exhaustion. Zero automation.' }
          ],
          activeComponentIds: ['gui_interface'],
          activeConnectionIds: []
        }
      ]
    },
    {
      id: 's5-scene-2',
      sceneNumber: 2,
      title: 'CLI Interaction: Power, Precision & Speed',
      subtitle: 'Execute five fundamental Linux commands in an animated terminal and inspect live results.',
      steps: [
        {
          stepNumber: 1,
          title: 'Open the Terminal & Check Location: `pwd`',
          badge: 'Command 1 of 5',
          shortDesc: 'Print Working Directory to confirm current location in the filesystem tree.',
          explanation: 'The engineer opens a terminal. The shell displays a prompt like `ubuntu@server:~$ `. To determine the current location in the directory hierarchy, the user enters `pwd` (Print Working Directory). The shell resolves the current working directory path from the kernel and outputs `/home/ubuntu`.',
          realWorldExample: 'Always verifying where you are before running potentially destructive deletion or deployment commands.',
          technicalDetails: [
            '`pwd` calls the `getcwd()` (Get Current Working Directory) system call.',
            'Every process maintains a current working directory pointer in its kernel `task_struct->fs->pwd`.',
            'Relative paths are evaluated starting from this current working directory.'
          ],
          commands: [
            { cmd: 'pwd', explanation: 'Print the absolute path of the current working directory.', output: '/home/ubuntu' }
          ],
          activeComponentIds: ['cli_interface'],
          activeConnectionIds: [],
          flowPackets: [
            { from: 'cli_interface', to: 'cli_interface', label: 'Execute: pwd -> Output: /home/ubuntu' }
          ]
        },
        {
          stepNumber: 2,
          title: 'List Directory Contents: `ls -la`',
          badge: 'Command 2 of 5',
          shortDesc: 'List all directory contents with detailed permissions, owner, size, and hidden files.',
          explanation: 'The user enters `ls -la`. The `-l` flag instructs `ls` to use a detailed long listing format; the `-a` flag includes hidden files (files beginning with a dot `.`). The output reveals permissions (`drwxr-xr-x`), owner, group, file size, modification date, and filename.',
          realWorldExample: 'Checking whether configuration files like `.bashrc` or `.env` exist in the project directory.',
          technicalDetails: [
            'Hidden files in Linux are simply files whose names start with a period (`.`).',
            '`.` represents the current directory; `..` represents the parent directory.',
            'Color coding: blue for directories, green for executables, cyan for symbolic links.'
          ],
          commands: [
            { cmd: 'ls -la', explanation: 'List directory entries in long format including hidden dotfiles.', output: 'total 24\ndrwxr-xr-x 4 ubuntu ubuntu 4096 Nov 22 10:15 .\ndrwxr-xr-x 3 root   root   4096 Oct 18 08:30 ..\n-rw-r--r-- 1 ubuntu ubuntu  890 Nov 22 09:30 file.txt\n-rw------- 1 ubuntu ubuntu 1204 Nov 22 10:00 .bash_history' }
          ],
          activeComponentIds: ['cli_interface'],
          activeConnectionIds: [],
          flowPackets: [
            { from: 'cli_interface', to: 'cli_interface', label: 'Execute: ls -la -> Formatted file table' }
          ]
        },
        {
          stepNumber: 3,
          title: 'Create a Directory: `mkdir project`',
          badge: 'Command 3 of 5',
          shortDesc: 'Make a new directory folder in the current filesystem tree.',
          explanation: 'The user wants to organize files into a new folder. They execute `mkdir project`. The shell spawns `/usr/bin/mkdir`, which calls the `mkdirat()` system call. The kernel allocates an inode with directory type (`S_IFDIR`), creates the default `.` and `..` directory entries, and adds `project` to `/home/ubuntu`.',
          realWorldExample: 'Creating a deployment directory structure: `mkdir -p /var/www/my-app/releases`.',
          technicalDetails: [
            '`mkdir` calls the `mkdirat(AT_FDCWD, "project", 0777)` system call.',
            'The requested mode (`0777`) is filtered by the user\'s `umask` (commonly `0022`), creating permissions `0755` (`rwxr-xr-x`).',
            'The `-p` flag creates nested parent directories automatically without failing if they already exist.'
          ],
          commands: [
            { cmd: 'mkdir project', explanation: 'Create a directory named project in the current working directory.', output: '[Directory "project" created]' }
          ],
          activeComponentIds: ['cli_interface'],
          activeConnectionIds: [],
          flowPackets: [
            { from: 'cli_interface', to: 'cli_interface', label: 'Execute: mkdir project -> syscall mkdirat()' }
          ]
        },
        {
          stepNumber: 4,
          title: 'Copy a File: `cp file.txt project/`',
          badge: 'Command 4 of 5',
          shortDesc: 'Copy the file into the new project directory.',
          explanation: 'The user executes `cp file.txt project/`. The `cp` command opens the source file `file.txt` in read mode, creates `project/file.txt` in write mode, and streams the contents. On modern Linux kernels, `cp` utilizes the `copy_file_range()` system call, allowing the kernel to perform an ultra-fast in-kernel or reflink copy without bouncing data back and forth to user space.',
          realWorldExample: 'Backing up a critical configuration file: `cp /etc/nginx/nginx.conf /etc/nginx/nginx.conf.bak`.',
          technicalDetails: [
            '`copy_file_range()` is an optimized zero-copy system call.',
            'On Copy-On-Write filesystems (btrfs/zfs), `cp --reflink` duplicates the file pointer in 1 millisecond using 0 additional disk space.',
            'The `-r` (recursive) flag is required when copying directories.'
          ],
          commands: [
            { cmd: 'cp file.txt project/', explanation: 'Copy file.txt into the project directory.', output: '[File copied to project/file.txt]' }
          ],
          activeComponentIds: ['cli_interface'],
          activeConnectionIds: [],
          flowPackets: [
            { from: 'cli_interface', to: 'cli_interface', label: 'Execute: cp file.txt project/ -> copy_file_range()' }
          ]
        },
        {
          stepNumber: 5,
          title: 'Navigate into Directory: `cd project`',
          badge: 'Command 5 of 5',
          shortDesc: 'Change the shell\'s current working directory to the target folder.',
          explanation: 'The user types `cd project` and presses Enter. Notice something crucial: `cd` is NOT an external binary file in `/usr/bin/`! It is a Shell Builtin command. Why? Because if `cd` were an external program, it would fork a child process, change the child\'s directory, and exit, leaving your shell in the exact same directory! Instead, the shell itself executes the `chdir()` system call.',
          realWorldExample: 'Navigating between project roots, configuration folders, and log directories.',
          technicalDetails: [
            '`cd` must be a shell builtin; it executes `chdir("/home/ubuntu/project")`.',
            '`cd ~` or `cd` alone jumps to the user\'s home directory `$HOME`.',
            '`cd -` jumps back to the previous directory stored in `$OLDPWD`.'
          ],
          commands: [
            { cmd: 'cd project && pwd', explanation: 'Change working directory into project and verify updated path.', output: '/home/ubuntu/project' }
          ],
          activeComponentIds: ['cli_interface'],
          activeConnectionIds: [],
          flowPackets: [
            { from: 'cli_interface', to: 'cli_interface', label: 'Execute: cd project -> Shell internal chdir()' }
          ]
        }
      ]
    },
    {
      id: 's5-scene-3',
      sceneNumber: 3,
      title: 'GUI vs CLI: Architectural Comparison & Automation',
      subtitle: 'Compare graphical and command line interfaces across 6 key engineering dimensions and demonstrate script automation.',
      steps: [
        {
          stepNumber: 1,
          title: 'Dimension 1 & 2: Ease of Use vs Automation',
          badge: 'Comparison 1/3',
          shortDesc: 'GUI is discoverable for beginners; CLI is programmable and automatable.',
          explanation: 'GUI applications excel at initial discoverability: menus and buttons tell you what options exist without memorizing syntax. However, you cannot easily automate a GUI. In contrast, every CLI command can be saved in a script, checked into Git, and executed automatically by continuous integration pipelines.',
          realWorldExample: 'A developer clicks buttons in a GUI to test a tool once, but writes a Bash script or Dockerfile for production deployment.',
          technicalDetails: [
            'GUI: Interactive, visual, non-reproducible manual labor.',
            'CLI: Composable text streams (`stdin`, `stdout`), deterministic, 100% reproducible.',
            'CLI exit codes enable automated conditional branching: `if command; then ... fi`.'
          ],
          commands: [
            { cmd: 'test -f config.json && echo "Config exists" || echo "Missing config"', explanation: 'Conditional logic based on CLI command exit status.', output: 'Config exists' }
          ],
          activeComponentIds: ['gui_interface', 'cli_interface'],
          activeConnectionIds: []
        },
        {
          stepNumber: 2,
          title: 'Dimension 3 & 4: Remote Access & Resource Usage',
          badge: 'Comparison 2/3',
          shortDesc: 'CLI operates over low-bandwidth SSH using 5MB RAM; GUI requires high-speed video streams and 1GB+ RAM.',
          explanation: 'In cloud engineering, servers live in remote datacenters across the world. A CLI SSH connection transmits only raw ASCII/UTF-8 text characters—it consumes less than 50 Kbps of bandwidth and works reliably even on a spotty mobile connection. A GUI desktop requires streaming millions of high-resolution pixels (VNC/RDP), lagging severely. Furthermore, a headless CLI server wastes zero CPU or RAM on desktop compositing.',
          realWorldExample: 'Connecting via SSH to an AWS EC2 instance in Tokyo from London with zero visual lag.',
          technicalDetails: [
            'SSH (Secure Shell) encrypts text traffic on port 22.',
            'A headless Linux server runs happily on a tiny 512MB RAM virtual machine.',
            'Server distributions (Ubuntu Server, RHEL Server) omit X11/Wayland entirely for security and performance.'
          ],
          commands: [
            { cmd: 'ssh -V && free -m', explanation: 'SSH tool version and minimal memory footprint on headless Linux.', output: 'OpenSSH_9.6p1 Ubuntu-3ubuntu13.4, OpenSSL 3.0.13\n              total        used        free\nMem:             970         112         680' }
          ],
          activeComponentIds: ['gui_interface', 'cli_interface'],
          activeConnectionIds: []
        },
        {
          stepNumber: 3,
          title: 'Dimension 5 & 6: Repetitive Tasks & Administration at Scale',
          badge: 'Comparison 3/3',
          shortDesc: 'Handle 10,000 servers or 1,000,000 files with a single loop.',
          explanation: 'The superpower of the CLI is scale. A task that takes 4 hours of tedious manual clicking in a file manager (like finding all `.log` files older than 30 days and compressing them) can be expressed in a single line of shell script: `find /var/log -name "*.log" -mtime +30 -exec gzip {} \\;`. The command runs in seconds with zero human intervention.',
          realWorldExample: 'Rotating, compressing, and archiving log files across 2,000 production web servers at 2:00 AM.',
          technicalDetails: [
            'Unix pipes (`|`) connect standard output of one command to standard input of another.',
            'GNU `parallel` and `xargs` parallelize command execution across multiple CPU cores.',
            'Infrastructure as Code (Terraform, Ansible) drives infrastructure exclusively via CLI APIs.'
          ],
          commands: [
            { cmd: 'for i in {1..5}; do touch "log_$i.txt"; done && ls log_*.txt', explanation: 'Generating 5 files in a fraction of a millisecond using a shell loop.', output: 'log_1.txt  log_2.txt  log_3.txt  log_4.txt  log_5.txt' }
          ],
          activeComponentIds: ['cli_interface', 'script_engine'],
          activeConnectionIds: ['cli-script']
        },
        {
          stepNumber: 4,
          title: 'Automation in Action: The Shell Script',
          badge: 'Live Script Demo',
          shortDesc: 'Observe an automated script performing backup, compression, and cleanup in seconds.',
          explanation: 'Here is what real Linux automation looks like. Instead of clicking through windows, an engineer writes a script `backup.sh`: it creates a timestamped archive, compresses files with gzip, verifies the integrity of the archive, and removes stale files. The script can be scheduled in `cron` or triggered by a webhook, running flawlessly for years.',
          realWorldExample: 'Automated nightly database backup script running via `cron` at 03:00 UTC every day.',
          technicalDetails: [
            'Shebang `#!/bin/bash` specifies the interpreter path.',
            '`set -euo pipefail` halts execution immediately if any command, variable, or pipeline fails.',
            'Automated alerts: Send webhook notifications to Slack or PagerDuty on failure.'
          ],
          commands: [
            { cmd: 'tar -czf backup_$(date +%F).tar.gz project/ && ls -lh backup_*.tar.gz', explanation: 'Create a timestamped compressed gzip archive of the project directory.', output: '-rw-r--r-- 1 ubuntu ubuntu 450K Nov 22 10:20 backup_2026-11-22.tar.gz' }
          ],
          activeComponentIds: ['script_engine'],
          activeConnectionIds: ['cli-script'],
          flowPackets: [
            { from: 'script_engine', to: 'cli_interface', label: 'Automated Batch Execution: 100% Complete' }
          ]
        }
      ]
    }
  ],
  commonMistakes: [
    {
      mistake: 'Believing CLI and GUI are two different operating systems',
      correction: 'GUI and CLI are simply two different user interfaces to the exact same Linux operating system kernel. They use the same filesystem, same drivers, and same system calls.',
      why: 'A file created in the terminal immediately appears in the graphical file manager, and vice versa.'
    },
    {
      mistake: 'Thinking `cd` is an executable binary file in `/usr/bin/`',
      correction: '`cd` is a Shell Builtin command. An external program cannot change the working directory of its parent shell process.',
      why: 'Processes in Linux cannot alter their parent process\'s current working directory pointer.'
    },
    {
      mistake: 'Assuming enterprise Linux servers should always have a desktop installed',
      correction: 'Production cloud servers virtually never install a desktop GUI. GUIs waste 1GB+ RAM, introduce hundreds of unnecessary packages, and dramatically expand the security vulnerability attack surface.',
      why: 'Cloud servers are managed headlessly via SSH, configuration management (Ansible), and container orchestration (Kubernetes).'
    }
  ],
  knowledgeCheck: [
    {
      id: 's5-q1',
      question: 'Why are production cloud servers and enterprise datacenters deployed without a Graphical User Interface (headless)?',
      options: [
        'Because Linux cannot display colors on screens',
        'To save system resources (RAM/CPU), minimize software vulnerabilities, and enable automated SSH management at scale',
        'Because graphics cards are illegal in enterprise datacenters',
        'Because Linux commands cannot execute when a monitor is connected'
      ],
      correctIndex: 1,
      explanation: 'Headless servers consume negligible memory (~100MB vs 1.5GB+), eliminate unnecessary graphic packages (reducing CVEs), and are managed via automated code and SSH.'
    },
    {
      id: 's5-q2',
      question: 'Why MUST the `cd` (change directory) command be implemented as a shell builtin rather than an external program?',
      options: [
        'Because Linux disks do not have space to store a `cd` binary',
        'Because an external binary would run in a child process and changing its directory would not affect the parent shell session',
        'Because `cd` requires root permissions to execute',
        'Because standard filesystems cannot navigate backwards'
      ],
      correctIndex: 1,
      explanation: 'Linux child processes cannot modify their parent process\'s working directory. Therefore, the shell itself must execute `chdir()` directly as a builtin.'
    },
    {
      id: 's5-q3',
      question: 'What is the primary advantage of the Command Line Interface over a GUI for administrative tasks involving thousands of files?',
      options: [
        'The CLI requires the user to type faster',
        'The CLI allows composability, batch loops, and script automation to process thousands of items in seconds without manual clicking',
        'The CLI eliminates the need for filesystem permissions',
        'The CLI bypasses the Linux kernel'
      ],
      correctIndex: 1,
      explanation: 'CLI commands can be combined with loops (`for`), pipes (`|`), and shell scripts to automate repetitive tasks across thousands of files or machines in seconds.'
    }
  ],
  practicalAssignment: {
    title: 'CLI Navigation & Automated Scripting Challenge',
    scenario: 'You need to automate the creation of a standard project directory structure and verify file listings from the command line without using any graphical tools.',
    tasks: [
      'Print your current working directory using `pwd`.',
      'Create a nested project directory structure: `mkdir -p lab_workspace/{src,config,logs,backup}`.',
      'Generate three test log files using a shell loop: `for i in 1 2 3; do echo "Log entry $i" > "lab_workspace/logs/app_$i.log"; done`.',
      'Perform a detailed long listing of the generated log files including timestamps and sizes using `ls -la lab_workspace/logs/`.',
      'Copy all log files into the backup folder with a single command: `cp lab_workspace/logs/*.log lab_workspace/backup/`.'
    ],
    deliverable: 'A terminal transcript showing the creation of the nested directories, the shell generation loop, and the verification listing in `lab_workspace/backup/`.',
    expectedCommand: 'mkdir -p lab_workspace/{src,config,logs,backup} && ls -R lab_workspace'
  }
};

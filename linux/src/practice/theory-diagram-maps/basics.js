// Route-specific teaching frames. Each still uses the normal Stage node kinds.
const root = 'basics/guide/foundations/';
const still = (title, caption, ...nodes) => ({ title, caption, nodes });
const frame = (step, beat, title, caption) => ({ lesson: 'basics', step, beat, title, caption });

export const basicsDiagrams = {
  'basics/overview': frame(0, 3, 'Reading the kernel release', 'The running kernel returns its release to uname.'),
  'basics/the-kernel': frame(1, 5, 'Inspecting CPU and memory', 'The kernel provides CPU and memory information to user-space tools.'),
  'basics/the-shell': frame(2, 5, 'A shell pipeline', 'Bash connects the output of ls to the input of head.'),
  'basics/system-calls': frame(3, 3, 'Listing an open directory', 'getdents64 returns directory entries through the kernel boundary.'),
  'basics/distributions': frame(4, 6, 'A shared kernel', 'Different distributions package tools around the Linux kernel.'),
  'basics/everything-is-a-file': still('Device paths', 'Writing output to /dev/null discards it.', 'shell|Command', 'file|/dev/null', 'hw|Discard'),
  'basics/users-privileges': still('One-command elevation', 'sudo can run an allowed command with an elevated effective identity.', 'user|Regular user', 'auth|sudo policy', 'proc|Allowed command'),
  'basics/recap': frame(5, 3, 'The Linux stack', 'Hardware, kernel and user-space tools make up the running system.'),
  [root+'subtopic-1/overview']: still('Inside a computer', 'The operating system coordinates processing, memory and devices.', 'hw|CPU', 'cache|RAM', 'disk|Storage'),
  [root+'subtopic-1/s1-scene-1']: still('From input to display', 'Input goes to the CPU for processing and a display presents the result.', 'hw|Input device', 'kernel|CPU', 'monitor|Display'),
  [root+'subtopic-1/s1-scene-2']: still('An operating system mediates access', 'Programs request hardware operations through the operating system.', 'proc|Application', 'kernel|Operating system', 'hw|Hardware'),
  [root+'subtopic-1/s1-scene-3']: still('Two kernel responsibilities', 'The kernel schedules process work and manages memory.', 'proc|Process', 'kernel|Scheduler', 'cache|Memory'),
  [root+'subtopic-1/review']: still('Memory and storage', 'RAM holds working data. Persistent storage retains saved files after shutdown.', 'cache|RAM', 'proc|Save file', 'disk|Persistent disk'),
  [root+'subtopic-2/overview']: still('Linux and GNU', 'GNU tools and the Linux kernel are separate parts of a distribution.', 'pkg|GNU tools', 'kernel|Linux kernel', 'pkg|Distribution'),
  [root+'subtopic-2/s2-scene-1']: still('Two Linux milestones', 'Linux began in 1991 and the kernel project continues today.', 'file|1991|First releases', 'kernel|Linux', 'server|Today|Maintained kernel'),
  [root+'subtopic-2/s2-scene-2']: still('Software layers', 'A user-space program can call a system library to request kernel services.', 'proc|Program', 'pkg|System library', 'kernel|Kernel'),
  [root+'subtopic-2/s2-scene-3']: still('Package families', 'Debian-family and Fedora-family systems use different package formats.', 'pkg|Debian|DEB', 'kernel|Linux', 'pkg|Fedora|RPM'),
  [root+'subtopic-2/review']: still('Kernel and distribution', 'Installing a distribution brings a kernel and user-space software together.', 'pkg|Installer', 'kernel|Kernel', 'shell|User-space tools'),
  [root+'subtopic-3/overview']: still('User and kernel privilege', 'System calls provide a controlled entry into the kernel.', 'proc|User mode', 'gateway|System call', 'kernel|Kernel mode'),
  [root+'subtopic-3/s3-scene-1']: still('Hardware to application', 'The kernel manages hardware and exposes interfaces to applications.', 'hw|Hardware', 'kernel|Linux kernel', 'proc|Application'),
  [root+'subtopic-3/s3-scene-2']: still('Reading file data', 'A read can obtain cached file data without accessing the disk.', 'proc|read()', 'kernel|File access', 'cache|Page cache'),
  [root+'subtopic-3/s3-scene-3']: still('CPU privilege levels', 'On x86, ordinary user code and kernel code run at different privilege levels.', 'proc|Ring 3', 'gateway|Controlled entry', 'kernel|Ring 0'),
  [root+'subtopic-3/review']: still('Library calls and system calls', 'A library can buffer output before asking the kernel to write it.', 'proc|printf()', 'cache|Output buffer', 'kernel|write()'),
  [root+'subtopic-4/overview']: still('From terminal to system service', 'The shell launches a program, which can request a kernel operation.', 'shell|Shell', 'proc|Program', 'kernel|Kernel'),
  [root+'subtopic-4/s4-scene-1']: still('Two halves of the stack', 'Device drivers live below the interface used by user-space libraries.', 'pkg|Libraries', 'kernel|System calls', 'hw|Device drivers'),
  [root+'subtopic-4/s4-scene-2']: still('Listing /home/ubuntu', 'The shell starts ls, which requests directory entries and file metadata.', 'shell|ls -la', 'dir|/home/ubuntu', 'file|Metadata'),
  [root+'subtopic-4/s4-scene-3']: still('Inspect the running system', 'Commands can identify the running kernel and read exposed configuration.', 'shell|Diagnostics', 'kernel|uname', 'file|/etc/os-release'),
  [root+'subtopic-4/review']: still('Directory entries and permissions', 'A directory entry associates a name with an inode. File mode comes from inode metadata.', 'dir|File name', 'storage|Inode', 'auth|File mode'),
  [root+'subtopic-6/overview']: still('Startup handoff', 'Firmware starts the bootloader, which selects and loads a kernel.', 'hw|Firmware', 'file|Bootloader', 'kernel|Kernel'),
  [root+'subtopic-6/s6-scene-1']: still('From kernel to services', 'Early user space locates the root filesystem before normal services start.', 'kernel|Kernel', 'disk|Root mount', 'service|systemd'),
  [root+'subtopic-6/s6-scene-2']: still('Diagnose slow startup', 'Compare boot timing with the logs from the same boot.', 'service|Boot units', 'monitor|systemd-analyze', 'log|Boot journal'),
  [root+'subtopic-6/s6-scene-3']: still('Locate the boot failure', 'An initramfs root-mount failure happens before normal services start.', 'file|initramfs', 'disk|Root mount', 'service|Normal startup'),
  [root+'subtopic-6/review']: still('Firmware and partition tables', 'Firmware mode and disk partition format describe different parts of startup.', 'hw|BIOS / UEFI', 'disk|MBR / GPT'),
};
const roadmap = [
  ['Linux foundations', 'Build Linux skills before applying them to production tools.', 'shell|Linux basics', 'server|Systems', 'proc|DevOps'],
  ['Foundation and application', 'Start with a Linux capability, then practise it in a tool.', 'file|Concept', 'shell|Practice', 'proc|Application'],
  ['Running containers', 'A container runtime starts processes that share the host kernel.', 'pkg|Image', 'container|Container', 'kernel|Host kernel'],
  ['Connecting workloads', 'Container workloads use network interfaces and routes to exchange traffic.', 'container|Workload', 'gateway|Network path', 'container|Peer'],
  ['From logs to observability', 'Collectors bring service logs to a place where they can be searched.', 'service|Service', 'log|Log collector', 'monitor|Dashboard'],
  ['Kernel events and eBPF', 'An eBPF program can observe supported kernel events.', 'kernel|Event', 'proc|eBPF program', 'monitor|Observation'],
  ['Workload access controls', 'Identity and policy determine access to workload resources.', 'user|Identity', 'auth|Policy', 'container|Workload'],
  ['Cloud Linux administration', 'A Linux instance needs network access and attached storage.', 'gateway|Network', 'server|Linux instance', 'disk|Block storage'],
  ['Kubernetes workloads', 'A pod runs containers on a node and connects them to the cluster network.', 'server|Node', 'container|Pod', 'gateway|Cluster network'],
  ['From Git to deployment', 'A pipeline turns a versioned change into a tested release.', 'file|Git commit', 'proc|CI pipeline', 'pkg|Release'],
  ['Infrastructure as code', 'Infrastructure tooling compares desired configuration with existing resources.', 'file|Configuration', 'proc|Plan', 'server|Resources'],
  ['Service networking', 'A proxy mediates requests between applications.', 'proc|Client', 'gateway|Service proxy', 'service|API'],
  ['Reliability evidence', 'Compare application behavior with CPU, memory and disk observations.', 'service|Application', 'monitor|Host metrics', 'log|Incident record'],
  ['From concepts to tools', 'Shell skills support repeatable work with services and infrastructure.', 'shell|Fundamentals', 'service|Operations', 'proc|Automation'],
  ['Practise and verify', 'Study a concept, try it in a lab, and record what you observed.', 'file|Concept', 'shell|Lab', 'log|Evidence'],
];
roadmap.forEach(([title, caption, ...nodes], index) => {
  basicsDiagrams[root+'why-linux/part-'+(index+1)] = still(title, caption, ...nodes);
});



basicsDiagrams[root+'subtopic-1/s1-scene-1'].paths = [[0, 1, 2]];
basicsDiagrams[root+'subtopic-1/s1-scene-2'].paths = [[0, 1, 2]];
basicsDiagrams['basics/everything-is-a-file'].paths = [[0, 1, 2]];
basicsDiagrams['basics/users-privileges'].paths = [[0, 1, 2]];

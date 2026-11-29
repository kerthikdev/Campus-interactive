const chapters = [
  ['Follow the boot handoff', 'Firmware starts a loader, which loads the kernel before early user space and the main init system run.', 'hw|Firmware', 'file|Bootloader', 'kernel|Kernel', 'disk|initramfs', 'service|PID 1'],
  ['Compare firmware boot paths', 'Legacy BIOS reads boot code. UEFI can launch an EFI executable from the EFI system partition.', 'hw|BIOS', 'disk|Boot code', 'hw|UEFI', 'file|EFI executable'],
  ['Choose a GRUB entry', 'GRUB selects the kernel and initramfs and passes the kernel command line.', 'file|GRUB entry', 'kernel|Selected kernel', 'disk|Selected initramfs'],
  ['Initialize the system in the kernel', 'The kernel initializes hardware and prepares to start early user space.', 'kernel|Loaded kernel', 'hw|Discovered hardware', 'proc|Early user space'],
  ['Find the real root filesystem', 'Early user space loads components needed to find and mount the real root.', 'disk|initramfs', 'proc|Early userspace tools', 'dir|Real root filesystem'],
  ['Identify the system manager', 'Inspect PID 1 to identify which program starts and manages system units.', 'shell|ps -p 1', 'service|systemd', 'proc|Managed units'],
  ['Choose the boot target', 'The default target pulls in its dependencies during startup.', 'shell|systemctl get-default', 'service|Default target', 'proc|Required units'],
  ['Find the startup bottleneck', 'Use systemd-analyze to inspect elapsed time and examine the dependency chain.', 'shell|systemd-analyze time', 'monitor|Startup timing', 'file|Critical chain'],
  ['Translate fstab into boot mounts', 'The system reads fstab to identify configured devices and mount points.', 'file|/etc/fstab', 'disk|Device UUID', 'dir|Mount point'],
  ['Keep a known-good kernel available', 'Verify the running kernel separately from installed versions and retain a tested recovery entry.', 'shell|uname -r', 'kernel|Running release', 'file|Known-good boot entry'],
  ['Check the Secure Boot trust chain', 'Signature checks enforce which boot components may run when Secure Boot is enabled.', 'hw|UEFI trust', 'auth|Signature validation', 'file|Trusted boot component'],
  ['Trace an EC2 startup', 'Inspect instance startup and boot diagnostics to locate the first failing stage.', 'server|EC2 instance', 'disk|Root EBS volume', 'log|Boot diagnostics'],
  ['Locate the failing boot layer', 'Use the symptom and device information to determine whether root storage is discoverable.', 'log|Boot error', 'shell|lsblk -f', 'disk|Root device'],
  ['Inspect an unbootable root from rescue', 'Use a recovery environment to identify and inspect the affected root filesystem.', 'server|Recovery environment', 'shell|lsblk -f', 'dir|Affected root'],
  ['Record evidence for later comparison', 'Capture boot health indicators while the system is working so later failures have a baseline.', 'file|Boot health script', 'monitor|Startup baseline', 'log|Saved findings'],
  ['Verify recovery during a boot lab', 'Use a disposable lab to reproduce a startup issue and confirm that the repaired system boots.', 'server|Disposable lab', 'log|Observed failure', 'service|Verified startup'],
  ['Review the boot responsibilities', 'Review what firmware, the kernel and PID 1 each do before attempting the questions.', 'hw|Firmware', 'kernel|Kernel', 'service|System manager'],
  ['Select a boot inspection command', 'Choose the command that reports the kernel release, startup timing or boot journal.', 'shell|uname -r', 'shell|systemd-analyze', 'shell|journalctl -b'],
  ['Recover and verify an EC2 boot', 'Inspect a failed instance’s root volume from recovery, then verify startup after repair.', 'server|Failed instance', 'disk|Root EBS volume', 'server|Recovery host', 'monitor|Boot verification'],
];

const notes = {
  overview: ['Follow the power-on sequence', 'Track control from firmware to the bootloader, kernel and init system.', 'hw|Power on', 'file|Loader', 'kernel|Linux', 'service|Init'],
  'bios-uefi': ['Find the EFI boot file', 'On UEFI systems, a firmware boot entry can point to an EFI application on the system partition.', 'hw|UEFI firmware', 'disk|EFI system partition', 'file|EFI application'],
  grub: ['Choose which kernel to start', 'GRUB loads the kernel and initramfs specified by the chosen entry.', 'file|GRUB menu', 'kernel|Kernel image', 'disk|Initial RAM filesystem'],
  'kernel-initramfs': ['Hand off to the real root', 'The kernel starts early userspace from initramfs, which prepares the real root filesystem.', 'kernel|Kernel start', 'disk|Initramfs tools', 'dir|Real root'],
  'boot-targets': ['Read the default target', 'Use systemctl get-default to see the target normally selected at boot.', 'shell|systemctl get-default', 'service|Default target', 'proc|Startup dependencies'],
  'rescue-mode': ['Inspect the host from rescue mode', 'Use the reduced startup environment to inspect storage and recover configuration.', 'service|Rescue target', 'shell|Rescue shell', 'file|Configuration'],
  recap: ['Trace a failed handoff', 'Locate the last successful stage before choosing a recovery action.', 'file|Bootloader', 'kernel|Kernel start', 'dir|Root mount', 'service|User space'],
};

export const bootDiagrams = Object.fromEntries([
  ['boot/masterclass/overview', ['The full Linux boot path', 'Follow startup from the firmware to the running service manager.', 'hw|Firmware', 'file|GRUB', 'kernel|Linux kernel', 'disk|initramfs', 'service|systemd']],
  ['boot/masterclass/objectives', ['Startup, diagnosis and recovery', 'The course follows the startup sequence and the tools used to recover a broken boot.', 'hw|Startup', 'log|Diagnosis', 'server|Recovery']],
  ...chapters.map((entry, i) => ['boot/masterclass/chapter-' + (i + 1), entry]),
  ...Object.entries(notes).map(([route, entry]) => ['boot/' + route, entry]),
].map(([route, [title, caption, ...nodes]]) => [route, { title, caption, nodes }]));

bootDiagrams['boot/masterclass/chapter-2'].paths = [[0, 1], [2, 3]];

import { FS_RAW, FS_READY, FS_COVERED, FS_DIRTY, FS_FULL, FS_OPEN } from '../interactive/linux/src/lessons/_filesystem-management.js';
import { FORMAT, MKDIR, MOUNT, ATTACH, UMOUNT, UUID, BACKUP, FSTAB, READ_CHECK, FORCE_CHECK, DU_TREE } from '../interactive/linux/src/lessons/_filesystem-guides.js';

const out = (command, contains) => ({ command, contains });
const exit = (command, code) => ({ command, code });
const make = (step, title, why, goals, steps, mistake, fixtures = FS_RAW) =>
  ({ step, title, why, goals, steps, mistake, fixtures });
const FIND = 'findmnt /mnt/data';
const SPACE = 'df -hT /mnt/data';
const VERIFY = 'findmnt --verify';
const REMOUNT = 'sudo mount -a';
const TYPE = 'lsblk -f /dev/sdb1';
const READONLY = 'sudo mount -o ro /dev/sdb1 /mnt/data';
const BAD_ENTRY = "echo 'UUID=00000000-0000-0000-0000-000000000000 /mnt/missing ext4 defaults 0 2' | sudo tee -a /etc/fstab";
const BUSY = { ...FS_READY, filesystemLab: { openFiles: [
  { pid: 812, name: 'sshd', path: '/mnt/data/session.log', fd: '3w' },
] } };

export const filesystemPractice = [
  make(1, 'Recognize filesystem metadata', 'Review a running system before preparing a spare partition.',
    ['List recognized filesystem types.', 'Read a sample file’s inode and size.', 'Identify the root mount.'],
    [[out('cat /proc/filesystems | head -5', 'ext4')], [out('stat /home/alex/notes.txt', 'Inode:')], [out('findmnt /', '/dev/sda2')]],
    'stat /home/alex/absent.txt'),
  make(1, 'Distinguish a partition from a mount', 'Identify the blank spare disk in an otherwise running lab.',
    ['Compare formatted partitions with the spare.', 'Look up the source for the root path.'],
    [[out('lsblk -f', 'rootfs')], [out('df -h /', '/dev/sda2')]], 'findmnt /mnt/missing'),

  make(2, 'Inventory the root tree', 'Show a teammate the top-level directories and how links are displayed.',
    ['List the root entries.', 'Mark directories and symbolic links.', 'Draw only the first directory level.'],
    [[out('ls /', 'lost+found')], [out('ls -F /', 'bin@')], [out('tree -L 1 /', 'usr/bin')]], 'tree -L 0 /'),
  make(2, 'Identify the device holding root', 'A configuration file has an absolute path. Find the filesystem that contains it.',
    ['Read the system configuration path.', 'Find the source for the root directory.'],
    [[out('cat /etc/os-release', 'Ubuntu')], [out('df -h /etc/os-release', '/dev/sda2'), out('findmnt /', 'ext4')]], 'df -h /missing'),

  make(3, 'Trace a command through merged /usr', 'Learn where the shell finds ls and why /bin and /usr/bin contain the same commands.',
    ['Read PATH and resolve ls.', 'Inspect the /bin symlink.', 'List the user commands through the link.'],
    [['echo $PATH', out('which ls', '/usr/bin/ls')], [out('ls -l /bin', '-> usr/bin'), out('file /bin', 'symbolic link')],
      [out('ls /bin', 'ls')]], 'ls /usr/bin/missing'),
  make(3, 'Locate admin tools, libraries and local scripts', 'Distinguish commands shipped by the distro from tools added by a site administrator.',
    ['List the administrative executables.', 'Inspect a command’s libraries and the kernel release.', 'Find the site-maintained script.'],
    [[out('ls /sbin', 'mkfs')], [out('ldd /bin/ls', 'libc.so.6'), out('uname -r', '6.8.')], [out('ls /usr/local/bin', 'site-report')]],
    'ldd /usr/bin/missing'),

  make(4, 'Find system settings and logs', 'Find two configuration records and look for recent service activity.',
    ['Read the system hostname and OS release.', 'Read the last two lines of the system log.'],
    [[out('cat /etc/hostname', 'web01'), out('cat /etc/os-release', 'Ubuntu')], [out('sudo tail -2 /var/log/syslog', 'nginx')]],
    'cat /etc/shadow'),
  make(4, 'Compare ordinary and administrative homes', 'Find the learner’s hidden settings and check root’s private home permissions.',
    ['List the dotfiles in the current home.', 'Confirm mode 0700 on the administrative home.'],
    [[out('ls -a ~', '.bashrc')], [out('ls -ld /root', 'drwx------')]], 'cd /root'),

  make(5, 'Read CPU and memory from virtual files', 'Inspect runtime information exposed by the kernel without reading a disk power-on log.',
    ['Read the first lines of CPU information.', 'Read memory counters and system uptime.', 'Find the network device names in sysfs.'],
    [[out('cat /proc/cpuinfo | head -3', 'Virtual CPU')], [out('cat /proc/meminfo | head -3', 'MemAvailable'), out('cat /proc/uptime', '86400')],
      [out('ls /sys/class/net', 'eth0')]], 'cat /proc/not-present'),
  make(5, 'Identify special devices and shared directories', 'Check the device types, sticky bit and conventional locations for mounts.',
    ['Compare a block and character device.', 'Inspect the sticky bit on /tmp.', 'Find the manual and removable-media mount directories.'],
    [[out('ls -l /dev/sda /dev/null', 'crw')], [out('ls -ld /tmp', 'drwxrwxrwt')], [out('ls -ld /mnt /media', '/media')]],
    'ls /dev/sdz'),

  make(6, 'Format a labeled ext4 partition', 'Prepare the unmounted virtual partition for a data volume.',
    ['Inspect the blank target.', 'Create ext4 and label it data.', 'Confirm the type, label and UUID.'],
    [[out(TYPE, 'sdb1')], [out(FORMAT, 'Creating journal')], [out(TYPE, 'ext4'), out(UUID, '1b2c4709')]], 'mkfs.ext4 /dev/sdb1'),
  make(6, 'Validate an XFS overwrite decision', 'The spare partition already has ext4. Test the guard before intentionally replacing it in the sandbox.',
    ['Read the current signature.', 'Observe that mkfs.xfs asks for an explicit overwrite.', 'Force the virtual overwrite and check the new type.'],
    [[out(TYPE, 'ext4')], [exit('sudo mkfs.xfs /dev/sdb1', 1)], ['sudo mkfs.xfs -f /dev/sdb1', out(TYPE, 'xfs')]],
    'sudo mkfs.xfs /dev/sdb1', FS_READY),
  make(6, 'Create FAT32 and test the format guard', 'Create a portable filesystem on the virtual disk and check that formatting stops when it is mounted.',
    ['Create a FAT32 filesystem with the label PORTABLE.', 'Mount it and verify its type.', 'Try formatting the mounted target and observe the refusal.'],
    [['sudo mkfs.vfat -F 32 -n PORTABLE /dev/sdb1', out(TYPE, 'FAT32')],
      [ATTACH, out(FIND, 'vfat')], [exit(FORMAT, 1)]], 'sudo mkfs.vfat -F 12 /dev/sdb1'),

  make(7, 'Identify the nearly full filesystem', 'Select a filesystem to investigate before scanning directories.',
    ['Read capacity and filesystem types.', 'Identify the filesystem behind the log directory.'],
    [[out('df -hT', 'ext4')], [out('df -h /var/log', '/dev/sda2')]], 'df -h /no-such-file', FS_FULL),
  make(7, 'Detect inode exhaustion', 'A service cannot create new files. Check inode capacity as well as available blocks.',
    ['Check bytes on root.', 'Inspect the root inode counts and look for 100% usage.'],
    [[out('df -h /', 'Avail')], [out('df -i /', '100%')]], 'df -i /unknown', FS_FULL),
  make(7, 'Compare temporary storage and totals', 'Create a storage report with type filtering and a total row.',
    ['View the memory-backed mounts with type labels.', 'Exclude tmpfs.', 'Add a combined total.'],
    [[out('df -hT', 'tmpfs')], [out('df -hT -x tmpfs', '/dev/sda2')], [out('df -h --total', 'total')]], 'df --bogus'),

  make(8, 'Find the largest log file', 'Track down the largest allocation after a disk-use alert.',
    ['Locate the crowded filesystem.', 'Sort the immediate directories under /var.', 'Find the large service log.'],
    [[out('df -h /var/log', '/dev/sda2')], [out(DU_TREE, '/var/log')], [out('du -ah /var/log | sort -rh | head -5', 'service.log')]],
    'du -sh /absent', FS_FULL),
  make(8, 'Measure a tree without crossing mounts', 'Check local disk usage without counting attached filesystems and compare a filename filter.',
    ['Summarize /var/log excluding .log files.', 'Measure first-level disk directories on one filesystem.', 'List totals for the visible children of /var.'],
    [[out("du -sh --exclude='*.log' /var/log", '/var/log')], [out('sudo du -xh --max-depth=1 / | sort -h', '/var')], ['cd /var', out('du -sh *', 'log')]],
    'du -sh /root'),
  make(8, 'Investigate an open unlinked log', 'A rotated log no longer appears in the directory. Identify the process still holding it open.',
    ['Measure the backing filesystem and visible log contents.', 'Find the open deleted file with lsof.'],
    [[out('df -h /var/log', '/dev/sda2'), out('du -sh /var/log', '/var/log')], [out('sudo lsof +L1', '(deleted)')]],
    'du -h /var/log/rotated.log', FS_OPEN),

  make(9, 'Mount read-only and verify the protection', 'Inspect a prepared filesystem while protecting its contents from writes.',
    ['Create the mount point and attach the filesystem read-only.', 'Check the mount options.', 'Confirm a write attempt is refused.'],
    [[MKDIR, READONLY], [out(FIND, 'ro,relatime')], [exit('sudo touch /mnt/data/blocked', 1)]],
    'sudo mount /dev/sdb1 /mnt/missing', FS_READY),
  make(9, 'Write and test a UUID fstab entry', 'Create a stable mount entry for the formatted data volume.',
    ['Prepare the mount point and obtain its UUID.', 'Back up fstab and append the UUID entry.', 'Validate, mount and check the resulting attachment.'],
    [[MKDIR, out(UUID, '1b2c4709')], [BACKUP, out(FSTAB, 'UUID=')], [VERIFY, REMOUNT, out(FIND, '/dev/sdb1')]],
    'findmnt /mnt/data', FS_READY),
  make(9, 'Recover from an invalid fstab entry', 'Show how a bad entry is caught before relying on it at boot.',
    ['Back up the file and append the deliberately invalid example.', 'Check that verification fails.', 'Restore the backup and verify it again.'],
    [[BACKUP, BAD_ENTRY], [exit(VERIFY, 1), exit(REMOUNT, 32)], ['sudo cp /etc/fstab.bak /etc/fstab', VERIFY]],
    'sudo mount /dev/sdb1 /mnt/missing', FS_READY),

  make(10, 'Resolve a busy working directory', 'A shell has entered the mounted data volume and holds it busy.',
    ['Attach the volume and enter the directory.', 'Observe the rejected unmount and identify Bash.', 'Leave the directory, flush, and detach.'],
    [[ATTACH, 'cd /mnt/data'], [exit(UMOUNT, 32), out('sudo lsof +f -- /mnt/data', 'bash')], ['cd /', 'sync', UMOUNT]],
    'sudo umount /mnt/data', FS_READY),
  make(10, 'Release a process holding an open file', 'A disposable virtual process still has an open reference on the volume.',
    ['Mount and reproduce the busy error.', 'Identify the holder.', 'Stop the fixture process and detach.'],
    [[ATTACH, exit(UMOUNT, 32)], [out('sudo fuser -vm /mnt/data', '812')], ['sudo kill 812', UMOUNT]],
    'sudo umount /mnt/data', BUSY),
  make(10, 'Verify that unmount reveals underlying files', 'An existing file is covered by the attached volume.',
    ['Confirm the file before mounting.', 'Mount and check that the file is hidden.', 'Detach by device and verify the original path.'],
    [[out('ls /mnt/data', 'underneath.txt')], [MOUNT, exit('cat /mnt/data/underneath.txt', 1)],
      ['sudo umount /dev/sdb1', out('ls /mnt/data', 'underneath.txt'), out('df -h /mnt/data', '/dev/sda2')]],
    'findmnt /mnt/data', FS_COVERED),

  make(11, 'Verify a clean filesystem offline', 'Check a formatted volume while it is detached.',
    ['Confirm the filesystem type.', 'Run the read-only check.', 'Force a full read-only verification.'],
    [[out(TYPE, 'ext4')], [out(READ_CHECK, 'clean')], [out(FORCE_CHECK, 'Pass 5')]], 'fsck -n /dev/sdb1', FS_READY),
  make(11, 'Repair a dirty ext filesystem', 'Use the checker on an unmounted virtual volume with a recoverable inconsistency.',
    ['Inspect without applying repairs and observe exit 4.', 'Apply the repair and check the corrected filesystem.', 'Attach it and inspect the recovered file.'],
    [[exit(READ_CHECK, 4)], [exit('sudo fsck -y /dev/sdb1', 1), out(FORCE_CHECK, 'Pass 5')],
      [ATTACH, out('sudo ls /mnt/data/lost+found', '#12')]], 'fsck -n /dev/sdb1', FS_DIRTY),
  make(11, 'Unmount before checking a mounted volume', 'The checker must only work on this volume after it is detached.',
    ['Mount and observe the checker’s refusal.', 'Detach by device and rerun the read-only check.'],
    [[ATTACH, exit(READ_CHECK, 8)], ['sudo umount /dev/sdb1', out(READ_CHECK, 'clean')]],
    'fsck -n /dev/sdb1', FS_READY),

  make(12, 'Build and verify a persistent data mount', 'Bring a freshly prepared partition through the complete filesystem lifecycle.',
    ['Inspect the root tree and format the virtual partition.', 'Attach it and verify type and usage.',
      'Save and test a persistent UUID entry.', 'Detach and verify the filesystem offline.'],
    [[out('ls /', 'etc'), FORMAT], [ATTACH, out(SPACE, 'ext4')],
      [UUID, BACKUP, FSTAB, VERIFY, UMOUNT, REMOUNT, out(FIND, '/dev/sdb1')], [UMOUNT, out(READ_CHECK, 'clean')]],
    'sudo mount /dev/sdb1 /mnt/missing'),
  make(12, 'Prove data persists across detach and reattach', 'Create a file on the virtual data volume and confirm it belongs to that filesystem.',
    ['Format and attach the newly created filesystem.', 'Create a file and inspect directory usage.',
      'Detach, check offline, and reattach.', 'Verify the data file and detach again.'],
    [[FORMAT, ATTACH], ['echo "persistent example" | sudo tee /mnt/data/report.txt', out('sudo du -sh /mnt/data', '/mnt/data')],
      [UMOUNT, READ_CHECK, MOUNT], [out('cat /mnt/data/report.txt', 'persistent example'), UMOUNT]],
    'sudo touch /mnt/data/report.txt'),
];

import { previewRootTree } from './_storage-stage-previews.js';
import foundations, {
  SYSTEM, DEVICES, basicsAt, basicsBand, commandDir, commandFile, commandBeat, commandsScene,
  transcriptBeats, lessonRoundTrip,
} from './ch01-foundations.js';
import { LEGEND, bad, good, warn, term } from './_kit.js';
import { createShell } from '../shell/engine.js';
import { RAW_DISK_FIXTURES } from './_disk-management.js';
import { DATA_UUID } from '../shell/filesystems.js';
import {
  FILESYSTEM_NOTES, explainFilesystemCommand, FORMAT, MKDIR, MOUNT, ATTACH, UMOUNT,
  UUID, BACKUP, FSTAB, READ_CHECK, FORCE_CHECK, DU_TREE,
} from './_filesystem-guides.js';

export const FS_RAW = { ...RAW_DISK_FIXTURES, filesystemLab: {} };
export const FS_READY = structuredClone(FS_RAW);
FS_READY.blockDisks.sdb.partitions[1].fs = {
  type: 'ext4', label: 'data', uuid: DATA_UUID, version: '1.0', blockSize: 4096,
};
export const FS_COVERED = { ...FS_READY, files: { '/mnt/data/underneath.txt': ['Visible on the root filesystem\n', 'root'] } };
export const FS_DIRTY = structuredClone(FS_READY);
FS_DIRTY.blockDisks.sdb.partitions[1].fs.dirty = true;
export const FS_FULL = { ...FS_RAW, filesystemLab: { congested: true, extraInodes: 3_212_000 } };
export const FS_OPEN = { ...FS_FULL, filesystemLab: { ...FS_FULL.filesystemLab, openFiles: [
  { pid: 2817, name: 'bash', path: '/var/log/rotated.log (deleted)', deleted: true, size: 16 * 2 ** 20 },
] } };

const paths = '/bin /sbin /lib /lib64 /usr /etc /var /home /root /opt /srv /proc /sys /dev /run /tmp /boot /mnt /media /lost+found'.split(' ');
const nodes = {
  you: foundations.basics.nodes.you, shell: foundations.basics.nodes.shell,
  root: commandDir('/', SYSTEM, .1),
  ...Object.fromEntries(paths.map((name) => [name, commandDir(name, DEVICES, .1)])),
  '/lib': commandDir('/lib', DEVICES, -1.8), '/lib64': commandDir('/lib64', DEVICES, 1.8),
  '/run': commandDir('/run', DEVICES, -1.8), '/tmp': commandDir('/tmp', DEVICES, 1.8),
  '/usr/local': commandDir('/usr/local', DEVICES, .1),
  '/mnt': commandDir('/mnt', DEVICES, -1.8), '/media': commandDir('/media', DEVICES, 1.8),
  passwd: commandFile('passwd', DEVICES + 1.85, .1),
  syslog: commandFile('syslog', DEVICES + 1.85, .1),
  meminfo: commandFile('meminfo', DEVICES + 1.85, .1),
  partition: { kind: 'disk', ...basicsAt(SYSTEM, .1), label: 'sdb1', sub: 'partition', s: 1.85, h: 1.04 },
  filesystem: { kind: 'db', ...basicsAt(DEVICES, .1), label: 'ext4', sub: 'filesystem', s: 1.77, h: 1.05 },
  xfs: { kind: 'db', ...basicsAt(DEVICES, .1), label: 'XFS', sub: 'filesystem', s: 1.77, h: 1.05 },
  mountpoint: { ...commandDir('/mnt/data', DEVICES, -2.95), sub: 'mount point' },
  fstab: { ...commandFile('fstab', DEVICES, 3), sub: 'UUID entry' },
  usage: { kind: 'monitor', ...basicsAt(DEVICES, .1), label: 'Usage', sub: 'allocated space', s: 1.85, h: 1.02 },
  checker: { kind: 'proc', ...basicsAt(DEVICES, .1), label: 'fsck', sub: 'offline check', s: 1.85, h: 1.05 },
};
const band = { ...basicsBand('fs-layer', 'FILESYSTEM', 'hw', [5.04, 8.25], [-3.8, 4.8]), labelEnd: true };
const edge = (from, to) => ({ from, to, heads: 'both' });
function scene(anchor, targets = [], { focus, detail, tone = 'green', links = [] } = {}) {
  const first = focus ?? targets.at(-1) ?? anchor;
  const parent = links.find(([, child]) => first === child)?.[0];
  const route = ['you', 'shell', anchor, ...(parent ? [parent] : []), ...(first === anchor ? [] : [first])];
  const view = commandsScene([anchor, ...targets, ...links.map(([, child]) => child)],
    [edge('shell', anchor), ...targets.map((target) => edge(anchor, target)), ...links.map(([from, to]) => edge(from, to))],
    lessonRoundTrip(route), { tags: detail ? { [first]: { text: detail, tone } } : {} });
  return { ...view, zones: targets.length && !links.length ? [...view.zones, band] : view.zones };
}
const tour = (entries, detail, sample) => scene('root', entries, {
  detail, ...(sample ? { links: [[entries[0], sample]], focus: entries[0] } : {}),
});
const inspect = (label) => scene('root', ['usage'], { detail: label });
const storage = (target, detail, tone) => scene('partition', target ? [target] : [], { detail, tone });
const summarize = (pattern) => (lines) => lines.filter((line) => pattern.test(line));
const first = (count) => (lines) => lines.slice(0, count);
const shot = (label, caption, view, input, device = '/', purpose = '', select) => ({
  label, caption, view, commands: [input].flat(), device, purpose, select,
});
const directory = (label, detail, caption, input, entries = [label], sample, select) =>
  shot(label, caption, tour(entries, detail, sample), input, label, detail, select);
const story = (short, title, tag, body, fixtures, ...frames) => ({ short, title, tag, body, fixtures, frames });
const formatLines = summarize(/^Creating filesystem|^Filesystem UUID|inode tables|Creating journal|superblocks/);

const stories = [
  story('Overview', 'How Linux filesystems organize blocks', 'problem', [
    'A filesystem organizes bytes into files, directories and metadata. Its <b>superblock</b> records filesystem geometry and state. An <b>inode</b> records permissions, owner, size, timestamps and where data is stored. Directory entries map names to inode numbers. Data blocks hold file contents.',
    'Ext4 and XFS can replay a journal after a crash. Ext4 is common on Ubuntu and Debian. XFS is the RHEL default and can grow but cannot shrink. Btrfs supports snapshots, VFAT and exFAT are common on removable media, and NTFS is used by Windows. Tmpfs uses virtual memory. Linux attaches these filesystems to one tree rooted at <code>/</code>.',
  ], FS_RAW,
  shot('One tree', 'Find the root mount and the filesystems attached to directories beneath it.', tour(['/boot'], 'Attached at /boot'), 'findmnt', '/', '', first(5)),
  shot('Supported types', 'The kernel lists filesystem types that it can use.', tour(['/proc'], 'Kernel types'),
    'cat /proc/filesystems | head -5'),
  shot('Inode metadata', 'Stat shows a file’s inode alongside its size and access mode.', tour(['/home'], 'File metadata'),
    'stat /home/alex/notes.txt'),
  shot('Before formatting', 'The new partition is visible. Its filesystem fields are empty.', storage('', 'Raw partition'),
    'lsblk -f /dev/sdb1', '/dev/sdb1'),
  shot('Files on a mount', 'The lifecycle is partition, format, mount, use, unmount, and check.', tour(['/mnt'], 'Attach point'),
    'df -h /')),

  story('The / tree', 'Read the Linux root directory', 'technique', [
    'Linux uses one directory tree beginning at <code>/</code>, including other filesystems attached below it. Windows commonly exposes volumes as <code>C:\\</code> or <code>D:\\</code>. An absolute path starts with <code>/</code>. A relative path starts from the current directory. The Filesystem Hierarchy Standard describes common path roles across distributions.',
    'Think in groups: programs and libraries, settings and data, kernel and runtime views, and attachment or boot directories. “Everything is a file” is a useful shorthand. Device interfaces, process data and kernel settings can appear as paths even though they are not ordinary disk files.',
  ], FS_RAW,
  directory('/', 'Root directory', 'List the top-level names under <code>/</code>. The root account lives at <code>/root</code>.', 'ls /', []),
  directory('Depth one', 'Root layout', 'Tree draws one level. The first entries include symbolic links and directories.',
    'tree -L 1 / | head -5', []),
  directory('/bin', 'Merged link', 'On this system <code>/bin</code> links into <code>/usr</code>.', ['ls -l /bin', 'file /bin']),
  directory('Path lookup', 'Command path', 'A shell searches PATH to resolve a relative executable name such as ls.',
    'type ls', ['/usr']),
  directory('Root mount', 'Root source', 'Find which source supplies the root tree.', ['df -h /', 'findmnt /'], [])),

  story('System directories', 'Find commands and shared libraries', 'technique', [
    'Historically <code>/bin</code> contained essential user commands and <code>/sbin</code> held essential administrative tools. Shared libraries and kernel modules live under <code>/lib</code>, with <code>/lib64</code> available on some 64-bit layouts. Administrative tools can still enforce privileges when their executables are on anyone’s PATH.',
    '<code>/usr</code> holds installed software. <code>/usr/bin</code>, <code>/usr/sbin</code> and <code>/usr/lib</code> hold commands and libraries. <code>/usr/share</code> holds architecture-independent docs, icons and time zones. <code>/usr/include</code> holds headers and <code>/usr/src</code> sources. Use <code>/usr/local</code> for locally installed tools. Merging essential paths into <code>/usr</code> simplifies images and upgrades.',
  ], FS_RAW,
  directory('/bin', 'Essential commands', '<code>/bin</code> leads to user commands such as ls, cp and bash.',
    ['ls /bin', 'which ls']),
  directory('/sbin', 'Admin commands', '<code>/sbin</code> leads to disk, network and boot administration tools.',
    'ls /sbin | head -5'),
  directory('/lib · /lib64', 'Libraries', '<code>/lib</code> and <code>/lib64</code> provide shared code and the loader. The kernel release selects the module directory.',
    ['ldd /bin/ls', 'uname -r'], ['/lib', '/lib64']),
  directory('/usr', 'Installed software', '<code>/usr</code> groups installed programs, libraries, headers, sources and architecture-independent resources.',
    ['ls /usr', 'ls /usr/share']),
  directory('/usr/local', 'Local tools', 'Locally administered scripts live in <code>/usr/local/bin</code>. PATH determines whether they are found first.',
    ['ls /usr/local/bin', 'echo $PATH']),
  directory('Merged /usr', 'Merged paths', 'The older names are aliases into <code>/usr</code> on this host.', 'ls -ld /bin /sbin /lib /lib64', ['/usr'])),

  story('Config & data', 'Locate settings and persistent data', 'technique', [
    '<code>/etc</code> holds system-wide settings such as passwd, group, hosts, fstab, SSH, Nginx and service units. Root protects shadow hashes. Back up settings before editing. <code>/var</code> contains logs, caches, package or database state, queues, web data and <code>/var/tmp</code> files that usually survive reboot.',
    'Ordinary users keep files and dotfiles in <code>/home</code>. A separate home filesystem can preserve data across reinstalls. <code>/root</code> is root’s private home and can stay available when a separate <code>/home</code> is unavailable. <code>/opt</code> holds optional bundles. <code>/srv</code> holds site-specific served data, alongside distro conventions such as <code>/var/www</code>.',
  ], FS_RAW,
  directory('/etc', 'System settings', '<code>/etc</code> contains system settings such as the hostname and account records.',
    ['cat /etc/hostname', 'head -2 /etc/passwd'], ['/etc'], 'passwd'),
  directory('/var', 'Growing data', '<code>/var</code> contains logs, databases, caches and queues. Check its size when disk space drops.',
    ['ls /var', 'sudo tail -2 /var/log/syslog'], ['/var'], 'syslog'),
  directory('/home', 'User files', '<code>/home/alex</code> holds the learner’s personal files and dotfiles. The tilde expands to the current user’s home.',
    'ls -a ~'),
  directory('/root', 'Admin home', '<code>/root</code> is the administrative account’s private home. Its mode is 0700 here.',
    'ls -ld /root'),
  directory('/opt', 'Optional bundles', '<code>/opt</code> keeps third-party applications in their own trees.',
    'ls /opt/myapp'),
  directory('/srv', 'Served data', '<code>/srv</code> can hold site-specific web, FTP, or repository data.', 'ls /srv')),

  story('Virtual & runtime', 'Read kernel and runtime paths', 'technique', [
    '<code>/proc</code> exposes process information, memory, CPU, uptime and kernel tunables. Files can report size zero even when reads generate content. <code>/sys</code> exposes devices and drivers. <code>/dev</code> contains block and character device interfaces, including null, zero and random. Device management uses devtmpfs and udev.',
    '<code>/run</code> holds boot-scoped PID files and sockets on tmpfs. <code>/tmp</code> is shared temporary space protected by the sticky bit. <code>/boot</code> contains kernels, initramfs and bootloader files. Use <code>/mnt</code> for manual mounts and <code>/media</code> for removable media. An ext filesystem’s <code>/lost+found</code> contains recovered entries after repair.',
  ], FS_RAW,
  directory('/proc', 'Process and memory', '<code>/proc</code> generates process and kernel information, including current memory counters.',
    'cat /proc/meminfo | head -3', ['/proc'], 'meminfo'),
  directory('/sys', 'Hardware view', '<code>/sys</code> describes devices and drivers. This file reports the disk’s size in 512-byte sectors.',
    'cat /sys/block/sda/size'),
  directory('/dev', 'Device interfaces', '<code>/dev</code> exposes a block device and a character device as paths.',
    'ls -l /dev/sda /dev/null'),
  directory('/run · /tmp', 'Temporary state', '<code>/run</code> holds boot-scoped state. <code>/tmp</code> has the sticky bit for shared temporary files.',
    ['ls /run', 'ls -ld /tmp', 'ls -l /var/run'], ['/run', '/tmp']),
  directory('/boot', 'Startup files', '<code>/boot</code> holds the kernel, initramfs and GRUB files. Keep room for kernel updates.',
    'ls /boot'),
  directory('/mnt · /media', 'Mount points', '<code>/mnt</code> is for manual mounts. <code>/media</code> is commonly used for removable media.',
    'ls -ld /mnt /media', ['/mnt', '/media']),
  directory('/lost+found', 'Recovered entries', '<code>/lost+found</code> is protected recovery space on an ext filesystem.',
    'ls -ld /lost+found')),

  story('mkfs', 'Format a virtual partition', 'tradeoff', [
    '<code>mkfs</code> creates an empty filesystem and overwrites previous contents. Verify the selected device first. The browser lab permits writes only to its disposable disk and refuses to format a mounted partition.',
    '<code>mkfs.ext4 -L data</code> makes ext4 and sets a label. <code>mkfs -t ext4</code> selects the same ext4 formatter. <code>mkfs.xfs</code> requires <code>-f</code> to overwrite an existing signature. <code>mkfs.vfat -F 32</code> makes FAT32. Ext4 sets up a journal and a <code>lost+found</code> directory. Confirm the type with <code>lsblk -f</code> or <code>blkid</code>.',
  ], FS_RAW,
  shot('Confirm the target', 'The selected virtual partition is unformatted and unmounted.', storage('', 'No signature'), 'lsblk -f /dev/sdb1', '/dev/sdb1'),
  shot('Create ext4', 'Format the partition. The output reports its new UUID and metadata writes.', storage('filesystem', 'Journal created'), FORMAT, '/dev/sdb1', '', formatLines),
  shot('Verify the label', 'The partition now reports ext4 and the label data.', storage('filesystem', 'Label: data'), 'lsblk -f /dev/sdb1', '/dev/sdb1'),
  shot('Check the mount guard', 'Mount it in the lab. The formatter rejects the mounted target.', storage('mountpoint', 'Format refused', 'bad'),
    [ATTACH, FORMAT], '/dev/sdb1'),
  shot('Check overwrite rules', 'Detach it first. The XFS formatter sees the existing signature and requires -f.', storage('filesystem', 'Signature exists', 'amber'),
    [UMOUNT, 'sudo mkfs.xfs /dev/sdb1'], '/dev/sdb1'),
  shot('Create XFS', 'A deliberate overwrite changes the virtual partition’s filesystem type to XFS.', storage('xfs', 'XFS signature'),
    ['sudo mkfs.xfs -f /dev/sdb1', 'lsblk -f /dev/sdb1'], '/dev/sdb1')),

  story('df', 'Measure filesystem capacity with df', 'technique', [
    '<code>df -h</code> summarizes total, used and available space for mounted filesystems. Use <code>-T</code> to add type, <code>-i</code> for inode counts, and a file or directory argument to find its backing filesystem. Decide when to investigate based on growth rate and reserve needs. Sustained use above 90% deserves attention.',
    'Ext4 can reserve blocks for privileged use, so used plus available may be less than size. When blocks or inodes run out, new writes can fail with <code>No space left on device</code>. Proc and sys are virtual and usually omitted from the default report. The devtmpfs and tmpfs rows describe device or memory-backed mounts rather than persistent disk space.',
  ], FS_FULL,
  shot('Capacity', 'The root filesystem has no space available to ordinary users.', inspect('Block capacity'), 'df -h', '/'),
  shot('Show types', 'Add filesystem type to distinguish ext4, vfat and memory-backed mounts.', inspect('Filesystem types'), 'df -hT'),
  shot('Count inodes', 'This fixture also has almost no free inodes for new files.', inspect('Inode use'), 'df -i /'),
  shot('Find the backing mount', 'A log path is measured on its containing filesystem.', inspect('Backed by /'), 'df -h /var/log', '/var/log'),
  shot('Filter by type', 'Exclude tmpfs to focus the report on the other mounts.', inspect('Without tmpfs'), 'df -hT -x tmpfs'),
  shot('Sum the rows', 'The total row aggregates the filesystems included in this report.', inspect('Combined total'), 'df -h --total')),

  story('du', 'Find what is consuming disk space', 'technique', [
    '<code>df</code> measures a filesystem. <code>du</code> walks visible files and directories and measures their allocated blocks. Use <code>du -sh</code> for one total, <code>--max-depth=1</code> for immediate directories, <code>-a</code> for files, and <code>sort -h</code> to order human-readable sizes.',
    'Use <code>du -x</code> to stay on one filesystem and <code>--exclude</code> to compare reports without a pattern. If permission prevents a complete count, use authorized elevation. Open unlinked files still consume allocated blocks. Mounting over an existing directory can hide files from a normal walk. <code>lsof +L1</code> helps identify open unlinked files.',
  ], FS_OPEN,
  shot('Locate the full mount', 'Start with the filesystem that contains the log path.', inspect('Full filesystem'), 'df -h /var/log', '/var/log'),
  shot('Drill into /var', 'Summarize the immediate directories and order them by size.', tour(['/var'], 'Largest subtree'),
    DU_TREE, '/var', '', (lines) => lines.slice(-5)),
  shot('Measure the log directory', 'Get a single allocated-space total for the log directory.', tour(['/var'], 'Log total', 'syslog'), 'du -sh /var/log', '/var/log'),
  shot('Find the largest file', 'List file and directory usage and look for the largest individual log.', tour(['/var'], 'Largest file'),
    'du -ah /var/log | sort -rh | head -5', '/var/log'),
  shot('Compare an exclusion', 'Exclude files ending in .log and compare the smaller total.', tour(['/var'], 'Exclude .log'),
    "du -sh --exclude='*.log' /var/log", '/var/log'),
  shot('Check unlinked files', 'The process table can explain allocated blocks missing from the visible directory walk.', inspect('Open unlinked file'),
    'sudo lsof +L1')),

  story('mount & fstab', 'Attach a filesystem and persist it', 'technique', [
    'Create a mount point and use <code>mount -t ext4</code> to attach a formatted device. Use <code>-o ro</code> for a read-only attachment. Mounting over an existing directory hides its original files until unmount. Confirm the new attachment with <code>findmnt</code> or <code>df</code>.',
    'Each <code>/etc/fstab</code> row contains source, target, filesystem type, options, dump and fsck order. Use a filesystem <code>UUID=</code> when available. Check order is typically 1 for root, 2 for other ext filesystems and 0 to skip. Options include <code>defaults</code>, <code>noatime</code>, <code>ro</code>, <code>nofail</code>, <code>noexec</code> and <code>nosuid</code>. Validate the entry before relying on it at boot.',
  ], FS_COVERED,
  shot('Check the source', 'The formatted partition has a UUID and no current mount point.', storage('filesystem', 'Ready to mount'), 'lsblk -f /dev/sdb1', '/dev/sdb1'),
  shot('Attach the volume', 'Create or confirm the target. Mounting hides the underlying directory’s files.', storage('mountpoint', 'Attached'),
    [MKDIR, 'sudo mount -t ext4 /dev/sdb1 /mnt/data', 'ls /mnt/data'], '/mnt/data'),
  shot('Verify the attachment', 'Both mount and findmnt identify the virtual device at /mnt/data.', storage('mountpoint', 'Mount verified'),
    ['mount | grep sdb1', 'findmnt /mnt/data'], '/mnt/data'),
  shot('Check capacity', 'df reports the newly mounted filesystem when given its target path.', inspect('New capacity'), 'df -h /mnt/data', '/mnt/data'),
  shot('Read UUID and back up', 'Get the filesystem UUID. Save a copy of fstab before editing.', storage('fstab', 'Backup first'),
    [UUID, BACKUP], '/dev/sdb1'),
  shot('Append the entry', 'Write the UUID, target, type, options and check order to the virtual fstab.', storage('fstab', 'Persistent entry'), FSTAB, '/mnt/data'),
  shot('Test the entry', 'Unmount, validate the file, and mount it again using fstab.', storage('fstab', 'Entry tested'),
    [UMOUNT, 'findmnt --verify', 'sudo mount -a', 'findmnt /mnt/data'], '/mnt/data', '', summarize(/^Success|^\/mnt\/data/))),

  story('umount', 'Release a busy mount safely', 'technique', [
    'Use <code>umount</code> with the device or mount point. It can fail with <code>target is busy</code> if a process has an open file or its working directory is inside the filesystem. <code>lsof +f --</code> and <code>fuser -vm</code> can help identify the reference.',
    'Move a shell out of the mount or stop the relevant process safely. <code>sync</code> flushes writes but does not close files. Lazy unmount <code>-l</code> detaches the path before all users release it. Use it sparingly. Reserve forced unmount for specific cases. Eject removable storage after unmounting.',
  ], FS_COVERED,
  shot('Attach for the exercise', 'Mount the virtual partition so a shell can enter it.', storage('mountpoint', 'Mounted'), ATTACH, '/mnt/data'),
  shot('Trigger a busy mount', 'The current shell is inside the mount. The unmount request is rejected.', storage('mountpoint', 'Target busy', 'bad'),
    ['cd /mnt/data', UMOUNT], '/mnt/data'),
  shot('Find the reference', 'lsof and fuser identify Bash as a user of the mount.', storage('mountpoint', 'Bash holds cwd'),
    ['sudo lsof +f -- /mnt/data', 'sudo fuser -vm /mnt/data'], '/mnt/data'),
  shot('Release and flush', 'Leave the target and flush pending writes before detaching.', storage('mountpoint', 'Working dir released'),
    ['cd /', 'sync'], '/mnt/data'),
  shot('Detach', 'Unmount succeeds and the earlier underlying file becomes visible again.', storage('mountpoint', 'Detached'),
    [UMOUNT, 'ls /mnt/data'], '/dev/sdb1'),
  shot('Check the backing mount', 'The path now belongs to the root filesystem again.', inspect('Root mount again'),
    'df -h /mnt/data', '/mnt/data')),

  story('fsck', 'Check and repair an offline filesystem', 'technique', [
    'Unmount before using a repair checker. The ext family uses <code>e2fsck</code>. Passes check inodes and blocks, directory structure, connectivity, reference counts and group summaries. <code>-n</code> answers no to repairs, <code>-y</code> answers yes, and <code>-f</code> forces a check. For XFS, <code>xfs_repair -n</code> performs a diagnostic check.',
    'Exit 0 means clean, 1 corrected, 2 reboot required, 4 uncorrected and 8 an operational error. Full checks are less common on journaled filesystems. Use a rescue environment for root filesystem repair. Older setups used <code>/forcefsck</code>; current systemd setups may use kernel boot options. Recovered ext entries can appear in <code>lost+found</code>.',
  ], FS_DIRTY,
  shot('Prepare the example', 'The lab starts with a mounted ext4 filesystem for the safety check.', storage('mountpoint', 'Mounted'), ATTACH, '/dev/sdb1'),
  shot('Reject mounted check', 'The checker refuses this mounted filesystem in the lab.', storage('checker', 'Mounted: refused', 'bad'), READ_CHECK, '/dev/sdb1'),
  shot('Take it offline', 'Detach the filesystem to prepare for checking.', storage('checker', 'Offline'), 'sudo umount /dev/sdb1', '/dev/sdb1'),
  shot('Read-only check', 'The dry check finds an inconsistency and leaves it for repair.', storage('checker', 'Uncorrected', 'amber'), READ_CHECK, '/dev/sdb1'),
  shot('Repair offline', 'The checker applies the repair and reports corrected errors.', storage('checker', 'Corrected'), 'sudo fsck -y /dev/sdb1', '/dev/sdb1', '', summarize(/^Pass [1-4]:|^data:/)),
  shot('Check again', 'A forced read-only pass verifies that the corrected filesystem is clean.', storage('checker', 'Verified clean'), FORCE_CHECK, '/dev/sdb1', '', summarize(/^Pass [2-5]:|^data:/)),
  shot('Inspect recovery', 'After mounting, the recovered entry appears in the protected lost+found directory.', storage('mountpoint', 'Recovery entry'),
    [MOUNT, 'sudo ls /mnt/data/lost+found'], '/mnt/data')),

  story('Recap', 'Tour the tree then build a mount', 'recap', [
    'Identify the root hierarchy. System configuration belongs under <code>/etc</code>, changing logs under <code>/var/log</code>, and ordinary user files under <code>/home</code>. The virtual spare partition is ready for a filesystem.',
    'Format it, mount it, compare filesystem and directory usage, and test the UUID entry in <code>fstab</code>. Take it offline before checking it. The next storage topic introduces flexible volume layouts.',
  ], FS_RAW,
  shot('Tour the root', 'Recall where configuration, logs and normal user files live.', tour(['/etc'], 'Settings under /etc'), 'ls /'),
  shot('Format the spare', 'Give the virtual partition ext4 metadata and a filesystem UUID.', storage('filesystem', 'ext4 created'), FORMAT, '/dev/sdb1', '', formatLines),
  shot('Attach and measure', 'Mount the partition at /mnt/data and confirm its space and type.', storage('mountpoint', 'Space verified'),
    [ATTACH, 'df -hT /mnt/data'], '/mnt/data'),
  shot('Save a persistent entry', 'Read the UUID, back up fstab, and append the new entry.', storage('fstab', 'UUID recorded'),
    [UUID, BACKUP, FSTAB], '/mnt/data'),
  shot('Test and compare usage', 'Validate fstab, check mount -a, and measure the files under the mount.', storage('mountpoint', 'Entry verified'),
    ['findmnt --verify', 'sudo mount -a', 'sudo du -sh /mnt/data'], '/mnt/data'),
  shot('Detach and check', 'Unmount the volume first. The read-only check reports a clean filesystem.', storage('checker', 'Clean offline'),
    [UMOUNT, READ_CHECK], '/dev/sdb1')),
];

const directoryMetrics = [
  { id: 'directory', label: 'Directory', icon: 'folder' }, { id: 'purpose', label: 'Purpose', icon: 'list' }, { id: 'exit', label: 'Exit code', icon: 'check' },
];
const storageMetrics = [
  { id: 'cmd', label: 'Command', icon: 'terminal' }, { id: 'device', label: 'Device / mount', icon: 'hdd' },
  { id: 'use', label: 'Use%', icon: 'bars' }, { id: 'exit', label: 'Exit code', icon: 'check' },
];
const shownPath = {
  'Depth one': '/', 'Path lookup': '/usr/bin', 'Root mount': '/', '/lib · /lib64': '/lib · /lib64',
  'Merged /usr': '/usr',
};
function execute(shell, frame) {
  const result = [];
  let code = 0;
  for (const command of frame.commands) {
    const response = shell.run(command);
    code = response.code;
    const lines = response.out?.split('\n').filter(Boolean) ?? [];
    result.push('$ ' + command, ...(frame.select ? frame.select(lines) : lines));
    if (response.err) result.push(...response.err.split('\n').map((line) => '! ' + line));
  }
  const target = frame.device.startsWith('/dev/') ?
    Object.keys(shell.state.mounts).find((name) => shell.state.mounts[name].source === frame.device) : frame.device;
  const use = !frame.purpose && target ? /\b\d+%/.exec(shell.run('df -h ' + target).out ?? '')?.[0] : undefined;
  return {
    cmd: frame.commands.at(-1), lines: result.slice(0, 6),
    device: frame.device, use: use ?? '—',
    directory: shownPath[frame.device] ?? frame.device, purpose: frame.purpose,
    exit: code ? code === 1 && frame.commands[0] === 'sudo fsck -y /dev/sdb1' ? warn('1') : bad(String(code)) : good('0'),
  };
}

const steps = stories.map(({ fixtures, frames, ...step }, stepIndex) => {
  const shell = createShell({ fixtures });
  const [initial, ...rest] = frames.map((frame, index) => {
    const { cmd, lines, ...metrics } = execute(shell, frame);
    const stats = frame.view.show.includes('usage') && metrics.use !== '—' ?
      { usage: { use: Number.parseInt(metrics.use, 10) } } : {};
    return { ...commandBeat(index + 1, frame.label, frame.caption, { ...frame.view, stats }, cmd, lines, metrics), after: index * 3100 };
  });
  const { after, lines, beatLabel, ...opening } = initial;
  const commands = [...new Set(frames.flatMap((frame) => frame.commands))];
  return {
    ...step, ...FILESYSTEM_NOTES[step.short], ...opening, panels: [term(lines)], route: 'straight', fixedCamera: true,
    reveal: transcriptBeats(...rest), beatLabels: [beatLabel, ...rest.map((beat) => beat.beatLabel)],
    metricDefinitions: stepIndex >= 1 && stepIndex <= 4 ? directoryMetrics : storageMetrics,
    commandGuide: Object.fromEntries(commands.filter((command) => explainFilesystemCommand(command))
      .map((command) => [command, explainFilesystemCommand(command)])),
  };
});

export const filesystems = {
  diagram: 'landscape', gridFade: true,
  subtitle: 'Explore the Linux directory tree and manage filesystems on a disposable virtual disk.',
  level: 'Beginner', minutes: 32, metrics: storageMetrics, legend: LEGEND, nodes,
  steps: steps.map((step, index) => index === 1 ? previewRootTree(step) : step),
  learn: [
    'Describe filesystem metadata and the mount lifecycle', 'Read the standardized root tree', 'Locate commands, libraries and installed resources',
    'Locate configuration, logs, home directories and service data', 'Recognize virtual, runtime, boot and recovery paths',
    'Format an unmounted virtual partition', 'Measure filesystem capacity and inode pressure', 'Find files consuming space',
    'Mount a volume and validate a UUID entry', 'Resolve a busy unmount', 'Check and repair an offline filesystem', 'Complete the mount lifecycle',
  ].map((text, at) => ({ text, at })),
};

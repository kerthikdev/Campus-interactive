import { DATA_UUID } from '../shell/filesystems.js';

export const FORMAT = 'sudo mkfs.ext4 -L data /dev/sdb1';
export const MKDIR = 'sudo mkdir -p /mnt/data';
export const MOUNT = 'sudo mount /dev/sdb1 /mnt/data';
export const ATTACH = MKDIR + ' && ' + MOUNT;
export const UMOUNT = 'sudo umount /mnt/data';
export const UUID = 'sudo blkid -s UUID -o value /dev/sdb1';
export const BACKUP = 'sudo cp /etc/fstab /etc/fstab.bak';
export const FSTAB = `echo 'UUID=${DATA_UUID} /mnt/data ext4 defaults 0 2' | sudo tee -a /etc/fstab`;
export const READ_CHECK = 'sudo fsck -n /dev/sdb1';
export const FORCE_CHECK = 'sudo e2fsck -f -n /dev/sdb1';
export const DU_TREE = 'du -h --max-depth=1 /var | sort -h';

const guide = (type, text, changes) => ({
  callout: { type, text }, changes: changes.map((label) => ({ op: '~', text: label })),
});
const paths = [
  ['<code>/proc</code> · <code>/sys</code>', 'Kernel views', 'Kernel', 'Virtual'],
  ['<code>/dev</code> · <code>/run</code>', 'Devices and boot state', 'Kernel, services', 'Usually RAM'],
  ['<code>/tmp</code>', 'Temporary work', 'Everyone', 'Disk or RAM'],
  ['<code>/boot</code>', 'Boot files', 'Package tools', 'Disk'],
  ['<code>/mnt</code> · <code>/media</code>', 'Mount points', 'Admin, OS', 'Parent FS'],
  ['<code>/lost+found</code>', 'Recovered entries', 'Repair tool', 'Disk'],
];
const fhsTable = '<table class="filesystem-table"><thead><tr><th scope="col">Path</th><th scope="col">Purpose</th><th scope="col">Writer</th><th scope="col">Storage</th></tr></thead><tbody>' +
  paths.map((row) => '<tr>' + row.map((text) => '<td>' + text + '</td>').join('') + '</tr>').join('') + '</tbody></table>';

export const FILESYSTEM_NOTES = {
  Overview: guide('key', 'A partition is a range of blocks. A filesystem organizes those blocks and can be attached at a directory in the tree.',
    ['Read the mount table', 'Located inode metadata', 'Identified supported filesystem types']),
  'The / tree': guide('key', '<code>/</code> is the root directory. <code>/root</code> is the administrative account’s home. Every absolute path starts at <code>/</code>.',
    ['Listed the root', 'Read a merged-/usr link', 'Identified the root mount']),
  'System directories': guide('tip', 'Distro packages normally install under /usr. Put locally administered tools under /usr/local/bin and keep that directory on PATH.',
    ['Found user and administrative commands', 'Identified shared libraries', 'Separated distro software from local tools']),
  'Config & data': guide('tip', 'Back up important settings before editing them. Protect password hashes and user home directories with appropriate permissions.',
    ['Found system settings and logs', 'Compared ordinary and administrative homes', 'Located optional software and served data']),
  'Virtual & runtime': guide('key', fhsTable, ['Read virtual kernel files', 'Compared runtime and persistent files', 'Identified mount and recovery directories']),
  mkfs: guide('warn', 'Formatting destroys the previous filesystem on the selected device. The examples use a disposable virtual partition and the sandbox rejects formatting while it is mounted.',
    ['Checked the formatted type and label', 'Observed a rejected format attempt', 'Compared ext4 and XFS formatting']),
  df: guide('tip', 'Look at both block usage and inode usage. A filesystem with no free inodes can reject new files even when blocks are available.',
    ['Identified filesystems and capacity', 'Compared bytes with inodes', 'Matched a directory to its filesystem']),
  du: guide('tip', 'Use df to find the full filesystem, then du to find directories consuming space. Open unlinked files and covered directories can explain a mismatch.',
    ['Selected a crowded filesystem', 'Ranked its directories', 'Located the large log file']),
  'mount & fstab': guide('warn', 'Back up fstab, then validate it with findmnt --verify and try the intended entries with mount -a before rebooting. A malformed or unavailable required entry can interrupt boot.',
    ['Mounted a formatted virtual partition', 'Verified the new attachment', 'Tested a persistent UUID entry']),
  umount: guide('tip', 'Check which shell or process is using the mount. Leave the directory or release the open file, then unmount normally.',
    ['Reproduced a busy mount', 'Identified the shell holding it open', 'Detached the volume and checked the mount table']),
  fsck: guide('warn', 'Use an offline checker for this ext4 lab. Exit 0 means clean, 1 corrected, 2 reboot needed, 4 uncorrected, and 8 an operational error. The generic fsck status is a bitmask.',
    ['Unattached the filesystem for inspection', 'Compared a dry check with a repair', 'Verified recovered entries and a clean check']),
  Recap: guide('key', 'Identify the device, format the disposable partition, attach and verify it, test persistent configuration, then detach before checking.',
    ['Recognized the root tree', 'Built and mounted a filesystem', 'Verified and checked it after unmounting']),
};

const notes = new Map([
  [FORMAT, 'Create ext4 with the label data on the empty virtual partition. Formatting writes a new superblock, inode tables and journal.'],
  [UUID, 'Read only the UUID of the filesystem signature.'],
  [BACKUP, 'Copy the virtual mount table to a backup before adding an entry.'],
  [FSTAB, 'Append the filesystem UUID, target, type, options, dump flag and check order to the virtual fstab.'],
  ['findmnt --verify', 'Validate the virtual fstab syntax, source, target and filesystem type.'],
  ['sudo mount -a', 'Read fstab and mount eligible entries that are not already attached. A successful run can be silent.'],
  [READ_CHECK, 'Inspect an offline filesystem and answer no to repairs. A dirty filesystem can return exit 4.'],
  [FORCE_CHECK, 'Force an ext filesystem check while leaving the filesystem untouched.'],
  ['sudo fsck -y /dev/sdb1', 'Apply repairs to the unmounted filesystem and report the repair status.'],
  ['ldd /bin/ls', 'List the dynamic libraries the executable uses. On this system /bin resolves to /usr/bin.'],
  ['type ls', 'Report how the shell resolves ls.'],
  ['echo $PATH', 'Print the ordered list of directories searched for external commands.'],
  ['file /bin', 'Identify the path itself as a symbolic link and print its target.'],
  ['tree -L 1 / | head -5', 'Draw one level of the root directory and show the first five lines.'],
  ['stat /home/alex/notes.txt', 'Read the inode number, mode, and size for the file.'],
  ['sudo lsof +f -- /mnt/data', 'List processes with references to the mounted filesystem. A Bash cwd can keep it busy.'],
  ['sudo fuser -vm /mnt/data', 'Show users of the mounted filesystem.'],
  ['sync', 'Ask the system to flush pending writes. This does not close files or release a working directory.'],
  ['lsblk -f /dev/sdb1', 'Show the partition’s type, label, UUID, and mount point if present.'],
]);
export function explainFilesystemCommand(command) {
  if (notes.has(command)) return notes.get(command);
  const tool = command.replace(/^sudo /, '').split(' ')[0];
  const descriptions = {
    ls: 'Inspect the named directory or path. Options can reveal hidden entries, metadata, or the link target.',
    cat: 'Read the named virtual file. A following pipeline limits the sample shown.',
    head: 'Read the first lines of the named virtual file.',
    lsof: 'List open files. +L1 selects open files whose directory entries were removed.',
    tail: 'Show the requested number of lines from the end of the virtual file.',
    findmnt: 'Inspect a mount target and its backing source, type and options.',
    mount: 'Inspect or attach a filesystem within the virtual mount table.',
    mkdir: 'Create the target directory before attaching a filesystem there.',
    df: 'Report space or inode usage for the filesystem that contains the path.',
    du: 'Walk the directory tree and report allocated space under the requested paths.',
    cd: 'Change the shell’s current directory. Leaving the mount releases this shell’s reference.',
    which: 'Find the executable using the shell’s PATH order.',
    uname: 'Print the running virtual kernel release.',
    umount: 'Detach the virtual filesystem after any busy references have been released.',
    fsck: 'Check the named offline virtual filesystem and report the result.',
    'mkfs.xfs': 'Create XFS on the virtual partition. Overwriting an existing filesystem requires -f.',
    'mkfs.vfat': 'Create a FAT filesystem on the disposable virtual partition.',
  };
  return descriptions[tool];
}

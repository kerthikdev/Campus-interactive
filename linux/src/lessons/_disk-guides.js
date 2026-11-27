export const TARGET = '/dev/sdb';
export const PARTITION = '/dev/sdb1';
export const ROOT = '/dev/sda2';
const fdiskInput = (keys) => "printf '" + keys.join('\\n') + "\\n' | sudo fdisk " + TARGET;
export const FDISK_MENU = fdiskInput(['m', 'q']);
export const FDISK_DRAFT = fdiskInput(['g', 'n', '1', '', '+10G', 'p', 'q']);
export const FDISK_WRITE = fdiskInput(['g', 'n', '1', '', '+10G', 'w']);
export const PARTED_FIRST = 'sudo parted /dev/sdb mkpart primary ext4 1MiB 50%';
export const PARTED_SECOND = 'sudo parted -s /dev/sdb mkpart data 50% 100%';
export const PARTED_RECAP = 'sudo parted -s /dev/sdb mklabel gpt mkpart data 1MiB 100%';
export const GET_UUID = 'sudo blkid -s UUID -o value ' + ROOT;

const guide = (type, text, changes, commandGuide) => ({
  callout: { type, text }, changes: changes.map((label) => ({ op: '~', text: label })), commandGuide,
});
const tree = 'Read the kernel’s block-device list and show parent disks above their partitions. A mountpoint indicates where a filesystem is attached.';
const target = 'Display the named disk and its partitions. Check the result and the size before using any partitioning command.';
const fdiskList = 'List disk geometry and any recorded partition table without writing. A blank disk may have no Disklabel line.';
const fsColumns = 'Read available filesystem metadata from the kernel and udev. Empty filesystem fields on a partition mean no supported signature was reported.';
const blkidPart = 'Probe the named partition for identifiers. PARTUUID identifies the partition table entry, while UUID and TYPE identify a filesystem when present.';

export const DISK_GUIDES = {
  Overview: guide('warn', 'All writes in this lesson target the sandbox’s disposable /dev/sdb. On a Linux host, always check the device name, size and mountpoints before changing its table.',
    ['Identified block device nodes', 'Read the disk and partition hierarchy', 'Distinguished a partition from a filesystem'], {
      'ls -l /dev/sd*': 'Expand the device names under /dev. The b prefix in the mode column marks a block device. The two numbers are its major and minor IDs.',
      'lsblk -p': 'Display full device paths in the block-device tree.',
      'sudo fdisk -l /dev/sda': fdiskList,
      'lsblk -f /dev/sda': fsColumns,
      'lsblk /dev/sdb': target,
    }),
  lsblk: guide('tip', 'A disk line without children has no listed partitions. A missing mountpoint alone does not prove a device is empty. Verify the size and existing signatures before writing.',
    ['Read the block-device tree', 'Selected useful columns', 'Isolated the new 20G drive'], {
      lsblk: tree,
      'lsblk -o NAME,SIZE,TYPE,MOUNTPOINT': 'Select just these four output columns. Including NAME keeps the tree structure.',
      'lsblk -d': 'Show top-level devices without walking their dependencies.',
      'lsblk -p /dev/sdb': 'Focus on the 20G disk and print its full device path.',
      'lsblk -f': fsColumns,
    }),
  fdisk: guide('warn', 'On Linux, run sudo fdisk /dev/sdb and enter the keys at its prompts. The sandbox feeds the same menu responses from a pipe. The blank reply accepts the aligned first sector. Only w commits changes.',
    ['Read the disk geometry', 'Previewed and discarded a new partition', 'Committed the new partition and verified it'], {
      'sudo fdisk -l /dev/sdb': fdiskList,
      [FDISK_MENU]: 'Send m to display the menu and q to leave. m lists g and o for table types, n and d for partitions, p for print, t for type, and w and q to leave.',
      [FDISK_DRAFT]: 'g creates a GPT draft. n creates entry 1 at the first aligned sector with size +10G. p prints the draft and q discards it.',
      'lsblk /dev/sdb': target,
      [FDISK_WRITE]: 'Create the same draft and answer w to write it. The virtual kernel immediately sees the committed table.',
      'sudo partprobe /dev/sdb': 'Ask the kernel to reread partition information. This is useful if a real kernel has not picked up a changed table and the device can be reread safely.',
    }),
  parted: guide('key', '<table class="disk-tool-table"><thead><tr><th scope="col">Tool</th><th scope="col">When changes apply</th><th scope="col">Use</th></tr></thead><tbody><tr><td>fdisk</td><td>On <code>w</code></td><td>Menu preview</td></tr><tr><td>parted</td><td>After each command</td><td>Scripts and precise ranges</td></tr></tbody></table>',
    ['Created a GPT table', 'Created and aligned two partitions', 'Removed one entry and extended the other'], {
      'sudo parted /dev/sdb print': 'Inspect the existing partition table. A blank disk reports an unrecognized disk label.',
      'sudo parted /dev/sdb mklabel gpt': 'Write a new GPT immediately. This replaces any previous partition table.',
      [PARTED_FIRST]: 'Add a GPT entry named primary from 1 MiB to the midpoint. ext4 is a type hint. The command does not create an ext4 filesystem.',
      'lsblk /dev/sdb': target,
      [PARTED_SECOND]: 'Use script mode to add data in the remaining half of the virtual disk.',
      'sudo parted /dev/sdb unit GiB print': 'Display partition start, end and size in GiB. The File system column stays blank until a filesystem has been created.',
      'sudo parted /dev/sdb align-check optimal 1': 'Check that the first partition starts at a boundary suitable for the device.',
      'sudo parted -s /dev/sdb rm 2': 'Delete partition entry 2 immediately.',
      'sudo parted -s /dev/sdb resizepart 1 100%': 'Extend the first entry to the end of the available disk. This changes the partition boundary. Resizing any filesystem is a separate operation.',
    }),
  blkid: guide('key', 'Use UUID= for a filesystem in /etc/fstab when the filesystem is available. Device paths can change. A raw GPT partition has a PARTUUID but no filesystem UUID.',
    ['Compared filesystem and partition identifiers', 'Read only the root filesystem’s UUID', 'Verified the UUID symlink points to the named device'], {
      'sudo blkid': 'Probe block devices for signatures and identifiers. Filesystem and partition-table signatures supply different fields.',
      'sudo blkid /dev/sdb1': blkidPart,
      [GET_UUID]: 'Select the UUID field from the root filesystem and print just its value.',
      'ls -l /dev/disk/by-uuid': 'Show the stable filesystem UUID symlinks and their device targets.',
      'lsblk -f': fsColumns,
      'sudo blkid -o list': 'Display filesystem identifiers and mountpoints in the legacy list format.',
    }),
  Recap: guide('warn', 'Confirm the intended device before every table write. Continue to File System Management to format the new virtual partition and mount it.',
    ['Matched the empty disk by size and path', 'Created GPT and verified the new partition', 'Confirmed the partition has no filesystem signature'], {
      'lsblk /dev/sdb': target,
      'sudo fdisk -l /dev/sdb': fdiskList,
      [PARTED_RECAP]: 'Write GPT on the disposable virtual disk, then create a partition named data using the remaining usable sectors.',
      'sudo blkid /dev/sdb1': blkidPart,
    }),
};

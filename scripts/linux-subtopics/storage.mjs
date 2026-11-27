import { DISK_FIXTURES, FS_RAW, FS_READY, state, at, observe, all, absent } from '../linux-workplace-practice.mjs';
const named = { blockDisks: { ...DISK_FIXTURES.blockDisks,
  vda: { sectors: 16777216, minor: 0, major: 253, table: 'dos', id: 'd0a71001-0000-0000-0000-000000000000', partitions: {} },
  nvme0n1: { sectors: 33554432, minor: 0, major: 259, table: 'gpt', id: 'c0a71002-0000-0000-0000-000000000000',
    partitions: { 1: { start: 2048, end: 33554398, type: 'Linux filesystem' } } },
} };
const ext = structuredClone(FS_READY);
ext.blockDisks.sdb.partitions[1].fs.sizeBytes = 4 * 2 ** 30;
const xfs = structuredClone(ext);
Object.assign(xfs.blockDisks.sdb.partitions[1].fs, { type: 'xfs', version: '5', label: 'datax' });
const grownSize = (ext.blockDisks.sdb.partitions[1].end - ext.blockDisks.sdb.partitions[1].start + 1) * 512;
const temp = { ...FS_RAW, files: { '/mnt/scratch': [null, 'root', 'rwxr-xr-x'] } };
export const storage = [
  ['device-names', 'Device names', [
    '<code>sda</code> commonly names a SCSI-style disk, including many SATA devices. <code>vda</code> is a common virtio-block name. NVMe devices use names such as <code>nvme0n1</code>.',
    'A partition on sda is named <code>sda1</code>, while an NVMe namespace uses a separator such as <code>nvme0n1p1</code>. Names can change across boots. Read the full device tree and use stable identifiers for persistent configuration.',
  ], [
    ['List the NVMe namespace and its first partition.', 'Choose the whole NVMe namespace in lsblk to show its children.', 'lsblk -o NAME,TYPE /dev/nvme0n1', observe('lsblk','nvme0n1p1','disk','part'), 'lsblk -d /dev/nvme0n1'],
    ['Distinguish the virtio disk from the SATA-style disk.', 'Ask lsblk for the two exact disk paths.', 'lsblk -d -o NAME,TYPE /dev/vda /dev/sda', observe('lsblk','vda','sda','disk'), 'lsblk -d /dev/sdb'],
    ['Identify the real first NVMe partition using its separator.', 'Include the letter p between the namespace and partition numbers.', 'lsblk -o NAME,TYPE /dev/nvme0n1p1', observe('lsblk','nvme0n1p1','part'), 'lsblk /dev/nvme0n11'],
  ], named],
  ['tables', 'Partition format', [
    'MBR stores primary entries in the first sector and permits four primary slots. An extended entry can contain logical partitions. The familiar 2 TiB addressing limit assumes 512-byte logical sectors.',
    'GPT uses primary and backup metadata and can hold more partition entries. Confirm firmware and interoperability constraints, then inspect the current table before choosing whether to change it.',
  ], [
    ['Identify the MBR-style table on vda.', 'Query the partition table type column. Linux can label MBR as dos.', 'lsblk -d -o NAME,PTTYPE /dev/vda', observe('lsblk','vda','dos'), 'lsblk -d /dev/vda'],
    ['Compare the root and spare disk table types.', 'Read the disk-level PTTYPE without modifying it.', 'lsblk -d -o NAME,PTTYPE /dev/sda /dev/vda', observe('lsblk','sda','gpt','vda','dos'), 'lsblk -d -o NAME,PTTYPE /dev/sda'],
    ['Initialize only the empty lab spare with GPT.', 'Apply mklabel to the verified spare and protect the root disk.', 'sudo parted -s /dev/sdb mklabel gpt', all(state('blockDisks.sdb.table','gpt'), at(['blockDisks','sda','partitions','2','mount'],'/')), 'sudo parted -s /dev/sda mklabel gpt'],
  ], named],
  ['reread', 'Device refresh', [
    '<code>partprobe</code> asks the kernel to reread the partition table. It cannot make an unsafe layout change to a busy device safe. Diagnose a reread failure before continuing.',
    'Udev processes device events and can populate links and properties asynchronously. <code>udevadm settle</code> waits for queued events and <code>udevadm info</code> shows attributes on a particular device.',
  ], [
    ['Ask the kernel to reread the spare disk’s partition table.', 'Use partprobe with the exact spare path.', 'sudo partprobe /dev/sdb', state('partitionRefresh.sdb',1), 'partprobe /dev/sdb'],
    ['Read udev’s partition properties for sdb1.', 'Query properties by the partition’s device name.', 'udevadm info --query=property --name=/dev/sdb1', observe('udevadm','DEVNAME=/dev/sdb1','DEVTYPE=partition'), 'udevadm info --query=property --name=/dev/sdb'],
    ['Refresh sdb and wait for the queued udev event.', 'Ask for a reread before waiting for events to settle.', ['sudo partprobe /dev/sdb','udevadm settle'], all(state('partitionRefresh.sdb',1),state('udevPending',[])), 'udevadm settle'],
  ], FS_RAW],
  ['inodes-xfs', 'Filesystem metadata', [
    'Ext4 and XFS both track metadata through inodes. A file can fail to be created when no free inodes remain even if free data blocks are available.',
    '<code>df -i</code> reports inode usage for mounted filesystems. Use <code>lsblk -f</code> to identify the filesystem type. <code>tune2fs -l</code> reads ext metadata and does not apply to XFS.',
  ], [
    ['Confirm the root filesystem inode inventory.', 'Choose df’s inode display for the root mount.', 'df -i /', observe('df','Inodes','/dev/sda2'), 'df -h /'],
    ['Identify the spare partition as XFS.', 'Read filesystem columns for the exact partition.', 'lsblk -f /dev/sdb1', observe('lsblk','sdb1','xfs'), 'lsblk -o NAME,TYPE /dev/sdb1', xfs],
    ['Inspect metadata on the ext4 root using the ext tools.', 'Use tune2fs list on the known ext block device.', 'sudo tune2fs -l /dev/sda2', observe('tune2fs','rootfs','Block count'), 'sudo tune2fs -l /dev/sda1'],
  ], FS_READY],
  ['resize', 'Filesystem growth', [
    'Verify the device is already larger before growing its filesystem. <code>resize2fs</code> operates on an ext filesystem’s device; ext4 can often grow mounted. Shrinking ext4 is an offline operation with separate checks.',
    'Use <code>xfs_growfs</code> on a mounted XFS filesystem. XFS does not support shrinking. Compare the device size and the mounted size after growth.',
  ], [
    ['Grow the ext4 data partition’s filesystem to its device size.', 'Use the ext4 tool on the underlying block device.', 'sudo resize2fs /dev/sdb1', at(['blockDisks','sdb','partitions','1','fs','sizeBytes'], grownSize), 'sudo resize2fs /dev/sda2'],
    ['Mount the XFS data volume and grow it online.', 'Mount first and give the mount point to the XFS tool.', ['sudo mkdir -p /mnt/data','sudo mount /dev/sdb1 /mnt/data','sudo xfs_growfs /mnt/data'], at(['blockDisks','sdb','partitions','1','fs','sizeBytes'], grownSize), 'sudo xfs_growfs /mnt/data', xfs],
    ['Grow ext4 and confirm the mounted data volume is still available.', 'Use the ext device path, then mount and check the result.', ['sudo resize2fs /dev/sdb1','sudo mkdir -p /mnt/data','sudo mount /dev/sdb1 /mnt/data','df -h /mnt/data'], all(at(['blockDisks','sdb','partitions','1','fs','sizeBytes'], grownSize), observe('df','/mnt/data')), 'sudo xfs_growfs /dev/sdb1'],
  ], ext],
  ['special-fs', 'Virtual mounts', [
    '<code>procfs</code> exposes process and kernel information. <code>sysfs</code> exposes device and kernel objects. Neither is an ordinary disk volume.',
    '<code>tmpfs</code> stores files in virtual memory and can use swap. <code>/run</code> is commonly a tmpfs for runtime data. A temporary mount does not persist through reboot.',
  ], [
    ['Identify the mounted filesystem types for /proc and /sys.', 'Ask findmnt about the two special mount points.', ['findmnt /proc','findmnt /sys'], all(observe('findmnt','/proc','proc'),observe('findmnt','/sys','sysfs')), 'findmnt /run'],
    ['Mount a 16 MiB tmpfs at /mnt/scratch.', 'Choose a filesystem type and a size limit.', 'sudo mount -t tmpfs -o size=16m tmpfs /mnt/scratch', all(at(['mounts','/mnt/scratch','type'],'tmpfs'),at(['mounts','/mnt/scratch','size'],16*2**20)), 'sudo mount -t tmpfs tmpfs /mnt/scratch'],
    ['Write temporary data and verify that unmounting discards it.', 'Use a disposable tmpfs and check its backing directory after unmount.', ['sudo mount -t tmpfs -o size=16m tmpfs /mnt/scratch','findmnt /mnt/scratch','echo session > /mnt/scratch/session.txt','cat /mnt/scratch/session.txt','sudo umount /mnt/scratch'], all(absent(['mounts','/mnt/scratch']),{ kind:'file', path:'/mnt/scratch/session.txt', absent:true }, observe('findmnt','/mnt/scratch','tmpfs'),observe('cat','session')), 'sudo umount /mnt/scratch'],
  ], temp],
];

const chapters = [
  ['Trace application data to storage', 'Applications write through the filesystem to a block device backed by storage.', 'proc|Application', 'file|Filesystem', 'disk|Block device', 'storage|Physical storage'],
  ['Read the block device layout', 'Use lsblk to distinguish whole disks from their partitions and see mounts.', 'shell|lsblk', 'disk|Disk', 'disk|Partition', 'dir|Mount point'],
  ['Inspect the root filesystem', 'findmnt reports the device, filesystem type and mount options associated with root.', 'shell|findmnt /', 'disk|Source device', 'dir|Root mount'],
  ['Attach a filesystem at /data', 'The mount point is the directory through which the filesystem becomes accessible.', 'disk|Source filesystem', 'shell|mount', 'dir|/data'],
  ['Compare block use and inode use', 'A filesystem can run out of allocation space or inodes. Check both with df.', 'shell|df -h|Space', 'disk|Filesystem blocks', 'shell|df -i|Inodes'],
  ['Allocate filesystem storage through LVM', 'A volume group pools extents from physical volumes and allocates logical volumes.', 'disk|Physical volume', 'storage|Volume group', 'disk|Logical volume', 'file|Filesystem'],
  ['Give inactive pages backing storage', 'Swap can hold eligible memory pages when the kernel reclaims RAM.', 'hw|RAM', 'kernel|Page reclaim', 'disk|Swap storage'],
  ['List active swap areas', 'Use free for totals and swapon --show for each active area.', 'shell|free -h', 'shell|swapon --show', 'disk|Active swap areas'],
  ['Prepare and activate a swap file', 'Prepare the file, restrict its permissions, initialize its swap header, then activate it.', 'file|Swap file|Restricted mode', 'shell|mkswap', 'shell|swapon'],
  ['Distinguish formatting from activation', 'Verify the disposable partition first. mkswap writes a swap header and swapon activates the area.', 'disk|/dev/nvme1n1p2|Lab partition only', 'shell|mkswap|Writes header', 'shell|swapon|Activates'],
  ['Prefer higher-priority swap', 'Linux uses higher-priority swap areas first and distributes allocations among areas of equal priority.', 'kernel|Swap allocation', 'disk|Higher priority', 'disk|Lower priority'],
  ['Tune the reclaim preference', 'vm.swappiness influences the relative costs the kernel assigns to swapping and filesystem reclaim.', 'shell|sysctl vm.swappiness', 'kernel|Reclaim preference', 'disk|Swap and file I/O'],
  ['Escalate from reclaim to OOM', 'If reclaim cannot satisfy an allocation, the kernel may invoke the OOM killer.', 'proc|Allocation request', 'kernel|Memory reclaim', 'disk|Swap activity', 'log|Possible OOM event'],
  ['Measure device latency and queues', 'Use extended iostat samples to compare request times and queue depth.', 'shell|iostat -xz', 'disk|Sampled device', 'monitor|Latency and queue'],
  ['Connect cloud storage to the guest', 'The attached EBS volume appears as a guest block device and can support a filesystem.', 'storage|EBS volume', 'disk|Linux block device', 'dir|Mounted filesystem'],
  ['Grow storage through each layer', 'After the EBS volume grows, verify the guest device and grow the partition and filesystem if required.', 'storage|Expanded EBS', 'disk|Guest device', 'file|Partition', 'dir|Filesystem'],
  ['Validate recovery from stored copies', 'Use recovery objectives to plan backups or snapshots, then verify restoration.', 'file|Recovery objectives', 'storage|Stored copy', 'server|Restore test'],
  ['Diagnose a space error', 'Check filesystem capacity and inode exhaustion before deciding how to free space.', 'log|No space left', 'shell|df -h', 'shell|df -i', 'dir|Investigate paths'],
  ['Track changes in the lab', 'Identify a disposable target, run the storage or swap exercise and verify the resulting state.', 'disk|Disposable lab target', 'shell|Lab operation', 'monitor|Verification'],
  ['Review space, swap and recovery', 'Review the relationships between filesystem capacity, swap and recovery before answering.', 'dir|Filesystem capacity', 'disk|Swap area', 'storage|Recovery copy'],
  ['Select a storage inspection command', 'Use lsblk for layout, findmnt for mounts and swapon --show for active swap.', 'shell|lsblk', 'shell|findmnt', 'shell|swapon --show'],
  ['Check the EC2 storage design', 'The capstone connects the guest’s block devices, mounted storage, swap and recovery plan.', 'server|EC2 guest', 'disk|Block storage', 'dir|Data mount', 'disk|Swap area', 'storage|Recovery copy'],
];
const notes = {
  overview: ['Separate RAM, swap and disk usage', 'Check memory pressure and active swap separately from mounted filesystem capacity.', 'hw|RAM', 'disk|Active swap', 'dir|Filesystem capacity'],
  'swap-partitions': ['Prepare a dedicated swap area', 'Confirm the disposable target, initialize the swap header and activate the partition.', 'disk|Verified lab partition', 'shell|mkswap', 'disk|Active after swapon'],
  'swap-files': ['Confirm the swap file is active', 'Use swapon --show to verify the file after making and activating the swap area.', 'file|Swap file', 'disk|Activated swap', 'shell|swapon --show'],
  swappiness: ['Inspect swappiness before tuning', 'Read the existing runtime value and measure pressure after a controlled change.', 'kernel|Current setting', 'shell|sysctl', 'monitor|Follow-up measurements'],
  'storage-monitoring': ['Compare capacity and throughput', 'Filesystem capacity and device performance answer different questions.', 'dir|Filesystem usage', 'disk|Device statistics', 'monitor|Compare signals'],
  recap: ['Verify each layer after changes', 'Confirm the devices, mounts, swap and measurements against the intended configuration.', 'disk|Inspect layout', 'dir|Verify mounts', 'disk|Check active swap', 'monitor|Measure pressure'],
};

export const swapDiagrams = Object.fromEntries([
  ['swap/masterclass/overview', ['Linux storage and swap layers', 'Follow storage from the backing device to filesystem mounts and memory backing.', 'storage|Backing storage', 'disk|Block devices', 'dir|Filesystem mounts', 'disk|Swap space']],
  ['swap/masterclass/objectives', ['From layout to pressure and recovery', 'The module covers disk layout, swap setup, performance checks and restoration.', 'disk|Layout', 'kernel|Memory pressure', 'monitor|Performance', 'storage|Restore']],
  ...chapters.map((entry, i) => ['swap/masterclass/chapter-' + (i + 1), entry]),
  ...Object.entries(notes).map(([route, entry]) => ['swap/' + route, entry]),
].map(([route, [title, caption, ...nodes]]) => [route, { title, caption, nodes }]));

swapDiagrams['swap/masterclass/chapter-3'].paths = [[0, 1, 2]];

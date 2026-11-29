const guide = {
  'p9/s1': ['Pool storage before allocating it', 'LVM lets logical volumes draw space from a pool of physical devices.', 'disk|Physical devices', 'storage|Space pool', 'disk|Logical volumes'],
  'p9/s2': ['Storage layers under /app', 'Physical volumes feed vgdata, which provides lvapp to the filesystem mounted at /app.', 'disk|/dev/sdb|PV 1', 'storage|vgdata', 'disk|lvapp', 'dir|/app'],
  'p9/s3': ['Recognize the three LVM layers', 'A PV provides extents, a VG pools them and an LV exposes allocated space as a block device.', 'disk|PV|Physical extent', 'storage|VG|Extent pool', 'disk|LV|Block device'],
  'p9/s4': ['Inspect each LVM layer', 'Compare device membership, group free space and volume sizes with the three reports.', 'shell|pvs|Devices', 'shell|vgs|Groups', 'shell|lvs|Volumes'],
  'p9/s5': ['Build a volume on a lab disk', 'On the disposable disk only, initialize a PV, create the group and allocate the LV.', 'disk|/dev/sdb|Disposable only', 'shell|pvcreate', 'shell|vgcreate', 'shell|lvcreate'],
  'p9/s6': ['Grow the volume and filesystem', 'Check free extents before growing the LV, then confirm the filesystem sees the new space.', 'shell|vgs', 'disk|lvextend|LV grows', 'dir|Resize filesystem', 'shell|df -h'],
  'p9/s7': ['Add a second device to vgdata', 'Initialize the disposable /dev/sdc as a PV before adding it with vgextend.', 'disk|/dev/sdc', 'shell|pvcreate', 'shell|vgextend', 'storage|vgdata'],
  'p9/s8': ['Check filesystem limits before shrinking', 'A filesystem that supports shrinking must be shrunk safely before reducing the underlying volume.', 'storage|Verified backup', 'file|Filesystem support', 'dir|Shrink filesystem first', 'disk|Then reduce LV'],
  'p10/s1': ['Create a classic snapshot', 'The snapshot gives a point-in-time view and uses allocated space to retain overwritten origin data.', 'disk|Origin LV', 'shell|lvcreate -s', 'storage|Snapshot|2 GiB CoW'],
  'p10/s2': ['Watch snapshot capacity', 'A classic snapshot can become invalid if its copy-on-write area runs out of room.', 'disk|Origin writes', 'storage|CoW area fills', 'monitor|Watch usage', 'auth|Full snapshot invalid'],
  'p17/s1': ['Identify the disposable device', 'Inspect disk identity and mounts before selecting a device for the exercise.', 'shell|lsblk', 'disk|System disk|Leave intact', 'disk|Lab disk|Verify identity'],
  'p17/s2': ['Verify a lab partition', 'Work on the disposable device and confirm its partition layout before formatting.', 'disk|Lab device', 'file|Partition table', 'disk|New partition'],
  'p17/s3': ['Connect a filesystem to a directory', 'Verify the lab filesystem and its mount point separately.', 'disk|Lab partition', 'file|Filesystem', 'dir|Mount point'],
  'p17/s4': ['Trace lab LVM capacity', 'Check where the capacity lives before and after changing the logical volume.', 'disk|Lab PV', 'storage|Free VG extents', 'disk|LV size', 'dir|Mounted filesystem'],
  'p17/s5': ['Inspect lab RAID membership', 'Identify the member devices and verify the resulting array state.', 'disk|Lab member disks', 'storage|RAID array', 'monitor|Array state'],
  'p17/s6': ['Check storage usage and health', 'Read capacity and device evidence before deciding what needs investigation.', 'dir|Filesystem usage', 'disk|Device statistics', 'monitor|Observed pressure'],
  'p17/s7': ['Trace cloud storage growth', 'After an EBS resize, check which guest layers still need to grow.', 'disk|EBS volume', 'disk|Guest block device', 'file|Partition or LV', 'dir|Filesystem'],
  'p17/s8': ['Verify before changing storage', 'Collect device, filesystem and mount evidence before acting on an incident.', 'monitor|Reported symptom', 'disk|Device evidence', 'dir|Mount evidence', 'file|Verification'],
  'p19/s1': ['Choose a storage inspection tool', 'Use lsblk for devices, findmnt for mounts and df for filesystem usage.', 'shell|lsblk', 'shell|findmnt', 'shell|df'],
};
const notes = {
  overview: ['Separate physical disks from allocation', 'A volume group can pool physical volumes while the filesystem uses an allocated logical volume.', 'disk|Lab disks', 'storage|Volume group', 'disk|Logical volume', 'dir|Filesystem'],
  'physical-volumes': ['Prepare the disposable disk', 'After verifying the target, pvcreate writes LVM metadata and pvs lists the result.', 'disk|Checked lab disk', 'shell|pvcreate', 'shell|pvs'],
  'volume-groups': ['Join physical volumes to a pool', 'A volume group reports shared free capacity after physical volumes are added.', 'disk|Original PV', 'disk|Additional PV', 'storage|vgdata', 'shell|vgs'],
  'logical-volumes': ['Allocate lvapp from the pool', 'Create an LV, then create and mount a filesystem on it as separate operations.', 'storage|VG free space', 'disk|lvapp', 'file|ext4', 'dir|/mnt/lvm-lab'],
  'extending-volumes': ['Grow the LV and supported filesystem', 'lvextend -r allocates free extents to the LV and requests a filesystem resize.', 'storage|VG free extents', 'shell|lvextend -r', 'disk|Extended LV', 'dir|Larger filesystem'],
  snapshots: ['Preserve the old block on a write', 'The classic snapshot retains the old block before the origin is updated.', 'disk|Origin block', 'storage|Snapshot|Old block', 'file|Origin|New block'],
  recap: ['Review the storage stack', 'Check each layer from the disk to the mounted filesystem.', 'disk|Disk and PV', 'storage|Volume group', 'disk|Logical volume', 'file|Filesystem', 'dir|Mount point'],
};
export const lvmDiagrams = Object.fromEntries([
  ...Object.entries(guide).map(([route, entry]) => ['lvm/guide/m06/' + route, entry]),
  ...Object.entries(notes).map(([route, entry]) => ['lvm/' + route, entry]),
].map(([route, [title, caption, ...nodes]]) => [route, { title, caption, nodes }]));

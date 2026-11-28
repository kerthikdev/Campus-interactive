import { lvmStageSteps } from './_storage-stage-previews.js';
import { OUTLINES } from '../outlines.js';
import practice from '../practice-data/lvm.json' with { type: 'json' };
import { term } from './_kit.js';

const discovery = practice.find(item => item.solution?.[0] === 'lsblk -f');
const creation = practice.find(item => item.solution?.[0] === 'sudo pvcreate /dev/sdb');
const [pv, vg, lv, lvs] = creation.solution;
const [pvOut, vgOut, lvOut, lvsOut] = creation.steps.map(step => step.output);
const inspect = 'lsblk -f';
const pvs = 'sudo pvs';
const vgs = 'sudo vgs';
const secondPV = 'sudo pvcreate /dev/sdc';
const addPV = 'sudo vgextend vgdata /dev/sdc';
const format = 'sudo mkfs.ext4 /dev/vgdata/lvapp';
const mount = 'sudo mount /dev/vgdata/lvapp /mnt/lvm-lab';
const findMount = 'findmnt /mnt/lvm-lab';
const capacity = 'df -h /mnt/lvm-lab';
const extend = 'sudo lvextend -r -L +2G /dev/vgdata/lvapp';
const snapshot = 'sudo lvcreate -L 2G -s -n lvapp_snap /dev/vgdata/lvapp';
const inspectSnapshot = 'sudo lvs -o lv_name,origin,lv_size,data_percent';
const descriptions = {
  [inspect]: 'Inspect disks, filesystems and mount points. A device with no mount point still needs to be checked before reusing it.',
  [pvs]: 'List physical volumes and their group membership.',
  [vgs]: 'List volume groups and check the unallocated capacity in VFree.',
  [lvs]: 'List logical volumes, their volume groups and their sizes.',
  [pv]: 'Write LVM metadata to the verified disposable /dev/sdb device.',
  [vg]: 'Create vgdata using the physical volume on /dev/sdb.',
  [lv]: 'Allocate 5 GiB from vgdata and expose it as the lvapp block device.',
  [secondPV]: 'Initialize the second verified disposable device as a physical volume.',
  [addPV]: 'Add the second physical volume to vgdata, expanding its allocatable space.',
  [format]: 'Create a new ext4 filesystem on the empty lab LV. Formatting replaces any existing filesystem there.',
  'sudo mkdir -p /mnt/lvm-lab': 'Create the directory that will serve as the mount point.',
  [mount]: 'Attach the ext4 filesystem to the prepared mount point.',
  [findMount]: 'Check the mounted source and filesystem type at the lab path.',
  [capacity]: 'Report filesystem capacity for the mounted lab path.',
  [extend]: 'Add 2 GiB to the existing LV and request resizing of the ext4 filesystem too.',
  [snapshot]: 'Allocate 2 GiB for changed-block storage and create a classic snapshot of lvapp.',
  [inspectSnapshot]: 'Inspect the snapshot origin and its space usage. Watch the usage during the snapshot lifetime.',
};
const fixture = output => ['# Practice fixture output', ...output.split('\n')];
const guide = (index, body, takeaway, beats) => {
  const [short, title] = OUTLINES.lvm[index];
  const frames = beats.map(([label, caption, status, commands = [], output = []], phase) => ({
    caption, phase, metrics: { operation: label, status },
    panels: [term([...commands.map(cmd => '$ ' + cmd), ...output])],
  }));
  return {
    short, title, body, tag: index === 0 ? 'setup' : index === 6 ? 'recap' : 'technique',
    callout: { type: 'key', text: takeaway },
    commandGuide: Object.fromEntries(beats.flatMap(beat => beat[3] ?? []).map(cmd => [cmd, descriptions[cmd]])),
    beatLabels: beats.map(([label]) => label), ...frames[0],
    reveal: frames.slice(1).map((frame, index) => ({ ...frame, after: (index + 1) * 3900 })),
  };
};

export const lvm = {
  subtitle: 'Pool disks, allocate logical volumes, grow ext4 storage, and inspect a classic snapshot.',
  minutes: 16, level: 'Beginner', diagram: 'landscape', nodes: {},
  metrics: [{ id: 'operation', label: 'Operation', icon: 'layers' }, { id: 'status', label: 'Status', icon: 'list' }],
  legend: [],
  learn: OUTLINES.lvm.slice(1, -1).map(([, title], index) => ({ text: title, at: index + 1 })),
  steps: [
    guide(0, [
      'A filesystem on a fixed partition can run out of room even when another disk has free capacity.',
      'LVM places a pool between disks and filesystems. An LV can grow when its volume group has free extents and its filesystem supports growth.',
    ], 'Pooling makes capacity easier to allocate. It does not make that capacity unlimited or redundant.', [
      ['Pressure', 'The filesystem approaches the fixed partition limit.', 'Fixed partition'],
      ['Limit', 'Another disk has space, but it is outside the partition.', 'Capacity isolated'],
      ['Inspect', 'Identify available devices before planning an expansion.', 'Devices inspected', [inspect], fixture(discovery.expectedOutput)],
      ['Pool', 'An LVM pool makes free extents available for allocation to an LV.', 'Space available'],
      ['Check', 'Check the group’s free space and the mounted filesystem separately.', 'Check both layers', [vgs, capacity]],
    ]),
    guide(1, [
      'A physical volume (PV) is a device initialized for LVM. It can be a whole disk or a partition.',
      'This example uses a verified, disposable <code>/dev/sdb</code>. The device name is specific to the lab. Never initialize a system or data disk.',
    ], 'Inspect the target before running pvcreate. Creating a PV does not create a filesystem.', [
      ['Unmarked', 'The disposable device has no LVM metadata yet.', 'Raw device'],
      ['Inspect', 'Confirm the device, its filesystem signatures, and whether it is mounted.', 'Identify target', [inspect], fixture(discovery.expectedOutput)],
      ['Initialize', 'pvcreate writes the LVM metadata to the lab device.', 'Writing metadata', [pv], fixture(pvOut)],
      ['Physical volume', 'The device has a PV identity and space for LVM extents.', 'PV initialized'],
      ['Verify', 'pvs lets you confirm the device appears as a physical volume.', 'Verify PV membership', [pvs]],
    ]),
    guide(2, [
      'A volume group (VG) pools extents from one or more initialized physical volumes.',
      'Start with <code>/dev/sdb</code> in <code>vgdata</code>, then add a second verified disposable disk. LVM allocates logical volumes from the pool.',
    ], 'Check VFree before allocating. A VG spanning disks does not automatically provide redundancy.', [
      ['Separate PV', 'The first PV is ready, with no group assigned in this example.', 'PV available', [pvs]],
      ['Create group', 'vgcreate puts the first PV in vgdata.', 'One PV in vgdata', [vg], fixture(vgOut)],
      ['Second disk', 'Initialize the second verified disposable device as a PV.', 'Second PV ready', [secondPV]],
      ['Pool both', 'vgextend makes the second PV’s extents available in the same group.', 'Two PVs in vgdata', [addPV]],
      ['Verify', 'Check both PV memberships and free capacity in the group.', 'Inspect pool', [pvs, vgs]],
    ]),
    guide(3, [
      'An LV is a block device carved from the VG. Creating one reserves extents but does not create a filesystem.',
      'Allocate 5 GiB for <code>lvapp</code>. Format and mount this new, empty lab LV before writing files.',
    ], 'An LV, its filesystem, and its mount point are distinct layers.', [
      ['Free pool', 'Check that vgdata has enough unallocated extents.', 'Inspect free space', [vgs]],
      ['Allocate', 'lvcreate reserves 5 GiB for lvapp.', 'LV created', [lv], fixture(lvOut)],
      ['Verify LV', 'lvs reports lvapp inside vgdata with its own size.', '5 GiB LV', [lvs], fixture(lvsOut)],
      ['Filesystem', 'Create ext4 on the new, empty LV.', 'ext4 layer', [format]],
      ['Mounted', 'Attach ext4 to the lab directory and verify the mounted source.', 'Verify mount', ['sudo mkdir -p /mnt/lvm-lab', mount, findMount]],
    ]),
    guide(4, [
      'A growing application may need more room. Read the LV size and the group’s free capacity before extending.',
      'In this ext4 example, <code>lvextend -r</code> requests growth of both the 5 GiB LV and its filesystem by adding 2 GiB to the LV. Check both layers afterward.',
    ], 'Use lvs to verify the block device and df to verify the filesystem. Their reported capacities need not be identical.', [
      ['Before', 'The mounted ext4 filesystem lives inside the 5 GiB logical volume.', 'Before growth', [lvs, capacity]],
      ['Check pool', 'Confirm that vgdata has at least 2 GiB available.', 'Check free extents', [vgs]],
      ['Extend', 'lvextend reserves 2 GiB more for lvapp.', '7 GiB LV', [extend]],
      ['Grow ext4', 'The same command’s -r option requests resizing of the ext4 filesystem.', 'Filesystem growth'],
      ['Verify', 'Check the resulting LV size and the mounted filesystem’s capacity.', 'Compare both layers', [lvs, capacity]],
    ]),
    guide(5, [
      'A classic snapshot holds a point-in-time view of its origin. On the first overwrite of a block, LVM preserves the old block for the snapshot.',
      'Here, <code>lvapp_snap</code> reserves 2 GiB for changes. Plan for write activity and monitor usage. Quiesce applications if the backup requires application consistency.',
    ], 'A snapshot can fill and lose its usefulness. Keep a separate, verified backup.', [
      ['Origin', 'Start with the current lvapp data.', 'Live origin', [lvs]],
      ['Create', 'Create a classic snapshot with space for changed blocks.', 'Snapshot created', [snapshot]],
      ['First write', 'Before the first overwrite, the old block is copied to snapshot storage.', 'Old block preserved'],
      ['Two views', 'The origin sees the new block. The snapshot still sees the old block.', 'Point-in-time view'],
      ['Check usage', 'Inspect the origin relationship and the snapshot’s usage.', 'Monitor changed space', [inspectSnapshot]],
    ]),
    guide(6, [
      'Follow the storage layers from the device to the physical volume, volume group, and logical volume.',
      'Check each layer with the tool that reports it. After a resize, verify the block device and the mounted filesystem.',
    ], 'The free extents in a VG make later LV growth possible, provided the filesystem supports the operation.', [
      ['Disks', 'Locate the underlying block device.', 'Discover device', [inspect], fixture(discovery.expectedOutput)],
      ['PV', 'Find the initialized physical volume.', 'Inspect PV', [pvs]],
      ['VG', 'Find the volume group that owns its extents.', 'Inspect VG', [vgs]],
      ['LV', 'Find lvapp within vgdata.', 'Inspect LV', [lvs]],
      ['Filesystem', 'Verify the filesystem reached through the mount point.', 'Inspect mounted capacity', [findMount, capacity]],
    ]),
  ].map((step, index) => lvmStageSteps[index]({ ...step, routeBelowLabels: index !== 1 })),
};

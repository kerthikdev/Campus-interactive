import { DISK_FIXTURES, RAW_DISK_FIXTURES, ROOT_UUID } from '../interactive/linux/src/lessons/_disk-management.js';
import { FDISK_MENU, FDISK_DRAFT, FDISK_WRITE, PARTED_FIRST, PARTED_SECOND, PARTED_RECAP, GET_UUID } from '../interactive/linux/src/lessons/_disk-guides.js';

const exit = (command, code) => ({ command, code });
const output = (command, contains) => ({ command, contains });
const inspect = 'lsblk /dev/sdb';
const readGeometry = 'sudo fdisk -l /dev/sdb';
const links = 'ls -l /dev/disk/by-uuid';
const table = 'sudo parted /dev/sdb unit GiB print';
const probe = 'sudo blkid /dev/sdb1';
const mklabel = 'sudo parted /dev/sdb mklabel gpt';

export const diskPractice = [
  {
    step: 1, title: 'Recognize virtual block devices', fixtures: DISK_FIXTURES,
    why: 'The terminal has two new storage device names. Identify the device nodes and separate the live system from the unused drive.',
    goals: ['Look up the block-special files under /dev.', 'Read the device tree with full paths.'],
    steps: [[output('ls -l /dev/sd*', 'brw-rw----')], [output('lsblk -p', '/dev/sda2')]],
    mistake: 'ls /dev/sdz',
  },
  {
    step: 2, title: 'Find the unpartitioned disk', fixtures: DISK_FIXTURES,
    why: 'A spare 20 GiB drive was added to the lab. Identify its path without touching the existing boot and root partitions.',
    goals: ['Read the disk tree and compare mounts.', 'Confirm the spare disk and its size with a targeted query.'],
    steps: [[output('lsblk', '└─sda2')], [output('lsblk -p /dev/sdb', '/dev/sdb')]],
    mistake: 'lsblk /dev/sdz',
  },
  {
    step: 2, title: 'Choose a useful lsblk view', fixtures: DISK_FIXTURES,
    why: 'Prepare three views of the same virtual hardware for a storage inventory.',
    goals: ['List only whole disks.', 'Display name, size, type and mountpoint.', 'Show filesystem metadata separately.'],
    steps: [[output('lsblk -d', '20G')], [output('lsblk -o NAME,SIZE,TYPE,MOUNTPOINT', '/boot')],
      [output('lsblk -f', 'FAT32')]],
    mistake: 'lsblk -o DEVICE',
  },
  {
    step: 3, title: 'Discard an fdisk draft', fixtures: DISK_FIXTURES,
    why: 'Practice creating a draft on the virtual spare disk. Leave the device empty when you finish.',
    goals: ['Verify the target size and inspect the menu.', 'Draft and print a 10G partition, then quit without writing.',
      'Confirm the spare disk still has no partitions.'],
    steps: [[output(readGeometry, '20 GiB'), output(FDISK_MENU, 'quit without saving')],
      [output(FDISK_DRAFT, '/dev/sdb1')], [inspect, exit(probe, 2)]],
    mistake: 'fdisk -l /dev/sdb',
  },
  {
    step: 3, title: 'Commit a GPT draft with fdisk', fixtures: DISK_FIXTURES,
    why: 'Prepare one 10 GiB partition on the verified virtual spare disk and compare the table with the kernel’s view.',
    goals: ['Inspect the target before writing.', 'Commit a GPT with one 10G partition.', 'Verify the result in both fdisk and lsblk.'],
    steps: [[inspect], [output(FDISK_WRITE, 'partition table has been altered')],
      [output(readGeometry, 'Disklabel type: gpt'), output(inspect, 'sdb1')]],
    mistake: 'sudo fdisk -l /dev/sdz',
  },
  {
    step: 4, title: 'Create and align a partition with parted', fixtures: DISK_FIXTURES,
    why: 'Use parted to allocate the first half of the lab’s spare drive while reserving room for a second partition.',
    goals: ['Confirm the disk starts without a label.', 'Write GPT and create the first partition.',
      'Check its alignment and verify there is still no filesystem.'],
    steps: [[exit('sudo parted /dev/sdb print', 1)], [mklabel, PARTED_FIRST, output(table, 'primary')],
      [output('sudo parted /dev/sdb align-check optimal 1', '1 aligned'), output(probe, 'PARTUUID=')]],
    mistake: 'parted /dev/sdb print',
  },
  {
    step: 4, title: 'Replace two slices with one larger partition', fixtures: DISK_FIXTURES,
    why: 'Divide the disposable disk into halves, then free the second half and extend the first partition.',
    goals: ['Create and inspect two non-overlapping partitions.', 'Remove the second partition and extend the first.',
      'Verify the resulting 20G partition and confirm the second entry is absent.'],
    steps: [[mklabel, PARTED_FIRST, PARTED_SECOND, output(table, 'data')],
      ['sudo parted -s /dev/sdb rm 2', 'sudo parted -s /dev/sdb resizepart 1 100%'],
      [output(inspect, 'sdb1'), exit('sudo blkid /dev/sdb2', 2)]],
    mistake: 'sudo parted /dev/sdb resizepart 3 100%',
  },
  {
    step: 5, title: 'Get and verify the root filesystem UUID', fixtures: RAW_DISK_FIXTURES,
    why: 'Record a stable identifier for the mounted root filesystem before writing a future fstab entry.',
    goals: ['Find the filesystem and its mountpoint.', 'Print the UUID value without other fields.',
      'Check the UUID symlink points to the root device.'],
    steps: [[output('lsblk -f /dev/sda2', 'ext4')], [output(GET_UUID, ROOT_UUID)],
      [links, output('readlink /dev/disk/by-uuid/' + ROOT_UUID, '../../sda2')]],
    mistake: 'sudo blkid -s UUID -o value /dev/sdb1',
  },
  {
    step: 5, title: 'Identify the raw GPT partition', fixtures: RAW_DISK_FIXTURES,
    why: 'A new partition has appeared in the inventory. Determine whether it already contains a filesystem.',
    goals: ['Look up the spare partition’s metadata.', 'Confirm the partition ID is present and the filesystem type is absent.',
      'Compare with the mounted filesystems.'],
    steps: [[output(probe, 'PARTUUID=')], [output('sudo blkid -s PARTUUID -o value /dev/sdb1', '76710759-'),
      exit('sudo blkid -s TYPE -o value /dev/sdb1', 2)], [output('sudo blkid -o list', 'rootfs')]],
    mistake: 'sudo blkid /dev/sdz',
  },
  {
    step: 6, title: 'Prepare and verify a newly attached disk', fixtures: DISK_FIXTURES,
    why: 'Prepare the spare 20 GiB lab disk for File System Management.',
    goals: ['Identify and verify the blank target before writing.', 'Create a GPT and one partition in script mode.',
      'Confirm the new partition exists and still lacks a filesystem type.'],
    steps: [[inspect, output(readGeometry, '20 GiB')], [PARTED_RECAP],
      [output(inspect, 'sdb1'), output(probe, 'PARTUUID='), exit('sudo blkid -s TYPE -o value /dev/sdb1', 2)]],
    mistake: 'sudo parted /dev/sdz print',
  },
];

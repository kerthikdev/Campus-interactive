import test from 'node:test';
import assert from 'node:assert/strict';
import { createShell } from '../src/shell/engine.js';

const GiB = 2 ** 30 / 512;
const ROOT_UUID = '3f2c3510-53de-45f3-8c2f-316587d7d221';
const virtual = () => createShell({ fixtures: { blockDisks: {
  sda: { sectors: 50 * GiB, table: 'gpt', minor: 0, id: 'aaaaaaaa-0000-4000-8000-000000000001', partitions: {
    1: { start: 2048, end: 2048 + GiB - 1, type: 'EFI System', fs: { type: 'vfat', version: 'FAT32', label: 'BOOT', uuid: 'C1A2-B3C4' }, mount: '/boot' },
    2: { start: 2048 + GiB, end: 50 * GiB - 34, type: 'Linux filesystem',
      fs: { type: 'ext4', version: '1.0', label: 'rootfs', uuid: ROOT_UUID }, mount: '/' },
  } },
  sdb: { sectors: 20 * GiB, minor: 16, id: 'bbbbbbbb-0000-4000-8000-000000000002', partitions: {} },
} } });
const menu = (keys) => "printf '" + keys.join('\\n') + "\\n' | sudo fdisk /dev/sdb";

test('lsblk options and filesystem links describe the same initial virtual disks', () => {
  const shell = virtual();
  assert.match(shell.run('ls -l /dev/sd*').out, /^brw-rw---- .*8, +0 .*\/dev\/sda/m);
  assert.match(shell.run('lsblk').out, /└─sda2\s+8:2\s+0\s+49G\s+0\s+part\s+\//);
  assert.doesNotMatch(shell.run('lsblk -d').out, /sda1|sda2/);
  assert.match(shell.run('lsblk -p -o NAME,SIZE,TYPE,MOUNTPOINT /dev/sda').out, /\/dev\/sda2\s+49G\s+part\s+\//);
  assert.match(shell.run('lsblk -f /dev/sda2').out, /ext4.*rootfs.*3f2c3510/);
  assert.equal(shell.run(`readlink /dev/disk/by-uuid/${ROOT_UUID}`).out, '../../sda2');
});

test('fdisk previews a draft, discards with q, and writes only with w', () => {
  const shell = virtual();
  const draft = ['g', 'n', '1', '', '+10G', 'p'];
  assert.match(shell.run(menu([...draft, 'q'])).out, /\/dev\/sdb1.*10G/);
  assert.equal(shell.state.blockDisks.sdb.table, undefined);
  assert.doesNotMatch(shell.run('lsblk /dev/sdb').out, /sdb1/);
  assert.equal(shell.run(menu([...draft, 'w'])).code, 0);
  assert.match(shell.run('sudo fdisk -l /dev/sdb').out, /Disklabel type: gpt[\s\S]*\/dev\/sdb1.*10G/);
  assert.match(shell.run('lsblk /dev/sdb').out, /sdb1.*10G/);
  assert.match(shell.run('sudo blkid /dev/sdb1').out, /PARTUUID="[^"]+"/);
});

test('parted commits each command and other tools see the resulting raw partitions', () => {
  const shell = virtual();
  assert.equal(shell.run('sudo parted -s /dev/sdb mklabel gpt mkpart primary ext4 1MiB 50%').code, 0);
  assert.match(shell.run('lsblk /dev/sdb').out, /sdb1.*10G/);
  assert.match(shell.run('sudo fdisk -l /dev/sdb').out, /\/dev\/sdb1/);
  const raw = shell.run('sudo blkid /dev/sdb1');
  assert.match(raw.out, /PARTLABEL="primary".*PARTUUID=/);
  assert.doesNotMatch(raw.out, /\bTYPE=|\bUUID=/);
  assert.equal(shell.run('sudo parted -s /dev/sdb mkpart data 50% 100%').code, 0);
  assert.match(shell.run('sudo parted /dev/sdb unit GiB print').out, /2\s+10\.0GiB\s+20\.0GiB/);
  assert.equal(shell.run('sudo parted /dev/sdb align-check optimal 1').out, '1 aligned');
  assert.equal(shell.run('sudo parted -s /dev/sdb rm 2').code, 0);
  assert.equal(shell.run('sudo parted -s /dev/sdb resizepart 1 100%').code, 0);
  assert.match(shell.run('lsblk /dev/sdb').out, /sdb1.*20G/);
  assert.equal(shell.run('sudo blkid /dev/sdb2').code, 2);
  assert.equal(shell.run('sudo partprobe /dev/sdb').code, 0);
});

test('blkid returns filesystem identifiers selectively and permissions or missing nodes have errors', () => {
  const shell = virtual();
  assert.match(shell.run('fdisk -l /dev/sdb').err, /Permission denied/);
  assert.match(shell.run('sudo fdisk -l /dev/sdz').err, /cannot open \/dev\/sdz: No such device/i);
  assert.match(shell.run('sudo parted /dev/sda mklabel gpt').err, /mounted/i);
  assert.equal(shell.run('lsblk /dev/sdz').code, 32);
  assert.equal(shell.run('sudo blkid -s UUID -o value /dev/sda2').out, ROOT_UUID);
  assert.match(shell.run('sudo blkid /dev/sda2').out, /UUID="3f2c3510.*TYPE="ext4"/);
  assert.equal(shell.run('sudo blkid -o list /dev/sdz').code, 2);
  assert.match(shell.run('sudo blkid -o list').out, /device\s+fs_type\s+label\s+mount point\s+UUID/);
});

test('an invalid later parted command preserves earlier edits and rejects overlaps', () => {
  const shell = virtual();
  assert.equal(shell.run('sudo parted -s /dev/sdb mklabel gpt mkpart first 1MiB 10GiB mkpart overlapping 9GiB 12GiB').code, 1);
  assert.equal(shell.state.blockDisks.sdb.table, 'gpt');
  assert.equal(Object.keys(shell.state.blockDisks.sdb.partitions).length, 1);
  assert.match(shell.run('lsblk /dev/sdb').out, /sdb1/);
  assert.doesNotMatch(shell.run('lsblk /dev/sdb').out, /sdb2/);
});

test('fdisk accepts DOS primary entries and protects mounted filesystems from writes', () => {
  const shell = virtual();
  assert.match(shell.run(menu(['o', 'n', 'p', '', '', '+1G', 't', '82', 'w'])).out, /Linux swap/);
  assert.match(shell.run('sudo fdisk -l /dev/sdb').out, /Disklabel type: dos[\s\S]*Linux swap/);
  assert.match(shell.run('sudo blkid /dev/sdb1').out, /PARTUUID="bbbbbbbb-01"/);
  assert.equal(shell.run(menu(['d', 'w'])).code, 0);
  assert.equal(shell.run('sudo blkid /dev/sdb1').code, 2);
  const writes = menu(['g', 'w']).replace('/dev/sdb', '/dev/sda');
  assert.match(shell.run(writes).err, /mounted/);
  assert.equal(shell.run('sudo blkid -s UUID -o value /dev/sda2').out, ROOT_UUID);
});

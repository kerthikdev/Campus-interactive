import test from 'node:test';
import assert from 'node:assert/strict';
import { createShell } from '../src/shell/engine.js';
import { RAW_DISK_FIXTURES } from '../src/lessons/_disk-management.js';

const shellFor = () => createShell({ fixtures: { ...RAW_DISK_FIXTURES, filesystemLab: {},
  files: { '/mnt/data/underneath.txt': ['Underlying directory\n', 'root'] } } });
const commands = (shell, ...inputs) => inputs.map((input) => shell.run(input));

test('the virtual FHS tree shows merged /usr links, root permissions and device types', () => {
  const shell = shellFor();
  for (const path of 'bin boot dev etc home lib lib64 lost+found media mnt opt proc root run sbin srv sys tmp usr var'.split(' ')) {
    assert.ok(shell.inspect('/' + path), path);
  }
  assert.match(shell.run('ls -l /bin').out, /\/bin -> usr\/bin/);
  assert.match(shell.run('ls /bin').out, /\bls\b/);
  assert.match(shell.run('ls -ld /tmp /root').out, /drwxrwxrwt.*\/tmp[\s\S]*drwx------.*\/root/);
  assert.match(shell.run('ls -l /dev/null').out, /^c/);
  assert.match(shell.run('cat /proc/meminfo | head -3').out, /MemTotal:/);
});

test('format, mount, hide and reveal, and keep the volume when remounted', () => {
  const shell = shellFor();
  assert.equal(shell.run('sudo mount /dev/sdb1 /mnt/data').code, 32);
  assert.match(shell.run('sudo mkfs.ext4 -L data /dev/sdb1').out, /Filesystem UUID:/);
  assert.match(shell.run('lsblk -f /dev/sdb1').out, /ext4.*data/);
  assert.equal(shell.run('sudo mount /dev/sdb1 /mnt/data').code, 0);
  assert.match(shell.run('findmnt /mnt/data').out, /\/dev\/sdb1.*ext4/);
  assert.match(shell.run('df -hT /mnt/data').out, /\/dev\/sdb1.*ext4/);
  assert.equal(shell.run('cat /mnt/data/underneath.txt').code, 1);
  assert.equal(shell.run('sudo touch /mnt/data/persistent').code, 0);
  assert.equal(shell.run('sudo mkfs.ext4 /dev/sdb1').code, 1);
  assert.equal(shell.run('sudo fsck -n /dev/sdb1').code, 8);
  shell.run('sudo umount /mnt/data');
  assert.match(shell.run('cat /mnt/data/underneath.txt').out, /Underlying/);
  shell.run('sudo mount -o ro /dev/sdb1 /mnt/data');
  assert.ok(shell.inspect('/mnt/data/persistent'));
  assert.equal(shell.run('sudo touch /mnt/data/denied').code, 1);
});

test('UUID fstab entry mounts the volume and cwd makes it busy until the user leaves', () => {
  const shell = shellFor();
  shell.run('sudo mkfs.ext4 -L data /dev/sdb1');
  const uuid = shell.run('sudo blkid -s UUID -o value /dev/sdb1').out;
  assert.match(uuid, /^[a-f0-9-]{36}$/);
  const add = `echo 'UUID=${uuid} /mnt/data ext4 defaults 0 2' | sudo tee -a /etc/fstab`;
  assert.deepEqual(commands(shell, add, 'findmnt --verify', 'sudo mount -a', 'cd /mnt/data')
    .map(({code}) => code), [0,0,0,0]);
  assert.match(shell.run('sudo umount /mnt/data').err, /target is busy/);
  assert.match(shell.run('sudo lsof +f -- /mnt/data').out, /bash/);
  assert.deepEqual(commands(shell, 'cd /', 'sync', 'sudo umount /mnt/data', 'sudo fsck -n /dev/sdb1')
    .map(({code}) => code), [0,0,0,0]);
  assert.doesNotMatch(shell.run('df -h').out, /\/dev\/sdb1/);
});

test('a dirty volume reports errors under -n, corrects them under -y, and recovers data', () => {
  const shell = createShell({ fixtures: { ...RAW_DISK_FIXTURES, filesystemLab: { dirty: true } } });
  shell.run('sudo mkfs.ext4 -L data /dev/sdb1');
  assert.equal(shell.run('sudo fsck -n /dev/sdb1').code, 4);
  assert.equal(shell.run('sudo fsck -y /dev/sdb1').code, 1);
  assert.equal(shell.run('sudo e2fsck -f -n /dev/sdb1').code, 0);
  shell.run('sudo mkdir -p /mnt/data && sudo mount /dev/sdb1 /mnt/data');
  assert.match(shell.run('sudo ls /mnt/data/lost+found').out, /#12/);
});

test('df and du both reflect the allocated file sizes, including mount boundaries', () => {
  const shell = createShell({ fixtures: { ...RAW_DISK_FIXTURES, filesystemLab: { congested: true, extraInodes: 3_212_000 } } });
  assert.match(shell.run('du -ah /var/log | sort -rh | head -5').out, /44G\s+\/var\/log\/service.log/);
  assert.match(shell.run('df -h /var/log').out, /\/dev\/sda2\s+49G\s+47G/);
  assert.match(shell.run('df -i /').out, /100%/);
  assert.doesNotMatch(shell.run('df -hT -x tmpfs').out, /(^|\s)tmpfs\s/);
  shell.run('sudo mkfs -t ext4 /dev/sdb1');
  shell.run('sudo mkdir -p /mnt/data && sudo mount /dev/sdb1 /mnt/data');
  assert.match(shell.run('df -hT /mnt/data').out, /\/dev\/sdb1\s+ext4/);
  assert.doesNotMatch(shell.run('sudo du -ax /mnt').out, /lost\+found/);
});

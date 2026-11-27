import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { openLab } from '../src/shell/checks.js';

function lab(section, topic, track = 'guided') {
  const catalog = JSON.parse(readFileSync(new URL('../src/practice-data/' + section + '.json', import.meta.url)));
  return catalog.find(entry => entry.id === 'topic-' + section + '-' + topic + '-' + track);
}

test('virtual text editors open readable data and preserve pasted line breaks and literal escapes', () => {
  const shell = openLab({ fixtures: { files: { '/root/secret': ['private\n', 'root', 'rw-------'] } } });
  assert.deepEqual(shell.run('nano report.txt').editor, { tool: 'nano', target: 'report.txt' });
  assert.equal(shell.run('vim /root/secret').code, 1);
  const result = shell.run(String.raw`printf '%b\n' 'first\npath\\new' | tee report.txt`);
  assert.equal(result.code, 0);
  assert.equal(shell.inspect('report.txt').content, 'first\npath\\new\n');
  assert.equal(shell.run('vim report.txt').out, 'first\npath\\new\n');
});

test('the file commands report device type, hard-link counts and combined gzip flags', () => {
  const shell = openLab(lab('basics', 'everything-files'));
  assert.equal(shell.run('stat -c %F /dev/null').out, 'character special file');
  shell.run('ln notes.txt note-link');
  assert.equal(shell.run('stat -c %h note-link').out, '2');
  shell.run('gzip -k notes.txt');
  assert.equal(shell.run('gzip -dc notes.txt.gz').out, shell.inspect('notes.txt').content.trimEnd());
  assert.ok(shell.inspect('notes.txt.gz').compressed);
});

test('systemd edits expose the drop-in, and effective directives change only after reload', () => {
  const record = lab('services', 'edit-unit');
  const shell = openLab(record);
  for (const command of record.solution.slice(0, 2)) assert.equal(shell.run(command).code, 0);
  assert.equal(shell.run('systemctl edit myapp').code, 1);
  const result = shell.run('sudo systemctl edit myapp');
  assert.deepEqual(result.editor, { tool: 'systemctl', target: '/etc/systemd/system/myapp.service.d/override.conf' });
  for (const command of record.solution.slice(2, 4)) assert.equal(shell.run(command).code, 0);
  assert.equal(shell.run('systemctl show -p NoNewPrivileges myapp').out, 'NoNewPrivileges=no');
  assert.equal(shell.run('sudo systemctl daemon-reload').code, 0);
  assert.equal(shell.run('systemctl show -p NoNewPrivileges myapp').out, 'NoNewPrivileges=yes');
  assert.match(shell.run('systemctl list-units --type=target').out, /multi-user\.target.*active/);
  const dependency = lab('services', 'dependencies', 'independent');
  const other = openLab(dependency);
  for (const command of dependency.solution) assert.equal(other.run(command).code, 0);
  assert.match(other.run('systemctl list-dependencies myapp').out, /network-online\.target/);
});

test('APT uses the loaded pin and a dry run keeps installed versions intact', () => {
  const record = lab('packages', 'holds', 'independent');
  const shell = openLab(record);
  const before = shell.run('apt-cache policy curl').out;
  for (const command of record.solution) assert.equal(shell.run(command).code, 0);
  assert.notEqual(shell.run('apt-cache policy curl').out, before);
  const preview = openLab(lab('packages', 'patching'));
  const current = structuredClone(preview.state.packages);
  assert.match(preview.run('sudo unattended-upgrade --dry-run').out, /openssl/);
  assert.deepEqual({ ...preview.state.packages }, current);
  assert.equal(preview.run('sudo unattended-upgrade').code, 2);
});

test('language package inspection is isolated and npm reports missing local packages', () => {
  const shell = openLab(lab('packages', 'language-pkgs'));
  assert.equal(shell.run('python3 -m venv .venv').code, 0);
  assert.match(shell.inspect('.venv/pyvenv.cfg').content, /include-system-site-packages = false/);
  assert.match(shell.run('python3 -m pip show requests').out, /Version: 2\.32\.3/);
  assert.match(shell.run('npm ls --depth=0').out, /chalk@5\.3\.0/);
  assert.equal(shell.run('sudo rm node_modules/chalk/package.json').code, 0);
  const missing = shell.run('npm ls --depth=0');
  assert.equal(missing.code, 1);
  assert.match(missing.out, /UNMET DEPENDENCY chalk/);
});

test('udev lists partition metadata and can settle a queued virtual reread', () => {
  const shell = openLab(lab('disks', 'reread'));
  assert.match(shell.run('udevadm info --query=property --name=/dev/sdb1').out, /DEVTYPE=partition/);
  assert.equal(shell.run('partprobe /dev/sdb').code, 1);
  assert.equal(shell.run('sudo partprobe /dev/sdb').code, 0);
  assert.deepEqual(shell.state.udevPending, ['sdb']);
  shell.run('udevadm settle');
  assert.deepEqual(shell.state.udevPending, []);
});

test('ext and XFS grow only on the correct device or mounted filesystem', () => {
  const ext = openLab(lab('filesystems', 'resize'));
  assert.equal(ext.run('sudo xfs_growfs /dev/sdb1').code, 1);
  const initial = ext.state.blockDisks.sdb.partitions[1].fs.sizeBytes;
  assert.equal(ext.run('sudo resize2fs /dev/sdb1').code, 0);
  assert.ok(ext.state.blockDisks.sdb.partitions[1].fs.sizeBytes > initial);

  const xfs = openLab(lab('filesystems', 'resize', 'independent'));
  assert.equal(xfs.run('sudo resize2fs /dev/sdb1').code, 1);
  assert.equal(xfs.run('sudo xfs_growfs /mnt/data').code, 1);
  xfs.run('sudo mkdir -p /mnt/data');
  xfs.run('sudo mount /dev/sdb1 /mnt/data');
  assert.match(xfs.run('sudo xfs_growfs /mnt/data').out, /data blocks changed/);
});

test('tmpfs covers a directory and discards the virtual contents on unmount', () => {
  const shell = openLab(lab('filesystems', 'special-fs'));
  shell.run('sudo touch /mnt/scratch/backing');
  shell.run('sudo mount -t tmpfs -o size=16m tmpfs /mnt/scratch');
  assert.equal(shell.state.mounts['/mnt/scratch'].size, 16 * 2 ** 20);
  assert.equal(shell.inspect('/mnt/scratch/backing'), null);
  shell.run('echo session > /mnt/scratch/live');
  assert.equal(shell.inspect('/mnt/scratch/live').content, 'session\n');
  assert.equal(shell.run('sudo umount /mnt/scratch').code, 0);
  assert.equal(shell.inspect('/mnt/scratch/live'), null);
  assert.equal(shell.inspect('/mnt/scratch/backing').type, 'file');
});

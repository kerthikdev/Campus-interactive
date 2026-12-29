import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createShell } from '../src/shell/engine.js';
import { canonicalCommand } from '../src/shell/syntax.js';

test('playground history and snapshots use the legacy state format', () => {
  const original = createShell();
  original.run('echo hello > example');
  const resumed = createShell({ snapshot: original.state });
  assert.equal(resumed.run('cat example').out, 'hello');
  resumed.run('reset');
  assert.equal(resumed.inspect('example'), null);
  assert.equal(original.inspect('example').content, 'hello\n');
});

test('files, redirection, modes and permission errors use isolated state', () => {
  const shell = createShell({ fixtures: {} });
  assert.equal(shell.run('mkdir -p lab/config').code, 0);
  shell.run("echo 'red > blue | green' > lab/config/settings");
  assert.equal(shell.run('cat lab/config/settings').out, 'red > blue | green');
  assert.equal(shell.run('chmod 4750 lab/config/settings').code, 0);
  assert.equal(shell.inspect('lab/config/settings').mode, 'rwsr-x---');
  assert.equal(shell.run('./lab/config/settings').code, 126);
  assert.equal(shell.run('does-not-exist').code, 127);
  assert.equal(shell.run('ls /no-such-path').code, 2);
  assert.equal(createShell({ fixtures: {} }).inspect('lab'), null);
});

test('account tools update account files, groups and login state', () => {
  const shell = createShell({ fixtures: {} });
  assert.equal(shell.run('sudo useradd -m -s /bin/bash alice').code, 0);
  assert.equal(shell.run('sudo useradd alice').code, 9);
  assert.equal(shell.inspect('/home/alice').owner, 'alice');
  shell.run('sudo groupadd developers');
  shell.run('sudo usermod -aG developers alice');
  assert.match(shell.run('id alice').out, /\(developers\)/);
  assert.match(shell.run('getent passwd alice').out, /alice:x:\d+:\d+::\/home\/alice:\/bin\/bash/);
  shell.run('sudo passwd alice');
  shell.run('sudo passwd -l alice');
  assert.match(shell.run('sudo passwd -S alice').out, /alice L/);
  assert.equal(shell.run('sudo -u alice whoami').out, 'alice');
  shell.run('sudo userdel -r alice');
  assert.equal(shell.run('getent passwd alice').code, 2);
  assert.equal(shell.inspect('/home/alice'), null);
});

test('guided commands accept safe option reordering and require previous device operations', () => {
  const first = canonicalCommand('sudo vgcreate vg_data /dev/sdb');
  const next = canonicalCommand('sudo lvcreate -L 2G -n lv_data vg_data');
  const shell = createShell({ fixtures: {}, guided: [
    { key: first, device: 'vg_data', output: 'Volume group "vg_data" successfully created' },
    { key: next, device: 'vg_data', requires: first, output: 'Logical volume "lv_data" created' },
  ] });
  assert.equal(shell.run('sudo lvcreate -n lv_data -L 2G vg_data').code, 1);
  shell.run('sudo vgcreate vg_data /dev/sdb');
  assert.equal(shell.run('sudo lvcreate -n lv_data -L 2G vg_data').code, 0);
  assert.equal(shell.state.guided.vg_data.length, 2);
});

test('package and service changes are scoped to the active lab', () => {
  const fixtures = { services: { 'nginx.service': { active: false, enabled: false, log: [] } } };
  const shell = createShell({ fixtures });
  assert.equal(shell.run('apt install nginx').code, 100);
  assert.equal(shell.run('sudo apt update').code, 0);
  assert.equal(shell.run('sudo apt install nginx').code, 0);
  assert.match(shell.run('dpkg -l nginx').out, /ii\s+nginx/);
  assert.equal(shell.run('systemctl is-active nginx').code, 3);
  shell.run('sudo systemctl enable --now nginx');
  assert.equal(shell.run('systemctl is-active nginx').out, 'active');
  assert.match(shell.run('journalctl -u nginx').out, /Enabled nginx.service/);
  const fresh = createShell({ fixtures });
  assert.equal(fresh.run('dpkg -l nginx').code, 1);
  assert.equal(fresh.run('systemctl is-enabled nginx').code, 1);
});

test('archives, synchronization and crontab update local state', () => {
  const shell = createShell({ fixtures: {} });
  for (const command of ['mkdir archive restore mirror', 'echo sample > archive/file.txt', 'tar -czf app.tar.gz archive', 'tar -xzf app.tar.gz -C restore',
    'rsync -a archive/ mirror/', 'gzip mirror/file.txt', 'gunzip mirror/file.txt.gz', "echo '0 23 * * * /opt/scripts/backup.sh' | crontab -"]) {
    assert.equal(shell.run(command).code, 0, command);
  }
  assert.equal(shell.inspect('restore/archive/file.txt').content, 'sample\n');
  assert.equal(shell.inspect('mirror/file.txt').content, 'sample\n');
  assert.equal(shell.inspect('mirror/file.txt.gz'), null);
  assert.match(shell.run('crontab -l').out, /^0 23 /);
});

test('virtual network uses fixtures and does not request unknown hosts', () => {
  const shell = createShell({ fixtures: { endpoints: { 'app.test': { address: '192.0.2.12', body: 'Ready' } } } });
  assert.equal(shell.run('curl https://app.test/health').out, 'Ready');
  assert.match(shell.run('ping -c 2 app.test').out, /2 packets transmitted, 2 received/);
  assert.equal(shell.run('curl https://missing.test/').code, 6);
  assert.equal(shell.run('ping -c 1 missing.test').code, 2);
});

test('bad syntax and reserved paths leave the practice shell usable', () => {
  const shell = createShell({ fixtures: {} });
  assert.equal(shell.run("echo hello > '__proto__'").code, 2);
  assert.equal(shell.run("echo 'unterminated").code, 2);
  assert.equal(shell.run('touch notes.txt').code, 0);
  assert.equal(shell.run('chmod broken notes.txt').code, 1);
  assert.equal(shell.inspect('notes.txt').mode, 'rw-r--r--');
});

test('recursive permissions and supplementary groups affect real sandbox state', () => {
  const shell = createShell({ fixtures: {} });
  assert.equal(shell.run('sudo useradd --create-home --shell /bin/bash alice').code, 0);
  assert.equal(shell.inspect('/home/alice').owner, 'alice');
  assert.equal(shell.run('mkdir -p workspace/private').code, 0);
  assert.equal(shell.run('touch workspace/private/report').code, 0);
  assert.equal(shell.run('chmod -R 750 workspace').code, 0);
  assert.equal(shell.inspect('workspace/private/report').mode, 'rwxr-x---');
  assert.equal(shell.run('sudo -u alice cat workspace/private/report').code, 1);
  assert.equal(shell.run('chmod 644 workspace/private/report').code, 0);
  assert.equal(shell.run('sudo -u alice cat workspace/private/report').code, 1);
  assert.equal(shell.run('umask -S').out, 'u=rwx,g=rx,o=rx');
  assert.equal(shell.run('chmod --unsupported 644 workspace/private/report').code, 1);
});

test('safe shell inspection reports actual process and file state', () => {
  const shell = createShell({ fixtures: {} });
  assert.equal(shell.run('command -v python3').out, '/usr/bin/python3');
  assert.equal(shell.run('touch report.txt').code, 0);
  assert.match(shell.run('du -ah .').out, /\.\/report\.txt/);
  assert.equal(shell.run('sleep 300 &').code, 0);
  assert.match(shell.run('pgrep -a sleep').out, /\d+ sleep 300/);
  assert.equal(shell.run('kill %1').code, 0);
  assert.equal(shell.run('pgrep sleep').code, 1);
});

test('lab reads stop at their configured cutoff and preserve file operands', () => {
  const fixtures = { files: { '/home/alex/cities': 'Paris\nBoston\nLima\n', '/home/alex/records': 'alice:1000\nbob:1001\n' } };
  const shell = createShell({ fixtures });
  assert.equal(shell.run('head -n 2 cities').out, 'Paris\nBoston');
  assert.equal(shell.run('tail -f cities').code, 1);
  assert.equal(shell.run('cut -d: -f1 records').out, 'alice\nbob');
  assert.equal(shell.run('cut -d : -f 2 records').out, '1000\n1001');
});

test('hard links share an inode and their link count follows the sandbox filesystem', () => {
  const shell = createShell({ fixtures: {} });
  shell.run('touch original.txt other.txt');
  shell.run('ln original.txt hardlink.txt');
  shell.run('ln -s original.txt symlink.txt');
  const out = shell.run("stat -c '%i %h' original.txt hardlink.txt symlink.txt other.txt").out.split('\n');
  assert.equal(out[0], out[1]);
  assert.match(out[0], /^\d+ 2$/);
  assert.equal(new Set([out[0], out[2], out[3]]).size, 3);
  shell.run('rm original.txt');
  assert.match(shell.run("stat -c '%h' hardlink.txt").out, /^1$/);
  assert.equal(shell.run('cat symlink.txt').code, 1);
});

test('process inspection selects and sorts fixture PIDs, and signal semantics preserve stopped jobs', () => {
  const shell = createShell({ fixtures: { processes: {
    1: { name: 'systemd', user: 'root', nice: 0 },
    3000: { name: 'bash', user: 'alex', nice: 0, ppid: 1 },
    3100: { name: 'sleep 300', user: 'alex', nice: 0, ppid: 3000, cpu: 12 },
    3200: { name: 'sleep 900', user: 'alex', nice: 0, ppid: 3000, cpu: 40, ignoreTerm: true },
  } } });
  const listing = shell.run('ps aux --sort=-%cpu').out.split('\n');
  assert.match(listing[0], /USER\s+PID\s+%CPU\s+%MEM/);
  assert.match(listing[1], /3200.*40\.0/);
  assert.match(shell.run('ps -ef --forest').out, /\\_ sleep 900/);
  assert.match(shell.run('top -b -n 1').out, /load average:[\s\S]+%Cpu\(s\):/);
  assert.equal(shell.run('pkill -STOP -x sleep').code, 0);
  assert.match(shell.run('ps -p 3100 -o stat=').out.trim(), /^T$/);
  assert.equal(shell.run('killall -TERM sleep').code, 0);
  assert.equal(shell.run('ps -p 3100').code, 1);
  assert.equal(shell.run('ps -p 3200').code, 0);
  assert.equal(shell.run('kill -9 3200').code, 0);
  assert.equal(shell.run('pgrep -x sleep').code, 1);
});

test('job controls foreground, suspend and resume a nohup job without losing its PID', () => {
  const shell = createShell({ fixtures: {} });
  assert.match(shell.run('nohup sleep 300 &').out, /\[1\] 2818|\[1\] 3001/);
  assert.ok(shell.inspect('nohup.out'));
  assert.match(shell.run('jobs -l').out, /Running\s+sleep 300/);
  assert.equal(shell.run('fg %1').out, 'sleep 300');
  assert.match(shell.run('^Z').out, /Stopped\s+sleep 300/);
  assert.match(shell.run('jobs').out, /Stopped\s+sleep 300/);
  assert.equal(shell.run('bg %1').code, 0);
  assert.match(shell.run('jobs').out, /Running\s+sleep 300/);
  assert.equal(shell.run('kill %1').code, 0);
  assert.equal(shell.run('jobs').out, '');
});

test('virtual tar lists recursive snapshot members and restores the captured content',()=>{
 const shell=createShell({fixtures:{files:{
  '/home/alex/source/report.txt':'report\n',
  '/home/alex/source/nested/notes.txt':'notes\n',
  '/home/alex/restored':[null,'alex','rwxr-xr-x'],
 }}});
 assert.equal(shell.run('tar -cf source.tar source/').code,0);
 const names=shell.run('tar -tf source.tar').out.split('\n');
 assert.ok(names.includes('source/'));
 assert.ok(names.includes('source/report.txt'));
 assert.ok(names.includes('source/nested/'));
 assert.ok(names.includes('source/nested/notes.txt'));
 shell.run('echo changed > source/report.txt');
 assert.equal(shell.run('tar -xf source.tar -C restored').code,0);
 assert.equal(shell.inspect('restored/source/report.txt').content,'report\n');
 assert.equal(shell.inspect('restored/source/nested/notes.txt').content,'notes\n');
});
test('rsync itemized dry-run preserves destination, matches apply, and repeat is unchanged',()=>{
 const shell=createShell({fixtures:{files:{
  '/home/alex/source/a.txt':'alpha\n',
  '/home/alex/source/nested/b.txt':'beta\n',
  '/home/alex/mirror/nested/keep.txt':'keep\n',
 }}});
 const preview=shell.run('rsync -ani source/ mirror/');
 assert.equal(preview.code,0);
 assert.match(preview.out,/>f\+{9} a\.txt/);
 assert.match(preview.out,/>f\+{9} nested\/b\.txt/);
 assert.equal(shell.inspect('mirror/a.txt'),null);
 assert.equal(shell.inspect('mirror/nested/b.txt'),null);
 assert.equal(shell.run('rsync -ai source/ mirror/').out,preview.out);
 assert.equal(shell.inspect('mirror/a.txt').content,'alpha\n');
 assert.equal(shell.inspect('mirror/nested/b.txt').content,'beta\n');
 assert.equal(shell.inspect('mirror/nested/keep.txt').content,'keep\n');
 assert.equal(shell.run('rsync -ani source/ mirror/').out,'');
});
test('opt-in virtual endpoint paths return resource content and MIME, while legacy hosts stay host-wide',()=>{
 const shell=createShell({fixtures:{
  endpoints:{
   'campus.test':{address:'192.0.2.20',paths:{
    '/bulletin.pdf':{body:'PDF fixture',contentType:'application/pdf'},
    '/':{body:'Home'},
   }},
   'legacy.test':{address:'192.0.2.21',body:'legacy'},
   'default-mime.test':{address:'192.0.2.22',contentType:'application/json',paths:{'/health':{body:'{}'}}},
  },
 }});
 assert.equal(shell.run('curl -I http://campus.test/bulletin.pdf').out,
  'HTTP/1.1 200 OK\nContent-Type: application/pdf');
 assert.equal(shell.run('curl http://campus.test/bulletin.pdf').out,'PDF fixture');
 assert.equal(shell.run('curl -I http://campus.test/').out,'HTTP/1.1 200 OK\nContent-Type: text/plain');
 assert.equal(shell.run('curl -I http://campus.test/missing').out,'HTTP/1.1 404 Not Found');
 assert.equal(shell.run('curl -f http://campus.test/missing').code,22);
 assert.equal(shell.run('curl -I http://legacy.test/anything').out,'HTTP/1.1 200 OK\nContent-Type: text/plain');
 assert.equal(shell.run('curl http://legacy.test/anything').out,'legacy');
 assert.equal(shell.run('curl -I http://default-mime.test/health').out,
  'HTTP/1.1 200 OK\nContent-Type: application/json');
});

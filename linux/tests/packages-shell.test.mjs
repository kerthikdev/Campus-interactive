import test from 'node:test';
import assert from 'node:assert/strict';
import { createShell } from '../src/shell/engine.js';

const ubuntu = (fixtures = {}) => createShell({ fixtures: { packageManager: {}, ...fixtures } });

test('apt update refreshes the index without upgrading installed packages', () => {
  const shell = ubuntu({ packages: { curl: '8.5.0-2ubuntu10' } });
  assert.match(shell.run('apt update').err, /\/var\/lib\/apt\/lists\/lock.*13: Permission denied/);
  assert.equal(shell.run('sudo apt install nginx').code, 100);
  assert.match(shell.run('sudo apt update').out, /1 package can be upgraded/);
  assert.equal(shell.state.packages.curl, '8.5.0-2ubuntu10');
  assert.match(shell.run('apt list --upgradable').out, /curl.*8\.5\.0-2ubuntu10\.6/);
  assert.equal(shell.run('sudo apt-get upgrade -y').code, 0);
  assert.equal(shell.state.packages.curl, '8.5.0-2ubuntu10.6');
});

test('apt installs dependencies and updates paths, ownership, versions and service state', () => {
  const shell = ubuntu();
  shell.run('sudo apt update');
  assert.match(shell.run('apt show nginx').out, /Depends: nginx-common \(= 1\.24\.0-2ubuntu7\)/);
  assert.equal(shell.run('which nginx').code, 1);
  assert.equal(shell.run('systemctl status nginx').code, 4);
  assert.equal(shell.run('sudo apt install nginx=0.0').code, 100);
  assert.equal(shell.state.packages.nginx, undefined);
  assert.match(shell.run('sudo apt install nginx=1.24.0-2ubuntu7').out, /Do you want to continue\? \[Y\/n\]/);
  assert.equal(shell.state.packages['nginx-common'], '1.24.0-2ubuntu7');
  assert.equal(shell.run('which nginx').out, '/usr/sbin/nginx');
  assert.equal(shell.run('nginx -v').err, 'nginx version: nginx/1.24.0 (Ubuntu)');
  assert.match(shell.run('dpkg -L nginx').out, /\/usr\/sbin\/nginx/);
  assert.equal(shell.run('dpkg -S /usr/sbin/nginx').out, 'nginx: /usr/sbin/nginx');
  assert.equal(shell.run('systemctl is-active nginx').out, 'active');
});

test('remove preserves conffiles, purge clears them, and autoremove keeps user data', () => {
  const shell = ubuntu({ packages: { nginx: '1.24.0-2ubuntu7', 'nginx-common': '1.24.0-2ubuntu7' },
    packageManager: { index: true, automatic: ['nginx-common'] },
    files: { '/var/www/html/student.html': 'My page' },
  });
  assert.equal(shell.run('sudo apt remove nginx').code, 0);
  assert.equal(shell.run('which nginx').code, 1);
  assert.equal(shell.run('dpkg -l nginx').code, 1);
  assert.equal(shell.run('dpkg -S /etc/nginx/nginx.conf').out, 'nginx-common: /etc/nginx/nginx.conf');
  assert.match(shell.run('ls /etc/nginx').out, /nginx.conf/);
  assert.equal(shell.run('sudo apt purge nginx').code, 0);
  assert.match(shell.run('ls /etc/nginx').out, /nginx.conf/);
  assert.equal(shell.run('sudo apt autoremove').code, 0);
  assert.match(shell.run('dpkg -l nginx-common').out, /rc\s+nginx-common/);
  assert.equal(shell.run('sudo apt purge nginx-common').code, 0);
  assert.equal(shell.run('ls /etc/nginx').code, 2);
  assert.equal(shell.run('dpkg -l nginx').code, 1);
  assert.equal(shell.state.packages['nginx-common'], undefined);
  assert.equal(shell.run('cat /var/www/html/student.html').out, 'My page');
  assert.equal(shell.run('systemctl status nginx').code, 4);
});

test('apt upgrade honors holds and keeps a conflicting update for full-upgrade', () => {
  const shell = ubuntu({ packageManager: { index: true }, packages: {
    curl: '8.5.0-2ubuntu10', 'lab-agent': '1.0-1', 'lab-agent-compat': '1.0-1',
  } });
  shell.run('sudo apt-mark hold curl');
  assert.match(shell.run('sudo apt upgrade').out, /lab-agent/);
  assert.equal(shell.state.packages['lab-agent-compat'], '1.0-1');
  assert.equal(shell.state.packages.curl, '8.5.0-2ubuntu10');
  assert.equal(shell.run('sudo apt full-upgrade -y').code, 0);
  assert.equal(shell.state.packages['lab-agent'], '2.0-1');
  assert.equal(shell.state.packages['lab-agent-compat'], undefined);
  shell.run('sudo apt-mark unhold curl');
  shell.run('sudo apt upgrade');
  assert.equal(shell.state.packages.curl, '8.5.0-2ubuntu10.6');
});

test('dpkg can leave an unpacked package and apt --fix-broken resolves its dependency', () => {
  const shell = ubuntu({ packageManager: { index: true, archives: { '/tmp/nginx.deb': 'nginx' } } });
  assert.match(shell.run('sudo dpkg -i /tmp/nginx.deb').err, /dependency problems/);
  assert.match(shell.run('dpkg -l nginx').out, /iU\s+nginx/);
  assert.equal(shell.run('sudo apt -f install').code, 0);
  assert.match(shell.run('dpkg -l nginx').out, /ii\s+nginx/);
  assert.equal(shell.run('systemctl is-active nginx').out, 'active');
});

test('dnf resolves dependencies while rpm queries ownership and checks local dependencies', () => {
  const shell = createShell({ fixtures: { packageManager: { family: 'rpm', archives: { '/tmp/nginx.rpm': 'nginx' } },
    packages: { curl: '7.76.1-29.el9' } } });
  assert.equal(shell.run('sudo dnf check-update').code, 100);
  assert.match(shell.run('sudo rpm -ivh /tmp/nginx.rpm').err, /Failed dependencies/);
  assert.equal(shell.run('rpm -qi nginx').code, 1);
  assert.equal(shell.run('sudo dnf install -y nginx').code, 0);
  assert.match(shell.run('rpm -qf /usr/sbin/nginx').out, /^nginx-/);
  assert.match(shell.run('rpm -ql nginx').out, /\/usr\/sbin\/nginx/);
  assert.match(shell.run('rpm -qi nginx').out, /Version\s+: 1\.24\.0/);
  assert.match(shell.run('dnf history').out, /install -y nginx/);
  assert.equal(shell.run('systemctl is-active nginx').code, 3);
  assert.equal(shell.run('sudo dnf remove nginx').code, 0);
  assert.equal(shell.run('which nginx').code, 1);
});

test('a preview preserves the package database and autoclean drops only obsolete archives', () => {
  const shell = ubuntu({ packageManager: { index: true, cached: { nginx: '1.24.0-2ubuntu7', htop: '3.2.2-1' } } });
  assert.match(shell.run('apt -s install nginx').out, /Inst nginx-common/);
  assert.equal(shell.run('which nginx').code, 1);
  assert.equal(shell.run('sudo apt autoclean').code, 0);
  assert.equal(shell.run('ls /var/cache/apt/archives').out, 'nginx_1.24.0-2ubuntu7_amd64.deb');
  const install = shell.run('sudo apt install -y nginx');
  assert.equal(install.code, 0);
  assert.doesNotMatch(install.out, /Do you want to continue/);
  assert.equal(shell.run('sudo apt clean').code, 0);
  assert.equal(shell.run('ls /var/cache/apt/archives').out, '');
  assert.equal(shell.run('which nginx').out, '/usr/sbin/nginx');
});

test('APT upgrade and removal previews preserve installed state',()=>{
 const shell=ubuntu({packageManager:{index:true},packages:{curl:'8.5.0-2ubuntu10',nginx:'1.24.0-2ubuntu7','nginx-common':'1.24.0-2ubuntu7'}});
 assert.match(shell.run('apt-get -s upgrade').out,/Inst curl/);
 assert.equal(shell.state.packages.curl,'8.5.0-2ubuntu10');
 assert.match(shell.run('apt-get -s remove nginx').out,/Remv nginx/);
 assert.equal(shell.state.packages.nginx,'1.24.0-2ubuntu7');
 assert.notEqual(shell.run('sudo apt remove -y bash').code,0);
 assert.ok(shell.state.packages.bash);
});

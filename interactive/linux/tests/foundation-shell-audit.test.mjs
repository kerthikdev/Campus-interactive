import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createShell } from '../src/shell/engine.js';

const fresh = () => createShell({ fixtures: {} });

test('command lists gate each branch and carry the previous command status', () => {
  const shell = fresh();
  assert.equal(shell.run('true; echo $?').out, '0');
  assert.equal(shell.run('false; echo $?').out, '1');
  assert.equal(shell.run('true || echo unexpected').out, '');
  assert.equal(shell.run('false && echo unexpected || echo recovered').out, 'recovered');
  assert.equal(shell.run('echo "a;b|c"').out, 'a;b|c');
});

test('stdin and stderr redirections preserve independent streams and pipeline placement', () => {
  const shell = fresh();
  assert.match(shell.run('cat < notes.txt | head -1').out, /buy milk/);
  const missing = shell.run('ls absent 2> errors.txt');
  assert.equal(missing.code, 2);
  assert.equal(missing.err, undefined);
  assert.match(shell.inspect('errors.txt').content, /cannot access 'absent'/);
  shell.run('ls absent > combined.txt 2>&1');
  assert.match(shell.inspect('combined.txt').content, /cannot access 'absent'/);
  assert.match(shell.run('ls absent 2>&1 > empty.txt').out, /cannot access 'absent'/);
  assert.equal(shell.inspect('empty.txt').content, '');
  assert.equal(shell.run('echo ok > redirected.txt | wc -l').out, '0');
});

test('simple substitution keeps quoted values and expansion stays virtual', () => {
  const shell = fresh();
  assert.equal(shell.run('echo "$(pwd)"').out, '/home/alex');
  assert.equal(shell.run("echo '$(pwd)'").out, '$(pwd)');
  assert.equal(shell.run('echo "connected as $(whoami) on $(hostname)"').out, 'connected as alex on web01');
  assert.equal(shell.run('echo "$(touch unsafe)"').code, 2);
  assert.equal(shell.inspect('unsafe'), null);
});

test('recursive listings and globs retain quoting and ignore hidden names by default', () => {
  const shell = fresh();
  shell.run('mkdir -p tests/nested');
  shell.run('touch tests/a.log tests/b.log tests/long.log tests/.private.log tests/nested/work.txt');
  assert.equal(shell.run('ls tests/?.log').out, 'tests/a.log\ntests/b.log');
  assert.equal(shell.run('ls tests/[ab].log').out, 'tests/a.log\ntests/b.log');
  assert.equal(shell.run("ls 'tests/?.log'").code, 2);
  assert.equal(shell.run('ls tests/*.log').out.includes('.private'), false);
  assert.match(shell.run('ls -R tests').out, /tests\/nested:\nwork\.txt/);
});

test('core inspection tools distinguish supported options and expose a runnable help index', () => {
  const shell = fresh();
  assert.equal(shell.run('uname --release').code, 1);
  assert.equal(shell.run('nproc --count').code, 1);
  assert.equal(shell.run('uname -o').out, 'GNU/Linux');
  assert.match(shell.run('uname -smr').out, /^Linux .* x86_64$/);
  assert.match(shell.run('ls --help').out, /--all/);
  assert.match(shell.run('man ls').out, /SYNOPSIS/);
  assert.match(shell.run('whatis ls').out, /list directory contents/);
  assert.match(shell.run('apropos directory').out, /\bls\b/);
  assert.equal(shell.run("alias ll='ls -l'").code, 0);
  assert.match(shell.run('type ll').out, /aliased to/);
  assert.match(shell.run('ll notes.txt').out, /-rw-r--r--/);
  assert.match(shell.run('less notes.txt').out, /buy milk/);
  assert.match(shell.run('strace -e trace=openat,getdents64,write ls /etc').err, /openat\(/);
});

test('interactive file options preserve data unless the operator confirms the action', () => {
  const shell = fresh();
  shell.run("echo 'before' > scratch.txt");
  assert.match(shell.run('rm -i scratch.txt').err, /remove regular file/);
  assert.equal(shell.inspect('scratch.txt').content, 'before\n');
  shell.run("printf 'n\\n' | rm -i scratch.txt");
  assert.ok(shell.inspect('scratch.txt'));
  shell.run("echo yes | rm -i scratch.txt");
  assert.equal(shell.inspect('scratch.txt'), null);
  shell.run('touch notes-copy.txt');
  shell.run('cp -i notes.txt notes-copy.txt');
  assert.equal(shell.inspect('notes-copy.txt').content, '');
  shell.run('echo yes | cp -i notes.txt notes-copy.txt');
  assert.match(shell.inspect('notes-copy.txt').content, /buy milk/);
  assert.equal(shell.run('touch keep.txt; rm -fi keep.txt; ls keep.txt').code, 0);
  shell.run('rm -if keep.txt');
  assert.equal(shell.inspect('keep.txt'), null);
});

test('new sessions pick up supplementary groups while the current shell retains its credentials', () => {
  const shell = fresh();
  shell.run('sudo groupadd -g 2201 team');
  shell.run('sudo usermod -aG team alex');
  assert.doesNotMatch(shell.run('id').out, /team/);
  assert.match(shell.run('id alex').out, /team/);
  assert.match(shell.run('sudo -u alex id').out, /team/);
  assert.equal(shell.run('newgrp team').code, 0);
  shell.run('touch inherited.txt');
  assert.equal(shell.inspect('inherited.txt').group, 'team');
  assert.equal(shell.run('exit').code, 0);
  assert.doesNotMatch(shell.run('id').out, /team/);
});

test('custom home settings, login inspection and virtual policy validation are runnable', () => {
  const shell = fresh();
  assert.equal(shell.run('sudo useradd -m -s /usr/sbin/nologin -d /home/build build').code, 0);
  assert.equal(shell.inspect('/home/build/.profile').owner, 'build');
  assert.match(shell.run('sudo su - build').err, /not available/);
  assert.match(shell.run('sudo visudo -c').out, /parsed OK/);
  assert.match(shell.run('who').out, /alex.*pts\/0/);
  assert.match(shell.run('last').out, /still logged in/);
});

test('named ACLs grant bounded access and the mask limits the effective rights', () => {
  const shell = fresh();
  shell.run('sudo useradd -m reader');
  shell.run('echo data > report.txt; chmod 600 report.txt');
  assert.equal(shell.run('sudo -u reader cat report.txt').code, 1);
  assert.equal(shell.run('setfacl -m u:reader:r-- report.txt').code, 0);
  assert.match(shell.run('getfacl report.txt').out, /user:reader:r--/);
  assert.equal(shell.run('sudo -u reader cat report.txt').out, 'data');
  assert.equal(shell.run('setfacl -m m::--- report.txt').code, 0);
  assert.equal(shell.run('sudo -u reader cat report.txt').code, 1);
});

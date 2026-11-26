import test from 'node:test';
import assert from 'node:assert/strict';
import { createShell } from '../src/shell/engine.js';

test('hostname changes and HTTP responses come from virtual files', () => {
  const shell = createShell({ fixtures: {
    systemd: { checkNginxConfig: true },
    endpoints: { localhost: { address: '127.0.0.1', unit: 'nginx.service', document: '/var/www/html/index.html' } },
    files: { '/etc/nginx/nginx.conf': ['events {}\nhttp {', 'root'], '/var/www/html/index.html': ['hello from disk\n', 'root'] },
  } });
  assert.equal(shell.run('hostnamectl set-hostname web02').code, 1);
  assert.equal(shell.run('sudo hostnamectl set-hostname web02').code, 0);
  assert.equal(shell.run('hostname').out, 'web02');
  assert.equal(shell.run('nginx -t').code, 1);
  assert.equal(shell.run('sudo systemctl restart nginx').code, 1);
  shell.run("printf '%s\\n' 'events {}' 'http {}' | sudo tee /etc/nginx/nginx.conf");
  assert.equal(shell.run('nginx -t').code, 0);
  assert.equal(shell.run('sudo systemctl restart nginx').code, 0);
  assert.equal(shell.run('curl http://localhost').out, 'hello from disk');
  shell.run('sudo rm /var/www/html/index.html');
  assert.match(shell.run('curl -I http://localhost').out, /404/);
});

test('limited sudo policy allows only the configured virtual action', () => {
  const shell = createShell({ fixtures: {
    restrictSudo: true,
    accounts: { op: { uid: 1001, group: 'op', home: '/home/op', shell: '/bin/bash', password: true } },
    files: { '/etc/sudoers.d/ops': ['op ALL=(root) /usr/bin/systemctl restart nginx\n', 'root', 'r--r-----'] },
  } });
  assert.equal(shell.run("sudo -u op bash -c 'sudo systemctl restart nginx'").code, 0);
  assert.match(shell.run("sudo -u op bash -c 'sudo systemctl stop nginx'").err, /not allowed/);
  assert.equal(shell.state.units['nginx.service'].active, true);
});

test('find -exec performs the requested action, and selectors use actual file state', () => {
  const shell = createShell({ fixtures: { files: { '/home/alex/app/a.log': 'selected\n', '/home/alex/app/empty.log': '', '/home/alex/app/no.txt': 'ordinary\n' } } });
  assert.equal(shell.run("find app -type f -name '*.log' -exec printf 'log:%s\\n' {} \\;").out, 'log:app/a.log\nlog:app/empty.log');
  assert.equal(shell.run("find app -type f -empty").out, 'app/empty.log');
  assert.equal(shell.run("find app -type f -size +0c").out, 'app/a.log\napp/no.txt');
  assert.equal(shell.run("find app -type f -name '*.log' -exec chmod 600 {} +").code, 0);
  assert.equal(shell.inspect('app/a.log').mode, 'rw-------');
  assert.equal(shell.inspect('app/no.txt').mode, 'rw-r--r--');
  assert.equal(shell.run("find app -exec blank {} \\;").code, 1);
});

test('copy and move can protect an existing destination with short or long options', () => {
  const shell = createShell({ fixtures: { files: {
    '/home/alex/source': 'replace candidate\n', '/home/alex/report': 'approved\n',
  } } });
  assert.equal(shell.run('cp --no-clobber source report').code, 0);
  assert.equal(shell.inspect('report').content, 'approved\n');
  shell.run('mv --interactive source report');
  assert.equal(shell.inspect('report').content, 'approved\n');
  assert.ok(shell.inspect('source'));
  shell.run('echo yes | mv -i source report');
  assert.equal(shell.inspect('report').content, 'replace candidate\n');
  assert.equal(shell.inspect('source'), null);
});

test('file commands follow intermediate directory symlinks and reject cycles', () => {
  const shell = createShell({ fixtures: {
    files: { '/home/alex/releases/v2/health.txt': 'ready\n' },
    links: { '/home/alex/current': 'releases/v2', '/home/alex/loop': 'loop' },
  } });
  assert.equal(shell.run('cat current/health.txt').out, 'ready');
  assert.equal(shell.run('readlink current').out, 'releases/v2');
  assert.equal(shell.run('cat loop/health.txt').code, 1);
});

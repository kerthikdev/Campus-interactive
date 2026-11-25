import test from 'node:test';
import assert from 'node:assert/strict';
import { createShell } from '../src/shell/engine.js';

test('service status and reload keep the PID, restart replaces it', () => {
  const shell = createShell({ fixtures: {} });
  const pid = () => shell.run('systemctl show -p MainPID --value nginx').out;
  assert.match(shell.run('systemctl status nginx').out, /Main PID: 640 \(nginx\)/);
  assert.equal(pid(), '640');
  assert.equal(shell.run('systemctl stop nginx').code, 1);
  assert.equal(shell.run('sudo systemctl reload nginx').code, 0);
  assert.equal(pid(), '640');
  assert.equal(shell.run('sudo systemctl restart nginx').code, 0);
  assert.notEqual(pid(), '640');
  shell.run('sudo systemctl stop nginx');
  assert.equal(shell.run('systemctl is-active nginx').code, 3);
  assert.equal(shell.run('sudo systemctl reload nginx').code, 1);
  assert.equal(shell.run('sudo systemctl try-restart nginx').code, 0);
  assert.equal(pid(), '0');
});

test('enablement writes the wants link independently of runtime, and masks prevent starts', () => {
  const shell = createShell({ fixtures: { systemd: {}, services: { 'nginx.service': { active: false, enabled: false } } } });
  assert.equal(shell.run('sudo systemctl enable nginx').code, 0);
  assert.equal(shell.run('readlink /etc/systemd/system/multi-user.target.wants/nginx.service').out, '/lib/systemd/system/nginx.service');
  assert.match(shell.run('cat /etc/systemd/system/multi-user.target.wants/nginx.service').out, /ExecStart=.*nginx/);
  assert.equal(shell.run('systemctl is-active nginx').code, 3);
  shell.run('sudo systemctl enable --now nginx');
  shell.run('sudo systemctl disable nginx');
  assert.equal(shell.run('systemctl is-active nginx').out, 'active');
  assert.equal(shell.run('systemctl is-enabled nginx').code, 1);
  shell.run('sudo systemctl mask --now nginx');
  assert.equal(shell.run('systemctl is-enabled nginx').out, 'masked');
  assert.match(shell.run('sudo systemctl start nginx').err, /masked/);
  shell.run('sudo systemctl unmask nginx');
  assert.equal(shell.run('sudo systemctl start nginx').code, 0);
});

test('journal filters by unit, time, boot, severity and line count', () => {
  const entries = [
    { unit: 'nginx.service', time: '2026-11-22T09:40:00Z', boot: -1, priority: 3, message: 'previous boot' },
    { unit: 'nginx.service', time: '2026-11-25T09:24:00Z', priority: 3, message: 'too old' },
    { unit: 'nginx.service', time: '2026-11-25T09:35:00Z', priority: 6, message: 'info' },
    { unit: 'ssh.service', time: '2026-11-25T09:38:00Z', priority: 3, message: 'other unit' },
    { unit: 'nginx.service', time: '2026-11-25T09:39:00Z', priority: 3, message: 'recent error' },
  ];
  const shell = createShell({ fixtures: { systemd: { entries, restrictJournal: true } } });
  assert.match(shell.run('journalctl -u nginx').err, /systemd-journal/);
  const result = shell.run('sudo journalctl -xeu nginx -n 1 --since "10 min ago" -p err -b --no-pager -o short-iso');
  assert.equal(result.code, 0);
  assert.match(result.out, /^2026-11-25T09:39:00\+00:00 web01 systemd\[1\]: recent error$/);
  assert.match(shell.run('sudo journalctl -b -1 -u nginx').out, /previous boot/);
});

test('unit files need daemon-reload and admin versions take precedence', () => {
  const shell = createShell({ fixtures: { systemd: {}, files: { '/lib/systemd/system/demo.service': ['[Service]\nExecStart=/bin/true\n', 'root'] } } });
  assert.equal(shell.run('sudo systemctl daemon-reload').code, 0);
  assert.equal(shell.run("cat > demo.service <<'UNIT'\n[Unit]\nDescription=Local demo\n[Service]\nExecStart=/bin/true\n[Install]\nWantedBy=multi-user.target\nUNIT").code, 0);
  assert.equal(shell.run('sudo cp demo.service /etc/systemd/system/demo.service').code, 0);
  assert.equal(shell.run('systemd-analyze verify /etc/systemd/system/demo.service').code, 0);
  assert.doesNotMatch(shell.run('systemctl status demo').out, /Local demo/);
  assert.equal(shell.run('sudo systemctl daemon-reload').code, 0);
  shell.run('sudo mkdir -p /etc/systemd/system/demo.service.d');
  shell.run("cat > override.conf <<'END'\n[Service]\nRestart=always\nEND");
  shell.run('sudo cp override.conf /etc/systemd/system/demo.service.d/override.conf');
  assert.match(shell.run('systemctl cat demo').out, /# \/etc\/systemd\/system\/demo.service.d\/override.conf[\s\S]*Restart=always/);
  assert.match(shell.run('systemctl cat demo').out, /^# \/etc\/systemd\/system\/demo.service/);
  assert.equal(shell.run('sudo systemctl enable --now demo').code, 0);
  assert.match(shell.run('systemctl status demo').out, /Local demo[\s\S]*active \(running\)/);
  assert.equal(shell.run('sudo systemctl reload-or-restart demo').code, 0);
});

test('outage repair checks short-circuit on failure and print both successful state checks', () => {
  const shell = createShell({ fixtures: {
    systemd: { portHolder: 'test-web' },
    services: { 'nginx.service': { active: false, enabled: false }, 'test-web.service': { active: true, enabled: false } },
    endpoints: { localhost: { address: '127.0.0.1', unit: 'nginx.service', body: 'OK' } },
  } });
  const failed = shell.run('sudo systemctl start nginx');
  assert.equal(failed.code, 1);
  assert.match(failed.err, /control process exited with error code/);
  assert.match(shell.run('journalctl -u nginx -p err').out, /Address already in use/);
  const verify = 'systemctl is-active nginx && systemctl is-enabled nginx';
  assert.equal(shell.run(verify).out, 'failed');
  assert.equal(shell.run('curl -I localhost').code, 7);
  shell.run('sudo systemctl stop test-web');
  assert.equal(shell.run('sudo systemctl enable --now nginx').code, 0);
  assert.equal(shell.run(verify).out, 'active\nenabled');
  assert.match(shell.run('curl -I localhost').out, /^HTTP\/1.1 200 OK/);
});

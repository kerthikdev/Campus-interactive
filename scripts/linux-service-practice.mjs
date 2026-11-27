import {
  BOOT_LINK, UNIT_PATH, MYAPP_UNIT, SERVICE_FIXTURES, STOPPED_FIXTURES,
  DISABLED_FIXTURES, JOURNAL_FIXTURES, UNIT_FIXTURES, OUTAGE_FIXTURES,
} from '../interactive/linux/src/lessons/_service-management.js';

const exit = (command, code) => ({ command, code });
const readPid = 'systemctl show nginx -p MainPID --value';
const verifyUnit = 'systemd-analyze verify ' + UNIT_PATH;
const prepareUnit = "cat > myapp.service <<'UNIT'\n" + MYAPP_UNIT + 'UNIT';
const installUnit = 'sudo cp myapp.service ' + UNIT_PATH;
const blankUnitFixtures = structuredClone(UNIT_FIXTURES);
delete blankUnitFixtures.files['/home/alex/myapp.service'];

export const servicePractice = [
  {
    step: 1, title: 'Find the service manager', fixtures: SERVICE_FIXTURES,
    why: 'You have connected to an Ubuntu web host and need to confirm which process supervises its web service.',
    goals: ['Identify PID 1.', 'List the running service units and locate nginx.'],
    steps: [['ps -p 1 -o pid,comm'], ['systemctl list-units --type=service --state=running']],
    mistake: 'systemctl status missing',
  },
  {
    step: 2, title: 'Check the SSH daemon', fixtures: SERVICE_FIXTURES,
    why: 'A colleague wants to know if the SSH daemon is running before opening a new connection.',
    goals: ['Read sshd’s status, including its main PID.', 'Check the daemon’s runtime state with is-active.'],
    steps: [['systemctl status sshd'], ['systemctl is-active sshd']],
    mistake: 'systemctl status sshdx',
  },
  {
    step: 2, title: 'Stop and verify nginx', fixtures: SERVICE_FIXTURES,
    why: 'A disposable web host must stop serving requests during a maintenance window.',
    goals: ['Confirm nginx is active.', 'Stop nginx with the required privilege.', 'Verify it reports inactive and exits 3.'],
    steps: [['systemctl is-active nginx'], ['sudo systemctl stop nginx'], [exit('systemctl is-active nginx', 3)]],
    mistake: 'systemctl stop nginx',
  },
  {
    step: 3, title: 'Reload nginx after a config check', fixtures: SERVICE_FIXTURES,
    why: 'Apply a configuration update without replacing the nginx master process.',
    goals: ['Record the master PID.', 'Check the new configuration.', 'Reload nginx and verify the master PID stayed the same.'],
    steps: [[readPid], ['sudo nginx -t'], ['sudo systemctl reload nginx', readPid]],
    mistake: 'systemctl reload nginx',
  },
  {
    step: 3, title: 'Start and restart a stopped service', fixtures: STOPPED_FIXTURES,
    why: 'A maintenance window has ended and nginx is stopped. Compare a conditional restart with starting it explicitly.',
    goals: ['Try a conditional restart and verify the main PID remains 0.', 'Start nginx and record its PID.', 'Restart nginx and verify a new PID.'],
    steps: [['sudo systemctl try-restart nginx', readPid], ['sudo systemctl start nginx', readPid], ['sudo systemctl restart nginx', readPid]],
    mistake: 'sudo systemctl reload nginx',
  },
  {
    step: 4, title: 'Enable nginx without starting it', fixtures: DISABLED_FIXTURES,
    why: 'Configure the boot target to request nginx, but keep the service stopped until maintenance is complete.',
    goals: ['Enable nginx for the boot target.', 'Confirm the symlink and enabled state.', 'Confirm nginx is still inactive.'],
    steps: [['sudo systemctl enable nginx'], ['readlink ' + BOOT_LINK, 'systemctl is-enabled nginx'], [exit('systemctl is-active nginx', 3)]],
    mistake: 'systemctl enable nginx',
  },
  {
    step: 4, title: 'Mask and recover a service', fixtures: DISABLED_FIXTURES,
    why: 'Bring nginx online, temporarily prevent any activation, then restore it.',
    goals: ['Enable and start nginx with one command.', 'Stop and mask nginx, then confirm that it cannot start.', 'Unmask nginx, start it, and verify it is active.'],
    steps: [['sudo systemctl enable --now nginx'], ['sudo systemctl mask --now nginx', exit('sudo systemctl start nginx', 1)],
      ['sudo systemctl unmask nginx', 'sudo systemctl start nginx', 'systemctl is-active nginx']],
    mistake: 'systemctl mask nginx',
  },
  {
    step: 5, title: 'Find a recent nginx startup error', fixtures: JOURNAL_FIXTURES,
    why: 'Nginx stopped accepting requests. Use the history for this boot to identify why it failed to start.',
    goals: ['Read up to 10 entries for nginx.', 'Filter this boot to error priority or higher.', 'Narrow to the last ten minutes, using ISO timestamps.'],
    steps: [['sudo journalctl -u nginx -n 10'], ['sudo journalctl -u nginx -p err -b --no-pager'],
      ['sudo journalctl -u nginx --since "10 min ago" -p err -b -o short-iso']],
    mistake: 'journalctl -u nginx -n 10',
  },
  {
    step: 5, title: 'Compare current and previous boots', fixtures: JOURNAL_FIXTURES,
    why: 'Find out which log lines belong to the earlier boot before investigating the current failure.',
    goals: ['Read only nginx messages from the previous boot.', 'Read only nginx messages from the current boot.'],
    steps: [['sudo journalctl -u nginx -b -1'], ['sudo journalctl -u nginx -b --no-pager']],
    mistake: 'sudo journalctl -u nginx -p invalid',
  },
  {
    step: 6, title: 'Create and load a Python service', fixtures: blankUnitFixtures,
    why: 'A local Python application needs a unit that starts it as alex and retries after a failure.',
    goals: ['Write myapp.service with a heredoc and copy it into the administrator’s system unit directory.',
      'Verify the unit and reload the manager.', 'Enable and start myapp, then check both states.'],
    steps: [[prepareUnit, installUnit], [verifyUnit, 'sudo systemctl daemon-reload'],
      ['sudo systemctl enable --now myapp', 'systemctl is-active myapp', 'systemctl is-enabled myapp']],
    mistake: 'sudo systemctl start myapp',
  },
  {
    step: 6, title: 'Inspect the definition before starting', fixtures: UNIT_FIXTURES,
    why: 'A teammate prepared myapp.service. Confirm which definition the manager will use before starting the application.',
    goals: ['Copy the prepared unit into /etc and verify it.', 'Reload the unit definitions and read the on-disk myapp unit.',
      'Confirm the unit exists and remains inactive.'],
    steps: [[installUnit, verifyUnit], ['sudo systemctl daemon-reload', 'systemctl cat myapp'], [exit('systemctl status myapp', 3)]],
    mistake: 'systemctl cat myapp',
  },
  {
    step: 7, title: 'Restore an unavailable web service', fixtures: OUTAGE_FIXTURES,
    why: 'The web service failed to bind to port 80 because the lab’s test listener is still running.',
    goals: ['Confirm that nginx failed and locate its journal error.', 'Inspect the known test listener and stop it.',
      'Start nginx and enable it for the boot target.', 'Confirm both states and verify a successful HTTP response.'],
    steps: [[exit('systemctl status nginx', 3), 'sudo journalctl -u nginx -n 20'],
      ['systemctl status test-web', 'sudo systemctl stop test-web'], ['sudo systemctl start nginx', 'sudo systemctl enable nginx'],
      ['systemctl is-active nginx && systemctl is-enabled nginx', 'curl -I localhost']],
    mistake: 'sudo systemctl start nginx',
  },
];

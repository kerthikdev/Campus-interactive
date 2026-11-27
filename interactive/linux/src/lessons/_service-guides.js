const unitPath = '/etc/systemd/system/myapp.service';
const wants = '/etc/systemd/system/multi-user.target.wants/nginx.service';
const status = 'Read the service definition, current state, process details and recent journal entries. The status line combines the general state with a more specific substate.';
const active = 'Read the runtime state. An active service exits 0, an inactive or failed service exits 3, and an unknown service exits 4.';
const start = 'Ask systemd to start the service now. This leaves its boot enablement unchanged.';
const enable = 'Create the install links specified by the unit file. Without --now this leaves the running process alone.';
const log = 'Filter journal events to the selected unit. The system journal may require sudo or membership in an authorized group.';
const mainPid = 'Read the MainPID property directly. --value omits the property name. A stopped service reports 0.';
const commands = {
  'systemctl --version': 'Print the version and build features of the installed systemctl. This does not query the state of a unit.',
  'ps -p 1 -o pid,comm': 'Select PID 1 and show its process ID and command name.',
  'systemctl list-units --type=service --state=running | head -4': 'List loaded service units in the running substate. head shows the header and the first three result rows.',
  'systemctl show nginx -p MainPID --value': mainPid,
  'systemctl status nginx': status,
  'systemctl is-active nginx': active,
  'systemctl stop nginx': 'Request a state change as the current user. This lab account must use sudo to make that change.',
  'sudo systemctl stop nginx': 'Have systemd stop nginx. Stopping it leaves the boot link alone.',
  'sudo systemctl start nginx': start,
  'sudo systemctl restart nginx': 'Stop and start nginx. The new main process has a new PID and existing connections can be interrupted.',
  'sudo nginx -t': 'Check nginx configuration syntax and try opening referenced files. A successful check does not guarantee the listen port is available.',
  'sudo systemctl reload nginx': 'Ask the running service to reread configuration using its reload operation. Nginx retains its master process and retires old workers gracefully.',
  'sudo systemctl try-restart nginx': 'Restart nginx if it is already running. Otherwise leave it stopped.',
  'sudo systemctl reload-or-restart nginx': 'Reload the running service if it supports reload. Otherwise restart it, or start it if stopped.',
  'systemctl is-enabled nginx': 'Read enablement independently of whether a process is running. A disabled or masked unit exits 1.',
  'sudo systemctl enable nginx': enable,
  'sudo systemctl enable --now nginx': 'Enable nginx and ask systemd to start it immediately.',
  'sudo systemctl disable nginx': 'Remove links for boot enablement. Without --now this leaves the running service alone.',
  'sudo systemctl mask --now nginx': 'Point the unit name at /dev/null and stop the running unit. A masked unit cannot be started until unmasked.',
  'sudo systemctl unmask nginx': 'Remove the /dev/null link so the unit can be started again. Unmasking alone does not start it.',
  [`readlink ${wants}`]: 'Print the symlink’s destination. The target’s .wants directory contains units that systemd should pull in when it activates that target.',
  'sudo journalctl -u nginx': log,
  'sudo journalctl -u nginx -n 20': 'Show up to the 20 most recent matching records for nginx.',
  'sudo journalctl -u nginx -n 4': 'Limit the result to the four most recent records for nginx.',
  'sudo journalctl -u nginx -n 10': 'Limit the results to the ten most recent records for nginx.',
  'sudo journalctl -u nginx --since "10 min ago"': 'Send the quoted time expression as one argument and select entries newer than that cutoff.',
  'sudo journalctl -u nginx -p err -b --no-pager': 'Keep this boot and error severity or higher. --no-pager writes the output directly to the terminal.',
  'sudo journalctl -u nginx -n 2 -o short-iso': 'Take the last two matching lines and print timestamps with a date and UTC offset.',
  'sudo journalctl -u nginx -f': 'On a real system, follow matching entries as they arrive. Press Ctrl+C to leave. The browser shows a finite sample.',
  'systemctl status myapp': status,
  [`sudo cp myapp.service ${unitPath}`]: 'Copy the prepared unit into the system administrator’s unit directory. The manager still needs to reload its definitions.',
  [`systemd-analyze verify ${unitPath}`]: 'Check the unit before loading it. The lab checks for an ExecStart executable, while systemd also validates directives and dependencies.',
  'sudo systemctl daemon-reload': 'Tell the manager to reread unit definitions. Existing processes keep running.',
  'systemctl cat myapp': 'Print the unit file and any drop-ins, with source path headings.',
  'sudo systemctl enable --now myapp': 'Install the boot link and start the Python application immediately.',
  'systemctl is-active myapp': active,
  'systemctl is-enabled myapp': 'Check that myapp has a boot link without changing its runtime state.',
  'sudo systemctl start test-web': 'Start the disposable test listener used to reproduce the port conflict in the lab.',
  'systemctl status test-web': 'Inspect the lab’s test listener and confirm its identity before stopping it.',
  'sudo systemctl stop test-web': 'Stop the known test listener to free port 80 for nginx.',
  'systemctl is-active nginx && systemctl is-enabled nginx': 'Bash runs the boot-enable check only after the runtime check succeeds.',
  'curl -I localhost': 'Make an HTTP HEAD request to the local listener. HTTP 200 confirms a response independently of systemd’s status.',
};

const guide = (type, text, changes, examples) => ({
  callout: { type, text },
  changes: changes.map((text) => ({ op: '~', text })),
  commandGuide: Object.fromEntries(examples.map((example) => [example, commands[example]])),
});

export const SERVICE_GUIDES = {
  Services: guide('key', 'A PID identifies a process. A unit is a resource tracked by systemd, which can supervise one or more processes.',
    ['Identified systemd as PID 1', 'Listed running service units', 'Found the service’s main process'],
    ['systemctl --version', 'ps -p 1 -o pid,comm', 'systemctl list-units --type=service --state=running | head -4', 'systemctl show nginx -p MainPID --value']),
  'systemctl status & stop': guide('tip', 'Read Active and its substate, then scan Loaded, Main PID, Tasks, Memory, CGroup and the recent log tail. A status command can describe an inactive unit and still exit 3.',
    ['Inspected a running unit', 'Tested the privilege boundary', 'Confirmed the service stopped'],
    ['systemctl status nginx', 'systemctl is-active nginx', 'systemctl stop nginx', 'sudo systemctl stop nginx']),
  'start & restart': guide('warn', 'Run nginx -t before applying a change. A reload requires unit support. try-restart leaves a stopped service stopped and reload-or-restart falls back to a restart when needed.',
    ['Started nginx', 'Verified a reload kept the main PID', 'Verified a restart changed the main PID', 'Inspected a failed start'],
    ['sudo systemctl start nginx', 'sudo systemctl stop nginx', 'sudo systemctl start test-web', 'systemctl show nginx -p MainPID --value', 'sudo nginx -t', 'sudo systemctl reload nginx', 'sudo systemctl restart nginx', 'sudo systemctl try-restart nginx', 'sudo systemctl reload-or-restart nginx']),
  'enable vs start': guide('key', '<table class="service-state-table"><thead><tr><th scope="col">Boot setting</th><th scope="col">Now</th><th scope="col">At next boot</th></tr></thead><tbody><tr><td>Enabled</td><td>Running</td><td>Start requested</td></tr><tr><td>Enabled</td><td>Stopped</td><td>Start requested</td></tr><tr><td>Disabled</td><td>Running</td><td>No boot link</td></tr><tr><td>Disabled</td><td>Stopped</td><td>No boot link</td></tr></tbody></table>',
    ['Started nginx with boot disabled', 'Inspected the wants symlink', 'Stopped it without disabling it', 'Compared mask and disable'],
    ['sudo systemctl start nginx', 'systemctl is-enabled nginx', 'sudo systemctl enable nginx', `readlink ${wants}`, 'sudo systemctl stop nginx', 'systemctl is-active nginx', 'sudo systemctl disable nginx', 'sudo systemctl enable --now nginx', 'sudo systemctl mask --now nginx', 'sudo systemctl unmask nginx']),
  'journalctl -u': guide('tip', 'The systemd journal stores structured records in binary files. Use -f to follow new entries on a real host, then press Ctrl+C to return to the shell.',
    ['Read one unit’s journal', 'Reduced the output to recent errors', 'Identified a port conflict'],
    ['sudo journalctl -u nginx', 'sudo journalctl -u nginx -n 4', 'sudo journalctl -u nginx -n 20', 'sudo journalctl -u nginx -n 10', 'sudo journalctl -u nginx --since "10 min ago"', 'sudo journalctl -u nginx -p err -b --no-pager', 'sudo journalctl -u nginx -n 2 -o short-iso', 'sudo journalctl -u nginx -f']),
  'Unit files': guide('tip', 'Restart=on-failure retries after errors, while Restart=always also covers normal process exits. On a real host, sudo systemctl edit nginx creates a local drop-in for package units.',
    ['Copied an admin unit and verified it', 'Reloaded systemd’s definitions', 'Enabled and started myapp'],
    ['systemctl status myapp', `sudo cp myapp.service ${unitPath}`, `systemd-analyze verify ${unitPath}`, 'sudo systemctl daemon-reload', 'systemctl cat myapp', 'sudo systemctl enable --now myapp', 'systemctl is-active myapp', 'systemctl is-enabled myapp']),
  Recap: guide('key', 'Confirm what owns the contested resource, make the smallest safe change, then check both service state and an HTTP response.',
    ['Diagnosed a port conflict from the journal', 'Stopped the disposable test listener', 'Restored nginx and verified HTTP'],
    ['systemctl status nginx', 'sudo journalctl -u nginx -n 20', 'systemctl status test-web', 'sudo systemctl stop test-web', 'sudo systemctl start nginx', 'sudo systemctl enable nginx', 'systemctl is-active nginx && systemctl is-enabled nginx', 'curl -I localhost']),
};

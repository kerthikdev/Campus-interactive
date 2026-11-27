import { DISK_FIXTURES, RAW_DISK_FIXTURES, ROOT_UUID } from '../interactive/linux/src/lessons/_disk-management.js';
import { FS_RAW, FS_FULL, FS_READY, FS_DIRTY } from '../interactive/linux/src/lessons/_filesystem-management.js';
import { PROCESS_FIXTURES } from '../interactive/linux/src/lessons/_process-management.js';
import { OUTAGE_FIXTURES, SERVICE_FIXTURES, UNIT_FIXTURES, MYAPP_UNIT, UNIT_PATH } from '../interactive/linux/src/lessons/_service-management.js';
import { READY_APT, PENDING_APT, INSTALLED_NGINX, ROCKY_PACKAGES } from '../interactive/linux/src/lessons/_package-management.js';
import { DATA_UUID } from '../interactive/linux/src/shell/filesystems.js';

export const state = (path, value) => ({ kind: 'state', path: path.split('.'), value });
export const includes = (path, ...values) => ({ kind: 'state', path: path.split('.'), includes: values });
export const at = (path, value) => ({ kind: 'state', path, value });
export const absent = (path) => ({ kind: 'state', path, absent: true });
export const file = (path, props = { type: 'file' }, ...contains) => ({ kind: 'file', path, fields: props, contains });
export const gone = (path) => ({ kind: 'file', path, absent: true });
export const all = (...checks) => ({ kind: 'all', checks });
export const observe = (tools, ...contains) => ({ kind: 'observed', tools: tools.split(' '), contains });
export const goal = (text, nudge, command, check) => ({ text, nudge, commands: Array.isArray(command) ? command : [command], check });
export const quoted = (value) => "'" + value.replaceAll("'", "'\\''") + "'";
export const write = (path, text, sudo = false) => "printf '%s\\n' " + quoted(text) + (sudo ? ' | sudo tee ' : ' > ') + path;
export const home = '/home/alex';
export const fsEntry = 'UUID=' + DATA_UUID + ' /data ext4 defaults 0 2';
export const appendFstab = "printf '%s\\n' " + quoted(fsEntry) + ' | sudo tee -a /etc/fstab';
export const fstabCheck = { kind: 'fstab', target: '/data', uuid: DATA_UUID, type: 'ext4' };
export const projectDir = '/srv/projects';
export const fstabGoal = () => goal('Register the data filesystem in fstab by UUID.', 'Use the filesystem ID and include all six fields.', appendFstab,
  fstabCheck);
const mounted = (target) => at(['mounts', target, 'source'], '/dev/sdb1');
const pkg = name => ({ kind: 'state', path: ['packages', name], present: true });
const unit = (name, key, value) => at(['units', name + '.service', key], value);

const entries = [];
function add(section, step, slug, title, brief, track, why, goals, fixtures = {}, mistake) {
  if (!mistake) throw new Error('Missing common mistake for ' + section + '/' + slug);
  entries.push({ id: 'work-' + section + '-' + slug, section, step, title, brief, track, why, goals, fixtures, mistake, kind: 'task',
    level: track === 'troubleshooting' ? 'Intermediate' : 'Beginner' });
}
const normal = (section, step, slug, title, brief, why, goals, fixture, mistake) => add(section, step, slug, title, brief, 'independent', why, goals, fixture, mistake);
const triage = (section, step, slug, title, brief, why, goals, fixture, mistake) => add(section, step, slug, title, brief, 'troubleshooting', why, goals, fixture, mistake);
const identity = () => goal('Verify the effective user and numeric ID.', 'Compare the account name with the kernel’s user ID.', ['whoami', 'id -u'], all(observe('whoami id', 'alex'), observe('id', '1000')));
const distro = () => goal('Identify the distribution and running kernel.', 'One answer is a settings file, the other comes from the kernel.', ['head -1 /etc/os-release', 'uname -r'], all(observe('head cat grep', 'Ubuntu 24.04'), observe('uname', '6.8.0-45-generic')));
const bash = () => goal('Identify the login shell.', 'Read the environment value set for the local session.', 'printenv SHELL', observe('printenv echo env', '/bin/bash'));
const pwd = dir => goal('Finish in ' + dir + '.', 'Choose a destination and confirm your location.', ['cd ' + dir, 'pwd'], state('cwd', dir));
const service = Object.assign({}, SERVICE_FIXTURES);
const safeRoot = ['root', 'rwxr-xr-x'];
const deniedReport = { files: { [home + '/report.txt']: ['Report ready\n', 'alex', '---------'] } };
const worker = { ...PROCESS_FIXTURES, processes: { ...PROCESS_FIXTURES.processes,
  3890: { name: 'hung-worker', user: 'alex', ppid: 2817, nice: 0, ignoreTerm: true },
  3891: { name: 'report-worker', user: 'alex', ppid: 2817, nice: 0, state: 'Z' },
} };
const groupFixture = { groups: { dev: 2300, docker: 2301 }, accounts: {
  priya: { uid: 1001, group: 'priya', home: '/home/priya', shell: '/bin/bash', groups: ['dev'], createHome: true, password: true },
} };
const sharedFixture = { ...groupFixture, files: {
  [projectDir]: [null, 'root', 'rwx------', 'dev'],
  [projectDir + '/README']: ['Platform workspace\n', 'root', 'rw-r-----', 'dev'],
} };
const rootEntry = 'UUID=' + ROOT_UUID + ' / ext4 defaults 0 1';
const badFstab = { ...FS_READY, files: { '/etc/fstab': [rootEntry + '\nUUID=not-a-real-uuid /data ext4 defaults 0 2\n', 'root'], '/data': [null, ...safeRoot] } };

normal('basics', 1, 'shift-handoff', 'Identify the training host', 'Handoff · Confirm the machine and account before starting maintenance.',
  'Hostnames and numeric identity make handoffs unambiguous.', [goal('Confirm that you are connected to web01.', 'The shell can show the local machine name.', 'hostname', observe('hostname uname', 'web01')), identity(), distro()], {}, 'uname -s');
normal('basics', 5, 'ticket-build-info', 'Collect platform metadata', 'Inventory · Record the OS family and login shell for tooling selection.',
  'The distribution guides package selection, while the shell controls interactive behavior.', [distro(), bash()], {}, 'cat /etc/lsb-release');
triage('basics', 2, 'kernel-flag', 'Recover from a bad kernel lookup', 'Triage · A script passed a nonexistent kernel option. Capture the valid kernel release.',
  'The option help documents the supported flag for a running kernel.', [goal('Inspect help and collect the kernel release.', 'Find the flag named kernel-release.', ['uname --help', 'uname -r'], all(observe('uname', 'kernel-release'), observe('uname', '6.8.0-45-generic')))], {}, 'uname --release');
triage('basics', 5, 'case-mismatch', 'Resolve a case-sensitive filename', 'Triage · An inventory job references the wrong capitalization.',
  'Matching exact path spelling prevents reading a different file or missing the intended one.', [goal('Read the separate handoff file named Notes.txt.', 'Compare file names before choosing the input.', ['ls', 'cat Notes.txt'], observe('cat head less', 'Shift owner: Alex'))],
  { files: { [home + '/Notes.txt']: 'Shift owner: Alex\n' } }, 'cat NOTES.TXT');

normal('commands', 3, 'release-worktree', 'Select the right release directory', 'Release · Move to the latest release and leave the session there.',
  'Checking the absolute working directory prevents writing to the previous release.', [pwd('/srv/releases/current')],
  { files: { '/srv/releases/current': [null, ...safeRoot], '/srv/releases/previous': [null, ...safeRoot] } }, 'cd /srv/releases/previous');
normal('commands', 4, 'retain-summary', 'Extract a clean deployment summary', 'Reporting · Save the last log line in a handoff file.',
  'A stream redirected to a file can be read by the next operator.', [goal('Save the final release status in handoff.txt.', 'Read only the last line, then redirect its output.',
    'tail -n 1 deploy.log > handoff.txt', file(home + '/handoff.txt', { content: 'READY release-12\n' }))],
  { files: { [home + '/deploy.log']: 'Starting\nREADY release-12\n' } }, 'cat deploy.log > handoff.txt');
triage('commands', 4, 'missing-stderr', 'Capture the reason for a missing file', 'Triage · A deployment check fails, but its standard output log is empty.',
  'The error originates on stderr. Keeping it makes the failure diagnosable.', [goal('Write the missing-path diagnostic to deploy.err.', 'Redirect the error stream rather than the normal output stream.',
    'ls missing.release 2> deploy.err', file(home + '/deploy.err', {}, 'missing.release', 'No such file'))], {}, 'ls missing.release');
triage('commands', 2, 'quote-spaces', 'Read a report whose name contains spaces', 'Triage · The reporter sees two missing files instead of one report.',
  'Quoting preserves the pathname as a single argument.', [goal('Extract the approved release line into approved.txt.', 'Keep the original filename together as one operand.',
    'grep APPROVED "release notes.txt" > approved.txt', file(home + '/approved.txt', { content: 'APPROVED build-42\n' }))],
  { files: { [home + '/release notes.txt']: 'PENDING build-40\nAPPROVED build-42\n' } }, 'cat release notes.txt');

normal('files', 8, 'assemble-release', 'Stage a deployment tree', 'Release · Build a repeatable release tree without removing its source.',
  'A separate staging tree lets you verify inputs before promoting a release.', [goal('Create the nested release configuration directory.', 'Create all missing parents together.',
    'mkdir -p release/config', file(home + '/release/config', { type: 'dir' })),
  goal('Copy the application into the release tree.', 'Keep the source and compare the destination.',
    'cp projects/app.py release/config/app.py', all(file(home + '/projects/app.py'), file(home + '/release/config/app.py', {}, 'hello from app.py')))], {}, 'mkdir release/config');
normal('files', 7, 'scan-logs', 'Build a live log inventory', 'Inventory · Save a list of log files beneath the staged app.',
  'Walk the actual release tree. Running the check from the tree avoids unrelated paths.',
  [goal('Record both log paths and skip log directories.', 'Use a live walk with a regular-file filter and an execute action.',
    'find app -type f -name "*.log" -exec echo {} \\; > inventory.txt',
    { ...file(home + '/inventory.txt', {}, 'app/current.log', 'app/archive/old.log'), excludes: ['app/fake.log'] })],
  { files: { [home + '/app/current.log']: 'live\n', [home + '/app/archive/old.log']: 'old\n', [home + '/app/fake.log']: null } }, 'ls app/*.log > inventory.txt');
triage('files', 4, 'dangling-release', 'Restore a broken current release link', 'Incident · The current release symlink points to a path that has been retired.',
  'A relative symbolic link resolves from the directory containing the link.', [
    goal('Point current at releases/v2 and verify the file through the link.', 'Update the symlink and check its target before promotion.',
      ['ln -sfn releases/v2 current', 'cat current/health.txt'], all(file(home + '/current', { type: 'link', targetPath: home + '/releases/v2' }),
        observe('cat head', 'ready'))),
  ], { files: { [home + '/releases/v2/health.txt']: 'ready\n' }, links: { [home + '/current']: 'releases/v1' } }, 'cat current/health.txt');
triage('files', 6, 'cleanup-log', 'Remove only an obsolete artifact', 'Incident · A stale scratch file blocks the next build. Keep the active log.',
  'Preview the exact paths and limit the change to the retired file.', [goal('Remove scratch.log and keep live.log intact.',
    'Preview the scratch path before the irreversible remove.', ['ls scratch.log', 'rm scratch.log'],
    all(gone(home + '/scratch.log'), file(home + '/live.log', { content: 'active\n' })))],
  { files: { [home + '/scratch.log']: 'obsolete\n', [home + '/live.log']: 'active\n' } }, 'rm missing.log');

normal('users', 2, 'onboard-priya', 'Onboard Priya to the platform team', 'Access request · Create Priya with a home, team access and a first-login password reset.',
  'A login account and its membership are recorded separately. Force a password change after setting the initial virtual password.',
  [goal('Create Priya with a Bash login and a home.', 'Select the home creation and shell options.', 'sudo useradd -m -s /bin/bash priya',
    all(state('accounts.priya.shell', '/bin/bash'), file('/home/priya', { type: 'dir', owner: 'priya' }))),
  goal('Add Priya to dev and docker and expire the temporary password.', 'Append supplementary memberships and expire the password after setting it.',
    ['sudo usermod -aG dev,docker priya', 'sudo passwd priya', 'sudo passwd -e priya'],
    all(includes('accounts.priya.groups', 'dev', 'docker'), state('accounts.priya.expired', true)))], { groups: groupFixture.groups }, 'sudo usermod -aG dev,docker priya');
normal('users', 5, 'aging-policy', 'Apply password aging to an account', 'Audit · Limit Priya’s password validity to 90 days and warn 14 days before expiration.',
  'Account lifetime and password lifetime are tracked separately.', [
    goal('Set the maximum age and warning period.', 'Use the password aging tool and inspect the resulting policy.',
      ['sudo chage -M 90 -W 14 priya', 'sudo chage -l priya'],
      all(state('accounts.priya.max', '90'), state('accounts.priya.warn', '14')))], groupFixture, 'sudo chage -M 90 priya');
triage('users', 5, 'restore-login', 'Unlock a valid login', 'Incident · The user has a valid enrolled password but a password lock prevents sign-in.',
  'Removing the lock preserves a previously set password.', [goal('Unlock Priya and verify password status.', 'Verify before enabling any alternate access.',
    ['sudo usermod -U priya', 'sudo passwd -S priya'], all(state('accounts.priya.locked', false), observe('passwd', 'priya P')))],
  { ...groupFixture, accounts: { priya: { ...groupFixture.accounts.priya, locked: true } } }, 'sudo passwd -S missing');
triage('users', 6, 'offboard-priya', 'Archive and remove a departing employee', 'Offboarding · Lock Priya, terminate her remaining worker, archive her home and remove her account.',
  'Check access and activity before removing an account. Archiving preserves data for the retention period.',
  [goal('Lock the account and record its status.', 'Check password status while the account still exists.',
    ['sudo usermod -L priya', 'sudo passwd -S priya'], observe('passwd', 'priya L')),
  goal('Stop the worker and archive the home.', 'End the remaining work before making a copy outside that home.',
    ['sudo kill -TERM 4501', 'sudo tar -czf /home/alex/priya-home.tar.gz /home/priya'],
    all(absent(['processes', '4501']), file(home + '/priya-home.tar.gz'),
      { kind: 'any', checks: ['/home/priya', 'home/priya', 'priya'].map(path =>
        at(['archives', home + '/priya-home.tar.gz', path, 'children', 'handoff.txt', 'content'], 'Migration notes\n')) })),
  goal('Remove the login and its home.', 'Use the removal option that includes the home directory.',
    'sudo userdel -r priya', all(absent(['accounts', 'priya']), gone('/home/priya')))],
  { ...groupFixture, files: { '/home/priya/handoff.txt': ['Migration notes\n', 'priya'] },
    processes: { 4501: { name: 'priya-worker', user: 'priya', ppid: 1 } } }, 'sudo userdel -r priya');

normal('groups', 5, 'team-workspace', 'Create a group-owned collaboration space', 'Access request · Create a shared project directory with inherited group ownership.',
  'A setgid directory makes children inherit the directory’s group.', [
    goal('Create the directory, assign dev and set mode 2770.', 'Set the group and group inheritance on the directory.',
      ['sudo mkdir -p /srv/projects', 'sudo chgrp dev /srv/projects', 'sudo chmod 2770 /srv/projects'],
      file(projectDir, { type: 'dir', group: 'dev', mode: 'rwxrws---' }))], groupFixture, 'sudo chmod 2770 /srv/projects');
normal('groups', 2, 'audit-team', 'Record who belongs to the dev group', 'Audit · Produce a current membership record for handoff.',
  'The account database provides persistent membership, independent of old login sessions.', [
    goal('Save the dev group record with Priya in its member list.', 'Query the group database and keep the selected result.',
      'getent group dev > team.txt', file(home + '/team.txt', {}, 'dev:x:2300:', 'priya'))], groupFixture, 'getent group docker > team.txt');
triage('groups', 3, 'missing-membership', 'Restore a missing supplementary group', 'Incident · Priya needs dev access and must retain the Docker membership already approved.',
  'Appending to supplementary groups preserves other access. Docker group membership is privileged.',
  [goal('Give Priya both approved memberships.', 'Append the missing group instead of replacing the list.', 'sudo usermod -aG dev priya',
    includes('accounts.priya.groups', 'docker', 'dev'))], { ...groupFixture, accounts: { priya: { ...groupFixture.accounts.priya, groups: ['docker'] } } },
  'sudo usermod -G dev priya');
triage('groups', 5, 'broken-shared-access', 'Restore collaboration permissions', 'Incident · The dev group owns the share but cannot enter it.',
  'Group ownership needs matching execute and write rights. Setgid keeps the ownership useful for new files.',
  [goal('Restore traversal and group inheritance while keeping outsiders out.', 'Check the shared directory’s mode separately from its group.',
    'sudo chmod 2770 /srv/projects', file(projectDir, { type: 'dir', group: 'dev', mode: 'rwxrws---' }))], sharedFixture,
  'sudo -u priya cat /srv/projects/README');

normal('permissions', 4, 'deploy-script', 'Prepare a runnable deployment script', 'Deploy prep · Make the reviewed script executable without opening it for group writes.',
  'A direct script invocation requires an appropriate execute bit and an interpreter directive.',
  [goal('Set deploy.sh to 750 and run it.', 'Give the owner execute access and verify the exact mode.',
    ['chmod 750 deploy.sh', './deploy.sh'],
    all(file(home + '/deploy.sh', { mode: 'rwxr-x---' }), observe('./deploy.sh bash', 'deploy ready')))],
  { files: { [home + '/deploy.sh']: '#!/bin/bash\necho deploy ready\n' } }, './deploy.sh');
normal('permissions', 6, 'sticky-drop', 'Create a safe shared drop zone', 'Access request · Let users create scratch entries without removing entries owned by others.',
  'The sticky bit changes deletion rights on a shared, writable directory.',
  [goal('Create /srv/drop with mode 1777.', 'Add the sticky bit to a world-writable directory.',
    ['sudo mkdir /srv/drop', 'sudo chmod 1777 /srv/drop'], file('/srv/drop', { type: 'dir', mode: 'rwxrwxrwt' }))], {}, 'sudo mkdir -m 777 /srv/drop');
triage('permissions', 3, 'private-key', 'Repair exposed test key permissions', 'Audit · The synthetic SSH key and its parent directory are too permissive.',
  'A private key should be readable only to its owner. The directory should prevent other users from traversing it.',
  [goal('Set .ssh to 700 and id_ed25519 to 600.', 'Use separate directory and file modes.',
    ['chmod 700 .ssh', 'chmod 600 .ssh/id_ed25519'], all(file(home + '/.ssh', { mode: 'rwx------' }), file(home + '/.ssh/id_ed25519', { mode: 'rw-------' })))],
  { files: { [home + '/.ssh']: [null, 'alex', 'rwxrwxrwx'], [home + '/.ssh/id_ed25519']: ['mock credential placeholder\n', 'alex', 'rwxrwxrwx'] } },
  'chmod 777 .ssh/id_ed25519');
triage('permissions', 2, 'report-readable', 'Restore access to a private report', 'Incident · Alex owns the report but cannot read it.',
  'Ownership and mode checks are separate. Restore owner access while leaving other classes denied.',
  [goal('Restore owner read and write on the report.', 'Choose the smallest permission change.',
    'chmod 600 report.txt', file(home + '/report.txt', { owner: 'alex', mode: 'rw-------' }))], deniedReport, 'cat report.txt');

normal('processes', 5, 'batch-weight', 'Reduce a batch worker’s CPU priority', 'Change · Python PID 3120 competes with an interactive service.',
  'Higher nice values give ordinary jobs less CPU weight under contention.',
  [goal('Set the worker’s niceness to 10 and keep it running.', 'Change the existing process, then inspect NI.',
    ['renice -n 10 -p 3120', 'ps -p 3120 -o pid,ni,comm'], at(['processes', '3120', 'nice'], 10))], PROCESS_FIXTURES, 'renice -n -10 -p 3120');
normal('processes', 6, 'detach-report', 'Keep a background report running', 'Maintenance · Start a timed worker and detach it from the shell’s job table.',
  'Disown changes the shell’s job table without stopping the running process.',
  [goal('Launch a sleep job and disown it.', 'A background job has a PID and can be removed from the job list.',
    ['sleep 300 &', 'disown %1', 'jobs'], all(at(['jobs', '0'], null), at(['processes', '3302', 'name'], 'sleep 300')))], PROCESS_FIXTURES, 'disown %1');
triage('processes', 4, 'runaway-worker', 'Stop a runaway worker gracefully', 'Alert · A Python process is consuming most of a CPU. Identify it, lower its priority, and stop it gracefully.',
  'A higher nice value lowers scheduling weight. TERM gives the worker a chance to shut down before you confirm that it is gone.',
  [goal('Identify the worker and lower its priority to nice 10.', 'Check the PID before changing its scheduling weight.',
    ['ps -p 3120 -o pid,comm', 'renice -n 10 -p 3120'], all(observe('ps pgrep top', '3120'), observe('renice', '3120 (process ID)', 'new priority 10'))),
  goal('Stop the worker and confirm it has left the process table.', 'Ask the identified Python process to exit and check that it is gone.',
    'kill -TERM 3120', absent(['processes', '3120']))], PROCESS_FIXTURES, 'kill 9999');
triage('processes', 4, 'unresponsive-worker', 'Recover from a worker that ignores TERM', 'Incident · The synthetic worker remains present after a graceful stop.',
  'Confirm identity and verify graceful stop failure before escalating to force in the virtual machine.',
  [goal('Confirm the target remains after TERM and then stop it.', 'Inspect the PID, ask it to stop, then verify before escalating.',
    ['kill -TERM 3890', 'ps -p 3890 -o pid,comm', 'kill -KILL 3890'],
    all(observe('ps', '3890', 'hung-worker'), absent(['processes', '3890'])))], worker, 'kill -KILL 3891');

normal('services', 4, 'enable-web', 'Make nginx start now and on boot', 'Change · The web service is stopped and disabled after staging.',
  'Enablement and runtime are independent. Both must be confirmed.',
  [goal('Leave nginx active and enabled.', 'Set the boot policy and the current runtime state.',
    'sudo systemctl enable --now nginx', all(unit('nginx', 'active', true), unit('nginx', 'enabled', true)))],
  { ...service, services: { 'nginx.service': { active: false, enabled: false } } }, 'sudo systemctl enable nginx');
normal('services', 6, 'app-unit', 'Load a supervised application unit', 'Deploy prep · Install the application’s unit with a restart-on-failure policy.',
  'Reload the manager after writing a definition so the loaded unit matches the file.',
  [goal('Install the supplied unit and start it.', 'Copy the reviewed unit to the administrator directory and reload systemd.',
    ['sudo cp myapp.service ' + UNIT_PATH, 'sudo systemctl daemon-reload', 'sudo systemctl enable --now myapp'],
    all(file(UNIT_PATH, {}, 'Restart=on-failure'), unit('myapp', 'active', true), unit('myapp', 'enabled', true)))],
  UNIT_FIXTURES, 'sudo systemctl start myapp');
triage('services', 7, 'port-in-use', 'Restore nginx after a port conflict', 'Incident · The nginx startup attempt failed and a test listener owns its port.',
  'Stop the confirmed conflicting service, test nginx’s configuration, and restore its runtime.',
  [goal('Collect the port conflict evidence and restore nginx.', 'Read the failed service’s journal before applying a repair.',
    ['sudo journalctl -u nginx -n 4', 'sudo systemctl stop test-web', 'sudo nginx -t', 'sudo systemctl enable --now nginx'],
    all(observe('journalctl', 'Address already in use'), unit('test-web', 'active', false), unit('nginx', 'active', true), unit('nginx', 'enabled', true)))],
  OUTAGE_FIXTURES, 'sudo systemctl start nginx');
triage('services', 5, 'on-call-journal', 'Triage a failed service in three commands', 'On-call · Confirm the nginx failure, its journal cause, and whether systemd still lists it as failed.',
  'Checking status, then logs, then the failure inventory gives a reproducible initial triage.',
  [goal('Capture failed status, the bind error and the failed-unit list in the first three submissions.',
    'Use read-only service state and journal queries.', ['systemctl status nginx', 'sudo journalctl -u nginx -n 4', 'systemctl --failed'],
    all({ ...observe('systemctl', 'failed'), code: 3, within: 3 }, { ...observe('journalctl', 'Address already in use'), within: 3 },
      { ...observe('systemctl', 'nginx.service', 'failed'), within: 3 }))], OUTAGE_FIXTURES, 'systemctl is-active missing');

normal('packages', 3, 'baseline-tools', 'Install a baseline toolchain', 'Change · Install Git and tree after refreshing the local package index.',
  'Refreshing updates availability metadata. The installation records packages separately.',
  [goal('Refresh the index and install Git and tree.', 'Update the index before the install transaction.',
    ['sudo apt update', 'sudo apt install git tree'], all(state('packageIndex', true), pkg('git'), pkg('tree')))], { packageManager: {} }, 'apt install git');
normal('packages', 5, 'rpm-owner', 'Identify the owner of an RPM-installed file', 'Audit · Find out which RPM installed bash on a Rocky Linux training host.',
  'The local RPM database can map an installed path to a package.', [goal('Identify the release family and report the file’s owner.',
    'Query RPM by file path and verify the OS release.', ['head -1 /etc/os-release', 'rpm -qf /usr/bin/bash'],
    all(observe('head cat', 'Rocky Linux 9'), observe('rpm', 'bash')))], ROCKY_PACKAGES, 'apt list --installed');
triage('packages', 2, 'held-upgrade', 'Hold a package during a maintenance window', 'Patch window · Update the host while keeping the tested curl version in place.',
  'Holding a package excludes it from ordinary upgrade selection.',
  [goal('Hold curl, upgrade the available packages, and verify the hold.', 'Set and inspect the package selection before the transaction.',
    ['sudo apt update', 'sudo apt-mark hold curl', 'sudo apt upgrade -y', 'apt-mark showhold'],
    all(observe('apt-mark', 'curl'), state('packageIndex', true), state('packages.openssl', '3.0.13-0ubuntu3.4')))], PENDING_APT,
  'sudo apt-mark hold missing');
triage('packages', 4, 'config-left', 'Purge a retired nginx configuration', 'Cleanup · nginx has been retired and its machine-wide configuration must be removed.',
  'A package purge removes packaged configuration associated with the removed package.',
  [goal('Remove nginx and its packaged configuration.', 'Use the removal operation that also clears conffiles.',
    'sudo apt purge nginx nginx-common', all(absent(['packages', 'nginx']), gone('/etc/nginx/nginx.conf')))], INSTALLED_NGINX,
  'sudo apt remove nginx');

normal('disks', 2, 'capacity-inventory', 'Capture exact spare-disk capacity', 'Inventory · Record the spare disk’s size in bytes before accepting a change.',
  'Bytes avoid mixing decimal capacity with the binary units used by common Linux display tools.',
  [goal('Save the spare disk’s exact byte count.', 'Select the disk and ask for the unrounded size.',
    'lsblk -b -o NAME,SIZE /dev/sdb > disk-bytes.txt', file(home + '/disk-bytes.txt', {}, 'sdb', '21474836480'))], DISK_FIXTURES, 'lsblk -o NAME,SIZE /dev/sdb > disk-bytes.txt');
normal('disks', 4, 'gpt-data-slice', 'Create a GPT data partition', 'Change · Prepare the disposable spare with one aligned data partition.',
  'Partition the confirmed spare and verify the kernel sees its new slice.',
  [goal('Create GPT and partition 1 on the spare disk.', 'Use aligned boundaries and inspect the table after writing.',
    ['sudo parted -s /dev/sdb mklabel gpt', 'sudo parted -s /dev/sdb mkpart data 1MiB 100%', 'lsblk /dev/sdb'],
    all(state('blockDisks.sdb.table', 'gpt'), at(['blockDisks', 'sdb', 'partitions', '1', 'start'], 2048)))], DISK_FIXTURES,
  'sudo parted -s /dev/sda mklabel gpt');
triage('disks', 3, 'reject-system-disk', 'Catch a wrong-disk request', 'Triage · A draft ticket names the live root disk. Confirm the mounted root and inspect the spare.',
  'The live system disk has mounted partitions. Validate device identity before preparing storage.',
  [goal('Identify the root partition and verify the spare disk without changing either.',
    'Show mount points, then inspect the spare partition table.', ['lsblk -o NAME,MOUNTPOINT /dev/sda', 'sudo fdisk -l /dev/sdb'],
    all(observe('lsblk', 'sda2', '/'), observe('fdisk', '/dev/sdb'), state('blockDisks.sda.table', 'gpt')))], DISK_FIXTURES,
  'sudo parted -s /dev/sda mklabel gpt');
triage('disks', 5, 'verify-signature', 'Find a missing filesystem signature', 'Triage · A partition exists, but the deployment inventory shows no filesystem identifier.',
  'A partition UUID comes from the table. A filesystem UUID exists only after a format operation.',
  [goal('Report both the partition device and its absent filesystem type.',
    'Choose columns that reveal partition identity even when there is no filesystem.', 'lsblk -o NAME,FSTYPE,PARTUUID /dev/sdb1',
    observe('lsblk', 'sdb1', 'FSTYPE', 'PARTUUID'))], RAW_DISK_FIXTURES, 'blkid /dev/sdz');

normal('filesystems', 3, 'directory-tour', 'Collect directory ownership evidence', 'Inventory · Find which paths hold system settings, programs and runtime data.',
  'The directory hierarchy groups files by role. Procfs data is generated while it is read.',
  [goal('Read release settings and a kernel view, then identify a system command.',
    'Check a configuration file and a virtual file before locating the executable.',
    ['head -1 /etc/os-release', 'head -1 /proc/meminfo', 'type ls'],
    all(observe('head cat', 'Ubuntu'), observe('head cat', 'MemTotal'), observe('type which command', '/usr/bin/ls')))], FS_RAW, 'cat /etc/meminfo');
normal('filesystems', 9, 'persistent-data', 'Persist an ext4 data mount', 'Change · Format the spare partition, attach it at /data, and verify its fstab entry.',
  'A stable filesystem UUID identifies the same data volume after device ordering changes.', [
    goal('Create the ext4 volume and its mount point.', 'Identify the spare before formatting, then create the empty target.',
      ['sudo mkfs.ext4 -L data /dev/sdb1', 'sudo mkdir -p /data'], all(state('blockDisks.sdb.partitions.1.fs.label', 'data'), file('/data', { type: 'dir' }))),
    fstabGoal(),
    goal('Mount the fstab entry and verify it.', 'Validate the entries and use the documented bulk-mount option.',
      ['sudo findmnt --verify', 'sudo mount -a'], all(mounted('/data'), observe('findmnt', 'no errors'))),
  ], FS_RAW, 'sudo mkfs.ext4 /dev/sda2');
triage('filesystems', 8, 'var-full', 'Free space occupied by a retired log', 'Alert · Root space is low. Identify the old log and preserve the live service log.',
  'Use df to find the crowded mount and du to locate paths. Remove only the explicitly retired artifact.',
  [goal('Diagnose capacity and remove /var/log/retired.log while preserving the live log.',
    'Measure the root mount first, then inspect allocated space under the log directory.',
    ['df -h /', 'sudo du -ah /var/log', 'sudo rm /var/log/retired.log'],
    all(observe('df', '/dev/sda2'), observe('du', 'retired.log'), gone('/var/log/retired.log'), file('/var/log/service.log')))],
  { ...FS_FULL, files: { '/var/log/retired.log': ['old log snapshot\n', 'root'] },
    filesystemLab: { sizes: { '/var/log/service.log': 1073741824, '/var/log/retired.log': 46 * 2 ** 30 } } },
  'sudo rm /var/log/service.log');
triage('filesystems', 9, 'repair-fstab', 'Replace an invalid fstab entry', 'Incident · The /data mount fails because its recorded UUID is wrong.',
  'Identify the ext4 volume’s real UUID and verify configuration before attempting to mount.',
  [goal('Replace the broken line with the correct entry and attach /data.', 'Back up the file, use the real UUID, and validate before mounting.',
    ['sudo cp /etc/fstab /etc/fstab.bak', 'grep -v not-a-real-uuid /etc/fstab.bak | sudo tee /etc/fstab', appendFstab, 'sudo findmnt --verify', 'sudo mount -a'],
    all(file('/etc/fstab.bak', {}, 'not-a-real-uuid'), file('/etc/fstab', {}, rootEntry), fstabCheck, mounted('/data')))],
  badFstab, 'sudo mount -a');

const serviceApp = MYAPP_UNIT.replace('User=alex', 'User=appsvc');
normal('services', 6, 'least-privilege-app', 'Prepare an application under a noninteractive identity',
  'Deploy prep · Run the reviewed Python app as appsvc with a protected config and a restart policy.',
  'A dedicated identity, protected application directory, and service unit limit the scope of a malfunctioning process.',
  [
    goal('Create appsvc with nologin and assign it ownership of /opt/myapp.', 'Create the service identity before changing application ownership.',
      ['sudo useradd -r -s /usr/sbin/nologin -d /opt/myapp appsvc', 'sudo chown appsvc:appsvc /opt/myapp'],
      all(state('accounts.appsvc.shell', '/usr/sbin/nologin'), file('/opt/myapp', { owner: 'appsvc', group: 'appsvc' }))),
    goal('Give appsvc private mode 600 on /opt/myapp/config.env.', 'Change the file owner and use owner-only read and write.',
      ['sudo chown appsvc:appsvc /opt/myapp/config.env', 'sudo chmod 600 /opt/myapp/config.env'],
      file('/opt/myapp/config.env', { owner: 'appsvc', mode: 'rw-------' })),
    goal('Install the supplied unit and enable it immediately.', 'Use the reviewed unit, reload systemd, and confirm both service states.',
      ['sudo cp appsvc.service /etc/systemd/system/myapp.service', 'sudo systemctl daemon-reload', 'sudo systemctl enable --now myapp'],
      all(file('/etc/systemd/system/myapp.service', { owner: 'root' }, 'User=appsvc', 'Restart=on-failure'),
        unit('myapp', 'active', true), unit('myapp', 'enabled', true))),
  ], { ...UNIT_FIXTURES, files: { ...UNIT_FIXTURES.files, [home + '/appsvc.service']: serviceApp,
    '/opt/myapp/config.env': ['APP_PORT=8080\n', 'root'] } }, 'sudo systemctl start myapp');

normal('permissions', 7, 'access-audit', 'Inventory accounts and unsafe permissions',
  'Audit · Save ordinary-user accounts, world-writable service files, and setuid binaries without changing them.',
  'Read the account database and scan targeted directory trees. Record the policy findings before any repair.',
  [goal('Record ordinary-user account records that include their login shells.', 'Select account rows with a numeric UID of at least 1000.',
    "grep -E '^[^:]*:[^:]*:[1-9][0-9]{3,}:' /etc/passwd > ordinary-users.txt",
    file(home + '/ordinary-users.txt', {}, 'alex:x:1000:', '/bin/bash')),
  goal('List world-writable service files.', 'Inspect the other-write permission bit on regular files.',
    'find /srv -type f -perm -0002 > writable-files.txt', file(home + '/writable-files.txt', { content: '/srv/shared/insecure.txt\n' })),
  goal('List setuid binaries and record appsvc password status.', 'Identify the special bit, then inspect account status without reading password hashes.',
    ['find /usr/bin -type f -perm -4000 > setuid-files.txt', 'sudo passwd -S appsvc > account-status.txt'],
    all(file(home + '/setuid-files.txt', {}, '/usr/bin/passwd'), file(home + '/account-status.txt', {}, 'appsvc L')))],
  { files: { '/srv/shared/insecure.txt': ['Shared draft\n', 'root', 'rw-rw-rw-'],
    '/usr/bin/passwd': ['', 'root', 'rwsr-xr-x'], '/usr/bin/ordinary': ['', 'root', 'rwxr-xr-x'] },
    accounts: { appsvc: { uid: 260, group: 'appsvc', home: '/opt/myapp', shell: '/usr/sbin/nologin' } } }, 'cat /etc/shadow');

normal('packages', 2, 'patch-nginx', 'Apply patches and prove nginx stays up',
  'Patch window · Refresh and patch the training server, then check nginx’s installed version and runtime state.',
  'A completed package transaction and a working service are separate outcomes. Verify each.',
  [goal('Refresh the metadata and inspect available patches.', 'Separate package-list refresh from the upgrade transaction.',
    ['sudo apt update', 'apt list --upgradable'], all(state('packageIndex', true), observe('apt', 'openssl'))),
  goal('Install the available OpenSSL patch.', 'Use the normal upgrade path for packages with compatible dependencies.',
    'sudo apt upgrade -y', state('packages.openssl', '3.0.13-0ubuntu3.4')),
  goal('Verify the version and live nginx service.', 'Check the binary and service separately after the transaction.',
    ['nginx -v', 'systemctl is-active nginx'], all(observe('nginx', 'nginx version:'), observe('systemctl', 'active'), unit('nginx', 'active', true)))],
  { ...PENDING_APT, packages: { ...PENDING_APT.packages, ...INSTALLED_NGINX.packages },
    services: { 'nginx.service': { active: true, enabled: true } } }, 'apt upgrade');

triage('filesystems', 8, 'three-command-disk-triage', 'Locate a full filesystem in three commands',
  'On-call · Identify the root filesystem, rank log paths, and rule out a known unlinked file before requesting cleanup.',
  'The mount, visible allocations, and open-file table answer different questions about missing space.',
  [goal('Collect the root device, retired file and open-deleted log in the first three submissions.',
    'Check capacity, then measure the log tree, then inspect open files that no longer have a name.',
    ['df -h /', 'sudo du -ah /var/log', 'sudo lsof +L1'],
    all({ ...observe('df', '/dev/sda2'), within: 3 }, { ...observe('du', 'retired.log'), within: 3 },
      { ...observe('lsof', 'rotated.log (deleted)'), within: 3 }))],
  { ...FS_FULL, files: { '/var/log/retired.log': ['old log snapshot\n', 'root'] },
    filesystemLab: { openFiles: [{ pid: 2817, name: 'bash', path: '/var/log/rotated.log (deleted)', deleted: true, size: 2 ** 20 }],
      sizes: { '/var/log/retired.log': 46 * 2 ** 30, '/var/log/service.log': 2 ** 30 } } }, 'df -h /missing');

export const workplacePractice = entries;
export const workplaceFixtures = { service, worker, groupFixture, sharedFixture, deniedReport, badFstab };
export { DISK_FIXTURES, FS_RAW, FS_READY, FS_DIRTY, PROCESS_FIXTURES, OUTAGE_FIXTURES, READY_APT,
  PENDING_APT, INSTALLED_NGINX, mounted, pkg, unit, identity, distro, bash };

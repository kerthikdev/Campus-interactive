import { home, file, state, at, all, absent, observe, PENDING_APT, INSTALLED_NGINX, OUTAGE_FIXTURES, PROCESS_FIXTURES } from '../linux-workplace-practice.mjs';
import { UNIT_FIXTURES, UNIT_PATH } from '../../interactive/linux/src/lessons/_service-management.js';
const process = { ...PROCESS_FIXTURES, processes: { ...PROCESS_FIXTURES.processes,
  3891: { name: 'report-worker', user: 'alex', ppid: 2817, nice: 0, state: 'Z' } } };
const units = { ...UNIT_FIXTURES, systemd: { ...UNIT_FIXTURES.systemd, targets: ['multi-user.target', 'basic.target'] } };
const sources = '/etc/apt/sources.list.d/ubuntu.sources';
const policy = '/etc/apt/preferences.d/70-curl';
const override = '/etc/systemd/system/myapp.service.d/override.conf';
const writeUnit = (section, setting, value) => "printf '%s\\n' '[" + section + "]' '" + setting + '=' + value + "' | sudo tee " + override;
const setUnit = (section, setting, value) => ['sudo mkdir -p /etc/systemd/system/myapp.service.d', writeUnit(section, setting, value), 'sudo systemctl daemon-reload'];
const systemdShows = (...parts) => observe('systemctl', ...parts);
const loadUnit = ['sudo cp myapp.service ' + UNIT_PATH, 'sudo systemctl daemon-reload'];
const priorNginx = { ...PENDING_APT, packages: { ...PENDING_APT.packages, ...INSTALLED_NGINX.packages },
  packageManager: { ...PENDING_APT.packageManager, index: true, securityPackages: ['openssl'] }, services: { 'nginx.service': { active: true, enabled: true } } };

export const infrastructure = [
  ['pid-tree', 'Process hierarchy', [
    'A PID names a running or recently exited process. Its PPID identifies its parent. Process states include running <code>R</code>, sleeping <code>S</code>, uninterruptible wait <code>D</code>, stopped <code>T</code> and zombie <code>Z</code>.',
    'A zombie already exited and is waiting for its parent to collect its status. Its parent relation matters when investigating reaping. A new process may reuse a PID later.',
  ], [
    ['Show the running worker’s PID, PPID and state.', 'Select a PID and include the parent and state columns.', 'ps -p 3120 -o pid,ppid,stat', observe('ps', 'PPID', '2817', '3120'), 'ps -p 3120 -o pid'],
    ['Identify the known unreaped process in state Z.', 'Check the state of PID 3891.', 'ps -p 3891 -o pid,stat,comm', observe('ps', '3891', 'Z'), 'ps -p 3120 -o pid,stat'],
    ['Find the zombie’s parent without signalling the child.', 'Report the child with its true PPID using a process column.', 'ps -p 3891 -o pid,ppid,stat', observe('ps', '2817', '3891', 'Z'), 'kill -TERM 3891'],
  ], process],
  ['proc-htop', 'Live process data', [
    '<code>/proc/PID/status</code> exposes fields such as Name, State and PPid. It is generated from kernel state and disappears when the process is gone.',
    '<code>htop</code> is an interactive process viewer that can sort by resource use or display a tree. Installation is separate on many systems. The simulator displays a snapshot.',
  ], [
    ['Read the Python process’s status file.', 'Look under the worker PID in /proc.', 'cat /proc/3120/status', observe('cat', 'PPid:', '2817'), 'cat /proc/3120/comm'],
    ['Inspect a snapshot of running processes with htop.', 'Use the interactive viewer; the lab captures one refresh.', 'htop', observe('htop', '3120'), 'ps -p 3120'],
    ['Recover the live command name after trying a stale PID.', 'Read the comm field under the known running PID.', 'cat /proc/3120/comm', observe('cat', 'python'), 'cat /proc/9999/comm'],
  ], PROCESS_FIXTURES],
  ['pids-signals', 'Process selection', [
    '<code>pgrep</code> lists matching PIDs. The <code>-x</code> flag matches a process name exactly. <code>-a</code> displays arguments, while <code>-f</code> changes matching to the full command line.',
    '<code>pkill</code> signals the matching processes. Preview the same selection with pgrep first to avoid signalling an adjacent workload.',
  ], [
    ['List the PID and command line for Python using an exact name match.', 'Combine exact matching with full command display.', 'pgrep -ax python', observe('pgrep', '3120 python train.py'), 'pgrep -x train.py'],
    ['Terminate only the lab sleep process by exact name.', 'Confirm the name and send TERM to just the matching process.', 'pkill -TERM -x sleep', all(absent(['processes','2930']), at(['processes','3120','name'], 'python train.py')), 'pkill -TERM -x missing'],
    ['Find the intended backup by an argument in its full command line.', 'Select full-command matching for the script name.', 'pgrep -af backup.sh', observe('pgrep', '3301', 'backup.sh'), 'pgrep -x backup.sh'],
  ], PROCESS_FIXTURES],
  ['detach', 'Background lifetime', [
    '<code>nohup</code> arranges for a process to ignore SIGHUP. When output is still a terminal it normally goes to <code>nohup.out</code>. Use <code>&amp;</code> to start the command in the background.',
    '<code>disown</code> removes a job from Bash’s job table without stopping it. For managed long-running production work prefer a supervisor that can report status and restart failures.',
  ], [
    ['Start a background worker with SIGHUP ignored.', 'Use nohup and run the worker in the background.', 'nohup sleep 300 &', at(['processes','3302','ignoreHup'], true), 'sleep 300 &'],
    ['Disown the background job without stopping its process.', 'Remove the job entry after starting the worker.', ['sleep 180 &', 'disown %1'], all(at(['jobs','0'], null), at(['processes','3302','name'], 'sleep 180')), 'sleep 180 &'],
    ['Start the staged worker detached and verify nohup.out exists.', 'Protect the worker from SIGHUP and inspect its redirected output file.', ['nohup sleep 90 &', 'ls nohup.out'], all(file(home + '/nohup.out'), at(['processes','3302','ignoreHup'], true)), 'ls nohup.out'],
  ], PROCESS_FIXTURES],
  ['runaway', 'CPU incident', [
    'Start with a CPU-ranked snapshot and verify the target’s PID and command. A CPU percentage is an observation over a sampling interval, so compare the same workload before and after.',
    'A positive nice value lowers scheduling weight under contention. Prefer a graceful stop and verify that the exact process went away before escalating.',
  ], [
    ['Identify the CPU-heavy Python job with a ranked process snapshot.', 'Sort by CPU and confirm the command behind PID 3120.', 'ps aux --sort=-%cpu', observe('ps', '3120', '92.0'), 'ps -p 2930'],
    ['Lower the Python worker’s CPU priority without stopping it.', 'Change PID 3120 to nice 10.', 'renice -n 10 -p 3120', at(['processes','3120','nice'], 10), 'renice -n 10 -p 2930'],
    ['Confirm and gracefully stop the actual runaway job.', 'Inspect the known PID before directing TERM to it.', ['ps -p 3120 -o pid,comm', 'kill -TERM 3120'], all(observe('ps','3120','python'), absent(['processes','3120'])), 'kill -TERM 2930'],
  ], PROCESS_FIXTURES],
  ['unit-targets', 'systemd targets', [
    '<code>systemctl list-units</code> reports loaded units. Use <code>--type=service</code> or <code>--type=target</code> to narrow the list. <code>list-unit-files</code> reports installed unit files and enablement.',
    'Targets group units for an operational state. <code>get-default</code> reads the configured boot target and does not change it.',
  ], [
    ['List loaded targets and identify multi-user.target.', 'Filter loaded units by target type.', 'systemctl list-units --type=target', systemdShows('multi-user.target'), 'systemctl list-units --type=service'],
    ['Read the configured default target.', 'Ask systemctl for the boot default rather than the active list.', 'systemctl get-default', systemdShows('multi-user.target'), 'systemctl get-defaults'],
    ['List failed services only and identify the failed unit.', 'Use the failure filter and limit the rows to service units.', 'systemctl --failed --type=service', systemdShows('nginx.service','failed'), 'systemctl list-units --type=target', { ...OUTAGE_FIXTURES, systemd: units.systemd }],
  ], units],
  ['restart-policy', 'Restart policy', [
    '<code>Restart=on-failure</code> requests another start after a qualifying failure. Clean exit and explicit administrative stops have different semantics. <code>RestartSec=</code> can give the dependency or resource time to recover.',
    'Rate limits still apply. Inspect the effective <code>Restart</code> property after changing a unit and use the journal to diagnose repeated failures.',
  ], [
    ['Set the application restart policy to on-failure and inspect the loaded value.', 'Write the Service override, reload, then query Restart.', [...loadUnit, ...setUnit('Service', 'Restart', 'on-failure'), 'systemctl show -p Restart myapp'], systemdShows('Restart=on-failure'), 'systemctl show -p Restart nginx'],
    ['Disable automatic restarts for the demonstration unit.', 'Set Restart=no in a drop-in and reload unit definitions.', [...loadUnit, ...setUnit('Service', 'Restart', 'no')], file(override, {}, 'Restart=no'), 'sudo systemctl stop nginx'],
    ['Fix the intended policy without editing the packaged unit.', 'Put the policy in an administrator drop-in and reload systemd.', [...loadUnit, ...setUnit('Service', 'Restart', 'on-failure'), 'systemctl show -p Restart myapp'], all(file(override, {}, 'Restart=on-failure'), systemdShows('Restart=on-failure')), 'sudo systemctl daemon-reload'],
  ], units],
  ['dependencies', 'Unit links', [
    '<code>After=</code> sets order when both units are in the transaction. <code>Wants=</code> adds a weak dependency and <code>Requires=</code> adds a stronger dependency. Ordering does not by itself pull in the other unit.',
    'Inspect effective relationships with <code>systemctl show -p After</code> and <code>systemctl list-dependencies</code>. Network consumers that require an online network typically combine Wants and After for <code>network-online.target</code>.',
  ], [
    ['Declare that the application starts after the network-online target.', 'Set After in the Unit section and view its effective value.', [...loadUnit, ...setUnit('Unit','After','network-online.target'), 'systemctl show -p After myapp'], systemdShows('After=network-online.target'), 'systemctl show -p After nginx'],
    ['Pull in the network-online target as a weak dependency.', 'Use Wants and inspect the dependency list.', [...loadUnit, ...setUnit('Unit','Wants','network-online.target'), 'systemctl list-dependencies myapp'], systemdShows('myapp.service', 'network-online.target'), 'systemctl list-dependencies nginx'],
    ['Add a required local unit without confusing it with an ordering rule.', 'Set Requires in Unit and inspect it independently.', [...loadUnit, ...setUnit('Unit','Requires','nginx.service'), 'systemctl show -p Requires myapp'], systemdShows('Requires=nginx.service'), 'systemctl show -p Requires nginx'],
  ], units],
  ['edit-unit', 'Drop-in overrides', [
    '<code>sudo systemctl edit NAME</code> opens an administrator drop-in. A successful edit reloads unit definitions. Use <code>systemctl cat NAME</code> to show the main file and all loaded drop-in paths.',
    '<code>ProtectSystem=full</code> makes system directories read-only for the service. <code>NoNewPrivileges=yes</code> prevents privilege gains through exec. Check requirements before applying hardening and restart affected services at the appropriate time.',
  ], [
    ['Open the unit drop-in and set NoNewPrivileges to yes.', 'Use systemctl edit interactively, or write the drop-in and reload.', [...loadUnit, ...setUnit('Service','NoNewPrivileges','yes'), 'systemctl show -p NoNewPrivileges myapp'], all(file(override, {}, 'NoNewPrivileges=yes'), systemdShows('NoNewPrivileges=yes')), 'systemctl cat nginx'],
    ['Apply filesystem hardening through a drop-in.', 'Set ProtectSystem to full and verify the effective property.', [...loadUnit, ...setUnit('Service','ProtectSystem','full'), 'systemctl show -p ProtectSystem myapp'], systemdShows('ProtectSystem=full'), 'systemctl show -p ProtectSystem nginx'],
    ['Verify the exact drop-in path after writing the hardening change.', 'Show the merged source listing and check its administrator path.', [...loadUnit, ...setUnit('Service','NoNewPrivileges','yes'), 'systemctl cat myapp'], systemdShows(override, 'NoNewPrivileges=yes'), 'systemctl cat nginx'],
  ], units],
  ['repo-trust', 'Package trust', [
    'APT reads repositories from <code>/etc/apt/sources.list</code> and sources under <code>/etc/apt/sources.list.d/</code>. Ubuntu 24.04 uses the deb822 <code>ubuntu.sources</code> file by default. RHEL 9 uses DNF repositories.',
    'APT verifies signed repository metadata and the hashes it publishes. A scoped <code>Signed-By</code> keyring controls whose signature can authorize a source. Review the publisher and key before trusting new repositories.',
  ], [
    ['Read the keyring selected by the Ubuntu source.', 'Search the active deb822 source for Signed-By.', 'grep Signed-By ' + sources, observe('grep', 'ubuntu-archive-keyring.gpg'), 'cat /etc/apt/sources.list'],
    ['Confirm the repository suite and keyring in the source configuration.', 'Read the fields of the active Ubuntu source.', 'cat ' + sources, observe('cat', 'Suites: noble', 'Signed-By:'), 'cat /etc/os-release'],
    ['Record the trusted keyring path without changing the repository.', 'Read and redirect only the Signed-By line.', 'grep Signed-By ' + sources + ' > apt-trust.txt', file(home + '/apt-trust.txt', {}, 'Signed-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg'), 'cat /etc/os-release > apt-trust.txt'],
  ], priorNginx],
  ['holds', 'Version policy', [
    '<code>apt-mark hold</code> keeps a package at its installed version in routine upgrades. Use <code>showhold</code> to review holds and <code>unhold</code> after the compatibility issue is resolved.',
    'APT preferences assign priorities to candidate versions. Inspect the selected version with <code>apt-cache policy</code> and document a removal date for temporary pins.',
  ], [
    ['Hold curl at the installed version.', 'Set and verify a hold on the named package.', 'sudo apt-mark hold curl', state('packageHolds.curl', true), 'apt-mark showhold'],
    ['Pin curl to the installed base version and verify the candidate.', 'Use an APT preferences stanza with high priority for that version.', ['sudo mkdir -p /etc/apt/preferences.d', "printf '%s\\n' 'Package: curl' 'Pin: version 8.5.0-2ubuntu10' 'Pin-Priority: 900' | sudo tee " + policy, 'apt-cache policy curl'], all(file(policy, {}, 'Pin-Priority: 900'), observe('apt-cache', 'Candidate: 8.5.0-2ubuntu10')), 'apt-cache policy curl'],
    ['Remove the temporary curl hold and verify it is cleared.', 'Use apt-mark unhold after reproducing the existing hold.', ['sudo apt-mark hold curl', 'sudo apt-mark unhold curl', 'apt-mark showhold'], all(absent(['packageHolds','curl']), observe('apt-mark', 'Canceled hold')), 'sudo apt-mark hold curl'],
  ], priorNginx],
  ['patching', 'Security updates', [
    'Define maintenance windows that account for service restarts and rollback. On Ubuntu, unattended-upgrades can select approved security origins. Inspect configured policy and preview before changing the host.',
    'Check pending security updates, report the expected package changes, and verify service health after the maintenance window. A dry run should leave installed versions unchanged.',
  ], [
    ['Preview the security upgrade without installing packages.', 'Use unattended-upgrade in dry-run mode.', 'sudo unattended-upgrade --dry-run', observe('unattended-upgrade', 'will be upgraded:', 'openssl'), 'apt list --upgradable'],
    ['Record the pending upgrade inventory in a change ticket.', 'Capture the list to a file before the window.', 'apt list --upgradable > upgrade-plan.txt', file(home + '/upgrade-plan.txt', {}, 'openssl'), 'apt list --upgradable > other-plan.txt'],
    ['Verify nginx stays active while previewing approved patches.', 'Check the dry run and query service state separately.', ['sudo unattended-upgrade --dry-run', 'systemctl is-active nginx'], all(observe('unattended-upgrade','openssl'), systemdShows('active')), 'systemctl is-active nginx'],
  ], priorNginx],
  ['language-pkgs', 'Project packages', [
    'Use a Python virtual environment to isolate pip dependencies from the system interpreter. <code>pip show</code> inspects what is already installed. Modern distro Python can protect the base environment from direct writes.',
    'Node projects use <code>package.json</code> and usually commit a lockfile. Inspect locally installed versions with <code>npm ls --depth=0</code>; use <code>npm ci</code> in a build to reproduce a compatible lockfile.',
  ], [
    ['Create an isolated Python environment in .venv.', 'Use the standard venv module and verify its configuration.', 'python3 -m venv .venv', file(home + '/.venv/pyvenv.cfg', {}, 'include-system-site-packages = false'), 'ls .venv'],
    ['Identify the installed Python requests version.', 'Show one installed package using the interpreter’s pip.', 'python3 -m pip show requests', observe('python3', 'Name: requests', 'Version: 2.32.3'), 'pip show missing'],
    ['Check the Node project’s actual installed top-level version.', 'List installed dependencies instead of looking only at the declared range.', 'npm ls --depth=0', observe('npm', 'chalk@5.3.0'), 'npm pkg get dependencies'],
  ], { languagePackages: { python: { requests: '2.32.3' } }, files: {
    [home + '/package.json']: '{"name":"dashboard","version":"1.0.0","dependencies":{"chalk":"^5.3.0"}}\n',
    [home + '/node_modules/chalk/package.json']: '{"name":"chalk","version":"5.3.0"}\n',
  } }],
];

import foundations, {
  basicsAt, basicsBand, SYSTEM, DEVICES, commandFile, commandBeat, commandsScene,
  transcriptBeats, lessonRoundTrip, withGuides,
} from './ch01-foundations.js';
import { LEGEND, bad, good, warn, rt, term } from './_kit.js';
import { createShell } from '../shell/engine.js';

export const UNIT_PATH = '/etc/systemd/system/myapp.service';
export const BOOT_LINK = '/etc/systemd/system/multi-user.target.wants/nginx.service';
export const MYAPP_UNIT = `[Unit]
Description=My App
After=network.target

[Service]
ExecStart=/usr/bin/python3 /opt/myapp/app.py
Restart=on-failure
User=alex

[Install]
WantedBy=multi-user.target
`;
const nginx = (settings) => ({ 'nginx.service': { active: false, enabled: false, ...settings } });
export const SERVICE_FIXTURES = { systemd: {} };
export const STOPPED_FIXTURES = { systemd: {}, services: nginx({ enabled: true }) };
export const DISABLED_FIXTURES = { systemd: {}, services: nginx() };
export const UNIT_FIXTURES = { systemd: {}, files: {
  '/etc/systemd/system': [null, 'root'],
  '/home/alex/myapp.service': MYAPP_UNIT,
  '/usr/bin/python3': ['', 'root', 'rwxr-xr-x'],
  '/opt/myapp/app.py': ['print("My App started")\n', 'root'],
} };
const portError = 'bind() to 0.0.0.0:80 failed (98: Address already in use)';
const logEntry = (time, message, priority = 6, source = 'systemd[1]', boot = 0) =>
  ({ unit: 'nginx.service', time, message, priority, source, boot });
const aroundFailure = [
  logEntry('2026-11-24T18:44:00Z', 'Stopped nginx.service.', 6, 'systemd[1]', -1),
  logEntry('2026-11-25T09:12:00Z', 'Reloaded nginx.service.'),
  logEntry('2026-11-25T09:34:00Z', 'Starting nginx.service - A high performance web server...'),
  logEntry('2026-11-25T09:34:01Z', portError, 3, 'nginx[720]'),
  logEntry('2026-11-25T09:34:02Z', 'Failed to start nginx.service - A high performance web server.', 3),
];
export const JOURNAL_FIXTURES = {
  systemd: { restrictJournal: true, entries: aroundFailure },
  services: nginx({ failed: true, enabled: true }),
};
export const OUTAGE_FIXTURES = {
  systemd: { portHolder: 'test-web', restrictJournal: true, entries: aroundFailure },
  services: { ...nginx({ failed: true }), 'test-web.service': { active: true, enabled: false } },
  endpoints: { localhost: { address: '127.0.0.1', unit: 'nginx.service', body: 'OK' } },
};
const START_FIXTURES = {
  ...OUTAGE_FIXTURES,
  systemd: { portHolder: 'test-web' },
  services: { ...nginx({ enabled: true }), 'test-web.service': { active: false, enabled: false } },
};

const serviceNode = (label, sub, lane) => ({
  kind: 'service', ...basicsAt(DEVICES, lane), label, sub, s: 1.9, h: 1.02,
});
const nodes = {
  you: foundations.basics.nodes.you,
  shell: foundations.basics.nodes.shell,
  manager: { kind: 'proc', ...basicsAt(SYSTEM, .15), label: 'systemd', sub: 'PID 1', s: 1.85, h: 1.12 },
  nginx: serviceNode('nginx', '.service', -.05),
  myapp: serviceNode('myapp', '.service', -.05),
  listener: serviceNode('test-web', 'test listener', 2.7),
  unit: { ...commandFile('Unit file', DEVICES, -2.75), sub: '.service' },
  journal: { kind: 'log', ...basicsAt(DEVICES, 2.7), label: 'Journal', sub: 'systemd-journald', s: 1.9, h: 1.02 },
  target: { ...commandFile('Boot', DEVICES, -2.75), sub: 'multi-user.target' },
  symlink: { ...commandFile('Boot link', DEVICES, 2.7), sub: 'target.wants' },
};
const HOST_BAND = { ...basicsBand('service-host', 'SERVICES', 'hw', [5.04, 7.8], [-3.4, 4.9]), labelEnd: true };
const link = (from, to) => ({ from, to, heads: 'both' });
const note = (text, tone = 'green') => ({ text, tone });

function diagram(targets = [], { focus = targets.at(-1), tags = {}, states = {}, error = false } = {}) {
  const route = ['you', 'shell', 'manager', ...(focus ? [focus] : [])];
  const flows = error ? [rt(route, { kinds: [...route.slice(1).map(() => 'request'), ...route.slice(1).map(() => 'fail')] })] : lessonRoundTrip(route);
  const scene = commandsScene(['manager', ...targets], [link('shell', 'manager'), ...targets.map((id) => link('manager', id))],
    flows, { tags, states });
  return { ...scene, zones: targets.length ? [...scene.zones, HOST_BAND] : scene.zones };
}
const running = (pid) => diagram(['nginx'], { tags: pid ? { nginx: note('PID ' + pid) } : {} });
const stopped = () => diagram(['nginx'], {
  tags: { nginx: note('Inactive', 'amber') }, states: { nginx: 'down' },
});
const boot = (label, { linked = true, active = false } = {}) => diagram(['target', 'nginx', ...(linked ? ['symlink'] : [])], {
  focus: linked ? 'symlink' : 'nginx',
  tags: { [linked ? 'symlink' : 'nginx']: note(label, linked ? 'green' : 'amber') },
  states: active ? {} : { nginx: 'down' },
});
const journal = (label, error = false) => diagram(['nginx', 'journal'], {
  tags: { journal: note(label, error ? 'bad' : 'green') }, states: { nginx: 'down' }, error,
});
const unit = (label, active = false) => diagram(['unit', 'myapp'], {
  focus: active ? 'myapp' : 'unit', tags: { [active ? 'myapp' : 'unit']: note(label) }, states: active ? {} : { myapp: 'down' },
});
const shot = (label, text, scene, commands, select) => ({ label, text, scene, commands: [commands].flat(), select });
const story = (short, title, tag, body, service, fixtures, ...frames) => ({ short, title, tag, body, service, fixtures, frames });

const excerpts = {
  status: (lines) => lines.slice(0, 5),
  details: (lines) => lines.slice(4, 9),
  active: (lines) => lines.slice(2, 3),
  failedLog: (lines) => lines.filter((line) => /bind\(\)|Failed to start/.test(line)).slice(-2),
  journal: (lines) => lines.slice(-5),
  recent: (lines) => lines.slice(-3),
  unitInstall: (lines) => lines.filter((line) => /^\[Unit\]|^Description=|^After=|^\[Install\]|^WantedBy=/.test(line)),
  unit: (lines) => lines.filter((line) => /^# |^\[Service\]|^ExecStart=|^Restart=|^User=/.test(line)),
};
const inspectPID = 'systemctl show nginx -p MainPID --value';

const stories = [
  story('Services', 'How systemd manages services', 'problem', [
    'A <b>service</b> is a unit that tells systemd how to run or supervise a program. Many services run daemons such as nginx, sshd or cron without an open terminal. systemd is PID 1 on this host.',
    'A <b>process</b> is a running instance with a PID. A <b>unit</b> is a resource the manager tracks. Units include <code>.service</code>, <code>.socket</code>, <code>.timer</code>, <code>.target</code> and <code>.mount</code>. Services can start at boot, recover from failures and send logs to the journal.',
  ], 'nginx', SERVICE_FIXTURES,
  shot('Control tool', '<code>systemctl</code> is the command-line tool for controlling systemd.', commandsScene([], [], lessonRoundTrip(['you', 'shell'])), 'systemctl --version'),
  shot('PID 1', '<code>ps</code> identifies systemd as the first process on this host.', diagram([], { tags: { manager: note('System manager') } }), 'ps -p 1 -o pid,comm'),
  shot('Service units', 'List running service units. The first rows include cron and nginx.', diagram(['unit', 'nginx']), 'systemctl list-units --type=service --state=running | head -4'),
  shot('Main process', 'The nginx unit has a live main process, PID 640.', running(640), inspectPID)),

  story('systemctl status & stop', 'Read and stop a service', 'technique', [
    '<code>systemctl status nginx</code> shows which unit file was loaded, the current state, the main PID, the cgroup and recent log lines. The example uses ● for active, ○ for inactive and × for failed.',
    '<code>is-active</code> is a short state check for scripts. It exits 0 when active and 3 when inactive or failed. Read-only checks usually work as a normal user, while starting or stopping a system unit requires authorization.',
  ], 'nginx', SERVICE_FIXTURES,
  shot('Read status', 'The Loaded and Active rows show that nginx is enabled and running.', running(640), 'systemctl status nginx', excerpts.status),
  shot('Read details', 'Status includes tasks, memory, the cgroup and recent journal entries.', diagram(['nginx', 'journal'], { focus: 'nginx' }), 'systemctl status nginx', excerpts.details),
  shot('Check active', '<code>is-active</code> prints <b>active</b> and exits 0.', running(), 'systemctl is-active nginx'),
  shot('Permission denied', 'Alex can read status. The manager denies an unprivileged stop.', diagram(['nginx'], { error: true, tags: { nginx: note('Still active') } }), 'systemctl stop nginx'),
  shot('Stop nginx', 'The privileged stop changes Active to <b>inactive (dead)</b>.', stopped(), ['sudo systemctl stop nginx', 'systemctl status nginx'], excerpts.active),
  shot('Check exit code', '<code>is-active</code> reports <b>inactive</b> and exits 3.', stopped(), 'systemctl is-active nginx')),

  story('start & restart', 'Start, reload or restart nginx', 'tradeoff', [
    '<code>start</code> launches a stopped service. <code>restart</code> stops and starts it, replacing the main process and potentially interrupting connections. <code>try-restart</code> only acts when it is already running.',
    'A supported <code>reload</code> applies configuration without replacing the main process. Run <code>sudo nginx -t</code> before reloading, then check status. <code>reload-or-restart</code> falls back to a restart when reload is unavailable.',
  ], 'nginx', START_FIXTURES,
  shot('Start', 'Start nginx and read its new main PID, 721.', running(721), ['sudo systemctl start nginx', inspectPID]),
  shot('Check config', 'Nginx confirms the configuration passes its test.', diagram(['unit', 'nginx'], { focus: 'unit', tags: { unit: note('Syntax OK') } }), 'sudo nginx -t'),
  shot('Reload', 'Reload the checked configuration. The main PID stays 721.', running(721), ['sudo systemctl reload nginx', inspectPID]),
  shot('Restart', 'Restart replaces the main process. The PID changes to 722.', running(722), ['sudo systemctl restart nginx', inspectPID]),
  shot('Port taken', 'Stop nginx. In the lab, the disposable test listener now occupies port 80.', diagram(['nginx', 'listener'], { states: { nginx: 'down' }, tags: { listener: note('Port 80') } }), ['sudo systemctl stop nginx', 'sudo systemctl start test-web']),
  shot('Failed start', 'Nginx cannot bind port 80. Systemd reports a failed start.', diagram(['nginx', 'listener'], { focus: 'nginx', error: true, states: { nginx: 'down' }, tags: { nginx: note('Start failed', 'bad') } }), 'sudo systemctl start nginx')),

  story('enable vs start', 'Separate running now from boot', 'tradeoff', [
    '<code>start</code> runs the service now. <code>enable</code> installs a symlink so the configured target requests it when activated, usually at boot. Enabled units can still be stopped now. Disabled units can still be started manually or pulled in by a dependency.',
    '<code>enable --now</code> both enables and starts. <code>disable</code> removes enablement links and leaves the current process alone unless you add <code>--now</code>. A <b>mask</b> blocks activation entirely until you unmask it.',
  ], 'nginx', DISABLED_FIXTURES,
  shot('Disabled and stopped', 'Initially nginx is disabled and has no running process.', boot('Disabled', { linked: false }), 'systemctl is-enabled nginx'),
  shot('Disabled and running', 'Start nginx now. The boot check still reports disabled.', boot('Running now', { linked: false, active: true }), ['sudo systemctl start nginx', 'systemctl is-enabled nginx']),
  shot('Enabled and running', 'Enablement creates the target’s symlink to the unit file.', boot('Wants link', { active: true }), ['sudo systemctl enable nginx', `readlink ${BOOT_LINK}`]),
  shot('Enabled and stopped', 'Stop nginx. Its boot link persists, so the target can start it again.', boot('Still enabled'), ['sudo systemctl stop nginx', 'systemctl is-enabled nginx']),
  shot('Enable and start', '<code>--now</code> also starts the enabled service. The runtime check is active.', boot('Active at once', { active: true }), ['sudo systemctl enable --now nginx', 'systemctl is-active nginx']),
  shot('Mask and check', 'A mask blocks new starts until removed. Here <code>--now</code> also stops nginx.', boot('Masked', { linked: false }), ['sudo systemctl mask --now nginx', 'systemctl is-enabled nginx'])),

  story('journalctl -u', 'Find a service error in the journal', 'technique', [
    'The systemd journal stores structured records in binary files. <code>journalctl -u nginx</code> filters them by unit. Use <code>-n 20</code> for the latest twenty lines or <code>-f</code> to follow live output, then press Ctrl+C to stop.',
    'Combine filters such as <code>--since "10 min ago"</code>, <code>-p err</code> and <code>-b</code> for this boot. <code>--no-pager</code> writes directly to the terminal, and <code>-o short-iso</code> shows timestamps with offsets. System journal access typically requires sudo or an authorized group such as <code>systemd-journal</code>.',
  ], 'nginx', JOURNAL_FIXTURES,
  shot('Select unit', 'Filter to nginx. The latest lines show its last startup attempt.', journal('Unit: nginx'), 'sudo journalctl -u nginx', excerpts.journal),
  shot('Limit lines', '<code>-n 4</code> keeps only the four newest records.', journal('Latest 4 records'), 'sudo journalctl -u nginx -n 4'),
  shot('Choose time range', 'Keep entries from the last ten minutes.', journal('Last 10 minutes'), 'sudo journalctl -u nginx --since "10 min ago"', excerpts.recent),
  shot('Read errors', 'This boot’s errors show that port 80 was already in use.', journal('Port 80 in use', true), 'sudo journalctl -u nginx -p err -b --no-pager', excerpts.failedLog),
  shot('ISO timestamps', 'Print the last two lines with their date and UTC offset.', journal('ISO timestamps'), 'sudo journalctl -u nginx -n 2 -o short-iso')),

  story('Unit files', 'Install a local service unit', 'technique', [
    'Packages install unit files under <code>/lib/systemd/system</code> or <code>/usr/lib/systemd/system</code>. A same-named administrator unit under <code>/etc/systemd/system</code> takes precedence. Prefer <code>systemctl edit nginx</code> for a small override on a package unit.',
    'Use <code>[Unit]</code> to describe the unit and order it after <code>network.target</code>. <code>After=</code> sets order when both units are started. <code>Requires=</code> pulls in a dependency. In <code>[Service]</code>, run the program as <code>alex</code> and retry on failure. In <code>[Install]</code>, <code>WantedBy=</code> selects the target that gets the enablement link.',
  ], 'myapp', UNIT_FIXTURES,
  shot('Check current state', 'The manager has no myapp unit yet.', unit('Unit missing'), 'systemctl status myapp'),
  shot('Install and verify', 'Copy the local unit to <code>/etc</code> and verify its definition.', unit('Unit verified'), [`sudo cp myapp.service ${UNIT_PATH}`, `systemd-analyze verify ${UNIT_PATH}`]),
  shot('Reload systemd', 'Reload the manager so it sees the new file. The app stays inactive.', unit('Definition loaded'), ['sudo systemctl daemon-reload', 'systemctl status myapp'], excerpts.active),
  shot('Read the unit', '<code>systemctl cat</code> shows the file and its Python startup settings.', unit('Service settings'), 'systemctl cat myapp', excerpts.unit),
  shot('Read boot settings', 'The unit orders startup after the network target and is wanted by multi-user.target.', unit('WantedBy target'), 'systemctl cat myapp', excerpts.unitInstall),
  shot('Enable and launch', 'Start myapp now and have the boot target request it later.', unit('App running', true), ['sudo systemctl enable --now myapp', 'systemctl is-active myapp', 'systemctl is-enabled myapp'])),

  story('Recap', 'Restore a failed web service', 'recap', [
    'The website is down. Check <code>systemctl status nginx</code> first. Then use <code>journalctl -u nginx -n 20</code> to find the startup error. This lab has a known test listener on port 80.',
    'Confirm the listener’s identity before stopping it. Start nginx again, enable it for the boot target, verify both states, then use <code>curl -I localhost</code> to check the HTTP response.',
  ], 'nginx', OUTAGE_FIXTURES,
  shot('Check failure', 'The status check reports nginx is in a failed state.', diagram(['nginx'], { states: { nginx: 'down' }, tags: { nginx: note('Failed', 'bad') } }), 'systemctl status nginx', excerpts.status),
  shot('Find the cause', 'The journal says nginx could not bind to port 80.', journal('Port 80 in use', true), 'sudo journalctl -u nginx -n 20', excerpts.failedLog),
  shot('Free port 80', 'Confirm and stop the lab’s test listener to free the port.', diagram(['nginx', 'listener'], { states: { nginx: 'down', listener: 'down' }, tags: { listener: note('Stopped') } }), ['systemctl status test-web', 'sudo systemctl stop test-web'], excerpts.active),
  shot('Restore service', 'Start nginx again and enable it for the boot target.', boot('Boot link', { active: true }), ['sudo systemctl start nginx', 'sudo systemctl enable nginx']),
  shot('Check both states', 'The unit is active now and enabled for boot.', boot('Enabled', { active: true }), 'systemctl is-active nginx && systemctl is-enabled nginx'),
  shot('Check HTTP', 'The local HTTP listener replies <b>200 OK</b>.', diagram(['nginx'], { tags: { nginx: note('HTTP 200 OK') } }), 'curl -I localhost')),
];

function runFrame(shell, service, frame) {
  const lines = frame.commands.flatMap((command) => {
    const { out, err, code } = shell.run(command);
    const output = out ? out.split('\n') : [];
    const errors = err ? err.split('\n').map((line) => code ? '! ' + line : line) : [];
    return ['$ ' + command, ...(frame.select ? frame.select(output) : output), ...errors];
  });
  const { active, failed } = shell.state.units[service + '.service'] ?? {};
  const code = shell.state.lastCode;
  return {
    lines: lines.slice(0, 6),
    cmd: frame.commands.at(-1),
    service: service + '.service',
    state: active ? good('active') : failed ? bad('failed') : warn('inactive'),
    exit: code ? bad(String(code)) : good('0'),
  };
}

const steps = withGuides('services', stories.map(({ service, fixtures, frames, ...step }) => {
  const shell = createShell({ fixtures });
  const [first, ...reveals] = frames.map((frame, index) => {
    const { cmd, lines, ...metrics } = runFrame(shell, service, frame);
    return { ...commandBeat(index + 1, frame.label, frame.text, frame.scene, cmd, lines, metrics), after: index * 3100 };
  });
  const { lines, after, beatLabel, ...opening } = first;
  return {
    ...step, ...opening, panels: [term(lines)], route: 'straight', fixedCamera: true,
    reveal: transcriptBeats(...reveals), beatLabels: [beatLabel, ...reveals.map((beat) => beat.beatLabel)],
  };
}));

export const services = {
  diagram: 'landscape', gridFade: true,
  subtitle: 'Run and supervise services, configure boot behaviour, and diagnose failures from the journal.',
  level: 'Beginner', minutes: 14,
  metrics: [
    { id: 'cmd', label: 'Command', icon: 'terminal' },
    { id: 'service', label: 'Service', icon: 'cog' },
    { id: 'state', label: 'State', icon: 'zap' },
    { id: 'exit', label: 'Exit code', icon: 'check' },
  ],
  legend: LEGEND, nodes, steps,
  learn: [
    'Distinguish processes from the units systemd manages', 'Read service status and verify a stop',
    'Choose between starting, reloading and restarting', 'Control boot enablement separately from runtime',
    'Filter the journal to diagnose a service failure', 'Verify, install and enable a local unit file',
    'Restore a failed web service and verify HTTP',
  ].map((text, at) => ({ text, at })),
};

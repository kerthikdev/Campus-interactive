import foundations, {
  basicsAt, basicsBand, SYSTEM, DEVICES, commandFile, commandBeat, commandsScene,
  transcriptBeats, lessonRoundTrip, withGuides,
} from './ch01-foundations.js';
import { LEGEND, bad, good, warn, rt, term } from './_kit.js';
import { CLEAN_WEB, NGINX_VERSION, PIN_NGINX } from './_package-guides.js';
import { createShell } from '../shell/engine.js';

export const FRESH_APT = { packageManager: {} };
export const READY_APT = { packageManager: { index: true } };
export const PENDING_APT = { ...FRESH_APT, packages: {
  curl: '8.5.0-2ubuntu10', openssl: '3.0.13-0ubuntu3', 'lab-agent': '1.0-1', 'lab-agent-compat': '1.0-1',
} };
export const INSTALLED_NGINX = {
  packageManager: { index: true, automatic: ['nginx-common'], cached: { nginx: NGINX_VERSION, htop: '3.2.2-1' } },
  packages: { nginx: NGINX_VERSION, 'nginx-common': NGINX_VERSION },
  files: { '/var/www/html/student.html': 'Student’s web page\n' },
};
export const ROCKY_PACKAGES = {
  packageManager: { family: 'rpm', archives: { '/tmp/nginx.rpm': 'nginx' } },
  packages: { curl: '7.76.1-29.el9' },
};
export const LOCAL_DEB = { packageManager: { index: true, archives: { '/tmp/nginx.deb': 'nginx' } } };

const node = (kind, label, sub, lane) => ({
  kind, ...basicsAt(DEVICES, lane), label, sub, s: 1.88, h: 1.04,
});
const nodes = {
  you: foundations.basics.nodes.you,
  shell: foundations.basics.nodes.shell,
  manager: { kind: 'pkg', ...basicsAt(SYSTEM, .15), label: 'APT', sub: 'resolves deps', s: 1.86, h: 1.1 },
  mirror: node('server', 'Mirror', 'repository', -2.75),
  index: { ...commandFile('Index', DEVICES, -.05), sub: 'package lists' },
  archive: { ...commandFile('Archive', DEVICES, 2.7), sub: 'download' },
  dependency: node('pkg', 'Dependency', 'required package', -2.75),
  system: node('dir', 'System', 'installed files', -.05),
  database: node('log', 'Database', 'package records', 2.7),
  config: { ...commandFile('Config', DEVICES, -2.75), sub: '/etc/nginx' },
};
const PACKAGE_BAND = { ...basicsBand('package-state', 'PACKAGES', 'hw', [5.04, 7.8], [-3.4, 4.9]), labelEnd: true };
const edge = (from, to) => ({ from, to, heads: 'both' });
const note = (text, tone = 'green') => ({ text, tone });

function diagram(targets, { focus = targets.at(-1), tags = {}, states = {}, labels = {}, error = false } = {}) {
  const path = ['you', 'shell', 'manager', ...(focus ? [focus] : [])];
  const kinds = [...path.slice(1).map(() => 'request'), ...path.slice(1).map(() => 'fail')];
  const flows = error ? [rt(path, { kinds })] : lessonRoundTrip(path);
  const scene = commandsScene(['manager', ...targets], [edge('shell', 'manager'), ...targets.map((name) => edge('manager', name))],
    flows, { tags, states, labels });
  return { ...scene, zones: targets.length ? [...scene.zones, PACKAGE_BAND] : scene.zones };
}
const catalog = (label, focus = 'index', error = false) => diagram(['mirror', 'index'], {
  focus, tags: { [focus]: note(label, error ? 'bad' : 'green') }, error,
});
const transaction = (label, tone = 'green') => diagram(['dependency', 'system', 'archive'], {
  focus: 'system', tags: { archive: note(label, tone) }, states: tone === 'amber' ? { system: 'dim' } : {},
});
const record = (label) => diagram(['system', 'database'], { tags: { database: note(label) } });
const config = (label, removed = false) => diagram(['config', 'system', 'database'], {
  focus: 'config', tags: { config: note(label, removed ? 'amber' : 'green') },
  states: removed ? { config: 'down', system: 'dim' } : { system: 'dim' },
});
const rpmScene = (targets, focus, text, error = false) => diagram(targets, {
  focus, labels: { manager: 'DNF' }, tags: { [focus]: note(text, error ? 'bad' : 'green') }, error,
});
const cliScene = () => commandsScene([], [], lessonRoundTrip(['you', 'shell']));
const shot = (label, text, scene, commands, excerpt) => ({ label, text, scene, commands: [commands].flat(), excerpt });
const story = (short, title, tag, body, subject, fixtures, ...frames) => ({ short, title, tag, body, subject, fixtures, frames });
const match = (pattern) => (lines) => lines.filter((line) => pattern.test(line));
const notePath = '/etc/apt/sources.list.d/ubuntu.sources';

const stories = [
  story('Packages', 'How packages reach your system', 'problem', [
    'A package bundles software files, a version, dependency metadata, and sometimes scripts that run during installation or removal. A repository publishes packages and an index that lists what is available.',
    'Ubuntu and Debian use <b>APT</b> with <b>dpkg</b> and <code>.deb</code> archives. Fedora, RHEL and Rocky use <b>DNF</b> with <b>RPM</b> and <code>.rpm</code>. Package managers use trusted repository metadata, resolve dependencies and track installed files. A standalone binary often lacks this update and dependency tracking. Use <code>sudo</code> when changing system packages.',
  ], 'nginx', READY_APT,
  shot('Distro', 'Identify the distribution before choosing a package tool.', cliScene(), 'cat /etc/os-release | head -1'),
  shot('Package tool', 'APT is the high-level tool on this Ubuntu host.', diagram([]), 'apt --version'),
  shot('Trusted source', 'The source definition names a repository and its trusted keyring.', catalog('Signed metadata', 'mirror'), 'cat ' + notePath),
  shot('Package metadata', 'The local index shows nginx and the exact matching nginx-common version.', catalog('Dependencies'), 'apt show nginx'),
  shot('Local installer', 'dpkg is the lower-level tool APT uses to unpack and configure Debian packages.', record('dpkg database'), 'dpkg --version')),

  story('apt update & upgrade', 'Refresh the index, then upgrade', 'tradeoff', [
    '<code>sudo apt update</code> fetches and verifies repository metadata. It changes the local package lists and leaves installed versions alone. Then <code>apt list --upgradable</code> shows the candidates. Refresh the index before installing or upgrading.',
    '<code>sudo apt upgrade</code> applies eligible updates and can install new dependencies. It keeps installed packages in place. <code>full-upgrade</code> may remove packages to complete the update. Review that plan before using <code>-y</code>, which automatically confirms ordinary prompts.',
  ], 'System', PENDING_APT,
  shot('Lock denied', 'Updating requires permission to write APT’s lists and acquire their lock.', catalog('Permission denied', 'index', true), 'apt update'),
  shot('Refresh lists', 'APT refreshes the index. The installed package count stays the same.', catalog('Lists refreshed'), 'sudo apt update'),
  shot('Compare versions', 'The index offers updates for curl, OpenSSL and the sample agent.', catalog('3 candidates'), 'apt list --upgradable'),
  shot('Keep a package back', 'Upgrade updates curl and OpenSSL. It keeps the agent back because upgrading it would remove a package.', record('1 kept back'), 'sudo apt upgrade -y'),
  shot('Resolve the conflict', 'Full-upgrade replaces the lab agent and removes its obsolete compatibility package.', record('1 removed'), 'sudo apt full-upgrade -y'),
  shot('Recheck the list', 'The empty upgrade list shows the updated lab is caught up.', catalog('Up to date'), 'apt list --upgradable')),

  story('apt install', 'Find, inspect and install nginx', 'technique', [
    'Use <code>apt search</code> to find names and <code>apt show</code> to read the candidate version, description and dependencies. Use <code>apt-cache policy nginx</code> to compare the installed and candidate versions. If APT cannot locate a package, check the spelling, refresh the index, and check <code>/etc/apt/sources.list</code> or the files in <code>sources.list.d</code>.',
    'APT resolves dependencies before dpkg writes files and updates its database. The <code>name=version</code> form selects a specific available build. Some Debian-family packages start a service during installation, depending on site policy. Verify with <code>which nginx</code>, <code>nginx -v</code> and <code>dpkg -l</code>.',
  ], 'nginx', READY_APT,
  shot('Find the name', 'Search the cached index for nginx and related packages.', catalog('Search results'), 'apt search nginx'),
  shot('Read dependencies', 'Inspect the exact version and dependency before installing.', catalog('Requires common'), 'apt show nginx'),
  shot('Wrong name', 'An unavailable package name produces exit code 100.', catalog('Name not found', 'index', true), 'sudo apt install nginx-missing'),
  shot('Preview plan', 'Simulate the transaction. Nginx and nginx-common are selected without writing files.', transaction('.deb plan', 'amber'), 'apt -s install nginx',
    match(/^The following additional|^  nginx-common|^The following NEW|^Need to get/)),
  shot('Install a version', 'Install the pinned build and its dependency. This lab accepts the default confirmation.', transaction('.deb installed'), PIN_NGINX,
    match(/^The following NEW|^  nginx-common nginx|^Need to get|^Do you want|^Setting up nginx \(/)),
  shot('Verify install', 'Check the executable path and both installed records.', record('2 installed'), ['which nginx', 'dpkg -l | grep nginx'])),

  story('remove & purge', 'Remove packages and clear configuration', 'technique', [
    '<code>apt remove</code> removes installed files and can leave managed configuration behind. <code>apt purge</code> also removes managed conffiles for the named packages. On Ubuntu this nginx configuration belongs to <code>nginx-common</code>. Inspect paths with <code>dpkg -L</code> and check ownership with <code>dpkg -S</code>.',
    '<code>apt autoremove</code> removes automatically installed dependencies that nothing needs. <code>apt autoclean</code> drops downloads that can no longer be fetched. <code>apt clean</code> empties the download cache. The sample web page under <code>/var/www</code> is user data and remains after the package changes.',
  ], 'nginx', INSTALLED_NGINX,
  shot('Find owned files', 'The executable belongs to nginx. Its main configuration belongs to nginx-common.', record('Two owners'),
    ['dpkg -S /usr/sbin/nginx', 'dpkg -S /etc/nginx/nginx.conf']),
  shot('Remove nginx', 'The executable is removed. The configuration is still there.', config('Config remains'), ['sudo apt remove nginx', 'ls /etc/nginx']),
  shot('Remove orphan', 'Autoremove removes nginx-common. Its rc record shows residual conffiles.', config('Residual files'),
    ['sudo apt autoremove', 'dpkg -l nginx-common'], match(/^Removing |^rc  /)),
  shot('Purge conffiles', 'Purge the configuration owner. The lab’s now-empty config directory disappears.', config('Config cleared', true),
    ['sudo apt purge nginx nginx-common', 'ls /etc/nginx']),
  shot('Clear downloads', 'Clean the archive cache. Package state and the student’s web page stay intact.', diagram(['archive', 'system'], {
    focus: 'archive', tags: { archive: note('Cache cleared') },
  }), ['sudo apt clean', 'ls /var/cache/apt/archives', 'cat /var/www/html/student.html'])),

  story('dnf, rpm & dpkg', 'Manage packages on Rocky Linux', 'technique', [
    'DNF refreshes repository metadata as needed and resolves dependencies. Use <code>dnf search</code>, <code>dnf info</code>, and <code>dnf provides</code> to inspect packages. <code>dnf install</code>, <code>dnf upgrade</code>, <code>dnf remove</code>, and <code>dnf list installed</code> are its everyday operations.',
    'Use <code>rpm -qa</code>, <code>-qi</code>, <code>-ql</code>, and <code>-qf</code> to inspect the RPM database. <code>rpm -ivh file.rpm</code> installs a local RPM without fetching missing dependencies. On Debian, <code>dpkg -i file.deb</code> can leave missing dependencies for <code>sudo apt -f install</code> to resolve. Snap and Flatpak are separate package systems.',
  ], 'nginx', ROCKY_PACKAGES,
  shot('Check updates', 'DNF finds a curl update. Exit 100 means updates are available.', rpmScene(['mirror', 'index'], 'index', 'Update available'), 'sudo dnf check-update'),
  shot('Read RPM details', 'DNF shows the upstream version and the distribution release separately.', rpmScene(['mirror', 'index'], 'mirror', 'Rocky repository'), 'dnf info nginx'),
  shot('Try local RPM', 'RPM stops because the required dependency is missing.', rpmScene(['dependency', 'archive'], 'archive', 'Dependency missing', true), 'sudo rpm -ivh /tmp/nginx.rpm'),
  shot('Install with DNF', 'DNF resolves nginx-filesystem and installs both RPMs.', rpmScene(['dependency', 'system', 'archive'], 'system', 'Dependencies installed'), 'sudo dnf install -y nginx'),
  shot('Find RPM owner', 'The RPM database lists files and identifies the package that owns the nginx executable.', rpmScene(['system', 'database'], 'database', 'RPM database'),
    ['rpm -ql nginx', 'rpm -qf /usr/sbin/nginx']),
  shot('Review transaction', 'Query installed nginx RPMs and compare them with the DNF transaction history.', rpmScene(['system', 'database'], 'database', 'History recorded'),
    ['rpm -qa | grep nginx', 'dnf history'])),

  story('Recap', 'Set up and retire a web server', 'recap', [
    'On a fresh Ubuntu lab host, update the index and inspect nginx before installing it. Then check both the binary’s version and the service state. The install starts the service on this host.',
    'When the exercise ends, purge nginx and remove unused dependencies. Confirm that nginx itself is gone with <code>dpkg -l nginx</code>. Check configuration ownership separately when cleaning residual files. Next, use <b>Disk Management</b> to inspect storage.',
  ], 'nginx', FRESH_APT,
  shot('Refresh', 'Start with fresh package lists on the new host.', catalog('Index ready'), 'sudo apt update'),
  shot('Inspect', 'Read the nginx version and dependency before installing.', catalog('Candidate ready'), 'apt show nginx'),
  shot('Install', 'APT installs the server and the required common files.', transaction('Installed .deb'), 'sudo apt install -y nginx',
    match(/^The following NEW|^  nginx-common nginx|^Need to get|^Setting up nginx/)),
  shot('Verify service', 'The installed binary reports its version and systemd shows nginx running.', record('Service active'),
    ['nginx -v', 'systemctl status nginx'], match(/^[●○×]|^     Active:/)),
  shot('Retire nginx', 'Purge nginx, then autoremove unused dependencies if purge succeeds.', config('Server removed'),
    CLEAN_WEB, match(/^Removing |^Purging |^0 upgraded/)),
  shot('Check the record', 'The exact package lookup reports that nginx is absent.', diagram(['database'], {
    tags: { database: note('nginx absent', 'amber') },
  }), 'dpkg -l nginx')),
];

function runFrame(shell, frame, name) {
  const lines = frame.commands.flatMap((command) => {
    const { out, err, code } = shell.run(command);
    const output = out?.split('\n').filter(Boolean) ?? [];
    const errors = err?.split('\n').map((line) => code ? '! ' + line : line) ?? [];
    return ['$ ' + command, ...(frame.excerpt ? frame.excerpt(output) : output), ...errors];
  });
  const code = shell.state.lastCode;
  return {
    cmd: frame.commands.at(-1), lines: lines.slice(0, 6), package: name,
    installed: String(Object.keys(shell.state.packages).length),
    exit: code ? code === 100 && frame.commands[0] === 'sudo dnf check-update' ? warn('100') : bad(String(code)) : good('0'),
  };
}

const steps = withGuides('packages', stories.map(({ fixtures, frames, subject, ...step }) => {
  const shell = createShell({ fixtures });
  const [first, ...reveals] = frames.map((frame, index) => {
    const { cmd, lines, ...metrics } = runFrame(shell, frame, subject);
    return { ...commandBeat(index + 1, frame.label, frame.text, frame.scene, cmd, lines, metrics), after: index * 3100 };
  });
  const { lines, after, beatLabel, ...opening } = first;
  const terminalName = fixtures.packageManager.family === 'rpm' ? 'bash · Rocky Linux' : 'bash · Ubuntu';
  return {
    ...step, ...opening, panels: [term(lines, { title: terminalName })], route: 'straight', fixedCamera: true,
    reveal: transcriptBeats(...reveals).map((frame) => ({
      ...frame, panels: frame.panels.map((panel) => ({ ...panel, title: terminalName })),
    })),
    beatLabels: [beatLabel, ...reveals.map((beat) => beat.beatLabel)],
  };
}));

export const packages = {
  diagram: 'landscape', gridFade: true,
  subtitle: 'Find, verify, install, and remove packages on Ubuntu and Rocky Linux.',
  level: 'Beginner', minutes: 14,
  metrics: [
    { id: 'cmd', label: 'Command', icon: 'terminal' },
    { id: 'package', label: 'Package', icon: 'package' },
    { id: 'installed', label: 'Installed count', icon: 'list' },
    { id: 'exit', label: 'Exit code', icon: 'check' },
  ],
  legend: LEGEND, nodes, steps,
  learn: [
    'Trace a package from a trusted repository to the installed database',
    'Refresh package metadata and compare upgrade plans',
    'Preview and verify a version-specific nginx installation',
    'Remove a package, purge configuration and clean downloads',
    'Use DNF and the RPM database on a Rocky Linux host',
    'Install, verify and retire a small web server',
  ].map((text, at) => ({ text, at })),
};

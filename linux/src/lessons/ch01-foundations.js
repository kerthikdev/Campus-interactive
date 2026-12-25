import { rt, go, bad, warn, good, term, YOU, SHELL, KERNEL, LEGEND } from './_kit.js';
import { FOUNDATION_GUIDES } from './_foundation-guides.js';

function withGuides(id, steps) {
  return steps.map(step => {
    const guide = FOUNDATION_GUIDES[id][step.short];
    const metrics = { ...step.metrics };
    if (!step.overviewMap && (!metrics.cmd || metrics.cmd === '—')) metrics.cmd = Object.keys(guide.commandGuide)[0];
    if (metrics.exit === '—') metrics.exit = warn('—');
    return { ...step, ...guide, metrics };
  });
}

// ---------------------------------------------------------------- Linux Basics: layout + steps 2–6
// Columns follow the command from left to right. Lanes set vertical positions.
const lay = (c, d = 0) => ({ x: c + d, y: d - c });
const LANE = 3;
const SCREEN = -.12;
const SHELL_COL = 2;
const SYSTEM = 4;
const DEVICES = 6;
const userNode = { ...YOU, ...lay(SCREEN), s: 1.95 };
const shellNode = { ...SHELL, ...lay(SHELL_COL), s: 1.75, h: 1.05 };
const band = (id, label, tone, columns, span = [-5, 4.8]) =>
  ({ id, label, tone, band: columns, span, axis: 'horizontal' });
const BASICS_COLUMN_SPACING = 1.52;
const basicsAt = (column, lane = 0) => lay(column * BASICS_COLUMN_SPACING, lane);
const basicsBand = (id, label, tone, columns, span) =>
  band(id, label, tone, columns.map(column => column * BASICS_COLUMN_SPACING), span);
const BANDS = {
  user: basicsBand('b-user', 'USER SPACE', 'user', [1.03, 2.97]),
  kernel: basicsBand('b-kernel', 'KERNEL SPACE', 'kernel', [3.04, 4.96]),
  hw: basicsBand('b-hw', 'HARDWARE', 'hw', [5.04, 6.95]),
  deb: basicsBand('b-deb', 'DEBIAN · apt', 'deb', [1.03, 2.97], [4.25, 5.6]),
  rh: basicsBand('b-rh', 'RPM FAMILY · dnf', 'rh', [5.04, 6.95], [4.25, 5.6]),
};

// This step owns the entire concept-to-command sequence, including the final mistake.
function linuxOverview() {
  const hardware = ['ovHw'];
  const kernel = ['ovKernel', ...hardware];
  const users = ['you', 'shell', ...kernel];
  const distro = [...users, 'ovTools'];
  const running = [...distro, 'ovUname'];
  const platform = { from: 'ovKernel', to: 'ovHw', heads: 'both' };
  const launch = [{ from: 'you', to: 'shell', label: 'uname -r' }, { from: 'shell', to: 'ovUname', label: 'starts' }];
  const bands = [
    basicsBand('overview-user', 'USER SPACE', 'user', [-.8, 4.8], [-2, 2.3]),
    basicsBand('overview-kernel', 'KERNEL SPACE', 'kernel', [5.12, 6.85], [-2, .95]),
    basicsBand('overview-hardware', 'HARDWARE', 'hw', [5.12, 6.85], [1.35, 3.9]),
  ];
  const distribution = basicsBand('overview-distro', 'Ubuntu 24.04 · Linux kernel + GNU tools + apps', 'overview-distro', [1.1, 6.85], [-3.95, .95]);
  const release = '6.8.0-45-generic';
  const errors = ["! uname: unrecognized option '--release'", "Try 'uname --help' for more information."];
  const frame = (caption, show, layer, scene = {}) => ({
    caption, show, edges: [], flows: [], zones: [], badges: {},
    panels: [term(['# No command yet'])], metrics: { cmd: '—', layer, result: warn('—') }, ...scene,
  });
  const command = (cmd, layer, result, output = []) => ({
    metrics: { cmd, layer, result }, panels: [term(['$ ' + cmd, ...output])],
  });
  return {
    short: 'Overview', title: 'Linux at a glance', tag: 'setup',
    overviewSubtitle: 'What Linux is, the layers of a Linux system, and how one command travels through them.',
    body: [
      '<b>Linux</b> is a <b>kernel</b>, the core program that controls the hardware. It shares the CPU, memory and devices between running programs.',
      'An <b>operating system</b> includes the kernel and tools. A <b>shell</b>, such as Bash, reads your commands and starts programs. A <b>distribution</b> packages the kernel, tools and apps for installation. Examples include Ubuntu, Debian, Fedora and RHEL. People use “Linux” for both the kernel and the system they install.',
    ],
    callout: { type: 'key', text: 'You type a command. The <b>shell</b> starts a <b>program</b>. A <b>system call</b> is how the program asks the <b>kernel</b> for help. The kernel manages <b>hardware</b>, the computer’s physical parts. For this command, it returns its own release. The program prints it in your terminal.' },
    overviewWhere: 'Linux runs on web servers, cloud virtual machines, routers, embedded devices and supercomputers. Linux containers share a Linux kernel. Android uses the Linux kernel with a different set of system tools. In DevOps, you’ll often work on Linux servers.',
    overviewMap: [
      'See the whole system and follow a command.',
      'See how the kernel shares CPU, memory and devices.',
      'Follow what Bash does when you type a command.',
      'Learn how programs ask the kernel for help.',
      'See how distributions package a system for installation.',
      'Explore how Linux exposes devices through files.',
      'See what different users are allowed to do.',
      'Put the layers together and trace a command.',
    ],
    overviewMistake: "GNU <code>uname --release</code> exits with status 1. It prints “uname: unrecognized option '--release'” and suggests <code>uname --help</code>. Use <code>uname -r</code> or <code>uname --kernel-release</code>. The program checks its options before asking the kernel.",
    route: 'straight',
    beatLabels: ['Hardware', 'Kernel', 'Programs & shell', 'Distribution', 'Run a command', 'System call', 'Answer', 'Common mistake'],
    ...frame('Every computer has hardware: CPU, memory, disks and network.', hardware, 'Hardware'),
    reveal: [
      { after: 2600, ...frame('Linux is the kernel. It controls the hardware and shares it between programs.', kernel, 'Kernel', { edges: [platform] }) },
      { after: 5200, ...frame('Programs and the shell run in user space. They ask the kernel to access devices.', users, 'User space', { zones: bands, edges: [platform] }) },
      { after: 7800, ...frame('A distribution bundles the kernel and tools so you can install them together.', distro, 'Distribution', { zones: [distribution, ...bands], edges: [platform] }) },
      { after: 10400, ...frame('You type uname -r. Bash starts the uname program.', running, 'Shell', {
        zones: bands, edges: launch, flows: [go(['you', 'shell', 'ovUname'])], ...command('uname -r', 'Shell', warn('—')),
      }) },
      { after: 13600, ...frame('The program uses the uname() system call to ask the kernel for its release.', running, 'Kernel', {
        zones: bands, edges: [{ from: 'ovUname', to: 'ovKernel', label: 'uname()' }], flows: [go(['ovUname', 'ovKernel'])], ...command('uname -r', 'Kernel', warn('—')),
      }) },
      { after: 16800, ...frame('The program prints the answer. Bash shows the prompt again.', running, 'Terminal', {
        zones: bands, edges: [{ from: 'ovKernel', to: 'ovUname' }, { from: 'ovUname', to: 'you' }],
        flows: [go(['ovKernel', 'ovUname', 'you'], 'response')], ...command('uname -r', 'Terminal', good(release), [release, '# Example output']),
      }) },
      { after: 20000, ...frame('Wrong option: uname stops before it asks the kernel.', ['you', 'shell', 'ovUname'], 'Program', {
        edges: [{ from: 'you', to: 'shell', label: 'uname --release' }, launch[1]],
        badges: { ovUname: { text: 'Invalid option', tone: 'bad' } },
        ...command('uname --release', 'Program', bad('Exit 1'), errors),
      }) },
    ],
  };
}

const fan = (from, ids, o = {}) => ids.map((to) => ({ from, to, heads: 'both', ...o }));
const commandLink = (from, to, label, options) => ({ from, to, label, ...options });
const terminalToShell = commandLink('you', 'shell');
const shellToKernel = commandLink('shell', 'kernel');
const shellPath = ['you', 'shell'];
const kernelPath = [...shellPath, 'kernel'];

function basicsFrame(caption, show, cmd, layer, result, { output = [], ...scene } = {}) {
  return {
    caption, show, edges: [], flows: [], zones: [], states: {}, tags: {}, badges: {}, labels: {},
    metrics: { cmd, layer, result },
    panels: [term([`$ ${cmd}`, ...output])],
    ...scene,
  };
}

function basicsStory(guide, problem, beats) {
  return {
    ...guide,
    ...problem,
    route: 'straight',
    fixedCamera: true,
    reveal: beats.map((beat, index) => ({ after: (index + 1) * 2600, ...beat })),
  };
}

function basicsKernel() {
  const command = 'nproc && free -h | grep Mem';
  const frame = (caption, show, layer, result, scene) => basicsFrame(caption, show, command, layer, result, scene);
  const cpuLink = commandLink('kernel', 'cpu', 'CPU count', { heads: 'both' });
  const memoryLink = commandLink('kernel', 'ram', 'meminfo', { heads: 'both' });
  const output = ['# Example host, memory varies', '4', 'Mem:           7.7Gi       2.3Gi       4.9Gi       240Mi       720Mi       5.4Gi'];
  return basicsStory({
    short: 'Kernel', tag: 'solution', title: 'The kernel runs the hardware',
    basicsVisuals: { shell: 'terminal', kernel: 'chip', cpu: 'cpu', ram: 'memory', nic: 'network' },
    beatLabels: ['Error', 'Shell', 'Kernel', 'CPU', 'RAM', 'Result', 'Protection'],
    body: [
      '<code>nproc</code> counts the CPUs available to this process. If it succeeds, Bash runs <code>free -h</code> and pipes its output to <code>grep Mem</code>.',
      'The kernel tracks CPU and memory availability. A backup process also relies on the kernel and its network driver to send data.',
    ],
    callout: { type: 'key', text: 'Programs get system information and send data through the kernel. Available CPUs and RAM depend on the machine and the process limits.' },
  }, basicsFrame('<code>nproc --count</code> fails because <b>--count</b> is not an option.', ['you'], 'nproc --count', 'Terminal', bad('Invalid option'), {
    output: ["! nproc: unrecognized option '--count'", "Try 'nproc --help' for more information."],
    badges: { you: { text: 'Invalid option', tone: 'bad' } },
  }), [
    frame('Bash receives the corrected <b>command</b>.', shellPath, 'Shell', warn('Command read'), {
      edges: [terminalToShell], flows: [go(shellPath, 'request', { cargo: 'command' })],
    }),
    frame('The <b>program</b> asks the kernel which CPUs it can use.', kernelPath, 'Kernel', warn('Checking CPUs'), {
      edges: [terminalToShell, commandLink('shell', 'kernel', 'nproc')], flows: [go(['shell', 'kernel'], 'request', { cargo: 'command' })],
    }),
    frame('The <b>scheduler</b> reports four available CPUs.', [...kernelPath, 'cpu'], 'Scheduler', good('4 CPUs'), {
      edges: [terminalToShell, shellToKernel, cpuLink], deviceFocus: 'cpu',
      tags: { kernel: { text: 'Scheduler' } },
      output: ['4'],
    }),
    frame('<code>free</code> reads the kernel’s <b>memory</b> information.', [...kernelPath, 'cpu', 'ram'], 'Memory', warn('Reading RAM'), {
      edges: [terminalToShell, shellToKernel, cpuLink, memoryLink], deviceFocus: 'ram',
      tags: { kernel: { text: 'Memory manager' } },
      output: ['4'],
    }),
    frame('The <b>terminal</b> shows four CPUs and 7.7 GiB of total RAM.', [...kernelPath, 'cpu', 'ram'], 'Terminal', good('4 CPUs · 7.7 GiB'), {
      edges: [commandLink('kernel', 'shell', 'result'), commandLink('shell', 'you'), cpuLink, memoryLink],
      flows: [go(['kernel', 'shell', 'you'], 'response', { cargo: 'text' })],
      output,
    }),
    basicsFrame('In a separate example, the <b>driver</b> sends backup traffic after direct access is blocked.',
      ['backup', 'kernel', 'nic'], 'No shell command', 'Driver', good('Kernel path OK'), {
      edges: [commandLink('backup', 'nic', 'denied', { style: 'dead' }), commandLink('backup', 'kernel', 'socket'), commandLink('kernel', 'nic', 'driver')],
      flows: [go(['backup', 'nic'], 'fail', { cargo: 'error' }),
        go(['backup', 'kernel', 'nic'], 'response', { cargo: 'data', delay: 950, hopMs: 720 })],
      tags: { kernel: { text: 'Drivers' } },
      badges: { backup: { text: 'Direct access blocked', tone: 'bad' }, nic: { text: 'Sent via kernel', tone: 'green' } },
      panels: [term(['$ ' + command, ...output, '# Separate illustration: backup traffic through the driver'])],
    }),
  ]);
}

function basicsShell() {
  const command = 'ls -l /etc | head -2';
  const frame = (caption, show, layer, result, scene) => basicsFrame(caption, show, command, layer, result, scene);
  const pathLink = commandLink('shell', 'bin', '$PATH');
  const launchLink = commandLink('shell', 'ls', 'exec');
  const pipe = commandLink('ls', 'head', '|');
  const withPath = [...shellPath, 'bin'];
  const withLs = [...withPath, 'ls'];
  const pipeline = [...withLs, 'head'];
  return basicsStory({
    short: 'Shell', tag: 'technique', title: 'The shell is your interpreter',
    beatLabels: ['Error', 'Type', 'Parse', 'PATH', 'Launch', 'Pipe', 'Output'],
    body: [
      'Bash parses the command line and finds <code>ls</code> through <code>$PATH</code>. It starts <code>ls</code> and <code>head</code> as separate processes.',
      'The shell connects their file descriptors. <code>ls</code> writes into the pipe, <code>head</code> prints the first two lines, and Bash shows a fresh prompt.',
    ],
    callout: { type: 'tip', text: 'The pipe connects the two programs directly. Bash starts them and waits for them, while head writes the selected lines to the terminal.' },
  }, basicsFrame('Bash cannot find <b>lss</b>. With Bash’s default settings, the pipeline still exits 0 because <code>head</code> succeeds.', ['you'], 'lss -l /etc | head -2', 'Terminal', bad('lss not found'), {
    output: ['! bash: lss: command not found'],
    badges: { you: { text: 'Command not found', tone: 'bad' } },
  }), [
    frame('The corrected line reaches the <b>shell</b>.', shellPath, 'Shell', warn('Command read'), {
      edges: [terminalToShell], flows: [go(shellPath)],
    }),
    frame('Bash <b>parses</b> the program, arguments, and pipe.', shellPath, 'Parser', warn('Arguments parsed'), {
      edges: [terminalToShell], tags: { shell: { text: 'parse: ls · -l · /etc' } },
    }),
    frame('A <b>$PATH</b> search finds <code>/usr/bin/ls</code>.', withPath, 'PATH lookup', good('Found ls'), {
      edges: [terminalToShell, pathLink], flows: [rt(['shell', 'bin'])],
      tags: { bin: { text: 'ls found', tone: 'green' } },
    }),
    frame('Bash uses <b>fork + exec</b> to start the <code>ls</code> process.', withLs, 'Process launch', good('ls running'), {
      edges: [terminalToShell, pathLink, launchLink], flows: [go(['shell', 'ls'])],
    }),
    frame('The <b>pipe</b> sends the listing from <code>ls</code> into <code>head</code>.', pipeline, 'Pipe', warn('Reading 2 lines'), {
      edges: [terminalToShell, launchLink, pipe], flows: [go(['ls', 'head'])],
      states: { bin: 'dim' },
    }),
    frame('<code>head</code> prints two lines and Bash restores the <b>prompt</b>.', pipeline, 'Terminal', good('2 lines printed'), {
      edges: [launchLink, pipe, commandLink('head', 'you', 'stdout', { labelAt: .63 })],
      flows: [go(['head', 'you'], 'response')],
      states: { bin: 'dim' }, tags: { shell: { text: 'ready: $', tone: 'green' } },
      output: ['total 180', 'drwxr-xr-x. 2 root root      80 Nov 10 14:53 alternatives', '$'],
    }),
  ]);
}

function basicsSyscalls() {
  const command = 'strace -e trace=openat,getdents64,write ls /etc';
  // Selected calls from Ubuntu 24.04; the directory buffer address varies per run.
  const calls = [
    'openat(AT_FDCWD, "/etc", O_RDONLY|O_NONBLOCK|O_CLOEXEC|O_DIRECTORY) = 3',
    'getdents64(3, 0xaaaae3813810 /* 81 entries */, 32768) = 2584',
    'write(1, "alternatives\\napt\\nbash.bashrc\\nbin"..., 701) = 701',
  ];
  const program = ['you', 'programLs'];
  const trace = [...program, 'kernel'];
  const boundary = [BANDS.user, BANDS.kernel];
  const frame = (caption, show, layer, result, scene) => basicsFrame(caption, show, command, layer, result, scene);
  const syscall = (caption, name, count, result) => frame(caption, trace, 'Kernel', result, {
    edges: [commandLink('you', 'programLs'), commandLink('programLs', 'kernel', name, { heads: 'both', labelLift: 44 }),
      ...(name === 'write' ? [commandLink('programLs', 'you', 'stdout')] : [])],
    zones: boundary,
    flows: [rt(['programLs', 'kernel'], { cargo: 'return' }),
      ...(name === 'write' ? [go(['programLs', 'you'], 'response', { cargo: 'text', delay: 1650 })] : [])],
    output: ['# Selected calls', ...calls.slice(0, count)],
  });
  return basicsStory({
    short: 'Syscalls', tag: 'technique', title: 'Programs ask through system calls',
    basicsVisuals: { kernel: 'chip' },
    beatLabels: ['Error', 'Trace', 'openat', 'getdents64', 'write', 'Boundary', 'SIGSEGV'],
    body: [
      '<code>strace</code> shows requests that <code>ls</code> makes to the kernel. Follow it opening <code>/etc</code>, reading directory entries, and writing the result.',
      'The kernel checks requests at the boundary between user and kernel space. A bad memory access in a user process normally terminates that process with <code>SIGSEGV</code>.',
    ],
    callout: { type: 'key', text: 'Every syscall crosses into the kernel and returns a result. The sample shows selected calls. Buffer addresses and directory contents vary by machine.' },
  }, basicsFrame('<code>strace</code> rejects the misspelled <b>wriet</b> filter.', ['you'], 'strace -e trace=openat,getdents64,wriet ls /etc', 'Trace filter', bad('Invalid syscall'), {
    output: ["! strace: invalid system call 'wriet'"],
    badges: { you: { text: 'Unknown syscall', tone: 'bad' } },
  }), [
    frame('<code>strace</code> starts <b>ls</b> in user space.', program, 'User space', warn('Tracing ls'), {
      edges: [commandLink('you', 'programLs')], flows: [go(program, 'request', { cargo: 'command' })],
    }),
    syscall('<b>openat</b> opens <code>/etc</code> and returns file descriptor 3.', 'openat', 1, good('Opened fd 3')),
    syscall('<b>getdents64</b> reads the directory entries from descriptor 3.', 'getdents64', 2, good('81 entries')),
    syscall('<b>write</b> sends the listing to standard output and returns the byte count.', 'write', 3, good('701 bytes')),
    frame('Each call crosses the <b>boundary</b> and returns to user space.', trace, 'Access boundary', good('3 calls traced'), {
      zones: boundary,
      edges: [commandLink('programLs', 'kernel', 'syscall', { heads: 'both' }), commandLink('programLs', 'you', 'stdout')],
      flows: [go(['kernel', 'programLs', 'you'], 'response', { cargo: 'text' })],
      output: ['# Selected calls', ...calls, '+++ exited with 0 +++'],
    }),
    frame('The buggy app gets <b>SIGSEGV</b> and the kernel keeps running.', ['buggy', 'kernel'], 'User space', good('Kernel running'), {
      zones: boundary,
      edges: [commandLink('buggy', 'kernel', 'fault', { style: 'dead', heads: 'both' })],
      flows: [go(['buggy', 'kernel'], 'fail', { cargo: 'error' }), go(['kernel', 'buggy'], 'fail', { cargo: 'error', delay: 900 })],
      states: { buggy: 'down' }, badges: { buggy: { text: 'SIGSEGV', tone: 'bad' } },
      tags: { kernel: { text: 'Still running', tone: 'green' } },
      output: ['# Selected calls', ...calls, '# Separate example: kernel delivers SIGSEGV'],
    }),
  ]);
}

function basicsDistros() {
  const releaseCommand = 'cat /etc/os-release | head -1';
  const release = 'PRETTY_NAME="Ubuntu 24.04.5 LTS"';
  const packageExample = (name, example) => [term([`$ ${releaseCommand}`, release, `# ${name} example`, ...example])];
  const apt = 'sudo apt install nginx', dnf = 'sudo dnf install nginx';
  const deb = ['ubuntu', 'debian'], rh = ['fedora', 'rhel'];
  const packageTags = {
    ubuntu: { text: 'apt · .deb', tone: 'amber' }, debian: { text: 'apt · .deb', tone: 'amber' },
    fedora: { text: 'dnf · .rpm', tone: 'green' }, rhel: { text: 'dnf · .rpm', tone: 'green' },
  };
  return basicsStory({
    short: 'Distros', tag: 'tradeoff', title: 'Same kernel, many distributions',
    beatLabels: ['Error', 'Identify', 'Ubuntu', 'Debian', 'Fedora', 'RHEL', 'Kernel'],
    body: [
      '<code>/etc/os-release</code> tells you which distribution is running. Ubuntu and Debian use <code>apt</code> to install <code>.deb</code> packages.',
      'Fedora and RHEL use <code>dnf</code> for <code>.rpm</code> packages. All four use Linux, although they ship different kernel builds, tools, and support schedules.',
    ],
    callout: { type: 'tip', text: 'Check the distro before running an install command. The apt and dnf examples belong on their respective systems.' },
  }, basicsFrame('The release file lookup fails because its name is <b>misspelled</b>.', ['you'], 'cat /etc/os-relese | head -1', 'Terminal', bad('File not found'), {
    output: ['! cat: /etc/os-relese: No such file or directory'],
    badges: { you: { text: 'Wrong file name', tone: 'bad' } },
  }), [
    basicsFrame('The release file identifies this system as <b>Ubuntu 24.04</b>.', shellPath, releaseCommand, 'Release file', good('Ubuntu 24.04'), {
      edges: [commandLink('you', 'shell', 'os-release', { heads: 'both' })], flows: [rt(shellPath)],
      output: [release],
    }),
    basicsFrame('<b>Ubuntu</b> installs <code>.deb</code> packages with <code>apt</code>.', ['ubuntu'], releaseCommand, 'Package manager', good('apt · .deb'), {
      zones: [BANDS.deb], tags: { ubuntu: packageTags.ubuntu }, output: [release],
    }),
    basicsFrame('<b>Debian</b> uses the same package tools as Ubuntu.', deb, apt, 'Debian family', good('apt · .deb'), {
      zones: [BANDS.deb], tags: packageTags,
      panels: packageExample('Ubuntu', [`$ ${apt}`, 'Reading package lists...', 'Building dependency tree...']),
    }),
    basicsFrame('<b>Fedora</b> uses <code>dnf</code> and <code>.rpm</code> packages.', [...deb, 'fedora'], dnf, 'Package manager', good('dnf · .rpm'), {
      zones: [BANDS.deb, BANDS.rh], tags: packageTags,
      panels: packageExample('Fedora', [`$ ${dnf}`, 'Updating and loading repositories:']),
    }),
    basicsFrame('<b>RHEL</b> also installs RPM packages with <code>dnf</code>.', [...deb, ...rh], dnf, 'RPM family', good('dnf · .rpm'), {
      zones: [BANDS.deb, BANDS.rh], tags: packageTags,
      panels: packageExample('On a Fedora or RHEL system', [`$ ${dnf}`]),
    }),
    basicsFrame('All four distributions use the <b>Linux kernel</b>.', [...deb, ...rh, 'kernel'], releaseCommand, 'Kernel', good('Shared kernel'), {
      zones: [BANDS.deb, BANDS.rh], tags: { kernel: { text: 'Linux', tone: 'green' } },
      edges: [...deb, ...rh].map(id => commandLink(id, 'kernel')),
      flows: [...deb, ...rh].map((id, index) => go([id, 'kernel'], 'response', { delay: index * 270 })),
      output: [release],
    }),
  ]);
}

function basicsRecap() {
  const show = ['you', 'shell', 'kernel', 'hw'];
  const edges = show.slice(1).map((to, i) => ({ from: show[i], to, heads: 'both' }));
  const live = [rt(['you', 'shell', 'kernel'])];
  return {
    short: 'Recap', tag: 'recap', title: 'The whole stack',
    beatLabels: ['Hardware', 'Kernel', 'User space', 'Distribution'],
    body: [
      '<b>Hardware</b> at the bottom. The <b>kernel</b> above it shares the CPU, hands out memory, drives devices and protects everything. <b>Programs</b> — including the <b>shell</b> you type into — live in user space and ask the kernel for everything through <b>system calls</b>.',
      'A <b>distribution</b> packages all of it with a package manager and a support policy. Next you’ll learn the commands you’ll type every day.',
    ],
    callout: { type: 'key', text: 'Next up: Linux Commands — pwd, ls, cd, cat, echo and history.' },
    route: 'straight',
    caption: '<b>Hardware</b> — CPU, memory, disk and network.',
    show: ['hw'], zones: [BANDS.hw], edges: [], tags: {}, badges: {}, states: {}, labels: {},
    flows: [],
    reveal: [
      { after: 1800, caption: '<b>Kernel</b> — schedules, manages memory, drives devices, protects.', show: ['kernel', 'hw'], zones: [BANDS.kernel, BANDS.hw], edges: edges.slice(2), flows: [rt(['kernel', 'hw'], { period: 2400, dur: 1400 })] },
      { after: 4400, caption: '<b>User space</b> — the shell and programs, asking through system calls.', show, zones: [BANDS.user, BANDS.kernel], edges, flows: live },
      { after: 8000, caption: 'A <b>distribution</b> packages it all. Next: Linux Commands.', show, zones: [BANDS.user, BANDS.kernel], edges, tags: { kernel: { text: 'Ubuntu 24.04 · 6.8' } }, flows: live },
    ],
    panels: [term(['# you → shell → kernel → hardware', '$ uname -smr', 'Linux 6.8.0-45-generic x86_64'])],
    metrics: { layer: 'Full stack', result: good('Linux · x86_64') },
  };
}

// ---------------------------------------------------------------- Linux Commands: terminal and filesystem scenes
const TERMINAL_LINK = { from: 'you', to: 'shell', heads: 'both' };
const COMMAND_USER_BAND = {
  ...basicsBand('command-user-space', 'USER SPACE', 'user', [-1.1, 2.94], [-2.85, 3.15]),
  labelEnd: true,
};
const COMMAND_FILES_BAND = basicsBand('command-files', 'FILESYSTEM', 'hw', [3.04, 6.96], [-4.45, 3.9]);
const COMMAND_TREE_BAND = basicsBand('command-tree', 'FILESYSTEM', 'hw', [3.04, 8.96], [-3.8, 3.5]);
const COMMAND_FILE_BAND = basicsBand('command-file', 'FILESYSTEM', 'hw', [3.04, 4.96], [-2.7, 3.15]);
const COMMAND_HELP_BAND = {
  ...basicsBand('command-help', 'HELP SOURCES', 'hw', [3.04, 6.96], [-4.25, 3.85]),
  labelEnd: true,
};
const COMMAND_HISTORY_BAND = basicsBand('command-history', 'SESSION HISTORY', 'user', [3.04, 11.15], [-3.6, 2.95]);
const dirNode = (label, column, lane, at = lay) => ({ kind: 'dir', ...at(column, lane), label, s: 1.68, h: 1.04 });
const fileNode = (label, column, lane, at = lay) => ({ kind: 'file', ...at(column, lane), label, s: 1.72, h: .95 });
const commandDir = (label, column, lane) => ({ ...dirNode(label, column, lane, basicsAt), s: 1.88 });
const commandFile = (label, column, lane) => ({ ...fileNode(label, column, lane, basicsAt), s: 1.84 });
const HISTORY_COMMANDS = ['pwd', 'ls', 'history', 'history', 'pwd', 'ls', 'true', 'cat'];
const historyId = index => `history${101 + index}`;
const historyNodes = Object.fromEntries(HISTORY_COMMANDS.map((label, index) => [historyId(index), {
  kind: 'log', ...basicsAt(5.45 + index * .72, index % 2 ? 1.4 : -1.7),
  label: String(101 + index), sub: label, s: 1.68, h: .96,
}]));
const commandsScene = (parts = [], links = [], flows = [], details = {}) => ({
  show: ['you', 'shell', ...parts], edges: [TERMINAL_LINK, ...links], flows,
  zones: [COMMAND_USER_BAND], tags: {}, badges: {}, states: {}, labels: {}, ...details,
});
const commandBeat = (number, title, detail, scene, cmd, lines = [], metrics = {}) => ({
  after: number * 3100, beatLabel: title, caption: `<b>${number} · ${title}</b> — ${detail}`,
  ...scene, lines, metrics: { cmd, exit: good('0'), ...metrics },
});
const commandBeats = (...beats) => {
  const transcript = [];
  return beats.map(({ lines, ...beat }) => {
    transcript.push(...lines);
    const metrics = { ...beat.metrics };
    if (metrics.cmd.includes('…')) metrics.cmd = transcript.findLast(line => line.startsWith('$ ')).slice(2);
    return { ...beat, metrics, panels: [term(transcript.slice(-6))] };
  });
};
const commandStoryBeats = (...beats) => commandBeats(...beats).map(beat => {
  const [transcript] = beat.panels;
  const firstCommand = transcript.lines.findIndex(line => line.startsWith('$ '));
  return firstCommand > 0
    ? { ...beat, panels: [{ ...transcript, lines: transcript.lines.slice(firstCommand) }] }
    : beat;
});
const commandStart = (cwd = '/home/alex') => ({ cwd, cmd: '—', exit: '—' });
const commandPacket = (path, kind = 'request', delay = 0) =>
  go(path, kind, { dur: path.length > 3 ? 2200 : 1500, period: 2800, delay });
const commandExchange = (...targets) => [rt(['you', 'shell', ...targets], { dur: 2500, period: 3100 })];

function commandsPrompt() {
  const parts = [
    { text: 'alex · user' },
    { text: 'web01 · host' },
    { text: '~ = /home/alex', tone: 'green' },
    { text: '$ user · # root', tone: 'amber' },
  ];
  const prompt = (index) => commandsScene([], [], [], { tags: { shell: parts[index] } });
  const failure = ['$ whami', '! bash: whami: command not found'];
  const failed = { exit: bad('127') };
  return {
    short: 'Prompt', tag: 'problem', title: 'Reading the prompt',
    fixedCamera: true,
    body: [
      'Bash rejects <code>whami</code> because it can’t find a command by that name. The prompt <code>alex@web01:~$</code> is where Bash waits for the corrected command.',
      'Read the prompt from left to right: user <b>alex</b>, host <b>web01</b>, and home directory <code>~</code>. By convention, <code>$</code> marks an ordinary user and <code>#</code> marks root.',
    ],
    route: 'straight',
    caption: 'Bash searches <b>PATH</b> for <code>whami</code> and returns 127 when it finds no command.',
    ...commandsScene([], [], [rt(['you', 'shell'], { kinds: ['request', 'fail'] })]),
    states: { shell: 'hot' },
    badges: { shell: { text: 'Not found', tone: 'bad' } },
    reveal: commandStoryBeats(
      commandBeat(1, 'User', '<code>alex</code> is the username in <code>alex@web01:~$</code>.', prompt(0), 'whami', failure, failed),
      commandBeat(2, 'Host', '<code>web01</code> is the hostname.', prompt(1), 'whami', [], failed),
      commandBeat(3, 'Location', '<code>~</code> stands for Alex’s home directory.', prompt(2), 'whami', [], failed),
      commandBeat(4, 'Privileges', 'Bash prompts conventionally use <code>$</code> for ordinary users and <code>#</code> for root.', prompt(3), 'whami', [], failed),
      commandBeat(5, 'Fix', '<code>whoami</code> resolves the account name and returns <code>alex</code>.',
        commandsScene(['account'], [commandLink('shell', 'account', 'lookup', { heads: 'both' })], [rt(['you', 'shell', 'account'])], {
          tags: { account: { text: 'UID → name', tone: 'green' } },
        }), 'whoami', ['$ whoami', 'alex']),
    ),
    panels: [term(failure)],
    metrics: { ...commandStart(), cmd: 'whami', exit: bad('127') },
  };
}

function commandsList() {
  const children = ['projects', 'notes'];
  const listing = (listingMotion, entries, tags, nodeCues = {}) =>
    commandsScene(['cwd', ...entries], [{ from: 'shell', to: 'cwd', heads: 'both' }, ...fan('cwd', entries)], [], {
      zones: [COMMAND_USER_BAND, COMMAND_FILES_BAND], tags, states: { cwd: 'ok' }, listingMotion, nodeCues,
    });
  const longRows = ['-rw-r--r-- 1 alex alex 1536 Nov 24 10:00 notes.txt', 'drwxr-xr-x 2 alex alex 4096 Nov 24 09:00 projects'];
  const listingSizes = Object.fromEntries(longRows.map(row => {
    const fields = row.split(' ');
    return [fields.at(-1), fields[4]];
  }));
  const here = { cwd: { text: 'Current dir', tone: 'green' } };
  return {
    short: 'pwd · ls', tag: 'solution', title: 'Find your location and files',
    fixedCamera: true,
    body: [
      '<code>pwd</code> prints your current directory as an absolute path. <code>ls</code> lists its entries, or takes another directory as an argument without moving you there.',
      'Read an <code>ls -l</code> row from left to right: permissions, link count, owner, group, byte size, modification date, and name. Add <code>-a</code> to include hidden entries or <code>-h</code> for readable sizes.',
    ],
    route: 'straight',
    caption: 'Start in <code>/home/alex</code>, the <b>working directory</b>.',
    ...commandsScene(['cwd'], [commandLink('shell', 'cwd', undefined, { heads: 'both' })], [], {
      zones: [COMMAND_USER_BAND, COMMAND_FILES_BAND], states: { cwd: 'ok' },
    }),
    reveal: commandStoryBeats(
      commandBeat(1, 'pwd', 'The full path returns to the terminal.', listing('path', [], here), 'pwd', ['$ pwd', '/home/alex']),
      commandBeat(2, 'ls', 'The directory returns visible entries such as <code>notes.txt</code>.', listing('entries', ['notes', 'projects'], {}, { notes: arrived(260), projects: arrived(620) }), 'ls', ['$ ls', 'notes.txt  projects']),
      commandBeat(3, 'ls -l', 'The long listing shows permissions, ownership, sizes, dates and names.', listing('columns', children, {
        notes: { text: '-rw-r--r--', tone: 'amber' }, projects: { text: 'drwxr-xr-x' },
      }), 'ls -l', ['$ ls -l', 'total 8', ...longRows]),
      commandBeat(4, 'ls -a', 'Dotfiles such as <code>.bashrc</code> appear.', listing('hidden', [...children, 'dotfile'], {
        dotfile: { text: 'Hidden file', tone: 'amber' },
      }, { dotfile: arrived(400) }), 'ls -a', ['$ ls -a', '.  ..  .bashrc  notes.txt  projects']),
      commandBeat(5, 'ls -lh', 'File sizes use readable units.', { ...listing('sizes', children, {
        notes: { text: '1536 B → 1.5K', tone: 'green' },
      }), listingSizes }, 'ls -lh', ['$ ls -lh', 'total 8.0K', '-rw-r--r-- 1 alex alex 1.5K Nov 24 10:00 notes.txt', 'drwxr-xr-x 2 alex alex 4.0K Nov 24 09:00 projects']),
    ),
    panels: [term([])],
    metrics: commandStart(),
  };
}

function commandsPaths() {
  const failure = ['$ cd missing-dir', '! bash: cd: missing-dir: No such file or directory'];
  const branch = ['root', 'etc', 'home', 'alex'];
  const branchLinks = [
    { from: 'shell', to: 'root', heads: 'both' }, { from: 'root', to: 'etc', heads: 'both' },
    { from: 'root', to: 'home', heads: 'both' }, { from: 'home', to: 'alex', heads: 'both' },
  ];
  const position = (directoryRoute, visible = branch.length) => {
    const id = directoryRoute.at(-1);
    return commandsScene(branch.slice(0, visible), branchLinks.slice(0, visible), [], {
      zones: [COMMAND_USER_BAND, COMMAND_TREE_BAND], states: { [id]: 'ok' },
      tags: { [id]: { text: 'You are here', tone: 'green' } }, directoryRoute,
    });
  };
  return {
    short: 'cd', tag: 'technique', title: 'cd: move around the directory tree',
    fixedCamera: true,
    body: [
      'An <b>absolute</b> path starts at <code>/</code>. A <b>relative</b> path starts where you are. From <code>/home</code>, <code>cd alex</code> enters <code>/home/alex</code>.',
      '<code>cd ..</code> goes to the parent, <code>cd ~</code> goes home, and <code>cd -</code> returns to the previous directory and prints it. Use <code>pwd</code> after a silent move to check where you landed.',
    ],
    route: 'straight',
    caption: '<code>cd missing-dir</code> <b>fails</b>, so the marker stays in <code>/etc</code>.',
    ...position(['etc'], 2),
    badges: { shell: { text: 'Directory missing', tone: 'bad' } },
    reveal: commandStoryBeats(
      commandBeat(1, 'Absolute', '<code>cd /home</code> starts at <code>/</code>.', position(['etc', 'root', 'home'], 3), 'cd /home', [...failure, '$ cd /home'], { cwd: '/home' }),
      commandBeat(2, 'Relative', '<code>cd alex</code> enters the child folder.', position(['home', 'alex']), 'cd alex', ['$ cd alex'], { cwd: '/home/alex' }),
      commandBeat(3, 'Parent', '<code>cd ..</code> goes up to <code>/home</code>.', position(['alex', 'home']), 'cd ..', ['$ cd ..'], { cwd: '/home' }),
      commandBeat(4, 'Home', '<code>cd ~</code> returns to <code>/home/alex</code>.', position(['home', 'alex']), 'cd ~', ['$ cd ~'], { cwd: '/home/alex' }),
      commandBeat(5, 'Previous', '<code>cd -</code> returns to <code>/home</code>.', position(['alex', 'home']), 'cd -', ['$ cd -', '/home'], { cwd: '/home' }),
    ),
    panels: [term(failure)],
    metrics: { cwd: '/etc', cmd: 'cd missing-dir', exit: bad('1') },
  };
}

function commandsText() {
  const original = { text: '1 line · 9 B', tone: 'green' };
  const appended = { text: '2 lines · 12 B', tone: 'green' };
  const file = (size, flows = [], badges = {}) => commandsScene(['editFile'],
    [{ from: 'shell', to: 'editFile', heads: 'both' }], flows, {
      zones: [COMMAND_USER_BAND, COMMAND_FILE_BAND], tags: size ? { editFile: size } : {}, badges,
    });
  const fileExchange = commandExchange('editFile');
  return {
    short: 'cat · echo', tag: 'technique', title: 'cat and echo: read, print and redirect',
    fixedCamera: true,
    body: [
      '<code>cat notes.txt</code> copies the file’s contents to standard output, normally your terminal. <code>echo "Deploy"</code> prints text and a newline. For a long file, try <code>less notes.txt</code> and press <kbd>q</kbd> to quit.',
      'The shell handles redirection. <code>&gt;</code> sends output to a file and normally replaces its old contents. <code>&gt;&gt;</code> adds output at the end. Both can create a new file if it is missing.',
    ],
    callout: { type: 'warn', text: 'Practice on a scratch file. A single > can erase what was already there.' },
    route: 'straight',
    caption: '<code>cat nofile</code> returns an <b>error</b> because that file does not exist.',
    ...file(original, [rt(['you', 'shell'], { kinds: ['request', 'fail'] })], { shell: { text: 'nofile not found', tone: 'bad' } }),
    reveal: commandStoryBeats(
      commandBeat(1, 'echo', 'Deploy goes to the screen without changing the file.', file(original,
        commandExchange()), 'echo "Deploy"', ['$ echo "Deploy"', 'Deploy']),
      commandBeat(2, 'Overwrite', '<code>&gt;</code> erases the old line and writes Deploy.', file(null, fileExchange, { editFile: { text: 'Replaced · 7 B', tone: 'warn' } }),
        'echo … > notes.txt', ['$ echo "Deploy" > notes.txt']),
      commandBeat(3, 'Append', '<code>&gt;&gt;</code> adds Test below Deploy.', file(appended, fileExchange),
        'echo … >> notes.txt', ['$ echo "Test" >> notes.txt']),
      commandBeat(4, 'Read back', '<code>cat notes.txt</code> returns both lines to the terminal.', file(appended, fileExchange), 'cat notes.txt', ['$ cat notes.txt', 'Deploy', 'Test']),
    ),
    panels: [term(['$ cat nofile', '! cat: nofile: No such file or directory'])],
    metrics: { ...commandStart(), cmd: 'cat nofile', exit: bad('1') },
  };
}

function commandsHelp() {
  const manualLink = { from: 'shell', to: 'manual', heads: 'both' };
  const usageLink = { from: 'shell', to: 'usage', heads: 'both' };
  const lookupLink = { from: 'shell', to: 'lookup', heads: 'both' };
  const sources = (parts, links, source, tags) => commandsScene(parts, links,
    commandExchange(source), { zones: [COMMAND_USER_BAND, COMMAND_HELP_BAND], tags });
  const manual = (tag) => sources(['manual'], [manualLink], 'manual', { manual: tag });
  return {
    short: 'Help', tag: 'insight', title: 'Find help for a Linux command',
    fixedCamera: true,
    body: [
      '<code>man ls</code> opens the installed manual in a pager. In <code>less</code>, press <kbd>/</kbd> to search, Enter to find a match, and <kbd>q</kbd> to quit.',
      'Use <code>ls --help</code> for a quick reference from the program, <code>type ls</code> to see what Bash runs, and <code>whatis ls</code> for a one-line summary from the manual index.',
    ],
    route: 'straight',
    caption: 'Choose a <b>help source</b> based on what you need to know.',
    ...commandsScene(),
    reveal: commandStoryBeats(
      commandBeat(1, 'Manual', '<code>man ls</code> opens the installed reference in a pager.',
        manual({ text: 'NAME · SYNOPSIS' }), 'man ls',
        ['$ man ls', 'NAME', '       ls - list directory contents', 'SYNOPSIS', '       ls [OPTION]... [FILE]...']),
      commandBeat(2, 'Pager', 'Press <code>/</code> to find <code>--all</code> or <code>q</code> to quit.',
        manual({ text: '/ search · q quit', tone: 'green' }), 'man ls',
        ['$ man ls', '# Press /, type --all, and press Enter', '       -a, --all', '              do not ignore entries starting with .', '# Press q to return to Bash']),
      commandBeat(3, 'Quick help', '<code>ls --help</code> prints usage directly in the terminal.',
        sources(['manual', 'usage'], [manualLink, usageLink], 'usage', { usage: { text: 'Usage + flags', tone: 'green' } }),
        'ls --help', ['$ ls --help', 'Usage: ls [OPTION]... [FILE]...', '# Output excerpt']),
      commandBeat(4, 'Bash lookup', '<code>type ls</code> tells you which executable Bash will use.',
        sources(['manual', 'usage', 'lookup'], [manualLink, usageLink, lookupLink], 'lookup', { lookup: { text: '/usr/bin/ls', tone: 'green' } }),
        'type ls', ['$ type ls', 'ls is /usr/bin/ls']),
      commandBeat(5, 'Description', '<code>whatis ls</code> returns a short description from the manual index.',
        sources(['manual', 'usage', 'lookup'], [manualLink, usageLink, lookupLink], 'manual', { manual: { text: 'Manual index', tone: 'green' } }),
        'whatis ls', ['$ whatis ls', 'ls (1)               - list directory contents']),
    ),
    panels: [term([])],
    metrics: commandStart(),
  };
}

function commandsHistory() {
  const historyLink = { from: 'shell', to: 'hist', heads: 'both' };
  const history = (count, flows = [], badges = {}) => {
    const records = Array.from({ length: count }, (_, i) => historyId(i));
    const recordLinks = records.map((to, i) => ({ from: records[i - 1] ?? 'hist', to, style: 'off', heads: 'none' }));
    return commandsScene(['hist', ...records], [historyLink, ...recordLinks], flows, {
      zones: [COMMAND_USER_BAND, COMMAND_HISTORY_BAND], badges,
      states: { [records.at(-1)]: 'ok' },
    });
  };
  return {
    short: 'History', tag: 'tradeoff', title: 'Bash history and exit codes',
    fixedCamera: true,
    body: [
      'Interactive Bash records commands in <code>history</code>. <code>!!</code> repeats the latest entry, <code>!101</code> runs entry 101, and <kbd>Ctrl</kbd>+<kbd>R</kbd> lets you review a match before pressing Enter.',
      'Read <code>$?</code> immediately after the command you want to check. <code>true</code> exits with 0 and <code>cat missing</code> exits with 1 when it cannot open the file.',
    ],
    route: 'straight',
    caption: 'The shell has already added <code>pwd</code> and <code>ls</code> to its <b>history</b>.',
    ...history(2),
    reveal: commandStoryBeats(
      commandBeat(1, 'List', '<code>history 3</code> prints the three most recent entries.',
        history(3, commandExchange('hist')), 'history 3',
        ['$ history 3', '  101  pwd', '  102  ls', '  103  history 3']),
      commandBeat(2, 'Repeat', '<code>!!</code> expands to the latest command, <code>history 3</code>.',
        history(4, commandExchange('hist')), 'history 3',
        ['$ !!', 'history 3', '  102  ls', '  103  history 3', '  104  history 3']),
      commandBeat(3, 'By number', '<code>!101</code> expands to <code>pwd</code> and runs it.',
        history(5, commandExchange('hist')), 'pwd',
        ['$ !101', 'pwd', '/home/alex']),
      commandBeat(4, 'Search', '<code>Ctrl+R</code> finds <code>ls</code> and Enter runs the match.',
        history(6, commandExchange('hist'), { shell: { text: 'Found ls', tone: 'green' } }), 'ls',
        ["(reverse-i-search)`ls': ls", '$ ls', 'notes.txt  projects']),
      commandBeat(5, 'Success', '<code>echo $?</code> prints 0 after <code>true</code> succeeds.',
        history(7, [rt(['you', 'shell'])], { shell: { text: '0 · success', tone: 'green' } }),
        'true', ['$ true; echo $?', '0']),
      commandBeat(6, 'Failure', '<code>echo $?</code> prints 1 after <code>cat missing</code> fails.',
        history(8, [rt(['you', 'shell'], { kinds: ['request', 'fail'] })], { shell: { text: '1 · missing file', tone: 'bad' } }),
        'cat missing', ['$ cat missing; echo $?', '! cat: missing: No such file or directory', '1'], { exit: bad('1') }),
    ),
    panels: [term(['$ pwd', '/home/alex', '$ ls', 'notes.txt  projects'])],
    metrics: { ...commandStart(), cmd: 'ls', exit: good('0') },
  };
}

function commandsRecap() {
  const dirs = [{ from: 'shell', to: 'cwd', heads: 'both' }];
  const files = [...dirs, ...fan('cwd', ['projects', 'notes'], { heads: 'end' })];
  const layers = { zones: [COMMAND_USER_BAND, COMMAND_FILES_BAND] };
  return {
    short: 'Recap', tag: 'recap', title: 'Put the commands together',
    body: [
      'Start with the prompt. Use <code>pwd</code> to check where you are, <code>cd</code> to move and <code>ls</code> to inspect what’s there. Then use <code>cat</code> to read a file or <code>echo</code> to print text.',
      'Look up unfamiliar flags with <code>man</code> or <code>--help</code>. Use history to recall a command and <code>$?</code> to check its result. Next you’ll work with files and directories themselves.',
    ],
    route: 'straight',
    caption: 'You start at a terminal with Bash ready.',
    ...commandsScene([], [], [commandPacket(['you', 'shell'])]),
    reveal: commandBeats(
      commandBeat(1, 'Navigate', '<code>cd ~</code> goes home; <code>pwd</code> confirms.', commandsScene(['cwd'], dirs,
        [rt(['you', 'shell', 'cwd'], { dur: 2400, period: 2900 })], { ...layers, states: { cwd: 'ok' } }), 'pwd', ['$ cd ~', '$ pwd', '/home/alex']),
      commandBeat(2, 'Inspect', '<code>ls</code> shows files and folders.', commandsScene(['cwd', 'projects', 'notes'], files,
        [commandPacket(['cwd', 'projects'], 'response'), commandPacket(['cwd', 'notes'], 'response', 350)], layers), 'ls', ['$ ls', 'notes.txt  projects']),
      commandBeat(3, 'Read', '<code>cat</code> sends file text to the terminal.', commandsScene(['cwd', 'projects', 'notes'], files,
        [commandPacket(['notes', 'cwd', 'shell', 'you'], 'response')], layers), 'cat notes.txt', ['$ cat notes.txt', 'Buy milk']),
      commandBeat(4, 'Next lesson', 'File and Directory Management.', commandsScene(['cwd', 'projects', 'notes'], files, [], {
        ...layers, states: { shell: 'ok', cwd: 'ok', projects: 'ok', notes: 'ok' },
        tags: { cwd: { text: 'Next: files', tone: 'green' } },
      }), 'cat notes.txt'),
    ),
    panels: [term([])],
    metrics: commandStart(),
  };
}

// ---------------------------------------------------------------- File and Directory Management
const HOME_PATH = '/home/alex';
const PROJECT_PATH = HOME_PATH + '/project';
const FILES_USER_BAND = { ...basicsBand('files-user', 'USER SPACE', 'user', [-1.1, 2.94], [-2.85, 3.2]), labelEnd: true };
const FILES_TREE_BAND = basicsBand('files-tree', 'FILESYSTEM', 'hw', [3.04, 8.95], [-5.25, 5.8]);
const FILES_HOME_BAND = { ...basicsBand('files-home', 'FILESYSTEM', 'hw', [3.04, 10.97], [-4.4, 5.6]), labelEnd: true };

const fileNodes = {
  you: { ...userNode, ...basicsAt(SCREEN, .95) },
  shell: { ...shellNode, ...basicsAt(SHELL_COL, -.8) },
  home: commandDir('~/', SYSTEM, .3),
  project: commandDir('project/', SYSTEM, .3),
  projectEntry: commandDir('project/', DEVICES, -.45),
  treeSrc: commandDir('src/', 8, -2.6),
  treeDocs: commandDir('docs/', 8, 2.65),
  treeReadme: commandFile('README.md', 8, 0),
  utils: commandDir('utils/', 10, -2.6),
  homeReadme: commandFile('README.md', DEVICES, -3.25),
  homeDraft: commandFile('draft.txt', DEVICES, 2.35),
  oldScratch: commandFile('scratch.log', DEVICES, 5),
  treeDraft: commandFile('draft.txt', 10, 2.65),
  src: commandDir('src/', DEVICES, -3.45),
  docs: commandDir('docs/', DEVICES, 3.1),
  notes: commandFile('notes.txt', DEVICES, -4.1),
  a: commandFile('a', DEVICES, -1.3),
  b: commandFile('b', DEVICES, 1.5),
  c: commandFile('c', DEVICES, 4.3),
  readme: commandFile('README.md', DEVICES, -.9),
  copy: commandFile('README.bak', DEVICES, 1.6),
  backup: commandDir('backup/', DEVICES, 4.55),
  app: commandFile('app.py', 8, -4.0),
  helper: commandFile('util.py', 8.38, -1.8),
  savedApp: commandFile('app.py', 8, 2.9),
  savedHelper: commandFile('util.py', 8, 5.1),
  moveSource: commandFile('notes.txt', DEVICES, -2.8),
  movedDraft: commandFile('draft.txt', 8, 3.1),
  oldLog: commandFile('old.log', DEVICES, -3.05),
  keepLog: commandFile('keep.log', DEVICES, -.3),
  rmBackup: commandDir('backup/', DEVICES, 2.35),
  rmApp: commandFile('app.py', 8, 1.6),
  cache: commandDir('cache/', DEVICES, 5.05),
  buffer: commandFile('tmp.log', 8, 4.7),
  appLog: commandFile('app.log', 8, -3.25),
  docsLog: commandFile('old.log', 8, 3.1),
  recapNotes: commandFile('notes.txt', 8, -.5),
  notesCopy: commandFile('notes.bak', 8, -3.25),
};

const branch = (parent, ...children) => children.map(child => [parent, child]);
const projectBranch = (...children) => branch('project', ...children);
const highlights = (...ids) => Object.fromEntries(ids.map(id => [id, 'ok']));
const fileTag = (text, tone = 'green') => ({ text, tone });
const fileScene = (root, branches = [], flows = [], details = {}) => ({
  show: ['you', 'shell', ...new Set([root, ...branches.flat()])],
  edges: [TERMINAL_LINK, { from: 'shell', to: root, heads: 'both' },
    ...branches.map(([from, to]) => ({ from, to, heads: 'both' }))],
  flows, zones: [FILES_USER_BAND, root === 'home' ? FILES_HOME_BAND : FILES_TREE_BAND],
  tags: {}, badges: {}, states: {}, labels: {}, nodeCues: {}, ...details,
});
const projectScene = (branches, flows, details) => fileScene('project', branches, flows, details);
const fileRun = (path, failed = false) => {
  const hops = path.length - 1;
  return [rt(path, { hopMs: Math.min(540, 1250 / hops), ...(failed && {
    kinds: [...Array(hops).fill('request'), ...Array(hops).fill('fail')],
  }) })];
};
const fileTransfer = (path, hopMs) => go(path, 'heavy', { hopMs, file: true });
const fileMove = (path, hopMs) => ({ ...fileTransfer(path, hopMs), movingNode: path[0] });
const arrived = at => ({ at, before: 'hidden' });
const removed = at => ({ at, before: 'down' });
const moved = (scene, source, target, at, label) => ({
  ...scene, show: [...scene.show, source], labels: label ? { [source]: label } : {},
  states: { [source]: 'hidden', [target]: 'ok' }, nodeCues: { [target]: arrived(at) },
});
const fileStep = (opening, scene, cwd, cmd, output, exit = 0) => ({
  route: 'straight',
  fixedCamera: true,
  opening,
  ...scene,
  metrics: { cwd, cmd, exit: exit === 0 ? good('0') : bad(String(exit)) },
  panels: [term([`$ ${cmd}`, ...output])],
});
const fileBeat = (number, label, caption, cwd, cmd, scene, lines = [], exit = 0) =>
  commandBeat(number, label, caption, scene, cmd, lines, { cwd, ...(exit && { exit: bad(String(exit)) }) });
const homeBeat = (number, label, caption, cmd, scene, lines, exit) =>
  fileBeat(number, label, caption, HOME_PATH, cmd, scene, lines, exit);
const projectBeat = (number, label, caption, cmd, scene, lines, exit) =>
  fileBeat(number, label, caption, PROJECT_PATH, cmd, scene, lines, exit);
function fileBeats(...beats) {
  let transcript = [];
  return beats.map(({ lines, ...beat }) => {
    if (lines.length) transcript = lines;
    return { ...beat, panels: [term(transcript)] };
  });
}
const missingProject = "! ls: cannot access 'project': No such file or directory";
const entry = [['home', 'projectEntry']];
const projectSrc = [...entry, ['projectEntry', 'treeSrc']];
const projectFolders = [...projectSrc, ['projectEntry', 'treeDocs']];

function filesOverview() {
  const loose = branch('home', 'homeReadme', 'homeDraft', 'oldScratch');
  const copied = [...projectFolders, ...loose, ['projectEntry', 'treeReadme']];
  const organized = [...projectFolders, ...branch('home', 'homeReadme', 'oldScratch'),
    ['projectEntry', 'treeReadme'], ['treeDocs', 'treeDraft']];
  const clean = organized.filter(([, to]) => to !== 'oldScratch');
  const mkdir = 'mkdir -p project/src project/docs';
  const create = id => fileRun(['you', 'shell', 'home', ...(id === 'projectEntry' ? [id] : ['projectEntry', id])]);
  return {
    short: 'Overview', tag: 'problem', title: 'Turn loose files into a project',
    body: [
      'Your home directory has a README, a draft and an old scratch log, but <code>ls project</code> fails because the project directory doesn’t exist.',
      'Build a directory tree, copy the README, move the draft, delete the scratch log and check the result with <code>find</code>.',
    ],
    callout: { type: 'key', text: 'Read each path from its parent directory to its final name.' },
    caption: '<code>ls project</code> can’t open the <b>missing directory</b>.',
    ...fileStep('Missing', fileScene('home', loose, fileRun(['you', 'shell', 'home'], true), {
      badges: { home: fileTag('project missing', 'bad') },
    }), HOME_PATH, 'ls project', [missingProject], 2),
    reveal: fileBeats(
      homeBeat(1, 'Create', '<code>mkdir -p</code> creates the <b>project</b> directory.', mkdir,
        fileScene('home', [...loose, ...entry], create('projectEntry'), { states: highlights('projectEntry') }), [`$ ${mkdir}`]),
      homeBeat(2, 'Source folder', 'The command adds <b>src/</b> under <code>project/</code>.', mkdir,
        fileScene('home', [...loose, ...projectSrc], create('treeSrc'), { states: highlights('treeSrc') })),
      homeBeat(3, 'Docs folder', 'The same command adds <b>docs/</b> beside <code>src/</code>.', mkdir,
        fileScene('home', [...loose, ...projectFolders], create('treeDocs'), { states: highlights('treeDocs') })),
      homeBeat(4, 'Copy', '<code>cp</code> creates a <b>README copy</b> inside the project.', 'cp README.md project/README.md',
        fileScene('home', copied, [fileTransfer(['homeReadme', 'home', 'projectEntry', 'treeReadme'], 520)], {
          states: highlights('treeReadme'), nodeCues: { treeReadme: arrived(1560) },
        }), ['$ cp README.md project/README.md']),
      homeBeat(5, 'Move', '<code>mv</code> puts the <b>draft</b> in <code>docs/</code>.', 'mv draft.txt project/docs/',
        moved(fileScene('home', organized, [fileMove(['homeDraft', 'home', 'projectEntry', 'treeDocs', 'treeDraft'], 415)]),
          'homeDraft', 'treeDraft', 1660), ['$ mv draft.txt project/docs/']),
      homeBeat(6, 'Delete', '<code>rm</code> deletes the <b>scratch log</b> from home.', 'rm scratch.log',
        fileScene('home', organized, fileRun(['you', 'shell', 'home', 'oldScratch']), {
          states: { oldScratch: 'hidden' }, nodeCues: { oldScratch: removed(1290) },
        }), ['$ rm scratch.log']),
      homeBeat(7, 'Find', '<code>find</code> returns the <b>README path</b>.', 'find project -name "README.md"',
        fileScene('home', clean, fileRun(['you', 'shell', 'home', 'projectEntry', 'treeReadme']), {
          states: highlights('treeReadme'),
        }), ['$ find project -name "README.md"', 'project/README.md']),
    ),
  };
}

function filesMkdir() {
  const path = [...projectSrc, ['treeSrc', 'utils']];
  const parents = 'mkdir -p project/src/utils';
  return {
    short: 'mkdir', tag: 'problem', title: 'Make directories with mkdir',
    body: [
      '<code>mkdir project</code> creates a directory under your working directory. Running it again fails because that name is already in use.',
      '<code>mkdir -p project/src/utils</code> creates missing parents in order and accepts existing directories. Then <code>ls -d</code> verifies the path.',
    ],
    callout: { type: 'tip', text: 'Use -p when a parent might be missing. Quote a path that contains spaces.' },
    caption: '<code>ls -d project</code> reports a <b>missing directory</b>.',
    ...fileStep('Missing', fileScene('home', [], fileRun(['you', 'shell', 'home'], true)), HOME_PATH, 'ls -d project', [missingProject], 2),
    reveal: fileBeats(
      homeBeat(1, 'Create', '<code>mkdir project</code> adds the <b>project</b> directory.', 'mkdir project',
        fileScene('home', entry, fileRun(['you', 'shell', 'home', 'projectEntry']), { states: highlights('projectEntry') }), ['$ mkdir project']),
      homeBeat(2, 'Already exists', 'Repeating <code>mkdir</code> fails with <b>File exists</b>.', 'mkdir project',
        fileScene('home', entry, fileRun(['you', 'shell', 'home', 'projectEntry'], true), {
          badges: { projectEntry: fileTag('File exists', 'bad') },
        }), ['$ mkdir project', "! mkdir: cannot create directory 'project': File exists"], 1),
      homeBeat(3, 'Parent', '<code>mkdir -p</code> adds the missing <b>src/</b> parent.', parents,
        fileScene('home', projectSrc, fileRun(['you', 'shell', 'home', 'projectEntry', 'treeSrc']), {
          states: highlights('treeSrc'),
        }), [`$ ${parents}`]),
      homeBeat(4, 'Child', 'The same command creates <b>utils/</b> under <code>src/</code>.', parents,
        fileScene('home', path, fileRun(['you', 'shell', 'home', 'projectEntry', 'treeSrc', 'utils']), { states: highlights('utils') })),
      homeBeat(5, 'Verify', '<code>ls -d</code> prints the <b>new path</b>.', 'ls -d project/src/utils',
        fileScene('home', path, fileRun(['you', 'shell', 'home', 'projectEntry', 'treeSrc', 'utils']), {
          states: highlights('utils'),
        }), ['$ ls -d project/src/utils', 'project/src/utils']),
    ),
  };
}

function filesTouch() {
  const names = ['a', 'b', 'c'];
  const file = (children, target, text) => projectScene(projectBranch(...children), fileRun(['you', 'shell', 'project', target]), {
    tags: { [target]: fileTag(text) }, states: highlights(target),
  });
  return {
    short: 'touch', tag: 'solution', title: 'Create empty files with touch',
    body: [
      '<code>touch notes.txt</code> makes a zero-byte file if the path is missing. Running it on an existing file updates its access and modification times and preserves its bytes.',
      'When you pass several paths, <code>touch</code> handles them in the order supplied. Use <code>stat -c %s</code> to verify a file’s byte count.',
    ],
    callout: { type: 'tip', text: 'Use touch -c to update only files that already exist.' },
    caption: '<code>ls -A</code> confirms the <b>project is empty</b>.',
    ...fileStep('Empty', projectScene(), PROJECT_PATH, 'ls -A', []),
    reveal: fileBeats(
      projectBeat(1, 'Empty file', '<code>touch</code> makes <code>notes.txt</code> with <b>zero bytes</b>.', 'touch notes.txt',
        file(['notes'], 'notes', '0 bytes'), ['$ touch notes.txt']),
      projectBeat(2, 'Timestamp', 'A later <code>touch</code> updates <b>mtime to 10:01</b> and keeps zero bytes.', 'touch notes.txt',
        file(['notes'], 'notes', '10:00 → 10:01'), ['$ touch notes.txt']),
      ...names.map((name, index) => projectBeat(index + 3, 'Create ' + name,
        `<code>touch a b c</code> creates the empty file <b>${name}</b>.`, 'touch a b c',
        file(['notes', ...names.slice(0, index + 1)], name, '0 bytes'), index === 0 ? ['$ touch a b c'] : [])),
      projectBeat(6, 'Size check', '<code>stat</code> confirms <code>notes.txt</code> still holds <b>zero bytes</b>.', 'stat -c %s notes.txt',
        file(['notes', ...names], 'notes', '0 bytes'), ['$ stat -c %s notes.txt', '0']),
    ),
  };
}

function filesCopy() {
  const original = [...projectBranch('readme', 'src'), ...branch('src', 'app', 'helper')];
  const copied = [...original, ['project', 'copy']];
  const backup = [...copied, ['project', 'backup']];
  const saved = [...backup, ['backup', 'savedApp']];
  const full = [...saved, ['backup', 'savedHelper']];
  const single = 'cp README.md README.bak';
  const recursive = 'cp -r src backup/';
  return {
    short: 'cp', tag: 'technique', title: 'Copy files and directories',
    body: [
      '<code>cp README.md README.bak</code> writes the same bytes to a new file and leaves the original in place. Use <code>cp -i</code> to confirm an overwrite.',
      '<code>cp -r src backup/</code> copies the directory and every child. Here <code>backup/</code> is absent at first, so it becomes the root of the copied tree.',
    ],
    callout: { type: 'key', text: 'If backup/ already exists, the same recursive command normally creates backup/src/ instead.' },
    caption: '<code>ls</code> shows the <b>source files</b> before copying.',
    ...fileStep('Sources', projectScene(original), PROJECT_PATH, 'ls', ['README.md  src']),
    reveal: fileBeats(
      projectBeat(1, 'Copy file', 'Bytes leave <code>README.md</code> and create a <b>separate copy</b>.', single,
        projectScene(copied, [fileTransfer(['readme', 'copy'], 1100), go(['copy', 'project', 'shell', 'you'], 'response', { delay: 1100, hopMs: 480 })], {
          states: highlights('copy'), nodeCues: { copy: arrived(1100) },
        }), [`$ ${single}`]),
      projectBeat(2, 'Missing -r', 'Plain <code>cp</code> rejects the <b>source directory</b>.', 'cp src backup',
        projectScene(copied, fileRun(['you', 'shell', 'project', 'src'], true), { badges: { src: fileTag('-r required', 'bad') } }),
        ['$ cp src backup', "! cp: -r not specified; omitting directory 'src'"], 1),
      projectBeat(3, 'Copy folder', '<code>cp -r</code> creates the <b>backup root</b>.', recursive,
        projectScene(backup, [fileTransfer(['src', 'project', 'backup'], 520)], {
          states: highlights('backup'), nodeCues: { backup: arrived(1040) },
        }), [`$ ${recursive}`]),
      projectBeat(4, 'Copy first file', '<code>app.py</code> appears under the <b>destination folder</b>.', recursive,
        projectScene(saved, [fileTransfer(['app', 'src', 'project', 'backup', 'savedApp'], 500)], {
          states: highlights('savedApp'), nodeCues: { savedApp: arrived(2000) },
        })),
      projectBeat(5, 'Copy next file', '<code>util.py</code> completes the <b>backup tree</b>.', recursive,
        projectScene(full, [fileTransfer(['helper', 'src', 'project', 'backup', 'savedHelper'], 440),
          go(['savedHelper', 'backup', 'project', 'shell', 'you'], 'response', { delay: 1760, hopMs: 285 })], {
          states: highlights('savedHelper'), nodeCues: { savedHelper: arrived(1760) },
        })),
      projectBeat(6, 'Confirm', '<code>cp -i</code> asks before <b>overwriting</b> the destination.', 'cp -i README.md README.bak',
        projectScene(full, [fileTransfer(['readme', 'copy'], 1100)], { badges: { copy: fileTag('Overwrite?', 'amber') } }),
        ['$ cp -i README.md README.bak', "cp: overwrite 'README.bak'? y"]),
    ),
  };
}

function filesMove() {
  const original = projectBranch('moveSource', 'docs');
  const destination = [...projectBranch('docs'), ['docs', 'movedDraft']];
  return {
    short: 'mv', tag: 'technique', title: 'Move and rename with mv',
    body: [
      '<code>mv notes.txt draft.txt</code> gives the same file a new name. <code>mv draft.txt docs/</code> moves the file into an existing directory, keeping the name.',
      'Within the same filesystem the change is typically quick because <code>mv</code> updates directory entries. The file’s contents stay the same.',
    ],
    callout: { type: 'key', text: 'Across filesystems, mv normally copies the data first and removes the source after the copy succeeds.' },
    caption: '<code>cat</code> shows the <b>original contents</b>.',
    ...fileStep('Original', projectScene(original, fileRun(['you', 'shell', 'project', 'moveSource'])),
      PROJECT_PATH, 'cat notes.txt', ['Release notes']),
    reveal: fileBeats(
      projectBeat(1, 'Rename', '<code>notes.txt</code> becomes <b>draft.txt</b> at the same location.', 'mv notes.txt draft.txt',
        projectScene(original, fileRun(['you', 'shell', 'project', 'moveSource']), {
          labels: { moveSource: 'draft.txt' }, states: highlights('moveSource'),
        }), ['$ mv notes.txt draft.txt']),
      projectBeat(2, 'Move', '<code>mv</code> moves <b>the same file</b> into <code>docs/</code>.', 'mv draft.txt docs/',
        moved(projectScene(destination, [fileMove(['moveSource', 'project', 'docs', 'movedDraft'], 540),
          go(['movedDraft', 'docs', 'project', 'shell', 'you'], 'response', { delay: 1620, hopMs: 310 })]),
          'moveSource', 'movedDraft', 1620, 'draft.txt'), ['$ mv draft.txt docs/']),
      projectBeat(3, 'Read back', 'Reading the new path shows <b>unchanged contents</b>.', 'cat docs/draft.txt',
        projectScene(destination, fileRun(['you', 'shell', 'project', 'docs', 'movedDraft']), {
          tags: { movedDraft: fileTag('Same contents') },
        }), ['$ cat docs/draft.txt', 'Release notes']),
      projectBeat(4, 'Check location', '<code>ls</code> confirms <b>draft.txt</b> is inside <code>docs/</code>.', 'ls docs',
        projectScene(destination, fileRun(['you', 'shell', 'project', 'docs']), { states: highlights('movedDraft') }), ['$ ls docs', 'draft.txt']),
    ),
  };
}

function filesRemove() {
  const retained = projectBranch('keepLog');
  const backup = [...projectBranch('rmBackup'), ['rmBackup', 'rmApp']];
  const cache = [...projectBranch('cache'), ['cache', 'buffer']];
  const all = [...retained, ...projectBranch('oldLog'), ...backup, ...cache];
  const noOld = [...retained, ...backup, ...cache];
  const noBackup = [...retained, ...cache];
  const removal = (tree, path, disappearing) => projectScene(tree, fileRun(['you', 'shell', 'project', ...path]), {
    tags: { shell: fileTag('No recycle bin', 'amber') },
    states: Object.fromEntries(disappearing.map(([id]) => [id, 'hidden'])),
    nodeCues: Object.fromEntries(disappearing.map(([id, at]) => [id, removed(at)])),
  });
  return {
    short: 'rm', tag: 'tradeoff', title: 'Remove files and directories safely',
    body: [
      'Plain <code>rm</code> can unlink a file but refuses a directory. <code>rm -r</code> removes a directory tree, working through its children.',
      '<code>rm -i</code> asks for a decision. Adding <code>-f</code> suppresses prompts and ignores missing paths. Use the example only with a disposable scratch directory.',
    ],
    callout: { type: 'warn', text: 'There is no recycle bin. Check the exact path with ls before using rm -r or rm -rf.' },
    caption: 'Plain <code>rm</code> refuses a <b>directory</b>.',
    ...fileStep('Directory error', projectScene(all, fileRun(['you', 'shell', 'project', 'rmBackup'], true), {
      badges: { rmBackup: fileTag('Is a directory', 'bad') },
    }), PROJECT_PATH, 'rm backup', ["! rm: cannot remove 'backup': Is a directory"], 1),
    reveal: fileBeats(
      projectBeat(1, 'Remove file', '<code>rm</code> removes the <b>old.log</b> entry.', 'rm old.log',
        removal(all, ['oldLog'], [['oldLog', 1330]]), ['$ rm old.log']),
      projectBeat(2, 'Recursive', '<code>rm -r</code> removes the <b>child, then its parent</b>.', 'rm -r backup',
        removal(noOld, ['rmBackup', 'rmApp'], [['rmApp', 1340], ['rmBackup', 1840]]), ['$ rm -r backup']),
      projectBeat(3, 'Ask first', '<code>rm -i</code> asks, and answering <b>n</b> keeps the file.', 'rm -i keep.log',
        projectScene(noBackup, fileRun(['you', 'shell', 'project', 'keepLog']), {
          states: highlights('keepLog'), badges: { keepLog: fileTag('Remove? n', 'amber') },
        }), ['$ rm -i keep.log', "rm: remove regular empty file 'keep.log'? n"]),
      projectBeat(4, 'Forced removal', '<code>rm -rf</code> wipes the <b>scratch cache</b> without a prompt.', 'rm -rf cache/',
        removal(noBackup, ['cache', 'buffer'], [['buffer', 1340], ['cache', 1840]]), ['$ rm -rf cache/']),
      projectBeat(5, 'Verify', '<code>ls</code> shows <b>only keep.log</b> remains.', 'ls',
        projectScene(retained, fileRun(['you', 'shell', 'project']), { states: highlights('keepLog') }), ['$ ls', 'keep.log']),
    ),
  };
}

function filesFind() {
  const tree = [...projectBranch('src', 'docs', 'readme'), ['src', 'appLog'], ['docs', 'docsLog']];
  const walk = ['you', 'shell', 'project', 'src', 'appLog', 'src', 'project', 'docs', 'docsLog', 'docs',
    'project', 'readme', 'project', 'shell', 'you'];
  const names = ['project', 'src', 'appLog', 'docs', 'docsLog', 'readme'];
  const hopMs = 205;
  const scan = (tag, matches) => projectScene(tree, [go(walk, 'request', {
    hopMs, kinds: [...Array(12).fill('request'), 'response', 'response'],
  })], {
    tags: { shell: fileTag(tag, 'amber') },
    states: Object.fromEntries(names.map(id => [id, matches.includes(id) ? 'ok' : 'dim'])),
    nodeCues: Object.fromEntries(names.map(id => [id, { at: hopMs * walk.indexOf(id) }])),
  });
  const logs = ['appLog', 'docsLog'];
  const both = ['./src/app.log', './docs/old.log'];
  const age = 'find . -type f -name "*.log" -mtime +7';
  const size = age + ' -size +10M';
  return {
    short: 'find', tag: 'tradeoff', title: 'Search a directory tree with find',
    body: [
      'The dot in <code>find .</code> starts at the current directory. Quote <code>"*.log"</code> so Bash passes the pattern to <code>find</code>. The illustration shows one possible visit order.',
      'Add filters to narrow the results. Both example logs are at least eight days old, and only <code>old.log</code> is larger than 10 MiB.',
    ],
    callout: { type: 'key', text: 'Read the matching paths before adding an action to a find command.' },
    caption: '<code>pwd</code> identifies the <b>start of the search</b>.',
    ...fileStep('Start here', projectScene(tree, fileRun(['you', 'shell', 'project'])), PROJECT_PATH, 'pwd', [PROJECT_PATH]),
    reveal: fileBeats(
      projectBeat(1, 'Name', '<b>-name</b> keeps filenames ending in <code>.log</code>.', 'find . -name "*.log"',
        scan('-name "*.log"', logs), ['$ find . -name "*.log"', ...both]),
      projectBeat(2, 'Regular files', '<b>-type f</b> restricts the log matches to regular files.', 'find . -type f -name "*.log"',
        scan('-type f', logs), ['$ find . -type f -name "*.log"', ...both]),
      projectBeat(3, 'Directories', '<b>-type d</b> matches only directories.', 'find . -type d',
        scan('-type d', ['project', 'src', 'docs']), ['$ find . -type d', '.', './src', './docs']),
      projectBeat(4, 'Age', '<b>-mtime +7</b> keeps logs at least eight full days old.', age,
        scan('-mtime +7', logs), [`$ ${age}`, ...both]),
      projectBeat(5, 'Size', '<b>-size +10M</b> leaves only the larger log.', size,
        scan('-size +10M', ['docsLog']), [`$ ${size}`, './docs/old.log']),
      projectBeat(6, 'Preview', '<b>-exec ls</b> lists the matches without modifying them.', 'find . -type f -name "*.log" -exec ls {} +',
        scan('-exec ls {} +', logs), ['$ find . -type f -name "*.log" -exec ls {} +', './docs/old.log  ./src/app.log']),
    ),
  };
}

function filesRecap() {
  const folders = [...entry, ['projectEntry', 'treeDocs']];
  const original = [...folders, ['projectEntry', 'recapNotes']];
  const copied = [...original, ['projectEntry', 'notesCopy']];
  const organized = [...folders, ['projectEntry', 'notesCopy'], ['treeDocs', 'treeDraft']];
  const mkdir = 'mkdir -p project/docs';
  return {
    short: 'Recap', tag: 'recap', title: 'Build and clean up a project tree',
    body: [
      'Use <code>mkdir</code> and <code>touch</code> to create a project, then <code>cp</code> to make a separate copy and <code>mv</code> to organize the original.',
      'Use <code>find</code> to verify the exact path you want to clean up. Remove the temporary copy once you’ve confirmed the file you want to keep.',
    ],
    callout: { type: 'key', text: 'Next, User Management explains how Linux accounts control who can access these files.' },
    caption: '<code>pwd</code> confirms your <b>home directory</b>.',
    ...fileStep('Start', fileScene('home', [], fileRun(['you', 'shell', 'home'])), HOME_PATH, 'pwd', [HOME_PATH]),
    reveal: fileBeats(
      homeBeat(1, 'Create project', '<code>mkdir -p</code> starts by adding <b>project/</b>.', mkdir,
        fileScene('home', entry, fileRun(['you', 'shell', 'home', 'projectEntry'])), [`$ ${mkdir}`]),
      homeBeat(2, 'Create docs', 'The same command adds the <b>docs/</b> child.', mkdir,
        fileScene('home', folders, fileRun(['you', 'shell', 'home', 'projectEntry', 'treeDocs']))),
      homeBeat(3, 'Create file', '<code>touch</code> creates an <b>empty notes file</b>.', 'touch project/notes.txt',
        fileScene('home', original, fileRun(['you', 'shell', 'home', 'projectEntry', 'recapNotes'])), ['$ touch project/notes.txt']),
      homeBeat(4, 'Copy', '<code>cp</code> adds a <b>separate backup</b>.', 'cp project/notes.txt project/notes.bak',
        fileScene('home', copied, [fileTransfer(['recapNotes', 'notesCopy'], 1050)], {
          states: highlights('notesCopy'), nodeCues: { notesCopy: arrived(1050) },
        }), ['$ cp project/notes.txt project/notes.bak']),
      homeBeat(5, 'Move', '<code>mv</code> puts the original in <b>docs/</b> as <code>draft.txt</code>.', 'mv project/notes.txt project/docs/draft.txt',
        moved(fileScene('home', organized, [fileMove(['recapNotes', 'projectEntry', 'treeDocs', 'treeDraft'], 520)]),
          'recapNotes', 'treeDraft', 1560, 'draft.txt'), ['$ mv project/notes.txt project/docs/draft.txt']),
      homeBeat(6, 'Find', '<code>find</code> returns the <b>backup path</b>.', 'find project -name "*.bak"',
        fileScene('home', organized, fileRun(['you', 'shell', 'home', 'projectEntry', 'notesCopy']), {
          states: highlights('notesCopy'),
        }), ['$ find project -name "*.bak"', 'project/notes.bak']),
      homeBeat(7, 'Remove', '<code>rm</code> removes the backup and leaves <b>the draft</b>.', 'rm project/notes.bak',
        fileScene('home', organized, fileRun(['you', 'shell', 'home', 'projectEntry', 'notesCopy']), {
          states: { notesCopy: 'hidden', ...highlights('treeDraft') }, nodeCues: { notesCopy: removed(1300) },
        }), ['$ rm project/notes.bak']),
    ),
  };
}

export {
  basicsAt, basicsBand, SCREEN, SHELL_COL, SYSTEM, DEVICES, userNode, shellNode,
  commandDir, commandFile, commandBeat, commandsScene, withGuides,
  fileBeats as transcriptBeats, fileRun as lessonRoundTrip,
};

export default {
  // ------------------------------------------------------------------ 1. Linux Basics
  // Leave room for the command and result to travel between the four layers.
  basics: {
    shapes: true,
    diagram: 'landscape',
    gridFade: true,
    subtitle: 'What Linux actually is: the hardware, the kernel that runs it, the shell you type into, the system calls between them — and why there are so many distributions.',
    minutes: 12, level: 'Beginner',
    metrics: [
      { id: 'cmd', label: 'Command', icon: 'terminal' },
      { id: 'layer', label: 'Layer', icon: 'layers' },
      { id: 'result', label: 'Result', icon: 'check' },
    ],
    legend: LEGEND,
    nodes: {
      you: { ...userNode, ...basicsAt(SCREEN, .95) },
      shell: { ...shellNode, ...basicsAt(SHELL_COL, -.8) },
      kernel: { ...KERNEL, ...basicsAt(SYSTEM, .55), s: 1.85, h: 1.18 },
      hw: { kind: 'hw', ...basicsAt(DEVICES, -.7), label: 'Hardware', sub: 'CPU · RAM · I/O', s: 1.8, h: 1.03 },
      cpu: { kind: 'hw', ...basicsAt(DEVICES, -2.6), label: 'CPU', icon: 'cpu', s: 1.8, h: 1.03 },
      ram: { kind: 'hw', ...basicsAt(DEVICES, 2.3), label: 'RAM', icon: 'layers', s: 1.8, h: 1.03 },
      nic: { kind: 'hw', ...basicsAt(DEVICES, 3.3), label: 'Network', icon: 'globe', s: 1.75, h: 1.03 },
      backup: { kind: 'proc', shape: 'box', ...basicsAt(SHELL_COL, LANE), label: 'backup', s: 1.7, h: 1.04 },
      bin: { ...dirNode('/usr/bin', SYSTEM, -4), ...basicsAt(SYSTEM, -4) },
      ls: { kind: 'proc', ...basicsAt(SYSTEM, -.6), label: 'ls', s: 1.7, h: 1.04 },
      head: { kind: 'proc', ...basicsAt(DEVICES, 3.4), label: 'head', s: 1.7, h: 1.04 },
      programLs: { kind: 'proc', ...basicsAt(SHELL_COL, -.8), label: 'ls', s: 1.7, h: 1.04 },
      buggy: { kind: 'proc', shape: 'box', ...basicsAt(SHELL_COL, 1.9), label: 'Buggy app', s: 1.9, h: 1.04 },
      ubuntu: { kind: 'pkg', ...basicsAt(SHELL_COL, -2.65), label: 'Ubuntu', s: 1.7, h: 1.04, tone: 'dns' },
      debian: { kind: 'pkg', ...basicsAt(SHELL_COL, 2.85), label: 'Debian', s: 1.7, h: 1.04, tone: 'dns' },
      fedora: { kind: 'pkg', ...basicsAt(DEVICES, -2.65), label: 'Fedora', s: 1.7, h: 1.04, tone: 'queue' },
      rhel: { kind: 'pkg', ...basicsAt(DEVICES, 2.85), label: 'RHEL', s: 1.7, h: 1.04, tone: 'queue' },
      // "Linux at a glance" only: the uname program the shell starts, the kernel it asks, and the
      // hardware the kernel runs (placed under the kernel so the stage never clips its label).
      ovTools: { kind: 'pkg', ...basicsAt(3.1, -3.05), label: 'GNU tools & apps', s: 1.65, h: 1.04 },
      ovUname: { kind: 'proc', ...basicsAt(3.95, .95), label: 'uname', sub: 'program', s: 1.7, h: 1.04 },
      ovKernel: { ...KERNEL, ...basicsAt(5.85, -.8), s: 1.85, h: 1.18 },
      ovHw: { kind: 'hw', ...basicsAt(5.85, 2.75), label: 'Hardware', sub: 'CPU · RAM', s: 1.8, h: 1.03 },
    },
    learn: [
      { text: 'Linux is a kernel; an OS is kernel + tools', at: 0 },
      { text: 'How the kernel shares CPU, memory and devices', at: 1 },
      { text: 'What the shell does with your command', at: 2 },
      { text: 'System calls: the only door into the kernel', at: 3 },
      { text: 'Distributions and their package families', at: 4 },
      { text: 'How all the layers fit together', at: 5 },
    ],
    steps: withGuides('basics', [
      linuxOverview(),
      basicsKernel(),
      basicsShell(),
      basicsSyscalls(),
      basicsDistros(),
      basicsRecap(),
    ]),
  },

  // ------------------------------------------------------------------ 2. Linux Commands
  commands: {
    shapes: true,
    diagram: 'landscape',
    gridFade: true,
    subtitle: 'Read the Bash prompt, explore directories, work with text, find help and check what happened.',
    minutes: 12, level: 'Beginner',
    metrics: [
      { id: 'cwd', label: 'Current directory', icon: 'folder' },
      { id: 'cmd', label: 'Last command', icon: 'terminal' },
      { id: 'exit', label: 'Exit code', icon: 'check' },
    ],
    legend: LEGEND,
    nodes: {
      you: { ...userNode, ...basicsAt(SCREEN, .95) },
      shell: { ...shellNode, ...basicsAt(SHELL_COL, -.8) },
      account: { kind: 'user', ...basicsAt(SYSTEM, .55), label: 'Account', sub: 'alex', s: 1.86, h: 1.03 },
      cwd: commandDir('/home/alex', SYSTEM, .55),
      projects: commandDir('projects', DEVICES, -2.82),
      notes: { ...commandFile('notes.txt', DEVICES), hudBelow: true },
      dotfile: { ...commandFile('.bashrc', DEVICES, 3.5), hudBelow: true },
      root: commandDir('/', SYSTEM, .55),
      home: commandDir('/home', DEVICES, -1.7),
      etc: commandDir('/etc', DEVICES, 2.1),
      alex: commandDir('/home/alex', 8, -.35),
      editFile: commandFile('notes.txt', SYSTEM, .55),
      manual: { ...commandFile('Manual', SYSTEM, -2.6), icon: 'book' },
      usage: commandFile('Help', SYSTEM, 2.25),
      lookup: { kind: 'proc', ...basicsAt(DEVICES, -.2), label: 'Bash type', s: 1.8, h: 1.02 },
      hist: { kind: 'log', ...basicsAt(SYSTEM, .25), label: 'History', s: 1.86, h: 1.03 },
      ...historyNodes,
    },
    learn: [
      { text: 'Decode the user, host, directory and privilege symbol', at: 0 },
      { text: 'Find and inspect directory entries with pwd and ls', at: 1 },
      { text: 'Move with absolute and relative paths', at: 2 },
      { text: 'Read files and redirect output safely', at: 3 },
      { text: 'Find command syntax and options', at: 4 },
      { text: 'Recall commands and inspect exit status', at: 5 },
      { text: 'Combine navigation, listing and reading', at: 6 },
    ],
    steps: withGuides('commands', [
      ['Typo', commandsPrompt()],
      ['Directory', commandsList()],
      ['Missing', commandsPaths()],
      ['Missing', commandsText()],
      ['Find help', commandsHelp()],
      ['Recorded', commandsHistory()],
      ['Start', commandsRecap()],
    ].map(([opening, step]) => ({
      ...step,
      beatLabels: [opening, ...step.reveal.map(beat => beat.beatLabel)],
    }))),
  },

  // ------------------------------------------------------------------ 3. File and Directory Management
  files: {
    shapes: true,
    diagram: 'landscape',
    gridFade: true,
    subtitle: 'Create, copy, move, delete and find files and directories safely.',
    minutes: 12, level: 'Beginner',
    metrics: [
      { id: 'cwd', label: 'Current directory', icon: 'folder' },
      { id: 'cmd', label: 'Last command', icon: 'terminal' },
      { id: 'exit', label: 'Exit code', icon: 'check' },
    ],
    legend: LEGEND,
    nodes: fileNodes,
    learn: [
      { text: 'See how a directory tree organizes loose files', at: 0 },
      { text: 'Create directories and missing parents with mkdir', at: 1 },
      { text: 'Create empty files and update timestamps with touch', at: 2 },
      { text: 'Copy files and directory trees with cp', at: 3 },
      { text: 'Rename and move files with mv', at: 4 },
      { text: 'Remove files and directories safely', at: 5 },
      { text: 'Find files by name, type, age and size', at: 6 },
      { text: 'Build a project tree and clean up a verified path', at: 7 },
    ],
    steps: withGuides('files', [filesOverview(), filesMkdir(), filesTouch(), filesCopy(), filesMove(), filesRemove(), filesFind(), filesRecap()]
      .map(({ opening, ...step }) => ({ ...step, beatLabels: [opening, ...step.reveal.map(beat => beat.beatLabel)] }))),
  },
};

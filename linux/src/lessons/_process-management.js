import foundations, {
  basicsAt, basicsBand, commandFile, SYSTEM, DEVICES, commandsScene, commandBeat, transcriptBeats, lessonRoundTrip, withGuides,
} from './ch01-foundations.js';
import { bad, good, warn, term, LEGEND, KERNEL } from './_kit.js';
import { createShell } from '../shell/engine.js';

export const PROCESS_FIXTURES = {
  metrics: { cpu: 48, usedMiB: 2412, load: '1.21, 0.98, 0.71' },
  processes: {
    1: { name: '/sbin/init', comm: 'systemd', user: 'root', ppid: 0, nice: 0, state: 'Ss' },
    2321: { name: 'gzip -c report.log', user: 'alex', ppid: 2817, nice: 0, cpu: 3.4, memory: 0.2, tty: 'pts/0' },
    2817: { name: 'bash', user: 'alex', ppid: 1, nice: 0, state: 'Ss', tty: 'pts/0' },
    2930: { name: 'sleep 90', user: 'alex', ppid: 2817, nice: 0, tty: 'pts/0' },
    3120: { name: 'python train.py', user: 'alex', ppid: 2817, nice: 0, state: 'R', cpu: 92, memory: 6.1, rss: 511705, vsz: 724000, tty: 'pts/0' },
    3301: { name: '/bin/bash backup.sh', user: 'alex', ppid: 2817, nice: 0, cpu: 4.2, memory: 9.2, rss: 771752, vsz: 864000, tty: 'pts/0', ignoreTerm: true },
  },
};

const processNode = (label, sub, column, lane) => ({ kind: 'proc', ...basicsAt(column, lane), label, sub, s: 1.78, h: 1.02 });
const PROCESS_BAND = { ...basicsBand('process-table', 'PROCESS TABLE', 'hw', [5.04, 7.8], [-3.4, 4.2]), labelEnd: true };
const nodes = {
  you: foundations.basics.nodes.you,
  shell: foundations.basics.nodes.shell,
  scheduler: { ...KERNEL, ...basicsAt(SYSTEM, .15), label: 'Kernel', sub: 'scheduler', s: 1.85, h: 1.12 },
  init: processNode('systemd', 'PID 1', DEVICES, -2.7),
  worker: processNode('Python', 'PID 3120', DEVICES, -.05),
  backup: processNode('Backup', 'PID 3301', DEVICES, 2.65),
  signal: { ...commandFile('Signal', SYSTEM, -2.65), icon: 'zap' },
  jobs: { ...commandFile('Job table', SYSTEM, .15), icon: 'list' },
  sleep: processNode('sleep', 'PID 3302', DEVICES, -.05),
  detached: processNode('nohup sleep', 'PID 3303', DEVICES, 2.65),
};
const link = (from, to) => ({ from, to, heads: 'both' });
const note = (text, tone = 'green') => ({ text, tone });
function inspect(targets, focus = targets.at(-1), details = {}) {
  const system = ['scheduler', ...targets];
  const scene = commandsScene(system, [link('shell', 'scheduler'), ...targets.map((id) => link('scheduler', id))],
    lessonRoundTrip(['you', 'shell', 'scheduler', ...(focus ? [focus] : [])]), details);
  return { ...scene, zones: targets.length ? [...scene.zones, PROCESS_BAND] : scene.zones };
}
function send(target, text, final = false) {
  return inspect(['signal', target], target, {
    edges: [link('you', 'shell'), link('shell', 'scheduler'), link('scheduler', 'signal'), link('signal', target)],
    flows: lessonRoundTrip(['you', 'shell', 'scheduler', 'signal', target]),
    tags: { signal: note(text, final ? 'bad' : 'amber') },
    states: final ? { [target]: 'down' } : {},
  });
}
function jobScene(targets = [], target = targets.at(-1), tags = {}) {
  const scene = commandsScene(['jobs', ...targets], [link('shell', 'jobs'), ...targets.map((id) => link('jobs', id))],
    lessonRoundTrip(['you', 'shell', 'jobs', ...(target ? [target] : [])]), { tags });
  return { ...scene, zones: targets.length ? [...scene.zones, PROCESS_BAND] : scene.zones };
}

const snapshotHead = (lines) => lines.filter(Boolean).slice(0, 5);
const snapshotRow = (lines) => [lines[6], lines[7]].filter(Boolean);
const snapshotFor = (pid) => (lines) => [lines[6], lines.find((line) => line.trim().startsWith(pid + ' '))].filter(Boolean);
const listTop = (lines) => lines.slice(0, 3);
const forest = (lines) => lines.filter((line, index) => index === 0 || /\b(?:1|2817|3120)\b/.test(line) && !/gzip|backup|sleep/.test(line));

const story = (short, title, tag, body, opening, beats) => ({ short, title, tag, body, opening, beats });
const shot = (label, text, scene, commands, pid = '—', cpu = '—', view) => ({ label, text, scene, commands: [commands].flat(), pid, cpu, view });
const scenes = [
  story('Processes', 'What is a Linux process?', 'problem', [
    'A <b>process</b> is a running instance of a program. Linux gives it a <b>PID</b>, records its owner and parent, and tracks its state.',
    'On this host <code>systemd</code> is PID 1. Bash can start child processes, and the kernel’s scheduler shares CPU time among runnable processes.',
  ], shot('PID 1', '<b>systemd</b> is PID 1 on this Linux host.', inspect(['init']), 'ps -p 1 -o pid,comm', '1'),
  [
    shot('Shell', 'Bash has its own PID, owner and state.', inspect(['init'], 'init', { tags: { shell: note('PID 2817') } }), 'ps -p 2817 -o pid,ppid,user,stat,comm', '2817'),
    shot('Child', 'The Python worker has a PPID of 2817, the Bash process that started it.', inspect(['init', 'worker'], 'worker', { tags: { worker: note('PPID 2817') } }), 'ps -p 3120 -o pid,ppid,user,stat,comm', '3120'),
    shot('State', '<code>R</code> marks a running or runnable task. <code>S</code> marks interruptible sleep.', inspect(['init', 'worker'], 'worker', { states: { worker: 'hot' } }), 'ps -p 1,2817,3120 -o pid,ppid,user,stat,comm', '3120'),
  ]),
  story('ps', 'Read a process snapshot with ps', 'technique', [
    '<code>ps</code> reads the process table once. <code>ps aux</code> adds a system-wide view with CPU and memory columns. <code>ps -ef --forest</code> adds a parent-child tree.',
    'Use <code>pgrep -a</code> when you know the executable name. Sort a full snapshot with <code>--sort=-%cpu</code> to bring the larger lifetime CPU averages to the top.',
  ], shot('This terminal', 'Start with the processes associated with this terminal.', inspect(['worker']), 'ps', '3120'),
  [
    shot('All processes', '<code>ps aux</code> includes jobs with no controlling terminal.', inspect(['init', 'worker', 'backup'], 'init'), 'ps aux', 'All', '—', listTop),
    shot('Parent tree', '<code>--forest</code> indents child processes beneath their parents.', inspect(['init', 'worker'], 'worker', { tags: { worker: note('Child of Bash') } }), 'ps -ef --forest', '3120', '—', forest),
    shot('Match name', '<code>pgrep -a</code> returns the PID and full command line for Python.', inspect(['worker']), 'pgrep -a python', '3120'),
    shot('Sort by CPU', 'The worker leads this snapshot at <b>92.0%</b> CPU.', inspect(['worker', 'backup'], 'worker', { states: { worker: 'hot' } }), 'ps aux --sort=-%cpu', '3120', '92.0%', listTop),
  ]),
  story('top', 'Read the live view in top', 'technique', [
    '<code>top</code> refreshes a host summary and a process table. Load average shows demand over 1, 5 and 15 minutes. CPU and memory figures answer different questions about what is busy.',
    'In interactive <code>top</code>, press <kbd>P</kbd> for CPU, <kbd>M</kbd> for memory and <kbd>q</kbd> to quit. <code>htop</code> is an alternative if installed. The lab uses batch samples to make each view reproducible.',
  ], shot('Host overview', 'A batch sample captures load, task counts, CPU and memory.', inspect(['worker', 'backup']), 'top -b -n 1', 'All', '48% host', snapshotHead),
  [
    shot('CPU view', 'Sort by CPU to see the busiest process during the sample.', inspect(['worker', 'backup'], 'worker', { states: { worker: 'hot' } }), 'top -b -n 1 -o %CPU', '3120', '92.0%', snapshotRow),
    shot('Memory view', 'Memory sorting puts the backup process first.', inspect(['worker', 'backup'], 'backup', { tags: { backup: note('9.2% memory') } }), 'top -b -n 1 -o %MEM', '3301', '4.2%', snapshotRow),
    shot('One PID', 'Focus on PID 3120. Press <kbd>q</kbd> to leave interactive top.', inspect(['worker']), 'top -b -n 1 -p 3120', '3120', '92.0%', snapshotFor('3120')),
  ]),
  story('kill & signals', 'Stop a process with signals', 'technique', [
    'Send <b>SIGTERM</b> first with <code>kill PID</code> so a process can clean up. Exit 0 means delivery succeeded. Check the process table to see whether the target exited.',
    'If an identified process has to be stopped immediately, <code>kill -9</code> sends <b>SIGKILL</b> and skips cleanup. Preview name matches before using <code>pkill</code> or Linux <code>killall</code>.',
  ], shot('Identify target', 'Confirm the worker’s PID before sending a signal.', inspect(['worker']), 'ps -p 3120 -o pid,comm', '3120'),
  [
    shot('Send TERM', 'The worker exits after TERM. The subsequent <code>ps</code> exits 1 because the PID is gone.', send('worker', 'SIGTERM', true), ['kill 3120', 'ps -p 3120'], '3120'),
    shot('Check again', 'TERM was accepted, but the backup process is still present.', send('backup', 'SIGTERM'), ['kill -TERM 3301', 'ps -p 3301 -o pid,stat,comm'], '3301'),
    shot('Force stop', 'KILL ends the unresponsive backup process. A follow-up check confirms it is gone.', send('backup', 'SIGKILL', true), ['kill -9 3301', 'ps -p 3301'], '3301'),
    shot('Match exactly', 'Preview the name match, then signal the matching <code>sleep</code> process.', inspect(['signal'], 'signal', { tags: { signal: note('Exact name') } }), ['pgrep -ax sleep', 'pkill -TERM -x sleep'], '2930'),
    shot('By name', 'Linux <code>killall</code> sends TERM to the example <code>gzip</code> process.', inspect(['signal'], 'signal', { tags: { signal: note('Name: gzip') } }), ['killall -TERM gzip', 'ps -p 2321'], '2321'),
  ]),
  story('nice', 'Adjust scheduling weight with nice', 'tradeoff', [
    '<code>nice</code> starts a new command with an adjustment. <code>renice</code> changes an existing process. A larger nice value typically gives ordinary tasks less CPU weight when they compete.',
    'The <b>NI</b> column is niceness. <b>PR</b> in <code>top</code> is the displayed scheduler priority. An ordinary process owner can usually lower its own priority by increasing NI.',
  ], shot('Current NI', 'The backup process begins with niceness 0.', inspect(['backup']), 'ps -p 3301 -o pid,ni,comm', '3301'),
  [
    shot('Start at NI 10', 'Start a separate background job and verify its niceness.', inspect(['sleep'], 'sleep', { tags: { sleep: note('NI 10') } }), ['nice -n 10 sleep 300 &', 'ps -p 3302 -o pid,ni,comm'], '3302'),
    shot('Change NI', 'Increase the running backup process’s niceness from 0 to 15.', inspect(['backup'], 'backup', { tags: { backup: note('NI 0 → 15') } }), 'renice -n 15 -p 3301', '3301'),
    shot('Verify', '<code>ps</code> confirms NI 15 on PID 3301.', inspect(['backup'], 'backup', { tags: { backup: note('NI 15') } }), 'ps -p 3301 -o pid,ni,pri,comm', '3301'),
    shot('Read PR', 'In this <code>top</code> view the backup process has PR 35 and NI 15.', inspect(['backup'], 'backup', { tags: { backup: note('PR 35') } }), 'top -b -n 1 -p 3301', '3301', '4.2%', snapshotFor('3301')),
  ]),
  story('Jobs: fg & bg', 'Control jobs in your Bash session', 'technique', [
    'Append <code>&amp;</code> to start a background job. <code>jobs -l</code> shows job numbers and PIDs. <code>fg %1</code> gives job 1 the terminal; <kbd>Ctrl+Z</kbd> suspends it so <code>bg %1</code> can resume it in the background.',
    '<code>nohup</code> makes the command ignore hangup and redirects terminal output if needed. Use <code>&amp;</code> separately to background it. The lab models job states without waiting for the sleep duration.',
  ], shot('Empty table', '<code>jobs</code> lists jobs tracked by this shell. This shell has none yet.', jobScene(), 'jobs', '—'),
  [
    shot('Background', 'Bash runs sleep in the background and prints the job number and PID.', jobScene(['sleep'], 'sleep', { sleep: note('Job 1') }), 'sleep 300 &', '3302'),
    shot('List jobs', '<code>jobs -l</code> shows job 1 as running and prints its PID.', jobScene(['sleep'], 'sleep', { jobs: note('Running') }), 'jobs -l', '3302'),
    shot('Foreground', '<code>fg</code> returns the job to the terminal. <kbd>Ctrl+Z</kbd> suspends it.', jobScene(['sleep'], 'sleep', { jobs: note('Stopped', 'amber') }), ['fg %1', '^Z'], '3302'),
    shot('Resume', '<code>bg</code> resumes job 1 and returns control to Bash.', jobScene(['sleep'], 'sleep', { jobs: note('Running') }), 'bg %1', '3302'),
    shot('Ignore hangup', '<code>nohup</code> starts a second sleep that ignores SIGHUP.', jobScene(['sleep', 'detached'], 'detached', { detached: note('Job 2') }), 'nohup sleep 300 &', '3303'),
  ]),
  story('Recap', 'Find, inspect, adjust, and stop', 'recap', [
    'The Python worker is busy. Locate it with <code>pgrep</code>, then inspect only that PID with <code>top</code>.',
    'If it should keep working, adjust its niceness and verify the change. If it should stop, send TERM and check the PID again. Next, learn how systemd manages services.',
  ], shot('Busy host', 'The CPU-sorted snapshot shows which process to investigate.', inspect(['worker', 'backup'], 'worker', { states: { worker: 'hot' } }), 'ps aux --sort=-%cpu', '3120', '92.0%', listTop),
  [
    shot('Find', 'Use an exact name match to get the worker PID.', inspect(['worker']), 'pgrep -ax python', '3120'),
    shot('Inspect', 'Read a top sample for the worker before changing it.', inspect(['worker'], 'worker', { states: { worker: 'hot' } }), 'top -b -n 1 -p 3120', '3120', '92.0%', snapshotFor('3120')),
    shot('Adjust', 'Reduce its scheduling weight and confirm NI 10.', inspect(['worker'], 'worker', { tags: { worker: note('NI 10') } }), ['renice -n 10 -p 3120', 'ps -p 3120 -o pid,ni,%cpu,comm'], '3120', '92.0%'),
    shot('Stop and check', 'Send TERM and confirm the worker has exited. Next is Service Management.', send('worker', 'SIGTERM', true), ['kill 3120', 'ps -p 3120'], '3120'),
  ]),
];

function runFrame(shell, frame) {
  const lines = [];
  const commands = frame.commands.map((command) => {
    const { out, err, code } = shell.run(command);
    lines.push(command === '^Z' ? '^Z' : '$ ' + command);
    const output = out ? out.split('\n') : [];
    lines.push(...(frame.view ? frame.view(output) : output));
    if (err) lines.push(...err.split('\n').map((message) => (code ? '! ' : '') + message));
    return { command, code };
  });
  const { command, code } = commands.at(-1);
  const exit = code === 148 ? warn('148') : code ? bad(String(code)) : good('0');
  return { lines: lines.slice(0, 6), commands, cmd: command === '^Z' ? 'fg %1' : command, metrics: { pid: frame.pid, cpu: frame.cpu, exit } };
}

export const processPractice = [];
const steps = withGuides('processes', scenes.map(({ opening, beats, ...step }) => {
  const shell = createShell({ fixtures: PROCESS_FIXTURES });
  const start = runFrame(shell, opening);
  const frames = beats.map((frame, index) => {
    const result = runFrame(shell, frame);
    return { frame: commandBeat(index + 1, frame.label, frame.text, frame.scene, result.cmd, result.lines, result.metrics), commands: result.commands };
  });
  processPractice.push({
    title: step.title,
    scenario: step.body[0].replace(/<[^>]+>/g, '').replaceAll('&amp;', '&'),
    goals: beats.map(({ text }) => text.replace(/<[^>]+>/g, '').replaceAll('&amp;', '&')),
    steps: frames.map(({ commands }) => commands),
  });
  return {
    ...step, ...opening.scene, caption: opening.text, route: 'straight', fixedCamera: true,
    panels: [term(start.lines)], metrics: { cmd: start.cmd, ...start.metrics },
    reveal: transcriptBeats(...frames.map(({ frame }) => frame)),
    beatLabels: [opening.label, ...beats.map(({ label }) => label)],
  };
}));

export const processes = {
  diagram: 'landscape', gridFade: true,
  subtitle: 'Read process state, find a busy PID, send signals, adjust priority and manage Bash jobs.',
  minutes: 14, level: 'Beginner',
  metrics: [
    { id: 'cmd', label: 'Command', icon: 'terminal' },
    { id: 'pid', label: 'PID', icon: 'cog' },
    { id: 'cpu', label: 'CPU used', icon: 'gauge' },
    { id: 'exit', label: 'Exit code', icon: 'check' },
  ],
  legend: LEGEND, nodes, steps,
  learn: [
    'Read a process’s identity, owner, parent and state', 'Get and filter a process snapshot with ps',
    'Read CPU and memory in top', 'Send signals and verify the target stopped',
    'Change an ordinary process’s scheduling weight', 'Move jobs between foreground and background',
    'Find, inspect, adjust and stop a busy worker',
  ].map((text, at) => ({ text, at })),
};

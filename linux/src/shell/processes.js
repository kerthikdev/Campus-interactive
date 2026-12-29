// Commands operate only on the current lab's simulated process table and files.
const signals = { '0': '0', '1': 'HUP', '2': 'INT', '9': 'KILL', '15': 'TERM', '18': 'CONT', '19': 'STOP' };
const names = Object.keys(signals).filter((number) => number !== '0');
const foregroundKey = '^Z';

export function installProcessCommands({ S, fixtures, commands, path, node, seed, makeFile, canWrite, ok, fail }) {
  S.processes = Object.assign(Object.create(null), structuredClone(fixtures.processes ?? {
    1: { name: 'systemd', user: 'root', nice: 0 },
    2817: { name: 'bash', user: 'alex', nice: 0, ppid: 1, tty: 'pts/0' },
    812: { name: 'sshd', user: 'root', nice: 0, ppid: 1 },
  }));
  S.jobs = [];
  S.foreground = null;
  let nextPid = Math.max(3000, ...Object.keys(S.processes).map(Number)) + 1;
  const entries = () => Object.entries(S.processes);
  const tty = (process) => process.tty ?? '?';
  const state = (process) => process.stopped ? 'T' : process.state ?? 'S';
  const digits = (number) => Number(number ?? 0).toFixed(1);
  const comm = (process) => process.comm ?? (process.name.trim().split(/\s+/)[0] ?? '').split('/').at(-1);
  const accountExists = (user) => S.accounts[user] || entries().some(([, process]) => process.user === user);

  function inspect(args) {
    let mode = 'short', pids, users, sorting, forest = false, columns;
    for (let i = 0; i < args.length; i++) {
      const arg = args[i];
      if (arg === '-ww') continue; // simulator output is already untruncated
      if (arg === 'aux') mode = 'bsd';
      else if (arg === '-e' || arg === '-A') mode = 'all';
      else if (arg === '-ef' || arg === '-f') mode = 'full';
      else if (arg === '--forest') forest = true;
      else if (arg.startsWith('--sort=')) sorting = arg.slice(7);
      else if (arg === '-p') pids = args[++i]?.split(/[ ,]+/);
      else if (arg === '-u') users = args[++i]?.split(/[ ,]+/);
      else if (arg === '-o' || arg === '-eo') {
        if (arg === '-eo') mode = 'all';
        columns = args[++i]?.split(',');
      } else return fail(`error: unsupported ps option: ${arg}`, 1);
      if (i >= args.length) return fail('error: missing ps option argument', 1);
    }
    if (pids?.some((pid) => !/^\d+$/.test(pid))) return fail('error: process ID list syntax error', 1);
    if (users?.some((user) => !accountExists(user))) return fail('error: user name does not exist', 1);
    const header = { state: 'S', pcpu: '%CPU', lstart: 'STARTED', pid: 'PID', ppid: 'PPID', user: 'USER', uid: 'UID', stat: 'STAT', s: 'S', comm: 'COMMAND',
      cmd: 'CMD', args: 'COMMAND', '%cpu': '%CPU', '%mem': '%MEM', ni: 'NI', pri: 'PRI', tty: 'TTY', etime: 'ELAPSED',
      rss: 'RSS', vsz: 'VSZ', start: 'START', c: 'C', time: 'TIME', stime: 'STIME', command: 'COMMAND' };
    const sets = {
      short: ['pid', 'tty', 'time', 'cmd'],
      all: ['pid', 'tty', 'time', 'cmd'],
      full: ['uid', 'pid', 'ppid', 'c', 'stime', 'tty', 'time', 'cmd'],
      bsd: ['user', 'pid', '%cpu', '%mem', 'vsz', 'rss', 'tty', 'stat', 'start', 'time', 'command'],
    };
    const specs = (columns ?? sets[mode]).map((column) => column.split('='));
    if (specs.some(([column]) => !Object.hasOwn(header, column))) return fail('error: unsupported ps column', 1);
    let rows = entries().filter(([pid, p]) => {
      if (pids || users) return pids?.includes(pid) || users?.includes(p.user);
      return mode !== 'short' || p.user === S.user && tty(p) === 'pts/0';
    });
    const get = (pid, p, treePrefix = '') => ({
      state: state(p), pcpu: digits(p.cpu), lstart: p.longStart ?? p.start ?? '10:00',
      pid, ppid: p.ppid ?? (pid === '1' ? 0 : 1), user: p.user, uid: p.user, stat: state(p), s: state(p), comm: comm(p),
      cmd: treePrefix + p.name, args: treePrefix + p.name, command: treePrefix + p.name,
      '%cpu': digits(p.cpu), '%mem': digits(p.memory), ni: p.nice, pri: 19 - p.nice, tty: tty(p),
      etime: p.elapsed ?? '00:00', rss: p.rss ?? 0, vsz: p.vsz ?? 0, start: p.start ?? '10:00',
      stime: p.start ?? '10:00', c: Math.trunc(p.cpu ?? 0), time: p.time ?? (mode === 'bsd' ? '0:00' : '00:00:00'),
    });
    if (sorting) {
      const desc = sorting.startsWith('-');
      const key = sorting.replace(/^[-+]/, '');
      if (!['%cpu', 'pcpu', '%mem', 'pid', 'ni'].includes(key)) return fail('error: unsupported ps sort key', 1);
      const score = (row) => Number(get(...row)[key]);
      rows.sort((a, b) => (score(a) - score(b)) * (desc ? -1 : 1));
    }
    if (forest) {
      const selected = new Set(rows.map(([pid]) => pid));
      const children = new Map();
      for (const row of rows) {
        const parent = String(get(...row).ppid);
        const key = selected.has(parent) ? parent : '';
        if (!children.has(key)) children.set(key, []);
        children.get(key).push(row);
      }
      const flatten = (parent, depth) => (children.get(parent) ?? []).flatMap(([pid, p]) =>
        [[pid, p, depth ? '   '.repeat(depth - 1) + '\\_ ' : ''], ...flatten(pid, depth + 1)]);
      rows = flatten('', 0);
    }
    const labels = specs.map(([column, label]) => label ?? header[column]);
    const values = rows.map((row) => {
      const fields = get(...row);
      return specs.map(([column]) => String(fields[column]));
    });
    const widths = labels.map((label, index) => Math.max(label.length, ...values.map((row) => row[index].length)));
    const line = (cells) => cells.map((value, index) => index === cells.length - 1 ? value : value.padEnd(widths[index])).join('  ').trimEnd();
    return { out: [...(labels.some(Boolean) ? [line(labels)] : []), ...values.map(line)].join('\n'), code: rows.length ? 0 : 1 };
  }

  function top(args) {
    let pids, by = '%CPU', iterations = 1;
    for (let i = 0; i < args.length; i++) {
      const arg = args[i];
      if (arg === '-b') continue;
      if (arg === '-n' || /^-n\d+$/.test(arg)) iterations = Number(arg === '-n' ? args[++i] : arg.slice(2));
      else if (arg === '-d') {
        if (!(Number(args[++i]) > 0)) return fail('top: invalid delay value');
      } else if (arg === '-o') by = args[++i];
      else if (arg === '-p') pids = args[++i]?.split(',');
      else return fail(`top: unsupported option: ${arg}`);
      if (i >= args.length) return fail('top: missing option argument');
    }
    if (!Number.isInteger(iterations) || iterations < 1 || iterations > 10 || !['%CPU', '%MEM'].includes(by)) return fail('top: unsupported iteration count or sort field');
    if (pids?.some((pid) => !/^\d+$/.test(pid))) return fail('top: invalid PID');
    const rows = entries().filter(([pid]) => !pids || pids.includes(pid));
    const running = rows.filter(([, p]) => state(p) === 'R').length;
    const stopped = rows.filter(([, p]) => state(p) === 'T').length;
    const cpu = fixtures.metrics?.cpu ?? 12;
    const memory = fixtures.metrics?.usedMiB ?? 2048;
    const ordered = rows.sort(([, a], [, b]) => (b[by === '%MEM' ? 'memory' : 'cpu'] ?? 0) - (a[by === '%MEM' ? 'memory' : 'cpu'] ?? 0));
    const snapshot = [
      `top - 10:42:00 up 2 days, 1 user, load average: ${fixtures.metrics?.load ?? '0.45, 0.60, 0.70'}`,
      `Tasks: ${rows.length} total, ${running} running, ${rows.length - running - stopped} sleeping, ${stopped} stopped, 0 zombie`,
      `%Cpu(s): ${digits(cpu)} us, 0.0 sy, 0.0 ni, ${digits(100 - cpu)} id, 0.0 wa, 0.0 hi, 0.0 si, 0.0 st`,
      `MiB Mem :  8192.0 total, ${digits(8192 - memory)} free, ${digits(memory)} used, 0.0 buff/cache`,
      'MiB Swap:     0.0 total,    0.0 free,    0.0 used.',
      '',
      '    PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND',
      ...ordered.map(([pid, p]) => `${pid.padStart(7)} ${p.user.padEnd(8)} ${String(20 + p.nice).padStart(3)} ${String(p.nice).padStart(3)} ${String(p.vsz ?? 0).padStart(7)} ${String(p.rss ?? 0).padStart(6)}      0 ${state(p)} ${digits(p.cpu).padStart(5)} ${digits(p.memory).padStart(5)}   0:00.00 ${comm(p)}`),
    ].join('\n');
    return ok(Array(iterations).fill(snapshot).join('\n\n'));
  }

  function select(args, exactDefault = false) {
    const options = new Set();
    let user, pattern;
    for (let i = 0; i < args.length; i++) {
      const arg = args[i];
      if (arg === '-u') user = args[++i];
      else if (/^-[aflx]+$/.test(arg)) for (const flag of arg.slice(1)) options.add(flag);
      else if (arg.startsWith('-') || pattern != null) return { error: 'unsupported option or multiple patterns' };
      else pattern = arg;
      if (i >= args.length) return { error: 'missing user argument' };
    }
    if (user && !accountExists(user)) return { error: `invalid user name: ${user}` };
    if (!user && pattern == null) return { error: 'no matching criteria specified' };
    const re = pattern == null || exactDefault ? null : new RegExp(options.has('x') ? '^(?:' + pattern + ')$' : pattern);
    const matches = entries().filter(([, p]) => {
      const text = options.has('f') ? p.name : comm(p);
      return (!user || user === p.user) && (exactDefault ? text === pattern : !re || re.test(text));
    });
    return { matches, options };
  }

  const signalName = (arg) => {
    const value = arg.toUpperCase().replace(/^SIG/, '');
    return signals[value] ?? (Object.values(signals).includes(value) ? value : null);
  };
  const jobsAlive = () => S.jobs.map((pid, i) => ({ pid, id: i + 1, process: S.processes[pid] })).filter((job) => job.process);
  const job = (target) => target == null || target === '%+' || target === '%%'
    ? jobsAlive().at(-1) : jobsAlive().find(({ id }) => target === '%' + id);
  const describe = (entry, withPid = false) => {
    const current = job()?.id;
    const marker = entry.id === current ? '+' : entry.id === jobsAlive().at(-2)?.id ? '-' : ' ';
    return `[${entry.id}]${marker}  ${withPid ? entry.pid + ' ' : ''}${entry.process.stopped ? 'Stopped' : 'Running'}    ${entry.process.name}${entry.process.stopped ? '' : ' &'}`;
  };

  function signal(signal, pids) {
    const errors = [];
    for (const pid of pids) {
      const entry = S.processes[pid];
      if (!entry) { errors.push(`(${pid}) - No such process`); continue; }
      if ((S.user !== 'root' && entry.user !== S.user) || (String(pid) === '1' && signal !== '0')) {
        errors.push(`(${pid}) - Operation not permitted`); continue;
      }
      if (signal === '0' || (signal === 'TERM' && entry.ignoreTerm) || (signal === 'HUP' && entry.ignoreHup)) continue;
      if (signal === 'STOP' || signal === 'CONT') entry.stopped = signal === 'STOP';
      else delete S.processes[pid];
    }
    return errors;
  }

  function signalByName(name, args) {
    const chosen = args[0]?.startsWith('-') ? signalName(args[0].slice(1)) : null;
    const result = select(chosen ? args.slice(1) : args, name === 'killall');
    if (result.error) return fail(`${name}: ${result.error}`, 2);
    if (!result.matches.length) return fail(name === 'killall' ? `${args.at(-1)}: no process found` : '');
    const errors = signal(chosen ?? 'TERM', result.matches.map(([pid]) => pid));
    return errors.length === result.matches.length ? fail(errors.map((message) => `${name}: ${message}`).join('\n')) : ok();
  }

  function launchSleep(args, { nice = 0, detached = false } = {}) {
    const [amount, background, ...extra] = args;
    if (!amount || !/^\d+(?:\.\d+)?[smhd]?$/.test(amount) || (background && background !== '&') || extra.length) {
      return fail(`sleep: invalid time interval ‘${amount ?? ''}’`);
    }
    if (detached) {
      const target = path('nohup.out'), parent = node('.');
      const output = node(target);
      if (parent?.type !== 'dir' || !canWrite(output ?? parent, true) || output?.type === 'dir') return fail('nohup: failed to open nohup.out', 125);
      if (!output) seed(target, makeFile('', parent));
    }
    if (!background) return detached ? { out: '', err: "nohup: ignoring input and appending output to 'nohup.out'", code: 0 } : ok();
    const pid = nextPid++;
    S.lastBackgroundPid = pid;
    const ppid = entries().find(([, p]) => p.user === S.user && comm(p) === 'bash')?.[0] ?? 1;
    S.processes[pid] = { name: 'sleep ' + amount, user: S.user, ppid: Number(ppid), tty: 'pts/0', nice, ...(detached && { ignoreHup: true }) };
    const id = S.jobs.push(pid);
    return { ...ok(`[${id}] ${pid}`), ...(detached && { err: "nohup: ignoring input and appending output to 'nohup.out'" }) };
  }

  Object.assign(commands, {
    ps: inspect, top, htop: (args) => args.length ? fail('htop: interactive controls are outside the simulation') : top([]),
    ulimit: ([flag]) => !flag || flag === '-f' ? ok('unlimited') : flag === '-n' ? ok('1024') : flag === '-a' ?
      ok('open files                          (-n) 1024\nmax user processes                  (-u) 4096\nfile size                   (blocks, -f) unlimited') : fail('ulimit: unsupported option', 2),
    disown: ([target]) => {
      const entry = job(target);
      if (!entry) return fail(`bash: disown: ${target ?? 'current'}: no such job`);
      S.jobs[entry.id - 1] = null;
      return ok();
    },
    pgrep: (args) => {
      let result;
      try { result = select(args); } catch { return fail('pgrep: invalid pattern', 2); }
      if (result.error) return fail(`pgrep: ${result.error}`, 2);
      if (!result.matches.length) return fail('');
      return ok(result.matches.map(([pid, p]) => result.options.has('a') ? pid + ' ' + p.name :
        result.options.has('l') ? pid + ' ' + comm(p) : pid).join('\n'));
    },
    pidof: (args) => {
      const matched = entries().filter(([, p]) => args.includes(comm(p))).map(([pid]) => pid).reverse();
      return matched.length ? ok(matched.join(' ')) : fail('');
    },
    sleep: (args) => launchSleep(args),
    nohup: ([command, ...args]) => command === 'sleep' ? launchSleep(args, { detached: true }) :
      fail(`nohup: '${command ?? ''}' is outside the process simulation`, 126),
    nice: (args) => {
      if (!args.length) return ok('0');
      const withNice = args[0] === '-n';
      const nice = withNice ? Number(args[1]) : 10;
      const [command, ...rest] = args.slice(withNice ? 2 : 0);
      if (!Number.isInteger(nice) || nice < -20 || nice > 19 || !command) return fail('nice: invalid adjustment or missing command', 125);
      if (nice < 0 && S.user !== 'root') return fail('nice: cannot set niceness: Permission denied');
      return command === 'sleep' ? launchSleep(rest, { nice }) : fail(`nice: ${command}: command is outside this process simulation`, 126);
    },
    renice: (args) => {
      const [priority, pid] = args.filter((arg) => arg !== '-n' && arg !== '-p');
      const p = S.processes[pid];
      if (!p) return fail(`renice: failed to get priority for ${pid} (process ID): No such process`);
      const nice = Number(priority);
      if (!Number.isInteger(nice) || nice < -20 || nice > 19) return fail('renice: invalid priority');
      if (S.user !== 'root' && (p.user !== S.user || nice < p.nice)) return fail(`renice: failed to set priority for ${pid} (process ID): Permission denied`);
      const old = p.nice;
      p.nice = nice;
      return ok(`${pid} (process ID) old priority ${old}, new priority ${nice}`);
    },
    kill: (args) => {
      if (args[0] === '-l') {
        if (args.length === 1) return ok(names.map((number) => `${number}) SIG${signals[number]}`).join('   '));
        const named = signalName(args[1]);
        if (!named || named === '0') return fail(`bash: kill: ${args[1]}: invalid signal specification`, 1);
        return ok(/^\d+$/.test(args[1]) ? named : names.find((number) => signals[number] === named));
      }
      const sig = args[0] === '-s' ? signalName(args.splice(0, 2)[1] ?? '') :
        args[0]?.startsWith('-') ? signalName(args.shift().slice(1)) : 'TERM';
      if (!args.length || !sig) return fail('bash: kill: invalid signal or missing process', 2);
      const resolved = args.map((target) => target.startsWith('%') ? job(target)?.pid ?? target : target);
      const errors = signal(sig, resolved);
      return errors.length ? fail(errors.map((message) => 'bash: kill: ' + message).join('\n')) : ok();
    },
    pkill: (args) => signalByName('pkill', args),
    killall: (args) => signalByName('killall', args),
    jobs: (args) => args.some((arg) => arg !== '-l') ? fail('jobs: unsupported option', 2) :
      ok(jobsAlive().filter(({ pid }) => pid !== S.foreground).map((entry) => describe(entry, args.includes('-l'))).join('\n')),
    bg: ([target]) => {
      const entry = job(target);
      if (!entry) return fail(`bash: bg: ${target ?? 'current'}: no such job`);
      if (!entry.process.stopped) return fail(`bash: bg: job ${entry.id} already in background`);
      entry.process.stopped = false;
      return ok(`[${entry.id}]+ ${entry.process.name} &`);
    },
    fg: ([target]) => {
      const entry = job(target);
      if (!entry) return fail(`bash: fg: ${target ?? 'current'}: no such job`);
      entry.process.stopped = false;
      S.foreground = entry.pid;
      return { ...ok(entry.process.name), foreground: true };
    },
    [foregroundKey]: () => {
      const entry = jobsAlive().find(({ pid }) => pid === S.foreground);
      if (!entry) return fail('No foreground job to suspend.');
      entry.process.stopped = true;
      S.foreground = null;
      return { out: describe(entry), code: 148 };
    },
  });
}

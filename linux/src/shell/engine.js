import { installPracticeCommands } from './admin.js';
import { installFundamentalCommands } from './fundamentals.js';
import { canonicalCommand, splitShell, shellWords, shellOperators } from './syntax.js';

export const USER = 'alex', HOST = 'web01', HOME = `/home/${USER}`;

const dir = (children = {}, mode = 'rwxr-xr-x', owner = USER) => ({ type: 'dir', children, mode, owner, mtime: Date.now() });
const file = (content = '', mode = 'rw-r--r--', owner = USER) => ({ type: 'file', content, mode, owner, mtime: Date.now() });

function freshFS() {
  return dir({
    etc: dir({
      hostname: file(`${HOST}\n`, 'rw-r--r--', 'root'),
      'os-release': file('PRETTY_NAME="Ubuntu 24.04.1 LTS"\nNAME="Ubuntu"\nVERSION_ID="24.04"\n', 'rw-r--r--', 'root'),
      passwd: file(`root:x:0:0:root:/root:/bin/bash\n${USER}:x:1000:1000:Alex:/home/${USER}:/bin/bash\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\n`, 'rw-r--r--', 'root'),
      shadow: file('root:*:19800:0:99999:7:::\n', 'rw-r-----', 'root'),
    }, 'rwxr-xr-x', 'root'),
    home: dir({
      [USER]: dir({
        'notes.txt': file('buy milk\ndeploy at 5pm\ncall the bank\n'),
        projects: dir({ 'app.py': file('print("hello from app.py")\n') }),
        '.bashrc': file('export PATH="$HOME/bin:$PATH"\nalias ll="ls -lah"\n'),
      }),
    }, 'rwxr-xr-x', 'root'),
    var: dir({ log: dir({ 'syslog': file('Nov 22 09:14:02 web01 systemd[1]: Started nginx.service.\nNov 22 09:15:10 web01 sshd[812]: Accepted publickey for alex\nNov 22 09:17:44 web01 kernel: ERROR disk sda: I/O timeout\nNov 22 09:18:01 web01 CRON[901]: (root) CMD (backup.sh)\nNov 22 09:20:33 web01 nginx[640]: ERROR upstream timed out\n', 'rw-r-----', 'root') }, 'rwxr-xr-x', 'root') }, 'rwxr-xr-x', 'root'),
    tmp: dir({}, 'rwxrwxrwt', 'root'),
  }, 'rwxr-xr-x', 'root');
}

// ------------------------------------------------------------------ path helpers
function resolvePath(cwd, p) {
  if (!p || p === '~') return HOME;
  if (p.startsWith('~/')) p = HOME + p.slice(1);
  const parts = (p.startsWith('/') ? p : `${cwd}/${p}`).split('/');
  const out = [];
  for (const part of parts) {
    if (!part || part === '.') continue;
    if (part === '..') out.pop();
    else out.push(part);
  }
  return '/' + out.join('/');
}
function resolveNode(fs, absolute, followFinal = false, canEnter = () => true) {
  let links = 40;
  function follow(entry) {
    if (entry?.type !== 'link') return entry;
    if (!entry.targetPath || links-- <= 0) return null;
    return walk(entry.targetPath, true);
  }
  function walk(path, followLast) {
    let entry = fs;
    for (const part of path.split('/').filter(Boolean)) {
      entry = follow(entry);
      if (entry?.type !== 'dir' || !canEnter(entry) || !Object.hasOwn(entry.children, part)) return null;
      entry = entry.children[part];
    }
    return followLast ? follow(entry) : entry;
  }
  return walk(absolute, followFinal);
}
export const lookup = (fs, path) => resolveNode(fs, path);
const parentOf = (path) => path.slice(0, path.lastIndexOf('/')) || '/';
const baseOf = (path) => path.slice(path.lastIndexOf('/') + 1);
const reservedPath = (arg) => arg.split('/').some((part) => ['__proto__', 'prototype', 'constructor'].includes(part));
const confirms = (answer = '') => /^y(?:es)?$/i.test(answer.trim());

function freshState() {
  return { fs: freshFS(), cwd: HOME, history: [], env: { HOME, USER, SHELL: '/bin/bash', PATH: '/usr/local/bin:/usr/bin:/bin' }, done: {} };
}

export function createShell({ snapshot, fixtures, guided = [], onChange = () => {} } = {}) {
  const practice = fixtures != null;
  let S = snapshot?.fs ? structuredClone(snapshot) : freshState();
  const path = (value) => resolvePath(S.cwd, practice && value?.startsWith('~') ? (S.env.HOME + value.slice(1)) : value);
  const node = (value) => lookup(S.fs, path(value));
  // ------------------------------------------------------------------ commands
  // each returns { out, err, code }; `stdin` is text piped in
  const ok = (out = '') => ({ out, code: 0 });
  const fail = (err, code = 1) => ({ err, code });
  const pretty = (p) => (p === HOME ? '~' : p.startsWith(HOME + '/') ? '~' + p.slice(HOME.length) : p);

  const inodes = new WeakMap();
  let nextInode = 10000;
  const inode = (entry) => {
    if (!inodes.has(entry)) inodes.set(entry, nextInode++);
    return inodes.get(entry);
  };
  const linkCount = (entry) => {
    if (entry.type === 'dir') return 2 + Object.values(entry.children).filter((child) => child.type === 'dir').length;
    const count = (node) => Number(node === entry) + Object.values(node.children ?? {}).reduce((total, child) => total + count(child), 0);
    return count(S.fs);
  };

  function listing(node, name, long, practice, flags) {
    const prefix = practice && flags?.has('i') ? inode(node) + ' ' : '';
    if (!long) {
      const marker = flags?.has('F') ? ({ dir: '/', link: '@' }[node.type] ?? (node.type === 'file' && node.mode.includes('x') ? '*' : '')) : '';
      return prefix + name + marker;
    }
    const physicalSize = node.allocatedBytes ?? (node.type === 'dir' ? 4096 : node.content.length);
    const humanSize = physicalSize >= 2 ** 20 ? (physicalSize / 2 ** 20).toFixed(0) + 'M' : physicalSize >= 1024 ? (physicalSize / 1024).toFixed(0) + 'K' : physicalSize;
    const size = ['block', 'char'].includes(node.type) ? `${node.major}, ${String(node.minor).padStart(2)}` :
      flags?.has('h') ? humanSize : physicalSize;
    const type = { dir: 'd', link: 'l', block: 'b', char: 'c' }[node.type] ?? '-';
    const d = new Date(node.mtime);
    const date = practice ? 'Nov 25 09:00' : d.toLocaleString('en-US', { month: 'short' }) + ' ' + String(d.getDate()).padStart(2) + ' ' + d.toTimeString().slice(0, 5);
    return `${prefix}${type}${node.mode} ${practice ? linkCount(node) : 1} ${node.owner.padEnd(5)} ${(node.group ?? node.owner).padEnd(5)} ${String(size).padStart(5)} ${date} ${name}${node.type === 'link' ? ' -> ' + node.content : ''}`;
  }

  function flags(args) {
    const f = new Set(), rest = [];
    for (const a of args) {
      if (practice && a === '--') { rest.push(...args.slice(args.indexOf(a) + 1)); break; }
      if (/^-[a-zA-Z]+$/.test(a)) [...a.slice(1)].forEach((c) => f.add(c));
      else rest.push(a);
    }
    return [f, rest];
  }

  const COMMANDS = {
    help: () => ok([
      'Try: pwd ls cd mkdir touch cat echo cp mv rm rmdir find tree',
      '     grep wc head tail sort uniq cut chmod whoami id hostname',
      '     uname date uptime free df ps history env export clear reset',
      'Pipes (|) and redirection (> >>) work. ↑/↓ = history, Tab = complete.',
    ].join('\n')),
    pwd: () => ok(S.cwd),
    whoami: () => ok(USER),
    hostname: () => ok(HOST),
    id: () => ok(`uid=1000(${USER}) gid=1000(${USER}) groups=1000(${USER}),27(sudo)`),
    date: () => ok(new Date().toString()),
    uname: (args) => ok(args.includes('-a') ? `Linux ${HOST} 6.8.0-45-generic #45-Ubuntu SMP x86_64 GNU/Linux` : args.includes('-r') ? '6.8.0-45-generic' : 'Linux'),
    uptime: () => ok(' 09:41:02 up 12 days,  3:07,  1 user,  load average: 0.21, 0.34, 0.30'),
    free: () => ok('               total        used        free      shared  buff/cache   available\nMem:           7.7Gi       2.1Gi       3.0Gi        52Mi       2.6Gi       5.3Gi\nSwap:          2.0Gi          0B       2.0Gi'),
    df: (args) => {
      const [f, paths] = flags(args);
      if (practice) {
        const missing = paths.find((target) => !node(target));
        if (missing) return fail(`df: ${missing}: No such file or directory`);
        if (f.has('i')) return ok('Filesystem      Inodes  IUsed   IFree IUse% Mounted on\n/dev/sda1      2621440 184320 2437120    8% /');
      }
      return ok('Filesystem      Size  Used Avail Use% Mounted on\n/dev/sda1        40G   18G   20G  48% /\ntmpfs           3.9G     0  3.9G   0% /dev/shm\n/dev/sdb1       100G   61G   39G  62% /data');
    },
    ps: () => ok('    PID TTY          TIME CMD\n   2817 pts/0    00:00:00 bash\n   3104 pts/0    00:00:00 ps'),
    clear: () => ({ out: '', code: 0, clear: true }),
    reset: () => { S = { ...S, fs: freshFS(), cwd: HOME, history: [], done: {} }; return { out: 'Playground reset.', code: 0, clear: true }; },
    history: () => ok(S.history.map((h, i) => `${String(i + 1).padStart(5)}  ${h}`).join('\n')),
    env: () => ok(Object.entries(S.env).map(([k, v]) => `${k}=${v}`).join('\n')),
    export: (args) => { for (const a of args) { const [k, ...v] = a.split('='); if (k) S.env[k] = v.join('='); } return ok(); },
    echo: (args) => ok(args.join(' ')),
    man: (args) => ok(args[0] ? `${args[0]}: see "help" — the playground keeps manuals short.\nOn a real system: man ${args[0]}` : 'What manual page do you want?'),
    sudo: () => fail('sudo: the playground runs as a normal user (try it on a real machine!)'),

    ls: (args) => {
      const [f, paths] = flags(args);
      const targets = paths.length ? paths : ['.'];
      const out = [];
      const visit = (p, nested = false) => {
        const abs = path(p), node = lookup(S.fs, abs);
        if (!node) return fail(`ls: cannot access '${p}': No such file or directory`, 2);
        if (node.type !== 'dir' || practice && f.has('d')) { out.push(listing(node, p, f.has('l'), practice, f)); return; }
        const names = Object.keys(node.children).filter((n) => f.has('a') || !n.startsWith('.')).sort();
        const recursive = practice && f.has('R');
        if (recursive) {
          if (nested || out.length) out.push('');
          out.push(`${p}:`);
        }
        if (practice && f.has('a') && !f.has('l')) names.unshift('.', '..');
        if (f.has('l')) out.push(`total ${names.length * 4}`, ...names.map((n) => listing(node.children[n], n, true, practice, f)));
        else out.push(practice && (f.has('i') || f.has('F')) ? names.map((n) => listing(node.children[n] ?? node, n, false, practice, f)).join('  ') : names.join('  '));
        if (recursive) for (const name of names.filter((n) => node.children[n]?.type === 'dir')) {
          const error = visit(`${p === '/' ? '' : p}/${name}`, true);
          if (error) return error;
        }
      };
      for (const p of targets) {
        const error = visit(p);
        if (error) return error;
      }
      return ok((practice && f.has('R') ? out : out.filter(Boolean)).join('\n').trimEnd());
    },
    cd: (args) => {
      const target = args[0] === '-' ? (S.oldpwd || S.cwd) : practice && !args.length ? S.env.HOME : path(args[0]);
      const node = lookup(S.fs, target);
      if (!node) return fail(`cd: ${args[0]}: No such file or directory`);
      if (practice && (!canTraverse(target) || !credentials(node, 'x'))) return fail(`cd: ${args[0]}: Permission denied`);
      if (node.type !== 'dir') return fail(`cd: ${args[0]}: Not a directory`);
      S.oldpwd = S.cwd; S.cwd = target;
      return ok(args[0] === '-' ? target : '');
    },
    mkdir: (args) => {
      const m = practice ? args.indexOf('-m') : -1;
      const [f, paths] = flags(args.filter((_, i) => m < 0 || i !== m && i !== m + 1));
      const mode = m < 0 ? null : applyMode('---------', args[m + 1] ?? '');
      if (m >= 0 && !mode) return fail('mkdir: invalid mode');
      if (!paths.length) return fail('mkdir: missing operand');
      for (const p of paths) {
        const abs = path(p);
        if (f.has('p')) {
          let node = S.fs;
          for (const part of abs.split('/').filter(Boolean)) {
            if (node.type !== 'dir') return fail(`mkdir: cannot create directory '${p}': Not a directory`);
            if (!Object.hasOwn(node.children, part)) {
              if (practice && !canWrite(node)) return fail(`mkdir: cannot create directory '${p}': Permission denied`);
              node.children[part] = makeDir(node);
            }
            node = node.children[part];
          }
          if (node.type !== 'dir') return fail(`mkdir: cannot create directory '${p}': File exists`);
          continue;
        }
        const parent = lookup(S.fs, parentOf(abs));
        if (parent?.type !== 'dir') return fail(`mkdir: cannot create directory '${p}': No such file or directory`);
        if (parent.children[baseOf(abs)]) return fail(`mkdir: cannot create directory '${p}': File exists`);
        if (practice ? !canWrite(parent) : parent.owner === 'root') return fail(`mkdir: cannot create directory '${p}': Permission denied`);
        parent.children[baseOf(abs)] = makeDir(parent);
        if (mode) parent.children[baseOf(abs)].mode = mode;
      }
      return ok();
    },
    touch: (args) => {
      if (!args.length) return fail('touch: missing file operand');
      for (const p of args) {
        const abs = path(p), parent = lookup(S.fs, parentOf(abs));
        if (!parent || parent.type !== 'dir') return fail(`touch: cannot touch '${p}': No such file or directory`);
        if (!canWrite(parent) || practice && !canTraverse(abs)) return fail(`touch: cannot touch '${p}': Permission denied`);
        const n = parent.children[baseOf(abs)];
        if (practice && n && !canWrite(n)) return fail(`touch: cannot touch '${p}': Permission denied`);
        if (n) n.mtime = Date.now(); else parent.children[baseOf(abs)] = makeFile('', parent);
      }
      return ok();
    },
    cat: (args, stdin) => {
      if (!args.length) return ok(stdin ?? '');
      const out = [];
      for (const p of args) {
        const node = lookup(S.fs, path(p));
        if (!node) return fail(`cat: ${p}: No such file or directory`);
        if (node.type === 'dir') return fail(`cat: ${p}: Is a directory`);
        if (practice ? !canTraverse(path(p)) || !canRead(node) : node.owner === 'root' && node.mode.slice(6, 7) !== 'r') return fail(`cat: ${p}: Permission denied`);
        out.push(node.content.replace(/\n$/, ''));
      }
      return ok(out.join('\n'));
    },
    rm: (args, input) => {
      const [f, paths] = flags(args);
      if (!paths.length) return fail('rm: missing operand');
      const choice = practice ? args.slice(0, args.includes('--') ? args.indexOf('--') : undefined)
        .filter((item) => /^-[\w]+$/.test(item)).join('').match(/[fi]/g)?.at(-1) : undefined;
      const answers = input?.split('\n') ?? [], prompts = [];
      for (const p of paths) {
        const abs = path(p), parent = lookup(S.fs, parentOf(abs)), node = parent?.children?.[baseOf(abs)];
        if (!node) { if (practice ? choice === 'f' : f.has('f')) continue; return fail(`rm: cannot remove '${p}': No such file or directory`); }
        if (node.type === 'dir' && !f.has('r')) return fail(`rm: cannot remove '${p}': Is a directory`);
        if (practice && (node.immutable || node.appendOnly)) return fail(`rm: cannot remove '${p}': Operation not permitted`);
        if (!canWrite(parent)) return fail(`rm: cannot remove '${p}': Permission denied`);
        if (practice && parent.mode.endsWith('t') && !['root', parent.owner, node.owner].includes(S.user)) {
          return fail(`rm: cannot remove '${p}': Operation not permitted`);
        }
        if (choice === 'i') {
          const kind = node.type === 'dir' ? 'directory' : node.content ? 'regular file' : 'regular empty file';
          prompts.push(`rm: remove ${kind} '${p}'?`);
          if (!confirms(answers.shift())) continue;
        }
        delete parent.children[baseOf(abs)];
      }
      return { ...ok(), err: prompts.join('\n') || undefined };
    },
    rmdir: (args) => {
      for (const p of args) {
        const abs = path(p), parent = lookup(S.fs, parentOf(abs)), node = parent?.children?.[baseOf(abs)];
        if (!node) return fail(`rmdir: failed to remove '${p}': No such file or directory`);
        if (node.type !== 'dir') return fail(`rmdir: failed to remove '${p}': Not a directory`);
        if (Object.keys(node.children).length) return fail(`rmdir: failed to remove '${p}': Directory not empty`);
        delete parent.children[baseOf(abs)];
      }
      return ok();
    },
    cp: (args, input) => copyMove(args, false, input),
    mv: (args, input) => copyMove(args, true, input),
    chmod: (args) => {
      const recursive = practice && args.includes('-R');
      const [mode, ...paths] = recursive ? args.filter((arg) => arg !== '-R') : args;
      if (!mode || !paths.length) return fail('chmod: missing operand');
      const change = (node) => {
        if (node.owner !== (S.user ?? USER) && S.user !== 'root' || practice && node.immutable) return false;
        node.mode = applyMode(node.mode, mode);
        return !recursive || node.type !== 'dir' || Object.values(node.children).every(change);
      };
      for (const p of paths) {
        const node = lookup(S.fs, path(p));
        if (!node) return fail(`chmod: cannot access '${p}': No such file or directory`);
        if (!applyMode(node.mode, mode)) return fail(`chmod: invalid mode: '${mode}'`);
        if (!change(node)) return fail(`chmod: changing permissions of '${p}': Operation not permitted`);
      }
      return ok();
    },
    find: (args) => {
      const start = args[0] && !args[0].startsWith('-') ? args[0] : '.';
      const commandAt = practice ? args.indexOf('-exec') : -1;
      const exec = commandAt < 0 ? null : args.splice(commandAt + 1);
      if (exec && (![';', '+'].includes(exec.at(-1)) || !['echo', 'printf', 'ls', 'cat', 'stat', 'chmod'].includes(exec[0]))) {
        return fail('find: unsupported virtual -exec action');
      }
      const operand = (option) => args.includes(option) ? args[args.indexOf(option) + 1] : undefined;
      const ni = args.indexOf('-name'), pattern = (ni >= 0 ? args[ni + 1] : practice ? operand('-iname') : null)?.replace(/^["']|["']$/g, '');
      const ti = args.indexOf('-type'), type = ti >= 0 ? args[ti + 1] : null;
      const xi = practice ? args.indexOf('-xtype') : -1;
      const re = pattern ? new RegExp('^' + pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', args.includes('-iname') ? 'i' : '') : null;
      const root = lookup(S.fs, path(start));
      if (!root) return fail(`find: '${start}': No such file or directory`);
      const out = [], errors = [];
      const unit = { c: 1, k: 1024, M: 2 ** 20, G: 2 ** 30, '': 512 };
      const comparable = (value, spec) => spec[0] === '+' ? value > Number(spec.slice(1)) : spec[0] === '-' ? value < Number(spec.slice(1)) : value === Number(spec);
      const size = operand('-size'), sizeMatch = size && /^([+-]?\d+)([ckMG]?)$/.exec(size);
      const age = operand('-mtime');
      const perm = operand('-perm');
      const selectedMode = perm && parseInt(perm.replace(/^[-/]/, ''), 8);
      const minDepth = Number(operand('-mindepth') ?? 0), maxDepth = Number(operand('-maxdepth') ?? Infinity);
      if (practice && (size && !sizeMatch || age && !/^[+-]?\d+$/.test(age))) return fail('find: invalid size or age');
      const matches = (entry) => {
        if (args.includes('-empty') && (entry.type === 'dir' ? Object.keys(entry.children).length > 0 : entry.type !== 'file' || !!entry.content)) return false;
        if (operand('-uid') && operand('-uid') !== String(S.accounts[entry.owner]?.uid)) return false;
        if (operand('-gid') && operand('-gid') !== String(S.groups[entry.group ?? entry.owner])) return false;
        if (operand('-user') && operand('-user') !== entry.owner) return false;
        if (operand('-group') && operand('-group') !== (entry.group ?? entry.owner)) return false;
        if (sizeMatch) {
          const bytes = entry.type === 'dir' ? 4096 : entry.allocatedBytes ?? new TextEncoder().encode(entry.content ?? '').length;
          if (!comparable(Math.ceil(bytes / unit[sizeMatch[2]]), sizeMatch[1])) return false;
        }
        if (age && !comparable(Math.floor((Date.now() - entry.mtime) / 86400000), age)) return false;
        if (perm) {
          let bits = [...entry.mode].reduce((mask, bit, index) => mask | (/[rwxst]/.test(bit) ? 1 << (8 - index) : 0), 0);
          if (/[sS]/.test(entry.mode[2])) bits |= 0o4000;
          if (/[sS]/.test(entry.mode[5])) bits |= 0o2000;
          if (/[tT]/.test(entry.mode[8])) bits |= 0o1000;
          return perm[0] === '-' ? (bits & selectedMode) === selectedMode : perm[0] === '/' ? !selectedMode || Boolean(bits & selectedMode) : bits === selectedMode;
        }
        return true;
      };
      const walk = (entry, target, depth) => {
        const name = baseOf(target) || target;
        if (practice && depth && args.includes('-xdev') && Object.hasOwn(S.mounts, path(target))) return;
        const typeMatches = !type || (practice ? { d: 'dir', f: 'file', l: 'link', b: 'block', c: 'char' }[type] === entry.type : (type === 'd') === (entry.type === 'dir'));
        if (depth >= minDepth && (!re || re.test(name)) && typeMatches && (!practice || matches(entry)) &&
          (xi < 0 || args[xi + 1] === 'l' && entry.type === 'link' && !lookup(S.fs, entry.targetPath))) out.push(target);
        if (entry.type === 'dir' && depth < maxDepth) {
          if (practice && (!canRead(entry) || !canTraverse(path(target) + '/entry'))) errors.push(`find: '${target}': Permission denied`);
          else for (const [key, child] of Object.entries(entry.children).sort()) walk(child, `${target === '/' ? '' : target}/${key}`, depth + 1);
        }
      };
      walk(root, start, 0);
      if (exec) {
        const [tool, ...operands] = exec.slice(0, -1);
        const batch = exec.at(-1) === '+';
        if (batch && operands.at(-1) !== '{}') return fail('find: -exec with + needs a trailing {}');
        const calls = batch ? out.length ? [out] : [] : out.map((name) => [name]);
        const results = calls.map((names) => COMMANDS[tool](operands.flatMap((operand) => operand === '{}' ? names : [operand])));
        const output = results.map(({ out }) => out).filter(Boolean).join('\n');
        errors.push(...results.filter(({ code }) => code).map(({ err }) => err || 'find: child process failed'));
        return errors.length ? { out: output, err: errors.join('\n'), code: 1 } : ok(output);
      }
      return errors.length ? { out: out.join('\n'), err: errors.join('\n'), code: 1 } : ok(out.join('\n'));
    },
    tree: (args) => {
      const option = args.indexOf('-L');
      const depth = option < 0 ? Infinity : Number(args[option + 1]);
      if (option >= 0 && (!Number.isInteger(depth) || depth < 1)) return fail('tree: invalid depth');
      const start = args.filter((_, i) => option < 0 || i !== option && i !== option + 1)[0] || '.';
      const root = lookup(S.fs, path(start));
      if (!root || root.type !== 'dir') return fail('tree: not a directory');
      const out = [start];
      const walk = (node, prefix, level) => {
        const names = Object.keys(node.children).filter((n) => !n.startsWith('.')).sort();
        names.forEach((n, i) => {
          const last = i === names.length - 1, child = node.children[n];
          out.push(`${prefix}${last ? '└── ' : '├── '}${n}${child.type === 'link' ? ' -> ' + child.content : ''}`);
          if (child.type === 'dir' && level < depth) walk(child, prefix + (last ? '    ' : '│   '), level + 1);
        });
      };
      walk(root, '', 1);
      return ok(out.join('\n'));
    },
    grep: (args, stdin) => {
      const [f, rest] = flags(args);
      const [pattern, ...paths] = rest;
      if (!pattern) return fail('usage: grep PATTERN [FILE]');
      const re = new RegExp(pattern.replace(/^["']|["']$/g, ''), f.has('i') ? 'i' : '');
      const src = paths.length ? COMMANDS.cat(paths) : ok(stdin ?? '');
      if (src.code) return src;
      const lines = src.out.split('\n').map((l, i) => [l, i + 1]).filter(([l]) => re.test(l) !== f.has('v'));
      if (f.has('c')) return ok(String(lines.length));
      return { out: lines.map(([l, n]) => (f.has('n') ? `${n}:${l}` : l)).join('\n'), code: lines.length ? 0 : 1 };
    },
    wc: (args, stdin) => {
      const [f, paths] = flags(args);
      const src = paths.length ? COMMANDS.cat(paths) : ok(stdin ?? '');
      if (src.code) return src;
      const text = src.out, lines = text ? text.split('\n').length : 0;
      if (f.has('l')) return ok(String(lines));
      if (f.has('w')) return ok(String(text.split(/\s+/).filter(Boolean).length));
      return ok(`${lines} ${text.split(/\s+/).filter(Boolean).length} ${text.length}`);
    },
    head: (args, stdin) => slice(args, stdin, (l, n) => l.slice(0, n)),
    tail: (args, stdin) => slice(args, stdin, (l, n) => l.slice(-n)),
    sort: (args, stdin) => { const [f, paths] = flags(args); const src = paths.length ? COMMANDS.cat(paths) : ok(stdin ?? ''); if (src.code) return src; const l = src.out.split('\n').sort(); return ok((f.has('r') ? l.reverse() : l).join('\n')); },
    uniq: (args, stdin) => {
      const [f] = flags(args); const lines = (stdin ?? '').split('\n'); const out = [];
      for (const l of lines) { const last = out[out.length - 1]; if (last && last[0] === l) last[1]++; else out.push([l, 1]); }
      return ok(out.map(([l, c]) => (f.has('c') ? `${String(c).padStart(7)} ${l}` : l)).join('\n'));
    },
    cut: (args, stdin) => {
      const di = args.findIndex((a) => a.startsWith('-d')), fi = args.findIndex((a) => a.startsWith('-f'));
      const d = di >= 0 ? (args[di].length > 2 ? args[di].slice(2) : args[di + 1]).replace(/^["']|["']$/g, '') : '\t';
      const field = fi >= 0 ? +(args[fi].length > 2 ? args[fi].slice(2) : args[fi + 1]) : 1;
      const paths = args.filter((a, i) => !a.startsWith('-') &&
        (practice ? !(di >= 0 && args[di] === '-d' && i === di + 1) && !(fi >= 0 && args[fi] === '-f' && i === fi + 1) : i !== di + 1 && i !== fi + 1));
      const src = paths.length ? COMMANDS.cat(paths) : ok(stdin ?? '');
      if (src.code) return src;
      return ok(src.out.split('\n').map((l) => l.split(d)[field - 1] ?? '').join('\n'));
    },
  };

  function slice(args, stdin, fn) {
    let n = 10; const paths = [];
    for (let i = 0; i < args.length; i++) {
      if (args[i] === '-n') n = +args[++i];
      else if (practice && /^-n\d+$/.test(args[i])) n = +args[i].slice(2);
      else if (/^-\d+$/.test(args[i])) n = +args[i].slice(1);
      else paths.push(args[i]);
    }
    const src = paths.length ? COMMANDS.cat(paths) : ok(stdin ?? '');
    if (src.code) return src;
    if (practice && (!Number.isSafeInteger(n) || n < 0)) return fail('invalid number of lines');
    return ok(n === 0 && practice ? '' : fn(src.out.split('\n'), n).join('\n'));
  }

  function copyMove(args, move, input) {
    const aliases = { '--interactive': '-i', '--no-clobber': '-n', '--update=none': '-n',
      '--preserve': '-p', '--archive': '-a', '--recursive': '-R', '--force': '-f' };
    const endOfOptions = args.includes('--') ? args.indexOf('--') : args.length;
    const normalized = practice ? args.map((arg, i) => i < endOfOptions && Object.hasOwn(aliases, arg) ? aliases[arg] : arg) : args;
    const [f, paths] = flags(normalized);
    const overwrite = normalized.slice(0, endOfOptions).filter((arg) => /^-[a-zA-Z]+$/.test(arg)).join('').match(/[fin]/g)?.at(-1);
    const name = move ? 'mv' : 'cp';
    if (paths.length < 2) return fail(`${name}: missing destination file operand`);
    const dest = paths.pop();
    const prompts = [], answers = input?.split('\n') ?? [];
    for (const p of paths) {
      const abs = path(p), sp = lookup(S.fs, parentOf(abs)), node = sp?.children?.[baseOf(abs)];
      if (!node) return fail(`${name}: cannot stat '${p}': No such file or directory`);
      if (node.type === 'dir' && !move && !f.has('r') && !(practice && (f.has('R') || f.has('a')))) return fail(`cp: -r not specified; omitting directory '${p}'`);
      let dabs = path(dest);
      const dnode = lookup(S.fs, dabs);
      if (dnode && dnode.type === 'dir') dabs = `${dabs}/${baseOf(abs)}`;
      if (practice && (abs === dabs || node.type === 'dir' && dabs.startsWith(abs + '/'))) {
        return fail(`${name}: '${p}' and '${dest}' refer to the same directory tree`);
      }
      const dp = lookup(S.fs, parentOf(dabs));
      if (!dp || dp.type !== 'dir') return fail(`${name}: cannot create '${dest}': No such file or directory`);
      if (!canWrite(dp)) return fail(`${name}: cannot create '${dest}': Permission denied`);
      const current = dp.children[baseOf(dabs)];
      if (practice && current && overwrite === 'n') continue;
      if (practice && current && overwrite === 'i') {
        prompts.push(`${name}: overwrite '${dest}'?`);
        if (!confirms(answers.shift())) continue;
      }
      const copy = move ? node : structuredClone(node);
      if (practice && !move && !f.has('a') && !f.has('p')) {
        copy.owner = current?.owner ?? S.user;
        copy.group = current?.group ?? newGroup(dp);
        copy.mtime = Date.now();
        if (current) copy.mode = current.mode;
        else {
          const mode = [...node.mode].reduce((bits, char, index) => bits | (/^[rwxst]$/.test(char) ? 1 << (8 - index) : 0), 0);
          copy.mode = applyMode('---------', octal(mode & ~S.umask));
        }
      }
      dp.children[baseOf(dabs)] = copy;
      if (move) delete sp.children[baseOf(abs)];
    }
    return { ...ok(), err: prompts.join('\n') || undefined };
  }

  function applyMode(mode, spec) {
    if (/^[0-7]{3,4}$/.test(spec)) {
      const special = Number(spec.length === 4 ? spec[0] : 0);
      const mode = [...spec.slice(-3)].flatMap((digit) => ['r', 'w', 'x'].map((ch, i) => (+digit & (4 >> i) ? ch : '-')));
      for (const [bit, index, marker] of [[4, 2, 's'], [2, 5, 's'], [1, 8, 't']]) {
        if (special & bit) mode[index] = mode[index] === 'x' ? marker : marker.toUpperCase();
      }
      return mode.join('');
    }
    if (practice && spec.includes(',')) return spec.split(',').reduce((previous, item) => previous && applyMode(previous, item), mode);
    const m = /^([ugoa]*)([+-=])([rwxst]*)$/.exec(spec);
    if (!m) return null;
    const who = (m[1] || 'a').replace('a', 'ugo');
    const arr = [...mode];
    for (const w of who) {
      const base = { u: 0, g: 3, o: 6 }[w];
      ['r', 'w', 'x'].forEach((c, i) => {
        if (m[2] === '=') arr[base + i] = m[3].includes(c) ? c : '-';
        else if (m[3].includes(c)) arr[base + i] = m[2] === '+' ? c : '-';
      });
    }
    if (practice && (m[3].includes('s') || m[3].includes('t'))) {
      for (const [w, index, marker] of [['u', 2, 's'], ['g', 5, 's'], ['o', 8, 't']]) {
        if (who.includes(w) && m[3].includes(marker)) arr[index] = m[2] === '-' ? /[stx]/.test(arr[index]) ? 'x' : '-' : arr[index] === 'x' ? marker : marker.toUpperCase();
      }
    }
    return arr.join('');
  }

  // ------------------------------------------------------------------ parsing + running
  function tokenize(line) {
    const out = []; let cur = '', q = null, has = false;
    for (const ch of line) {
      if (q) { if (ch === q) q = null; else cur += ch; continue; }
      if (ch === '"' || ch === "'") { q = ch; has = true; continue; }
      if (/\s/.test(ch)) { if (cur || has) out.push(cur); cur = ''; has = false; continue; }
      cur += ch;
    }
    if (cur || has) out.push(cur);
    return out;
  }

  function expand(token) {
    if (practice) token = token
      .replace(/\$\$/g, Object.keys(S.processes).find((pid) => S.processes[pid].name === 'bash' && S.processes[pid].user === S.user) ?? '2817');
    return token.replace(/\$\?/g, String(S.lastCode ?? 0)).replace(/\$!/g, String(S.lastBackgroundPid ?? ''))
      .replace(/\$\{(\w+)\}|\$(\w+)/g, (_, braced, bare) => {
        const key = braced ?? bare;
        return key === 'PWD' ? S.cwd : S.env[key] ?? '';
      });
  }

  function expandGlob(pattern, word) {
    const parts = pattern.split('/');
    const absolute = pattern.startsWith('/');
    const matches = (name, glob) => {
      if (name.startsWith('.') && !glob.startsWith('.')) return false;
      const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const tokens = glob.match(/\\.|\[(?:[^\]\\]|\\.)+\]|./g) ?? [];
      const regex = tokens.map((part) => {
        if (part === '*') return '.*';
        if (part === '?') return '.';
        if (part.startsWith('[') && part.endsWith(']')) return part.replace(/^\[!/, '[^');
        return escape(part.startsWith('\\') ? part.slice(1) : part);
      }).join('');
      try { return new RegExp(`^${regex}$`).test(name); } catch { return name === glob; }
    };
    const paths = parts.filter(Boolean).reduce((parents, part) => parents.flatMap((prefix) => {
      const entry = node(prefix || (absolute ? '/' : '.'));
      const base = prefix === '/' ? '/' : prefix ? `${prefix}/` : '';
      if (part === '.' || part === '..') return [base + part];
      const directory = entry?.directoryAlias ? node(entry.targetPath) : entry;
      return Object.keys(directory?.children ?? {}).filter((name) => matches(name, part)).sort().map((name) => base + name);
    }), [absolute ? '/' : '']);
    return paths.length ? paths : [word];
  }

  function substitution(source) {
    if (/\$\(/.test(source)) throw new SyntaxError('nested command substitution is outside this simulation');
    const [cmd, ...args] = shellWords(source.trim(), expand);
    if (!['pwd', 'date', 'whoami', 'hostname', 'id', 'uname', 'printf', 'echo'].includes(cmd) ||
      shellOperators(source, '&&', '||', ';', '|', '>', '<').length !== 1) {
      throw new SyntaxError('command substitution supports read-only examples such as $(pwd)');
    }
    return COMMANDS[cmd](args).out?.trimEnd() ?? '';
  }

  function run(line) {
    let trimmed = line.trim();
    const submitted = trimmed;
    if (practice && /^!(?:!|\d+)$/.test(trimmed)) {
      const previous = trimmed === '!!' ? S.history.at(-1) : S.history[Number(trimmed.slice(1)) - 1];
      if (!previous) { S.lastCode = 1; return fail(`bash: ${trimmed}: event not found`); }
      trimmed = previous;
    }
    if (practice && /(?:^|[\s/])(?:__proto__|prototype|constructor)(?:$|[\s/])/.test(trimmed)) return fail('bash: reserved simulation path', 2);
    if (practice && trimmed.length > 4000) return fail('bash: command exceeds the simulation limit', 2);
    if (!trimmed) return { out: '', code: 0 };
    if (practice && S.foreground && trimmed !== '^Z') {
      // Finite simulated work finishes before the shell accepts the next command.
      delete S.processes[S.foreground];
      S.foreground = null;
    }
    S.history.push(trimmed);
    let result = { out: '', code: 0 };
    const operations = [];
    // a && b: run b only if a succeeded
    const transcript = practice ? guided.find((entry) => entry.key === canonicalCommand(trimmed)) : null;
    if (transcript) {
      const prior = S.guided[transcript.device] ?? [];
      if (transcript.requires && !prior.includes(transcript.requires)) {
        result = fail('Guided simulation: complete the previous operation first.');
      } else {
        S.guided[transcript.device] = [...new Set([...prior, transcript.key])];
        if (transcript.effects) Object.assign(S.devices[transcript.device] ??= {}, transcript.effects);
        result = { out: transcript.output ?? '', code: transcript.code ?? 0, err: transcript.error };
      }
      S.lastCode = result.code;
    }
    let parts;
    try {
      parts = transcript ? [] : practice ? trimmed.includes('\n') ? [trimmed] : shellOperators(trimmed, '&&', '||', ';') : trimmed.split('&&');
    } catch (error) { parts = []; result = fail(`bash: ${error.message}`, 2); S.lastCode = 2; }
    const stride = practice ? 2 : 1;
    for (let i = 0; i < parts.length; i += stride) {
      const part = parts[i];
      if (practice && ((parts[i - 1] === '&&' && result.code !== 0) || (parts[i - 1] === '||' && result.code === 0))) continue;
      const next = runPipeline(part.trim(), null, operations);
      if (practice) {
        next.out = [result.out, next.out].filter(Boolean).join('\n');
        next.err = [result.err, next.err].filter(Boolean).join('\n') || undefined;
      }
      result = next;
      S.lastCode = result.code;
      if (!practice && result.code !== 0) break;
    }
    if (practice) S.events.push({ command: submitted, code: result.code, cwd: S.cwd, user: S.user, output: result.out ?? '', error: result.err, operations });
    onChange(S);
    return result;
  }

  function runPipeline(line, input, operations) {
    const heredoc = practice ? /^(cat\s+>\s*[^\n]+?|crontab\s+-)\s+<<-?(['"]?)([A-Za-z_]\w*)\2\n([\s\S]*?)\n\3$/.exec(line) : null;
    if (heredoc) {
      const source = heredoc[2] ? heredoc[4] : expand(heredoc[4]);
      return runPipeline(heredoc[1], source, operations);
    }
    if (practice) return runPracticePipeline(line, input, operations);
    // The standalone playground retains its simple stdout redirection behavior.
    let target = null, append = false;
    const m = /\s(>>?)\s*(\S+)\s*$/.exec(line);
    if (m) { append = m[1] === '>>'; target = m[2]; line = line.slice(0, m.index); }
    let stdin = input, res = { out: '', code: 0 };
    const errs = [];
    for (const seg of line.split('|')) {
      const [cmd, ...args] = tokenize(seg.trim()).map(expand);
      if (!cmd) continue;
      const fn = Object.hasOwn(COMMANDS, cmd) ? COMMANDS[cmd] : null;
      try {
        res = fn ? fn(args, stdin) : fail(`${cmd}: command not found`, 127);
      } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
        res = fail(`${cmd}: invalid expression`, 2);
      }
      if (res.err) errs.push(res.err);
      stdin = res.out ?? '';
    }
    if (target) {
      const abs = path(target), parent = lookup(S.fs, parentOf(abs));
      if (!parent || parent.type !== 'dir') return fail(`bash: ${target}: No such file or directory`);
      if (!canWrite(parent)) return fail(`bash: ${target}: Permission denied`);
      const node = Object.hasOwn(parent.children, baseOf(abs)) ? parent.children[baseOf(abs)] : null;
      const text = (res.out ?? '') + '\n';
      if (node && node.type === 'file') { node.content = append ? node.content + text : text; node.mtime = Date.now(); }
      else parent.children[baseOf(abs)] = makeFile(text, parent);
      return { out: '', err: errs.join('\n') || undefined, code: res.code };
    }
    return { ...res, err: errs.join('\n') || undefined };
  }

  function redirectFile(target, op) {
    if (reservedPath(target)) throw new SyntaxError('reserved simulation path');
    if (target === '/dev/null') return () => {};
    const abs = path(target), parent = lookup(S.fs, parentOf(abs)), existing = lookup(S.fs, abs);
    if (parent?.type !== 'dir') throw new Error(`${target}: No such file or directory`);
    if (existing?.type === 'dir') throw new Error(`${target}: Is a directory`);
    const append = op.endsWith('>>');
    if (!canTraverse(abs) || !canWrite(existing ?? parent, append)) throw new Error(`${target}: Permission denied`);
    const entry = existing ?? (parent.children[baseOf(abs)] = makeFile('', parent));
    if (!append) entry.content = '';
    return (value) => {
      if (!value) return;
      entry.content += value.endsWith('\n') ? value : value + '\n';
      entry.mtime = Date.now();
    };
  }

  function runPracticePipeline(line, input, operations) {
    const errors = [];
    let res = ok();
    const emitError = (error) => { if (error) errors.push(error); };
    for (const segment of splitShell(line, '|')) {
      let output = '';
      const emitOutput = (value) => { if (value) output = [output, value].filter(Boolean).join('\n'); };
      let out = emitOutput, err = emitError;
      try {
        const [prefix, ...redirections] = shellOperators(segment, '2>&1', '2>>', '2>', '>>', '>', '<');
        const words = shellWords(prefix.trim(), expand, expandGlob, substitution);
        for (let index = 0; index < redirections.length; index += 2) {
          const [op, operand] = redirections.slice(index, index + 2);
          const targets = shellWords(operand.trim(), expand, expandGlob, substitution);
          if (op === '2>&1') { err = out; words.push(...targets); continue; }
          if (!targets.length) throw new SyntaxError('missing redirection target');
          const [target, ...after] = targets;
          words.push(...after);
          if (op === '<') {
            const read = target === '/dev/null' ? ok() : COMMANDS.cat([target]);
            if (read.code) throw new Error(`${target}: ${read.err?.split(': ').at(-1) ?? 'cannot read'}`);
            input = read.out;
          } else if (op.startsWith('2')) err = redirectFile(target, op);
          else out = redirectFile(target, op);
        }
        const variables = [];
        while (/^[a-zA-Z_]\w*=/.test(words[0] ?? '')) variables.push(words.shift());
        let [cmd, ...args] = words;
        if (cmd && Object.hasOwn(S.aliases, cmd)) [cmd, ...args] = [...shellWords(S.aliases[cmd], expand), ...args];
        if (args.some(reservedPath)) throw new SyntaxError('reserved simulation path');
        const previous = Object.create(null);
        for (const variable of variables) {
          const [key, ...assignment] = variable.split('=');
          if (reservedPath(key)) throw new SyntaxError('reserved variable name');
          previous[key] = S.env[key];
          S.env[key] = assignment.join('=');
        }
        try {
          res = !cmd ? ok() : Object.hasOwn(COMMANDS, cmd) ? COMMANDS[cmd](args, input) : executeFile(cmd, args);
        } catch (error) {
          res = fail(`${cmd}: ${error instanceof SyntaxError ? 'invalid expression' : 'unsupported arguments in this simulation'}`, 2);
        } finally {
          if (cmd) for (const [key, value] of Object.entries(previous)) {
            if (value === undefined) delete S.env[key];
            else S.env[key] = value;
          }
        }
        if (cmd) {
          const tool = cmd === 'sudo' && !args[0]?.startsWith('-') ? args[0] : cmd === 'sudo' && args[0] === '-u' ? args[2] : cmd;
          operations.push({ tool, code: res.code, output: res.out, error: res.err });
        }
        out(res.out);
        err(res.err);
      } catch (error) {
        res = fail(`bash: ${error.message}`, error instanceof SyntaxError ? 2 : 1);
        emitError(res.err);
      }
      input = output;
    }
    return { ...res, out: input ?? '', err: errors.join('\n') || undefined };
  }

  function completePath(partial) {
    const slash = partial.lastIndexOf('/');
    const dirPart = slash >= 0 ? partial.slice(0, slash + 1) : '';
    const node = lookup(S.fs, path(dirPart || '.'));
    if (!node || node.type !== 'dir') return [];
    const prefix = partial.slice(slash + 1);
    return Object.entries(node.children)
      .filter(([n]) => n.startsWith(prefix) && (prefix.startsWith('.') || !n.startsWith('.')))
      .map(([n, c]) => dirPart + n + (c.type === 'dir' ? '/' : ''));
  }

  const identity = () => S.accounts?.[S.user];
  const credentials = (entry, mode) => {
    if (S.user === 'root') return mode !== 'x' || entry.type === 'dir' || /[xst]/.test(entry.mode);
    const groups = S.sessionGroups ?? [];
    const allows = (bits) => bits['rwx'.indexOf(mode)] === mode || mode === 'x' && /[st]/.test(bits[2]);
    const owningGroup = groups.includes(entry.group ?? entry.owner);
    if (entry.owner === S.user) return allows(entry.mode.slice(0, 3));
    if (entry.acl) {
      const named = entry.acl.users[S.user];
      if (named) return allows(named) && allows(entry.acl.mask);
      const groupRules = groups.map((group) => entry.acl.groups[group]).filter(Boolean);
      if (owningGroup) groupRules.push(entry.mode.slice(3, 6));
      if (groupRules.length) return groupRules.some(allows) && allows(entry.acl.mask);
    }
    return allows(owningGroup ? entry.mode.slice(3, 6) : entry.mode.slice(6));
  };
  const canWrite = (entry, append = false) => practice ? !entry.readOnlyMount && !entry.immutable && (!entry.appendOnly || append) && credentials(entry, 'w') && (entry.type !== 'dir' || credentials(entry, 'x')) : entry.owner !== 'root' || entry.mode.endsWith('t');
  const canRead = (entry) => credentials(entry, 'r');
  const canTraverse = (absolute) => {
    const canEnter = (entry) => credentials(entry, 'x');
    const parent = resolveNode(S.fs, parentOf(absolute), true, canEnter);
    return parent?.type === 'dir' && canEnter(parent);
  };
  const octal = (number) => number.toString(8).padStart(3, '0');
  const newGroup = (parent) => parent && /[sS]/.test(parent.mode[5]) ? parent.group ?? parent.owner : S.sessionGroups?.[0] ?? identity()?.group ?? USER;
  const makeDir = (parent) => practice
    ? { ...dir(Object.create(null), applyMode('---------', octal((parent && /[sS]/.test(parent.mode[5]) ? 0o2000 : 0) | (0o777 & ~S.umask))), S.user), group: newGroup(parent) }
    : dir();
  const makeFile = (content, parent) => practice
    ? { ...file(content, applyMode('---------', octal(0o666 & ~S.umask)), S.user), group: newGroup(parent) }
    : file(content);
  const executable = (cmd) => (S.env.PATH ?? '').split(':').map((folder) => `${folder || '.'}/${cmd}`)
    .find((target) => node(target)?.type === 'file' && credentials(node(target), 'x'));
  const executeFile = (cmd, args, interpreter = false) => {
    const actual = cmd.includes('/') || interpreter ? cmd : executable(cmd);
    const entry = actual ? node(actual) : null;
    if (!entry) return fail(`${cmd}: command not found`, 127);
    if (entry.type !== 'file' || !credentials(entry, interpreter ? 'r' : 'x')) return fail(`bash: ${cmd}: Permission denied`, 126);
    if (!entry.content.startsWith('#!') || !entry.content.split('\n').slice(1).every((line) => /^\s*(?:$|#|echo\s|curl\s)/.test(line))) {
      return fail(`bash: ${cmd}: this script is outside the shell simulation`, 126);
    }
    const output = [], errors = [];
    let code = 0;
    for (const line of entry.content.split('\n').slice(1).filter((value) => /^\s*(?:echo|curl)\s/.test(value))) {
      const [program, ...operands] = shellWords(line, expand);
      const response = COMMANDS[program](operands);
      if (response.out) output.push(response.out);
      if (response.err) errors.push(response.err);
      code = response.code;
    }
    return { out: output.join('\n'), err: errors.join('\n') || undefined, code };
  };
  if (practice) {
    installPracticeCommands({ S, fixtures, commands: COMMANDS, path, node, lookup, dir, file, ok, fail, applyMode, canWrite, canRead, canTraverse, makeFile, makeDir, inode, linkCount });
    installFundamentalCommands({ S, commands: COMMANDS, node, path, executable, canRead, canTraverse, ok, fail });
    COMMANDS.bash = ([option, source]) => option === '-c' && source !== undefined ? run(source) : executeFile(option ?? '', [], true);
    delete COMMANDS.reset;
  }
  return {
    get state() { return S; },
    run, completePath, pretty,
    commands: () => Object.keys(COMMANDS),
    inspect: node,
  };
}

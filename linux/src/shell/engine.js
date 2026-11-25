import { installPracticeCommands } from './admin.js';
import { canonicalCommand, splitShell, shellWords } from './syntax.js';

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
export function lookup(fs, path) {
  let node = fs;
  for (const part of path.split('/').filter(Boolean)) {
    if (node.type !== 'dir' || !Object.hasOwn(node.children, part)) return null;
    node = node.children[part];
  }
  return node;
}
const parentOf = (path) => path.slice(0, path.lastIndexOf('/')) || '/';
const baseOf = (path) => path.slice(path.lastIndexOf('/') + 1);
const reservedPath = (arg) => arg.split('/').some((part) => ['__proto__', 'prototype', 'constructor'].includes(part));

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
    if (!long) return prefix + name;
    const size = node.type === 'dir' ? 4096 : node.content.length;
    const d = new Date(node.mtime);
    const date = practice ? 'Nov 25 09:00' : d.toLocaleString('en-US', { month: 'short' }) + ' ' + String(d.getDate()).padStart(2) + ' ' + d.toTimeString().slice(0, 5);
    return `${prefix}${node.type === 'dir' ? 'd' : node.type === 'link' ? 'l' : '-'}${node.mode} ${practice ? linkCount(node) : 1} ${node.owner.padEnd(5)} ${(node.group ?? node.owner).padEnd(5)} ${String(size).padStart(5)} ${date} ${name}${node.type === 'link' ? ' -> ' + node.content : ''}`;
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
      for (const p of targets) {
        const abs = path(p), node = lookup(S.fs, abs);
        if (!node) return fail(`ls: cannot access '${p}': No such file or directory`, 2);
        if (node.type !== 'dir' || practice && f.has('d')) { out.push(listing(node, p, f.has('l'), practice, f)); continue; }
        const names = Object.keys(node.children).filter((n) => f.has('a') || !n.startsWith('.')).sort();
        if (practice && f.has('a') && !f.has('l')) names.unshift('.', '..');
        if (f.has('l')) out.push(`total ${names.length * 4}`, ...names.map((n) => listing(node.children[n], n, true, practice, f)));
        else out.push(practice && f.has('i') ? names.map((n) => listing(node.children[n] ?? node, n, false, practice, f)).join('  ') : names.join('  '));
      }
      return ok(out.filter((l) => l !== '').join('\n'));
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
    rm: (args) => {
      const [f, paths] = flags(args);
      if (!paths.length) return fail('rm: missing operand');
      for (const p of paths) {
        const abs = path(p), parent = lookup(S.fs, parentOf(abs)), node = parent?.children?.[baseOf(abs)];
        if (!node) { if (f.has('f')) continue; return fail(`rm: cannot remove '${p}': No such file or directory`); }
        if (node.type === 'dir' && !f.has('r')) return fail(`rm: cannot remove '${p}': Is a directory`);
        if (practice && (node.immutable || node.appendOnly)) return fail(`rm: cannot remove '${p}': Operation not permitted`);
        if (!canWrite(parent)) return fail(`rm: cannot remove '${p}': Permission denied`);
        delete parent.children[baseOf(abs)];
      }
      return ok();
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
    cp: (args) => copyMove(args, false),
    mv: (args) => copyMove(args, true),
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
      const ni = args.indexOf('-name'), pattern = ni >= 0 ? args[ni + 1]?.replace(/^["']|["']$/g, '') : null;
      const ti = args.indexOf('-type'), type = ti >= 0 ? args[ti + 1] : null;
      const xi = practice ? args.indexOf('-xtype') : -1;
      const re = pattern ? new RegExp('^' + pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$') : null;
      const root = lookup(S.fs, path(start));
      if (!root) return fail(`find: '${start}': No such file or directory`);
      const out = [];
      const walk = (node, path) => {
        const name = baseOf(path) || path;
        const typeMatches = !type || (practice ? { d: 'dir', f: 'file', l: 'link' }[type] === node.type : (type === 'd') === (node.type === 'dir'));
        if ((!re || re.test(name)) && typeMatches && (xi < 0 || args[xi + 1] === 'l' && node.type === 'link' && !lookup(S.fs, node.targetPath))) out.push(path);
        if (node.type === 'dir') for (const [n, c] of Object.entries(node.children).sort()) walk(c, `${path}/${n}`);
      };
      walk(root, start);
      return ok(out.join('\n'));
    },
    tree: (args) => {
      const root = lookup(S.fs, path(args[0] || '.'));
      if (!root || root.type !== 'dir') return fail('tree: not a directory');
      const out = [args[0] || '.'];
      const walk = (node, prefix) => {
        const names = Object.keys(node.children).filter((n) => !n.startsWith('.')).sort();
        names.forEach((n, i) => {
          const last = i === names.length - 1;
          out.push(`${prefix}${last ? '└── ' : '├── '}${n}`);
          if (node.children[n].type === 'dir') walk(node.children[n], prefix + (last ? '    ' : '│   '));
        });
      };
      walk(root, '');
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

  function copyMove(args, move) {
    const [f, paths] = flags(args);
    const name = move ? 'mv' : 'cp';
    if (paths.length < 2) return fail(`${name}: missing destination file operand`);
    const dest = paths.pop();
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
      dp.children[baseOf(dabs)] = move ? node : JSON.parse(JSON.stringify(node));
      if (move) delete sp.children[baseOf(abs)];
    }
    return ok();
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
    if (practice) token = token.replace(/\$\(date \+%F\)/g, '2026-11-25')
      .replace(/\$\$/g, Object.keys(S.processes).find((pid) => S.processes[pid].name === 'bash' && S.processes[pid].user === S.user) ?? '2817');
    return token.replace(/\$\?/g, String(S.lastCode ?? 0)).replace(/\$(\w+)/g, (_, k) => S.env[k] ?? '');
  }

  function run(line) {
    let trimmed = line.trim();
    if (practice && trimmed === '!!') trimmed = S.history.at(-1) ?? '';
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
    for (const part of transcript ? [] : practice && !trimmed.includes('\n') ? splitShell(trimmed, '&&') : trimmed.split('&&')) {
      const next = runPipeline(part.trim());
      if (practice) {
        next.out = [result.out, next.out].filter(Boolean).join('\n');
        next.err = [result.err, next.err].filter(Boolean).join('\n') || undefined;
      }
      result = next;
      S.lastCode = result.code;
      if (result.code !== 0) break;
    }
    if (practice) S.events.push({ command: trimmed, code: result.code, cwd: S.cwd, user: S.user, output: result.out ?? '' });
    onChange(S);
    return result;
  }

  function runPipeline(line, input = null) {
    const heredoc = practice ? /^(cat\s+>\s*[^\n]+?|crontab\s+-)\s+<<-?(['"]?)([A-Za-z_]\w*)\2\n([\s\S]*?)\n\3$/.exec(line) : null;
    if (heredoc) {
      const source = heredoc[2] ? heredoc[4] : expand(heredoc[4]);
      return runPipeline(heredoc[1], source);
    }
    // redirection applies to the whole pipeline
    let target = null, append = false;
    const m = practice ? null : /\s(>>?)\s*(\S+)\s*$/.exec(line);
    if (practice) {
      const parts = splitShell(line, '>>', '>');
      if (parts.length > 1) {
        if (parts.length !== 3) return fail('bash: syntax error near unexpected token', 2);
        let words;
        try { words = shellWords(parts[2].trim(), expand); } catch { return fail('bash: unterminated quote', 2); }
        if (words.length !== 1) return fail('bash: ambiguous redirect', 1);
        [line] = parts;
        append = parts[1] === '>>';
        [target] = words;
        if (reservedPath(target)) return fail('bash: reserved simulation path', 2);
        const abs = path(target), parent = lookup(S.fs, parentOf(abs)), existing = lookup(S.fs, abs);
        if (parent?.type !== 'dir') return fail(`bash: ${target}: No such file or directory`);
        if (existing?.type === 'dir') return fail(`bash: ${target}: Is a directory`);
        if (!canWrite(existing ?? parent, append)) return fail(`bash: ${target}: Permission denied`);
      }
    }
    if (m) { append = m[1] === '>>'; target = m[2]; line = line.slice(0, m.index); }
    let stdin = input, res = { out: '', code: 0 };
    const errs = [];
    for (const seg of practice ? splitShell(line, '|') : line.split('|')) {
      let words;
      try { words = practice ? shellWords(seg.trim(), expand) : tokenize(seg.trim()).map(expand); } catch { return fail('bash: unterminated quote', 2); }
      const [cmd, ...args] = words;
      if (!cmd) continue;
      const fn = Object.hasOwn(COMMANDS, cmd) ? COMMANDS[cmd] : null;
      if (practice && args.some(reservedPath)) return fail('bash: reserved simulation path', 2);
      try {
        res = fn ? fn(args, stdin) : practice ? executeFile(cmd, args) : fail(`${cmd}: command not found`, 127);
      } catch (error) {
        if (!practice && !(error instanceof SyntaxError)) throw error;
        res = fail(`${cmd}: ${error instanceof SyntaxError ? 'invalid expression' : 'unsupported arguments in this simulation'}`, 2);
      }
      if (res.err) errs.push(res.err);
      stdin = res.out ?? '';
    }
    if (target) {
      const abs = path(target), parent = lookup(S.fs, parentOf(abs));
      if (!parent || parent.type !== 'dir') return fail(`bash: ${target}: No such file or directory`);
      if (!practice && !canWrite(parent)) return fail(`bash: ${target}: Permission denied`);
      const node = Object.hasOwn(parent.children, baseOf(abs)) ? parent.children[baseOf(abs)] : null;
      const text = practice && !res.out ? '' : (res.out ?? '') + '\n';
      if (node && node.type === 'file') { node.content = append ? node.content + text : text; node.mtime = Date.now(); }
      else parent.children[baseOf(abs)] = makeFile(text, parent);
      return { out: '', err: errs.join('\n') || undefined, code: res.code };
    }
    return { ...res, err: errs.join('\n') || undefined };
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
    if (S.user === 'root') return true;
    const who = identity();
    const offset = entry.owner === S.user ? 0 : who && [who.group, ...who.groups].includes(entry.group ?? entry.owner) ? 3 : 6;
    return entry.mode[offset + 'rwx'.indexOf(mode)] === mode || mode === 'x' && /[st]/.test(entry.mode[offset + 2]);
  };
  const canWrite = (entry, append = false) => practice ? !entry.immutable && (!entry.appendOnly || append) && credentials(entry, 'w') && (entry.type !== 'dir' || credentials(entry, 'x')) : entry.owner !== 'root' || entry.mode.endsWith('t');
  const canRead = (entry) => credentials(entry, 'r');
  const canTraverse = (absolute) => {
    let entry = S.fs;
    for (const part of absolute.split('/').filter(Boolean).slice(0, -1)) {
      if (entry?.type !== 'dir' || !credentials(entry, 'x')) return false;
      entry = Object.hasOwn(entry.children, part) ? entry.children[part] : null;
    }
    return entry?.type === 'dir' && credentials(entry, 'x');
  };
  const octal = (number) => number.toString(8).padStart(3, '0');
  const newGroup = (parent) => parent && /[sS]/.test(parent.mode[5]) ? parent.group ?? parent.owner : identity()?.group ?? USER;
  const makeDir = (parent) => practice
    ? { ...dir(Object.create(null), applyMode('---------', octal((parent && /[sS]/.test(parent.mode[5]) ? 0o2000 : 0) | (0o777 & ~S.umask))), S.user), group: newGroup(parent) }
    : dir();
  const makeFile = (content, parent) => practice
    ? { ...file(content, applyMode('---------', octal(0o666 & ~S.umask)), S.user), group: newGroup(parent) }
    : file(content);
  const executeFile = (cmd, args) => {
    const entry = cmd.includes('/') ? node(cmd) : null;
    if (!entry) return fail(`${cmd}: command not found`, 127);
    if (entry.type !== 'file' || !credentials(entry, 'x')) return fail(`bash: ${cmd}: Permission denied`, 126);
    if (!entry.content.startsWith('#!') || !entry.content.split('\n').slice(1).every((line) => /^\s*(?:$|#|echo\s)/.test(line))) {
      return fail(`bash: ${cmd}: this script is outside the shell simulation`, 126);
    }
    const lines = entry.content.split('\n').slice(1).filter((line) => /^\s*echo\s/.test(line));
    return ok(lines.map((line) => shellWords(line, expand).slice(1).join(' ')).join('\n'));
  };
  if (practice) {
    installPracticeCommands({ S, fixtures, commands: COMMANDS, path, node, lookup, dir, file, ok, fail, applyMode, canWrite, makeFile, makeDir, inode, linkCount });
    delete COMMANDS.reset;
  }
  return {
    get state() { return S; },
    run, completePath, pretty,
    commands: () => Object.keys(COMMANDS),
    inspect: node,
  };
}

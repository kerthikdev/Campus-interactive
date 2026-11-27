const manuals = {
  cat: ['concatenate files and print on the standard output', 'cat [OPTION]... [FILE]...'],
  head: ['output the first part of files', 'head [-n NUMBER] [FILE]...'],
  ls: ['list directory contents', 'ls [OPTION]... [FILE]...'],
  pwd: ['print the name of the current working directory', 'pwd [OPTION]'],
  tail: ['output the last part of files', 'tail [-n NUMBER] [FILE]...'],
};
const lsOptions = [
  '  -a, --all                  do not ignore entries starting with .',
  '  -h, --human-readable       with -l, print sizes in powers of 1024',
  '  -l                         use a long listing format',
  '  -R, --recursive            list subdirectories recursively',
];
const builtins = new Set(['alias', 'bg', 'cd', 'command', 'echo', 'exit', 'export', 'false', 'fg', 'history',
  'jobs', 'pwd', 'true', 'type', 'ulimit', 'umask', 'unalias']);

export function installFundamentalCommands({ S, commands, node, path, executable, canRead, canTraverse, ok, fail }) {
  S.aliases = Object.create(null);
  const ls = commands.ls;
  const nproc = commands.nproc;
  const date = commands.date;
  const which = commands.which;
  const cat = commands.cat;
  const namei = ([flag, target]) => {
    if (flag !== '-l' || !target) return fail('Usage: namei -l path');
    const rows = [`f: ${target}`];
    let absolute = '/';
    for (const part of ['', ...path(target).split('/').filter(Boolean)]) {
      if (part) absolute = absolute.replace(/\/$/, '') + '/' + part;
      const entry = node(absolute);
      if (!entry || !canTraverse(absolute)) return { ...fail(` ${part}: ${entry ? 'Permission denied' : 'No such file or directory'}`), out: rows.join('\n') };
      rows.push(`${{ dir: 'd', link: 'l' }[entry.type] ?? '-'}${entry.mode} ${entry.owner} ${entry.group ?? entry.owner} ${part || '/'}`);
    }
    return ok(rows.join('\n'));
  };
  const aclRights = (bits) => [...bits].map((bit, i) => bit === '-' ? '-' : 'rwx'[i]).join('');
  const newAcl = (entry) => ({ users: Object.create(null), groups: Object.create(null), mask: aclRights(entry.mode.slice(3, 6)) });

  const manual = (name) => {
    if (!Object.hasOwn(manuals, name)) return fail(name ? `No manual entry for ${name}` : 'What manual page do you want?');
    const [summary, synopsis] = manuals[name];
    const title = name.toUpperCase() + '(1)';
    return ok([title, 'NAME', `    ${name} - ${summary}`, 'SYNOPSIS', `    ${synopsis}`,
      ...(name === 'ls' ? ['OPTIONS', ...lsOptions] : [])].join('\n'));
  };

  Object.assign(commands, {
    uname(args) {
      const long = { '--kernel-name': 's', '--nodename': 'n', '--kernel-release': 'r',
        '--machine': 'm', '--kernel-version': 'v', '--operating-system': 'o', '--all': 'a' };
      const names = { s: 'Linux', n: 'web01', r: '6.8.0-45-generic', v: '#45-Ubuntu SMP', m: 'x86_64', o: 'GNU/Linux' };
      const flags = new Set();
      if (!args.length) flags.add('s');
      for (const arg of args) {
        if (arg === '--help') return ok('Usage: uname [OPTION]...\nPrint certain system information.\n  -r, --kernel-release  print the kernel release');
        const value = long[arg] ?? (/^-[asnrvmo]+$/.test(arg) ? arg.slice(1) : null);
        if (!value) return fail(`uname: unrecognized option '${arg}'\nTry 'uname --help' for more information.`);
        for (const flag of value) flags.add(flag);
      }
      return ok(Object.entries(names).filter(([key]) => flags.has('a') || flags.has(key)).map(([, value]) => value).join(' '));
    },
    nproc(args) {
      if (args.length && args.some((arg) => arg !== '--all')) {
        return fail(`nproc: unrecognized option '${args[0]}'\nTry 'nproc --help' for more information.`);
      }
      return nproc(args);
    },
    date: (args) => args[0] === '+%F' ? ok('2026-11-25') : date(args),
    ls(args) {
      if (args.includes('--help')) return ok(['Usage: ls [OPTION]... [FILE]...', 'List information about the FILEs.', ...lsOptions].join('\n'));
      const long = { '--all': '-a', '--human-readable': '-h', '--recursive': '-R' };
      return ls(args.map((arg) => Object.hasOwn(long, arg) ? long[arg] : arg));
    },
    man: (args) => manual(args[0] === '1' ? args[1] : args[0]),
    whatis: ([name]) => Object.hasOwn(manuals, name) ? ok(`${name} (1) - ${manuals[name][0]}`) : fail(`${name}: nothing appropriate.`),
    apropos: ([topic = '']) => {
      const matches = Object.entries(manuals).filter(([name, [summary]]) => topic && (name + ' ' + summary).includes(topic.toLowerCase()));
      return matches.length ? ok(matches.map(([name, [summary]]) => `${name} (1) - ${summary}`).join('\n'))
        : fail(`${topic}: nothing appropriate.`);
    },
    less: (args, input) => commands.cat(args.filter((arg) => arg !== '-N'), input),
    cat: (args, input) => {
      if (!args.some((target) => /^\/proc\/\d+\/(?:status|comm)$/.test(target))) return cat(args, input);
      const output = [];
      for (const target of args) {
        const match = /^\/proc\/(\d+)\/(status|comm)$/.exec(target);
        const proc = match && S.processes[match[1]];
        if (!proc) {
          const result = cat([target]);
          if (result.code) return { ...result, out: output.join('\n') };
          output.push(result.out);
          continue;
        }
        const name = proc.comm ?? proc.name.split(/\s/)[0];
        const state = proc.stopped ? 'T' : proc.state ?? 'S';
        output.push(match[2] === 'comm' ? name : [
          `Name:\t${name}`, `State:\t${state} (${{ R: 'running', S: 'sleeping', T: 'stopped', Z: 'zombie' }[state] ?? 'waiting'})`,
          `Pid:\t${match[1]}`, `PPid:\t${proc.ppid ?? 0}`,
        ].join('\n'));
      }
      return ok(output.join('\n'));
    },
    which: ([name]) => executable(name) ? ok(path(executable(name))) : which([name]),
    namei,
    diff: (args) => {
      const [left, right] = args.filter((arg) => arg !== '-q');
      if (!left || !right) return fail('diff: expected two files', 2);
      const a = commands.cat([left]), b = commands.cat([right]);
      if (a.code || b.code) return fail((a.err || b.err).replace(/^cat:/, 'diff:'), 2);
      if (a.out === b.out) return ok();
      const lineA = a.out ? a.out.split('\n') : [], lineB = b.out ? b.out.split('\n') : [];
      const range = (count) => count > 1 ? `1,${count}` : String(count);
      const out = args.includes('-q') ? `Files ${left} and ${right} differ` : [
        `${range(lineA.length)}${!lineA.length ? 'a' : !lineB.length ? 'd' : 'c'}${range(lineB.length)}`,
        ...lineA.map((line) => '< ' + line), ...(lineA.length && lineB.length ? ['---'] : []), ...lineB.map((line) => '> ' + line),
      ].join('\n');
      return { out, code: 1 };
    },
    locate: ([pattern]) => {
      if (!pattern) return fail('locate: missing search pattern');
      const index = S.locateIndex ?? ['/home/alex/notes.txt', '/home/alex/projects/app.py', '/etc/passwd'];
      const matches = index.filter((name) => name.includes(pattern));
      return matches.length ? ok(matches.join('\n')) : fail('');
    },
    getfacl: ([target]) => {
      const entry = target && node(target);
      if (!entry) return fail(`getfacl: ${target ?? ''}: No such file or directory`);
      if (!canTraverse(path(target)) || !canRead(entry) && entry.owner !== S.user) return fail(`getfacl: ${target}: Permission denied`);
      const { users, groups, mask } = entry.acl ?? newAcl(entry);
      return ok([`# file: ${target.replace(/^\//, '')}`, `# owner: ${entry.owner}`, `# group: ${entry.group ?? entry.owner}`,
        `user::${aclRights(entry.mode.slice(0, 3))}`, ...Object.entries(users).map(([name, mode]) => `user:${name}:${mode}`),
        `group::${aclRights(entry.mode.slice(3, 6))}`, ...Object.entries(groups).map(([name, mode]) => `group:${name}:${mode}`),
        ...(entry.acl ? [`mask::${mask}`] : []), `other::${aclRights(entry.mode.slice(6))}`].join('\n'));
    },
    setfacl: ([flag, spec, target]) => {
      if (flag === '-b') { target = spec; spec = ''; }
      const entry = target && node(target);
      if (!entry) return fail(`setfacl: ${target ?? ''}: No such file or directory`);
      if (entry.readOnlyMount || entry.immutable || !canTraverse(path(target)) || (S.user !== 'root' && S.user !== entry.owner)) {
        return fail(`setfacl: ${target}: Operation not permitted`);
      }
      if (flag === '-b') { delete entry.acl; return ok(); }
      const [kind, name, rights] = (spec ?? '').split(':');
      const rules = kind === 'u' ? S.accounts : kind === 'g' ? S.groups : null;
      if (!(rules && Object.hasOwn(rules, name) || kind === 'm' && name === '' && flag === '-m') ||
        flag !== '-x' && (flag !== '-m' || !/^[r-][w-][x-]$/.test(rights ?? ''))) return fail('setfacl: invalid ACL entry', 2);
      const acl = entry.acl ??= newAcl(entry);
      if (kind === 'm') acl.mask = rights;
      else {
        const map = kind === 'u' ? acl.users : acl.groups;
        if (flag === '-x') delete map[name];
        else map[name] = rights;
        const all = [entry.mode.slice(3, 6), ...Object.values(acl.users), ...Object.values(acl.groups)];
        acl.mask = [...'rwx'].map((mode, i) => all.some((bits) => aclRights(bits)[i] === mode) ? mode : '-').join('');
      }
      return ok();
    },
    alias(args) {
      if (!args.length) return ok(Object.entries(S.aliases).map(([key, value]) => `alias ${key}='${value}'`).join('\n'));
      for (const arg of args) {
        const [name, ...parts] = arg.split('=');
        if (!/^[a-z_][\w-]*$/i.test(name) || !parts.length) return fail('alias: expected name=value');
        S.aliases[name] = parts.join('=');
      }
      return ok();
    },
    unalias: ([name]) => {
      if (!Object.hasOwn(S.aliases, name)) return fail(`unalias: ${name}: not found`);
      delete S.aliases[name];
      return ok();
    },
    type: ([name]) => {
      if (Object.hasOwn(S.aliases, name)) return ok(`${name} is aliased to '${S.aliases[name]}'`);
      if (builtins.has(name)) return ok(`${name} is a shell builtin`);
      const result = commands.which([name]);
      return result.code ? fail(`bash: type: ${name}: not found`) : ok(`${name} is ${result.out}`);
    },
    strace: ([flag, expression, program, target]) => {
      const allowed = new Set(['openat', 'getdents64', 'write']);
      const filters = expression?.replace(/^trace=/, '').split(',') ?? [];
      if (flag !== '-e' || program !== 'ls' || target !== '/etc') return fail('strace: this lab traces ls /etc');
      const invalid = filters.find((item) => !allowed.has(item));
      if (invalid) return fail(`strace: invalid system call '${invalid}'`);
      const lines = [
        'openat(AT_FDCWD, "/etc", O_RDONLY|O_NONBLOCK|O_CLOEXEC|O_DIRECTORY) = 3',
        `getdents64(3, /* ${Object.keys(node('/etc').children).length + 2} entries */, 32768) = 288`,
        `write(1, ${JSON.stringify(ls(['/etc']).out + '\n')}, ${ls(['/etc']).out.length + 1}) = ${ls(['/etc']).out.length + 1}`,
      ].filter((line) => filters.includes(line.slice(0, line.indexOf('('))));
      return { ...ls(['/etc']), err: [...lines, '+++ exited with 0 +++'].join('\n') };
    },
  });
}

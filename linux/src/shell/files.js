export function installFileCommands({ commands, node, path, seed, S, canWrite, canTraverse, makeFile, ok, fail }) {
  const dereference = (entry) => entry?.type === 'link' ? node(entry.targetPath) : entry;
  const originalCat = commands.cat;
  Object.assign(commands, {
    ln: (args) => {
      const options = args.filter((arg) => /^-[A-Za-z]+$/.test(arg)).join('');
      const [source, destination, extra] = args.filter((arg) => !/^-[A-Za-z]+$/.test(arg));
      if (!source || !destination || extra) return fail('ln: expected a target and one link name');
      const symbolic = options.includes('s'), entry = node(source), linkPath = path(destination);
      if (!symbolic && entry?.type !== 'file') return fail(`ln: failed to access '${source}': No such file or directory`);
      const parentPath = linkPath.slice(0, linkPath.lastIndexOf('/')) || '/';
      const parent = node(parentPath);
      if (parent?.type !== 'dir') return fail(`ln: failed to create link '${destination}': No such file or directory`);
      if (!canWrite(parent)) return fail(`ln: failed to create link '${destination}': Permission denied`);
      if (node(destination) && !options.includes('f')) return fail(`ln: failed to create link '${destination}': File exists`);
      const targetPath = path(source.startsWith('/') ? source : parentPath + '/' + source);
      seed(linkPath, !symbolic ? entry : { type: 'link', mode: 'rwxrwxrwx', content: source, targetPath, owner: S.user, mtime: 1795606800000 });
      return ok();
    },
    readlink: (args) => {
      const target = args.find((arg) => !arg.startsWith('-'));
      const entry = node(target);
      if (entry?.type !== 'link') return fail('');
      if (args.includes('-f')) return dereference(entry) ? ok(entry.targetPath) : fail('');
      return ok(entry.content);
    },
    cat: (args, input) => originalCat(args.map((arg) => {
      const entry = node(arg);
      return entry?.type === 'link' ? entry.targetPath : arg;
    }), input),
    findmnt: () => ok('TARGET SOURCE    FSTYPE OPTIONS\n/      /dev/sda1 ext4   rw,relatime'),
    lsattr: (args) => {
      const paths = args.filter((arg) => !arg.startsWith('-'));
      if (!paths.length) return fail('lsattr: expected at least one file');
      const missing = paths.find((name) => !node(name));
      if (missing) return fail(`lsattr: No such file or directory while trying to stat ${missing}`);
      return ok(paths.map((name) => `----${node(name).immutable ? 'i' : '-'}${node(name).appendOnly ? 'a' : '-'}--------e------- ${name}`).join('\n'));
    },
    chattr: ([option, ...paths]) => {
      if (!/^[+-][ia]$/.test(option ?? '') || !paths.length) return fail('Usage: chattr +i|-i|+a|-a FILE');
      if (S.user !== 'root') return fail(`chattr: Operation not permitted while setting flags on ${paths[0]}`);
      for (const name of paths) {
        const entry = node(name);
        if (!entry) return fail(`chattr: No such file or directory while trying to stat ${name}`);
        entry[option[1] === 'i' ? 'immutable' : 'appendOnly'] = option[0] === '+';
      }
      return ok();
    },
    which: ([cmd]) => ['python3', 'bash', 'ls', 'cat', 'find', 'curl', 'git'].includes(cmd) || Object.hasOwn(commands, cmd)
      ? ok('/usr/bin/' + cmd) : fail(''),
    command: ([flag, name]) => flag === '-v' && name ? commands.which([name]) : fail('command: supported form is command -v NAME', 2),
    du: (args) => {
      let depth = Infinity;
      const options = new Set(), operands = [];
      for (let index = 0; index < args.length; index++) {
        const arg = args[index];
        const match = /^-([ahsx]*)d(\d*)$/.exec(arg);
        if (match || arg.startsWith('--max-depth=')) {
          depth = Number(match ? match[2] || args[++index] : arg.slice('--max-depth='.length));
          if (!Number.isSafeInteger(depth) || depth < 0) return fail('du: invalid maximum depth');
          for (const flag of match?.[1] ?? '') options.add(flag);
        } else if (/^-[ahsx]+$/.test(arg)) {
          for (const flag of arg.slice(1)) options.add(flag);
        } else if (arg.startsWith('-')) return fail(`du: unrecognized option '${arg}'`);
        else operands.push(arg);
      }
      const limit = options.has('s') ? 0 : depth;
      const lines = [];
      const visit = (entry, name, level) => {
        const size = entry.type === 'dir' ? 4 + Object.entries(entry.children).reduce((sum, [key, child]) =>
          sum + visit(child, name.replace(/\/$/, '') + '/' + key, level + 1), 0) : Math.ceil(entry.content.length / 4096) * 4;
        if (level <= limit && (entry.type === 'dir' || !level || options.has('a'))) lines.push(`${size}${options.has('h') && size ? 'K' : ''}\t${name}`);
        return size;
      };
      for (const target of operands.length ? operands : ['.']) {
        const entry = node(target);
        if (!entry) return fail(`du: cannot access '${target}': No such file or directory`);
        visit(entry, target, 0);
      }
      return ok(lines.join('\n'));
    },
    tee: (args, input) => {
      const names = args.filter((arg) => arg !== '-a');
      if (names.length !== 1 || input == null) return fail('tee: use piped input and one output file');
      const name = path(names[0]), parentName = name.slice(0, name.lastIndexOf('/')) || '/';
      const parent = node(parentName), entry = node(name), append = args.includes('-a');
      if (parent?.type !== 'dir') return fail(`tee: ${name}: No such file or directory`);
      if (entry?.type === 'dir') return fail(`tee: ${name}: Is a directory`);
      if (!canTraverse(name) || !canWrite(entry ?? parent, append)) return fail(`tee: ${name}: Permission denied`);
      const content = input.endsWith('\n') ? input : input + '\n';
      if (entry) entry.content = (append ? entry.content : '') + content;
      else seed(name, makeFile(content, parent));
      return ok(input);
    },
    printf: ([format = '', ...args]) => {
      if (!/^(?:[^%]|%%|%s|%d|%b)*$/.test(format)) return fail('printf: unsupported format', 2);
      const decode = value => value.replace(/\\([ntr\\])/g, (_, key) =>
        ({ n: '\n', t: '\t', r: '\r', '\\': '\\' })[key]);
      const count = (format.match(/%[%sdb]/g) ?? []).filter((item) => item !== '%%').length;
      const repeats = count ? Math.max(1, Math.ceil(args.length / count)) : 1;
      let index = 0, out = '';
      for (let i = 0; i < repeats; i++) {
        out += decode(format).replace(/%[%sdb]/g, (match) => {
          if (match === '%%') return '%';
          const value = args[index++] ?? (match === '%d' ? '0' : '');
          return match === '%b' ? decode(value) : value;
        });
      }
      return ok(out.replace(/\n$/, ''));
    },
  });
}

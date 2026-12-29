import { installProcessCommands } from './processes.js';
import { installServiceCommands } from './services.js';
import { installPackageCommands } from './packages.js';

// A finite virtual machine model. External resources exist only when a fixture declares them.
export function installSystemCommands({ S, fixtures, commands, node, path, seed, dir, file, makeFile, canRead, canTraverse, canWrite, ok, fail }) {
  const map = (entries) => Object.assign(Object.create(null), entries);
  S.archives = map({});
  S.cron = map({});
  S.variables = map({});
  S.mounts = map(fixtures.mounts ?? {});
  installProcessCommands({ S, fixtures, commands, node, path, seed, makeFile, canWrite, ok, fail });
  const services = installServiceCommands({ S, fixtures, commands, node, seed, file, ok, fail });
  installPackageCommands({ S, fixtures, commands, node, path, seed, dir, file, ok, fail, services });
  function textEditor(tool, args, stdin) {
    const target = args.at(-1);
    if (!target || target.startsWith('-')) return fail(tool + ': supply a filename');
    const current = node(target);
    if (current && current.type !== 'file') return fail(tool + ': ' + target + ': Not a regular file');
    if (!canTraverse(path(target)) || current && !canRead(current)) return fail(tool + ': ' + target + ': Permission denied');
    const batch = tool === 'nano' ? args.length === 1 :
      args.slice(0, -1).join(' ') === '-es -c read /dev/stdin -c 1delete -c wq';
    if (stdin === null && args.length === 1) return { ...ok(current?.content ?? ''), editor: { tool, target } };
    if (!batch || stdin === null) return fail(tool + ': the lab supports basic editing and its documented batch form');
    const result = commands.tee([target], stdin);
    return result.code ? result : ok();
  }
  const endpoints = map(fixtures.endpoints ?? {
    localhost: { address: '127.0.0.1', body: 'OK' },
    '127.0.0.1': { address: '127.0.0.1', body: 'OK' },
  });
  const findEndpoint = (address) => {
    try { return endpoints[new URL(address.includes('://') ? address : 'http://' + address).hostname]; } catch { return null; }
  };
  const archiveMembers = (entries) => Object.entries(entries).flatMap(([name, entry]) => {
    // Directory snapshots contain their descendants. List the individual
    // member paths rather than exposing only the archive's top-level keys.
    const clean = name.replace(/^\/+/, '').replace(/\/+$/, '') || '.';
    return entry.type === 'dir' ?
      [clean + '/', ...archiveMembers(Object.fromEntries(
        Object.entries(entry.children).map(([child, value]) => [clean + '/' + child, value])
      ))] : [clean];
  });
  const removeNode = (name) => {
    const absolute = path(name);
    const split = absolute.lastIndexOf('/');
    const parent = node(absolute.slice(0, split) || '/');
    if (parent?.type === 'dir') delete parent.children[absolute.slice(split + 1)];
  };
  // The scoped -a/-i lesson models local file trees and rsync's size/time
  // quick check. Preview and application walk the same plan. Existing
  // destination members outside the source are preserved.
  const copy = (source, destination, {dry=false, itemized=false} = {}) => {
    const entry = node(source);
    if (!entry) return fail('rsync: source does not exist', 23);
    const destinationNode = node(destination);
    const changes = [];
    const seconds = value => Math.floor(Number(value ?? 0) / 1000);
    function sync(from, to, name) {
      if (!to || from.type !== to.type) {
        const kind = from.type === 'dir' ? 'cd' : from.type === 'link' ? 'cL' : '>f';
        changes.push(kind + '+++++++++ ' + name + (from.type === 'dir' ? '/' : ''));
        if (from.type === 'dir') {
          for (const [child, value] of Object.entries(from.children).sort(([a],[b])=>a.localeCompare(b))) {
            sync(value, null, name + '/' + child);
          }
        }
        return dry ? to : structuredClone(from);
      }
      if (from.type === 'dir') {
        // Update only matching source paths; keep extra destination members.
        for (const [child, value] of Object.entries(from.children).sort(([a],[b])=>a.localeCompare(b))) {
          const merged = sync(value, to.children[child], name ? name + '/' + child : child);
          if (!dry) to.children[child] = merged;
        }
        return to;
      }
      const sizeChanged = (from.content ?? '').length !== (to.content ?? '').length;
      const timeChanged = seconds(from.mtime) !== seconds(to.mtime);
      const linkChanged = from.type === 'link' && from.targetPath !== to.targetPath;
      const modeChanged = from.mode !== to.mode;
      const transfer = from.type === 'file' && (sizeChanged || timeChanged);
      if (transfer || linkChanged || modeChanged) {
        const kind = from.type === 'link' ? 'cL' : transfer ? '>f' : '.f';
        changes.push(kind + (linkChanged?'c':'.') + (sizeChanged?'s':'.') +
          (timeChanged?'t':'.') + (modeChanged?'p':'.') + '..... ' + name);
        return dry ? to : structuredClone(from);
      }
      return to;
    }
    if (destinationNode?.type === 'dir' && source.endsWith('/') && entry.type === 'dir') {
      sync(entry, destinationNode, '');
    } else {
      const base = path(source).split('/').at(-1);
      const target = destinationNode?.type === 'dir' ? path(destination) + '/' + base : path(destination);
      const merged = sync(entry, node(target), base);
      if (!dry) seed(target, merged);
    }
    return ok(itemized ? changes.join('\n') : dry ? 'sending incremental file list' : '');
  };

  Object.assign(commands, {
    ip: ([command, ...args]) => {
      if (['a', 'addr', 'address'].includes(command) || args.includes('addr')) {
        return ok(fixtures.interfaces ?? '1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536\n    inet 127.0.0.1/8 scope host lo\n2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500\n    inet 192.168.1.20/24 scope global eth0');
      }
      if (command === 'route' && (!args.length || args[0] === 'show')) return ok('default via 192.168.1.1 dev eth0\n192.168.1.0/24 dev eth0 proto kernel scope link src 192.168.1.20');
      if (command === '-s' && args.join(' ') === 'link show dev eth0') return ok('2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500\n    RX: bytes packets errors dropped\n        12480    104      0       0\n    TX: bytes packets errors dropped\n         7680     64      0       0');
      if (command === 'link' && (!args.length || args[0] === 'show')) return ok('1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536\n2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500');
      return fail('ip: this simulation supports ip addr, ip link and ip route show', 2);
    },
    ss: () => ok(fixtures.sockets ?? 'Netid State  Recv-Q Send-Q Local Address:Port Peer Address:Port\ntcp   LISTEN 0      128    0.0.0.0:22         0.0.0.0:*'),
    ping: (args) => {
      const name = args.at(-1);
      const endpoint = findEndpoint(name ?? '');
      if (!endpoint) return fail(`ping: ${name}: Name or service not known`, 2);
      const countAt = args.indexOf('-c');
      const count = countAt < 0 ? 1 : Number(args[countAt + 1]);
      if (!Number.isInteger(count) || count < 1 || count > 100) return fail('ping: invalid argument', 2);
      const replies = Array.from({ length: count }, (_, i) => `64 bytes from ${endpoint.address}: icmp_seq=${i + 1} ttl=64 time=0.1 ms`);
      return ok([`PING ${name} (${endpoint.address}) 56(84) bytes of data.`, ...replies, `\n--- ${name} ping statistics ---`, `${count} packets transmitted, ${count} received, 0% packet loss`].join('\n'));
    },
    curl: (args) => {
      const address = args.find((arg) => /^https?:\/\//.test(arg)) ?? args.find((arg) => !arg.startsWith('-'));
      if (!address) return fail('curl: no URL specified!', 2);
      const endpoint = findEndpoint(address);
      if (!endpoint) return fail(`curl: (6) Could not resolve host: ${address.replace(/^https?:\/\//, '').split('/')[0]}`, 6);
      if (endpoint.unit && !S.units[endpoint.unit]?.active) return fail(`curl: (7) Failed to connect to ${address} port 80`, 7);
      const headers = args.some((arg) => /^-[A-Za-z]*I/.test(arg) || arg === '--head');
      // Existing fixtures retain their host-wide response. An opted-in
      // fixture can model exact resources, their document/body and MIME.
      const pathname = new URL(address.includes('://') ? address : 'http://' + address).pathname;
      const selected = endpoint.paths ?
        Object.hasOwn(endpoint.paths, pathname) ? endpoint.paths[pathname] : null : endpoint;
      if (!selected) {
        if (args.some(arg => /^-[A-Za-z]*f/.test(arg) || arg === '--fail')) return fail('curl: (22) The requested URL returned error: 404', 22);
        return headers ? ok('HTTP/1.1 404 Not Found') : ok('404 Not Found');
      }
      const contentType = selected.contentType ?? endpoint.contentType ??
        (selected.document ? 'text/html' : 'text/plain');
      if (selected.document) {
        const document = node(selected.document);
        if (document?.type !== 'file') return headers ? ok('HTTP/1.1 404 Not Found') :
          args.some((arg) => /^-[A-Za-z]*f/.test(arg) || arg === '--fail') ? fail('curl: (22) The requested URL returned error: 404', 22) : ok('404 Not Found');
        if (!document.mode.slice(6).includes('r') && document.owner !== 'www-data') return headers ? ok('HTTP/1.1 403 Forbidden') :
          args.some((arg) => /^-[A-Za-z]*f/.test(arg) || arg === '--fail') ? fail('curl: (22) The requested URL returned error: 403', 22) : ok('403 Forbidden');
        return ok(headers ? 'HTTP/1.1 200 OK\nContent-Type: ' + contentType : document.content.trimEnd());
      }
      return ok(headers ? 'HTTP/1.1 200 OK\nContent-Type: ' + contentType : selected.body);
    },
    crontab: ([arg], stdin) => {
      if (arg === '-l') return S.cron[S.user] == null ? fail(`no crontab for ${S.user}`) : ok(S.cron[S.user]);
      if (arg === '-r') { delete S.cron[S.user]; return ok(); }
      if (arg === '-e') return { ...ok(S.cron[S.user] ?? ''), editor: 'crontab' };
      const text = arg === '-' ? stdin : node(arg)?.content;
      if (text == null) return fail(`${arg}: No such file or directory`);
      if (text.split('\n').some((line) => !/^\s*(?:$|#|[\w_]+=|@\w+\s+|[\d*\/,\-]+(?:\s+[\d*\/,\-]+){4}\s+\S)/.test(line))) return fail('crontab: bad schedule; errors in crontab file, can’t install.');
      S.cron[S.user] = text;
      return ok();
    },
    nano: (args, stdin) => textEditor('nano', args, stdin),
    vim: (args, stdin) => textEditor('vim', args, stdin),
    python3: ([moduleFlag, name, target, ...extra]) => {
      if (moduleFlag !== '-m') return fail('python3: this lab supports -m venv and -m pip', 2);
      if (name === 'pip') return commands.pip([target, ...extra]);
      if (name !== 'venv' || !target || extra.length || target.startsWith('-')) return fail('Usage: python3 -m venv DIRECTORY', 2);
      const result = commands.mkdir(['-p', target + '/bin']);
      if (result.code) return result;
      seed(path(target + '/pyvenv.cfg'), file('include-system-site-packages = false\n', 'rw-r--r--', S.user));
      return ok();
    },
    pip: ([verb, name]) => {
      if (verb !== 'show' || !name) return fail('Usage: pip show PACKAGE in this lab', 2);
      const version = fixtures.languagePackages?.python?.[name];
      return version ? ok('Name: ' + name + '\nVersion: ' + version) : fail('WARNING: Package(s) not found: ' + name);
    },
    npm: ([verb, subverb, field]) => {
      const config = node('package.json')?.content;
      if (!config) return fail('npm error code ENOENT\nnpm error Could not read package.json');
      let project;
      try { project = JSON.parse(config); } catch { return fail('npm error code EJSONPARSE'); }
      if (verb === 'pkg' && subverb === 'get' && Object.hasOwn(project, field)) return ok(JSON.stringify(project[field], null, 2));
      if (verb !== 'ls' || subverb !== '--depth=0') return fail('This lab supports npm pkg get FIELD and npm ls --depth=0', 2);
      const dependencies = Object.keys(project.dependencies ?? {}).map(name => {
        const installed = node('node_modules/' + name + '/package.json')?.content;
        return installed ? name + '@' + JSON.parse(installed).version : 'UNMET DEPENDENCY ' + name;
      });
      const out = [(project.name ?? '') + '@' + (project.version ?? ''), ...dependencies].join('\n');
      return dependencies.some(name => name.startsWith('UNMET')) ? { ...fail('npm error code ELSPROBLEMS'), out } : ok(out);
    },
    tar: (args) => {
      const key = args.find((arg) => /^-?[ctxzvf]+$/.test(arg));
      const archiveAt = args.indexOf(key) + 1;
      const name = args[archiveAt], targets = args.slice(archiveAt + 1);
      if (!name || !key?.includes('f')) return fail('tar: this simulation requires an archive with -f', 2);
      const absolute = path(name);
      if (key.includes('c')) {
        const base = targets[0] === '-C' ? path(targets.splice(0, 2)[1]) : S.cwd;
        const locate = (target) => node(target.startsWith('/') ? target : base + '/' + target);
        const missing = targets.find((target) => !locate(target));
        if (missing) return fail(`tar: ${missing}: Cannot stat: No such file or directory`, 2);
        if (!targets.length) return fail('tar: Cowardly refusing to create an empty archive', 2);
        S.archives[absolute] = Object.fromEntries(targets.map((target) => [target, structuredClone(locate(target))]));
        seed(absolute, { ...file('', 'rw-r--r--', S.user), ...(key.includes('z') && { compressed: true }) });
        return ok(key.includes('v') ? archiveMembers(S.archives[absolute]).join('\n') : '');
      }
      const archive = S.archives[absolute];
      if (!archive || !node(name)) return fail(`tar: ${name}: Cannot open: No such file or directory`, 2);
      if (key.includes('t')) return ok(archiveMembers(archive).join('\n'));
      if (key.includes('x')) {
        const target = targets[0] === '-C' ? path(targets[1]) : S.cwd;
        if (node(target)?.type !== 'dir') return fail(`tar: ${target}: Cannot open: No such file or directory`, 2);
        for (const [entryName, entry] of Object.entries(archive)) {
          const safe = (target === '/' ? '' : target) + '/' + entryName.split('/').filter((part) => part && part !== '..' && part !== '.').join('/');
          seed(safe, structuredClone(entry));
        }
        return ok(key.includes('v') ? archiveMembers(archive).join('\n') : '');
      }
      return fail('tar: you must specify one of -c, -t, -x', 2);
    },
    gzip: (args) => {
      const flags = args.filter(arg => /^-[dkc]+$/.test(arg)).join('');
      const decompress = flags.includes('d'), keep = flags.includes('k'), toOutput = flags.includes('c');
      const name = args.find((arg) => !arg.startsWith('-')), entry = node(name);
      if (entry?.type !== 'file') return fail(`gzip: ${name}: No such file or directory`);
      const target = decompress ? name.replace(/\.gz$/, '') : name + '.gz';
      if (decompress && (!entry.compressed || target === name)) return fail(`gzip: ${name}: not in gzip format`);
      if (toOutput) return decompress ? ok(entry.content.replace(/\n$/, '')) : fail('gzip: binary stdout is outside this simulation', 2);
      if (node(target)) return fail(`gzip: ${target} already exists; not overwritten`);
      seed(path(target), { ...entry, compressed: !decompress });
      if (!keep) removeNode(name);
      return ok();
    },
    gunzip: (args) => commands.gzip(['-d', ...args]),
    zcat: (args) => commands.gzip(['-d', '-c', ...args]),
    rsync: (args) => {
      const operands = args.filter((arg) => !arg.startsWith('-'));
      if (operands.length !== 2 || operands.some((item) => item.includes(':'))) return fail('rsync: expected two local paths in this simulation', 1);
      const dry = args.includes('--dry-run') || args.some(arg => /^-[A-Za-z]*n/.test(arg));
      const itemized = args.includes('--itemize-changes') || args.some(arg => /^-[A-Za-z]*i/.test(arg));
      return copy(...operands, {dry,itemized});
    },
  });
}

import { installProcessCommands } from './processes.js';
import { installServiceCommands } from './services.js';
import { installPackageCommands } from './packages.js';

// A finite virtual machine model. External resources exist only when a fixture declares them.
export function installSystemCommands({ S, fixtures, commands, node, path, seed, dir, file, makeFile, canWrite, ok, fail }) {
  const map = (entries) => Object.assign(Object.create(null), entries);
  S.archives = map({});
  S.cron = map({});
  S.variables = map({});
  S.mounts = map(fixtures.mounts ?? {});
  installProcessCommands({ S, fixtures, commands, node, path, seed, makeFile, canWrite, ok, fail });
  const services = installServiceCommands({ S, fixtures, commands, node, seed, file, ok, fail });
  installPackageCommands({ S, fixtures, commands, node, path, seed, dir, file, ok, fail, services });
  const endpoints = map(fixtures.endpoints ?? {
    localhost: { address: '127.0.0.1', body: 'OK' },
    '127.0.0.1': { address: '127.0.0.1', body: 'OK' },
  });
  const findEndpoint = (address) => {
    try { return endpoints[new URL(address.includes('://') ? address : 'http://' + address).hostname]; } catch { return null; }
  };
  const removeNode = (name) => {
    const absolute = path(name);
    const split = absolute.lastIndexOf('/');
    const parent = node(absolute.slice(0, split) || '/');
    if (parent?.type === 'dir') delete parent.children[absolute.slice(split + 1)];
  };
  const copy = (source, destination) => {
    const entry = node(source);
    if (!entry) return fail(`rsync: link_stat "${source}" failed: No such file or directory (2)`, 23);
    const target = node(destination);
    if (target?.type === 'dir' && source.endsWith('/') && entry.type === 'dir') Object.assign(target.children, structuredClone(entry.children));
    else seed(target?.type === 'dir' ? path(destination) + '/' + path(source).split('/').at(-1) : path(destination), structuredClone(entry));
    return ok();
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
      return ok(headers ? 'HTTP/1.1 200 OK\nContent-Type: text/plain' : endpoint.body);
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
        seed(absolute, file('', 'rw-r--r--', S.user));
        return ok(key.includes('v') ? targets.join('\n') : '');
      }
      const archive = S.archives[absolute];
      if (!archive || !node(name)) return fail(`tar: ${name}: Cannot open: No such file or directory`, 2);
      if (key.includes('t')) return ok(Object.keys(archive).join('\n'));
      if (key.includes('x')) {
        const target = targets[0] === '-C' ? path(targets[1]) : S.cwd;
        if (node(target)?.type !== 'dir') return fail(`tar: ${target}: Cannot open: No such file or directory`, 2);
        for (const [entryName, entry] of Object.entries(archive)) {
          const safe = (target === '/' ? '' : target) + '/' + entryName.split('/').filter((part) => part && part !== '..' && part !== '.').join('/');
          seed(safe, structuredClone(entry));
        }
        return ok(key.includes('v') ? Object.keys(archive).join('\n') : '');
      }
      return fail('tar: you must specify one of -c, -t, -x', 2);
    },
    gzip: (args) => {
      const decompress = args.includes('-d'), keep = args.includes('-k'), toOutput = args.includes('-c');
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
      if (args.includes('--dry-run') || args.some((arg) => /^-[A-Za-z]*n/.test(arg))) return node(operands[0]) ? ok('sending incremental file list') : fail('rsync: source does not exist', 23);
      return copy(...operands);
    },
  });
}

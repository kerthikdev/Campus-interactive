// Everything here describes the lab's fictional machine, never the host browser.
export function installMachineCommands({ S, fixtures, commands, node, path, seed, file, ok, fail }) {
  const table = (initial) => Object.assign(Object.create(null), initial);
  S.modules = table({ ext4: 1024000, overlay: 204800 });
  S.sysctl = table({ 'vm.swappiness': 60, 'net.ipv4.ip_forward': 0 });
  S.swap = table({});
  S.firewall = { enabled: false, rules: [] };
  S.queued = [];
  const privileged = (command, method) => (args, input) => S.user === 'root' ? method(args, input) : fail(`${command}: Permission denied`);
  Object.assign(commands, {
    lsblk: () => ok(fixtures.devices ?? 'NAME   MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS\nsda      8:0    0   40G  0 disk\n└─sda1   8:1    0   40G  0 part /\nsdb      8:16   0  100G  0 disk'),
    nproc: () => ok('4'),
    vmstat: () => ok('procs -----------memory---------- ---swap-- -----io---- -system-- ------cpu-----\n r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st\n 1  0      0 3145728  53248 2726297    0    0     4     3  131  242  3  2 95  0  0'),
    iostat: () => ok('Device             tps    kB_read/s    kB_wrtn/s\nsda               4.00         6.00         4.00'),
    lsmod: () => ok('Module                  Size  Used by\n' + Object.entries(S.modules).map(([name, size]) => `${name.padEnd(20)} ${size}  0`).join('\n')),
    modinfo: ([name]) => name === 'overlay' ? ok('filename:       /lib/modules/6.8.0-45-generic/kernel/fs/overlayfs/overlay.ko\nlicense:        GPL\ndescription:    Overlay filesystem') : fail(`modinfo: ERROR: Module ${name} not found.`),
    modprobe: privileged('modprobe', ([arg, name]) => {
      const remove = arg === '-r';
      const module = remove ? name : arg;
      if (module !== 'overlay') return fail(`modprobe: FATAL: Module ${module} not found in directory /lib/modules/6.8.0-45-generic`);
      if (remove) delete S.modules[module]; else S.modules[module] = 204800;
      return ok();
    }),
    sysctl: ([op, arg]) => {
      if (op === '-w') {
        if (S.user !== 'root') return fail('sysctl: permission denied on key');
        const [key, raw] = (arg ?? '').split('=');
        const value = Number(raw);
        if (!Object.hasOwn(S.sysctl, key)) return fail(`sysctl: cannot stat /proc/sys/${key.replaceAll('.', '/')}: No such file or directory`);
        if (!Number.isInteger(value) || value < 0 || value > (key === 'vm.swappiness' ? 200 : 1)) return fail(`sysctl: setting key "${key}": Invalid argument`);
        S.sysctl[key] = value;
        return ok(`${key} = ${value}`);
      }
      if (op === '-a') return ok(Object.entries(S.sysctl).map(([key, value]) => `${key} = ${value}`).join('\n'));
      return Object.hasOwn(S.sysctl, op) ? ok(`${op} = ${S.sysctl[op]}`) : fail(`sysctl: cannot stat /proc/sys/${op?.replaceAll('.', '/')}: No such file or directory`);
    },
    swapon: ([arg]) => {
      if (arg === '--show') return ok(Object.keys(S.swap).length ? 'NAME      TYPE SIZE USED PRIO\n' + Object.entries(S.swap).map(([name, { size }]) => `${name} file ${size} 0B -2`).join('\n') : '');
      if (S.user !== 'root') return fail('swapon: Operation not permitted');
      const entry = node(arg);
      if (!entry?.swap) return fail(`swapon: ${arg}: read swap header failed`);
      S.swap[path(arg)] = { size: entry.allocated };
      return ok();
    },
    fallocate: ([opt, size, name]) => {
      if (opt !== '-l' || !/^\d+[KMG]$/.test(size ?? '') || !name) return fail('fallocate: invalid length argument');
      const result = commands.touch([name]);
      if (!result.code) node(name).allocated = size;
      return result;
    },
    mkswap: privileged('mkswap', ([name]) => {
      const entry = node(name);
      if (!entry?.allocated) return fail(`mkswap: error: swap area needs an allocated file: ${name}`);
      entry.swap = true;
      return ok(`Setting up swapspace version 1, size = ${entry.allocated}`);
    }),
    swapoff: privileged('swapoff', ([name]) => {
      const absolute = path(name);
      if (!S.swap[absolute]) return fail(`swapoff: ${name}: swapoff failed: Invalid argument`);
      delete S.swap[absolute];
      return ok();
    }),
    sshd: privileged('sshd', ([flag]) => {
      if (flag !== '-t') return fail('sshd: only configuration validation (-t) is available in this simulation', 1);
      const content = node('/etc/ssh/sshd_config')?.content;
      if (content == null) return fail('/etc/ssh/sshd_config: No such file or directory', 255);
      const invalid = content.split('\n').find((line) => line.trim() && !line.trim().startsWith('#') &&
        !/^(?:Port +\d+|PermitRootLogin +(?:yes|no|prohibit-password)|PasswordAuthentication +(?:yes|no)|AllowGroups +[\w -]+|PubkeyAuthentication +(?:yes|no))\s*$/.test(line.trim()));
      return invalid ? fail(`/etc/ssh/sshd_config: Bad configuration option: ${invalid.split(/\s+/)[0]}`, 255) : ok();
    }),
    ufw: privileged('ufw', ([action, ...args]) => {
      if (action === 'status') return ok('Status: ' + (S.firewall.enabled ? 'active\n\n' + S.firewall.rules.join('\n') : 'inactive'));
      if (action === 'enable' || action === 'disable') {
        S.firewall.enabled = action === 'enable';
        return ok(action === 'enable' ? 'Firewall is active and enabled on system startup' : 'Firewall stopped and disabled on system startup');
      }
      if (!['allow', 'deny'].includes(action) || !args.length) return fail('ERROR: Invalid syntax');
      const scope = args.join(' ');
      if (!/^(?:(?:ssh|http|https|\d{1,5})(?:\/(?:tcp|udp))?|from \d{1,3}(?:\.\d{1,3}){3}(?:\/\d{1,2})?(?: to any port \d{1,5}(?: proto (?:tcp|udp))?)?)$/i.test(scope)) {
        return fail('ERROR: Bad rule');
      }
      const rule = `${scope}\t${action.toUpperCase()}`;
      if (S.firewall.rules.includes(rule)) return ok('Skipping adding existing rule');
      S.firewall.rules.push(rule);
      return ok('Rule added');
    }),
    at: (args, stdin) => {
      if (!stdin?.trim() || !/^\d{2}:\d{2} tomorrow$/.test(args.join(' '))) return fail('Garbled time');
      const id = S.queued.length + 1;
      S.queued.push({ id, command: stdin, time: args[0] });
      return ok(`warning: commands will be executed using /bin/sh\njob ${id} at Thu Nov 26 ${args[0]}:00 2026`);
    },
    atrm: ([id]) => {
      const index = S.queued.findIndex((job) => job.id === Number(id));
      if (index < 0) return fail(`Cannot find jobid ${id}`);
      S.queued.splice(index, 1);
      return ok();
    },
    atq: () => ok(S.queued.map(({ id, time }) => `${id}\tThu Nov 26 ${time}:00 2026 a ${S.user}`).join('\n')),
    source: ([name]) => {
      const content = node(name)?.content;
      if (content == null) return fail(`bash: ${name}: No such file or directory`);
      const lines = content.split('\n').filter((line) => line.trim() && !line.startsWith('#'));
      if (lines.some((line) => !/^(?:export +[A-Za-z_]\w*=[^;&|<>]*|alias +[A-Za-z_]\w*="[^"]*")$/.test(line))) return fail('source: unsupported line in the simulated configuration', 2);
      for (const line of lines.filter((value) => value.startsWith('export '))) {
        const [key, ...parts] = line.slice(7).split('=');
        S.env[key] = parts.join('=').replace(/^"(.*)"$/, '$1').replace(/\$(\w+)/g, (_, key) => S.env[key] ?? '');
      }
      return ok();
    },
  });
}

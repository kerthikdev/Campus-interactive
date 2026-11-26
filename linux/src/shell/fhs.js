const FHS_DIRS = [
  '/boot/grub', '/etc/ssh', '/etc/nginx', '/etc/systemd/system', '/home/alex/.ssh', '/lost+found', '/media/alex/USB',
  '/mnt', '/opt/myapp/bin', '/proc/1', '/proc/sys', '/run/systemd', '/run/user/1000',
  '/srv/www', '/sys/class/net/eth0', '/sys/class/net/lo', '/sys/block/sda', '/usr/bin', '/usr/sbin',
  '/usr/lib64', '/usr/lib/modules/6.8.0-45-generic', '/usr/local/bin', '/usr/share/doc', '/usr/share/man',
  '/usr/share/icons', '/usr/share/zoneinfo', '/usr/include', '/usr/src', '/var/lib/dpkg', '/var/lib/mysql',
  '/var/cache/apt', '/var/spool/cron', '/var/www/html', '/var/tmp',
];
const sample = {
  '/proc/sys/vm/swappiness': '60\n',
  '/home/alex/.ssh/config': 'Host lab\n    HostName lab.example\n',
  '/proc/1/cmdline': '/sbin/init\n',
  '/proc/filesystems': 'nodev\tsysfs\nnodev\ttmpfs\nnodev\tproc\n\text4\n\txfs\n\tbtrfs\n\tvfat\n\texfat\n\tntfs3\n',
  '/proc/cpuinfo': 'processor\t: 0\nvendor_id\t: GenuineIntel\nmodel name\t: Virtual CPU\n',
  '/proc/meminfo': 'MemTotal:        4096000 kB\nMemFree:         2134300 kB\nMemAvailable:    3265400 kB\n',
  '/proc/uptime': '86400.52 291284.18\n',
  '/sys/block/sda/size': '104857600\n',
  '/run/systemd/notify': '',
  '/run/user/1000/session': 'alex\n',
  '/tmp/session.tmp': 'Disposable session data\n',
  '/etc/hosts': '127.0.0.1 localhost\n127.0.1.1 web01\n',
  '/etc/ssh/sshd_config': 'PermitRootLogin no\n',
  '/etc/nginx/nginx.conf': 'events {}\nhttp {}\n',
  '/etc/systemd/system/demo.service': '[Service]\nExecStart=/opt/myapp/bin/run\n',
  '/opt/myapp/README': 'Third-party application bundle\n',
  '/opt/myapp/bin/run': '#!/bin/sh\necho demo\n',
  '/srv/www/index.html': '<h1>Site-specific web data</h1>\n',
  '/var/www/html/index.html': '<h1>Distribution web root</h1>\n',
  '/var/lib/dpkg/status': 'Package: coreutils\nStatus: install ok installed\n',
  '/var/log/auth.log': 'Nov 25 09:35:10 web01 sshd[812]: Accepted publickey for alex\n',
  '/var/log/service.log': 'Nov 25 09:38:10 web01 myapp[4120]: Health check complete\n',
  '/boot/grub/grub.cfg': '# Generated boot menu\n',
  '/boot/vmlinuz-6.8.0-45-generic': 'Kernel image\n',
  '/boot/initrd.img-6.8.0-45-generic': 'Initial RAM filesystem\n',
  '/usr/lib/debug/kernel.debug': 'Kernel debug symbols\n',
  '/var/lib/mysql/app.ibd': 'Application tables\n',
  '/usr/lib/x86_64-linux-gnu/libc.so.6': 'ELF shared library\n',
  '/usr/lib64/ld-linux-x86-64.so.2': 'ELF dynamic linker\n',
  '/usr/local/bin/site-report': '#!/bin/sh\necho Site report\n',
  '/usr/include/stdio.h': '/* C library header */\n',
  '/usr/src/kernel-notes': 'Kernel development files\n',
  '/usr/share/zoneinfo/UTC': 'TZif\n',
};

export function installFhsTree({ S, fixtures, commands, node, path, seed, dir, file, canWrite, ok, fail }) {
  for (const absolute of FHS_DIRS) if (!node(absolute)) seed(absolute, dir({}, 'rwxr-xr-x', 'root'));
  for (const [absolute, content] of Object.entries(sample)) {
    if (!node(absolute)) seed(absolute, file(content, 'rw-r--r--', 'root'));
  }
  for (const [parent, names] of [
    ['/usr/bin', ['bash', 'cat', 'cp', 'ls', 'mkdir', 'stat']],
    ['/usr/sbin', ['fdisk', 'ip', 'iptables', 'mkfs', 'reboot']],
  ]) for (const name of names) {
    if (!node(parent + '/' + name)) seed(parent + '/' + name, file('ELF executable\n', 'rwxr-xr-x', 'root'));
  }
  for (const [absolute, target] of Object.entries({
    '/bin': 'usr/bin', '/sbin': 'usr/sbin', '/lib': 'usr/lib', '/lib64': 'usr/lib64', '/var/run': '../run',
  })) {
    const resolved = absolute === '/var/run' ? '/run' : '/' + target;
    if (!node(absolute)) seed(absolute, {
      ...file(target, 'rwxrwxrwx', 'root'), type: 'link', targetPath: resolved, directoryAlias: true,
    });
  }
  for (const [name, major, minor] of [['null', 1, 3], ['zero', 1, 5], ['random', 1, 8], ['urandom', 1, 9], ['tty', 5, 0]]) {
    if (!node('/dev/' + name)) seed('/dev/' + name, { ...file('', 'rw-rw-rw-', 'root'), type: 'char', major, minor });
  }
  Object.assign(node('/lost+found'), { mode: 'rwx------', owner: 'root' });
  const sizes = {
    '/boot/vmlinuz-6.8.0-45-generic': 14 * 2 ** 20,
    '/boot/initrd.img-6.8.0-45-generic': 110 * 2 ** 20,
    '/usr/lib/debug/kernel.debug': 2 * 2 ** 30,
    '/var/log/syslog': 24 * 2 ** 20,
    '/var/log/service.log': (fixtures.filesystemLab.congested ? 44 : 1) * 2 ** 30,
    '/var/lib/mysql/app.ibd': 160 * 2 ** 20,
    ...fixtures.filesystemLab.sizes,
  };
  for (const [absolute, bytes] of Object.entries(sizes)) {
    const entry = node(absolute);
    if (entry && Number.isSafeInteger(bytes) && bytes >= 0) entry.allocatedBytes = bytes;
  }
  S.env.PATH = '/usr/local/bin:/usr/bin:/bin';

  const original = { ls: commands.ls, file: commands.file, which: commands.which, sort: commands.sort, uname: commands.uname };
  const glob = (arg) => arg === '*' ? Object.keys(node('.')?.children ?? {}).sort().filter((name) => !name.startsWith('.')) : [arg];
  Object.assign(commands, {
    ls: (args) => {
      const flags = args.filter((arg) => /^-[a-z]+$/i.test(arg)).join('');
      return original.ls(args.flatMap(glob).map((arg) => {
        if (arg.startsWith('-') || /[ld]/.test(flags)) return arg;
        const entry = node(arg);
        return entry?.directoryAlias ? entry.targetPath : arg;
      }));
    },
    file: (args) => {
      const lines = args.map((name) => {
        const entry = node(name);
        return entry?.type === 'link' ? `${name}: symbolic link to ${entry.content}` :
          entry?.type === 'block' || entry?.type === 'char' ? `${name}: ${entry.type === 'block' ? 'block' : 'character'} special (${entry.major}/${entry.minor})` :
            original.file([name]).out;
      });
      return ok(lines.join('\n'));
    },
    which: ([name]) => {
      const executable = S.env.PATH.split(':').map((directory) => directory + '/' + name)
        .find((absolute) => node(absolute)?.type === 'file' && node(absolute).mode.includes('x'));
      return executable ? ok(executable) : original.which([name]);
    },
    type: (names) => {
      const paths = names.map((name) => commands.which([name]));
      return paths.every((result) => !result.code) ? ok(names.map((name, index) => `${name} is ${paths[index].out}`).join('\n')) :
        fail('type: command not found');
    },
    uname: (args) => args.includes('-r') ? ok('6.8.0-45-generic') : original.uname(args),
    ldd: ([name]) => {
      if (!['/bin/ls', '/usr/bin/ls'].includes(name) || !node(name)) return fail(`ldd: ${name}: not a supported virtual executable`);
      return ok('linux-vdso.so.1 (0x00007fff077f9000)\nlibc.so.6 => /lib/x86_64-linux-gnu/libc.so.6 (0x00007f24f8c00000)\n/lib64/ld-linux-x86-64.so.2 (0x00007f24f8f2d000)');
    },
    sort: (args, input) => {
      const flags = args.filter((arg) => /^-[hr]+$/.test(arg)).join('');
      if (!flags.includes('h')) return original.sort(args, input);
      const inputs = args.filter((arg) => !arg.startsWith('-'));
      const contents = inputs.length ? commands.cat(inputs) : ok(input ?? '');
      if (contents.code) return contents;
      const value = (line) => {
        const [, size, unit = ''] = /^([\d.]+)([KMGT]?)/i.exec(line) ?? [];
        return (Number(size) || 0) * 1024 ** (' KMGT'.indexOf(unit.toUpperCase() || ' '));
      };
      const lines = contents.out.split('\n').filter(Boolean).sort((a, b) => value(a) - value(b) || a.localeCompare(b));
      return ok((flags.includes('r') ? lines.reverse() : lines).join('\n'));
    },
  });
}

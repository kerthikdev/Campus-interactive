import { installFhsTree } from './fhs.js';

const KiB = 1024, MiB = KiB ** 2, GiB = KiB ** 3;
const DATA_UUID = '1b2c4709-d2f0-423f-a8c7-51659f802001';
export { DATA_UUID };

const isExt = (type) => /^ext[234]$/.test(type);
const within = (parent, candidate) => parent === '/' || candidate === parent || candidate.startsWith(parent + '/');
const bytes = (entry) => entry.allocatedBytes ?? (entry.type === 'dir' ? 4096 :
  entry.type === 'file' ? Math.ceil(entry.content.length / 4096) * 4096 : 0);
const human = (value) => value < KiB ? String(value) : [GiB, MiB, KiB].map((unit, i) => [unit, 'GMK'[i]])
  .filter(([unit]) => value >= unit).slice(0, 1).map(([unit, label]) =>
    (value % unit && value / unit < 10 ? (value / unit).toFixed(1) : Math.round(value / unit)) + label)[0];
const ratio = (used, total) => (total ? Math.min(100, Math.ceil(100 * used / total)) : 0) + '%';
function table(head, rows) {
  const all = [head, ...rows];
  const widths = head.map((_, col) => Math.max(...all.map((row) => String(row[col] ?? '').length)));
  return all.map((row) => row.map((value, col) => String(value ?? '').padEnd(widths[col])).join('  ').trimEnd()).join('\n');
}

export function installFilesystemCommands(context) {
  const { S, fixtures, commands, node, path, seed, dir, file, canRead, ok, fail, blockDevices } = context;
  const profile = fixtures.filesystemLab;
  const volumes = new Map();
  const attached = new Map();
  const mounts = S.mounts;
  const devices = () => blockDevices.current().filter(({ part }) => part);
  const sourceOf = ({ name }) => '/dev/' + name;
  const select = (source) => devices().find((entry) =>
    source === sourceOf(entry) || (entry.part.fs?.uuid && (source === 'UUID=' + entry.part.fs.uuid ||
      source === '/dev/disk/by-uuid/' + entry.part.fs.uuid)));
  const capacity = (part) => (part.end - part.start + 1) * 512;
  const freshVolume = (type) => {
    const volume = dir({}, 'rwxr-xr-x', 'root');
    if (isExt(type)) volume.children['lost+found'] = dir({}, 'rwx------', 'root');
    return volume;
  };
  const activeFiles = () => (profile.openFiles ?? []).filter(({ pid }) => S.processes[pid]);
  const permission = (tool, code = 1) => fail(tool + ': Permission denied', code);
  installFhsTree(context);

  for (const entry of devices()) {
    const { part } = entry;
    if (part.mount) mounts[part.mount] = { source: sourceOf(entry), type: part.fs.type, options: 'rw,relatime' };
  }
  for (const [target, source, type, size] of [
    ['/proc', 'proc', 'proc', 0], ['/sys', 'sysfs', 'sysfs', 0], ['/dev', 'udev', 'devtmpfs', 2 * GiB],
    ['/run', 'tmpfs', 'tmpfs', 410 * MiB],
  ]) mounts[target] = { source, type, options: 'rw,nosuid,nodev', size };
  if (!node('/etc/fstab')) {
    const lines = devices().filter(({ part }) => part.mount).map(({ part }) =>
      `UUID=${part.fs.uuid} ${part.mount} ${part.fs.type} defaults 0 ${part.mount === '/' ? 1 : 2}`);
    seed('/etc/fstab', file('# source target type options dump pass\n' + lines.join('\n') + '\n', 'rw-r--r--', 'root'));
  }

  const mountTargets = () => Object.keys(mounts);
  const owningMount = (name) => mountTargets().filter((target) => within(target, name)).sort((a, b) => b.length - a.length)[0];
  const children = (entry) => Object.entries(entry.children ?? {});
  function measure(entry, absolute, { excluded = () => false, onEntry = () => {}, withinDevice = false, restrict = false } = {}) {
    const top = absolute;
    const seen = new Set();
    const result = { inodes: 0, used: 0, denied: [] };
    function visit(item, name, depth) {
      if (excluded(name) || seen.has(item)) return 0;
      if (depth && withinDevice && Object.hasOwn(mounts, name)) return 0;
      if (restrict && item.type === 'dir' && !canRead(item)) { result.denied.push(name); return 0; }
      seen.add(item);
      result.inodes++;
      const used = bytes(item) + children(item).reduce((sum, [key, child]) =>
        sum + visit(child, (name === '/' ? '' : name) + '/' + key, depth + 1), 0);
      onEntry(item, name, used, depth);
      return used;
    }
    result.used = visit(entry, top, 0);
    return result;
  }
  function usage(target) {
    const mount = mounts[target], partition = select(mount.source)?.part;
    const size = partition ? partition.fs.sizeBytes ?? capacity(partition) : mount.size;
    const usage = measure(node(target), target, { withinDevice: true });
    const coveredUsage = [...attached.entries()].filter(([name]) => within(target, name) && name !== target &&
      owningMount(name.slice(0, name.lastIndexOf('/')) || '/') === target).reduce((total, [, { covered }]) => {
      const hidden = measure(covered, '/hidden');
      total.used += hidden.used;
      total.inodes += hidden.inodes;
      return total;
    }, { used: 0, inodes: 0 });
    const overhead = partition ? (partition.fs.overhead ?? (target === '/' ? 384 * MiB : 16 * MiB)) : 0;
    const reserved = isExt(mount.type) ? Math.floor(size * .05 / 4096) * 4096 : 0;
    const unlinked = activeFiles().filter(({ deleted, path: name }) => deleted && owningMount(name) === target)
      .reduce((sum, { size }) => sum + (size ?? 0), 0);
    const used = size ? Math.min(size, usage.used + coveredUsage.used + overhead + unlinked) : 0;
    const free = Math.max(0, size - used - reserved);
    const inodes = partition ? partition.fs.inodeTotal ?? Math.floor(size / 16384) : size ? Math.floor(size / 4096) : 0;
    const inodeUsed = Math.min(inodes, usage.inodes + coveredUsage.inodes + (target === '/' ? profile.extraInodes ?? 0 : 0));
    return { size, used, free, inodes, inodeUsed };
  }

  blockDevices.setUsageProvider(target => {
    if (!Object.hasOwn(mounts, target)) return null;
    const { used, free } = usage(target);
    return { available: human(free), use: ratio(used, used + free) };
  });

  function df(args) {
    const flags = new Set(), exclude = [], names = [];
    for (let i = 0; i < args.length; i++) {
      const arg = args[i];
      if (arg === '-x' || arg === '--exclude-type') exclude.push(args[++i]);
      else if (arg.startsWith('--exclude-type=')) exclude.push(arg.split('=')[1]);
      else if (arg === '--total') flags.add('total');
      else if (/^-[hTi]+$/.test(arg)) for (const flag of arg.slice(1)) flags.add(flag);
      else if (arg.startsWith('-')) return fail('df: unsupported option ' + arg);
      else names.push(arg);
    }
    const missing = names.find((name) => !node(name));
    if (missing) return fail(`df: ${missing}: No such file or directory`);
    const specific = names.map((name) => select(name)?.part.mount || owningMount(path(name))).filter(Boolean);
    const targets = [...new Set(names.length ? specific : mountTargets().filter((target) => mounts[target].size !== 0))]
      .filter((target) => !exclude.includes(mounts[target].type));
    const inode = flags.has('i'), typed = flags.has('T');
    const header = ['Filesystem', ...(typed ? ['Type'] : []),
      ...(inode ? ['Inodes', 'IUsed', 'IFree', 'IUse%'] : [flags.has('h') ? 'Size' : '1K-blocks', 'Used', 'Avail', 'Use%']), 'Mounted on'];
    const scaled = (value) => flags.has('h') ? human(value) : Math.floor(value / KiB);
    const row = ({ source, type }, { size, used, free, inodes, inodeUsed }, target) => [
      source, ...(typed ? [type] : []),
      ...(inode ? [inodes, inodeUsed, inodes - inodeUsed, ratio(inodeUsed, inodes)] : [scaled(size), scaled(used), scaled(free), ratio(used, used + free)]),
      target,
    ];
    const values = targets.map(usage);
    const output = targets.map((target, index) => row(mounts[target], values[index], target));
    if (flags.has('total')) {
      const total = Object.fromEntries(['size', 'used', 'free', 'inodes', 'inodeUsed'].map((key) =>
        [key, values.reduce((sum, entry) => sum + entry[key], 0)]));
      output.push(row({ source: 'total', type: '-' }, total, '-'));
    }
    return ok(table(header, output));
  }

  function du(args) {
    const flags = new Set(), names = [];
    let depth = Infinity, exclude = '';
    for (let i = 0; i < args.length; i++) {
      const arg = args[i];
      if (arg.startsWith('--max-depth=')) depth = Number(arg.split('=')[1]);
      else if (arg === '--max-depth' || arg === '-d') depth = Number(args[++i]);
      else if (arg.startsWith('--exclude=')) exclude = arg.slice('--exclude='.length);
      else if (/^-[shax]+$/.test(arg)) for (const flag of arg.slice(1)) flags.add(flag);
      else if (arg.startsWith('-')) return fail('du: unsupported option ' + arg);
      else if (arg === '*') names.push(...Object.keys(node('.')?.children ?? {}).filter((name) => !name.startsWith('.')));
      else names.push(arg);
    }
    if (!(depth === Infinity || Number.isInteger(depth) && depth >= 0)) return fail('du: invalid maximum depth');
    if (flags.has('s')) depth = 0;
    const pattern = exclude ? new RegExp('^' + exclude.split('*').map((part) =>
      part.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$') : null;
    const lines = [], errors = [];
    for (const name of names.length ? names : ['.']) {
      const absolute = path(name), entry = node(name);
      if (!entry) { errors.push(`du: cannot access '${name}': No such file or directory`); continue; }
      const result = measure(entry, absolute, {
        withinDevice: flags.has('x'), restrict: S.user !== 'root',
        excluded: (value) => Boolean(pattern?.test(value.split('/').at(-1))),
        onEntry(item, value, size, level) {
          if (level > depth || level && item.type !== 'dir' && !flags.has('a')) return;
          const display = level ? name.replace(/\/$/, '') + '/' + value.slice(absolute === '/' ? 1 : absolute.length + 1) : name;
          lines.push(`${flags.has('h') ? human(size) : Math.floor(size / KiB)}\t${display}`);
        },
      });
      errors.push(...result.denied.map((name) => `du: cannot read directory '${name}': Permission denied`));
    }
    return { out: lines.join('\n'), err: errors.join('\n') || undefined, code: Number(errors.length > 0) };
  }

  function makeFilesystem(type, args) {
    if (S.user !== 'root') return permission('mkfs');
    const targets = [];
    let label = '', force = false, fat = '32';
    for (let i = 0; i < args.length; i++) {
      const arg = args[i];
      if (arg === '-t') type = args[++i];
      else if (arg === '-L' || arg === '-n') label = args[++i];
      else if (arg === '-f' || arg === '-F' && type !== 'vfat') force = true;
      else if (arg === '-F') fat = args[++i];
      else if (arg.startsWith('-')) return fail('mkfs: unsupported option ' + arg);
      else targets.push(arg);
    }
    const [source] = targets, device = select(source);
    if (targets.length !== 1 || !device) return fail(`mkfs: ${source ?? 'device'}: No such device`);
    const { part, disk } = device;
    if (part.mount) return fail(`${source} is mounted; will not make a filesystem here!`);
    if (disk.readOnly) return fail('mkfs: device is read-only');
    if (!['ext4', 'xfs', 'vfat'].includes(type) || type === 'vfat' && !['16', '32'].includes(fat)) return fail('mkfs: unsupported filesystem type or FAT width');
    if (type === 'xfs' && part.fs && !force) return fail(`mkfs.xfs: ${source} appears to contain an existing filesystem; use -f to overwrite.`);
    if (label?.length > (type === 'vfat' ? 11 : type === 'xfs' ? 12 : 16)) return fail('mkfs: label is too long');
    const size = capacity(part), blockSize = type === 'vfat' ? 512 : 4096;
    const inodeTotal = Math.floor(size / 16384);
    const sequence = (part.fs?.formatSequence ?? -1) + 1;
    const uuid = type === 'vfat' ? 'A104-' + String(2001 + sequence) :
      device.name === 'sdb1' ? DATA_UUID.slice(0, -4) + (8193 + sequence).toString(16) :
        device.disk.id.slice(0, -4) + (device.number * 16 + sequence).toString(16).padStart(4, '0');
    part.fs = { type, uuid, label, blockSize, formatSequence: sequence,
      version: type === 'ext4' ? '1.0' : type === 'vfat' ? 'FAT' + fat : '5', inodeTotal, dirty: Boolean(profile.dirty) };
    volumes.set(sourceOf(device), freshVolume(type));
    blockDevices.syncDeviceFiles();
    if (type === 'xfs') return ok(`meta-data=${source}  isize=512    agcount=4\ndata     =                    bsize=4096   blocks=${Math.floor(size / blockSize)}`);
    if (type === 'vfat') return ok('mkfs.fat 4.2 (2021-01-31)');
    return ok([
      'mke2fs 1.47.0 (5-Feb-2023)',
      `Creating filesystem with ${Math.floor(size / blockSize)} 4k blocks and ${inodeTotal} inodes`,
      'Filesystem UUID: ' + uuid, 'Allocating group tables: done', 'Writing inode tables: done',
      'Creating journal (32768 blocks): done', 'Writing superblocks and filesystem accounting information: done',
    ].join('\n'));
  }

  const setLock = (entry, value) => {
    if (value) entry.readOnlyMount = true;
    else delete entry.readOnlyMount;
    for (const [, child] of children(entry)) setLock(child, value);
  };
  const validOptions = (opts) => opts.every((opt) =>
    ['defaults', 'rw', 'ro', 'nodev', 'noatime', 'relatime', 'nofail', 'noauto', 'noexec', 'nosuid'].includes(opt));
  function attach(source, target, type, options) {
    const device = select(source);
    const absolute = path(target), name = device ? sourceOf(device) : source;
    const root = node(absolute);
    const error = (message) => fail(`mount: ${absolute}: ${message}`, 32);
    if (!target || root?.type !== 'dir') return error('mount point does not exist.');
    if (type === 'tmpfs' && source === 'tmpfs') {
      if (Object.hasOwn(mounts, absolute) || mountTargets().some(name => within(absolute, name))) return error('already mounted or contains another mount.');
      const sizeOption = options.find(option => /^size=\d+[kmg]$/i.test(option));
      if (!validOptions(options.filter(option => option !== sizeOption))) return error('unsupported tmpfs option');
      const size = sizeOption ? Number(sizeOption.slice(5, -1)) * { k: KiB, m: MiB, g: GiB }[sizeOption.at(-1).toLowerCase()] : 2 * GiB;
      if (!Number.isSafeInteger(size) || size <= 0) return error('invalid tmpfs size');
      attached.set(absolute, { covered: root });
      const volume = dir({}, 'rwxrwxrwt', 'root');
      setLock(volume, options.includes('ro'));
      seed(absolute, volume);
      mounts[absolute] = { source, type, options: options.join(','), size };
      return ok();
    }
    if (!device?.part.fs || type && type !== 'auto' && device.part.fs.type !== type || !validOptions(options)) {
      return error(`wrong fs type, bad option, bad superblock on ${name}`);
    }
    if (Object.hasOwn(mounts, absolute) || device.part.mount) return error('already mounted.');
    if (mountTargets().some((name) => within(absolute, name))) return error('contains another mount.');
    const volume = volumes.get(name) ?? freshVolume(device.part.fs.type);
    volumes.set(name, volume);
    const locked = options.includes('ro');
    setLock(volume, locked);
    attached.set(absolute, { covered: root });
    seed(absolute, volume);
    device.part.mount = absolute;
    const extra = options.filter((option) => !['defaults', 'rw', 'ro', 'noauto', 'nofail'].includes(option));
    mounts[absolute] = { source: name, type: device.part.fs.type, options: [locked ? 'ro' : 'rw', ...(extra.length ? extra : ['relatime'])].join(',') };
    return ok();
  }

  function fstab() {
    const entries = [], errors = [];
    for (const [index, line] of (node('/etc/fstab')?.content ?? '').split('\n').entries()) {
      const clean = line.split('#')[0].trim();
      if (!clean) continue;
      const [source, target, type, options, dump, pass, ...extra] = clean.split(/\s+/);
      if (!pass || extra.length || !target.startsWith('/') || !/^[01]$/.test(dump) || !/^[012]$/.test(pass)) {
        errors.push(`/etc/fstab:${index + 1}: invalid entry`);
        continue;
      }
      const opts = options.split(',');
      if (!validOptions(opts)) errors.push(`/etc/fstab:${index + 1}: unsupported option`);
      else if ((!select(source)?.part.fs || node(target)?.type !== 'dir') && !opts.includes('nofail')) {
        errors.push(`/etc/fstab:${index + 1}: source or mount point unavailable`);
      } else if (select(source)?.part.fs && type !== 'auto' && select(source).part.fs.type !== type) {
        errors.push(`/etc/fstab:${index + 1}: filesystem type does not match`);
      } else entries.push({ source, target, type, options: opts });
    }
    return { entries, errors };
  }
  const mountLine = (target) => {
    const mount = mounts[target];
    return `${mount.source} on ${target} type ${mount.type} (${mount.options})`;
  };
  function mount(args) {
    if (!args.length) return ok(mountTargets().map(mountLine).join('\n'));
    if (S.user !== 'root') return permission('mount', 32);
    if (args.length === 1 && args[0] === '-a') {
      const { entries, errors } = fstab();
      for (const { source, target, type, options } of entries) {
        if (mounts[target] || options.includes('noauto')) continue;
        const result = attach(source, target, type, options);
        if (result.code && !options.includes('nofail')) errors.push(result.err);
      }
      return errors.length ? fail(errors.join('\n'), 32) : ok();
    }
    const names = [];
    let options = ['defaults'], type;
    for (let i = 0; i < args.length; i++) {
      const arg = args[i];
      if (arg === '-o') options = (args[++i] ?? '').split(',');
      else if (arg === '-t') type = args[++i];
      else if (arg.startsWith('-')) return fail('mount: unsupported option ' + arg, 32);
      else names.push(arg);
    }
    if (names.length === 1) {
      const spec = fstab().entries.find((entry) => entry.target === path(names[0]) || entry.source === names[0]);
      return spec ? attach(spec.source, spec.target, type ?? spec.type, spec.options) : fail('mount: not found in /etc/fstab', 32);
    }
    return names.length === 2 ? attach(names[0], names[1], type, options) : fail('mount: specify a device and mount point', 32);
  }
  const busy = (target) => [
    ...(within(target, S.cwd) ? [{ pid: 2817, name: 'bash', path: S.cwd, fd: 'cwd' }] : []),
    ...activeFiles().filter(({ path: name }) => within(target, name)),
  ];
  function umount(args) {
    if (S.user !== 'root') return permission('umount', 32);
    const operand = args.find((arg) => !arg.startsWith('-'));
    const target = select(operand)?.part.mount ?? (operand && path(operand));
    if (!attached.has(target)) return fail(`umount: ${operand}: not mounted or protected`, 32);
    if (busy(target).length && !args.includes('-l')) return fail(`umount: ${target}: target is busy.`, 32);
    const { covered } = attached.get(target);
    setLock(node(target), false);
    const entry = select(mounts[target].source);
    if (entry) delete entry.part.mount;
    seed(target, covered);
    attached.delete(target);
    delete mounts[target];
    return ok();
  }

  function findmnt(args) {
    if (args.includes('--verify')) {
      const { errors } = fstab();
      return errors.length ? fail(errors.join('\n'), 1) : ok('Success, no errors or warnings detected');
    }
    const outputAt = args.indexOf('-o'), targetAt = args.indexOf('-T');
    const target = targetAt >= 0 ? owningMount(path(args[targetAt + 1])) :
      args.find((arg, index) => !arg.startsWith('-') && index !== outputAt + 1 || index === 0 && !arg.startsWith('-'));
    const names = target ? mountTargets().filter((name) => name === target || mounts[name].source === target) : mountTargets();
    const columns = outputAt >= 0 ? (args[outputAt + 1] ?? '').split(',') : ['TARGET', 'SOURCE', 'FSTYPE', 'OPTIONS'];
    return names.length ? ok(table(columns, names.map((name) => {
      const data = { TARGET: name, SOURCE: mounts[name].source, FSTYPE: mounts[name].type, OPTIONS: mounts[name].options };
      return columns.map((column) => data[column]);
    }))) : fail('');
  }

  function fsck(tool, args) {
    if (S.user !== 'root') return permission(tool, 8);
    const source = args.find((arg) => !arg.startsWith('-'));
    const entry = select(source);
    if (!entry?.part.fs) return fail(`${tool}: no supported filesystem on ${source ?? 'device'}`, 8);
    const { part } = entry, fs = part.fs;
    if (part.mount) return fail(`${tool}: ${source} is mounted. Cannot continue, aborting.`, 8);
    if (tool === 'xfs_repair') {
      if (fs.type !== 'xfs' || !args.includes('-n')) return fail('xfs_repair: this lab supports read-only XFS checks', 8);
      return ok('Phase 1 - find and verify superblock...\nPhase 2 - scan filesystem metadata...\nNo modify flag set, skipping filesystem flush and exiting.');
    }
    if (!isExt(fs.type)) return fail(`${tool}: this filesystem requires a type-specific checker`, 8);
    const check = fs.dirty || args.includes('-f');
    const label = fs.label || source;
    const name = sourceOf(entry);
    const volume = volumes.get(name) ?? freshVolume(fs.type);
    volumes.set(name, volume);
    const counts = measure(volume, '/volume');
    const summary = `${label}: ${counts.inodes}/${fs.inodeTotal ?? Math.floor(capacity(part) / 16384)} files (0.0% non-contiguous), ${Math.ceil((counts.used + 16 * MiB) / 4096)}/${Math.floor(capacity(part) / 4096)} blocks`;
    if (!check) return ok(summary.replace(': ', ': clean, '));
    if (fs.dirty && !args.includes('-y')) return { out: summary, err: 'Filesystem still has errors. No repairs were applied.', code: 4 };
    const repaired = Boolean(fs.dirty);
    if (repaired) {
      fs.dirty = false;
      if (volume?.children['lost+found']) volume.children['lost+found'].children['#12'] =
        file('Recovered journal data\n', 'rw-------', 'root');
    }
    const passes = ['Checking inodes, blocks, and sizes', 'Checking directory structure', 'Checking directory connectivity',
      'Checking reference counts', 'Checking group summary information'];
    return { out: [...passes.map((label, index) => `Pass ${index + 1}: ${label}`), summary].join('\n'),
      code: repaired ? profile.rebootAfterRepair ? 2 : 1 : 0 };
  }

  function grow(tool, target) {
    if (S.user !== 'root') return permission(tool);
    const xfs = tool === 'xfs_growfs';
    const mount = xfs && target?.startsWith('/') ? mounts[target] : null;
    const part = select(xfs ? mount?.source : target)?.part;
    if (!part?.fs || (xfs ? part.fs.type !== 'xfs' || !mount : !isExt(part.fs.type))) {
      return fail(tool + ': ' + (xfs ? 'specify a mounted XFS filesystem' : 'specify an ext filesystem block device'));
    }
    const fs = part.fs, available = capacity(part);
    const original = fs.sizeBytes ?? available;
    if (original > available) return fail(tool + ': the underlying device is smaller than the filesystem');
    fs.sizeBytes = available;
    if (!xfs) fs.inodeTotal = Math.floor(available / 16384);
    return ok(xfs ? `data blocks changed from ${Math.floor(original / fs.blockSize)} to ${Math.floor(available / fs.blockSize)}` :
      `The filesystem on ${target} is now ${Math.floor(available / fs.blockSize)} (${fs.blockSize / KiB}k) blocks long.`);
  }

  Object.assign(commands, {
    df, du, mount, umount, findmnt, sync: () => ok(),
    tune2fs: ([flag, target]) => {
      const partition = select(target)?.part;
      const fs = partition?.fs;
      if (S.user !== 'root') return permission('tune2fs');
      if (flag !== '-l' || !fs || !isExt(fs.type)) return fail('tune2fs: this lab lists an existing ext filesystem with -l');
      return ok([
        `Filesystem volume name:   ${fs.label || '<none>'}`, `Filesystem UUID:          ${fs.uuid}`,
        `Filesystem state:         ${fs.dirty ? 'not clean' : 'clean'}`,
        `Block count:              ${Math.floor((fs.sizeBytes ?? capacity(partition)) / 4096)}`,
        'Block size:               4096',
      ].join('\n'));
    },
    resize2fs: ([target, ...rest]) => rest.length ? fail('resize2fs: this lab grows to the full device size', 2) : grow('resize2fs', target),
    xfs_growfs: ([target, ...rest]) => rest.length ? fail('xfs_growfs: this lab grows to the full device size', 2) : grow('xfs_growfs', target),
    mkfs: (args) => makeFilesystem('ext4', args),
    'mkfs.ext4': (args) => makeFilesystem('ext4', args),
    'mkfs.xfs': (args) => makeFilesystem('xfs', args),
    'mkfs.vfat': (args) => makeFilesystem('vfat', args),
    fsck: (args) => fsck('fsck', args),
    e2fsck: (args) => fsck('e2fsck', args),
    xfs_repair: (args) => fsck('xfs_repair', args),
    lsof: (args) => {
      const target = args.at(-1);
      const open = args.includes('+L1') ? activeFiles().filter(({ deleted }) => deleted) : busy(path(target));
      return open.length ? ok(table(['COMMAND', 'PID', 'USER', 'FD', 'NAME'],
        open.map(({ name, pid, path, fd }) => [name, pid, S.processes[pid]?.user ?? '?', fd ?? '3r', path]))) : fail('');
    },
    fuser: (args) => {
      const target = args.at(-1), open = busy(path(target));
      return open.length ? ok(target + ': ' + open.map(({ pid, name }) => `${pid}(${name})`).join(' ')) : fail('');
    },
  });
}

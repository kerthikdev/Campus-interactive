const MiB = 2 ** 20;
const GiB = 2 ** 30;
const SECTOR_BYTES = 512;
const ALIGNMENT = MiB / SECTOR_BYTES;
const byUuid = '/dev/disk/by-uuid';
export const diskSize = (sectors) => {
  const bytes = sectors * SECTOR_BYTES;
  const useGiB = bytes >= GiB * .999;
  return Number((bytes / (useGiB ? GiB : MiB)).toFixed(1)) + (useGiB ? 'G' : 'M');
};
const endOf = (disk) => disk.table === 'dos' ? Math.min(disk.sectors - 1, 2 ** 32 - 1) : disk.sectors - 34;
const partitionName = (disk, number) => disk + (/\d$/.test(disk) ? 'p' : '') + number;
const diskPath = (name) => name?.startsWith('/') ? name : '/dev/' + name;
const rows = (disk) => Object.entries(disk.partitions).map(([number, part]) => [Number(number), part]);
const tableTypes = { gpt: 'gpt', msdos: 'dos' };
const plainTable = (head, body) => {
  const all = [head, ...body];
  const widths = head.map((_, index) => Math.max(...all.map((fields) => String(fields[index] ?? '').length)));
  return all.map((fields) => fields.map((value, index) => String(value ?? '').padEnd(widths[index])).join('  ').trimEnd()).join('\n');
};
const extraColumns = ['FSTYPE', 'FSVER', 'LABEL', 'UUID', 'FSAVAIL', 'FSUSE%', 'MOUNTPOINTS'];
const defaultColumns = ['NAME', 'MAJ:MIN', 'RM', 'SIZE', 'RO', 'TYPE', 'MOUNTPOINTS'];
const fileSystems = new Set(['ext2', 'ext3', 'ext4', 'xfs', 'btrfs', 'fat16', 'fat32', 'linux-swap', 'ntfs']);
const tokensToSectors = (value, total, defaultUnit = 'MB') => {
  const match = /^(\d+(?:\.\d+)?)(%|s|[MG]i?B|[MG])?$/i.exec(value ?? '');
  if (!match) return undefined;
  const amount = Number(match[1]);
  const unit = (match[2] ?? defaultUnit).toLowerCase();
  if (unit === '%') return Math.round(total * amount / 100);
  const bytes = { g: GiB, gib: GiB, gb: 10 ** 9, m: MiB, mib: MiB, mb: 10 ** 6 }[unit];
  return unit === 's' ? Math.round(amount) : Math.round(amount * bytes / SECTOR_BYTES);
};

export function installDiskCommands({ S, fixtures, commands, node, path, seed, dir, file, ok, fail }) {
  const legacyLsblk = commands.lsblk;
  S.blockDisks = Object.assign(Object.create(null), structuredClone(fixtures.blockDisks));
  if (!fixtures.blockDisks) return;
  const disks = S.blockDisks;
  let mountedUsage;
  S.partitionRefresh = Object.create(null);
  S.udevPending = [];
  const list = () => Object.entries(disks);
  const current = () => list().flatMap(([name, disk]) => [
    { name, disk, minor: disk.minor },
    ...rows(disk).map(([number, part]) => ({ name: partitionName(name, number), disk, number, part, minor: disk.minor + number })),
  ]);
  const requested = (arg) => arg?.includes('/') ? path(arg).replace(/^\/dev\//, '') : arg;
  const onlyDisk = (name) => Object.hasOwn(disks, name) ? disks[name] : undefined;
  const mounted = (disk) => disk.readOnly || rows(disk).some(([, part]) => part.mount);
  const readOnly = (tool, name) => fail(`${tool}: cannot change ${diskPath(name)} while it has mounted partitions or is read-only`);
  const tableId = (disk) => disk.table === 'dos' ? disk.id.slice(0, 8) : disk.id;
  const partId = (disk, number, part) => part.partuuid ?? (disk.table === 'dos' ?
    `${tableId(disk)}-${String(number).padStart(2, '0')}` : disk.id.slice(0, -4) + number.toString(16).padStart(4, '0'));

  function remove(absolute) {
    const cut = absolute.lastIndexOf('/');
    const parent = node(absolute.slice(0, cut));
    if (parent?.type === 'dir') delete parent.children[absolute.slice(cut + 1)];
  }
  function syncDeviceFiles() {
    if (!node(byUuid)) seed(byUuid, dir({}, 'rwxr-xr-x', 'root'));
    if (!node('/dev/disk/by-id')) seed('/dev/disk/by-id', dir({}, 'rwxr-xr-x', 'root'));
    const devices = current();
    const seen = new Set(devices.map(({ name }) => name));
    const uuids = new Set(devices.flatMap(({ part }) => part?.fs ? [part.fs.uuid] : []));
    for (const [name, entry] of Object.entries(node('/dev').children)) {
      if (entry.virtualBlock && !seen.has(name)) remove(diskPath(name));
    }
    for (const [uuid, entry] of Object.entries(node(byUuid).children)) {
      if (entry.virtualUuid && !uuids.has(uuid)) remove(byUuid + '/' + uuid);
    }
    for (const { name, disk, minor, part } of devices) {
      const metadata = { type: 'block', major: disk.major ?? 8, minor, group: 'disk', virtualBlock: true };
      if (!node(diskPath(name))) seed(diskPath(name), { ...file('', 'rw-rw----', 'root'), ...metadata });
      if (!part) seed('/dev/disk/by-id/virtio-learnhub-' + name, {
        ...file('../../' + name, 'rwxrwxrwx', 'root'), type: 'link', targetPath: diskPath(name),
      });
      if (part?.fs?.uuid) seed(byUuid + '/' + part.fs.uuid, {
        ...file('../../' + name, 'rwxrwxrwx', 'root'), type: 'link', targetPath: diskPath(name), virtualUuid: true,
      });
    }
  }
  syncDeviceFiles();

  function lsblk(args) {
    if (!args.length && fixtures.devices) return legacyLsblk(args);
    const flags = new Set(), names = [];
    let columns;
    for (let i = 0; i < args.length; i++) {
      const arg = args[i];
      if (arg === '-o' || arg === '--output' || arg.startsWith('--output=')) {
        const output = arg.includes('=') ? arg.slice(arg.indexOf('=') + 1) : args[++i];
        columns = (output ?? '').toUpperCase().split(',');
      } else if (/^-[bdfp]+$/.test(arg)) {
        for (const flag of arg.slice(1)) flags.add(flag);
      } else if (arg.startsWith('-')) return fail('lsblk: unrecognized option ' + arg);
      else names.push(requested(arg));
    }
    columns ??= flags.has('f') ? ['NAME', ...extraColumns] : defaultColumns;
    const unknownColumn = columns.find((column) => ![...defaultColumns, ...extraColumns, 'MOUNTPOINT', 'PARTUUID', 'PARTLABEL', 'PTTYPE'].includes(column));
    if (unknownColumn !== undefined) return fail('lsblk: unknown column: ' + unknownColumn);
    const devices = current();
    const missing = names.find((name) => !devices.some((device) => device.name === name));
    if (missing) return fail(`lsblk: ${diskPath(missing)}: not a block device`, 32);
    const selected = devices.filter(({ name, part, disk }) => names.length ?
      names.includes(name) || part && !flags.has('d') && names.some((arg) => onlyDisk(arg) === disk) :
      !part || !flags.has('d'));
    const output = selected.map(({ name, disk, minor, number, part }) => {
      const nested = part && !flags.has('d') && columns.includes('NAME') &&
        selected.some((device) => device.disk === disk && !device.part);
      const branch = nested ? number === rows(disk).at(-1)[0] ? '└─' : '├─' : '';
      const fs = part?.fs;
      const usage = mountedUsage && part?.mount ? mountedUsage(part.mount) : null;
      const values = {
        NAME: branch + (flags.has('p') ? diskPath(name) : name),
        'MAJ:MIN': `${disk.major ?? 8}:${minor}`, RM: disk.removable ? 1 : 0,
        SIZE: flags.has('b') ? (part ? part.end - part.start + 1 : disk.sectors) * 512 :
          diskSize(part ? part.end - part.start + 1 : disk.sectors), RO: disk.readOnly ? 1 : 0,
        TYPE: part ? 'part' : 'disk', MOUNTPOINTS: part?.mount, MOUNTPOINT: part?.mount,
        FSTYPE: fs?.type, FSVER: fs?.version, LABEL: fs?.label, UUID: fs?.uuid,
        FSAVAIL: usage?.available ?? fs?.available, 'FSUSE%': usage?.use ?? fs?.use, PARTUUID: part && partId(disk, number, part),
        PARTLABEL: part?.label, PTTYPE: disk.table,
      };
      return columns.map((column) => values[column]);
    });
    return ok(plainTable(columns, output));
  }

  function partitionError(disk, start, end, ignore) {
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < ALIGNMENT || end > endOf(disk) || start > end) {
      return 'The requested partition is outside the usable range.';
    }
    if (rows(disk).some(([number, part]) => number !== ignore && start <= part.end && end >= part.start)) {
      return 'The requested partition overlaps an existing partition.';
    }
    return null;
  }
  const nextSlot = (disk) => Array.from({ length: disk.table === 'dos' ? 4 : 128 }, (_, index) => index + 1)
    .find((number) => !disk.partitions[number]);
  const createPartition = (disk, number, start, end, label = '') => {
    disk.partitions[number] = { start, end, type: disk.table === 'dos' ? 'Linux' : 'Linux filesystem', label };
  };
  function fdiskTable(name, disk) {
    const out = [
      `Disk ${diskPath(name)}: ${Number((disk.sectors * SECTOR_BYTES / GiB).toFixed(1))} GiB, ${disk.sectors * SECTOR_BYTES} bytes, ${disk.sectors} sectors`,
      'Units: sectors of 1 * 512 = 512 bytes',
      'Sector size (logical/physical): 512 bytes / 512 bytes',
      'I/O size (minimum/optimal): 512 bytes / 512 bytes',
    ];
    if (disk.table) out.push('Disklabel type: ' + disk.table, 'Disk identifier: ' + tableId(disk).toUpperCase());
    const parts = rows(disk);
    if (parts.length) out.push('', plainTable(['Device', 'Start', 'End', 'Sectors', 'Size', 'Type'],
      parts.map(([number, part]) => [
        diskPath(partitionName(name, number)), part.start, part.end, part.end - part.start + 1,
        diskSize(part.end - part.start + 1), part.type,
      ])));
    return out.join('\n');
  }

  function fdisk(args, input) {
    const unsupported = args.find((arg) => arg.startsWith('-') && !['-l', '--list'].includes(arg));
    if (unsupported) return fail('fdisk: unrecognized option ' + unsupported, 1);
    const show = args.includes('-l') || args.includes('--list');
    const names = args.filter((arg) => !arg.startsWith('-')).map(requested);
    const target = names[0];
    if (S.user !== 'root') return fail(`fdisk: cannot open ${diskPath(target ?? 'sda')}: Permission denied`);
    if (show) {
      const query = names.length ? names : Object.keys(disks);
      const missing = query.find((name) => !onlyDisk(name));
      return missing ? fail(`fdisk: cannot open ${diskPath(missing)}: No such device`) :
        ok(query.map((name) => fdiskTable(name, disks[name])).join('\n\n'));
    }
    const disk = onlyDisk(target);
    if (!disk) return fail(`fdisk: cannot open ${diskPath(target ?? '')}: No such device`);
    if (!input) return fail('fdisk: pipe menu responses from printf in the virtual shell', 2);
    const draft = structuredClone(disk), keys = input.split('\n');
    const out = ['Changes will remain in memory only until you decide to write them.'];
    let index = 0;
    const next = () => keys[index++]?.trim();
    const err = (message) => ({ out: out.join('\n'), err: message, code: 1 });
    while (index < keys.length) {
      const key = next();
      if (!key) continue;
      if (key === 'm') {
        out.push('Command action', '  g  create a new empty GPT partition table', '  o  create a new empty DOS partition table',
          '  n  add a partition', '  p  print the partition table', '  t  change a partition type', '  d  delete a partition',
          '  w  write table to disk and exit', '  q  quit without saving changes');
      } else if (key === 'p') out.push(fdiskTable(target, draft));
      else if (key === 'q') return ok(out.join('\n'));
      else if (key === 'w') {
        if (mounted(disk)) return readOnly('fdisk', target);
        disks[target] = draft;
        syncDeviceFiles();
        return ok([...out, 'The partition table has been altered.', 'Calling ioctl() to re-read partition table.', 'Syncing disks.'].join('\n'));
      } else if (key === 'g' || key === 'o') {
        draft.table = key === 'g' ? 'gpt' : 'dos';
        draft.partitions = {};
        out.push(`Created a new ${key === 'g' ? 'GPT' : 'DOS'} disklabel.`);
      } else if (key === 'n') {
        if (!draft.table) return err('fdisk: create a disklabel first with g or o');
        if (draft.table === 'dos') {
          const kind = next();
          if (!['p', ''].includes(kind)) return err('fdisk: this lab supports DOS primary partitions');
        }
        const numberInput = next(), startInput = next(), endInput = next();
        if (endInput === undefined) return err('fdisk: partition input ended before the last sector');
        const slot = nextSlot(draft), number = numberInput === '' ? slot : Number(numberInput);
        if (!Number.isInteger(number) || number < 1 || number > (draft.table === 'dos' ? 4 : 128) || draft.partitions[number]) {
          return err('fdisk: invalid or occupied partition number');
        }
        const after = Math.max(ALIGNMENT, ...rows(draft).map(([, part]) => Math.ceil((part.end + 1) / ALIGNMENT) * ALIGNMENT));
        const start = startInput ? tokensToSectors(startInput, draft.sectors, 's') : after;
        const end = endInput.startsWith('+') ? start + tokensToSectors(endInput.slice(1), draft.sectors, 's') - 1 :
          endInput ? tokensToSectors(endInput, draft.sectors, 's') : endOf(draft);
        const problem = partitionError(draft, start, end);
        if (problem) return err(problem);
        createPartition(draft, number, start, end);
        out.push(`Created a new partition ${number} of type '${draft.partitions[number].type}' and of size ${diskSize(end - start + 1)}.`);
      } else if (key === 'd' || key === 't') {
        const parts = rows(draft);
        const number = parts.length === 1 ? parts[0][0] : Number(next());
        if (!draft.partitions[number]) return err('fdisk: no such partition');
        if (key === 'd') {
          delete draft.partitions[number];
          out.push(`Partition ${number} has been deleted.`);
        } else {
          const type = next()?.toLowerCase();
          const supported = draft.table === 'gpt' ?
            { '1': 'EFI System', uefi: 'EFI System', '19': 'Linux swap', swap: 'Linux swap', '20': 'Linux filesystem', linux: 'Linux filesystem' } :
            { '82': 'Linux swap', '83': 'Linux' };
          if (!Object.hasOwn(supported, type)) return err('fdisk: unsupported partition type in this lab');
          draft.partitions[number].type = supported[type];
          out.push(`Changed partition ${number} type to '${supported[type]}'.`);
        }
      } else return err('fdisk: unknown menu command ' + key);
    }
    return err('fdisk: input ended without w or q. No changes were written.');
  }

  function partedTable(name, disk, unit) {
    const display = (sectors) => unit === 'GiB' ? (sectors * SECTOR_BYTES / GiB).toFixed(1) + 'GiB' :
      unit === 'MiB' ? (sectors * SECTOR_BYTES / MiB).toFixed(1) + 'MiB' :
      unit === 's' ? sectors + 's' : Number((sectors * SECTOR_BYTES / 10 ** 9).toFixed(2)) + 'GB';
    return [
      'Model: ATA Virtual Disk (scsi)',
      `Disk ${diskPath(name)}: ${display(disk.sectors)}`,
      'Sector size (logical/physical): 512B/512B',
      'Partition Table: ' + (disk.table === 'dos' ? 'msdos' : disk.table),
      'Disk Flags:', '',
      plainTable(['Number', 'Start', 'End', 'Size', 'File system', 'Name', 'Flags'],
        rows(disk).map(([number, part]) => [number, display(part.start), display(part.end),
          display(part.end - part.start + 1), part.fs?.type, part.label, part.type === 'EFI System' ? 'boot, esp' : ''])),
    ].join('\n');
  }

  function parted(args) {
    const tokens = args.filter((arg) => !['-s', '--script'].includes(arg));
    const name = requested(tokens.shift());
    const disk = onlyDisk(name);
    if (S.user !== 'root') return fail(`Error: Error opening ${diskPath(name ?? '')}: Permission denied`);
    if (!disk) return fail(`Error: Could not stat device ${diskPath(name ?? '')} - No such device`);
    if (!tokens.length) return fail('parted: specify a command such as print', 2);
    let unit = 'GB';
    const out = [];
    const err = (message) => ({ out: out.join('\n'), err: 'Error: ' + message, code: 1 });
    while (tokens.length) {
      const action = tokens.shift();
      if (action === 'unit') {
        unit = tokens.shift();
        if (!['GiB', 'MiB', 'GB', 's'].includes(unit)) return err('Unsupported display unit.');
        continue;
      }
      if (action === 'mklabel') {
        if (mounted(disk)) return readOnly('parted', name);
        const label = tokens.shift();
        if (!Object.hasOwn(tableTypes, label)) return err('Expected gpt or msdos.');
        disk.table = tableTypes[label];
        disk.partitions = {};
        syncDeviceFiles();
        continue;
      }
      if (!disk.table) return err(`${diskPath(name)}: unrecognised disk label`);
      if (action === 'print') {
        out.push(partedTable(name, disk, unit));
        continue;
      }
      if (action === 'align-check') {
        const kind = tokens.shift(), number = Number(tokens.shift()), part = disk.partitions[number];
        if (!['optimal', 'minimal'].includes(kind) || !part) return err('Expected an alignment type and partition number.');
        const aligned = kind === 'minimal' || part.start % ALIGNMENT === 0;
        out.push(`${number} ${aligned ? 'aligned' : 'not aligned'}`);
        if (!aligned && args.some((arg) => arg === '-s' || arg === '--script')) return { out: out.join('\n'), code: 1 };
        continue;
      }
      if (mounted(disk)) return readOnly('parted', name);
      if (action === 'mkpart') {
        const label = tokens.shift();
        if (!label || disk.table === 'dos' && label !== 'primary') return err('Expected a partition name or DOS primary type.');
        if (fileSystems.has(tokens[0])) tokens.shift(); // Type hint only.
        const first = tokens.shift(), last = tokens.shift();
        const start = tokensToSectors(first, disk.sectors, unit);
        const end = partitionEnd(last, disk, unit);
        const number = nextSlot(disk), problem = partitionError(disk, start, end);
        if (!number) return err('No partition slots remain.');
        if (problem) return err(problem);
        createPartition(disk, number, start, end, disk.table === 'gpt' ? label : '');
      } else if (['rm', 'resizepart'].includes(action)) {
        const number = Number(tokens.shift()), part = disk.partitions[number];
        if (!part) return err(`Partition ${number} does not exist.`);
        if (action === 'rm') delete disk.partitions[number];
        else {
          const end = partitionEnd(tokens.shift(), disk, unit);
          const problem = partitionError(disk, part.start, end, number);
          if (problem) return err(problem);
          if (end < part.end && part.fs) return err('Shrinking a formatted partition is outside this lab.');
          part.end = end;
        }
      } else return err(`Unsupported parted command: ${action}`);
      syncDeviceFiles();
    }
    return ok(out.join('\n'));
  }
  function partitionEnd(value, disk, unit) {
    const boundary = tokensToSectors(value, disk.sectors, unit);
    if (boundary === disk.sectors && value?.endsWith('%')) return endOf(disk);
    return /s$/i.test(value ?? '') || unit === 's' && /^\d+$/.test(value ?? '') ? boundary : boundary - 1;
  }

  function blkid(args) {
    let format = 'full', field;
    const names = [];
    for (let i = 0; i < args.length; i++) {
      const arg = args[i];
      if (arg === '-s') field = args[++i];
      else if (arg === '-o') format = args[++i];
      else if (arg.startsWith('-')) return fail('blkid: unknown option ' + arg, 4);
      else names.push(requested(arg));
    }
    if (!['full', 'value', 'list'].includes(format)) return fail('blkid: unknown output format ' + format, 4);
    if (S.user !== 'root') return { out: '', code: 2 };
    const active = current().filter(({ name }) => !names.length || names.includes(name));
    if (!active.length) return { out: '', code: 2 };
    const metadata = ({ disk, number, part }) => {
      if (!part) return disk.table ? { PTUUID: tableId(disk), PTTYPE: disk.table } : {};
      const fs = part.fs;
      return {
        ...(fs ? { LABEL: fs.label, UUID: fs.uuid, BLOCK_SIZE: fs.blockSize, TYPE: fs.type } : {}),
        PARTLABEL: part.label, PARTUUID: partId(disk, number, part),
      };
    };
    if (format === 'list') return ok(plainTable(['device', 'fs_type', 'label', 'mount point', 'UUID'],
      active.filter(({ part }) => part).map(({ name, part }) =>
        [diskPath(name), part.fs?.type, part.fs?.label, part.mount ?? '(not mounted)', part.fs?.uuid])));
    const out = active.flatMap((entry) => {
      const values = Object.entries(metadata(entry)).filter(([key, value]) => value && (!field || key === field));
      if (!values.length) return [];
      return format === 'value' ? values.map(([, value]) => value) :
        [diskPath(entry.name) + ': ' + values.map(([key, value]) => `${key}="${value}"`).join(' ')];
    });
    return { out: out.join('\n'), code: out.length ? 0 : 2 };
  }

  const originalLs = commands.ls;
  Object.assign(commands, {
    ls: (args) => originalLs(args.flatMap((arg) => {
      if (arg !== '/dev/sd*') return [arg];
      const matches = current().map(({ name }) => name).filter((name) => /^sd[a-z]+\d*$/.test(name)).sort().map(diskPath);
      return matches.length ? matches : [arg];
    })),
    lsblk, fdisk, parted, blkid,
    dmesg: (args) => {
      if (S.user !== 'root') return fail('dmesg: read kernel buffer failed: Operation not permitted');
      if (args.length) return fail('dmesg: unsupported option', 2);
      return ok(list().map(([name, disk], i) => `[    ${i + 1}.020000] sd ${i}:0:0:0: [${name}] ${disk.sectors} 512-byte logical blocks`).join('\n'));
    },
    smartctl: ([flag, target]) => {
      if (S.user !== 'root') return fail('smartctl: permission denied');
      if (flag !== '-i' || !onlyDisk(requested(target))) return fail('smartctl: this lab supports the device information query -i', 2);
      return ok('=== START OF INFORMATION SECTION ===\nDevice Model:     LearnHub Virtual Disk\nSMART support is: Unavailable - virtual device');
    },
    partprobe: ([arg]) => {
      if (S.user !== 'root') return fail(`Error: Error opening ${arg ?? 'device'}: Permission denied`);
      if (arg && !onlyDisk(requested(arg))) return fail(`Error: Could not stat device ${arg} - No such device`);
      syncDeviceFiles();
      for (const name of arg ? [requested(arg)] : Object.keys(disks)) {
        S.partitionRefresh[name] = (S.partitionRefresh[name] ?? 0) + 1;
        if (!S.udevPending.includes(name)) S.udevPending.push(name);
      }
      return ok();
    },
    udevadm: ([action, ...args]) => {
      if (action === 'settle' && !args.length) { S.udevPending = []; return ok(); }
      const name = requested(args.find(arg => arg.startsWith('--name='))?.slice(7));
      const entry = current().find(device => device.name === name);
      if (action !== 'info' || !args.includes('--query=property') || !entry) return fail('Unknown device or unsupported udevadm query');
      return ok('DEVNAME=' + diskPath(name) + '\nDEVTYPE=' + (entry.part ? 'partition' : 'disk') +
        (entry.part?.fs ? '\nID_FS_TYPE=' + entry.part.fs.type + '\nID_FS_UUID=' + entry.part.fs.uuid : ''));
    },
  });
  return { syncDeviceFiles, current, setUsageProvider(provider) { mountedUsage = provider; } };
}

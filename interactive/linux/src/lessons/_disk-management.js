import foundations, {
  basicsAt, basicsBand, SYSTEM, DEVICES, commandFile, commandDir, commandBeat, commandsScene,
  transcriptBeats, lessonRoundTrip, withGuides,
} from './ch01-foundations.js';
import { LEGEND, bad, good, rt, term } from './_kit.js';
import { createShell } from '../shell/engine.js';
import { diskSize } from '../shell/disks.js';
import { FDISK_MENU, FDISK_DRAFT, FDISK_WRITE, PARTED_FIRST, PARTED_SECOND, PARTED_RECAP, GET_UUID } from './_disk-guides.js';

const sectorsPerGiB = 2 ** 30 / 512;
const first = 2048;
export const ROOT_UUID = '3f2c3510-53de-45f3-8c2f-316587d7d221';
export const DISK_FIXTURES = { blockDisks: {
  sda: {
    sectors: 50 * sectorsPerGiB, minor: 0, table: 'gpt', id: '6ff4f895-5a0e-452e-8b4a-95807a6e0000',
    partitions: {
      1: { start: first, end: first + sectorsPerGiB - 1, type: 'EFI System', mount: '/boot',
        fs: { type: 'vfat', version: 'FAT32', label: 'BOOT', uuid: 'C1A2-B3C4', blockSize: 512, available: '864M', use: '14%' } },
      2: { start: first + sectorsPerGiB, end: 50 * sectorsPerGiB - 34, type: 'Linux filesystem', mount: '/',
        fs: { type: 'ext4', version: '1.0', label: 'rootfs', uuid: ROOT_UUID, blockSize: 4096, available: '33.8G', use: '24%' } },
    },
  },
  sdb: { sectors: 20 * sectorsPerGiB, minor: 16, id: '76710759-e2c1-43e9-832f-c0a2211b0000', partitions: {} },
} };
export const RAW_DISK_FIXTURES = structuredClone(DISK_FIXTURES);
Object.assign(RAW_DISK_FIXTURES.blockDisks.sdb, {
  table: 'gpt',
  partitions: { 1: { start: first, end: 20 * sectorsPerGiB - 34, type: 'Linux filesystem', label: 'data' } },
});

const disk = (label, sub, lane) => ({ kind: 'disk', ...basicsAt(DEVICES, lane), label, sub, s: 1.82, h: 1.05 });
const part = (label, sub, lane) => ({ ...commandFile(label, DEVICES + 1.75, lane), sub });
const nodes = {
  you: foundations.basics.nodes.you,
  shell: foundations.basics.nodes.shell,
  dev: { ...commandDir('/dev', SYSTEM, .1), sub: 'device nodes' },
  sda: disk('sda', '50 GiB', -1.3),
  sdb: disk('sdb', '20 GiB', 2.1),
  sda1: part('sda1', '1 GiB', -3.05),
  sda2: part('sda2', '49 GiB', -.1),
  sdb1: part('sdb1', 'partition', 3.05),
  sdb2: part('sdb2', 'partition', 6.23),
  table: part('Table', 'partition map', 1.6),
  filesystem: { ...commandFile('ext4', DEVICES + 3.5, -.1), sub: 'filesystem', kind: 'db' },
  uuid: { ...commandFile('UUID', DEVICES + 3.5, -.1), sub: 'filesystem ID' },
};
const BLOCKS_BAND = { ...basicsBand('disk-devices', 'BLOCK DEVICES', 'hw', [4.95, 10.65], [-4.35, 5.75]), labelEnd: true };
const link = (from, to) => ({ from, to, heads: 'both' });
const note = (text, tone = 'green') => ({ text, tone });

function scene(disks = [], children = [], { focus = children.at(-1)?.[1] ?? disks.at(-1) ?? 'dev',
  tags = {}, states = {}, error = false } = {}) {
  const parents = new Map(children.map(([parent, child]) => [child, parent]));
  const trail = [];
  for (let id = focus; id && id !== 'dev'; id = parents.get(id)) trail.unshift(id);
  const route = ['you', 'shell', 'dev', ...trail];
  const length = route.length - 1;
  const flows = error ? [rt(route, { kinds: [...Array(length).fill('request'), ...Array(length).fill('fail')] })] :
    lessonRoundTrip(route);
  const view = commandsScene(['dev', ...disks, ...children.map(([, child]) => child)],
    [link('shell', 'dev'), ...disks.map((id) => link('dev', id)), ...children.map(([from, to]) => link(from, to))],
    flows, { tags, states });
  const band = view.show.includes('sdb2') ? { ...BLOCKS_BAND, span: [-4.35, 7.55] } : BLOCKS_BAND;
  return { ...view, zones: disks.length ? [...view.zones, band] : view.zones };
}
const inventory = (empty = true) => scene(['sda', 'sdb'], [['sda', 'sda1'], ['sda', 'sda2']], {
  focus: 'sdb', tags: empty ? { sdb: note('No partitions', 'amber') } : {},
});
const spare = (text, { error = false } = {}) => scene(['sdb'], [], {
  tags: { sdb: note(text, error ? 'bad' : 'green') }, error,
});
const table = (disk, text) => scene([disk], [[disk, 'table']], { tags: { table: note(text) } });
const spareLayout = (text, { two = false, draft = false } = {}) => scene(['sdb'],
  [['sdb', 'sdb1'], ...(two ? [['sdb', 'sdb2']] : [])], {
    tags: { sdb1: note(text, draft ? 'amber' : 'green') }, states: draft ? { sdb1: 'dim' } : {},
  });
const rootMetadata = (focus, text) => scene(['sda'], [['sda', 'sda2'], ['sda2', focus]], { tags: { [focus]: note(text) } });
const frame = (label, text, view, commands, device, select) => ({ label, text, view, commands: [commands].flat(), device, select });
const story = (short, title, tag, body, fixtures, ...frames) => ({ short, title, tag, body, fixtures, frames });
const matching = (pattern) => (lines) => lines.filter((line) => pattern.test(line));

const stories = [
  story('Overview', 'Disks, partitions and filesystems', 'problem', [
    'Linux exposes disks as block device files under <code>/dev</code>. SATA, SCSI and many USB disks have names such as <code>sda</code>. A virtio disk in a VM might be <code>vda</code>. NVMe names look like <code>nvme0n1</code>, with a <code>p</code> before the partition number.',
    'A partition table describes slices such as <code>sda1</code> and <code>sda2</code>. Legacy <b>MBR</b> typically has four primary slots and a 2 TiB limit with 512-byte sectors. <b>GPT</b> commonly starts with 128 entries and is standard on modern UEFI systems. Identify the device, partition it, create a filesystem if needed, then mount it.',
  ], DISK_FIXTURES,
  frame('Device files', 'The leading <code>b</code> marks a block device. The files live in <code>/dev</code>.', scene(), 'ls -l /dev/sd*', 'sda'),
  frame('Disks and slices', 'The tree connects <code>sda1</code> and <code>sda2</code> to their parent disk.', inventory(false), 'lsblk -p', 'sda'),
  frame('Partition table', 'This disk uses GPT. The table records each partition’s start and end.', table('sda', 'GPT'), 'sudo fdisk -l /dev/sda', 'sda',
    matching(/^Disk \/dev|^Disklabel|^Device +Start|^\/dev\/sda[12] /)),
  frame('Filesystem', 'The second partition has an ext4 filesystem mounted at <code>/</code>.', rootMetadata('filesystem', 'Mounted at /'),
    'lsblk -f /dev/sda', 'sda2'),
  frame('Spare disk', 'The 20G <code>sdb</code> has no partitions. Verify the device before writing to it.', spare('20G spare'), 'lsblk /dev/sdb', 'sdb')),

  story('lsblk', 'Read the block-device tree', 'technique', [
    '<code>lsblk</code> reads block-device information without root. <b>MAJ:MIN</b> is the device number, <b>RM</b> marks removable devices, and <b>RO</b> marks read-only devices. <b>TYPE</b> distinguishes a disk from a partition. <b>MOUNTPOINTS</b> shows where the filesystem is attached.',
    'Use <code>-f</code> for filesystem type, version, label, UUID, free space and usage. Use <code>-o</code> to select columns, <code>-d</code> for top-level devices only, <code>-p</code> for full paths, or pass a device path to focus on one disk.',
  ], DISK_FIXTURES,
  frame('Default tree', 'The 50G system disk has two children. The spare 20G disk has none.', inventory(), 'lsblk', 'sdb'),
  frame('Choose columns', 'Show only name, size, type and mountpoint to compare the disks.', inventory(), 'lsblk -o NAME,SIZE,TYPE,MOUNTPOINT', 'sdb'),
  frame('Only disks', '<code>-d</code> hides the child partitions. The two physical disks remain.', scene(['sda', 'sdb']), 'lsblk -d', 'sdb'),
  frame('Focus on sdb', 'The device filter returns just the spare disk at its full path.', spare('No partitions'), 'lsblk -p /dev/sdb', 'sdb'),
  frame('Filesystem columns', '<code>-f</code> shows filesystem metadata. The spare disk’s filesystem fields are blank.', inventory(),
    'lsblk -f', 'sdb')),

  story('fdisk', 'Preview and commit with fdisk', 'tradeoff', [
    '<code>sudo fdisk -l /dev/sdb</code> lists sector size and the current partition table. In the fdisk menu, <code>m</code> shows help, <code>g</code> creates a GPT draft, and <code>o</code> creates an MBR draft. Use <code>n</code> to add a partition, <code>p</code> to preview, <code>t</code> to change type, or <code>d</code> to delete an entry.',
    'Use <code>w</code> to write and exit, or <code>q</code> to discard the draft. A blank reply accepts the suggested first sector, and <code>+10G</code> sets the size. The browser supplies these responses through a pipe. If a real kernel has not reread the table, use <code>partprobe</code> and run <code>lsblk</code> again.',
  ], DISK_FIXTURES,
  frame('Read geometry', 'Check the 20 GiB size and sector geometry before editing.', spare('512-byte sectors'), 'sudo fdisk -l /dev/sdb', 'sdb'),
  frame('Read the menu', '<code>m</code> shows menu keys. <code>q</code> leaves without writing.', table('sdb', 'Menu controls'), FDISK_MENU, 'sdb',
    matching(/^  (?:g|n|p|w|q) /)),
  frame('Preview a draft', 'Create and print a 10 GiB draft partition, then discard it with <code>q</code>.', spareLayout('Draft, then discarded', { draft: true }),
    FDISK_DRAFT, 'sdb', matching(/^Created |^Disklabel type:|^Device +Start|^\/dev\/sdb1 /)),
  frame('Confirm no write', 'The kernel still sees only the disk after the discarded draft.', spare('Still empty'), 'lsblk /dev/sdb', 'sdb'),
  frame('Write the table', 'Repeat the draft and use <code>w</code>. Now the table is committed.', spareLayout('Written · 10G'), FDISK_WRITE, 'sdb1'),
  frame('Verify sdb1', 'Read the committed table again. <code>lsblk</code> shows the new 10G partition.', spareLayout('Kernel sees sdb1'),
    ['sudo partprobe /dev/sdb', 'lsblk /dev/sdb'], 'sdb1')),

  story('parted', 'Partition a disk with parted', 'technique', [
    '<code>parted print</code> reads the existing table. <code>mklabel gpt</code> writes a replacement immediately. <code>mkpart</code> adds a partition using boundaries such as <code>1MiB</code> and <code>50%</code>. Its filesystem-type argument is a hint. Formatting is a separate operation.',
    'Use <code>-s</code> for script mode, <code>unit GiB print</code> to inspect boundaries, and <code>align-check optimal 1</code> to check the first start sector. <code>rm 2</code> removes entry 2. <code>resizepart</code> changes a partition boundary without resizing any filesystem.',
  ], DISK_FIXTURES,
  frame('Inspect the spare', 'The new virtual disk reports an unrecognized label because it has no partition table.', spare('No disk label', { error: true }),
    'sudo parted /dev/sdb print', 'sdb'),
  frame('Write GPT', 'The GPT label is written immediately. Print confirms the change.', table('sdb', 'GPT on disk'),
    ['sudo parted /dev/sdb mklabel gpt', 'sudo parted /dev/sdb print'], 'sdb', matching(/^Disk \/dev|^Partition Table:/)),
  frame('Add first partition', 'Create the first slice up to the midpoint. The ext4 hint leaves it unformatted.', spareLayout('First half'),
    [PARTED_FIRST, 'lsblk /dev/sdb'], 'sdb1'),
  frame('Add second partition', 'Script mode creates a second slice. Both entries appear in the GiB table.', spareLayout('Two slices', { two: true }),
    [PARTED_SECOND, 'sudo parted /dev/sdb unit GiB print'], 'sdb2', matching(/^Number +Start|^1\s|^2\s/)),
  frame('Check alignment', 'The first partition starts at an optimal boundary for this disk.', spareLayout('Start aligned', { two: true }),
    'sudo parted /dev/sdb align-check optimal 1', 'sdb1'),
  frame('Remove and extend', 'Remove entry 2, then extend entry 1 through the usable space.', spareLayout('Extended · 20G'),
    ['sudo parted -s /dev/sdb rm 2', 'sudo parted -s /dev/sdb resizepart 1 100%', 'lsblk /dev/sdb'], 'sdb1')),

  story('blkid', 'Identify filesystems and partitions', 'technique', [
    '<code>sudo blkid</code> probes block devices. A filesystem reports metadata such as <code>UUID</code>, <code>BLOCK_SIZE</code> and <code>TYPE</code>. A raw GPT partition can report <code>PARTUUID</code> while its filesystem fields are empty. <code>lsblk -f</code> is a useful unprivileged view.',
    'Disk paths such as <code>/dev/sda2</code> can change when hardware or discovery order changes. A filesystem UUID commonly identifies it in <code>/etc/fstab</code>. Look under <code>/dev/disk/by-uuid</code> for symlinks, or select a single field with <code>blkid -s UUID -o value</code>.',
  ], RAW_DISK_FIXTURES,
  frame('Read signatures', 'The root filesystem reports ext4. The spare partition reports a partition ID.', rootMetadata('filesystem', 'ext4 signature'),
    'sudo blkid', 'sda2', matching(/^\/dev\/(?:sda[12]|sdb1):/)),
  frame('Probe the raw slice', '<code>sdb1</code> has a PARTUUID. The missing TYPE shows no filesystem signature was found.', spareLayout('No filesystem'),
    'sudo blkid /dev/sdb1', 'sdb1'),
  frame('Extract the UUID', 'Ask for the root filesystem UUID and print only its value.', rootMetadata('uuid', 'UUID of /'), GET_UUID, 'sda2'),
  frame('Read the symlinks', 'The filesystem UUID links point to the corresponding device nodes.', rootMetadata('uuid', 'Symlink to sda2'),
    'ls -l /dev/disk/by-uuid', 'sda2'),
  frame('Read without sudo', 'Use <code>lsblk -f</code> to compare mounted filesystems and the raw partition.',
    scene(['sda', 'sdb'], [['sda', 'sda1'], ['sda', 'sda2'], ['sdb', 'sdb1']], { tags: { sdb1: note('No signature') } }),
    'lsblk -f', 'sdb1', matching(/^NAME|sda[12]|sdb1/)),
  frame('List the identifiers', 'The list format pairs known filesystem identifiers with their mountpoints.', rootMetadata('filesystem', 'Root mounted'),
    'sudo blkid -o list', 'sda2')),

  story('Recap', 'Prepare a newly attached disk', 'recap', [
    'A new virtual 20G disk was attached. Read the device tree and confirm the path, size and absence of existing partitions before writing. Keep the host’s 50G system disk out of the operation.',
    'Create the GPT and one new partition. Check that Linux now sees <code>sdb1</code>, then inspect it with <code>blkid</code>. The partition has a PARTUUID and is ready for a filesystem. Continue to File System Management for <code>mkfs</code> and mounting.',
  ], DISK_FIXTURES,
  frame('Identify the disk', 'The named 20G virtual disk has no child partitions.', spare('20G spare'), 'lsblk /dev/sdb', 'sdb'),
  frame('Verify before writing', 'Confirm the path and sector geometry on the disk you intend to partition.', spare('Target verified'),
    'sudo fdisk -l /dev/sdb', 'sdb'),
  frame('Create GPT and data', 'Write GPT and create the data entry across the usable space.', spareLayout('New GPT entry'), PARTED_RECAP, 'sdb1'),
  frame('Verify the new entry', 'The kernel now lists <code>sdb1</code> under <code>sdb</code>.', spareLayout('sdb1 visible'), 'lsblk /dev/sdb', 'sdb1'),
  frame('Check before formatting', 'Only partition metadata appears. The next section creates a filesystem.', spareLayout('Ready for mkfs'),
    'sudo blkid /dev/sdb1', 'sdb1')),
];

function runFrame(shell, { commands, device, select }) {
  const lines = commands.flatMap((command) => {
    const { out, err, code } = shell.run(command);
    const output = out?.split('\n').filter(Boolean) ?? [];
    const errors = err?.split('\n').map((line) => code ? '! ' + line : line) ?? [];
    return ['$ ' + command, ...(select ? select(output) : output), ...errors];
  });
  const disks = shell.state.blockDisks;
  const [, diskName, number] = /^(sd[a-z]+)(\d*)$/.exec(device);
  const selectedDisk = disks[diskName], selectedPart = selectedDisk.partitions[number];
  const code = shell.state.lastCode;
  return {
    cmd: commands.at(-1), lines: lines.slice(0, 6), device: '/dev/' + device,
    size: diskSize(selectedPart ? selectedPart.end - selectedPart.start + 1 : selectedDisk.sectors),
    exit: code ? bad(String(code)) : good('0'),
  };
}

const steps = withGuides('disks', stories.map(({ fixtures, frames, ...step }) => {
  const shell = createShell({ fixtures });
  const [first, ...rest] = frames.map((item, index) => {
    const { cmd, lines, ...metrics } = runFrame(shell, item);
    return { ...commandBeat(index + 1, item.label, item.text, item.view, cmd, lines, metrics), after: index * 3100 };
  });
  const { after, lines, beatLabel, ...opening } = first;
  return {
    ...step, ...opening, panels: [term(lines)], route: 'straight', fixedCamera: true,
    reveal: transcriptBeats(...rest), beatLabels: [beatLabel, ...rest.map((beat) => beat.beatLabel)],
  };
}));

export const disks = {
  diagram: 'landscape', gridFade: true,
  subtitle: 'Read block devices, create partitions on a virtual disk, and identify filesystem signatures.',
  level: 'Beginner', minutes: 14,
  metrics: [
    { id: 'cmd', label: 'Command', icon: 'terminal' }, { id: 'device', label: 'Device', icon: 'hdd' },
    { id: 'size', label: 'Size', icon: 'layers' }, { id: 'exit', label: 'Exit code', icon: 'check' },
  ],
  legend: LEGEND, nodes, steps,
  learn: [
    'Distinguish device files, partition tables, and filesystems',
    'Identify the spare disk using lsblk filters',
    'Discard or commit an fdisk draft',
    'Create, align and change partitions using parted',
    'Tell a filesystem UUID from a PARTUUID',
    'Verify a fresh partition before formatting',
  ].map((text, at) => ({ text, at })),
};

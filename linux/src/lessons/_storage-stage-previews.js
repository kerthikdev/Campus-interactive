import { basicsBand } from './ch01-foundations.js';
import { go } from './_kit.js';

function node(kind, label, sx, sy, description, extra = {}) {
  const col = sx / (68 * Math.cos(Math.PI / 6));
  const lane = sy / 34;
  return { kind, label, x: col + lane, y: lane - col, description, s: 1.6, h: 1, ...extra };
}

const you = node('client', 'you', 0, 25, 'Local terminal session.', { s: 1.75, h: .35 });
const shell = node('shell', 'Shell', 98, 25, 'Bash runs the command in the transcript.', { sub: 'bash' });
const commandZone = { ...basicsBand('preview-user', 'USER SPACE', 'user', [-.5, 1.58], [-1.05, 3.4]), labelEnd: true };
const edge = (from, to) => ({ from, to });
const command = (from, to, cargoText) => go([from, to], 'request', { cargo: 'command', hopMs: 550, cargoText });
const result = (from, to) => go([from, to], 'response', { cargo: 'text', hopMs: 650 });
const appear = at => ({ at, before: 'hidden' });

function withStage(step, sceneNodes, frames) {
  return {
    ...step, scene: undefined, sceneNodes, shapes: true, extendedShapes: true, fixedCamera: true,
    stageFrame: frames[0],
    reveal: step.reveal.map((beat, index) => ({ ...beat, stageFrame: frames[index + 1] })),
  };
}

export function previewRootTree(step) {
  const sceneNodes = {
    you, shell,
    root: node('dir', '/', 187, 25, 'Root of the Linux directory tree.'),
    bin: node('dir', '/bin', 275, -56, 'A symbolic link to /usr/bin on this host.', { sub: 'symlink' }),
    boot: node('dir', '/boot', 299, -1, 'Contains boot files.'),
    dev: node('dir', '/dev', 299, 49, 'Contains device paths.'),
    etc: node('dir', '/etc', 275, 100, 'Contains system configuration.'),
    usr: node('dir', '/usr', 277, 25, 'Installed programs are stored under /usr.'),
    usrBin: node('dir', '/usr/bin', 277, 47, 'The target of /bin on this host.'),
    ls: node('proc', 'ls', 353, 25, 'Bash resolved ls as /usr/bin/ls.'),
    partition: node('disk', '/dev/sda2', 292, 25, 'The ext4 partition mounted at /.', { sub: 'ext4' }),
  };
  const zone = basicsBand('preview-tree', 'ROOT TREE', 'hw', [1.67, 4.35], [-2.55, 3.7]);
  const branchIds = ['bin', 'boot', 'dev', 'etc'];
  const frame = (objects, links, flows, selected, nodeCues = {}) => ({
    show: ['you', 'shell', 'root', ...objects], selected, nodeCues,
    edges: [edge('you', 'shell'), edge('shell', 'root'), ...links],
    flows, zones: [commandZone, zone], tags: {}, badges: {}, states: {},
  });
  return withStage(step, sceneNodes, [
    frame([], [], [command('shell', 'root')], 'root'),
    frame(branchIds, branchIds.map(id => edge('root', id)), [], 'etc',
      Object.fromEntries(branchIds.map((id, i) => [id, appear(220 + i * 270)]))),
    frame(['bin', 'usrBin'], [edge('root', 'bin'), edge('bin', 'usrBin')], [command('bin', 'usrBin')], 'usrBin'),
    frame(['usr', 'ls'], [edge('root', 'usr'), edge('usr', 'ls')], [command('usr', 'ls')], 'ls'),
    frame(['partition'], [edge('partition', 'root')], [result('partition', 'root')], 'partition'),
  ]);
}

export function previewPhysicalVolume(step) {
  const sceneNodes = {
    you, shell,
    disk: node('disk', '/dev/sdb', 232, 25, 'The verified disposable disk before LVM initialization.', { sub: 'Lab disk' }),
    pv: node('disk', '/dev/sdb', 232, 25, 'The same disk after pvcreate writes LVM metadata.', { shape: 'physical', sub: 'Physical volume' }),
    extents: node('disk', 'Extents', 320, -8, 'Allocatable storage within this physical volume.', { shape: 'extents' }),
  };
  const zone = basicsBand('preview-storage', 'LAB STORAGE', 'hw', [1.67, 4.1], [-1.45, 2.55]);
  const frame = (objects, links, flows, selected, nodeCues = {}) => ({
    show: ['you', 'shell', ...objects], selected, nodeCues,
    edges: [edge('you', 'shell'), ...links],
    zones: [commandZone, zone], flows, states: {}, tags: {}, badges: {},
  });
  return withStage(step, sceneNodes, [
    frame(['disk'], [], [], 'disk'),
    frame(['disk'], [edge('shell', 'disk')], [result('disk', 'shell')], 'disk'),
    { ...frame(['disk', 'pv'], [edge('shell', 'disk'), edge('shell', 'pv')], [command('shell', 'pv')], 'pv', {
      disk: { at: 610, before: 'ok' }, pv: appear(610),
    }), states: { disk: 'hidden' } },
    frame(['pv', 'extents'], [edge('pv', 'extents')], [], 'extents', { extents: appear(250) }),
    frame(['pv', 'extents'], [edge('pv', 'shell'), edge('pv', 'extents')], [result('pv', 'shell')], 'pv'),
  ]);
}

const data = (from, to, delay = 0) => go([from, to], 'response', { cargo: 'data', hopMs: 760, delay });
const diskAt = (label, x, y, marked = false) => node('disk', label, x, y,
  marked ? 'An LVM physical volume. Its extents can be assigned to a group.' : 'A block device in the storage example.',
  marked ? { shape: 'physical', sub: 'Physical volume' } : {});
const poolAt = (x, y, sub) => node('disk', 'vgdata', x, y, 'A volume group pools physical extents.', { shape: 'pool', sub });
const volumeAt = (x, y, sub, wide = false) => node('disk', 'lvapp', x, y, 'The logical volume allocated from vgdata.',
  { shape: wide ? 'volumeWide' : 'volume', sub });
const fsAt = (x, y, sub, wide = false) => node('disk', 'ext4', x, y, 'The filesystem inside the logical volume.',
  { shape: wide ? 'filesystemWide' : 'filesystem', sub });
const mountAt = (x, y) => node('dir', '/mnt/lvm-lab', x, y, 'The directory where the lab filesystem is mounted.');
const gaugeAt = (label, x, y, fill, sub) => node('monitor', label, x, y,
  'A schematic capacity indicator. See the caption and command for what is being measured.',
  { shape: 'storageGauge', fill, sub });
const zone = basicsBand('lvm-workspace', 'LAB STORAGE', 'hw', [1.67, 4.6], [-2.3, 3.55]);

function storageFrame(objects, links, flows, selected, options = {}) {
  const { nodeCues = {}, states = {}, storageMotion = {}, storageZone = zone } = options;
  return {
    show: ['you', 'shell', ...objects], selected, nodeCues, states, storageMotion,
    edges: [edge('you', 'shell'), ...links.map(([from, to]) => edge(from, to))],
    zones: [commandZone, storageZone], flows, tags: {}, badges: {},
  };
}

const comparison = step => withStage(step, {
  you, shell,
  full: gaugeAt('Partition', 213, -26, 1, 'Full'),
  disk: diskAt('Other disk', 213, 85),
  firstPV: diskAt('First PV', 213, -26, true),
  secondPV: diskAt('Second PV', 213, 85, true),
  pool: poolAt(324, 25, 'Free extents'),
  available: gaugeAt('VG free', 216, 82, .55),
  filesystem: gaugeAt('Filesystem', 324, -38, .84),
}, [
  storageFrame(['full'], [], [], 'full', { storageMotion: { full: 'fill' }, states: { full: 'hot' } }),
  storageFrame(['full', 'disk'], [], [], 'disk', { nodeCues: { disk: appear(300) } }),
  storageFrame(['full', 'disk'], [['shell', 'full'], ['shell', 'disk']], [command('shell', 'full', 'lsblk'), command('shell', 'disk', 'lsblk')], 'disk'),
  storageFrame(['firstPV', 'secondPV', 'pool'], [['firstPV', 'pool'], ['secondPV', 'pool']],
    [data('firstPV', 'pool'), data('secondPV', 'pool', 180)], 'pool', { nodeCues: { pool: appear(240) } }),
  storageFrame(['pool', 'available', 'filesystem'], [['pool', 'available'], ['pool', 'filesystem']], [], 'available',
    { storageMotion: { available: 'fill', filesystem: 'fill' } }),
]);

const volumeGroup = step => withStage(step, {
  you, shell,
  first: diskAt('/dev/sdb', 208, -30, true),
  second: diskAt('/dev/sdc', 208, 79),
  marked: diskAt('/dev/sdc', 208, 79, true),
  pool: poolAt(326, 20, 'One PV'),
  larger: poolAt(326, 20, 'Two PVs'),
}, [
  storageFrame(['first', 'second'], [], [], 'first', { storageMotion: { first: 'mark' } }),
  storageFrame(['first', 'second', 'pool'], [['first', 'pool']], [data('first', 'pool')], 'pool', { nodeCues: { pool: appear(250) } }),
  storageFrame(['first', 'second', 'marked', 'pool'], [['shell', 'second'], ['shell', 'marked'], ['first', 'pool']],
    [command('shell', 'marked', 'pvcreate')], 'marked', { nodeCues: { second: { at: 640 }, marked: appear(640) }, states: { second: 'hidden' } }),
  storageFrame(['first', 'marked', 'pool', 'larger'], [['first', 'larger'], ['marked', 'larger']],
    [data('marked', 'larger')], 'larger', { nodeCues: { pool: { at: 750 }, larger: appear(750) }, states: { pool: 'hidden' }, storageMotion: { larger: 'grow' } }),
  storageFrame(['first', 'marked', 'larger'], [['first', 'larger'], ['marked', 'larger'], ['larger', 'shell']],
    [result('larger', 'shell')], 'larger'),
]);

const logicalVolume = step => withStage(step, {
  you, shell, pool: poolAt(214, -34, 'Free extents'), allocated: poolAt(214, -34, 'LV allocated'),
  lv: volumeAt(324, -18, '5 GiB'), fs: fsAt(324, 82), mount: mountAt(207, 83),
}, [
  storageFrame(['pool'], [['shell', 'pool']], [command('shell', 'pool', 'vgs')], 'pool', { storageMotion: { pool: 'mark' } }),
  storageFrame(['allocated', 'lv'], [['allocated', 'lv']], [data('allocated', 'lv')], 'lv', { nodeCues: { lv: appear(730) } }),
  storageFrame(['allocated', 'lv'], [['allocated', 'lv'], ['lv', 'shell']], [result('lv', 'shell')], 'lv'),
  storageFrame(['lv', 'fs'], [['lv', 'fs']], [command('lv', 'fs', 'mkfs')], 'fs', { nodeCues: { fs: appear(610) } }),
  storageFrame(['lv', 'fs', 'mount'], [['lv', 'fs'], ['fs', 'mount']], [data('fs', 'mount')], 'mount', { nodeCues: { mount: appear(480) } }),
]);

const growVolume = step => withStage(step, {
  you, shell, pool: poolAt(193, -43, 'Free extents'),
  before: volumeAt(312, -25, '5 GiB'), grown: volumeAt(312, -25, '7 GiB', true),
  fs: fsAt(312, 72), resized: fsAt(312, 72, undefined, true),
  mount: mountAt(179, 96), capacity: gaugeAt('Capacity', 194, -36, .83, 'Check with df'),
}, [
  storageFrame(['before', 'fs', 'mount'], [['before', 'fs'], ['fs', 'mount']], [result('mount', 'shell')], 'mount'),
  storageFrame(['pool', 'before', 'fs'], [['shell', 'pool'], ['before', 'fs']], [command('shell', 'pool', 'vgs')], 'pool', { storageMotion: { pool: 'mark' } }),
  storageFrame(['pool', 'before', 'grown', 'fs'], [['pool', 'grown'], ['grown', 'fs']], [data('pool', 'grown')], 'grown',
    { states: { before: 'hidden' }, nodeCues: { before: { at: 760 }, grown: appear(760) }, storageMotion: { grown: 'grow' } }),
  storageFrame(['grown', 'resized', 'mount'], [['grown', 'resized'], ['resized', 'mount']], [], 'resized', { storageMotion: { resized: 'grow' } }),
  storageFrame(['capacity', 'grown', 'resized'], [['grown', 'resized'], ['resized', 'capacity']],
    [result('capacity', 'shell')], 'capacity', { storageMotion: { capacity: 'fill' } }),
]);

const snapshotVolume = step => withStage(step, {
  you, shell,
  origin: volumeAt(185, -31, 'Origin'), snap: node('disk', 'Snapshot', 330, -31,
    'Classic snapshot lvapp_snap, with 2 GiB reserved for changed data.', { shape: 'snapshot', sub: '2 GiB reserved' }),
  original: node('file', 'Old block', 185, 75, 'The data before the write.', { shape: 'storageBlock', tone: 'dns' }),
  saved: node('file', 'Old block', 330, 75, 'LVM saves the original block in the snapshot store.', { shape: 'storageBlock', tone: 'dns' }),
  changed: node('file', 'New block', 185, 75, 'The overwritten origin now contains the new data.', { shape: 'storageBlock', tone: 'cache' }),
  usage: gaugeAt('Snapshot use', 330, 75, .35),
}, [
  storageFrame(['origin', 'original'], [['origin', 'original']], [], 'original', { storageMotion: { original: 'mark' } }),
  storageFrame(['origin', 'original', 'snap'], [['origin', 'original'], ['origin', 'snap']], [], 'snap', { nodeCues: { snap: appear(480) } }),
  storageFrame(['origin', 'snap', 'original', 'saved'], [['origin', 'original'], ['snap', 'saved'], ['original', 'saved']],
    [data('original', 'saved')], 'saved', { nodeCues: { saved: appear(760) } }),
  storageFrame(['origin', 'snap', 'original', 'changed', 'saved'], [['origin', 'changed'], ['snap', 'saved']], [], 'changed',
    { states: { original: 'hidden' }, nodeCues: { original: { at: 420 }, changed: appear(420) } }),
  storageFrame(['origin', 'snap', 'changed', 'usage'], [['origin', 'changed'], ['snap', 'usage']], [result('usage', 'shell')],
    'usage', { storageMotion: { usage: 'fill' } }),
]);

const recap = step => {
  const ids = ['disk', 'pv', 'pool', 'lv', 'fs'];
  return withStage(step, {
    you, shell,
    disk: diskAt('/dev/sdb', 198, -44),
    pv: diskAt('PV', 324, -28, true),
    pool: poolAt(324, 53),
    lv: volumeAt(324, 133),
    fs: fsAt(193, 147, 'Mounted ext4'),
  }, ids.map((id, i) => storageFrame(ids.slice(0, i + 1), ids.slice(0, i).map((from, j) => [from, ids[j + 1]]),
    i === 0 ? [command('shell', 'disk', 'lsblk')] : [data(ids[i - 1], id)], id,
    { storageZone: { ...zone, label: '', span: [-2.75, 5.5] }, nodeCues: i ? { [id]: appear(530) } : {} })));
};

export const lvmStageSteps = [comparison, previewPhysicalVolume, volumeGroup, logicalVolume, growVolume, snapshotVolume, recap];

import { basicsBand } from './ch01-foundations.js';
import { go } from './_kit.js';

const node = (kind, label, sx, sy, sub, shape) => {
  const a = sx / (68 * Math.cos(Math.PI / 6)), b = sy / 34;
  return { kind, shape, label, sub, x: a + b, y: b - a, s: 1.65, h: kind === 'client' ? .35 : 1,
    description: [label, sub].filter(Boolean).join('. ') };
};

const nodes = {
  host: node('client', 'you', 4, 26),
  nic: node('hw', 'eth0', 105, 26, undefined, 'netCard'),
  address: node('file', 'IPv4', 107, 102, '192.0.2.10/24'),
  extra: node('file', 'Temporary IP', 233, -50, '192.0.2.50/24'),
  switch: node('server', 'Switch', 206, -55, undefined, 'netSwitch'),
  router: node('server', 'Router', 218, 26, '192.0.2.1', 'netRouter'),
  destination: node('server', 'Destination', 336, 26, '203.0.113.20'),
  dns: node('server', 'DNS', 334, -54, '192.0.2.53', 'netDns'),
  profile: node('file', 'Saved profile', 4, 18, 'lab'),
  edited: node('file', 'Saved IPv4', 4, 18, '192.0.2.10/24'),
  hostname: node('file', 'Hostname', 106, -41),
  renamed: node('file', 'Hostname', 106, -41, 'lab.example.com'),
  hosts: node('file', 'hosts file', 216, 26, '/etc/hosts'),
  answer: node('file', 'Hosts match', 216, 26, '192.0.2.10'),
  rtt: node('monitor', 'RTT', 105, 100, 'Reply − send', 'storageGauge'),
  timeout: node('monitor', 'Timeout', 105, 100, 'No reply', 'storageGauge'),
  hop1: node('server', 'Hop 1', 108, 26, '192.0.2.1', 'netRouter'),
  hop2: node('server', 'Hop 2', 220, 26, '* No reply', 'netRouter'),
  ttl1: node('monitor', 'TTL 1', 107, 103, undefined, 'ttlCounter'),
  ttl2: node('monitor', 'TTL 2', 107, 103, undefined, 'ttlCounter'),
  ttl3: node('monitor', 'TTL 3', 107, 103, undefined, 'ttlCounter'),
  server: node('server', 'Local server', 336, 26, '192.0.2.10'),
  port: node('gateway', 'Port 22', 218, 26, 'LISTEN', 'portDoor'),
  process: node('proc', 'sshd', 336, 130),
  peer: node('client', '192.0.2.40', 4, 26, 'Remote peer'),
  peerPort: node('gateway', 'Port 51000', 105, 26, undefined, 'portDoor'),
  name: node('file', 'Name', 335, -54, 'example.com'),
  service: node('gateway', 'Service port', 336, 26, undefined, 'portDoor'),
};
nodes.rtt.fill = 1;
nodes.timeout.fill = 1;

const link = (from, to) => ({ from, to });
const packet = (path, cargoText, kind = 'request', delay = 0, hopMs = 580) =>
  go(path, kind, { cargoText, cargo: kind === 'fail' ? 'error' : kind === 'response' ? 'text' : 'command', hopMs, delay });
const hostZone = basicsBand('net-host', 'LOCAL HOST', 'user', [-.48, 1.62], [-2.35, 4.45]);
const netZone = basicsBand('net-path', 'NETWORK', 'hw', [1.8, 4.45], [-2.4, 4.45]);
const savedZone = basicsBand('net-saved', 'SAVED', 'hw', [-.65, .65], [-2.35, 4.45]);
const resolverLocal = basicsBand('name-local', 'LOCAL HOST', 'user', [-.48, 2.95], [-2.4, 4.45]);
const resolverRemote = basicsBand('name-network', 'DNS', 'hw', [3.05, 4.45], [-2.4, 4.45]);
const liveZone = basicsBand('net-live', 'LIVE', 'user', [.7, 2.05], [-2.35, 4.45]);

const beat = (show, links, selected, flows = [], options = {}) => ({
  show, edges: links.map(ids => link(...ids)), selected, flows, zones: [hostZone, netZone],
  nodeCues: {}, storageMotion: { [selected]: 'mark' }, states: {}, tags: {}, badges: {}, ...options,
});
const layouts = [
  [
    beat(['host'], [], 'host'),
    beat(['host','nic'], [['host','nic']], 'nic', [], {nodeCues:{nic:{before:'hidden',at:290}}}),
    beat(['host','nic','address'], [['host','nic'],['nic','address']], 'address', [packet(['nic','address'],'IP')]),
    beat(['host','nic','address','switch','router'], [['host','nic'],['nic','address'],['nic','switch'],['switch','router']], 'router',
      [packet(['nic','switch','router'],'route')]),
    beat(['host','nic','address','switch','router','dns'], [['host','nic'],['nic','address'],['nic','switch'],['switch','router'],['router','dns']], 'dns', [
      packet(['nic','switch','router','dns'],'DNS','request',0,400),
      packet(['dns','router','switch','nic'],'address','response',1240,400),
      packet(['nic','switch','router'],'send','request',2500,500),
    ]),
  ],
  [
    beat(['host','nic'], [['host','nic']], 'nic', [packet(['host','nic'],'ip link')]),
    beat(['host','nic','address'], [['host','nic'],['nic','address']], 'address', [packet(['host','nic','address'],'ip a')]),
    beat(['host','nic','address','router'], [['host','nic'],['nic','address'],['nic','router']], 'router', [packet(['nic','router'],'ip r')]),
    beat(['host','nic','router','destination'], [['host','nic'],['nic','router'],['router','destination']], 'destination', [packet(['nic','router','destination'],'route get')]),
    beat(['host','nic','address','extra'], [['host','nic'],['nic','address'],['nic','extra']], 'extra', [packet(['nic','extra'],'ip addr add')], {nodeCues:{extra:{before:'hidden',at:560}}}),
    beat(['host','nic','address','extra'], [['host','nic'],['nic','address'],['nic','extra']], 'nic', [], {nodeCues:{extra:{at:480}},states:{extra:'hidden'}}),
  ],
  [
    beat(['profile','nic'], [], 'profile'),
    beat(['edited','nic'], [], 'edited'),
    beat(['edited','nic','address'], [['edited','nic'],['nic','address']], 'nic', [packet(['edited','nic'],'activate')], {nodeCues:{address:{before:'hidden',at:640}}}),
    beat(['edited','nic','address'], [['edited','nic'],['nic','address']], 'nic', [packet(['edited','nic'],'autoconnect','request',450)],
      {nodeCues:{nic:{before:'hidden',at:450},address:{before:'hidden',at:1020}}}),
    beat(['edited','nic','address'], [['edited','nic'],['nic','address']], 'address', [packet(['nic','edited'],'compare','response')]),
  ].map(frame=>({...frame,zones:[savedZone,liveZone]})),
  [
    beat(['host','hostname'], [['host','hostname']], 'hostname', [packet(['host','hostname'],'hostnamectl')]),
    beat(['host','renamed','dns'], [['host','renamed']], 'renamed'),
    beat(['host','renamed','hosts','dns'], [['host','hosts'],['hosts','dns']], 'hosts'),
    beat(['host','renamed','hosts','dns'], [['host','hosts']], 'hosts', [packet(['host','hosts'],'lookup')]),
    beat(['host','renamed','answer','dns'], [['answer','host']], 'answer', [packet(['answer','host'],'192.0.2.10','response')]),
  ].map(frame=>({...frame,zones:[resolverLocal,resolverRemote]})),
  [
    beat(['host','router','destination'], [['host','router'],['router','destination']], 'host'),
    beat(['host','router','destination'], [['host','router'],['router','destination']], 'destination', [packet(['host','router','destination'],'echo')]),
    beat(['host','router','destination','rtt'], [['destination','router'],['router','host']], 'rtt', [packet(['destination','router','host'],'reply','response')],
      {nodeCues:{rtt:{before:'hidden',at:1160}},storageMotion:{rtt:'fill'}}),
    beat(['host','router','destination','timeout'], [['host','router'],['router','destination']], 'timeout', [packet(['host','router','destination'],'echo')],
      {nodeCues:{timeout:{before:'hidden',at:1380}},states:{timeout:'down'}}),
    beat(['host','router','service'], [['host','router'],['router','service']], 'service', [packet(['host','router','service'],'check')]),
  ],
  [
    beat(['host','hop1','hop2','destination'], [['host','hop1'],['hop1','hop2'],['hop2','destination']], 'host'),
    beat(['host','hop1','ttl1'], [['host','hop1']], 'hop1', [packet(['host','hop1'],'probe'),packet(['hop1','host'],'reply','response',600)]),
    beat(['host','hop1','hop2','ttl2'], [['host','hop1'],['hop1','hop2']], 'hop2', [packet(['host','hop1','hop2'],'probe')],
      {nodeCues:{hop2:{before:'dim',at:1160}}}),
    beat(['host','hop1','hop2','destination','ttl3'], [['host','hop1'],['hop1','hop2'],['hop2','destination']], 'destination',
      [packet(['host','hop1','hop2','destination'],'probe')]),
    beat(['host','hop1','hop2','destination'], [['host','hop1'],['hop1','hop2'],['hop2','destination']], 'destination',
      [packet(['host','hop1','hop2','destination'],'hop order','response')]),
  ],
  [
    beat(['server'], [], 'server'),
    beat(['server','port','process'], [['port','server'],['port','process']], 'port', [packet(['port','process'],'owner','response')]),
    beat(['peer','peerPort','port','server','process'], [['peer','peerPort'],['peerPort','port'],['port','server'],['port','process']],
      'peerPort', [packet(['peerPort','port'],'connect')]),
    beat(['peer','peerPort','port','server','process'], [['peer','peerPort'],['peerPort','port'],['port','server'],['port','process']],
      'port', [], {tags:{port:{text:'Established',tone:'green'}}}),
    beat(['peer','peerPort','port','server','process'], [['peer','peerPort'],['peerPort','port'],['port','server'],['port','process']],
      'process', [packet(['process','port'],'LISTEN','response'),packet(['port','peerPort'],'ESTAB','response',900)]),
  ],
  [
    beat(['host','nic'], [['host','nic']], 'nic', [packet(['host','nic'],'interface')]),
    beat(['host','nic','address'], [['host','nic'],['nic','address']], 'address', [packet(['nic','address'],'address')]),
    beat(['host','nic','address','router'], [['host','nic'],['nic','address'],['nic','router']], 'router', [packet(['nic','router'],'route')]),
    beat(['host','nic','address','router','name'], [['host','nic'],['nic','address'],['nic','router'],['router','name']], 'name',
      [packet(['router','name'],'resolve')]),
    beat(['host','nic','address','router','name','service'], [['host','nic'],['nic','address'],['nic','router'],['router','name'],['router','service']], 'service',
      [packet(['router','service'],'listener')]),
  ],
];

export function useNetworkingStage(lesson) {
  return { ...lesson, gridFade: true, steps: lesson.steps.map((step, i) => {
    const { scene, ...content } = step;
    const frames = layouts[i];
    const sceneNodes = Object.fromEntries([...new Set(frames.flatMap(frame=>frame.show))].map(id=>[id,nodes[id]]));
    return { ...content, sceneNodes, shapes: true, extendedShapes: true, routeBelowLabels: true, fixedCamera: true,
      stageFrame: frames[0], reveal: step.reveal.map((frame, j)=>({...frame,stageFrame:frames[j+1]})) };
  }) };
}

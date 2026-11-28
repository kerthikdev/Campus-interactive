import { basicsAt } from './ch01-foundations.js';

const node = (kind, column, lane, label, sub) => ({
  kind, ...basicsAt(column, lane), label, sub, s: 1.65, h: 1,
});

const link = (from, to, label, style) => ({ from, to, label, style });
const flow = (path, kind, cargo) => ({ path, kind, cargo });
const badge = (text, tone = 'plain') => ({ text, tone });

export const basicsTopicScenes = {
  'everything-files': {
    nodes: {
      nullDevice: node('file', 6, 0, '/dev/null', 'Device'),
      hostnameFile: node('file', 6, 0, '/etc/hostname', 'Configuration'),
      unameProcess: node('proc', 4, 2.9, 'uname', 'Kernel name'),
    },
    frames: [
      action => ({
        show: ['you', 'shell', action, 'nullDevice'],
        edges: [link('you', 'shell'), link('shell', action), link(action, 'nullDevice', 'read')],
        flows: [flow([action, 'nullDevice'], 'request', 'command')],
        badges: { nullDevice: badge('End of file', 'green') },
      }),
      action => ({
        show: ['you', 'shell', action, 'nullDevice', 'unameProcess'],
        edges: [link('you', 'shell'), link('shell', action), link(action, 'nullDevice', 'redirect'), link('unameProcess', 'you', 'stdout')],
        flows: [flow([action, 'nullDevice'], 'request', 'text'), flow(['unameProcess', 'you'], 'response', 'text')],
        badges: { nullDevice: badge('Discarded', 'green'), unameProcess: badge('Linux', 'green') },
      }),
      action => ({
        show: ['you', 'shell', action, 'nullDevice'],
        edges: [link('you', 'shell'), link('shell', action), link(action, 'nullDevice', 'inspect'), link(action, 'you', 'stdout')],
        flows: [flow([action, 'nullDevice'], 'request', 'command'), flow([action, 'you'], 'response', 'text')],
        badges: { nullDevice: badge('Character device', 'green') },
      }),
      action => ({
        show: ['you', 'shell', action, 'hostnameFile'],
        edges: [link('you', 'shell'), link('shell', action), link(action, 'hostnameFile', 'read'), link(action, 'you', 'stdout')],
        flows: [flow(['hostnameFile', action, 'you'], 'response', 'text')],
        badges: { hostnameFile: badge('web01', 'green') },
      }),
    ],
  },
  privileges: {
    nodes: {
      maintenanceFile: node('file', 6, 0, 'maintenance.txt', '/root'),
    },
    frames: [
      action => ({
        show: ['you', 'shell', action, 'maintenanceFile'],
        edges: [link('you', 'shell'), link('shell', action), link(action, 'maintenanceFile', 'read', 'dead')],
        flows: [flow([action, 'maintenanceFile'], 'fail', 'error')],
        badges: { you: badge('UID 1000'), maintenanceFile: badge('Permission denied', 'bad') },
      }),
      action => ({
        show: ['you', 'shell', action],
        edges: [link('you', 'shell'), link('shell', action), link(action, 'you', 'stdout')],
        flows: [flow([action, 'you'], 'response', 'text')],
        badges: { you: badge('UID 1000'), [action]: badge('Returns 1000', 'green') },
      }),
      action => ({
        show: ['you', 'shell', action],
        edges: [link('you', 'shell'), link('shell', action), link(action, 'you', 'stdout')],
        flows: [flow([action, 'you'], 'response', 'text')],
        badges: { you: badge('UID 1000'), [action]: badge('Runs as UID 0', 'green') },
      }),
      action => ({
        show: ['you', 'shell', action, 'maintenanceFile'],
        edges: [link('you', 'shell'), link('shell', action), link(action, 'maintenanceFile', 'read'), link(action, 'you', 'stdout')],
        flows: [flow(['maintenanceFile', action, 'you'], 'response', 'text')],
        badges: { you: badge('UID 1000'), [action]: badge('Runs as UID 0', 'green') },
      }),
    ],
  },
};

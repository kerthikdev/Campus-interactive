import automation from '../theory-data/automation.json';
import containers from '../theory-data/containers.json';
import cgroups from '../theory-data/cgroups.json';
import namespaces from '../theory-data/namespaces.json';
import { mountNamespaceExplorer } from './namespace-explorer.js';
import webserver from '../theory-data/webserver.json';
import troubleshooting from '../theory-data/troubleshooting.json';
import { mountIncidentPractice } from './incident-practice.js';
import env from '../theory-data/env.json';
import text from '../theory-data/text.json';
import backup from '../theory-data/backup.json';
import { mountRecoveryCalculator } from './recovery-calculator.js';
import swap from '../theory-data/swap.json';
import kernel from '../theory-data/kernel.json';
import boot from '../theory-data/boot.json';
import firewall from '../theory-data/firewall.json';
import security from '../theory-data/security.json';
import monitoring from '../theory-data/monitoring.json';
import { mountMonitoringDashboard } from './monitoring-dashboard.js';
import logs from '../theory-data/logs.json';
import { mountJournalBuilder } from './journal-builder.js';
import scheduling from '../theory-data/scheduling.json';
import { mountCronBuilder } from './cron-builder.js';
import { modules } from '../theory-data/index.json';
import scripting from '../theory-data/scripting.json';
import ssh from '../theory-data/ssh.json';
import foundations from '../theory-data/foundations.json';
import { courseGuideSelection } from './course-guide-selection.js';

const loaders = import.meta.glob('../theory-data/m*.json', { import: 'default' });
const noteLoaders = import.meta.glob('../theory-data/keynotes/m*.json', { import: 'default' });
const sources = new Map(modules.map(module => [module.id, module]));
sources.set('foundations', foundations);
const dedicated = { ssh, scripting, scheduling, logs, monitoring, security, firewall, boot, kernel, swap, backup, text, env, troubleshooting, webserver, namespaces, cgroups, containers, automation };
for (const [id, source] of Object.entries(dedicated)) sources.set(id, source);
const cache = new Map();

function loadSource(id) {
  if (id === 'foundations' || Object.hasOwn(dedicated, id)) return sources.get(id);
  if (!cache.has(id)) {
    const content = Promise.all([
      loaders['../theory-data/' + id + '.json'](),
      noteLoaders['../theory-data/keynotes/' + id + '.json'](),
    ]).then(([module, notes]) => ({ ...module, notes }));
    cache.set(id, content);
    content.catch(() => cache.delete(id));
  }
  return cache.get(id);
}

const dedicatedParts = id => (dedicated[id]?.parts ?? []).map(part => ({ ...part,
  topics: part.topics.map(topic => ({ ...topic, source: id, sourceRoute: topic.route })),
}));
const referenceParts = id => (courseGuideSelection[id] ?? []).flatMap(([source, ...selectedParts]) =>
  sources.get(source).parts
    .filter(part => !selectedParts.length || selectedParts.includes(part.id))
    .map(part => ({
      ...part,
      id: source + '-' + part.id,
      topics: part.topics.map(topic => ({
        ...topic,
        route: id + '/guide/' + (source === 'foundations' ? source + '/' : '') + topic.route,
        source, sourceRoute: topic.route,
      })),
    })));

const partsFor = id => [...dedicatedParts(id), ...referenceParts(id)];

export const guides = {
  partsFor,
  mountPage: (box, route, signal) => {
    import('./theory-diagram.js').then(({ mountTheoryDiagram }) => {
      if (box.isConnected && !signal?.aborted) mountTheoryDiagram(box, route, signal);
    });
    if (route === 'namespaces/masterclass/chapter-3') mountNamespaceExplorer(box);
    if (route === 'troubleshooting/masterclass/chapter-19') mountIncidentPractice(box);
    if (route === 'backup/masterclass/chapter-3') mountRecoveryCalculator(box);
    if (route === 'monitoring/masterclass/chapter-15') mountMonitoringDashboard(box);
    if (route === 'logs/masterclass/chapter-4') mountJournalBuilder(box);
    if (route === 'scheduling/masterclass/chapter-3') mountCronBuilder(box);
  },
  async loadModule(id) {
    const topics = partsFor(id).flatMap(part => part.topics);
    const content = new Map(await Promise.all([...new Set(topics.map(topic => topic.source))]
      .map(async source => [source, await loadSource(source)])));
    return {
      pages: Object.fromEntries(topics.map(topic => [topic.route, content.get(topic.source).pages[topic.sourceRoute]])),
      notes: Object.fromEntries(topics.map(topic => [topic.route, content.get(topic.source).notes?.[topic.sourceRoute]])),
    };
  },
  async loadSearch() {
    const { default: search } = await import('../theory-data/search.json');
    const bodies = new Map(search.map(entry => [entry.route, entry.body]));
    return [...new Set([...Object.keys(courseGuideSelection), ...Object.keys(dedicated)])].flatMap(id => partsFor(id).flatMap(part =>
      part.topics.map(({ route, title, sourceRoute }) => ({
        route, title, body: bodies.get(sourceRoute) ?? (dedicated[id]?.pages[sourceRoute] ?? foundations.pages[sourceRoute])?.markdown.replace(/\s+/g, ' ') ?? '',
      }))));
  },
};

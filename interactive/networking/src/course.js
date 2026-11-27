// The networking course: one section per protocol, one step per subtopic.
// Only the structure (topics + subtopics) is defined for now; each step shows the
// subtopic's title and one-line description over a simple client ↔ server diagram.
import { PROTOCOLS } from './protocols.js';

export const GROUPS = [['all', 'All'], ['core', 'Core'], ['application', 'Application'], ['security', 'Security']];
const LAYERS = { 1: 'Physical', 2: 'Data Link', 3: 'Network', 4: 'Transport', 5: 'Session', 6: 'Presentation', 7: 'Application' };
const GROUP_COLOR = { core: '#2f86ce', application: '#4caf50', security: '#d9577a' };

function protocolLesson([id, name, tagline, group, layer, full, subtopics]) {
  const steps = [
    {
      short: 'Overview', tag: 'setup', title: `${name}: ${full}`,
      body: [
        `<b>${name}</b> — ${tagline}. It works at <b>Layer ${layer} (${LAYERS[layer]})</b> of the OSI model.`,
        `This topic covers ${subtopics.length} subtopics: ${subtopics.map(([t]) => t).join(' · ')}.`,
      ],
    },
    ...subtopics.map(([title, desc], i) => ({
      short: title, title, tag: i === subtopics.length - 1 ? 'recap' : 'technique',
      body: [`${desc}.`, '<span class="muted">The full walkthrough for this subtopic — packet flow, diagram and details — is coming soon.</span>'],
    })),
  ].map((s, i) => ({
    ...s,
    show: ['client', 'proto', 'server'],
    edges: [{ from: 'client', to: 'proto', heads: 'both' }, { from: 'proto', to: 'server', heads: 'both', label: i ? s.short : name }],
    flows: [{ path: ['client', 'proto', 'server', 'proto', 'client'], kinds: ['request', 'request', 'response', 'response'], dur: 2800, period: 3200 }],
    metrics: { layer: `L${layer} ${LAYERS[layer]}`, group: group[0].toUpperCase() + group.slice(1), step: i ? `${i} of ${subtopics.length}` : 'overview' },
  }));
  return {
    id, title: name, subtitle: full === tagline ? `${full}.` : `${full} — ${tagline}.`, group, layer,
    minutes: subtopics.length * 2, level: `Layer ${layer}`,
    metrics: [
      { id: 'layer', label: 'OSI layer', icon: 'layers' },
      { id: 'group', label: 'Group', icon: 'grid' },
      { id: 'step', label: 'Subtopic', icon: 'list' },
    ],
    legend: [{ kind: 'request', label: 'request' }, { kind: 'response', label: 'response' }],
    nodes: {
      client: { kind: 'client', x: 0, y: 0, label: 'client' },
      proto: { kind: 'lb', x: 7, y: 0, label: name.length > 9 ? name.split(' ')[0] : name, sub: `layer ${layer}`, icon: 'network', s: 2.8, h: 1.2 },
      server: { kind: 'server', x: 14, y: 0, label: 'Server' },
    },
    learn: subtopics.map(([t], i) => ({ text: t, at: i + 1 })),
    steps,
  };
}

export const CHAPTERS = PROTOCOLS.map((p, i) => ({
  id: p[0], title: p[1], tagline: p[2], group: p[3], color: GROUP_COLOR[p[3]],
  lessons: [[p[0], p[1]]], items: p[6].map(([t], k) => [t, k + 1]), proto: p,
}));

export const LESSONS = [];
CHAPTERS.forEach((ch, ci) => {
  ch.number = String(ci + 1).padStart(2, '0');
  const lesson = { ...protocolLesson(ch.proto), chapter: ch, index: 0, topic: ci + 1 };
  ch.lessonObjs = [lesson];
  LESSONS.push(lesson);
});

export const lessonById = (id) => LESSONS.find((l) => l.id === id);

const CARRY = ['show', 'edges', 'flows', 'states', 'stats', 'badges', 'tags', 'crowds', 'labels', 'queues', 'zones', 'panels'];
export function resolveStep(lesson, index) {
  const out = { metrics: {} };
  for (let i = 0; i <= index; i++) {
    const s = lesson.steps[i];
    for (const k of CARRY) if (s[k] !== undefined) out[k] = s[k];
    Object.assign(out.metrics, s.metrics || {});
  }
  return { ...lesson.steps[index], ...out };
}

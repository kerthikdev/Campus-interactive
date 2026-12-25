import devicesLesson from './lessons/devices.js';
import subnettingLesson from './lessons/subnetting.js';
import ipAddressingLesson from './lessons/ip-addressing.js';
import { NETWORK_ART } from './art3d.js';
import tcpipLesson from './lessons/tcpip.js';
import osiLesson from './lessons/osi.js';
// The networking course: 30 sections in three groups (Basics, Core, Advanced).
// Each section is one lesson: an Overview step plus one step per topic (sections.js).
// Topics that have a hand-built packet walkthrough (lessons/*.js) link to it as a
// "deep dive"; those walkthroughs are routable but are not separate sidebar sections.
import { SECTIONS, SECTION_GROUPS } from './sections.js';
import fundamentalsLesson from './lessons/fundamentals.js';
import httpLesson from './lessons/http.js';
import httpsLesson from './lessons/https.js';

export const GROUPS = [['all', 'All'], ...SECTION_GROUPS];
const GROUP_COLOR = { basics: '#7fc278', core: '#2f86ce', advanced: '#d9577a' };
const GROUP_LEVEL = { basics: 'Beginner', core: 'Intermediate', advanced: 'Advanced' };

// section id → { topic title → deep-dive lesson }
const SECTION_LESSONS = { fundamentals: fundamentalsLesson, osi: osiLesson, tcpip: tcpipLesson, 'ip-addressing': ipAddressingLesson, subnetting: subnettingLesson, devices: devicesLesson };
const DEEP = { 'ports-protocols': { 'HTTP (80)': httpLesson, 'HTTPS (443)': httpsLesson } };

// Real devices use the shared isometric art, so a router, switch or ISP looks the same in every section.
function node([kind, label, icon], x) {
  if (NETWORK_ART.includes(kind)) return { kind, x, y: 0, label, art: true };
  return { kind, x, y: 0, label, ...(icon ? { icon } : {}), ...(kind === 'lb' ? { s: 2.8, h: 1.2 } : {}) };
}

function sectionLesson([id, title, tagline, group, layer, cast, topics], number) {
  const deep = DEEP[id] || {};
  const steps = [
    {
      short: 'Overview', tag: 'setup', title,
      body: [
        `<b>${title}</b>: ${tagline.charAt(0).toLowerCase() + tagline.slice(1)}.`,
        `This section has <b>${topics.length} topics</b>. Use the map below or the sidebar to jump to any of them.`,
      ],
      lessonMap: true,
    },
    ...topics.map(([name, desc], i) => ({
      short: name, title: name, tag: i === topics.length - 1 && /^Recap/.test(name) ? 'recap' : 'technique',
      body: [`${desc}.`, '<span class="muted">The full walkthrough for this topic (diagram, animation and details) is coming soon.</span>'],
      ...(deep[name] ? { deep: { id: deep[name].id, title: deep[name].title } } : {}),
    })),
  ].map((s, i) => ({
    ...s,
    show: ['a', 'b', 'c'],
    edges: [{ from: 'a', to: 'b', heads: 'both' }, { from: 'b', to: 'c', heads: 'both', label: i ? s.short : title }],
    flows: [{ path: ['a', 'b', 'c', 'b', 'a'], kinds: ['request', 'request', 'response', 'response'], dur: 2800, period: 3200 }],
    metrics: { layer, group: GROUP_LEVEL[group], step: i ? `${i} of ${topics.length}` : 'overview' },
  }));
  return {
    id, title, subtitle: `${tagline}.`, group, layer,
    minutes: topics.length * 2, level: GROUP_LEVEL[group], outline: true,
    metrics: [
      { id: 'layer', label: 'OSI layer', icon: 'layers' },
      { id: 'group', label: 'Level', icon: 'bars' },
      { id: 'step', label: 'Topic', icon: 'list' },
    ],
    legend: [{ kind: 'request', label: 'request' }, { kind: 'response', label: 'response' }],
    nodes: { a: node(cast[0], 0), b: node(cast[1], 8), c: node(cast[2], 16) },
    learn: topics.map(([t], i) => ({ text: t, at: i + 1 })),
    steps,
  };
}

export const CHAPTERS = SECTIONS.map((sec) => ({
  id: sec[0], title: sec[1], tagline: sec[2], group: sec[3], color: GROUP_COLOR[sec[3]],
  lessons: [[sec[0], sec[1]]], items: sec[6].map(([t], k) => [t, k + 1]), section: sec,
}));

export const LESSONS = [];
CHAPTERS.forEach((ch, ci) => {
  ch.number = String(ci + 1).padStart(2, '0');
  const lesson = { ...(SECTION_LESSONS[ch.id] ?? sectionLesson(ch.section, ci + 1)), chapter: ch, index: 0, topic: ci + 1 };
  ch.lessonObjs = [lesson];
  LESSONS.push(lesson);
});

// Deep-dive walkthroughs: reachable by id, shown under their parent section.
export const DEEP_DIVES = [];
for (const [sectionId, byTopic] of Object.entries(DEEP)) {
  const parent = LESSONS.find((l) => l.id === sectionId);
  for (const [topicTitle, lesson] of Object.entries(byTopic)) {
    const step = parent.steps.findIndex((s) => s.title === topicTitle);
    DEEP_DIVES.push({ ...lesson, chapter: parent.chapter, index: 0, topic: parent.topic, deepOf: { id: parent.id, step, title: parent.title } });
  }
}

export const lessonById = (id) => LESSONS.find((l) => l.id === id) || DEEP_DIVES.find((l) => l.id === id);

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

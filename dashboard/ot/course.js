import { SECTIONS, OT_COURSES } from './sections.js';
import CONTENT from './content/index.js';
import * as INTRO from './deep/ot-intro.js';
import * as PROCESS from './deep/ot-process.js';
import * as ITOT from './deep/ot-it-vs-ot.js';
import * as SECBASICS from './deep/ot-sec-basics.js';
import * as FIELD from './deep/ot-field.js';
import * as PLCDEEP from './deep/ot-plc.js';
import * as SUPDEEP from './deep/ot-supervisory.js';
import * as SISDEEP from './deep/ot-servers-sis.js';
import * as NETDEEP from './deep/ot-net-basics.js';
import * as PURDEEP from './deep/ot-purdue.js';
import * as SEGDEEP from './deep/ot-segmentation.js';
import * as INDNET from './deep/ot-ind-net.js';
import * as REMDEEP from './deep/ot-remote.js';
import * as PROTO1 from './deep/ot-proto-1.js';
import * as PROTO2 from './deep/ot-proto-2.js';

// Hand-built walkthroughs: a sub-section (step) can hold several animated beats.
const DEEP = { 'ot-intro': INTRO, 'ot-process': PROCESS, 'ot-it-vs-ot': ITOT, 'ot-sec-basics': SECBASICS, 'ot-field': FIELD, 'ot-plc': PLCDEEP, 'ot-supervisory': SUPDEEP, 'ot-servers-sis': SISDEEP, 'ot-net-basics': NETDEEP, 'ot-ind-net': INDNET, 'ot-purdue': PURDEEP, 'ot-segmentation': SEGDEEP, 'ot-remote': REMDEEP, 'ot-proto-1': PROTO1, 'ot-proto-2': PROTO2 };

const edge = (from, to, label, route = 'straight', style, heads = 'end') => ({ from, to, route, ...(style ? { style } : {}), heads, ...(label ? { label } : {}) });
const flow = (path, kind = 'request', dur = 2400) => ({ path, kind, dur, period: 3000, count: 1 });
// A labelled teaching transfer stays on screen long enough to read while its
// packet travels between endpoints; unlike the generic flows, it does not loop quickly.
const transfer = (path, label, kind = 'request', labelAt = 0.5) => ({ ...flow(path, kind, 4800), period: 6500, label, labelAt });
const step = (short, title, show, edges, flows, body, callout, tag = 'Concept', example = '', ui = {}) => ({ short, title, show, edges, flows, body, callout, tag, ...(example ? { example } : {}), ...ui });
const fromScreen = (sx, sy) => {
  const sum = sy / 17;
  const diff = sx / (Math.cos(Math.PI / 6) * 34);
  return { x: (sum + diff) / 2, y: (sum - diff) / 2 };
};
// Player catalog: the 10 OT courses are the sidebar groups, their sections are the lessons,
// and every sub-section is one step. Each section plays on its own 3-node scene (its cast).
const byId = new Map(SECTIONS.map((row) => [row[0], row]));

export const DOMAINS = OT_COURSES.map((c) => ({
  id: c.key, title: c.name, level: c.level,
  topics: c.sections.map((sid) => {
    const [, title, tagline, , , , topics] = byId.get(sid);
    return { id: sid, title, summary: tagline, subtopics: topics.map(([t]) => t) };
  }),
}));
export const TOPICS = DOMAINS.flatMap((domain, di) => domain.topics.map((topic, ti) => ({ ...topic, domain, di, ti })));

// OT cast kinds → stage art (OT-specific art is registered in main.js; the rest reuse shared art).
const KIND = {
  sensor: 'otSensor', valve: 'otValve', plc: 'otPLC', hmi: 'client', scada: 'otRack', historian: 'otHistorian',
  ews: 'otEWS', sis: 'otPLC', switch: 'otNetSwitch', firewall: 'otFirewall', server: 'otServer', cloud: 'otCloud',
  attacker: 'otAttacker', soc: 'otSIEM', siem: 'otSIEM', browser: 'client', dmz: 'otGateway', file: 'otFile', users: 'users',
};
const FLOWS = [
  [['a', 'b'], 'request'], [['b', 'c'], 'request'], [['c', 'b', 'a'], 'response'],
];

function buildLesson([id, title, tagline, , label, cast, topics]) {
  const notes = CONTENT[id] || [];
  const deep = DEEP[id];
  const nodes = { ...Object.fromEntries(cast.map(([kind, name], i) => ['abc'[i], { kind: KIND[kind] || 'otServer', x: 0, y: 0, label: name, labelOffset: 74 }])), ...(deep?.nodes || {}) };
  return {
    id, title, subtitle: tagline, generic: true, deep: deep ? { layout: deep.layout, bands: deep.bands, fold: deep.fold } : null, tank: Boolean(deep?.nodes?.tank), minutes: Math.max(5, Math.round(topics.length * 1.5)),
    diagramLabel: label === 'All levels' || label === 'Career' ? label : `Purdue ${label}`,
    nodes,
    steps: topics.map(([topicTitle, summary], i) => {
      const [body, callout] = notes[i] || [summary, summary];
      const [path, kind] = FLOWS[i % FLOWS.length];
      const base = step(topicTitle, topicTitle, ['a', 'b', 'c'], [edge('a', 'b'), edge('b', 'c')], [flow(path, kind, 2400)],
        body, callout, `${i + 1} of ${topics.length}`, '');
      return deep?.beats?.[i] ? { ...base, beats: deep.beats[i] } : base;
    }),
  };
}

export const LESSONS = TOPICS.map((t) => buildLesson(byId.get(t.id)));

// The Linux course: 32 sections, one topic each. Lessons live in ./lessons/ch*.js, each file
// exporting { lessonId: lesson }.
import { OUTLINES } from './outlines.js';
import { SECTIONS, sectionLevel } from './sections.js';
import { expandLesson } from './lessons/_expanded.js';
import { withParts } from './parts/index.js';

const modules = import.meta.glob('./lessons/ch*.js', { eager: true });
const AUTHORED = Object.assign({}, ...Object.values(modules).map((m) => m.default));

const PALETTE = ['#d5b07a', '#2f86ce', '#4caf50', '#7c63d0', '#e8834d', '#2a9d8f', '#e3ae3c', '#d9577a', '#64728a', '#8c9a3c', '#a83a58', '#1f63a0'];

export const CHAPTERS = SECTIONS.map(([id, title, items], i) => ({
  id, title, color: PALETTE[i % PALETTE.length], lessons: [[id, title]], items,
}));

// A topic that only has an outline: one step per section, a simple you → shell → topic
// diagram, and the section summary. The full walkthrough replaces it later.
function outlineLesson(id, title, sections) {
  const last = sections.length - 1;
  return {
    title, outline: true,
    subtitle: `Sections: ${sections.slice(1, last).map(([s]) => s).join(' · ')}. Full walkthrough coming soon.`,
    minutes: sections.length * 2, level: 'Beginner',
    metrics: [{ id: 'section', label: 'Section', icon: 'list' }, { id: 'status', label: 'Status', icon: 'timer' }],
    legend: [{ kind: 'request', label: 'command' }, { kind: 'response', label: 'result' }],
    nodes: {
      you: { kind: 'client', x: 0, y: 0, label: 'you' },
      shell: { kind: 'shell', x: 6, y: 0, label: 'Shell', sub: 'bash' },
      topic: { kind: 'kernel', x: 13, y: 0, label: title.split(' ')[0], icon: 'layers' },
    },
    learn: sections.slice(1, last).map(([, t], i) => ({ text: t, at: i + 1 })),
    steps: sections.map(([short, stitle, summary], i) => ({
      short, title: stitle,
      tag: i === 0 ? 'setup' : i === last ? 'recap' : 'technique',
      body: [summary, '<span class="muted">This section’s full walkthrough — diagram, commands and examples — is coming soon.</span>'],
      show: ['you', 'shell', 'topic'],
      edges: [{ from: 'you', to: 'shell' }, { from: 'shell', to: 'topic', heads: 'both', label: short }],
      flows: [{ path: ['you', 'shell', 'topic', 'shell', 'you'], kinds: ['request', 'request', 'response', 'response'], dur: 2600, period: 3000 }],
      metrics: { section: `${i + 1} of ${sections.length}`, status: 'outline' },
    })),
  };
}

function stubLesson(id, title) {
  return outlineLesson(id, title, OUTLINES[id] || [['Overview', title, `An introduction to ${title}.`], ['Recap', 'Recap', 'Summary.']]);
}


export const LESSONS = [];
let n = 0;
CHAPTERS.forEach((ch, ci) => {
  ch.number = String(ci + 1).padStart(2, '0');
  ch.lessonObjs = ch.lessons.map(([id, title], li) => {
    n++;
    const base = withParts(id, expandLesson(id, AUTHORED[id] || stubLesson(id, title)));
    const lesson = { ...base, level: sectionLevel(id) ?? base.level, id, title, chapter: ch, index: li, topic: n };
    LESSONS.push(lesson);
    return lesson;
  });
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

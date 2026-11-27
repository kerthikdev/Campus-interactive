import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { topicOrder, topicRoute, topicTheoryRoute } from '../interactive/linux/src/lesson-order.js';

const root = new URL('../interactive/linux/src/', import.meta.url);
const load = name => JSON.parse(readFileSync(new URL(name + '.json', root), 'utf8'));
const save = (name, value) => writeFileSync(new URL(name + '.json', root), JSON.stringify(value, null, 2) + '\n');
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const prose = text => text.replace(/<[^>]+>/g, '').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');

export function publishTopicTheory() {
  const index = load('theory-data/index');
  const practice = load('practice-data/index');
  const search = load('theory-data/search').filter(entry => !entry.part.startsWith('interactive-'));
  const steps = load('lessons/_subtopics-data');
  const supplements = {};
  for (const module of index.modules) {
    if (module.parts.some(part => part.extra)) {
      module.parts = module.parts.filter(part => !part.extra);
      const syllabus = module.parts.flatMap(part => part.topics);
      module.topics = syllabus.length;
      module.minutes = Math.max(1, Math.ceil(syllabus.reduce((sum, topic) => sum + topic.words, 0) / 180));
    }
  }
  for (const [section, topics] of Object.entries(topicOrder)) {
    for (const [, id, title, reference] of topics) {
      const step = steps[id];
      const route = topicTheoryRoute(section, id);
      const [moduleId, partId] = route.split('/');
      const module = index.modules.find(entry => entry.id === moduleId);
      const catalog = practice.sections.find(entry => entry.id === section);
      const labs = load('practice-data/' + section);
      const related = module.related.find(entry => entry.id === section);
      if (related) {
        related.count = catalog.count;
        related.labIds = labs.filter(lab => lab.mode !== 'brief').map(lab => lab.id);
      }
      (supplements[moduleId] ??= {})[route] = page(step, title, section, id, reference);
      const body = prose(step.body.join(' ')) + ' ' + step.frames.map(frame => frame.command).join(' ');
      search.push({ route, title, part: partId, module: moduleId, body });
    }
  }
  for (const module of index.modules) {
    const entries = search.filter(entry => entry.module === module.id && entry.part.startsWith('interactive-'));
    if (!entries.length) continue;
    module.supplementary = [...new Set(entries.map(entry => entry.part))].map(partId => {
      const title = practice.sections.find(entry => 'interactive-' + entry.id === partId).title;
      const topics = entries.filter(entry => entry.part === partId).map(({ route, title, body }) => ({
        route, title, words: body.split(/\s+/).length, minutes: 1,
      }));
      return { id: partId, title: title + ' · Lesson notes', topics };
    });
  }
  save('theory-data/index', index);
  save('theory-data/search', search);
  save('theory-data/supplements', supplements);
}

function page(step, title, section, id, reference) {
  const example = step.frames.slice(1).map(frame => frame.lines.join('\n')).join('\n\n');
  const lesson = topicRoute(section, id);
  return {
    markdown: '# ' + title + '\n\n' + step.body.map(prose).join('\n\n') + '\n\n' + example,
    headings: [{ depth: 2, id: 'worked-examples', label: 'Worked examples' }],
    html: step.body.map(paragraph => '<p>' + paragraph + '</p>').join('') +
      '<h2 id="worked-examples">Worked examples</h2><pre><code>' + escape(example) + '</code></pre>' +
      '<p><a href="' + lesson + '">Open the animated lesson and practice</a></p>' +
      '<p><a href="#/practice/theory/' + reference + '">Read the related syllabus reference</a></p>',
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) publishTopicTheory();

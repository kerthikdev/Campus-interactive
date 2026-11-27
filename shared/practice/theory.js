import { createTheoryReader } from '../../linux/src/theory-reader.js';
import { esc, labAddress } from './model.js';

export function syllabusReader({ title, theory, store, labCounts, libraryHref }) {
  const catalog = new Map(theory.map((module) => [module.id, module]));
  const modules = theory.map((module, index) => ({
    id: module.id, title: module.title, number: index + 1,
    minutes: module.topics.reduce((sum, topic) => sum + topic.minutes, 0),
    topics: module.topics.length,
    parts: [{ id: 'syllabus', title: module.title, topics: module.topics.map((topic) => ({
      title: topic.title, minutes: topic.minutes, route: module.id + '/' + topic.id,
    })) }],
    related: [{ id: module.id, title: module.title, count: labCounts.get(module.id) ?? 0, practiceHref: labAddress(null, { topic: module.id }) }],
  }));
  return createTheoryReader({
    title: title + ' Theory', root: '#/practice/theory', workspace: true, autoRead: false, store, modules, libraryHref,
    libraryLabel: 'Extended reading library',
    description: 'Read the topics and subtopics in the course syllabus.',
    async loadModule(id) {
      const rows = catalog.get(id).topics;
      return {
        pages: Object.fromEntries(rows.map((topic) => [id + '/' + topic.id, {
          html: topic.body.map((text) => `<p>${esc(text)}</p>`).join('') +
            (topic.example?.length ? `<div class="theory-code"><div class="theory-code__bar"><span>Example transcript</span><button type="button" data-copy-theory>Copy</button></div><pre><code>${esc(topic.example.join('\n'))}</code></pre></div>` : ''),
          headings: [],
        }])),
        notes: Object.fromEntries(rows.map((topic) => [id + '/' + topic.id, {
          keyNotes: topic.keyNotes, takeaways: topic.takeaways, remember: topic.remember,
        }])),
      };
    },
    async loadSearch() {
      return theory.flatMap((module) => module.topics.map((topic) => ({
        route: module.id + '/' + topic.id, title: topic.title,
        body: [...topic.body, ...topic.keyNotes, ...topic.takeaways, ...(topic.example ?? [])].join(' '),
      })));
    },
  });
}

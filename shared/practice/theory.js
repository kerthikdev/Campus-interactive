import { createTheoryReader } from '../../linux/src/theory-reader.js';
import { esc, labAddress } from './model.js';

export function syllabusReader({ title, theory, store, labCounts, libraryHref, guides, sectionNavigation }) {
  const catalog = new Map(theory.map((module) => [module.id, module]));
  const modules = theory.map((module, index) => {
    const guideParts = guides?.partsFor(module.id) ?? [];
    const syllabus = { id: 'syllabus', title: guideParts.length ? 'Interactive lesson notes' : module.title,
      topics: module.topics.map(topic => ({
        title: topic.title, minutes: topic.minutes, route: module.id + '/' + topic.id,
      })) };
    const parts = [...guideParts, syllabus];
    const topics = parts.flatMap(part => part.topics);
    return {
      id: module.id, title: module.title, number: index + 1, parts,
      minutes: topics.reduce((sum, topic) => sum + topic.minutes, 0), topics: topics.length,
      practice: module.guidedLab && module.guidedProject && {
        labHref: labAddress(module.guidedLab, { topic: module.id }),
        projectHref: '#/practice/projects/' + module.guidedProject.id,
        projectTitle: module.guidedProject.title,
      },
      related: [{ id: module.id, title: module.title, count: labCounts.get(module.id) ?? 0, practiceHref: labAddress(null, { topic: module.id }) }],
    };
  });
  return createTheoryReader({
    sectionNavigation, title: title + ' Theory', root: '#/practice/theory', workspace: true, autoRead: false, store, modules, libraryHref,
    libraryLabel: 'Extended reading library',
    description: guides ? 'Read the LearnHub course guides and interactive lesson notes.' : 'Read the topics and subtopics in the course syllabus.',
    mountPage: guides?.mountPage,
    async loadModule(id) {
      const rows = catalog.get(id).topics;
      const guide = await guides?.loadModule(id);
      return {
        pages: { ...guide?.pages, ...Object.fromEntries(rows.map((topic) => [id + '/' + topic.id, {
          html: (topic.summary?.length
            ? '<h3 id="section-summary">Section summary</h3>' + topic.summary.map(text => `<p>${esc(text)}</p>`).join('')
            : '') + topic.body.map((text) => `<p>${esc(text)}</p>`).join('') +
            (topic.example?.length ? `<div class="theory-code"><div class="theory-code__bar"><span>Example transcript</span><button type="button" data-copy-theory>Copy</button></div><pre><code>${esc(topic.example.join('\n'))}</code></pre></div>` : ''),
          headings: topic.summary?.length ? [{ id: 'section-summary', depth: 2, label: 'Section summary' }] : [],
        }])) },
        notes: { ...guide?.notes, ...Object.fromEntries(rows.map((topic) => [id + '/' + topic.id, {
          keyNotes: topic.keyNotes, takeaways: topic.takeaways, remember: topic.remember,
        }])) },
      };
    },
    async loadSearch() {
      const lessonNotes = theory.flatMap((module) => module.topics.map((topic) => ({
        route: module.id + '/' + topic.id, title: topic.title,
        body: [...(topic.summary ?? []), ...topic.body, ...topic.keyNotes, ...topic.takeaways, ...(topic.example ?? [])].join(' '),
      })));
      return guides ? [...await guides.loadSearch(), ...lessonNotes] : lessonNotes;
    },
  });
}

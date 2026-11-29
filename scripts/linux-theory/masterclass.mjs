import { renderTheory } from '../theory-markdown.mjs';

export function buildMasterclass(id, masterclass, pages) {
  const sections = masterclass.trim().split(/(?=^## (?:\d+\. |What you will learn|What you will achieve|What you'll master|Module roadmap|Module \d+ syllabus|Complete Module \d+ syllabus|Complete module syllabus|Essential command reference$))/m);
  const masterclassTopics = sections.map((markdown, index) => {
    const heading = /^#{1,2} (.+)$/m.exec(markdown)[1];
    const number = /^(\d+)\. /.exec(heading)?.[1];
    const slug = heading === 'Essential command reference' ? 'command-reference' : null;
    const route = id + '/masterclass/' + (slug ?? (number ? 'chapter-' + number : index ? 'objectives' : 'overview'));
    const page = { markdown: markdown.trim(), ...renderTheory(markdown.trim()) };
    pages[route] = page;
    return { route, title: heading, minutes: Math.max(1, Math.ceil(markdown.trim().split(/\s+/).length / 180)) };
  });
  return { id: id + '-masterclass', title: 'Linux Administration Masterclass', topics: masterclassTopics };
}

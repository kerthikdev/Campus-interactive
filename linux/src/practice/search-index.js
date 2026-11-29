import { labAddress } from '../../../shared/practice/model.js';

const normalized = value => String(value ?? '').toLowerCase().replace(/<[^>]*>/g, ' ').replace(/[^\p{L}\p{N}\-_.]+/gu, ' ').trim();
const row = (type, title, meta, href, context = '') => ({
  type, title, meta, href, name: normalized(title), context: normalized(context),
});

export function initialSearchIndex(lessons, data, legacy) {
  const titles = new Map(lessons.map(lesson => [lesson.id, lesson.title]));
  return [
    ...lessons.flatMap(lesson => [
      row('Learn', lesson.title, 'Section overview', '#/' + lesson.id + '/1'),
      ...lesson.steps.map((step, index) => row('Learn', step.title, lesson.title,
        '#/' + lesson.id + '/' + (index + 1), [lesson.title, step.short, ...step.body].join(' '))),
    ]),
    ...data.theory.flatMap(module => module.topics.map(topic => row('Theory', topic.title, module.title,
      '#/practice/theory/' + module.id + '/' + topic.id, [module.title, ...(topic.body ?? [])].join(' ')))),
    ...[...data.labs, ...legacy.labs].map(lab => row('Lab', lab.title, titles.get(lab.topic),
      labAddress(lab.id, { topic: lab.topic }), [titles.get(lab.topic), lab.goal, lab.scenario, lab.level].join(' '))),
    ...[...data.projects, ...legacy.projects].map(project => row('Project', project.title, project.level,
      '#/practice/projects/' + project.id, [project.scenario, ...(project.skills ?? [])].join(' '))),
    ...data.quiz.map(bank => row('Quiz', titles.get(bank.topic), bank.questions.length + ' questions',
      '#/practice/quiz/' + bank.topic)),
  ];
}

export function guideSearchIndex(lessons, guides) {
  return lessons.flatMap(lesson => guides.partsFor(lesson.id).flatMap(part => part.topics.map(topic =>
    row('Theory', topic.title, lesson.title, '#/practice/theory/' + topic.route, lesson.title + ' ' + part.title))));
}

export function rankCourseSearch(entries, query) {
  const phrase = normalized(query);
  if (!phrase) return entries.filter(item => item.meta === 'Section overview').slice(0, 10);
  const words = phrase.split(' ');
  return entries.flatMap(item => {
    const context = item.name + ' ' + item.context;
    if (!words.every(word => context.includes(word))) return [];
    const exact = item.name === phrase ? 160 : item.name.startsWith(phrase) ? 110 : item.name.includes(phrase) ? 75 : 0;
    const titleWords = words.filter(word => item.name.split(' ').includes(word)).length;
    const score = exact + titleWords * 14 + Number(item.context.includes(phrase)) * 7 + Math.max(0, 10 - item.name.length / 6);
    return [{ item, score }];
  }).sort((a, b) => b.score - a.score).slice(0, 18).map(({ item }) => item);
}

import { labAddress, practiceProgress } from '../../../shared/practice/model.js';
import { groupTopicLabs, labVariants, sectionLabProgress } from './topic-lab-groups.js';

export const activityLabel = title => ({ Learn: 'Lesson', Lab: 'Labs' })[title] ?? title;
const completedLabel = '✓ Completed';
const activity = (title, href, { done = false, started = false, detail, status, count, total } = {}) => ({
  title, href, count, total, done: Boolean(href && done), started: Boolean(href && started), detail,
  status: href ? status ?? (done ? completedLabel : started ? detail ?? 'Started' : 'Not started') : 'Not available',
});

export function sectionJourney(lesson, { store, learnProgress, data, legacy, guides, labDetails }) {
  const { id, title, steps } = lesson;
  const progress = practiceProgress(store);
  const reached = learnProgress.reached(id);
  const position = Math.max(1, Math.min(steps.length, store.get('learn-position:' + id, reached) + 1));
  const theory = store.get('theory-module:' + id, null);
  const module = data.theory.find(module => module.id === id);
  const routes = new Set([...module?.topics.map(topic => id + '/' + topic.id) ?? [],
    ...guides?.partsFor(id).flatMap(part => part.topics.map(topic => topic.route)) ?? []]);
  const read = progress.read().filter(route => routes.has(route)).length;
  const theoryStarted = Boolean(theory || read || progress.read().some(route => route.startsWith(id + '/')));
  const labRecords = progress.labs();
  const labs = [...data.labs, ...legacy.labs].filter(lab => lab.topic === id && !lab.brief);
  const recentLab = store.get('journey-lab:' + id, null);
  const details = labDetails?.get(id);
  const groups = groupTopicLabs(labs, details ?? [], lesson);
  const { total, completed } = sectionLabProgress(groups, labRecords);
  const unfinished = groups.flatMap(group => labVariants(group.labs))
    .filter(variants => !variants.some(lab => labRecords[lab.id]?.completed)).flat();
  const nextLab = unfinished.find(lab => lab.id === recentLab)
    ?? unfinished.find(lab => lab.id === module?.guidedLab)
    ?? unfinished[0] ?? labs.find(lab => lab.id === recentLab) ?? labs[0];
  const quiz = progress.quiz()[id];
  const bank = data.quiz.find(bank => bank.topic === id && bank.questions.length);
  const attempt = store.get('quiz-attempt:' + id, null);
  const attemptSize = Array.isArray(attempt?.queue) ? attempt.queue.length : 0;
  const question = attemptSize && Number.isInteger(attempt.cursor) ? Math.min(attemptSize, Math.max(1, attempt.cursor + 1)) : 0;
  const score = quiz?.total > 0 ? Math.round(100 * quiz.correct / quiz.total) : null;
  const passed = quiz?.total > 0 && quiz.correct / quiz.total >= .7;
  const project = data.projects.find(project => !project.extra && project.sections?.includes(id));
  const checks = store.get('project-checks', {})?.[project?.id];
  const milestoneCount = project?.requirements?.length ?? 0;
  const checked = project?.requirements?.filter((_, index) => Array.isArray(checks) && checks.includes(index)).length ?? 0;
  const projectState = project && progress.projects()[project.id];
  const activities = [
    activity('Learn', steps.length && '#/' + id + '/' + position, {
      done: reached >= steps.length - 1, started: reached >= 0, detail: 'Step ' + position + ' of ' + steps.length,
    }),
    activity('Theory', module && routes.size && '#/practice/theory/' + (theory || id), {
      done: Boolean(guides && routes.size && read === routes.size), started: theoryStarted,
      count: guides ? read : undefined, total: guides ? routes.size : undefined,
      detail: guides ? read + ' of ' + routes.size + ' pages' : undefined,
    }),
    activity('Lab', nextLab && labAddress(nextLab.id, { topic: id }), {
      done: Boolean(details && total && completed === total),
      started: Boolean(recentLab || labs.some(lab => labRecords[lab.id]?.started || labRecords[lab.id]?.completed)),
      count: details ? completed : undefined, total: details ? total : undefined,
      detail: details && completed ? completed + ' of ' + total + ' labs' : undefined,
    }),
    activity('Quiz', bank && '#/practice/quiz/' + id, {
      done: passed, started: Boolean(question || score !== null),
      status: passed ? '✓ Passed · ' + score + '%' : question ? 'Question ' + question + ' of ' + attemptSize
        : score !== null ? 'Retry · Best ' + score + '%' : undefined,
    }),
    activity('Project', project && '#/practice/projects/' + project.id + '?topic=' + id, {
      done: projectState === 'done' || Boolean(milestoneCount && checked === milestoneCount),
      started: Boolean(checked || projectState === 'in-progress'),
      count: checked, total: milestoneCount,
      detail: checked + ' of ' + milestoneCount + ' milestones',
    }),
  ];
  return { id, title, activities, available: activities.filter(item => item.href).length, done: activities.filter(item => item.done).length };
}

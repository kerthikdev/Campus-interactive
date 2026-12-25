import { esc, labAddress } from '../../../shared/practice/model.js';
import './journey.css';
import { groupTopicLabs, labVariants } from './topic-lab-groups.js';

import { activityLabel, sectionJourney } from './journey-progress.js';
export { sectionJourney };

export function referenceCells(section, current) {
  const order = ['Learn', 'Theory', 'Lab', 'Project', 'Quiz'];
  return order.map(mode => {
    const item = section.activities.find(activity => activity.title === mode);
    const name = mode === 'Learn' ? mode : activityLabel(mode);
    const label = esc([section.title, name, item?.href ? item.status : 'Not available'].join(', '));
    return item?.href ? `<a class="journey__cell" href="${esc(item.href)}" aria-label="${label}"${mode === current ? ' aria-current="page"' : ''}>${name}</a>`
      : `<span class="journey__cell" aria-disabled="true" aria-label="${label}">${name}</span>`;
  }).join('');
}

export const overviewGroups = [[0, 'Foundations'], [3, 'Administration'], [9, 'Storage and networking'],
  [14, 'Automation and monitoring'], [18, 'Security and system'], [24, 'Tools and troubleshooting'], [27, 'Services and containers']];
export const overviewHref = id => '#/practice/section/' + id;
const percent = (count, total) => total ? Math.round(100 * count / total) : 0;

export function overviewSidebar(lessons, selected, context, phrase = '', mode, step = null) {
  const query = phrase.trim().toLowerCase();
  return lessons.map((lesson, index) => {
    if (!lesson.title.toLowerCase().includes(query)) return '';
    const group = !query && overviewGroups.find(([start]) => start === index);
    const activities = sectionJourney(lesson, context).activities;
    const href = activities.find(item => item.title === mode)?.href ?? (mode === 'Lab' ? labAddress(null, { topic: lesson.id }) : overviewHref(lesson.id));
    const tracked = activities.filter(activity => ['Theory', 'Lab', 'Project'].includes(activity.title));
    const total = tracked.reduce((sum, item) => sum + (item.total ?? 0), 0);
    const done = tracked.reduce((sum, item) => sum + (item.done ? item.total ?? 0 : item.count ?? 0), 0);
    return `${group ? `<div class="overview-sidebar__group">${group[1]}</div>` : ''}
      <a class="overview-sidebar__item" href="${esc(href)}"${lesson.id === selected ? ' aria-current="page"' : ''}>
        <span>${String(index + 1).padStart(2, '0')}</span><strong>${esc(lesson.title)}</strong>
        ${tracked.some(item => item.started || item.done) ? `<small>${percent(done, total)}%</small>` : ''}
      </a>${step !== null && lesson.id === selected && !query ? `<details class="overview-sidebar__steps" ${context.store.get('section-steps-open', true) ? 'open' : ''}>
        <summary>Lesson steps</summary>
        ${lesson.steps.map((item, index) => `<a href="#/${lesson.id}/${index + 1}"${index === step ? ' aria-current="step"' : ''}>${index + 1}. ${esc(item.title)}</a>`).join('')}
      </details>` : ''}`;
  }).join('') || '<p role="status">No section found.</p>';
}

function displayRange(items, size) {
  const next = items.findIndex(item => !item.done);
  const start = Math.max(0, Math.min(next < 0 ? items.length - size : next - 1, items.length - size));
  return { next, start, items: items.slice(start, start + size) };
}

function card({ key, title, note, items, activity, action, all, allHref, nextHref, noun }) {
  const count = activity.count ?? 0;
  const total = activity.total ?? 0;
  const list = size => {
    const range = displayRange(items, size);
    return `<ol class="overview-card__items overview-card__items--${size}">${range.items.map((item, i) => {
      const index = range.start + i;
      return `<li><a href="${esc(item.href)}" class="${item.done ? 'is-done' : index === range.next ? 'is-next' : ''}">
        <span class="overview-card__step">${item.done ? '✓' : index + 1}</span><span>${esc(item.title)}</span><span aria-hidden="true">›</span>
      </a></li>`;
    }).join('')}</ol>`;
  };
  return `<section class="overview-card overview-card--${key}">
    <header><h2>${title}</h2><strong>${activity.done ? '✓ Complete' : total ? count ? count + ' / ' + total : total + ' ' + noun : 'Unavailable'}</strong>
      <p>${esc(note)}</p><progress max="${total || 1}" value="${activity.done ? total : count}" aria-label="${title} progress"></progress></header>
    ${items.length ? list(6) + list(3) : '<p class="overview-card__empty">No items are available in this section.</p>'}
    <footer>${nextHref ? `<a class="btn" href="${esc(nextHref)}">${action} →</a>` : ''}
      ${allHref ? `<a href="${esc(allHref)}">${all}</a>` : ''}</footer>
  </section>`;
}

export function practiceRows(lesson, context, section = sectionJourney(lesson, context)) {
  const { store, data, legacy, guides } = context;
  const { id } = lesson;
  const [, theory, labs, quiz, project] = section.activities;
  const module = data.theory.find(module => module.id === id);
  const seen = new Set(store.get('theory-read', []));
  const parts = [...(guides?.partsFor(id) ?? []), {
    title: 'Interactive lesson notes',
    topics: module?.topics.map(topic => ({ ...topic, route: id + '/' + topic.id })) ?? [],
  }].filter(part => part.topics.length);
  const partRows = parts.map(part => ({
    title: part.title, done: part.topics.every(topic => seen.has(topic.route)),
    href: '#/practice/theory/' + (part.topics.find(topic => !seen.has(topic.route)) ?? part.topics[0]).route,
  }));
  const labRecords = store.get('lab-progress', {});
  const labEntries = [...data.labs, ...legacy.labs].filter(lab => lab.topic === id && !lab.brief);
  const groups = groupTopicLabs(labEntries, context.labDetails.get(id) ?? [], lesson);
  const labRows = groups.flatMap(group => labVariants(group.labs).map(variants => {
    const completed = variants.find(lab => labRecords[lab.id]?.completed);
    const started = variants.find(lab => labRecords[lab.id]?.started);
    const lab = completed ?? started ?? variants[0];
    return { step: group.step, section: group.title, started: Boolean(started), title: lab.title, href: labAddress(lab.id, { topic: id }), done: Boolean(completed), recommended: variants.some(item => item.id === module?.guidedLab) };
  })).sort((a, b) => Number(b.recommended) - Number(a.recommended));
  const projectData = data.projects.find(project => !project.extra && project.sections?.includes(id));
  const checks = store.get('project-checks', {})?.[projectData?.id] ?? [];
  const projectRows = (projectData?.requirements ?? []).map((title, i) => ({
    title, done: project.done || checks.includes(i), href: project.href + '&milestone=' + (i + 1),
  }));
  const pages = new Map();
  for (const part of parts) {
    for (const topic of part.topics) {
      pages.set(topic.route, {title:topic.title || topic.name || part.title, href:'#/practice/theory/'+topic.route, done:seen.has(topic.route)});
    }
  }
  return {partRows, labRows, projectRows, projectData, groups: [
    {key:'theory', title:'Theory', rows:[...pages.values()], activity:theory},
    {key:'labs', title:'Labs', rows:labRows, activity:labs},
    {key:'project', title:'Project', note:projectData?.title, rows:projectRows, activity:project},
    ...(quiz.href ? [{key:'quiz', title:'Quiz', rows:[{title:lesson.title+' quiz',href:quiz.href,done:quiz.done}], activity:quiz}] : []),
  ]};
}

export function renderJourney(box, topic, lessons, context) {
  const { store, data, legacy, guides } = context;
  const lesson = lessons.find(lesson => lesson.id === topic) ?? lessons[0];
  const { id, title } = lesson;
  const index = lessons.indexOf(lesson);
  const section = sectionJourney(lesson, context);
  const [learn, theory, labs, quiz, project] = section.activities;
  const {partRows, labRows, projectRows, projectData} = practiceRows(lesson, context, section);
  const next = rows => rows.find(item => !item.done) ?? rows[0];
  const recent = [store.get('overview-recent:' + id, null), ...store.get('journey-recent', [])];
  const saved = recent.find(item => item?.section === id && ['Theory', 'Lab', 'Project'].includes(item.mode)
    && (item.mode === 'Theory' || item.position !== item.mode));
  const resumedMilestone = saved?.mode === 'Project' && new URLSearchParams(saved.href.split('?')[1]).get('milestone');
  const resume = saved ? {
    title: activityLabel(saved.mode) + ' · ' + (saved.mode === 'Theory' ? store.get('theory-position-title:' + id, saved.position)
      : saved.mode === 'Project' && resumedMilestone ? projectRows[Number(resumedMilestone) - 1]?.title ?? saved.position : saved.position),
    href: saved.mode === 'Theory' ? theory.href : saved.href,
  } : next(partRows) && { title: 'Theory · ' + next(partRows).title, href: next(partRows).href };
  const sectionLink = (other, label) => other ? `<a href="${overviewHref(other.id)}">${label}</a>` : `<span aria-disabled="true">${label}</span>`;
  box.innerHTML = `<section class="overview" aria-labelledby="overview-title">
    <header class="overview__header"><div><div class="eyebrow">Section ${index + 1} of ${lessons.length} · ${overviewGroups.findLast(([start]) => start <= index)[1]}</div>
      <h1 id="overview-title">${esc(title)}</h1></div>
      <nav class="overview__arrows" aria-label="Adjacent sections">${sectionLink(lessons[index - 1], '← Previous')}${sectionLink(lessons[index + 1], 'Next →')}</nav>
    </header>
    ${resume?.href ? `<div class="overview__resume"><div><small>${saved ? 'Continue where you left off' : 'Start here'}</small><strong>${esc(resume.title)}</strong></div>
      <a class="btn" href="${esc(resume.href)}">${saved ? 'Resume' : 'Start'} →</a></div>` : ''}
    <div class="overview__cards">
      ${card({ key: 'theory', title: 'Theory', note: 'Understand the concept first', activity: theory, items: partRows,
        action: theory.done ? 'Review theory' : theory.started ? 'Continue reading' : 'Read theory', noun: 'pages',
        all: 'All pages', allHref: theory.href && theory.href + '?contents=1', nextHref: next(partRows)?.href })}
      ${card({ key: 'labs', title: 'Labs', note: 'Practise commands in the browser', activity: labs, items: labRows,
        action: labs.done ? 'Review labs' : labs.started ? 'Next lab' : 'Start first lab', noun: 'labs',
        all: 'All ' + (labs.total ?? 0) + ' labs', allHref: labs.href && labAddress(null, { topic: id }), nextHref: next(labRows)?.href })}
      ${card({ key: 'project', title: 'Project', note: projectData ? [projectData.title, projectData.level].filter(Boolean).join(' · ') : 'No project is available',
        activity: project, items: projectRows, action: project.done ? 'Review project' : project.started ? 'Continue project' : 'Open project', noun: 'milestones',
        all: 'All projects', allHref: '#/practice/projects?topic=' + id, nextHref: project.started && !project.done ? next(projectRows)?.href : project.href })}
    </div>
    <nav class="overview__also" aria-label="Other section activities">Also in this section:
      ${learn.href ? `<a href="${esc(learn.href)}">Interactive lesson</a>` : ''}
      ${quiz.href ? `<a href="${esc(quiz.href)}">Take quiz</a>` : ''}
    </nav>
  </section>`;
}

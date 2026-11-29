import { esc, labAddress, projectStatus } from '../../../shared/practice/model.js';
import './catalog.css';

export const statusLabels = { 'not-started': 'Not started', 'in-progress': 'In progress', done: 'Done' };
const statusIcons = { 'not-started': '○', 'in-progress': '◐', done: '✓' };
export const statusText = status => `<span class="practice-catalog__status" data-state="${status}">
  <span aria-hidden="true">${statusIcons[status]}</span> ${statusLabels[status]}</span>`;
const action = (href, label, title, primary = false) => `<a class="btn btn--sm${primary ? ' btn--primary' : ''}" href="${esc(href)}" aria-label="${esc(label + ' ' + title)}">${label} <span aria-hidden="true">→</span></a>`;
const isComplete = saved => saved?.completed === true;
const formatLevel = level => level === 'hard' ? 'Hard' : level;

export function meter(value, total, name, unit) {
  if (!total) return '';
  return `<div class="practice-catalog__meter">
    <progress value="${value}" max="${total}" aria-label="${esc(name + ' progress')}"></progress>
    <small>${value} / ${total} ${unit}</small>
  </div>`;
}

function labCatalog({ labs, topicTitles, labCounts, progress, store }) {
  const records = progress.labs();
  const eligible = labs.filter(lab => !lab.brief);
  const byTopic = new Map();
  for (const lab of eligible) {
    if (!byTopic.has(lab.topic)) byTopic.set(lab.topic, []);
    byTopic.get(lab.topic).push(lab);
  }
  const rows = [...topicTitles].map(([id, title], index) => {
    const items = byTopic.get(id) ?? [];
    const done = items.filter(lab => isComplete(records[lab.id])).length;
    const status = done && done === items.length ? 'done'
      : items.some(lab => records[lab.id]?.started || isComplete(records[lab.id])) ? 'in-progress' : 'not-started';
    return { id, title, number: index + 1, count: labCounts.get(id), done, status };
  });
  const recent = store.get('practice-last-lab', null);
  const last = eligible.find(lab => lab.id === recent?.id && lab.topic === recent?.topic);
  const resume = last && !isComplete(records[last.id]) ? last
    : [...Object.keys(records)].reverse().map(id => eligible.find(lab => lab.id === id))
      .find(lab => lab && records[lab.id]?.started && !isComplete(records[lab.id]));
  const total = rows.reduce((n, row) => n + row.count, 0);
  const finished = rows.reduce((n, row) => n + row.done, 0);
  return {
    title: 'Lab topics', subtitle: 'Browse labs by Linux section.',
    rows, metric: `${finished} / ${total} labs done`,
    resume: resume && `<aside class="card practice-catalog__resume" aria-labelledby="practice-resume-title">
      <div><h3 id="practice-resume-title">Continue where you left off</h3>
        <strong>${esc(resume.title)}</strong><p>${esc(topicTitles.get(resume.topic))}</p></div>
      ${action(labAddress(resume.id, { topic: resume.topic }), 'Continue lab', resume.title, true)}
    </aside>`,
    render: items => grid(items.map(row => `<article class="card practice-catalog__card">
      <div class="practice-catalog__card-top"><span class="practice-catalog__number" aria-label="Section ${row.number}">${String(row.number).padStart(2, '0')}</span>${row.count ? statusText(row.status) : '<span class="practice-catalog__status">No labs yet</span>'}</div>
      <h3>${esc(row.title)}</h3>
      <div class="practice-catalog__card-bottom">
        ${meter(row.done, row.count, row.title, row.count === 1 ? 'lab done' : 'labs done')}
        ${action(labAddress(null, { topic: row.id }), !row.count ? 'View topic' : row.status === 'done' ? 'Review' : row.status === 'in-progress' ? 'Continue' : 'Start', row.title)}
      </div>
    </article>`)),
  };
}

function projectCatalog({ projects, progress, store }) {
  const saved = progress.projects();
  const labs = progress.labs();
  const checks = store.get('project-checks', {}) ?? {};
  const rows = projects.map(project => {
    const stages = project.stages ?? [];
    const checked = new Set(Array.isArray(checks[project.id]) ? checks[project.id] : []);
    const requirements = project.requirements ?? [];
    const stageProgress = stages.length > 0;
    return {
      ...project,
      status: projectStatus(project, saved, labs),
      mini: project.id.startsWith('mp_'),
      done: stageProgress ? stages.filter(({ id, goal }) =>
        goal == null ? isComplete(labs[id]) : labs[id]?.goals?.[goal]).length
        : requirements.filter((_, index) => checked.has(index)).length,
      total: stageProgress ? stages.length : requirements.length,
      unit: stageProgress ? 'labs done' : 'requirements checked',
    };
  });
  const projectCard = row => `<article class="card practice-catalog__card practice-catalog__project">
    <div class="practice-catalog__card-top">
      <div class="practice-catalog__tags">${[formatLevel(row.level), row.minutes && row.minutes + ' min'].filter(Boolean).map(label => `<span>${esc(label)}</span>`).join('')}</div>
      ${statusText(row.status)}
    </div>
    <h4>${esc(row.title)}</h4>
    ${row.scenario ? `<p class="practice-catalog__scenario">${esc(row.scenario)}</p>` : ''}
    ${Array.isArray(row.skills) && row.skills.length ? `<ul class="practice-catalog__skills" aria-label="Skills">${row.skills.map(skill => `<li>${esc(skill)}</li>`).join('')}</ul>` : ''}
    <div class="practice-catalog__card-bottom">
      ${meter(row.done, row.total, row.title, row.unit)}
      ${action('#/practice/projects/' + row.id, row.status === 'done' ? 'Review' : row.status === 'in-progress' ? 'Continue' : 'Open project', row.title)}
    </div>
  </article>`;
  return {
    title: 'Projects', subtitle: 'Apply Linux skills to practical scenarios.',
    rows, levels: [...new Set(rows.map(row => row.level).filter(Boolean))],
    metric: `${rows.filter(row => row.status === 'done').length} / ${rows.length} projects done`,
    render: items => [
      ['Guided projects', row => Array.isArray(row.guidance)],
      ['Projects and capstones', row => !row.guidance && !row.mini],
      ['Mini projects', row => row.mini],
    ].map(([title, include]) => {
      const group = items.filter(include);
      return group.length ? `<section class="practice-catalog__group"><h3>${title} <span>${group.length}</span></h3>${grid(group.map(projectCard))}</section>` : '';
    }).join(''),
  };
}

function quizCatalog({ banks, topicTitles, progress }) {
  const saved = progress.quiz();
  const rows = [{ topic: 'all', questions: banks.flatMap(bank => bank.questions).slice(0, 12) }, ...banks]
    .map(({ topic, questions }) => {
      const score = saved[topic]?.total ? Math.round(100 * saved[topic].correct / saved[topic].total) : null;
      return { id: topic, title: topic === 'all' ? 'Whole course quiz' : topicTitles.get(topic),
        score, count: questions.length, status: score === null ? 'not-started' : score >= 70 ? 'done' : 'in-progress' };
    });
  return {
    title: 'Quizzes', subtitle: 'Check what you remember. The pass mark is 70%.',
    rows, metric: `${rows.filter(row => row.status === 'done').length} / ${rows.length} passed`,
    render: items => grid(items.map(row => `<article class="card practice-catalog__card">
      <div class="practice-catalog__card-top"><span>${row.count} questions</span>${statusText(row.status)}</div>
      <h3>${esc(row.title)}</h3>
      <div class="practice-catalog__card-bottom"><span>${row.score === null ? 'No attempt yet' : 'Best ' + row.score + '%'}</span>
        ${action('#/practice/quiz/' + row.id, row.score === null ? 'Start quiz' : 'Try again', row.title)}</div>
    </article>`)),
  };
}

const grid = cards => `<div class="practice-catalog__grid">${cards.join('')}</div>`;

export function renderPracticeCatalog(kind, box, context) {
  const catalog = { labs: labCatalog, projects: projectCatalog, quiz: quizCatalog }[kind](context);
  const itemName = { labs: 'lab topics', projects: 'projects', quiz: 'quizzes' }[kind];
  box.innerHTML = `<section class="practice-catalog" aria-labelledby="practice-catalog-title">
    <header class="practice-catalog__header">
      <div><h2 id="practice-catalog-title">${catalog.title}</h2><p>${catalog.subtitle}</p></div>
      <p class="practice-catalog__metric">${catalog.metric}</p>
    </header>
    ${catalog.resume || ''}
    <div class="card practice-catalog__filters">
      <label><span id="practice-catalog-search-label">Search ${itemName}</span><input aria-labelledby="practice-catalog-search-label" type="search" data-catalog-query placeholder="${kind === 'labs' ? 'Search by topic' : 'Search by title or scenario'}"></label>
      ${catalog.levels?.length ? `<label><span id="practice-catalog-level-label">Difficulty</span><select aria-labelledby="practice-catalog-level-label" data-catalog-level><option value="">All difficulties</option>
        ${catalog.levels.map(level => `<option value="${esc(level)}">${esc(formatLevel(level))}</option>`).join('')}</select></label>` : ''}
      <label><span id="practice-catalog-status-label">Status</span><select aria-labelledby="practice-catalog-status-label" data-catalog-status><option value="">All statuses</option>
        ${Object.entries(statusLabels).map(([id, label]) => `<option value="${id}">${label}</option>`).join('')}</select></label>
      <button type="button" class="btn btn--sm" data-catalog-clear hidden>Clear filters</button>
    </div>
    <p role="status" class="practice-catalog__results" data-catalog-count></p>
    <div data-catalog-results></div>
  </section>`;
  const query = box.querySelector('[data-catalog-query]');
  const status = box.querySelector('[data-catalog-status]');
  const level = box.querySelector('[data-catalog-level]');
  const clear = box.querySelector('[data-catalog-clear]');
  const count = box.querySelector('[data-catalog-count]');
  const results = box.querySelector('[data-catalog-results]');
  const update = () => {
    const phrase = query.value.trim().toLowerCase();
    const rows = catalog.rows.filter(row =>
      (!status.value || (row.count !== 0 && row.status === status.value)) &&
      (!level?.value || row.level === level.value) &&
      (!phrase || [row.title, row.scenario, ...(Array.isArray(row.skills) ? row.skills : [])]
        .join(' ').toLowerCase().includes(phrase)));
    clear.hidden = !query.value && !status.value && !level?.value;
    count.textContent = `${rows.length} of ${catalog.rows.length} ${itemName}`;
    results.innerHTML = rows.length ? catalog.render(rows)
      : '<div class="card practice-catalog__empty"><h3>No matches</h3><p>Try another search or clear the filters.</p></div>';
  };
  query.addEventListener('input', update);
  status.addEventListener('change', update);
  level?.addEventListener('change', update);
  clear.addEventListener('click', () => {
    query.value = status.value = '';
    if (level) level.value = '';
    update();
    query.focus();
  });
  update();
}

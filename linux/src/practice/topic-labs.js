import { esc, labAddress } from '../../../shared/practice/model.js';
import { meter, statusLabels, statusText } from './catalog.js';
import { groupTopicLabs, labVariants, sectionLabProgress } from './topic-lab-groups.js';
import './topic-labs.css';

import { loadTopicLabDetails } from './topic-lab-details.js';
const typeLabel = type => type.charAt(0).toUpperCase() + type.slice(1);
const topicHref = id => labAddress(null, { topic: id });
const groupId = step => 'topic-lab-group-' + step;
const options = (values, label = value => value) => values.map(value =>
  `<option value="${esc(value)}">${esc(label(value))}</option>`).join('');

export async function renderTopicLabs(box, { topic, labs, step, progress, store, lesson, number, previous, next }) {
  const details = await loadTopicLabDetails(topic);
  if (!box.isConnected || box.closest('[hidden]')) return;
  const records = progress.labs();
  const stateOf = lab => records[lab.id]?.completed ? 'done' : records[lab.id]?.started ? 'in-progress' : 'not-started';
  const complete = items => items.filter(lab => stateOf(lab) === 'done').length;
  const groups = groupTopicLabs(labs, details, lesson);
  const sectionProgress = sectionLabProgress(groups, records);
  const ordered = groups.flatMap(group => group.labs);
  const requested = groups.find(group => group.step === step);
  const visibleGroups = requested ? [requested] : groups;
  const visibleLabs = visibleGroups.flatMap(group => group.labs);
  const recommended = visibleLabs.filter(lab => lab.type === 'guided').slice(0, 3);
  const recommendedIds = new Set(recommended.map(lab => lab.id));
  const numbers = new Map(ordered.map((lab, index) => [lab.id, index + 1]));
  const recent = store.get('practice-last-lab', null);
  const unfinished = ordered.filter(lab => !lab.brief && stateOf(lab) !== 'done');
  const nextLab = unfinished.find(lab => lab.id === recent?.id) ?? unfinished.find(lab => stateOf(lab) === 'in-progress') ?? unfinished[0];
  const levels = [...new Set(ordered.map(lab => lab.level).filter(Boolean))];
  const types = [...new Set(visibleLabs.map(lab => lab.type))];
  const filterLevels = levels.filter(level => visibleLabs.some(lab => lab.level === level));
  const stateKey = 'practice-topic-list:' + topic;
  const saved = store.get(stateKey, {}) ?? {};
  const initialGroup = (groups.find(group => group.step === step) ??
    groups.find(group => group.labs.some(lab => stateOf(lab) !== 'done')) ?? groups[0])?.step;
  const open = new Set(saved.open ?? [initialGroup]);
  if (requested) open.add(requested.step);

  box.innerHTML = `<section class="practice-catalog topic-labs" aria-labelledby="topic-labs-title">
    <a class="topic-labs__back" href="#/practice/lab">← All lab topics</a>
    <header class="topic-labs__header">
      <div><p class="topic-labs__number">Section ${String(number).padStart(2, '0')}</p>
        <h2 id="topic-labs-title">${esc(lesson.title)}</h2>
        ${meter(sectionProgress.completed, sectionProgress.total, lesson.title, 'labs done')}
        <p class="topic-labs__levels">${levels.map(level => `${esc(level)} · ${ordered.filter(lab => lab.level === level).length}`).join('  /  ')}</p>
      </div>
      <nav aria-label="Topic actions">
        ${nextLab ? `<a class="btn btn--primary btn--sm" href="${esc(labAddress(nextLab.id, { topic }))}">Continue lab <span aria-hidden="true">→</span></a>` : ''}
        <a class="btn btn--sm" href="#/${esc(topic)}/1">Learn</a>
        <a class="btn btn--sm" href="#/practice/theory/${esc(topic)}">Theory</a>
      </nav>
    </header>
    ${step && ordered.length ? `<p class="topic-labs__step-note">${requested ? 'Practice linked to step ' + step : 'No labs linked to this step. Showing all labs.'} <a href="${esc(topicHref(topic))}">Show all topic labs</a></p>` : ''}
    ${recommended.length ? `<section class="card topic-labs__recommended" aria-label="Recommended order">
      <h3>Recommended order</h3><ol>${recommended.map(lab => `<li>
        <a href="${esc(labAddress(lab.id, { topic }))}">${esc(lab.title)}</a> ${statusText(stateOf(lab))}
      </li>`).join('')}</ol></section>` : ''}
    ${ordered.length ? `<div class="topic-labs__toolbar">
      <div class="card practice-catalog__filters">
        <label><span>Search labs</span><input type="search" aria-label="Search labs" placeholder="Title or goal"></label>
        ${filterLevels.length ? `<label><span>Level</span><select aria-label="Level" data-filter="level"><option value="">All levels</option>${options(filterLevels)}</select></label>` : ''}
        <label><span>Status</span><select aria-label="Status" data-filter="status"><option value="">Any status</option>${options(Object.keys(statusLabels), value => statusLabels[value])}</select></label>
        <label><span>Type</span><select aria-label="Type" data-filter="type"><option value="">All types</option>${options(types, typeLabel)}</select></label>
        <button type="button" class="btn btn--sm" data-clear hidden>Clear filters</button>
      </div>
      <label class="topic-labs__mobile-jump">Jump to subtopic<select aria-label="Jump to subtopic"><option value="">Choose a subtopic</option></select></label>
      <p role="status" class="practice-catalog__results"></p>
    </div>
    <div class="topic-labs__layout"><nav class="card topic-labs__index" aria-label="Subtopics"></nav><div class="topic-labs__groups"></div></div>`
    : `<div class="card practice-catalog__empty"><h3>No labs for this topic yet</h3><p><a href="#/${esc(topic)}/1">Open the lesson</a></p></div>`}
    <nav class="topic-labs__pager" aria-label="Adjacent lab topics">
      ${previous ? `<a class="btn btn--sm" href="${esc(topicHref(previous.id))}">← ${esc(previous.title)}</a>` : ''}
      ${next ? `<a class="btn btn--sm" href="${esc(topicHref(next.id))}">${esc(next.title)} →</a>` : ''}
    </nav>
  </section>`;
  if (!ordered.length) return;

  const search = box.querySelector('input[type=search]');
  const filters = [...box.querySelectorAll('[data-filter]')];
  const index = box.querySelector('.topic-labs__index');
  const mobile = box.querySelector('.topic-labs__mobile-jump select');
  const results = box.querySelector('.topic-labs__groups');
  const counter = box.querySelector('[role=status]');
  const clear = box.querySelector('[data-clear]');
  search.value = saved.search ?? '';
  for (const select of filters) select.value = saved[select.dataset.filter] ?? '';
  const save = () => store.set(stateKey, { search: search.value, open: [...open],
    ...Object.fromEntries(filters.map(select => [select.dataset.filter, select.value])) });

  function jump(value) {
    const group = results.querySelector('#' + groupId(value));
    if (!group) return;
    group.open = true;
    group.scrollIntoView({ block: 'start' });
    group.querySelector('summary').focus({ preventScroll: true });
  }
  mobile.addEventListener('change', () => { if (mobile.value) jump(mobile.value); mobile.value = ''; });
  index.addEventListener('click', event => {
    const button = event.target.closest('[data-jump]');
    if (button) jump(button.dataset.jump);
  });
  const renderedOpen = new WeakMap();
  results.addEventListener('toggle', event => {
    const group = event.target;
    if (!group.matches('details[data-step]') || renderedOpen.get(group) === group.open) return;
    renderedOpen.set(group, group.open);
    const value = Number(group.dataset.step);
    if (group.open) open.add(value);
    else open.delete(value);
    save();
  }, true);

  function update() {
    const phrase = search.value.trim().toLowerCase();
    const values = Object.fromEntries(filters.map(select => [select.dataset.filter, select.value]));
    const active = Boolean(phrase || Object.values(values).some(Boolean));
    const shown = visibleGroups.map(group => ({ ...group, matches: group.labs.filter(lab =>
      (!values.level || values.level === lab.level) &&
      (!values.type || values.type === lab.type) &&
      (!values.status || values.status === stateOf(lab)) &&
      (!phrase || [lab.title, lab.description].join(' ').toLowerCase().includes(phrase)),
    ) })).filter(group => group.matches.length);
    counter.textContent = `${shown.reduce((sum, group) => sum + group.matches.length, 0)} of ${visibleLabs.length} labs`;
    clear.hidden = !active;
    index.hidden = !shown.length;
    index.innerHTML = '<strong>Subtopics</strong>' + shown.map(group =>
      `<button type="button" data-jump="${group.step}">${esc(group.title)} <small>${complete(group.labs)}/${group.labs.length}</small></button>`).join('');
    mobile.innerHTML = '<option value="">Choose a subtopic</option>' + shown.map(group =>
      `<option value="${group.step}">${esc(group.title)}</option>`).join('');
    mobile.disabled = !shown.length;
    const row = lab => {
      const state = stateOf(lab);
      return `<li><a class="topic-labs__entry" href="${esc(labAddress(lab.id, { topic }))}">
        <span class="topic-labs__entry-number">${numbers.get(lab.id)}</span>
        <span class="topic-labs__entry-copy"><strong>${esc(lab.title)}</strong>${lab.description ? `<small>${esc(lab.description)}</small>` : ''}
          <span class="topic-labs__tags">${[lab.level, lab.minutes && lab.minutes + ' min', typeLabel(lab.type)].filter(Boolean).map(tag => `<span>${esc(tag)}</span>`).join('')}</span>
        </span><span class="topic-labs__entry-action">${statusText(state)}<strong>${state === 'done' ? 'Review' : state === 'in-progress' ? 'Continue' : 'Start'} →</strong></span>
      </a></li>`;
    };
    function entries(items) {
      return `<ul>${labVariants(items).map(labs => labs.length === 1 ? row(labs[0]) : `<li>
        <details class="topic-labs__variants"${active ? ' open' : ''}><summary>${esc(labs[0].title)} · ${labs.length} versions</summary>
          <ul>${labs.map(row).join('')}</ul></details>
      </li>`).join('')}</ul>`;
    }
    results.innerHTML = shown.length ? shown.map(group => {
      const main = active ? group.matches : group.matches.filter(lab => recommendedIds.has(lab.id));
      if (!main.length) main.push(...group.matches.slice(0, 3));
      const featured = new Set(labVariants(group.matches).filter(items => items.some(lab => main.includes(lab))).flat());
      const extra = group.matches.filter(lab => !featured.has(lab));
      return `<details class="card topic-labs__group" data-step="${group.step}" id="${groupId(group.step)}"${active || open.has(group.step) ? ' open' : ''}>
        <summary><span>${esc(group.title)}</span><small>${complete(group.labs)} / ${group.labs.length} done</small></summary>
        ${entries([...featured])}
        ${extra.length ? `<details class="topic-labs__drills"><summary>More drills (${extra.length})</summary>${entries(extra)}</details>` : ''}
      </details>`;
    }).join('') : '<div class="card practice-catalog__empty"><h3>No labs match your filters</h3><p>Try another search or clear the filters.</p></div>';
    for (const group of results.querySelectorAll('details')) renderedOpen.set(group, group.open);
  }
  search.addEventListener('input', () => { save(); update(); });
  for (const select of filters) select.addEventListener('change', () => { save(); update(); });
  clear.addEventListener('click', () => {
    search.value = '';
    for (const select of filters) select.value = '';
    save();
    update();
    search.focus();
  });
  update();
}

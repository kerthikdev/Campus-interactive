import syllabus from './syllabus.json';
import { store } from '../store.js';
import './bible.css';

const levels = ['Basics', 'Core', 'Advanced'];
const esc = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);
const topicId = (domain, index) => domain.number + ':' + index;
const startsGroup = (domain, index) => domain.topics[index].group &&
  domain.topics[index].group !== domain.topics[index - 1]?.group;

const extrasAt = (domain, index) => {
  const lines = domain.extras?.filter(line => line.at === index);
  return lines?.length ? `<li class="bible-source-note"><pre>${esc(lines.map(line => line.text).join('\n'))}</pre></li>` : '';
};

const courseHome = course => course.id === 'linux' ? '#/bible' : '#/bible/' + course.id;

export function renderBible(box, requested, courseId = 'linux') {
  const course = syllabus.find(item => item.id === courseId) ?? syllabus[0];
  const home = courseHome(course);
  const address = domain => home + '/' + domain.number;
  const key = 'bible-done:' + course.id;
  const total = course.domains.reduce((count, domain) => count + domain.topics.length, 0);
  const domain = course.domains.find(item => String(item.number) === requested);
  const persisted = store.get(key, []);
  const valid = new Set(course.domains.flatMap(item => item.topics.map((_, i) => topicId(item, i))));
  const done = new Set(Array.isArray(persisted) ? persisted.filter(id => valid.has(id)) : []);
  const finished = item => item.topics.filter((_, i) => done.has(topicId(item, i))).length;
  const domainLinks = () => course.domains.map(item => `<li><a href="${address(item)}"${item === domain ? ' aria-current="page"' : ''}>${item.number}. ${esc(item.title)}</a></li>`).join('');
  const next = course.domains.find(item => finished(item) < item.topics.length);
  box.innerHTML = `<section class="bible">
    <header class="bible-head">
      ${domain ? `<a class="bible-back" href="${home}">← Syllabus overview</a>` : ''}
      <div class="bible-head__row">
        <div>
          ${domain ? '' : '<p class="bible-head__label">DevOps Bible</p>'}
          <h1>${domain ? esc(domain.title) : esc(course.title)}</h1>
          <p>${domain ? `${esc(course.title)} · Domain ${domain.number} · ${domain.level}` : `Course ${course.number} of ${syllabus.length} · ${course.domains.length} domains`}</p>
        </div>
      </div>
      ${!domain ? `<div class="bible-progress">
        <div class="bible-progress__status">
          <label for="bible-course-progress">Course progress <strong>${done.size} of ${total} topics</strong></label>
          <progress id="bible-course-progress" max="${total}" value="${done.size}"></progress>
        </div>
        <a class="btn btn--primary btn--sm" href="${address(next ?? course.domains[0])}">${next ? done.size ? 'Continue' : 'Start syllabus' : 'Review syllabus'}</a>
      </div>` : ''}
      <div class="bible-actions bible-utilities">
        ${domain ? '<button class="btn btn--sm bible-open-domains">Domains</button>' : ''}
        <button class="bible-print">Print syllabus</button>
        <button class="bible-reset"${done.size ? '' : ' hidden'}>Reset progress</button>
        <small>Progress is saved in this browser.</small>
      </div>
    </header>
    <div class="bible-workspace">
      <nav class="bible-course-directory" aria-label="DevOps Bible courses">
        <h2>Courses <small>${syllabus.length}</small></h2>
        <ol>${syllabus.map(item => `<li><a href="${courseHome(item)}"${item === course ? ' aria-current="true"' : ''}>
          <span>${String(item.number).padStart(2, '0')}</span><strong>${esc(item.title)}</strong>
        </a></li>`).join('')}</ol>
      </nav>
      <div class="bible-syllabus">
    ${domain ? `<div class="bible-domain">
      <nav class="bible-domain-nav" aria-label="Domains"><ol>${domainLinks()}</ol></nav>
      <div>
      <p data-bible-count>${finished(domain)} of ${domain.topics.length} topics done</p>
      ${(course.id !== 'linux' || domain.number > 1) ? '<p>Topic links for this domain are pending review.</p>' : ''}
      ${domain.note ? `<p>${esc(domain.note)}</p>` : ''}
      <ol class="bible-topics">${domain.topics.map((topic, index) => `${extrasAt(domain, index)}<li>
        ${startsGroup(domain, index) ? `<h2 class="bible-topic-group">${esc(topic.group)}</h2>` : ''}
        <label><input type="checkbox" value="${topicId(domain, index)}"${done.has(topicId(domain, index)) ? ' checked' : ''}> <span>${esc(topic.title)}${topic.description ? `<small class="bible-topic-description">${esc(topic.description)}</small>` : ''}</span></label>
        <div class="bible-topic-links">${topic.links ? Object.entries(topic.links).map(([title, url]) => `<a class="btn btn--sm" href="${esc(url)}">${esc(title)}</a>`).join('') : '<small>Coming soon</small>'}</div></li>`).join('')}${extrasAt(domain, domain.topics.length)}</ol>
      <nav class="bible-actions bible-pager" aria-label="Adjacent domains">
        ${domain.number > 1 ? `<a class="btn btn--sm" href="${home}/${domain.number - 1}">← Previous domain</a>` : ''}
        ${domain.number < course.domains.length ? `<a class="btn btn--sm" href="${home}/${domain.number + 1}">Next domain →</a>` : ''}
      </nav></div>
    </div>
    <dialog class="card bible-drawer" aria-label="Domains"><form method="dialog"><button class="btn btn--sm">Close</button></form><ol>${domainLinks()}</ol></dialog>`
    : levels.filter(level => course.domains.some(item => item.level === level)).map(level => `<section class="bible-level"><h2>${level}</h2>
      <div class="bible-map">${course.domains.filter(item => item.level === level).map(item => `
        <a class="card bible-map-card" href="${address(item)}"><span>${String(item.number).padStart(2, '0')}</span>
        <strong>${esc(item.title)}</strong><small>${finished(item) === item.topics.length ? '✓ Completed' : finished(item) ? `${finished(item)} of ${item.topics.length} topics done` : `${item.topics.length} topics`}</small></a>`).join('')}</div></section>`).join('')}
      </div>
    </div>
    <section class="bible-print-sheet"><h1>DevOps Bible · ${esc(course.title)}</h1>
      ${course.domains.map(item => `<section><h2>${item.number}. ${esc(item.title)}</h2>${item.note ? `<p>${esc(item.note)}</p>` : ''}<ul>
      ${item.topics.map((topic, index) => `${extrasAt(item, index)}<li>${startsGroup(item, index) ? `<h3>${esc(topic.group)}</h3>` : ''}${esc(topic.title)}${topic.description ? ' — ' + esc(topic.description) : ''}</li>`).join('')}${extrasAt(item, item.topics.length)}</ul></section>`).join('')}
    </section>
  </section>`;
  const reset = box.querySelector('.bible-reset');
  const drawer = box.querySelector('.bible-drawer');
  box.querySelector('.bible-open-domains')?.addEventListener('click', () => drawer.showModal());
  drawer?.addEventListener('click', event => { if (event.target.closest('a')) drawer.close(); });
  box.querySelector('.bible-print').onclick = () => window.print();
  reset.onclick = () => {
    if (!confirm('Reset DevOps Bible progress?')) return;
    store.set(key, []);
    renderBible(box, requested, course.id);
    box.querySelector('.bible-print').focus();
  };
  for (const checkbox of box.querySelectorAll('.bible-topics input')) {
    checkbox.onchange = () => {
      if (checkbox.checked) done.add(checkbox.value);
      else done.delete(checkbox.value);
      store.set(key, [...done]);
      reset.hidden = !done.size;
      box.querySelector('[data-bible-count]').textContent = `${finished(domain)} of ${domain.topics.length} topics done`;
    };
  }
}

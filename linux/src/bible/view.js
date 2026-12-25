import syllabus from './syllabus.json';
import { store } from '../store.js';
import './bible.css';

const levels = ['Basics', 'Core', 'Intermediate', 'Advanced'];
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

function revealCurrentDomain(scroller) {
  const current = scroller.querySelector('[aria-current="page"]');
  if (!current || !scroller.clientHeight) return;
  const row = current.getBoundingClientRect();
  const viewport = scroller.getBoundingClientRect();
  if (row.top >= viewport.top && row.bottom <= viewport.bottom) return;
  scroller.scrollTop += row.top - viewport.top - (scroller.clientHeight - row.height) / 2;
}

function renderTopic(topic, id, done, hasLessons) {
  const links = Object.entries(topic.links ?? {});
  const [primary, ...additional] = links;
  const title = esc(topic.title);
  return `<label class="bible-topic-check" title="Mark topic done">
    <input type="checkbox" aria-label="Mark ${title} done" value="${id}"${done.has(id) ? ' checked' : ''}>
  </label>
  <div class="bible-topic-text">
    ${primary ? `<a class="bible-topic-title" href="${esc(primary[1])}">${title}<span aria-hidden="true"> ↗</span></a>` : `<span class="bible-topic-title">${title}</span>`}
    ${topic.description ? `<small class="bible-topic-description">${esc(topic.description)}</small>` : ''}
  </div>
  ${primary ? `<div class="bible-topic-links"><span class="bible-lesson-kind">${esc(primary[0])}</span>
    ${additional.map(([label, href]) => `<a class="btn btn--sm" href="${esc(href)}" aria-label="Open ${esc(label)} for ${title}">${esc(label)}</a>`).join('')}</div>`
    : hasLessons ? '<span class="bible-lesson-kind">Lesson pending</span>' : ''}`;
}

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
  const domainLinks = () => course.domains.map(item => {
    const count = finished(item);
    const complete = count === item.topics.length;
    return `<li><a href="${address(item)}"${item === domain ? ' aria-current="page"' : ''}>
      <span class="bible-nav-num">${String(item.number).padStart(2, '0')}</span>
      <span class="bible-nav-title">${esc(item.title)}</span>
      <small class="bible-nav-meta${complete ? ' is-done' : ''}">${complete ? '✓' : `${count}/${item.topics.length}`}</small>
    </a></li>`;
  }).join('');
  const next = course.domains.find(item => finished(item) < item.topics.length);
  const hasLessons = domain?.topics.some(topic => Object.keys(topic.links ?? {}).length);
  const domainDone = domain ? finished(domain) : 0;
  const domainPct = domain && domain.topics.length ? Math.round((domainDone / domain.topics.length) * 100) : 0;
  const prevDomain = domain ? course.domains.find(item => item.number === domain.number - 1) : null;
  const nextDomain = domain ? course.domains.find(item => item.number === domain.number + 1) : null;

  box.innerHTML = `<section class="bible">
    <header class="bible-head">
      ${domain ? `<a class="bible-back" href="${home}">← Syllabus overview</a>` : ''}
      <div class="bible-head__row">
        <div>
          ${domain ? '' : '<p class="bible-head__label">Syllabus</p>'}
          <h1>${domain ? esc(domain.title) : esc(course.title)}</h1>
          <p>${domain ? `${esc(course.title)} · Domain ${domain.number} of ${course.domains.length} · ${domain.level}` : `Course ${course.number} of ${syllabus.length} · ${course.domains.length} domains`}</p>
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
        <button type="button" class="bible-print">Print syllabus</button>
        <button type="button" class="bible-reset"${done.size ? '' : ' hidden'}>Reset progress</button>
        <small>Progress is saved in this browser.</small>
      </div>
    </header>
    ${domain ? `<div class="bible-domain-tools">
      <span>Domain ${domain.number} of ${course.domains.length}</span>
      <button type="button" class="btn btn--sm bible-open-domains" aria-haspopup="dialog">Domains (${course.domains.length})</button>
    </div>` : ''}
    <div class="bible-workspace${domain ? ' bible-workspace--domain' : ''}">
      ${domain ? '' : `<nav class="bible-course-directory" aria-label="Syllabus courses">
        <h2>Courses <small>${syllabus.length}</small></h2>
        <ol>${syllabus.map(item => `<li><a href="${courseHome(item)}"${item === course ? ' aria-current="true"' : ''}>
          <span>${String(item.number).padStart(2, '0')}</span><strong>${esc(item.title)}</strong>
        </a></li>`).join('')}</ol>
      </nav>`}
      <div class="bible-syllabus">
    ${domain ? `<div class="bible-domain">
      <nav class="bible-domain-nav" aria-label="Domains">
        <h2 id="bible-domain-index">Domains <small>${course.domains.length}</small></h2>
        <ol tabindex="0" aria-labelledby="bible-domain-index">${domainLinks()}</ol>
      </nav>
      <div class="bible-domain-main">
        <div class="bible-progress bible-domain-progress">
          <div class="bible-progress__status">
            <label for="bible-domain-progress">
              <span data-bible-count><strong>${domainDone} of ${domain.topics.length}</strong> topics done</span>
              <span class="bible-pct" data-bible-pct>${domainPct}%</span>
            </label>
            <progress id="bible-domain-progress" max="${domain.topics.length}" value="${domainDone}"></progress>
          </div>
        </div>
        ${hasLessons ? '' : '<p class="bible-banner bible-banner--muted">No lessons are linked for this domain yet. Use the checkboxes to track your study.</p>'}
        ${domain.note ? `<p class="bible-banner bible-banner--note">${esc(domain.note)}</p>` : ''}
        <ol class="bible-topics">${domain.topics.map((topic, index) => `${extrasAt(domain, index)}${startsGroup(domain, index) ? `<li class="bible-topic-group-row" role="presentation"><h2 class="bible-topic-group">${esc(topic.group)}</h2></li>` : ''}<li class="bible-topic-row">
          ${renderTopic(topic, topicId(domain, index), done, hasLessons)}</li>`).join('')}${extrasAt(domain, domain.topics.length)}</ol>
        <nav class="bible-pager" aria-label="Adjacent domains">
          ${prevDomain ? `<a class="btn btn--sm bible-pager__prev" href="${home}/${prevDomain.number}">← ${prevDomain.number}. ${esc(prevDomain.title)}</a>` : '<span></span>'}
          ${nextDomain ? `<a class="btn btn--sm bible-pager__next" href="${home}/${nextDomain.number}">${nextDomain.number}. ${esc(nextDomain.title)} →</a>` : ''}
        </nav>
      </div>
    </div>
    <dialog class="card bible-drawer" aria-label="Domains">
      <div class="bible-drawer__head">
        <h2>${esc(course.title)} domains</h2>
        <form method="dialog"><button class="btn btn--sm">Close</button></form>
      </div>
      <ol>${domainLinks()}</ol>
    </dialog>`
    : levels.filter(level => course.domains.some(item => item.level === level)).map(level => `<section class="bible-level"><h2>${level}</h2>
      <div class="bible-map">${course.domains.filter(item => item.level === level).map(item => `
        <a class="card bible-map-card" href="${address(item)}"><span>${String(item.number).padStart(2, '0')}</span>
        <strong>${esc(item.title)}</strong><small>${finished(item) === item.topics.length ? '✓ Completed' : finished(item) ? `${finished(item)} of ${item.topics.length} topics done` : `${item.topics.length} topics`}</small></a>`).join('')}</div></section>`).join('')}
      </div>
    </div>
    <section class="bible-print-sheet"><h1>Syllabus · ${esc(course.title)}</h1>
      ${course.domains.map(item => `<section><h2>${item.number}. ${esc(item.title)}</h2>${item.note ? `<p>${esc(item.note)}</p>` : ''}<ul>
      ${item.topics.map((topic, index) => `${extrasAt(item, index)}<li>${startsGroup(item, index) ? `<h3>${esc(topic.group)}</h3>` : ''}${esc(topic.title)}${topic.description ? ' — ' + esc(topic.description) : ''}</li>`).join('')}${extrasAt(item, item.topics.length)}</ul></section>`).join('')}
    </section>
  </section>`;

  const reset = box.querySelector('.bible-reset');
  const drawer = box.querySelector('.bible-drawer');
  const sidebarDomains = box.querySelector('.bible-domain-nav ol');
  if (sidebarDomains) revealCurrentDomain(sidebarDomains);
  const domainList = drawer?.querySelector('ol');
  let domainListPosition;
  const rememberDomainPosition = () => { domainListPosition = domainList.scrollTop; };
  drawer?.addEventListener('cancel', rememberDomainPosition);
  drawer?.addEventListener('submit', rememberDomainPosition);
  for (const opener of box.querySelectorAll('.bible-open-domains')) opener.addEventListener('click', () => {
    drawer.showModal();
    if (domainListPosition === undefined) revealCurrentDomain(domainList);
    else domainList.scrollTop = domainListPosition;
  });
  drawer?.addEventListener('click', event => {
    if (!event.target.closest('a')) return;
    rememberDomainPosition();
    drawer.close();
  });
  box.querySelector('.bible-print').onclick = () => window.print();
  reset.onclick = () => {
    if (!confirm('Reset all syllabus progress?')) return;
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
      if (domain) {
        const count = finished(domain);
        const pct = domain.topics.length ? Math.round((count / domain.topics.length) * 100) : 0;
        const countEl = box.querySelector('[data-bible-count]');
        if (countEl) countEl.innerHTML = `<strong>${count} of ${domain.topics.length}</strong> topics done`;
        const pctEl = box.querySelector('[data-bible-pct]');
        if (pctEl) pctEl.textContent = `${pct}%`;
        const progressEl = box.querySelector('#bible-domain-progress');
        if (progressEl) progressEl.value = count;
        for (const meta of box.querySelectorAll(`a[href="${address(domain)}"] .bible-nav-meta`)) {
          const complete = count === domain.topics.length;
          meta.textContent = complete ? '✓' : `${count}/${domain.topics.length}`;
          meta.classList.toggle('is-done', complete);
        }
      }
    };
  }
}

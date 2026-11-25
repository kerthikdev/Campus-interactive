import { icon } from './icons.js';
import './theory.css';

export function createTheoryReader({ modules, root, store, title, description, libraryHref, courseHref, loadModule, loadSearch }) {
  const cache = new Map();
  const allTopics = modules.flatMap((module) => module.parts.flatMap((part) =>
    part.topics.map((topic) => ({ ...topic, part, module }))));
  const routes = new Map(allTopics.map((topic, i) => [topic.route, i]));
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
  const address = (topic) => root + '/' + topic.route;
  const readIds = () => {
    const stored = store.get('theory-read', []);
    return new Set(Array.isArray(stored) ? stored.filter((id) => routes.has(id)) : []);
  };
  const byModule = (module, seen) => module.parts.flatMap((part) => part.topics)
    .reduce((count, topic) => count + Number(seen.has(topic.route)), 0);
  const firstOf = (module) => module.parts[0].topics[0];
  const savedPosition = (route) => allTopics[routes.get(route)];
  const openModule = (module, seen) => savedPosition(store.get('theory-module:' + module.id, null)) ??
    module.parts.flatMap((part) => part.topics).find((topic) => !seen.has(topic.route)) ?? firstOf(module);
  let searchIndex;

  function tree(current, seen) {
    return `<nav class="theory-tree" aria-label="Theory modules"><a class="theory-tree__home" href="${root}">All modules</a>
    ${modules.map((module) => `<details${module === current?.module ? ' open' : ''}>
      <summary><span>${String(module.number).padStart(2, '0')}. ${esc(module.title)}</span>
      <span class="theory-tree__count" data-theory-module="${module.id}">${byModule(module, seen)}/${module.topics}</span></summary>
      ${module.parts.map((part) => `<details class="theory-part"${part === current?.part ? ' open' : ''}>
        <summary>${esc(part.title)}</summary><ul>${part.topics.map((topic) => `<li>
          <a href="${address(topic)}"${topic.route === current?.route ? ' aria-current="page"' : ''}>
            <span data-theory-tick="${topic.route}" class="theory-tick" aria-label="${seen.has(topic.route) ? 'Read' : 'Unread'}">${seen.has(topic.route) ? '✓' : '○'}</span>
            <span>${esc(topic.title)}</span>
          </a></li>`).join('')}</ul>
      </details>`).join('')}
    </details>`).join('')}</nav>`;
  }

  function home(seen) {
    const last = savedPosition(store.get('theory-last', null));
    return `<div class="theory-home">
      ${last ? `<section class="card theory-resume">
        <div><h2>Continue where you left off</h2><p>${esc(last.module.title)} · ${esc(last.title)}</p></div>
        <a class="btn btn--sm btn--primary" href="${address(last)}">Continue ${icon('right', 14)}</a>
      </section>` : ''}
      <div class="theory-grid">${modules.map((module) => {
        const count = byModule(module, seen);
        const started = count || store.get('theory-module:' + module.id, null);
        return `<section class="card theory-module">
          <span class="eyebrow">Module ${String(module.number).padStart(2, '0')}</span>
          <h2>${esc(module.title)}</h2>
          <p>${module.parts.filter(({ id }) => id !== 'overview').length} parts · ${module.topics} topics · ${module.minutes} min</p>
          <div class="theory-module__progress"><progress aria-label="${esc(module.title)} reading progress" max="${module.topics}" value="${count}"></progress>
          <small>${count}/${module.topics} read</small></div>
          <a class="btn btn--sm" href="${address(openModule(module, seen))}">${started ? 'Continue' : 'Start'} ${icon('right', 13)}</a>
        </section>`;
      }).join('')}</div>
    </div>`;
  }

  function links(module) {
    if (!module.related) return courseHref
      ? `<div class="theory-crosslinks"><a href="${esc(courseHref)}">Open interactive course ${icon('right', 12)}</a></div>` : '';
    return `<div class="theory-crosslinks">
      <details><summary>Learn this</summary><ul>${module.related.map(({ id, title }) =>
        `<li><a href="#/${id}/1">${esc(title)}</a></li>`).join('')}</ul></details>
      <details><summary>Practise this</summary><ul>${module.related.filter(({ count }) => count).map(({ id, title, count }) =>
        `<li><a href="#/practice/${id}">${esc(title)} · ${count} labs</a></li>`).join('') || '<li><a href="#/practice">Browse labs</a></li>'}</ul></details>
    </div>`;
  }

  function changePage(topic, label, direction) {
    if (!topic) return '';
    return `<a class="btn theory-page-${direction}" href="${address(topic)}">
      <span>${label}</span><strong>${esc(topic.title)}</strong>
    </a>`;
  }

  function reader(topic, body, finish) {
    const index = routes.get(topic.route);
    return `<div class="theory-layout">
      <aside class="card theory-desktop-contents">${tree(topic, finish)}</aside>
      <article id="theory-reading" class="card theory-reading" aria-labelledby="theory-topic-title" tabindex="-1">
        <header class="theory-reading__head">
          <nav class="theory-breadcrumbs" aria-label="Breadcrumb"><a href="${root}">Theory</a>
            <span aria-hidden="true">›</span><a href="${root}/${topic.module.id}">${esc(topic.module.title)}</a>
            ${topic.title === topic.part.title ? '' : `<span aria-hidden="true">›</span><span>${esc(topic.part.title)}</span>`}
          </nav>
          <h2 id="theory-topic-title">${esc(topic.title)}</h2>
          <div class="theory-reading__meta"><span>${topic.minutes} min read</span>
            <span id="theory-status" role="status">${finish.has(topic.route) ? '✓ Read' : 'In progress'}</span></div>
          ${links(topic.module)}
        </header>
        <div class="theory-prose">${body.html}</div>
        <div class="theory-end" aria-hidden="true"></div>
        <nav class="theory-pager" aria-label="Next and previous theory topics">
          ${changePage(allTopics[index - 1], '← Previous', 'prev')}
          ${changePage(allTopics[index + 1], 'Next →', 'next')}
        </nav>
      </article>
      ${body.headings.length ? `<aside class="card theory-outline">
        <nav aria-label="On this page"><h3>On this page</h3>
          ${body.headings.map(({ id, label, depth }) =>
            `<button type="button" class="theory-jump theory-jump--${depth}" data-heading="${id}">${esc(label)}</button>`).join('')}
        </nav></aside>` : ''}
    </div>`;
  }

  function connectSearch(box, signal) {
    const input = box.querySelector('#theory-search');
    const results = box.querySelector('.theory-results');
    let revision = 0;
    input.addEventListener('input', async () => {
      const version = ++revision;
      const phrase = input.value.trim().toLowerCase();
      results.hidden = phrase.length < 2;
      if (results.hidden) return;
      results.textContent = 'Searching…';
      let entries;
      try {
        searchIndex ??= loadSearch().catch((error) => {
          searchIndex = null;
          throw error;
        });
        entries = await searchIndex;
      } catch {
        if (version === revision && !signal.aborted) results.textContent = 'Search is unavailable. Try again.';
        return;
      }
      if (version !== revision || signal.aborted) return;
      const matching = [];
      for (const entry of entries) {
        const topic = allTopics[routes.get(entry.route)];
        const label = [entry.title, topic.part.title, topic.module.title].join(' ').toLowerCase();
        const hit = entry.body.toLowerCase().indexOf(phrase);
        if (!label.includes(phrase) && hit < 0) continue;
        const start = Math.max(0, hit - 44);
        const snippet = (start ? '…' : '') + entry.body.slice(start, start + 145) + (start + 145 < entry.body.length ? '…' : '');
        matching.push({ topic, snippet, score: entry.title.toLowerCase().includes(phrase) ? 2 : hit >= 0 ? 1 : 0 });
      }
      matching.sort((a, b) => b.score - a.score);
      results.innerHTML = matching.length ? `<ul>${matching.slice(0, 12).map(({ topic, snippet }) => `<li><a href="${address(topic)}">
        <strong>${esc(topic.title)}</strong><span>${esc(topic.module.title)}</span><small>${esc(snippet)}</small>
      </a></li>`).join('')}</ul>` : '<p>No topics match your search.</p>';
    }, { signal });
    return { input, results };
  }

  function trackReading(box, topic, signal) {
    if (readIds().has(topic.route)) return;
    let atEnd = false, elapsed = false;
    const complete = () => {
      if (signal.aborted || !atEnd || !elapsed || document.hidden) return;
      const seen = readIds();
      seen.add(topic.route);
      store.set('theory-read', [...seen]);
      box.querySelector('#theory-status').textContent = '✓ Read';
      for (const tick of box.querySelectorAll('[data-theory-tick]')) {
        if (tick.dataset.theoryTick === topic.route) {
          tick.textContent = '✓';
          tick.setAttribute('aria-label', 'Read');
        }
      }
      for (const count of box.querySelectorAll('[data-theory-module]')) {
        if (count.dataset.theoryModule === topic.module.id) count.textContent = byModule(topic.module, seen) + '/' + topic.module.topics;
      }
      atEnd = false;
      observer.disconnect();
    };
    const observer = new IntersectionObserver(([entry]) => { atEnd = entry.isIntersecting; complete(); });
    observer.observe(box.querySelector('.theory-end'));
    const timer = setTimeout(() => { elapsed = true; complete(); }, 3000);
    document.addEventListener('visibilitychange', complete, { signal });
    signal.addEventListener('abort', () => { clearTimeout(timer); observer.disconnect(); }, { once: true });
  }

  async function renderTheoryPane(box, parts) {
    const controller = new AbortController();
    const { signal } = controller;
    window.addEventListener('hashchange', () => controller.abort(), { once: true, signal });
    const seen = readIds();
    const selected = modules.find(({ id }) => id === parts[0]);
    const topic = parts.length > 1 ? savedPosition(parts.join('/')) :
      selected ? allTopics[routes.get(openModule(selected, seen).route)] : null;

    box.innerHTML = `<section class="theory" aria-label="Linux theory">
      <a class="theory-skip" href="#theory-reading">Skip to reading</a>
      <div class="theory-controls">
        <div><h2>${esc(title)}</h2><p>${esc(description)}</p>
          ${libraryHref ? `<a class="theory-library-link" href="${esc(libraryHref)}">All DevOps theory ${icon('right', 12)}</a>` : ''}</div>
        <button type="button" class="btn btn--sm theory-contents-button">${icon('list', 14)} Contents</button>
        <div class="theory-search"><label for="theory-search">Search theory</label>
          <input id="theory-search" type="search" placeholder="Search topics or commands…" autocomplete="off" />
          <div class="card theory-results" aria-live="polite" hidden></div>
        </div>
      </div>
      <dialog class="card theory-drawer" aria-label="Theory contents">
        <form method="dialog"><button class="btn btn--sm">Close</button></form>
        ${tree(topic, seen)}
      </dialog>
      <div class="theory-content"></div>
    </section>`;
    box.removeAttribute('aria-busy');
    const scroller = box.closest('.main');
    scroller?.scrollTo(0, 0);
    scroller?.closest('.layout')?.scrollTo(0, 0);
    const drawer = box.querySelector('.theory-drawer');
    signal.addEventListener('abort', () => { if (drawer.open) drawer.close(); }, { once: true });
    drawer.addEventListener('click', (event) => {
      if (event.target.closest('a')) drawer.close();
    }, { signal });
    const content = box.querySelector('.theory-content');
    const { input, results } = connectSearch(box, signal);
    box.querySelector('.theory-contents-button').onclick = () => drawer.showModal();
    box.querySelector('.theory-skip').addEventListener('click', (event) => {
      event.preventDefault();
      (box.querySelector('#theory-reading') ?? input).focus();
    });
    if (!topic) {
      if (parts.length) content.innerHTML = '<p role="status">That theory topic could not be found.</p>';
      content.insertAdjacentHTML('beforeend', home(seen));
    } else {
      content.textContent = 'Loading topic…';
      let body;
      try {
        const id = topic.module.id;
        if (!cache.has(id)) cache.set(id, await loadModule(id));
        body = cache.get(id).pages[topic.route];
        if (!body) throw Error('Missing topic');
      } catch {
        if (!signal.aborted) content.innerHTML = '<p role="alert">Could not open this topic. Reload the page to try again.</p>';
        return;
      }
      if (signal.aborted || !box.isConnected || box.closest('[hidden]')) return;
      content.innerHTML = reader(topic, body, seen);
      document.title = topic.title + ' — ' + title;
      store.set('theory-last', topic.route);
      store.set('theory-module:' + topic.module.id, topic.route);
      trackReading(box, topic, signal);
    }

    // Hash navigation owns the route. In-page controls never replace it.
    box.addEventListener('click', async (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.dataset.heading) {
        const heading = document.getElementById(button.dataset.heading);
        heading?.scrollIntoView({ block: 'start' });
        heading?.setAttribute('tabindex', '-1');
        heading?.focus({ preventScroll: true });
      }
      if (button.hasAttribute('data-copy-theory')) {
        const code = button.closest('.theory-code').querySelector('code');
        try {
          await navigator.clipboard.writeText(code.textContent);
          button.textContent = 'Copied';
        } catch {
          const range = document.createRange();
          range.selectNodeContents(code);
          getSelection()?.removeAllRanges();
          getSelection()?.addRange(range);
          button.textContent = 'Text selected';
        }
      }
    }, { signal });
    document.addEventListener('keydown', (event) => {
      if (event.defaultPrevented || drawer.open || box.closest('[hidden]') || !box.isConnected ||
        event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === 'Escape') { results.hidden = true; return; }
      if (event.target.closest('input, textarea, select, button, a, [contenteditable], pre, .theory-table')) return;
      if (event.key === '/') {
        event.preventDefault();
        input.focus();
      }
      if (topic && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
        const index = routes.get(topic.route) + (event.key === 'ArrowLeft' ? -1 : 1);
        if (!allTopics[index]) return;
        event.preventDefault();
        location.hash = address(allTopics[index]);
      }
    }, { signal });
  }
  return renderTheoryPane;
}

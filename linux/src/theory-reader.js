import { icon } from './icons.js';
import './theory.css';
import { readStudy, startStudy, studyEntry, studyKey, studyStatus } from './theory-study.js';

export function createTheoryReader({ modules, root, store, title, description, libraryHref, libraryLabel = 'All DevOps theory', courseHref, loadModule, loadSearch, workspace = false, autoRead = true, mountPage, sectionNavigation = false }) {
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
  const firstOf = module => {
    const topics = module.parts.flatMap(part => part.topics);
    if (!sectionNavigation) return topics[0];
    return topics.find(topic => /\/masterclass\/chapter-1$/.test(topic.route))
      ?? topics.find(topic => !/^overview$|^learning objectives$/i.test(topic.title))
      ?? topics[0];
  };
  const savedPosition = (route) => allTopics[routes.get(route)];
  const openModule = (module, seen) => savedPosition(store.get('theory-module:' + module.id, null)) ??
    (seen.has(firstOf(module).route) ? module.parts.flatMap(part => part.topics)
      .find(topic => !seen.has(topic.route) && !(sectionNavigation && /\/masterclass\/(?:overview|objectives)$/.test(topic.route))) : null) ?? firstOf(module);
  let searchIndex;

  let studyFilter = 'All';
  const studySymbols = { New: '○', 'Quick look': '◔', Studied: '●', Read: '✓' };
  function automaticReads() {
    const value = store.get('theory-study-auto-read', []);
    return new Set(Array.isArray(value) ? value : []);
  }

  function refreshStudy(box) {
    if (!sectionNavigation) return;
    const records = readStudy(store);
    const read = readIds();
    const automatic = automaticReads();
    const state = topic => {
      const saved = read.has(topic.route);
      const status = studyStatus(records[topic.route], topic.minutes, saved && !automatic.has(topic.route));
      return saved && status === 'New' ? 'Quick look' : status;
    };
    for (const pill of box.querySelectorAll('[data-study-route]')) {
      const topic = savedPosition(pill.dataset.studyRoute);
      if (!topic) continue;
      const status = state(topic);
      const seconds = Math.floor(studyEntry(records[topic.route]).ms / 1000);
      const time = seconds < 60 ? seconds + ' seconds' : Math.floor(seconds / 60) + ' minutes ' + seconds % 60 + ' seconds';
      pill.dataset.studyStatus = status;
      pill.textContent = studySymbols[status] + ' ' + status;
      const row = pill.closest('a');
      row.setAttribute('aria-label', row.querySelector('.theory-study-title').textContent + ', ' + status + ', ' + time);
      row.querySelector('.theory-study-time').textContent = time + ' active reading';
      pill.closest('li').hidden = studyFilter !== 'All' && status !== studyFilter && !row.hasAttribute('aria-current');
    }
    for (const summary of box.querySelectorAll('[data-theory-module], [data-level-progress]')) {
      const id = summary.dataset.theoryModule ?? summary.closest('[data-theory-section]')?.dataset.theorySection;
      const module = modules.find(item => item.id === id);
      if (!module) continue;
      const level = summary.closest('[data-theory-level]')?.dataset.theoryLevel;
      const items = module.parts.flatMap(part => part.topics.map(topic => /^overview$/i.test(topic.title)
        ? { ...topic, title: part.title + ' overview' } : topic)).filter(topic => !level || levelOf(topic) === level);
      const done = items.filter(topic => ['Studied', 'Read'].includes(state(topic))).length;
      summary.textContent = (done === items.length && done ? '● ' : '') + done + '/' + items.length + ' studied';
    }
    for (const filter of box.querySelectorAll('[data-study-filter]')) filter.value = studyFilter;
  }

  function topicLinks(items, current) {
    return items.map(topic => `<li><a href="${address(topic)}"${topic.route === current?.route ? ' aria-current="page"' : ''}>
      <span class="theory-study-name"><span class="theory-study-title">${esc(topic.title)}</span> <span class="theory-study-pill" data-study-route="${esc(topic.route)}"></span></span><small class="theory-study-time" aria-hidden="true"></small></a></li>`).join('');
  }

  function levelOf(topic) {
    const title = topic.title.replace(/^\d+\.\s*/, '');
    if (/kernel internals|internally|hardening|security considerations|advanced|production|performance tuning/i.test(title)) return 'Advanced';
    if (/\/(?:overview|objectives|chapter-1)$/.test(topic.route) || /^(?:what |why |introduction|overview|fundamentals)/i.test(title)) return 'Basics';
    return 'Core';
  }

  function readingLevels(module) {
    const items = module.parts.flatMap(part => part.topics.map(topic => /^overview$/i.test(topic.title)
      ? { ...topic, title: part.title + ' overview' } : topic));
    return ['Basics', 'Core', 'Advanced'].map(name => ({
      name, group: items.filter(topic => levelOf(topic) === name),
    })).filter(({ group }) => group.length);
  }

  function adjacentTopic(topic, offset) {
    if (!sectionNavigation) return allTopics[routes.get(topic.route) + offset];
    const sequence = readingLevels(topic.module).flatMap(({ group }) => group);
    return sequence[sequence.findIndex(item => item.route === topic.route) + offset];
  }

  function levelLinks(module, current, seen) {
    const levels = readingLevels(module);
    const open = levels.find(({ group }) => group.some(topic => topic.route === current?.route))?.name ?? 'Basics';
    const active = levels.find(({ name }) => name === open)?.name ?? levels[0]?.name;
    return `<div class="theory-level-picker" role="group" aria-label="Reading level">
      ${levels.map(({ name, group }) => {
        const done = group.filter(topic => seen.has(topic.route)).length;
        return `<button type="button" data-theory-level="${name}" aria-pressed="${name === active}">
          <strong>${name}</strong><span data-level-progress>${levelProgressText(done, group.length)}</span></button>`;
      }).join('')}</div>
      ${levels.map(({ name, group }) => `<ul class="theory-level-topics" data-theory-topics="${name}" aria-label="${name} topics"${name === active ? '' : ' hidden'}>
        ${topicLinks(group, current)}</ul>`).join('')}`;
  }

  function levelProgressText(done, total) {
    if (done === total) return '✓ Complete';
    return done ? done + '/' + total + ' read' : total + (total === 1 ? ' page' : ' pages');
  }

  function connectSectionTree(box, topic, signal) {
    if (!sectionNavigation) return;
    box.addEventListener('click', event => {
      const button = event.target.closest('[data-theory-level]');
      if (!button) return;
      const section = button.closest('[data-theory-section-links]');
      for (const control of section.querySelectorAll('[data-theory-level]')) {
        control.setAttribute('aria-pressed', String(control === button));
      }
      for (const list of section.querySelectorAll('[data-theory-topics]')) {
        list.hidden = list.dataset.theoryTopics !== button.dataset.theoryLevel;
      }
    }, { signal });
    const moduleById = new Map(modules.map(module => [module.id, module]));
    box.addEventListener('toggle', event => {
      const details = event.target;
      const id = details.dataset?.theorySection;
      if (!id) return;
      const list = details.querySelector('[data-theory-section-links]');
      if (!details.open) { list.replaceChildren(); return; }
      const nav = details.closest('.theory-tree');
      for (const other of nav.querySelectorAll('details[data-theory-section][open]')) {
        if (other !== details) other.open = false;
      }
      if (!list.childElementCount) list.innerHTML = levelLinks(moduleById.get(id), topic, readIds());
      refreshStudy(box);
    }, { capture: true, signal });
  }

  function tree(current, seen) {
    return `<nav class="theory-tree" aria-label="Theory modules"><a class="theory-tree__home" href="${root}">All modules</a>
    ${sectionNavigation ? `<details class="theory-study-tools">
      <summary>Study filters &amp; legend</summary>
      <ul class="theory-study-legend" aria-label="Study status legend">
        ${Object.entries(studySymbols).map(([status, symbol]) => `<li><span class="theory-study-pill" data-study-status="${status}">${symbol} ${status}</span></li>`).join('')}
      </ul>
      <label>Show <select data-study-filter><option>All</option><option>New</option><option>Quick look</option></select></label>
      <p>Study time is saved in this browser.</p>
      <button class="btn btn--sm" type="button" data-study-reset>Reset study time</button>
    </details>` : ''}
    ${modules.map((module) => `<details${module === current?.module ? ' open' : ''}${sectionNavigation ? ` data-theory-section="${module.id}"` : ''}>
      <summary><span>${String(module.number).padStart(2, '0')}. ${esc(module.title)}</span>
      <span class="theory-tree__count" data-theory-module="${module.id}">${byModule(module, seen)}/${module.topics}</span></summary>
      ${sectionNavigation ? `<div data-theory-section-links>${module === current?.module ? levelLinks(module, current, seen) : ''}</div>` : module.parts.map((part) => `<details class="theory-part"${part === current?.part ? ' open' : ''}>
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
      <p class="theory-total" role="status">${seen.size} / ${allTopics.length} read</p>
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
      <details><summary>Practise this</summary><ul>${module.related.filter(({ count }) => count).map(({ id, title, count, practiceHref }) =>
        `<li><a href="${esc(practiceHref ?? `#/practice/lab?topic=${id}`)}">${esc(title)} · ${count} labs</a></li>`).join('') || '<li><a href="#/practice/lab">Browse labs</a></li>'}</ul></details>
    </div>`;
  }

  function changePage(topic, label, direction) {
    if (!topic) return '';
    return `<a class="btn theory-page-${direction}" href="${address(topic)}">
      <span>${label}</span><strong>${esc(topic.title)}</strong>
    </a>`;
  }

  function notesCard(notes) {
    return notes?.keyNotes?.length ? `<aside class="card theory-note" aria-label="Key notes" data-key-notes>
      <h3>Key notes</h3><ul>${notes.keyNotes.map(note => `<li>${esc(note)}</li>`).join('')}</ul>
    </aside>` : '';
  }

  function takeawayCard(notes) {
    const takeaways = notes?.takeaways ?? (notes?.takeaway ? [notes.takeaway] : []);
    return takeaways.length ? `<section class="card theory-note theory-takeaway" data-takeaway>
      <h3>${takeaways.length === 1 ? 'Takeaway' : 'Takeaways'}</h3>
      ${takeaways.length === 1 ? `<p>${esc(takeaways[0])}</p>` : `<ul>${takeaways.map(takeaway => `<li>${esc(takeaway)}</li>`).join('')}</ul>`}
      ${notes.remember ? `<div class="theory-remember"><code>${esc(notes.remember)}</code>
        <button type="button" class="btn btn--sm" data-copy-theory aria-label="Copy the takeaway command">Copy</button></div>` : ''}
    </section>` : '';
  }

  function outline(body, dropdown = false) {
    if (!body.headings.length && !workspace) return '';
    const jumps = body.headings.map(({ id, label, depth }) =>
      `<button type="button" class="theory-jump theory-jump--${depth}" data-heading="${esc(id)}">${esc(label)}</button>`).join('');
    const content = jumps || '<button type="button" class="theory-jump" data-heading="theory-topic-title">Beginning of topic</button>';
    return dropdown
      ? `<details class="card theory-outline theory-outline--dropdown"><summary>On this page</summary><nav aria-label="On this page">${content}</nav></details>`
      : `<aside class="card theory-outline" aria-label="On this page"><nav aria-label="On this page"><h3>On this page</h3>${content}</nav></aside>`;
  }

  function reader(topic, body, finish, notes) {
    return `<div class="theory-layout${workspace ? ' theory-layout--workspace' : ''}">
      <aside class="card theory-desktop-contents"${workspace ? ' tabindex="0" aria-label="Theory contents"' : ''}>${tree(topic, finish)}</aside>
      ${workspace && !sectionNavigation ? `<div class="theory-compact">
        ${notes?.keyNotes?.length ? `<details class="card theory-compact__notes" open><summary>Key notes &amp; takeaway</summary>
          <div>${notesCard(notes)}${takeawayCard(notes)}</div></details>` : ''}
        ${outline(body, true)}</div>
        <div class="theory-phone">${notesCard(notes)}${outline(body, true)}</div>` : ''}
      <article id="theory-reading" class="card theory-reading" aria-labelledby="theory-topic-title" tabindex="${workspace ? '0' : '-1'}">
        ${workspace ? '<progress class="theory-reading-progress" aria-label="Reading progress" max="100" value="0"></progress><div class="theory-reading__inner">' : ''}
        <header class="theory-reading__head">
          <nav class="theory-breadcrumbs" aria-label="Breadcrumb"><a href="${root}">Theory</a>
            <span aria-hidden="true">›</span><a href="${root}/${topic.module.id}">${esc(topic.module.title)}</a>
            ${topic.title === topic.part.title ? '' : `<span aria-hidden="true">›</span><span>${esc(topic.part.title)}</span>`}
          </nav>
          <h2 id="theory-topic-title"${workspace ? ' tabindex="-1"' : ''}>${esc(topic.title)}</h2>
          <div class="theory-reading__meta"><span>${topic.minutes} min read</span>
            ${workspace ? `<span>Topic ${topic.part.topics.findIndex(item => item.route === topic.route) + 1} of ${topic.part.topics.length}</span>` : ''}
            <span id="theory-status" role="status">${finish.has(topic.route) ? '✓ Read' : 'In progress'}</span>
            ${workspace ? `<button type="button" class="btn btn--sm" data-mark-theory ${finish.has(topic.route) && !automaticReads().has(topic.route) ? 'hidden' : ''}>Mark as read</button>` : ''}</div>
          ${!sectionNavigation && topic.module.practice ? `<nav class="theory-practice-actions" aria-label="Hands-on practice">
            <a class="btn btn--sm btn--primary" href="${esc(topic.module.practice.labHref)}">Start guided lab</a>
            <a class="btn btn--sm" href="${esc(topic.module.practice.projectHref)}" aria-label="Open project: ${esc(topic.module.practice.projectTitle)}">Open project</a>
          </nav>` : ''}
          ${workspace ? '' : links(topic.module)}
        </header>
        <div class="theory-prose">${body.html}</div>
        <div class="theory-end" aria-hidden="true"></div>
        ${sectionNavigation && topic.module.practice ? `<nav class="theory-practice-actions" aria-label="Continue after reading">
          <a class="btn btn--sm btn--primary" href="${esc(topic.module.practice.labHref)}">Start guided lab</a>
          <a class="btn btn--sm" href="${esc(topic.module.practice.projectHref)}">Open project</a>
        </nav>` : ''}
        ${workspace ? `<div class="theory-phone">${takeawayCard(notes)}</div>` : ''}
        <nav class="theory-pager" aria-label="Next and previous theory topics">
          ${changePage(adjacentTopic(topic, -1), '← Previous', 'prev')}
          ${changePage(adjacentTopic(topic, 1), 'Next →', 'next')}
        </nav>
        ${workspace ? `<div class="theory-narrow-links">${links(topic.module)}</div></div>` : ''}
      </article>
      ${workspace ? `<div class="theory-rail" tabindex="0" role="region" aria-label="Study notes">
        ${notesCard(notes)}${takeawayCard(notes)}${outline(body)}${links(topic.module)}
      </div>` : outline(body)}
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
        if (!topic) continue;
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

  function markRead(box, topic, manual = false) {
    if (sectionNavigation) {
      const automatic = automaticReads();
      if (manual) automatic.delete(topic.route);
      else if (!readIds().has(topic.route)) automatic.add(topic.route);
      store.set('theory-study-auto-read', [...automatic]);
    }
    const seen = readIds();
    seen.add(topic.route);
    const persisted = store.get('theory-read', []);
    store.set('theory-read', [...new Set([...(Array.isArray(persisted) ? persisted : []), topic.route])]);
    const markButton = box.querySelector('[data-mark-theory]');
    if (markButton && (!sectionNavigation || manual)) {
      if (document.activeElement === markButton) box.querySelector('#theory-topic-title').focus({ preventScroll: true });
      markButton.hidden = true;
    }
    box.querySelector('#theory-status').textContent = '✓ Read';
    box.querySelectorAll('[data-theory-tick]').forEach(tick => {
      if (tick.dataset.theoryTick !== topic.route) return;
      tick.textContent = '✓';
      tick.setAttribute('aria-label', 'Read');
    });
    box.querySelectorAll('[data-theory-topics]').forEach(list => {
      const ticks = [...list.querySelectorAll('[data-theory-tick]')];
      if (!ticks.some(tick => tick.dataset.theoryTick === topic.route)) return;
      const done = ticks.filter(tick => seen.has(tick.dataset.theoryTick)).length;
      list.parentElement.querySelector(`[data-theory-level="${list.dataset.theoryTopics}"] [data-level-progress]`)
        .textContent = levelProgressText(done, ticks.length);
    });
    box.querySelectorAll('[data-theory-module]').forEach(count => {
      if (count.dataset.theoryModule === topic.module.id) count.textContent = byModule(topic.module, seen) + '/' + topic.module.topics;
    });
    refreshStudy(box);
  }

  function trackReading(box, topic, signal) {
    if (readIds().has(topic.route)) return;
    let atEnd = false, elapsed = false;
    const complete = () => {
      if (signal.aborted || !atEnd || !elapsed || document.hidden) return;
      markRead(box, topic);
      atEnd = false;
      observer.disconnect();
    };
    const observer = new IntersectionObserver(([entry]) => { atEnd = entry.isIntersecting; complete(); });
    observer.observe(box.querySelector('.theory-end'));
    const timer = setTimeout(() => { elapsed = true; complete(); }, 3000);
    document.addEventListener('visibilitychange', complete, { signal });
    signal.addEventListener('abort', () => { clearTimeout(timer); observer.disconnect(); }, { once: true });
  }

  function showOverlayScrollPositions(article, signal) {
    if (CSS.supports('selector(::-webkit-scrollbar)')) return;
    const workspace = article.parentElement;
    const panes = ['.theory-desktop-contents', '.theory-reading', '.theory-rail'];
    const desktop = matchMedia('(min-width: 1024px)');
    for (const [index, selector] of panes.entries()) {
      const pane = workspace.querySelector(selector);
      const indicator = document.createElement('div');
      indicator.className = 'theory-scroll-indicator theory-scroll-indicator--' + index;
      indicator.setAttribute('aria-hidden', 'true');
      const thumb = indicator.appendChild(document.createElement('span'));
      workspace.append(indicator);
      const refresh = () => {
        const { clientHeight, offsetWidth, clientWidth, scrollHeight, scrollTop } = pane;
        const style = getComputedStyle(pane);
        const borders = parseFloat(style.borderLeftWidth) + parseFloat(style.borderRightWidth);
        indicator.hidden = !desktop.matches || clientHeight < 1 || scrollHeight <= clientHeight ||
          offsetWidth - clientWidth - borders > 2;
        if (indicator.hidden) return;
        const track = indicator.clientHeight;
        const size = Math.max(20, track * clientHeight / scrollHeight);
        thumb.style.height = size + 'px';
        thumb.style.transform = 'translateY(' + ((track - size) * scrollTop / (scrollHeight - clientHeight)) + 'px)';
      };
      const observer = new ResizeObserver(refresh);
      observer.observe(pane);
      for (const child of pane.children) observer.observe(child);
      pane.addEventListener('scroll', refresh, { passive: true, signal });
      signal.addEventListener('abort', () => observer.disconnect(), { once: true });
      refresh();
    }
  }

  function connectWorkspace(box, topic, signal) {
    const article = box.querySelector('#theory-reading');
    const title = article.querySelector('#theory-topic-title');
    const progress = article.querySelector('.theory-reading-progress');
    const marker = article.querySelector('.theory-end');
    const buttons = [...box.querySelectorAll('[data-heading]')];
    const headings = [...new Set(buttons.map(button => button.dataset.heading))]
      .map(id => document.getElementById(id)).filter(Boolean);
    const outer = box.closest('.main');
    const layout = outer?.closest('.layout');
    const scrollers = [article, outer, layout].filter(Boolean);
    const currentScroller = () => scrollers.find(element => /auto|scroll/.test(getComputedStyle(element).overflowY)) ?? article;
    const key = 'theory-scroll:' + topic.route;
    let scrollTimer;
    let completed = readIds().has(topic.route);
    article.querySelector('[data-mark-theory]').addEventListener('click', () => {
      completed = true;
      markRead(box, topic, true);
    }, { signal });
    let ready = false;
    let active;
    let stored = Number(store.get(key, 0));
    if (!Number.isFinite(stored) || stored < 0) stored = 0;

    function showHeading(next) {
      if (!next || next === active) return;
      active = next;
      buttons.forEach(button => {
        if (button.dataset.heading === active.id) button.setAttribute('aria-current', 'location');
        else button.removeAttribute('aria-current');
      });
    }

    function update() {
      const scroller = currentScroller();
      const viewport = scroller.getBoundingClientRect();
      const top = scroller.scrollTop;
      const origin = scroller !== article ? article.getBoundingClientRect().top - viewport.top + top : 0;
      const end = marker.getBoundingClientRect().bottom - viewport.top + top;
      const finishAt = Math.max(0, end - scroller.clientHeight);
      const startAt = Math.min(origin, finishAt);
      const fraction = finishAt > startAt ? Math.max(0, Math.min(1, (top - startAt) / (finishAt - startAt))) :
        Number(top >= finishAt - 1);
      progress.value = Math.round(fraction * 100);
      const atBottom = top > 0 && top >= scroller.scrollHeight - scroller.clientHeight - 1;
      const next = atBottom ? headings.findLast(heading => heading.getBoundingClientRect().top < viewport.bottom) :
        headings.findLast(heading => heading.getBoundingClientRect().top <= viewport.top + 56);
      showHeading(next ?? headings[0]);
      if (autoRead && !completed && ready && !document.hidden && fraction >= .999) {
        completed = true;
        markRead(box, topic);
      }
    }

    if (!document.activeElement?.matches('[role="tab"]')) title.focus({ preventScroll: true });
    const tree = box.querySelector('.theory-desktop-contents');
    if (tree.clientWidth) tree.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' });
    currentScroller().scrollTop = stored;
    showOverlayScrollPositions(article, signal);
    const wideBlocks = [...article.querySelectorAll('.theory-prose pre, .theory-table')];
    const refreshFocus = () => {
      for (const block of wideBlocks) {
        if (block.scrollWidth > block.clientWidth) {
          block.tabIndex = 0;
          block.setAttribute('aria-label', block.classList.contains('theory-table') ? 'Scrollable table' : 'Scrollable code');
        } else {
          block.removeAttribute('tabindex');
          block.removeAttribute('aria-label');
        }
      }
      update();
    };
    refreshFocus();
    for (const pane of scrollers) {
      pane.addEventListener('scroll', () => {
        if (pane !== currentScroller()) return;
        stored = pane.scrollTop;
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(() => store.set(key, stored), 120);
        update();
      }, { passive: true, signal });
    }
    box.querySelector('.theory-drawer').addEventListener('close', update, { signal });
    window.addEventListener('resize', refreshFocus, { signal });
    document.addEventListener('visibilitychange', update, { signal });
    const readingTimer = setTimeout(() => { ready = true; update(); }, 3000);
    signal.addEventListener('abort', () => {
      clearTimeout(readingTimer);
      clearTimeout(scrollTimer);
      store.set(key, stored);
    }, { once: true });

    return heading => {
      const scroller = currentScroller();
      const offset = heading.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
      const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
      showHeading(heading);
      scroller.scrollTo({ top: scroller.scrollTop + offset - 24, behavior });
    };
  }

  async function renderTheoryPane(box, parts) {
    const controller = new AbortController();
    const { signal } = controller;
    window.addEventListener('hashchange', () => controller.abort(), { once: true, signal });
    const seen = readIds();
    const selected = modules.find(({ id }) => id === parts[0]);
    const topic = parts.length > 1 ? savedPosition(parts.join('/')) :
      selected ? allTopics[routes.get(openModule(selected, seen).route)] : null;
    const toolbar = workspace && topic && box.closest('.labs')?.querySelector('.theory-toolbar__tools');
    if (!toolbar) box.closest('.labs')?.classList.remove('labs--theory-topic');
    const controls = `<div class="theory-controls">
      ${topic && sectionNavigation ? '' : `<div class="theory-controls__intro"><h2>${esc(title)}</h2><p>${esc(description)}</p>
        ${libraryHref ? `<a class="theory-library-link" href="${esc(libraryHref)}">${esc(libraryLabel)} ${icon('right', 12)}</a>` : ''}</div>`}
      <button type="button" class="btn btn--sm theory-contents-button">${icon('list', 14)} Contents</button>
      ${sectionNavigation && topic ? `<button class="btn btn--sm" type="button" data-reader-outline>On this page</button>
        <button class="btn btn--sm" type="button" data-reader-focus>Focus mode</button>` : ''}
      <div class="theory-search"><label for="theory-search">Search theory</label>
        <input id="theory-search" type="search" placeholder="${toolbar ? 'Search theory' : 'Search topics or commands…'}" autocomplete="off" />
        <div class="card theory-results" aria-live="polite" hidden></div>
      </div>
    </div>`;
    if (toolbar) toolbar.innerHTML = controls;
    box.innerHTML = `<section class="theory${sectionNavigation && topic ? ' theory-reader-wide' : ''}" aria-label="${esc(title)}">
      <a class="theory-skip" href="#theory-reading">Skip to reading</a>
      ${toolbar ? '' : controls}
      <dialog class="card theory-drawer" aria-label="Theory contents">
        <form method="dialog"><button class="btn btn--sm">Close</button></form>
        ${tree(topic, seen)}
      </dialog>
      ${sectionNavigation && topic ? `<dialog class="card theory-drawer" data-outline-dialog aria-label="On this page">
        <form method="dialog"><button class="btn btn--sm">Close</button></form><div data-outline-body></div>
      </dialog>` : ''}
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
    const actions = toolbar || box;
    const { input, results } = connectSearch(actions, signal);
    actions.querySelector('.theory-contents-button').onclick = () => {
      drawer.showModal();
      drawer.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' });
    };
    box.querySelector('.theory-skip').addEventListener('click', (event) => {
      event.preventDefault();
      (box.querySelector(workspace ? '#theory-topic-title' : '#theory-reading') ?? input).focus();
    });
    let jump;
    if (!topic) {
      if (parts.length) content.innerHTML = '<p role="status">That theory topic could not be found.</p>';
      content.insertAdjacentHTML('beforeend', home(seen));
    } else {
      content.textContent = 'Loading topic…';
      let body, notes;
      try {
        const id = topic.module.id;
        if (!cache.has(id)) cache.set(id, await loadModule(id));
        body = cache.get(id).pages[topic.route];
        notes = cache.get(id).notes?.[topic.route];
        if (!body) throw Error('Missing topic');
      } catch {
        if (!signal.aborted) content.innerHTML = '<p role="alert">Could not open this topic. Reload the page to try again.</p>';
        return;
      }
      if (signal.aborted || !box.isConnected || box.closest('[hidden]')) return;
      content.innerHTML = reader(topic, body, seen, notes);
      mountPage?.(content, topic.route);
      if (sectionNavigation) {
        import('./practice/theory-diagram.js').then(({ mountTheoryDiagram }) => {
          if (content.isConnected) mountTheoryDiagram(content, topic.route, signal);
        });
      }
      document.title = topic.title + ' — ' + title;
      store.set('theory-last', topic.route);
      store.set('theory-module:' + topic.module.id, topic.route);
      if (sectionNavigation) store.set('theory-position-title:' + topic.module.id, topic.title);
      if (sectionNavigation) {
        const layout = content.querySelector('.theory-layout');
        const contentsButton = actions.querySelector('.theory-contents-button');
        const outlineButton = actions.querySelector('[data-reader-outline]');
        const focusButton = actions.querySelector('[data-reader-focus]');
        const outlineDialog = box.querySelector('[data-outline-dialog]');
        outlineDialog.querySelector('[data-outline-body]').innerHTML = outline(body);
        signal.addEventListener('abort', () => outlineDialog.close(), { once: true });
        let hidden = store.get('theory-hide-contents', false);
        let focus = store.get('theory-focus-mode', false);
        const wide = matchMedia('(min-width: 1100px)');
        const refresh = () => {
          layout.classList.toggle('theory-hide-contents', hidden || focus);
          layout.classList.toggle('theory-focus', focus);
          contentsButton.textContent = wide.matches && !focus ? (hidden ? 'Show contents' : 'Hide contents') : 'Contents';
          contentsButton.hidden = focus;
          outlineButton.hidden = focus;
          focusButton.textContent = focus ? 'Exit focus mode' : 'Focus mode';
          focusButton.setAttribute('aria-pressed', String(focus));
        };
        const showContents = contentsButton.onclick;
        contentsButton.onclick = () => {
          if (!wide.matches) { showContents(); return; }
          hidden = !hidden;
          store.set('theory-hide-contents', hidden);
          refresh();
        };
        outlineButton.onclick = () => outlineDialog.showModal();
        focusButton.onclick = () => {
          focus = !focus;
          store.set('theory-focus-mode', focus);
          refresh();
        };
        wide.addEventListener('change', refresh, { signal });
        refresh();
      }
      if (workspace) jump = connectWorkspace(box, topic, signal);
      if (sectionNavigation) startStudy({
        store, topic, marker: box.querySelector('.theory-end'), signal,
        refresh: () => { if (!signal.aborted) refreshStudy(box); },
      });
      if (sectionNavigation && new URLSearchParams(location.hash.split('?')[1]).has('contents')) {
        drawer.showModal();
      }
      else trackReading(box, topic, signal);
    }

    connectSectionTree(box, topic, signal);
    if (sectionNavigation) {
      refreshStudy(box);
      box.addEventListener('change', event => {
        if (!event.target.matches('[data-study-filter]')) return;
        studyFilter = event.target.value;
        refreshStudy(box);
      }, { signal });
      box.addEventListener('click', event => {
        if (!event.target.closest('[data-study-reset]') || !confirm('Reset study time? Read progress will be kept.')) return;
        const reset = () => { store.set(studyKey + '-reset', Date.now()); store.set(studyKey, {}); refreshStudy(box); };
        if (navigator.locks) navigator.locks.request('lx:theory-study', reset);
        else reset();
      }, { signal });
      window.addEventListener('storage', event => {
        if (event.key === 'lx:' + studyKey || event.key === 'lx:theory-read') refreshStudy(box);
      }, { signal });
    }

    // Hash navigation owns the route. In-page controls never replace it.
    box.addEventListener('click', async (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.dataset.heading) {
        button.closest('dialog')?.close();
        const heading = document.getElementById(button.dataset.heading);
        if (heading && jump) jump(heading);
        else heading?.scrollIntoView({ block: 'start' });
        heading?.setAttribute('tabindex', '-1');
        heading?.focus({ preventScroll: true });
      }
      if (button.hasAttribute('data-copy-theory')) {
        const code = button.closest('.theory-code, .theory-remember')?.querySelector('code');
        if (!code) return;
        try {
          await navigator.clipboard.writeText(code.textContent);
          button.textContent = 'Copied';
          if (button.closest('.theory-remember')) button.setAttribute('aria-label', 'Takeaway command copied');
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
      if (topic && ['ArrowLeft', 'ArrowRight', ...(workspace ? ['j', 'k'] : [])].includes(event.key)) {
        const target = adjacentTopic(topic, ['ArrowLeft', 'k'].includes(event.key) ? -1 : 1);
        if (!target) return;
        event.preventDefault();
        location.hash = address(target);
      }
    }, { signal });
  }
  return renderTheoryPane;
}

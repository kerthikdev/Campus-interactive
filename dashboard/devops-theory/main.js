import '../../shared/clean-url.js'; // clean URLs: must stay the first import
import { route as __route } from '../../shared/clean-url.js';
import '../../linux/src/styles.css';
import { createTheoryReader } from '../../linux/src/theory-reader.js';
import { icon } from '../../linux/src/icons.js';
import { theoryProgress, theoryReadKey, theoryStore } from './storage.js';
import { courses } from './data/index.json';
import './library.css';

const loaders = import.meta.glob(['./data/*.json', '!./data/index.json', '!./data/parity.json'], { import: 'default' });
const readers = new Map();
const safe = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const progress = (id) => {
  try { return theoryProgress(JSON.parse((globalThis.campusStorage ?? localStorage).getItem(theoryReadKey(id)))); } catch { return 0; }
};
const lastCourse = {
  get() { try { return (globalThis.campusStorage ?? localStorage).getItem('devops-theory:last-course'); } catch { return null; } },
  set(id) { try { (globalThis.campusStorage ?? localStorage).setItem('devops-theory:last-course', id); } catch {} },
};
const theoryHref = (id) => id === 'linux' ? '../linux/#/practice/theory' : '#/' + id;
const resumeHref = (id) => {
  if (id === 'linux') return theoryHref(id);
  const route = theoryStore(id).get('theory-last', null);
  return typeof route === 'string' && /^m\d{2}\/p\d+\/s\d+$/.test(route) ? theoryHref(id) + '/' + route : theoryHref(id);
};
const total = courses.reduce((sum, course) => sum + course.topics, 0);

document.querySelector('#app').innerHTML = `<div class="window theory-library-window">
  <header class="topbar theory-library-top">
    <a class="brand" href="../#/devops" title="Back to dashboard" aria-label="Back to dashboard">${icon('book', 20)} <span>DevOps <mark>Theory</mark></span></a>
    <div class="topbar__right">
      <a class="btn btn--sm" href="../#/devops">${icon('left', 13)} DevOps dashboard</a>
      <button class="icon-btn" id="theme-btn" type="button" aria-label="Toggle dark mode"></button>
    </div>
  </header>
  <div class="theory-library-scroll">
    <main class="main theory-library-main" id="theory-app"></main>
  </div>
</div>`;
const surface = document.querySelector('#theory-app');
const scroll = surface.parentElement;
const toggle = document.querySelector('#theme-btn');
const updateTheme = () => {
  const dark = document.documentElement.dataset.theme === 'dark';
  toggle.innerHTML = icon(dark ? 'sun' : 'moon', 17);
  toggle.setAttribute('aria-pressed', String(dark));
};
toggle.onclick = () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  for (const key of ['hub:theme', 'lx:theme']) {
    try { (globalThis.campusStorage ?? localStorage).setItem(key, JSON.stringify(theme)); } catch {}
  }
  updateTheme();
};
updateTheme();

function library() {
  const recent = courses.find(({ id }) => id === lastCourse.get());
  document.title = 'DevOps Theory — LearnHub';
  surface.innerHTML = `
    <header class="theory-library-heading"><h1>DevOps Theory</h1>
      <p>Read across ${courses.length} courses, from Linux fundamentals through SRE Concepts.</p>
      <span class="tag tag--technique">${total} reading topics</span>
    </header>
    ${recent ? `<section class="card theory-resume theory-library-resume">
      <div><h2>Continue reading</h2><p>${safe(recent.title)}</p></div>
      <a class="btn btn--sm btn--primary" href="${resumeHref(recent.id)}">Continue ${icon('right', 13)}</a>
    </section>` : ''}
    <div class="theory-grid">
      ${courses.map(({ id, number, title, outcome, modules, topics }) => {
        const count = Math.min(progress(id), topics);
        return `<article class="card theory-module">
          <span class="eyebrow">Course ${String(number).padStart(2, '0')}</span>
          <h2>${safe(title)}</h2><p class="theory-library-outcome">${safe(outcome)}</p>
          <p>${modules} modules · ${topics} topics</p>
          <div class="theory-module__progress">
            <progress max="${topics}" value="${count}" aria-label="${safe(title)} reading progress"></progress>
            <small>${count}/${topics} read</small>
          </div>
          <a class="btn btn--sm" href="${count ? resumeHref(id) : theoryHref(id)}">${count ? 'Continue' : 'Open theory'} ${icon('right', 13)}</a>
        </article>`;
      }).join('')}
    </div>`;
}

let revision = 0;
async function render() {
  const current = ++revision;
  const [id, ...parts] = __route.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const course = courses.find((entry) => entry.id === id);
  scroll.scrollTop = 0;
  if (!course) { library(); return; }
  if (id === 'linux') { location.replace(theoryHref(id)); return; }
  try {
    const box = document.createElement('div');
    surface.replaceChildren(box);
    box.textContent = 'Loading theory…';
    if (!readers.has(id)) {
      const data = await loaders[`./data/${id}.json`]();
      readers.set(id, createTheoryReader({
        modules: data.modules, root: '#/' + id, store: theoryStore(id),
        title: course.title + ' Theory', description: course.modules + ' modules · ' + course.topics + ' topics',
        libraryHref: '#/', courseHref: '../' + id + '/',
        loadModule: () => data, loadSearch: () => Promise.resolve(data.search),
      }));
    }
    if (current !== revision) return;
    lastCourse.set(id);
    document.title = course.title + ' Theory — LearnHub';
    await readers.get(id)(box, parts);
  } catch {
    if (current === revision) surface.innerHTML = '<p role="alert">Could not load course theory. Reload the page to try again.</p>';
  }
}
window.addEventListener('hashchange', render);
render();

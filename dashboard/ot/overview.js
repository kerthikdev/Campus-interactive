import { route as __route } from '../../shared/clean-url.js';
import { icon } from '../../linux/src/icons.js';
import { renderTopbar } from '../src/topbar.js';
import { LEVELS, DOMAINS, TOPICS } from './syllabus.js';
import { LESSONS } from './course.js';
const liveSections = new Set(LESSONS.map((l) => l.id));
import { tracks } from './tracks.js';
import './ot.css';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const live = new Set(LESSONS.map((l) => l.id));
const pad = (n) => String(n).padStart(2, '0');
const byLevel = (level) => DOMAINS.map((d, i) => ({ ...d, n: i + 1 })).filter((d) => d.level === level.title);

const sectionCard = (d) => `
  <article class="otv-section card" id="${d.id}">
    <header><span class="otv-num">${pad(d.n)}</span><div><h3>${esc(d.title)}</h3><p>${esc(d.goal)}</p></div><span class="otv-count">${esc(d.label)} · ${d.topics.length} lessons</span></header>
    <ol class="otv-topics">${d.topics.map((t, i) => `
      <li class="${liveSections.has(d.id) ? 'is-live' : ''}"><span class="otv-tn">${d.n}.${i + 1}</span><div><b>${esc(t.title)}</b><small>${esc(t.summary)}</small></div>${liveSections.has(d.id) ? `<a class="otv-go" href="./#/${d.id}/${i + 1}">Learn</a>` : ''}</li>`).join('')}
    </ol>
  </article>`;

document.querySelector('#app').innerHTML = `
  <div class="ot-app">
    ${renderTopbar({ active: 'ot', tracks, courseById: () => null, homeHref: '../#/tracks' })}
    <main class="otv">
      <section class="otv-hero">
        <div class="ot-crumb"><a href="../#/tracks">All tracks</a><span>/</span><a href="../#/ot">OT courses</a><span>/</span><span>Syllabus</span></div>
        <span class="eyebrow">OPERATIONAL TECHNOLOGY SECURITY</span>
        <h1>From zero to a job in OT security.</h1>
        <p>A job-ready path through industrial control systems, networks, protocols, standards, detection and incident response, ending with hands-on labs, a capstone and interview preparation.</p>
        <div class="otv-stats">
          <span><b>${LEVELS.length}</b> levels</span><span><b>${DOMAINS.length}</b> sections</span><span><b>${TOPICS.length}</b> sub-sections</span><span><b>${LESSONS.length}</b> sections live</span>
        </div>
        <nav class="otv-jump" aria-label="Levels">${LEVELS.map((l, i) => `<a href="#lvl-${l.id}"><span>${i + 1}</span>${l.title}<small>${byLevel(l).length} sections</small></a>`).join('')}</nav>
      </section>
      ${LEVELS.map((l, i) => `
      <section class="otv-level otv-level--${l.id}" id="lvl-${l.id}">
        <header class="otv-level__head"><span class="otv-badge">LEVEL ${i + 1}</span><h2>${l.title}</h2><p>${esc(l.blurb)}</p></header>
        <div class="otv-grid">${byLevel(l).map(sectionCard).join('')}</div>
      </section>`).join('')}
      <footer class="otv-foot muted small">Lessons go live topic by topic. Progress is saved in this browser.</footer>
    </main>
  </div>`;

document.querySelector('#theme-btn')?.addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem('hub:theme', JSON.stringify(theme)); } catch {}
});
document.querySelector('.hub-nav .is-active')?.scrollIntoView({ block: 'nearest', inline: 'center' });

// Deep links from the dashboard (#/<sectionId>/<step>) jump to that section and sub-section.
function focusFromHash() {
  const [, sid, n] = __route.hash.match(/^#\/([\w-]+)(?:\/(\d+))?/) || [];
  const card = sid && document.getElementById(sid);
  if (!card) return;
  document.querySelectorAll('.otv-topics li.is-target').forEach((li) => li.classList.remove('is-target'));
  const row = n ? card.querySelectorAll('.otv-topics li')[Number(n) - 1] : null;
  row?.classList.add('is-target');
  (row || card).scrollIntoView({ block: 'center' });
}
focusFromHash();
addEventListener('hashchange', focusFromHash);

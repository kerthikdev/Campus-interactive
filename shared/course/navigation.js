// These courses are tracks of their own; every other course belongs to the DevOps track.
const ownTrack = new Set(['cloud', 'system-design', 'sre', 'ai']);

export function dashboardUrl(course) {
  const page = ownTrack.has(course) ? '#/tracks' : '#/devops';
  return import.meta.env.DEV
    ? import.meta.env.VITE_DASHBOARD_URL || `http://127.0.0.1:4170/${page}`
    : `../${page}`;
}

export function dashboardTab(icon, href) {
  return `<a class="tab tab--dashboard" href="${href}">${icon('grid', 15)}<span>All Courses</span></a>`;
}

// Keep syllabus rendering and saved progress on the canonical Linux Bible route.
const bibleSyllabi = new Set([
  'networking', 'git', 'shell-scripting', 'python', 'cicd', 'docker', 'docker-compose',
  'kubernetes', 'helm', 'aws', 'terraform', 'ansible', 'monitoring', 'logging-tracing',
  'security-secrets', 'performance-testing', 'gitops', 'service-mesh', 'chaos-engineering', 'ot',
]);

export function bibleHref(course, base = '../linux/') {
  return base + '#/bible' + (bibleSyllabi.has(course) ? '/' + course : '');
}

export function bibleLink(icon, course) {
  const base = import.meta.env.DEV
    ? new URL('/linux/', import.meta.env.VITE_BIBLE_URL || 'http://127.0.0.1:4183').href
    : '../linux/';
  const href = bibleHref(course, base).replaceAll('&', '&amp;').replaceAll('"', '&quot;');
  return `<a class="tab course-bible-tab" href="${href}">${icon('book', 15)}<span>Syllabus</span></a>`;
}

// Three dots, so it is not mistaken for the sections button, which has the three lines.
export const MORE_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';

export function courseNavigation(icon, course, playground = 'play') {
  const tab = (view, label, glyph) =>
    `<button type="button" class="tab" data-view="${view}" aria-label="${label}">${icon(glyph, 15)}<span>${label}</span></button>`;
  return `
    <button type="button" class="icon-btn course-nav-toggle" aria-label="Course navigation" aria-controls="course-navigation" aria-expanded="false">${MORE_ICON}</button>
    <nav class="tabs course-navigation" id="course-navigation" aria-label="Course navigation">
      ${tab('learn', 'Lessons', 'play')}
      ${tab('practice', 'Practice', 'target')}
      ${bibleLink(icon, course)}
      ${tab('classroom', 'Whiteboard', 'layout')}
      ${tab(playground, playground === 'lab' ? 'Design Lab' : 'Playground', 'terminal')}
      ${tab('cheats', 'Cheat Sheets', 'list')}
      ${dashboardTab(icon, dashboardUrl(course).replaceAll('&', '&amp;').replaceAll('"', '&quot;'))}
    </nav>`;
}

export function connectCourseNavigation() {
  const toggle = document.querySelector('.course-nav-toggle');
  const nav = document.getElementById('course-navigation');
  const close = () => toggle.setAttribute('aria-expanded', 'false');
  toggle.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
  });
  nav.addEventListener('click', event => {
    if (event.target.closest('.tab') && toggle.getAttribute('aria-expanded') === 'true') {
      close();
      toggle.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target) && !nav.contains(event.target)) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      close();
      toggle.focus();
    }
  });
}

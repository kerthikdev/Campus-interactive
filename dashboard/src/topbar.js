import './topbar.css';
import { icon } from '../../linux/src/icons.js';

const rootHref = (base, path = '') => `${base}${path}`;

/** Shared dashboard navigation for the dashboard and static informational pages. */
export function renderTopbar({ active = '', tracks, courseById, base = './', homeHref = base }) {
  const shared = typeof location !== 'undefined' && location.port === '4183';
  const items = tracks.map((track) => {
    const course = track.course ? courseById(track.course) : track;
    const href = track.href || (track.course
      ? rootHref(base, course.path.replace(/^\.\//, ''))
      : `${base}#/${track.id}`);
    const isActive = active === track.id;
    return `<a href="${href}" class="tab ${isActive ? 'is-active' : ''}"${isActive ? ' aria-current="page"' : ''}>${icon(course.icon, 15)}<span>${course.name}</span></a>`;
  }).join('');

  return `<header class="topbar">
    <a class="brand" href="${homeHref}" aria-label="Course dashboard">
      <svg class="hub-logo" width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="3" width="11" height="11" rx="3" class="h1"/><rect x="18" y="3" width="11" height="11" rx="3" class="h2"/><rect x="3" y="18" width="11" height="11" rx="3" class="h3"/><rect x="18" y="18" width="11" height="11" rx="3" class="h4"/></svg>
      <span>Course <mark>Dashboard</mark></span>
    </a>
    <nav class="hub-nav" aria-label="Learning tracks">${items}<a href="${active === 'internship' ? './' : rootHref(base, 'internship/')}" class="tab tab--internship ${active === 'internship' ? 'is-active' : ''}"${active === 'internship' ? ' aria-current="page"' : ''}>${icon('users', 15)}<span>Internship</span> <small class="nav-pill">Apply</small></a></nav>
    <div class="topbar__right">
      <a class="topbar__login" href="${shared ? '/portals' : rootHref(base, 'login.html')}">${shared ? 'My portals' : 'Sign in'}</a>
      <button class="icon-btn" id="theme-btn" type="button" aria-label="Toggle dark mode">${icon(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon', 17)}</button>
    </div>
  </header>`;
}

import { icon } from '../../linux/src/icons.js';

const modules = [
  ['assignments','Assignments','book'],
  ['assessments','Assessments','check'],
  ['labs','Labs','terminal'],
  ['challenges','Challenges','zap'],
  ['projects','Projects','layers'],
];

export function coursework() {
  if (!globalThis.campusStorage) return '';
  const student = globalThis.campusStorage.role === 'student';
  return `<section class="cw" aria-labelledby="cw-title">
    <div class="section-head"><h2 id="cw-title">${student ? 'My coursework' : 'Manage coursework'}</h2>
    <span class="muted small">Shared with Student OS</span></div>
    <div class="cw-grid">${modules.map(([path,label,glyph]) =>
      `<button class="card" data-work="${path}"><span>${icon(glyph,18)}</span>${label}${icon('right',15)}</button>`).join('')}</div>
  </section>`;
}

export function bindCoursework() {
  for (const button of document.querySelectorAll('[data-work]')) {
    button.onclick = () => location.assign('/' + button.dataset.work);
  }
}

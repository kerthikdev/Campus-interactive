import { esc } from '../../shared/practice/model.js';
import { icon } from './icons.js';
import { CHEATS } from './cheatsheet-data.js';
import './cheatsheets.css';

const categories = [['', 'All categories'], ...CHEATS.map(([title], index) => [String(index), title])];
const total = CHEATS.reduce((sum, [, , rows]) => sum + rows.length, 0);

export function renderCheatsheets(box) {
  box.innerHTML = `<section class="command-reference" aria-labelledby="reference-title">
    <header class="command-reference__header">
      <div><h1 id="reference-title">Cheat Sheets</h1><p>Find Linux commands by name or by what you want to do.</p></div>
      <a class="btn btn--sm" href="#/play">${icon('terminal', 14)} Open Playground</a>
    </header>
    <div class="command-reference__layout">
      <nav class="card command-reference__categories" aria-label="Command categories">
        <p>Categories</p>
        ${categories.map(([id, title]) => `<button type="button" data-category="${id}" aria-pressed="${id === ''}">
          <span>${esc(title)}</span><small>${id === '' ? total : CHEATS[Number(id)][2].length}</small></button>`).join('')}
      </nav>
      <div class="command-reference__main">
        <div class="card command-reference__filters">
          <label for="reference-search">Search commands</label>
          <div class="command-reference__search">${icon('search', 16)}
            <input id="reference-search" type="search" placeholder="Try disk space or grep" autocomplete="off">
            <button type="button" class="btn btn--sm" data-clear hidden>Clear</button>
          </div>
          <label class="command-reference__select">Category
            <select>${categories.map(([id, title]) => `<option value="${id}">${esc(title)}</option>`).join('')}</select>
          </label>
        </div>
        <p class="command-reference__count" role="status"></p>
        <div class="command-reference__results"></div>
        <span class="command-reference__assist" role="status" data-copy-status></span>
      </div>
    </div>
  </section>`;
  const search = box.querySelector('input');
  const select = box.querySelector('select');
  const results = box.querySelector('.command-reference__results');
  const count = box.querySelector('.command-reference__count');
  const clear = box.querySelector('[data-clear]');
  const buttons = [...box.querySelectorAll('[data-category]')];
  const copyStatus = box.querySelector('[data-copy-status]');

  function render() {
    const words = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const groups = CHEATS.flatMap(([title, lesson, rows], index) => {
      if (select.value && Number(select.value) !== index) return [];
      const matches = rows.filter(row => {
        const searchable = [title, ...row].join(' ').toLowerCase();
        return words.every(word => searchable.includes(word));
      });
      return matches.length ? [{ title, lesson, rows: matches }] : [];
    });
    const shown = groups.reduce((sum, group) => sum + group.rows.length, 0);
    count.textContent = shown + (shown === 1 ? ' entry' : ' entries');
    clear.hidden = !search.value;
    for (const button of buttons) button.setAttribute('aria-pressed', button.dataset.category === select.value);
    results.innerHTML = groups.map(({ title, lesson, rows }) => `<section class="card command-reference__group">
      <header><h2>${esc(title)}</h2><a href="#/practice/theory/${lesson}" aria-label="Read ${esc(title)} theory">Theory ${icon('right', 12)}</a></header>
      <ul>${rows.map(([command, detail]) => `<li class="command-reference__entry">
        <span class="command-reference__purpose">${esc(detail)}</span>
        <code>${esc(command)}</code>
        <button class="command-reference__copy" type="button" aria-label="Copy example: ${esc(command)}">${icon('copy', 14)}<span>Copy</span></button>
      </li>`).join('')}</ul>
    </section>`).join('') || `<div class="card command-reference__empty">
      <h2>No matching entries</h2><p>Try another term or search all categories.</p>
      <button type="button" class="btn btn--sm" data-reset>Reset filters</button></div>`;
  }

  search.oninput = select.onchange = render;
  clear.onclick = () => { search.value = ''; render(); search.focus(); };
  for (const button of buttons) button.onclick = () => { select.value = button.dataset.category; render(); };
  results.onclick = async event => {
    if (event.target.closest('[data-reset]')) {
      search.value = select.value = '';
      render();
      search.focus();
      return;
    }
    const button = event.target.closest('.command-reference__copy');
    if (!button) return;
    const code = button.closest('li').querySelector('code');
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.querySelector('span').textContent = 'Copied';
      copyStatus.textContent = 'Copied ' + code.textContent;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copyStatus.textContent = 'Example selected. Use your copy shortcut.';
    }
  };
  render();
}

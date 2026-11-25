// Playground: a small simulated shell over an in-memory filesystem, so learners can
// practise commands safely in the browser. Supports pipes (|), > and >>, history (↑/↓)
// and Tab completion. Nothing here touches a real machine.
import { icon } from './icons.js';
import { store } from './store.js';

import { createShell, lookup, USER, HOST, HOME } from './shell/engine.js';

const save = () => store.set('play', shell.state);
const shell = createShell({ snapshot: store.get('play', null), onChange: save });
export const { run } = shell;
const { pretty, completePath } = shell;

// ------------------------------------------------------------------ challenges
const CHALLENGES = [
  ['Print your current directory', () => shell.state.history.some((h) => /^pwd\b/.test(h))],
  ['List everything in your home, including hidden files', () => shell.state.history.some((h) => /^ls\b.*-\w*a/.test(h))],
  ['Create a directory ~/backup', () => lookup(shell.state.fs, `${HOME}/backup`)?.type === 'dir'],
  ['Copy notes.txt into ~/backup', () => lookup(shell.state.fs, `${HOME}/backup/notes.txt`)?.type === 'file'],
  ['Write "hello linux" into ~/hello.txt', () => /hello linux/.test(lookup(shell.state.fs, `${HOME}/hello.txt`)?.content || '')],
  ['Create deploy.sh and make it executable', () => (lookup(shell.state.fs, `${HOME}/deploy.sh`)?.mode || '')[2] === 'x'],
  ['Count the ERROR lines in /var/log/syslog… (it’s protected — try it and read the error)', () => shell.state.history.some((h) => /grep.*ERROR.*syslog|syslog.*grep/.test(h))],
  ['Show the first field (usernames) of /etc/passwd', () => shell.state.history.some((h) => /cut .*-d.*:.*\/etc\/passwd|cut .*\/etc\/passwd/.test(h))],
  ['Find every .py file under your home', () => shell.state.history.some((h) => /^find\b.*\.py/.test(h))],
  ['Delete the ~/backup directory', () => shell.state.done[2] && !lookup(shell.state.fs, `${HOME}/backup`)],
];

// ------------------------------------------------------------------ UI
let cleanup = null;
export function stopPlayground() { cleanup?.(); cleanup = null; }

export function renderPlayground(box) {
  stopPlayground();
  box.innerHTML = `
    <section class="lesson-head">
      <div class="lesson-head__text">
        <h1>Playground</h1>
        <p class="subtitle">A safe, simulated Linux shell in your browser. Type <code>help</code> to see what works — nothing here touches a real machine.</p>
      </div>
      <div class="badges"><span class="badge badge--green">${icon('terminal', 13)} simulated bash</span></div>
    </section>
    <div class="play">
      <section class="term" id="term">
        <div class="term__bar"><i></i><i></i><i></i><span>${USER}@${HOST}: bash</span></div>
        <div class="term__screen" id="term-screen"></div>
      </section>
      <aside class="card play__side">
        <div class="play__head"><span class="eyebrow">Challenges</span><span class="small muted" id="ch-count"></span></div>
        <ul class="challenges" id="challenges"></ul>
        <button class="btn btn--sm" id="play-reset">${icon('replay', 13)}<span>Reset playground</span></button>
      </aside>
    </div>`;

  const screen = box.querySelector('#term-screen');
  let histIdx = shell.state.history.length;

  const promptHTML = () => `<span class="t-user">${USER}@${HOST}</span>:<span class="t-path">${escapeHtml(pretty(shell.state.cwd))}</span>$ `;
  const print = (html, cls = '') => {
    const div = document.createElement('div');
    div.className = `t-line ${cls}`;
    div.innerHTML = html;
    screen.insertBefore(div, inputLine);
  };

  const inputLine = document.createElement('div');
  inputLine.className = 't-line t-input';
  inputLine.innerHTML = `<span class="t-prompt"></span><input id="term-input" autocomplete="off" spellcheck="false" aria-label="Shell input" />`;
  screen.appendChild(inputLine);
  const input = inputLine.querySelector('input');
  const refreshPrompt = () => { inputLine.querySelector('.t-prompt').innerHTML = promptHTML(); };

  print(`<span class="t-dim">Welcome to the Learn Linux playground. Type <b>help</b> to begin, or work through the challenges →</span>`);
  refreshPrompt();

  function renderChallenges() {
    CHALLENGES.forEach(([, test], i) => { if (!shell.state.done[i] && test()) shell.state.done[i] = true; });
    const n = CHALLENGES.filter((_, i) => shell.state.done[i]).length;
    box.querySelector('#ch-count').textContent = `${n} / ${CHALLENGES.length}`;
    box.querySelector('#challenges').innerHTML = CHALLENGES.map(([t], i) => `<li class="${shell.state.done[i] ? 'is-checked' : ''}"><span class="box">${icon('check', 11)}</span>${t}</li>`).join('');
    save();
  }
  renderChallenges();

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const line = input.value;
      print(promptHTML() + escapeHtml(line));
      input.value = '';
      const res = run(line);
      if (res.clear) [...screen.querySelectorAll('.t-line:not(.t-input)')].forEach((n) => n.remove());
      if (res.out) print(escapeHtml(res.out));
      if (res.err) print(escapeHtml(res.err), 't-err');
      histIdx = shell.state.history.length;
      refreshPrompt();
      renderChallenges();
      screen.scrollTop = screen.scrollHeight;
    } else if (e.key === 'ArrowUp') {
      if (histIdx > 0) input.value = shell.state.history[--histIdx];
      e.preventDefault();
    } else if (e.key === 'ArrowDown') {
      histIdx = Math.min(shell.state.history.length, histIdx + 1);
      input.value = shell.state.history[histIdx] ?? '';
      e.preventDefault();
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const words = input.value.split(' ');
      const last = words.pop();
      const choices = last.includes('/') || words.length
        ? completePath(last)
        : shell.commands().filter((c) => c.startsWith(last));
      if (choices.length === 1) input.value = [...words, choices[0]].join(' ');
      else if (choices.length > 1) { print(promptHTML() + escapeHtml(input.value)); print(escapeHtml(choices.join('  '))); }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      [...screen.querySelectorAll('.t-line:not(.t-input)')].forEach((n) => n.remove());
    }
  });
  const focus = () => input.focus();
  box.querySelector('#term').addEventListener('click', focus);
  box.querySelector('#play-reset').onclick = () => { run('reset'); screen.querySelectorAll('.t-line:not(.t-input)').forEach((n) => n.remove()); print('<span class="t-dim">Playground reset.</span>'); refreshPrompt(); renderChallenges(); focus(); };
  setTimeout(focus, 50);
  cleanup = () => {};
}

const escapeHtml = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

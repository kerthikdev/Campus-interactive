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

const challengeHints = [
  'Use pwd to print the working directory.',
  'The -a option includes names that start with a dot.',
  'Use mkdir with ~/backup as the new directory.',
  'Give cp the source file first and the backup directory second.',
  'Send echo output to a file with >.',
  'Create the file, then add owner execute permission with chmod u+x.',
  'Try grep -c ERROR /var/log/syslog and read the resulting message.',
  'Use cut with a colon delimiter and select the first field.',
  'Use find with a quoted filename pattern so the shell passes it unchanged.',
  'Inspect the backup directory before removing it. Work only in this sandbox.',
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
        <p class="subtitle">Practice Linux commands or connect to your own server.</p>
      </div>
    </section>
    <div class="ssh-actions play-modes" role="group" aria-label="Terminal mode">
      <button class="btn btn--sm btn--primary" type="button" data-play-mode="practice" aria-pressed="true">Practice shell</button>
      <button class="btn btn--sm" type="button" data-play-mode="ssh" aria-pressed="false">Remote SSH</button>
    </div>
    <section class="play-ssh" hidden></section>
    <div class="play">
      <section class="term" id="term">
        <div class="term__bar"><i></i><i></i><i></i><span>${USER}@${HOST}: bash</span></div>
        <div class="term__screen" id="term-screen"></div>
      </section>
      <aside class="card play__side">
        <div class="play__head"><span class="eyebrow">Challenges</span><span class="small muted" id="ch-count"></span></div>
        <ul class="challenges" id="challenges"></ul>
        <details class="play-help"><summary>Hint for the next challenge</summary><p id="play-challenge-hint"></p></details>
        <details class="play-help"><summary>Command examples</summary>
          <div>${['help', 'pwd', 'ls -a', 'cat notes.txt'].map(command => `<button class="btn btn--sm" type="button" data-example="${command}"><code>${command}</code></button>`).join('')}</div>
        </details>
        <button class="btn btn--sm" id="play-reset">${icon('replay', 13)}<span>Reset playground</span></button>
      </aside>
    </div>
    <dialog class="card lab-dialog" id="play-reset-dialog" aria-labelledby="play-reset-title">
      <form method="dialog"><h2 id="play-reset-title">Reset playground?</h2>
        <p>This clears the saved playground filesystem, history and challenge progress.</p>
        <div><button class="btn" value="cancel" autofocus>Cancel</button>
          <button class="btn btn--primary" value="reset">Reset playground</button></div>
      </form>
    </dialog>`;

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
  inputLine.innerHTML = `<span class="t-prompt"></span><input id="term-input" autocomplete="off" spellcheck="false" placeholder="Type a command" autocapitalize="off" autocorrect="off" enterkeyhint="go" aria-label="Shell input" /><button class="lab-run play-run" type="button" aria-label="Run command">↵</button>`;
  screen.append(inputLine);
  const input = inputLine.querySelector('input');
  const refreshPrompt = () => { inputLine.querySelector('.t-prompt').innerHTML = promptHTML(); };

  print(`<span class="t-dim">Welcome to the Learn Linux playground. Type <b>help</b> at the prompt below.</span>`);
  refreshPrompt();

  function renderChallenges() {
    CHALLENGES.forEach(([, test], i) => { if (!shell.state.done[i] && test()) shell.state.done[i] = true; });
    const n = CHALLENGES.filter((_, i) => shell.state.done[i]).length;
    box.querySelector('#ch-count').textContent = `${n} / ${CHALLENGES.length}`;
    box.querySelector('#challenges').innerHTML = CHALLENGES.map(([title], i) => {
      const done = shell.state.done[i];
      return `<li class="${done ? 'is-checked' : ''}"><span class="box" aria-hidden="true">${icon('check', 11)}</span>
        <span>${title}${done ? ' <small>· Done</small>' : ''}</span></li>`;
    }).join('');
    const next = CHALLENGES.findIndex((_, index) => !shell.state.done[index]);
    box.querySelector('#play-challenge-hint').textContent = next < 0 ? 'All challenges complete.' : challengeHints[next];
    save();
  }
  renderChallenges();

  function execute() {
    const line = input.value.trim();
    if (!line) return;
    print(promptHTML() + escapeHtml(line));
    input.value = '';
    const res = run(line);
    if (res.clear) screen.querySelectorAll('.t-line:not(.t-input)').forEach(node => node.remove());
    if (res.out) print(escapeHtml(res.out));
    if (res.err) print(escapeHtml(res.err), 't-err');
    if (res.code) print('Exit ' + res.code, 't-err');
    histIdx = shell.state.history.length;
    refreshPrompt();
    renderChallenges();
    screen.scrollTop = screen.scrollHeight;
  }

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.isComposing) execute();
    else if (e.key === 'ArrowUp') {
      if (histIdx > 0) input.value = shell.state.history[--histIdx];
      e.preventDefault();
    } else if (e.key === 'ArrowDown') {
      histIdx = Math.min(shell.state.history.length, histIdx + 1);
      input.value = shell.state.history[histIdx] ?? '';
      e.preventDefault();
    } else if (e.key === 'Tab' && !e.shiftKey && input.value.trim()) {
      const words = input.value.split(' ');
      const last = words.pop();
      const choices = last.includes('/') || words.length
        ? completePath(last)
        : shell.commands().filter((c) => c.startsWith(last));
      if (choices.length === 1 && choices[0] !== last) {
        e.preventDefault();
        input.value = [...words, choices[0]].join(' ');
      }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      [...screen.querySelectorAll('.t-line:not(.t-input)')].forEach((n) => n.remove());
    }
  });
  const focus = () => {
    input.focus({ preventScroll: true });
    screen.scrollTop = screen.scrollHeight;
  };
  const terminal = box.querySelector('#term');
  terminal.addEventListener('click', event => {
    if (event.target.closest('input, button, a') || !window.getSelection()?.isCollapsed) return;
    focus();
  });
  inputLine.querySelector('button').onclick = () => { execute(); focus(); };
  box.querySelectorAll('[data-example]').forEach(button => {
    button.onclick = () => { input.value = button.dataset.example; focus(); };
  });
  const resetDialog = box.querySelector('#play-reset-dialog');
  box.querySelector('#play-reset').onclick = () => { resetDialog.returnValue = 'cancel'; resetDialog.showModal(); };
  resetDialog.addEventListener('close', () => {
    if (resetDialog.returnValue !== 'reset') return;
    run('reset');
    screen.querySelectorAll('.t-line:not(.t-input)').forEach(node => node.remove());
    print('<span class="t-dim">Playground reset.</span>');
    histIdx = shell.state.history.length;
    refreshPrompt();
    renderChallenges();
    focus();
  });
  if (matchMedia('(pointer: fine)').matches && document.activeElement === document.body) focus();
  let disposeSSH;
  let mode = 'practice';
  const sshPanel = box.querySelector('.play-ssh');
  const practicePanel = box.querySelector('.play');
  const controls = [...box.querySelectorAll('[data-play-mode]')];
  let mounted = true;
  let generation = 0;
  for (const control of controls) control.onclick = async () => {
    if (mode === control.dataset.playMode) return;
    mode = control.dataset.playMode;
    const current = ++generation;
    disposeSSH?.();
    disposeSSH = undefined;
    practicePanel.hidden = mode === 'ssh';
    sshPanel.hidden = mode !== 'ssh';
    for (const item of controls) {
      item.setAttribute('aria-pressed', String(item === control));
      item.classList.toggle('btn--primary', item === control);
    }
    if (mode === 'practice') { focus(); return; }
    sshPanel.textContent = 'Loading SSH terminal…';
    try {
      const { mountSSH } = await import('./ssh/terminal.js');
      if (mounted && current === generation) disposeSSH = mountSSH(sshPanel);
    } catch {
      if (mounted && current === generation) sshPanel.textContent = 'SSH terminal could not load. Reload and try again.';
    }
  };
  cleanup = () => { mounted = false; disposeSSH?.(); };
  if (new URLSearchParams(location.search).get('terminal') === 'ssh') {
    controls.find(control => control.dataset.playMode === 'ssh').click();
  }
}

const escapeHtml = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

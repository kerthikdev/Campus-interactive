import { icon } from './icons.js';
import { store } from './store.js';
import { renderPractice as renderQuiz } from './practice.js';
import { openLab, gradeLab } from './shell/checks.js';
import { sections, projects } from './practice-data/index.json';
import './labs.css';

const loaders = import.meta.glob(['./practice-data/*.json', '!./practice-data/index.json'], { import: 'default' });
const sectionsById = new Map(sections.map((s) => [s.id, s]));
const cache = new Map();
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (match) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[match]);
const getProgress = () => store.get('lab-progress', {}) ?? {};
const url = (id, lab) => '#/practice/' + id + (lab ? '/' + lab : '');
const sessionKey = (lab) => 'lab-session:' + lab.id;
const status = (lab, progress) => progress[lab.id]?.completed ? 'Done' : progress[lab.id]?.started ? 'In progress' : 'Not started';
const sectionDone = (section, progress) => Object.values(progress).filter((record) => record.section === section && record.completed).length;
const slug = (kind) => ({ 'Not started': 'new', 'In progress': 'active', Done: 'done' })[kind];

function sectionList(sectionId, labId, labs, progress) {
  return sections.map((section, i) => {
    const selected = section.id === sectionId;
    const done = sectionDone(section.id, progress);
    return `<li class="lab-section${selected ? ' lab-section--open' : ''}">
      <a class="lab-section__link" href="${url(section.id)}"${selected && !labId ? ' aria-current="page"' : ''}>
        <span class="topic-num">${String(i + 1).padStart(2, '0')}</span>
        <span class="lab-section__title">${esc(section.title)}</span><span class="lab-count">${done}/${section.count}</span>
        <progress aria-label="${esc(section.title)} labs complete" max="${section.count || 1}" value="${done}"></progress>
      </a>
      ${selected && labs.length ? `<ul class="lab-section__items">${labs.map((lab) => {
        const current = status(lab, progress);
        return `<li><a href="${url(section.id, lab.id)}"${lab.id === labId ? ' aria-current="page"' : ''}>
          <span>${esc(lab.title)}</span><span class="lab-state lab-state--${slug(current)}">${current}</span></a></li>`;
      }).join('')}</ul>` : ''}
    </li>`;
  }).join('');
}

function labList(section, labs, briefs, progress) {
  return `<section class="card lab-sheet">
    <span class="eyebrow">Section labs</span><h2>${esc(section.title)}</h2>
    ${briefs.length ? `<details class="lab-briefs">
      <summary>Course briefs <span class="lab-count">${briefs.length}</span></summary>
      <p>Read the original task or assignment and complete it in a Linux environment.</p>
      <ul class="lab-library">${briefs.map((brief) => `<li><a href="${url(section.id, brief.id)}">
        <strong>${esc(brief.title)}</strong><span class="lab-state">${brief.source === 'c1-task' ? 'Task' : 'Assignment'}</span>${icon('right', 13)}</a></li>`).join('')}</ul>
    </details>` : ''}
    ${labs.length ? `<ul class="lab-library">${labs.map((lab) => {
      const current = status(lab, progress);
      return `<li><a href="${url(section.id, lab.id)}"><span>
        <strong>${esc(lab.title)}</strong><small>${lab.goals.length} ${lab.goals.length === 1 ? 'goal' : 'goals'}${lab.transcripts ? ' · Guided simulation' : ''}</small>
        </span><span class="lab-state lab-state--${slug(current)}">${current}</span>${icon('right', 13)}</a></li>`;
    }).join('')}</ul>` : `<p>There are no runnable practice labs for this section yet.</p>
      <a class="btn btn--sm" href="#/${section.id}/1">Review the lesson</a>`}

  </section>`;
}

function briefView(section, brief) {
  return `<article class="card lab-sheet lab-source-brief">
    <div class="lab-brief__meta"><a href="${url(section.id)}">${icon('left', 13)} ${esc(section.title)}</a>
      <span class="tag tag--technique">Course brief</span></div>
    <h2>${esc(brief.title)}</h2><p>${esc(brief.scenario)}</p>
    <h3>Requirements</h3><ol>${brief.requirements.map(({ text }) => `<li>${esc(text)}</li>`).join('')}</ol>
    ${brief.expectedOutput ? `<h3>Expected result</h3><p>${esc(brief.expectedOutput)}</p>` : ''}
    <p>Complete this activity in a Linux environment. It has no automatic checks in Practice.</p>
    <a class="btn btn--sm" href="${esc(brief.learnLink)}">Review the lesson</a>
  </article>`;
}
function projectList(progress) {
  return `<div class="lab-projects">${projects.map((project) => {
    const done = project.stages.filter((stage) => progress[stage.id]?.completed).length;
    return `<article class="card lab-project">
      <span class="eyebrow">Mini project · ${done}/${project.stages.length} practice stages</span>
      <h2>${esc(project.title)}</h2><p>${esc(project.scenario)}</p>
      <details><summary>Project requirements</summary><ul>${project.requirements.map((requirement) => `<li>${esc(requirement)}</li>`).join('')}</ul>
      ${project.deliverable ? `<p>${esc(project.deliverable)}</p>` : ''}</details>
      ${project.stages.length ? `<h3>Related simulator practice</h3><ol>${project.stages.map((stage) => `<li>
        <a href="${url(stage.section, stage.id)}">${esc(stage.title)}</a>
        <span class="lab-state lab-state--${slug(status(stage, progress))}">${status(stage, progress)}</span></li>`).join('')}</ol>` :
        '<p>This project requires a separate Linux environment.</p>'}
    </article>`;
  }).join('')}</div>`;
}

export async function renderLabs(box, path) {
  const [sectionId = 'files', labId] = path;
  const view = ['theory', 'projects', 'quiz'].includes(sectionId) ? sectionId : 'labs';
  const progress = getProgress();
  box.innerHTML = `<div class="labs">
    <header class="lesson-head lab-head">
      <div class="lesson-head__text"><h1>Practice</h1><p class="subtitle">${view === 'theory' ? 'Read the course and explore related hands-on labs.' : 'Build Linux skills in a virtual terminal.'}</p></div>
      <div class="lab-overall"><strong>${Object.values(progress).filter((record) => record.completed).length}</strong><span> labs done</span></div>
    </header>
    <nav class="lab-tabs" aria-label="Practice views">
      ${[['Theory', '#/practice/theory', 'theory'], ['Labs', '#/practice', 'labs'], ['Projects', '#/practice/projects', 'projects'], ['Quiz', '#/practice/quiz', 'quiz']].map(([label, href, key]) =>
        `<a class="btn btn--sm${view === key ? ' btn--primary' : ''}" href="${href}"${view === key ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
      <a class="btn btn--sm lab-play" href="#/play">${icon('terminal', 13)} Playground</a>
    </nav>
    <div class="lab-content${view === 'quiz' ? ' lab-content--quiz' : ''}" aria-busy="true"></div>
  </div>`;
  const content = box.querySelector('.lab-content');
  if (view === 'theory') {
    try {
      const { renderTheoryPane } = await import('./theory.js');
      if (content.isConnected && !content.closest('[hidden]')) await renderTheoryPane(content, path.slice(1));
    } catch {
      content.removeAttribute('aria-busy');
      content.innerHTML = '<p role="alert">Could not load Linux Theory. Reload the page to try again.</p>';
    }
    return;
  }
  if (view === 'quiz') {
    renderQuiz(content);
    content.removeAttribute('aria-busy');
    return;
  }
  if (view === 'projects') {
    content.innerHTML = projectList(progress);
    content.removeAttribute('aria-busy');
    return;
  }

  const section = sectionsById.get(sectionId) ?? sectionsById.get('files');
  let entries;
  try {
    if (!cache.has(section.id)) cache.set(section.id, await loaders[`./practice-data/${section.id}.json`]());
    entries = cache.get(section.id);
  } catch {
    content.innerHTML = '<p role="alert">Could not load the labs. Reload this page to try again.</p>';
    content.removeAttribute('aria-busy');
    return;
  }
  if (!content.isConnected) return;
  const labs = entries.filter(({ mode }) => mode !== 'brief');
  const briefs = entries.filter(({ mode }) => mode === 'brief');
  const lab = labs.find(({ id }) => id === labId);
  const brief = briefs.find(({ id }) => id === labId);
  content.innerHTML = `<div class="lab-layout">
    <details class="card lab-catalog"${lab || brief ? '' : ' open'}>
      <summary>Browse sections <span class="lab-count">${sections.length}</span></summary>
      <nav aria-label="Linux practice sections"><ol>${sectionList(section.id, lab?.id ?? brief?.id, labs, progress)}</ol></nav>
    </details>
    <div class="lab-main">${lab ? '<div class="lab-workspace"></div>' : brief ? briefView(section, brief) : labList(section, labs, briefs, progress)}</div>
  </div>`;
  content.removeAttribute('aria-busy');
  const catalog = content.querySelector('.lab-catalog');
  if (matchMedia('(min-width: 751px)').matches) catalog.open = true;
  const currentSection = content.querySelector('.lab-section--open');
  if (currentSection && catalog.open) catalog.querySelector('nav').scrollTop = Math.max(0, currentSection.offsetTop - catalog.querySelector('ol').offsetTop - 46);
  if (lab) mountLab(content, lab, labs, section, box);
}

function mountLab(content, lab, labs, section, box) {
  const workspace = content.querySelector('.lab-workspace');
  const stored = store.get(sessionKey(lab), {}) ?? {};
  let entered = Array.isArray(stored.entered) ? stored.entered.filter((line) => typeof line === 'string') : [];
  let hints = Object.fromEntries(Object.entries(stored.hints ?? {}).filter(([index, count]) =>
    /^\d+$/.test(index) && +index < lab.goals.length && Number.isInteger(count) && count >= 1 && count <= 3));
  let shell = openLab(lab);
  const next = labs[labs.indexOf(lab) + 1];
  const nextSection = sections.slice(sections.indexOf(section) + 1).find(({ count }) => count > 0);
  const nextLink = next ? url(section.id, next.id) : nextSection ? url(nextSection.id) : '#/practice';
  workspace.innerHTML = `
    <section class="card lab-sheet lab-brief" aria-labelledby="lab-title">
      <div class="lab-brief__meta">
        <a href="${url(section.id)}">${icon('left', 13)} ${esc(section.title)}</a>
        ${lab.transcripts ? '<span class="tag tag--technique">Guided simulation</span>' : ''}
      </div>
      <h2 id="lab-title">${esc(lab.title)}</h2><p>${esc(lab.scenario)}</p>
      <div class="lab-goal-head"><h3>Goals</h3><span id="lab-goal-count"></span></div>
      <ol class="lab-goals">${lab.goals.map((goal) => `<li><span aria-hidden="true" class="lab-goal-check"></span><span>${esc(goal)}</span><span class="sr-only lab-goal-state"></span></li>`).join('')}</ol>
    </section>
    <details class="card lab-guide">
      <summary>Lab guide</summary>
      <div class="lab-guide__body">
        <label for="lab-hint-goal">Goal to get help with</label>
        <select id="lab-hint-goal">${lab.goals.map((goal, i) => `<option value="${i}">${i + 1}. ${esc(goal)}</option>`).join('')}</select>
        <div id="lab-hint-text" aria-live="polite"></div>
        <button type="button" class="btn btn--sm" id="lab-hint">Show a nudge</button>
        <details class="lab-details"><summary>Verify and review</summary>
          ${lab.verify.length ? `<h3>Verification commands</h3><pre>${esc(lab.verify.join('\n'))}</pre>` : ''}
          <h3>Expected result</h3><pre>${esc(lab.expectedOutput)}</pre>
          ${lab.commonMistake ? `<h3>Common mistake</h3><pre>$ ${esc(lab.commonMistake.command)}\n${esc(lab.commonMistake.message)}\nExit ${lab.commonMistake.code}</pre>` : ''}
          ${lab.requirements ? `<h3>Course requirements</h3><ol>${lab.requirements.map(({ text, checked }) => `<li>${esc(text)}
            ${checked ? '' : '<span class="lab-requirement-note">Complete separately</span>'}</li>`).join('')}</ol>` :
            lab.manual?.length ? `<h3>Discuss or try on a Linux machine</h3><ul>${lab.manual.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>` : ''}
        </details>
      </div>
    </details>
    <section class="term lab-terminal" aria-label="Lab terminal">
      <div class="term__bar"><i></i><i></i><i></i><span>${lab.transcripts ? 'Guided simulation' : 'Virtual Linux'} · bash</span></div>
      <div class="term__screen lab-terminal__output" tabindex="0" aria-label="Terminal output"></div>
      <form class="lab-terminal__form t-input" autocomplete="off">
        <span class="t-user"></span><span class="t-path"></span>
        <textarea aria-label="Lab shell input" rows="1" spellcheck="false" autocomplete="off" autocapitalize="off"></textarea>
        <button type="submit" class="lab-run">Run</button>
      </form>
    </section>
    <footer class="lab-actions">
      <div class="lab-actions__status" role="status" id="lab-status"></div>
      <div class="lab-actions__buttons">
        <button class="btn btn--sm" id="lab-check">Check</button>
        <button class="btn btn--sm" id="lab-reset">Reset lab</button>
        <a class="btn btn--sm" href="${esc(lab.learnLink)}">Review the lesson</a>
        <a class="btn btn--sm btn--primary" href="${nextLink}">Next lab ${icon('right', 13)}</a>
      </div>
    </footer>
    <dialog class="card lab-dialog"><form method="dialog"><h3>Reset this lab?</h3><p>This clears the virtual workspace, command history and progress for this lab.</p><div>
      <button class="btn btn--sm" value="cancel">Cancel</button><button class="btn btn--sm btn--primary" value="reset">Reset lab</button>
    </div></form></dialog>
    <dialog class="card lab-dialog lab-crontab"><form>
      <h3>Edit crontab</h3><p>Use one schedule per line. Jobs are saved in this lab’s virtual crontab.</p>
      <textarea aria-label="Crontab entries" rows="6" spellcheck="false"></textarea>
      <div><button class="btn btn--sm" type="button" id="lab-editor-cancel">Cancel</button>
      <button class="btn btn--sm btn--primary">Save crontab</button></div>
    </form></dialog>`;

  const $ = (selector) => workspace.querySelector(selector);
  if (matchMedia('(min-width: 751px)').matches) $('.lab-guide').open = true;
  const input = $('.lab-terminal textarea'), output = $('.lab-terminal__output');
  const hintGoal = $('#lab-hint-goal');
  let cursor = entered.length;
  let hintedManually = false;

  const print = (line, type = '') => {
    const row = document.createElement('div');
    row.className = 't-line ' + type;
    row.textContent = line;
    output.append(row);
    // Limit rendered history without removing commands needed to restore the sandbox.
    while (output.childElementCount > 240) output.firstElementChild.remove();
    output.scrollTop = output.scrollHeight;
  };
  const prompt = () => `${shell.state.user}@web01:${shell.pretty(shell.state.cwd)}${shell.state.user === 'root' ? '#' : '$'} `;
  const refreshPrompt = () => {
    $('.t-input .t-user').textContent = shell.state.user + '@web01:';
    $('.t-input .t-path').textContent = shell.pretty(shell.state.cwd) + (shell.state.user === 'root' ? '# ' : '$ ');
  };
  const opening = () => {
    output.replaceChildren();
    print(lab.transcripts ? 'Run the matching command to advance the recorded scenario.' : 'Try the commands in this lab. All changes stay in this sandbox.', 't-dim');
  };
  const execute = (command, live = false) => {
    print(prompt() + command, 'lab-terminal__command');
    const result = shell.run(command);
    if (result.clear) output.replaceChildren();
    if (result.out && !result.editor) print(result.out);
    if (result.err) print(result.err, 't-err');
    if (result.editor === 'crontab' && live) {
      const editor = $('.lab-crontab');
      editor.querySelector('textarea').value = result.out ?? '';
      editor.showModal();
    }
    if (result.foreground) print('Foreground job running. Press Ctrl+Z to suspend.', 't-dim');
    else print(`exit ${result.code}`, result.code ? 't-err' : 't-dim');
  };
  const updateHint = () => {
    const i = +hintGoal.value, count = hints[i] ?? 0;
    const pre = document.createElement('pre');
    if (count) pre.textContent = lab.hints[i][count - 1];
    $('#lab-hint-text').replaceChildren(...(count ? [pre] : []));
    $('#lab-hint').textContent = ['Show a nudge', 'Show command shape', 'Show full answer', 'Answer peeked'][count];
    $('#lab-hint').disabled = count === 3;
  };
  const refresh = (save = false, announce = false) => {
    const goals = gradeLab(lab, shell);
    const done = goals.filter(Boolean).length;
    const completed = done === lab.goals.length;
    const looked = Object.values(hints).includes(3);
    if (save) {
      store.set(sessionKey(lab), { entered, hints });
      const progress = getProgress();
      if (entered.length || Object.keys(hints).length) {
        progress[lab.id] = { section: section.id, started: true, completed, goals, hints, peeked: looked };
      } else delete progress[lab.id];
      store.set('lab-progress', progress);
      content.querySelector('.lab-catalog ol').innerHTML = sectionList(section.id, lab.id, labs, progress);
      box.querySelector('.lab-overall strong').textContent = Object.values(progress).filter((record) => record.completed).length;
    }
    $('.lab-goals').querySelectorAll('li').forEach((row, i) => {
      row.classList.toggle('lab-goal--done', goals[i]);
      row.firstElementChild.innerHTML = goals[i] ? icon('check', 13) : '';
      row.lastElementChild.textContent = goals[i] ? 'Complete' : 'Incomplete';
    });
    $('#lab-goal-count').textContent = `${done}/${lab.goals.length} complete`;
    $('#lab-status').textContent = completed ? `Lab complete${looked ? ' · answer peeked' : ''}` :
      `${announce ? 'Checked · ' : ''}${done}/${lab.goals.length} goals complete${looked ? ' · answer peeked' : ''}`;
    $('#lab-status').classList.toggle('lab-complete', completed);
    if (!hintedManually) hintGoal.value = String(Math.max(0, goals.indexOf(false)));
    updateHint();
    refreshPrompt();
  };

  opening();
  for (const command of entered) execute(command);
  refresh();
  hintGoal.addEventListener('change', () => { hintedManually = true; updateHint(); });
  $('#lab-hint').addEventListener('click', () => {
    const i = +hintGoal.value;
    hints[i] = Math.min(3, (hints[i] ?? 0) + 1);
    hintedManually = true;
    refresh(true);
  });
  const submit = (command) => {
    entered.push(command);
    execute(command, true);
    cursor = entered.length;
    refresh(true);
  };
  $('#lab-editor-cancel').addEventListener('click', () => $('.lab-crontab').close());
  $('.lab-crontab form').addEventListener('submit', (event) => {
    event.preventDefault();
    const schedule = $('.lab-crontab textarea').value.replace(/\r\n/g, '\n').trimEnd();
    if (schedule.length > 3800) { print('The lab crontab accepts up to 3,800 characters.', 't-err'); return; }
    let marker = 'CRONTAB';
    while (schedule.split('\n').includes(marker)) marker += '_';
    $('.lab-crontab').close();
    submit(`crontab - <<'${marker}'\n${schedule}\n${marker}`);
    input.focus();
  });
  $('.lab-terminal__form').addEventListener('submit', (event) => {
    event.preventDefault();
    const command = input.value.trim();
    if (command.length > 4000) { print('This terminal accepts up to 4,000 characters per command.', 't-err'); return; }
    if (!command) return;
    submit(command);
    input.value = '';
    input.focus();
  });
  input.addEventListener('keydown', (event) => {
    if (event.ctrlKey && event.key.toLowerCase() === 'z' && shell.state.foreground) {
      event.preventDefault();
      submit('^Z');
    } else if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      $('.lab-terminal__form').requestSubmit();
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      if (input.value.includes('\n')) return;
      event.preventDefault();
      cursor = Math.max(0, Math.min(entered.length, cursor + (event.key === 'ArrowUp' ? -1 : 1)));
      input.value = entered[cursor] ?? '';
    } else if (event.key === 'Tab' && input.value && !event.shiftKey) {
      const words = input.value.split(' ');
      const prefix = words.pop();
      const choices = words.length || prefix.includes('/') ? shell.completePath(prefix) : shell.commands().filter((cmd) => cmd.startsWith(prefix));
      if (!choices.length) return;
      event.preventDefault();
      if (choices.length === 1 && choices[0] !== prefix) input.value = [...words, choices[0]].join(' ');
      else if (choices.length > 1) print(choices.join('  '), 't-dim');
    }
  });
  $('#lab-check').addEventListener('click', () => refresh(true, true));
  $('#lab-reset').addEventListener('click', () => {
    const dialog = $('.lab-dialog');
    dialog.returnValue = 'cancel';
    dialog.showModal();
  });
  $('.lab-dialog').addEventListener('close', (event) => {
    if (event.target.returnValue !== 'reset') return;
    shell = openLab(lab);
    entered = [];
    hints = {};
    cursor = 0;
    hintedManually = false;
    input.value = '';
    opening();
    refresh(true);
    input.focus();
  });
}

import { exerciseRebase,rebaseControls } from './rebase-tasks.js';
import { rebaseMetrics } from '../sim/rebase-sim.js';
import { rebaseTryScene } from '../lessons/ch12-rebase.js';
import { exerciseFork,forkControls,forkMetrics } from './fork-tasks.js';
import { forkPicture,routeFor } from '../lessons/ch11-forks.js';
import { exercisePR,prControls,prMetrics } from './pr-tasks.js';
import { prTryScene } from '../lessons/ch10-pull-requests.js';
import { mergeAction,mergeControls } from './merge-tasks.js';
import { mergeMetrics,mergeTryScene } from '../lessons/ch09-merging.js';
import { editMergeFile } from '../sim/merge-sim.js';
import { syncTasks,syncControls,syncAction } from './sync-tasks.js';
import { syncScene } from '../lessons/ch07-sync.js';
import { counts,head } from '../sim/remote-sim.js';
import { authControls,authPicture,dispatchAuth,protectAuthInputs } from './auth-tasks.js';
import { githubAction,githubControls,githubPicture,updateRepoForm } from './github-tasks.js';
import { pendingUndo, undoAction, undoControls, undoPicture, undoRun } from './undo-tasks.js';
import { historyAction, historyControls, historyRun } from './history-tasks.js';
import { previewSearch } from '../sim/history.js';
import { actionCommands, captionTip, commitEditor, commitsControls, exerciseAction } from './commits-controls.js';
import { DEMO_REMOTE, gitCommand, samSaves, shortStatus, statusRows, viewPhoto } from '../sim/git-sim.js';

const escape = value => String(value).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const edge = (from, to) => ({ from, to, route: 'straight' });
const motion = (from, to, label, look = 'sheet') => ({ id: 'try-action', from, to, label, look, at: 0, dur: 1150, period: Infinity });
const tooltip = message => ` aria-disabled="true" title="${escape(message)}"`;

export function mountTryScene({ card, stage, watch, task, index, completed, completedSteps, onComplete }) {
  const historyTask = task.kind?.startsWith('history-');
  const undoTask = task.kind?.startsWith('undo-');
  const githubTask=task.kind?.startsWith('github-');
  const prTask=task.kind?.startsWith('pr-');
  const mergeTask=task.kind?.startsWith('merge-');
  const forkTask=task.kind?.startsWith('fork-');
  const rebaseTask=task.kind?.startsWith('rebase-');
  const workshop=mergeTask||prTask||forkTask||rebaseTask;
  const syncTask=task.kind?.startsWith('sync-');
  const syncIndex=syncTask?syncTasks.indexOf(task):-1;
  const authTask=task.kind?.startsWith('auth-');
  card.classList.toggle('git-fork-stage',!!forkTask);
  card.classList.toggle('git-merge-stage',!!workshop);
  card.classList.toggle('git-sync-stage',!!(syncTask||workshop));
  card.classList.toggle('git-history-stage',!!(historyTask||undoTask||githubTask||authTask||syncTask||workshop));
  let pending = null;
  let revertEdit = '';
  let sim = task.start();
  let mode = 'watch';
  let passed = completed;
  let selectedMode = 'without';
  let preview = false;
  let log = ['# Commands run in this practice simulator.'];
  const history = [];
  let cursor = 0;
  let dragging = '';
  let sortingFile = '';
  let feedback = '';
  let editor = '';
  const controls = document.createElement('section');
  controls.className = 'git-try';
  controls.innerHTML = `<div class="git-mode" role="group" aria-label="Lesson mode">
    <button type="button" class="btn btn--sm" data-mode="watch" aria-pressed="true">Watch</button>
    <button type="button" class="btn btn--sm" data-mode="try" aria-pressed="false">Try it</button>
    </div><div class="git-task" hidden>
    <p class="git-task__hint">${escape(task.hint)}</p>
    <div class="git-actions"></div><div class="git-files"></div>
    <div class="git-photos"></div><div class="git-clone-progress" hidden><label for="git-clone-receiving">Receiving history</label><progress id="git-clone-receiving" max="100"></progress><span></span></div><p class="git-task__feedback" role="status"></p><div class="git-check"></div>
    </div>`;
  card.before(controls);
  const svg = card.querySelector('svg');
  const actions = controls.querySelector('.git-actions');
  const files = controls.querySelector('.git-files');
  const photos = controls.querySelector('.git-photos');
  const check = controls.querySelector('.git-check');
  const editorBox = document.createElement('div');
  actions.after(editorBox);
  const terminal = card.querySelector('.term-card');
  const aborter = new AbortController();
  const { signal } = aborter;

  function scene(previous = sim, command = '', ok = true) {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let show = ['tryDesk', 'tryBox', 'tryAlbum'];
    let edges = [edge('tryDesk','tryBox'), edge('tryBox','tryAlbum')];
    let labels = {};
    let badges = {};
    let say = [];
    let items = [];
    let stamp = [];
    let ghost = [];
    if (rebaseTask) {
      ({show,edges,badges,stamp,items}=rebaseTryScene(sim,command,ok));
    } else if (forkTask) {
      ({show,edges,badges,stamp,items}=forkPicture(sim.exercise,sim,routeFor(command),ok));
    } else if (prTask) {
      ({show,edges,badges,stamp,items}=prTryScene(sim,command,ok));
    } else if (mergeTask) {
      ({show,edges,badges,stamp,items}=mergeTryScene(sim.exercise,sim,command,ok));
    } else if (syncTask) {
      ({show,edges,badges,stamp,items}=syncScene(syncIndex%7,syncIndex>=7,sim,command,ok));
    } else if (authTask) {
      ({show,edges,badges,stamp}=authPicture(sim,command,ok));
    } else if (githubTask) {
      ({show,edges,badges,stamp,ghost}=githubPicture(sim));
      if (sim.kind==='overview' && sim.last && sim.copies==='cloud') {
        edges=[edge('online','sam')];
        items=[motion('online','sam','Shared copy','photo')];
      } else if(sim.kind==='create' && sim.repo) {
        edges=[edge('browser','online')];
        items=[motion('browser','online','Repository created','photo')];
      } else if(sim.kind==='visibility' && sim.repo?.collaborators.sam==='accepted') {
        edges=[edge('lock','guest')];
        items=[motion('lock','guest','Sam has access')];
      }
      if (command) stamp=[{node:show.at(-1),effect:'pop'}];
    } else if (undoTask) {
      ({show,edges,badges,stamp,ghost} = undoPicture(sim,command,ok));
    } else if (historyTask) {
      const layout = {
        'history-time':['rail','app','board'],
        'history-log':['rail','funnel','result'],
        'history-show':['rail','open'],
        'history-compare':['left','table','right'],
        'history-blame':['stickers','open'],
        'history-case':['board','open'],
      };
      show = layout[task.kind];
      edges = task.kind === 'history-compare' ? [edge('left','table'),edge('right','table')]
        : show.slice(1).map((id,i) => edge(show[i],id));
      const selected = sim.commits[sim.selected];
      if (task.kind === 'history-time') badges.app = {text:previewSearch(selected),tone:previewSearch(selected)==='Search works'?'green':'amber'};
      if (sim.matches) badges.result = {text:sim.matches.length+' matching photos',tone:'green'};
      if (sim.photo) labels.open = sim.photo.msg;
      if (sim.comparison) {
        labels = {left:sim.comparison.a.hash,right:sim.comparison.b.hash};
        const changed = sim.comparison.a.snapshot['search.js'] !== sim.comparison.b.snapshot['search.js'];
        badges.table = {text:changed?'Different search.js':'Same search.js',tone:changed?'amber':'green'};
        stamp = [{node:'table',effect:changed?'flash':'pop'}];
      } else if (command) stamp = [{node:show.at(-1),effect:!ok?'shake':sim.photo?'flip':'pop'}];
    } else if (index === 0) {
      show = sim.overwriteMode === 'with' ? ['trySam','tryAlbum','tryPhoto','trySecondPhoto'] : ['tryDesk','tryFile','trySam'];
      edges = sim.overwriteMode === 'with' ? [edge('tryPhoto','trySecondPhoto')] : [];
      labels = { tryFile: 'Your report', tryPhoto: 'Your edit', trySecondPhoto: 'Sam’s edit' };
      if (command) {
        const kept = sim.overwriteMode === 'with';
        say = [{ node: kept ? 'trySecondPhoto' : 'tryFile', text: kept ? 'Both changes kept' : 'Your edit is gone', tone: kept ? 'green' : 'red' }];
        items = [motion('trySam', kept ? 'trySecondPhoto' : 'tryFile', 'Sam’s edit', kept ? 'photo' : 'sheet')];
        if (!kept) stamp = [{ node: 'tryFile', effect: 'crumple', at: 650 }];
      }
    } else if (index === 4) {
      show = ['local','remote'];
      edges = [];
      if (sim.repositories['notes-app'] && !preview) {
        show.push('gitdir'); edges.push(edge('local','gitdir'));
      }
      if (sim.repositories.site) {
        show.push('clone','clonedGit');
        edges.push(edge('clone','clonedGit'), { ...edge('clonedGit','remote'), label: 'origin', style: 'off', heads: 'none' });
        badges.clonedGit = { text: '24 save points', tone: 'green' };
        if (command.startsWith('git clone') && ok) items = [motion('remote','clone','Copied history','photo')];
      }
    } else {
      if (task.kind) {
        const instrument = { sort: 'tryLamp', patch: 'tryScissors', caption: 'tryCaption', diff: 'tryGlasses', ignore: 'tryIgnore' }[task.kind];
        if (instrument) show.push(instrument);
        if (task.kind === 'compare-commits' && sim.comparison) {
          show.push('tryPhoto');
          badges.tryPhoto = { text: sim.comparison === 'big' ? 'Search lost too' : 'Search kept', tone: sim.comparison === 'big' ? 'red' : 'green' };
          stamp = [{ node:'tryPhoto', effect:sim.comparison === 'big' ? 'shake' : 'pop' }];
        }
        if (task.kind === 'ignore' && !ok) {
          show.push('trySecret');
          items = [motion('trySecret', 'tryBox', 'Rejected local file')];
          stamp = [{ node:'tryBox', effect:'shake' }];
        }
      }
      const staged = [...sim.staged];
      const waiting = statusRows(sim).filter(([code]) => code === '??' || code[1] === 'M').map(([, name]) => name);
      if (staged.length) badges.tryBox = { text: staged.length === 1 ? staged[0] : staged.length + ' changes', tone: 'green' };
      if (waiting.length && !sim.viewed) badges.tryDesk = { text: waiting.length === 1 ? waiting[0] : waiting.length + ' changes', tone: 'amber' };
      if (index === 1) { show.push('tryCamera'); }
      if (index === 3) { show.push('tryId'); badges.tryId = { text: sim.identity?.name ?? 'Who are you?', tone: sim.identity ? 'green' : 'red' }; }
      if (sim.commits.length > previous.commits.length) {
        const source = index === 1 ? 'tryCamera' : 'tryBox';
        items = [motion(source,'tryAlbum','New save point','photo')];
        stamp = [{ node: source, effect: index === 1 ? 'flash' : 'seal' }];
        badges.tryAlbum = { text: sim.head, tone: 'green' };
      } else if (sim.staged.size > previous.staged.size || (task.kind === 'patch' && previous.patch && !sim.patch && sim.staged.size)) {
        items = [motion('tryDesk','tryBox', staged.at(-1))];
      } else if (!ok) stamp = [{ node: 'tryBox', effect: 'shake' }];
      if (sim.viewed) {
        show = ['tryDesk', 'tryAlbum', 'tryFile', 'tryReadme'];
        edges = [];
        labels = { tryDesk: 'Earlier version', tryFile: 'app.js' };
        badges = {};
      }
    }
    stage.show({ illustrated: true, syncLayout:syncTask||workshop, still, show, edges, labels, badges, say, items, stamp, ghost, states: {}, panels: [] }, { instant: true });
    const svgActions = historyTask || undoTask || githubTask || authTask || syncTask || workshop ? {} : index === 4 ? { gitdir: 'preview' } : (index > 0 || task.kind) ? {
      ...(statusRows(sim).find(([code]) => code === '??' || code[1] === 'M') ? { tryDesk: 'desk' } : {}),
      ...(sim.staged.size ? { tryBox: 'box' } : {}),
      ...(index === 1 && sim.commits.length ? { tryAlbum: 'first-photo' } : {}),
    } : {};
    for (const node of svg.querySelectorAll('.node')) {
      const action = svgActions[node.dataset.id];
      node.removeAttribute('role'); node.removeAttribute('tabindex'); node.removeAttribute('aria-label');
      if (action && !node.classList.contains('is-hidden')) {
        node.setAttribute('role','button'); node.setAttribute('tabindex','0');
        node.setAttribute('aria-label', { preview: 'Preview .git removal', desk: 'Stage next changed file', box: 'Unstage a file', 'first-photo': 'Open first photo' }[action]);
      }
    }
    svg.dataset.actions = JSON.stringify(svgActions);
    const where = workshop ? sim.join : syncTask ? (sim.branch ?? head(sim)) : authTask ? (sim.connected?'Verified': 'Waiting') : githubTask ? (sim.repo?.visibility ?? (sim.copies==='cloud'?'Laptop and GitHub':'Local')) : undoTask ? 'HEAD '+sim.head+' · '+sim.staged.size+' staged' : historyTask ? (sim.comparison ? sim.comparison.a.hash+' → '+sim.comparison.b.hash : sim.photo?.hash ?? (sim.matches ? sim.matches.length+' matches' : previewSearch(sim.commits[sim.selected]))) : index === 4 ? (sim.repositories.site ? 'Separate site folder' : sim.repoExists ? 'notes-app' : 'No project yet')
      : sim.viewed ? 'Earlier photo' : sim.staged.size ? 'In the box' : shortStatus(sim).length ? 'On the desk' : sim.commits.length ? 'In the album' : 'On the desk';
    const values = rebaseTask ? Object.values(rebaseMetrics(sim)) : forkTask ? Object.values(forkMetrics(sim)) : prTask ? Object.values(prMetrics(sim)) : mergeTask ? Object.values(mergeMetrics(sim)) : [command.length > 32 ? command.slice(0, 29) + '…' : command || '—', where, syncTask ? '↑ '+counts(sim).ahead+' · ↓ '+counts(sim).behind : authTask ? (sim.remote.origin.startsWith('https:')?'HTTPS':'SSH') : githubTask ? sim.repo?.commits.length ?? 0 : index === 4 ? sim.repositories.site?.commits.length ?? 0 : index === 0 && sim.overwriteMode === 'without' ? 0 : sim.commits.length];
    card.querySelectorAll('.metric__value').forEach((value, i) => { value.textContent = values[i] ?? '—'; });
    card.querySelectorAll('.metric').forEach(row => row.classList.remove('metric--good','metric--warn','metric--bad'));
  }

  function refresh({keepActions=false} = {}) {
    const active = document.activeElement;
    const focused = active?.dataset.action;
    const focusedFile = active?.dataset.file;
    const range = active?.dataset.historyRange;
    const codeScroll = actions.querySelector('.history-code')?.scrollTop ?? 0;
    const browserScroll = actions.querySelector('.github-window__body')?.scrollTop ?? 0;
    const cards = sim.viewed ? sim.commits.find(commit => commit.hash === sim.viewed)?.snapshot : null;
    const earlier = sim.viewed && sim.commits.find(commit => commit.hash === sim.commits.find(item => item.hash === sim.viewed)?.parent);
    const clean = workshop || syncTask || authTask || githubTask || !statusRows(sim).some(([code]) => code === '??' || code[1] === 'M');
    if (!keepActions) actions.innerHTML = rebaseTask ? rebaseControls(sim) : forkTask ? forkControls(sim) : prTask ? prControls(sim) : mergeTask ? mergeControls(sim) : syncTask ? syncControls(sim) : authTask ? authControls(sim,completedSteps()) : githubTask ? githubControls(sim,completedSteps()) : undoTask ? undoControls(sim,completedSteps(),pending) : historyTask ? historyControls(task.kind, sim, completedSteps()) : task.kind ? commitsControls(task.kind, sim) : index === 0 ? `<div role="group" aria-label="Compare saving">
      <button type="button" class="btn btn--sm" data-action="without" aria-pressed="${selectedMode === 'without'}">Without Git</button>
      <button type="button" class="btn btn--sm" data-action="with" aria-pressed="${selectedMode === 'with'}">With Git</button>
      </div><button type="button" class="btn btn--primary btn--sm" data-action="sam">Sam saves his change</button>`
      : index === 4 ? `<button type="button" class="btn btn--sm" data-action="init">git init notes-app</button>
      <button type="button" class="btn btn--sm" data-action="clone">git clone</button>
      <button type="button" class="btn btn--sm" data-action="preview"${sim.repositories['notes-app'] ? '' : tooltip('Initialize notes-app first.')}> ${preview ? 'Restore .git preview' : 'Preview .git removal'}</button>
      ${sim.repositories.site ? `<span title="${DEMO_REMOTE}">origin → GitHub</span>` : ''}`
      : `${index === 1 ? `<button type="button" class="btn btn--sm" data-action="edit"${cards ? tooltip('Return to the latest version to edit.') : ''}>✎ Edit app.js</button>` : ''}
        <button type="button" class="btn btn--sm" data-action="add"${clean || cards ? tooltip('Choose a changed file first.') : ''}>git add</button>
        <button type="button" class="btn btn--sm" data-action="commit"${cards ? tooltip('Return to the latest version to commit.') : ''}>git commit</button>
        <button type="button" class="btn btn--sm" data-action="log"${sim.commits.length ? '' : tooltip('Make a commit first.')}>git log</button>`;
    if (pending && !undoTask && !keepActions) actions.insertAdjacentHTML('beforeend',
      `<section class="undo-confirm" aria-label="Confirm restore"><p>${escape(pending.note)}</p><pre>${escape(pending.diff.join('\n'))}</pre>
       <button class="btn btn--sm" data-action="undo-confirm">Discard changes</button><button class="btn btn--sm" data-action="undo-cancel">Cancel</button></section>`);
    if (task.kind && !keepActions) actions.insertAdjacentHTML('beforeend', '<button class="btn btn--sm" type="button" data-action="restart-task">Restart challenge</button>');
    files.innerHTML = workshop ? '' : cards
      ? `<div class="git-snapshot-files">${Object.entries(cards).map(([name, content]) => `<details><summary>${escape(name)} ${earlier?.snapshot[name] === content ? `<small>reused from ${earlier.hash}</small>` : ''}</summary><pre>${escape(content)}</pre></details>`).join('')}</div>`
      : (index > 0 && index !== 4 || ['patch', 'caption', 'ignore', 'routine'].includes(task.kind)) ? `<div class="git-file-bank" data-drop="desk"><strong>Desk</strong>${statusRows(sim).filter(([code]) => code === '??' || code[1] === 'M').map(([, name]) =>
        `<button type="button" class="btn btn--sm" draggable="true" data-file="${escape(name)}" data-action="stage-file" aria-label="Stage ${escape(name)}">${escape(name)}</button>`).join('') || '<span>No waiting edits</span>'}</div>
        <div class="git-file-bank" data-drop="box"><strong>Box</strong>${[...sim.staged].map(name => `<button type="button" class="btn btn--sm" draggable="true" data-file="${escape(name)}" data-action="unstage-file" aria-label="Unstage ${escape(name)}">${escape(name)}</button>`).join('') || '<span>Empty</span>'}</div>` : '';
    photos.innerHTML = !workshop && index === 1 ? `<strong>Album</strong> ${sim.commits.map(commit => `<button type="button" class="btn btn--sm" data-action="photo" data-file="${commit.hash}" aria-pressed="${sim.viewed === commit.hash}">${escape(commit.msg)} · ${commit.hash}</button>`).join('')}
      ${cards ? '<button type="button" class="btn btn--sm" data-action="latest">Back to latest</button>' : ''}` : '';
    controls.querySelector('.git-task__feedback').textContent = feedback;
    if (task.goal(sim) && !passed && task.check && !check.firstChild) {
      check.innerHTML = `<fieldset><legend>${escape(task.check.question)}</legend>
        ${task.check.options.map((label, i) => `<button type="button" class="btn btn--sm" data-action="answer" data-file="${i}">${escape(label)}</button>`).join('')}</fieldset>`;
    } else if (passed || !task.goal(sim)) check.replaceChildren();
    if (focused && !active.isConnected) {
      const candidates = [...controls.querySelectorAll('button[data-action]')];
      (candidates.find(button => button.dataset.action === focused && button.dataset.file === focusedFile)
        ?? candidates.find(button => button.dataset.action === (focused === 'stage-file' ? 'unstage-file' : focused === 'unstage-file' ? 'stage-file' : 'commit') && (!focusedFile || button.dataset.file === focusedFile))
        ?? check.querySelector('button') ?? controls.querySelector('[data-mode="try"]'))?.focus({ preventScroll: true });
    }
    if (browserScroll && actions.querySelector('.github-window__body')) actions.querySelector('.github-window__body').scrollTop = browserScroll;
    if (codeScroll && actions.querySelector('.history-code')) actions.querySelector('.history-code').scrollTop = codeScroll;
    if (range && !active.isConnected) actions.querySelector('[data-history-range="'+range+'"]')?.focus({preventScroll:true});
    const pre = terminal.querySelector('pre');
    pre.replaceChildren(...log.flatMap((line, index) => {
      const span = document.createElement('span');
      if (/^\+(?!\+\+)/.test(line)) span.className = 'git-diff-added';
      if (/^-(?!--)/.test(line)) span.className = 'git-diff-removed';
      span.textContent = line;
      return index ? ['\n', span] : [span];
    }));
    pre.scrollTop = pre.scrollHeight;
  }

  function verifyGoal() {
    if (!task.goal(sim)) return;
    feedback = task.success;
    if (!task.check) finish();
  }

  function finish() {
    if (passed) return;
    passed = true;
    onComplete();
    feedback = task.success + (index === 5 && !workshop ? ` ${sim.commits.length - 1} commits made. ${sim.mistakes} attempts needed a correction.` : ' Step complete.');
  }

  function showCloneProgress() {
    const region = controls.querySelector('.git-clone-progress');
    const meter = region.querySelector('progress');
    const count = region.querySelector('span');
    region.hidden = false;
    let previous;
    let elapsed = 0;
    const update = timestamp => {
      if (signal.aborted || mode !== 'try') return;
      if (!stage.paused && previous !== undefined) elapsed += Math.min(40, timestamp - previous);
      previous = timestamp;
      const clonePercent = matchMedia('(prefers-reduced-motion: reduce)').matches ? 100 : Math.min(100, Math.floor(elapsed / 12));
      meter.value = clonePercent;
      count.textContent = clonePercent + '%';
      if (clonePercent < 100) requestAnimationFrame(update);
    };
    update(performance.now());
  }

  function run(command, keepActions = false, approved = false, options) {
    if(rebaseTask){ if(command.trim())runRebase('command',command.trim()); return; }
    if(forkTask){ if(command.trim())runFork('command',command.trim()); return; }
    if(prTask) {
      const line=command.trim();
      if (line==='git push'||line==='git push -u origin '+sim.branch)runPR('push');
      else if (line==='git pull')runPR('cleanup','pull');
      else if (line==='git switch main')runPR('cleanup','switch');
      else if (line==='git branch -d '+sim.branch)runPR('cleanup','delete');
      else if (line==='git branch -D '+sim.branch)runPR('cleanup','force');
      else {
        feedback='Use the offline pull request controls or a Git command shown in this exercise.';
        controls.querySelector('.git-task__feedback').textContent=feedback;
      }
      return;
    }
    if(mergeTask) { if(command.trim()) runMerge('command',command.trim()); return; }
    if(syncTask) { if(command.trim()) runSync('command',command.trim()); return; }
    command = command.trim();
    if (!command) return;
    if ((task.kind === 'sort' && !/^git status(?: --short)?$/.test(command))
      || (task.kind === 'diff' && !/^git diff(?: --staged)?$/.test(command))) {
      feedback = task.hint;
      refresh();
      return;
    }
    if (sim.viewed && !/^git (log|status)\b/.test(command)) {
      feedback = 'Return to the latest photo before changing files.';
      refresh();
      return;
    }
    history.push(command); cursor = history.length;
    if (task.kind && command === 'git commit' && sim.staged.size) { openEditor('commit'); return; }
    if (!approved && (undoTask || task.kind && /^git\s+restore\b/.test(command))) {
      pending = pendingUndo(sim,command);
      if (pending) {
        refresh();
        actions.querySelector('[data-action="undo-cancel"]').focus();
        return;
      }
    }
    const previous = sim;
    const result = gitCommand(sim, command, options);
    if (undoTask && result.editor) {
      revertEdit = command;
      openEditor('revert');
      editorBox.querySelector('textarea').value = result.editor.subject + '\n\n' + result.editor.body;
      return;
    }
    const outcome = undoTask ? undoRun(sim,result,command) : null;
    sim = outcome?.state ?? (historyTask ? historyRun(sim,command,{...result,ok:result.ok && !!result.evidence}) : result.state);
    if (task.kind === 'sort' && Object.values(sim.sorted).filter(Boolean).length === 5) sim = { ...sim, checked:true };
    if (task.kind === 'diff' && /^git diff(?: --staged)?$/.test(command) && sim.predictions[command.endsWith('--staged') ? 'box' : 'desk']) {
      sim = { ...sim, viewedDiffs: [...new Set([...sim.viewedDiffs, command])] };
    }
    log = ['$ ' + command, ...result.output];
    if ((index === 2 || task.kind === 'patch') && !sim.patch && !/^git status/.test(command)) log.push('', '$ git status --short', ...shortStatus(sim));
    feedback = result.ok ? (command.startsWith('git commit') ? '✓ Nice, that’s a commit.' : '') : 'Check the terminal, then try again.';
    if (outcome?.text) feedback = outcome.text;
    verifyGoal();
    scene(previous, command, result.ok);
    refresh({keepActions});
    if (index === 4 && command.startsWith('git clone ') && result.ok) showCloneProgress();
  }

  function openEditor(kind) {
    editor = kind;
    editorBox.innerHTML = commitEditor(kind === 'ignore');
    editorBox.querySelector('textarea').value = kind === 'ignore' ? sim.files['.gitignore']?.content ?? '' : '';
    if (kind==='revert') {
      editorBox.querySelector('label').firstChild.textContent = 'Revert caption';
      editorBox.insertAdjacentHTML('beforeend','<button class="btn btn--sm" type="button" data-action="undo-cancel-editor">Cancel revert</button>');
    }
    editorBox.querySelector('textarea').focus();
  }

  function githubUpdate(id, fields) {
    const previous=sim;
    const result=githubAction(sim,id,fields);
    sim=result.state;
    feedback=result.text;
    log=['# Offline simulation','# '+result.text];
    if (id==='tour-ssh' && sim.clipboard) navigator.clipboard?.writeText(sim.clipboard).catch(()=>{});
    verifyGoal(); scene(previous,result.text);
    refresh({keepActions:!!fields && result.state===previous});
  }

  function authUpdate(id,fields) {
    const result=dispatchAuth(sim,id,fields);
    const previous=sim;
    sim=result.state;
    log=result.lines.length?result.lines:['# '+result.text];
    feedback=result.text;
    verifyGoal(); scene(previous,id,result.ok); refresh({keepActions:!!fields&&sim===previous});
  }
  if(authTask) protectAuthInputs(controls,message=>{
    feedback=message;
    controls.querySelector('.git-task__feedback').textContent=message;
  },signal);

  function runSync(id,value) {
    const previous=sim;
    const result=syncAction(sim,id,value);
    sim=result.state;
    log=result.output.length?result.output:['# '+(result.text||'Simulation updated.')];
    feedback=result.text;
    verifyGoal();
    scene(previous,value??id,result.ok);
    refresh();
  }

  function runMerge(id,value) {
    const previous=sim;
    const result=mergeAction(sim,id,value);
    sim=result.state;
    if(result.output.length)log=result.output;
    else if(['diverge','abort-practice','verify-abort'].includes(id))log=['# '+result.text];
    feedback=result.text;
    verifyGoal();
    scene(previous,typeof value==='string'?value:id,result.ok);
    refresh({keepActions:['sort','parents','markers'].includes(id)});
  }

  let prCheckTimer;
  signal.addEventListener('abort',()=>clearTimeout(prCheckTimer),{once:true});

  function runPR(id,value) {
    const previous=sim;
    const result=exercisePR(sim,id,value);
    sim=result.state;
    log=result.output.length?result.output:['# '+result.text];
    feedback=result.text;
    verifyGoal();
    scene(previous,id,result.ok);
    refresh({keepActions:!result.ok&&previous===sim&&typeof value==='object'});
    if (result.ok&&id==='fix'&&[4,6].includes(sim.exercise)) {
      clearTimeout(prCheckTimer);
      const head=sim.pr.commits.at(-1).id;
      prCheckTimer=setTimeout(()=>{
        if(mode==='try'&&sim.pr?.commits.at(-1)?.id===head&&sim.pr.checks.some(check=>check.status!=='completed')){
          runPR('checks');
        }
      },3500);
    }
  }

  function runFork(id,value){
    const previous=sim;
    const result=exerciseFork(sim,id,value);
    sim=result.state;
    const lines=result.output;
    if(result.command||lines.length)log=[
      ...(result.command?[(result.command.startsWith('git ')?'$ ':'# ')+result.command]:[]),
      ...lines,'# Offline simulator · wording may vary.',
    ];
    feedback=lines.at(-1)??'Command completed.';
    verifyGoal();
    scene(previous,result.command,result.ok);
    refresh({keepActions:['map','sort','guide','claim','security'].includes(id)||!result.ok&&sim===previous});
  }
  function runRebase(id,value){
    const previous=sim;
    const result=exerciseRebase(sim,id,value);
    sim=result.state;
    log=[...(result.command?['$ '+result.command]:[]),...result.output,'# Offline simulator · wording may vary by version.'];
    feedback=result.output.at(-1)??'Command completed.';
    verifyGoal();
    scene(previous,result.command,result.ok);
    refresh({keepActions:!result.ok&&sim===previous});
  }
  function action(name, value) {
    if(rebaseTask&&name==='rebase-command'){
      if(value.startsWith('move ')){
        const [,index,delta]=value.split(' ').map(Number);
        moveTodo(index,delta);
      }else{
        runRebase('command',value);
        if(!actions.contains(document.activeElement))(check.querySelector('button')??actions.querySelector('button,select,input'))?.focus({preventScroll:true});
      }
      return;
    }
    if(forkTask&&name==='fork-command'){
      runFork('command',value);
      if(!actions.contains(document.activeElement))(check.querySelector('button')??actions.querySelector('button,select,input'))?.focus({preventScroll:true});
      return;
    }
    if(prTask&&name.startsWith('pr-')){
      runPR(name.slice(3),value);
      if(!actions.contains(document.activeElement)){
        (check.querySelector('button')??actions.querySelector('button,select,input'))?.focus({preventScroll:true});
      }
      return;
    }
    if(mergeTask && name.startsWith('merge-')) {
      runMerge(name.slice(6),value);
      if (!actions.contains(document.activeElement)) {
        (check.querySelector('button')??actions.querySelector('button,select,input'))?.focus({preventScroll:true});
      }
      return;
    }
    if(syncTask && name.startsWith('sync-')) { runSync(name.slice(5),value); return; }
    if(authTask && name.startsWith('auth-')) { authUpdate(name.slice(5)); return; }
    if (githubTask && name.startsWith('gh-')) { githubUpdate(name.slice(3)); return; }
    if (name==='undo-confirm'||name==='undo-cancel') {
      const queued=pending?.command;
      pending=null;
      if (name==='undo-confirm'&&queued) run(queued,false,true);
      else refresh();
      actions.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
      return;
    }
    if (name==='undo-cancel-editor') {
      editorBox.replaceChildren();
      editor='';
      terminal.querySelector('input')?.focus();
      return;
    }
    if (task.kind) {
      if (name === 'restart-task') {
        pending=null;
        editor='';
        sim = task.start();
        editorBox.replaceChildren();
        log = ['# Challenge restarted.'];
        feedback = '';
        scene(); refresh(); return;
      }
      if (historyTask && name !== 'answer') {
        const change = historyAction(sim,name);
        if (!change) return;
        sim = change.state;
        if (change.command) { run(change.command); return; }
        feedback = change.text;
        log = ['# '+feedback];
        verifyGoal(); scene(sim,name); refresh(); return;
      }
      if (undoTask && name!=='answer') {
        const change=undoAction(sim,name);
        if (!change) return;
        sim=change.state;
        if (change.command) { run(change.command); return; }
        feedback=change.text;
        log=['# '+feedback];
        verifyGoal(); scene(sim,name); refresh(); return;
      }
      const change = exerciseAction(task.kind, sim, name);
      if (change) { const previous = sim; sim = change.state; feedback = change.text; log = ['# ' + change.text]; verifyGoal(); scene(previous, name); refresh(); return; }
      if (name === 'editor') { run('git commit'); return; }
      if (name === 'ignore-editor') { openEditor('ignore'); return; }
      if (Object.hasOwn(actionCommands, name)) { run(actionCommands[name]); return; }
    }
    if (name === 'without' || name === 'with') { selectedMode = name; refresh(); return; }
    if (name === 'sam') {
      sim = samSaves(sim, selectedMode); sim = { ...sim, overwriteMode: selectedMode };
      log = [selectedMode === 'with' ? '# Both changes are in the album.' : '# Sam’s file replaced your edit.'];
      verifyGoal(); scene(sim, 'Sam saves'); refresh(); return;
    }
    if (name === 'answer') {
      if (!task.goal(sim)) return;
      if (Number(value) === task.check.answer) finish();
      else feedback = 'Try again. Think about what the scene showed.';
      refresh(); return;
    }
    if (name === 'photo' || name === 'latest' || name === 'first-photo') {
      sim = viewPhoto(sim, name === 'latest' ? null : name === 'first-photo' ? sim.commits[0].hash : value);
      log = [sim.viewed ? '# Viewing save point ' + sim.viewed : '# Back to the latest version'];
      verifyGoal(); scene(); refresh(); return;
    }
    if (name === 'preview') {
      preview = !preview;
      log = [preview ? '# Without .git, the folder remains but the Git history is unavailable.' : '# .git restored. This was only a preview.'];
      scene(); refresh(); return;
    }
    const waiting = statusRows(sim).find(([code]) => code === '??' || code[1] === 'M')?.[1];
    const staged = [...sim.staged][0];
    const command = {
      init: 'git init notes-app', clone: 'git clone ' + DEMO_REMOTE, edit: 'edit app.js', log: 'git log --oneline',
      add: waiting && 'git add ' + waiting, 'stage-file': 'git add ' + value, desk: waiting && 'git add ' + waiting,
      box: staged && 'git restore --staged ' + staged, 'unstage-file': 'git restore --staged ' + value,
      commit: `git commit -m "${staged === 'notes.txt' ? 'Add notes' : staged ? 'Save ' + staged : 'Save changes'}"`,
    }[name];
    if (command) run(command);
  }

  function startTry() {
    card.querySelector('.auth-watch-browser')?.remove();
    svg.setAttribute('role', 'group');
    const config = index === 3 && !workshop ? `<form class="git-identity"><label>Name <input name="name" required></label>
      <label>Email <input name="email" type="email" required></label>
      <label>Apply to <select name="scope"><option value="global">All repositories</option><option value="local">This repository</option></select></label>
      <button type="submit" class="btn btn--sm">Save identity</button><p class="git-identity__status"></p></form>` : '';
    terminal.innerHTML = '<div class="term-card__bar"><span>Git simulator</span></div><pre class="term-card__body" aria-live="polite"></pre>'
      + (index && !githubTask && !authTask ? '<form class="git-command"><label for="git-try-input">$</label><input id="git-try-input" aria-label="Git command" placeholder="'+(historyTask?'git log --oneline':'git status')+'" autocomplete="off" spellcheck="false"><button type="submit" class="btn btn--sm">Run</button></form>' : '');
    if (config && !controls.querySelector('.git-identity')) actions.insertAdjacentHTML('beforebegin', config);
    scene(); refresh();
  }

  controls.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.mode && mode !== button.dataset.mode) {
      mode = button.dataset.mode;
      controls.querySelectorAll('[data-mode]').forEach(tab => tab.setAttribute('aria-pressed', String(tab.dataset.mode === mode)));
      controls.querySelector('.git-task').hidden = mode !== 'try';
      card.classList.toggle('git-try-active', mode === 'try');
      if (mode === 'try') startTry();
      else {
        for (const node of svg.querySelectorAll('.node[role="button"]')) {
          for (const attr of ['role','tabindex','aria-label']) node.removeAttribute(attr);
        }
        svg.setAttribute('role', 'img');
        watch();
      }
      return;
    }
    if (button.getAttribute('aria-disabled') === 'true') {
      feedback = button.title;
      controls.querySelector('.git-task__feedback').textContent = feedback;
      return;
    }
    if (button.dataset.action) action(button.dataset.action, button.dataset.file);
  }, { signal });

  controls.addEventListener('input', event => {
    if (mergeTask && event.target.dataset.mergeFile) {
      sim=editMergeFile(sim,event.target.dataset.mergeFile,event.target.value);
      return;
    }
    if (event.target.closest('[data-github-form="create"]')) {
      updateRepoForm(event.target.form,sim.kind==='create');
      return;
    }
    if (event.target.hasAttribute('data-undo-mode')) {
      sim={...sim,mode:['soft','mixed','hard'][Number(event.target.value)]};
      const control=event.target;
      const label=control.parentElement;
      control.setAttribute('aria-valuetext',sim.mode);
      label.querySelector('output').textContent=sim.mode;
      const shell=control.closest('.undo-reset');
      for(const row of shell.querySelectorAll('tbody tr')) row.dataset.active=String(row.firstElementChild.textContent===sim.mode);
      const button=shell.querySelector('[data-action="undo-run-reset"]');
      button.textContent='Run git reset --'+sim.mode+' HEAD^';
      const meter=shell.querySelector('.undo-meter');
      meter.dataset.risk=sim.mode==='hard'?'danger':'careful';
      meter.innerHTML=sim.mode==='hard'?'<strong>Danger</strong> Unsaved edits may be discarded.':'<strong>Careful</strong> Changes local history. Check sharing first.';
      scene(sim);
      return;
    }
    const key = event.target.dataset.historyRange;
    if (!key) return;
    const position = Number(event.target.value);
    if (key === 'selected') {
      sim = {...sim,selected:position};
      const photo = sim.commits[position];
      event.target.parentElement.querySelector('output').textContent = photo.msg;
      actions.querySelector('.history-photo strong').textContent = photo.msg;
      actions.querySelector('.history-photo small').textContent = [photo.hash,photo.author,photo.stamp.slice(0,10)].join(' · ');
      actions.querySelector('[role="status"]').textContent = previewSearch(photo);
      scene(sim,'Inspect '+photo.hash);
    } else {
      const picks = [...sim.picks];
      picks[key === 'a' ? 0 : 1] = position;
      sim = {...sim,picks};
      const change = historyAction(sim,'compare-picks');
      event.target.parentElement.querySelector('output').textContent = sim.commits[position].msg;
      run(change.command,true);
    }
  }, { signal });
  if (undoTask||githubTask) {
    controls.addEventListener('dragstart',event=>{
      const card=event.target.closest('[data-undo-card]');
      if(card && !card.disabled) event.dataTransfer.setData('application/x-undo-card',card.dataset.undoCard);
    },{signal});
    controls.addEventListener('dragover',event=>{
      if(event.target.closest('[data-undo-target]')&&event.dataTransfer.types.includes('application/x-undo-card')) event.preventDefault();
    },{signal});
    controls.addEventListener('drop',event=>{
      const target=event.target.closest('[data-undo-target]');
      const picked=event.dataTransfer.getData('application/x-undo-card');
      if(!target||!/^[0-9]$/.test(picked)||sim.sorted[picked]) return;
      event.preventDefault();
      if (githubTask) {
        sim={...sim,picked:Number(picked)};
        githubUpdate('place-'+target.dataset.undoTarget);
      } else {
        sim={...sim,selected:Number(picked)};
        action('undo-place-'+target.dataset.undoTarget);
      }
    },{signal});
  }
  controls.addEventListener('keydown', event => {
    const file=event.target.dataset.mergeFile;
    const digit=['Digit1','Digit2','Digit3'].indexOf(event.code);
    if (!mergeTask||!file||!event.altKey||digit<0) return;
    const current=event.target.value.slice(0,event.target.selectionStart);
    const open=[...current.matchAll(/^<<<<<<< /gm)].length;
    const closed=[...current.matchAll(/^>>>>>>> /gm)].length;
    if(open<=closed)return;
    event.preventDefault();
    const side=['ours','theirs','both'][digit];
    runMerge('accept',[file,open-1,side].join(':'));
    [...actions.querySelectorAll('[data-merge-file]')].find(input=>input.dataset.mergeFile===file)?.focus();
  }, {signal});
  controls.addEventListener('change', event => {
    if (event.target.dataset.historyRange && event.target.dataset.historyRange !== 'selected') refresh();
    const { sort, predict } = event.target.dataset;
    if (sort) sim = { ...sim, sorted: { ...sim.sorted, [sort]:event.target.value }, checked:false };
    if (predict) sim = { ...sim, predictions: { ...sim.predictions, [predict]:event.target.value }, viewedDiffs:[] };
    if (sort || predict) check.replaceChildren();
  }, { signal });
  editorBox.addEventListener('input', event => {
    if (editor === 'commit') editorBox.querySelector('[data-caption-tip]').textContent = captionTip(event.target.value);
  }, { signal });
  function moveTodo(index,delta){
    const form=actions.querySelector('[data-rebase-form="todo"]');
    if(!form)return;
    runRebase('move',{index,delta,fields:Object.fromEntries(new FormData(form))});
    actions.querySelector('[data-rebase-row="'+(index+delta)+'"] select')?.focus({preventScroll:true});
  }
  controls.addEventListener('keydown',event=>{
    if(!rebaseTask)return;
    const row=event.target.closest('[data-rebase-row]');
    if(!row)return;
    if(event.altKey&&['ArrowUp','ArrowDown'].includes(event.key)){
      event.preventDefault();
      moveTodo(Number(row.dataset.rebaseRow),event.key==='ArrowUp'?-1:1);
    }else if(event.target.hasAttribute('data-rebase-verb')&&/^[presfd]$/.test(event.key)){
      event.preventDefault();
      const verbs={p:'pick',r:'reword',e:'edit',s:'squash',f:'fixup',d:'drop'};
      event.target.value=verbs[event.key];
    }
  },{signal});
  controls.addEventListener('submit', event => {
    if(event.target.dataset.rebaseForm){
      event.preventDefault();
      const id=event.target.dataset.rebaseForm;
      runRebase(id,Object.fromEntries(new FormData(event.target)));
      (check.querySelector('button')??actions.querySelector('[data-rebase-form="'+id+'"] :is(input,select,textarea)')??actions.querySelector('button,select,input'))?.focus({preventScroll:true});
      return;
    }
    if(event.target.dataset.forkForm){
      event.preventDefault();
      const id=event.target.dataset.forkForm;
      runFork(id,Object.fromEntries(new FormData(event.target)));
      (check.querySelector('button')??actions.querySelector('[data-fork-form="'+id+'"] :is(input,select)')??actions.querySelector('button,select,input'))?.focus({preventScroll:true});
      return;
    }
    if(event.target.dataset.prForm) {
      event.preventDefault();
      const id=event.target.dataset.prForm;
      runPR(id==='line-review'?event.submitter?.value??'comment':id,Object.fromEntries(new FormData(event.target)));
      const input=actions.querySelector('[data-pr-form="'+id+'"] :is(input,select)');
      (check.querySelector('button')??input??actions.querySelector('button,select,input'))?.focus({preventScroll:true});
      return;
    }
    if(event.target.dataset.mergeForm) {
      event.preventDefault();
      const id=event.target.dataset.mergeForm;
      runMerge(id,Object.fromEntries(new FormData(event.target)));
      const replacement=actions.querySelector('[data-merge-form="'+id+'"] :is(input,select)');
      (check.querySelector('button')??replacement??actions.querySelector('button,select,input'))?.focus({preventScroll:true});
      return;
    }
    if(event.target.dataset.syncForm) {
      event.preventDefault();
      const id=event.target.dataset.syncForm;
      const value=new FormData(event.target).get('value');
      runSync(id,value);
      (actions.querySelector('[data-sync-form="'+id+'"] :is(input,select)')??check.querySelector('button'))?.focus({preventScroll:true});
      return;
    }
    if (event.target.dataset.authForm) {
      event.preventDefault();
      authUpdate(event.target.dataset.authForm,Object.fromEntries(new FormData(event.target)));
      (actions.querySelector('[name="code"]')??actions.querySelector('button'))?.focus({preventScroll:true});
      return;
    }
    if (event.target.dataset.githubForm) {
      event.preventDefault();
      const fields=Object.fromEntries(new FormData(event.target));
      githubUpdate(event.target.dataset.githubForm,fields);
      const next=actions.querySelector('[data-github-form] input')??actions.querySelector('.github-tabs button');
      next?.focus({preventScroll:true});
      return;
    }
    if (event.target.matches('.git-commit-editor')) {
      event.preventDefault();
      const value = new FormData(event.target).get('message');
      editorBox.replaceChildren();
      if (editor==='revert') {
        editor='';
        run(revertEdit,false,false,{revertMessage:value});
        terminal.querySelector('input')?.focus();
        return;
      }
      if (editor === 'ignore') {
        sim = { ...sim, files: { ...sim.files, '.gitignore': {content:value, tracked:sim.files['.gitignore']?.tracked ?? false} } };
        run('git status');
      } else run('git commit -m "' + value.replace(/"/g, "'") + '"');
      controls.querySelector('.git-actions button')?.focus();
      return;
    }
    if (!event.target.matches('.git-identity')) return;
    event.preventDefault();
    const fields = new FormData(event.target);
    const scope = fields.get('scope');
    const quote = value => '"' + value.trim().replace(/"/g, '') + '"';
    run(`git config --${scope} user.name ${quote(fields.get('name'))}`);
    const nameOutput = log;
    run(`git config --${scope} user.email ${quote(fields.get('email'))}`);
    log = [...nameOutput, ...log];
    controls.querySelector('.git-identity__status').textContent = `${scope === 'local' ? '.git/config' : '~/.gitconfig'} saved.`
      + (sim.config.local['user.name'] ? ' Repository settings override account settings.' : '');
    refresh();
  }, { signal });

  terminal.addEventListener('submit', event => {
    if (!event.target.matches('.git-command')) return;
    event.preventDefault();
    const input = event.target.querySelector('input');
    const line = input.value;
    input.value = '';
    run(line);
    input.focus();
  }, { signal });

  terminal.addEventListener('keydown', event => {
    const input = event.target;
    if (input.id !== 'git-try-input') return;
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      cursor = Math.max(0, Math.min(history.length, cursor + (event.key === 'ArrowUp' ? -1 : 1)));
      input.value = history[cursor] ?? '';
    } else if (event.key === 'Tab' && !event.shiftKey && /^(?:git add|edit) \S+$/.test(input.value)) {
      const suffix = input.value.split(' ').at(-1);
      const matches = Object.keys(sim.files??sim.desk).filter(name => name.startsWith(suffix));
      if (matches.length === 1 && matches[0] !== suffix) {
        event.preventDefault();
        input.value = input.value.slice(0, -suffix.length) + matches[0];
      }
    }
  }, { signal });

  controls.addEventListener('dragover', event => {
    if(mergeTask&&event.target.closest('[data-merge-bin]')||prTask&&event.target.closest('[data-pr-slot]')||forkTask&&event.target.closest('[data-fork-slot]'))event.preventDefault();
  }, {signal});
  controls.addEventListener('drop', event => {
    const forkSlot=forkTask&&event.target.closest('[data-fork-slot]');
    if(forkSlot){
      event.preventDefault();
      const card=event.dataTransfer.getData('application/x-fork-route');
      const label=[...actions.querySelectorAll('[data-fork-card]')].find(item=>item.dataset.forkCard===card)?.textContent;
      if(label)forkSlot.querySelector('select').value=label;
      return;
    }
    const slot=prTask&&event.target.closest('[data-pr-slot]');
    if(slot){
      event.preventDefault();
      const card=event.dataTransfer.getData('application/x-pr-step');
      const label=[...actions.querySelectorAll('[data-pr-card]')].find(item=>item.dataset.prCard===card)?.textContent;
      if(label)slot.querySelector('input').value=label;
      return;
    }
    const bin=mergeTask&&event.target.closest('[data-merge-bin]');
    if(!bin)return;
    event.preventDefault();
    const card=event.dataTransfer.getData('application/x-merge-case');
    if(!/^[0-3]$/.test(card))return;
    const option=actions.querySelector('input[name="case'+card+'"][value="'+bin.dataset.mergeBin+'"]');
    if(option)option.checked=true;
  }, {signal});
  controls.addEventListener('dragstart', event => {
    const forkCard=forkTask&&event.target.closest('[data-fork-card]');
    if(forkCard){
      event.dataTransfer.setData('application/x-fork-route',forkCard.dataset.forkCard);
      return;
    }
    const prCard=prTask&&event.target.closest('[data-pr-card]');
    if(prCard){
      event.dataTransfer.setData('application/x-pr-step',prCard.dataset.prCard);
      return;
    }
    const mergeCard=mergeTask&&event.target.closest('[data-merge-card]');
    if(mergeCard){
      event.dataTransfer.setData('application/x-merge-case',mergeCard.dataset.mergeCard);
      return;
    }
    sortingFile = event.target.closest('[data-sort-file]')?.dataset.sortFile ?? '';
    if (sortingFile) {
      event.dataTransfer.setData('text/plain', sortingFile);
      return;
    }
    const file = event.target.closest('[draggable="true"]')?.dataset.file;
    if (!file) return;
    dragging = file;
    event.dataTransfer.setData('text/plain', file);
  }, { signal });
  controls.addEventListener('dragend', () => { dragging = ''; sortingFile = ''; }, { signal });
  controls.addEventListener('dragover', event => {
    if (sortingFile && event.target.closest('[data-sort-target]')) event.preventDefault();
  }, { signal });
  controls.addEventListener('drop', event => {
    const target = event.target.closest('[data-sort-target]');
    if (!target || !sortingFile) return;
    event.preventDefault();
    sim = { ...sim, sorted: { ...sim.sorted, [sortingFile]:target.dataset.sortTarget }, checked:false };
    sortingFile = '';
    feedback = 'Run git status after sorting the five files.';
    refresh();
  }, { signal });
  for (const root of [controls, svg]) {
    root.addEventListener('dragover', event => {
      if (dragging && event.target.closest('[data-drop], [data-id="tryBox"], [data-id="tryDesk"]')) event.preventDefault();
    }, { signal });
    root.addEventListener('drop', event => {
      const target = event.target.closest('[data-drop], [data-id="tryBox"], [data-id="tryDesk"]');
      if (!target || !dragging) return;
      event.preventDefault();
      const toBox = target.dataset.drop === 'box' || target.dataset.id === 'tryBox';
      const file = dragging;
      dragging = '';
      if (toBox && !sim.staged.has(file)) action('stage-file', file);
      if (!toBox && sim.staged.has(file)) action('unstage-file', file);
    }, { signal });
  }
  const svgAction = event => {
    if (mode !== 'try') return;
    const node = event.target.closest('.node[role="button"]');
    if (!node || (event.type === 'keydown' && ![' ', 'Enter'].includes(event.key))) return;
    event.preventDefault();
    event.stopPropagation();
    action(JSON.parse(svg.dataset.actions)[node.dataset.id]);
  };
  svg.addEventListener('click', svgAction, { signal });
  svg.addEventListener('keydown', svgAction, { signal });
  return () => {
    card.classList.remove('git-history-stage','git-sync-stage','git-merge-stage','git-fork-stage');
    aborter.abort();
    svg.setAttribute('role', 'img');
    controls.remove();
    card.classList.remove('git-try-active');
    for (const node of svg.querySelectorAll('.node[role="button"]')) {
      for (const attr of ['role','tabindex','aria-label']) node.removeAttribute(attr);
    }
  };
}

export function mountLabSimulator(container, lab, startState) {
  const panel = document.createElement('section');
  panel.className = 'git-try';
  panel.innerHTML = `<h3>Practice terminal</h3><p>Commands run in the browser simulator.</p>
    <div class="git-lab-buttons git-actions">${lab.steps.map((step, index) => `<button type="button" class="btn btn--sm" data-run-step="${index}">Run step ${index + 1}</button>`).join('')}</div>
    <div data-lab-confirm></div>
    <div class="term-card"><pre class="term-card__body" aria-live="polite"># Run a step or type a command.</pre>
      <form class="git-command"><label for="git-lab-input">$</label><input id="git-lab-input" aria-label="Git lab command" autocomplete="off" spellcheck="false"><button type="submit" class="btn btn--sm">Run</button></form></div>`;
  container.querySelector('.practice-steps')?.before(panel);
  if (!panel.isConnected) return;
  let state = startState;
  const confirmation = panel.querySelector('[data-lab-confirm]');
  function runLines(text, approved = false, output = []) {
    const commands=text.split('\n').filter(line=>line.trim());
    for(const [index,command] of commands.entries()) {
      const pending=state.undoEnabled && !approved && pendingUndo(state,command);
      if(pending) {
        confirmation.innerHTML=`<section class="undo-confirm" aria-label="Confirm undo"><p>${escape(pending.note)}</p>
          <pre>${escape(pending.diff.join('\n'))}</pre><button class="btn btn--sm" data-proceed>Discard changes</button>
          <button class="btn btn--sm" data-cancel>Cancel</button></section>`;
        confirmation.querySelector('[data-cancel]').onclick=()=>{confirmation.replaceChildren();panel.querySelector('input').focus();};
        confirmation.querySelector('[data-proceed]').onclick=()=>{
          confirmation.replaceChildren();
          runLines(commands.slice(index).join('\n'),true,output);
          if (!confirmation.firstChild) panel.querySelector('input').focus();
        };
        confirmation.querySelector('[data-cancel]').focus();
        return;
      }
      approved=false;
      const result = gitCommand(state, command);
      state = result.state;
      output.push('$ ' + command, ...result.output);
      if (!result.ok) break;
    }
    const pre = panel.querySelector('.term-card__body');
    pre.textContent = output.join('\n');
    pre.scrollTop = pre.scrollHeight;
  }
  panel.addEventListener('click', event => {
    const button = event.target.closest('[data-run-step]');
    if (button && !confirmation.firstChild) runLines(lab.steps[Number(button.dataset.runStep)].cmd);
  });
  panel.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    const input = panel.querySelector('input');
    if (confirmation.firstChild) return;
    runLines(input.value);
    input.value = '';
  });
}

import { rebaseRun } from './rebase-sim.js';
import { forkRun } from './fork-sim.js';
import { prLabCommand } from './pr-sim.js';
import { mergeRun } from './merge-sim.js';
import { syncRun } from './remote-sim.js';
import { rememberUndo, undoCommand } from './undo.js';
import { historyCommand } from './history.js';
import { applyHunks, hunks, patchLines } from './patch.js';

export const DEMO_REMOTE = 'https://github.com/acme/site.git';

export function gitState(options = {}) {
  return {
    files: {}, staged: new Set(), index: {}, commits: [], head: null,
    identity: null, config: { system: {}, global: {}, local: {} },
    remotes: {}, repoExists: false, directory: 'notes-app', repositories: {},
    edits: 0, mistakes: 0, visitedPhotos: [], viewed: null, scopes: [],
    tried: [], overwriteMode: 'without', ...options,
  };
}

function commitId(snapshot, parent, msg, author) {
  const content = JSON.stringify([Object.entries(snapshot).sort(), parent, msg, author]);
  let hash = 2166136261;
  for (const char of content) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return (hash >>> 0).toString(16).padStart(8, '0').slice(0, 7);
}

function makeCommit(snapshot, parent, msg, author, changed) {
  return { hash: commitId(snapshot, parent, msg, author), msg, author, parent, snapshot, changed };
}

function identity(config) {
  const settings = { ...config.system, ...config.global, ...config.local };
  return settings['user.name'] && settings['user.email']
    ? { name: settings['user.name'], email: settings['user.email'] } : null;
}

export function ignoreRule(state, name) {
  if (state.files[name]?.tracked) return null;
  const rules = state.files['.gitignore']?.content.split('\n') ?? [];
  let match = null;
  rules.forEach((line, index) => {
    const pattern = line.trim();
    if (!pattern || pattern.startsWith('#')) return;
    const rule = pattern.replace(/^!/, '');
    const fits = rule.endsWith('/') ? name.startsWith(rule) : rule.startsWith('*.') ? name.endsWith(rule.slice(1)) : name === rule;
    if (fits) match = pattern.startsWith('!') ? null : { pattern, index };
  });
  return match;
}

const snapshotOf = state => state.commits.at(-1)?.snapshot ?? {};
const indexContent = (state, name) => state.staged.has(name) ? state.index[name] : snapshotOf(state)[name];
const diffHeader = name => [`diff --git a/${name} b/${name}`, `--- a/${name}`, `+++ b/${name}`];

export function compare(state, staged) {
  return Object.keys(state.files).sort().flatMap(name => {
    const before = staged ? snapshotOf(state)[name] : indexContent(state, name);
    const after = staged ? indexContent(state, name) : state.files[name]?.content;
    if ((!staged && before === undefined) || before === after) return [];
    const [header, old, next] = diffHeader(name);
    return [header, before === undefined ? '--- /dev/null' : old,
      after === undefined ? '+++ /dev/null' : next, ...hunks(before, after).flatMap(patchLines)];
  });
}

function patchPrompt(patch) {
  return [...diffHeader(patch.name), ...patchLines(patch.changes[patch.cursor]),
    `(${patch.cursor + 1}/${patch.changes.length}) Stage this hunk [y,n,q,a,d]? `];
}

export function statusRows(state) {
  return Object.entries(state.files).sort(([a], [b]) => a.localeCompare(b)).flatMap(([name, file]) => {
    const previous = snapshotOf(state)[name];
    if (state.staged.has(name) && state.index[name] === undefined) return [['D ', name]];
    if (ignoreRule(state, name)) return [];
    if (!state.staged.has(name)) {
      if (!file.tracked) return [['??', name]];
      return file.content === previous ? [] : [[' M', name]];
    }
    return [[(file.tracked ? 'M' : 'A') + (file.content === state.index[name] ? ' ' : 'M'), name]];
  });
}

export function shortStatus(state) {
  return statusRows(state).map(([code, name]) => code + ' ' + name);
}

const identityError = [
  'Author identity unknown', '', '*** Please tell me who you are.', '', 'Run', '',
  '  git config --global user.email "you@example.com"', '  git config --global user.name "Your Name"',
  '', "to set your account's default identity.", 'Omit --global to set the identity only in this repository.',
  '', 'fatal: no email was given and auto-detection is disabled',
];
const noRepo = 'fatal: not a git repository (or any of the parent directories): .git';

function status(state, forCommit = false) {
  const rows = statusRows(state);
  const out = ['On branch main'];
  if (!state.commits.length) out.push('', 'No commits yet');
  const staged = rows.filter(([code]) => /^[AMD]/.test(code));
  const edited = rows.filter(([code]) => code[1] === 'M');
  const untracked = rows.filter(([code]) => code === '??');
  if (staged.length) out.push('', 'Changes to be committed:', '  (use "git restore --staged <file>..." to unstage)', ...staged.map(([code, name]) => '\t' + ({ A: 'new file:   ', D: 'deleted:    ', M: 'modified:   ' }[code[0]]) + name));
  if (edited.length) out.push('', 'Changes not staged for commit:', '  (use "git add <file>..." to update what will be committed)', '  (use "git restore <file>..." to discard changes in working directory)', ...edited.map(([, name]) => '\tmodified:   ' + name));
  if (untracked.length) out.push('', 'Untracked files:', '  (use "git add <file>..." to include in what will be committed)', ...untracked.map(([, name]) => '\t' + name));
  if (!staged.length) {
    if (untracked.length && !edited.length) out.push('', 'nothing added to commit but untracked files present (use "git add" to track)');
    else if (edited.length) out.push('', 'no changes added to commit (use "git add" and/or "git commit -a")');
    else out.push(forCommit || rows.length === 0 ? 'nothing to commit, working tree clean' : '');
  }
  return out;
}

export function gitCommand(state, line, options) {
  if(state.rebaseLabEnabled)return rebaseRun(state,line);
  if(state.forkLabEnabled)return forkRun(state,line,line==='fork pr'?{
   base:'inkwell-org/inkwell:main',head:'ada/inkwell:'+state.feature,body:'Fixes #'+state.issue,test:'Run npm test',allow:'yes',
  }:undefined);
  if(state.prLabEnabled)return prLabCommand(state,line);
  if(state.mergeEnabled)return mergeRun(state,line);
  if(state.syncEnabled)return syncRun(state,line);
  const tokens = line.trim().match(/(?:"[^"]*"|'[^']*'|[^\s"'])+/g)?.map(token => token.replace(/(["'])([^]*?)\1/g, '$2')) ?? [];
  const [tool, verb, ...args] = tokens;
  const result = (output = [], next = state, ok = true) => ({ state: next, output, ok });
  const fail = (...output) => result(output, { ...state, mistakes: state.mistakes + 1 }, false);
  if (state.patch) {
    const patch = state.patch;
    if (!['y', 'n', 'q', 'a', 'd'].includes(tool) || tokens.length !== 1) return result(patchPrompt(patch), state, false);
    const chosen = [...patch.chosen];
    if (tool === 'y') chosen.push(patch.changes[patch.cursor]);
    if (tool === 'a') chosen.push(...patch.changes.slice(patch.cursor));
    if (['a', 'd', 'q'].includes(tool) || patch.cursor === patch.changes.length - 1) {
      const content = applyHunks(patch.before, chosen);
      const staged = new Set(state.staged);
      const index = { ...state.index };
      if (content === snapshotOf(state)[patch.name]) { staged.delete(patch.name); delete index[patch.name]; }
      else { staged.add(patch.name); index[patch.name] = content; }
      return result([], { ...state, patch: null, staged, index });
    }
    const next = { ...patch, chosen, cursor: patch.cursor + 1 };
    return result(patchPrompt(next), { ...state, patch: next });
  }
  if (!tool) return result();
  if (tool === 'edit') {
    const name = verb;
    if (!name || !/^[\w./-]+$/.test(name)) return fail('Choose a file to edit.');
    const edits = state.edits + 1;
    const file = Object.hasOwn(state.files, name) ? state.files[name] : undefined;
    return result([`Edited ${name}`], {
      ...state, edits, files: { ...state.files, [name]: { content: `${file?.content ?? ''}Edit ${edits}\n`, tracked: file?.tracked ?? false } },
    });
  }
  if (tool !== 'git') return fail(`${tool}: command not found`);
  if (verb === '--version') return result(['git version 2.55.0']);
  if (verb === 'init') {
    const directory = args[0] ?? state.directory;
    if (!/^[\w.-]+$/.test(directory)) return fail('fatal: invalid repository directory');
    if (Object.hasOwn(state.repositories, directory) || (state.repoExists && directory === state.directory)) {
      return result([`Reinitialized existing Git repository in /demo/${directory}/.git/`]);
    }
    if (state.repoExists && directory !== state.directory) {
      return result([`Initialized empty Git repository in /demo/${directory}/.git/`], {
        ...state, repositories: { ...state.repositories, [directory]: { commits: [], remotes: {} } },
      });
    }
    return result([`Initialized empty Git repository in /demo/${directory}/.git/`], {
      ...state, directory, repoExists: true, repositories: { ...state.repositories, [directory]: { commits: [], remotes: {} } },
    });
  }
  if (verb === 'clone') {
    if (args[0] !== DEMO_REMOTE) return fail(`fatal: repository '${args[0] ?? ''}' not found`);
    if (state.repositories.site || (state.repoExists && state.directory === 'site')) return fail("fatal: destination path 'site' already exists and is not an empty directory.");
    const repo = demoHistory(24);
    return result(["Cloning into 'site'...", 'Receiving objects: 100% (72/72), done.'], {
      ...state, repositories: { ...state.repositories, site: { commits: repo.commits, remotes: { origin: DEMO_REMOTE } } },
      ...(!state.repoExists ? { ...repo, directory: 'site', remotes: { origin: DEMO_REMOTE }, repoExists: true } : {}),
    });
  }
  if (verb === 'config') {
    if (args[0] === '--list') {
      const { system, global, local } = state.config;
      return result([system, global, ...(state.repoExists ? [local] : [])].flatMap(record => Object.entries(record).map(([key, value]) => `${key}=${value}`)));
    }
    const [flag, key, value] = args;
    const scope = { '--global': 'global', '--local': 'local' }[flag];
    if (!scope || !['user.name', 'user.email'].includes(key) || !value) return fail('error: expected a user.name or user.email value and a configuration scope');
    if (scope === 'local' && !state.repoExists) return fail('fatal: --local can only be used inside a git repository');
    const config = { ...state.config, [scope]: { ...state.config[scope], [key]: value } };
    return result([], { ...state, config, identity: identity(config), scopes: [...new Set([...state.scopes, scope])] });
  }
  const undo = undoCommand(state,verb,args,options);
  if (undo) return undo;
  const history = historyCommand(state, verb, args);
  if (history) return history;
  if (!['status', 'add', 'restore', 'commit', 'log', 'diff', 'rm', 'check-ignore'].includes(verb)) {
    return fail(`git: '${verb ?? ''}' is not a git command. See 'git --help'.`);
  }
  if (!state.repoExists) return fail(noRepo);
  if (verb === 'status') {
    const short = args.includes('--short');
    const ignored = args.includes('--ignored') ? Object.keys(state.files).filter(name => ignoreRule(state, name)).sort() : [];
    const output = short ? shortStatus(state) : status(state);
    if (!ignored.length) return result(output);
    return result(short ? [...output, ...ignored.map(name => '!! ' + name)] : [
      ...output.filter(line => line !== 'nothing to commit, working tree clean'), '', 'Ignored files:',
      '  (use "git add -f <file>..." to include in what will be committed)', ...ignored.map(name => '\t' + name),
    ]);
  }
  if (verb === 'diff') return result(compare(state, args.includes('--staged') || args.includes('--cached')));
  if (verb === 'check-ignore') {
    const name = args.at(-1);
    const rule = ignoreRule(state, name);
    return result(rule ? [args.includes('-v') ? `.gitignore:${rule.index + 1}:${rule.pattern}\t${name}` : name] : []);
  }
  if (verb === 'rm' && args[0] === '--cached') {
    const name = args[1];
    if (!state.files[name]?.tracked) return fail(`fatal: pathspec '${name}' did not match any files`);
    return result([`rm '${name}'`], {
      ...state, staged: new Set([...state.staged, name]), index: { ...state.index, [name]: undefined },
      files: { ...state.files, [name]: { ...state.files[name], tracked: false } },
    });
  }
  if (verb === 'rm') return fail('Use git rm --cached in this simulator.');
  if (verb === 'add') {
    if (args[0] === '-p') {
      const name = args[1];
      const before = indexContent(state, name);
      const changes = before === undefined ? [] : hunks(before, state.files[name]?.content);
      if (!changes.length) return result(['No changes.']);
      const patch = { name, before, changes, cursor: 0, chosen: [] };
      return result(patchPrompt(patch), { ...state, patch });
    }
    const names = args.includes('.') ? statusRows(state).map(([, name]) => name) : args;
    if (!names.length && !args.includes('.')) return fail('Nothing specified, nothing added.');
    const missing = names.find(name => !Object.hasOwn(state.files, name));
    if (missing) return fail(`fatal: pathspec '${missing}' did not match any files`);
    const ignored = names.filter(name => ignoreRule(state, name));
    if (ignored.length) return fail('The following paths are ignored by one of your .gitignore files:', ...ignored,
      'hint: Use -f if you really want to add them.');
    const staged = new Set(state.staged);
    const index = { ...state.index };
    const previous = state.commits.at(-1)?.snapshot ?? {};
    for (const name of names) {
      if (state.files[name].content === previous[name]) {
        staged.delete(name);
        delete index[name];
      } else {
        staged.add(name);
        index[name] = state.files[name].content;
      }
    }
    return result([], { ...state, staged, index });
  }
  if (verb === 'restore') {
    if (args[0] !== '--staged') {
      const name = args[0];
      const content = indexContent(state, name);
      return content === undefined ? fail(`error: pathspec '${name}' did not match any file(s) known to git`)
        : result([], { ...state, files: { ...state.files, [name]: { ...state.files[name], content } } });
    }
    const [, name] = args;
    if (args[0] !== '--staged' || !state.staged.has(name)) return fail(`error: pathspec '${name ?? ''}' did not match any file(s) known to git`);
    const staged = new Set(state.staged);
    staged.delete(name);
    const index = { ...state.index };
    delete index[name];
    const files = Object.hasOwn(snapshotOf(state), name) ? { ...state.files, [name]: { ...state.files[name], tracked: true } } : state.files;
    return result([], { ...state, staged, index, files });
  }
  if (verb === 'log') {
    if (!state.commits.length) return fail("fatal: your current branch 'main' does not have any commits yet");
    return result([...state.commits].reverse().map(commit => `${commit.hash} ${commit.msg}`));
  }
  if (!state.identity) return fail(...identityError);
  if (!state.staged.size) return result(status(state, true), { ...state, mistakes: state.mistakes + 1 }, false);
  if (args[0] !== '-m' || !args[1]?.trim()) return fail('Aborting commit due to empty commit message.');
  const previous = state.commits.at(-1)?.snapshot ?? {};
  const changed = [...state.staged].sort();
  const snapshot = { ...previous, ...state.index };
  const commit = makeCommit(snapshot, state.head, args[1].trim().split('\n')[0], state.identity.name, changed);
  const files = { ...state.files };
  for (const name of changed) {
    if (snapshot[name] === undefined) delete snapshot[name];
    else files[name] = { ...files[name], tracked: true };
  }
  const delta = changed.flatMap(name => hunks(previous[name], snapshot[name]));
  const insertions = delta.reduce((n, part) => n + part.added.length, 0);
  const deletions = delta.reduce((n, part) => n + part.removed.length, 0);
  const subject = args[1].trim().split('\n')[0];
  const output = [`[main ${state.commits.length ? '' : '(root-commit) '}${commit.hash}] ${subject}`,
    ` ${changed.length} file${changed.length === 1 ? '' : 's'} changed${insertions ? `, ${insertions} insertion${insertions === 1 ? '' : 's'}(+)` : ''}${deletions ? `, ${deletions} deletion${deletions === 1 ? '' : 's'}(-)` : ''}`,
    ...changed.filter(name => !Object.hasOwn(previous, name)).map(name => ' create mode 100644 ' + name),
    ...changed.filter(name => !Object.hasOwn(snapshot, name)).map(name => ' delete mode 100644 ' + name)];
  if (state.undoEnabled) Object.assign(commit,{parents:state.head?[state.head]:[],fullHash:commit.hash.padEnd(40,'0'),
    email:state.identity.email,date:'Mon Dec 7 10:12:03 2026 +0530',stamp:'2026-12-07 10:12:03 +0530'});
  const next = { ...state, files, staged: new Set(), index: {}, commits: [...state.commits, commit], head: commit.hash };
  return result(output,state.undoEnabled?rememberUndo(next,state,'commit: '+subject):next);
}

export function demoHistory(count = 1) {
  const commits = [];
  for (let i = 0; i < count; i++) {
    commits.push(makeCommit({ 'app.js': `Version ${i + 1}\n`, 'README.md': 'Notes app\n' },
      commits.at(-1)?.hash ?? null, i === 0 ? 'Start notes-app' : `Update app ${i + 1}`, 'Ada', ['app.js']));
  }
  const latest = commits.at(-1);
  return { commits, head: latest?.hash ?? null,
    files: Object.fromEntries(Object.entries(latest?.snapshot ?? {}).map(([name, content]) => [name, { content, tracked: true }])) };
}

export function viewPhoto(state, hash) {
  if (hash === null) return { ...state, viewed: null };
  if (!state.commits.some(commit => commit.hash === hash)) return state;
  return { ...state, viewed: hash, visitedPhotos: [...new Set([...state.visitedPhotos, hash])] };
}

export function samSaves(state, mode) {
  if (state.tried.includes(mode)) return state;
  if (mode === 'without') return { ...state, overwriteMode: mode, tried: [...state.tried, mode] };
  const baseline = makeCommit({ 'README.md': 'Your introduction\n' }, null, 'Your edit', 'You', ['README.md']);
  const sam = makeCommit({ 'README.md': 'Your introduction\nSam’s summary\n' }, baseline.hash, 'Sam’s edit', 'Sam', ['README.md']);
  return { ...state, overwriteMode: mode, tried: [...state.tried, mode], commits: [baseline, sam], head: sam.hash };
}

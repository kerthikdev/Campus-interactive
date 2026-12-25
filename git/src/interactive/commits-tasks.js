import { compare, gitCommand, gitState, shortStatus } from '../sim/git-sim.js';

const withFile = (state, name, content, tracked = false) => ({
  ...state, files: { ...state.files, [name]: { content, tracked } },
});
const css = 'body { color: #222; }\n';
const baseApp = Array.from({ length: 12 }, (_, i) => '// line ' + (i + 1)).join('\n') + '\n';
export const fixedApp = 'if (!email) return;\n' + baseApp;
export const draftApp = fixedApp + '// search draft\n';
const ignore = 'node_modules/\n.env\n*.log\n';

function baseline(includeEnv = false) {
  let state = gitState({ repoExists: true, identity: { name: 'Ada', email: 'ada@example.com' } });
  for (const [name, content] of Object.entries({ 'app.js': baseApp, 'README.md': 'Notes app\n', 'style.css': css, ...(includeEnv ? { '.env': 'EXAMPLE_SETTING=demo\n' } : {}) })) {
    state = withFile(state, name, content);
  }
  return commands(state, 'git add .', 'git commit -m "Start notes-app"');
}

function commands(state, ...lines) {
  return lines.reduce((next, command) => gitCommand(next, command).state, state);
}

function partial() {
  return commands(withFile(baseline(), 'app.js', draftApp, true), 'git add -p app.js', 'y', 'n');
}

export function messageQuality(message) {
  const subject = message.trim().split('\n')[0];
  if (!subject || /^(fix|stuff|update|changes)[.!]?$/i.test(subject)) return { score: 0, tip: 'Name the specific change.' };
  if (subject.length > 50) return { score: 1, tip: 'Aim for 50 characters or fewer.' };
  if (!/^(add|fix|remove|update|document|prevent|correct|handle|show|save|ignore|improve|stop|use)\b/i.test(subject)) {
    return { score: 1, tip: 'Start with an action verb such as Fix or Add.' };
  }
  return { score: 2, tip: 'Clear caption. Add a blank line and a reason if useful.' };
}

const only = (commit, file) => commit?.changed.length === 1 && commit.changed[0] === file;
const check = (question, options, answer = 0) => ({ question, options, answer });

export const commitTasks = [
  { kind: 'compare-commits', start: () => ({ ...baseline(), trials: [] }),
    hint: 'Try undoing the login fix in both versions of the album.',
    goal: s => s.trials.length === 2,
    success: 'With separate photos, Sam can undo the fix and keep search.',
    check: check('Why are small commits easier to undo?', ['Each holds one change you can undo separately.', 'Git deletes the oldest file.']) },
  { kind: 'sort', start: () => {
    let s = withFile(baseline(), 'app.js', fixedApp, true);
    s = withFile(s, 'style.css', 'body { color: navy; }\n', true);
    s = withFile(s, 'README.md', 'Notes app\nSetup\n', true);
    s = withFile(s, 'notes.txt', 'Ideas\n');
    s = withFile(s, 'todo.txt', 'Test search\n');
    return { ...commands(s, 'git add app.js README.md', 'edit app.js'), sorted: {}, checked: false };
  }, hint: 'Sort all five files, then run git status. A file can be in both places.',
    goal: s => s.checked && shortStatus(s).every(row => s.sorted[row.slice(3)] === row.slice(0, 2)),
    success: 'All five files match Git’s status.',
    check: check('You add app.js, then edit it again. Where is the change?', ['Only in the box.', 'In the box and on the desk.'], 1) },
  { kind: 'patch', start: () => withFile(baseline(), 'app.js', draftApp, true),
    hint: 'Stage only the login fix. Use git add -p app.js and choose which chunk belongs.',
    goal: s => !s.patch && s.index['app.js'] === fixedApp,
    success: 'The fix is staged. The search draft stays on your desk.',
    check: check('What does MM mean here?', ['Staged and edited again.', 'The file is ignored.']) },
  { kind: 'caption', start: () => commands(withFile(baseline(), 'app.js', fixedApp, true), 'git add app.js'),
    hint: 'Commit the staged fix with a clear caption. Try git commit to open the editor.',
    goal: s => s.commits.length > 1 && only(s.commits.at(-1), 'app.js')
      && s.commits.at(-1).snapshot['app.js'] === fixedApp && messageQuality(s.commits.at(-1).msg).score >= 1,
    success: 'The fix has its own photo and a useful caption.',
    check: check('Which caption helps Sam understand the fix?', ['stuff', 'fix', 'Fix login crash when email is empty', 'update'], 2) },
  { kind: 'diff', start: () => ({ ...partial(), round: 0, correct: 0, predictions: {}, viewedDiffs: [] }),
    hint: 'Predict both outputs, run both commands, then check your answers.',
    goal: s => s.round === 3 && s.correct >= 2,
    success: 'You compared the desk, box, and saved photo.',
    check: check('Why is plain git diff empty after you stage all edits?', ['The desk and box match.', 'Staging deletes all history.']) },
  { kind: 'ignore', start: () => {
    let s = baseline(true);
    s = withFile(s, 'node_modules/demo/index.js', 'generated\n');
    s = withFile(s, 'debug.log', 'demo log\n');
    return withFile(s, '.env', 'EXAMPLE_SETTING=local\n', true);
  }, hint: 'Ignore node_modules/, .env, and *.log. Then stop tracking the old .env.',
    goal: s => !s.files['.env'].tracked && !shortStatus(s).some(row => /^(?:\?\?| M|M ).*(\.env|node_modules\/|\.log$)/.test(row))
      && ['.env', 'node_modules/demo/index.js', 'debug.log'].every(name => gitCommand(s, 'git check-ignore -v '+name).output.length),
    success: 'The files stay on your desk and Git leaves them out.',
    check: check('Does ignoring a previously committed secret make it safe?', ['No. Change the secret. Earlier photos still hold it.', 'Yes. Git erases it everywhere.']) },
  { kind: 'routine', start: () => {
    let s = withFile(baseline(), 'style.css', 'body { color: navy; }\n', true);
    s = withFile(s, 'README.md', 'Notes app\nSetup steps\n', true);
    s = withFile(s, '.gitignore', ignore);
    s = withFile(s, '.env', 'EXAMPLE_SETTING=demo\n');
    return withFile(s, 'node_modules/demo/index.js', 'generated\n');
  }, hint: 'Commit the CSS fix, then the README update. Leave the generated files and .env out.',
    goal: s => s.commits.length === 3 && only(s.commits[1], 'style.css') && only(s.commits[2], 'README.md'),
    success: 'Two focused commits. The local files stayed out.',
    check: check('What should you compare just before committing?', ['The box against the latest photo.', 'The names of every local folder.']) },
];

export function diffRound(round) {
  if (round === 0) return partial();
  if (round === 1) return commands(withFile(baseline(), 'app.js', fixedApp, true), 'git add app.js');
  return withFile(baseline(), 'app.js', draftApp, true);
}

export function diffAnswer(state, staged) {
  const output = compare(state, staged).join('\n');
  return output.includes('search draft') ? (output.includes('if (!email)') ? 'both' : 'draft') : output.includes('if (!email)') ? 'fix' : 'empty';
}

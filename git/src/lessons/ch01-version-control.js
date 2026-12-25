// Git & GitHub · topic 1 — Version Control Basics (hand-built, replaces the generated outline).
// Lives in lessons/, which create-course.mjs never overwrites.
//
// Every step follows one recipe: a problem you can feel (with numbers or an error), the one idea
// that fixes it, the exact commands with real output in the terminal, and a Status panel whose
// values change as the idea lands. Elements appear in causal order through `reveal` frames.
import { tasks } from '../interactive/version-control-tasks.js';
import { go, bad, warn, good, term, LEGEND } from './_kit.js';

// Place a node by where it should appear on screen (px from the centre), not by world x/y.
const at = (sx, sy) => ({ x: +((sx / 29.44 + sy / 17) / 2).toFixed(2), y: +((sy / 17 - sx / 29.44) / 2).toFixed(2) });

const readout = (beatLabel, caption, cmd, where, commits, ...lines) => ({
  illustrated: true, items: [], say: [], stamp: [], ghost: [], counter: ['commits'],
  beatLabel, caption, metrics: { cmd, where, commits },
  panels: [term(lines, { title: 'Example terminal' })],
});

const link = (from, to) => ({ from, to, route: 'straight' });
const badge = (text, tone) => ({ text, tone });

const lessons = {
  'version-control': {
    subtitle: 'Learn why Git saves versions, how to make a save point, and how to copy a project.',
    minutes: 12, level: 'Beginner',
    metrics: [
      { id: 'cmd', label: 'Command', icon: 'terminal' },
      { id: 'where', label: 'Where is my change?', icon: 'folder' },
      { id: 'commits', label: 'Save points', icon: 'layers' },
    ],
    legend: LEGEND,
    nodes: {
      tryDesk: { kind: 'desk', ...at(-300, 80), label: 'Desk' },
      tryBox: { kind: 'tray', ...at(0, 80), label: 'Box' },
      tryAlbum: { kind: 'album', ...at(320, 80), label: 'Album' },
      tryCamera: { kind: 'camera', ...at(0, -140), label: 'Camera' },
      tryId: { kind: 'idcard', ...at(0, -140), label: 'ID card' },
      tryReadme: { kind: 'doc', ...at(130, 80), label: 'README.md' },
      tryFile: { kind: 'doc', ...at(0, 80), label: 'Your report' },
      trySam: { kind: 'person', ...at(-310, -145), label: 'Sam' },
      tryPhoto: { kind: 'photo', ...at(-40, 80), label: 'Your edit' },
      trySecondPhoto: { kind: 'photo', ...at(155, 80), label: 'Sam’s edit' },
      draftDesk: { kind: 'desk', ...at(-485, 180), label: 'notes-app desk' },
      draftYou: { kind: 'person', ...at(-485, -45), label: 'You' },
      f1: { kind: 'doc', ...at(-285, 60), label: 'report.docx' },
      f2: { kind: 'doc', ...at(-40, 60), label: 'report_v2.docx' },
      f3: { kind: 'doc', ...at(205, 60), label: 'report_FINAL.docx' },
      sam: { kind: 'person', ...at(450, 60), label: 'Sam' },
      camera: { kind: 'camera', ...at(-480, 45), label: 'Save a snapshot' },
      unchanged: { kind: 'doc', ...at(65, 274), label: 'README.md', sub: 'same contents' },
      firstSave: { kind: 'photo', ...at(280, 50), label: 'ac7ea9d', sub: 'Ada Lovelace' },
      c1: { kind: 'photo', ...at(-255, 60), label: 'ac7ea9d', sub: 'Ada · Start report' },
      c2: { kind: 'photo', ...at(0, 60), label: 'f319045', sub: 'Ada · Add summary' },
      c3: { kind: 'photo', ...at(255, 60), label: '986c117', sub: 'Ada · Fix typo' },
      savedBase: { kind: 'photo', ...at(-255, 60), label: 'Start report' },
      savedYou: { kind: 'photo', ...at(0, 60), label: 'Add summary' },
      savedSam: { kind: 'photo', ...at(255, 60), label: 'Fix typo' },
      project: { kind: 'timeline', ...at(0, 262), label: 'notes-app history' },
      wt: { kind: 'desk', ...at(-280, 60), label: 'Your folder', sub: 'working folder' },
      idx: { kind: 'tray', ...at(0, 60), label: 'Ready to save', sub: 'staging area' },
      repo: { kind: 'album', ...at(280, 60), label: 'Album', sub: 'repository' },
      file: { kind: 'doc', ...at(-280, -95), label: 'notes.txt', tone: 'dns' },
      edit: { kind: 'doc', ...at(-480, 10), label: 'app.js', tone: 'dns' },
      staged: { kind: 'doc', ...at(0, -95), label: 'notes.txt', tone: 'server' },
      saved: { kind: 'photo', ...at(280, -95), label: 'notes.txt', tone: 'cache' },
      you: { kind: 'person', ...at(-260, 50), label: 'Ada' },
      git: { kind: 'installer', ...at(0, 50), label: 'Git' },
      config: { kind: 'idcard', ...at(260, 50), label: 'Ada Lovelace', sub: 'ada@example.com' },
      local: { kind: 'folder', ...at(-390, 40), label: 'notes-app' },
      gitdir: { kind: 'vault', ...at(-185, 40), label: '.git', sub: 'inside notes-app' },
      remote: { kind: 'cloud', ...at(85, -115), label: 'GitHub' },
      clone: { kind: 'folder', ...at(85, 90), label: 'site' },
      clonedGit: { kind: 'vault', ...at(330, 90), label: '.git', sub: 'inside site' },
      next: { kind: 'cloud', ...at(520, 60), label: 'Next: GitHub' },
    },
    learn: [
      { text: 'Keep both edits in one history', at: 0 },
      { text: 'Read earlier save points', at: 1 },
      { text: 'Edit, add, then commit', at: 2 },
      { text: 'Tell Git who you are', at: 3 },
      { text: 'Start or copy a project', at: 4 },
    ],
    steps: [
      {
        short: 'Overview', tag: 'problem', title: 'Why version control',
        body: [
          'Imagine saving a report as three files. Later, nobody knows which copy to use.',
          'Version control keeps saved versions of one project. You can see who saved each version and revisit it.',
        ],
        callout: { type: 'key', text: 'Save each person’s work in Git so both edits stay in the history.' },
        changes: [{ op: '-', text: 'Confusing copies replaced' }, { op: '+', text: 'Both edits kept' }],
        show: ['f1'], edges: [], flows: [], badges: {},
        ...readout('One report', 'You start with a single report.', '—', 'Folder', '0', '# One report to edit'),
        reveal: [
          { after: 1400, show: ['f1', 'f2', 'f3'], edges: [link('f1', 'f2'), link('f2', 'f3')], flows: [go(['f1', 'f2', 'f3'])],
            badges: { f3: badge('Which copy?', 'amber') },
            ...readout('Three copies', 'The filenames leave you guessing which version to open.', 'ls', 'Three copies', '0',
              '$ ls -1', 'report.docx', 'report_FINAL.docx', 'report_v2.docx', '# Which one is the real one?') },
          { after: 3300, show: ['f1', 'f2', 'f3', 'sam'], edges: [link('sam', 'f3')], flows: [go(['sam', 'f3'], 'fail')],
            badges: { f3: badge('Edit lost', 'red') },
            ...readout('Edit overwritten', 'Sam saves over your copy and your edit disappears.', '—', bad('Edit lost'), '0', '# Sam saved over your edit') },
          { after: 5600, show: ['project', 'savedBase', 'savedYou', 'savedSam'], edges: [link('savedBase', 'savedYou'), link('savedYou', 'savedSam')], flows: [],
            states: { savedYou: 'ok', savedSam: 'ok' },
            badges: { savedYou: badge('Your change', 'green'), savedSam: badge('Sam’s change', 'green') },
            ...readout('Both edits saved', 'One project now keeps both changes as separate save points.', '—', good('Saved'), '3', '# Both edits have a save point') },
        ],
      },
      {
        short: 'Snapshots', tag: 'technique', title: 'Commits are photos',
        body: [
          'Think of a save point in a game. A commit is a saved snapshot of your project.',
          'Unchanged files can be reused. Later saves point back to earlier ones.',
        ],
        callout: { type: 'key', text: 'The short code beside each message is the commit’s ID.' },
        changes: [{ op: '+', text: 'Three ordered save points' }, { op: '=', text: 'Unchanged file reused' }],
        show: ['c1'], edges: [], flows: [],
        ...readout('First save point', 'Ada saves the first version of the report.', '—', 'Saved', '1', '# Each save point has a message'),
        reveal: [
          { after: 1600, show: ['c1', 'c2'], edges: [link('c1', 'c2')], flows: [go(['c1', 'c2'])],
            ...readout('Second save point', 'Ada adds a summary and saves another version.', '—', 'Saved', '2', '# The first version is still available') },
          { after: 3450, show: ['c1', 'c2', 'c3'], edges: [link('c1', 'c2'), link('c2', 'c3')], flows: [go(['c2', 'c3'], 'response')],
            badges: { c3: badge('Latest', 'green') },
            ...readout('Latest save point', 'The log starts with the newest photo. Arrows point to each photo’s parent.', 'git log', good('Saved'), '3',
              '$ git log --oneline', '986c117 Fix typo in intro', 'f319045 Add summary section', 'ac7ea9d Start the report',
              '# The newest save point is at the top') },
        ],
      },
      {
        short: 'Three areas', tag: 'technique', title: 'Working tree, staging area, repository',
        body: [
          'Think of a desk, a box, and a photo album. Edit files on your desk.',
          'Git add puts files in the box, called the staging area. Git commit saves a photo in the album, called the repository.',
        ],
        callout: { type: 'tip', text: 'Run git status to see where your file is.' },
        changes: [{ op: '+', text: 'Only staged files saved' }, { op: '=', text: 'app.js stays edited' }],
        show: ['wt', 'idx', 'repo', 'file'], edges: [], flows: [],
        badges: { file: badge('New file', 'amber') },
        ...readout('File in folder', 'The new notes file is in your folder and ready to add.', 'git status', warn('Folder'), '3',
          '$ git status', 'Untracked files:', '	notes.txt', '# Git has not added notes.txt yet'),
        reveal: [
          { after: 1850, show: ['wt', 'idx', 'repo', 'staged'], edges: [link('wt', 'idx')], flows: [go(['wt', 'idx'])],
            ...readout('File in box', 'Git add puts the current file contents in the box.', 'git add', 'Ready to save', '3',
              '$ git add notes.txt', '# notes.txt is ready to save') },
          { after: 3900, show: ['wt', 'idx', 'repo', 'saved'], edges: [link('idx', 'repo')], flows: [go(['idx', 'repo'], 'response')],
            states: { saved: 'ok' }, badges: { saved: badge('Saved', 'green') },
            ...readout('Save a photo', 'Git commit records the box in your repository, the album of save points.', 'git commit', good('Saved'), '4',
              '$ git commit -m "Add notes"', '[main f832d81] Add notes', ' 1 file changed, 1 insertion(+)', ' create mode 100644 notes.txt',
              '# notes.txt is now saved in history') },
          { after: 6300, show: ['wt', 'idx', 'repo', 'saved', 'edit'], edges: [link('idx', 'repo')], flows: [],
            states: { saved: 'ok' }, badges: { saved: badge('notes.txt saved', 'green') },
            ...readout('Save one file', 'You added notes.txt, so the app.js edit stays on your desk.', '—', 'Folder + saved', '4',
              '# notes.txt is saved', '# app.js remains edited') },
        ],
      },
      {
        short: 'Install', tag: 'solution', title: 'Installing and configuring Git',
        body: [
          'Think of writing your name on a photo. Each save point records who made it.',
          'Install Git on Mac with brew install git. On Ubuntu, run sudo apt install git. On Windows, download Git for Windows.',
        ],
        callout: { type: 'tip', text: 'Use your GitHub noreply email if you want to keep your personal address private.' },
        changes: [{ op: '+', text: 'Identity ready' }, { op: '+', text: 'First save recorded' }],
        show: ['you', 'git'], edges: [link('you', 'git')], flows: [go(['you', 'git'], 'fail')],
        badges: { git: badge('Who are you?', 'red') },
        ...readout('Identity is missing', 'The save stops because Git needs your name and email.', 'git commit', bad('Folder'), '0',
          '! Author identity unknown', '', '*** Please tell me who you are.', '# Git needs your name and email'),
        reveal: [
          { after: 2300, show: ['you', 'git', 'config'], edges: [link('you', 'git'), link('git', 'config')], flows: [go(['git', 'config'])],
            badges: { config: badge('Name saved', 'green') },
            ...readout('Save your name', 'Git can now record your identity on new save points.', 'git config', 'Ready to save', '0',
              '$ git --version', 'git version 2.55.0', '$ git config --global user.name "Ada Lovelace"',
              '$ git config --global user.email "ada@example.com"', '# Git records this identity on new commits') },
          { after: 5200, show: ['git', 'repo'], edges: [link('git', 'repo')], flows: [go(['git', 'repo'], 'response')],
            badges: { repo: badge('Save worked', 'green') },
            ...readout('First save works', 'The same project can now record its first save point.', 'git commit', good('Saved'), '1',
              '\$ git commit -m "Start the report"', '[main (root-commit) ac7ea9d] Start the report', '# Git saved the prepared files') },
        ],
      },
      {
        short: 'Init · clone', tag: 'technique', title: 'init and clone',
        body: [
          'Think of a photo album. Git init starts an empty album in a project folder.',
          'Git clone downloads an existing project and its history. The hidden .git folder keeps the project’s Git history.',
        ],
        callout: { type: 'key', text: 'The new project and the copied project each have their own .git folder.' },
        changes: [{ op: '+', text: 'notes-app starts empty' }, { op: '+', text: 'site gets its own history' }],
        show: ['local', 'remote'], edges: [], flows: [],
        ...readout('Two starting points', 'You can start a fresh project or take a copy from GitHub.', '—', 'Folder', '0',
          '# Start fresh or copy an existing project'),
        reveal: [
          { after: 1600, show: ['local', 'gitdir', 'remote'], edges: [link('local', 'gitdir')], flows: [go(['local', 'gitdir'])],
            badges: { gitdir: badge('Empty history', 'amber') },
            ...readout('Start fresh', 'Git init creates a hidden .git folder inside notes-app.', 'git init', 'notes-app', '0',
              '$ git init notes-app', 'Initialized empty Git repository in /home/ada/notes-app/.git/', '# notes-app has no save points yet') },
          { after: 4100, show: ['local', 'gitdir', 'remote', 'clone', 'clonedGit'],
            edges: [link('local', 'gitdir'), link('remote', 'clone'), link('clone', 'clonedGit')],
            flows: [go(['remote', 'clone', 'clonedGit'], 'response')],
            badges: { gitdir: badge('Empty history', 'amber'), clonedGit: badge('History copied', 'green') },
            ...readout('Copy the album', 'A normal clone puts the project and its history in a separate site folder.', 'git clone', good('site'), '24',
              '# Example remote', '$ git clone https://github.com/acme/site.git', "Cloning into 'site'...",
              '# You now have the project and its history') },
        ],
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          'Edit on your desk. Put ready files in the box. Save a photo in the album.',
          'Use git log to find the save point. Sharing your work on GitHub comes later.',
        ],
        callout: { type: 'key', text: 'When you are ready to save a change, check, add, commit, and read the log.' },
        changes: [{ op: '+', text: 'Add files before saving' }, { op: '+', text: 'Find saves with log' }],
        show: ['wt', 'idx', 'repo'], edges: [], flows: [],
        badges: { wt: badge('Edit waiting', 'amber') },
        ...readout('Check your edit', 'Find the file you want to save.', 'git status', 'Folder', '4',
          '$ git status', 'Changes not staged for commit:', '	modified:   app.js', '# app.js has an edit'),
        reveal: [
          { after: 1800, show: ['wt', 'idx', 'repo'], edges: [link('wt', 'idx'), link('idx', 'repo')],
            flows: [go(['wt', 'idx', 'repo'], 'response')], badges: { repo: badge('Saved', 'green') },
            ...readout('Record the edit', 'Add the change to the box, then record it.', 'add · commit', good('Saved'), '5',
              '$ git add app.js', '$ git commit -m "Update app"', '[main 551ee36] Update app', '# Your edit has a save point') },
          { after: 3900, show: ['wt', 'idx', 'repo', 'next'], edges: [link('wt', 'idx'), link('idx', 'repo')], flows: [],
            states: { next: 'dim' }, badges: {},
            ...readout('Find your save', 'Check the log to see your newest save point.', 'git log', good('Saved'), '5',
              '$ git log --oneline -1', '551ee36 Update app', '# Your newest save is at the top') },
        ],
      },
    ],
  },
};

const [overview, snapshots, areas, install, clone, recap] = lessons['version-control'].steps;
const item = (id, look, from, to, label, at = 120) => ({ id, look, from, to, label, at, dur: 1200 });
const bubble = (node, text, tone) => ({ node, text, tone });
const stamp = (node, effect, at = 0) => ({ node, effect, at });

overview.show = ['draftYou', 'draftDesk', 'f1'];
overview.reveal[0].show.push('draftDesk');
overview.reveal[0].say = [bubble('f3', 'Which one is latest?', 'amber')];
overview.reveal[0].badges = {};
overview.reveal[0].stamp = [stamp('f2', 'pop'), stamp('f3', 'pop', 450)];
overview.reveal[1].items = [item('overwrite', 'sheet', 'sam', 'f3', 'Sam’s copy')];
overview.reveal[1].stamp = [stamp('f3', 'shake', 650), stamp('f3', 'crumple', 1300)];
overview.reveal[1].say = [bubble('f3', 'Your edit is gone', 'red')];
overview.reveal[1].badges = {};
overview.reveal[2].say = [bubble('savedSam', 'Both edits are kept', 'green')];
delete overview.reveal[2].badges.savedSam;
overview.reveal[2].stamp = [stamp('savedBase', 'pop'), stamp('savedYou', 'pop', 200), stamp('savedSam', 'pop', 400)];

snapshots.show.unshift('camera');
snapshots.stamp = [stamp('camera', 'flash')];
snapshots.items = [item('first-photo', 'photo', 'camera', 'c1', 'First save point')];
snapshots.reveal[0].show.unshift('camera');
snapshots.reveal[0].stamp = [stamp('camera', 'flash')];
snapshots.reveal[0].items = [item('second-photo', 'photo', 'camera', 'c2', 'Second save point')];
snapshots.reveal[1].show.push('camera', 'unchanged');
snapshots.reveal[1].ghost = ['unchanged'];
snapshots.reveal[1].say = [bubble('unchanged', 'README.md is unchanged', 'green')];
snapshots.reveal[1].edges = [link('c3', 'c2'), link('c2', 'c1')];
snapshots.reveal[1].stamp = [stamp('camera', 'flash')];
snapshots.reveal[1].items = [item('third-photo', 'photo', 'camera', 'c3', 'Latest save point')];

areas.show.push('edit');
areas.ghost = ['file'];
areas.reveal[0].show.push('edit');
areas.reveal[1].show.push('edit');
areas.reveal[1].say = [bubble('edit', 'Outside this save', 'amber')];
areas.reveal[0].items = [item('stage-note', 'sheet', 'wt', 'idx', 'notes.txt')];
areas.reveal[1].items = [item('file-save', 'photo', 'idx', 'repo', 'Add notes')];
areas.reveal[1].stamp = [stamp('idx', 'seal')];
areas.reveal[2].edges = [link('wt', 'idx'), link('idx', 'repo')];
areas.reveal[2].show = ['wt', 'idx', 'repo', 'edit'];
areas.reveal[2].badges = { repo: badge('notes.txt saved', 'green') };
areas.reveal[2].say = [bubble('edit', 'app.js stays here', 'amber')];

install.say = [bubble('git', 'Who are you?', 'red')];
install.stamp = [stamp('git', 'shake')];
install.badges = {};
install.reveal[0].stamp = [stamp('config', 'pop')];
install.reveal[1].show = ['git', 'firstSave'];
install.reveal[1].edges = [link('git', 'firstSave')];
install.reveal[1].flows = [go(['git', 'firstSave'], 'response')];
install.reveal[1].badges = { firstSave: badge('Save worked', 'green') };
install.reveal[1].items = [item('identity-save', 'photo', 'git', 'firstSave', 'Ada’s first save')];

clone.reveal[0].stamp = [stamp('gitdir', 'pop')];
clone.reveal[1].items = [item('clone-1', 'photo', 'remote', 'clone', 'Save points'), item('clone-2', 'photo', 'remote', 'clonedGit', 'History', 430)];
clone.reveal[1].edges.push({ ...link('clonedGit', 'remote'), style: 'off', heads: 'none' });
clone.reveal[1].say = [bubble('remote', 'Origin is the source', 'green')];

recap.reveal[0].items = [item('recap-sheet', 'sheet', 'wt', 'idx', 'app.js'), item('recap-save', 'photo', 'idx', 'repo', 'Update app', 1100)];
recap.reveal[1].ghost = ['next'];
recap.reveal[1].say = [bubble('next', 'Next: share with git push')];
recap.reveal[1].items = recap.reveal[0].items;


lessons['version-control'].steps.forEach((step, index) => { step.try = tasks[index]; });

export default lessons;

// Git & GitHub · topic 1 — Version Control Basics (hand-built, replaces the generated outline).
// Lives in lessons/, which create-course.mjs never overwrites.
//
// Every step follows one recipe: a problem you can feel (with numbers or an error), the one idea
// that fixes it, the exact commands with real output in the terminal, and a Status panel whose
// values change as the idea lands. Elements appear in causal order through `reveal` frames.
import { rt, go, bad, warn, good, term, LEGEND } from './_kit.js';

// Place a node by where it should appear on screen (px from the centre), not by world x/y.
const at = (sx, sy) => ({ x: +((sx / 29.44 + sy / 17) / 2).toFixed(2), y: +((sy / 17 - sx / 29.44) / 2).toFixed(2) });

const LEG = [...LEGEND, { kind: 'handshake', label: 'copied to another area' }];

export default {
  'version-control': {
    subtitle: 'Why we track changes, how Git remembers them as snapshots, and the three places every change passes through.',
    minutes: 10, level: 'Beginner',
    // the Status panel under the diagram
    metrics: [
      { id: 'cmd', label: 'Command', icon: 'terminal' },
      { id: 'where', label: 'Change lives in', icon: 'folder' },
      { id: 'commits', label: 'Commits', icon: 'layers' },
      { id: 'history', label: 'History', icon: 'list' },
    ],
    legend: LEG,
    nodes: {
      // 0 — the problem: three copies and a teammate
      you: { kind: 'client', ...at(-50, -110), label: '' },
      you3: { kind: 'client', ...at(-250, 0), label: 'you' },
      f1: { kind: 'file', ...at(-260, 70), label: 'v1.docx' },
      f2: { kind: 'file', ...at(-60, 70), label: 'v2.docx' },
      f3: { kind: 'file', ...at(140, 70), label: 'FINAL.docx' },
      sam: { kind: 'user', ...at(400, 70), label: 'Sam' },
      // 1 — snapshots
      c1: { kind: 'file', ...at(-290, 0), label: 'a1b2c3d', sub: 'snapshot 1', tone: 'dns' },
      c2: { kind: 'file', ...at(0, 0), label: '7e9f012', sub: 'snapshot 2', tone: 'dns' },
      c3: { kind: 'file', ...at(290, 0), label: '3f2a9c1', sub: 'snapshot 3', tone: 'dns' },
      // 2 — three areas (also reused in the recap)
      wt: { kind: 'dir', ...at(-290, 0), label: 'Working', sub: 'tree' },
      idx: { kind: 'storage', ...at(0, 0), label: 'Staging', sub: 'area' },
      repo: { kind: 'db', ...at(290, 0), label: 'Repo', sub: '.git' },
      // 3 — install & configure
      git: { kind: 'shell', ...at(0, 0), label: 'git', sub: 'v2.43' },
      cfg: { kind: 'file', ...at(250, 0), label: '.gitconfig' },
      // 4 — init and clone
      local: { kind: 'dir', ...at(-290, 0), label: 'my-project', sub: 'folder' },
      gitdir: { kind: 'db', ...at(0, 0), label: '.git', sub: 'history' },
      remote: { kind: 'server', ...at(290, 0), label: 'GitHub', sub: 'origin' },
    },
    learn: [
      { text: 'Why “final_v2_REAL.docx” fails', at: 0 },
      { text: 'Commits are snapshots, not diffs', at: 1 },
      { text: 'Working tree → staging area → repository', at: 2 },
      { text: 'Install Git and set your identity', at: 3 },
      { text: 'git init and git clone', at: 4 },
    ],
    steps: [
      // ───────────────────────────────────────────────────────────── 0 · Overview
      {
        short: 'Overview', tag: 'problem', title: 'Why version control',
        body: [
          'You save <code>report.docx</code>, then <code>report_v2.docx</code>, then <code>report_FINAL.docx</code>. A week later nobody knows which one is the real one.',
          'Then Sam edits the same file and saves over yours. Two edits became one, and the other is gone for good.',
        ],
        callout: { type: 'key', text: 'Version control records every change — who, when, why — so you can go back to any point and merge work instead of overwriting it.' },
        changes: [{ op: '-', text: 'No single source of truth' }, { op: '-', text: 'Sam’s edit overwrote yours' }],
        show: ['you', 'f1'], edges: [['you', 'f1']],
        flows: [go(['you', 'f1'], 'request', { count: 2, period: 1800 })],
        reveal: [
          { after: 1100, show: ['you', 'f1', 'f2'], edges: [['you', 'f1'], ['you', 'f2']],
            flows: [go(['you', 'f2'], 'request', { count: 2, period: 1800 })] },
          { after: 2200, show: ['you', 'f1', 'f2', 'f3'], edges: [['you', 'f1'], ['you', 'f2'], ['you', 'f3']],
            states: { f1: 'dim', f2: 'dim' },
            flows: [go(['you', 'f3'], 'request', { count: 2, period: 1800 })],
            badges: { f3: { text: 'which is latest?', tone: 'amber', icon: 'alert' } } },
          { after: 3500, show: ['you', 'f1', 'f2', 'f3', 'sam'], edges: [['you', 'f3'], ['sam', 'f3', 'hot']],
            states: { f1: 'dim', f2: 'dim', f3: 'hot' },
            flows: [go(['sam', 'f3'], 'fail', { count: 2, period: 1800, label: 'saves over yours' })],
            badges: { f3: { text: 'your edit is gone', tone: 'red', icon: 'alert' } } },
        ],
        panels: [term(['$ ls', 'report.docx   report_v2.docx   report_FINAL.docx', '# …and Sam has report_FINAL (copy).docx', '# Which one is correct? Nobody knows.'])],
        metrics: { cmd: 'ls', where: bad('3 copies'), commits: '0', history: bad('none') },
      },

      // ───────────────────────────────────────────────────────────── 1 · Snapshots
      {
        short: 'Snapshots', tag: 'technique', title: 'Snapshots, not diffs',
        body: [
          'Each time you <b>commit</b>, Git stores a snapshot of your whole project at that moment, plus a pointer to the commit before it.',
          'Files that did not change are not copied again — the new snapshot just points at the same stored content. That is why Git is fast, and why going back is a lookup, not a calculation.',
        ],
        callout: { type: 'key', text: 'A commit is a name (<code>3f2a9c1</code>), a snapshot, an author, a message and a parent. Follow the parents and you can rebuild any moment in history.' },
        changes: [{ op: '+', text: '3 commits chained by parent' }, { op: '~', text: 'Unchanged files reused, not copied' }],
        show: ['c1'], edges: [], flows: [],
        tags: { c1: [{ text: 'first commit', icon: 'git', tone: 'plain' }] },
        reveal: [
          { after: 1000, show: ['c1', 'c2'], edges: [{ from: 'c2', to: 'c1', label: 'parent' }],
            flows: [go(['c2', 'c1'], 'response', { count: 2, period: 1800 })],
            badges: { c2: { text: '1 file changed', tone: 'amber', icon: 'file' } } },
          { after: 2200, show: ['c1', 'c2', 'c3'], edges: [{ from: 'c2', to: 'c1', label: 'parent' }, { from: 'c3', to: 'c2', label: 'parent' }],
            flows: [go(['c3', 'c2', 'c1'], 'response', { count: 2, period: 2600 })],
            states: { c3: 'ok' },
            badges: { c2: { text: '1 file changed', tone: 'amber', icon: 'file' }, c3: { text: '2 files reused', tone: 'green', icon: 'check' } },
            tags: { c3: [{ text: 'HEAD → main', icon: 'git', tone: 'green' }] } },
        ],
        panels: [term(['$ git log --oneline', '3f2a9c1 (HEAD -> main) Fix typo in intro', '7e9f012 Add summary section', 'a1b2c3d Start the report', '$ git cat-file -p HEAD', 'tree 9c1f…  parent 7e9f012…  author Ada Lovelace'])],
        metrics: { cmd: 'git log --oneline', where: 'repository', commits: good('3'), history: good('every snapshot') },
      },

      // ───────────────────────────────────────────────────────────── 2 · Three areas
      {
        short: 'Three areas', tag: 'technique', title: 'Working tree, staging area, repository',
        body: [
          'A change passes through three places. You edit in the <b>working tree</b>, pick what goes into the next snapshot with <code>git add</code> (the <b>staging area</b>), then <code>git commit</code> saves it in the <b>repository</b>.',
          'Staging lets you commit only part of your work: five files edited, two of them ready.',
        ],
        callout: { type: 'tip', text: 'Lost? Run <code>git status</code>. It tells you which of the three areas each changed file is in.' },
        changes: [{ op: '~', text: 'notes.txt: modified → staged → committed' }],
        show: ['wt'], edges: [], flows: [],
        badges: { wt: { text: 'notes.txt · modified', tone: 'amber', icon: 'file' } },
        reveal: [
          { after: 1100, show: ['wt', 'idx'], edges: [{ from: 'wt', to: 'idx', label: 'git add' }],
            flows: [go(['wt', 'idx'], 'handshake', { count: 2, period: 2000 })],
            badges: { wt: { text: 'notes.txt · modified', tone: 'amber', icon: 'file' }, idx: { text: 'notes.txt · staged', tone: 'green', icon: 'check' } } },
          { after: 2400, show: ['wt', 'idx', 'repo'], edges: [{ from: 'wt', to: 'idx', label: 'git add' }, { from: 'idx', to: 'repo', label: 'git commit' }],
            flows: [go(['wt', 'idx', 'repo'], 'handshake', { count: 2, period: 2800 })],
            states: { repo: 'ok' },
            badges: { repo: { text: 'commit 3f2a9c1', tone: 'green', icon: 'check' } } },
        ],
        panels: [term(['$ echo "hello" > notes.txt', '$ git status --short', '?? notes.txt', '$ git add notes.txt', '$ git commit -m "Add notes"', '[main 3f2a9c1] Add notes', ' 1 file changed, 1 insertion(+)'])],
        metrics: { cmd: 'git add · git commit', where: 'all three areas', commits: good('1'), history: good('growing') },
      },

      // ───────────────────────────────────────────────────────────── 3 · Install
      {
        short: 'Install', tag: 'solution', title: 'Installing and configuring Git',
        body: [
          'Install Git (<code>brew install git</code>, <code>apt install git</code> or the Windows installer) and check it with <code>git --version</code>.',
          'Every commit records who made it. Tell Git once with <code>git config --global</code>, and set the default branch name while you are there.',
        ],
        callout: { type: 'warn', text: 'Skip the identity and your first commit fails — or, worse, is stamped with a made-up name and email that stays in history forever.' },
        changes: [{ op: '+', text: 'user.name and user.email set' }, { op: '+', text: 'init.defaultBranch = main' }],
        show: ['you3', 'git'], edges: [['you3', 'git']],
        flows: [go(['you3', 'git'], 'fail', { count: 2, period: 1800, label: 'git commit' })],
        states: { git: 'down' },
        badges: { git: { text: 'author identity unknown', tone: 'red', icon: 'alert' } },
        reveal: [
          { after: 1700, show: ['you3', 'git', 'cfg'], edges: [['you3', 'git'], { from: 'git', to: 'cfg', label: 'git config' }],
            flows: [go(['you3', 'git'], 'request', { count: 2, period: 1800 }), go(['git', 'cfg'], 'handshake', { count: 2, period: 2000, delay: 600 })],
            states: { git: 'ok', cfg: 'ok' },
            badges: { cfg: { text: 'identity saved', tone: 'green', icon: 'check' } } },
        ],
        panels: [term(['$ git commit -m "first"', '! Author identity unknown — *** Please tell me who you are.', '$ git config --global user.name "Ada Lovelace"', '$ git config --global user.email "ada@example.com"', '$ git config --global init.defaultBranch main', '$ git config --global --list', 'user.name=Ada Lovelace  user.email=ada@example.com'])],
        metrics: { cmd: 'git config --global', where: '~/.gitconfig', commits: '0', history: warn('not started') },
      },

      // ───────────────────────────────────────────────────────────── 4 · init · clone
      {
        short: 'Init · clone', tag: 'technique', title: 'init and clone',
        body: [
          '<code>git init</code> turns the folder you are in into a repository by creating a hidden <code>.git</code> directory — that is where all history lives.',
          '<code>git clone &lt;url&gt;</code> does the opposite: it copies an existing repository, <b>with its full history</b>, and remembers where it came from as <code>origin</code>.',
        ],
        callout: { type: 'key', text: 'Delete <code>.git</code> and the folder is just files again. Everything Git knows is inside it — nothing is hidden elsewhere.' },
        changes: [{ op: '+', text: '.git created by init' }, { op: '+', text: 'origin remote set by clone' }],
        show: ['local', 'gitdir'], edges: [{ from: 'local', to: 'gitdir', label: 'git init' }],
        flows: [go(['local', 'gitdir'], 'handshake', { count: 2, period: 2000 })],
        badges: { gitdir: { text: 'empty repository', tone: 'amber', icon: 'folder' } },
        reveal: [
          { after: 2100, show: ['local', 'gitdir', 'remote'],
            edges: [{ from: 'local', to: 'gitdir' }, { from: 'remote', to: 'gitdir', label: 'git clone' }],
            flows: [go(['remote', 'gitdir', 'local'], 'response', { count: 3, period: 2800 })],
            states: { gitdir: 'ok' },
            badges: { gitdir: { text: '128 objects', tone: 'green', icon: 'check' } } },
        ],
        panels: [term(['$ mkdir app && cd app && git init', 'Initialized empty Git repository in app/.git/', '$ git clone https://github.com/acme/site.git', 'Receiving objects: 100% (128/128), 41.2 KiB', '$ cd site && git remote -v', 'origin  https://github.com/acme/site.git (fetch)'])],
        metrics: { cmd: 'git init · git clone', where: '.git', commits: good('128 objects'), history: good('full copy') },
      },

      // ───────────────────────────────────────────────────────────── 5 · Recap
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          'Edit in the <b>working tree</b>, stage with <code>git add</code>, save a snapshot with <code>git commit</code>. Each commit points to its parent, so history is a chain you can walk back along.',
          'Next you will make real commits and read <code>git status</code> like a map.',
        ],
        callout: { type: 'key', text: 'Edit → stage → commit. Every change you ever make to a Git project follows that loop.' },
        show: ['wt', 'idx', 'repo'],
        edges: [{ from: 'wt', to: 'idx', label: 'git add' }, { from: 'idx', to: 'repo', label: 'git commit' }],
        flows: [go(['wt', 'idx', 'repo'], 'handshake', { count: 2, period: 3200 })],
        states: { wt: 'ok', idx: 'ok', repo: 'ok' },
        badges: { repo: { text: 'safe snapshots', tone: 'green', icon: 'check' } },
        panels: [term(['# the whole loop', '$ git add . && git commit -m "Describe the change"', '$ git log --oneline', '$ git push   # share it (coming up)'])],
        metrics: { cmd: 'add · commit', where: 'repository', commits: good('safe'), history: good('complete') },
      },
    ],
  },
};

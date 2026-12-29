import { draw } from './worlds.js';
import { ramp, tell } from './art.js';

const ink = '#232c3b';
const mint = '#c5efcc';
const rose = '#ffd1c6';
const gold = '#ffe2a1';
const blank = '#fffaf0';
const triplets = ['---', '--x', '-w-', '-wx', 'r--', 'r-x', 'rw-', 'rwx'];

function stage(k, command) {
  const D = draw(k);
  const w = D.world('#deecf9', '#b0cde1', ['#a8becf', '#869cb0'], 120);
  const term = D.term(w, -304, -205, 608, 1, 'Campus bulletin');
  term.set(0, command);
  return { D, w, cap: D.cap() };
}

// The selected access class and the permission bits are independent.
// For mode changes, animate only the cells whose values actually change.
function bits(command, before, after, focus, captions, denied = false) {
  return k => {
    const { D, w, cap } = stage(k, command);
    const columns = ['Owner', 'Group', 'Others'].map((name, i) => {
      const g = D.g(w, (i - 1) * 208, 10);
      const plate = D.R(g.g, -95, -116, 190, 243, blank, 14);
      D.X(g.g, 0, -79, name, 'xl', ink);
      const cells = [4, 2, 1].map((weight, j) => {
        const x = (j - 1) * 54;
        const bg = D.R(g.g, x - 23, -52, 46, 56, 'white', 6);
        const bit = D.X(g.g, x, -15, '', 'big', ink);
        D.X(g.g, x, 37, String(weight), 'lg', ink);
        return { bit, bg };
      });
      const digit = D.X(g.g, 0, 100, '', 'huge', ink);
      k.info(g, name, 'Read adds 4, write adds 2 and execute adds 1. A dash adds zero.');
      return { plate, cells, digit };
    });
    return [14500, t => {
      const selected = focus === null ? Math.min(2, Math.floor(t / 3800)) : Math.min(focus, Math.floor(t / 2600));
      columns.forEach(({ plate, cells, digit }, i) => {
        const value = t < 6400 ? before[i] : after[i];
        D.paint(plate, i !== selected ? blank : t < 6400 ? gold : denied ? rose : mint);
        digit.set(value);
        cells.forEach(({ bit, bg }, j) => {
          const letter = triplets[value][j];
          const changed = triplets[before[i]][j] !== letter && t >= 6400;
          bit.set(letter);
          D.paint(bg, changed ? letter === '-' ? rose : '#8de2b3' : letter === '-' ? '#e2e7ec' : 'white');
        });
      });
      tell(cap, t, [[0, captions[0]], [3800, captions[1]], [7600, captions[2], denied ? 'bad' : 'ok']]);
    }, 13300];
  };
}

// A request moves along the path until it reaches a denied operation.
function path(command, nodes, stop, conclusion) {
  return k => {
    const { D, w, cap } = stage(k, command);
    const last = stop ?? 2;
    D.L(w, 'M-213 36H213', '#405773', 5);
    const checks = nodes.map(([label, right, explanation], i) => {
      const g = D.g(w, (i - 1) * 213, 0);
      D.X(g.g, 0, -87, label, 'xl', ink);
      if (i === 2) D.paper(g.g, 54, 65, 'white', 4).move(0, -29);
      else D.folder(g.g).move(0, -28);
      const circle = D.O(g.g, 0, 36, 16, 'white');
      const status = D.R(g.g, -92, 82, 184, 54, blank, 12);
      D.X(g.g, 0, 116, right, 'lg', ink);
      k.info(g, label, explanation);
      return { circle, status, g };
    });
    const cursor = D.ball(w, 10, 'blue');
    return [16000, t => {
      let x = -213;
      checks.forEach(({ circle, status, g }, i) => {
        const at = 3900 * i;
        if (i && i <= last) x += 213 * ramp(t, at - 1200, at);
        const tone = i > last || t < at ? blank : t < at + 1600 ? gold : i === stop ? rose : mint;
        D.paint(circle, tone);
        D.paint(status, tone);
        k.vis(g, i > last ? 0.45 : 1);
      });
      cursor.move(x, 36);
      tell(cap, t, [...nodes.slice(0, last + 1).map((n, i) => [i * 3900, n[2]]),
        [last * 3900 + 3100, conclusion, stop === null ? 'ok' : 'bad']]);
    }, 14500];
  };
}

// Build an evidence trail one observation at a time. Previous results stay visible.
function inspect(command, rows) {
  return k => {
    const { D, w, cap } = stage(k, command);
    const lines = rows.map(([name, value, explanation, kind], i) => {
      const g = D.g(w, 0, -67 + 94 * i);
      const bg = D.R(g.g, -301, -40, 602, 80, blank, 11);
      if (kind === 'folder') D.folder(g.g).move(-248, 0, 0.75);
      else if (kind === 'person') D.human(g.g, ['violet', 'teal', 'amber'][i]).move(-248, 31, 0.67);
      else if (kind === 'file') D.paper(g.g, 42, 54, 'white', 3).move(-248, 0);
      else {
        D.R(g.g, -278, -21, 60, 42, 'dark', 6);
        D.L(g.g, 'M-267 -9l10 9 -10 9M-249 9h16', '#b8f4c8', 4);
      }
      D.X(g.g, -191, 6, name, 'lg', ink, 'start');
      const answer = D.X(g.g, 274, 6, value, 'lg', ink, 'end');
      k.info(g, name, explanation);
      return { bg, answer, g };
    });
    return [15600, t => {
      lines.forEach(({ bg, answer, g }, i) => {
        const elapsed = t - i * 4650;
        const show = ramp(elapsed, 900, 1500);
        g.move(0, -67 + 94 * i + 6 * (1 - show));
        k.vis(answer, show);
        D.paint(bg, elapsed < 0 ? blank : elapsed < 1500 ? gold : rows[i][4] ? rose : mint);
      });
      tell(cap, t, rows.map((row, i) => [4650 * i, row[2]]));
    }, 14400];
  };
}

// Keep the text on the page unchanged when the write is rejected.
function newsroom(k) {
  const { D, w, cap } = stage(k, '$ echo "Doors open at nine" >> headline');
  const ava = D.human(w, 'violet');
  const ben = D.human(w, 'teal');
  ava.move(-253, 38, 1.14);
  D.X(w, -253, 83, 'Ava', 'xl', ink);
  D.X(w, -253, 113, 'Writer', 'lg', ink);
  const draft = D.g(w, 0, 0);
  D.paper(draft.g, 306, 262, 'white').move(0, 13);
  D.X(draft.g, 0, -68, 'headline', 'xl', ink);
  D.L(draft.g, 'M-125 -47H125', '#b8ae9e', 2);
  D.X(draft.g, 0, -12, 'Library opens Monday', 'lg', ink);
  const read = D.g(w, 0, 88);
  D.R(read.g, -105, -23, 210, 46, mint, 12);
  D.X(read.g, 0, 6, 'Read allowed', 'lg', ink);
  const correction = D.g(w);
  D.R(correction.g, -113, -22, 226, 44, gold, 9);
  D.X(correction.g, 0, 6, 'Doors open at nine', 'lg', ink);
  const denied = D.g(w, 0, 88);
  D.R(denied.g, -105, -23, 210, 46, rose, 12);
  D.X(denied.g, 0, 6, 'Write denied', 'lg', ink);
  const name = D.X(w, 248, 83, 'Ben', 'xl', ink);
  const role = D.X(w, 248, 113, 'Editor', 'lg', ink);
  k.info(draft, 'headline', 'Ava owns the file. Press members can read it.');
  k.info(ben, 'Ben', 'The editor needs to append a line using his own account.');
  return [17000, t => {
    const x = 290 - 48 * ramp(t, 600, 2700);
    ben.move(x, 38, 1.14);
    ben.walk(t > 600 && t < 2700 ? t / 80 : 0);
    for (const label of [name, role]) label.g.setAttribute('x', x);
    k.vis(read, ramp(t, 3200, 3700) - ramp(t, 6400, 7000));
    const attempt = ramp(t, 6600, 8700);
    correction.move(100 * (1 - attempt), 30 + 72 * (1 - attempt), 0.65 + 0.35 * attempt);
    k.vis(correction, ramp(t, 6600, 7150) - ramp(t, 10100, 11000));
    k.vis(denied, ramp(t, 9200, 9700));
    tell(cap, t, [[0, 'Ava writes the first line'], [3200, 'Ben can read the draft', 'ok'],
      [6600, 'Ben tries to add a time'], [9200, 'The write fails', 'bad'], [12100, 'Which permission is missing?']]);
  }, 14800];
}

export const SCENES = {
  desk: newsroom,
  roster: inspect('$ id -Gn USER', [
    ['Ava', 'ava press', 'Ava writes for press', 'person'],
    ['Ben', 'ben press', 'Ben edits for the same team', 'person'],
    ['Cy', 'cy', 'Keep the guest outside press', 'person'],
  ]),
  workspace: inspect('$ cd /srv/bulletin', [
    ['bulletin', 'ava press 750', 'Ava manages the folder', 'folder'],
    ['headline', 'ava press 640', 'The file has its own mode', 'file'],
    ['Line 1', 'Library opens Monday', 'Keep this line during the edit', 'file'],
  ]),
  listing: bits('$ ls -l headline     -rw-r-----  ava press', '640', '640', null,
    ['Ava gets read and write', 'Press gets read only', 'Others have no file access']),
  owner: bits('$ sudo -u ava test -w headline', '640', '640', 0,
    ['Ava matches the file owner', 'Use only the owner triplet', 'rw- includes write']),
  editor: bits('$ sudo -u ben test -w headline', '640', '640', 1,
    ['Ben is a different user', 'His press group matches', 'The group lacks write'], true),
  visitor: bits('headline     ava press     -rw-r-----', '640', '640', 2,
    ['Cy is outside the owner role', 'No group match for Cy', 'The final triplet is empty'], true),
  trace: path('$ namei -l /srv/bulletin/headline', [
    ['/srv', 'search · x', 'Ben can traverse /srv'], ['bulletin', 'search · x', 'Press can search bulletin'], ['headline', 'read · r', 'The file allows group read'],
  ], null, 'Ben reaches the first line'),
  entries: path('$ sudo -u ben touch /srv/bulletin/extra', [
    ['/srv', 'search · x', 'Search the parent directory'], ['bulletin', 'missing w', 'Creating a name needs write'], ['extra', 'no entry', 'No file was created'],
  ], 1, 'Creation stops at the directory'),
  failure: path('Ben   /   append to headline', [
    ['/srv', 'search · x', 'Pass through /srv'], ['bulletin', 'search · x', 'The folder allows traversal'], ['headline', 'missing w', 'The file rejects the append'],
  ], 2, 'Fix the file group permission'),
  symbol: bits('$ chmod g+w headline', '640', '660', 1,
    ['Keep the owner rights', 'Add write to the group', 'Only one bit changed']),
  octal: bits('$ chmod 660 headline', '660', '660', null,
    ['Owner gets 4 + 2 = 6', 'Group also gets 4 + 2 = 6', 'Others get zero']),
  retry: inspect('$ sudo -u ben cat headline', [
    ['Original', 'Library opens Monday', 'Ava’s line is still here', 'file'],
    ['Append', 'Doors open at nine', 'Ben added the second line', 'file'],
    ['Cy', 'No access', 'The outsider is still blocked', 'person'],
  ]),
  script: inspect('$ cat preview', [
    ['Line 1', '#!/bin/sh', 'Name the interpreter', 'file'],
    ['Line 2', 'cat headline', 'Read from the current folder', 'file'],
    ['Location', '/srv/bulletin', 'Run the tool from this folder', 'folder'],
  ]),
  launch: inspect('Ben   /   two ways to start preview', [
    ['Mode', '640', 'Press has read only', 'file'],
    ['sh preview', 'Runs', 'The interpreter reads the text'],
    ['./preview', 'Denied', 'Direct execution needs x', null, true],
  ]),
  execute: bits('$ chmod ug+x preview', '640', '750', 1,
    ['Ava maintains the script', 'Add x for owner and group', 'Ben can run but cannot edit']),
  export: inspect('$ stat -c "%n %U %G %a" headline proof', [
    ['headline', 'ava press 660', 'Read the source owner first', 'file'],
    ['proof', 'root root 600', 'The copy belongs to root', 'file'],
    ['Ben', 'Cannot read proof', 'Same text, different access', 'person', true],
  ]),
  transfer: inspect('$ chown ava:press proof', [
    ['Owner', 'root → ava', 'Give Ava ownership', 'person'],
    ['Group', 'root → press', 'Assign the team group'],
    ['Mode', '600', 'Group permissions remain empty', 'file'],
  ]),
  proof: bits('$ chmod g+r proof', '600', '640', 1,
    ['Owner retains write', 'Give press read only', 'Ben can inspect the export']),
  mask: inspect('$ umask 027', [
    ['Owner · 0', 'Remove nothing', 'Owner keeps requested rights'],
    ['Group · 2', 'Remove w', 'Group write is cleared'],
    ['Others · 7', 'Remove rwx', 'Clear all rights for others'],
  ]),
  maskFile: bits('touch draft     request 666     mask 027', '666', '640', null,
    ['Request read and write', 'The mask clears group write', 'The file starts at 640']),
  maskDir: bits('mkdir issues     request 777     mask 027', '777', '750', null,
    ['Request all directory rights', 'The group keeps search', 'The folder starts at 750']),
  sgid: inspect('$ chmod g+s issues', [
    ['issues', 'press · drwxr-s---', 'Find s in the group triplet', 'folder'],
    ['Creator', 'ava', 'Ava creates monday', 'person'],
    ['monday', 'ava press 640', 'The file inherits press', 'file'],
  ]),
  sticky: inspect('$ stat -c %A submissions', [
    ['submissions', 'drwxrwx--T', 'Sticky protects entries', 'folder'],
    ['idea', 'Owned by Ava', 'Ava creates the submission', 'file'],
    ['Ben', 'Removal denied', 'Ben owns neither file nor folder', 'person', true],
  ]),
  suid: inspect('Example   /   -rwsr-xr-x   root   passwd', [
    ['Owner', 'rws', 'Owner s marks setuid', 'file'],
    ['Group', 'r-x', 'Group execute stays ordinary'],
    ['Others', 'r-x', 'Observe the installed mode'],
  ]),
  reviewPath: path('$ setfacl -m u:cy:--x /srv/bulletin', [
    ['/srv', 'search · x', 'Cy starts at the parent'], ['bulletin', 'Cy · --x', 'Cy can reach a known name'], ['proof', 'no read', 'The file lacks a guest entry'],
  ], 2, 'Cy still needs file read'),
  reviewFile: path('$ setfacl -m u:cy:r-- proof', [
    ['/srv', 'search · x', 'Cy traverses the parent'], ['bulletin', 'Cy · --x', 'Directory search still applies'], ['proof', 'Cy · r--', 'The mask permits read'],
  ], null, 'Cy reads the proof'),
  ceiling: inspect('Case study   /   getfacl -c proof-copy', [
    ['Cy’s entry', 'r--', 'The entry requests read'],
    ['ACL mask', '---', 'The mask allows no rights'],
    ['Effective', '---', 'No rights survive both checks', 'file', true],
  ]),
  revoke: path('$ sudo -u cy cat /srv/bulletin/proof', [
    ['/srv', 'search · x', 'Retest the original path'], ['bulletin', 'no search', 'The guest entry is gone'], ['proof', 'no grant', 'The file exception is gone'],
  ], 1, 'Guest access has ended'),
  signoff: inspect('Final checks   /   press', [
    ['headline', 'Ben can edit', 'The original ticket is resolved', 'file'],
    ['preview', 'Ben can run', 'The preview reads both lines'],
    ['proof', 'Cy is blocked', 'Guest access has ended', 'file'],
  ]),
  transferCase: path('$ namei -l /srv/news/friday', [
    ['/srv', 'search · x', 'Ben reaches /srv'], ['news', '700 · no x', 'Only the owner can pass'], ['friday', '640 · read', 'The file would allow reading'],
  ], 1, 'Inspect the news directory'),
  finish: inspect('$ stat -c "%n %U %G %a" headline preview proof', [
    ['headline', '660 · team edits', 'Preserve both contributions', 'file'],
    ['preview', '750 · team runs', 'Protect the tool from edits'],
    ['proof', '640 · team reads', 'Ready for the next editor', 'file'],
  ]),
};

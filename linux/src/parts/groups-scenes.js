import { ramp, tell } from './art.js';
import { draw } from './worlds.js';

const ink = '#202632';

// Draw the object being inspected. The text beneath it remains visible during the comparison.
function object(D, parent, kind) {
  if (kind === 'folder') {
    D.folder(parent).move(0, -14, 1.45);
  } else if (kind === 'file') {
    D.paper(parent, 68, 84, 'white', 4).move(0, -14);
  } else if (kind === 'shell') {
    D.R(parent, -68, -55, 136, 80, 'dark', 8);
    D.L(parent, 'M-46 -34L-28 -17L-46 0M-16 0H12', '#a5e59b', 6);
  } else if (kind === 'record') {
    for (let i = 0; i < 3; i++) {
      const row = D.g(parent, 0, -42 + 29 * i);
      D.R(row.g, -68, -13, 136, 26, i === 1 ? 'amber' : 'white');
      D.O(row.g, -50, 0, 5, 'teal');
      D.L(row.g, 'M-34 0H48', ink, 3);
    }
  } else {
    const people = kind === 'pair' ? ['violet', 'teal'] : [kind === 'ravi' ? 'teal' : 'violet'];
    people.forEach((tone, i) => D.human(parent, tone).move(people.length === 1 ? 0 : i * 60 - 30, 30, 1));
  }
}

// One clock drives the command, the comparison and the caption, including replay and seeking.
function compare(command, source, result, action, conclusion, warning = false) {
  return (k) => {
    const D = draw(k), cap = D.cap();
    const world = D.world('#dcebf7', '#b0c9e3', ['#9db8cc', '#809cb6'], 108);
    const term = D.term(world, -306, -205, 612, 1, 'Linux  /  groups');
    const prediction = D.g(world, 180, 0);
    D.R(prediction.g, -126, -114, 252, 250, '#f3f7fb', 16);
    D.X(prediction.g, 0, -83, result[1], 'lg', ink);
    D.O(prediction.g, 0, -14, 40, 'blue');
    D.X(prediction.g, 0, -4, '?', 'huge');
    D.X(prediction.g, 0, 93, 'Predict the result', 'lg', ink);
    const panels = [source, result].map(([kind, name, value], i) => {
      const panel = D.g(world, i ? 180 : -180, 0);
      D.R(panel.g, -126, -114, 252, 250, i ? (warning ? '#ffebe4' : '#e3f5e5') : '#fff7e9', 16);
      D.X(panel.g, 0, -83, name, 'lg', ink);
      object(D, panel.g, kind);
      D.R(panel.g, -112, 60, 224, 54, i ? (warning ? '#803c31' : '#195c48') : '#2c4261', 10);
      D.X(panel.g, 0, 93, value, 'lg');
      k.info(panel, name, i ? conclusion : action);
      return panel;
    });
    D.L(world, 'M-52 0H48M34 -12L48 0L34 12', ink, 4);
    const token = D.ball(world, 10, warning ? 'orange' : 'teal');
    return [12500, (t) => {
      term.set(0, '$ ' + command.slice(0, Math.ceil(command.length * ramp(t, 400, 3200))));
      const progress = ramp(t, 3400, 5700);
      token.move(-43 + 84 * progress, 0);
      k.vis(token, t >= 3400 && t < 5700 ? 1 : 0);
      const reveal = ramp(t, 5500, 6200);
      k.vis(prediction, 1 - ramp(t, 5150, 5500));
      panels[1].move(180, 10 * (1 - reveal));
      k.vis(panels[1], reveal);
      tell(cap, t, [[0, action], [5800, conclusion, warning ? 'bad' : 'ok']]);
    }, 11000];
  };
}

// Follow the same file through three access checks in the lab.
// These examples assume ordinary accounts and traditional mode bits, without ACLs.
function accessCheck(person, fileGroup, canWrite, action, match, outcome) {
  return (k) => {
    const D = draw(k), cap = D.cap();
    const w = D.world('#dcebf7', '#b0c9e3', ['#9db8cc', '#809cb6'], 125);
    const terminal = D.term(w, -305, -207, 610, 1, person + '  /  plan');
    terminal.set(0, '$ ' + action);
    const user = D.human(w, person === 'mei' ? 'violet' : 'teal');
    D.paper(w, 60, 72, 'white', 4).move(242, -66);
    D.X(w, 242, -7, 'plan', 'lg', ink);
    const badge = D.g(w);
    D.R(badge.g, -84, -22, 168, 44, canWrite ? '#195c48' : '#803c31', 12);
    D.X(badge.g, 0, 6, canWrite ? 'Saved' : 'Denied', 'lg');
    const columns = [['Owner', 'asha', 'rw-'], ['Group', fileGroup, canWrite ? 'rw-' : 'r--'], ['Others', 'everyone else', '---']];
    const boxes = columns.map(([title, name, bits], i) => {
      const col = D.g(w, (i - 1) * 208, 92);
      const rect = D.R(col.g, -94, -65, 188, 130, 'white', 12);
      D.X(col.g, 0, -36, title, 'lg', ink);
      D.X(col.g, 0, -3, name, 'lg', ink);
      D.X(col.g, 0, 44, bits, 'huge', ink);
      k.info(col, title, i === match ? 'These permissions apply to ' + person + '.' : 'This class does not apply here.');
      return rect;
    });
    const name = D.X(w, -242, -7, person, 'lg', ink);
    const stop = 3500 + match * 2600;
    return [stop + 6600, (t) => {
      const x = -242 + 88 * ramp(t, 0, 1800);
      user.move(x, -30, 0.95);
      user.walk(t < 1800 ? t / 85 : 0);
      name.g.setAttribute('x', x);
      const chosen = Math.min(match, Math.floor((t - 1500) / 2600));
      boxes.forEach((box, i) => D.paint(box, i !== chosen ? 'white' : t < stop ? '#ffe6a8' : canWrite ? '#b5e4bb' : '#ffc8bc'));
      badge.move(30, -67);
      k.vis(badge, ramp(t, stop, stop + 500));
      tell(cap, t, [[0, person + ' tries to edit plan'], [1500, 'Asha owns this file'],
        [4100, match === 1 ? 'Ravi belongs to launch' : 'Ravi is outside the file group'],
        [stop, outcome, canWrite ? 'ok' : 'bad']]);
    }, stop + 5200];
  };
}

function groupRecord(k) {
  const D = draw(k), cap = D.cap();
  const w = D.world('#dcebf7', '#b0c9e3');
  const term = D.term(w, -304, -200, 608, 2, 'Group lookup');
  term.set(0, '$ getent group docs');
  term.set(1, 'docs:x:1400:asha');
  const fields = [
    ['docs', 'Name', 'The group is called docs'],
    ['x', 'Password', 'x points to protected information'],
    ['1400', 'GID', 'Linux uses the number 1400'],
    ['asha', 'Members', 'Asha is listed explicitly'],
  ];
  const tiles = fields.map(([value, label, explanation], i) => {
    const x = (i - 1.5) * 155;
    const tile = D.g(w, x, 36);
    const box = D.R(tile.g, -69, -83, 138, 166, 'white', 14);
    D.X(tile.g, 0, -14, value, 'big', ink);
    D.X(tile.g, 0, 42, label, 'lg', ink);
    k.info(tile, label, explanation);
    return { tile, box, x };
  });
  return [16600, (t) => {
    tiles.forEach(({ tile, box, x }, i) => {
      const start = 1600 + i * 3400;
      const p = ramp(t, start, start + 550);
      tile.move(x, 36 + 18 * (1 - p));
      k.vis(tile, p);
      D.paint(box, t < start + 3400 ? '#ffe6a8' : 'white');
    });
    tell(cap, t, [[0, 'Colons separate four fields'], ...fields.map((f, i) => [1600 + i * 3400, f[2]])]);
  }, 15300];
}

// Each row pairs one real lookup with the evidence it supplies.
function evidenceBoard(title, rows) {
  return (k) => {
    const D = draw(k), cap = D.cap();
    const w = D.world('#dcebf7', '#b0c9e3');
    D.X(w, 0, -179, title, 'big', ink);
    const entries = rows.map(([kind, label, result, reason], i) => {
      const row = D.g(w, 0, -95 + 106 * i);
      const bg = D.R(row.g, -302, -47, 604, 94, 'white', 12);
      const pic = D.g(row.g, -245, 9);
      object(D, pic.g, kind);
      pic.move(-245, 9, 0.62);
      D.X(row.g, -175, -10, label, 'lg', ink, 'start');
      const value = D.X(row.g, -175, 23, result, 'xl', '#15543e', 'start');
      k.info(row, label, reason);
      return { row, bg, value };
    });
    return [15700, t => {
      entries.forEach(({ row, bg, value }, i) => {
        const start = i * 4800;
        const reveal = ramp(t, start + 1000, start + 1550);
        row.move(0, -95 + 106 * i);
        D.paint(bg, t < start ? '#d8e3ec' : t < start + 4800 ? '#ffefc2' : '#e4f6e8');
        k.vis(value, reveal);
      });
      tell(cap, t, rows.map((row, i) => [4800 * i, row[3]]));
    }, 14900];
  };
}

function modeDigits(k) {
  const D = draw(k), cap = D.cap();
  const w = D.world('#e4f1ff', '#b1c9e3');
  D.folder(w).move(-200, -147, 1.2);
  D.X(w, 42, -140, 'chmod 2770 /srv/launch', 'xl', ink);
  const digits = [
    ['2', 'Setgid', 'inherit', 'New files take group launch'],
    ['7', 'Owner', 'rwx', 'Root gets all three rights'],
    ['7', 'Group', 'rwx', 'Launch can create entries'],
    ['0', 'Others', '---', 'Mei cannot enter this folder'],
  ];
  const cells = digits.map(([number, who, bits], i) => {
    const g = D.g(w, (i - 1.5) * 154, 26);
    const box = D.R(g.g, -69, -101, 138, 202, 'white', 12);
    D.X(g.g, 0, -49, number, 'huge', ink);
    D.X(g.g, 0, 7, who, 'lg', ink);
    const value = D.X(g.g, 0, 65, bits, 'xl', ink);
    return { box, value };
  });
  return [16500, t => {
    cells.forEach(({ box, value }, i) => {
      const start = i * 3900;
      D.paint(box, t < start ? 'white' : t < start + 3900 ? '#ffdb94' : '#dff3e4');
      k.vis(value, ramp(t, start + 700, start + 1300));
    });
    tell(cap, t, digits.map((row, i) => [3900 * i, row[3]]));
  }, 15700];
}

function sessionTimeline(k) {
  const D = draw(k), cap = D.cap();
  const w = D.world('#deebfa', '#b0c9e3');
  const account = D.term(w, -300, -202, 600, 2, 'Saved account');
  const terminal = D.term(w, -300, -50, 600, 2, 'Ravi’s original terminal');
  account.set(0, '$ id -Gn ravi');
  terminal.set(0, '$ id -Gn');
  const badge = D.g(w, 0, 116);
  D.R(badge.g, -220, -32, 440, 64, '#ffedc2', 14);
  D.X(badge.g, 0, 6, 'The old shell still lacks release', 'lg', ink);
  return [15500, t => {
    account.set(1, t < 3300 ? 'ravi' : 'ravi release', t < 3300 ? '#fff' : '#a5e59b');
    terminal.set(1, 'ravi', t < 3300 ? '#fff' : '#ffe08a');
    k.vis(badge, ramp(t, 6900, 7600));
    tell(cap, t, [[0, 'Ravi signs in before the change'], [3300, 'Admin adds Ravi to release'],
      [6900, 'Compare the two group lists'], [11000, 'A fresh login loads release']]);
  }, 14500];
}

export const SCENES = {
  baselineTeams: evidenceBoard('Starting memberships', [
    ['asha', '$ id -Gn asha', 'asha docs', 'Asha needs to keep docs'],
    ['ravi', '$ id -Gn ravi', 'ravi', 'Ravi starts with one group'],
    ['shell', '$ id -Gn mei', 'mei', 'Mei stays outside the team'],
  ]),
  verifyGroup: evidenceBoard('Read the new entry', [
    ['shell', '$ sudo groupadd release', 'No output', 'Wait for the prompt to return'],
    ['record', '$ getent group release', 'release:x:1500:', 'No names after the last colon'],
    ['shell', '$ echo $?', '0', 'Zero confirms the lookup worked'],
  ]),
  confirmAsha: evidenceBoard('Asha’s access checklist', [
    ['asha', '$ id -Gn asha', 'asha docs release', 'Three memberships after the change'],
    ['record', '$ getent group docs', 'docs:x:1400:asha', 'The original role remains'],
    ['record', '$ getent group release', 'release:x:1500:asha', 'The project now lists Asha'],
  ]),
  stale: sessionTimeline,
  readAgain: evidenceBoard('The same file after a rename', [
    ['file', 'Before the rename', '1500 release', 'Remember the number 1500'],
    ['file', '$ stat -c "%g %G" /srv/plan', '1500 launch', 'Only the displayed name changed'],
    ['shell', '$ cat /srv/plan', 'version-one', 'Ravi can still read the plan'],
  ]),
  decodeMode: modeDigits,
  offboard: evidenceBoard('Ravi finishes first', [
    ['pair', 'Before removal', 'asha, ravi', 'Two teammates share launch'],
    ['ravi', '$ sudo gpasswd -d ravi launch', 'Ravi leaves launch', 'Remove just one membership'],
    ['asha', '$ getent group launch', 'launch:x:1500:asha', 'Asha can finish the project'],
  ]),
  handoff: evidenceBoard('Handover checklist', [
    ['folder', '/srv/launch', 'root archive 750', 'Archive can enter the folder'],
    ['file', '/srv/launch/plan', 'root archive 640', 'Archive can read the plan'],
    ['asha', '$ id -Gn asha', 'asha docs', 'Asha kept her original role'],
  ]),

  ticket: accessCheck('ravi', 'asha', false, 'echo tested >> /srv/plan', 2, 'Others have no access'),
  diagnose: accessCheck('ravi', 'launch', false, 'echo tested >> plan', 1, 'Group r-- allows only reading'),
  resolve: accessCheck('ravi', 'launch', true, 'echo tested >> /srv/launch/plan', 1, 'Group rw- allows the edit'),
  setup: compare('sudo gpasswd -a asha docs', ['asha', 'New account', 'asha'], ['record', 'Existing role', 'docs'],
    'Give Asha her first team', 'Remember this role for later'),
  baseline: compare('sudo -iu ravi', ['shell', 'Administrator', 'sudo'], ['ravi', 'New shell', 'ravi'],
    'Open a separate terminal', 'Run the test as Ravi'),
  tools: compare('groups asha', ['asha', 'Account', 'asha'], ['record', 'Memberships', 'asha docs'],
    'Start with a username', 'Read the groups for Asha'),
  empty: compare('stat -c "%U %G %A" /srv/plan', ['record', 'New team', 'release'], ['file', 'File group', 'asha'],
    'Check the plan again', 'The file still belongs to asha', true),
  assign: compare('sudo chgrp release /srv/plan', ['file', 'Before', 'asha asha'], ['file', 'After', 'asha release'],
    'Watch the second name', 'Only the file group changes'),
  outside: compare('sudo -u mei cat /srv/launch/plan', ['shell', 'Mei’s session', 'mei'], ['folder', 'Others', '---'],
    'Test from outside the team', 'Mei cannot enter the folder'),
  audit: compare('sudo find /srv -gid "$gid"', ['record', 'launch', 'GID 1500'], ['folder', '/srv/launch', 'plan + notes'],
    'Find everything using this GID', 'One folder and two files'),
  evidence: compare('sudo cat /srv/launch/plan', ['file', 'Line one', 'version-one'], ['file', 'Line two', 'tested'],
    'Check the archived plan', 'Both contributions survived'),
  challenge: compare('id -Gn', ['record', 'Saved account', 'mei docs'], ['shell', 'Running shell', 'mei'],
    'Find the missing group', 'Reopen the editor after login'),

  identity: compare('id -gn', ['asha', 'Login', 'asha'], ['record', 'Effective group', 'asha'],
    'Read the current group', 'Two IDs can share a name'),
  teams: compare('id -Gn', ['asha', 'Primary', 'asha'], ['record', 'All groups', 'asha docs'],
    'Which teams does Asha have?', 'Keep docs when adding a role'),
  record: groupRecord,
  lookup: compare('id -g ravi', ['record', 'Explicit list', 'ravi:x:1002:'], ['ravi', 'Primary GID', '1002'],
    'The last field is empty', 'Ravi still belongs to group 1002'),
  create: compare('sudo groupadd release', ['record', 'Before', 'No match'], ['record', 'New group', 'release:x:1500:'],
    'Check the name first', 'GID 1500 has no members yet'),
  service: compare('getent group builder', ['shell', 'Service', 'builder'], ['record', 'System group', 'GID 985'],
    'Check the build service', 'A low GID gives no extra rights'),
  append: compare('sudo usermod -aG release asha', ['asha', 'Before', 'asha docs'], ['asha', 'Saved groups', 'asha docs release'],
    'Append release with -aG', 'Asha keeps docs'),
  replace: compare('groups asha', ['asha', 'Current groups', 'asha docs release'], ['asha', 'If -a is omitted', 'asha release'],
    'Review a proposed replacement', 'Without -a, docs would be lost', true),
  invite: compare('sudo gpasswd -a ravi release', ['asha', 'Before', 'asha'], ['pair', 'Release members', 'asha,ravi'],
    'Add Ravi to release', 'Both users are on the list'),
  shell: compare('newgrp release', ['shell', 'Parent shell', 'ravi'], ['shell', 'Child shell', 'release'],
    'Ravi starts a child shell', 'exit returns to the parent'),
  rename: compare('sudo groupmod -n launch release', ['record', 'release', 'GID 1500'], ['record', 'launch', 'GID 1500'],
    'Watch the number during rename', 'Same group under a new name'),
  gid: compare('find /srv -gid 1500', ['record', 'Proposed GID', '1700'], ['file', 'plan', 'Still 1500'],
    'Predict a GID change', 'Files keep the previous number', true),
  folder: compare('sudo chmod 2770 /srv/launch', ['folder', 'Group owner', 'launch'], ['folder', 'Setgid enabled', 'drwxrws---'],
    'Set team access on the folder', 'The s marks group inheritance'),
  inherit: compare('cd /srv/launch && (umask 007 && touch notes)', ['folder', '/srv/launch', 'Group launch'], ['file', 'notes', 'asha launch 660'],
    'Asha creates notes', 'The team can edit the new file'),
  handover: compare('sudo chown root:archive /srv/launch/plan', ['file', 'plan', 'launch'], ['file', 'plan', 'archive'],
    'Transfer the release plan', 'Check the folder and notes too'),
  retire: compare('sudo groupdel launch', ['record', 'Empty group', 'launch:x:1500:'], ['file', 'Archived notes', 'Group archive'],
    'Retire the empty group', 'The archived file remains'),
};

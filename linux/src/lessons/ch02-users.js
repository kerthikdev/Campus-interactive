import { bad, good, warn, term, LEGEND } from './_kit.js';

import {
  basicsAt, basicsBand, SCREEN, SHELL_COL, SYSTEM, DEVICES, userNode, shellNode,
  commandDir, commandFile, commandBeat, commandsScene, withGuides, transcriptBeats, lessonRoundTrip,
} from './ch01-foundations.js';

const USER_SPACE = {
  ...basicsBand('users-shell', 'USER SPACE', 'user', [-1.1, 2.94], [-2.9, 3.2]),
  labelEnd: true,
};
const LOCAL_ACCOUNTS = basicsBand('users-accounts', 'LOCAL ACCOUNT DATA', 'hw', [4.95, 8.98], [-5.35, 5.9]);
const LOGIN_SESSIONS = basicsBand('users-sessions', 'LOGIN AND COMMAND', 'hw', [3.04, 6.98], [-4.85, 4.95]);
const CREATE_BOB = 'sudo useradd -m -s /bin/bash bob';
const SET_PASSWORD = 'sudo passwd bob';
const LOCK_BOB = 'sudo usermod -L bob';
const UNLOCK_BOB = 'sudo usermod -U bob';
const DELETE_BOB = 'sudo userdel bob';
const PURGE_BOB = 'sudo userdel -r bob';
const SWITCH_BOB = 'su - bob';
const RUN_AS_BOB = 'sudo -u bob whoami';
const BOB_LINE = 'bob:x:1001:1001::/home/bob:/bin/bash';
const ALEX_ID = 'uid=1000(alex) gid=1000(alex) groups=1000(alex),27(sudo)';
const BOB_ID = 'uid=1001(bob) gid=1001(bob) groups=1001(bob)';
const PASSWORD_SET = ['New password:', 'Retype new password:', 'passwd: password updated successfully'];

const userNodes = {
  you: { ...userNode, ...basicsAt(SCREEN, .95) },
  shell: { ...shellNode, ...basicsAt(SHELL_COL, -.8) },
  program: { kind: 'proc', ...basicsAt(SYSTEM, .25), label: 'grep', s: 2.05, h: 1.06 },
  login: { kind: 'shell', ...basicsAt(SYSTEM, -3.2), label: 'Bob’s Bash', s: 2.03, h: 1.06 },
  passwd: { ...commandFile('/etc/passwd', DEVICES, -3.2), s: 2.16 },
  shadow: { ...commandFile('/etc/shadow', DEVICES, .3), s: 2.16, tone: 'queue' },
  group: { ...commandFile('/etc/group', 8, .05), s: 2.08 },
  home: { ...commandDir('/home/bob', DEVICES, 3.8), s: 2.22 },
  mail: commandFile('mail spool', 8, 3.8),
  bob: { kind: 'user', ...basicsAt(8, -3.2), label: 'bob', sub: 'UID 1001', s: 2.12, h: 1.12 },
  root: { kind: 'user', ...basicsAt(8, -3.2), label: 'root', sub: 'UID 0', s: 1.95, h: 1.12, tone: 'lb' },
  shadowRecord: { ...commandFile('bob hash', 8, .25), tone: 'queue' },
};

const textTag = (text, tone = 'green') => ({ text, tone });
const branchTo = {
  bob: ['passwd', 'bob'],
  root: ['passwd', 'root'],
  shadowRecord: ['shadow', 'shadowRecord'],
  group: ['passwd', 'group'],
};

function usersScene(links, through, { failed = false, ...scene } = {}) {
  const edges = links.map(([from, to]) => ({ from, to, heads: 'both' }));
  const nodes = [...new Set(links.flat())].filter(id => id !== 'shell');
  return commandsScene(nodes, edges, lessonRoundTrip(['you', 'shell', ...through], failed), {
    zones: [USER_SPACE, LOCAL_ACCOUNTS], nodeCues: {}, ...scene,
  });
}

function database(program, targets, active, { labels = {}, routes = branchTo, ...details } = {}) {
  const links = [['shell', 'program']];
  const append = id => {
    const path = ['program', ...(routes[id] ?? [id])];
    for (let i = 1; i < path.length; i++) {
      const from = path[i - 1], to = path[i];
      if (!links.some(([a, b]) => a === from && b === to)) links.push([from, to]);
    }
  };
  for (const target of targets) append(target);
  return usersScene(links, ['program', ...(routes[active] ?? (active ? [active] : []))], {
    ...details, labels: { program, ...labels },
  });
}

const accountStatus = (detail, user = 'alex', exit = 0) => ({
  user, detail, exit: exit === 0 ? good('0') : bad(String(exit)),
});
const userBeat = (n, name, caption, cmd, scene, detail, output = [], user = 'alex', exit = 0) =>
  commandBeat(n, name, caption, scene, cmd, [`$ ${cmd}`, ...output], accountStatus(detail, user, exit));
const userStart = (opening, caption, cmd, scene, detail, output = [], exit = 0) => ({
  opening, caption, route: 'straight', fixedCamera: true, ...scene,
  panels: [term([`$ ${cmd}`, ...output])], metrics: { cmd, ...accountStatus(detail, 'alex', exit) },
});

function accounts() {
  const lookup = 'grep -E "^(root|alex)" /etc/passwd';
  const entries = ['root:x:0:0:root:/root:/bin/bash', 'alex:x:1000:1000:Alex:/home/alex:/bin/bash'];
  const fields = [
    ['Name', 'name: alex', '<b>Name</b> is the login name.'],
    ['Password marker', 'x: see shadow', '<b>x</b> points to the protected shadow record.'],
    ['UID', 'UID: 1000', '<b>UID</b> identifies the user to Linux.'],
    ['GID', 'GID: 1000', '<b>GID</b> identifies the primary group.'],
    ['Comment', 'comment: Alex', '<b>Comment</b> stores descriptive account information.'],
    ['Home', 'home: /home/alex', '<b>Home</b> gives the path to the user’s files.'],
    ['Shell', 'shell: /bin/bash', '<b>Shell</b> selects the login program.'],
  ];
  const read = (tag, tone) => database('grep', ['passwd', 'root'], 'passwd', { tags: { passwd: textTag(tag, tone) } });
  return {
    short: 'Accounts', tag: 'problem', title: 'Read a Linux user account',
    body: [
      '<code>/etc/passwd</code> lists the name, UID, primary GID, comment, home and shell for each local account. UID <code>0</code> identifies root. Alex and Bob are example users in this lab.',
      'The <code>x</code> field points to <code>/etc/shadow</code>. That file holds password hashes and aging data. An ordinary user such as Alex needs authorized elevation to read it.',
    ],
    callout: { type: 'key', text: 'Read identity with id and public account records. Keep password hashes private.' },
    ...userStart('Read accounts', '<code>grep</code> reads the <b>public account file</b>.', lookup,
      database('grep', ['passwd'], 'passwd'), '2 entries shown', entries),
    reveal: transcriptBeats(
      userBeat(1, 'Root entry', '<b>root</b> has UID 0 and administrative privileges.', lookup, read('root · UID 0', 'amber'), 'Root record', entries),
      userBeat(2, 'Alex entry', '<b>alex</b> is the ordinary account used in this lesson.', lookup, read('alex · UID 1000'), 'Alex record', entries),
      ...fields.map(([name, tag, caption], i) => userBeat(i + 3, name, caption, lookup, read(tag), tag, entries)),
      userBeat(10, 'Identify', '<code>id</code> returns Alex’s <b>UID and groups</b>.', 'id',
        database('id', ['passwd', 'group'], 'group', { states: { group: 'ok' } }), 'UID 1000', [ALEX_ID]),
      userBeat(11, 'Denied', 'Alex’s <code>cat</code> is denied by the <b>shadow file permissions</b>.', 'cat /etc/shadow',
        database('cat', ['passwd', 'group', 'shadow'], 'shadow', {
          failed: true, states: { shadow: 'hot' }, badges: { shadow: textTag('Permission denied', 'bad') },
        }), bad('Denied'), ['! cat: /etc/shadow: Permission denied'], 'alex', 1),
      userBeat(12, 'Authorized read', '<code>sudo</code> lets the <b>root process</b> read the protected file.', 'sudo cat /etc/shadow',
        database('sudo → cat', ['passwd', 'shadow', 'root'], 'shadow', {
          states: { root: 'ok', shadow: 'ok' }, tags: { shadow: textTag('Privileged read') },
        }), good('Read allowed'), ['# Excerpt with hash redacted', 'alex:[redacted]:20781:0:99999:7:::'], 'root · command'),
    ),
  };
}

function addUser() {
  return {
    short: 'useradd', tag: 'technique', title: 'Create Bob and set a password',
    body: [
      '<code>useradd</code> creates a local account. Add <code>-m</code> to make its home directory and <code>-s /bin/bash</code> to choose the login shell.',
      'The new password field is locked with <code>!</code>. Set a password using <code>passwd</code>, then verify the identity with <code>id</code> and the account record with <code>getent</code>.',
    ],
    callout: { type: 'tip', text: 'The lab gives Bob UID 1001. Check the actual UID with id because the next available number varies.' },
    ...userStart('Missing user', '<code>passwd</code> fails because the <b>account is missing</b>.', 'passwd bob',
      database('passwd', ['passwd'], 'passwd', { failed: true, badges: { passwd: textTag('No bob entry', 'bad') } }),
      bad('Bob missing'), ["! passwd: user 'bob' does not exist"], 1),
    reveal: transcriptBeats(
      userBeat(1, 'Add account', '<code>useradd</code> writes Bob’s <b>passwd entry</b>.', CREATE_BOB,
        database('useradd', ['passwd', 'bob'], 'bob', { tags: { passwd: textTag('bob · UID 1001') } }), 'Record added'),
      userBeat(2, 'Locked record', 'The new <b>shadow entry</b> starts with <code>!</code>.', CREATE_BOB,
        database('useradd', ['passwd', 'bob', 'shadow'], 'shadow', { tags: { shadow: textTag('! · locked', 'amber') } }), 'Password locked'),
      userBeat(3, 'Make home', '<b>-m</b> creates <code>/home/bob</code>.', CREATE_BOB,
        database('useradd', ['passwd', 'bob', 'shadow', 'home'], 'home', { tags: { shell: textTag('-m · make home') } }), 'Home created'),
      userBeat(4, 'Choose shell', '<b>-s</b> saves <code>/bin/bash</code> as Bob’s login shell.', CREATE_BOB,
        database('useradd', ['passwd', 'bob', 'shadow', 'home'], 'passwd', { tags: { shell: textTag('-s · set shell') } }), '/bin/bash'),
      userBeat(5, 'Set password', '<code>passwd</code> replaces the lock marker with a <b>password hash</b>.', SET_PASSWORD,
        database('passwd', ['passwd', 'bob', 'shadow', 'home'], 'shadow', { states: { shadow: 'ok' }, tags: { shadow: textTag('Hash stored') } }),
        good('Password set'), PASSWORD_SET),
      userBeat(6, 'Check identity', '<code>id bob</code> reports Bob’s <b>UID and group</b>.', 'id bob',
        database('id', ['passwd', 'bob', 'shadow', 'home', 'group'], 'group'), 'UID 1001', [BOB_ID]),
      userBeat(7, 'Read the entry', '<code>getent</code> reads Bob’s <b>account line</b>.', 'getent passwd bob',
        database('getent', ['passwd', 'bob', 'shadow', 'home', 'group'], 'passwd', { states: { passwd: 'ok' } }), 'Entry verified', [BOB_LINE]),
    ),
  };
}

function switchUser() {
  const login = [['shell', 'login']];
  const home = [...login, ['login', 'home']];
  const oneOff = [...home, ['shell', 'program']];
  const session = (links, path, scene) => usersScene(links, path, { zones: [USER_SPACE, LOGIN_SESSIONS], ...scene });
  return {
    short: 'Switch', tag: 'technique', title: 'Switch identities with su and sudo',
    body: [
      '<code>su - bob</code> opens a login shell and starts in <code>/home/bob</code>. As Alex, authenticate with Bob’s password. Run <code>exit</code> to return to Alex’s shell.',
      '<code>sudo -u bob whoami</code> runs only <code>whoami</code> as Bob. Its policy may ask Alex for Alex’s password. The status tile shows the identity in focus and the recorded result of each completed demo command.',
    ],
    callout: { type: 'key', text: 'The upper lane is Bob’s login shell. The lower lane is one command run as Bob by Alex.' },
    ...userStart('Alex’s shell', '<code>whoami</code> reports <b>alex</b> in the original shell.', 'whoami',
      session([], [], { tags: { shell: textTag('Alex’s shell') } }), 'Original shell', ['alex']),
    reveal: transcriptBeats(
      userBeat(1, 'Login shell', '<code>su - bob</code> opens a <b>login shell</b> as Bob.', SWITCH_BOB,
        session(login, ['login'], { states: { login: 'ok' }, tags: { login: textTag('Bob’s password') } }),
        'Login shell', ['Password:', 'bob@web01:~$'], 'bob · login'),
      userBeat(2, 'Working directory', '<code>pwd</code> shows Bob’s login shell starts in <b>/home/bob</b>.', 'pwd',
        session(home, ['login', 'home'], { states: { home: 'ok' } }), '/home/bob', ['# bob@web01:~$', '/home/bob'], 'bob'),
      userBeat(3, 'Return to Alex', '<code>exit</code> closes Bob’s shell and <b>returns to Alex</b>.', 'exit',
        session(home, ['login'], { states: { login: 'dim', home: 'dim' }, tags: { login: textTag('Session ended', 'amber') } }),
        'Login closed', ['logout', 'alex@web01:~$']),
      userBeat(4, 'One command', '<code>sudo -u</code> runs <b>just whoami</b> as Bob.', RUN_AS_BOB,
        session(oneOff, ['program'], {
          labels: { program: 'whoami' }, states: { login: 'dim', home: 'dim', program: 'ok' }, tags: { program: textTag('Runs as bob') },
        }), 'One process', ['[sudo] password for alex:', 'bob'], 'bob · command'),
      userBeat(5, 'Check identity', 'The interactive shell’s <b>identity stays Alex</b>.', 'id',
        session(oneOff, ['program'], {
          labels: { program: 'id' }, states: { login: 'dim', home: 'dim' }, tags: { shell: textTag('Alex’s shell') },
        }), 'Original shell', [ALEX_ID]),
    ),
  };
}

function modifyUser() {
  const groups = (tag, tone = 'green') => database('usermod', ['passwd', 'bob', 'group'], 'group', {
    tags: { group: textTag(tag, tone) },
  });
  const base = ['passwd', 'bob', 'shadow', 'home'];
  const renamed = { bob: 'robert' };
  const moved = { ...renamed, home: '/home/robert' };
  return {
    short: 'usermod', tag: 'tradeoff', title: 'Change Bob’s account with usermod',
    body: [
      '<code>-G</code> replaces supplementary groups. Add <code>-a</code> to keep existing memberships. Membership in Ubuntu’s <code>sudo</code> group normally grants administrative privileges.',
      'With Bob logged out, <code>-s</code> sets the login shell, <code>-l</code> renames the login, and <code>-d</code> with <code>-m</code> changes the home path and moves its contents. This lab has Zsh installed.',
    ],
    callout: { type: 'warn', text: 'Practice group replacement on a disposable account. The wrong group list can remove access even when usermod succeeds.' },
    ...userStart('Existing groups', '<code>id</code> shows Bob already belongs to <b>devs</b>.', 'id -nG bob',
      database('id', ['passwd', 'bob', 'group'], 'group'), 'bob + devs', ['bob devs']),
    reveal: transcriptBeats(
      userBeat(1, 'Replace groups', '<b>-G alone</b> replaces Bob’s supplementary groups successfully.', 'sudo usermod -G sudo bob',
        groups('devs removed', 'bad'), warn('devs removed')),
      userBeat(2, 'Restore groups', 'Set <b>devs</b> back before trying the append option.', 'sudo usermod -G devs bob',
        groups('devs restored'), 'devs restored'),
      userBeat(3, 'Append a group', '<b>-aG</b> adds <code>sudo</code> while keeping <code>devs</code>.', 'sudo usermod -aG sudo bob',
        groups('sudo + devs'), good('Both groups')),
      userBeat(4, 'Verify groups', '<code>id -nG</code> prints <b>both supplementary groups</b>.', 'id -nG bob',
        database('id', ['passwd', 'bob', 'group'], 'group', { states: { group: 'ok' } }), 'sudo + devs', ['bob sudo devs']),
      userBeat(5, 'Change shell', '<b>-s</b> changes the shell field in <code>/etc/passwd</code>.', 'sudo usermod -s /bin/zsh bob',
        database('usermod', ['passwd', 'bob', 'group', 'home'], 'passwd', { tags: { passwd: textTag('shell: /bin/zsh') } }), '/bin/zsh'),
      userBeat(6, 'Rename login', '<b>-l</b> changes the login name to Robert and keeps UID 1001.', 'sudo usermod -l robert bob',
        database('usermod', base, 'bob', { labels: renamed, tags: { passwd: textTag('name: robert') } }), 'robert · 1001'),
      userBeat(7, 'Move home', '<b>-d and -m</b> move the home to <code>/home/robert</code>.', 'sudo usermod -d /home/robert -m robert',
        database('usermod', base, 'home', { labels: moved, states: { home: 'ok' }, tags: { home: textTag('Contents moved') } }), '/home/robert'),
      userBeat(8, 'Verify record', '<code>getent</code> confirms the <b>new login, home, and shell</b>.', 'getent passwd robert',
        database('getent', base, 'passwd', { labels: moved, states: { passwd: 'ok' } }), 'UID unchanged',
        ['robert:x:1001:1001::/home/robert:/bin/zsh']),
    ),
  };
}

function lockUser() {
  const shadow = (program, state, tone, failed = false) => database(program, ['passwd', 'bob', 'shadow'], 'shadow', {
    failed, badges: { shadow: textTag(state, tone) },
  });
  const status = locked => [`bob ${locked ? 'L' : 'P'} 2026-11-24 0 99999 7 -1`];
  return {
    short: 'Lock', tag: 'tradeoff', title: 'Lock the password before deletion',
    body: [
      '<code>usermod -L</code> and <code>passwd -l</code> prefix the stored hash with <code>!</code>, blocking password authentication. <code>passwd -S</code> reports <code>L</code> for locked or <code>P</code> for a usable password.',
      'Password locking leaves files and existing sessions in place. Review other ways to sign in, including SSH keys, before offboarding. <code>usermod -U</code> removes the lock prefix.',
    ],
    callout: { type: 'warn', text: 'Lock the password, review active sessions and other access, then back up files before deletion.' },
    ...userStart('Password ready', '<code>passwd -S</code> reports <b>P</b> for a usable password.', 'sudo passwd -S bob',
      shadow('passwd', 'P · password ready', 'green'), 'Password ready', status(false)),
    reveal: transcriptBeats(
      userBeat(1, 'Add lock prefix', '<b>-L</b> adds <code>!</code> in front of the hash.', LOCK_BOB,
        shadow('usermod', '! + hash', 'amber'), warn('Password locked')),
      userBeat(2, 'Login fails', 'Bob’s correct password now fails <b>authentication</b>.', SWITCH_BOB,
        shadow('su', 'Login denied', 'bad', true), bad('Login blocked'), ['Password:', '! su: Authentication failure'], 'alex', 1),
      userBeat(3, 'Check status', '<code>passwd -S</code> reports <b>L</b> for locked.', 'sudo passwd -S bob',
        shadow('passwd', 'L · locked', 'amber'), warn('Password locked'), status(true)),
      userBeat(4, 'Unlock', '<b>-U</b> removes the leading lock prefix.', UNLOCK_BOB,
        shadow('usermod', 'Prefix removed', 'green'), good('Password unlocked')),
      userBeat(5, 'Lock with passwd', '<code>passwd <b>-l</b></code> applies the same lock.', 'sudo passwd -l bob',
        shadow('passwd', '! + hash', 'amber'), warn('Password locked'), ['passwd: password changed.']),
      userBeat(6, 'Restore password', 'A second <b>-U</b> leaves the demonstration account unlocked.', UNLOCK_BOB,
        shadow('usermod', 'Prefix removed', 'green'), good('Password unlocked')),
      userBeat(7, 'Verify unlock', '<code>passwd -S</code> confirms <b>P</b> again.', 'sudo passwd -S bob',
        shadow('passwd', 'P · password ready', 'green'), good('Password ready'), status(false)),
    ),
  };
}

const ACCOUNT_RECORDS = ['passwd', 'bob', 'shadow', 'shadowRecord'];
const ACCOUNT_FILES = [...ACCOUNT_RECORDS, 'home', 'mail'];

function deletion(program, withFiles) {
  const ids = withFiles ? ['bob', 'shadowRecord', 'home', 'mail'] : ['bob', 'shadowRecord'];
  return database(program, ACCOUNT_FILES, withFiles ? 'home' : 'bob', {
    states: Object.fromEntries(ids.map(id => [id, 'hidden'])),
    nodeCues: Object.fromEntries(ids.map((id, i) => [id, { at: 1120 + i * 420, before: 'down' }])),
  });
}

function deleteUser() {
  const retained = ['passwd', 'shadow', 'home', 'mail'];
  const restore = 'sudo useradd -M -d /home/bob -s /bin/bash bob';
  return {
    short: 'userdel', tag: 'tradeoff', title: 'Remove Bob’s account and files',
    body: [
      '<code>userdel</code> refuses to remove a user who still owns a running process. Ask Bob to log out and check for remaining processes before retrying.',
      'Plain <code>userdel</code> removes the account records and keeps the home and mail spool. <code>-r</code> removes those paths too. This lab recreates the account between the two examples.',
    ],
    callout: { type: 'warn', text: 'Back up the home and review files elsewhere owned by UID 1001 before deleting the account.' },
    ...userStart('Active process', 'An active Bob process blocks <b>userdel</b>.', DELETE_BOB,
      database('userdel', ACCOUNT_FILES, 'bob', { failed: true, badges: { bob: textTag('Process 2731', 'bad') } }),
      bad('Bob still active'), ['! userdel: user bob is currently used by process 2731'], 8),
    reveal: transcriptBeats(
      userBeat(1, 'Find the process', '<code>ps</code> identifies Bob’s <b>running login shell</b>.', 'ps -u bob -o pid,comm',
        database('ps', ACCOUNT_FILES, 'bob', { tags: { bob: textTag('2731 · bash', 'amber') } }), 'Active PID 2731', ['    PID COMMAND', '   2731 bash']),
      userBeat(2, 'Remove account', 'After logout, <code>userdel</code> removes the <b>account records</b>.', DELETE_BOB,
        deletion('userdel', false), good('Account removed'), ['# Bob logged out before the retry']),
      userBeat(3, 'Home remains', '<code>ls -d</code> confirms that <b>/home/bob remains</b>.', 'ls -d /home/bob',
        database('ls', retained, 'home', { tags: { home: textTag('Home kept') } }), 'Home kept', ['/home/bob']),
      userBeat(4, 'Restore record', '<b>-M</b> recreates Bob without creating another home directory.', restore,
        database('useradd', [...retained, 'bob'], 'bob', { tags: { passwd: textTag('Record restored') } }), 'Bob restored'),
      userBeat(5, 'Restore shadow', 'The restored account gets a <b>locked shadow entry</b>.', restore,
        database('useradd', ACCOUNT_FILES, 'shadowRecord', { tags: { shadow: textTag('! · locked', 'amber') } }), 'Password locked'),
      userBeat(6, 'Remove with -r', '<b>-r</b> removes the records, home, and mail spool.', PURGE_BOB,
        deletion('userdel', true), good('Home and mail gone')),
      userBeat(7, 'Verify removal', '<code>id</code> confirms that <b>Bob no longer exists</b>.', 'id bob',
        database('id', ['passwd', 'shadow'], 'passwd', { failed: true, tags: { passwd: textTag('No bob entry', 'amber') } }),
        'Account absent', ["! id: 'bob': no such user"], 'alex', 1),
    ),
  };
}

function recapUsers() {
  const withHome = ['passwd', 'bob', 'shadow', 'home'];
  return {
    short: 'Recap', tag: 'recap', title: 'Follow a Linux account’s lifecycle',
    body: [
      'Accounts live in <code>/etc/passwd</code> and password hashes in <code>/etc/shadow</code>. Create the user, set the password, and check identity with <code>id</code> or <code>whoami</code>.',
      'Lock access while you review sessions and files. Remove the account when ready, using <code>-r</code> only when its home and mail are also ready for deletion.',
    ],
    callout: { type: 'key', text: 'Next, Group Management shows how multiple accounts share permissions.' },
    ...userStart('Check identity', '<code>id</code> confirms the <b>starting identity</b>.', 'id',
      database('id', ['passwd'], 'passwd'), 'UID 1000', [ALEX_ID]),
    reveal: transcriptBeats(
      userBeat(1, 'Create', '<code>useradd</code> creates the <b>account record</b>.', CREATE_BOB,
        database('useradd', ['passwd', 'bob'], 'bob'), 'Bob added'),
      userBeat(2, 'Shadow record', 'The <b>password field</b> starts locked in <code>/etc/shadow</code>.', CREATE_BOB,
        database('useradd', ['passwd', 'bob', 'shadow'], 'shadow', { tags: { shadow: textTag('! · locked', 'amber') } }), 'Password locked'),
      userBeat(3, 'Home directory', '<b>-m</b> creates the home directory.', CREATE_BOB,
        database('useradd', withHome, 'home'), 'Home created'),
      userBeat(4, 'Set password', '<code>passwd</code> stores the <b>password hash</b>.', SET_PASSWORD,
        database('passwd', withHome, 'shadow', { states: { shadow: 'ok' } }), good('Password set'), PASSWORD_SET),
      userBeat(5, 'Use the account', '<code>sudo -u</code> runs <b>whoami as Bob</b>.', RUN_AS_BOB,
        database('whoami', withHome, 'bob', { tags: { bob: textTag('Runs as bob') } }), 'Identity confirmed', ['bob'], 'bob · command'),
      userBeat(6, 'Lock', '<b>-L</b> locks the password while the home is backed up.', LOCK_BOB,
        database('usermod', withHome, 'shadow', { tags: { shadow: textTag('! + hash', 'amber') } }), warn('Password locked')),
      userBeat(7, 'Delete', '<b>userdel -r</b> removes the account and home after the backup.', PURGE_BOB,
        database('userdel', withHome, 'home', {
          states: { bob: 'hidden', home: 'hidden' },
          nodeCues: { bob: { at: 1120, before: 'down' }, home: { at: 1620, before: 'down' } },
        }), good('Account removed'), ['! userdel: bob mail spool (/var/mail/bob) not found']),
    ),
  };
}

const userSteps = withGuides('users', [accounts(), addUser(), switchUser(), modifyUser(), lockUser(), deleteUser(), recapUsers()]
  .map(({ opening, ...step }) => ({ ...step, beatLabels: [opening, ...step.reveal.map(beat => beat.beatLabel)] })));

const GROUP_FILES = basicsBand('group-db', 'LOCAL GROUP DATA', 'hw', [4.95, 10.95], [-6.05, 4.3]);
const PROJECT_FILES = basicsBand('group-project', 'PROJECT FILES', 'hw', [4.95, 8.97], [-3.5, 5.5]);
const GROUP_AND_FILES = basicsBand('group-and-files', 'GROUP DATA AND FILES', 'hw', [4.95, 10.95], [-6.05, 5.4]);
const GROUP_VIEWS = {
  records: [USER_SPACE, GROUP_FILES],
  project: [USER_SPACE, PROJECT_FILES],
  combined: [USER_SPACE, GROUP_AND_FILES],
};
const CREATE_DEVS = 'sudo groupadd -g 2000 devs';
const ADD_BOB = 'sudo usermod -aG devs bob';
const REMOVE_BOB = 'sudo gpasswd -d bob devs';
const RENAME_DEVS = 'sudo groupmod -n engineers devs';
const DELETE_ENGINEERS = 'sudo groupdel engineers';
const CREATE_PROJECT = 'sudo mkdir /srv/project';
const SET_PROJECT_GROUP = 'sudo chgrp devs /srv/project';
const SET_PROJECT_MODE = 'sudo chmod 2770 /srv/project';
const REPORT = '/srv/project/report.txt';
const WRITE_BOB = `sudo -u bob bash -c 'echo note >> ${REPORT}'`;
const WRITE_CAROL = `sudo -u carol bash -c 'echo note >> ${REPORT}'`;
const DENIED = `! bash: line 1: ${REPORT}: Permission denied`;
const FIND_DEVS = 'find /srv/project -group devs';
const FIND_ENGINEERS = 'find /srv/project -group engineers';
const LIST_REPORT = `ls -l ${REPORT}`;
const NUMERIC_REPORT = `ls -ln ${REPORT}`;
const MODES = { plain: 'drwxrwx---', setgid: 'drwxrws---' };
const MODE_LIST = mode => ['# Mode column', MODES[mode]];
const reportListing = (group, mode = '-rw-rw----', owner = 'alice') =>
  ['# Selected columns: mode, owner, group', `${mode}  ${owner}  ${group}`];
const GID_BOB = 'uid=1002(bob) gid=1002(bob)';
const MEMBERS = ['gfile', 'devs', 'bob'];
const RECORDS = ['gfile', 'devs', 'gshadow'];
const PROJECT = ['proj', 'report'];
const RENAMED = { devs: 'engineers' };

const groupNodes = {
  you: userNodes.you,
  shell: userNodes.shell,
  program: userNodes.program,
  gfile: { ...commandFile('/etc/group', DEVICES, -3.2), s: 2.08 },
  gshadow: { ...commandFile('/etc/gshadow', DEVICES, .15), s: 2.28, tone: 'queue' },
  devs: { kind: 'pkg', shape: 'group', ...basicsAt(8, -3.2), label: 'devs', s: 2.08, h: 1.04, tone: 'dns' },
  sudoGroup: { kind: 'pkg', shape: 'group', ...basicsAt(8, .1), label: 'sudo', s: 1.83, h: 1.04, tone: 'queue' },
  systemGroup: { kind: 'pkg', shape: 'group', ...basicsAt(8, .1), label: 'svcjobs', s: 1.83, h: 1.04 },
  bob: { kind: 'user', ...basicsAt(10, -3.2), label: 'bob', s: 1.85, h: 1.04 },
  alice: { kind: 'user', ...basicsAt(8.8, -5.75), label: 'alice', s: 1.85, h: 1.04 },
  carol: { kind: 'user', ...basicsAt(8, -.15), label: 'carol', s: 1.85, h: 1.04 },
  proj: { ...commandDir('/srv/project', DEVICES, 3.55), s: 2.22 },
  report: { ...commandFile('report.txt', 8, 3.55), s: 1.93 },
};
const GROUP_ROUTES = {
  devs: ['gfile', 'devs'],
  sudoGroup: ['gfile', 'sudoGroup'],
  systemGroup: ['gfile', 'systemGroup'],
  alice: ['gfile', 'alice'],
  bob: ['gfile', 'devs', 'bob'],
  carol: ['proj', 'carol'],
  report: ['proj', 'report'],
};

function groupScene(view, program, targets, active, details) {
  return database(program, targets, active, {
    routes: GROUP_ROUTES, zones: GROUP_VIEWS[view], ...details,
  });
}
const groupRecords = (program, targets, active, details) => groupScene('records', program, targets, active, details);
const projectScene = (program, targets, active, details) => groupScene('project', program, targets, active, details);
const groupProject = (program, targets, active, details) => groupScene('combined', program, targets, active, details);

function groupOverview() {
  const sudoLine = 'sudo:x:27:alex,alice';
  const fields = [
    ['Name', 'name: sudo', '<b>Name</b> is the label used in a command.'],
    ['Marker', 'x: see gshadow', '<b>x</b> points to the protected group record.'],
    ['GID', 'GID: 27', '<b>GID</b> is the group number used by Linux.'],
    ['Members', 'members: alex,alice', '<b>Members</b> lists named supplementary members.'],
  ];
  const reading = ['gfile', 'sudoGroup', 'alice'];
  return {
    short: 'Overview', tag: 'problem', title: 'Share access with Linux groups',
    ...userStart('Write denied', 'Bob’s write fails without <b>group access</b>.', WRITE_BOB,
      groupProject('bash', PROJECT, 'report', { failed: true, badges: { report: textTag('Permission denied', 'bad') } }),
      bad('Bob denied'), [DENIED], 1),
    reveal: transcriptBeats(
      userBeat(1, 'Read identity', '<code>id</code> shows Alice’s <b>primary and supplementary groups</b>.', 'id alice',
        groupProject('id', ['gfile', 'alice', ...PROJECT], 'alice'),
        'Primary: alice', ['uid=1001(alice) gid=1001(alice) groups=1001(alice),27(sudo),2000(devs)']),
      userBeat(2, 'Read groups', '<code>groups</code> prints Alice’s memberships as <b>names</b>.', 'groups alice',
        groupProject('groups', [...reading, ...PROJECT], 'alice'),
        'alice · sudo · devs', ['alice : alice sudo devs']),
      userBeat(3, 'Look up sudo', '<code>getent</code> reads the <b>sudo group record</b>.', 'getent group sudo',
        groupProject('getent', [...reading, ...PROJECT], 'sudoGroup', { tags: { sudoGroup: textTag('Local group') } }),
        'sudo record', [sudoLine]),
      ...fields.map(([label, marker, caption], i) => userBeat(i + 4, label, caption, 'getent group sudo',
        groupProject('getent', [...reading, ...PROJECT], 'gfile', { tags: { gfile: textTag(marker) } }),
        marker, [sudoLine])),
      userBeat(8, 'Grant membership', '<code>-aG</code> gives Bob the project’s <b>supplementary group</b>.', ADD_BOB,
        groupProject('usermod', ['gfile', 'devs', 'bob', ...PROJECT], 'bob', { tags: { devs: textTag('Bob added') } }),
        good('Bob joins devs')),
      userBeat(9, 'Retry the write', 'A fresh Bob process can now <b>write through devs</b>.', WRITE_BOB,
        groupProject('bash', ['gfile', 'devs', 'bob', ...PROJECT], 'report', { states: { report: 'ok' } }),
        good('Write allowed')),
    ),
  };
}

function addGroup() {
  const duplicate = 'sudo groupadd devs';
  const createSystem = 'sudo groupadd -r svcjobs';
  const setup = ['# A fresh lab has no devs group'];
  return {
    short: 'groupadd', tag: 'technique', title: 'Create a group and check its GID',
    ...userStart('Name already used', 'Running <code>groupadd</code> twice fails on the <b>duplicate name</b>.', duplicate,
      groupRecords('groupadd', ['gfile', 'devs'], 'devs', { failed: true, badges: { devs: textTag('Already exists', 'bad') } }),
      bad('Duplicate name'), ["! groupadd: group 'devs' already exists"], 9),
    reveal: transcriptBeats(
      userBeat(1, 'Create a fresh group', '<b>-g 2000</b> writes the new group with the chosen numeric ID.', CREATE_DEVS,
        groupRecords('groupadd', ['gfile', 'devs'], 'gfile', { tags: { gfile: textTag('GID 2000') } }),
        good('GID 2000'), setup),
      userBeat(2, 'Protected record', 'A matching entry appears in <b>/etc/gshadow</b>.', CREATE_DEVS,
        groupRecords('groupadd', RECORDS, 'gshadow', { tags: { gshadow: textTag('Entry created') } }),
        'Shadow entry', setup),
      userBeat(3, 'Verify the group', '<code>getent</code> returns <b>devs and its GID</b>.', 'getent group devs',
        groupRecords('getent', RECORDS, 'devs', { states: { devs: 'ok' } }), 'devs · 2000', ['devs:x:2000:']),
      userBeat(4, 'Read the local file', '<code>grep</code> verifies the entry in <b>/etc/group</b>.', 'grep devs /etc/group',
        groupRecords('grep', RECORDS, 'gfile'), '0 members', ['devs:x:2000:']),
      userBeat(5, 'System group', '<b>-r</b> allocates a GID from the system range.', createSystem,
        groupRecords('groupadd', [...RECORDS, 'systemGroup'], 'systemGroup', { tags: { systemGroup: textTag('System range') } }),
        'System group'),
      userBeat(6, 'Verify system group', '<code>getent</code> shows <b>svcjobs</b> in this lab’s system range.', 'getent group svcjobs',
        groupRecords('getent', [...RECORDS, 'systemGroup'], 'systemGroup', { states: { systemGroup: 'ok' } }),
        'GID 999 in lab', ['svcjobs:x:999:']),
    ),
  };
}

function joinGroup() {
  const both = [...MEMBERS, 'sudoGroup'];
  const groupText = (program, tag, target = 'devs', tone = 'green') =>
    groupRecords(program, both, target, { tags: { [target]: textTag(tag, tone) } });
  return {
    short: 'usermod -aG', tag: 'tradeoff', title: 'Add members and keep existing access',
    ...userStart('Replace groups', 'Without <b>-a</b>, <code>-G</code> removes Bob’s existing sudo membership.', 'sudo usermod -G devs bob',
      groupRecords('usermod', both, 'bob', {
        tags: { bob: textTag('sudo removed', 'bad') }, states: { sudoGroup: 'hidden' },
        nodeCues: { sudoGroup: { at: 1100, before: 'down' } },
      }), bad('sudo removed')),
    reveal: transcriptBeats(
      userBeat(1, 'Check the mistake', '<code>id</code> shows the saved membership has <b>lost sudo</b>.', 'id bob',
        groupRecords('id', MEMBERS, 'bob', { badges: { bob: textTag('sudo missing', 'bad') } }),
        bad('bob + devs'), [GID_BOB + ' groups=1002(bob),2000(devs)']),
      userBeat(2, 'Restore sudo', 'Set the original <b>sudo group list</b> before trying the append form.', 'sudo usermod -G sudo bob',
        groupRecords('usermod', ['gfile', 'sudoGroup'], 'sudoGroup', { states: { sudoGroup: 'ok' } }),
        'sudo restored'),
      userBeat(3, 'Append devs', '<b>-aG</b> adds <code>devs</code> and retains <code>sudo</code>.', ADD_BOB,
        groupText('usermod', 'Bob added', 'devs'), good('sudo + devs')),
      userBeat(4, 'Verify IDs', '<code>id bob</code> shows <b>both supplementary groups</b>.', 'id bob',
        groupText('id', 'Both groups', 'bob'), good('sudo + devs'), [GID_BOB + ' groups=1002(bob),27(sudo),2000(devs)']),
      userBeat(5, 'Verify names', '<code>groups bob</code> prints Bob’s <b>saved group list</b>.', 'groups bob',
        groupText('groups', 'Saved memberships', 'bob'), 'bob · sudo · devs', ['bob : bob sudo devs']),
      userBeat(6, 'Remove membership', '<b>gpasswd -d</b> removes Bob from <code>devs</code>.', REMOVE_BOB,
        groupRecords('gpasswd', ['gfile', 'devs', 'sudoGroup', 'gshadow'], 'gshadow', { tags: { gshadow: textTag('Bob removed', 'amber') } }),
        '0 devs members', ['Removing user bob from group devs']),
      userBeat(7, 'Add with gpasswd', '<b>gpasswd -a</b> adds Bob back to the group.', 'sudo gpasswd -a bob devs',
        groupRecords('gpasswd', [...both, 'gshadow'], 'gshadow', { tags: { gshadow: textTag('Bob added') } }),
        '1 devs member', ['Adding user bob to group devs']),
      userBeat(8, 'Existing session', 'Bob’s open shell still reports the <b>old group list</b>.', 'id',
        groupText('id', 'Old shell groups', 'bob', 'amber'), 'Session: bob + sudo',
        ['# Bob opened this shell before the membership change', GID_BOB + ' groups=1002(bob),27(sudo)'], 'bob'),
      userBeat(9, 'Start a new shell', '<code>newgrp</code> starts a new shell with <b>devs</b> as its effective group.', 'newgrp devs',
        groupText('newgrp', 'Effective: devs', 'bob'), good('Effective: devs'), ['# Bob runs id inside the new shell next'], 'bob'),
      userBeat(10, 'Check effective group', '<code>id -gn</code> verifies that the new shell uses <b>devs</b>.', 'id -gn',
        groupText('id', 'Effective: devs', 'bob'), good('Effective: devs'), ['devs'], 'bob'),
    ),
  };
}

function modifyGroup() {
  const targets = [...MEMBERS, 'gshadow', ...PROJECT];
  const rename = (program, active, details = {}) => groupProject(program, targets, active, { labels: RENAMED, ...details });
  return {
    short: 'groupmod', tag: 'technique', title: 'Rename or renumber a group',
    ...userStart('Name collision', '<b>-n sudo</b> fails because another group already uses that name.', 'sudo groupmod -n sudo devs',
      groupProject('groupmod', [...targets, 'sudoGroup'], 'devs', {
        failed: true, badges: { sudoGroup: textTag('Name in use', 'bad') },
      }), bad('Name in use'), ["! groupmod: group 'sudo' already exists"], 9),
    reveal: transcriptBeats(
      userBeat(1, 'Rename', '<b>-n engineers</b> changes the name at GID 2000.', RENAME_DEVS,
        rename('groupmod', 'devs', { tags: { devs: textTag('Still GID 2000') } }), good('Same GID')),
      userBeat(2, 'Verify membership', '<code>getent</code> shows <b>the same members</b> under the new name.', 'getent group engineers',
        rename('getent', 'devs', { tags: { devs: textTag('alice, bob') } }), '2 members', ['engineers:x:2000:alice,bob']),
      userBeat(3, 'Verify ownership', '<code>ls -l</code> resolves the file’s group to <b>engineers</b>.', LIST_REPORT,
        rename('ls', 'report', { tags: { report: textTag('Group: engineers') } }), 'Name follows GID', reportListing('engineers')),
      userBeat(4, 'Change the GID', '<b>-g 2500</b> renumbers the group record while the file keeps 2000.', 'sudo groupmod -g 2500 engineers',
        rename('groupmod', 'gfile', { tags: { devs: textTag('New GID 2500'), report: textTag('Old GID 2000', 'amber') } }),
        warn('Files keep 2000')),
      userBeat(5, 'Read the old number', '<code>ls -ln</code> shows the report’s <b>old numeric GID</b>.', NUMERIC_REPORT,
        rename('ls', 'report', { tags: { report: textTag('GID 2000', 'amber') } }), warn('Old GID 2000'),
        reportListing('2000', '-rw-rw----', '1001')),
      userBeat(6, 'Scan the whole system', '<code>find</code> finds the project but exits 1 when <b>a process path vanishes</b>.', 'find / -gid 2000 2>/dev/null',
        rename('find', 'report', { failed: true, tags: { report: textTag('Partial scan', 'amber') } }),
        bad('Partial scan'), ['/srv/project', REPORT], 'root', 1),
      userBeat(7, 'Verify project paths', '<code>find -gid</code> verifies both project paths still use <b>GID 2000</b>.', 'find /srv/project -gid 2000',
        rename('find', 'report', { states: { report: 'ok' } }), 'Old paths found', ['/srv/project', REPORT], 'root'),
      userBeat(8, 'Repair ownership', '<code>chgrp -R</code> applies <b>GID 2500</b> to the project tree.', 'sudo chgrp -R engineers /srv/project',
        rename('chgrp', 'report', { states: { report: 'ok' } }), good('Files reattached')),
      userBeat(9, 'Verify the repair', '<code>ls -ln</code> confirms the report now has <b>GID 2500</b>.', NUMERIC_REPORT,
        rename('ls', 'report', { tags: { report: textTag('GID 2500') } }), good('GID 2500'),
        reportListing('2500', '-rw-rw----', '1001')),
    ),
  };
}

function sharedDirectory() {
  const denial = 'sudo -u alice mkdir /srv/project';
  const normalMode = 'sudo chmod 770 /srv/project';
  const listDirectory = 'ls -ld /srv/project';
  const createReport = `sudo -u alice bash -c 'umask 022; touch ${REPORT}'`;
  const permitWrite = `sudo -u alice chmod g+w ${REPORT}`;
  const readReport = `cat ${REPORT}`;
  const modeScene = (program, mode) => projectScene(program, ['proj'], 'proj', { tags: { proj: textTag(mode) } });
  const reportScene = (program, tag, tone) =>
    projectScene(program, PROJECT, 'report', { tags: { report: textTag(tag, tone) } });
  return {
    short: 'Shared directories', tag: 'tradeoff', title: 'Build a shared project directory',
    ...userStart('Cannot create', 'Alice lacks permission to create a directory in <b>/srv</b>.', denial,
      projectScene('mkdir', ['proj'], 'proj', { failed: true, badges: { proj: textTag('Permission denied', 'bad') } }),
      bad('Create denied'), ["! mkdir: cannot create directory '/srv/project': Permission denied"], 1),
    reveal: transcriptBeats(
      userBeat(1, 'Create the directory', '<code>sudo mkdir</code> creates <b>/srv/project</b> with admin rights.', CREATE_PROJECT,
        projectScene('mkdir', ['proj'], 'proj', { states: { proj: 'ok' } }), good('Directory created')),
      userBeat(2, 'Assign the group', '<code>chgrp</code> sets <b>devs</b> as the directory’s group.', SET_PROJECT_GROUP,
        modeScene('chgrp', 'Group: devs'), 'Owner group: devs'),
      userBeat(3, 'Set ordinary mode', '<b>770</b> gives owner and group access and closes access to others.', normalMode,
        modeScene('chmod', '770'), 'Mode 770'),
      userBeat(4, 'Read ordinary mode', '<code>ls -ld</code> shows <b>drwxrwx---</b> without setgid.', listDirectory,
        modeScene('ls', 'drwxrwx---'), 'setgid off', MODE_LIST('plain')),
      userBeat(5, 'Enable setgid', 'The leading <b>2</b> makes new files inherit the directory’s group.', SET_PROJECT_MODE,
        modeScene('chmod', '2770 · setgid'), good('setgid on')),
      userBeat(6, 'Read setgid mode', '<code>ls -ld</code> shows <b>s</b> in the group execute position.', listDirectory,
        modeScene('ls', 'drwxrws---'), 'Mode 2770', MODE_LIST('setgid')),
      userBeat(7, 'Create a report', 'Alice creates <b>report.txt</b> in the shared directory.', createReport,
        reportScene('touch', 'Inherits devs'), 'Alice created it', [], 'alice · command'),
      userBeat(8, 'Verify inheritance', '<code>ls -l</code> shows Alice owns it and <b>devs</b> is its group.', LIST_REPORT,
        reportScene('ls', 'alice : devs'), 'Group inherited', reportListing('devs', '-rw-r--r--'), 'alice'),
      userBeat(9, 'File still read-only', 'Bob can enter the directory but the file lacks <b>group write</b>.', WRITE_BOB,
        projectScene('bash', PROJECT, 'report', { failed: true, badges: { report: textTag('Group write off', 'bad') } }),
        bad('Write denied'), [DENIED], 'bob · command', 1),
      userBeat(10, 'Allow group edits', '<b>g+w</b> gives the file’s group permission to edit.', permitWrite,
        reportScene('chmod', 'Group write on'), good('Group can write'), [], 'alice · command'),
      userBeat(11, 'Member writes', 'A fresh Bob process can <b>append to the report</b>.', WRITE_BOB,
        reportScene('bash', 'Bob wrote a line'), good('Write allowed'), [], 'bob · command'),
      userBeat(12, 'Non-member denied', 'Carol lacks <b>directory access</b> and cannot open the report.', WRITE_CAROL,
        projectScene('bash', [...PROJECT, 'carol'], 'report', { failed: true, badges: { carol: textTag('Not in devs', 'bad') } }),
        bad('Carol denied'), [DENIED], 'carol · command', 1),
      userBeat(13, 'Verify contents', '<code>cat</code> confirms <b>only Bob’s line</b> was written.', readReport,
        reportScene('cat', 'Contains note'), good('One line'), ['note'], 'alice'),
    ),
  };
}

function removeGroup() {
  const targets = [...RECORDS, ...PROJECT];
  const engineers = (program, active, details = {}) =>
    groupProject(program, targets, active, { labels: RENAMED, ...details });
  const noGroup = ['gfile', 'gshadow', ...PROJECT];
  const removeMember = 'sudo gpasswd -d bob engineers';
  return {
    short: 'groupdel', tag: 'tradeoff', title: 'Delete a group and audit its files',
    ...userStart('Primary group error', '<code>groupdel</code> refuses to delete Bob’s <b>primary group</b>.', 'sudo groupdel bob',
      groupProject('groupdel', ['gfile', 'bob'], 'bob', {
        labels: { devs: 'bob group' }, failed: true, badges: { bob: textTag('Primary group', 'bad') },
      }), bad('Primary group'), ["! groupdel: cannot remove the primary group of user 'bob'"], 8),
    reveal: transcriptBeats(
      userBeat(1, 'Remove members', '<code>gpasswd -d</code> removes Bob from the <b>supplementary group</b>.', removeMember,
        groupProject('gpasswd', [...RECORDS, ...PROJECT], 'gshadow', { labels: RENAMED, tags: { gshadow: textTag('Member removed') } }),
        '0 members', ['Removing user bob from group engineers']),
      userBeat(2, 'Audit ownership', '<code>find -group</code> identifies the <b>remaining report</b>.', FIND_ENGINEERS,
        engineers('find', 'report', { tags: { report: textTag('GID 2500', 'amber') } }),
        warn('1 file found'), [REPORT], 'root'),
      userBeat(3, 'Remove the group', '<code>groupdel</code> removes the line from <b>/etc/group</b>.', DELETE_ENGINEERS,
        engineers('groupdel', 'gfile', {
          tags: { gfile: textTag('Line removed') }, states: { devs: 'hidden' },
          nodeCues: { devs: { at: 1100, before: 'down' } },
        }), good('Group deleted'), ['# Lab keeps the report to show the stored GID']),
      userBeat(4, 'Remove protected entry', 'The corresponding <b>/etc/gshadow</b> entry is also removed.', DELETE_ENGINEERS,
        groupProject('groupdel', noGroup, 'gshadow', { tags: { gshadow: textTag('Line removed') } }),
        'Shadow entry gone', ['# Lab keeps the report to show the stored GID']),
      userBeat(5, 'Verify the group is gone', '<code>getent</code> returns no match for the <b>deleted name</b>.', 'getent group engineers',
        groupProject('getent', noGroup, 'gfile', { failed: true, tags: { gfile: textTag('No group entry', 'amber') } }),
        'Name absent', ['# No result'], 'alex', 2),
      userBeat(6, 'Verify the file remains', '<code>ls -l</code> displays <b>numeric GID 2500</b> because the name is gone.', LIST_REPORT,
        groupProject('ls', noGroup, 'report', { tags: { report: textTag('GID 2500', 'amber') } }),
        warn('Unmapped GID'), reportListing('2500')),
    ),
  };
}

function recapGroups() {
  const unknownGroup = 'sudo gpasswd -a bob devs';
  const transfer = 'sudo chgrp root /srv/project';
  return {
    short: 'Recap', tag: 'recap', title: 'Follow a Linux group’s lifecycle',
    ...userStart('Group missing', '<code>gpasswd</code> needs an <b>existing group</b> before adding a member.', unknownGroup,
      groupProject('gpasswd', ['gfile'], 'gfile', { failed: true, badges: { gfile: textTag('Group missing', 'bad') } }),
      bad('Group missing'), ["! gpasswd: group 'devs' does not exist in /etc/group"], 3),
    reveal: transcriptBeats(
      userBeat(1, 'Create', '<code>groupadd</code> writes the group’s <b>name and GID</b>.', CREATE_DEVS,
        groupProject('groupadd', ['gfile', 'devs'], 'devs', { tags: { devs: textTag('GID 2000') } }), 'New group'),
      userBeat(2, 'Add a member', '<b>-aG</b> adds Bob while keeping his other groups.', ADD_BOB,
        groupProject('usermod', MEMBERS, 'bob'), '1 member'),
      userBeat(3, 'Share a directory', '<code>chgrp</code> attaches the existing project directory to <b>devs</b>.', SET_PROJECT_GROUP,
        groupProject('chgrp', [...MEMBERS, 'proj'], 'proj', { tags: { proj: textTag('Group: devs') } }), 'Group set'),
      userBeat(4, 'Inherit the group', '<b>2770</b> gives members access and enables group inheritance.', SET_PROJECT_MODE,
        groupProject('chmod', [...MEMBERS, 'proj'], 'proj', { tags: { proj: textTag('setgid on') } }), good('Shared mode')),
      userBeat(5, 'Find group paths', '<code>find -group</code> identifies the <b>directory to reassign</b>.', FIND_DEVS,
        groupProject('find', [...MEMBERS, 'proj'], 'proj'), '1 path found', ['/srv/project'], 'root'),
      userBeat(6, 'Rename', '<code>groupmod -n</code> changes the <b>name</b> without changing the GID.', RENAME_DEVS,
        groupProject('groupmod', [...MEMBERS, 'proj'], 'devs', { labels: RENAMED }), 'Same GID'),
      userBeat(7, 'Clear membership', '<code>gpasswd -d</code> removes <b>the last member</b>.', 'sudo gpasswd -d bob engineers',
        groupProject('gpasswd', ['gfile', 'devs', 'proj'], 'devs', { labels: RENAMED }), '0 members',
        ['Removing user bob from group engineers']),
      userBeat(8, 'Reassign the directory', '<code>chgrp</code> returns the demo directory to the <b>root group</b>.', transfer,
        groupProject('chgrp', ['gfile', 'devs', 'proj'], 'proj', { labels: RENAMED, tags: { proj: textTag('Group: root') } }),
        'Ownership reassigned'),
      userBeat(9, 'Verify no group paths', '<code>find</code> returns <b>no remaining paths</b> for engineers.', FIND_ENGINEERS,
        groupProject('find', ['gfile', 'devs', 'proj'], 'proj', { labels: RENAMED }), '0 paths found', ['# No paths'], 'root'),
      userBeat(10, 'Delete', '<code>groupdel</code> now removes the <b>unused group</b>.', DELETE_ENGINEERS,
        groupProject('groupdel', ['gfile', 'gshadow', 'proj'], 'gfile', { states: { gfile: 'ok' } }), good('Cleanup complete')),
    ),
  };
}

const groupSteps = withGuides('groups', [
  groupOverview(), addGroup(), joinGroup(), modifyGroup(), sharedDirectory(), removeGroup(), recapGroups(),
].map(({ opening, ...step }) => ({ ...step, beatLabels: [opening, ...step.reveal.map(beat => beat.beatLabel)] })));

const CLASS_ZONE = basicsBand('permission-classes', 'ACCESS CLASSES', 'user', [4.95, 6.99], [-4.75, 5.55]);
const TARGET_ZONE = basicsBand('permission-target', 'FILE METADATA', 'hw', [7.04, 8.96], [-4.75, 4.85]);
const PATH_ZONE = basicsBand('permission-path', 'FILESYSTEM', 'hw', [4.95, 8.96], [-3.65, 5.55]);
const permissionNodes = {
  you: groupNodes.you, shell: groupNodes.shell, program: groupNodes.program,
  alice: { ...groupNodes.alice, ...basicsAt(DEVICES, -3.2) },
  bob: { ...groupNodes.bob, ...basicsAt(DEVICES, .15) },
  carol: { ...groupNodes.carol, ...basicsAt(DEVICES, 3.5) },
  devs: { ...groupNodes.devs, ...basicsAt(DEVICES, -3.2) },
  proj: groupNodes.proj,
  report: { ...groupNodes.report, ...basicsAt(8, .2) },
  script: commandFile('deploy.sh', 8, .2),
  entry: commandFile('x', 8, 3.55),
  key: commandFile('lab.key', 8, .2),
  private: commandDir('private', 8, .2),
  tree: { ...groupNodes.proj, label: 'sandbox-tree' },
  passwdBin: { ...commandFile('passwd', 8, .2), sub: '/usr/bin', s: 2.19, h: 1.14 },
  tmp: commandDir('/tmp', 8, .2),
};

const TRIPLETS = ['---', '--x', '-w-', '-wx', 'r--', 'r-x', 'rw-', 'rwx'];
function permissionMetadata(target, octal, owner, exit) {
  const dir = permissionNodes[target].kind === 'dir';
  const mode = octal.padStart(4, '0');
  const bits = [...mode.slice(1)].map((digit, i) => {
    const triplet = TRIPLETS[Number(digit)];
    const special = Number(mode[0]) & (4 >> i);
    if (!special) return triplet;
    const letter = i === 2 ? 't' : 's';
    return triplet.slice(0, 2) + (triplet[2] === 'x' ? letter : letter.toUpperCase());
  }).join('');
  return { mode: (dir ? 'd' : '-') + bits, octal, owner, exit: exit === 0 ? good('0') : bad(String(exit)) };
}

function permissionScene(program, target, { actors = [], active, mark, tone, failed, parent, child, labels = {} }) {
  const links = [['shell', 'program']];
  const path = ['program'];
  if (actors.length) {
    for (const id of actors) links.push(['program', id], [id, target]);
    path.push(active ?? actors[0]);
  } else if (parent) {
    links.push(['program', parent], [parent, target]);
    path.push(parent);
  } else {
    links.push(['program', target]);
  }
  if (child) links.push([target, child]);
  path.push(target);
  return usersScene(links, path, {
    zones: actors.length ? [USER_SPACE, CLASS_ZONE, TARGET_ZONE] : [USER_SPACE, PATH_ZONE],
    failed,
    labels: { program, ...labels },
    states: active ? { [active]: failed ? 'hot' : 'ok' } : {},
    ...(mark && (failed ? { badges: { [target]: textTag(mark, 'bad') } } :
      { tags: { [target]: textTag(mark, tone) } })),
  });
}

function permissionExample(name, caption, cmd, {
  executable = cmd.split(' ')[cmd.startsWith('sudo ') ? 1 : 0].replace(/^\.\//, ''),
  target = 'report', mode = '644', owner = 'alice:devs', user = 'alice', exit = 0, output = [], ...details
} = {}) {
  const scene = permissionScene(executable, target, { ...details, failed: exit !== 0 });
  return { name, caption, cmd, output, user, scene, metrics: permissionMetadata(target, mode, owner, exit) };
}

function permissionStory(short, title, tag, opening, ...frames) {
  const beatLabels = [opening.name, ...frames.map(frame => frame.name)];
  const initial = userStart(opening.name, opening.caption, opening.cmd, opening.scene, '', opening.output);
  const reveal = transcriptBeats(...frames.map((frame, index) => commandBeat(
    index + 1, frame.name, frame.caption, frame.scene, frame.cmd, [`$ ${frame.cmd}`, ...frame.output], frame.metrics,
  ))).map((beat, index) => ({
    ...beat, panels: [{ ...beat.panels[0], title: frames[index].user + ' · bash' }],
  }));
  return {
    ...initial, short, title, tag, beatLabels, reveal,
    metrics: { cmd: opening.cmd, ...opening.metrics },
    panels: [{ ...initial.panels[0], title: opening.user + ' · bash' }],
  };
}

const EDIT_REPORT = 'echo "edit" >> report.txt';
const REPORT_LS = 'ls -l report.txt';
const REPORT_ROW = '-rw-r--r-- 1 alice devs 2048 Nov 22 10:15 report.txt';
const MODE_REPORT = 'stat -c "%A %a" report.txt';
const GROUP_WRITE = 'chmod g+w report.txt';
const CAT_X = 'cat /srv/project/x';
const SEARCH_PROJECT = 'sudo chmod g+x /srv/project';
const REPORT_PATH = '/srv/project/report.txt';
const ID_BOB = 'uid=1002(bob) gid=1002(bob) groups=1002(bob),2000(devs)';
const WRITE_ERROR = '! bash: report.txt: Permission denied';
const ACCESS_ACTORS = ['alice', 'bob', 'carol'];
const deniedEdit = () => permissionExample('Write denied', 'Bob’s write fails because his class lacks <b>w</b>.', EDIT_REPORT, {
  user: 'bob', exit: 1, output: [WRITE_ERROR], mark: 'Permission denied', actors: ACCESS_ACTORS, active: 'bob',
});

function readPermissions() {
  const parts = [
    ['File type', '<b>-</b> marks a file, while <code>d</code> marks a directory and <code>l</code> marks a link.', '- file · d dir · l link'],
    ['Owner bits', 'The first triplet gives <b>Alice</b> read and write.', 'Owner · rw-', 'alice'],
    ['Group bits', 'The second triplet gives <b>Bob</b> read permission through devs.', 'Group · r--', 'bob'],
    ['Other bits', 'The third triplet gives <b>Carol</b> read permission as an outsider.', 'Others · r--', 'carol'],
    ['Links', 'The link count <b>1</b> means one hard link names this file.', 'Hard links · 1'],
    ['Owner', '<b>alice</b> owns the file and gets the owner triplet.', 'Owner · alice', 'alice'],
    ['Group', '<b>devs</b> owns the group permission class.', 'Group · devs', 'bob'],
    ['Size', '<b>2048</b> is the size of the file in bytes.', '2048 bytes'],
    ['Modified', 'The timestamp shows when the file content was <b>last modified</b>.', 'Nov 22 · 10:15'],
    ['Numbers', 'The bit values are <b>r=4, w=2, x=1</b> in each triplet.', 'r=4 · w=2 · x=1'],
  ];
  return permissionStory('rwx', 'Read the permissions on a file', 'problem', deniedEdit(),
    ...parts.map(([name, caption, mark, active]) => permissionExample(name, caption, REPORT_LS, {
      output: [REPORT_ROW], mark, actors: ACCESS_ACTORS, active,
    })),
    permissionExample('Allow group edits', 'Alice adds <b>group write</b> for the devs class.', GROUP_WRITE, {
      mode: '664', mark: 'Group · rw-', actors: ACCESS_ACTORS, active: 'alice',
    }),
    permissionExample('First match', 'The kernel uses the <b>first matching class</b>, so Bob can now write through devs.', EDIT_REPORT, {
      user: 'bob', mode: '664', mark: 'Group allowed', actors: ACCESS_ACTORS, active: 'bob',
    }),
  );
}

function traceDenial() {
  const dir = { target: 'proj', mode: '740', child: 'entry' };
  return permissionStory('Denied', 'Trace a permission denied error', 'problem', deniedEdit(),
    permissionExample('Check the owner', 'Bob is <b>not the owner</b>, so the kernel checks the group.', EDIT_REPORT, {
      user: 'bob', exit: 1, output: [WRITE_ERROR], mark: 'Owner is Alice', actors: ACCESS_ACTORS, active: 'bob',
    }),
    permissionExample('Check membership', '<code>id</code> confirms Bob belongs to <b>devs</b>.', 'id bob', {
      output: [ID_BOB], actors: ['devs', 'bob', 'carol'], active: 'bob', mark: 'Bob is in devs',
    }),
    permissionExample('Inspect the matched bits', '<code>ls -l</code> shows the matched <b>r--</b> triplet has no write bit.', REPORT_LS, {
      output: [REPORT_ROW], actors: ACCESS_ACTORS, active: 'bob', mark: 'No group write', tone: 'amber',
    }),
    permissionExample('Fix the file', 'Alice adds <b>group write</b> to the report.', GROUP_WRITE, {
      mode: '664', mark: 'Group can write',
    }),
    permissionExample('Retry the write', 'Bob’s append now passes the <b>group check</b>.', EDIT_REPORT, {
      user: 'bob', mode: '664', mark: 'Append allowed', actors: ACCESS_ACTORS, active: 'bob',
    }),
    permissionExample('Check the path', 'The child is readable, but its parent lacks <b>group search</b>.', CAT_X, {
      ...dir, user: 'bob', exit: 1, mark: 'Parent lacks x', output: ['! cat: /srv/project/x: Permission denied'],
    }),
    permissionExample('Allow traversal', 'The directory needs <b>x</b> so devs can reach its children.', SEARCH_PROJECT, {
      ...dir, mode: '750', mark: 'Group can search',
    }),
    permissionExample('Verify the read', '<code>cat</code> now reaches <b>x</b> through the directory.', CAT_X, {
      target: 'entry', parent: 'proj', user: 'bob', mark: 'Reached the file', output: ['ready'],
    }),
  );
}

function changeMode() {
  const script = { target: 'script' };
  const tree = { target: 'tree', child: 'report' };
  const octal = [
    ['Owner digit', '<b>6 = 4 + 2</b> gives the owner read and write.', '6 = 4 + 2'],
    ['Group digit', '<b>4 = read</b> gives the group read permission.', '4 = read'],
    ['Other digit', '<b>0</b> grants no permissions to others.', '0 = no permissions'],
  ];
  return permissionStory('chmod', 'Change file permissions with chmod', 'technique',
    permissionExample('Owner required', 'Bob cannot run <b>chmod</b> on a file Alice owns.', GROUP_WRITE, {
      user: 'bob', exit: 1, mark: 'Owner required', output: ["! chmod: changing permissions of 'report.txt': Operation not permitted"],
    }),
    permissionExample('Add a bit', '<b>g+w</b> adds group write and keeps the other bits.', GROUP_WRITE, { mode: '664', mark: 'Group write added' }),
    permissionExample('Program mode', '<b>755</b> lets everyone run this program and only its owner edit it.', 'chmod 755 deploy.sh', { ...script, mode: '755', mark: 'Program · 755' }),
    permissionExample('Remove a bit', '<b>u-x</b> clears the owner’s execute permission.', 'chmod u-x deploy.sh', { ...script, mode: '655', mark: 'Owner x cleared' }),
    permissionExample('Close other access', '<b>o-rwx</b> removes all permissions for others.', 'chmod o-rwx report.txt', { mode: '660', mark: 'Others · ---' }),
    permissionExample('Set exact bits', '<b>a=r</b> sets each class to read-only.', 'chmod a=r report.txt', { mode: '444', mark: 'Read-only · 444' }),
    permissionExample('Set numeric mode', '<b>640</b> replaces the three permission triplets.', 'chmod 640 report.txt', { mode: '640', mark: 'rw- r-- ---' }),
    ...octal.map(([name, caption, mark]) => permissionExample(name, caption, MODE_REPORT, { mode: '640', mark, output: ['-rw-r----- 640'] })),
    permissionExample('Verify the listing', '<code>ls -l</code> confirms the new <b>symbolic mode</b>.', REPORT_LS, { mode: '640', output: [REPORT_ROW.replace('-rw-r--r--', '-rw-r-----')] }),
    permissionExample('Private key', '<b>600</b> keeps the sample key readable and writable by its owner.', 'chmod 600 lab.key', { target: 'key', mode: '600', mark: 'Key · 600' }),
    permissionExample('Private directory', '<b>700</b> gives the owner access and excludes everyone else.', 'chmod 700 private', { target: 'private', mode: '700', mark: 'Private · 700' }),
    permissionExample('Unsafe recursion', 'In this scratch tree, <b>-R 777</b> grants everyone write access to every entry.', 'chmod -R 777 sandbox-tree', { ...tree, mode: '777', mark: 'Anyone can write', tone: 'amber' }),
    permissionExample('Group write missing', '<b>755</b> closes public write access and also removes group write.', 'chmod 755 sandbox-tree', { ...tree, mode: '755', mark: 'Group write off', tone: 'amber' }),
    permissionExample('Member cannot create', 'Bob cannot create an entry without <b>directory write</b>.', 'touch sandbox-tree/bob.txt', {
      ...tree, mode: '755', user: 'bob', exit: 1, mark: 'Cannot create', output: ["! touch: cannot touch 'sandbox-tree/bob.txt': Permission denied"],
    }),
    permissionExample('Allow team entry edits', '<b>770</b> lets the owner and group create entries.', 'chmod 770 sandbox-tree', { ...tree, mode: '770', mark: 'Team directory' }),
    permissionExample('Tighten the file', '<b>660</b> removes public access and extra execute bits from the data file.', 'chmod 660 sandbox-tree/report.txt', { mode: '660', parent: 'tree', mark: 'Team file' }),
    permissionExample('Verify both modes', '<code>stat</code> confirms <b>770 for the directory and 660 for the report</b>.', 'stat -c "%A %a" sandbox-tree sandbox-tree/report.txt', {
      ...tree, mode: '770', output: ['drwxrwx--- 770', '-rw-rw---- 660'],
    }),
  );
}

function runScript() {
  const script = { target: 'script' };
  const deploy = ['Deploying... done.'];
  return permissionStory('Execute', 'Run a script and diagnose failures', 'technique',
    permissionExample('Found but blocked', 'Bash finds the file and returns <b>126</b> because it cannot execute it.', './deploy.sh', {
      ...script, executable: 'Bash', exit: 126, mark: 'Execute bit missing', output: ['! bash: ./deploy.sh: Permission denied'],
    }),
    permissionExample('Read through Bash', '<code>bash deploy.sh</code> reads the script as <b>input text</b>.', 'bash deploy.sh', { ...script, mark: 'Read allowed', output: deploy }),
    permissionExample('Read the shebang', 'The <b>shebang</b> selects Bash when the script is executed directly.', 'head -n 1 deploy.sh', { ...script, mark: 'Interpreter', output: ['#!/usr/bin/env bash'] }),
    permissionExample('Make it executable', '<b>u+x</b> enables direct execution for the owner.', 'chmod u+x deploy.sh', { ...script, mode: '744', mark: 'Owner can execute' }),
    permissionExample('Run by path', '<b>./</b> explicitly selects the file in the current directory.', './deploy.sh', { ...script, executable: 'Bash', mode: '744', mark: 'Runs directly', output: deploy }),
    permissionExample('Not on PATH', 'Bash returns <b>127</b> because the command name is absent from PATH.', 'deploy.sh', {
      ...script, executable: 'Bash', mode: '744', exit: 127, mark: 'Missing from PATH', output: ['! bash: deploy.sh: command not found'],
    }),
    permissionExample('Use the lab path', 'Adding the trusted lab directory to <b>PATH</b> lets this command run by name.', 'PATH="$PATH:$PWD" deploy.sh', {
      ...script, executable: 'Bash', mode: '744', mark: 'Found by name', output: deploy,
    }),
    permissionExample('Verify lookup', '<code>command -v</code> prints the <b>resolved script path</b>.', 'PATH="$PATH:$PWD" command -v deploy.sh', {
      ...script, executable: 'Bash', mode: '744', output: ['/srv/lesson/deploy.sh'],
    }),
  );
}

function changeOwner() {
  const start = { owner: 'alice:alice' };
  const hasBob = { owner: 'bob:devs', actors: ['bob'], active: 'bob' };
  return permissionStory('chown', 'Change the owner and group of a file', 'technique',
    permissionExample('Group not allowed', 'Alice cannot assign a file to <b>qa</b> because she is outside that group.', 'chgrp qa report.txt', {
      ...start, actors: ['alice'], exit: 1, mark: 'Alice is outside qa', output: ["! chgrp: changing group of 'report.txt': Operation not permitted"],
    }),
    permissionExample('Owner transfer denied', 'Giving the file to Bob requires <b>privileged ownership changes</b>.', 'chown bob report.txt', {
      ...start, actors: ['alice'], exit: 1, mark: 'Transfer denied', output: ["! chown: changing ownership of 'report.txt': Operation not permitted"],
    }),
    permissionExample('Transfer the owner', '<code>sudo chown bob</code> makes <b>Bob</b> the owner and keeps the original group.', 'sudo chown bob report.txt', {
      ...hasBob, owner: 'bob:alice', mark: 'Owner: bob',
    }),
    permissionExample('Set both fields', '<b>bob:devs</b> specifies the owner and group in one command.', 'sudo chown bob:devs report.txt', { ...hasBob, mark: 'bob : devs' }),
    permissionExample('Allowed group change', 'Bob owns the file and can assign it to <b>his own group</b>.', 'chgrp bob report.txt', { ...hasBob, owner: 'bob:bob', user: 'bob', mark: 'Group: bob' }),
    permissionExample('Set only the group', 'The leading colon in <b>:devs</b> keeps Bob as owner and sets the group.', 'sudo chown :devs report.txt', { ...hasBob, mark: 'Group: devs' }),
    permissionExample('Use chgrp', '<code>chgrp</code> explicitly targets <b>only group ownership</b>.', 'sudo chgrp devs report.txt', { ...hasBob, mark: 'Owner stays Bob' }),
    permissionExample('Change a tree', '<b>-R</b> applies the ownership change to the scratch directory and its descendants.', 'sudo chown -R bob:devs sandbox-tree', {
      target: 'tree', child: 'report', mode: '755', owner: 'bob:devs', mark: 'Tree reassigned',
    }),
    permissionExample('Verify metadata', '<code>stat</code> confirms <b>owner and group</b> on the file and the tree.', 'stat -c "%A %a %U:%G" report.txt sandbox-tree sandbox-tree/report.txt', {
      ...hasBob, output: ['-rw-r--r-- 644 bob:devs', 'drwxr-xr-x 755 bob:devs', '-rw-r--r-- 644 bob:devs'],
    }),
  );
}

const MASK_DEFAULTS = 'stat -c "%A %a %n" new.txt newdir';
const SETUID_SCAN = 'find / -perm -4000 2>/dev/null';
function permissionDefaults() {
  const regular = { owner: 'alice:alice', labels: { report: 'new.txt' } };
  const directory = { target: 'private', mode: '755', owner: 'alice:alice', labels: { private: 'newdir' } };
  const defaults = ['-rw-r--r-- 644 new.txt', 'drwxr-xr-x 755 newdir'];
  const maskDigits = [
    ['Owner mask', 'The owner’s <b>0</b> clears no bits, so file digit 6 and directory digit 7 remain.', 'Owner · 6 / 7'],
    ['Group mask', 'The group’s <b>2</b> clears write, giving file digit 4 and directory digit 5.', 'Group · 4 / 5'],
    ['Other mask', 'The other class also clears <b>write</b>, giving file digit 4 and directory digit 5.', 'Others · 4 / 5'],
  ];
  return permissionStory('umask', 'Set defaults and read special bits', 'insight',
    permissionExample('Invalid mask', 'Bash rejects <b>8 and 9</b> because octal digits run from 0 through 7.', 'umask 089', {
      exit: 1, mark: 'Invalid octal', output: ['! bash: umask: 089: octal number out of range'],
    }),
    permissionExample('Read the default mask', '<code>umask</code> prints <b>0022</b> for the current shell.', 'umask', { mark: 'Mask · 0022', output: ['0022'] }),
    permissionExample('Create a file', '<code>touch</code> requests <b>666</b> and the masked file gets 644.', 'touch new.txt', { ...regular, mark: 'File · 644' }),
    permissionExample('Create a directory', '<code>mkdir</code> requests <b>777</b> and the masked directory gets 755.', 'mkdir newdir', { ...directory, mark: 'Directory · 755' }),
    ...maskDigits.map(([name, caption, mark]) => permissionExample(name, caption, MASK_DEFAULTS, {
      ...regular, mark, output: defaults,
    })),
    permissionExample('Choose private defaults', '<b>077</b> clears all requested group and other bits on new entries.', 'umask 077', { ...regular, mark: 'New mask · 077' }),
    permissionExample('Verify a private file', 'A new file under mask 077 has mode <b>600</b>.', 'touch private.txt; stat -c "%A %a" private.txt', {
      ...regular, mode: '600', labels: { report: 'private.txt' }, output: ['-rw------- 600'], mark: 'Private · 600',
    }),
    permissionExample('Choose team defaults', '<b>002</b> keeps new files writable by their group.', 'umask 002', {
      ...regular, mode: '600', labels: { report: 'private.txt' }, mark: 'New mask · 002',
    }),
    permissionExample('Verify a team file', 'The new file keeps group write and gets mode <b>664</b>.', 'touch team.txt; stat -c "%A %a" team.txt', {
      ...regular, mode: '664', labels: { report: 'team.txt' }, output: ['-rw-rw-r-- 664'], mark: 'Group write on',
    }),
    permissionExample('Setuid', 'The <b>setuid</b> bit lets this installed program run with the file owner’s effective ID.', 'stat -c "%A %a %n" /usr/bin/passwd', {
      target: 'passwdBin', mode: '4755', owner: 'root:root', mark: 'Setuid · 4755', output: ['-rwsr-xr-x 4755 /usr/bin/passwd'],
    }),
    permissionExample('Setgid directory', 'The <b>setgid</b> bit makes children inherit the project directory’s group.', 'sudo chmod 2775 /srv/project; stat -c "%A %a %n" /srv/project', {
      target: 'proj', mode: '2775', owner: 'root:devs', mark: 'Setgid · 2775', output: ['drwxrwsr-x 2775 /srv/project'],
    }),
    permissionExample('Sticky directory', 'The <b>sticky bit</b> limits who can delete entries.', 'stat -c "%A %a %n" /tmp', {
      target: 'tmp', mode: '1777', owner: 'root:root', mark: 'Sticky · 1777', output: ['drwxrwxrwt 1777 /tmp'],
    }),
    permissionExample('Scan for setuid', 'A <b>process path</b> vanishes, so the scan exits 1.', SETUID_SCAN, {
      target: 'passwdBin', mode: '4755', owner: 'root:root', user: 'root', exit: 1, mark: 'Partial scan',
      output: ['# Selected result', '/usr/bin/passwd'],
    }),
    permissionExample('Verify the installed binary', '<code>find -perm -4000</code> finds the <b>setuid bit</b> on passwd.', 'find /usr/bin -perm -4000 -name passwd', {
      target: 'passwdBin', mode: '4755', owner: 'root:root', output: ['/usr/bin/passwd'], mark: 'Setuid verified',
    }),
  );
}

function recapPermissions() {
  const parent = { target: 'proj', mode: '740' };
  const path = { parent: 'proj' };
  return permissionStory('Recap', 'Debug a permission error in three checks', 'recap',
    permissionExample('Parent blocks access', 'Bob’s read fails because a <b>parent directory</b> lacks group search permission.', `cat ${REPORT_PATH}`, {
      ...parent, user: 'bob', exit: 1, mark: 'Parent lacks x', output: [`! cat: ${REPORT_PATH}: Permission denied`],
    }),
    permissionExample('Open the path', '<b>g+x</b> lets devs traverse the project directory.', SEARCH_PROJECT, { ...parent, mode: '750', mark: 'Group can search' }),
    permissionExample('Create the file', 'With mask 022, a <b>new report</b> starts at 644.', `umask 022; touch ${REPORT_PATH}`, { ...path, mark: 'Default · 644' }),
    permissionExample('Grant team edits', '<b>g+w</b> gives devs write permission on the report.', `chmod g+w ${REPORT_PATH}`, { ...path, mode: '664', mark: 'Group write on' }),
    permissionExample('Transfer ownership', '<code>chown</code> makes <b>Bob</b> the owner and keeps devs as the group.', `sudo chown bob:devs ${REPORT_PATH}`, { ...path, mode: '664', owner: 'bob:devs', mark: 'Owner: bob' }),
    permissionExample('Add execute', 'Bob uses <b>u+x</b> to add execute permission for the file’s owner.', `chmod u+x ${REPORT_PATH}`, { ...path, mode: '764', owner: 'bob:devs', user: 'bob', mark: 'Owner execute on' }),
    permissionExample('Who am I?', 'Check the current <b>UID and groups</b> with <code>id</code>.', 'id', { ...path, mode: '764', owner: 'bob:devs', user: 'bob', output: [ID_BOB], mark: 'Bob owns it' }),
    permissionExample('What are the bits?', 'Read the file’s <b>mode and ownership</b> with <code>ls -l</code>.', `ls -l ${REPORT_PATH}`, {
      ...path, mode: '764', owner: 'bob:devs', user: 'bob', output: ['# Selected columns: mode, owner, group', '-rwxrw-r--  bob  devs'], mark: 'Owner · rwx',
    }),
    permissionExample('Can I reach it?', '<code>namei -l</code> checks the <b>mode of every parent</b> in the path.', `namei -l ${REPORT_PATH}`, {
      ...path, mode: '764', owner: 'bob:devs', user: 'bob', mark: 'Full path checked',
      output: [`f: ${REPORT_PATH}`, 'dr-xr-xr-x root  root /', 'drwxr-xr-x root  root srv', 'drwxr-x--- alice devs project', '-rwxrw-r-- bob   devs report.txt'],
    }),
  );
}

const permissionSteps = withGuides('permissions', [
  readPermissions(), traceDenial(), changeMode(), runScript(), changeOwner(), permissionDefaults(), recapPermissions(),
]);

export default {
  // ------------------------------------------------------------------ 4. User Management
  users: {
    diagram: 'landscape',
    gridFade: true,
    subtitle: 'Create, change, lock and remove user accounts and see where Linux keeps them.',
    minutes: 10, level: 'Beginner',
    metrics: [
      { id: 'user', label: 'Current user', icon: 'user' },
      { id: 'cmd', label: 'Last command', icon: 'terminal' },
      { id: 'exit', label: 'Exit code', icon: 'check' },
      { id: 'detail', label: 'Account detail', icon: 'list' },
    ],
    legend: LEGEND,
    nodes: userNodes,
    learn: [
      { text: 'Where accounts live: /etc/passwd and /etc/shadow', at: 0 },
      { text: 'useradd and passwd', at: 1 },
      { text: 'usermod to change accounts', at: 3 },
      { text: 'Locking and userdel', at: 4 },
    ],
    steps: userSteps,
  },

  // ------------------------------------------------------------------ 5. Group Management
  groups: {
    diagram: 'landscape',
    gridFade: true,
    subtitle: 'Create groups, manage memberships and share files through group permissions.',
    minutes: 12, level: 'Beginner',
    metrics: [
      { id: 'user', label: 'Current user', icon: 'user' },
      { id: 'cmd', label: 'Last command', icon: 'terminal' },
      { id: 'exit', label: 'Exit code', icon: 'check' },
      { id: 'detail', label: 'Group detail', icon: 'users' },
    ],
    legend: LEGEND,
    nodes: groupNodes,
    learn: [
      { text: 'Recognize primary and supplementary groups', at: 0 },
      { text: 'Create local and system groups', at: 1 },
      { text: 'Append, remove, and verify membership', at: 2 },
      { text: 'Rename or renumber and repair file ownership', at: 3 },
      { text: 'Share a directory and verify group inheritance', at: 4 },
      { text: 'Remove a group after reviewing its ownership', at: 5 },
      { text: 'Follow the whole group lifecycle', at: 6 },
    ],
    steps: groupSteps,
  },

  // ------------------------------------------------------------------ 6. File Permissions
  permissions: {
    diagram: 'landscape',
    gridFade: true,
    subtitle: 'Read, diagnose and change permissions on files and directories.',
    minutes: 15, level: 'Beginner',
    metrics: [
      { id: 'mode', label: 'Mode', icon: 'lock' },
      { id: 'octal', label: 'Octal', icon: 'hash' },
      { id: 'owner', label: 'Owner:group', icon: 'user' },
      { id: 'exit', label: 'Exit code', icon: 'check' },
    ],
    legend: LEGEND,
    nodes: permissionNodes,
    learn: [
      { text: 'Reading rwx for owner, group and others', at: 0 },
      { text: 'chmod with letters and numbers', at: 2 },
      { text: 'chown and chgrp', at: 4 },
      { text: 'umask defaults and special bits', at: 5 },
    ],
    steps: permissionSteps,
  },
};

// These examples name their prerequisites in the course text. Seed only the
// referenced objects, with empty content when the course gives no sample data.
const account = (name, uid, details) => ({
  uid, group: name, home: '/home/' + name, shell: '/bin/bash', createHome: true, ...details,
});
const accounts = {
  alice: account('alice', 1001, { password: true, groups: ['developers'] }),
  bob: account('bob', 1002, { password: true }),
  developer1: account('developer1', 1003, { password: true }),
  appadmin: account('appadmin', 1500),
  deployer: account('deployer', 1004, { home: '/srv/home/deployer' }),
  charlie: account('charlie', 1005),
  deploy: account('deploy', 1006),
  appsvc: account('appsvc', 999, { shell: '/usr/sbin/nologin', createHome: false }),
  myapp: account('myapp', 998, { shell: '/usr/sbin/nologin', createHome: false }),
};
const groups = { developers: 2000, engineering: 2001 };
const home = '/home/alex/';
const emptyHome = (names) => Object.fromEntries(names.map((name) => [home + name, '']));
const files = {
  ...emptyHome(['report.txt', 'app.log', 'source.txt', 'config.txt', 'file1.txt', 'file2.txt',
    'oldname.txt', 'file.txt', 'config.yaml', 'private.key', 'deploy.sh', 'shared.txt', 'secret.txt',
    'public.txt', 'app.py', 'project.txt', 'important.conf', 'audit.log', 'original.txt']),
  [home + 'source-directory']: null,
  [home + 'source']: null,
  [home + 'source/file']: '',
  [home + 'old-project']: null,
  [home + 'empty-directory']: null,
  [home + 'directory-name']: null,
  [home + 'private-directory']: null,
  '/srv/myapp': [null, 'root'],
  '/srv/team-project': [null, 'root'],
  '/srv/projects/webapp': [null, 'root', 'rwxrws---', 'developers'],
  '/var/lib/myapp': [null, 'root'],
  '/var/lib/myapp/uploads': [null, 'myapp'],
  '/var/log/example.log': ['', 'root'],
  '/etc/myapp': [null, 'root'],
  '/etc/logrotate.d': [null, 'root'],
  '/usr/bin/python3': ['', 'root', 'rwxr-xr-x'],
  '/tmp/myapp-test': [null, 'alex'],
};
const readOnly = new Set(['ls', 'cat', 'head', 'tail', 'stat', 'wc', 'lsattr', 'du', 'find', 'cd', 'df', 'dir', 'readlink']);
const namedSource = new Set(['cp', 'mv', 'rsync', 'ln']);
const remove = new Set(['rm', 'rmdir', 'chattr']);
const accountReaders = new Set(['id', 'groups', 'getent', 'passwd', 'chage', 'usermod', 'userdel', 'gpasswd', 'groupmod', 'groupdel', 'su', 'pgrep']);
const optionValues = new Set(['-n', '-d', '-c', '-g', '-G', '-M', '-m', '-W', '-I', '-E', '-L', '-s', '-t', '-u']);
const normalize = (path) => path.startsWith('~/') ? home + path.slice(2) : path.startsWith('/') ? path : home + path;
function knownPaths(command, args) {
  const values = [];
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--') continue;
    if (optionValues.has(arg) && /^(?:head|tail|stat)$/.test(command)) { i++; continue; }
    if (!arg.startsWith('-') && (arg.startsWith('/') || arg.startsWith('~/') || /^[\w.-]+(?:\/[\w.-]+)*\/?$/.test(arg))) values.push(arg);
  }
  if (namedSource.has(command)) values.pop();
  if (command === 'find') values.splice(1);
  return values.map((value) => normalize(value.replace(/\/$/, '')));
}
export function theoryFixtures(module, argv) {
  const privileged = argv[0] === 'sudo';
  const [command, ...args] = privileged ? argv.slice(1) : argv;
  const fixtures = { files: {}, accounts: {}, groups: {} };
  if ([1, 2, 3, 8, 9].includes(module) && (readOnly.has(command) || namedSource.has(command) ||
      remove.has(command) || ['chmod', 'chown', 'chgrp'].includes(command))) {
    for (const path of knownPaths(command, args)) {
      if (Object.hasOwn(files, path)) fixtures.files[path] = files[path];
      if (/^\/home\/[^/]+$/.test(path) || path.startsWith('/home/alice/')) {
        const name = path.split('/')[2];
        if (accounts[name]) fixtures.accounts[name] = accounts[name];
      }
    }
  }
  if ([1, 3, 8].includes(module) && (accountReaders.has(command) || ['chown', 'chgrp', 'install'].includes(command))) {
    for (const name of args.flatMap((arg) => arg.split(/[:,]/))) {
      if (accounts[name] && !(command === 'getent' && args[0] === 'group')) {
        fixtures.accounts[name] = accounts[name];
      }
      if (Object.hasOwn(groups, name) && !(command === 'groupmod' && args[1] === name)) fixtures.groups[name] = groups[name];
    }
    if (fixtures.accounts.alice) fixtures.groups.developers = groups.developers;
    // The source's login shell example starts from a non-login shell.
    if (command === 'usermod' && args.includes('-s') && fixtures.accounts.developer1) {
      fixtures.accounts.developer1 = { ...fixtures.accounts.developer1, shell: '/usr/sbin/nologin' };
    }
    if (command === 'passwd' && args.includes('-u')) {
      const name = args.at(-1);
      if (fixtures.accounts[name]) fixtures.accounts[name] = { ...fixtures.accounts[name], locked: true };
    }
  }
  if (module === 4 && ['kill', 'renice'].includes(command) && args.includes('1234')) {
    fixtures.processes = { 1: { name: 'systemd', user: 'root', nice: 0 }, 1234: { name: 'myworker', user: 'alex', nice: 0, stopped: args.some((arg) => /^-(?:CONT|18)$/.test(arg)) } };
  }
  return Object.keys(fixtures.files).length || Object.keys(fixtures.accounts).length ||
    Object.keys(fixtures.groups).length || fixtures.processes ? fixtures : null;
}

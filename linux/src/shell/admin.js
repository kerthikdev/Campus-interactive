import { installSystemCommands } from './system.js';
import { installFileCommands } from './files.js';
import { installMachineCommands } from './machine.js';
import { installDiskCommands } from './disks.js';
import { installFilesystemCommands } from './filesystems.js';

const accountName = /^[a-zA-Z_][\w.-]*\$?$/;
const userOptions = {
  'create-home': 'm', 'no-create-home': 'M', 'home-dir': 'd', shell: 's', system: 'r',
  'user-group': 'U', uid: 'u', gid: 'g', groups: 'G', comment: 'c', expiredate: 'e',
  append: 'a', 'move-home': 'm', login: 'l', lock: 'L', unlock: 'U',
};
function parse(args, takesValue, longOptions = {}) {
  const options = Object.create(null), operands = [];
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--') { operands.push(...args.slice(i + 1)); break; }
    if (arg.startsWith('--')) {
      const [name, inline] = arg.slice(2).split(/=(.*)/s);
      const flag = longOptions[name];
      if (!flag) return [null, operands];
      const value = takesValue.has(flag) ? inline ?? args[++i] : true;
      if (value == null) return [null, operands];
      options[flag] = value;
      continue;
    }
    if (!/^-[a-zA-Z]/.test(arg)) { operands.push(arg); continue; }
    for (let j = 1; j < arg.length; j++) {
      const flag = arg[j];
      if (takesValue.has(flag)) {
        options[flag] = arg.slice(j + 1) || args[++i];
        if (options[flag] == null) return [null, operands];
        break;
      }
      options[flag] = true;
    }
  }
  return [options, operands];
}

const toTable = (entries) => Object.assign(Object.create(null), entries);
const pathBase = (name) => name.slice(name.lastIndexOf('/') + 1);

export function installPracticeCommands(context) {
  const { S, fixtures, commands, path, node, lookup, dir, file, ok, fail, applyMode, canWrite, canTraverse, inode, linkCount, uidOf, gidOf, displayOwner, displayGroup, owns } = context;
  S.user = fixtures.user ?? 'alex';
  S.timezone = fixtures.timezone ?? 'UTC';
  S.ntpEnabled = Boolean(fixtures.ntpEnabled);
  S.ntpSynchronized = Boolean(fixtures.ntpSynchronized);
  S.events = [];
  S.guided = Object.create(null);
  S.devices = Object.create(null);
  S.umask = 0o022;
  S.passwordDays=Object.create(null);
  S.accounts = toTable({
    root: { uid: 0, group: 'root', groups: [], home: '/root', shell: '/bin/bash' },
    alex: { uid: 1000, group: 'alex', groups: ['sudo'], home: '/home/alex', shell: '/bin/bash', comment: 'Alex', password: true },
    'www-data': { uid: 33, group: 'www-data', groups: [], home: '/var/www', shell: '/usr/sbin/nologin' },
  });
  S.groups = toTable({ root: 0, alex: 1000, sudo: 27, 'www-data': 33 });
  const updateIdentity = (name) => {
    S.user = name;
    const { group, groups } = S.accounts[name];
    S.sessionGroups = [group, ...groups];
    Object.assign(S.env, { USER: name, HOME: S.accounts[name].home, SHELL: S.accounts[name].shell });
  };
  const seed = (absolute, entry) => {
    let current = S.fs;
    const parts = absolute.split('/').filter(Boolean);
    for (const part of parts.slice(0, -1)) {
      if (!Object.hasOwn(current.children, part)) current.children[part] = dir({}, 'rwxr-xr-x', 'root');
      current = current.children[part];
    }
    if (parts.length) current.children[parts.at(-1)] = entry;
  };
  for (const [name, data] of Object.entries(fixtures.accounts ?? {})) {
    S.accounts[name] = { groups: [], ...data };
    S.groups[data.group] ??= data.uid;
    if (data.createHome) seed(data.home, dir({}, 'rwxr-x---', name));
  }
  Object.assign(S.groups, fixtures.groups);
  seed('/root', dir({}, 'rwx------', 'root'));
  seed('/srv', dir({}, 'rwxr-xr-x', 'root'));
  seed('/etc/skel', dir({ '.profile': file('# Default login profile\n', 'rw-r--r--', 'root'),
    '.bashrc': file('# User Bash settings\n', 'rw-r--r--', 'root') }, 'rwxr-xr-x', 'root'));
  seed('/etc/login.defs', file('UID_MIN 1000\nUID_MAX 60000\nSYS_UID_MIN 100\nSYS_UID_MAX 999\n', 'rw-r--r--', 'root'));
  seed('/etc/sudoers', file('root ALL=(ALL:ALL) ALL\n%sudo ALL=(ALL:ALL) ALL\n', 'r--r-----', 'root'));
  for (const [name, entry] of Object.entries(fixtures.files ?? {})) {
    const [content, owner = 'alex', mode, group = owner] = Array.isArray(entry) ? entry : [entry];
    seed(name, { ...(content === null ? dir({}, mode, owner) : file(content, mode, owner)), group });
  }
  for (const [name, target] of Object.entries(fixtures.links ?? {})) {
    const parent = name.slice(0, name.lastIndexOf('/')) || '/';
    const targetPath = path(target.startsWith('/') ? target : parent + '/' + target);
    seed(name, { ...file(target, 'rwxrwxrwx'), type: 'link', targetPath });
  }
  updateIdentity(S.user);
  S.cwd = fixtures.cwd ?? S.env.HOME;

  const passwdLine = (name, a) => [name, 'x', a.uid, S.groups[a.group], a.comment ?? '', a.home, a.shell].join(':');
  const members = (group) => Object.keys(S.accounts).filter((name) => S.accounts[name].groups.includes(group));
  const groupLine = (name, gid) => [name, 'x', gid, members(name).join(',')].join(':');
  const passwordStatus = (a) => a.locked || !a.password ? 'L' : 'P';
  const shadowLine = (name, a) => {
    const password = a.password ? '$simulated$' : '';
    return [name, a.locked || !password ? '!' + password : password, a.expired ? 0 : (S.passwordDays[name]??a.lastPasswordDay??passwordDay), a.min ?? 0, a.max ?? 99999, a.warn ?? 7, a.inactive ?? '', dateDays(a.expires) ?? '', ''].join(':');
  };
  function sync() {
    const sources = {
      passwd: Object.entries(S.accounts).map(([name, a]) => passwdLine(name, a)),
      shadow: Object.entries(S.accounts).map(([name, a]) => shadowLine(name, a)),
      group: Object.entries(S.groups).map(([name, gid]) => groupLine(name, gid)),
      gshadow: Object.keys(S.groups).map((name) => `${name}:!::${members(name).join(',')}`),
    };
    for (const [name, lines] of Object.entries(sources)) {
      const hidden = name.endsWith('shadow');
      seed('/etc/' + name, { ...file(lines.join('\n') + '\n', hidden ? 'rw-r-----' : 'rw-r--r--', 'root'), group: hidden ? 'shadow' : 'root' });
    }
  }
  const nextId = (ids, system = false) => {
    let id = system ? 999 : 1000;
    const used = new Set(ids);
    while (used.has(id)) id += system ? -1 : 1;
    return id;
  };
  const missing = (cmd, name, type = 'user') => fail(`${cmd}: ${type} '${name}' does not exist`, 6);
  const rootOnly = (cmd, callback) => (args, stdin) => {
    if (S.user !== 'root') return fail(`${cmd}: Permission denied.`);
    const result = callback(args, stdin);
    if (result.code === 0) sync();
    return result;
  };
  const invokingUsers=[];
  const temporaryUser = (name, callback) => {
    const previous = S.user;
    const groups = S.sessionGroups;
    invokingUsers.push(previous);
    updateIdentity(name);
    try { return callback(); } finally { invokingUsers.pop(); updateIdentity(previous); S.sessionGroups = groups; }
  };
  const walkFiles=(callback,entry=S.fs,absolute='/')=>{
    callback(entry,absolute);
    for(const [key,child] of Object.entries(entry.children??{})) walkFiles(callback,child,absolute.replace(/\/$/,'')+'/'+key);
  };
  const orphanGroup=(name)=>{
    const gid=S.groups[name];
    walkFiles(entry=>{if((entry.group??entry.owner)===name) entry.group=String(gid);});
  };
  const activeUser=name=>invokingUsers.includes(name)||S.previousUser===name||S.user===name;
  const dateDays=value=>{
    if(value===undefined||value===null||value===''||value==='-1') return null;
    if(/^\d+$/.test(String(value))) return Number(value);
    const date=Date.parse(value+'T00:00:00Z'); return Number.isNaN(date)?null:Math.floor(date/86400000);
  };
  const formatDay=value=> value===null?'never':new Date(value*86400000).toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'2-digit',year:'numeric'});
  const labToday=Math.floor(Date.parse('2026-11-25T00:00:00Z')/86400000);
  const passwordDay=Math.floor(Date.parse('2026-11-22T00:00:00Z')/86400000);
  const runAs = (name, argv, stdin) => {
    if (!S.accounts[name]) return missing('sudo', name);
    const [command, ...args] = argv;
    if (!Object.hasOwn(commands, command)) return fail(`sudo: ${command}: command not found`, 127);
    return temporaryUser(name, () => commands[command](args, stdin));
  };
  const changeOwner = (argv, groupOnly) => {
    const cmd = groupOnly ? 'chgrp' : 'chown';
    const recursive = argv.includes('-R');
    const [spec, ...paths] = argv.filter((arg) => arg !== '-R');
    if (!paths.length) return fail(`${cmd}: missing operand`);
    const [name, group] = groupOnly ? ['', spec] : spec.split(':');
    if (name && !S.accounts[name]) return fail(`${cmd}: invalid user: ‘${name}’`);
    if (group && S.groups[group] == null) return fail(`${cmd}: invalid group: ‘${group}’`);
    const change = (entry) => {
      if (name) entry.owner = name;
      if (group) entry.group = group;
      if (recursive && entry.type === 'dir') Object.values(entry.children).forEach(change);
    };
    for (const target of paths) {
      const entry = node(target);
      if (!entry) return fail(`${cmd}: cannot access '${target}': No such file or directory`);
      const own = S.accounts[S.user];
      if (!canTraverse(path(target)) || S.user !== 'root' && (!owns(entry) || name || !S.sessionGroups.includes(group))) {
        return fail(`${cmd}: changing ownership of '${target}': Operation not permitted`);
      }
      change(entry);
    }
    return ok();
  };

  Object.assign(commands, {
    help: () => ok('Linux practice shell. Try pwd, ls, mkdir, id or help.\nPipes and redirects operate on this lab only. Use ↑/↓ for history.'),
    whoami: () => ok(S.user),
    hostname: () => ok(node('/etc/hostname')?.content.trim() || 'web01'),
    hostnamectl: ([action, name]) => {
      if (!action || action === 'status') return ok(`Static hostname: ${node('/etc/hostname')?.content.trim() || 'web01'}\nOperating System: Ubuntu 24.04 LTS\nKernel: Linux 6.8.0-45-generic`);
      if (action === 'hostname' && !name) return commands.hostname();
      if (!['hostname', 'set-hostname'].includes(action) || !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(name ?? '')) {
        return fail('hostnamectl: expected set-hostname NAME', 2);
      }
      if (S.user !== 'root') return fail('Could not set hostname: Access denied');
      seed('/etc/hostname', file(name + '\n', 'rw-r--r--', 'root'));
      return ok();
    },
    timedatectl: (args) => {
      const [action, property] = args;
      if (action === 'show') {
        const key = args[args.indexOf('-p') + 1];
        const values = { Timezone: S.timezone, NTP: S.ntpEnabled ? 'yes' : 'no', NTPSynchronized: S.ntpSynchronized ? 'yes' : 'no' };
        if (!key || !Object.hasOwn(values, key)) return fail('timedatectl: use show -p Timezone|NTP|NTPSynchronized --value', 2);
        return ok(args.includes('--value') ? values[key] : `${key}=${values[key]}`);
      }
      if (action === 'set-timezone') {
        const zone = args[1];
        if (S.user !== 'root') return fail('Failed to set time zone: Access denied');
        if (!zone || !node('/usr/share/zoneinfo/' + zone)) return fail(`Failed to set time zone: Invalid time zone '${zone ?? ''}'`, 1);
        S.timezone = zone;
        seed('/etc/timezone', file(zone + '\n', 'rw-r--r--', 'root'));
        seed('/etc/localtime', { ...file('/usr/share/zoneinfo/' + zone, 'rwxrwxrwx', 'root'), type: 'link', targetPath: '/usr/share/zoneinfo/' + zone });
        return ok();
      }
      if (action === 'set-ntp') {
        if (S.user !== 'root') return fail('Failed to set ntp: Access denied');
        const enabled = args[1] === 'true';
        if (!['true', 'false'].includes(args[1])) return fail('timedatectl: set-ntp expects true or false', 2);
        S.ntpEnabled = enabled;
        S.ntpSynchronized = enabled;
        return ok();
      }
      if (!action || action === 'status') return ok(`Local time: Wed 2026-11-25 14:30:00 ${S.timezone}\nTime zone: ${S.timezone}\nSystem clock synchronized: ${S.ntpSynchronized ? 'yes' : 'no'}\nNTP service: ${S.ntpEnabled ? 'active' : 'inactive'}`);
      return fail('timedatectl: supported actions are status, show, set-timezone and set-ntp', 2);
    },
    printenv: ([key]) => key ? Object.hasOwn(S.env, key) ? ok(S.env[key]) : fail('') : commands.env(),
    true: () => ok(),
    false: () => fail(''),
    date: () => ok('Wed Nov 25 09:00:00 UTC 2026'),
    id: (args) => {
      const name = args.find((arg) => !arg.startsWith('-')) ?? S.user;
      const a = S.accounts[name];
      if (!a) return fail(`id: ‘${name}’: no such user`);
      const gs = args.some((arg) => !arg.startsWith('-')) ? [a.group, ...a.groups] : S.sessionGroups;
      const group = gs[0];
      const flags=new Set(args.filter(arg=>arg.startsWith('-')).flatMap(arg=>[...arg.slice(1)]));
      if([...flags].some(flag=>!'ugGn'.includes(flag))) return fail('id: unsupported option',2);
      if(flags.has('u')) return ok(flags.has('n')?name:String(a.uid));
      if(flags.has('g')) return ok(flags.has('n')?displayGroup(group):String(gidOf(group)));
      if(flags.has('G')) return ok(gs.map(g=>flags.has('n')?displayGroup(g):String(gidOf(g))).join(' '));
      if(flags.has('n')) return fail('id: cannot print only names in default format',2);
      return ok(`uid=${a.uid}(${name}) gid=${gidOf(group)}(${displayGroup(group)}) groups=${gs.map(g=>`${gidOf(g)}(${displayGroup(g)})`).join(',')}`);
    },
    groups: ([name]) => {
      const a = S.accounts[name ?? S.user];
      return a ? ok((name ? name + ' : ' + [a.group, ...a.groups].join(' ') : S.sessionGroups.join(' '))) : fail(`groups: ‘${name}’: no such user`);
    },
    getent: ([db, key]) => {
      if(db==='shadow'&&S.user!=='root')return fail('',2);
      const table = db === 'passwd'||db==='shadow' ? S.accounts : db === 'group' ? S.groups : null;
      if (!table) return fail(`Unknown database: ${db}`);
      const format = db === 'passwd' ? passwdLine : db==='shadow'?shadowLine:groupLine;
      if (key == null) return ok(Object.entries(table).map(([name, item]) => format(name, item)).join('\n'));
      const found = Object.hasOwn(table, key) ? key : Object.keys(table).find((name) => String(table[name]?.uid ?? table[name]) === key);
      return found ? ok(format(found, table[found])) : fail('', 2);
    },
    useradd: rootOnly('useradd', (args) => {
      const [o, [name]] = parse(args, new Set(['u', 'g', 'G', 'd', 's', 'c', 'e']), userOptions);
      if (!o || Object.keys(o).some((key) => !'ugGdscermMU'.includes(key))) return fail('useradd: invalid option or missing argument', 2);
      if (!accountName.test(name ?? '')) return fail('useradd: invalid user name', 3);
      if (S.accounts[name]) return fail(`useradd: user '${name}' already exists`, 9);
      const uid = o.u == null ? nextId(Object.values(S.accounts).map((a) => a.uid), o.r) : Number(o.u);
      if (!Number.isInteger(uid) || uid < 0) return fail(`useradd: invalid user ID '${o.u}'`, 3);
      if (Object.values(S.accounts).some((a) => a.uid === uid)) return fail(`useradd: UID ${uid} is not unique`, 4);
      const group = o.g ?? name, groups = o.G ? o.G.split(',') : [];
      if (o.g && S.groups[o.g] == null) return missing('useradd', o.g, 'group');
      for (const g of groups) if (S.groups[g] == null) return missing('useradd', g, 'group');
      S.groups[group] ??= nextId(Object.values(S.groups), o.r);
      const home = o.d ?? `/home/${name}`, shell = o.s ?? '/bin/sh';
      S.accounts[name] = { uid, group, groups, home, shell, comment: o.c, expires: o.e };
      if (o.m && !o.M && !lookup(S.fs, home)) {
        const fromSkeleton = (entry) => ({ ...entry, owner: name, group,
          ...(entry.children ? { children: Object.fromEntries(Object.entries(entry.children).map(([key, child]) => [key, fromSkeleton(child)])) } : {}) });
        const children = fromSkeleton(node('/etc/skel')).children;
        seed(home, { ...dir(children, 'rwxr-x---', name), group });
      }
      return ok();
    }),
    adduser: rootOnly('adduser', ([name, ...rest]) => {
      if (!name || rest.length) return fail('Usage: adduser USER');
      return commands.useradd(['-m', '-s', '/bin/bash', name]);
    }),
    newgrp: ([group]) => {
      group ||= S.accounts[S.user].group;
      const available = [S.accounts[S.user].group, ...S.accounts[S.user].groups];
      if (!available.includes(group) || S.groups[group] === undefined) return fail(`newgrp: ${group}: permission denied`);
      S.previousSession = { user: S.user, groups: S.sessionGroups, cwd: S.cwd };
      S.sessionGroups = [group, ...available.filter((entry) => entry !== group)];
      return ok();
    },
    who: () => ok('alex     pts/0        2026-11-25 08:00 (192.0.2.12)'),
    w: () => ok(' 09:41:02 up 12 days,  3:07,  1 user,  load average: 0.21, 0.34, 0.30\nUSER     TTY      FROM             LOGIN@   IDLE   WHAT\nalex     pts/0    192.0.2.12       08:00    0.00s  -bash'),
    last: () => ok('alex     pts/0        192.0.2.12       Wed Nov 25 08:00   still logged in\nalex     pts/0        192.0.2.12       Tue Nov 24 08:00 - 08:27  (00:27)'),
    visudo: rootOnly('visudo', ([mode, option, name]) => {
      if (mode !== '-c' || option && option !== '-f') return fail('Usage: visudo -c [-f path]');
      const target = name || '/etc/sudoers', entry = node(target);
      if (!entry || entry.type !== 'file') return fail(`visudo: ${target}: No such file or directory`);
      const invalid = entry.content.split('\n').findIndex((line) => line.trim() && !line.trim().startsWith('#') &&
        !/^%?[\w.-]+\s+ALL\s*=\s*\([\w: -]+\)\s+(?:ALL|\/[\w /.-]+)\s*$/.test(line));
      return invalid >= 0 ? fail(`${target}:${invalid + 1}: syntax error`) : ok(`${target}: parsed OK`);
    }),
    usermod: rootOnly('usermod', (args) => {
      const [o, [name]] = parse(args, new Set(['u', 'g', 'G', 'd', 's', 'c', 'e', 'l']), userOptions);
      if (!o || Object.keys(o).some((key) => !'ugGdscelaLmU'.includes(key))) return fail('usermod: invalid option or missing argument', 2);
      const a = S.accounts[name];
      if (!a) return missing('usermod', name);
      if (o.g && S.groups[o.g] == null) return missing('usermod', o.g, 'group');
      const groups = o.G == null ? null : o.G ? o.G.split(',') : [];
      for (const g of groups ?? []) if (S.groups[g] == null) return missing('usermod', g, 'group');
      if (o.l && (!accountName.test(o.l) || S.accounts[o.l])) return fail(`usermod: user '${o.l}' already exists or is invalid`, 9);
      if ((o.l||o.u||o.d&&o.m)&&activeUser(name)) return fail(`usermod: user ${name} is currently used by an active session`,8);
      if (o.u && Object.values(S.accounts).some((account) => account !== a && account.uid === Number(o.u))) return fail(`usermod: UID '${o.u}' already exists`, 4);
      if (o.d) {
        const previous = lookup(S.fs, a.home);
        if (previous && o.m) {
          if (lookup(S.fs, o.d)) return fail(`usermod: directory ${o.d} exists`, 12);
          seed(o.d, previous);
          delete lookup(S.fs, a.home.replace(/\/[^/]+$/, ''))?.children[pathBase(a.home)];
        }
        a.home = o.d;
      }
      if (o.g) a.group = o.g;
      if (groups) a.groups = [...new Set(o.a ? [...a.groups, ...groups] : groups)];
      if (o.s) a.shell = o.s;
      if (o.c != null) a.comment = o.c;
      if (o.e != null) a.expires = o.e;
      if (o.u && Number(o.u)!==a.uid) {
        const old=a.uid; walkFiles((entry,absolute)=>{
          if(entry.owner===name && absolute!==a.home && !absolute.startsWith(a.home+'/')) {
            entry.group??=name; entry.owner=String(old);
          }
        }); a.uid=Number(o.u);
      }
      if (o.L) a.locked = true;
      if (o.U) a.locked = false;
      if (o.l) {
        walkFiles(entry=>{if(entry.owner===name){entry.group??=name;entry.owner=o.l;}});
        S.accounts[o.l] = a; delete S.accounts[name];
        if(S.passwordDays[name]!==undefined){S.passwordDays[o.l]=S.passwordDays[name];delete S.passwordDays[name];}
      }
      return ok();
    }),
    userdel: rootOnly('userdel', (args) => {
      const [o, [name]] = parse(args, new Set(), { remove: 'r' });
      if (!o) return fail('userdel: invalid option', 2);
      const a = S.accounts[name];
      if (!a) return missing('userdel', name);
      if (a.uid === 0 || name === 'alex'||activeUser(name)) return fail(`userdel: user ${name} is currently used by the simulation`, 8);
      const active = Object.entries(S.processes).find(([, process]) => process.user === name);
      if (active) return fail(`userdel: user ${name} is currently used by process ${active[0]}`, 8);
      if (o.r) delete lookup(S.fs, a.home.replace(/\/[^/]+$/, ''))?.children[pathBase(a.home)];
      walkFiles(entry=>{if(entry.owner===name){entry.group??=name;entry.owner=String(a.uid);}});
      delete S.accounts[name];delete S.passwordDays[name];
      if (a.group === name && !Object.values(S.accounts).some((entry) => entry.group === name)) {
        orphanGroup(name); delete S.groups[name];
        for(const a of Object.values(S.accounts)) a.groups=a.groups.filter(g=>g!==name);
      }
      return ok();
    }),
    groupadd: rootOnly('groupadd', (args) => {
      const [o, [name]] = parse(args, new Set(['g']));
      if (!o) return fail('groupadd: invalid option', 2);
      if (!accountName.test(name ?? '')) return fail('groupadd: invalid group name', 3);
      if (S.groups[name] != null) return fail(`groupadd: group '${name}' already exists`, 9);
      const gid = o.g == null ? nextId(Object.values(S.groups), o.r) : Number(o.g);
      if (!Number.isInteger(gid) || gid < 0) return fail(`groupadd: invalid group ID '${o.g}'`, 3);
      if (!o.o && Object.values(S.groups).includes(gid)) return fail(`groupadd: GID '${gid}' already exists`, 4);
      S.groups[name] = gid;
      return ok();
    }),
    groupmod: rootOnly('groupmod', (args) => {
      const [o, [name]] = parse(args, new Set(['n', 'g']));
      if (!o) return fail('groupmod: invalid option', 2);
      if (S.groups[name] == null) return missing('groupmod', name, 'group');
      if (o.n && S.groups[o.n] != null) return fail(`groupmod: group '${o.n}' already exists`, 9);
      if (o.g && !o.o && Object.values(S.groups).includes(Number(o.g))) return fail(`groupmod: GID '${o.g}' already exists`, 4);
      if (o.g && Number(o.g)!==S.groups[name]) {orphanGroup(name); S.groups[name]=Number(o.g);}
      if (o.n) {
        // Virtual files store a name. A rename preserves their numeric group owner.
        function renameGroup(entry) {
          if (entry.group === name) entry.group = o.n;
          if (entry.type === 'dir') Object.values(entry.children).forEach(renameGroup);
        }
        renameGroup(S.fs);
        S.sessionGroups = S.sessionGroups.map(g => g === name ? o.n : g);
        if (S.previousSession) S.previousSession.groups = S.previousSession.groups.map(g => g === name ? o.n : g);
        S.groups[o.n] = S.groups[name];
        delete S.groups[name];
        for (const a of Object.values(S.accounts)) {
          if (a.group === name) a.group = o.n;
          a.groups = a.groups.map((g) => g === name ? o.n : g);
        }
      }
      return ok();
    }),
    groupdel: rootOnly('groupdel', ([name]) => {
      if (S.groups[name] == null) return missing('groupdel', name, 'group');
      const primary = Object.keys(S.accounts).find((n) => S.accounts[n].group === name);
      if (primary) return fail(`groupdel: cannot remove the primary group of user '${primary}'`, 8);
      orphanGroup(name); delete S.groups[name];
      for (const a of Object.values(S.accounts)) a.groups = a.groups.filter((g) => g !== name);
      return ok();
    }),
    gpasswd: rootOnly('gpasswd', ([action, name, group]) => {
      if (!['-a', '-d'].includes(action)) return fail('Usage: gpasswd -a|-d USER GROUP', 2);
      if (!S.accounts[name]) return missing('gpasswd', name);
      if (S.groups[group] == null) return missing('gpasswd', group, 'group');
      const a = S.accounts[name];
      if (action === '-d' && !a.groups.includes(group)) return fail(`gpasswd: user '${name}' is not a member of '${group}'`);
      a.groups = action === '-a' ? [...new Set([...a.groups, group])] : a.groups.filter((g) => g !== group);
      return ok(action === '-a' ? `Adding user ${name} to group ${group}` : `Removing user ${name} from group ${group}`);
    }),
    passwd: (args) => {
      const [o, [name = S.user]] = parse(args, new Set(), { lock: 'l', unlock: 'u', status: 'S', expire: 'e' });
      if (!o) return fail('passwd: invalid option', 2);
      const a = S.accounts[name];
      if (!a) return missing('passwd', name);
      if (name !== S.user && S.user !== 'root' || (o.l || o.u || o.e) && S.user !== 'root') return fail('passwd: Permission denied.');
      if (o.S) return ok(`${name} ${passwordStatus(a)} ${a.expired ? '01/01/1970' : new Date((S.passwordDays[name]??a.lastPasswordDay??passwordDay)*86400000).toISOString().slice(0,10)} ${a.min ?? 0} ${a.max ?? 99999} ${a.warn ?? 7} ${a.inactive ?? -1}`);
      if (o.l) a.locked = true;
      else if (o.u) {
        if (!a.password) return fail('passwd: unlocking the password would result in a passwordless account.');
        a.locked = false;
      } else if (o.e) a.expired = true;
      else { a.password = true; a.locked = false; a.expired = false; S.passwordDays[name]=labToday; }
      sync();
      const action = o.l || o.u ? 'passwd: password changed.' : o.e ? 'passwd: password expiry information changed.' : 'passwd: password updated successfully\n[Simulated password set. No password was collected.]';
      return ok(action);
    },
    chage: rootOnly('chage', (args) => {
      const [o, [name]] = parse(args, new Set(['m', 'M', 'W', 'd', 'I', 'E']));
      if (!o) return fail('chage: invalid option', 2);
      const a = S.accounts[name];
      if (!a) return missing('chage', name);
      if (o.l) {
        const last=S.passwordDays[name]??a.lastPasswordDay??passwordDay,max=Number(a.max??99999);
        const expiry=max===-1||max>=99999?null:last+max;
        return ok(`Last password change\t\t: ${a.expired?'password must be changed':formatDay(last)}\nPassword expires\t\t: ${a.expired?'password must be changed':formatDay(expiry)}\nPassword inactive\t\t: ${expiry!==null&&a.inactive!=null&&Number(a.inactive)!==-1?formatDay(expiry+Number(a.inactive)):'never'}\nAccount expires\t\t\t: ${(dateDays(a.expires)===null?'never':formatDay(dateDays(a.expires))+' ('+new Date(dateDays(a.expires)*86400000).toISOString().slice(0,10)+')')}\nMinimum number of days between password change\t: ${a.min??0}\nMaximum number of days between password change\t: ${a.max??99999}\nNumber of days of warning before password expires\t: ${a.warn??7}`);
      }
      for (const [flag, key] of Object.entries({ m: 'min', M: 'max', W: 'warn', I: 'inactive', E: 'expires' })) if (o[flag] != null) a[key] = o[flag];
      if (o.d != null) {a.expired=o.d==='0';S.passwordDays[name]=dateDays(o.d)??passwordDay;}
      return ok();
    }),
    sudo: (args, stdin) => {
      const isAdmin = S.user === 'root' || S.sessionGroups.includes('sudo');
      const allowedFor = name=>Object.values(node('/etc/sudoers.d')?.children ?? {}).filter((entry) => entry.type === 'file' &&
          entry.owner === 'root' && entry.mode === 'r--r-----').flatMap((entry) => entry.content.split('\n'))
          .map((line) => /^(\w[\w.-]*)\s+ALL=\(root\)\s+\/usr\/bin\/(systemctl (?:restart|reload) [\w.-]+)$/.exec(line.trim()))
          .filter((match) => match?.[1] === name).map((match) => match[2]);
      if(args[0]==='-l' && args[1]==='-U') {
        if(!isAdmin) return fail('sudo: listing another user requires administrator permission');
        const name=args[2],account=S.accounts[name];
        if(!account||args.length!==3) return fail('sudo: unknown user');
        const privileges=name==='root'||[account.group,...account.groups].includes('sudo')?
          ['(ALL : ALL) ALL']:allowedFor(name).map(command=>'(root) /usr/bin/'+command);
        return privileges.length?ok(`User ${name} may run the following commands on web01:\n    ${privileges.join('\n    ')}`):fail(`User ${name} is not allowed to run sudo on web01.`);
      }
      if (!isAdmin) {
        if (!fixtures.restrictSudo) return fail(`${S.user} is not in the sudoers file.`);
        const allowed=allowedFor(S.user);
        if (args.length === 1 && args[0] === '-l' && allowed.length) return ok(allowed.map((command) => '(root) /usr/bin/' + command).join('\n'));
        const requested = args.join(' ').replace(/^\/usr\/bin\//, '');
        if (!allowed.includes(requested)) return fail(`Sorry, user ${S.user} is not allowed to execute that command as root.`);
        return runAs('root', requested.split(' '), stdin);
      }
      if (!args.length) return fail('usage: sudo [-u user] command', 1);
      if (args[0] === '-u') return runAs(args[1], args.slice(2), stdin);
      if (args[0] === '-l') return ok(`User ${S.user} may run the following commands on web01:\n    (ALL : ALL) ALL`);
      return runAs('root', args, stdin);
    },
    su: (args) => {
      const user = args.find((arg) => !arg.startsWith('-')) ?? 'root';
      const target = S.accounts[user];
      if (!target) return missing('su', user);
      if (S.user !== 'root' && (!target.password || target.locked)) return fail('su: Authentication failure');
      if (dateDays(target.expires)!==null&&dateDays(target.expires)<=labToday) return fail('su: Account expired');
      if (target.shell.endsWith('nologin')) return fail('This account is currently not available.');
      const commandAt = args.indexOf('-c');
      if (commandAt >= 0) return runAs(user, (args[commandAt + 1] ?? '').split(/\s+/));
      S.previousUser = S.user;
      updateIdentity(user);
      if (args.includes('-') || args.includes('-l')) S.cwd = target.home;
      return ok();
    },
    exit: () => {
      if (S.previousSession) {
        const { user, groups, cwd } = S.previousSession;
        updateIdentity(user);
        S.sessionGroups = groups;
        S.cwd = cwd;
        delete S.previousSession;
        return ok('exit');
      }
      if (!S.previousUser) return ok('exit');
      updateIdentity(S.previousUser);
      S.previousUser = undefined;
      S.cwd = S.env.HOME;
      return ok('logout');
    },
    chown: (args) => changeOwner(args, false),
    chgrp: (args) => changeOwner(args, true),
    umask: ([mask]) => {
      if (!mask) return ok(S.umask.toString(8).padStart(4, '0'));
      if (mask === '-S') {
        const permissions = applyMode('---------', (0o777 & ~S.umask).toString(8).padStart(3, '0'));
        return ok(['u', 'g', 'o'].map((key, index) => key + '=' + permissions.slice(index * 3, index * 3 + 3).replaceAll('-', '')).join(','));
      }
      if (!/^[0-7]{1,4}$/.test(mask)) return fail(`bash: umask: ${mask}: octal number out of range`, 2);
      S.umask = parseInt(mask, 8);
      return ok();
    },
    stat: (args) => {
      const options = args[0] === '-c' ? args.slice(0, 2) : [];
      const files = args.slice(options.length);
      if (!files.length) return fail('stat: missing operand');
      const lines = [];
      for (const name of files) {
        const entry = node(name);
        if (!entry) return fail(`stat: cannot statx '${name}': No such file or directory`);
        if(!canTraverse(path(name))) return fail(`stat: cannot statx '${name}': Permission denied`);
        const group = entry.group ?? entry.owner;
        const perms = [0, 3, 6].map((i) => (entry.mode[i] === 'r' ? 4 : 0) + (entry.mode[i + 1] === 'w' ? 2 : 0) + (/[xst]/.test(entry.mode[i + 2]) ? 1 : 0)).join('');
        const special = (/[sS]/.test(entry.mode[2]) ? 4 : 0) + (/[sS]/.test(entry.mode[5]) ? 2 : 0) + (/[tT]/.test(entry.mode[8]) ? 1 : 0);
        const symbolic = ({ dir: 'd', link: 'l', block: 'b', char: 'c' }[entry.type] ?? '-') + entry.mode;
        const type = { dir: 'directory', link: 'symbolic link', block: 'block special file', char: 'character special file' }[entry.type] ?? 'regular file';
        if (options.length) {
          const spec = { a:(special||'')+perms,A:symbolic,U:displayOwner(entry.owner),G:displayGroup(group),
            u:uidOf(entry.owner)??'?',g:gidOf(group)??'?',n:name,i:inode(entry),h:linkCount(entry),s:entry.type==='dir'?4096:entry.allocatedBytes??new TextEncoder().encode(entry.content??'').length,F:type,
            y:new Date(entry.mtime).toISOString().replace('T',' ').replace('Z','000000 +0000')};
          if(/%(?![%aAUGugnihsFy])/.test(options[1]))return fail('stat: unsupported format in this simulation',2);
          lines.push(options[1].replace(/%([%aAUGugnihsFy])/g,(_,key)=>key==='%'?'%':spec[key]));
        } else lines.push(`  File: ${name}\n  Size: ${entry.type === 'dir' ? 4096 : entry.content?.length ?? 0}    Inode: ${inode(entry)}\nAccess: (${special}${perms}/${symbolic})  Uid: (${S.accounts[entry.owner]?.uid ?? '?'}/${entry.owner})  Gid: (${S.groups[group] ?? '?'}/${group})`);
      }
      return ok(lines.join('\n'));
    },
    file: (args) => ok(args.map((name) => {
      const entry = node(name);
      const type = entry?.content?.startsWith('#!') ? 'script, ASCII text executable' : entry?.content ? 'ASCII text' : 'empty';
      return name + ': ' + (entry?.type === 'dir' ? 'directory' : entry ? type : "cannot open (No such file or directory)");
    }).join('\n')),
    install: (args) => {
      const [o, paths] = parse(args, new Set(['m', 'o', 'g']));
      if (!o) return fail('install: invalid option', 2);
      if (!o.d || !paths.length) return fail('install: this simulation supports install -d');
      const result = commands.mkdir(['-p', ...paths]);
      if (result.code) return result;
      if (o.o || o.g) {
        const changed = changeOwner([`${o.o ?? ''}:${o.g ?? ''}`, ...paths], false);
        if (changed.code) return changed;
      }
      return o.m ? commands.chmod([o.m, ...paths]) : ok();
    },
  });
  installFileCommands({ ...context, seed });
  installSystemCommands({ ...context, seed });
  installMachineCommands({ ...context, seed });
  const blockDevices = installDiskCommands({ ...context, seed });
  if (fixtures.filesystemLab && blockDevices) installFilesystemCommands({ ...context, seed, blockDevices });
  sync();
}

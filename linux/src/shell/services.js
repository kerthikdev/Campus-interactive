const ADMIN_UNITS = '/etc/systemd/system';
const PACKAGE_UNITS = '/lib/systemd/system';
const CLOCK = '2026-11-25T09:41:00Z';
const BOOT = '2026-11-25T09:00:00Z';
const priorities = ['emerg', 'alert', 'crit', 'err', 'warning', 'notice', 'info', 'debug'];
const descriptions = {
  'nginx.service': 'A high performance web server',
  'ssh.service': 'OpenBSD Secure Shell server',
  'sshd.service': 'OpenBSD Secure Shell server',
  'cron.service': 'Regular background program processing daemon',
};
const unitName = (name = '') => /\.(service|socket|timer|mount|target)$/.test(name) ? name : name + '.service';
const stateOf = (unit) => unit.active ? 'active' : unit.failed ? 'failed' : 'inactive';
const substate = (unit) => unit.active ? 'running' : unit.failed ? 'failed' : 'dead';

function timestamp(value) {
  if (value === 'today') return Date.parse('2026-11-25T00:00:00Z');
  if (value === 'yesterday') return Date.parse('2026-11-24T00:00:00Z');
  const relative = /^(\d+) (min(?:ute)?s?|hours?|days?) ago$/.exec(value);
  if (relative) {
    const seconds = relative[2].startsWith('min') ? 60 : relative[2].startsWith('hour') ? 3600 : 86400;
    return Date.parse(CLOCK) - Number(relative[1]) * seconds * 1000;
  }
  if (/^\d{2}:\d{2}(?::\d{2})?$/.test(value ?? '')) return Date.parse(CLOCK.slice(0,10)+'T'+value+(value.length===5?':00':'')+'Z');
  const absolute = /^(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}:\d{2}(?::\d{2})?))?$/.exec(value);
  return absolute ? Date.parse(absolute[1] + 'T' + (absolute[2] ?? '00:00') + 'Z') : NaN;
}

function journalOptions(args) {
  const options = { units: [], from: -Infinity, until: Infinity, level: 7, boot: null, count: Infinity, format: 'short' };
  for (let i = 0; i < args.length; i++) {
    const [flag, inline] = args[i].split(/=(.*)/s);
    switch (flag) {
      case '-u': case '--unit': case '-xeu': case '-fu':
        if (flag==='-fu') options.count=10;
        options.units.push(unitName(inline ?? args[++i]));
        break;
      case '-n': case '--lines':
        options.count = Number(inline ?? (/^\d+$/.test(args[i + 1]) ? args[++i] : 10));
        break;
      case '-b': case '--boot':
        options.boot = Number(inline ?? (/^-?\d+$/.test(args[i + 1]) ? args[++i] : 0));
        break;
      case '--since': case '-S':
        options.from = timestamp(inline ?? args[++i]);
        break;
      case '--until': case '-U':
        options.until = timestamp(inline ?? args[++i]);
        break;
      case '-p': case '--priority': {
        const value = inline ?? args[++i];
        options.level = /^\d$/.test(value) ? Number(value) : priorities.indexOf(value);
        break;
      }
      case '-o': case '--output':
        options.format = inline ?? args[++i];
        break;
      case '-k': options.kernel = true; options.boot ??= 0; break;
      case '-f': case '--follow': options.count = 10; break; // One finite replay in the browser.
      case '-e': case '-x': case '--no-pager': case '-q': break;
      default: return null;
    }
  }
  return options.count >= 0 && (options.count === Infinity || Number.isInteger(options.count)) &&
    options.level >= 0 && options.level < priorities.length && !Number.isNaN(options.from) &&
    !Number.isNaN(options.until) && ['short', 'short-iso', 'cat'].includes(options.format) ? options : null;
}

function formatEntry({ time, source = 'systemd[1]', message }, format) {
  if (format === 'cat') return message;
  const date = new Date(time);
  const local = format === 'short-iso' ? date.toISOString().slice(0, 19) + '+00:00' :
    date.toUTCString().replace(/^\w+, (\d+) (\w+) \d{4} (\S+) GMT$/, '$2 $1 $3');
  return `${local} web01 ${source}: ${message}`;
}

function unitDirectives(content) {
  let section = '';
  const directives = Object.create(null);
  for (const line of content.split('\n').map((line) => line.trim())) {
    if (line.startsWith('[') && line.endsWith(']')) section = line.slice(1, -1);
    else if (line && !/^[#;]/.test(line) && line.includes('=')) {
      const [name, value] = line.split(/=(.*)/s);
      directives[section + '.' + name.trim()] = value.trim();
    }
  }
  return directives;
}

export function installServiceCommands({ S, fixtures, commands, node, seed, file, ok, fail }) {
  const config = fixtures.systemd;
  const defaults = Object.fromEntries(Object.keys(descriptions).map((name) => [name, {
    active: true, enabled: true, log: [`Started ${name === 'sshd.service' ? descriptions[name] : name}.`],
  }]));
  if (fixtures.packageManager) delete defaults['nginx.service'];
  S.units = Object.assign(Object.create(null), structuredClone({ ...defaults, ...fixtures.services }));
  for (const name of config?.targets ?? []) {
    S.units[name] = { active: true, enabled: false, log: [] };
  }
  const describe = (name, loaded = {}) => ({
    path: loaded.path ?? PACKAGE_UNITS + '/' + name,
    description: loaded.directives?.['Unit.Description'] ?? descriptions[name] ?? name,
    target: name.endsWith('.target') ? undefined : loaded.directives ? loaded.directives['Install.WantedBy'] : 'multi-user.target',
    directives: loaded.directives ?? {},
    reloadable: loaded.directives ? Boolean(loaded.directives['Service.ExecReload']) : /^(nginx|ssh|sshd)\.service$/.test(name),
  });
  const runtime = Object.fromEntries(Object.keys(S.units).map((name, i) => [name, {
    ...describe(name), pid: S.units[name].active ? 640 + i : 0, since: BOOT, masked: false,
  }]));
  let nextPid = 721;
  const entries = Object.entries(S.units).flatMap(([unit, value]) =>
    (value.log ?? []).map((message) => ({ unit, message, time: BOOT, priority: 6, boot: 0 })));
  entries.push(...(config?.entries ?? []).map((entry) => ({ priority: 6, boot: 0, ...entry })));

  const log = (name, message, priority = 6, source) => {
    (S.units[name].log ??= []).push(message);
    entries.push({ unit: name, message, time: CLOCK, priority, boot: 0, source });
  };
  const remove = (directory, name) => {
    const parent = node(directory);
    if (parent?.type === 'dir') delete parent.children[name];
  };
  const link = (directory, name, destination) => seed(directory + '/' + name, {
    ...file(destination, 'rwxrwxrwx', 'root'), type: 'link', targetPath: destination,
  });
  const setBootLink = (name, enabled) => {
    const { path, target } = runtime[name];
    if (!/^[\w@.-]+\.target$/.test(target)) return;
    const directory = ADMIN_UNITS + '/' + target + '.wants';
    if (enabled) link(directory, name, path);
    else remove(directory, name);
  };
  if (config) {
    for (const [name, unit] of Object.entries(S.units)) {
      const { path, description, reloadable } = runtime[name];
      const program = name.split('.')[0];
      const binary = '/usr/sbin/' + program;
      const reload = program === 'nginx' ? binary + ' -s reload' : '/bin/kill -HUP $MAINPID';
      if (!node(binary)) seed(binary, file('', 'rwxr-xr-x', 'root'));
      const body = `[Unit]\nDescription=${description}\n\n[Service]\nExecStart=${binary}\n` +
        (reloadable ? 'ExecReload=' + reload + '\n' : '') + '\n[Install]\nWantedBy=multi-user.target\n';
      if (!node(path)) seed(path, file(body, 'rw-r--r--', 'root'));
      if (unit.enabled) setBootLink(name, true);
    }
  }

  function dropIns(name) {
    const overrides = [PACKAGE_UNITS, ADMIN_UNITS].flatMap((directory) => {
      const folder = directory + '/' + name + '.d';
      return Object.entries(node(folder)?.children ?? {}).filter(([key, entry]) => key.endsWith('.conf') && entry.type === 'file')
        .map(([key, entry]) => [key, [folder + '/' + key, entry.content]]);
    });
    return [...new Map(overrides)].sort(([a], [b]) => a.localeCompare(b)).map(([, source]) => source);
  }
  function readUnit(path) {
    const content = node(path)?.content;
    if (!content) return null;
    const sources = dropIns(path.split('/').at(-1));
    const directives = Object.assign(unitDirectives(content), ...sources.map(([, body]) => unitDirectives(body)));
    const executable = directives['Service.ExecStart']?.split(/\s+/)[0];
    return executable?.startsWith('/') && (executable === '/bin/true' || node(executable)?.type === 'file') ?
      { path, directives } : null;
  }
  function reloadUnits() {
    for (const directory of [PACKAGE_UNITS, ADMIN_UNITS]) {
      for (const name of Object.keys(node(directory)?.children ?? {})) {
        if (!name.endsWith('.service')) continue;
        const loaded = readUnit(directory + '/' + name);
        if (!loaded) continue;
        S.units[name] ??= { active: false, enabled: false, log: [] };
        runtime[name] ??= { pid: 0, since: CLOCK, masked: false };
        Object.assign(runtime[name], describe(name, loaded));
      }
    }
  }
  function status(name, unit, info) {
    const state = stateOf(unit);
    const program = name === 'myapp.service' ? 'python3' : name.slice(0, -8);
    const description = unit.failed ? 'Result: exit-code' : substate(unit);
    const since = new Date(info.since).toISOString().replace(/\.000Z$/, ' UTC').replace('T', ' ');
    const recent = entries.filter((entry) => entry.unit === name).sort((a, b) => a.time.localeCompare(b.time)).slice(-2);
    const lines = [
      `${{ active: '●', inactive: '○', failed: '×' }[state]} ${name} - ${info.description}`,
      `     Loaded: ${info.masked ? 'masked (/dev/null)' : `loaded (${info.path}; ${unit.enabled ? 'enabled' : 'disabled'}; preset: enabled)`}`,
      `     Active: ${state} (${description}) since ${since}`,
    ];
    if (unit.active) lines.push(`   Main PID: ${info.pid} (${program})`, '      Tasks: 2', '     Memory: 3.4M', `     CGroup: /system.slice/${name}`);
    return { out: [...lines, ...recent.map((entry) => formatEntry(entry, 'short'))].join('\n'), code: unit.active ? 0 : 3 };
  }
  const nginxBlocked = () => config?.portHolder && S.units[unitName(config.portHolder)]?.active;
  const nginxConfigError = () => {
    if (config?.invalidNginxConfig) return 'unexpected "}" in /etc/nginx/nginx.conf:12';
    if (!config?.checkNginxConfig) return '';
    const text = node('/etc/nginx/nginx.conf')?.content;
    if (!text) return 'cannot read /etc/nginx/nginx.conf';
    if (/\blistenx\b/.test(text.replace(/#.*$/gm, ''))) return 'unknown directive "listenx" in /etc/nginx/nginx.conf';
    let depth = 0;
    for (const ch of text.replace(/#.*$/gm, '')) {
      if (ch === '{') depth++;
      if (ch === '}' && --depth < 0) return 'unexpected "}" in /etc/nginx/nginx.conf';
    }
    if (depth) return 'unexpected end of file, expecting "}" in /etc/nginx/nginx.conf';
    return /\bevents\s*\{/.test(text) && /\bhttp\s*\{/.test(text) ? '' : 'expected events and http blocks in /etc/nginx/nginx.conf';
  };
  function start(name, unit, info, restart = false) {
    if (info.masked) return fail(`Failed to start ${name}: Unit ${name} is masked.`);
    if (!restart && unit.active) return ok();
    const runUser=info.directives['Service.User'];
    if (runUser && !Object.hasOwn(S.accounts,runUser)) {
      unit.active=false; unit.failed=true; info.pid=0;
      log(name,'Failed to determine user credentials: '+runUser,3);
      return fail('Service user '+runUser+' does not exist.');
    }
    if (name === 'nginx.service' && (nginxBlocked() || nginxConfigError())) {
      unit.active = false;
      unit.failed = true;
      info.pid = 0;
      info.since = CLOCK;
      log(name, nginxBlocked() ? 'bind() to 0.0.0.0:80 failed (98: Address already in use)' :
        nginxConfigError(), 3, 'nginx[720]');
      return fail(`Job for ${name} failed because the control process exited with error code.\nSee 'systemctl status ${name}' and 'journalctl -xeu ${name}' for details.`);
    }
    unit.active = true;
    delete unit.failed;
    info.pid = nextPid++;
    info.since = CLOCK;
    return ok();
  }
  function stop(unit, info) {
    unit.active = false;
    delete unit.failed;
    info.pid = 0;
    info.since = CLOCK;
  }
  const enabledState = (unit, info) => info.masked ? 'masked' : info.target ? unit.enabled ? 'enabled' : 'disabled' : 'static';
  const listOptions = ['list-units', 'list-unit-files', '--failed'];
  function list(operation, args) {
    const files = operation === 'list-unit-files';
    const wantedType = args.find((arg) => arg.startsWith('--type='))?.slice(7);
    const wantedState = args.find((arg) => arg.startsWith('--state='))?.slice(8);
    const names=args.filter(arg=>!arg.startsWith('-'));
    const rows = Object.entries(S.units).sort(([a], [b]) => a.localeCompare(b)).flatMap(([name, unit]) => {
      const info = runtime[name], state = stateOf(unit), sub = substate(unit);
      if (names.length && !names.some(arg=>arg===name || unitName(arg)===name)) return [];
      if (wantedType && !name.endsWith('.' + wantedType)) return [];
      if (operation === '--failed' && !unit.failed) return [];
      if (!files && !args.includes('--all') && !wantedState && state === 'inactive') return [];
      if (wantedState && wantedState !== sub && wantedState !== state) return [];
      return [files ? `${name} ${enabledState(unit, info)} enabled` :
        `${name.padEnd(15)} ${info.masked ? 'masked' : 'loaded'} ${state} ${name.endsWith('.target') && unit.active ? 'active' : sub} ${info.description}`];
    });
    const header = files ? 'UNIT FILE       STATE PRESET' : 'UNIT            LOAD   ACTIVE SUB     DESCRIPTION';
    return ok([...(args.includes('--no-legend') ? [] : [header]), ...rows].join('\n'));
  }
  const mutations = ['start', 'stop', 'restart', 'reload', 'try-restart', 'reload-or-restart', 'enable', 'disable', 'mask', 'unmask'];
  function systemctl([operation, ...args]) {
    if (operation === '--version') return ok('systemd 255 (255.4-1ubuntu8.11)\n+PAM +AUDIT +APPARMOR +SELINUX +SECCOMP +OPENSSL');
    if (operation === 'get-default') return ok(config?.defaultTarget ?? 'multi-user.target');
    if (operation === 'list-timers') return ok(['NEXT  LEFT  LAST  PASSED  UNIT  ACTIVATES',
      ...(config?.timers ?? []), '', `${config?.timers?.length ?? 0} timers listed.`].join('\n'));
    if (listOptions.includes(operation)) return list(operation, args);
    if (operation === 'daemon-reload') {
      if (S.user !== 'root') return fail('Failed to reload daemon: Access denied');
      reloadUnits();
      return ok();
    }
    const positional = args.filter((arg, i) => !arg.startsWith('-') && args[i - 1] !== '-p');
    const name = unitName(positional[0]), unit = S.units[name], info = runtime[name];
    if (!unit) {
      if (operation === 'is-active') return { out: 'inactive', code: 4 };
      return fail(`Unit ${name} could not be found.`, operation === 'status' ? 4 : 1);
    }
    if (operation === 'status') return status(name, unit, info);
    if (operation === 'is-active') return { out: stateOf(unit), code: unit.active ? 0 : 3 };
    if (operation === 'is-failed') return { out: stateOf(unit), code: unit.failed ? 0 : 1 };
    if (operation === 'is-enabled') return { out: enabledState(unit, info), code: !info.masked && (unit.enabled || !info.target) ? 0 : 1 };
    if (operation === 'show' && args.includes('-p')) {
      const keys=args.flatMap((arg,index)=>arg==='-p'?(args[index+1]??'').split(','):[]);
      const props = { MainPID: info.pid, LoadState:info.masked?'masked':'loaded', ActiveState:stateOf(unit),
        FragmentPath:info.path, DropInPaths:dropIns(name).map(([path])=>path).join(' '),
        Result:unit.result??(unit.failed?'exit-code':'success'), NRestarts:unit.nRestarts??0, User:info.directives['Service.User']??'',
        RestartUSec:info.directives['Service.RestartSec']??'100ms', Restart: info.directives['Service.Restart'] ?? 'no',
        After: info.directives['Unit.After'] ?? '', Wants: info.directives['Unit.Wants'] ?? '',
        Requires: info.directives['Unit.Requires'] ?? '', ProtectSystem: info.directives['Service.ProtectSystem'] ?? 'no',
        NoNewPrivileges: info.directives['Service.NoNewPrivileges'] ?? 'no' };
      const unknown=keys.find(key=>!Object.hasOwn(props,key));
      return unknown!==undefined?fail('Unknown property '+unknown):ok(keys.map(key=>(args.includes('--value')?'':key+'=')+props[key]).join('\n'));
    }
    if (operation === 'list-dependencies') {
      const linked = ['Requires', 'Wants'].flatMap(key => (info.directives['Unit.' + key] ?? '').split(/\s+/).filter(Boolean));
      if(name.endsWith('.target')) for(const [child,value] of Object.entries(S.units)) if(value.enabled && runtime[child]?.target===name) linked.push(child);
      return ok([name, ...new Set(linked)].join('\n'));
    }
    if (operation === 'edit') {
      if (S.user !== 'root') return fail('Failed to edit ' + name + ': Access denied');
      if (!node(info.path) || args.some(arg => arg.startsWith('-'))) return fail('This lab supports the default system unit drop-in');
      const target = ADMIN_UNITS + '/' + name + '.d/override.conf';
      return { ...ok(node(target)?.content ?? ''), editor: { tool: 'systemctl', target } };
    }
    if (operation === 'cat') {
      const content = node(info.path)?.content;
      return content ? ok([[info.path, content], ...dropIns(name)].map(([path, body]) =>
        `# ${path}\n${body.trimEnd()}`).join('\n\n')) : fail(`No files found for ${name}.`);
    }
    if (!mutations.includes(operation)) return fail(`Unknown command verb ${operation}.`);
    if (S.user !== 'root') return fail(`Failed to ${operation} ${name}: Access denied`);
    const now = args.includes('--now');
    if (operation === 'mask' || operation === 'unmask') {
      const masked = operation === 'mask';
      if (masked && node(ADMIN_UNITS + '/' + name)?.type === 'file') return fail(`Failed to mask unit: File ${ADMIN_UNITS}/${name} already exists.`);
      if (masked) link(ADMIN_UNITS, name, '/dev/null');
      else if (info.masked) remove(ADMIN_UNITS, name);
      info.masked = masked;
      if (masked && now) stop(unit, info);
      return ok();
    }
    if (operation === 'enable' || operation === 'disable') {
      if (info.masked) return fail(`Failed to ${operation} unit: Unit ${name} is masked.`);
      if (!info.target) return fail(`Unit ${name} has no install configuration.`);
      unit.enabled = operation === 'enable';
      setBootLink(name, unit.enabled);
      log(name, `${unit.enabled ? 'Enabled' : 'Disabled'} ${name}.`);
      if (now && unit.enabled) return start(name, unit, info);
      if (now) stop(unit, info);
      return ok();
    }
    if (operation === 'stop') {
      stop(unit, info);
      log(name, `Stopped ${name}.`);
      return ok();
    }
    if (operation === 'reload' || operation === 'reload-or-restart' && info.reloadable && unit.active) {
      if (!unit.active) return fail(`${name} is not active, cannot reload.`);
      if (!info.reloadable) return fail(`Failed to reload ${name}: Job type reload is not applicable for unit ${name}.`);
      if (name === 'nginx.service' && nginxConfigError()) return fail(`Job for ${name} failed. See the journal for details.`);
      log(name, `Reloaded ${name}.`);
      return ok();
    }
    if (operation === 'try-restart' && !unit.active) return ok();
    const starting=!unit.active||operation!=='start';
    const result = start(name, unit, info, operation !== 'start');
    if (!result.code) {
      log(name, `Started ${name}.`);
      if(starting) for(const message of config?.readyLogs?.[name]??[]) log(name,message,6,name.split('.')[0]+'['+info.pid+']');
    }
    return result;
  }
  function journalctl(args) {
    if (config?.restrictJournal && S.user !== 'root' &&
      !S.accounts[S.user].groups.some((group) => ['systemd-journal', 'adm', 'wheel'].includes(group))) {
      return fail('No journal files were opened due to insufficient permissions. Use sudo or ask for systemd-journal access.');
    }
    if (args.includes('--disk-usage')) return ok('Archived and active journals take up 8.0M in the file system.');
    const query = journalOptions(args);
    if (!query) {
      if (config) return fail('journalctl: invalid or unsupported options', 2);
      // Published labs outside Service Management used a small legacy journal view.
      const unitAt = args.indexOf('-u'), countAt = args.indexOf('-n');
      const logs = unitAt >= 0 ? S.units[unitName(args[unitAt + 1])]?.log ?? [] :
        Object.values(S.units).flatMap((unit) => unit.log ?? []);
      return ok((countAt >= 0 ? logs.slice(-Number(args[countAt + 1])) : logs).join('\n') || '-- No entries --');
    }
    const matching = entries.filter((entry) => {
      const time = Date.parse(entry.time);
      return (!query.units.length || query.units.includes(entry.unit)) && (!query.kernel || entry.source === 'kernel') &&
        (query.boot === null || entry.boot === query.boot) && entry.priority <= query.level && time >= query.from && time <= query.until;
    }).sort((a, b) => Date.parse(a.time) - Date.parse(b.time));
    return ok((query.count ? matching.slice(-query.count) : []).map((entry) => formatEntry(entry, query.format)).join('\n') || '-- No entries --');
  }
  Object.assign(commands, {
    systemctl,
    journalctl,
    'systemd-analyze': ([operation, path]) => operation === 'verify' && path ? readUnit(path) ? ok() :
      fail(`${path}: Missing service definition or executable in ExecStart.`) : fail('Usage: systemd-analyze verify FILE', 2),
    nginx: ([option]) => {
      if (option !== '-t') return fail('Usage: nginx -t', 2);
      const error = nginxConfigError();
      if (error) return fail(`nginx: [emerg] ${error}\nnginx: configuration file /etc/nginx/nginx.conf test failed`);
      return { ...ok(), err: 'nginx: the configuration file /etc/nginx/nginx.conf syntax is ok\nnginx: configuration file /etc/nginx/nginx.conf test is successful' };
    },
  });
  return {
    load: reloadUnits,
    unload(name) {
      if (!S.units[name]) return;
      setBootLink(name, false);
      delete runtime[name];
      delete S.units[name];
    },
  };
}

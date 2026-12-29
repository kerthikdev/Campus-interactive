const release = 'noble';
const aptCache = '/var/cache/apt/archives';
const nginxUnit = '/lib/systemd/system/nginx.service';
const nginxService = '[Unit]\nDescription=A high performance web server\n[Service]\nExecStart=/usr/sbin/nginx\nExecReload=/usr/sbin/nginx -s reload\n[Install]\nWantedBy=multi-user.target\n';
const summary = 'small, powerful, scalable web/proxy server';
const configFile = ['/etc/nginx/nginx.conf', 'events {}\nhttp {}\n', 'config'];
const binary = (path) => [path, '', 'exec'];
const ubuntuCatalog = {
  curl: { version: '8.5.0-2ubuntu10.6', summary: 'command line tool for transferring data' },
  openssl: { version: '3.0.13-0ubuntu3.4', summary: 'Secure Sockets Layer toolkit' },
  htop: { version: '3.3.0-4build1', upstream: '3.3.0', summary: 'interactive processes viewer', size: 173 },
  nginx: { version: '1.24.0-2ubuntu7', upstream: '1.24.0', size: 521, summary,
    needs: ['nginx-common'], files: [binary('/usr/sbin/nginx')] },
  'nginx-common': { version: '1.24.0-2ubuntu7', size: 44, arch: 'all', summary: summary + ' - common files',
    files: [configFile, [nginxUnit, nginxService], ['/usr/share/nginx/html/index.html', '<h1>Welcome to nginx!</h1>\n']] },
  'lab-agent': { version: '2.0-1', summary: 'sample monitoring agent', conflicts: ['lab-agent-compat'] },
  'lab-agent-compat': { version: '1.0-1', summary: 'legacy module for the sample monitoring agent' },
};
const rockyCatalog = {
  curl: { version: '7.76.1-31.el9', summary: 'A utility for transferring data' },
  nginx: { version: '1.24.0-4.el9', upstream: '1.24.0', summary: 'A high performance web server',
    needs: ['nginx-filesystem'], files: [binary('/usr/sbin/nginx'), configFile, [nginxUnit, nginxService]] },
  'nginx-filesystem': { version: '1.24.0-4.el9', arch: 'noarch', summary: 'The basic directory layout for nginx', files: [] },
};
const defaultRepo = ['nginx', 'curl', 'htop', 'tree', 'apache2', 'vim', 'rsync', 'logrotate', 'openssh-server', 'git', 'python3', 'wget', 'ufw'];
const packageName = /^[a-z0-9][a-z0-9+.-]*$/;
const has = (entries, key) => Object.hasOwn(entries, key);

export function installPackageCommands({ S, fixtures, commands, node, path, seed, dir, file, ok, fail, services }) {
  const profile = fixtures.packageManager;
  const rpmHost = profile?.family === 'rpm';
  const catalog = rpmHost ? rockyCatalog : ubuntuCatalog;
  const repo = new Set(fixtures.repo ?? (profile ? [...defaultRepo, ...Object.keys(catalog)] : defaultRepo));
  const defaultPackages = rpmHost ? { bash: '5.1.8-9.el9', coreutils: '8.32-36.el9' } :
    { bash: '5.2.21-2ubuntu4', coreutils: '9.4-3ubuntu6' };
  S.packages = Object.assign(Object.create(null), defaultPackages, fixtures.packages);
  S.packageIndex = Boolean(profile?.index);
  S.packageStatus = Object.create(null);
  S.packageHolds = Object.create(null);
  const automatic = new Set(profile?.automatic ?? []);
  const history = [];
  const metadata = (name) => has(catalog, name) ? catalog[name] : {};
  const repoVersion = (name) => fixtures.versions?.[name] ?? (profile && metadata(name).version) ?? defaultPackages[name] ?? '1.0-1';
  const candidate = (name) => {
    const folder = node('/etc/apt/preferences.d');
    const pinned = Object.values(folder?.children ?? {}).flatMap(entry => (entry.content ?? '').split(/\n\s*\n/))
      .map(stanza => /^Package:\s*([\w.+-]+)\s*\nPin:\s*version\s+(\S+)\s*\nPin-Priority:\s*(\d+)\s*$/m.exec(stanza))
      .filter(match => match?.[1] === name && Number(match[3]) > 500 &&
        [repoVersion(name), S.packages[name]].includes(match[2]))
      .sort((a, b) => Number(b[3]) - Number(a[3]));
    return pinned[0]?.[2] ?? repoVersion(name);
  };
  const needs = (name) => profile ? metadata(name).needs ?? [] : [];
  const arch = (name) => metadata(name).arch ?? (rpmHost ? 'x86_64' : 'amd64');
  const description = (name) => metadata(name).summary ?? name + ' package';
  const files = (name) => metadata(name).files ?? (name === 'coreutils' ?
    [binary('/usr/bin/ls'), binary('/usr/bin/cat')] : [binary('/usr/bin/' + name)]);
  const available = () => rpmHost || !profile || S.packageIndex;
  const aptRow = (name, version, marker = '') => `${name}/${release}${marker && marker !== 'installed' ? '' : ',now'} ${version} ${arch(name)}${marker ? ' [' + marker + ']' : ''}`;
  const rpmId = (name, version = S.packages[name] ?? candidate(name)) => `${name}-${version}.${arch(name)}`;
  const updates = () => available() ? Object.keys(S.packages).filter((name) =>
    repo.has(name) && candidate(name) !== S.packages[name]) : [];
  const unknown = (name) => fail('E: Unable to locate package ' + name, 100);
  const lock = (target) => fail(`E: Could not open lock file ${target} - open (13: Permission denied)`, 100);
  const cacheFile = (name, version) => `${aptCache}/${name}_${version}_${arch(name)}.deb`;

  function erase(absolute, prune = false) {
    const i = absolute.lastIndexOf('/');
    const parent = absolute.slice(0, i);
    const folder = node(parent || '/');
    if (folder?.type !== 'dir') return;
    delete folder.children[absolute.slice(i + 1)];
    if (prune && parent.startsWith('/etc/') && !Object.keys(folder.children).length) erase(parent, true);
  }
  function unpack(name) {
    for (const [absolute, content, kind] of files(name)) {
      if (node(absolute)) continue;
      seed(absolute, file(content, kind === 'exec' ? 'rwxr-xr-x' : 'rw-r--r--', 'root'));
    }
  }
  function registerNginx() {
    if (!profile || !S.packages.nginx || S.packageStatus.nginx === 'iU') return;
    services.load();
    if (!rpmHost && !S.units['nginx.service']?.active) commands.systemctl(['enable', '--now', 'nginx']);
  }
  function configure(name, version, fromRepo = false) {
    unpack(name);
    S.packages[name] = version;
    delete S.packageStatus[name];
    if (profile && fromRepo && !rpmHost) seed(cacheFile(name, version), file('', 'rw-r--r--', 'root'));
  }
  function uninstall(name, purge = false) {
    if (!S.packages[name] && !S.packageStatus[name]) return;
    if (profile && name === 'nginx') services.unload('nginx.service');
    const version = S.packages[name] ?? S.packageStatus[name].version;
    const conffiles = files(name).filter(([, , kind]) => kind === 'config');
    for (const [absolute, , kind] of files(name)) {
      if (kind !== 'config' || purge || rpmHost) erase(absolute, kind === 'config');
    }
    if (conffiles.length && !purge && !rpmHost) S.packageStatus[name] = { code: 'rc', version };
    else delete S.packageStatus[name];
    delete S.packages[name];
    delete S.packageHolds[name];
    automatic.delete(name);
  }
  const statusOf = (name) => S.packageStatus[name]?.code ?? (S.packages[name] ? S.packageHolds[name] ? 'hi' : 'ii' : '');
  const isConfigured = (name) => ['ii', 'hi'].includes(statusOf(name));
  const installedNames = () => Object.keys(S.packages).filter(isConfigured).sort();
  const owners = (absolute) => [...new Set([...Object.keys(S.packages), ...Object.keys(S.packageStatus)])]
    .filter((name) => files(name).some(([p, , kind]) => p === absolute && (statusOf(name) !== 'rc' || kind === 'config')));
  const orphaned = () => {
    const retained = new Set();
    const visit = (name) => {
      if (retained.has(name)) return;
      retained.add(name);
      needs(name).forEach(visit);
    };
    installedNames().filter((name) => !automatic.has(name) || S.packageHolds[name]).forEach(visit);
    return installedNames().filter((name) => automatic.has(name) && !retained.has(name));
  };

  if (profile) {
    S.env.PATH = '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin';
    for (const name of installedNames()) unpack(name);
    if (!rpmHost) {
      const sources = '/etc/apt/sources.list.d/ubuntu.sources';
      seed(sources, file('Types: deb\nURIs: http://archive.ubuntu.com/ubuntu/\nSuites: noble noble-updates\nComponents: main\nSigned-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg\n', 'rw-r--r--', 'root'));
      if (!node(aptCache)) seed(aptCache, dir({}, 'rwxr-xr-x', 'root'));
      for (const [name, version] of Object.entries(profile.cached ?? {})) seed(cacheFile(name, version), file('', 'rw-r--r--', 'root'));
    } else {
      seed('/etc/os-release', file('PRETTY_NAME="Rocky Linux 9"\nNAME="Rocky Linux"\nVERSION_ID="9"\n', 'rw-r--r--', 'root'));
    }
    if (S.packages.nginx) services.load();
  }
  for (const [archive, name] of Object.entries(profile?.archives ?? {})) {
    seed(archive, file(`Simulated package archive: ${name}\n`, 'rw-r--r--', 'root'));
  }

  // Plan before changing files. Known demo repositories and dependency edges are finite.
  function installPlan(targets) {
    const plan = new Map();
    const visit = (name) => {
      if (plan.has(name) || isConfigured(name) && S.packages[name] === candidate(name)) return;
      plan.set(name, candidate(name));
      for (const dependency of needs(name)) visit(dependency);
    };
    for (const target of targets) visit(target);
    return [...plan].reverse();
  }
  function applyPlan(plan, direct) {
    for (const [name, version] of plan) {
      if (!direct.includes(name) && !S.packages[name]) automatic.add(name);
      configure(name, version, true);
    }
    for (const name of direct) automatic.delete(name);
    if (plan.some(([name]) => name === 'nginx')) registerNginx();
  }
  function includeDependents(targets) {
    const removal = new Set(targets);
    for (const target of removal) {
      for (const name of installedNames()) {
        if (needs(name).includes(target)) removal.add(name);
      }
    }
    return [...removal];
  }
  const aptSummary = (updated, added, removed, held = 0) =>
    `${updated} upgraded, ${added} newly installed, ${removed} to remove and ${held} not upgraded.`;

  function aptInstall(names, args) {
    if (!names.length) return fail('E: Specify one or more packages to install', 100);
    for (const spec of names) {
      const [name, version] = spec.split('=');
      if (!packageName.test(name) || !available() || !repo.has(name)) return unknown(name);
      if (version !== undefined && version !== candidate(name)) return fail(`E: Version '${version}' for '${name}' was not found`, 100);
    }
    const targets = names.map((name) => name.split('=')[0]).filter(name=>!args.includes('--only-upgrade')||isConfigured(name));
    const plan = installPlan(targets);
    const newNames = plan.map(([name]) => name).filter((name) => !S.packages[name]);
    const extra = newNames.filter((name) => !targets.includes(name));
    const upgraded = plan.filter(([name]) => isConfigured(name) && S.packages[name] !== candidate(name)).length;
    const display = ['Reading package lists... Done', 'Building dependency tree... Done'];
    if (extra.length) display.push('The following additional packages will be installed:', '  ' + extra.join(' '));
    if (newNames.length) display.push('The following NEW packages will be installed:', '  ' + newNames.join(' '));
    display.push(aptSummary(upgraded, newNames.length, 0));
    if (plan.length) display.push(`Need to get ${plan.reduce((total, [name]) => total + (metadata(name).size ?? 60), 0)} kB of archives.`);
    if (extra.length && !args.some((arg) => ['-y', '--yes', '--assume-yes', '-s', '--simulate'].includes(arg))) display.push('Do you want to continue? [Y/n] Y');
    if (args.includes('-s') || args.includes('--simulate')) return ok([...display, ...plan.map(([name, version]) => `Inst ${name} (${version})`)].join('\n'));
    applyPlan(plan, targets);
    return ok([...display, ...plan.map(([name, version]) => `Setting up ${name} (${version}) ...`)].join('\n'));
  }

  function aptUpgrade(operation, simulate=false) {
    const removable = new Set();
    const pending = updates();
    const chosen = pending.filter((name) => {
      if (S.packageHolds[name]) return false;
      const conflicts = (metadata(name).conflicts ?? []).filter((peer) => S.packages[peer]);
      if (conflicts.some((peer) => S.packageHolds[peer]) || conflicts.length && !['full-upgrade', 'dist-upgrade'].includes(operation)) return false;
      conflicts.forEach((peer) => removable.add(peer));
      return true;
    });
    const plan = installPlan(chosen);
    const added = plan.filter(([name]) => !S.packages[name]).length;
    const held = pending.filter((name) => !chosen.includes(name));
    if (!simulate) { removable.forEach((name) => uninstall(name)); applyPlan(plan, []); }
    return ok([
      ...(held.length ? ['The following packages have been kept back:', '  ' + held.join(' ')] : []),
      ...(removable.size ? ['The following packages will be REMOVED:', '  ' + [...removable].join(' ')] : []),
      ...plan.map(([name, version]) => simulate?'Inst '+name+' ('+version+')':`Setting up ${name} (${version}) ...`),
      aptSummary(chosen.length, added, removable.size, held.length),
    ].join('\n'));
  }

  const isAptRead = (operation) => ['list', 'show', 'search'].includes(operation);
  function apt(args) {
    if (rpmHost) return fail('apt: command not found', 127);
    const [operation, ...names] = args.filter((arg) => !arg.startsWith('-'));
    if (args.includes('--version') || args[0] === '-v') return ok('apt 2.7.14 (amd64)');
    if (!isAptRead(operation) && !args.includes('-s') && !args.includes('--simulate') && S.user !== 'root') {
      return lock(operation === 'update' ? '/var/lib/apt/lists/lock' : '/var/lib/dpkg/lock-frontend');
    }
    if (!isAptRead(operation) && !args.includes('-s') && !args.includes('--simulate') && profile?.lockPid) {
      const target = operation === 'update' ? '/var/lib/apt/lists/lock' : '/var/lib/dpkg/lock-frontend';
      return fail(`E: Could not get lock ${target}. It is held by process ${profile.lockPid} (apt)`, 100);
    }
    const simulate=args.includes('-s')||args.includes('--simulate');
    if(simulate && !['install','upgrade','full-upgrade','dist-upgrade','remove','purge','autoremove'].includes(operation)) return fail('E: This simulation requires a supported transaction',100);
    const [name] = names;
    switch (operation) {
      case 'update': {
        S.packageIndex = true;
        const count = updates().length;
        return ok([
          'Hit:1 http://archive.ubuntu.com/ubuntu noble InRelease',
          'Get:2 http://archive.ubuntu.com/ubuntu noble-updates InRelease [126 kB]',
          'Ign:3 http://archive.ubuntu.com/ubuntu noble-updates/main Translation-en',
          'Reading package lists... Done',
          count ? `${count} package${count === 1 ? ' can' : 's can'} be upgraded. Run 'apt list --upgradable' to see ${count === 1 ? 'it' : 'them'}.` : 'All packages are up to date.',
        ].join('\n'));
      }
      case 'list': {
        const showUpdates = args.includes('--upgradable');
        const list = showUpdates ? updates() : args.includes('--installed') ? installedNames() :
          available() ? [...repo].sort() : installedNames();
        return ok(['Listing...', ...list.filter((entry) => !name || entry === name).map((entry) =>
          showUpdates ? aptRow(entry, candidate(entry), 'upgradable from: ' + S.packages[entry]) :
            aptRow(entry, S.packages[entry] ?? candidate(entry), S.packages[entry] ? 'installed' : ''))].join('\n'));
      }
      case 'search': {
        const found = available() ? [...repo].filter((entry) => (entry + ' ' + description(entry)).includes(name ?? '')) : [];
        return ok(['Sorting... Done', 'Full Text Search... Done', ...found.map((entry) =>
          `${entry}/${release} ${candidate(entry)} ${arch(entry)}\n  ${description(entry)}`)].join('\n'));
      }
      case 'show': {
        if (!(available() && repo.has(name)) && !S.packages[name]) return fail(`E: No packages found for ${name ?? ''}`, 100);
        const version = available() && repo.has(name) ? candidate(name) : S.packages[name];
        const dependencies = needs(name).map((dep) => dep === 'nginx-common' ? `${dep} (= ${candidate(dep)})` : dep);
        return ok([`Package: ${name}`, `Version: ${version}`, `Architecture: ${arch(name)}`,
          ...(dependencies.length ? ['Depends: ' + dependencies.join(', ')] : []), 'Description: ' + description(name)].join('\n'));
      }
      case 'install': {
        if (args.includes('-f') || args.includes('--fix-broken')) {
          const unpacked = Object.keys(S.packageStatus).filter((entry) => statusOf(entry) === 'iU');
          if (unpacked.length && !available()) return fail('E: Unable to correct dependencies. Refresh the package index.', 100);
          return unpacked.length ? aptInstall(unpacked, args) : ok(aptSummary(0, 0, 0));
        }
        return aptInstall(names, args);
      }
      case 'upgrade': case 'full-upgrade': case 'dist-upgrade': return aptUpgrade(operation,simulate);
      case 'remove': case 'purge': case 'autoremove': {
        const targets = operation === 'autoremove' ? orphaned() : names;
        const invalid = targets.find((entry) => !repo.has(entry) && !S.packages[entry] && !S.packageStatus[entry]);
        if (invalid) return unknown(invalid);
        const purge = operation === 'purge' || args.includes('--purge');
        const present = includeDependents(targets).reverse().filter((entry) => S.packages[entry] || S.packageStatus[entry]);
        if(present.some(name=>['bash','coreutils'].includes(name))) return fail('E: Removing essential system packages is outside this training lab.',100);
        if(simulate) return ok([...(present.length?['The following packages will be REMOVED:','  '+present.join(' ')]:[]),...present.map(name=>'Remv '+name),aptSummary(0,0,present.length)].join('\n'));
        const removed = present.flatMap((entry) => {
          const version = S.packages[entry] ?? S.packageStatus[entry].version;
          return [
            ...(S.packages[entry] ? [`Removing ${entry} (${version}) ...`] : []),
            ...(purge && files(entry).some(([, , kind]) => kind === 'config') ?
              [`Purging configuration files for ${entry} (${version}) ...`] : []),
          ];
        });
        present.forEach((entry) => uninstall(entry, purge));
        return ok([...removed, aptSummary(0, 0, present.length)].join('\n'));
      }
      case 'clean': case 'autoclean': {
        const entries = Object.keys(node(aptCache)?.children ?? {});
        for (const archive of entries) {
          const [entry, version] = archive.split('_');
          if (archive.endsWith('.deb') && (operation === 'clean' || available() && (!repo.has(entry) || candidate(entry) !== version))) erase(aptCache + '/' + archive);
        }
        return ok(operation === 'autoclean' ? 'Reading package lists... Done' : '');
      }
      default: return fail(`E: Invalid operation ${operation ?? ''}`, 100);
    }
  }

  const localArchive = (name, suffix) => name?.endsWith(suffix) && node(name)?.type === 'file' &&
    has(profile?.archives ?? {}, path(name)) ? profile.archives[path(name)] : null;
  function dpkg([flag, value, ...other]) {
    if (rpmHost) return fail('dpkg: command not found', 127);
    if (flag === '--version') return ok('Debian dpkg package management program version 1.22.6 (amd64).');
    if (flag === '-S') {
      const matched = value && owners(value);
      return matched?.length ? ok(matched.join(', ') + ': ' + value) : fail(`dpkg-query: no path found matching pattern ${value}`);
    }
    if (flag === '-L') {
      if (!statusOf(value)) return fail(`dpkg-query: package '${value}' is not installed`);
      return ok(files(value).filter(([, , kind]) => statusOf(value) !== 'rc' || kind === 'config').map(([absolute]) => absolute).join('\n'));
    }
    if (flag === '-l') {
      const entries = [...new Set([...Object.keys(S.packages), ...Object.keys(S.packageStatus)])].sort();
      const patterns = [value, ...other].filter(Boolean).map((pattern) => new RegExp('^' + pattern.split('*')
        .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$'));
      const rows = entries.filter((name) => !patterns.length || patterns.some((pattern) => pattern.test(name))).map((name) =>
        `${statusOf(name)}  ${name.padEnd(16)} ${(S.packages[name] ?? S.packageStatus[name].version).padEnd(20)} ${arch(name)}`);
      return rows.length ? ok(['Desired=Unknown/Install/Remove/Purge/Hold', '||/ Name             Version              Architecture', ...rows].join('\n')) :
        fail(`dpkg-query: no packages found matching ${value ?? '*'}`);
    }
    if (flag === '-i') {
      if (S.user !== 'root') return fail('dpkg: error: requested operation requires superuser privilege', 2);
      const name = localArchive(value, '.deb');
      if (!name) return fail(`dpkg: error: cannot access archive '${value}': No such file or directory`, 2);
      const version = candidate(name), missing = needs(name).filter((dep) => !isConfigured(dep));
      configure(name, version);
      if (missing.length) {
        S.packageStatus[name] = { code: 'iU', version };
        return { out: `Unpacking ${name} (${version}) ...`, err: `dpkg: dependency problems prevent configuration of ${name}:\n ${name} depends on ${missing.join(', ')}.`, code: 1 };
      }
      if (name === 'nginx') registerNginx();
      return ok(`Unpacking ${name} (${version}) ...\nSetting up ${name} (${version}) ...`);
    }
    return fail('dpkg: use -l, -L, -S or -i in this lab', 2);
  }

  function dnf(args) {
    if (!rpmHost) return fail('dnf: command not found', 127);
    if (args.includes('--version')) return ok('4.14.0');
    const [action, name] = args.filter((arg) => !arg.startsWith('-'));
    const noMatch = () => fail(`Error: No matching Packages to list: ${name ?? ''}`);
    const rows = (names, versions) => names.map((entry) => `${entry}.${arch(entry)}  ${versions(entry)}  ${S.packages[entry] === versions(entry) ? '@appstream' : 'appstream'}`);
    switch (action) {
      case 'check-update': {
        const pending = updates();
        return { out: rows(pending, candidate).join('\n'), code: pending.length ? 100 : 0 };
      }
      case 'search': return ok([...repo].filter((entry) => (entry + description(entry)).includes(name ?? ''))
        .map((entry) => `${entry}.${arch(entry)} : ${description(entry)}`).join('\n'));
      case 'info': return repo.has(name) ? ok(`Name         : ${name}\nVersion      : ${candidate(name).split('-')[0]}\nRelease      : ${candidate(name).split('-').slice(1).join('-')}\nSummary      : ${description(name)}`) : noMatch();
      case 'provides': {
        const owner = [...repo].find((entry) => files(entry).some(([absolute]) => absolute === name));
        return owner ? ok(`${rpmId(owner)} : ${description(owner)}\nFilename     : ${name}`) : noMatch();
      }
      case 'list': return name === 'installed' ? ok(['Installed Packages', ...rows(installedNames(), (entry) => S.packages[entry])].join('\n')) : noMatch();
      case 'history': return ok(['ID | Command line', ...history.map((command, i) => `${i + 1}  | ${command}`).reverse()].join('\n'));
      case 'install': case 'upgrade': case 'remove': {
        if (S.user !== 'root') return fail('Error: This command has to be run with superuser privileges.');
        if (action === 'install' && !repo.has(name) || action === 'remove' && !S.packages[name]) return noMatch();
        if (action === 'remove') {
          if(includeDependents([name]).some(entry=>['bash','coreutils'].includes(entry))) return fail('Removing protected system packages is outside this training lab.');
          if(args.includes('--assumeno')) return {code:1,out:'Transaction Summary\nRemove: '+name+'\nOperation aborted.'};
          includeDependents([name]).reverse().forEach((entry) => uninstall(entry));
          orphaned().forEach((entry) => uninstall(entry));
          history.push(args.join(' '));
          return ok('Removed:\n  ' + name + '\nComplete!');
        }
        const plan = installPlan(action === 'upgrade' ? updates().filter((entry) => !name || entry === name) : [name]);
        if(args.includes('--assumeno')) return {code:1,out:['Transaction Summary',...plan.map(([entry,version])=>'  '+rpmId(entry,version)),'Operation aborted.'].join('\n')};
        applyPlan(plan, action === 'upgrade' ? [] : [name]);
        if (!plan.length) return ok('Nothing to do.\nComplete!');
        history.push(args.join(' '));
        return ok([action === 'upgrade' ? 'Upgraded:' : 'Installed:', ...plan.map(([entry]) => '  ' + rpmId(entry)), 'Complete!'].join('\n'));
      }
      default: return fail(`Error: unknown dnf command ${action ?? ''}`);
    }
  }

  function rpm([flag, name,...extra]) {
    if (!rpmHost) return fail('rpm: command not found', 127);
    if (flag === '--version') return ok('RPM version 4.16.1.3');
    if (flag === '-qa') return ok(installedNames().map((entry) => rpmId(entry)).join('\n'));
    if (flag === '-qf') {
      const [owner] = owners(name);
      return owner ? ok(extra[0]==='--qf'&&extra[1]?.startsWith('%{NAME}')?owner:rpmId(owner)) : fail(`file ${name} is not owned by any package`);
    }
    if (flag === '-ivh') {
      if (S.user !== 'root') return fail('error: cannot open Packages database: Permission denied');
      const entry = localArchive(name, '.rpm');
      if (!entry) return fail(`error: open of ${name} failed: No such file or directory`);
      const missing = needs(entry).filter((dep) => !isConfigured(dep));
      if (missing.length) return fail('error: Failed dependencies:\n' + missing.map((dep) => `  ${dep} is needed by ${rpmId(entry)}`).join('\n'));
      if (isConfigured(entry)) return fail(`package ${rpmId(entry)} is already installed`);
      configure(entry, candidate(entry));
      if (entry === 'nginx') registerNginx();
      return ok(`Preparing...                          ################################# [100%]\n   1:${rpmId(entry)}   ################################# [100%]`);
    }
    if (!isConfigured(name)) return fail(`package ${name} is not installed`);
    if (flag === '-ql') return ok(files(name).map(([absolute]) => absolute).join('\n'));
    if (flag === '-qi') {
      const [version, ...releaseParts] = S.packages[name].split('-');
      return ok(`Name        : ${name}\nVersion     : ${version}\nRelease     : ${releaseParts.join('-')}\nArchitecture: ${arch(name)}\nSummary     : ${description(name)}`);
    }
    return fail('rpm: use -qa, -qi, -ql, -qf or -ivh in this lab');
  }

  const priorWhich = commands.which;
  const nginx = commands.nginx, htop = commands.htop;
  Object.assign(commands, {
    'unattended-upgrade': (args) => {
      if (rpmHost || !profile?.securityPackages) return fail('unattended-upgrade: command not found', 127);
      if (!args.includes('--dry-run') || args.some(arg => !['--dry-run', '--debug'].includes(arg))) return fail('Use --dry-run to preview the security patch window', 2);
      const selected = updates().filter(name => profile.securityPackages.includes(name) && !S.packageHolds[name]);
      return ok(selected.length ? 'Packages that will be upgraded: ' + selected.join(' ') : 'No packages found that can be upgraded unattended.');
    },
    apt, 'apt-get': apt, dpkg, dnf, rpm,
    'dpkg-query': (args) => {
      if(rpmHost) return fail('dpkg-query: command not found',127);
      if(!args.includes('-W')) return fail('Usage: dpkg-query -W PACKAGE',2);
      const name=args.find(arg=>!arg.startsWith('-'));
      if(!name||!statusOf(name)) return fail('dpkg-query: no packages found matching '+(name??''),1);
      const format=args.find(arg=>arg.startsWith('-f='))?.slice(3)??'${Package}\t${Version}\\n';
      if(/\$\{(?!Version\}|Status\}|Package\})/.test(format)) return fail('Unsupported dpkg-query format',2);
      const values={Version:S.packages[name]??S.packageStatus[name]?.version,Status:isConfigured(name)?'install ok installed':'deinstall ok config-files',Package:name};
      return ok(format.replace(/\$\{(Version|Status|Package)\}/g,(_,key)=>values[key]??'').replace(/\\n/g,'\n').replace(/\\t/g,'\t').trimEnd());
    },
    'apt-cache': ([action, name]) => {
      if (rpmHost) return fail('apt-cache: command not found', 127);
      if (action==='depends' && name && repo.has(name) && available()) return ok([name,...needs(name).map(dep=>'  Depends: '+dep)].join('\n'));
      if (action !== 'policy' || !name) return fail('Usage: apt-cache policy PACKAGE; or apt-cache depends PACKAGE', 100);
      const installed=S.packages[name], version=available() && repo.has(name)?candidate(name):installed;
      return ok([name+':','  Installed: '+(installed??'(none)'),'  Candidate: '+(version??'(none)'),...(available()&&repo.has(name)?['  Version table:','     '+repoVersion(name)+' 500','       500 http://archive.ubuntu.com/ubuntu noble/main '+arch(name)+' Packages']:[]),...(installed?[' *** '+installed+' 100','       100 /var/lib/dpkg/status']:[])].join('\n'));
    },
    'apt-mark': ([action, name]) => {
      if (rpmHost) return fail('apt-mark: command not found', 127);
      if (action === 'showhold') return ok(Object.keys(S.packageHolds).join('\n'));
      if (action === 'showauto') return ok([...automatic].filter(isConfigured).sort().join('\n'));
      if (!['hold', 'unhold'].includes(action) || !isConfigured(name)) return fail('E: Expected hold or unhold and an installed package', 100);
      if (S.user !== 'root') return lock('/var/lib/dpkg/lock-frontend');
      if (action === 'hold') S.packageHolds[name] = true;
      else delete S.packageHolds[name];
      return ok(action === 'hold' ? `${name} set on hold.` : `Canceled hold on ${name}.`);
    },
    which: ([name]) => {
      const absolute = S.env.PATH.split(':').map((directory) => directory + '/' + name)
        .find((entry) => node(entry)?.type === 'file' && /[xs]/.test(node(entry).mode));
      if (absolute) return ok(absolute);
      if (['dnf', 'rpm'].includes(name) && !rpmHost || rpmHost && ['apt', 'apt-get', 'apt-cache', 'apt-mark', 'dpkg'].includes(name)) return fail('');
      if (profile && repo.has(name)) return fail('');
      return priorWhich([name]);
    },
    nginx: (args) => {
      if (profile && !S.packages.nginx) return fail('nginx: command not found', 127);
      if (S.packages.nginx && ['-v', '--version'].includes(args[0])) {
        return { ...ok(), err: `nginx version: nginx/${metadata('nginx').upstream}${rpmHost ? '' : ' (Ubuntu)'}` };
      }
      return nginx(args);
    },
    htop: (args) => {
      if (profile && !S.packages.htop) return fail('htop: command not found', 127);
      if (S.packages.htop && ['-V', '--version'].includes(args[0])) {
        return ok('htop ' + (rpmHost ? S.packages.htop.split('-')[0] : ubuntuCatalog.htop.upstream));
      }
      return htop(args);
    },
  });
}

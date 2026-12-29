// Bounded, browser-local models. No host filesystem, process, network or crypto APIs.
const ok = (out = '') => ({ code: 0, out });
const fail = (code, err = '') => ({ code, err, out: '' });

// Literal arguments only: quotes and escaped characters, no expansions or operators.
function literalWords(input) {
  if (typeof input !== 'string' || input.length > 240 || /[\r\n\0]/.test(input)) return null;
  const words = [];
  let value = '', quote = '', started = false;
  const flush = () => { if (started) words.push(value); value = ''; started = false; };
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quote === "'") { if (ch === "'") quote = ''; else value += ch; continue; }
    if (ch === '\\') {
      if (i + 1 === input.length) return null;
      const escaped = input[++i];
      if (quote === '"' && !['$', '"', '\\', '`'].includes(escaped)) value += '\\';
      value += escaped; started = true; continue;
    }
    if (quote === '"') {
      if (ch === '"') quote = '';
      else if (ch === '$' || ch === '`') return null;
      else value += ch;
      continue;
    }
    if (ch === '"' || ch === "'") { quote = ch; started = true; continue; }
    if (/\s/.test(ch)) { flush(); continue; }
    if (/[$`|&;<>()*?\[\]]/.test(ch) || (ch === '#' && !started)) return null;
    value += ch; started = true;
  }
  if (quote) return null;
  flush();
  return words;
}

// A path belongs to this small fictional home tree or is rejected. No host
// pathname is ever dereferenced, and neither .. nor absolute foreign roots work.
function homePath(input, home = '/home/alex') {
  if (typeof input !== 'string' || input.length > 120 || /[\r\n\0]/.test(input)) return null;
  if (input === '') return null;
  const path = input === '~' ? home : input.startsWith('~/') ? home + input.slice(1) :
    input.startsWith('/') ? input : home + '/' + input;
  const segments = path.split('/').filter(part => part && part !== '.');
  if (segments.includes('..')) return null;
  const absolute = '/' + segments.join('/');
  return absolute === home || absolute.startsWith(home + '/') ? absolute : null;
}

const addr = name => {
  const pieces = name.split('.');
  return pieces.length === 4 && pieces.every(p => /^(0|[1-9]\d{0,2})$/.test(p) && Number(p) <= 255);
};
function networkingModel(number) {
  const saved = { name: 'lab', address: '192.168.1.20/24', gateway: '192.168.1.1', autoconnect: false };
  let live = { address: number === 3 ? '192.168.1.30/24' : saved.address, gateway: saved.gateway };
  const host = 'web01';
  const dns = new Map([['bulletin.example.test', '192.0.2.10']]);
  const servers = new Map([['203.0.113.20', { ping: true, status: '200 OK', contentType: 'text/plain' }]]);
  const listener = { local: '0.0.0.0:22', peer: '0.0.0.0:*', queue: 128, program: 'sshd', pid: 721, fd: 3 };
  const peer = { local: '192.168.1.20:22', remote: '192.0.2.40:52000' };
  let evidence = '';

  const ip = () => live.address.split('/')[0];
  const ethernet = () => '2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500';
  const link = () => '1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536\n' + ethernet();
  function addressReport() {
    return '1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536\n    inet 127.0.0.1/8 scope host lo\n' +
      ethernet() + '\n    inet ' + live.address + ' scope global eth0';
  }
  function route(target) {
    if (!addr(target)) return null;
    if (target.startsWith('127.')) return 'local ' + target + ' dev lo src 127.0.0.1';
    return target + (target.startsWith('192.168.1.') ? '' : ' via ' + live.gateway) + ' dev eth0 src ' + ip();
  }
  const yesNo = value => value ? 'yes' : 'no';
  const activeOutput = () => 'NAME  UUID                                  TYPE      DEVICE\n' +
    saved.name + '   27fd0000-0000-4000-8000-000000000001  ethernet  eth0';
  function execute(cmd, exploratory = false) {
    // Only selected inspection/probe variants can be explored. Mutations below
    // are strictly reserved for their planned checkpoint.
    if (exploratory) {
      if (number === 3) {
        if (cmd === 'nmcli -g connection.autoconnect connection show lab') return ok(yesNo(saved.autoconnect));
        if (cmd === 'nmcli -g ipv4.addresses connection show lab') return ok(saved.address);
        if (cmd === 'nmcli -f IP4.ADDRESS device show eth0') return ok('IP4.ADDRESS[1]: ' + live.address);
        if (cmd === 'ip -br addr show dev eth0') return ok('eth0   UP   ' + live.address);
      }
      const lookup = /^ip route get ([\d.]+)$/.exec(cmd);
      if ([2,3,6,8].includes(number) && lookup && addr(lookup[1])) return ok(route(lookup[1]));
      const query = /^getent ahostsv4 ([a-z0-9.-]+\.example\.test)$/.exec(cmd);
      if (number === 4 && query) {
        const a = dns.get(query[1]);
        return a ? ok(a + ' STREAM ' + query[1] + '\n' + a + ' DGRAM\n' + a + ' RAW') : fail(2);
      }
      return null;
    }
    switch (cmd) {
      case 'ip link show': evidence = 'Link inspected'; return ok(link());
      case 'ip addr': evidence = 'Address inspected'; return ok(addressReport());
      case 'ip route show':
        evidence = 'Routes inspected';
        return ok('default via ' + live.gateway + ' dev eth0\n192.168.1.0/24 dev eth0 proto kernel scope link src ' + ip());
      case 'ip route get 203.0.113.20':
        evidence = 'Gateway ' + live.gateway; return ok(route('203.0.113.20'));
      case 'nmcli connection show': return ok(activeOutput());
      case 'sudo nmcli connection modify lab connection.autoconnect yes':
        saved.autoconnect = true; return ok();
      case 'sudo nmcli connection up lab':
        live = { address: saved.address, gateway: saved.gateway };
        return ok('Connection successfully activated.');
      case 'nmcli -f NAME,AUTOCONNECT connection show':
        return ok('NAME  AUTOCONNECT\n' + saved.name + '   ' + yesNo(saved.autoconnect));
      case 'hostname': evidence = 'Hostname ' + host; return ok(host);
      case "grep '^hosts:' /etc/nsswitch.conf": evidence = 'NSS: files then DNS'; return ok('hosts: files dns');
      case 'getent ahostsv4 bulletin.example.test': {
        const name = 'bulletin.example.test', a = dns.get(name);
        evidence = a ? 'Resolved ' + a : 'No match';
        return a ? ok(a + ' STREAM ' + name + '\n' + a + ' DGRAM\n' + a + ' RAW') : fail(2);
      }
      case 'ping -c 1 203.0.113.20': {
        const target = '203.0.113.20';
        if (!servers.get(target)?.ping) return fail(1, 'No simulated echo reply.');
        evidence = 'Echo reply received';
        const reply = '64 bytes from ' + target + ': icmp_seq=1 ttl=64 time=0.1 ms\n1 packets transmitted, 1 received, 0% packet loss';
        return ok('PING ' + target + ' (' + target + ') 56(84) bytes of data.\n' + reply);
      }
      case 'curl -I http://203.0.113.20': {
        const server = servers.get('203.0.113.20');
        if (!server) return fail(7, 'No virtual HTTP endpoint.');
        evidence = 'HTTP ' + server.status;
        return ok('HTTP/1.1 ' + server.status + '\nContent-Type: ' + server.contentType);
      }
      case 'traceroute -n -q 1 203.0.113.20': {
        const hops = [live.gateway + '  0.2 ms', '*', '203.0.113.20  2.1 ms'];
        evidence = 'Target replied; hop 2 silent';
        return ok('traceroute to 203.0.113.20, 30 hops max\n' + hops.map((v,i) => ' ' + (i+1) + '  ' + v).join('\n'));
      }
      case 'ss -ltn':
        evidence = 'Port 22 listening';
        return ok('Netid State  Recv-Q Send-Q Local Address:Port Peer Address:Port\ntcp   LISTEN 0      ' + listener.queue + '    ' + listener.local + '         ' + listener.peer);
      case 'sudo ss -ltnp':
        evidence = 'Owner ' + listener.program;
        return ok('State  Recv-Q Send-Q Local Address:Port Peer Address:Port\nLISTEN 0      ' + listener.queue + '    ' + listener.local + '         ' + listener.peer + '\n    users:(("' + listener.program + '",pid=' + listener.pid + ',fd=' + listener.fd + '))');
      case 'ss -tn state established':
        evidence = 'Established peer';
        return ok('Recv-Q Send-Q Local Address:Port Peer Address:Port\n0      0      ' + peer.local + '    ' + peer.remote);
      default: return null;
    }
  }
  return { execute, exploration: number === 3 ? 'Try ip -br addr show dev eth0 or nmcli -g connection.autoconnect connection show lab.' : [2,6,8].includes(number) ? 'Try ip route get 192.168.1.44.' : '', badges: () => number === 3 ?
    ['Saved ' + saved.address + ' · auto ' + (saved.autoconnect ? 'on' : 'off'), 'Live ' + live.address] :
    ['eth0 UP · ' + live.address, evidence || 'Virtual network ready'] };
}

const modeText = mode => ['r','w','x','r','w','x','r','w','x'].map((letter,i) => mode & (1 << (8-i)) ? letter : '-').join('');
function sshModel(number) {
  const address = '192.0.2.10', user = 'trainee', host = 'lab-server', remoteHome = '/home/trainee';
  // A synthetic public-key identifier, not cryptographic material.
  const knownHosts = new Map([[address, { algorithm: 'ssh-ed25519', label: 'AAAA...training...' }]]);
  const serverHostLabel = 'AAAA...training...';
  const config = { Host: host, HostName: address, User: user, IdentityFile: '~/.ssh/training', IdentitiesOnly: 'yes', Port: 22 };
  const remotePolicy = { permitrootlogin: 'no', passwordauthentication: 'no' };
  const reportText = 'Campus bulletin report\n'.padEnd(128, ' ');
  const local = new Map([
    ['/home/alex/report.txt', { text: reportText, mode: 0o644 }],
    ['/home/alex/inspect.batch', { text: 'pwd\nlpwd', mode: 0o644 }],
    ['/home/alex/upload.batch', { text: 'put report.txt incoming/report.txt\nls incoming', mode: 0o644 }],
    ['/home/alex/.ssh/config', { text: 'Host ' + config.Host + '\n  HostName ' + config.HostName + '\n  User ' + config.User + '\n  IdentityFile ' + config.IdentityFile + '\n  IdentitiesOnly ' + config.IdentitiesOnly, mode: 0o600 }],
  ]);
  // Each lesson is independent. The handoff recap starts with its prepared artifact.
  const remote = new Map(number === 7 ? [[remoteHome + '/incoming/report.txt', { text: reportText, mode: 0o644 }]] : []);
  let identityChecks = 0;
  const trusted = () => knownHosts.get(address)?.label === serverHostLabel;
  const targetOK = target => target === host || target === user + '@' + address;
  const byteSize = file => file.text === undefined ? file.bytes ?? 0 : new TextEncoder().encode(file.text).length;
  function lsLine(path, file, owner) {
    return '-' + modeText(file.mode) + ' 1 ' + owner + ' ' + owner + ' ' + byteSize(file) + ' Nov 25 ' + path.split('/').pop();
  }
  function readFile(map, path, owner, listing, operand) {
    if (!path) return fail(2, 'Path outside the virtual home.');
    const file = map.get(path);
    if (!file) return fail(2, "ls: cannot access '" + operand + "': No such file or directory");
    return ok(listing ? lsLine(path, file, owner) : file.text ?? '');
  }
  function remoteCheck(cmd) {
    const match = /^ssh (lab-server|trainee@192\.0\.2\.10) (.+)$/.exec(cmd);
    if (!match) return null;
    if (!targetOK(match[1]) || !trusted()) return fail(255, 'Host key verification failed in the virtual lab.');
    let statement = match[2];
    if ((statement.startsWith("'") && statement.endsWith("'")) || (statement.startsWith('"') && statement.endsWith('"')))
      statement = statement.slice(1,-1);
    const words = literalWords(statement);
    if (!words) return null;
    if (words.length === 1 && words[0] === 'whoami') return ok(user);
    if (words.length === 1 && words[0] === 'hostname') return ok(host);
    if (words.length !== 3) return null;
    const [op, flag, operand] = words, path = homePath(operand, remoteHome);
    if (!path || !path.startsWith(remoteHome + '/incoming/')) return fail(2, 'Only the virtual incoming directory is available.');
    if (op === 'test' && flag === '-f') return remote.has(path) ? ok() : fail(1);
    if (op === 'ls' && flag === '-l') return readFile(remote, path, user, true, operand);
    return null;
  }
  function copy(source, destination) {
    const src = homePath(source), dst = homePath(destination, remoteHome);
    if (!src || !dst || !dst.startsWith(remoteHome + '/incoming/')) return null;
    const file = local.get(src);
    if (!file?.text) return null;
    const copied = { text: file.text, mode: 0o644 };
    remote.set(dst, copied);
    return copied;
  }
  function batch(name) {
    const file = local.get('/home/alex/' + name);
    if (!file || !trusted()) return fail(255, 'Virtual SFTP session could not be established.');
    const lines = [];
    for (const line of file.text.split('\n')) {
      lines.push('sftp> ' + line);
      const words = literalWords(line);
      if (words?.length === 1 && words[0] === 'pwd') lines.push('Remote working directory: ' + remoteHome);
      else if (words?.length === 1 && words[0] === 'lpwd') lines.push('Local working directory: /home/alex');
      else if (words?.length === 3 && words[0] === 'put') {
        const transferred = copy(words[1], words[2]);
        if (!transferred) return fail(1, 'Virtual SFTP source or destination missing.');
        lines.push('Uploading ' + words[1] + ' to ' + words[2], '100% ' + byteSize(transferred) + ' B');
      } else if (words?.length === 2 && words[0] === 'ls' && words[1] === 'incoming') {
        lines.push(...[...remote.keys()].filter(p => p.startsWith(remoteHome + '/incoming/')).map(p => p.split('/').pop()).sort());
      } else return fail(1, 'Unsupported virtual batch command.');
    }
    return ok(lines.join('\n'));
  }
  function execute(cmd, exploratory = false) {
    if (exploratory) {
      // Read-only checks of the existing synthetic remote host and known paths.
      const check = remoteCheck(cmd);
      if (check !== null) return check;
      if (number === 3) {
        const words = literalWords(cmd);
        if (words?.length === 3 && ['test','ls'].includes(words[0])) {
          const [op, flag, operand] = words, path = homePath(operand);
          if (!['/home/alex/.ssh/training','/home/alex/.ssh/training.pub'].includes(path)) return null;
          if (op === 'test' && flag === '-f') return local.has(path) ? ok() : fail(1);
          if (op === 'ls' && flag === '-l') return readFile(local, path, 'alex', true, operand);
        }
      }
      return null;
    }
    switch (cmd) {
      case 'ssh -G lab-server':
        if (number === 1) return ok('host ' + config.Host + '\nuser ' + config.User + '\nhostname ' + config.HostName + '\nport ' + config.Port);
        if (number === 7) return ok('hostname ' + config.HostName + '\nuser ' + config.User + '\nidentitiesonly ' + config.IdentitiesOnly);
        return ok('host ' + config.Host + '\nuser ' + config.User + '\nhostname ' + config.HostName + '\nidentitiesonly ' + config.IdentitiesOnly);
      case 'ssh -G trainee@192.0.2.10':
        return ok('user ' + config.User + '\nhostname ' + config.HostName + '\nport ' + config.Port);
      case 'ssh-keygen -F 192.0.2.10': {
        const known = knownHosts.get(address);
        return known ? ok('# Host ' + address + ' found: line 1\n' + address + ' ' + known.algorithm + ' ' + known.label) : fail(1);
      }
      case 'ssh-keygen -t ed25519 -f ~/.ssh/training -C training': {
        if (local.has('/home/alex/.ssh/training')) return fail(1, 'Virtual key already exists; reset to retry.');
        // Metadata only. Never generate, expose or persist key material.
        local.set('/home/alex/.ssh/training', { kind: 'private', mode: 0o600, bytes: 0 });
        local.set('/home/alex/.ssh/training.pub', { kind: 'public', mode: 0o644, bytes: 0,
          fingerprint: 'SHA256:training-fingerprint', comment: 'training' });
        return ok('Generating public/private ed25519 key pair.\nPrivate key: /home/alex/.ssh/training\nPublic key: /home/alex/.ssh/training.pub');
      }
      case 'chmod 600 ~/.ssh/training': {
        const key = local.get('/home/alex/.ssh/training');
        if (!key) return fail(1, 'Virtual key does not exist.');
        key.mode = 0o600;
        return ok();
      }
      case 'ssh-keygen -lf ~/.ssh/training.pub': {
        const key = local.get('/home/alex/.ssh/training.pub');
        return key?.fingerprint ? ok('256 ' + key.fingerprint + ' ' + key.comment + ' (ED25519)') : fail(1, 'Virtual public key not found.');
      }
      case 'scp report.txt trainee@192.0.2.10:~/incoming/': {
        if (!trusted()) return fail(255, 'Virtual host identity not trusted.');
        const copied = copy('report.txt', 'incoming/report.txt');
        return copied ? ok('report.txt                    100%  ' + byteSize(copied) + ' B  12.0KB/s') : fail(1, 'Virtual report not found.');
      }
      case 'cat inspect.batch': case 'cat upload.batch': case 'cat ~/.ssh/config':
        return readFile(local, homePath(cmd.slice(4)), 'alex', false, cmd.slice(4));
      case 'sftp -b inspect.batch trainee@192.0.2.10': return batch('inspect.batch');
      case 'sftp -b upload.batch trainee@192.0.2.10': return batch('upload.batch');
      case 'sudo sshd -t': return remotePolicy ? ok() : fail(1, 'Invalid virtual server policy.');
      case 'sudo sshd -T | grep -E "^(permitrootlogin|passwordauthentication)"':
        return ok(Object.entries(remotePolicy).map(([key,value]) => key + ' ' + value).join('\n'));
      default: {
        const check = remoteCheck(cmd);
        if (check && check.code === 0 && / whoami$| hostname$/.test(cmd)) identityChecks++;
        return check;
      }
    }
  }
  return { execute, exploration: number === 3 ? 'Try ls -l ~/.ssh/training.' : [4,5,7].includes(number) ? "Try ssh lab-server 'test -f ~/incoming/report.txt'." : '', badges: () => {
    if (number === 3) {
      const privateKey = local.get('/home/alex/.ssh/training');
      return [privateKey ? 'Virtual key pair present' : 'No virtual keys', privateKey ? 'Private mode ' + privateKey.mode.toString(8) : 'No private key'];
    }
    if ([4,5,7].includes(number)) {
      const file = remote.get(remoteHome + '/incoming/report.txt');
      return ['Verified host ' + address, file ? 'Remote report · ' + byteSize(file) + ' B' : 'Remote report absent'];
    }
    return ['Host key verified', identityChecks ? 'Identity checks ' + identityChecks : 'Account ' + user];
  }};
}

const scriptFiles = {
  'health.sh': '#!/bin/bash\necho ready',
  'check.sh': '#!/bin/bash\nif [ -f "$1" ]; then echo found; else echo missing; fi',
  'loop.sh': '#!/bin/bash\nfor name in draft.txt report.txt; do\n  echo "$name"\ndone',
  'greet.sh': '#!/bin/bash\ngreet() { echo "Hello, $1"; }\ngreet "$1"',
  'safe.sh': '#!/bin/bash\nset -eu\nprintf "Would publish: %s\\n" "$1"',
};
function scriptingModel(number) {
  const files = new Map(Object.entries({
    ...scriptFiles,
    'draft.txt': 'Campus draft',
    'report.txt': 'Campus report',
    'Campus report.txt': 'A second virtual report with spaces',
  }).map(([name, text]) => ['/home/alex/' + name, text]));
  const env = new Map();
  let lastCode = 0, lastCommand = null, executions = 0, syntaxChecked = false, dryRuns = 0;
  const record = (result, cmd) => {
    if (result !== null) { lastCode = result.code; lastCommand = cmd; }
    return result;
  };
  const lookup = name => {
    const path = homePath(name);
    return path && files.has(path) ? files.get(path) : undefined;
  };
  function evaluateScript(name, args) {
    const script = lookup(name);
    if (!script || !Object.keys(scriptFiles).some(n => lookup(n) === script)) return fail(127, 'Script absent from the virtual fixture.');
    // Interpret the known reviewed templates, never evaluation of arbitrary code.
    if (script === scriptFiles['health.sh']) return ok(script.split('\n')[1].slice('echo '.length));
    if (script === scriptFiles['check.sh']) {
      const path = homePath(args[0] ?? '');
      return ok(path && files.has(path) ? 'found' : 'missing');
    }
    if (script === scriptFiles['loop.sh']) {
      const list = /^for name in (.+); do$/m.exec(script);
      const words = list && literalWords(list[1]);
      return words ? ok(words.join('\n')) : fail(2, 'Invalid virtual loop template.');
    }
    if (script === scriptFiles['greet.sh']) return ok('Hello, ' + (args[0] ?? ''));
    if (script === scriptFiles['safe.sh']) {
      if (!args.length) return fail(1, 'safe.sh: line 3: $1: unbound variable');
      dryRuns++;
      return ok('Would publish: ' + args[0]);
    }
    return null;
  }
  function checkSyntax(name) {
    const script = lookup(name);
    // Syntax-only validation of the small reviewed fixture templates, independent
    // of arguments and runtime checks; it never calls evaluateScript.
    if (!script || !Object.values(scriptFiles).includes(script)) return fail(2, 'Unknown virtual script syntax.');
    syntaxChecked = true;
    return ok();
  }
  function execute(cmd, exploratory = false) {
    if (!exploratory && cmd === 'echo "$REPORT"') return record(ok(env.get('REPORT') ?? ''), cmd);
    if (!exploratory && cmd === "echo '$REPORT'") return record(ok('$REPORT'), cmd);
    if (cmd === 'echo $?') return record(ok(String(lastCode)), cmd);
    const words = literalWords(cmd);
    if (!words?.length) return null;
    const [op, ...args] = words;
    if (op === 'export' && !exploratory && args.length === 1) {
      const m = /^(CAMPUS|REPORT)=(.*)$/.exec(args[0]);
      if (!m) return null;
      env.set(m[1], m[2]);
      return record(ok(), cmd);
    }
    if (op === 'printenv' && args.length === 1 && ['CAMPUS','REPORT'].includes(args[0]))
      return record(env.has(args[0]) ? ok(env.get(args[0])) : fail(1), cmd);
    if (op === 'cat' && args.length === 1) {
      const path = homePath(args[0]);
      if (!path) return record(fail(1, 'Path outside the virtual home.'), cmd);
      return record(files.has(path) ? ok(files.get(path)) : fail(1, 'Virtual file does not exist.'), cmd);
    }
    if (op === 'test' && args.length === 2 && args[0] === '-f') {
      const path = homePath(args[1]);
      if (!path) return record(fail(1, 'Path outside the virtual home.'), cmd);
      return record(files.has(path) ? ok() : fail(1), cmd);
    }
    if (op !== 'bash' || !args.length) return null;
    if (args[0] === '-n') {
      if (args.length !== 2) return null;
      return record(checkSyntax(args[1]), cmd);
    }
    // Only known benign scripts may execute, on their corresponding lesson.
    const name = homePath(args[0])?.split('/').pop();
    const allowed = ({1:'health.sh',3:'check.sh',4:'loop.sh',5:'greet.sh',6:'safe.sh',7:'health.sh'})[number];
    if (name !== allowed) return null;
    const result = evaluateScript(args[0], args.slice(1));
    if (result !== null) executions++;
    return record(result, cmd);
  }
  const expectedDryRun = number === 6 ? 'bash safe.sh report.txt' : number === 7 ? 'bash health.sh' : null;
  return {
    execute,
    exploration: ({3:"Try bash check.sh 'Campus report.txt'.",5:"Try bash greet.sh 'Night Shift'.",6:"Try bash safe.sh draft.txt or test -f published.txt."})[number] ?? '',
    ready: command => command !== 'echo $?' || !expectedDryRun || lastCommand === expectedDryRun,
    replay: (cmd, nextCommand) => nextCommand === 'echo $?' && cmd === expectedDryRun,
    badges: () => {
      if (number === 2) return ['CAMPUS: ' + (env.get('CAMPUS') ?? 'unset'), 'REPORT: ' + (env.get('REPORT') ?? 'unset')];
      if (number === 6) return ['Syntax ' + (syntaxChecked ? 'valid' : 'unchecked'), 'Dry runs ' + dryRuns + ' · no writes'];
      return ['Virtual files ' + files.size, 'Runs ' + executions + ' · exit ' + lastCode];
    },
  };
}

export function lessonModel(topic, step) {
  if (topic === 'networking') return networkingModel(step);
  if (topic === 'ssh') return sshModel(step);
  if (topic === 'scripting') return scriptingModel(step);
  return null;
}

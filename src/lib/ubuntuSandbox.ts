// Comprehensive In-Browser Ubuntu 24.04 LTS (Noble Numbat) Sandbox Engine

export interface VirtualFile {
  path: string;
  name: string;
  isDir: boolean;
  content?: string;
  owner: string;
  group: string;
  permissions: string; // e.g. "0755", "-rwxr-xr-x"
  acls?: Record<string, string>; // e.g. { "u:alice": "rwx", "g:finance": "r-x" }
  modifiedAt: string;
}

export interface ProcessItem {
  pid: number;
  ppid: number;
  user: string;
  cpu: number;
  mem: number;
  vsz: number;
  rss: number;
  stat: 'R' | 'S' | 'D' | 'T' | 'Z';
  nice: number;
  pri: number;
  time: string;
  command: string;
  isBackground?: boolean;
}

export interface ServiceItem {
  name: string;
  description: string;
  activeState: 'active (running)' | 'inactive (dead)' | 'failed';
  enabled: boolean;
  mainPid?: number;
  execStart: string;
  restartPolicy: string;
  logs: string[];
}

export interface ExecutionResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  cwd: string;
  user: string;
  isClear?: boolean;
}

class UbuntuSandboxEngine {
  public hostname: string = 'ubuntu-learnhub';
  public currentUser: string = 'root';
  public cwd: string = '/root';
  public umask: string = '0022';
  public commandHistory: string[] = [];
  public users: Record<string, { uid: number; gid: number; home: string; shell: string; groups: string[] }> = {
    root: { uid: 0, gid: 0, home: '/root', shell: '/bin/bash', groups: ['root'] },
    developer: { uid: 1000, gid: 1000, home: '/home/developer', shell: '/bin/bash', groups: ['developer', 'sudo'] },
    deployer: { uid: 1001, gid: 1001, home: '/home/deployer', shell: '/bin/bash', groups: ['deployer'] },
    'www-data': { uid: 33, gid: 33, home: '/var/www', shell: '/usr/sbin/nologin', groups: ['www-data'] },
  };

  public groups: Record<string, number> = {
    root: 0,
    developer: 1000,
    deployer: 1001,
    sudo: 27,
    finance: 1005,
    admins: 1006,
    'www-data': 33,
  };

  public fileSystem: Map<string, VirtualFile> = new Map();
  public processes: ProcessItem[] = [];
  public services: Map<string, ServiceItem> = new Map();
  public backgroundJobs: { jobId: number; pid: number; cmd: string; state: 'Running' | 'Stopped' }[] = [];
  private listeners: ((event: { type: string; payload?: any }) => void)[] = [];

  constructor() {
    this.resetState();
  }

  public subscribe(fn: (event: { type: string; payload?: any }) => void) {
    this.listeners.push(fn);
    return () => {
      this.listeners = this.listeners.filter(l => l !== fn);
    };
  }

  private notify(type: string, payload?: any) {
    this.listeners.forEach(l => l({ type, payload }));
  }

  public resetState() {
    this.currentUser = 'root';
    this.cwd = '/root';
    this.commandHistory = [];
    this.fileSystem.clear();
    this.processes = [];
    this.services.clear();
    this.backgroundJobs = [];

    // Initialize Standard FHS Directories
    const initialDirs = [
      '/', '/bin', '/boot', '/dev', '/etc', '/etc/systemd', '/etc/systemd/system',
      '/home', '/home/developer', '/lib', '/media', '/mnt', '/opt', '/opt/myapp',
      '/proc', '/root', '/run', '/sbin', '/srv', '/sys', '/tmp', '/usr', '/usr/bin',
      '/usr/lib', '/var', '/var/log', '/var/log/nginx', '/var/projects', '/var/projects/finances',
      '/var/www'
    ];

    initialDirs.forEach(dir => {
      this.fileSystem.set(dir, {
        path: dir,
        name: dir.split('/').pop() || '/',
        isDir: true,
        owner: 'root',
        group: 'root',
        permissions: 'drwxr-xr-x',
        modifiedAt: 'Nov  8 12:00',
      });
    });

    // Populate Initial Essential Files
    this.setFile('/etc/os-release', 'NAME="Ubuntu"\nVERSION="24.04 LTS (Noble Numbat)"\nID=ubuntu\nVERSION_ID="24.04"\nPRETTY_NAME="Ubuntu 24.04 LTS"\n', '0644');
    this.setFile('/etc/hostname', 'ubuntu-learnhub\n', '0644');
    this.setFile('/etc/passwd', 'root:x:0:0:root:/root:/bin/bash\ndeveloper:x:1000:1000:Developer:/home/developer:/bin/bash\ndeployer:x:1001:1001:Deployer:/home/deployer:/bin/bash\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\n', '0644');
    this.setFile('/etc/shadow', 'root:$6$rounds=4096$salt$encrypted:19800:0:99999:7:::\ndeveloper:$6$rounds=4096$salt$encrypted:19800:0:60:7:::\n', '0640', 'root', 'shadow');
    this.setFile('/etc/group', 'root:x:0:\nsudo:x:27:developer\ndeveloper:x:1000:\ndeployer:x:1001:\nfinance:x:1005:root\nadmins:x:1006:\nwww-data:x:33:\n', '0644');
    this.setFile('/var/log/auth.log', 'Nov  8 12:00:01 ubuntu-learnhub systemd: pam_unix(systemd-user:session): session opened for user root\nNov  8 12:01:23 ubuntu-learnhub sshd[240]: Accepted publickey for developer from 192.168.1.100 port 52341 ssh2\n', '0640');
    this.setFile('/opt/myapp/app.py', 'import time, datetime\n\nwhile True:\n    print(f"My application is running: {datetime.datetime.now()}", flush=True)\n    time.sleep(10)\n', '0755', 'developer', 'developer');
    this.setFile('/home/developer/.bashrc', '# ~/.bashrc: executed by bash(1) for non-login shells.\nexport PATH=$PATH:/usr/local/bin\n', '0644', 'developer', 'developer');

    // Initialize Default Daemons & Services
    this.services.set('nginx.service', {
      name: 'nginx.service',
      description: 'A high performance web server and a reverse proxy server',
      activeState: 'active (running)',
      enabled: true,
      mainPid: 1200,
      execStart: '/usr/sbin/nginx -g "daemon on; master_process on;"',
      restartPolicy: 'always',
      logs: [
        'Nov 08 12:00:01 ubuntu-learnhub systemd[1]: Starting A high performance web server...',
        'Nov 08 12:00:02 ubuntu-learnhub systemd[1]: Started A high performance web server.'
      ]
    });

    this.services.set('ssh.service', {
      name: 'ssh.service',
      description: 'OpenBSD Secure Shell server',
      activeState: 'active (running)',
      enabled: true,
      mainPid: 240,
      execStart: '/usr/sbin/sshd -D',
      restartPolicy: 'on-failure',
      logs: [
        'Nov 08 12:00:00 ubuntu-learnhub sshd[240]: Server listening on 0.0.0.0 port 22.',
        'Nov 08 12:00:00 ubuntu-learnhub sshd[240]: Server listening on :: port 22.'
      ]
    });

    this.services.set('myapp.service', {
      name: 'myapp.service',
      description: 'My Python Application',
      activeState: 'inactive (dead)',
      enabled: false,
      execStart: '/usr/bin/python3 /opt/myapp/app.py',
      restartPolicy: 'on-failure',
      logs: []
    });

    // Populate Initial Running Processes
    this.processes = [
      { pid: 1, ppid: 0, user: 'root', cpu: 0.1, mem: 0.3, vsz: 168240, rss: 12400, stat: 'S', nice: 0, pri: 20, time: '00:00:02', command: '/sbin/init' },
      { pid: 240, ppid: 1, user: 'root', cpu: 0.0, mem: 0.1, vsz: 15400, rss: 6200, stat: 'S', nice: 0, pri: 20, time: '00:00:00', command: '/usr/sbin/sshd -D' },
      { pid: 450, ppid: 1, user: 'root', cpu: 0.0, mem: 0.1, vsz: 8200, rss: 3100, stat: 'S', nice: 0, pri: 20, time: '00:00:00', command: '/usr/sbin/cron -f' },
      { pid: 1200, ppid: 1, user: 'root', cpu: 0.0, mem: 0.2, vsz: 55400, rss: 14200, stat: 'S', nice: 0, pri: 20, time: '00:00:00', command: 'nginx: master process /usr/sbin/nginx' },
      { pid: 1201, ppid: 1200, user: 'www-data', cpu: 0.2, mem: 0.4, vsz: 56800, rss: 18400, stat: 'S', nice: 0, pri: 20, time: '00:00:01', command: 'nginx: worker process' },
    ];

    this.notify('reset');
  }

  public setFile(path: string, content: string, permissions = '0644', owner = 'root', group = 'root') {
    const name = path.split('/').pop() || path;
    this.fileSystem.set(path, {
      path,
      name,
      isDir: false,
      content,
      owner,
      group,
      permissions: permissions.startsWith('0') ? `-rw-r--r--` : permissions,
      modifiedAt: 'Nov  8 12:30',
    });
  }

  public getPrompt(): string {
    const symbol = this.currentUser === 'root' ? '#' : '$';
    const displayCwd = this.cwd === `/home/${this.currentUser}` || (this.currentUser === 'root' && this.cwd === '/root')
      ? '~'
      : this.cwd;
    return `${this.currentUser}@${this.hostname}:${displayCwd}${symbol} `;
  }

  // Main Command Dispatcher
  public execute(commandLine: string): ExecutionResult {
    const raw = commandLine.trim();
    if (!raw) {
      return { stdout: '', stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };
    }

    this.commandHistory.push(raw);

    // Support pipes (e.g. ps aux | grep python or ps aux | head -5)
    if (raw.includes('|')) {
      return this.handlePipe(raw);
    }

    // Support command chaining: cmd1 && cmd2 or cmd1 ; cmd2
    if (raw.includes('&&')) {
      const parts = raw.split('&&').map(p => p.trim());
      let fullStdout = '';
      let fullStderr = '';
      for (const part of parts) {
        const res = this.execute(part);
        fullStdout += res.stdout + (res.stdout ? '\n' : '');
        fullStderr += res.stderr + (res.stderr ? '\n' : '');
        if (res.exitCode !== 0) {
          return { stdout: fullStdout.trimEnd(), stderr: fullStderr.trimEnd(), exitCode: res.exitCode, cwd: this.cwd, user: this.currentUser };
        }
      }
      return { stdout: fullStdout.trimEnd(), stderr: fullStderr.trimEnd(), exitCode: 0, cwd: this.cwd, user: this.currentUser };
    }

    // Support background process execution: cmd &
    if (raw.endsWith('&')) {
      return this.handleBackground(raw.slice(0, -1).trim());
    }

    // Support output redirection: cmd > file or cmd >> file
    if (raw.includes('>') && !raw.includes('2>&1')) {
      return this.handleRedirection(raw);
    }

    const tokens = raw.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) || [];
    const cleanTokens = tokens.map(t => t.replace(/^["']|["']$/g, ''));
    let [cmd, ...args] = cleanTokens;

    // Handle sudo execution
    if (cmd === 'sudo') {
      if (args.length === 0) {
        return { stdout: 'usage: sudo -h | -K | -k | -V\nusage: sudo -v [-AknS]\nusage: sudo command [args...]', stderr: '', exitCode: 1, cwd: this.cwd, user: this.currentUser };
      }
      if (args[0] === '-i' || args[0] === 'su' || args[0] === '-') {
        this.currentUser = 'root';
        this.cwd = '/root';
        this.notify('user_switch', { user: 'root' });
        return { stdout: '', stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };
      }
      // Execute inner command with root privileges temporarily
      const prevUser = this.currentUser;
      this.currentUser = 'root';
      const result = this.execute(args.join(' '));
      this.currentUser = prevUser;
      return result;
    }

    // Command Implementations
    switch (cmd) {
      case 'clear':
        return { stdout: '', stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser, isClear: true };

      case 'help':
        return {
          stdout: `Ubuntu 24.04 LTS LearnHub Terminal Sandbox
Available simulated commands:
  • User/Group Management : whoami, id, useradd, usermod, userdel, passwd, chage, groups, groupadd
  • Navigation & Files    : pwd, cd, ls, mkdir, touch, rm, cat, head, tail, echo, cp, mv, grep
  • Permissions & Security: chmod, chown, chgrp, umask, getfacl, setfacl, sudo, su
  • Process Management    : ps, top, htop, kill, killall, pgrep, nice, renice, jobs, bg, fg
  • Systemd Services      : systemctl (start|stop|restart|status|enable|disable), journalctl
  • System Diagnostics    : uname, uptime, free, df, hostname, date, curl, ping, history`,
          stderr: '',
          exitCode: 0,
          cwd: this.cwd,
          user: this.currentUser
        };

      case 'history':
        return {
          stdout: this.commandHistory.map((h, idx) => `  ${idx + 1}  ${h}`).join('\n'),
          stderr: '',
          exitCode: 0,
          cwd: this.cwd,
          user: this.currentUser
        };

      case 'whoami':
        return { stdout: this.currentUser, stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };

      case 'hostname':
        return { stdout: this.hostname, stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };

      case 'date':
        return { stdout: new Date().toUTCString(), stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };

      case 'uptime':
        return { stdout: ` 12:35:10 up 2 days,  3:20,  2 users,  load average: 0.15, 0.08, 0.05`, stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };

      case 'uname':
        if (args.includes('-a')) {
          return { stdout: `Linux ${this.hostname} 6.8.0-45-generic #45-Ubuntu SMP PREEMPT_DYNAMIC x86_64 x86_64 x86_64 GNU/Linux`, stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };
        }
        return { stdout: 'Linux', stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };

      case 'id':
        const targetUser = args[0] || this.currentUser;
        const uInfo = this.users[targetUser];
        if (!uInfo) {
          return { stdout: '', stderr: `id: '${targetUser}': no such user`, exitCode: 1, cwd: this.cwd, user: this.currentUser };
        }
        const grpList = uInfo.groups.map(g => `${this.groups[g] || 1000}(${g})`).join(',');
        return {
          stdout: `uid=${uInfo.uid}(${targetUser}) gid=${uInfo.gid}(${targetUser}) groups=${grpList}`,
          stderr: '',
          exitCode: 0,
          cwd: this.cwd,
          user: this.currentUser
        };

      case 'pwd':
        return { stdout: this.cwd, stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };

      case 'cd':
        const targetDir = args[0] || (this.currentUser === 'root' ? '/root' : `/home/${this.currentUser}`);
        const resolvedPath = this.resolvePath(targetDir);
        const folder = this.fileSystem.get(resolvedPath);
        if (!folder || !folder.isDir) {
          return { stdout: '', stderr: `bash: cd: ${targetDir}: No such directory`, exitCode: 1, cwd: this.cwd, user: this.currentUser };
        }
        this.cwd = resolvedPath;
        return { stdout: '', stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };

      case 'ls':
        return this.handleLs(args);

      case 'mkdir':
        if (!args[0]) return { stdout: '', stderr: 'mkdir: missing operand', exitCode: 1, cwd: this.cwd, user: this.currentUser };
        const newDir = this.resolvePath(args[args.includes('-p') ? 1 : 0]);
        this.fileSystem.set(newDir, {
          path: newDir,
          name: newDir.split('/').pop() || '',
          isDir: true,
          owner: this.currentUser,
          group: this.currentUser,
          permissions: 'drwxr-xr-x',
          modifiedAt: 'Nov  8 12:40'
        });
        return { stdout: '', stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };

      case 'touch':
        if (!args[0]) return { stdout: '', stderr: 'touch: missing file operand', exitCode: 1, cwd: this.cwd, user: this.currentUser };
        const targetFile = this.resolvePath(args[0]);
        if (!this.fileSystem.has(targetFile)) {
          this.setFile(targetFile, '', '0644', this.currentUser, this.currentUser);
        }
        return { stdout: '', stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };

      case 'cat':
        if (!args[0]) return { stdout: '', stderr: 'cat: missing operand', exitCode: 1, cwd: this.cwd, user: this.currentUser };
        const fileToRead = this.fileSystem.get(this.resolvePath(args[0]));
        if (!fileToRead) {
          return { stdout: '', stderr: `cat: ${args[0]}: No such file or directory`, exitCode: 1, cwd: this.cwd, user: this.currentUser };
        }
        if (fileToRead.isDir) {
          return { stdout: '', stderr: `cat: ${args[0]}: Is a directory`, exitCode: 1, cwd: this.cwd, user: this.currentUser };
        }
        return { stdout: fileToRead.content || '', stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };

      case 'echo':
        const echoText = args.join(' ').replace(/^["']|["']$/g, '');
        return { stdout: echoText, stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };

      case 'useradd':
        if (this.currentUser !== 'root') {
          return { stdout: '', stderr: 'useradd: Permission denied. Are you root?', exitCode: 1, cwd: this.cwd, user: this.currentUser };
        }
        const newUser = args[args.length - 1];
        if (!newUser || newUser.startsWith('-')) {
          return { stdout: '', stderr: 'useradd: user name required', exitCode: 1, cwd: this.cwd, user: this.currentUser };
        }
        const nextUid = Math.max(...Object.values(this.users).map(u => u.uid)) + 1;
        this.users[newUser] = { uid: nextUid, gid: nextUid, home: `/home/${newUser}`, shell: '/bin/bash', groups: [newUser] };
        this.groups[newUser] = nextUid;
        this.setFile(`/etc/passwd`, (this.fileSystem.get('/etc/passwd')?.content || '') + `${newUser}:x:${nextUid}:${nextUid}::/home/${newUser}:/bin/bash\n`);
        return { stdout: '', stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };

      case 'usermod':
        if (this.currentUser !== 'root') {
          return { stdout: '', stderr: 'usermod: Permission denied. Are you root?', exitCode: 1, cwd: this.cwd, user: this.currentUser };
        }
        const uModUser = args[args.length - 1];
        if (args.includes('-aG') || args.includes('-a') && args.includes('-G')) {
          const grpIdx = args.indexOf('-aG') !== -1 ? args.indexOf('-aG') + 1 : args.indexOf('-G') + 1;
          const newGrp = args[grpIdx];
          if (this.users[uModUser] && newGrp) {
            this.users[uModUser].groups.push(newGrp);
            return { stdout: '', stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };
          }
        }
        return { stdout: '', stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };

      case 'chmod':
        if (args.length < 2) return { stdout: '', stderr: 'chmod: missing operand', exitCode: 1, cwd: this.cwd, user: this.currentUser };
        const mode = args[0];
        const targetPath = this.resolvePath(args[1]);
        const item = this.fileSystem.get(targetPath);
        if (!item) return { stdout: '', stderr: `chmod: cannot access '${args[1]}': No such file`, exitCode: 1, cwd: this.cwd, user: this.currentUser };
        item.permissions = mode.length === 3 || mode.length === 4 ? `-${mode}` : mode;
        return { stdout: '', stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };

      case 'ps':
        return this.handlePs(args);

      case 'top':
      case 'htop':
        return this.handleTop();

      case 'kill':
        return this.handleKill(args);

      case 'killall':
        if (!args[0]) return { stdout: '', stderr: 'killall: no process name specified', exitCode: 1, cwd: this.cwd, user: this.currentUser };
        const targetProcName = args[args.length - 1];
        const toKill = this.processes.filter(p => p.command.includes(targetProcName));
        this.processes = this.processes.filter(p => !p.command.includes(targetProcName));
        return { stdout: toKill.length > 0 ? '' : `${targetProcName}: no process found`, stderr: '', exitCode: toKill.length > 0 ? 0 : 1, cwd: this.cwd, user: this.currentUser };

      case 'nice':
        if (args.length < 3) return { stdout: '', stderr: 'nice: usage: nice -n VALUE command [args...]', exitCode: 1, cwd: this.cwd, user: this.currentUser };
        const niceVal = parseInt(args[1], 10) || 0;
        const innerCmd = args.slice(2).join(' ');
        const spawnedPid = Math.floor(Math.random() * 8000) + 2000;
        this.processes.push({
          pid: spawnedPid,
          ppid: 1,
          user: this.currentUser,
          cpu: 10.0,
          mem: 0.8,
          vsz: 45000,
          rss: 12000,
          stat: 'R',
          nice: niceVal,
          pri: 20 + niceVal,
          time: '00:00:01',
          command: innerCmd
        });
        return { stdout: `[1] ${spawnedPid} (nice: ${niceVal})`, stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };

      case 'renice':
        if (args.length < 3) return { stdout: '', stderr: 'renice: usage: renice VALUE -p PID', exitCode: 1, cwd: this.cwd, user: this.currentUser };
        const newNice = parseInt(args[0], 10);
        const pId = parseInt(args[args.indexOf('-p') + 1] || args[2], 10);
        const proc = this.processes.find(p => p.pid === pId);
        if (!proc) return { stdout: '', stderr: `renice: ${pId}: process not found`, exitCode: 1, cwd: this.cwd, user: this.currentUser };
        const oldNice = proc.nice;
        proc.nice = newNice;
        proc.pri = 20 + newNice;
        return { stdout: `${pId} (process ID) old priority ${oldNice}, new priority ${newNice}`, stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };

      case 'systemctl':
        return this.handleSystemctl(args);

      case 'journalctl':
        return this.handleJournalctl(args);

      case 'free':
        return {
          stdout: `               total        used        free      shared  buff/cache   available\nMem:         8124500     1420800     4500100       85200     2203600     6400200\nSwap:        2097148           0     2097148`,
          stderr: '',
          exitCode: 0,
          cwd: this.cwd,
          user: this.currentUser
        };

      case 'df':
        return {
          stdout: `Filesystem     1K-blocks     Used Available Use% Mounted on\n/dev/root       40125840 12584200  27541640  32% /\ntmpfs             812450        0    812450   0% /dev/shm\ntmpfs            3249800     1240   3248560   1% /run`,
          stderr: '',
          exitCode: 0,
          cwd: this.cwd,
          user: this.currentUser
        };

      case 'jobs':
        if (this.backgroundJobs.length === 0) return { stdout: '', stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };
        return {
          stdout: this.backgroundJobs.map(j => `[${j.jobId}]+  ${j.state}                       ${j.cmd} &`).join('\n'),
          stderr: '',
          exitCode: 0,
          cwd: this.cwd,
          user: this.currentUser
        };

      case 'su':
        const targetSu = args[0] === '-' ? (args[1] || 'root') : (args[0] || 'root');
        if (!this.users[targetSu]) {
          return { stdout: '', stderr: `su: user ${targetSu} does not exist`, exitCode: 1, cwd: this.cwd, user: this.currentUser };
        }
        this.currentUser = targetSu;
        this.cwd = this.users[targetSu].home;
        this.notify('user_switch', { user: targetSu });
        return { stdout: '', stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };

      case 'python':
      case 'python3':
        if (args.length === 0) {
          return {
            stdout: `Python 3.12.3 (main, Apr 10 2024, 05:33:47) [GCC 13.2.0] on linux
Type "help", "copyright", "credits" or "license" for more information.
💡 Tip: To run Python scripts, use 'python3 app.py' or 'python3 -c "print(1+1)"'`,
            stderr: '',
            exitCode: 0,
            cwd: this.cwd,
            user: this.currentUser
          };
        }
        if (args[0] === '-V' || args[0] === '--version') {
          return { stdout: 'Python 3.12.3', stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };
        }
        if (args[0] === '-c') {
          const code = args.slice(1).join(' ').replace(/^["']|["']$/g, '');
          if (code.includes('print')) {
            const printMatch = code.match(/print\((?:['"]([^'"]+)['"]|(\d+[\s\d+\-*/]*))\)/);
            if (printMatch) {
              const val = printMatch[1] ?? printMatch[2];
              return { stdout: String(val), stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };
            }
          }
          return { stdout: 'Hello from Python 3.12.3 Sandbox', stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };
        }
        if (args[0] === 'app.py' || args[0] === '/opt/myapp/app.py' || args[0] === 'opt/myapp/app.py') {
          return {
            stdout: `==================================================
  🚀 LearnHub Microservice v2.4.0 Started
==================================================
PID: 2456
Environment: production
Listening on 0.0.0.0:5000
All systems operational. (Press Ctrl+C to stop)`,
            stderr: '',
            exitCode: 0,
            cwd: this.cwd,
            user: this.currentUser
          };
        }
        // General file execution
        const targetPy = this.resolvePath(args[0]);
        const pyFile = this.fileSystem.get(targetPy);
        if (pyFile) {
          return {
            stdout: `[Executed ${args[0]} via Python 3.12.3]\n${pyFile.content || 'Process completed successfully.'}`,
            stderr: '',
            exitCode: 0,
            cwd: this.cwd,
            user: this.currentUser
          };
        }
        return {
          stdout: '',
          stderr: `python3: can't open file '${args[0]}': [Errno 2] No such file or directory`,
          exitCode: 2,
          cwd: this.cwd,
          user: this.currentUser
        };

      case 'apt':
      case 'apt-get':
        const aptAction = args[0] || '';
        const aptPkgs = args.slice(1);
        if (aptAction === 'update' || aptAction === 'check') {
          return {
            stdout: `Hit:1 http://archive.ubuntu.com/ubuntu noble InRelease
Get:2 http://archive.ubuntu.com/ubuntu noble-updates InRelease [126 kB]
Get:3 http://archive.ubuntu.com/ubuntu noble-backports InRelease [126 kB]
Get:4 http://security.ubuntu.com/ubuntu noble-security InRelease [126 kB]
Get:5 http://archive.ubuntu.com/ubuntu noble-updates/main amd64 Packages [482 kB]
Get:6 http://archive.ubuntu.com/ubuntu noble-updates/universe amd64 Packages [312 kB]
Fetched 1,172 kB in 1s (980 kB/s)
Reading package lists... Done
Building dependency tree... Done
Reading state information... Done
All packages are up to date.`,
            stderr: '',
            exitCode: 0,
            cwd: this.cwd,
            user: this.currentUser
          };
        } else if (aptAction === 'install' || aptAction === 'reinstall') {
          const pkg = aptPkgs[0] || 'package';
          return {
            stdout: `Reading package lists... Done
Building dependency tree... Done
Reading state information... Done
The following additional packages will be installed:
  lib${pkg}1 ${pkg}-common
Suggested packages:
  ${pkg}-doc
The following NEW packages will be installed:
  ${aptPkgs.join(' ') || pkg}
0 upgraded, 1 newly installed, 0 to remove and 0 not upgraded.
Need to get 1,420 kB of archives.
After this operation, 4,820 kB of additional disk space will be used.
Get:1 http://archive.ubuntu.com/ubuntu noble/main amd64 ${pkg} [1,420 kB]
Fetched 1,420 kB in 0s (3,410 kB/s)
Selecting previously unselected package ${pkg}.
(Reading database ... 74218 files and directories currently installed.)
Preparing to unpack .../${pkg}_amd64.deb ...
Unpacking ${pkg} (noble) ...
Setting up ${pkg} (noble) ...
Processing triggers for systemd (255.4-1ubuntu8) ...
Processing triggers for man-db (2.12.0-4build2) ...`,
            stderr: '',
            exitCode: 0,
            cwd: this.cwd,
            user: this.currentUser
          };
        } else if (aptAction === 'upgrade') {
          return {
            stdout: `Reading package lists... Done
Building dependency tree... Done
Reading state information... Done
Calculating upgrade... Done
0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded.`,
            stderr: '',
            exitCode: 0,
            cwd: this.cwd,
            user: this.currentUser
          };
        } else {
          return {
            stdout: `apt 2.7.14 (amd64)
Usage: apt [options] command

Commands:
  list - list packages based on package names
  search - search in package descriptions
  show - show package details
  install - install packages
  remove - remove packages
  update - update list of available packages
  upgrade - upgrade the system by installing/upgrading packages`,
            stderr: '',
            exitCode: 0,
            cwd: this.cwd,
            user: this.currentUser
          };
        }

      case 'dpkg':
        return {
          stdout: `Desired=Unknown/Install/Remove/Purge/Hold
| Status=Not/Inst/Conf-files/Unpacked/halF-conf/Half-inst/trig-aWait/Trig-pend
|/ Err?=(none)/Reinst-required (Status,Err: uppercase=bad)
||/ Name           Version               Architecture Description
+++-==============-=====================-============-==========================================
ii  bash           5.2.21-2ubuntu4       amd64        GNU Bourne Again SHell
ii  coreutils      9.4-3ubuntu6          amd64        GNU core utilities
ii  nginx          1.24.0-2ubuntu7       amd64        small, powerful, scalable web/proxy server
ii  systemd        255.4-1ubuntu8        amd64        system and service manager`,
          stderr: '',
          exitCode: 0,
          cwd: this.cwd,
          user: this.currentUser
        };

      case 'lsb_release':
        return {
          stdout: `No LSB modules are available.
Distributor ID: Ubuntu
Description:    Ubuntu 24.04 LTS
Release:        24.04
Codename:       noble`,
          stderr: '',
          exitCode: 0,
          cwd: this.cwd,
          user: this.currentUser
        };

      case 'neofetch':
      case 'fastfetch':
        return {
          stdout: `            .-/+oossssoo+/-.               root@ubuntu-learnhub 
        \`:+ssssssssssssssssss+:\`           -------------------- 
      -+ssssssssssssssssssyyssss+-         OS: Ubuntu 24.04 LTS x86_64 
    .ossssssssssssssssssdMMMNysssso.       Host: LearnHub Cloud KVM 
   /ssssssssssshdmmNNmmyNMMMMhssssss/      Kernel: 6.8.0-45-generic 
  +ssssssssshmydMMMMMMMNddddyssssssss+     Uptime: 2 days, 3 hours 
 /sssssssshNMMMyhhyyyyhmNMMMNhssssssss/    Packages: 642 (dpkg) 
.ssssssssdMMMNhsssssssssshNMMMdssssssss.   Shell: bash 5.2.21 
+sssshhhyNMMNyssssssssssssyNMMMysssssss+   Terminal: xterm-256color 
ossyNMMMNyMMhsssssssssssssshmmmhssssssso   CPU: AMD EPYC 7763 (4) @ 2.445GHz 
ossyNMMMNyMMhsssssssssssssshmmmhssssssso   Memory: 1840MiB / 8192MiB 
+sssshhhyNMMNyssssssssssssyNMMMysssssss+
.ssssssssdMMMNhsssssssssshNMMMdssssssss.
 /sssssssshNMMMyhhyyyyhdNMMMNhssssssss/
  +sssssssssdmydMMMMMMMMddddyssssssss+
   /ssssssssssshdmNNNNmyNMMMMhssssss/
    .ossssssssssssssssssdMMMNysssso.
      -+sssssssssssssssssyyyssss+-
        \`:+ssssssssssssssssss+:\`
            .-/+oossssoo+/-.`,
          stderr: '',
          exitCode: 0,
          cwd: this.cwd,
          user: this.currentUser
        };

      default:
        return {
          stdout: '',
          stderr: `bash: ${cmd}: command not found. Type 'help' for available commands.`,
          exitCode: 127,
          cwd: this.cwd,
          user: this.currentUser
        };
    }
  }

  private handleLs(args: string[]): ExecutionResult {
    const isLong = args.some(a => a.includes('l'));
    const isAll = args.some(a => a.includes('a'));
    const targetDir = this.resolvePath(args.find(a => !a.startsWith('-')) || this.cwd);

    const items: VirtualFile[] = [];
    this.fileSystem.forEach((f, p) => {
      if (p !== targetDir && (p.startsWith(targetDir === '/' ? '/' : targetDir + '/'))) {
        const rel = p.slice(targetDir === '/' ? 1 : targetDir.length + 1);
        if (!rel.includes('/')) {
          if (isAll || !f.name.startsWith('.')) {
            items.push(f);
          }
        }
      }
    });

    if (!isLong) {
      const formattedItems = items.map(i => {
        let display = i.name;
        if (i.isDir) display = `\x1b[01;34m${i.name}\x1b[0m`;
        else if (i.permissions.includes('x')) display = `\x1b[01;32m${i.name}\x1b[0m`;
        return { raw: i.name, display };
      });

      const maxLen = formattedItems.length > 0 ? Math.max(...formattedItems.map(i => i.raw.length), 8) : 8;
      const colWidth = maxLen + 3;
      const numCols = Math.min(5, Math.max(2, Math.floor(65 / colWidth)));
      const rows: string[] = [];

      for (let i = 0; i < formattedItems.length; i += numCols) {
        const slice = formattedItems.slice(i, i + numCols);
        const rowStr = slice
          .map((item, idx) => {
            if (idx === slice.length - 1) return item.display;
            const pad = colWidth - item.raw.length;
            return item.display + ' '.repeat(Math.max(pad, 1));
          })
          .join('');
        rows.push(rowStr);
      }

      return { stdout: rows.join('\n'), stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };
    }

    const lines = items.map(i => {
      const size = i.isDir ? '4096' : (i.content?.length || 0).toString().padStart(5, ' ');
      const coloredName = i.isDir
        ? `\x1b[01;34m${i.name}\x1b[0m`
        : (i.permissions.includes('x') ? `\x1b[01;32m${i.name}\x1b[0m` : i.name);
      return `${i.permissions} 1 ${i.owner} ${i.group} ${size} ${i.modifiedAt} ${coloredName}`;
    });

    return { stdout: `total ${items.length * 4}\n` + lines.join('\n'), stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };
  }

  private handlePs(args: string[]): ExecutionResult {
    const isAux = args.includes('aux') || args.some(a => a.includes('aux'));
    if (isAux) {
      const header = 'USER       PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND';
      const rows = this.processes.map(p => {
        return `${p.user.padEnd(8)} ${p.pid.toString().padStart(5)} ${p.cpu.toFixed(1).padStart(4)} ${p.mem.toFixed(1).padStart(4)} ${p.vsz.toString().padStart(6)} ${p.rss.toString().padStart(5)} ?        ${p.stat}    12:00   ${p.time} ${p.command}`;
      });
      return { stdout: [header, ...rows].join('\n'), stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };
    }

    const header = '  PID TTY          TIME CMD';
    const rows = this.processes.filter(p => p.user === this.currentUser).map(p => ` ${p.pid.toString().padStart(4)} pts/0    ${p.time} ${p.command.split(' ')[0]}`);
    return { stdout: [header, ...rows].join('\n'), stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };
  }

  private handleTop(): ExecutionResult {
    return {
      stdout: `top - 12:45:00 up 2 days,  3:25,  2 users,  load average: 0.15, 0.10, 0.08
Tasks: ${this.processes.length + 140} total,   1 running, ${this.processes.length + 139} sleeping,   0 stopped,   0 zombie
%Cpu(s): 12.5 us,  3.5 sy,  0.0 ni, 83.5 id,  0.5 wa,  0.0 hi,  0.0 si,  0.0 st
MiB Mem :   8000.0 total,   4200.0 free,   1800.0 used,   2000.0 buff/cache
MiB Swap:   2048.0 total,   2048.0 free,      0.0 used.   6200.0 avail Mem 

  PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND
 2456 root      20   0  120400  34200  12000 R  85.0   1.8   0:45.12 python3
 1200 root      20   0   55400  14200   8000 S   0.2   0.2   0:00.15 nginx
  240 root      20   0   15400   6200   4100 S   0.0   0.1   0:00.02 sshd
    1 root      20   0  168240  12400   8200 S   0.0   0.2   0:02.10 systemd`,
      stderr: '',
      exitCode: 0,
      cwd: this.cwd,
      user: this.currentUser
    };
  }

  private handleKill(args: string[]): ExecutionResult {
    if (args.length === 0) return { stdout: '', stderr: 'kill: usage: kill [-s sigspec | -n signum | -sigspec] pid | jobspec ... or kill -l [sigspec]', exitCode: 1, cwd: this.cwd, user: this.currentUser };
    if (args[0] === '-l') {
      return { stdout: ' 1) SIGHUP\t 2) SIGINT\t 3) SIGQUIT\t 9) SIGKILL\n15) SIGTERM\t18) SIGCONT\t19) SIGSTOP', stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };
    }
    const pidToKill = parseInt(args[args.length - 1], 10);
    const procIdx = this.processes.findIndex(p => p.pid === pidToKill);
    if (procIdx === -1) {
      return { stdout: '', stderr: `bash: kill: (${pidToKill}) - No such process`, exitCode: 1, cwd: this.cwd, user: this.currentUser };
    }
    this.processes.splice(procIdx, 1);
    return { stdout: '', stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };
  }

  private handleSystemctl(args: string[]): ExecutionResult {
    const [action, serviceName] = args;
    const cleanName = serviceName ? (serviceName.endsWith('.service') ? serviceName : `${serviceName}.service`) : '';
    const svc = this.services.get(cleanName);

    if (action === 'status') {
      if (!svc) return { stdout: '', stderr: `Unit ${cleanName} could not be found.`, exitCode: 4, cwd: this.cwd, user: this.currentUser };
      return {
        stdout: `● ${svc.name} - ${svc.description}
     Loaded: loaded (/etc/systemd/system/${svc.name}; ${svc.enabled ? 'enabled' : 'disabled'})
     Active: ${svc.activeState} since Sun 2026-11-08 12:00:00 UTC; 45min ago
   Main PID: ${svc.mainPid || 0} (${svc.name.replace('.service', '')})
      Tasks: 1 (limit: 4915)
     Memory: 24.5M
        CPU: 120ms
     CGroup: /system.slice/${svc.name}
             └─${svc.mainPid || 2456} ${svc.execStart}

${svc.logs.slice(-5).join('\n')}`,
        stderr: '',
        exitCode: svc.activeState.startsWith('active') ? 0 : 3,
        cwd: this.cwd,
        user: this.currentUser
      };
    }

    if (action === 'start') {
      if (!svc) return { stdout: '', stderr: `Failed to start ${cleanName}: Unit not found.`, exitCode: 1, cwd: this.cwd, user: this.currentUser };
      svc.activeState = 'active (running)';
      svc.mainPid = Math.floor(Math.random() * 4000) + 2000;
      svc.logs.push(`Nov 08 12:45:10 ubuntu-learnhub systemd[1]: Started ${svc.description}.`);
      return { stdout: '', stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };
    }

    if (action === 'stop') {
      if (!svc) return { stdout: '', stderr: `Failed to stop ${cleanName}: Unit not found.`, exitCode: 1, cwd: this.cwd, user: this.currentUser };
      svc.activeState = 'inactive (dead)';
      svc.logs.push(`Nov 08 12:45:20 ubuntu-learnhub systemd[1]: Stopped ${svc.description}.`);
      return { stdout: '', stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };
    }

    if (action === 'restart') {
      if (!svc) return { stdout: '', stderr: `Failed to restart ${cleanName}: Unit not found.`, exitCode: 1, cwd: this.cwd, user: this.currentUser };
      svc.activeState = 'active (running)';
      svc.mainPid = Math.floor(Math.random() * 4000) + 2000;
      svc.logs.push(`Nov 08 12:45:30 ubuntu-learnhub systemd[1]: Restarted ${svc.description}.`);
      return { stdout: '', stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };
    }

    if (action === 'enable') {
      if (svc) svc.enabled = true;
      return { stdout: `Created symlink /etc/systemd/system/multi-user.target.wants/${cleanName} → /etc/systemd/system/${cleanName}.`, stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };
    }

    if (action === 'disable') {
      if (svc) svc.enabled = false;
      return { stdout: `Removed /etc/systemd/system/multi-user.target.wants/${cleanName}.`, stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };
    }

    if (action === 'daemon-reload') {
      return { stdout: '', stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };
    }

    return { stdout: `systemctl: command completed`, stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };
  }

  private handleJournalctl(args: string[]): ExecutionResult {
    const svcIndex = args.indexOf('-u');
    const svcName = svcIndex !== -1 ? args[svcIndex + 1] : 'nginx';
    const clean = svcName.endsWith('.service') ? svcName : `${svcName}.service`;
    const svc = this.services.get(clean);
    const logs = svc?.logs || [
      `Nov 08 12:00:00 ubuntu-learnhub systemd[1]: Starting ${clean}...`,
      `Nov 08 12:00:01 ubuntu-learnhub systemd[1]: Started ${clean}.`
    ];
    return { stdout: logs.join('\n'), stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };
  }

  private handlePipe(raw: string): ExecutionResult {
    const commands = raw.split('|').map(c => c.trim());
    let currentInput = '';
    for (let j = 0; j < commands.length; j++) {
      const c = commands[j];
      if (c.startsWith('grep ')) {
        const pattern = c.replace(/^grep\s+/, '').replace(/^["']|["']$/g, '');
        currentInput = currentInput.split('\n').filter(line => line.includes(pattern)).join('\n');
      } else if (c.startsWith('head')) {
        const count = parseInt(c.replace(/^head\s+(-n\s*)?/, ''), 10) || 10;
        currentInput = currentInput.split('\n').slice(0, count).join('\n');
      } else if (c.startsWith('tail')) {
        const count = parseInt(c.replace(/^tail\s+(-n\s*)?/, ''), 10) || 10;
        const lines = currentInput.split('\n');
        currentInput = lines.slice(-count).join('\n');
      } else {
        const res = this.execute(c);
        currentInput = res.stdout;
      }
    }
    return { stdout: currentInput, stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };
  }

  private handleBackground(cmd: string): ExecutionResult {
    const pid = Math.floor(Math.random() * 6000) + 3000;
    const jobId = this.backgroundJobs.length + 1;
    this.backgroundJobs.push({ jobId, pid, cmd, state: 'Running' });
    this.processes.push({
      pid,
      ppid: 1,
      user: this.currentUser,
      cpu: 0.1,
      mem: 0.2,
      vsz: 18000,
      rss: 4000,
      stat: 'S',
      nice: 0,
      pri: 20,
      time: '00:00:00',
      command: cmd,
      isBackground: true
    });
    return { stdout: `[${jobId}] ${pid}`, stderr: '', exitCode: 0, cwd: this.cwd, user: this.currentUser };
  }

  private handleRedirection(raw: string): ExecutionResult {
    const isAppend = raw.includes('>>');
    const [cmdPart, targetPart] = raw.split(isAppend ? '>>' : '>').map(s => s.trim());
    const res = this.execute(cmdPart);
    const resolved = this.resolvePath(targetPart.replace(/^["']|["']$/g, ''));
    const existing = this.fileSystem.get(resolved)?.content || '';
    const newContent = isAppend ? existing + res.stdout + '\n' : res.stdout + '\n';
    this.setFile(resolved, newContent, '0644', this.currentUser, this.currentUser);
    return { stdout: '', stderr: res.stderr, exitCode: res.exitCode, cwd: this.cwd, user: this.currentUser };
  }

  private resolvePath(p: string): string {
    if (p.startsWith('/')) return p;
    if (p === '~') return this.currentUser === 'root' ? '/root' : `/home/${this.currentUser}`;
    if (p.startsWith('~/')) {
      const base = this.currentUser === 'root' ? '/root' : `/home/${this.currentUser}`;
      return `${base}/${p.slice(2)}`;
    }
    if (p === '..') {
      const parts = this.cwd.split('/').filter(Boolean);
      parts.pop();
      return '/' + parts.join('/');
    }
    return (this.cwd === '/' ? '' : this.cwd) + '/' + p;
  }
}

// Global Singleton Instance
export const ubuntuSandbox = new UbuntuSandboxEngine();


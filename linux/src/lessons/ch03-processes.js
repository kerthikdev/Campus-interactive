import { rt, go, bad, good, term, YOU, SHELL, LEGEND } from './_kit.js';
import { processes } from './_process-management.js';
import { services } from './_service-management.js';

export default {
  processes,

  services,

  // ------------------------------------------------------------------ 9. Package Management
  packages: {
    subtitle: 'Install, update and remove software from trusted repositories with apt, dnf and friends.',
    minutes: 10, level: 'Beginner',
    metrics: [
      { id: 'cmd', label: 'Command', icon: 'terminal' },
      { id: 'family', label: 'Family', icon: 'package' },
      { id: 'nginx', label: 'nginx', icon: 'check' },
    ],
    legend: LEGEND,
    nodes: {
      you: YOU, shell: { ...SHELL, sub: 'sudo apt' },
      apt: { kind: 'pkg', x: 12, y: 0, label: 'apt', sub: 'package manager' },
      repo: { kind: 'server', x: 19, y: -6, label: 'Repository', sub: 'archive.ubuntu.com', icon: 'globe' },
      dpkg: { kind: 'proc', x: 19, y: 3, label: 'dpkg', sub: 'installs .deb' },
      sys: { kind: 'dir', x: 12, y: 8, label: '/usr/bin', sub: '/etc/nginx' },
    },
    learn: [
      { text: 'Packages, repositories and dependencies', at: 0 },
      { text: 'apt update vs apt upgrade', at: 1 },
      { text: 'install, remove, purge', at: 2 },
      { text: 'dnf/yum, rpm and dpkg', at: 4 },
    ],
    steps: [
      {
        short: 'Packages', tag: 'setup', title: 'Software comes in packages',
        body: [
          'A <b>package</b> is software plus metadata: version, files, and <b>dependencies</b> (other packages it needs). Packages come from <b>repositories</b> — signed online archives run by your distribution.',
          'The package manager resolves dependencies, verifies signatures and tracks every file it installed.',
        ],
        callout: { type: 'key', text: 'Prefer the package manager over downloading random binaries: it handles updates and security patches for you.' },
        show: ['apt', 'repo', 'dpkg'], edges: [{ from: 'apt', to: 'repo', heads: 'both' }, { from: 'apt', to: 'dpkg' }],
        flows: [rt(['apt', 'repo'], { period: 2400 })],
        panels: [term(['$ apt show nginx 2>/dev/null | head -4', 'Package: nginx', 'Version: 1.24.0-2ubuntu7', 'Depends: nginx-common (= 1.24.0-2ubuntu7), libc6, libssl3', 'Description: small, powerful, scalable web/proxy server'])],
        metrics: { cmd: 'apt show nginx', family: 'Debian / Ubuntu', nginx: '—' },
      },
      {
        short: 'update', tag: 'technique', title: 'apt update, then apt upgrade',
        body: [
          '<code>sudo apt update</code> downloads the latest <i>lists</i> of available packages — it installs nothing. <code>sudo apt upgrade</code> then installs newer versions of what you already have.',
          'Always <code>update</code> first, or apt works from stale lists.',
        ],
        show: ['you', 'shell', 'apt', 'repo'],
        edges: [{ from: 'you', to: 'shell' }, { from: 'shell', to: 'apt' }, { from: 'apt', to: 'repo', heads: 'both', label: 'package lists' }],
        flows: [rt(['shell', 'apt', 'repo'], { period: 3000 })],
        panels: [term(['$ sudo apt update', 'Hit:1 http://archive.ubuntu.com/ubuntu noble InRelease', 'Get:2 http://security.ubuntu.com/ubuntu noble-security InRelease [126 kB]', 'Reading package lists... Done', '12 packages can be upgraded. Run \'apt list --upgradable\' to see them.'])],
        metrics: { cmd: 'apt update' },
      },
      {
        short: 'install', tag: 'technique', title: 'apt install',
        body: [
          '<code>sudo apt install nginx</code> downloads nginx and its dependencies, and <b>dpkg</b> unpacks the files into <code>/usr/sbin</code>, <code>/etc/nginx</code> and friends. Many services start automatically after install.',
        ],
        changes: [{ op: '+', text: 'nginx 1.24 + 2 dependencies installed' }],
        show: ['you', 'shell', 'apt', 'repo', 'dpkg', 'sys'],
        edges: [{ from: 'you', to: 'shell' }, { from: 'shell', to: 'apt' }, { from: 'repo', to: 'apt', label: '.deb files' }, { from: 'apt', to: 'dpkg' }, { from: 'dpkg', to: 'sys', label: 'unpack' }],
        flows: [go(['repo', 'apt', 'dpkg', 'sys'], 'heavy', { dur: 2600, period: 3000 })],
        panels: [term(['$ sudo apt install -y nginx', 'The following NEW packages will be installed:', '  nginx nginx-common', 'Setting up nginx (1.24.0-2ubuntu7) ...', '$ nginx -v', 'nginx version: nginx/1.24.0 (Ubuntu)'])],
        metrics: { cmd: 'apt install nginx', nginx: good('installed') },
      },
      {
        short: 'remove', tag: 'technique', title: 'remove, purge, autoremove',
        body: [
          '<code>apt remove nginx</code> deletes the program but keeps its config in <code>/etc</code>. <code>apt purge nginx</code> removes config too. <code>apt autoremove</code> cleans up dependencies nothing needs any more.',
        ],
        changes: [{ op: '-', text: 'nginx purged' }],
        edges: [{ from: 'you', to: 'shell' }, { from: 'shell', to: 'apt' }, { from: 'apt', to: 'dpkg' }, { from: 'dpkg', to: 'sys', style: 'hot', label: 'delete files' }],
        states: { sys: 'dim' },
        flows: [go(['apt', 'dpkg', 'sys'], 'fail', { period: 2600 })],
        panels: [term(['$ sudo apt purge -y nginx nginx-common', 'Removing nginx (1.24.0-2ubuntu7) ...', 'Purging configuration files for nginx-common ...', '$ sudo apt autoremove -y'])],
        metrics: { cmd: 'apt purge nginx', nginx: bad('removed') },
      },
      {
        short: 'dnf · rpm', tag: 'insight', title: 'The Red Hat family: dnf and rpm',
        body: [
          'Fedora, RHEL, Rocky and Alma use <b>dnf</b> (older: <b>yum</b>) with <b>.rpm</b> packages: <code>dnf install nginx</code>, <code>dnf upgrade</code>, <code>dnf remove</code>. No separate “update lists” step — dnf refreshes automatically.',
          'Low-level tools query what’s installed: <code>dpkg -l</code> / <code>dpkg -L nginx</code> on Debian, <code>rpm -qa</code> / <code>rpm -ql nginx</code> on Red Hat.',
        ],
        callout: { type: 'tip', text: 'Which package owns a file? dpkg -S /usr/sbin/nginx or rpm -qf /usr/sbin/nginx.' },
        labels: { apt: 'dnf', dpkg: 'rpm', repo: 'Repository' }, states: {},
        edges: [{ from: 'you', to: 'shell' }, { from: 'shell', to: 'apt' }, { from: 'repo', to: 'apt', label: '.rpm files' }, { from: 'apt', to: 'dpkg' }, { from: 'dpkg', to: 'sys' }],
        flows: [go(['repo', 'apt', 'dpkg', 'sys'], 'heavy', { dur: 2600, period: 3000 })],
        panels: [term(['$ sudo dnf install -y nginx', 'Installed: nginx-1:1.24.0-4.el9.x86_64', '$ rpm -qa | grep nginx', 'nginx-1.24.0-4.el9.x86_64', '$ rpm -qf /usr/sbin/nginx', 'nginx-1.24.0-4.el9.x86_64'], { title: 'bash — Rocky Linux 9' })],
        metrics: { cmd: 'dnf install nginx', family: 'Red Hat', nginx: good('installed') },
      },
      {
        short: 'Recap', tag: 'recap', title: 'Recap',
        body: [
          '<b>Debian/Ubuntu</b>: <code>apt update</code> → <code>apt upgrade</code> / <code>install</code> / <code>remove</code> / <code>purge</code>; <code>dpkg</code> underneath. <b>Red Hat</b>: <code>dnf install</code> / <code>upgrade</code> / <code>remove</code>; <code>rpm</code> underneath.',
          'Apply security updates regularly — unattended-upgrades or dnf-automatic can do it for you.',
        ],
        callout: { type: 'key', text: 'Next chapter: Disks & File Systems.' },
        labels: {},
        panels: [term(['$ apt list --upgradable 2>/dev/null | head -3', 'Listing...', 'openssl/noble-security 3.0.13-0ubuntu3.4 amd64 [upgradable]', 'curl/noble-security 8.5.0-2ubuntu10.5 amd64 [upgradable]'])],
        metrics: { cmd: 'apt list --upgradable', family: 'both' },
      },
    ],
  },
};

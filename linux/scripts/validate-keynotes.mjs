import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../src/theory-data/', import.meta.url);
const read = name => JSON.parse(readFileSync(new URL(name + '.json', root), 'utf8'));
const words = text => text.trim().split(/\s+/).filter(Boolean).length;
const filler = /\b(?:in this (?:lesson|page|chapter|section|topic)|it is important to (?:know|understand|remember|note)|as we (?:saw|discussed|learned)|as mentioned above|in conclusion|key takeaway is|here are (?:some|the key)|delve into)\b/i;
const sentence = new Intl.Segmenter('en', { granularity: 'sentence' });
const command = /^(?:sudo\s+(?:-u\s+\S+\s+)?)?([a-z][\w.-]*)/i;
const proseTerms = /\b(?:Linux|Unix|POSIX|Bash|GNU|Ubuntu|Debian|RHEL|Rocky|Fedora|CentOS|AlmaLinux|systemd|SysV|GRUB|BIOS|UEFI|initramfs|kernel|runlevel|tarball|permissions?|umask|inodes?|filesystems?|partitions?|symlinks?|hard links?|signals?|process(?:es)?|zombies?|shells?|targets?|dependencies|keyrings?|repositories|packages?|sudoers|journald|journalctl|systemctl|logrotate|rsyslog|networking|Netplan|NetworkManager|netfilter|iptables|nftables|firewalld|tcpdump|loopback|namespaces?|system calls?|sticky bit|wildcards?|redirection|chaining|redirects?|mounts?|swap|subnets?|octal|metadata|checkpoints?|interview|checklists?|capstone|lockfiles?)\b/gi;
const stop = new Set(['and','are','for','from','here','one','only','that','the','then','this','use','used','when','with','or','run',
  'file','directory','example','step','command','commands','name','value','text','true','false','yes','none','read','write','output']);
const tokenise = value => value.toLowerCase().match(/(?:--?[\w][\w=-]*|\/[\w@.\/-]+|[\p{L}\d][\p{L}\d_.+-]*)/gu)?.map(token => token.replace(/[.]+$/, '')) ?? [];

export function distinctiveTerms(markdown) {
  const source = markdown.replace(/^(#{1,6}\s+)(?:\d+(?:\.\d+)*(?:[.)])?\s+)/gm, '$1');
  const set = new Set();
  const add = value => {
    for (const token of tokenise(value)) if (/^\d$/.test(token) || (token.length >= 2 && !stop.has(token))) set.add(token);
  };
  for (const match of source.matchAll(/(?<!\x60)\x60([^\x60\n]+)\x60(?!\x60)/g)) add(match[1]);
  for (const match of source.matchAll(/^\x60{3}[^\n]*\n([\s\S]*?)^\x60{3}/gm)) {
    for (const line of match[1].split('\n')) {
      const match = command.exec(line.trim());
      if (match) add(match[1]);
    }
  }
  for (const match of source.matchAll(/(?:^|[\s(])(--?[\w][\w=-]*|\/[\w@.\/-]+)|\b([0-9][0-9.:/-]*[A-Za-z%]*|[A-Z][A-Z\d_-]{1,}(?![A-Za-z]))\b/gm)) {
    const value = match[1] ?? match[2];
    add(value);
    if (/^-[A-Za-z]{2,}$/.test(value)) for (const flag of value.slice(1)) add('-' + flag);
    if (value.startsWith('/')) {
      const pieces = value.split('/').filter(Boolean);
      for (let i = 1; i < pieces.length; i++) add('/' + pieces.slice(0, i).join('/'));
      if (pieces.length) add(pieces.at(-1));
    }
    if (/^(?:INPUT|OUTPUT|FORWARD)$/.test(value)) set.add(value.toLowerCase());
  }
  for (const match of source.matchAll(proseTerms)) add(match[0]);
  for (const match of source.matchAll(/\b(?:sudo|chmod|chown|chgrp|apt|dpkg|dnf|rpm|pip|npm|gem|swapoff|top|htop|df|tcpdump|iptables|ip|rmdir|readlink|locate|ping|netplan|nmcli|curl|tracepath|traceroute|head|tail|grep|nohup|jobs|daemon-reload|chage|acl|raid|gpg|lvm|xfs|ext4|sysfs|tmpfs|root|journal|inode|device|package|repositories|cache|resolver|bootloader|VM|DHCP|TCP|UDP|DNS|Gateway|Route|firewall|headers?|permissions|packages|nodes?|policy|systemctl|service|journal|timeout|stop|restart)\b/gi)) add(match[0]);
  for (const match of source.matchAll(/\b(?:setfacl|getfacl|namei|iostat|lsattr|chattr|id|login|password|aging|supplementary|developers|group|membership|credentials|deployers?|releases?|rollback|symlinks?|symbolic links?|atomic rename|append-only|immutable|nano|vim|:wq|:q|Ctrl\+[OXZ]|NetworkManager|eth\d+|ens\d+|via|gateway|interfaces?|stateful|stateless|vgdata|lvapp|lvlogs|extents|HTTPServer|healthy|fingerprints?|signature|repository|dependency|transitive|candidate|upgrades?|security updates)\b/gi)) add(match[0]);
  for (const match of source.matchAll(/\b(?:cron|crontab|ingress|SELinux|AppArmor|current symlink|current symbolic link|log rotation|structured log(?:ging|s)?|logging\.StreamHandler|sys\.stdout|CloudWatch|Grafana|Loki|OpenSearch|Elasticsearch|buffering|retention|copy.on.write|snapshots?|environment variables?)\b/gi)) add(match[0]);
  // A few conceptual pages contain no CLI syntax. Their headings supply the subject terms.
  if (!set.size) for (const match of source.matchAll(/^#{1,6}\s+(.+)$/gm)) add(match[1]);
  return set;
}

export const isSpecific = (text, terms) => tokenise(text).some(token => terms.has(token));
export const duplicateKey = text => text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
export const countWords = words;

export function validateKeynotes(ids) {
  const { modules } = read('index');
  const supplements = read('supplements');
  const errors = [], counts = [];
  for (const { id, parts, supplementary = [] } of modules) {
    if (ids?.length && !ids.includes(id)) continue;
    const pages = { ...read(id).pages, ...supplements[id] };
    const routes = [...parts, ...supplementary].flatMap(part => part.topics.map(({ route }) => route));
    let notes = {};
    try { notes = read('keynotes/' + id); }
    catch (error) { errors.push(id + ' could not load its notes file (' + error.message + ')'); }
    counts.push({ module: id, covered: routes.filter(route => Object.hasOwn(notes, route)).length, total: routes.length });
    const seen = new Map();
    for (const route of Object.keys(notes)) if (!routes.includes(route)) errors.push(route + ' has no theory route');
    for (const route of routes) {
      const entry = notes[route];
      if (!entry) { errors.push(route + ' has no notes'); continue; }
      const { keyNotes, takeaway, remember } = entry;
      if (!Array.isArray(keyNotes) || keyNotes.length < 3 || keyNotes.length > 5) {
        errors.push(route + ' must have 3–5 key notes');
      }
      const terms = distinctiveTerms(pages[route].markdown);
      for (const note of Array.isArray(keyNotes) ? keyNotes : []) {
        if (typeof note !== 'string' || words(note) < 3 || words(note) > 22) { errors.push(route + ' has an invalid note length'); continue; }
        if (filler.test(note)) errors.push(route + ' contains filler');
        if (!isSpecific(note, terms)) errors.push(route + ' note lacks a term from its source: ' + note);
        const key = duplicateKey(note);
        if (seen.has(key)) errors.push(route + ' repeats a note from ' + seen.get(key) + ': ' + note);
        seen.set(key, route);
      }
      const sentences = typeof takeaway === 'string' ? [...sentence.segment(takeaway.trim())] : [];
      if (sentences.length !== 1 || words(takeaway) > 30 || words(takeaway) < 4 ||
        !/[.!?]$/.test(takeaway.trim()) || filler.test(takeaway) || !isSpecific(takeaway, terms)) {
        errors.push(route + ' needs one specific takeaway sentence of at most 30 words');
      }
      if (remember !== undefined && (typeof remember !== 'string' || !remember.trim() ||
        /[\r\n]|\\\s*$|<</.test(remember) || words(remember) > 22 || !isSpecific(remember, terms))) {
        errors.push(route + ' needs a single short and source-specific remember chip');
      }
    }
  }
  return { counts, errors };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { counts, errors } = validateKeynotes(process.argv.slice(2));
  for (const { module, covered, total } of counts) console.log(module + ' ' + covered + '/' + total);
  for (const message of errors) console.error(message);
  if (!counts.length || errors.length) process.exitCode = 1;
}

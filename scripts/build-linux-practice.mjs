import { registerHooks } from 'node:module';
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { LEGACY_SECTIONS as SECTIONS } from '../interactive/linux/src/sections.js';
import { migrateLabLink } from '../interactive/linux/src/lesson-order.js';
import { openLab, gradeLab, stateValue } from '../interactive/linux/src/shell/checks.js';
import { canonicalCommand, shellWords, splitShell } from '../interactive/linux/src/shell/syntax.js';
import { theoryFixtures } from './linux-practice-fixtures.mjs';
import { PROCESS_FIXTURES, processPractice } from '../interactive/linux/src/lessons/_process-management.js';
import { filesystemPractice } from './linux-filesystem-practice.mjs';
import { diskPractice } from './linux-disk-practice.mjs';
import { packagePractice } from './linux-package-practice.mjs';
import { servicePractice } from './linux-service-practice.mjs';
import { labRecipes, workRecipes } from './linux-practice-recipes.mjs';
import { auditPractice } from './linux-fundamentals-audit-practice.mjs';
import { publishWorkplacePractice } from './build-linux-workplace.mjs';
import { publishSubtopics } from './build-linux-subtopics.mjs';

const source = new URL('../src/data/', import.meta.url);
const runtime = new URL('../interactive/linux/src/', import.meta.url);
const output = new URL('practice-data/', runtime);
const focusedModules = { processes: 4, services: 8, packages: 5, disks: 6, filesystems: 6 };
const focusedSection = Object.keys(focusedModules).find((id) => process.argv.includes('--' + id + '-only'));
const focusedModule = focusedModules[focusedSection];
const auditOnly = process.argv.includes('--audit-1-11');
const oldIndex = focusedSection || auditOnly ? JSON.parse(await readFile(new URL('index.json', output), 'utf8')) : null;

// Native TypeScript loading. Only extensionless, local syllabus imports get resolved here.
const hook = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('.') && context.parentURL?.startsWith(source.href)) {
      const candidate = new URL(specifier + '.ts', context.parentURL);
      if (existsSync(candidate)) return nextResolve(candidate.href, context);
    }
    return nextResolve(specifier, context);
  },
});
const [{ linuxSyllabusModules }, { linuxPracticalWorkbook, linuxEightMiniProjects },
  { linuxAssignmentPack, linuxMiniProjects }, { module1PracticalLabs }, { module2PracticalLabs },
  { module1QuizQuestions }] = await Promise.all([
  'linuxSyllabusData', 'linuxPracticalTasksData', 'linuxAssignmentsData', 'module1PracticalLabs',
  'module2PracticalLabs', 'module1QuizData',
].map((name) => import(new URL(name + '.ts', source))));
hook.deregister();

const lessons = {};
for (const name of (await readdir(new URL('lessons/', runtime))).filter((name) => /^ch.*\.js$/.test(name)).sort()) {
  Object.assign(lessons, (await import(new URL('lessons/' + name, runtime))).default);
}

const MODULES = {
  1: ['users', 'groups'], 2: ['files'], 3: ['permissions'], 4: ['processes'],
  5: ['packages'], 6: ['disks', 'filesystems', 'lvm', 'swap'], 7: ['networking'],
  8: ['services'], 9: ['logs'], 10: ['backup'], 11: ['security', 'ssh', 'firewall'],
  12: ['env'], 13: ['scheduling'], 14: ['monitoring'], 15: ['boot', 'kernel'], 16: ['scripting'],
};
const classifiers = {
  groups: /\b(?:groups?|groupadd|gpasswd|gshadow|setgid)\b/i,
  lvm: /\b(?:lvm|snapshot|lvcreate|vgcreate|pvcreate|lvs|vgs|pvs|lvextend)\b/i,
  swap: /\b(?:swap|swapon|mkswap|swappiness)\b/i,
  filesystems: /\b(?:filesystems?|ext4|xfs|mkfs|df|du|mount|fstab|umount|fsck)\b/i,
  ssh: /\b(?:ssh|sshd|scp|sftp|ed25519)\b/i,
  firewall: /\b(?:firewall|ufw|iptables|nftables|firewall-cmd)\b/i,
  kernel: /\b(?:kernel modules?|lsmod|modprobe|sysctl|uname)\b/i,
};
const stepMatchers = {
  files: [/mkdir/, /touch|heredoc|creat.*file/, /\bcp\b|cop|link/, /\bmv\b|mov|renam/, /\brm\b|delet|attrib/, /find|search|fhs/],
  users: [/useradd|adduser|creat/, /\bsu\b|sudo -u/, /usermod|modify/, /lock|aging|chage|passwd -[elS]/, /userdel|delet/],
  groups: [/groupadd|creat/, /usermod|membership|gpasswd/, /groupmod/, /shared|setgid|chown/, /groupdel/],
  permissions: [/permission denied/, /chmod/, /execut/, /chown|chgrp/, /umask|sticky|setuid|setgid/],
  processes: [/\bps\b/, /\btop\b/, /kill/, /nice/, /jobs|background/],
  services: [/status|stop/, /start|restart/, /enable|disable/, /journalctl/, /unit file/],
  packages: [/update|upgrade/, /install/, /remove|purge/, /dpkg|rpm|dnf/],
  disks: [/lsblk/, /fdisk/, /parted/, /blkid/],
  filesystems: [/tree -l|^ls \/$/, /ldd|system directories/, /config & data/, /virtual & runtime/,
    /\bmkfs\b/, /\bdf\b|no space|disk monitoring|disk usage|remains small/, /\bdu\b/,
    /\bmount\b|findmnt|fstab|read-only|mount point/, /\bumount\b/, /\bfsck\b/],
  networking: [/\bip\b/, /nmcli/, /dns|host/, /ping/, /traceroute/, /\bss\b/],
  logs: [/var\/log/, /journalctl/, /rsyslog/, /logrotate/],
  backup: [/\btar\b/, /gzip|gunzip/, /rsync/, /restor/],
  scheduling: [/crontab/, /cron/, /\bat\b/, /timer/],
  monitoring: [/uptime|load/, /\bfree\b/, /vmstat/, /iostat/, /top/],
  env: [/printenv|\benv\b/, /path/, /export/, /bashrc/, /profile/],
};
const sections = new Map(SECTIONS.map(([id, title, items]) => [id, { id, title, items, labs: [] }]));
const toSection = (module, name) => MODULES[module].slice(1).find((id) => classifiers[id].test(name)) ?? MODULES[module][0];
const actualStep = (section, command, text) => {
  const items = sections.get(section).items;
  if (!lessons[section]) return 1;
  const index = stepMatchers[section]?.findIndex((matcher) => matcher.test(command.toLowerCase())) ?? -1;
  const titleIndex = stepMatchers[section]?.findIndex((matcher) => matcher.test(text.toLowerCase())) ?? -1;
  return Math.min((index >= 0 ? index : titleIndex) + 2, items.length + 1);
};
const compact = (text) => text.replace(/[`*_]/g, '').replace(/\s+/g, ' ').trim();
const trimOutput = (text) => text?.split('\n').slice(0, 8).join('\n') ?? '';
const skipped = { commands: {}, requirements: {}, noLearnCommands: [] };
const skip = (key, id, value) => (skipped[key][id] ??= []).push(value);

function fsSnapshot(tree, prefix = '') {
  const entries = {};
  for (const [name, node] of Object.entries(tree.children ?? {})) {
    const path = prefix + '/' + name;
    entries[path] = Object.fromEntries(Object.entries(node).filter(([key]) => !['mtime', 'children', 'inode'].includes(key)));
    if (node.type === 'dir') Object.assign(entries, fsSnapshot(node, path));
  }
  return entries;
}
const mutable = ['devices', 'blockDisks', 'mounts', 'modules', 'sysctl', 'swap', 'firewall', 'queued', 'accounts', 'groups', 'umask', 'units', 'packages', 'packageIndex', 'packageStatus', 'packageHolds', 'processes', 'cron', 'archives', 'env', 'cwd'];
const equal = (a, b) => stateValue(a) === stateValue(b);
const sliceStates = (state) => Object.fromEntries(mutable.map((key) => [key, structuredClone(state[key])]));
const stateDiff = (before, after) => {
  const checks = [];
  for (const field of mutable) {
    if (equal(before[field], after[field])) continue;
    const prior = before[field], next = after[field];
    if (typeof next !== 'object' || next == null) checks.push({ kind: 'state', path: [field], value: next });
    else for (const key of new Set([...Object.keys(prior), ...Object.keys(next)])) {
      if (!equal(prior[key], next[key])) checks.push(next[key] === undefined ? { kind: 'state', path: [field, key], absent: true } : { kind: 'state', path: [field, key], value: JSON.parse(stateValue(next[key])) });
    }
  }
  return checks;
};
function makeLab({ id, section, title, why, goals, steps, fixtures = {}, source: origin = 'c1-theory', level = 'Beginner',
  step = 1, mistake, transcripts, expectedOutput, ref, manual = [], requirements }) {
  const shell = openLab({ fixtures, transcripts });
  const checks = [], reference = [], examples = [], walkthrough = [];
  for (const [index, entry] of steps.entries()) {
    const beforeFiles = fsSnapshot(shell.state.fs);
    const beforeState = sliceStates(shell.state);
    const commands = [], responses = [];
    for (const item of entry) {
      const { command, code = 0, contains } = typeof item === 'string' ? { command: item } : item;
      const result = shell.run(command);
      if (result.code !== code) return { rejected: command, detail: trimOutput(result.err || result.out) };
      if (contains !== undefined && !result.out?.includes(contains)) return { rejected: command, detail: 'Expected output to contain ' + contains };
      commands.push({ command, code, ...(contains !== undefined ? { contains } : {}) });
      const terminal = [result.out, result.err].filter(Boolean).join('\n');
      walkthrough.push({ goal: index, exitCode: code, output: trimOutput(terminal) });
      if (result.out || result.err) responses.push([result.out, result.err].filter(Boolean).join('\n'));
    }
    const afterFiles = fsSnapshot(shell.state.fs);
    const changed = new Set([...Object.keys(beforeFiles), ...Object.keys(afterFiles)]);
    const fileChecks = [...changed].filter((path) => !path.match(/^\/etc\/(passwd|shadow|group|gshadow)$/) &&
      !equal(beforeFiles[path], afterFiles[path])).map((path) => afterFiles[path]
      ? { kind: 'file', path, fields: afterFiles[path] } : { kind: 'file', path, absent: true });
    const transcriptChecks = commands.flatMap(({ command }) => {
      const transcript = transcripts?.find(({ key }) => key === canonicalCommand(command));
      return transcript ? [{ kind: 'record', device: transcript.device, key: transcript.key }] : [];
    });
    const stateChecks = [...fileChecks, ...stateDiff(beforeState, sliceStates(shell.state))];
    // Later stages can legitimately edit or remove an earlier state. Preserve the
    // observed successful history for that goal, while grading final state separately.
    checks.push({ kind: 'all', checks: [{ kind: 'event', commands }, ...transcriptChecks, ...stateChecks] });
    examples.push(trimOutput(responses.at(-1)));
    reference.push(...commands.map(({ command }) => command));
  }
  const valid = gradeLab({ checks }, shell);
  checks.forEach((check, i) => {
    if (valid[i]) return;
    check.checks = check.checks.filter((predicate) => gradeLab({ checks: [predicate] }, shell)[0]);
  });
  const failed = mistake ? openLab({ fixtures, transcripts }).run(mistake) : null;
  const packageVerification = /^(?:which|htop --version|nginx -v|apt-cache policy|apt list|apt-mark showhold|dnf (?:history|list|provides|info)|rpm -q[afil]|dpkg -[LS])\b/;
  const diskVerification = /^(?:sudo )?(?:lsblk\b|blkid\b|fdisk -l\b|parted.*(?:print|align-check)\b)/;
  const filesystemVerification = /^(?:sudo )?(?:findmnt|lsblk|blkid|tree|stat|type|which|file|ldd|df|du|fsck|e2fsck|lsof|fuser)\b/;
  const verify = reference.filter((command) => (section === 'filesystems' && filesystemVerification.test(command)) || (section === 'disks' && diskVerification.test(command)) || (section === 'packages' && packageVerification.test(command)) || /^(?:sudo )?(?:ls\b|find\b|id\b|getent\b|cat\b|stat\b|pwd\b|ps\b|df\b|readlink\b|journalctl\b|(?:pvs|vgs|lvs)\b|systemctl (?:status|is-\w+)|passwd -S|crontab -l|dpkg -l)/.test(command)).slice(-3);
  const hintCommands = steps.map((group) => group.map((entry) => typeof entry === 'string' ? entry : entry.command));
  return {
    id, section, title: compact(title), level, scenario: compact(why), goals, steps: walkthrough,
    hints: hintCommands.map((commands) => [
      (() => {
        const tool = commandName(commands[0]);
        const nudges = {
          mkdir: 'Start with the parent directory. For a nested path, one flag can create the missing parents.',
          useradd: 'Think about the account name, login shell and whether to create a home directory.',
          passwd: 'Use the account name to target the password change. The simulator never asks for a real password.',
          ls: 'Choose the directory or file to inspect. Options control which details are shown.',
          chmod: 'Read the current mode and decide which user class needs each permission.',
          cp: 'Put the source before the destination, then inspect the copy.',
          apt: 'Decide whether this goal reads the index, changes installed packages, or clears cached downloads.',
          dnf: 'Choose the repository query or transaction that matches the goal.',
          rpm: 'Choose the RPM query that returns the requested record, file list or owner.',
          lsblk: 'Choose the view that answers your question about devices, mountpoints or filesystem fields.',
          fdisk: 'Identify the target first. Only w commits changes made in the fdisk menu.',
          parted: 'Confirm the virtual device and its boundaries. Table changes apply immediately.',
          mount: 'Check the virtual source, mount directory and options before attaching the filesystem.',
          umount: 'Check for live references to the mounted path and release them before detaching.',
          df: 'Choose whether to inspect space, filesystem types, or inode counts.',
          du: 'Choose the starting directory and how deep to report.',
          blkid: 'Decide whether you need a filesystem identifier or a partition identifier.',
          dpkg: 'Inspect the package status or file owner in the local Debian database.',
          systemctl: 'Check which unit and which lifecycle action this goal calls for.',
          lvcreate: 'Identify the volume group, the logical volume name and the requested size.',
          crontab: 'Put the five schedule fields before the command, then load the file into your user’s crontab.',
        };
        return nudges[tool] ?? `Identify the lab object this goal refers to, then choose the ${tool || 'shell'} operation and inspect its exit status.`;
      })(),
      commands.map((command) => {
        const words = shellWords(command.split('\n')[0]);
        return words.slice(0, words[0] === 'sudo' ? 2 : 1).concat(words.filter((word) => /^-[\w-]+$/.test(word))).join(' ') + (words.length > 1 ? ' …' : '');
      }).join('\n'),
      commands.join('\n'),
    ]),
    expectedOutput: expectedOutput ?? examples.filter(Boolean).at(-1) ?? 'The command completes without printing output.',
    verify, commonMistake: failed?.code ? { command: mistake, code: failed.code, message: failed.err || failed.out || 'No output.' } : null,
    learnLink: `#/${section}/${step}`, fixtures, checks, solution: reference, source: origin, ref, manual, requirements,
    ...(transcripts?.length ? { transcripts } : {}),
  };
}
function add(recipe) {
  const lab = makeLab(recipe);
  if (lab.rejected) return lab;
  sections.get(lab.section).labs.push(lab);
  return lab;
}
function existingLabs() {
  for (const item of [...module1PracticalLabs, ...module2PracticalLabs]) {
    const recipe = labRecipes[item.id];
    if (!recipe) {
      for (const requirement of item.tasks) skip('requirements', item.lessonId + ':' + item.id, requirement);
      continue;
    }
    const leftover = item.tasks.slice(recipe.steps.length);
    for (const requirement of leftover) skip('requirements', item.lessonId + ':' + item.id, requirement);
    const lab = add({ ...recipe, id: 'c1-lab-' + item.id, title: item.title, goals: item.tasks.slice(0, recipe.steps.length), manual: leftover });
    if (lab.rejected) throw Error(item.id + ': ' + lab.rejected + ' → ' + lab.detail);
  }
}

function* sourceBlocks(lesson) {
  const lines = lesson.content.split('\n');
  let heading = lesson.title, note = '', block;
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    const fence = /^\s*`{3,}([\w+-]*)\s*$/.exec(line);
    if (fence) {
      if (block) {
        yield { ...block, heading, note };
        block = null;
      } else block = { language: fence[1], at: index + 2, lines: [] };
      continue;
    }
    if (block) { block.lines.push(line); continue; }
    if (/^#{1,6}\s+/.test(line)) { heading = line.replace(/^#{1,6}\s+/, ''); note = ''; }
    else if (line.trim() && !/^\s*[-|*>]/.test(line)) note = line.trim();
  }
}
const allowed = new Set([
  'pwd', 'ls', 'cd', 'mkdir', 'touch', 'cat', 'echo', 'cp', 'mv', 'rm', 'rmdir', 'find', 'tree', 'grep', 'wc',
  'head', 'tail', 'sort', 'uniq', 'chmod', 'whoami', 'id', 'hostname', 'uname', 'uptime', 'free', 'df', 'ps',
  'history', 'env', 'export', 'printenv', 'true', 'false', 'groups', 'getent', 'useradd', 'usermod', 'userdel',
  'groupadd', 'groupmod', 'groupdel', 'gpasswd', 'passwd', 'chage', 'su', 'chown', 'chgrp', 'umask', 'stat',
  'file', 'install', 'top', 'htop', 'kill', 'nice', 'renice', 'jobs', 'sleep', 'fg', 'bg', 'systemctl',
  'journalctl', 'apt', 'apt-get', 'dpkg', 'ip', 'ss', 'ping', 'curl', 'crontab', 'tar', 'gzip', 'gunzip',
  'zcat', 'rsync', 'ln', 'readlink', 'lsattr', 'chattr', 'findmnt', 'which', 'printf', 'command', 'du', 'pgrep', 'pkill', 'killall', 'nohup', 'pidof',
  'lsblk', 'nproc', 'vmstat', 'iostat', 'lsmod', 'modinfo', 'modprobe', 'sysctl', 'swapon', 'fallocate', 'mkswap', 'swapoff', 'sshd', 'ufw', 'at', 'atq', 'atrm', 'source',
]);
const unsafeSemantics = /(?:\$\(|<[<&]|\|\||\bfind\b.*\s-(?:exec|delete|mtime|size|perm|user|group|maxdepth|mindepth|inum|printf|newer)\b|\brsync\b.*--(?:delete|link-dest)\b|\b(?:cp|mv|rm)\b.*\s-(?:i|n|u)\b|\b(?:cd|rm|cp|mv|ls|tar|curl|rsync|echo)\b.*\s--[\w-]+\b|\bgzip\b.*\s-[A-Za-z]{2,}\b|\bcrontab\s+-e\b|\b(?:vi|vim|nano|less|more)\b|\bsu\b.*\s-c\b|\b(?:find|cp|mv|rm|ls)\b[^'"]*\*)/;
function commandName(command) {
  let words;
  try { words = shellWords(command); } catch { return ''; }
  return words[0] === 'sudo' ? words[1] : words[0];
}
function supported(command) {
  if (/^cat\s+>\s*[^\n]+?\s+<<['"]?[A-Za-z_]\w*['"]?\n/.test(command)) return command.length <= 4000;
  if (unsafeSemantics.test(command) || /[<>][a-z_]+>/.test(command) || command.length > 400) return false;
  return splitShell(command, '&&').every((part) => splitShell(part, '|').every((segment) => allowed.has(commandName(segment.trim()))));
}
function contentLines(block) {
  const lines = [], heredoc = /<<-?['"]?([A-Za-z_]\w*)['"]?$/;
  for (let i = 0; i < block.lines.length; i++) {
    let text = block.lines[i].trim();
    if (!text || /^#(?:\s|!)/.test(text)) continue;
    const at = block.at + i;
    text = text.replace(/^\$\s+/, '');
    while (text.endsWith('\\') && i + 1 < block.lines.length) text = text.slice(0, -1) + block.lines[++i].trim();
    const end = heredoc.exec(text)?.[1];
    if (end) {
      while (i + 1 < block.lines.length) {
        const next = block.lines[++i];
        text += '\n' + next;
        if (next === end) break;
      }
    }
    lines.push({ text, at });
  }
  return lines;
}
const theorySeen = new Set();
const titleFor = (lesson, block) => compact(/^key topics covered/i.test(block.heading) ? lesson.title :
  block.heading.replace(/^\d+(?:\.\d+)*[.)]?\s+/, ''));
function fixtureExample({ module, lesson, block, command, at }) {
  if (splitShell(command, '&&').length !== 1 || splitShell(command, '|').length !== 1) return false;
  const fixture = theoryFixtures(module.order, shellWords(command));
  if (!fixture) return false;
  const shell = openLab({ fixtures: fixture });
  const result = shell.run(command);
  if (result.code !== 0 || commandName(command) === 'grep' && !result.out) return false;
  const title = titleFor(lesson, block);
  const section = toSection(module.order, block.heading + ' ' + command);
  const key = section + '\n' + command;
  if (theorySeen.has(key)) return true;
  const hash = createHash('sha256').update(key).digest('hex').slice(0, 12);
  const lab = add({
    id: `${lesson.id}-fixture-${hash}`, section, title, fixtures: fixture,
    why: `Use the ${commandName(command)} example from ${title} with its named prerequisites in a prepared sandbox.`,
    goals: ['Run the example and check the terminal result.'], steps: [[command]],
    step: actualStep(section, command, title), ref: { module: module.order, lesson: lesson.id, markdownLine: at },
  });
  if (lab.rejected) return false;
  theorySeen.add(key);
  return true;
}
// These published labs retain their original command list and progress keys.
const publishedFileLabs = new Map([
  ['which, type, and command -v', 'which python3'],
  ['Scenario 4: Disk is full but du does not explain usage', 'df -h'],
]);
function addTheory(module) {
  for (const lesson of module.lessons) {
    for (const block of sourceBlocks(lesson)) {
      if (!['bash', 'sh', 'shell', 'zsh', 'console', 'text', ''].includes(block.language)) continue;
      const selection = [], retry = [];
      let fixture = {};
      if (lesson.id === 'l_11_1') fixture = { files: { '/etc/ssh/sshd_config': ['PermitRootLogin no\nPasswordAuthentication no\nPort 2222\nAllowGroups devops-admins\n', 'root'] } };
      const shell = openLab({ fixtures: fixture });
      for (const { text: command, at } of contentLines(block)) {
        const name = commandName(command);
        const shellFence = /^(?:bash|sh|shell|zsh|console)$/.test(block.language);
        if (!shellFence && !allowed.has(name) && !/^\s*sudo\b/.test(command)) continue;
        if (!supported(command)) { skip('commands', lesson.id, { at, command, reason: 'Unsupported syntax or requires an external environment' }); continue; }
        let result;
        try { result = shell.run(command); } catch { result = { code: 2 }; }
        if (result.code) { retry.push({ command, at }); continue; }
        selection.push({ command, at });
      }
      for (const { command, at } of retry) {
        if (!fixtureExample({ module, lesson, block, command, at })) skip('commands', lesson.id, {
          at, command, reason: 'No matching fixture or successful source example',
        });
      }
      if (!selection.length) continue;
      if (module.order === 4 && selection.every(({ command }) => commandName(command) === 'echo')) {
        for (const item of selection) skip('commands', lesson.id, { ...item, reason: 'Outside the process lab scenarios' });
        continue;
      }
      const published = module.order === 2 && publishedFileLabs.get(titleFor(lesson, block));
      const groups = published ? [selection.filter(({ command }) => command === published),
        ...selection.filter(({ command }) => command !== published).map((example) => [example])] : [selection];
      for (const examples of groups.filter((items) => items.length)) {
        const section = toSection(module.order, block.heading + ' ' + examples[0].command);
        const key = section + '\n' + examples.map(({ command }) => command).join('\n');
        if (theorySeen.has(key)) continue;
        const goal = (command) => {
          const cmd = commandName(command);
          const verb = { ls: 'List entries', id: 'Inspect identity', cat: 'Read file contents', getent: 'Query the account database', mkdir: 'Create a directory',
            useradd: 'Create an account', usermod: 'Modify an account', groupadd: 'Create a group', chmod: 'Update permissions', systemctl: 'Inspect or change the unit',
            journalctl: 'Read the journal', ip: 'Inspect network configuration', ps: 'List processes', stat: 'Inspect file metadata', apt: 'Use the package manager' }[cmd];
          return (verb ?? 'Run the example') + ' with ' + cmd + (examples.length > 1 ? ' · ' + command : '.');
        };
        const title = titleFor(lesson, block);
        const fallback = `Use the ${commandName(examples[0].command)} example from ${title} to inspect or change the lab sandbox.`;
        const why = block.note.length > 24 && block.note.length < 175 && /[.!?]$/.test(block.note) ? block.note : fallback;
        const fingerprint = createHash('sha256').update(key).digest('hex').slice(0, 12);
        const lab = add({ id: `${lesson.id}-${fingerprint}`, section, title, why,
          ref: { module: module.order, lesson: lesson.id, markdownLine: block.at }, goals: examples.map(({ command }) => goal(command)),
          steps: examples.map(({ command }) => [command]), fixtures: fixture, step: actualStep(section, examples[0].command, title) });
        if (lab.rejected) {
          skip('commands', lesson.id, { at: block.at, command: lab.rejected, reason: lab.detail });
        } else theorySeen.add(key);
      }
    }
  }
}

function guidedLabs() {
  const recipes = [
    {
      id: 'guided-lvm-vgdata', section: 'lvm', step: 2, title: 'Create a physical volume, volume group and logical volume',
      why: 'Combine the disk, volume group and logical volume from the storage guide in an isolated transcript.',
      device: '/dev/sdb', rows: [
        ['Initialize the physical volume.', 'sudo pvcreate /dev/sdb', '  Physical volume "/dev/sdb" successfully created.', { physicalVolume: '/dev/sdb' }],
        ['Create volume group vgdata.', 'sudo vgcreate vgdata /dev/sdb', '  Volume group "vgdata" successfully created', { volumeGroup: 'vgdata' }],
        ['Allocate lvapp as a 5 GiB logical volume.', 'sudo lvcreate -L 5G -n lvapp vgdata', '  Logical volume "lvapp" created.', { logicalVolume: 'lvapp', sizeGiB: 5 }],
        ['Inspect the new volume.', 'sudo lvs', '  LV    VG     Attr       LSize\n  lvapp vgdata -wi-a----- 5.00g'],
      ],
    },
    {
      id: 'guided-disks-fdisk', section: 'disks', step: 3, title: 'List partition tables with fdisk',
      why: 'Read a disk partition table before considering storage changes.', device: '/dev/nvme1n1',
      rows: [['List the partition table of the guide’s NVMe device.', 'sudo fdisk -l /dev/nvme1n1',
        'Disk /dev/nvme1n1: 20 GiB\nDisklabel type: gpt\n\nDevice             Start      End  Sectors Size Type\n/dev/nvme1n1p1      2048 41940991 41938944  20G Linux filesystem']],
    },
    {
      id: 'guided-grub', section: 'boot', step: 3, title: 'Regenerate GRUB configuration',
      why: 'Apply the syllabus example for regenerating the GRUB configuration after editing its defaults.', device: 'grub',
      rows: [['Regenerate the Debian/Ubuntu GRUB configuration.', 'sudo update-grub', 'Generating grub configuration file ...\nFound linux image: /boot/vmlinuz-6.8.0-45-generic\nFound initrd image: /boot/initrd.img-6.8.0-45-generic\ndone']],
    },
    {
      id: 'guided-initramfs', section: 'boot', step: 4, title: 'Update initramfs',
      why: 'Rebuild the initial RAM filesystem for the running kernel in the syllabus example.', device: 'initramfs',
      rows: [['Regenerate the initial RAM filesystem for the current simulated kernel.', 'sudo update-initramfs -u -k $(uname -r)', 'update-initramfs: Generating /boot/initrd.img-6.8.0-45-generic']],
    },
    {
      id: 'guided-selinux', section: 'security', step: 3, title: 'Read SELinux enforcement mode',
      why: 'Inspect the enforcement mode in the syllabus’s RHEL/CentOS example.', device: 'selinux',
      rows: [['Read the simulated enforcement mode.', 'getenforce', 'Enforcing']],
    },
  ];
  for (const { device, rows, ...recipe } of recipes) {
    const transcripts = rows.map(([, command, output, effects], i) => ({
      key: canonicalCommand(command), device, output, effects, ...(i ? { requires: canonicalCommand(rows[i - 1][1]) } : {}),
    }));
    const lab = add({ ...recipe, goals: rows.map(([goal]) => goal), steps: rows.map(([, command]) => [command]), transcripts,
      mistake: rows[1]?.[1], level: 'Intermediate' });
    if (lab.rejected) throw Error(lab.detail);
  }
}

function addStoragePractice() {
  const backup = linuxSyllabusModules[9].lessons[0];
  const sourceArchive = contentLines([...sourceBlocks(backup)][0])[0].text.replace('$(date +%F)', '2026-11-25');
  const archive = sourceArchive.split(/\s+/)[2];
  const lab = add({
    id: 'c1-backup-tar', section: 'backup', step: 2, title: backup.title, why: backup.description,
    fixtures: { files: { '/backup': null, '/opt/app': null, '/opt/app/notes.txt': '', '/tmp/restore': null } },
    goals: ['Archive the application directory.', 'List files in the archive.', 'Restore the application into a separate directory.'],
    steps: [[sourceArchive], ['tar -tzvf ' + archive], ['tar -xzvf ' + archive + ' -C /tmp/restore', 'ls /tmp/restore/app']],
    mistake: 'tar -tzvf ' + archive,
  });
  if (lab.rejected) throw Error(lab.rejected + ': ' + lab.detail);
  add({
    id: 'c1-swap-usage', section: 'swap', step: 5, title: 'Inspect memory and swap usage',
    why: linuxSyllabusModules[13].lessons[1].description,
    goals: ['Inspect swap totals with free.', 'Read an interval sample for swap-in and swap-out.'],
    steps: [['free -h'], ['vmstat 1 5']], mistake: 'sysctl vm.invalid',
  });
}

function addCronPractice() {
  const lesson = linuxSyllabusModules[12].lessons[0];
  const schedule = lesson.content.split('\n').find((line) => line.startsWith('# */10 ')).slice(2);
  const lab = add({
    id: 'c1-crontab-editor', section: 'scheduling', step: 2, title: 'Schedule a health check with crontab',
    why: 'Save the syllabus health check on a ten-minute interval in your user’s crontab.',
    goals: ['Open the crontab editor and save the health check schedule.', 'Inspect the installed schedule.'],
    steps: [['crontab -e', `crontab - <<'CRONTAB'\n${schedule}\nCRONTAB`], ['crontab -l']],
    mistake: 'crontab -l', ref: { module: 13, lesson: lesson.id },
  });
  if (lab.rejected) throw Error(lab.rejected + ': ' + lab.detail);
}

function requirementSteps(requirement) {
  const text = requirement.trim();
  const commands = [...text.matchAll(/`([^`]+)`/g)].map((match) => match[1]).filter(supported);
  if (commands.length === 1 && shellWords(commands[0]).length > 1 &&
      /^(?:run|use|verify|inspect|display|list|check|test)\b/i.test(text)) return commands;
  const named = /^(?:create|add) (users|groups):\s*([\w.,\s-]+)\.?$/i.exec(text);
  if (named) {
    const names = named[2].replace(/\.$/, '').split(/,\s*|\s+and\s+/).map((part) => part.trim());
    if (names.every((name) => /^[a-z][a-z\d_-]*$/.test(name))) {
      return names.map((name) => named[1].toLowerCase() === 'users' ? 'sudo useradd -m -s /bin/bash ' + name : 'sudo groupadd ' + name);
    }
  }
  if (/^(?:list|display) all users and groups\.?$/i.test(text)) return ['getent passwd', 'getent group'];
  if (/^(?:inspect|display|show|list|check) (?:the )?(?:running|active) processes\.?$/i.test(text)) return ['ps aux'];
  if (/^(?:check|display|show) (?:the )?disk usage\.?$/i.test(text)) return ['df -h'];
  return null;
}
function addRequirements(module, item, origin) {
  const goals = [], steps = [], manual = [], requirements = [];
  const recipe = workRecipes[item.id];
  const fixtures = recipe?.fixtures ?? {};
  const section = recipe?.section ?? toSection(module, item.title + ' ' + item.scenario);
  for (const [i, requirement] of (item.requirements ?? item.tasks).entries()) {
    const commands = recipe?.goals[i] ?? requirementSteps(requirement);
    if (commands) {
      const trial = openLab({ fixtures });
      const run = (entry) => typeof entry === 'string' ? trial.run(entry).code === 0 : trial.run(entry.command).code === entry.code;
      for (const command of steps.flat()) run(command);
      if (commands.every(run)) {
        steps.push(commands);
        goals.push(requirement);
        requirements.push({ text: requirement, checked: true });
        continue;
      }
    }
    manual.push(requirement);
    requirements.push({ text: requirement, checked: false });
    skip('requirements', item.id, requirement);
  }
  if (!goals.length) {
    sections.get(section).labs.push({
      id: item.id, section, title: item.title, scenario: item.scenario, level: item.difficulty ?? 'Intermediate',
      source: origin, mode: 'brief', requirements, manual, goals, expectedOutput: item.expectedOutput,
      learnLink: `#/${section}/1`,
    });
    return;
  }
  const lab = add({
    id: item.id, section, title: item.title, level: item.difficulty ?? 'Intermediate', why: item.scenario,
    goals, steps, fixtures, mistake: recipe?.mistake, source: origin, manual, requirements,
    expectedOutput: manual.length ? undefined : item.expectedOutput, step: recipe?.step ?? actualStep(section, steps[0][0], item.title),
  });
  if (lab.rejected) throw Error(item.id + ': ' + lab.rejected + ' → ' + lab.detail);
}
function fromLearn() {
  const assigned = new Set(Object.values(MODULES).flat());
  for (const section of sections.values()) {
    if (assigned.has(section.id)) continue;
    const lesson = lessons[section.id];
    if (!lesson) { skipped.noLearnCommands.push(section.id); continue; }
    for (const [i, step] of lesson.steps.entries()) {
      const lessonId = `learn-${section.id}-${i + 1}`;
      if (section.id === 'basics' && i < 2) {
        const examples = i === 0 ? ['uname -o', 'uname -r'] : ['nproc', 'nproc && free -h | grep Mem'];
        const invalid = i === 0 ? 'uname --release' : 'nproc --count';
        const entry = add({ id: lessonId, section: section.id, step: i + 1, title: step.title,
          why: step.body[0].replace(/<[^>]*>/g, ''), source: 'learn', mistake: invalid,
          goals: ['Check the rejected option.', ...examples.map((command) => 'Run ' + command)],
          steps: [[{ command: invalid + ' 2>&1', contains: 'unrecognized option', code: 1 }], ...examples.map((command) => [command])] });
        if (entry.rejected) throw Error(entry.rejected + ' → ' + entry.detail);
        continue;
      }
      const panels = [...(step.panels ?? []), ...(step.reveal ?? []).flatMap((frame) => frame.panels ?? [])];
      const commands = [...new Set(panels.filter((p) => p.term).flatMap(({ lines }) =>
        lines.filter((line) => line.startsWith('$ ')).map((line) => line.slice(2))))];
      const selected = [];
      const shell = openLab({ fixtures: {} });
      for (const command of commands) {
        if (supported(command) && shell.run(command).code === 0) selected.push(command);
        else skip('commands', 'learn:' + section.id, { at: i + 1, command, reason: 'Unsupported command or no matching fixture' });
      }
      if (!selected.length) continue;
      add({ id: lessonId, section: section.id, title: step.title, why: step.body[0].replace(/<[^>]*>/g, ''),
        goals: selected.map((command) => 'Run ' + command), steps: selected.map((command) => [command]), source: 'learn', step: i + 1 });
    }
  }
}

for (const [i, recipe] of processPractice.entries()) {
  const lab = add({
    ...recipe, why: recipe.scenario, id: 'learn-processes-' + (i + 1), section: 'processes', step: i + 1,
    fixtures: PROCESS_FIXTURES, source: 'learn', mistake: ['ps -p 9999', 'pgrep -x missing', 'top -o missing',
      'kill 9999', 'renice -n -5 -p 3301', 'fg %1', 'pgrep -ax missing'][i],
  });
  if (lab.rejected) throw Error(lab.rejected + ' → ' + lab.detail);
}
for (const [i, recipe] of servicePractice.entries()) {
  const lab = add({ ...recipe, id: 'learn-services-' + (i + 1), section: 'services', source: 'learn' });
  if (lab.rejected) throw Error(lab.rejected + ' → ' + lab.detail);
}
for (const [i, recipe] of packagePractice.entries()) {
  const lab = add({ ...recipe, id: 'learn-packages-' + (i + 1), section: 'packages', source: 'learn' });
  if (lab.rejected) throw Error(lab.rejected + ' → ' + lab.detail);
}
for (const [i, recipe] of diskPractice.entries()) {
  const lab = add({ ...recipe, id: 'learn-disks-' + (i + 1), section: 'disks', source: 'learn' });
  if (lab.rejected) throw Error(lab.rejected + ' → ' + lab.detail);
}
for (const [i, recipe] of filesystemPractice.entries()) {
  const lab = add({ ...recipe, id: 'learn-filesystems-' + (i + 1), section: 'filesystems', source: 'learn' });
  if (lab.rejected) throw Error(lab.rejected + ' → ' + lab.detail);
}
existingLabs();
const priority = [2, 1, 3, 4, 8, 5];
for (const module of [...priority.map((n) => linuxSyllabusModules[n - 1]), ...linuxSyllabusModules.filter((module) => !priority.includes(module.order))]) addTheory(module);
guidedLabs();
addStoragePractice();
addCronPractice();
for (const { moduleNum, tasks } of linuxPracticalWorkbook) for (const item of tasks) addRequirements(moduleNum, item, 'c1-task');
for (const { moduleNum, assignments } of linuxAssignmentPack) for (const item of assignments) addRequirements(moduleNum, item, 'c1-assignment');
fromLearn();
for (const recipe of auditPractice) {
  const lab = add(recipe);
  if (lab.rejected) throw Error(recipe.id + ': ' + lab.rejected + ' → ' + lab.detail);
}

const projects = [];
const projectStages = {
  mp_1: ['asgn_1_1', 'c1-lab-groups', 'ptask_5_1', 'ptask_8_1'],
  mp_2: ['c1-lab-users', 'asgn_1_1', 'c1-lab-groups'],
  mp_3: ['ptask_14_1', 'asgn_14_2', 'ptask_13_1'],
  mp_4: ['c1-lab-lab5', 'ptask_5_1', 'ptask_8_1', 'ptask_7_3'],
  mp_5: ['c1-backup-tar', 'ptask_13_1', 'c1-lab-lab6'],
  mp_6: ['c1-lab-passwords', 'ptask_1_2', 'ptask_7_3'],
  mp_7: ['c1-lab-lab6', 'ptask_14_1', 'ptask_8_1'],
  mp_8: ['ptask_2_1', 'ptask_13_1', 'ptask_14_1'],
  proj_1: ['asgn_1_1', 'ptask_5_1', 'ptask_7_3', 'ptask_8_1'],
  proj_2: ['ptask_14_1', 'ptask_13_1', 'asgn_14_2'],
  proj_3: ['c1-backup-tar', 'ptask_13_1', 'c1-lab-lab6'],
  proj_4: ['ptask_7_1', 'asgn_14_2', 'ptask_8_1'],
};
const byId = new Map([...sections.values()].flatMap(({ labs }) => labs.map((lab) => [lab.id, lab])));
for (const [pack, origin] of [[linuxEightMiniProjects, 'c1-task'], [linuxMiniProjects, 'c1-assignment']]) {
  for (const item of pack) {
    const requirements = item.requirements ?? [item.scope, ...item.deliverables];
    const stages = projectStages[item.id].map((id) => {
      const lab = byId.get(id);
      if (!lab) throw Error(`Project ${item.id} refers to missing lab ${id}`);
      return { section: lab.section, id: lab.id, title: lab.title };
    });
    projects.push({ id: item.id, title: item.title, scenario: item.scenario ?? item.objective, source: origin,
      level: item.level ?? item.difficulty, requirements, deliverable: item.finalDeliverable, stages });
  }
}

const covered = new Set([...byId.values()].flatMap((lab) => (lab.solution ?? []).map(canonicalCommand)));
for (const [id, commands] of Object.entries(skipped.commands)) {
  skipped.commands[id] = commands.filter(({ command }) => !covered.has(canonicalCommand(command)));
  if (!skipped.commands[id].length) delete skipped.commands[id];
}
const index = { sections: [], projects, sourceQuizQuestions: module1QuizQuestions.length, skipped };
if (oldIndex) {
  index.projects = oldIndex.projects;
  index.skipped = structuredClone(oldIndex.skipped);
}
if (oldIndex && focusedSection) {
  for (const key of ['l_' + focusedModule + '_guide', 'learn:' + focusedSection]) {
    if (skipped.commands[key]) index.skipped.commands[key] = skipped.commands[key];
    else delete index.skipped.commands[key];
  }
  const requirements = index.skipped.requirements;
  for (const key of new Set([...Object.keys(requirements), ...Object.keys(skipped.requirements)])) {
    if (!key.startsWith('ptask_' + focusedModule + '_') && !key.startsWith('asgn_' + focusedModule + '_')) continue;
    if (skipped.requirements[key]) requirements[key] = skipped.requirements[key];
    else delete requirements[key];
  }
}
await mkdir(output, { recursive: true });
const stringify = (value) => JSON.stringify(value, null, 2) + '\n';
const repairedLabs = new Set(['learn-basics-1', 'learn-basics-2', 'learn-services-10', 'learn-services-11']);
for (const { id, title, labs: generated } of sections.values()) {
  const selected = (auditOnly ? generated.filter(({ id: labId }) => repairedLabs.has(labId) || labId.startsWith('audit-')) : generated)
    .map(lab => {
      const learnLink = migrateLabLink(lab.id, lab.learnLink);
      return learnLink === lab.learnLink ? lab : { ...lab, learnLink, learnLinkBeforeTopics: lab.learnLink };
    });
  if ((auditOnly && selected.length === 0) || (focusedSection && id !== focusedSection)) {
    index.sections.push(oldIndex.sections.find((section) => section.id === id));
    continue;
  }
  let labs = selected;
  if (auditOnly) {
    const previous = JSON.parse(await readFile(new URL(id + '.json', output), 'utf8'));
    const replacements = new Map(selected.map((lab) => [lab.id, lab]));
    labs = previous.map((lab) => replacements.get(lab.id) ?? lab);
    const existing = new Set(previous.map((lab) => lab.id));
    labs.push(...selected.filter((lab) => !existing.has(lab.id)));
  } else if (focusedSection) {
    const previous = JSON.parse(await readFile(new URL(id + '.json', output), 'utf8'));
    labs = [...selected, ...previous.filter((lab) => ['workplace', 'subtopic', 'subtopic-bridge'].includes(lab.source))];
  }
  await writeFile(new URL(id + '.json', output), stringify(labs));
  const counts = {}, briefs = {};
  for (const lab of labs) {
    const target = lab.mode === 'brief' ? briefs : counts;
    target[lab.source] = (target[lab.source] ?? 0) + 1;
  }
  const kinds = oldIndex?.sections.find((section) => section.id === id)?.kinds;
  index.sections.push({ id, title, count: labs.filter((lab) => lab.mode !== 'brief').length, counts, briefs,
    guided: labs.filter((lab) => lab.transcripts).map((lab) => lab.id), ...(kinds && { kinds }) });
}
await writeFile(new URL('index.json', output), stringify(index));
const total = index.sections.reduce((count, section) => count + section.count, 0);
const briefCount = index.sections.reduce((sum, section) => sum + Object.values(section.briefs).reduce((a, b) => a + b, 0), 0);
console.log(`Generated ${total} runnable labs, ${briefCount} course briefs, and ${projects.length} projects in ${fileURLToPath(output)}.`);
for (const { id, counts, guided } of index.sections) console.log(id, JSON.stringify(counts), guided.length ? `(${guided.length} guided)` : '');
console.log(`Unconverted: ${Object.values(index.skipped.commands).flat().length} command lines, ${Object.values(index.skipped.requirements).flat().length} requirements. See index.json.`);
if (!oldIndex) {
  publishWorkplacePractice();
  publishSubtopics();
}

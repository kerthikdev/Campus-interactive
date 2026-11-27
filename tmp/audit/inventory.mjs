import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SECTIONS } from '../../interactive/linux/src/sections.js';
import foundations from '../../interactive/linux/src/lessons/ch01-foundations.js';
import accounts from '../../interactive/linux/src/lessons/ch02-users.js';
import processes from '../../interactive/linux/src/lessons/ch03-processes.js';
import storage from '../../interactive/linux/src/lessons/ch04-storage.js';
import { OUTLINES } from '../../interactive/linux/src/outlines.js';
import { theoryModuleFor } from '../../interactive/linux/src/theory-map.js';
import { createShell } from '../../interactive/linux/src/shell/engine.js';
import { gradeLab, openLab } from '../../interactive/linux/src/shell/checks.js';
import { splitShell, shellWords } from '../../interactive/linux/src/shell/syntax.js';

const rootDir = fileURLToPath(new URL('../../interactive/linux/src/', import.meta.url));
const reportDir = fileURLToPath(new URL('./', import.meta.url));
const data = (file) => JSON.parse(readFileSync(resolve(rootDir, file), 'utf8'));
const write = (name, value) => writeFileSync(resolve(reportDir, name), value);
const lessons = { ...foundations, ...accounts, ...processes, ...storage };
const sections = SECTIONS.slice(0, 11).map(([id, title]) => ({ ...lessons[id], id, title }));
const catalog = data('theory-data/index.json').modules;
const bySection = new Map(sections.map((lesson) => [lesson.id, data(`practice-data/${lesson.id}.json`)]));
const baseline = createShell({ fixtures: {} });
const shellCommands = new Set(baseline.commands());
for (const labs of bySection.values()) {
  for (const lab of labs) {
    if (lab.fixtures) for (const name of openLab(lab).commands()) shellCommands.add(name);
  }
}
const knownDocs = new Set([...shellCommands, 'apt-get','apropos','diff','dmesg','exec','filefrag','htop','ifconfig','killall',
  'less','locate','man','nano','netstat','newgrp','poweroff','resize2fs','setfacl','getfacl','smartctl','systemd','tar','tune2fs',
  'vim','vi','whatis','whereis','whami','yum','gzip','which','alias','wait','true','false','id','curl','set','command','lsattr',
  'nproc','lscpu','read','echo','flatpak','snap','add-apt-repository','parted','type','strings','getent','adduser','debconf','mkfs.exfat',
  'mkfs.btrfs','reboot','shutdown','service','sdiff','yes','updatedb','systemd-analyze','setcap','getcap']);

const cmdMap = new Map();
const report = [];
const issues = [];
const status = {};
const esc = (line) => String(line ?? '').replaceAll('|', '\\|').replaceAll('\n', ' ');
const show = (command) => `\`\`${esc(command.replaceAll('\n', ' ↵ '))}\`\``;
const dehtml = (line) => line.replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const short = (line) => line?.replace(/\s+/g, ' ').slice(0, 220) || '';
const getWords = (text) => { try { return shellWords(text); } catch { return []; } };
const toolLike = /^(?:[\w.-]+|\.{0,2}\/[^\s]+|\^\w|!!)$/;
function breakdown(raw, documented = false) {
  const input = raw.split('\n')[0].trim().replace(/^\$\s+/, '').replace(/^#\s+/, '');
  if (!input || input.startsWith('#')) return [];
  const chunks = splitShell(input, '&&', '||', ';', '|');
  return chunks.flatMap((segment) => {
    const [base] = splitShell(segment, '>>', '>', '<');
    const words = getWords(base.trim()).filter((w) => w !== '&');
    if (!words.length || !toolLike.test(words[0])) return [];
    const always = words[0] === 'sudo' && words[1] && !words[1].startsWith('-');
    const names = [[words[0], words.slice(1)], ...(always ? [[words[1], words.slice(2)]] : [])];
    if (words[0] === 'sudo' && words[1] === '-u' && words[3]) names.push([words[3], words.slice(4)]);
    if (words[0] === 'find' && words.includes('-exec')) {
      const i = words.indexOf('-exec');
      names.push([words[i + 1], words.slice(i + 2)]);
    }
    return names.filter(([name]) => name && (!documented || knownDocs.has(name)));
  });
}
function record(command, kind, reference, verdict) {
  for (const [name, args] of breakdown(command, ['notes', 'theory'].includes(kind))) {
    if (!cmdMap.has(name)) cmdMap.set(name, { exact: new Set(), options: new Set(), notes: new Set(), lesson: new Set(), labs: new Set(), theory: new Set(), flags: new Set() });
    const row = cmdMap.get(name);
    row[kind].add(reference);
    if (kind !== 'theory') row.exact.add(command);
    for (const arg of args.filter((item) => /^-(?:[a-zA-Z0-9]|-\w)/.test(item))) row.options.add(arg);
    if (verdict) row.flags.add(verdict);
  }
}
function noteCodes(block) {
  return [...block.matchAll(/<code>([\s\S]+?)<\/code>|(?<!`)\`([^`\n]+)\`(?!`)/g)].map((m) => dehtml(m[1] ?? m[2]));
}
const markup = (step) => [step.title, ...step.body ?? [], step.callout?.text, step.caption,
  ...step.reveal?.map((beat) => beat.caption) ?? [], ...Object.values(step.commandGuide ?? {})
].filter(Boolean).join('\n');
const terminalNote = /^(?:Example host|Selected calls|Press \/, type|Excerpt with hash|Bob opened this shell|Selected columns|Mode column|Selected result|[\w.-]+@web01:.*[$#])(?:\b|$)/;
function frameDemos(step) {
  const rows = [];
  for (const [beat, frame] of [step, ...(step.reveal ?? [])].entries()) {
    for (const panel of frame.panels ?? []) {
      if (!panel.term) continue;
      let command;
      for (const line of panel.lines) {
        if (line.startsWith('$ ')) {
          if (command) rows.push(command);
          const input = line.slice(2);
          command = { input, output: [], beat: beat + 1, annotation: terminalNote.test(input) };
        } else if (command) command.output.push(line);
      }
      if (command) rows.push(command);
    }
  }
  return rows;
}
function resultStatus(result) {
  if (result.code === 127 || /command not found/.test(result.err ?? '')) return 'command missing';
  if (/unsupported (?:arguments|command|option|flag)|outside the shell simulation|not implemented/.test(result.err ?? '')) return 'unsupported syntax';
  return result.code === 0 ? 'observed success' : 'observed nonzero exit';
}
const normalize = (line) => line.trim().replace(/^! /, '').replace(/\s+/g, ' ');
function replayLegacy(stepDemos, section) {
  const shell = createShell({ fixtures: {} });
  return stepDemos.map((demo) => {
    if (demo.annotation) return { verdict: 'non-command marker with a dollar prompt', result: { code: null } };
    const result = shell.run(demo.input);
    const actual = [result.out, result.err].filter(Boolean).join('\n').split('\n').map(normalize);
    const printed = demo.output.map(normalize).filter((line) => line && !/^\.{3}|^…|^\[/.test(line));
    const intentionalMissing = result.code === 127 && /\b(?:whami|lss)\b/.test(demo.input) &&
      printed.some((line) => line.includes('command not found'));
    const matches = printed.length && printed.every((line) => actual.includes(line));
    if (intentionalMissing) return { verdict: 'intentional command not found', result };
    if (result.code && printed.length && !matches) return { verdict: resultStatus(result) + ' in default seed', result };
    return { verdict: !printed.length ? 'registered, no visible output to compare' : matches ? 'shown lines reproduce' : 'shown lines differ in default seed', result };
  });
}
let totalLabs = 0;
let totalRunnable = 0;
let totalPassed = 0;
let totalExamples = 0;
for (const [index, lesson] of sections.entries()) {
  const { id: section } = lesson;
  const labs = bySection.get(section);
  const moduleId = theoryModuleFor(section);
  const module = moduleId ? data(`theory-data/${moduleId}.json`) : null;
  const info = catalog.find(({ id }) => id === moduleId);
  const lines = [`## ${index + 1}. ${lesson.title} (\`${section}\`)`, '',
    `Outlines entry: ${OUTLINES[section] ? 'present' : 'superseded by the authored lesson'}. Theory: ${moduleId ? `\`${moduleId}\` · ${info.title} (${Object.keys(module.pages).length} pages, shared where listed)` : 'no mapped theory module'}.`, '',
    '| Route | Step | Reveals + opening | Lab count | Transcript commands and options | Note-only mentions |',
    '| --- | --- | ---: | ---: | --- | --- |'];
  const sectionStatus = status[section] = { steps: lesson.steps.length, beats: 0, transcripts: 0, labs: labs.length, runnable: 0, replayed: 0, labFailures: [], flaggedDemos: [], formatFlags: [], annotations: [], notes: {} };
  for (const [i, step] of lesson.steps.entries()) {
    const route = `#/${section}/${i + 1}`;
    const demos = frameDemos(step);
    const experiments = index < 6 ? replayLegacy(demos, section) : [];
    const noted = [...new Set([...Object.keys(step.commandGuide ?? {}), ...noteCodes(markup(step)).filter((code) => breakdown(code, true).length || /^-{1,2}[\w]/.test(code))])];
    const byRoute = labs.filter(({ learnLink }) => learnLink === route);
    sectionStatus.beats += 1 + (step.reveal?.length ?? 0);
    sectionStatus.transcripts += demos.filter(({ annotation }) => !annotation).length;
    const initial = step.caption ?? '';
    if ((step.reveal?.length ?? 0) > 6 || !/^<b>\d+ · /.test(initial)) {
      sectionStatus.formatFlags.push({ route, reveals: step.reveal?.length ?? 0, caption: initial, labels: step.beatLabels?.length ?? 0 });
    }
    const demoCommands = [...new Set(demos.filter(({ annotation }) => !annotation).map(({ input }) => input))];
    for (const [j, demo] of demos.entries()) {
      if (demo.annotation) {
        sectionStatus.annotations.push({ route, beat: demo.beat, label: demo.input });
        continue;
      }
      const experiment = experiments[j];
      const verdict = experiment?.verdict ?? 'generated by the virtual shell in the lesson fixture';
      record(demo.input, 'lesson', route, verdict);
      if (/default seed|unsupported/.test(verdict)) {
        const { result } = experiment;
        sectionStatus.flaggedDemos.push({ route, beat: demo.beat, input: demo.input, shown: demo.output, out: short(result.out), err: short(result.err), code: result.code, verdict });
      }
    }
    for (const code of noted) record(code, Object.hasOwn(step.commandGuide ?? {}, code) ? 'lesson' : 'notes', route);
    sectionStatus.notes[route] = { text: markup(step), commands: demoCommands, noted };
    lines.push(`| \`${route}\` | ${esc(step.short)} | ${1 + (step.reveal?.length ?? 0)} | ${byRoute.length} | ${demoCommands.map(show).join(', ') || '—'} | ${noted.filter((code) => !demoCommands.includes(code)).map(show).join(', ') || '—'} |`);
  }
  if (module) {
    lines.push('', 'Theory routes inspected', '');
    for (const part of info.parts) {
      lines.push(`- ${part.title}: ${part.topics.map(({ route, title }) => `\`${route}\` ${title}`).join(', ')}`);
    }
    for (const [route, { markdown }] of Object.entries(module.pages)) {
      for (const code of noteCodes(markdown)) record(code, 'theory', route);
      for (const match of markdown.matchAll(/^```(?:bash|sh|console|shell)\s*\n([\s\S]*?)^```/gm)) {
        for (const line of match[1].split('\n')) record(line, 'theory', route);
      }
    }
  }
  lines.push('', '| Lab ID | Step | Title | Source | Hint replay from a fresh virtual fixture | Deepest-hint commands |', '| --- | --- | --- | --- | --- | --- |');
  for (const lab of labs) {
    const runnable = Array.isArray(lab.checks) && lab.checks.length > 0;
    let replay = 'Brief / editorial reference';
    let hintsUsed = [];
    if (runnable) {
      sectionStatus.runnable++;
      const shell = openLab(lab);
      const hints = lab.hints.map((levels) => levels.at(-1));
      const commands = hints.join('\n') === lab.solution.join('\n') && lab.solution.some((command) => command.includes('\n'))
        ? lab.solution : hints.flatMap((hint) => hint.split('\n'));
      hintsUsed = commands;
      const executed = commands.map((command) => {
        const result = shell.run(command);
        record(command, 'labs', lab.id, resultStatus(result));
        return { command, ...result };
      });
      const flags = gradeLab(lab, shell);
      const discrepancy = executed.filter((event, i) =>
        lab.steps?.[i]?.exitCode !== undefined && lab.steps[i].exitCode !== event.code);
      replay = `${flags.filter(Boolean).length}/${flags.length} goals`;
      if (flags.every(Boolean) && !discrepancy.length) sectionStatus.replayed++;
      else sectionStatus.labFailures.push({ id: lab.id, flags, discrepancy });
      if (discrepancy.length) replay += `, ${discrepancy.length} exit mismatch(es)`;
      if (lab.transcripts) replay += ' · includes guided tokens';
      if (lab.manual?.length) replay += ` · ${lab.manual.length} manual item(s)`;
      if (lab.commonMistake) record(lab.commonMistake.command, 'labs', lab.id + ' (intentional mistake)');
      for (const command of lab.verify ?? []) record(command, 'labs', lab.id + ' (verify)');
    }
    lines.push(`| \`${lab.id}\` | \`${lab.learnLink}\` | ${esc(lab.title)} | ${lab.source ?? lab.mode} | ${replay} | ${hintsUsed.map(show).join(', ') || '—'} |`);
  }
  report.push(lines.join('\n'));
  totalLabs += labs.length;
  totalRunnable += sectionStatus.runnable;
  totalPassed += sectionStatus.replayed;
  totalExamples += sectionStatus.transcripts;
}
for (const [name, { exact, options, notes, lesson, labs, theory, flags }] of [...cmdMap].sort(([a], [b]) => a.localeCompare(b))) {
  const implementation = shellCommands.has(name) ? 'Registered virtual handler'
    : name.startsWith('./') ? 'Simulated script path'
      : /^\^|^!!$/.test(name) ? 'Shell key/display token'
        : 'No registered handler in sampled fixtures';
  const cap = (list, n, format = (item) => item) => [...list].slice(0, n).map(format).join(', ') + (list.size > n ? ` (+${list.size - n})` : '');
  issues.push(`| \`${name}\` | ${cap(new Set([...lesson, ...notes]), 20) || '—'} | ${cap(labs, 10) || '—'} | ${cap(theory, 10) || '—'} | ${implementation} | ${cap(options, 35, show) || '—'} | ${[...flags].join('; ') || 'Reference only'} |`);
}
const allRows = Object.entries(status).map(([section, item]) =>
  `| ${section} | ${item.steps} | ${item.beats} | ${item.transcripts} | ${item.labs} | ${item.replayed}/${item.runnable} | ${item.flaggedDemos.length} |`);
write('inventory.md', [
  '# Linux sections 1–11 inventory',
  '',
  'This is the baseline before curriculum edits. Routes are the existing one-based hash routes. A lab count includes every record linked to a step. The replay count covers entries with runnable checks. Guided tokens and manual items are noted separately.',
  '',
  'Lesson transcript commands come from every rendered beat, including demonstrations of errors. Notes and mapped theory were also searched for inline commands, with complete routes by module. The first six sections contain authored transcripts, so a default-fixture difference is a lead to inspect. Sections 7–11 generate shown excerpts from the virtual shell using their lesson fixtures. Registration alone does not establish option semantics for any command.',
  '',
  '| Section | Steps | Beats | Command occurrences | Lab records | Hint replays passed | Default-fixture transcript flags |',
  '| --- | ---: | ---: | ---: | ---: | ---: | ---: |', ...allRows,
  '',
  `Totals: ${totalExamples} transcript command occurrences, ${totalLabs} lab records, ${totalPassed}/${totalRunnable} runnable hint solutions passed, and ${cmdMap.size} tool names in the command matrix.`,
  '',
  '## Command and option matrix',
  '',
  'Lesson, lab and theory columns give representative uses. Lab lines include deepest hints, verification suggestions and intentional mistakes. Pipeline programs and direct sudo targets are included where the syntax parser can identify them. A displayed ellipsis indicates an excerpt. Raw hand-authored comparisons are indexed after the per-section inventories.',
  '',
  '| Command | Lesson steps | Lab ID examples | Theory route examples | Virtual implementation | Observed options | Sandbox evidence |',
  '| --- | --- | --- | --- | --- | --- | --- |', ...issues,
  '',
  ...report.flatMap((row) => [row, '']),
  '## Authored transcript flags to triage',
  '',
  '| Route | Beat | Command | Shown | Default virtual fixture replied |',
  '| --- | ---: | --- | --- | --- |',
  ...Object.values(status).flatMap(({ flaggedDemos }) => flaggedDemos.map(({ route, beat, input, shown, out, err, code }) =>
    `| \`${route}\` | ${beat} | ${show(input)} | ${esc(shown.join(' · ')) || '—'} | ${esc([out, err].filter(Boolean).join(' · ')) || '—'} (exit ${code}) |`)),
  '',
  '## Presentation annotations and format differences',
  '',
  ...Object.entries(status).flatMap(([section, { annotations, formatFlags }]) => {
    const annotationsShown = [...new Set(annotations.map(({ label }) => label))];
    const format = formatFlags.map(({ route, reveals, labels }) => `\`${route}\` (${reveals} reveals, ${labels} beat labels)`);
    return [
      `- ${section} · ${annotations.length} note/prompt lines styled as commands${annotationsShown.length ? ' · ' + annotationsShown.map(show).join(', ') : ''}.`,
      ...(format.length ? [`  Opening caption format or reveal count differs on ${format.join(', ')}.`] : []),
    ];
  }),
  '',
  '## Hint replay exceptions',
  '',
  ...Object.values(status).flatMap(({ labFailures }) => labFailures.map((item) => `- \`${item.id}\` · ${item.flags.filter(Boolean).length}/${item.flags.length} goals, ${item.discrepancy.length} exit mismatches.`)),
  '',
].join('\n'));
write('inventory-data.json', JSON.stringify(status, null, 2) + '\n');
console.log(`${totalExamples} transcript command occurrences · ${totalLabs} lab records · ${totalPassed}/${totalRunnable} hint replays · ${cmdMap.size} matrix commands`);

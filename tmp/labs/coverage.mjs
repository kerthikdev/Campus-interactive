import { readFileSync, writeFileSync } from 'node:fs';
import { SECTIONS } from '../../interactive/linux/src/sections.js';
import basics from '../../interactive/linux/src/lessons/ch01-foundations.js';
import accounts from '../../interactive/linux/src/lessons/ch02-users.js';
import processes from '../../interactive/linux/src/lessons/ch03-processes.js';
import storage from '../../interactive/linux/src/lessons/ch04-storage.js';
import { withAuditNotes } from '../../interactive/linux/src/lessons/_audit-content.js';
import { theoryModuleFor } from '../../interactive/linux/src/theory-map.js';
import { gradeLab, openLab } from '../../interactive/linux/src/shell/checks.js';

const courses = { ...basics, ...accounts, ...processes, ...storage };
const folder = new URL('../../interactive/linux/src/practice-data/', import.meta.url);
const read = id => JSON.parse(readFileSync(new URL(id + '.json', folder)));
const index = read('index');
const summary = {};
const rows = ['# Coverage before lab updates', '', 'Every lesson route was compared with its rendered beats, notes and linked exercises. This baseline includes the prior content-audit labs.', ''];
const escape = text => text.replaceAll('|', '\\|').replaceAll('\n', ' ');
const plain = text => text.replace(/<[^>]+>/g, '').replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>');
const checksOf = lab => lab.checks.flatMap(function descend(check) { return check.kind === 'all' ? check.checks.flatMap(descend) : [check.kind]; });
for (const [id, title] of SECTIONS.slice(0, 11)) {
  const lessons = withAuditNotes(id, courses[id]);
  const records = read(id);
  const labs = records.filter(lab => lab.mode !== 'brief');
  const tasks = labs.filter(lab => lab.kind === 'task' || lab.source === 'c1-task').length;
  summary[id] = { labs: labs.length - tasks, tasks, projects: index.projects.filter(project => project.stages.some(stage => stage.section === id)).length };
  const issues = [], signatures = new Map();
  for (const lab of labs) {
    const shell = openLab(lab);
    for (const command of lab.solution) shell.run(command);
    const types = checksOf(lab);
    if (gradeLab(lab, shell).some(pass => !pass)) issues.push(lab.id + ' · reference sequence fails');
    if (types.every(type => type === 'event' || type === 'record')) issues.push(lab.id + ' · exact command or guided-token checks only');
    if (/use the echo example|run the example and check|execute (?:it|the command)/i.test(lab.goals.join(' ') + ' ' + lab.scenario)) issues.push(lab.id + ' · generic instructions');
    const signature = JSON.stringify([lab.solution, lab.fixtures]);
    if (signatures.has(signature)) issues.push(lab.id + ' · same solution and fixture as ' + signatures.get(signature));
    else signatures.set(signature, lab.id);
  }
  rows.push('## ' + title, '', 'Theory module ' + (theoryModuleFor(id) ?? 'in lesson notes') + '. ' + labs.length + ' runnable records and ' + (records.length - labs.length) + ' briefs.', '',
    '| Step | Concepts and commands | Linked graded exercises | Coverage gaps |', '| --- | --- | --- | --- |');
  for (const [i, step] of lessons.steps.entries()) {
    const route = '#/' + id + '/' + (i + 1);
    const examples = [...new Set([...Object.keys(step.commandGuide ?? {}), ...[step, ...step.reveal].flatMap(frame =>
      frame.panels?.flatMap(panel => panel.term ? panel.lines.filter(line => line.startsWith('$ ')).map(line => line.slice(2)) : []) ?? [])])];
    const existing = labs.filter(lab => lab.learnLink === route);
    const tested = new Set(existing.flatMap(lab => lab.solution));
    const untested = examples.filter(command => !tested.has(command));
    const stateful = existing.filter(lab => checksOf(lab).some(type => type === 'state' || type === 'file')).length;
    rows.push('| ' + [route + ' · ' + step.title, escape(step.body.map(plain).map(body => body.slice(0, 145)).join(' / ')) + ' **Examples** ' + examples.map(escape).join(' · '),
      existing.map(({ id }) => id).join(', ') || 'None', (stateful ? stateful + ' with file/state checks. ' : 'No linked file/state check. ') +
      (untested.length ? 'Exact examples without a linked reference solution: ' + untested.map(escape).join(' · ') + '. Equivalent examples may exist.' : 'Every exact example has a linked reference.')].join(' | ') + ' |');
  }
  rows.push('', 'Review flags', '', ...issues.map(item => '- ' + item), '');
}
writeFileSync(new URL('coverage.md', import.meta.url), rows.join('\n') + '\n');
writeFileSync(new URL('before.json', import.meta.url), JSON.stringify(summary, null, 2));
console.log(Object.values(summary).reduce((sum, row) => sum + row.labs + row.tasks, 0) + ' baseline runnable exercises mapped');

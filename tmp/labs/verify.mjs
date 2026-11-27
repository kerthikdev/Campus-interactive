import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { SECTIONS } from '../../interactive/linux/src/sections.js';
import ch01 from '../../interactive/linux/src/lessons/ch01-foundations.js';
import ch02 from '../../interactive/linux/src/lessons/ch02-users.js';
import ch03 from '../../interactive/linux/src/lessons/ch03-processes.js';
import ch04 from '../../interactive/linux/src/lessons/ch04-storage.js';
import { checkpointProgress, gradeLab, openLab } from '../../interactive/linux/src/shell/checks.js';
const byId = { ...ch01, ...ch02, ...ch03, ...ch04 };
const root = new URL('../../interactive/linux/src/practice-data/', import.meta.url);
const read = id => JSON.parse(readFileSync(new URL(id + '.json', root)));
const save = (filename, contents) => writeFileSync(new URL(filename, import.meta.url), contents + '\n');
const index = read('index');
const before = JSON.parse(readFileSync(new URL('before.json', import.meta.url)));
const table = [], totals = {}, invocation = new Map(), coverage = [];
const escape = text => String(text ?? '').replaceAll('|', '\\|').replaceAll('\n', ' ↵ ');
let count = 0, milestones = 0, commands = 0, extras = 0;
for (const [id, title] of SECTIONS.slice(0, 11)) {
  const entries = read(id);
  const work = entries.filter(lab => lab.mode !== 'brief');
  const task = work.filter(lab => lab.source === 'c1-task' || lab.kind === 'task').length;
  const capstones = work.filter(lab => lab.kind === 'capstone').length;
  const end = { labs: work.length - task - capstones, tasks: task,
    projects: index.projects.filter(project => project.stages.some(stage => stage.section === id)).length };
  const added = work.filter(lab => lab.source === 'workplace');
  totals[id] = { ...end, allSolved: work.length, added: added.length, milestones: work.filter(lab => lab.kind === 'capstone').reduce((s, lab) => s + lab.goals.length, 0) };
  count += work.length;
  extras += added.length;
  milestones += totals[id].milestones;
  table.push('| ' + [title, before[id].labs + ' → ' + end.labs, before[id].tasks + ' → ' + end.tasks,
    before[id].projects + ' → ' + end.projects, work.length + '/' + work.length].join(' | ') + ' |');
  for (const [i, step] of byId[id].steps.entries()) {
    const route = '#/' + id + '/' + (i + 1);
    const linked = work.filter(lab => lab.learnLink === route);
    assert.ok(linked.length >= 2, route);
    const kinds = linked.reduce((acc, lab) => { const key = lab.kind ?? lab.source; acc[key] = (acc[key] ?? 0) + 1; return acc; }, {});
    coverage.push('| ' + [route, escape(step.title), linked.length, Object.entries(kinds).map(([kind, n]) => kind + ': ' + n).join(', ')].join(' | ') + ' |');
  }
  for (const lab of work) {
    const shell = openLab(lab);
    let checkpoints = [];
    for (const [i, command] of lab.solution.entries()) {
      commands++;
      const result = shell.run(command);
      assert.equal(result.code, lab.steps[i].exitCode, lab.id + ' / ' + command);
      if (lab.kind === 'capstone') checkpoints = checkpointProgress(lab, shell, checkpoints);
      const key = command;
      const row = invocation.get(key) ?? { refs: [], codes: new Set(), tools: new Set(), sample: '' };
      row.refs.push(lab.id);
      row.codes.add(result.code);
      for (const op of shell.state.events.at(-1)?.operations ?? []) if (op.tool) row.tools.add(op.tool);
      const excerpt = [result.out, result.err].filter(Boolean).join('\n').trim();
      if (excerpt && !row.sample) row.sample = excerpt.split('\n').slice(0, 2).join(' / ').slice(0, 160);
      invocation.set(key, row);
    }
    assert.ok((lab.kind === 'capstone' ? checkpoints : gradeLab(lab, shell)).every(Boolean), lab.id);
  }
}
const matrix = [
  '# Linux sections 1–11 command matrix', '',
  'Every checked reference command ran through the browser’s JavaScript shell model. Nonzero exit codes include deliberate errors required for diagnosis. Guided recordings are identified in the coverage inventory and use the current course’s fixture mechanism. Only output produced by the actual command handlers appears as observation evidence for the new tasks.', '',
  'Total: ' + commands + ' command invocations across ' + count + ' exercises, ' + invocation.size + ' unique command strings.', '',
  '| Reference command | Handlers observed | Exit codes | Example lab IDs | Example virtual result |', '| --- | --- | --- | --- | --- |',
  ...[...invocation].sort(([a], [b]) => a.localeCompare(b)).map(([command, row]) => '| ' +
    [escape(command), [...row.tools].join(', ') || 'recorded fixture or parser action', [...row.codes].join(', '),
      [...new Set(row.refs)].slice(0, 4).join(', '), escape(row.sample || 'Silent on completion')].join(' | ') + ' |'),
];
save('command-matrix.md', matrix.join('\n'));
save('results.md', ['# Sections 1–11 lab validation', '',
  'Lab counts include regular practice and checkpoints. Runnable tickets are under Tasks. A project is counted in each section where it has a linked milestone. The five new capstones are single shared lab sessions and excluded from the Labs column. Solver counts include both tickets and capstone sessions.', '',
  '| Section | Labs before → after | Tasks before → after | Linked projects before → after | Solved |', '| --- | ---: | ---: | ---: | ---: |',
  ...table, '', count + ' runnable records passed. Added ' + extras + ' exercises across the guided, independent, task, checkpoint, and capstone tracks. The five capstones have ' + milestones + ' ordered milestones.', '',
  '## Linked exercises by step', '', '| Route | Lesson step | Runnable records | Type or source |', '| --- | --- | ---: | --- |', ...coverage,
  '', 'The published catalog includes earlier course exercises that still use exact-event or guided-script checks. The new exercises use virtual state and observable results. The density target of 2–3 independent exercises per step and 3–4 guided repetitions per taught command is not met uniformly. See the coverage map and the per-step counts above.',
  '', '## Sandbox additions', '',
  '- Host identity and file I/O now support virtual hostnamectl, tee, repeated printf formats, intermediate symlinks and cycle detection, and copy/move protection options.',
  '- find now runs its -exec action and supports the modeled permissions, ownership, timestamp, size, empty-file and mount-boundary predicates.',
  '- The sandbox checks configured sudo permissions, blocks offboarding while a user has live processes, and accepts multiple patterns for dpkg -l.',
  '- The nginx fixture validates its supported configuration and serves a real virtual document to local curl. New graders check fstab entries, archive contents, command output and investigation budgets.',
  '', '## Deferred and verification limits', '',
  'The virtual nginx check validates fixture syntax and HTTP file access. The limited sudoers handler evaluates the configured action used by the capstones. General nginx and sudoers compatibility and full SSH behavior remain outside this sandbox. No host packages, mounts, accounts, or services were changed.',
].join('\n'));
console.log(JSON.stringify({ count, extras, milestones, commands, distinct: invocation.size, totals }, null, 2));

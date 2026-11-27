import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { checkpointProgress, gradeLab, openLab } from '../interactive/linux/src/shell/checks.js';
import { workplacePractice } from './linux-workplace-practice.mjs';
import { workplaceCheckpoints } from './linux-workplace-checkpoints.mjs';
import { workplaceCapstones, workplaceProjects } from './linux-workplace-projects.mjs';
import { workplaceDrills } from './linux-workplace-drills.mjs';
import { migrateLabLink } from '../interactive/linux/src/lesson-order.js';

const folder = new URL('../interactive/linux/src/practice-data/', import.meta.url);
const read = name => JSON.parse(readFileSync(new URL(name + '.json', folder), 'utf8'));
const save = (name, data) => writeFileSync(new URL(name + '.json', folder), JSON.stringify(data, null, 2) + '\n');
const print = response => [response.out, response.err].filter(Boolean).join('\n');
const shape = (input) => {
  const words = input.trim().split(/\s+/);
  const first = words[0] === 'sudo' ? words.slice(0, words[1] === '-u' ? 4 : 2) : words.slice(0, 1);
  return first.join(' ') + (words.length > first.length ? ' …' : '');
};
const commandBudget = (check) => check.within ?? Math.max(0, ...(check.checks ?? []).map(commandBudget));

export function compilePractice(recipe) {
  const { id, section, title, brief, goals, why, fixtures = {}, level = 'Intermediate', kind, track, step = 1 } = recipe;
  const steps = [], solution = [], hints = [];
  const shell = openLab({ fixtures });
  const checkList = { checks: goals.map(goal => goal.check) };
  const budget = Math.max(...checkList.checks.map(commandBudget));
  let checkpoints = [];
  if (gradeLab(checkList, shell).every(Boolean)) throw new Error(id + ': already solved in fixture');
  for (const [i, goal] of goals.entries()) {
    for (const command of goal.commands) {
      const response = shell.run(command);
      if (response.code === 127 || /command not found|unsupported arguments in this simulation/.test(response.err ?? '')) {
        throw new Error(id + ': ' + command + ' → ' + print(response));
      }
      solution.push(command);
      steps.push({ goal: i, exitCode: response.code, output: print(response) });
      if (kind === 'capstone') checkpoints = checkpointProgress(checkList, shell, checkpoints);
    }
    hints.push([goal.nudge, goal.commands.map(shape).join('\n'), goal.commands.join('\n')]);
  }
  const result = kind === 'capstone' ? checkpoints : gradeLab(checkList, shell);
  if (result.some(pass => !pass)) {
    const failures = goals.filter((_, i) => !result[i]).map(goal => goal.text);
    throw new Error(id + ': ' + failures.join(' / ') + '\n' +
      solution.map((line, i) => line + ' → ' + steps[i].exitCode + ' ' + steps[i].output).join('\n'));
  }
  const wrong = openLab({ fixtures });
  const mistakeCommand = recipe.mistake;
  const mistake = wrong.run(mistakeCommand);
  const wrongResult = gradeLab(checkList, wrong);
  if (wrongResult.every(Boolean)) throw new Error(id + ': mistake passes');
  const unmetGoals = goals.filter((_, i) => !wrongResult[i]).map(goal => goal.text);
  return { id, section, title, level, kind, track, brief, scenario: brief.split(' · ').at(-1),
    goals: goals.map(goal => goal.text), steps, hints,
    expectedOutput: goals.at(-1).text, verify: recipe.verify ?? [],
    commonMistake: { command: mistakeCommand, code: mistake.code, message: print(mistake), unmetGoals },
    whyItWorks: why, learnLink: '#/' + section + '/' + step, fixtures, checks: checkList.checks, solution, source: 'workplace',
    ...(budget && { budget }),
    ...(recipe.variantFixtures && { variantFixtures: recipe.variantFixtures }) };
}

export function publishWorkplacePractice() {
  const index = read('index');
  const entries = [...workplaceDrills, ...workplacePractice, ...workplaceCheckpoints, ...workplaceCapstones].map(recipe => {
    const lab = compilePractice(recipe);
    const learnLink = migrateLabLink(lab.id, lab.learnLink);
    return learnLink === lab.learnLink ? lab : { ...lab, learnLink, learnLinkBeforeTopics: lab.learnLink };
  });
  for (const section of index.sections.slice(0, 11)) {
    const existing = read(section.id).filter(lab => lab.source !== 'workplace');
    const labs = entries.filter(lab => lab.section === section.id);
    const merged = [...existing, ...labs];
    if (new Set(merged.map(lab => lab.id)).size !== merged.length) throw new Error('duplicate lab IDs for ' + section.id);
    save(section.id, merged);
    section.count = merged.filter(lab => lab.mode !== 'brief').length;
    section.counts = { ...section.counts, workplace: labs.length };
    section.kinds = Object.fromEntries([...new Set(merged.map(lab => lab.kind).filter(Boolean))].map(kind =>
      [kind, merged.filter(lab => lab.kind === kind).length]));
  }
  index.projects = [...index.projects.filter(project => project.kind !== 'capstone'), ...workplaceProjects];
  save('index', index);
  console.log('Published ' + entries.length + ' workplace exercises and ' + workplaceProjects.length + ' capstones');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  publishWorkplacePractice();
}

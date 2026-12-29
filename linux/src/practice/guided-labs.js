import { shellTasks } from './guided-shell-tasks.js';
import { evidenceCases } from './guided-evidence.js';
import { workplaceDrills } from './workplace-drills.js';
import { SECTIONS } from '../sections.js';

const evidenceFile = 'training-evidence.txt';
const orderedChecks = commands => commands.map((_, index) => ({
  kind: 'event', commands: commands.slice(0, index + 1),
}));
const quote = value => "'" + value.replaceAll("'", "'\\''") + "'";

function evidenceLab(section, [title, scenario, evidence, first, second, whyItWorks]) {
  const count = section === 'text';
  const solution = [
    'cat ' + evidenceFile,
    'grep ' + quote(first) + ' ' + evidenceFile,
    'grep ' + quote(second) + ' ' + evidenceFile + (count ? ' | sort | uniq -c' : ''),
  ];
  const goals = [
    'Read the full evidence file before drawing a conclusion.',
    'Extract the lines matching ' + first + '.',
    count ? 'Count each distinct error message.' : 'Extract ' + second + ' to cross-check the first finding.',
  ];
  return {
    title, scenario: scenario + ' This lab uses prepared example evidence in the browser shell.',
    goals, solution, verify: solution.slice(1),
    expectedOutput: count
      ? '1 ERROR config and 2 ERROR timeout.'
      : evidence.split('\n').filter(line => line.includes(second)).join('\n'),
    hints: [
      ['Start with the whole file to see the available fields.', 'Use cat with the evidence file.', solution[0]],
      ['Find the field named in goal 2.', 'Use grep to return matching lines.', solution[1]],
      [count ? 'Identical lines must be adjacent before counting.' : 'The second field is separate evidence for your conclusion.',
        count ? 'Pipe matching lines through sort and then uniq -c.' : 'Use grep with the second field.', solution[2]],
    ],
    fixtures: { files: { ['/home/alex/' + evidenceFile]: evidence + '\n' } },
    checks: orderedChecks(solution.map(command => ({ command, code: 0 }))),
    whyItWorks,
  };
}

function shellLab(task) {
  const solution = task.goals.map(([, , command]) => command);
  // A readiness report is a handoff only after its host requirements are verified.
  // Preserve independent state checks for other challenges, while LIN-001 must
  // not validate a READY report written before the machine is actually ready.
  const checks = task.id === 'lin-001-server-provisioning'
    ? [...task.checks.slice(0,-1), {kind:'all', checks:task.checks}]
    : task.checks;
  return {
    minutes: task.minutes,
    title: task.title,
    scenario: task.scenario + ' Commands run in the browser sandbox.',
    ticket: task.ticket,
    goals: task.goals.map(([goal]) => goal),
    hints: task.goals.map(([, technique, command]) => [technique, command.split(' ')[0] + ' …', command]),
    fixtures: task.fixtures ?? {},
    solution,
    verify: task.verify ?? [],
    checks: checks ?? orderedChecks(task.goals.map(([, , command, contains]) => ({ command, code: 0, contains }))),
    expectedOutputLabel: task.expectedOutputLabel,
    expectedOutput: task.output,
    whyItWorks: task.why,
    requirements: task.requirements,
  };
}

export const guidedLabs = SECTIONS.map(([section]) => ({
  id: shellTasks[section]?.id ?? 'theory-guided-' + section, section,
  kind: shellTasks[section]?.kind ?? 'guided', level: shellTasks[section]?.level ?? 'Beginner',
  learnLink: '#/' + section + '/1',
  theoryLink: '#/practice/theory/' + section,
  ...(shellTasks[section] ? shellLab(shellTasks[section]) : evidenceLab(section, evidenceCases[section])),
}));
export const guidedLabByTopic = new Map(guidedLabs.map(lab => [lab.section, lab]));
export const allGuidedLabs = [...guidedLabs, ...workplaceDrills];
export const guidedLabsBySection = new Map(SECTIONS.map(([id]) => [id, allGuidedLabs.filter(lab => lab.section === id)]));
export const guidedLabCatalog = allGuidedLabs.map(({ id, section, title, level, kind, learnLink, scenario }) => ({
  id, topic: section, title, level, kind, learnLink, scenario, legacy: true,
}));

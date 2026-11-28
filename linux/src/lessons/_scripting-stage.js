import { stageObject as object, stageBeat as beat, stageStep } from './_shared-stage.js';

const script = {
  editor: object('shell', 'Editor', 0, 0),
  file: object('file', 'hello.sh', 105, 0),
  key: object('gateway', 'Execute', 105, -91, '+x', 'portDoor'),
  bash: object('proc', 'Bash', 208, 0),
  start: object('log', 'Line 2', 207, 92, 'Start'),
  done: object('log', 'Line 3', 310, 92, 'Done'),
  terminal: object('shell', 'Terminal', 105, 178),
};
const vars = {
  input: object('file', 'Input', 0, -45),
  name: object('dir', 'name', 109, -45, 'Variable'),
  expansion: object('file', '$name', 217, -45, 'Expansion'),
  printf: object('proc', 'printf', 0, 54),
  label: object('dir', 'label', 109, 54, 'Variable'),
  terminal: object('shell', 'Terminal', 217, 54),
};
const branch = {
  count: object('file', 'count', 0, 0),
  test: object('gateway', 'test', 109, 0, undefined, 'portDoor'),
  yes: object('proc', 'then', 218, -54, 'ready'),
  no: object('proc', 'else', 218, 54, 'empty'),
  status: object('monitor', 'Exit status', 325, 0, '$?', 'ttlCounter'),
};
const loop = {
  list: object('dir', 'Items', 0, 0, 'alpha · beta'),
  check: object('gateway', 'Next item', 108, 0, undefined, 'portDoor'),
  print: object('proc', 'printf', 210, 0, 'Loop body'),
  terminal: object('shell', 'Terminal', 210, 94),
  counter: object('monitor', 'Counter', 106, 94, 'n < 3', 'ttlCounter'),
};
const fn = {
  caller: object('shell', 'Caller', 0, 14),
  one: object('dir', '$1', 105, -43, 'alpha'),
  two: object('dir', '$2', 105, 68, 'ready'),
  report: object('proc', 'report()', 209, 14, 'Function'),
  output: object('log', 'Stdout', 315, -43, 'alpha: ready'),
  status: object('monitor', 'Exit status', 315, 68, '0', 'ttlCounter'),
};
const safety = {
  name: object('dir', 'name', 0, 0, 'two words'),
  expansion: object('gateway', 'Expansion', 110, 0, undefined, 'portDoor'),
  one: object('file', 'Argument 1', 222, -55),
  two: object('file', 'Argument 2', 222, 60),
  shell: object('shell', 'Child Bash', 0, 0),
  gate: object('gateway', 'Check', 110, 0, undefined, 'portDoor'),
  next: object('proc', 'Next command', 222, -55, 'printf'),
  exit: object('monitor', 'Exit status', 222, 60, undefined, 'ttlCounter'),
  src: object('log', 'unquoted.sh', 0, 0),
  lint: object('proc', 'ShellCheck', 110, 0),
};
const recap = {
  input: object('file', 'Input', 0, 0, 'ready'),
  variable: object('dir', 'status', 105, 0),
  test: object('gateway', 'Decision', 105, 95, undefined, 'portDoor'),
  report: object('proc', 'report()', 225, 95, 'alpha · beta'),
  output: object('shell', 'Results', 225, 0),
};

const value = (id, text) => ({ badges: { [id]: { text, tone: 'plain' } } });
const dim = (...ids) => Object.fromEntries(ids.map(id => [id, 'dim']));
const layouts = [
  [script, [
    beat('editor file', [['editor file', 'shebang']]),
    beat('file key', [['key file', '+x']]),
    beat('file bash start', [['file bash start', 'run line 2']]),
    beat('bash start done terminal', [['start terminal', 'Start', 'response'], ['bash done', 'next line', 'request', 600]]),
    beat('start done terminal', [['start terminal', 'Start', 'response'], ['done terminal', 'Done', 'response', 900]]),
  ]],
  [vars, [
    beat('input name', [['input name', 'Alex']], value('name', 'Alex')),
    beat('name expansion terminal', [['name expansion terminal', 'Alex', 'response']]),
    beat('input name terminal', [['input name terminal', 'Alex Rivera']], value('name', 'Alex Rivera')),
    beat('printf label', [['printf label', 'ready']], value('label', 'ready')),
    beat('label terminal', [['label terminal', 'ready', 'response']]),
  ]],
  [branch, [
    beat('count test', [['count test', '> 0']]),
    beat('count test yes no', [['count test', '2'], ['test yes', '0', 'response', 650]], { states: dim('no') }),
    beat('count test yes no', [['count test', '0'], ['test no', '1', 'response', 650]], { states: dim('yes') }),
    beat('test status', [['test status', '0', 'response']], { labels: { test: '[[ -n ]]' }, ...value('status', '0') }),
    beat('count test status', [['count test', '0'], ['test status', '1', 'response', 650]]),
  ]],
  [loop, [
    beat('list check print', [['list check', 'alpha · beta']]),
    beat('list check print terminal', [['list check print terminal', 'alpha']], value('check', 'alpha')),
    beat('list check print terminal', [['list check print terminal', 'beta']], value('check', 'beta')),
    beat('counter check print terminal', [['counter check print terminal', '1'], ['counter check print terminal', '2', 'response', 1500]]),
    beat('counter check print', [['counter check', 'n = 3']], { states: dim('print'), badges: { check: { text: 'Stops', tone: 'plain' } } }),
  ]],
  [fn, [
    beat('caller report', [['caller report', 'define']]),
    beat('caller one report', [['caller one report', 'alpha']]),
    beat('caller one two report output', [['caller one report', 'alpha'], ['caller two report', 'ready', 'response', 350], ['report output', 'alpha: ready', 'response', 1600]]),
    beat('report status', [['report status', 'return 0', 'response']]),
    beat('report output status caller', [['report output', 'alpha: ready', 'response'], ['status caller', '$? = 0', 'response', 700]]),
  ]],
  [safety, [
    beat('name expansion one two', [['name expansion', 'two words'], ['expansion one', 'two', 'response', 660], ['expansion two', 'words', 'response', 840]]),
    beat('name expansion one', [['name expansion one', 'two words']]),
    beat('shell gate next exit', [['shell gate', 'false'], ['gate exit', '1', 'fail', 630]], { states: dim('next'), labels: { gate: 'errexit' } }),
    beat('shell gate next', [['shell gate', 'if false'], ['gate next', 'handled', 'response', 650]], { labels: { gate: 'if test' } }),
    beat('shell gate exit', [['shell gate', 'unset value'], ['gate exit', 'Stops', 'fail', 650]], { labels: { gate: 'nounset' } }),
    beat('shell gate exit', [['shell gate', 'false | true'], ['gate exit', '0 → 1', 'response', 650]], { labels: { gate: 'pipefail' } }),
    beat('src lint one', [['src lint', '$name'], ['lint one', 'SC2086', 'response', 650]], { labels: { one: 'Quote expansion' } }),
  ]],
  [recap, [
    beat('input variable', [['input variable', 'ready']]),
    beat('variable test', [['variable test', 'ready']]),
    beat('test report', [['test report', 'alpha'], ['test report', 'beta', 'response', 800]]),
    beat('input variable test report output', [['input variable test report', 'ready'], ['report output', 'alpha: ready', 'response', 1300], ['report output', 'beta: ready', 'response', 2000]]),
  ]],
];

export function useScriptingStage(lesson) {
  const statuses = [
    ['Shebang written', 'Executable', 'Bash starts', 'Next line', 'Start, then Done'],
    ['name assigned', 'Alex', 'Alex Rivera', 'label assigned', 'ready'],
    ['Test ready', 'Then runs', 'Else runs', 'Exit 0', 'Exit 1'],
    ['Two items', 'alpha', 'beta', 'n = 1, 2', 'Stops at 3'],
    ['Defined', '$1 = alpha', 'alpha: ready', 'Returns 0', 'Output and status'],
    ['Two arguments', 'One argument', 'Stops with 1', 'Else runs', 'Unset, stops', 'Status 0 → 1', 'SC2086'],
    ['ready', 'Nonempty', 'Run twice', 'Two lines'],
  ];
  return { ...lesson, gridFade: true, steps: lesson.steps.map((step, i) => {
    const withStatus = (frame, j) => ({ ...frame, metrics: { ...frame.metrics, status: statuses[i][j] } });
    return stageStep({ ...withStatus(step, 0), reveal: step.reveal.map((frame, j) => withStatus(frame, j + 1)) }, ...layouts[i]);
  }) };
}

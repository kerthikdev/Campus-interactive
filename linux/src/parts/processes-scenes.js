import { draw } from './worlds.js';
import { ramp, tell } from './art.js';

const ink = '#232c3b', paper = '#fffaf0', mint = '#bce9cf', gold = '#ffde99', rose = '#ffc7b9';
function studio(k, title) {
  const D = draw(k);
  const w = D.world('#ddeefa', '#b1cde5', ['#a5bfd3', '#829db6'], 126);
  D.R(w, -308, -207, 616, 56, '#25374a', 12);
  for (let i = 0; i < 3; i++) D.O(w, -284 + i * 17, -179, 5, [rose, gold, mint][i]);
  D.X(w, 23, -173, title, 'lg');
  return { D, w, cap: D.cap() };
}

// Hold the last observation for five seconds. All transitions use the player's clock.
function sequence(cap, captions, paint) {
  return [15300, t => {
    paint(Math.min(2, Math.floor(t / 4700)), t);
    tell(cap, t, captions.map((text, i) => [i * 4700, text]));
  }, 14300];
}

// Parent and child identities stay fixed while their states change.
function tree(title, parent, children, captions, active = [0, 1, 2]) {
  return k => {
    const { D, w, cap } = studio(k, title);
    D.L(w, 'M0 -48V-12H-158V51M0 -12H158V51', ink, 4);
    const boxes = [parent, ...children].map(([name, detail], i) => {
      const g = D.g(w, [0, -158, 158][i], i ? 96 : -93);
      const bg = D.R(g.g, -137, -45, 274, 90, paper, 13);
      D.X(g.g, 0, -8, name, 'xl', ink);
      const status = D.X(g.g, 0, 24, '', 'lg', ink);
      k.info(g, name, Array.isArray(detail) ? detail.join(' → ') : detail);
      return { bg, detail, status };
    });
    const dot = D.ball(w, 8, 'teal');
    return sequence(cap, captions, (phase, t) => {
      boxes.forEach(({ bg, detail, status }, i) => {
        D.paint(bg, active[phase] === i ? gold : paper);
        status.set(Array.isArray(detail) ? detail[phase] : detail);
      });
      const position = active[phase];
      const p = ramp(t, phase * 4700, phase * 4700 + 1800);
      dot.move((position === 1 ? -158 : 158) * ramp(p, 0.2, 0.8),
        -48 + 36 * ramp(p, 0, 0.2) + 63 * ramp(p, 0.8, 1));
      k.vis(dot, position && p < 1 ? 1 : 0);
    });
  };
}

// Numeric labels and bars sample the same values, including during interpolation.
function meter(title, rows, limit, unit, captions, snapshot = false) {
  return k => {
    const { D, w, cap } = studio(k, title);
    const bars = rows.map(([label, values], index) => {
      const g = D.g(w, 0, -72 + index * 127);
      D.R(g.g, -300, -52, 600, 110, paper, 12);
      D.X(g.g, -275, -15, label, 'xl', ink, 'start');
      const number = D.X(g.g, 275, -15, '', 'xl', ink, 'end');
      D.R(g.g, -275, 7, 550, 29, '#d7e0e6', 8);
      const bar = D.R(g.g, -275, 7, 1, 29, index ? 'orange' : 'teal', 8);
      k.info(g, label, values.map(n => n + unit).join(' → '));
      return { number, bar, values };
    });
    const sample = D.X(w, 0, 158, '', 'lg', ink);
    return sequence(cap, captions, (phase, t) => {
      sample.set(snapshot ? 'One snapshot · elapsed CPU share' : 'Sample ' + (phase + 1) + ' / 3');
      for (const { number, bar, values } of bars) {
        const from = phase ? values[phase - 1] : 0;
        const value = Math.round(from + (values[phase] - from) * ramp(t, phase * 4700, phase * 4700 + 750));
        number.set(value + unit);
        bar.setAttribute('width', Math.max(1, 550 * value / limit));
        k.vis(bar, value ? 1 : 0);
      }
    });
  };
}

// Signals travel from the shell to a single process. No line crosses the status labels.
function lifecycle(title, pid, actions, states, captions) {
  return k => {
    const { D, w, cap } = studio(k, title);
    D.R(w, -298, -95, 198, 154, '#233649', 14);
    D.L(w, 'M-241 -51l30 23 -30 23M-192 -5h36', mint, 7);
    D.X(w, -199, 34, 'Bash', 'xl');
    D.L(w, 'M-99 -18H93M79 -31L93 -18L79 -5', ink, 4);
    const chip = D.ball(w, 10, 'amber');
    const action = D.X(w, 0, -55, '', 'lg', ink);
    const process = D.R(w, 100, -95, 198, 154, paper, 14);
    D.X(w, 199, -49, pid, 'xl', ink);
    const status = D.X(w, 199, 12, '', 'lg', ink);
    const markers = actions.map((s, i) => {
      const x = (i - 1) * 204;
      const bg = D.R(w, x - 92, 99, 184, 54, paper, 10);
      D.X(w, x, 132, s, 'lg', ink);
      return bg;
    });
    return sequence(cap, captions, (phase, t) => {
      const p = ramp(t, phase * 4700, phase * 4700 + 1450);
      markers.forEach((node, i) => D.paint(node, phase === i ? gold : phase > i ? mint : paper));
      action.set(actions[phase]);
      chip.move(-88 + 171 * p, -18);
      k.vis(chip, p < 1 ? 1 : 0);
      status.set(p < 1 ? (states[phase - 1] ?? 'Waiting') : states[phase]);
      D.paint(process, p < 1 ? paper : /Stopped|Exited|Gone/.test(states[phase]) ? rose : mint);
    });
  };
}

function inspect(title, ...rows) {
  return k => {
    const { D, w, cap } = studio(k, title);
    const entries = rows.map(([label, result, reason, tone], i) => {
      const g = D.g(w, 0, -86 + i * 101);
      const box = D.R(g.g, -300, -42, 600, 84, paper, 12);
      D.O(g.g, -263, 0, 19, '#32475c');
      D.X(g.g, -263, 6, String(i + 1), 'lg');
      D.X(g.g, -222, 6, label, 'lg', ink, 'start');
      const value = D.X(g.g, 275, 6, result, 'lg', ink, 'end');
      k.info(g, label, reason);
      return { box, value, tone };
    });
    return sequence(cap, rows.map(row => row[2]), (phase, t) => {
      entries.forEach(({ box, value, tone }, i) => {
        const p = ramp(t, i * 4700 + 700, i * 4700 + 1300);
        k.vis(value, p);
        D.paint(box, phase < i ? paper : p < 1 ? gold : tone ?? mint);
      });
    });
  };
}

function delivery(k) {
  const { D, w, cap } = studio(k, 'Monday bulletin   /   final proof');
  const pages = Array.from({ length: 8 }, (_, i) => {
    const page = D.g(w, -225 + (i % 4) * 150, -62 + Math.floor(i / 4) * 146);
    D.paper(page.g, 98, 124, 'white', 4);
    D.O(page.g, 37, 44, 17, '#245e54');
    D.X(page.g, 37, 50, String(i + 1), 'lg');
    return page;
  });
  return sequence(cap, ['Check that the file has content', 'Confirm all eight pages', 'Ava reviews the final proof'], (phase, t) => {
    pages.forEach((page, i) => {
      const p = ramp(t, i * 1000, i * 1000 + 800);
      page.move(-225 + (i % 4) * 150, -62 + Math.floor(i / 4) * 146 + 12 * (1 - p), phase === 2 && i === 7 ? 1.08 : 1);
      k.vis(page, p);
    });
  });
}

const bash = ['Bash', 'PID 2817'];
const workers = [['Monday · 3120', 'export.py monday'], ['Test · 3190', 'export.py test']];
export const SCENES = {
  ticket: tree('Two copies of python3', bash, workers, ['Ava starts two exports', 'Keep the Monday bulletin', 'Investigate the test copy']),
  numbers: tree('PID and parent PID', bash, [['PID 3120', 'PPID 2817'], ['PID 3190', 'PPID 2817']],
    ['Read the shell PID', 'Monday points back to Bash', 'Test has the same parent']),
  birth: lifecycle('A short background timer', 'PID 3401', ['sleep 2 &', 'wait', 'echo $?'], ['Sleeping', 'Exited', 'Status 0'],
    ['Save the new PID with $!', 'Wait for the child to finish', 'Zero means this timer succeeded']),
  tree: tree('pstree -p 2817', bash, workers, ['Start at the shell', 'Trace the first child', 'Follow the sibling branch']),
  states: tree('Two samples from ps', bash, [['Monday · 3120', ['S · waiting', 'R · runnable', 'R · runnable']], ['Test · 3190', 'R · runnable']],
    ['Monday waits for input', 'The same PID becomes ready', 'Test competes for CPU time'], [1, 1, 2]),
  zombie: tree('Separate example   /   child states', ['demo-parent', 'PID 3500'], [['Preview · 3501', 'T · stopped'], ['Helper · 3502', 'Z · exited']],
    ['The preview can resume', 'The helper already exited', 'Parent collects its exit status'], [1, 2, 0]),
  scope: inspect('ps -u ava', ['pts/0', 'Bash 2817', 'Start in Ava’s first terminal'], ['pts/0', '3120 and 3190', 'Both exports started here'], ['pts/1', 'Bash 3520', 'User selection includes both']),
  columns: inspect('ps   /   selected fields', ['USER', 'ava', 'Check the owner'], ['COMMAND', 'python3', 'Both workers use Python'], ['ARGS', 'export.py test', 'Arguments identify the job']),
  rank: meter('Lifetime CPU average   /   rounded', [['Monday · 3120', [15,15,15]], ['Test · 3190', [87,87,87]]], 100, '%',
    ['Read the lifetime averages', 'Test ranks above Monday', 'Check recent intervals next'], true),
  refresh: meter('top   /   CPU per interval', [['Monday · 3120', [8,3,5]], ['Test · 3190', [91,96,93]]], 100, '%',
    ['Compare the two processes', 'Test reaches 96 percent', 'Another busy interval']),
  memory: inspect('Test worker   /   memory', ['VSZ', '524288 KiB', 'Virtual mappings include more'], ['RSS', '122880 KiB', 'Find resident pages'], ['RSS ÷ 1024', '120 MiB', 'Some pages can be shared']),
  progress: meter('Pages reached   /   10:04 to 10:06', [['Monday · 3120', [4,5,6]], ['Test · 3190', [7,7,7]]], 8, ' pages',
    ['Monday reaches page 4', 'Test retries the same page', 'Monday advances to page 6']),
  status: inspect('/proc/3190/status', ['Name', 'python3', 'Read the process name'], ['State', 'R', 'Running or ready'], ['PPid', '2817', 'This points to Ava’s shell']),
  cmdline: inspect('/proc/3190/cmdline   /   split on NUL', ['Argument 0', 'python3', 'Read the program name'], ['Argument 1', 'export.py', 'Identify the script'], ['Argument 2', 'test', 'Confirm the test argument']),
  htop: tree('htop   /   tree view', bash, workers, ['F5 shows the branches', 'Find Monday beneath Bash', 'F3 searches the command list']),
  timer: lifecycle('Isolated practice shell', 'PID 4102', ['sleep 300 &', 'timer=$!', 'ps'], ['Sleeping', 'Saved PID', 'sleep 300'],
    ['Start a disposable timer', 'Save its PID immediately', 'Check the actual command']),
  pause: lifecycle('Pause and resume the timer', 'PID 4102', ['ps', 'STOP', 'CONT'], ['S · sleeping', 'T · stopped', 'S · sleeping'],
    ['The timer waits', 'STOP suspends the timer', 'CONT keeps the same PID']),
  terminate: lifecycle('Collect the timer result', 'PID 4102', ['TERM', 'wait', 'echo $?'], ['Exited', 'Collected', 'Status 143'],
    ['Request termination', 'Bash collects the child', 'Read the signal exit status']),
  search: tree('pgrep -a -x python3', ['Exact match', 'python3'], workers, ['Select by program name', 'Monday matches too', 'Two results need review']),
  pattern: inspect('pgrep   /   exact command line', ['Owner', 'ava', 'Restrict the user first'], ['Script', 'export.py', 'Match the literal dot'], ['Test only', 'PID 3190', 'Read the complete result']),
  single: lifecycle('One verified timer child', 'PID 4201', ['pgrep', 'TERM', 'wait'], ['sleep 123', 'Exited', 'Status 143'],
    ['Confirm exactly one result', 'Signal only the demo selection', 'Collect the child status']),
  scale: inspect('Normal scheduling   /   nice values', ['NI -20', 'Higher preference', 'Smaller values get preference'], ['NI 0', 'Both exports', 'The two workers start at zero'], ['NI 19', 'Lower preference', 'Spare CPU can still be used']),
  nice: lifecycle('nice -n 10 sleep 5', 'PID 4300', ['Start', 'ps', 'wait'], ['NI 10', 'Sleeping', 'Exited'],
    ['Add ten to the shell value', 'Check NI on the timer', 'Let the timer finish']),
  renice: tree('renice   /   test worker only', bash, [['Monday · 3120', 'NI 0'], ['Test · 3190', ['NI 0', 'NI 10', 'NI 10']]],
    ['Monday stays at zero', 'Raise the test nice value', 'Check the protected worker'], [1, 2, 1]),
  foreground: lifecycle('Foreground timer   /   job 1', 'PID 4401', ['sleep 180', 'Ctrl+Z', 'jobs -l'], ['Foreground', 'Stopped', 'Job %1'],
    ['Keyboard belongs to the job', 'Suspend the foreground group', 'Bash shows the stopped job']),
  background: lifecycle('Continue job 1', 'PID 4401', ['bg %1', 'jobs', 'ps'], ['Background', 'Running', 'S · sleeping'],
    ['Bash keeps the prompt', 'The shell sees an active job', 'The timer waits in the kernel']),
  return: lifecycle('Return to the terminal', 'PID 4401', ['fg %1', 'Ctrl+C', 'echo $?'], ['Foreground', 'Exited', 'Status 130'],
    ['Bring job 1 to the front', 'Interrupt the timer', 'Read its exit status']),
  hangup: inspect('nohup   /   stream destinations', ['Input', '/dev/null', 'No input from the keyboard'], ['Output', 'report.log', 'Send output to the log'], ['Errors', 'report.log', '2>&1 joins the two streams']),
  disown: lifecycle('Bash job table and Linux PID', 'PID 4510', ['jobs', 'disown %1', 'ps'], ['Listed', 'Unlisted', 'Still alive'],
    ['Save the background PID', 'Remove the job table entry', 'The timer still exists']),
  service: inspect('Managed bulletin worker', ['State', 'active', 'Read the service state'], ['Log entry 1', 'Queue opened', 'Check the application log'], ['Log entry 2', 'Export ready', 'Look for useful work']),
  evidence: meter('Retry counter   /   test page 7', [['Page number', [7,7,7]], ['Retry count', [4,5,6]]], 8, '',
    ['Watch the same page', 'The counter keeps rising', 'Confirm cancellation with Ava']),
  target: tree('Approved test cancellation', bash, [['Monday · 3120', 'Running'], ['Test · 3190', ['Verified', 'TERM sent', 'Exited']]],
    ['Check Ava’s test arguments', 'Request exit from test only', 'Monday keeps running'], [2, 2, 1]),
  recovery: inspect('Verify the surviving export', ['pgrep', 'Monday · 3120', 'Look for a replacement test'], ['10:11', 'Page 8 saved', 'Monday is making progress'], ['10:12', 'monday.pdf written', 'Confirm the output file']),
  deliver: delivery,
  handover: inspect('Incident handover', ['Cause', 'Page 7 retry loop', 'Keep the original evidence'], ['Action', 'Test cancelled', 'Record the approved change'], ['Result', '8 pages reviewed', 'Repair the old template next']),
  case: inspect('Second ticket   /   uploader 5200', ['CPU', '0.1%', 'The worker uses very little CPU'], ['State', 'D · waiting', 'Check the wait across samples', gold], ['Log', 'Waiting for storage', 'Investigate storage first', rose]),
};

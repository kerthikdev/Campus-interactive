// Shared building blocks for Linux lessons.
export { rt, go, bad, warn, good } from './_helpers.js';

// A terminal card: "$ " lines are commands, "# " comments, "! " errors, anything else output.
export const term = (lines, o = {}) => ({ term: true, at: [0, 0], dx: -450, dy: -280, title: 'bash', lines, ...o });

// The usual cast: you at a terminal, the shell, the kernel, the hardware.
export const YOU = { kind: 'client', x: 0, y: 0, label: 'you' };
export const SHELL = { kind: 'shell', x: 6, y: 0, label: 'Shell', sub: 'bash' };
export const KERNEL = { kind: 'kernel', x: 12, y: 0, label: 'Kernel' };

export const LEGEND = [
  { kind: 'request', label: 'command / request' },
  { kind: 'response', label: 'result' },
  { kind: 'fail', label: 'error / denied' },
];

// Three positions in a column on the right, handy for "the things a command touches".
export const col = (x, ys = [-6, 0, 6]) => ys.map((y) => ({ x, y }));

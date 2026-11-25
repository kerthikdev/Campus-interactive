import { createShell } from './engine.js';
import { canonicalCommand } from './syntax.js';

export const stateValue = (value) => JSON.stringify(value, (key, entry) => key === 'mtime' ? undefined : entry);

export const openLab = (lab) => createShell({ fixtures: lab.fixtures, guided: lab.transcripts });

export function checkGoal(shell, check) {
  if (!check) return false;
  if (check.kind === 'all') return check.checks.every((item) => checkGoal(shell, item));
  if (check.kind === 'record') {
    const list = shell.state.guided[check.device] ?? [];
    return list.includes(check.key);
  }
  if (check.kind === 'event') {
    const events = shell.state.events;
    let from = 0;
    return check.commands.every(({ command, code, contains }) => {
      const key = canonicalCommand(command);
      const index = events.findIndex((event, i) => i >= from && event.code === code &&
        canonicalCommand(event.command) === key && (contains == null || event.output.includes(contains)));
      if (index < 0) return false;
      from = index + 1;
      return true;
    });
  }
  if (check.kind === 'file') {
    const item = shell.inspect(check.path);
    if (check.absent) return !item;
    return !!item && Object.entries(check.fields).every(([key, value]) => item[key] === value);
  }
  if (check.kind === 'state') {
    let actual = shell.state;
    for (const key of check.path) actual = actual && Object.hasOwn(actual, key) ? actual[key] : undefined;
    return check.absent ? actual === undefined : stateValue(actual) === stateValue(check.value);
  }
  return false;
}

export const gradeLab = (lab, shell) => lab.checks.map((check) => checkGoal(shell, check));

import { createShell } from './engine.js';
import { canonicalCommand } from './syntax.js';

export const stateValue = (value) => JSON.stringify(value, (key, entry) => key === 'mtime' ? undefined : entry);

export const openLab = (lab, variant) => createShell({ fixtures: lab.variantFixtures?.[variant] ?? lab.fixtures, guided: lab.transcripts });

export function checkGoal(shell, check) {
  if (!check) return false;
  if (check.kind === 'all') return check.checks.every((item) => checkGoal(shell, item));
  if (check.kind === 'any') return check.checks.some((item) => checkGoal(shell, item));
  if (check.kind === 'record') {
    const list = shell.state.guided[check.device] ?? [];
    return list.includes(check.key);
  }
  if (check.kind === 'observed') {
    const matches = shell.state.events.slice(0, check.within).flatMap(event => event.operations ?? [])
      .filter(operation => check.tools.includes(operation.tool));
    return (check.latest ? matches.slice(-1) : matches).some((event) => {
      if (event.code !== (check.code ?? 0)) return false;
      const text = [event.output, event.error].filter(Boolean).join('\n');
      return check.contains.every((part) => text.includes(part)) && (check.excludes ?? []).every((part) => !text.includes(part));
    });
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
    return !!item && Object.entries(check.fields ?? {}).every(([key, value]) => stateValue(item[key]) === stateValue(value)) &&
      (check.contains ?? []).every((part) => item.content?.includes(part)) && (check.excludes ?? []).every((part) => !item.content?.includes(part));
  }
  if (check.kind === 'state') {
    let actual = shell.state;
    for (const key of check.path) actual = actual && Object.hasOwn(actual, key) ? actual[key] : undefined;
    if (check.absent) return actual === undefined;
    if (check.present) return actual !== undefined;
    if (check.includes) return Array.isArray(actual) && check.includes.every((part) => actual.includes(part));
    return stateValue(actual) === stateValue(check.value);
  }
  if (check.kind === 'fstab') {
    const lines = shell.inspect('/etc/fstab')?.content.split('\n') ?? [];
    const entries = lines.map((line) => line.split('#')[0].trim().split(/\s+/)).filter((parts) => parts[1] === check.target);
    const [source, , type, options, dump, pass, ...extra] = entries[0] ?? [];
    return entries.length === 1 && source === `UUID=${check.uuid}` && type === check.type &&
      (options === 'defaults' || options === 'rw') && dump === '0' && pass === '2' && extra.length === 0;
  }
  return false;
}

export const gradeLab = (lab, shell) => lab.checks.map((check) => checkGoal(shell, check));

export function checkpointProgress(lab, shell, previous) {
  let ready = true;
  return lab.checks.map((check, index) => {
    const recorded = index < lab.checks.length - 1 && previous[index];
    const passed = ready && (recorded || checkGoal(shell, check));
    ready = passed;
    return passed;
  });
}

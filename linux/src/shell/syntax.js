// Only the syntax used by the simulation. No evaluation or command substitution.
function scan(line, separators, keep) {
  const parts = [];
  let quote, escaped = false, start = 0;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (escaped) { escaped = false; continue; }
    if (ch === '\\' && quote !== "'") { escaped = true; continue; }
    if (quote) { if (ch === quote) quote = undefined; continue; }
    if (ch === '"' || ch === "'") { quote = ch; continue; }
    if (ch === '#' && (i === 0 || /\s/.test(line[i - 1]))) { line = line.slice(0, i); break; }
    const separator = separators.find((item) => line.startsWith(item, i));
    if (!separator) continue;
    parts.push(line.slice(start, i));
    if (keep) parts.push(separator);
    i += separator.length - 1;
    start = i + 1;
  }
  parts.push(line.slice(start));
  return parts;
}

export const splitShell = (line, ...separators) => scan(line, separators, separators.includes('>'));

export function shellWords(line, expand = (part) => part) {
  const words = [];
  let word = '', part = '', quote, active = false, escaped = false;
  const write = () => { word += quote === "'" ? part : expand(part); part = ''; };
  const flush = () => { if (active) { write(); words.push(word); } word = ''; active = false; };
  for (const ch of line) {
    if (escaped) { word += ch; escaped = false; active = true; continue; }
    if (ch === '\\' && quote !== "'") { write(); escaped = true; continue; }
    if (quote) {
      if (ch === quote) { write(); quote = undefined; }
      else part += ch;
    } else if (ch === "'" || ch === '"') { write(); quote = ch; active = true; }
    else if (/\s/.test(ch)) flush();
    else { part += ch; active = true; }
  }
  if (quote) throw new SyntaxError('Unterminated quote');
  flush();
  return words;
}

const valueOptions = new Set(['-L', '-l', '-n', '-s', '-t', '-u', '-g', '-G', '-d', '-m', '-c', '-f', '--size', '--name', '--type']);
const reorderable = new Set(['lvcreate', 'lvextend', 'lvreduce', 'lvs', 'vgs', 'pvs', 'mkfs', 'lsblk', 'blkid', 'parted', 'fdisk', 'semanage']);

export function canonicalCommand(line) {
  try {
    const words = shellWords(scan(line, [], false)[0].trim());
    const i = words[0] === 'sudo' ? 1 : 0;
    if (reorderable.has(words[i])) {
      const options = [], operands = [];
      const args = words.splice(i + 1);
      for (let j = 0; j < args.length; j++) {
        const arg = args[j];
        if (arg === '--') { operands.push(...args.slice(j)); break; }
        if (!arg.startsWith('-')) operands.push(arg);
        else options.push(valueOptions.has(arg) ? [arg, args[++j]] : [arg]);
      }
      words.push(...options.sort().flat(), ...operands);
    }
    return JSON.stringify(words);
  } catch { return null; }
}

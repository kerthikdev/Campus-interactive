// The terminal shortcut joins ordinary command lines. Shell programs, heredocs
// and multi-line job-control examples must be copied intact instead.
export function canRunShellBlock(code: string) {
  if (/(<<|\\\r?\n|^\s*(?:if|for|while|until|case|fi|done)\b)/m.test(code)) return false;
  const lines = code.split('\n').filter(line => line.trim() && !line.trim().startsWith('#'));
  return !(lines.length > 1 && /&\s*(?:#.*)?$/m.test(code));
}

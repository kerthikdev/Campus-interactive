export const theorySections = [
  ['users', 'groups'], ['files'], ['permissions'], ['processes'], ['packages'], ['disks', 'filesystems', 'lvm', 'swap'],
  ['networking'], ['services'], ['logs'], ['backup'], ['security', 'ssh', 'firewall'], ['env'], ['scheduling'],
  ['monitoring'], ['boot', 'kernel'], ['scripting'],
];

export function theoryModuleFor(section) {
  const index = theorySections.findIndex((sections) => sections.includes(section));
  return index < 0 ? null : 'm' + String(index + 1).padStart(2, '0');
}

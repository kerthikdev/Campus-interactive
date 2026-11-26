// Old numeric destinations are retained for migrating saved lesson progress and lab links.
export const topicOrder = {
  basics: [[4, 'everything-files', 'Everything is a file', 'm02/p1/s1'], [4, 'privileges', 'Users & privileges', 'm01/p8/s1']],
  commands: [[3, 'pipes', 'Pipes & redirection', 'm02/p4/s1'], [3, 'wildcards', 'Wildcards & quoting', 'm02/p8/s1'], [3, 'viewing', 'Viewing files', 'm02/p4/s1'], [5, 'chaining', 'Chaining & shortcuts', 'm02/p16/s1']],
  files: [[2, 'inspect', 'Inspect: ls, stat & file', 'm02/p4/s1'], [2, 'editing', 'Editing: nano & Vim', 'm02/p3/s1'], [4, 'links', 'Links: ln & ln -s', 'm02/p9/s1'], [6, 'archive', 'Archive: tar & gzip', 'm02/p14/s1']],
  users: [[0, 'account-files', 'Account files', 'm01/p5/s1'], [2, 'sudoers', 'sudo & sudoers', 'm01/p8/s1'], [4, 'aging', 'Password aging: chage', 'm01/p6/s1'], [5, 'service-accounts', 'Service accounts & nologin', 'm01/p10/s1']],
  groups: [[0, 'group-files', 'Group files, id & groups', 'm01/p5/s1'], [2, 'newgrp', 'gpasswd & newgrp', 'm01/p4/s1']],
  permissions: [[0, 'access-checks', 'How Linux checks access', 'm03/p9/s1'], [5, 'umask', 'umask', 'm03/p6/s1'], [5, 'special-bits', 'Special bits: SUID, SGID, sticky', 'm03/p8/s1'], [5, 'acls', 'ACLs: setfacl & getfacl', 'm03/p7/s1']],
  processes: [[0, 'pid-tree', 'Process states & the PID tree', 'm04/p2/s1'], [2, 'proc-htop', '/proc & htop', 'm04/p11/s1'], [3, 'pids-signals', 'pgrep & pkill', 'm04/p7/s1'], [5, 'detach', 'nohup & disown', 'm04/p9/s1'], [5, 'runaway', 'Troubleshoot a runaway process', 'm04/p15/s1']],
  services: [[1, 'unit-targets', 'List units & targets', 'm08/p5/s1'], [5, 'restart-policy', 'Restart policies', 'm08/p10/s1'], [5, 'dependencies', 'Dependencies & ordering', 'm08/p11/s1'], [5, 'edit-unit', 'Edit a unit safely', 'm08/p13/s1']],
  packages: [[0, 'repo-trust', 'Repositories & trust', 'm05/p12/s1'], [2, 'holds', 'Holds & version pinning', 'm05/p11/s1'], [4, 'patching', 'Patch management', 'm05/p13/s1'], [4, 'language-pkgs', 'pip & npm', 'm05/p8/s1']],
  disks: [[0, 'device-names', 'Disk basics & naming', 'm06/p2/s1'], [1, 'tables', 'MBR vs GPT', 'm06/p3/s1'], [3, 'reread', 'partprobe & udev', 'm06/p5/s1']],
  filesystems: [[4, 'special-fs', 'tmpfs & special filesystems', 'm06/p7/s1'], [4, 'inodes-xfs', 'ext4 vs XFS & inodes', 'm06/p6/s1'], [10, 'resize', 'Resize: resize2fs & xfs_growfs', 'm06/p6/s3']],
};

export const originalStepCounts = { basics: 6, commands: 7, files: 8, users: 7, groups: 7,
  permissions: 7, processes: 7, services: 7, packages: 6, disks: 6, filesystems: 12 };

// The old combined umask/special-bits step is replaced by two focused steps.
const replaced = (section, index) => section === 'permissions' && index === 5;

export function orderedSteps(section) {
  const result = [];
  for (let index = 0; index < (originalStepCounts[section] ?? 0); index++) {
    if (!replaced(section, index)) result.push(index);
    result.push(...topicOrder[section].filter(([after]) => after === index).map(([, id]) => id));
  }
  return result;
}

export function migrateStep(section, index) {
  const order = orderedSteps(section);
  const destination = order.indexOf(replaced(section, index) ? 'umask' : index);
  return destination < 0 ? index : destination;
}

export function topicRoute(section, id) {
  const index = orderedSteps(section).indexOf(id);
  return index < 0 ? null : '#/' + section + '/' + (index + 1);
}

export function topicTheoryRoute(section, id) {
  const index = topicOrder[section].findIndex(([, slug]) => slug === id);
  const module = topicOrder[section][index][3].split('/')[0];
  return module + '/interactive-' + section + '/s' + (index + 1);
}

export function migrateLearnLink(link) {
  const match = typeof link === 'string' && /^#\/([a-z]+)\/(\d+)$/.exec(link);
  if (!match) return link;
  const [, section, number] = match;
  return '#/' + section + '/' + (migrateStep(section, Number(number) - 1) + 1);
}

export const promotedLabTopics = {
  'audit-commands-wildcards': ['commands', 'wildcards'],
  'work-commands-quote-spaces': ['commands', 'wildcards'],
  'work-commands-missing-stderr': ['commands', 'pipes'],
  'independent-files-discover-dangling': ['files', 'links'],
  'work-files-dangling-release': ['files', 'links'],
  'audit-users-home-skeleton': ['users', 'service-accounts'],
  'work-users-aging-policy': ['users', 'aging'],
  'l_3_guide-f43c47e17fbc': ['permissions', 'special-bits'],
  'audit-permissions-special-display': ['permissions', 'special-bits'],
  'work-permissions-sticky-drop': ['permissions', 'special-bits'],
  'audit-permissions-acl-mask': ['permissions', 'acls'],
  'audit-processes-background-pid': ['processes', 'detach'],
  'work-packages-held-upgrade': ['packages', 'holds'],
  'guided-filesystems-inode-report': ['filesystems', 'inodes-xfs'],
};

export function migrateLabLink(id, link) {
  const promoted = promotedLabTopics[id];
  return promoted ? topicRoute(...promoted) : migrateLearnLink(link);
}

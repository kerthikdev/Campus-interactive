import { usersDiagrams } from './users.js';

// These syllabus routes display the same guide pages as User Management.
const sharedGuidePages = [
  'p1/s1', 'p1/s2', 'p1/s3', 'p1/s4', 'p1/s5',
  'p4/s1', 'p4/s2', 'p4/s3', 'p4/s4', 'p4/s5', 'p4/s6',
  'p5/s1', 'p5/s2', 'p5/s3', 'p5/s4', 'p5/s5',
  'p11/s1', 'p11/s2', 'p11/s3', 'p11/s4', 'p11/s5', 'p11/s6',
  'p12/s1', 'p12/s2', 'p12/s3', 'p12/s4', 'p12/s5', 'p12/s6', 'p12/s7',
  'p15/s1',
];

const notes = {
  overview: ['Share access through one group', 'Assign access to the group, then give the relevant users membership.', 'user|Team members', 'group|Shared group', 'dir|Project directory'],
  'group-files-id-groups': ['Find primary and supplementary memberships', 'The primary GID comes from the account record. The group record lists supplementary members.', 'file|/etc/passwd|Primary GID', 'shell|id and groups', 'file|/etc/group|Supplementary list'],
  groupadd: ['Write the group records', 'groupadd creates the group’s public and protected records. Use getent group to verify the result.', 'shell|groupadd', 'file|/etc/group', 'file|/etc/gshadow', 'shell|getent group'],
  'usermod-ag': ['Append without replacing memberships', 'The account gains a supplementary group. Existing shells retain their current credentials.', 'group|Existing memberships', 'shell|usermod -aG', 'group|Added membership', 'proc|Existing shell unchanged'],
  'gpasswd-newgrp': ['Change membership and start a shell', 'gpasswd updates the membership record. newgrp starts a shell with the selected effective group when authorized.', 'shell|gpasswd -a', 'file|Membership record', 'shell|newgrp', 'proc|New shell'],
  groupmod: ['Distinguish a rename from a renumber', 'Renaming a group preserves its GID. After renumbering, audit files still owned by the old GID.', 'shell|groupmod -n|Same GID', 'shell|groupmod -g|New GID', 'file|Existing file|Old GID'],
  'shared-directories': ['Inherit a shared directory’s group', 'A directory with setgid passes its group to new files. File write permission is a separate setting.', 'shell|chmod 2770', 'dir|Shared directory|setgid', 'file|New file|Inherited group'],
  groupdel: ['Check dependencies before deleting a group', 'Deleting the group record leaves existing file GIDs in place. Check accounts and owned paths first.', 'user|Dependent accounts', 'file|Owned paths', 'shell|groupdel', 'file|Stored GID remains'],
  recap: ['Manage the group through retirement', 'Create the group, add members, verify directory ownership and audit dependencies before removing it.', 'group|Create group', 'user|Add members', 'dir|Verify access', 'file|Audit ownership'],
};

export const groupsDiagrams = {
  ...Object.fromEntries(sharedGuidePages.map(route =>
    ['groups/guide/m01/' + route, usersDiagrams['users/guide/m01/' + route]])),
  ...Object.fromEntries(Object.entries(notes).map(([route, [title, caption, ...nodes]]) =>
    ['groups/' + route, { title, caption, nodes }])),
};

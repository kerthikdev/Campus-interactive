import { home, file, state, all, observe, at, includes } from '../linux-workplace-practice.mjs';
const f = (name, fields) => file(home + '/' + name, fields);
const editor = { uid: 1201, group: 'mei', home: '/home/mei', shell: '/bin/bash', groups: ['dev'], password: true };
const team = { groups: { dev: 2300 }, accounts: { mei: editor } };
const access = { ...team, files: { '/srv/docs': [null, 'root', 'rwx------', 'dev'],
  '/srv/docs/readme': ['Release note\n', 'root', 'rw-r-----', 'dev'],
  [home + '/memo']: ['Project notes\n', 'alex', 'rw-------'] } };
const sudo = { files: { '/etc/sudoers': ['root ALL=(ALL) ALL\n', 'root', 'r--r-----'],
  '/etc/sudoers.d/40-lab': ['allow everybody\n', 'root', 'r--r-----'] } };
export const administration = [
  ['account-files', 'Account records', [
    '<code>/etc/passwd</code> records names, UID, primary GID, home and login shell. <code>/etc/group</code> maps group names to GIDs and lists supplementary members. NSS can also look up accounts from external directories.',
    '<code>/etc/shadow</code> stores password-aging data and password hashes or lock markers. Ordinary readers should use <code>getent passwd</code> or <code>passwd -S</code> for the account fields they actually need.',
  ], [
    ['Look up the home and login shell for Mei.', 'Query the account database by username.', 'getent passwd mei', observe('getent', '/home/mei:/bin/bash'), 'getent group mei'],
    ['Read the permissions on the protected shadow database.', 'Inspect metadata without reading password records.', 'stat -c %a /etc/shadow', observe('stat', '640'), 'stat -c %a /etc/passwd'],
    ['Find the owning identity and numeric GID for the dev group.', 'Use the group database instead of searching passwd for the group name.', 'getent group dev', observe('getent', 'dev:x:2300:mei'), 'getent passwd dev'],
  ], team],
  ['aging', 'Password aging', [
    'Use <code>chage -l</code> to inspect local password aging, <code>-M</code> for the maximum age and <code>-W</code> for the warning period.',
    '<code>chage -d 0</code> sets the last change date to force a password change on the next eligible login. An absolute account expiry date controls the account independently.',
  ], [
    ['Set Mei’s password maximum age to 90 days.', 'Use the maximum-age flag.', 'sudo chage -M 90 mei', state('accounts.mei.max', '90'), 'sudo chage -l mei'],
    ['Give Mei seven days of advance warning.', 'Set the warning value without changing account expiry.', 'sudo chage -W 7 mei', state('accounts.mei.warn', '7'), 'sudo chage -M 7 mei'],
    ['Correct the policy to 60 days with 14 days of warning.', 'Set the two password policy fields together.', 'sudo chage -M 60 -W 14 mei', all(state('accounts.mei.max', '60'), state('accounts.mei.warn', '14')), 'sudo chage -M 60 mei'],
  ], team],
  ['sudoers', 'Privilege policy', [
    'Sudo evaluates policy before running a command. Keep administration commands narrow and review the exact user, target identity and command in the policy.',
    'Use <code>visudo</code> to edit in production and <code>visudo -c</code> to validate. For isolated drop-ins use <code>-f</code> to check a named file as well as reviewing how the main file includes it.',
  ], [
    ['Validate the main sudoers file.', 'Run the verifier as root in check mode.', 'sudo visudo -c', observe('visudo', '/etc/sudoers: parsed OK'), 'visudo -c'],
    ['Confirm the root account retains its numeric UID.', 'Use sudo for just the identity check.', 'sudo id -u', { ...observe('id', '0'), excludes: ['1000'] }, 'id -u'],
    ['Repair and validate the drop-in for the simulated operator.', 'Use one command path in the rule and check the exact drop-in.', ["printf '%s\\n' 'mei ALL=(root) /usr/bin/id' | sudo tee /etc/sudoers.d/40-lab", 'sudo visudo -c -f /etc/sudoers.d/40-lab'], all(file('/etc/sudoers.d/40-lab', {}, '/usr/bin/id'), observe('visudo', '/etc/sudoers.d/40-lab: parsed OK')), 'sudo visudo -c -f /etc/sudoers.d/40-lab'],
  ], sudo],
  ['service-accounts', 'Service identity', [
    'Give a daemon its own account to isolate files and privileges. An account can own application files and run a supervised process while using <code>nologin</code> as its login shell.',
    'Check the account with <code>getent passwd</code>. Choose a home only if the application needs one. A shell that blocks logins does not remove ownership or stop a service.',
  ], [
    ['Create a service user with a noninteractive shell.', 'Select a system account and give it nologin.', 'sudo useradd -r -s /usr/sbin/nologin reports', state('accounts.reports.shell', '/usr/sbin/nologin'), 'sudo useradd reports'],
    ['Create the metrics user with /opt/metrics as its declared home.', 'Use the custom home and shell options.', 'sudo useradd -r -d /opt/metrics -s /usr/sbin/nologin metrics', all(state('accounts.metrics.home', '/opt/metrics'), state('accounts.metrics.shell', '/usr/sbin/nologin')), 'sudo useradd -r metrics'],
    ['Remove interactive shell access from the existing app account.', 'Modify the shell of the existing service identity.', 'sudo usermod -s /usr/sbin/nologin collector', state('accounts.collector.shell', '/usr/sbin/nologin'), 'getent passwd collector'],
  ], { accounts: { collector: { ...editor, group: 'collector' } } }],
  ['group-files', 'Group credentials', [
    '<code>/etc/group</code> stores each group’s name, numeric identifier and supplementary member list. A user’s primary GID comes from the passwd record and can be absent from the group member list.',
    '<code>groups</code> lists names and <code>id</code> also reports numeric IDs. With a username argument they query the account database. With no username they inspect the running session credentials.',
  ], [
    ['Read the dev group entry from the group database.', 'Use a group lookup by name.', 'getent group dev', observe('getent', 'dev:x:2300:mei'), 'getent group mei'],
    ['Identify Mei’s group membership by numeric ID and name.', 'Ask id to look up Mei by username.', 'id mei', observe('id', '2300(dev)'), 'id alex'],
    ['Verify dev membership for Mei using the correct spelling.', 'List membership by username, using the account record spelling.', 'groups mei', observe('groups', 'mei : mei dev'), 'groups Mei'],
  ], team],
  ['newgrp', 'Group changes', [
    '<code>gpasswd -a USER GROUP</code> adds supplementary membership and <code>-d</code> removes it. An already running process keeps its credentials when the account database changes.',
    'Open a new login or use <code>newgrp GROUP</code> to start a shell whose effective group is the selected group. Verify it with <code>id -gn</code>.',
  ], [
    ['Give Alex supplementary access to dev.', 'Use the group administration command with its append-membership flag.', 'sudo gpasswd -a alex dev', includes('accounts.alex.groups', 'dev'), 'groups alex'],
    ['Remove Mei from dev and leave the group itself in place.', 'Remove the group membership rather than deleting the group.', 'sudo gpasswd -d mei dev', all(state('accounts.mei.groups', []), state('groups.dev', 2300)), 'getent group dev'],
    ['Give Alex dev access and enter a shell with dev as the current group.', 'First record membership, then change the active group.', ['sudo gpasswd -a alex dev', 'newgrp dev', 'id -gn'], all(at(['sessionGroups','0'], 'dev'), observe('id', 'dev')), 'newgrp dev'],
  ], team],
  ['access-checks', 'Path traversal', [
    'For a regular file, read, write and execute refer to its contents. For a directory, read lists names, write changes entries and execute allows traversal to a known name.',
    'The path must be traversable down to the file. Use <code>namei -l</code> to inspect path components separately. Changing a readable file cannot fix a directory that blocks traversal.',
  ], [
    ['Inspect the permissions of each component of /srv/docs/readme.', 'Ask namei for its long path view.', 'sudo namei -l /srv/docs/readme', observe('namei', 'docs', 'readme'), 'stat /srv/docs'],
    ['Grant the dev group traversal without listing names.', 'Set only execute for the group on the parent directory.', 'sudo chmod 710 /srv/docs', file('/srv/docs', { mode: 'rwx--x---' }), 'sudo chmod 740 /srv/docs'],
    ['Restore Mei’s read access to the protected path.', 'Repair the group’s directory traverse bit and then check as Mei.', ['sudo chmod 710 /srv/docs', 'sudo -u mei cat /srv/docs/readme'], all(file('/srv/docs', { mode: 'rwx--x---' }), observe('cat', 'Release note')), 'sudo -u mei cat /srv/docs/readme'],
  ], access],
  ['umask', 'Creation mask', [
    'A process’s <code>umask</code> clears permission bits when files and directories are created. Ordinary files usually start from a requested mode of 666 and directories from 777.',
    'With mask 027 a normally created file has mode 640 and a directory has mode 750. Changing the mask has no effect on existing files.',
  ], [
    ['Set the current shell’s creation mask to 027.', 'Set the octal mask directly.', 'umask 027', state('umask', 23), 'umask'],
    ['Create a directory under mask 027 and verify mode 750.', 'Set the mask before making the directory.', 'umask 027; mkdir drafts', f('drafts', { mode: 'rwxr-x---' }), 'mkdir drafts'],
    ['Make a fresh private profile file with mode 600 and retain mask 077.', 'Set the mask before creating the profile.', 'umask 077; touch new.profile', all(state('umask', 63), f('new.profile', { mode: 'rw-------' })), 'touch new.profile'],
  ]],
  ['special-bits', 'Special mode bits', [
    'The leading octal mode digit selects special bits. Setuid on a supported executable changes effective UID. Setgid on a directory lets new entries inherit its owning group.',
    'The sticky bit on a writable shared directory limits removal and rename to authorized owners. The long listing may show uppercase <code>S</code> or <code>T</code> if the corresponding execute bit is clear.',
  ], [
    ['Add setgid to the shared directory while restoring full group access.', 'Use a leading 2 in the directory mode.', 'sudo chmod 2770 /srv/docs', file('/srv/docs', { mode: 'rwxrws---' }), 'sudo chmod 0770 /srv/docs'],
    ['Create a scratch directory whose mode includes the sticky bit.', 'Create the directory, then use a leading 1.', 'mkdir scratch; chmod 1777 scratch', f('scratch', { mode: 'rwxrwxrwt' }), 'mkdir scratch'],
    ['Remove setuid from the inert demo fixture while retaining executable mode.', 'Clear the special bit without removing execute.', 'sudo chmod 0755 /usr/local/bin/demo-tool', file('/usr/local/bin/demo-tool', { mode: 'rwxr-xr-x' }), 'stat /usr/local/bin/demo-tool'],
  ], { ...access, files: { ...access.files, '/usr/local/bin/demo-tool': ['Synthetic file\n', 'root', 'rwsr-xr-x'] } }],
  ['acls', 'Named ACL entries', [
    'POSIX ACLs let you grant access to a named user or group. <code>setfacl -m u:mei:r-- FILE</code> grants read access to Mei. Path traversal permissions still apply.',
    'The ACL mask limits effective rights for named users and groups and for the owning group. Read the requested entry and mask with <code>getfacl</code> before widening permissions.',
  ], [
    ['Grant Mei read-only ACL access to memo.', 'Add a named user with r-- permissions.', 'setfacl -m u:mei:r-- memo', f('memo', { acl: { users: { mei: 'r--' }, groups: {}, mask: 'r--' } }), 'getfacl memo'],
    ['Grant read access to the dev group and inspect the ACL.', 'Use the group entry format and verify it.', ['setfacl -m g:dev:r-- memo', 'getfacl memo'], all(f('memo', { acl: { users: {}, groups: { dev: 'r--' }, mask: 'r--' } }), observe('getfacl', 'group:dev:r--')), 'chmod g+r memo'],
    ['Remove the extra named ACL permission from memo.', 'Remove extended entries rather than hiding them behind a mask.', ['setfacl -m u:mei:r-- memo', 'setfacl -b memo', 'getfacl memo'], all({ ...observe('getfacl', 'user::rw-'), latest: true, excludes: ['user:mei:'] }, f('memo', { mode: 'rw-------' })), 'setfacl -m u:mei:r-- memo'],
  ], access],
];

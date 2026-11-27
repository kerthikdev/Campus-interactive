import {
  all, at, state, includes, absent, file, gone, goal, home, write, observe, unit, pkg, mounted,
  DISK_FIXTURES, FS_RAW, FS_READY, FS_DIRTY, PROCESS_FIXTURES, OUTAGE_FIXTURES, READY_APT, INSTALLED_NGINX,
  workplaceFixtures,
} from './linux-workplace-practice.mjs';

const drills = [];
function drill(section, step, kind, slug, title, scenario, why, goals, fixtures = {}, mistake = 'cd /no-such-directory') {
  drills.push({ id: kind + '-' + section + '-' + slug, section, step, kind, track: kind,
    title, brief: (kind === 'guided' ? 'Guided' : 'Independent') + ' · ' + scenario, why,
    goals: Array.isArray(goals) ? goals : [goals], fixtures, mistake, level: kind === 'guided' ? 'Beginner' : 'Intermediate' });
}
const guide = (...args) => drill(args[0], args[1], 'guided', ...args.slice(2));
const solo = (...args) => drill(args[0], args[1], 'independent', ...args.slice(2));
const checked = (text, nudge, command, tools, ...contains) => goal(text, nudge, command, observe(tools, ...contains));

guide('basics', 1, 'running-release', 'Read only the kernel release', 'Find the version loaded on this machine.', 'The running kernel’s release can differ from installed package versions.',
  checked('Display the running kernel release.', 'Look for the kernel-release field.', 'uname -r', 'uname', '6.8.0-45-generic'), {}, 'uname --release');
guide('basics', 3, 'shell-pid', 'Identify the current shell process', 'A Bash prompt is open. Read its process ID.', 'Bash exposes its own PID through a special expansion.',
  checked('Show the shell PID 2817.', 'Use the shell-special variable for the current PID.', 'echo $$', 'echo', '2817'));
guide('basics', 4, 'syscall-trace', 'Find directory reads in a syscall trace', 'Observe the call used to read a directory’s entries.', 'Each program asks the kernel for entries using a system call.',
  checked('Show getdents64 and the traced program’s exit.', 'Select directory reads in the syscall filter.', 'strace -e trace=getdents64 ls /etc', 'strace', 'getdents64', 'exited with 0'));
solo('basics', 2, 'cpu-memory', 'Prepare a CPU and memory inventory', 'The infrastructure team needs CPU count and usable memory.', 'CPU capacity and memory capacity answer different scheduling questions.',
  [checked('Read the number of available CPU cores.', 'Read the processing-unit count without parsing uname.', 'nproc', 'nproc', '4'),
    checked('Read the physical memory row.', 'Select the row containing total and available memory.', 'free -h | grep Mem', 'free', 'Mem:', '7.7Gi')]);
solo('basics', 5, 'os-report', 'Save host and distro details in a report', 'Create os-inventory.txt containing the release name and the current login shell.', 'Saving probe output makes the inventory reproducible.',
  goal('Write the operating system and shell to os-inventory.txt.', 'Read the release information and append the shell path.',
    ['head -1 /etc/os-release > os-inventory.txt', 'printenv SHELL >> os-inventory.txt'], file(home + '/os-inventory.txt', {}, 'Ubuntu 24.04', '/bin/bash')));

guide('commands', 2, 'hidden-files', 'Include hidden entries', 'Read the files a plain directory listing omits.', 'Names starting with a dot are hidden by convention.',
  checked('List the home folder including .bashrc.', 'Choose the listing flag which includes dotfiles.', 'ls -a', 'ls', '.bashrc'));
guide('commands', 5, 'manual-search', 'Find a manual by description', 'Look up the shipping directory-listing tool by its purpose.', 'The manual index supports a keyword search separately from exact command lookup.',
  checked('Find ls using a search for directory.', 'Search manual descriptions using a keyword.', 'apropos directory', 'apropos', 'ls (1)'));
guide('commands', 6, 'last-status', 'Read the status of a failed command', 'Produce and inspect a normal nonzero shell status.', 'Status expansion reports the immediately preceding result.',
  checked('Show status 1 after a controlled failure.', 'Print the special status variable immediately after failure.', 'false; echo $?', 'echo', '1'));
solo('commands', 2, 'two-log-names', 'Extract just the single-letter log names', 'Retain a list of the two indexed logs. Leave the long and hidden names out.', 'A one-character glob limits matches without whitelisting exact filenames.',
  goal('Write only the short log paths to selected.txt.', 'Use a filename pattern for exactly one character before the suffix.',
    'ls ?.log > selected.txt', file(home + '/selected.txt', { content: 'a.log\nb.log\n' })),
  { files: { [home + '/a.log']: '', [home + '/b.log']: '', [home + '/long.log']: '', [home + '/.old.log']: '' } });
solo('commands', 6, 'conditional-report', 'Record a release fallback', 'A readiness probe should write the fallback report only when the approval file is missing.', 'Conditional lists let a shell react to an unsuccessful exit.',
  goal('Write NOT READY to readiness.txt.', 'On failure, run a reporting fallback.',
    'ls approved || echo NOT READY > readiness.txt', file(home + '/readiness.txt', { content: 'NOT READY\n' })), {}, 'ls approved');

guide('files', 5, 'rename-document', 'Rename a draft in place', 'Promote a draft without leaving a duplicate behind.', 'Moving within a filesystem changes directory entries.',
  goal('Rename draft.txt to release.txt.', 'Use a move command on two names in the same directory.', 'mv draft.txt release.txt',
    all(gone(home + '/draft.txt'), file(home + '/release.txt', {}, 'release candidate'))),
  { files: { [home + '/draft.txt']: 'release candidate\n' } });
solo('files', 4, 'preserve-target', 'Protect an existing destination while copying', 'A reviewed document already exists. Keep it and create a separate comparison copy of the source.',
  'Confirm an overwrite or select another destination before copying.',
  goal('Keep reviewed.txt intact and copy notes.txt to review-candidate.txt.', 'Use a different output name for the candidate.',
    'cp notes.txt review-candidate.txt', all(file(home + '/reviewed.txt', { content: 'Approved\n' }), file(home + '/review-candidate.txt', {}, 'deploy at 5pm'))),
  { files: { [home + '/reviewed.txt']: 'Approved\n' } }, 'cp notes.txt reviewed.txt');
solo('files', 7, 'discover-dangling', 'Report a dangling deployment link', 'Find the link that points to a missing release and save the path.', 'A dangling symlink is a link whose target cannot be resolved.',
  goal('Write the dangling link’s exact path to dangling.txt.', 'Walk for links whose targets do not exist.',
    'find . -xtype l > dangling.txt', file(home + '/dangling.txt', { content: './current\n' })),
  { files: { [home + '/old.txt']: 'saved\n' }, links: { [home + '/current']: 'absent' } }, 'cat current');

guide('users', 1, 'lookup-account', 'Inspect a local account record', 'Find Alex’s account and its home directory.', 'getent follows the configured name-service databases.',
  checked('Read Alex’s UID, home path and shell.', 'Look up a single user record in the passwd database.', 'getent passwd alex', 'getent grep', 'alex:x:1000:', '/home/alex:/bin/bash'));
guide('users', 3, 'single-command-as', 'Run one command as Priya', 'Verify the effective user in a single elevated command.', 'The invoking shell remains Alex while the selected program runs as Priya.',
  goal('Show Priya’s effective identity and leave the session as Alex.', 'Select the target user for a single command.',
    'sudo -u priya whoami', all(observe('whoami id', 'priya'), state('user', 'alex'))),
  workplaceFixtures.groupFixture, 'whoami');
solo('users', 4, 'rename-account-home', 'Reconcile a corrected login name', 'Rename Priya to priyap and move her home to match.', 'A login rename and moving its home are separate changes.',
  goal('Move the account and home without changing its UID.', 'Change the login and then move its home to the corrected path.',
    ['sudo usermod -l priyap priya', 'sudo usermod -d /home/priyap -m priyap'],
    all(absent(['accounts', 'priya']), state('accounts.priyap.uid', 1001), gone('/home/priya'), file('/home/priyap', { type: 'dir' }))),
  workplaceFixtures.groupFixture, 'sudo usermod -l root priya');

guide('groups', 4, 'rename-group', 'Rename a group while retaining its GID', 'The platform team needs a new group display name.', 'File access is attached to the numeric group identity.',
  goal('Rename dev to engineering and keep GID 2300.', 'Only change the local group name.',
    'sudo groupmod -n engineering dev', all(state('groups.engineering', 2300), absent(['groups', 'dev']))),
  workplaceFixtures.groupFixture, 'sudo groupmod -n sudo dev');
solo('groups', 6, 'retire-group', 'Remove an unused role group', 'Delete the retired group while keeping the active dev group and Priya’s account.',
  'A primary group has an active account dependency and cannot be removed first.',
  goal('Remove docker and preserve Priya’s dev membership.', 'Check which group is still used before deleting the old role.',
    'sudo groupdel docker', all(absent(['groups', 'docker']), state('groups.dev', 2300), includes('accounts.priya.groups', 'dev'))),
  workplaceFixtures.groupFixture, 'sudo groupdel priya');

guide('permissions', 1, 'mode-readout', 'Read the three file permission classes', 'Look up the exact mode on Alex’s project note.', 'Permission triplets distinguish the owner, owning group, and others.',
  checked('Display the symbolic and octal mode.', 'Use a file status format containing both mode forms.', 'stat -c "%A %a" notes.txt', 'stat', '-rw-r--r-- 644'));
solo('permissions', 5, 'handoff-ownership', 'Transfer a report to the approved team owner', 'The report at /srv/projects/README is ready for Priya and should stay in the dev group.', 'Transfer just this file’s owner, verifying the group and content after the change.',
  goal('Make Priya the owner while preserving its mode and dev group.', 'Use an administrative ownership change on the exact file.',
    'sudo chown priya:dev /srv/projects/README', file('/srv/projects/README', { owner: 'priya', group: 'dev', mode: 'rw-r-----' }, 'Platform workspace')),
  workplaceFixtures.sharedFixture, 'chown priya /srv/projects/README');

guide('processes', 2, 'parent-column', 'Read a worker’s PID and parent', 'Find the worker and the process that started it.',
  'The PID labels one instance. The PPID identifies its current parent.',
  checked('Show the Python worker and its parent.', 'Select PID and PPID columns.', 'ps -p 3120 -o pid,ppid,comm', 'ps', '3120', '2817'), PROCESS_FIXTURES);
guide('processes', 3, 'top-sample', 'Sample live CPU use without an interactive screen', 'Collect one reading from the virtual top display.', 'Batch mode emits a snapshot suitable for reports.',
  checked('Show a single CPU sample for the busy process.', 'Choose batch mode, one iteration, and the PID filter.', 'top -b -n 1 -p 3120', 'top', '3120', '92.0'), PROCESS_FIXTURES);
solo('processes', 6, 'foreground-roundtrip', 'Resume a suspended job in the background', 'Return a job to the foreground, suspend it, then resume it without blocking the terminal.', 'Bash tracks a background job and its foreground process group separately.',
  goal('Observe the job stop and finish with its PID running in the background.', 'Use the foreground, suspend and background controls in that order.',
    ['sleep 300 &', 'fg %1', '^Z', 'bg %1', 'jobs -l'],
    all({ ...observe('^Z', 'Stopped'), code: 148 }, state('foreground', null), observe('jobs', 'Running', '3302'))), PROCESS_FIXTURES, 'fg %1');

guide('services', 1, 'manager-pid', 'Confirm which process manages units', 'Verify what runs as PID 1 on the training host.', 'PID 1 on this host is systemd, which manages system units.',
  checked('Show systemd as PID 1.', 'Request one PID and include the command name.', 'ps -p 1 -o pid,comm', 'ps', '1', 'systemd'));
solo('services', 3, 'safe-reload', 'Apply a verified nginx reload', 'Test the nginx configuration, then reload the active service.', 'A validated reload updates the service without a full stop/start.',
  goal('Verify configuration and observe nginx record a reload.', 'Use a syntax check and require success before reloading.',
    ['sudo nginx -t && sudo systemctl reload nginx', 'sudo journalctl -u nginx -n 5'],
    all(observe('nginx', 'test is successful'), observe('journalctl', 'Reloaded nginx.service'), unit('nginx', 'active', true))), workplaceFixtures.service);

guide('packages', 1, 'candidate-info', 'Read which package version APT would select', 'Check nginx’s candidate without installing software.', 'Package policy compares installed and installable versions.',
  checked('Identify the candidate and confirm nginx is absent.', 'Use a policy query from the local package index.', 'apt-cache policy nginx', 'apt-cache', 'Candidate:', 'Installed: (none)'), READY_APT);
solo('packages', 3, 'package-file-owner', 'Report the package responsible for the nginx binary', 'Write an ownership report that another maintainer can verify.', 'A package database maps installed file paths to installed packages.',
  goal('Save the installed owner of /usr/sbin/nginx in nginx-owner.txt.', 'Use a path-to-package query instead of searching for names.',
    'dpkg -S /usr/sbin/nginx > nginx-owner.txt', file(home + '/nginx-owner.txt', {}, 'nginx:', '/usr/sbin/nginx')), INSTALLED_NGINX);

guide('disks', 1, 'root-parent', 'Find the block device that supplies root', 'Distinguish the system disk from the unused spare.',
  'The block-device tree shows a root partition beneath its parent disk.',
  checked('Show the parent disk, root partition and mount target.', 'Ask for name and mount point columns on the system disk.',
    'lsblk -o NAME,MOUNTPOINT /dev/sda', 'lsblk', 'sda2', '/'), DISK_FIXTURES);
solo('disks', 3, 'partition-preview', 'Save a disk geometry report before changes', 'Provide a disk-sector inventory while the spare is still empty.',
  'A read-only table inspection provides evidence without altering the partition table.',
  goal('Write the spare’s sector geometry without creating any partition.', 'Use the table listing form with the verified spare disk.',
    'sudo fdisk -l /dev/sdb > geometry.txt', all(file(home + '/geometry.txt', {}, '/dev/sdb', '512 bytes'), state('blockDisks.sdb.partitions', {}))),
  DISK_FIXTURES, 'sudo fdisk -l /dev/sdz');

guide('filesystems', 2, 'root-listing', 'Inspect the top of the filesystem tree', 'Find system settings, runtime data and user homes in the root listing.',
  'Linux attaches filesystems within a single hierarchy rooted at /.', checked('Show /etc, /run and /home in the root inventory.',
    'List the root folder once without descending.', 'ls /', 'ls tree', 'etc', 'run', 'home'), FS_RAW);
guide('filesystems', 7, 'inode-report', 'Identify the inode counter', 'Find out which table column tracks file record exhaustion.',
  'An inode shortage can block new files even with byte capacity available.',
  checked('Display inode usage for the root filesystem.', 'Select inode counts instead of bytes.', 'df -i /', 'df', 'IUse%', '/dev/sda2'), FS_RAW);
solo('filesystems', 5, 'runtime-report', 'Record current memory and virtual mount evidence',
  'Capture the first memory counter and the parent mount for kernel data.',
  'The visible procfs content is generated from the virtual kernel model.',
  goal('Save the memory counter and procfs source in runtime.txt.', 'Read the virtual file and append the mount identification.',
    ['head -1 /proc/meminfo > runtime.txt', 'findmnt /proc >> runtime.txt'], file(home + '/runtime.txt', {}, 'MemTotal', 'proc')), FS_RAW);
solo('filesystems', 10, 'busy-release', 'Free a busy mount and confirm it is detached', 'The active shell is inside /mnt/data. Retain the data volume but remove its attachment.',
  'A process’s working directory is itself a reference that can block unmounting.',
  goal('Attach the volume, reproduce the busy refusal from inside it, then unmount after leaving.',
    'Move the shell out of the target and retry the unmount.',
    ['sudo mkdir -p /mnt/data', 'sudo mount /dev/sdb1 /mnt/data', 'cd /mnt/data', 'sudo umount /mnt/data', 'cd /', 'sudo umount /mnt/data'],
    all({ ...observe('umount', 'target is busy'), code: 32 }, absent(['mounts', '/mnt/data']), file('/mnt/data', { type: 'dir' }))), FS_READY,
  'sudo umount /mnt/data');
solo('filesystems', 11, 'inspect-dirty-volume', 'Check a dirty ext4 filesystem without repair',
  'The spare has a dirty marker. Collect the offline checker’s finding without making any changes.',
  'A read-only check reports unresolved findings while leaving the virtual volume untouched.',
  goal('Collect the offline error while leaving the dirty marker set.', 'Use the offline checker’s no-write mode.',
    'sudo fsck -n /dev/sdb1', all({ ...observe('fsck e2fsck', 'No repairs were applied'), code: 4 },
      state('blockDisks.sdb.partitions.1.fs.dirty', true))), FS_DIRTY, 'sudo fsck -y /dev/sdb1');

solo('users', 7, 'expire-interactive-login', 'Set a separation date for a temporary login',
  'Priya has an access end date. Retain her home and record the new account expiration.',
  'Account expiration controls the login without removing files or changing the password aging policy.',
  [goal('Set the account expiration to 2026-12-15.', 'Set the account expiration field without deleting the login.',
    'sudo usermod -e 2026-12-15 priya', all(state('accounts.priya.expires', '2026-12-15'), file('/home/priya', { owner: 'priya', type: 'dir' }))),
    checked('Verify the account expiration in the local policy output.', 'Inspect the password aging report for account expiration.',
      'sudo chage -l priya', 'chage', '2026-12-15')], workplaceFixtures.groupFixture, 'sudo passwd -l priya');
solo('permissions', 4, 'interpreter-vs-exec', 'Run a readable script before making it executable',
  'An incoming deploy script is readable but cannot be invoked directly. Prove the interpreter can read it, then make direct invocation possible.',
  'An explicit interpreter only needs to read the script, while direct invocation also needs an execute bit.',
  [checked('Read the deployment result through Bash.', 'Run the interpreter with the script pathname.',
    'bash report.sh', 'bash', 'handoff ready'),
    goal('Make direct invocation work with owner-only access.', 'Set the owner’s read, write and execute bits.',
      ['chmod 700 report.sh', './report.sh'], all(file(home + '/report.sh', { mode: 'rwx------' }), observe('./report.sh', 'handoff ready')))],
  { files: { [home + '/report.sh']: '#!/bin/bash\necho handoff ready\n' } }, './report.sh');
guide('filesystems', 4, 'configuration-vs-data', 'Distinguish system settings from persistent logs',
  'Verify where the host configuration and persisted service log live.', 'System-wide settings live in /etc, while log data grows under /var/log.',
  checked('Show the type and name of /etc/hostname and a stored service log.', 'Read metadata for the two paths.',
    'stat -c "%n" /etc/hostname /var/log/service.log', 'stat ls', '/etc/hostname', '/var/log/service.log'), FS_RAW);
solo('filesystems', 6, 'confirm-volume-label', 'Create and verify a labeled ext4 spare',
  'Give the spare partition a label that clearly identifies its purpose in the inventory.',
  'The filesystem label is stored inside the formatted partition. Confirm the device before writing.',
  goal('Format only sdb1 with ext4 and label archive.', 'Use the filesystem-specific tool with a label and confirm the signature.',
    ['sudo mkfs.ext4 -L archive /dev/sdb1', 'lsblk -f /dev/sdb1'],
    all(state('blockDisks.sdb.partitions.1.fs.label', 'archive'), state('blockDisks.sdb.partitions.1.fs.type', 'ext4'),
      state('blockDisks.sda.partitions.2.mount', '/'))), FS_RAW, 'sudo mkfs.ext4 /dev/sda2');
solo('filesystems', 8, 'du-report', 'Save a ranked disk-usage report',
  'Write file-level evidence for the log directory so the next operator can choose a safe cleanup target.',
  'Directory usage can reveal the files contributing to allocated blocks.',
  goal('Create log-usage.txt showing the allocated size of service.log and the containing directory.',
    'Use an allocated-size walk of the log directory and capture both file and directory entries.',
    'sudo du -ah /var/log > log-usage.txt', file(home + '/log-usage.txt', {}, '/var/log/service.log', '/var/log')), FS_RAW);
solo('filesystems', 7, 'identify-data-mount', 'Identify the backing filesystem by path',
  'Create a report for where the /var/log path consumes space.',
  'The device behind a pathname can differ from its parent if a separate filesystem is mounted.',
  goal('Save the root mount’s source, type and mount point to log-mount.txt.',
    'Ask the space-report command to resolve the log directory and include the filesystem type.',
    'df -hT /var/log > log-mount.txt', file(home + '/log-mount.txt', {}, '/dev/sda2', 'ext4', 'Mounted on')), FS_RAW);

export const workplaceDrills = drills;
